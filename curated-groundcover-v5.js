import * as THREE from 'three';
import {filterSceneMaterial} from './water-v4.js';
// Six individually composed planting pockets; each clump is an actual, curated
// Blender study. There is no runtime generation of plant shapes or placement.
const authored=[
 ['fern_A',-63.8,-23.6,.86,1.3],['fern_B',-64.4,-28.5,.68,4.1],
 ['fern_A',-56.6,-36.4,.75,.8],['fern_B',-57.7,-40.8,.81,2.9],
 ['fern_B',-65.5,-50.3,.73,5.2],['fern_A',-64.9,-53.1,.83,1.5],
 ['fern_A',-58.1,-63.8,.91,3.0],['fern_B',-57.4,-65.0,.65,.6],
 ['pohuehue_A',-45.2,-12.4,.77,1.8],['pohuehue_A',-43.6,-13.3,.58,5.4],
 ['pohuehue_A',-33.1,-21.7,.65,.3],['pohuehue_A',-27.8,-25.1,.67,3.4],
 ['pohuehue_A',24.9,-22.9,.74,4.2],['pohuehue_A',35.7,-21.5,.58,2.3],
 ['pohuehue_A',42.2,-33.2,.78,5.9],['pohuehue_A',-37.3,-63.1,.71,1.4],
 ['fern_A',-54,-72,.93,.9],['fern_B',-50,-75,.83,2.6],['pohuehue_A',-52,-78,1.1,4.6],['pohuehue_A',-44,-83,1.05,1.2],
 ['fern_A',-28,-78,.90,5.2],['fern_B',-23,-82,.88,3.4],['fern_A',-21,-89,.85,1.1],['pohuehue_A',-30,-88,1.02,2.4],
 ['fern_B',-9,-79,.93,1.8],['fern_A',-6,-89,.81,5.5],['pohuehue_A',-1,-88,1.2,2.7],['pohuehue_A',14,-80,.95,4.0],
 ['fern_B',19,-87,.89,5.1],['fern_A',28,-85,.94,2.7],['pohuehue_A',32,-90,1.14,1.8],['fern_B',38,-80,.77,3.9],
 ['fern_A',47,-35,.89,.3],['pohuehue_A',53,-39,1.02,4.2],['fern_B',61,-37,.83,2.9],['fern_A',67,-48,.92,.8],
 ['pohuehue_A',48,-54,1.05,1.5],['fern_B',55,-58,.82,4.9],['fern_A',64,-60,.89,3.3],['pohuehue_A',69,-66,1.12,2.4],
 ['fern_B',49,-69,.91,4.0],['fern_A',58,-78,.87,.7],['pohuehue_A',63,-82,1.05,3.9],['fern_B',68,-87,.8,5.7],
 ['harakeke_B',-66,-83,.98,2.3],['pukio_A',-68,-77,.81,3.6],['fern_A',-70,-64,.88,2.1],['pohuehue_A',-70,-54,.94,4.0]
];
export async function addCuratedGroundcover(scene,land,loader,renderer,data){
 const map=new Map();const add=(key,x,z,s,a)=>{if(!map.has(key))map.set(key,[]);map.get(key).push({x,z,s,a});};
 for(const [key,row] of Object.entries(data.assets)){let name=null;if(key.startsWith('harakeke-'))name=key.endsWith('1')?'harakeke_B':'harakeke_A';else if(key.startsWith('pukio-'))name='pukio_A';else if(key.startsWith('oioi-'))name='oioi_A';if(name){for(const q of row.instances)add(name,q.position[0],q.position[2],q.scale[0],q.rotation);row.instances=[];}}
 for(const a of authored)add(...a);
 const stats={models:[],clumps:0,missing:[],triangles:0};const group=new THREE.Group();group.name='Authored native groundcover';
 for(const [name,places] of map){try{const g=await loader.loadAsync('./FilmAssets/groundcover/'+name+'.glb');g.scene.updateMatrixWorld(true);const mats=places.map(({x,z,s,a})=>new THREE.Matrix4().compose(new THREE.Vector3(x,land.H(x,z)-.006,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a),new THREE.Vector3(s,s,s)));
 g.scene.traverse(o=>{if(!o.isMesh)return;filterSceneMaterial(o.material,renderer);for(const mat of (Array.isArray(o.material)?o.material:[o.material]))if(mat&&!mat.userData.nativeGrade){mat.userData.nativeGrade=true;const rgb=name.startsWith('harakeke')?[.86,.72,.74]:name.startsWith('fern')?[.87,.73,.80]:name.startsWith('pohuehue')?[.90,.78,.85]:[.88,.76,.80];mat.color.multiply(new THREE.Color(...rgb));mat.envMapIntensity=.26;mat.roughness=Math.max(mat.roughness??.84,.85);}const m=new THREE.InstancedMesh(o.geometry,o.material,mats.length);for(let i=0;i<mats.length;i++)m.setMatrixAt(i,mats[i].clone().multiply(o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.castShadow=true;m.receiveShadow=true;group.add(m);stats.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*mats.length;});
 stats.models.push(name);stats.clumps+=places.length;
 }catch(e){stats.missing.push(name);console.error('Curated plant',name,e)}}
 scene.add(group);return stats;
}


