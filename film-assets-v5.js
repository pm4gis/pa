import * as THREE from 'three';
import {filterSceneMaterial} from './water-v4.js';
const PLAN=[
 ['Whare_A',-19,39,-.25,1.10],['Whare_B',17,35,.17,1.15],['Whare_A',28,52,2.29,1.05],['Whare_C',-16,55,2.87,1.02],['Whare_B',3,57,2.65,1.14],['Whare_C',-22,29,.18,.86],['Whare_A',7,31,-.34,.91],['Whare_C',21,51,.44,.83],['Pataka',3.6,43,.07,1],['Pourewa',28.5,30.5,0,1],['CookingShelter',-3,51,.3,1],
 ['Firewood_Benchmark',-17.1,35,.8,.86],['Firewood_Benchmark',-3.1,47.8,.2,.37],['Waka_Tiwai',-29,10,.24,1],['Landing_Rollers_Paddles',-25,12,.4,1],['Hinaki_Woven',-20.7,16.5,.4,1],['Hinaki_Woven',-18.4,15.7,1.7,.92],['Fish_Tuna_Drying_Rack',-19,14,1.1,1],['Shell_Midden_Scatter',-35.8,18.5,.4,1.1],['Storage_Cover',-8.7,54,.94,1],['Whariki_Practical',-2.5,47,1.3,1],['Kete_Practical',-2.8,48.4,.4,1],['Kete_Practical',-17.2,37.9,1.7,.96],['Ordinary_Working_Objects',-1.7,49,.15,1],['Firewood_Benchmark',-15.6,38.5,1.4,.49],['Whariki_Practical',-14.6,37.7,1.25,.92],['Kete_Practical',-13.8,38.8,2.2,.91],['Ordinary_Working_Objects',-14.3,36.6,.5,.87],['Kete_Practical',-20.3,14.8,.8,.87],
 ['Mara_Ground_Drains',-43,54,0,1],['Mara_Kumara',-43,54,0,1],['Mara_Potato_Optional',-43,54,0,1],['Mara_Brush_Screen',-43,54,0,1],['Mara_Native_Margins',-43,54,0,1]
];
const DENSE_BUILDINGS=[["Whare_C",-12,31,-0.53,0.92],["Whare_A",-9.5,40,0.74,0.81],["Whare_C",-24,47,1.18,0.84],["Whare_A",-13,48,-0.7,0.86],["Whare_C",-10,60,0.38,0.86],["Whare_A",1,29,0.2,0.88],["Whare_C",10.5,39,-0.77,0.84],["Whare_A",23.7,42,2.28,0.83],["Whare_C",31,39,-0.58,0.83],["Whare_A",17.5,59,2.46,0.87],["Whare_C",12.1,49,0.65,0.82]];
const DENSE_GOODS=[["Firewood_Benchmark",-13.9,34.3,0.7,0.46],["Kete_Practical",-14.8,32.6,2,0.69],["Whariki_Practical",-10.6,34.4,0.25,0.72],["Ordinary_Working_Objects",-11.4,36.1,0.6,0.66],["Kete_Practical",-25.1,44.5,-0.6,0.71],["Firewood_Benchmark",-25.8,44.3,0.9,0.48],["Whariki_Practical",-19.3,48.5,0.3,0.74],["Kete_Practical",-20.1,47.9,1.6,0.86],["Ordinary_Working_Objects",-11.9,57,0.6,0.64],["Storage_Cover",-14.2,60.2,0.35,0.72],["Kete_Practical",-9.6,56.7,1.4,0.74],["Whariki_Practical",3.8,31.7,0.45,0.76],["Firewood_Benchmark",2.6,34.4,-0.7,0.45],["Kete_Practical",11.6,36.4,-0.6,0.86],["Whariki_Practical",13.8,39.4,-0.9,0.72],["Ordinary_Working_Objects",12.6,42.6,0.3,0.71],["Firewood_Benchmark",25.7,43.6,1.2,0.48],["Kete_Practical",25.8,40.8,0.25,0.82],["Storage_Cover",32.3,45.9,-0.5,0.67],["Whariki_Practical",30,43.9,0.5,0.73],["Ordinary_Working_Objects",19.6,56.1,1.1,0.69],["Kete_Practical",18.8,55.9,0.33,0.74],["Firewood_Benchmark",14.9,48.5,0.9,0.43],["Kete_Practical",14,50.4,2.1,0.7],["Hinaki_Woven",-23.1,10.1,0.6,0.85],["Hinaki_Woven",-20.4,10.7,1.12,0.74],["Landing_Rollers_Paddles",-31.9,6.6,0.25,0.86],["Waka_Tiwai",-13.5,8.7,0.16,0.72],["Kete_Practical",-15.9,12.4,0.75,0.77],["Fish_Tuna_Drying_Rack",-9.8,15.8,-0.31,0.76]];
PLAN.push(...DENSE_BUILDINGS,...DENSE_GOODS);
const FENCES=[[[-29,25],[-16,21],[-10.3,22.2]],[[-6.6,22.6],[-2,23],[15,21],[31,24],[40,35],[37,50],[27,62],[13.5,65.5]],[[9.5,66.6],[8,67],[-10,65],[-25,57],[-33,43],[-29,25]]];
const TREESETS=[
 ['mahoe_mature',[[-37,42,.91],[-40,64,.79],[43,60,.83],[-15,78,1.03]]],['ti-kouka_mature',[[-56,32,.85],[-58,64,1],[49,50,.83],[-27,70,.89],[-13,18,.62]]],['karamu_mature',[[-32,48,.65],[42,45,.81],[-49,77,.75],[12,74,.9]]],['kowhai_mature',[[32,68,.82],[-24,77,.91]]],['ngaio_young',[[-37,29,.84],[38,27,.71],[-55,20,.95],[-13,73,1],[28,75,.8]]],['ngaio_windswept',[[-29.8,37.2,.94],[-45,20,.92],[44,18,.83],[57,57,.85]]],['wharangi_mature',[[-43,68,.8],[-26,80,.92],[43,74,.9]]],['taupata_mature',[[-53,19,.8],[46,24,.83],[-40,20,.88]]],['kohekohe_mature',[[-20,85,.9],[14,88,1.05],[29,93,.85]]],['kanuka_mature',[[-45,85,.8],[45,88,.78]]],['manuka_mature',[[-57,80,.8],[55,76,.82]]]
];
function trs(x,y,r,s,land,base=null){const m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),r),v=new THREE.Vector3(x,base===null?land.H(x,-y)-.035:base,-y);return m.compose(v,q,new THREE.Vector3(...(Array.isArray(s)?s:[s,s,s])));}
function groundFitGarden(root,land,isGround=false){root.updateMatrixWorld(true);const out=new THREE.Group(),h0=land.H(-43,-54),cache=new Map(),vec=new THREE.Vector3();
const h=(x,z)=>land.H(-43+x,-54+z)-h0;
root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone(),a=g.attributes.position,positions=new Float32Array(a.count*3);
for(let i=0;i<a.count;i++){vec.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const edge=1-THREE.MathUtils.smoothstep(Math.max(Math.abs(vec.x)/7.15,Math.abs(vec.z)/12.1),.80,1.0);positions.set([vec.x,vec.y+h(vec.x,vec.z)-(isGround?.041*(1-edge):0),vec.z],i*3)}
const normals=g.attributes.normal;if(normals){const nx=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),v=new Float32Array(normals.count*3);for(let i=0;i<normals.count;i++){vec.fromBufferAttribute(normals,i).applyMatrix3(nx).normalize();v.set([vec.x,vec.y,vec.z],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(v,3))}
g.setAttribute('position',new THREE.BufferAttribute(positions,3));g.computeBoundingBox();g.computeBoundingSphere();out.add(new THREE.Mesh(g,o.material));});return out;}
function batch(root,matrices,scene,shadow=true){root.updateMatrixWorld(true);let draws=0,triangles=0,meshes=[];root.traverse(o=>{if(!o.isMesh)return;const m=new THREE.InstancedMesh(o.geometry,o.material,matrices.length);for(let k=0;k<matrices.length;k++)m.setMatrixAt(k,matrices[k].clone().multiply(o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);meshes.push(m);draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*matrices.length;});return {draws,triangles,meshes}}
export async function addFilmAssets(scene,land,loader,mobile,camera,progress=()=>{},renderer=null) {
 const manifest=await fetch('./FilmAssets/catalog.json').then(r=>r.json());const forestLayout=await fetch('./forest-layout-v5.json').then(r=>r.json());
 const plans=new Map();function push(key,m){if(!plans.has(key))plans.set(key,[]);plans.get(key).push(m)}
 for(const [key,x,y,r,s] of PLAN)push(key,trs(x,y,r,s,land,key.startsWith('Mara_')?land.H(x,-y)+.041:null));
 const sections=[];let seed=96531;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(const line of FENCES)for(let i=0;i<line.length-1;i++){const [x,y]=line[i],[a,b]=line[i+1],L=Math.hypot(a-x,b-y),n=Math.max(1,Math.round(L/4.23)),r=Math.atan2(b-y,a-x);for(let k=0;k<n;k++){const t=(k+.5)/n;const X=x+(a-x)*t,Y=y+(b-y)*t,sc=[L/n/4.23,1+rng()*.08,.93+rng()*.12];sections.push({X,Y,r,sc,m:trs(X,Y,r,sc,land)});if(!manifest.Palisade_Posts)push('Palisade',sections.at(-1).m);}}
 const flyBounds=[];
 function recordFlightBounds(key,root,mats){root.updateMatrixWorld(true);const local=new THREE.Box3().setFromObject(root);if(local.isEmpty())return;for(const m of mats){const b=local.clone().applyMatrix4(m);flyBounds.push({key,min:b.min.toArray(),max:b.max.toArray()});}}
 const results={ready:[],missing:[],draws:0,triangles:0};const treeRecords=[],treeGroups=[],smallGroups=[];function filtered(root){if(renderer)root.traverse(o=>{if(o.isMesh){filterSceneMaterial(o.material,renderer);for(const mat of (Array.isArray(o.material)?o.material:[o.material]))if(mat&&/Kūmara leaves|Potato compound leaves/i.test(mat.name)&&!mat.userData.paCropTone){mat.userData.paCropTone=true;mat.color.multiply(new THREE.Color(.94,.79,.88));mat.envMapIntensity=.33;mat.roughness=.87}else if(mat&&/species leaf surface|leaflets|foliage/i.test(mat.name)&&!mat.userData.paLeafTone){mat.userData.paLeafTone=true;const n=mat.name.toLowerCase(),rgb=n.includes('mahoe')?[.74,.52,.61]:n.includes('ngaio')?[.74,.56,.66]:n.includes('karamu')?[.67,.50,.55]:n.includes('wharangi')?[.70,.55,.64]:n.includes('taupata')?[.73,.52,.58]:n.includes('kohekohe')?[.70,.54,.65]:n.includes('kouka')?[.83,.66,.62]:[.75,.57,.64];mat.color.multiply(new THREE.Color(...rgb));mat.envMapIntensity=.19;mat.roughness=.87}}});return root}
 async function loadAsset(key,mats,tree=false){const row=manifest[key];if(!row){results.missing.push(key);return}try{if(typeof row==='object'&&row.far){const names=['far','medium','near'],lods=[null,null,null],g=await loader.loadAsync('./FilmAssets/'+row.far);const model=filtered(key.startsWith('Mara_')?groundFitGarden(g.scene,land):g.scene);recordFlightBounds(key,model,mats);lods[0]=treeMeshes(model,mats.length,true);treeGroups.push({key,mats,lods,row,names,pending:new Set(),kind:key.startsWith('Mara_')?'garden':'architecture'});results.ready.push(key);progress(key);return}const g=await loader.loadAsync('./FilmAssets/'+(typeof row==='string'?row:row.near||row.medium));const model=filtered(key.startsWith('Mara_')?groundFitGarden(g.scene,land,key==='Mara_Ground_Drains'):g.scene);recordFlightBounds(key,model,mats);const q=batch(model,mats,scene,!tree||!mobile);results.ready.push(key);results.draws+=q.draws;results.triangles+=q.triangles;if(/Hinaki|Kete|Whariki|Working_Objects|Shell_Midden/.test(key))smallGroups.push({mats,meshes:q.meshes});progress(key);}catch(e){results.missing.push(key);console.error('Film asset',key,e);}}
 if(manifest.Palisade_Posts&&manifest.Palisade_Rails){
  try{
   const pg=await loader.loadAsync('./FilmAssets/'+manifest.Palisade_Posts),rg=await loader.loadAsync('./FilmAssets/'+manifest.Palisade_Rails);
   const posts=pg.scene.children.filter(o=>o.userData.originalBaseCenter),ordinary=posts.filter(o=>!o.userData.structural),byType=new Map(posts.map(o=>[o,[]]));
   for(const section of sections){for(const target of posts){
     const structural=target.userData.structural,model=structural?target:ordinary[Math.floor(rng()*ordinary.length)],anchor=new THREE.Vector3(...target.userData.originalBaseCenter).applyMatrix4(section.m);
     const jitter=structural?0:(rng()-.5)*.06,rot=section.r+(structural?0:(rng()-.5)*.38),sc=structural?[1,section.sc[1],1]:[.86+rng()*.24,.87+rng()*.28,.90+rng()*.22];
     byType.get(model).push(trs(anchor.x+jitter,-anchor.z+jitter,rot,sc,land));
   }}
   for(const [node,mats] of byType)if(mats.length){recordFlightBounds('Palisade_Posts',node,mats);const q=batch(filtered(node),mats,scene,true);results.draws+=q.draws;results.triangles+=q.triangles}
   recordFlightBounds('Palisade_Rails',rg.scene,sections.map(q=>q.m));const rails=batch(filtered(rg.scene),sections.map(q=>q.m),scene,true);results.draws+=rails.draws;results.triangles+=rails.triangles;results.ready.push('Palisade_Posts','Palisade_Rails');
   if(manifest.Palisade_Lashings&&!mobile){const lg=await loader.loadAsync('./FilmAssets/'+manifest.Palisade_Lashings);const l=batch(filtered(lg.scene),sections.map(q=>q.m),scene,true);results.draws+=l.draws;results.triangles+=l.triangles;results.ready.push('Palisade_Lashings')}
  }catch(e){console.error('Palisade independent kit',e);results.missing.push('Palisade_Posts')}
 }
 // Soft, physically situated contact occlusion supplements sunlight shadows
 // under actual building footprints. Authored footprints, no decorative blobs.
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=128;const ctx=contactCanvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,2,64,64,63);grad.addColorStop(0,'rgba(18,15,11,.68)');grad.addColorStop(.38,'rgba(18,15,11,.40)');grad.addColorStop(.72,'rgba(18,15,11,.16)');grad.addColorStop(1,'rgba(18,15,11,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const contactTex=new THREE.CanvasTexture(contactCanvas);contactTex.colorSpace=THREE.SRGBColorSpace;contactTex.minFilter=THREE.LinearMipmapLinearFilter;
 const contactMat=new THREE.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false,opacity:.49,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});const cp=[];
 for(const [key,x,y,rot,scale] of PLAN){let sz=null;if(key==='Whare_A')sz=[2.0,2.6];else if(key==='Whare_B')sz=[2.4,3.2];else if(key==='Whare_C')sz=[2.1,2.8];else if(key==='Pataka')sz=[.39,.46];else if(key==='CookingShelter')sz=[1.5,1.5];else if(key==='Pourewa')sz=[1.45,1.45];if(sz)cp.push([x,y,rot,sz[0]*scale,sz[1]*scale]);}
 for(const [x,y,r,sx,sz] of cp){const g=new THREE.PlaneGeometry(2,2,6,6);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)*sx,v=a.getZ(i)*sz,xx=x+Math.cos(r)*u+Math.sin(r)*v,zz=-y-Math.sin(r)*u+Math.cos(r)*v;a.setXYZ(i,xx,land.H(xx,zz)+.014,zz);}a.needsUpdate=true;const m=new THREE.Mesh(g,contactMat);m.name='Subtle building contact shadow';m.renderOrder=1;scene.add(m);}
 const seq=[...plans.entries()];for(let i=0;i<seq.length;i+=2)await Promise.all(seq.slice(i,i+2).map(([key,ms])=>loadAsset(key,ms)));
 // Each real species has a high, medium and ultra-light every-leaf LOD. Assign
 // visible individuals to instanced meshes, never draw all near copies.
 function treeMeshes(root,count,shadow=!mobile){root.updateMatrixWorld(true);const parts=[];root.traverse(o=>{if(!o.isMesh)return;const m=new THREE.InstancedMesh(o.geometry,o.material,count);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=shadow;scene.add(m);parts.push({mesh:m,local:o.matrixWorld.clone()});});return parts}
 for(const [key,locations] of TREESETS){if(['kowhai_mature','kanuka_mature','manuka_mature'].includes(key))continue;
  const row=manifest[key];if(!row){if(!['wharangi_mature','taupata_mature','kohekohe_mature','kanuka_mature','manuka_mature'].includes(key))results.missing.push(key);continue}
  try{
   const angles=[.6,3.1,5.2,1.4,4.6,2.3];const locs=[...locations.map(([x,y,s],i)=>[x,y,s,angles[i%angles.length]]),...forestLayout.filter(q=>q[0]===key).map(q=>q.slice(1))];const mats=locs.map(([x,y,s,a,sy])=>trs(x,y,a,sy?[s,sy,s]:s,land));
   const names=['far','medium','near','ultra'];const lods=[null,null,null,null];
   const first=row.far?0:row.medium?1:2;const g=await loader.loadAsync('./FilmAssets/'+row[names[first]]);recordFlightBounds(key,g.scene,mats);lods[first]=treeMeshes(filtered(g.scene),mats.length);if(row.ultra){const u=await loader.loadAsync('./FilmAssets/'+row.ultra);lods[3]=treeMeshes(filtered(u.scene),mats.length,!mobile)}
   treeGroups.push({key,mats,lods,row,names,pending:new Set()});treeRecords.push({key,count:locs.length,lods:names.filter((name,i)=>lods[i])});results.ready.push(key);progress(key);
  }catch(e){results.missing.push(key);console.error('Film tree',key,e)}
 }
 const frustum=new THREE.Frustum(),fm=new THREE.Matrix4(),sphere=new THREE.Sphere(),pos=new THREE.Vector3();let last=new THREE.Vector3(Infinity,0,0),lastQ=new THREE.Quaternion();
 function ensure(group,i,cam){if(group.lods[i]||group.pending.has(i)||!group.row[group.names[i]])return;group.pending.add(i);loader.loadAsync('./FilmAssets/'+group.row[group.names[i]]).then(g=>{group.lods[i]=treeMeshes(filtered(group.kind==='garden'?groundFitGarden(g.scene,land):g.scene),group.mats.length,group.kind==='architecture'||group.kind==='garden'||!mobile);if(renderer)renderer.shadowMap.needsUpdate=true;last.set(Infinity,0,0);update(cam)}).catch(e=>console.error('Tree LOD',group.key,e)).finally(()=>group.pending.delete(i))}
 function update(cam){if(cam.position.distanceTo(last)<1.2&&cam.quaternion.angleTo(lastQ)<.07)return;cam.updateMatrixWorld(true);frustum.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const visible=[];for(const group of treeGroups)for(const m of group.mats){pos.setFromMatrixPosition(m);const d=pos.distanceTo(cam.position);sphere.center.copy(pos);sphere.center.y+=3.2;sphere.radius=7.8;if(d<220&&frustum.intersectsSphere(sphere))visible.push({group,m,d})}
  visible.sort((a,b)=>a.d-b.d);let mediums=0,nears=0,archNear=0,farTrees=0;const counts=new Map(treeGroups.map(g=>[g,[0,0,0,0]]));
  for(const {group,m,d} of visible){let ix=(!group.kind&&d>(mobile?39:54)&&group.lods[3])?3:0;if(group.kind!=='architecture'&&group.kind!=='garden'&&d>32&&farTrees++>(mobile?110:150))continue;if(group.kind==='garden'){if(d<(mobile?19:29)){ensure(group,2,cam);if(group.lods[2])ix=2}}else if(group.kind==='architecture'){if(d<(mobile?10:15)&&archNear<(mobile?2:4)){ensure(group,2,cam);archNear++;if(group.lods[2])ix=2;else if(group.lods[1])ix=1}else if(d<(mobile?20:37)){ensure(group,1,cam);if(group.lods[1])ix=1}}else if(!mobile&&d<13&&nears<1){ensure(group,2,cam);nears++;if(group.lods[2])ix=2;else if(group.lods[1])ix=1}else if(d<(mobile?15:38)&&mediums<(mobile?1:3)){ensure(group,1,cam);mediums++;if(group.lods[1])ix=1}if(!group.lods[ix])ix=group.lods.findIndex(x=>x);if(ix<0)continue;const slot=counts.get(group)[ix]++;for(const {mesh,local} of group.lods[ix])mesh.setMatrixAt(slot,m.clone().multiply(local))}
  for(const g of treeGroups)for(let i=0;i<g.lods.length;i++)if(g.lods[i])for(const {mesh} of g.lods[i]){mesh.count=counts.get(g)[i];mesh.instanceMatrix.needsUpdate=true}
  for(const g of smallGroups){const show=g.mats.some(m=>pos.setFromMatrixPosition(m).distanceTo(cam.position)<(mobile?28:40));for(const mesh of g.meshes)mesh.visible=show;}last.copy(cam.position);lastQ.copy(cam.quaternion);
 }
 // A single small cooking flame; visual scale and position remain modest.
 const firePos=new THREE.Vector3(-3.1,land.H(-3.1,-47.8)+.1,-47.8),flames=[],smoke=[];
 function spriteMap(isSmoke){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  if(isSmoke){const g=ctx.createRadialGradient(64,65,2,64,64,60);g.addColorStop(0,'rgba(123,119,113,.60)');g.addColorStop(.36,'rgba(147,143,135,.34)');g.addColorStop(.75,'rgba(165,159,151,.10)');g.addColorStop(1,'rgba(170,167,162,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)}
  else{const g=ctx.createRadialGradient(62,92,1,64,72,69);g.addColorStop(0,'rgba(255,245,183,1)');g.addColorStop(.23,'rgba(255,196,65,.98)');g.addColorStop(.55,'rgba(240,100,20,.86)');g.addColorStop(.85,'rgba(173,42,7,.35)');g.addColorStop(1,'rgba(103,18,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(28,112);ctx.bezierCurveTo(19,83,59,74,49,38);ctx.bezierCurveTo(45,23,67,13,64,4);ctx.bezierCurveTo(87,40,99,53,88,82);ctx.bezierCurveTo(105,99,80,119,64,119);ctx.bezierCurveTo(48,119,29,117,28,112);ctx.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 }
 const ft=spriteMap(false),st=spriteMap(true);
 for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.renderOrder=4;scene.add(s);flames.push(s)}
 for(let i=0;i<15;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,opacity:.22}));s.renderOrder=5;scene.add(s);smoke.push(s)}
 const ember=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.36}));s.renderOrder=4;scene.add(s);ember.push(s)}
 const light=new THREE.PointLight(0xff9d43,.64,3.5);light.position.copy(firePos);scene.add(light);
 function updateFire(t){
  for(let i=0;i<flames.length;i++){const f=.74+.19*Math.sin(t*5.6+i*2.71)+.09*Math.sin(t*11.1+i),a=i*2.39,base=.05+.026*(i%3);const h=(.14+.035*(i%4))*f;flames[i].position.copy(firePos).add(new THREE.Vector3(base*Math.cos(a)+.014*Math.sin(t*3+i),h*.50,base*Math.sin(a)));flames[i].scale.set(.10*f,h*1.6,1);flames[i].material.opacity=.55+.25*f;flames[i].material.rotation=.13*Math.sin(t*2.4+i);}
  for(let i=0;i<ember.length;i++){const a=i*2.4;ember[i].position.copy(firePos).add(new THREE.Vector3(.115*Math.cos(a),.012,.115*Math.sin(a)));ember[i].scale.set(.065,.033,1);ember[i].material.opacity=.27+.15*Math.sin(t*3+i);}
  for(let i=0;i<smoke.length;i++){const u=(t*.13+i/smoke.length)%1;smoke[i].position.copy(firePos).add(new THREE.Vector3(u*.78+.07*Math.sin(7*u+i),.19+u*1.72,-u*.28+.045*Math.cos(9*u+i)));smoke[i].scale.setScalar(.15+u*.54);smoke[i].material.opacity=(1-u)**1.4*.34;smoke[i].material.rotation=u*.36+.11*Math.sin(i);}
  light.intensity=.63+.14*Math.sin(t*7.5)+.09*Math.sin(t*13.2);
 }
 update(camera);
 return {results,treeRecords,flyBounds,viewpoints:[
 {position:[-39,land.H(-39,-13)+1.75,-13],target:[-28,land.H(-28,-10)+.6,-10],fov:45},
 {position:[-54,land.H(-54,-24)+2,-24],target:[-62,land.H(-62,-31)+.1,-31],fov:44}],update,updateFire};
}
















