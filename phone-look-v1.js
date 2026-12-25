import * as THREE from 'three';
/**
 * Device-relative yaw/pitch look, independent of the moving route. Visitor
 * motion data stays within the browser. Keep a level horizon during look,
 * even when the authored flight camera banks or points down.
 */
export function makePhoneLook({available=true,onChange=()=>{}}={}){
 const Q=new THREE.Quaternion(),screenQ=new THREE.Quaternion(),base=new THREE.Quaternion(),applied=new THREE.Quaternion();
 const euler=new THREE.Euler(),zAxis=new THREE.Vector3(0,0,1),up=new THREE.Vector3(0,1,0),zero=new THREE.Vector3(),forward=new THREE.Vector3(),deviceForward=new THREE.Vector3(),viewDir=new THREE.Vector3(),orientMatrix=new THREE.Matrix4();
 const back=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
 const clamp=THREE.MathUtils.clamp,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let enabled=false,calibrated=false,valid=false,mode='off',saved=false,lastAngle=null,waiting=null,serial=0,neutralYaw=0,neutralPitch=0,deviceYaw=0,devicePitch=0,targetYaw=0,targetPitch=0,yaw=0,pitch=0;
 const supported=Boolean(available&&window.isSecureContext&&window.DeviceOrientationEvent);
 function orientationAngle(){const a=screen.orientation?.angle??window.orientation??0;return Number.isFinite(a)?a:0}
 function tell(s){mode=s;onChange({supported,enabled,calibrated,status:mode});}
 function calibrate(){neutralYaw=deviceYaw;neutralPitch=devicePitch;targetYaw=targetPitch=yaw=pitch=0;calibrated=true;clearTimeout(waiting);tell('active');}
 function event(e){
  if(!enabled||![e.alpha,e.beta,e.gamma].every(Number.isFinite))return;
  const angle=orientationAngle();
  euler.set(THREE.MathUtils.degToRad(e.beta),THREE.MathUtils.degToRad(e.alpha),-THREE.MathUtils.degToRad(e.gamma),'YXZ');
  Q.setFromEuler(euler).multiply(back).multiply(screenQ.setFromAxisAngle(zAxis,-THREE.MathUtils.degToRad(angle))).normalize();
  deviceForward.set(0,0,-1).applyQuaternion(Q);
  const horizontal=Math.hypot(deviceForward.x,deviceForward.z);
  devicePitch=Math.asin(clamp(deviceForward.y,-1,1));
  // Heading is undefined looking straight up/down: hold previous azimuth.
  if(horizontal>.08)deviceYaw=Math.atan2(deviceForward.x,deviceForward.z);
  if(!calibrated||angle!==lastAngle){lastAngle=angle;if(horizontal<.14){valid=false;tell('waiting');return;}valid=true;calibrate();return;}
  valid=true;targetYaw=wrap(deviceYaw-neutralYaw);targetPitch=clamp(devicePitch-neutralPitch,-Math.PI*.46,Math.PI*.46);
 }
 function reset(){calibrated=false;valid=false;targetYaw=targetPitch=yaw=pitch=0;lastAngle=null;if(enabled)tell('waiting');}
 function listen(){window.addEventListener('deviceorientation',event);window.addEventListener('orientationchange',reset);screen.orientation?.addEventListener?.('change',reset);}
 function unlisten(){window.removeEventListener('deviceorientation',event);window.removeEventListener('orientationchange',reset);screen.orientation?.removeEventListener?.('change',reset);}
 async function enable(){
  if(!supported){tell('unavailable');return false}if(enabled)return true;
  const generation=++serial;tell('permission');
  try{if(typeof window.DeviceOrientationEvent.requestPermission==='function'){const result=await window.DeviceOrientationEvent.requestPermission();if(generation!==serial)return false;if(result!=='granted'){tell('denied');return false;}}}
  catch{if(generation===serial)tell('denied');return false;}
  if(generation!==serial)return false;
  enabled=true;reset();listen();waiting=setTimeout(()=>{if(enabled&&!calibrated)tell('waiting');},2500);return true;
 }
 function disable(){++serial;clearTimeout(waiting);unlisten();enabled=false;reset();tell('off');}
 function recenter(){if(!enabled)return;if(valid)calibrate();else reset();}
 function apply(camera,dt){
  if(!enabled||!calibrated)return false;
  base.copy(camera.quaternion);const ease=1-Math.exp(-Math.max(.001,Math.min(dt,.12))*18);
  yaw=wrap(yaw+wrap(targetYaw-yaw)*ease);pitch+=(targetPitch-pitch)*ease;
  forward.set(0,0,-1).applyQuaternion(base);const heading=Math.atan2(forward.x,forward.z)+yaw,tilt=clamp(Math.asin(clamp(forward.y,-1,1))+pitch,-Math.PI*.48,Math.PI*.48);
  viewDir.set(Math.sin(heading)*Math.cos(tilt),Math.sin(tilt),Math.cos(heading)*Math.cos(tilt));
  // Reconstruct yaw around world vertical (rather than tilted camera-local Y)
  // so turning the phone during a downward flight never rolls the horizon.
  orientMatrix.lookAt(zero,viewDir,up);
  if(Math.abs(yaw)+Math.abs(pitch)<.005)camera.quaternion.copy(base);else camera.quaternion.setFromRotationMatrix(orientMatrix).normalize();
  applied.copy(camera.quaternion);saved=true;return true;
 }
 function restore(camera){if(saved){camera.quaternion.copy(base);camera.updateMatrixWorld(true);saved=false;}}
 function state(){return {supported,enabled,calibrated,status:mode,offsetDegrees:THREE.MathUtils.radToDeg(Math.hypot(yaw,pitch)),yawDegrees:THREE.MathUtils.radToDeg(yaw),pitchDegrees:THREE.MathUtils.radToDeg(pitch),renderedQuaternion:applied.toArray()}}
 return {enable,disable,recenter,apply,restore,state,supported};
}
