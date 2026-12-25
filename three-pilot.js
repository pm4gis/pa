import {addFilmAssets} from './film-assets-v5.js';
import {addGroundFloraV4} from './ground-flora-v4.js';
import {addMaraV4} from './mara-v4.js';
import {addNativeTreesV4} from './native-trees-v4.js';
import {addCraftV4} from './craft-v4.js';
import {addEverydayV4} from './everyday-v4.js';
import {addLandscapeV4} from './landscape-v4.js';
import {filterSceneMaterial} from './water-v4.js';
import {coastalTrees} from './coastal-trees.js';
import {refineRoofs} from './roof-detail.js';
import {detailedCoastalPlants} from './botanical-detail.js';
import {architectureLookdev} from './physical-detail.js';
import {groundDressing} from './ground-dressing.js';
import {makeWalkingTour} from './walking-tour-v4.js';
import {makeAmbience} from './ambience-v4.js';
import {weatherMaterial,windMaterial,windClock} from './realism-detail.js';
import {makeCoastalLandscape} from './coastal-landscape.js';
import {makeKuri} from './kuri.js';
import {buildVillageLife} from './village-life.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.setSize(innerWidth,innerHeight);let maxPixel=Math.min(devicePixelRatio,mobile?2:1.5),pixelRatio=Math.min(maxPixel,mobile?1.65:1.5);renderer.setPixelRatio(pixelRatio);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.AgXToneMapping;renderer.toneMappingExposure=1.04;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa7b5bb);scene.fog=new THREE.FogExp2(0xaab9c0,.0024);
const camera=new THREE.PerspectiveCamera(37,innerWidth/innerHeight,.07,500),control=new OrbitControls(camera,renderer.domElement);control.enableDamping=true;control.dampingFactor=.09;control.maxPolarAngle=Math.PI/2-.018;control.minDistance=.25;control.maxDistance=180;control.target.set(0,2,-35);
const hemi=new THREE.HemisphereLight(0xc7dcea,0x83725f,.56);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe7bd,2.62);sun.position.set(-73,47,76);sun.target.position.set(0,0,-30);scene.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-90,right:90,top:85,bottom:-85,near:1,far:240});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(mobile?2048:4096,mobile?2048:4096);sun.shadow.normalBias=.018;sun.shadow.bias=-.00008;sun.shadow.radius=2.6;
new HDRLoader().load('coastal.hdr',tex=>{tex.mapping=THREE.EquirectangularReflectionMapping;scene.environment=tex;scene.environmentIntensity=.59;scene.background=tex;scene.backgroundIntensity=.72;});
const loader=new GLTFLoader();const ktx=new KTX2Loader().setTranscoderPath('./vendor/addons/libs/basis/').detectSupport(renderer);loader.setKTX2Loader(ktx);loader.setMeshoptDecoder(MeshoptDecoder);await MeshoptDecoder.ready;
const data=await fetch('native-layout.json').then(r=>r.json());const cams=Object.values(data.cameras);if(mobile){cams[0].target=[-29.2,1.7,-19.9];cams[0].position=[-41.5,4.12,-11.5];cams[1].position=[-7.6,3.85,-35.8];cams[1].target=[4.2,2.20,-43];cams[2].position=[-56,40,29];cams[2].target=[1,1.5,-35];}
function setView(i){const c=cams[i];camera.position.fromArray(c.position);camera.fov=mobile?Math.max(49,c.fov):c.fov;camera.updateProjectionMatrix();control.target.fromArray(c.target);control.update();last.set(Infinity,Infinity,Infinity);}
const lastQ=new THREE.Quaternion(),frustum=new THREE.Frustum(),frustumMatrix=new THREE.Matrix4(),cullSphere=new THREE.Sphere();
const last=new THREE.Vector3(Infinity,Infinity,Infinity),temp=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),tr=new THREE.Vector3(),p=new THREE.Vector3(),yaw=new THREE.Vector3(0,1,0);
setView(0);let groups=[],loadDone=0,loadTotal=Object.keys(data.assets).length+10;
const prog=document.querySelector('#progress');
const progress=()=>{prog.textContent=`Loading coastal landscape ${++loadDone}/${loadTotal}`};
async function load(name){return (await loader.loadAsync('Streamed/'+(name==='ground'?(mobile?'ground-light-mobile':'ground-light-web'):name==='architecture'?'architecture-detail':name)+'.gltf')).scene;}
const physicalMaterials=await architectureLookdev(new THREE.TextureLoader());
const blocks=['shore-small-stones','strandline','courtyard-detritus'];
for (const name of blocks){try{const obj=await load(name);obj.traverse(m=>{if(m.isMesh){m.receiveShadow=true;if(['architecture','palisade','workspaces'].includes(name))physicalMaterials(m.material);m.castShadow=name!=='ground'&&name!=='context'&&!['shore-small-stones','strandline','courtyard-detritus','cultivation'].includes(name);if(name==='ground'){m.material=new THREE.MeshBasicMaterial({map:m.material.map,side:THREE.DoubleSide,toneMapped:true});m.receiveShadow=false;}}});scene.add(obj);progress()}catch(e){console.error(name,e);}}
const land=await makeCoastalLandscape(scene,mobile);
const landscapeV4=addLandscapeV4(scene,land,mobile);
const groundFloraV4=addGroundFloraV4(scene,land,mobile);
const dressing=groundDressing(scene,land,mobile);
const botanicals=detailedCoastalPlants(scene,land);
const film=await addFilmAssets(scene,land,loader,mobile,camera,()=>progress(),renderer);
const dogs=makeKuri(scene,land.H);
const roofDetail=0,heroTrees=film.treeRecords,nativeTreesV4={update(c){film.update(c)}},craftV4={},everydayV4={},maraV4={};
cams[0]={position:[-39,land.H(-39,-11)+(mobile?2.8:1.9),-11],target:[-27,land.H(-27,-10)+.55,-10],fov:42};
cams[1]={position:[-13.0,land.H(-13,-40)+(mobile?2.6:1.84),-40],target:[2.0,land.H(2,-43)+1.25,-43],fov:38};
cams[2]={position:[-58,40,20],target:[0,2,-38],fov:39};
cams[3]={position:[-8,land.H(-8,-46)+1.65,-46],target:[-3,land.H(-3,-51)+.7,-51],fov:45};
cams[4]={position:[-34,land.H(-34,-49)+4.0,-49],target:[-43,land.H(-43,-54)+.3,-54],fov:46};
cams[5]=film.viewpoints[1];cams[6]=film.viewpoints[0];
setView(0);
const village={update(t){film.updateFire(t)},structuresAdded:film.results.ready.length,artifacts:film.results.ready};
let newSeed=21508;const rng=()=>{newSeed=(Math.imul(newSeed,1664525)+1013904223)>>>0;return newSeed/4294967296;};
const assetKeys=Object.keys(data.assets);
for(const [key,set] of Object.entries(data.assets)){
 set.instances=set.instances.filter(a=>{const [x,y,z]=a.position;if(/^(rimu|totara|kahikatea|mahoe|karamu|kanuka)-/.test(key))return false;return Math.abs(x)<=245&&z>=-245&&z<=22&&(Math.abs(x-land.creekX(-z))>land.creekWidth(-z)+.72||z>6);});
 for(const a of set.instances)a.position[1]=land.H(a.position[0],a.position[2])-.010;
}
function tuft(spec,x,z,f=1){
 const keys=assetKeys.filter(k=>k.startsWith(spec+'-'));if(!keys.length)return;
 const key=keys[Math.floor(rng()*keys.length)],set=data.assets[key],base=set.instances[Math.floor(rng()*Math.max(1,set.instances.length))]?.scale||[.8,.8,.8];set.instances.push({position:[x,land.H(x,z)-.012,z],scale:base.map(q=>q*f),rotation:rng()*Math.PI*2});
}
// Native bank edges and irregular living ground in the unused margins. Keep clear walking paths.
for(let i=0;i<220;i++){let v=6+rng()*172,x=land.creekX(v)+(rng()<.5?-1:1)*(2.15+rng()*1.8);tuft(['harakeke','oioi','pukio','toetoe'][Math.floor(rng()*4)],x,-v,.50+rng()*.85);}
const pockets=[[-24,-29,3,2,34],[-21,-47,2.2,3.6,30],[-25,-50,2.4,2,25],[23,-26,4,1.8,30],[31,-39,2,3.5,27],[27,-57,3,2.5,40],[9,-63,4,1.7,35],[-15,-60,2.7,3,27],[-31,-22,4,2.5,30],[41,-21,5,3,40],[-53,-28,3.5,4,40]];
for(const [x,z,rx,rz,n] of pockets)for(let i=0;i<n;i++){let a=rng()*6.28,t=Math.sqrt(rng()),xx=x+Math.cos(a)*rx*t,zz=z+Math.sin(a)*rz*t;if(Math.abs(xx-land.creekX(-zz))<2.5)continue;tuft(['silver-tussock','beach-spinifex','pingao'][Math.floor(rng()*3)],xx,zz,.27+rng()*.48);}
// Transitions around inhabited edges, with asymmetric native tussock and damp pockets.
// Open travel routes remain clear; placement uses different shapes and distances.
const innerPockets=[[-13.9,-36.9,1.25,1.4,17],[-23.6,-43.1,2.0,1.6,19],[-17.3,-51.4,2.1,1.55,18],[-6.7,-56.4,1.5,1.3,15],[11.8,-36.9,1.9,1.35,15],[19.5,-41.1,1.2,1.6,15],[22.3,-55.3,2.2,1.45,19],[29.1,-46.8,1.65,1.95,18],[-24.4,-24.3,1.4,1.2,14],[8.9,-24.2,1.6,1.25,16]];
for(const [x,z,rx,rz,n] of innerPockets)for(let k=0;k<n;k++){const a=rng()*6.283,t=Math.sqrt(rng());const X=x+Math.cos(a)*rx*t,Z=z+Math.sin(a)*rz*t;tuft('silver-tussock',X,Z,.50+rng()*.67);}
for(let i=0;i<185;i++){let x=(rng()-.5)*480,v=105+135*rng();if(Math.abs(x)<75&&v<135)continue;tuft('silver-tussock',x,-v,.45+rng()*.8);}
async function prepareSpecies(key,item){
 try{const lods=await Promise.all((/^(pingao|beach-spinifex|harakeke|toetoe|pukio|oioi|silver-tussock)-/.test(key)?['near','far','hero']:['near','far']).map(s=>load(key+'-'+s)));const converted=lods.map(root=>{root.updateMatrixWorld(true);let list=[];root.traverse(m=>{if(m.isMesh){if(/rimu|totara|kahikatea|mahoe|kanuka|mamaku|karamu/.test(key)){if(m.material.name?.toLowerCase().includes('leaf')){m.material.color.multiply(new THREE.Color(.57,.92,.49));m.material.metalness=0;m.material.roughness=.88;m.material.envMapIntensity=.23;}}let inst=new THREE.InstancedMesh(m.geometry,windMaterial(m,key),item.instances.length);inst.frustumCulled=false;inst.castShadow=true;inst.receiveShadow=true;inst.count=0;scene.add(inst);list.push({inst,local:m.matrixWorld.clone()});}});return list;});groups.push({item,lods:converted,key});progress();}
 catch(e){console.error(key,e);}
}
// A broken dune ribbon and small pockets of shell wrack, following the shoreline.
for(let k=0;k<12;k++){const x=-51+k*9.8+(rng()-.5)*4,v=land.shoreAt(x)+5+rng()*4;
 for(let i=0;i<19;i++){let xx=x+(rng()-.5)*5,z=-v+(rng()-.5)*3;
  if(Math.abs(xx-land.creekX(-z))>4)tuft(i%3===0?'pingao':'beach-spinifex',xx,z,.35+rng()*.48);}
}
const entries=Object.entries(data.assets).filter(([,item])=>item.instances.length>0);loadTotal=entries.length+10;
for(let i=0;i<entries.length;i+=4){await Promise.all(entries.slice(i,i+4).map(([key,item])=>prepareSpecies(key,item)));if(i===12){updateInstances();renderer.render(scene,camera);document.querySelector('#loading').hidden=true;}}
function updateInstances(){
 if(nativeTreesV4?.update)nativeTreesV4.update(camera);
 const cam=camera.position;camera.updateMatrixWorld(true);frustum.setFromProjectionMatrix(frustumMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for (const {item,lods,key} of groups){let counts=Array(lods.length).fill(0);const offset=new THREE.Vector3(...item.offset);for(const a of item.instances){p.fromArray(a.position);const d=p.distanceTo(cam);const tree=p.z<-95||key.match(/rimu|totara|kahikatea|mahoe|kanuka|mamaku|karamu/);if(d>(mobile?(tree?165:64):(tree?220:105)))continue;cullSphere.center.copy(p);cullSphere.center.y+=tree?3.8:.4;cullSphere.radius=tree?12:4.2;if(!frustum.intersectsSphere(cullSphere))continue;const i=lods.length===3&&d<(mobile?5.5:9)?2:d<(tree?(mobile?35:56):(mobile?8:20))?0:1;if(mobile && d>(tree?130:50) && ((Math.round(a.position[0]*17)+Math.round(a.position[2]*13))%3===0))continue;const c=counts[i]++;q.setFromAxisAngle(yaw,a.rotation);scale.fromArray(a.scale);temp.compose(p,q,scale);tr.copy(offset).negate();temp.multiply(new THREE.Matrix4().makeTranslation(tr.x,tr.y,tr.z));for(const m of lods[i])m.inst.setMatrixAt(c,temp.clone().multiply(m.local));}for(let i=0;i<lods.length;i++)for(const m of lods[i]){m.inst.count=counts[i];m.inst.instanceMatrix.needsUpdate=true;}}
 const shadowMoved=cam.distanceTo(last)>15;last.copy(cam);lastQ.copy(camera.quaternion);if(shadowMoved)renderer.shadowMap.needsUpdate=true;
}
renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();scene.traverse(o=>{if(o.isMesh||o.isSprite)filterSceneMaterial(o.material,renderer);});renderer.shadowMap.autoUpdate=true;updateInstances();document.getElementById('loading').hidden=true;
let tour=false,t0=0;const walk=makeWalkingTour(land,mobile,data),audio=makeAmbience(camera,land,document.getElementById('sound'));
const panel=document.getElementById('panel'),toggle=document.getElementById('menu-toggle'),tourButton=document.getElementById('tour');
function menu(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));}
toggle.onclick=()=>menu(panel.hidden);
function stopTour(){tour=false;tourButton.setAttribute('aria-pressed','false');tourButton.innerHTML='<span>Haerenga</span><small>Guided tour</small>';}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{stopTour();setView(+b.dataset.view);menu(false);});
function startTour(){tour=true;t0=performance.now();tourButton.setAttribute('aria-pressed','true');tourButton.innerHTML='<span>Haerenga</span><small>Stop tour</small>';menu(false);}
tourButton.onclick=()=>{if(tour)stopTour();else startTour();menu(false);};
const welcome=document.getElementById('tour-welcome'),seenKey='pa-v5-welcome';
function markWelcome(){try{localStorage.setItem(seenKey,'yes');}catch{}}
function closeWelcome(start){markWelcome();welcome.close();if(start)startTour();}
document.getElementById('welcome-tour').onclick=()=>closeWelcome(true);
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
function animate(now){requestAnimationFrame(animate);const t=now/1000,dt=(now-prevFrame)/1000;prevFrame=now;windClock.value=t;village.update(t);land.update(t);dogs.update(t);audio.update(t);if(tour)walk.update(camera,control,(now-t0)/1000);else{moveCamera(dt);control.update();}if(camera.position.distanceTo(last)>2||camera.quaternion.angleTo(lastQ)>.12)updateInstances();renderer.render(scene,camera);renderer.shadowMap.autoUpdate=false;adaptResolution(now);}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');window.__QA={filmAssets:film.results,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',ready:true,instances:groups.reduce((s,x)=>s+x.item.instances.length,0),modelGroups:groups.length,tourClearance:walk.qa,landscapeV4,nativeTreesV4,groundFloraV4,maraV4,craftV4,everydayV4,heroTrees,nativeClumps:botanicals.clumps,nativeBlades:botanicals.blades,roofDetails:roofDetail,groundDetails:dressing.count,structuresAdded:village.structuresAdded,artifacts:village.artifacts,dogs:dogs.dogs,stats:()=>({...renderer.info.render,pixelRatio}),view:setView,cameraPosition:()=>camera.position.toArray()};





