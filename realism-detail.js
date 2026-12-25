import * as THREE from 'three';
export async function groundMicro(loader,mat,mobile){
 const maps=await Promise.all(['micro-sand.jpg','micro-soil.jpg','micro-gravelgrey.jpg'].map(u=>loader.loadAsync(u)));
 for(const t of maps){t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=mobile?2:8;}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.microSand={value:maps[0]};shader.uniforms.microSoil={value:maps[1]};shader.uniforms.microShingle={value:maps[2]};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPaMicro;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPaMicro=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPaMicro;uniform sampler2D microSand;uniform sampler2D microSoil;uniform sampler2D microShingle;\nvec3 layered(sampler2D map0,vec2 p,float scale){vec2 r=mat2(.82,-.57,.57,.82)*p;float f=.5+.25*sin(p.x*.66+p.y*.49)+.14*sin(p.x*.27-p.y*.78);return mix(texture2D(map0,p/scale).rgb,texture2D(map0,r/scale+vec2(.31,.69)).rgb,clamp(f,0.,1.));}')
  .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=vPaMicro.xz;float d=distance(cameraPosition,vPaMicro);float coast=1.-smoothstep(16.,32.,-p.y);float grit=(1.-smoothstep(.6,3.2,vPaMicro.y))*(.35+.5*sin(p.x*.58+p.y*.36));
    vec3 sand=layered(microSand,p,3.2),soil=layered(microSoil,p,1.65),shingle=layered(microShingle,p,1.25);
    vec3 micro=mix(soil,mix(sand,shingle,clamp(grit,0.,.62)),coast);float range=1.-smoothstep(12.,43.,d);
    float microLight=clamp((micro.r-.5)*1.26 + (micro.g-.5)*.62 + (micro.b-.5)*.70,-.44,.44);
    diffuseColor.rgb*=1.+microLight*range;`);
 };mat.customProgramCacheKey=()=> 'pa-ground-scanned-micro-v2';return mat;
}
export const windClock={value:0};
export function weatherMaterial(mat){
 if(!mat?.name||!/(timber|reed|roof|raupo|plank)/i.test(mat.name)||mat.userData.paWeathered)return;
 mat.userData.paWeathered=true;
 mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWeatherPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWeatherPosition=(modelMatrix*vec4(position,1.0)).xyz;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWeatherPosition;').replace('#include <map_fragment>',`#include <map_fragment>
  float stain=.5+.23*sin(vWeatherPosition.x*1.8+vWeatherPosition.z*1.17)+.15*sin(vWeatherPosition.z*3.1-vWeatherPosition.y*.93)+.08*sin(vWeatherPosition.y*10.3+vWeatherPosition.x*4.2);
  diffuseColor.rgb*=mix(.82,1.08,clamp(stain,0.,1.));`);};
 mat.customProgramCacheKey=()=> 'pa-weathered-timber-v2';
}
export function windMaterial(mesh,key){
 if(key==='driftwood'||!mesh.material||Array.isArray(mesh.material))return mesh.material;
 const name=(mesh.material.name||'').toLowerCase(),tree=/kahikatea|rimu|totara|kanuka|karamu|mahoe|mamaku/.test(key);
 if(tree&&!name.includes('leaf')&&!name.includes('frond'))return mesh.material;
 const mat=mesh.material.clone();mesh.geometry.computeBoundingBox();const bb=mesh.geometry.boundingBox,lo=bb.min.y,span=Math.max(.0001,bb.max.y-lo),amp=span*(tree?.008:.030);
 mat.onBeforeCompile=shader=>{shader.uniforms.paWindTime=windClock;shader.uniforms.paWindBase={value:lo};shader.uniforms.paWindSpan={value:span};shader.uniforms.paWindAmp={value:amp};
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float paWindTime,paWindBase,paWindSpan,paWindAmp;').replace('#include <begin_vertex>',`#include <begin_vertex>
  float heightFactor=clamp((position.y-paWindBase)/paWindSpan,0.0,1.0);
  float phase=instanceMatrix[3].x*.27+instanceMatrix[3].z*.31;
  float gust=sin(paWindTime*.77+phase)+.24*sin(paWindTime*1.81+phase*1.6);
  transformed.x+=paWindAmp*heightFactor*heightFactor*gust;
  transformed.z+=paWindAmp*.45*heightFactor*heightFactor*sin(paWindTime*.94+phase*.8);`);
 };mat.customProgramCacheKey=()=> 'pa-native-wind-v2';return mat;
}
