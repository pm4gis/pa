import {makePhoneLook} from './phone-look-v1.js?v=5.1.4';
import {makeFlythrough,makeFeatureOrbit} from './authored-tour-v5.js?v=5.1.3';
import {addCuratedGroundcover} from './curated-groundcover-v5.js?v=5.1.3';
import {addCreekDetailV5} from './creek-detail-v5.js';
import {addFilmAssets} from './film-assets-v5.js?v=5.1.3';


import {filterSceneMaterial} from './water-v4.js';


import {makeWalkingTour} from './walking-tour-v4.js?v=5.1.3';
import {makeAmbience} from './ambience-v4.js';
import {weatherMaterial,windMaterial,windClock} from './realism-detail.js';
import {makeCoastalLandscape} from './coastal-landscape.js';

import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.setSize(innerWidth,innerHeight);let maxPixel=Math.min(devicePixelRatio,mobile?2:1.5),pixelRatio=Math.min(maxPixel,mobile?1.65:1.5);renderer.setPixelRatio(pixelRatio);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa7b5bb);scene.fog=new THREE.FogExp2(0xaab9c0,.00105);
const camera=new THREE.PerspectiveCamera(37,innerWidth/innerHeight,.07,310),control=new OrbitControls(camera,renderer.domElement);control.enableDamping=true;control.dampingFactor=.09;control.maxPolarAngle=Math.PI/2-.018;control.minDistance=.25;control.maxDistance=102;control.target.set(0,2,-35);
const hemi=new THREE.HemisphereLight(0xcbddeb,0x817057,.49);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe5c3,2.75);sun.position.set(-78,50,32);sun.target.position.set(0,0,-30);scene.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-80,right:80,top:76,bottom:-76,near:1,far:220});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(mobile?2048:4096,mobile?2048:4096);sun.shadow.normalBias=.027;sun.shadow.bias=-.000055;sun.shadow.radius=2.3;
new HDRLoader().load('coastal.hdr',tex=>{tex.mapping=THREE.EquirectangularReflectionMapping;scene.environment=tex;scene.environmentIntensity=.53;scene.background=tex;scene.backgroundIntensity=.83;});
const loader=new GLTFLoader();const ktx=new KTX2Loader().setTranscoderPath('./vendor/addons/libs/basis/').detectSupport(renderer);loader.setKTX2Loader(ktx);loader.setMeshoptDecoder(MeshoptDecoder);await MeshoptDecoder.ready;
const data=await fetch('native-layout.json').then(r=>r.json());data.forest=await fetch('forest-layout-v5.json').then(r=>r.json());const cams=Object.values(data.cameras);if(mobile){cams[0].target=[-29.2,1.7,-19.9];cams[0].position=[-41.5,4.12,-11.5];cams[1].position=[-7.6,3.85,-35.8];cams[1].target=[4.2,2.20,-43];cams[2].position=[-56,40,29];cams[2].target=[1,1.5,-35];}
function setView(i){const c=cams[i];camera.position.fromArray(c.position);camera.fov=mobile?Math.max(49,c.fov):c.fov;camera.updateProjectionMatrix();control.target.fromArray(c.target);control.update();last.set(Infinity,Infinity,Infinity);}
const lastQ=new THREE.Quaternion(),frustum=new THREE.Frustum(),frustumMatrix=new THREE.Matrix4(),cullSphere=new THREE.Sphere();
const last=new THREE.Vector3(Infinity,Infinity,Infinity),temp=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),tr=new THREE.Vector3(),p=new THREE.Vector3(),yaw=new THREE.Vector3(0,1,0);
setView(0);let groups=[],loadDone=0,loadTotal=Object.keys(data.assets).length+10;
const prog=document.querySelector('#progress');
const progress=()=>{prog.textContent=`Loading coastal landscape ${++loadDone}/${loadTotal}`};
async function load(name){return (await loader.loadAsync('Streamed/'+(name==='ground'?(mobile?'ground-light-mobile':'ground-light-web'):name==='architecture'?'architecture-detail':name)+'.gltf')).scene;}

const blocks=[];
const land=await makeCoastalLandscape(scene,mobile);
const creekDetail=await addCreekDetailV5(scene,land,mobile,loader,renderer,'./FilmAssets/creek/');
const curatedGroundcover=await addCuratedGroundcover(scene,land,loader,renderer,data);
const landscapeV4={legacyPlaceholderGeometry:0};
const groundFloraV4={legacyPlaceholderGeometry:0};
const dressing={count:0};
const botanicals={clumps:0,blades:0};
const film=await addFilmAssets(scene,land,loader,mobile,camera,()=>progress(),renderer);

