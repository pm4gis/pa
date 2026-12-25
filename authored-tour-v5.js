import * as THREE from 'three';
const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)};
const TAU=Math.PI*2;
// Fixed, hand-composed aerial route through the bounded precinct, at a safe
// height above the highest trees. Slow distance-paced flight, a closed loop.
export function makeFlythrough(land,mobile){
 const route=[
  [-44,20,3,-20,1,-9],[-64,22,-22,-58,1.0,-36],[-58,25,-55,-43,1,-54],[-31,27,-83,-16,1.4,-49],[12,29,-91,3,1.7,-43],[52,26,-67,11,1.5,-46],[64,22,-31,23,1.1,-32],[44,20,1,15,.9,-9],[7,19,12,-17,.8,-5],[-25,19,10,-29,.7,-10]
 ];
 const eye=new THREE.CatmullRomCurve3(route.map(([x,y,z])=>new THREE.Vector3(x,y,z)),true,'centripetal',.44);
 const target=new THREE.CatmullRomCurve3(route.map((r)=>new THREE.Vector3(r[3],r[4],r[5])),true,'centripetal',.40);
 eye.arcLengthDivisions=600;eye.updateArcLengths();const length=eye.getLength(),speed=2.0,duration=length/speed;
 let intro=null,last=-1,offset=0;
 function pose(u){const v=((u%1)+1)%1,s=eye.getUtoTmapping(v),p=eye.getPoint(s),look=target.getPoint(s);p.y=Math.max(p.y,land.H(p.x,p.z)+16.0);return {position:p,target:look};}
 function reset(){intro=null;last=-1;}
 function update(camera,controls,seconds){
  if(!intro||seconds<last){let best=Infinity,at=0;for(let k=0;k<100;k++){const u=k/100,q=eye.getPointAt(u),d=q.distanceToSquared(camera.position);if(d<best){best=d;at=u}}offset=at;const end=pose(offset);intro={start:camera.position.clone(),look:controls.target.clone(),end,duration:6.0};}
  last=seconds;let p,q;
  if(seconds<intro.duration){let t=seconds/intro.duration,a=smooth(t);p=intro.start.clone().lerp(intro.end.position,a);q=intro.look.clone().lerp(intro.end.target,a);const clear=Math.max(18,intro.start.y,intro.end.position.y);if(t<.32){p.copy(intro.start);p.y=THREE.MathUtils.lerp(intro.start.y,clear,smooth(t/.32));}else if(t<.72){p.copy(intro.start).lerp(intro.end.position,smooth((t-.32)/.4));p.y=clear;}else{p.copy(intro.end.position);p.y=THREE.MathUtils.lerp(clear,intro.end.position.y,smooth((t-.72)/.28));}}
  else{const v=pose(offset+(seconds-intro.duration)/duration);p=v.position;q=v.target;}
  camera.position.copy(p);controls.target.copy(q);camera.fov=mobile?55:48;camera.updateProjectionMatrix();controls.update();
 }
 let min=Infinity;for(let j=0;j<300;j++){const p=pose(j/300).position;min=Math.min(min,p.y-land.H(p.x,p.z));}
 return {update,reset,duration,qa:{closedLoop:true,metres:+length.toFixed(1),seconds:+duration.toFixed(1),speedMetresPerSecond:speed,minGroundClearanceMetres:+min.toFixed(2),waypoints:route.length}};
}
// A quiet orbit around a selected feature. Controlled slow arcs at eye-level
// keep the camera away from nearby buildings; the overhead view rotates fully.
export function makeFeatureOrbit(index,camera,controls,land,mobile){
 const target=controls.target.clone(),start=camera.position.clone(),offset=start.clone().sub(target);
 const overview=index===2;let R=Math.hypot(offset.x,offset.z),az=Math.atan2(offset.z,offset.x);
 if(overview&&R<2){R=9;az=Math.PI/2;}
 const minEye=index===4?3.5:index===5?2.8:index===0||index===6?2.3:3.25;
 const sector=[.43,.38,Math.PI,.38,.52,.44,.40][index]||.45;
 function update(seconds){
  const a=overview?az+seconds*.025:az+sector*Math.sin(seconds*.035),p=new THREE.Vector3(target.x+Math.cos(a)*R,start.y,target.z+Math.sin(a)*R);
  if(!overview)p.y=Math.max(start.y,land.H(p.x,p.z)+minEye);
  const blend=smooth(seconds/3);camera.position.copy(start).lerp(p,blend);controls.target.copy(target);controls.update();
 }
 return {update,index,qa:{index,fullOrbit:overview,radius:+R.toFixed(2)}};
}