const roofDetail=0,heroTrees=film.treeRecords,nativeTreesV4={update(c){film.update(c)}},craftV4={},everydayV4={},maraV4={};
cams[0]={position:[-39,land.H(-39,-11)+(mobile?2.8:1.9),-11],target:[-27,land.H(-27,-10)+.55,-10],fov:42};
cams[1]={position:[-13.0,land.H(-13,-40)+(mobile?2.6:1.84),-40],target:[2.0,land.H(2,-43)+1.25,-43],fov:38};
cams[2]=mobile?{position:[-32,86,6],target:[0,1,-38],fov:73}:{position:[0,98,-37.35],target:[0,1,-37.5],fov:66};
cams[3]={position:[-8,land.H(-8,-46)+1.65,-46],target:[-3,land.H(-3,-51)+.7,-51],fov:45};
cams[4]={position:[-34,land.H(-34,-49)+4.0,-49],target:[-43,land.H(-43,-54)+.3,-54],fov:46};
cams[5]=film.viewpoints[1];cams[6]=film.viewpoints[0];
setView(0);
const village={update(t){film.updateFire(t)},structuresAdded:film.results.ready.length,artifacts:film.results.ready};

const assetKeys=Object.keys(data.assets);
for(const [key,set] of Object.entries(data.assets)){
 set.instances=set.instances.filter(a=>{const [x,y,z]=a.position;if(/^(rimu|totara|kahikatea|mahoe|karamu|kanuka)-/.test(key))return false;return Math.abs(x)<=245&&z>=-245&&z<=22&&(Math.abs(x-land.creekX(-z))>land.creekWidth(-z)+.72||z>6);});
 for(const a of set.instances)a.position[1]=land.H(a.position[0],a.position[2])-.010;
}
async function prepareSpecies(key,item){
 try{const lods=await Promise.all((/^(pingao|beach-spinifex|harakeke|toetoe|pukio|oioi|silver-tussock)-/.test(key)?['near','hero']:['near']).map(s=>load(key+'-'+s)));const converted=lods.map(root=>{root.updateMatrixWorld(true);let list=[];root.traverse(m=>{if(m.isMesh){if(/rimu|totara|kahikatea|mahoe|kanuka|mamaku|karamu/.test(key)){if(m.material.name?.toLowerCase().includes('leaf')){m.material.color.multiply(new THREE.Color(.57,.92,.49));m.material.metalness=0;m.material.roughness=.88;m.material.envMapIntensity=.23;}}const mat=windMaterial(m,key);if(key!=='driftwood'&&mat&&!Array.isArray(mat)&&!mat.userData.nativeGrade){mat.userData.nativeGrade=true;mat.color?.multiply(new THREE.Color(.88,.75,.81));mat.envMapIntensity=.25;mat.roughness=Math.max(.83,mat.roughness??.83);}let inst=new THREE.InstancedMesh(m.geometry,mat,item.instances.length);inst.frustumCulled=false;inst.castShadow=true;inst.receiveShadow=true;inst.count=0;scene.add(inst);list.push({inst,local:m.matrixWorld.clone()});}});return list;});groups.push({item,lods:converted,key});progress();}
 catch(e){console.error(key,e);}
}
const entries=Object.entries(data.assets).filter(([,item])=>item.instances.length>0);loadTotal=entries.length+10;
for(let i=0;i<entries.length;i+=4){await Promise.all(entries.slice(i,i+4).map(([key,item])=>prepareSpecies(key,item)));if(i===12){updateInstances();renderer.render(scene,camera);document.querySelector('#loading').hidden=true;}}
function updateInstances(){
 if(nativeTreesV4?.update)nativeTreesV4.update(camera);
 const cam=camera.position;camera.updateMatrixWorld(true);frustum.setFromProjectionMatrix(frustumMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for (const {item,lods,key} of groups){let counts=Array(lods.length).fill(0);const offset=new THREE.Vector3(...item.offset);for(const a of item.instances){p.fromArray(a.position);const d=p.distanceTo(cam);const tree=p.z<-95||key.match(/rimu|totara|kahikatea|mahoe|kanuka|mamaku|karamu/);if(d>(mobile?65:110))continue;cullSphere.center.copy(p);cullSphere.center.y+=tree?3.8:.4;cullSphere.radius=tree?12:4.2;if(!frustum.intersectsSphere(cullSphere))continue;const i=lods.length===2&&d<(mobile?16:24)?1:0;if(mobile && d>(tree?130:50) && ((Math.round(a.position[0]*17)+Math.round(a.position[2]*13))%3===0))continue;const c=counts[i]++;q.setFromAxisAngle(yaw,a.rotation);scale.fromArray(a.scale);temp.compose(p,q,scale);tr.copy(offset).negate();temp.multiply(new THREE.Matrix4().makeTranslation(tr.x,tr.y,tr.z));for(const m of lods[i])m.inst.setMatrixAt(c,temp.clone().multiply(m.local));}for(let i=0;i<lods.length;i++)for(const m of lods[i]){m.inst.count=counts[i];m.inst.instanceMatrix.needsUpdate=true;}}
 const shadowMoved=cam.distanceTo(last)>15;last.copy(cam);lastQ.copy(camera.quaternion);if(shadowMoved)renderer.shadowMap.needsUpdate=true;
}
renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();scene.traverse(o=>{if(o.isMesh||o.isSprite)filterSceneMaterial(o.material,renderer);});renderer.shadowMap.autoUpdate=true;updateInstances();document.getElementById('loading').hidden=true;
let tour=false,flytour=false,t0=0,orbit=null,orbitT0=0;const walk=makeWalkingTour(land,mobile,data),fly=makeFlythrough(land,mobile,film.flyBounds),audio=makeAmbience(camera,land,document.getElementById('sound'));
const panel=document.getElementById('panel'),toggle=document.getElementById('menu-toggle'),tourButton=document.getElementById('tour'),flyButton=document.getElementById('flytour');
const phoneTools=document.getElementById('phone-tools'),phoneButton=document.getElementById('phone-look-toggle'),phoneCenter=document.getElementById('phone-recenter'),phoneHint=document.getElementById('phone-look-status'),menuPhone=document.getElementById('menu-phone-look'),welcomePhone=document.getElementById('welcome-motion-tour');
function phoneUI(s){
 const isOn=s.enabled, busy=s.status==='permission';
 for(const b of [phoneButton,menuPhone]){b.setAttribute('aria-pressed',String(isOn));b.disabled=busy;}
 phoneButton.textContent=busy?'Allow motion…':isOn?'Phone look: on':'Phone look';
 menuPhone.querySelector('small').textContent=busy?'Allow motion…':isOn?'Motion on — tap to stop':'Turn phone to look around';
 phoneCenter.hidden=!isOn;
 phoneHint.textContent=s.status==='waiting'?'Move your phone to calibrate':s.status==='denied'?'Motion permission unavailable. Touch to explore.':s.status==='unavailable'?'Motion sensors unavailable. Touch to explore.':'';
 phoneHint.hidden=!phoneHint.textContent;
}
const phoneLook=makePhoneLook({available:mobile,onChange:phoneUI});
if(phoneLook.supported){phoneTools.hidden=false;menuPhone.hidden=false;welcomePhone.hidden=false;phoneUI(phoneLook.state());}
async function togglePhone(){if(phoneLook.state().enabled){phoneLook.disable();}else await phoneLook.enable();}
phoneButton.onclick=togglePhone;menuPhone.onclick=()=>{togglePhone();menu(false);};phoneCenter.onclick=()=>phoneLook.recenter();

function menu(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));}
toggle.onclick=()=>menu(panel.hidden);
function stopTour(){tour=false;flytour=false;orbit=null;fly.reset();tourButton.setAttribute('aria-pressed','false');tourButton.innerHTML='<span>Hīkoi</span><small>Walking tour</small>';flyButton.setAttribute('aria-pressed','false');flyButton.innerHTML='<span>Haerenga ā-rangi</span><small>Flythrough</small>';}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{stopTour();const i=+b.dataset.view;setView(i);orbit=makeFeatureOrbit(i,camera,control,land,mobile);orbitT0=performance.now();audio.enable();menu(false);});
function startTour(){stopTour();audio.enable();tour=true;t0=performance.now();tourButton.setAttribute('aria-pressed','true');tourButton.innerHTML='<span>Hīkoi</span><small>Stop walking tour</small>';menu(false);}
tourButton.onclick=()=>{if(tour)stopTour();else startTour();menu(false);};
function startFly(){stopTour();audio.enable();flytour=true;t0=performance.now();flyButton.setAttribute('aria-pressed','true');flyButton.innerHTML='<span>Haerenga ā-rangi</span><small>Stop flythrough</small>';menu(false);}
flyButton.onclick=()=>{if(flytour)stopTour();else startFly();};
const welcome=document.getElementById('tour-welcome'),seenKey='pa-v5-welcome';
function markWelcome(){try{localStorage.setItem(seenKey,'yes');}catch{}}
function closeWelcome(start){audio.enable();markWelcome();welcome.close();if(start)startTour();}
document.getElementById('welcome-tour').onclick=()=>closeWelcome(true);
welcomePhone.onclick=()=>{phoneLook.enable();closeWelcome(true);};
document.getElementById('welcome-explore').onclick=()=>closeWelcome(false);
welcome.addEventListener('cancel',()=>{markWelcome();});
let showWelcome=true;try{showWelcome=localStorage.getItem(seenKey)!=='yes';}catch{}
if(showWelcome)welcome.showModal();
control.addEventListener('start',()=>{stopTour();menu(false);});
const keys=new Set(),moveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){menu(false);stopTour();return;}
 if(welcome.open||e.target?.matches?.('input,textarea,select')||!moveKeys.has(e.code))return;
 e.preventDefault();if(!keys.has(e.code))stopTour();keys.add(e.code);menu(false);
});
document.addEventListener('keyup',e=>{if(moveKeys.has(e.code)){keys.delete(e.code);e.preventDefault();}});window.addEventListener('blur',()=>keys.clear());
const kForward=new THREE.Vector3(),kRight=new THREE.Vector3(),kDelta=new THREE.Vector3(),kUp=new THREE.Vector3(0,1,0),kNext=new THREE.Vector3();
function moveCamera(dt){if(!keys.size||welcome.open)return;
 camera.getWorldDirection(kForward);kForward.y=0;if(kForward.lengthSq()<.001)kForward.set(0,0,-1);kForward.normalize();kRight.crossVectors(kForward,kUp).normalize();
 const fw=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),lr=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 if(!fw&&!lr)return;const alt=camera.position.y-land.H(camera.position.x,camera.position.z),speed=alt>8?Math.min(14,3+alt*.16):3.6;
 kDelta.copy(kForward).multiplyScalar(fw).addScaledVector(kRight,lr).normalize().multiplyScalar(speed*Math.min(dt,.05));kNext.copy(camera.position).add(kDelta);
 if(Math.abs(kNext.x)>245||kNext.z<-245||kNext.z>90)return;
 if(alt<5&&!walk.canMove(camera.position,kNext))return;
 const g=land.H(kNext.x,kNext.z);if(alt<5)kNext.y=Math.max(g+1.55,camera.position.y+g-land.H(camera.position.x,camera.position.z));
 kDelta.copy(kNext).sub(camera.position);camera.position.copy(kNext);control.target.add(kDelta);
}
let prevFrame=performance.now(),sampleStart=prevFrame,sampleFrames=0,slowWindows=0,fastWindows=0;
function adaptResolution(now){sampleFrames++;if(now-sampleStart<2500)return;const fps=sampleFrames*1000/(now-sampleStart);sampleStart=now;sampleFrames=0;
 if(fps<31){slowWindows++;fastWindows=0;}else if(fps>55){fastWindows++;slowWindows=0;}else{fastWindows=0;slowWindows=0;}
 let next=pixelRatio,min=Math.min(maxPixel,mobile?1.0:.80);
 if(slowWindows>=2){next=Math.max(min,pixelRatio-.15);slowWindows=0;}
 if(fastWindows>=3){next=Math.min(maxPixel,pixelRatio+.10);fastWindows=0;}
 if(Math.abs(next-pixelRatio)>.025){pixelRatio=next;renderer.setPixelRatio(pixelRatio);renderer.setSize(innerWidth,innerHeight);}
}
function animate(now){requestAnimationFrame(animate);const t=now/1000,dt=(now-prevFrame)/1000;prevFrame=now;windClock.value=t;village.update(t);land.update(t);creekDetail.update(t);audio.update(t);if(tour)walk.update(camera,control,(now-t0)/1000);else if(flytour)fly.update(camera,control,(now-t0)/1000);else if(orbit)orbit.update((now-orbitT0)/1000);else{moveCamera(dt);control.update();}phoneLook.apply(camera,dt);if(camera.position.distanceTo(last)>2||camera.quaternion.angleTo(lastQ)>.12)updateInstances();renderer.render(scene,camera);phoneLook.restore(camera);renderer.shadowMap.autoUpdate=false;adaptResolution(now);}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');window.__QA={curatedGroundcover,creekDetail:creekDetail.stats,filmAssets:film.results,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',ready:true,instances:groups.reduce((s,x)=>s+x.item.instances.length,0),modelGroups:groups.length,tourClearance:walk.qa,flythrough:fly.qa,flyPreview:(u)=>{stopTour();const v=fly.pose(u);camera.position.copy(v.position);control.target.copy(v.target);camera.fov=mobile?55:48;camera.updateProjectionMatrix();control.update();camera.rotateZ(v.bank||0);last.set(Infinity,Infinity,Infinity);},motion:()=>tour?'walking':flytour?'flythrough':orbit?'orbit':'free',phoneLook:()=>phoneLook.state(),cameraQuaternion:()=>camera.quaternion.toArray(),landscapeV4,nativeTreesV4,groundFloraV4,maraV4,craftV4,everydayV4,heroTrees,nativeClumps:botanicals.clumps,nativeBlades:botanicals.blades,roofDetails:roofDetail,groundDetails:dressing.count,structuresAdded:village.structuresAdded,artifacts:village.artifacts,dogs:0,stats:()=>({...renderer.info.render,pixelRatio}),view:setView,cameraPosition:()=>camera.position.toArray()};




















