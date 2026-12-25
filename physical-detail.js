import * as THREE from 'three';
export async function physicalGround(loader,mat,mobile){
 const names=['sand','soil','gravelgrey','leaflitter','mud','grass'];
 const maps=await Promise.all(names.map(n=>loader.loadAsync('scan-'+n+'.png')));const contact=await loader.loadAsync('pa-contact-v4.jpg');contact.colorSpace=THREE.NoColorSpace;
 const colourMaps=await Promise.all(['grass','soil','sand'].map(n=>loader.loadAsync('ground-'+n+'-colour.jpg')));for(const t of colourMaps){t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=mobile?2:8;t.minFilter=THREE.LinearMipmapLinearFilter;}
 for(const t of maps){t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=mobile?2:8;}
 mat.onBeforeCompile=shader=>{
  names.forEach((n,i)=>shader.uniforms['paScan'+i]={value:maps[i]});shader.uniforms.paContact={value:contact};colourMaps.forEach((t,i)=>shader.uniforms['paColour'+i]={value:t});
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPaPhysical;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPaPhysical=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vPaPhysical;
  uniform sampler2D paScan0,paScan1,paScan2,paScan3,paScan4,paScan5,paContact,paColour0,paColour1,paColour2;
  vec4 paLayer(sampler2D tex,vec2 p,float scale){
   vec2 q=mat2(.81,-.586,.586,.81)*p;
   float f=smoothstep(.15,.86,.5+.25*sin(p.x*.42+p.y*.31)+.21*sin(p.x*.16-p.y*.24));
   vec4 a=texture2D(tex,p/scale,.55),b=texture2D(tex,q/scale+vec2(.313,.189),.55);
   return mix(a,b,f);
  }`)
  .replace('#include <map_fragment>',`#include <map_fragment>
   vec2 p=vPaPhysical.xz;float v=-p.y;float dist=distance(cameraPosition,vPaPhysical);
   float seaBlend=1.-smoothstep(12.,29.,v);
   float wet=1.-smoothstep(.055,.58,vPaPhysical.y);
   float stream=-62.+3.6*sin(v*.055)+2.2*sin(v*.178);
   float moist=(1.-smoothstep(1.4,4.6,abs(p.x-stream)))*smoothstep(-3.,2.,v);
   float gravel=smoothstep(.25,.76,.5+.25*sin(p.x*.57+v*.38)+.16*sin(p.x*.79-v*.48))*seaBlend*.86;
   float wild=smoothstep(22.,38.,v)*smoothstep(.20,.83,.5+.27*sin(p.x*.19-v*.2)+.15*sin(p.x*.45+v*.57));
   float pixel=max(length(dFdx(p)),length(dFdy(p)));float paFade=(1.-smoothstep(7.,25.,dist))*(1.-smoothstep(.014,.11,pixel));
   vec4 paMicro=vec4(.5,.5,.5,.9);
   if(paFade>.02){
    if(seaBlend>.99)paMicro=paLayer(paScan0,p,1.38);
    else if(seaBlend<.01)paMicro=paLayer(paScan1,p,1.20);
    else paMicro=mix(paLayer(paScan1,p,1.20),paLayer(paScan0,p,1.38),seaBlend);
    if(gravel>.04)paMicro=mix(paMicro,paLayer(paScan2,p,1.08),gravel);
    if(wild>.05)paMicro=mix(paMicro,mix(paLayer(paScan3,p,1.32),paLayer(paScan5,p,1.58),.55),wild*.72);
    float mud=max(moist,wet*seaBlend)*.72;if(mud>.04)paMicro=mix(paMicro,paLayer(paScan4,p,1.18),mud);
   }
   float coarse=.5+.21*sin(p.x*.053+v*.073)+.18*sin(p.x*.18-v*.11+1.7)+.11*sin(p.x*.37+v*.41);
   float inside=1.-smoothstep(.8,1.08,length(vec2(p.x/34.,(v-44.)/22.)));float grassy=smoothstep(14.,32.,v)*smoothstep(.25,.76,coarse)*(1.-inside*.86);float plantPatch=smoothstep(.47,.77,coarse)*inside*.50;
   vec3 actual=mix(paLayer(paColour1,p,2.15).rgb,paLayer(paColour2,p,2.3).rgb,seaBlend);actual=mix(actual,paLayer(paColour0,p,3.7).rgb*vec3(.76,1.10,.72),clamp(grassy+plantPatch,0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,actual,clamp(.35*paFade+.45*grassy+.48*plantPatch,0.,.69));diffuseColor.rgb*=1.+clamp((paMicro.r-.5)*.85,-.23,.23)*paFade;
   diffuseColor.rgb*=mix(1.,.62,max(moist*.80,wet*seaBlend));
 float contact=texture2D(paContact,vec2((p.x+78.)/156.,(v+25.)/125.)).r;diffuseColor.rgb*=mix(.90,1.,contact);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,clamp(paMicro.a,.43,1.),paFade*.86);
   roughnessFactor=mix(roughnessFactor,.38,max(moist*.75,wet*seaBlend)*.82);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 relief=(paMicro.gb*2.-1.)*paFade*.82;
    normal=normalize(normal+mat3(viewMatrix)*vec3(relief.x,0.,-relief.y));`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   reflectedLight.directDiffuse*=mix(.25,1.,contact);reflectedLight.directSpecular*=mix(.23,1.,contact);`);
 };
 mat.customProgramCacheKey=()=> 'pa-physical-terrain-v4';return mat;
}
// Genuine scan microdetail for materials that are often viewed from 1–3 metres away.
export async function architectureLookdev(loader){
 const [timber,reed]=await Promise.all([loader.loadAsync('scan-timber.jpg'),loader.loadAsync('scan-reed.jpg')]);
 for(const t of [timber,reed]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;}
 return function enhance(mat){
  if(!mat||Array.isArray(mat)||!mat.name||mat.userData.paV3)return;
  const n=mat.name.toLowerCase(),isWood=/timber|endgrain|waka|plank/.test(n),isReed=/reed|raupo|flax|lash|fibre/.test(n);
  if(!isWood&&!isReed)return;mat.userData.paV3=true;mat.metalness=0;
  mat.roughness=Math.max(.92,mat.roughness??.92);
  if(mat.normalScale)mat.normalScale.multiplyScalar(1.12);
  if(n.includes('raupo')){mat.color.multiplyScalar(.66);mat.roughness=.98;}
  if(n.includes('endgrain'))mat.color.multiplyScalar(.81);
  mat.onBeforeCompile=shader=>{
   shader.uniforms.paDetailMap={value:isWood?timber:reed};shader.uniforms.paMatType={value:isWood?1:0};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPaSurface;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPaSurface=(modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vPaSurface;uniform sampler2D paDetailMap;uniform float paMatType;
    float paNoise(vec3 p){return .5+.20*sin(dot(p,vec3(1.7,2.1,.73)))+.16*sin(dot(p,vec3(-3.1,.88,2.6)))+.10*sin(dot(p,vec3(8.6,.31,-7.2)));}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 p=vPaSurface;
    vec3 norm=normalize(cross(dFdx(p),dFdy(p)));vec3 w=pow(abs(norm),vec3(4.));w/=max(.001,w.x+w.y+w.z);
    float footprint=max(length(dFdx(p)),length(dFdy(p)));float paFade=(1.-smoothstep(5.,20.,distance(cameraPosition,p)))*(1.-smoothstep(.009,.06,footprint));
    vec4 paTex=vec4(.5,.5,.5,1.);
    if(paFade>.02){
    vec4 texX=texture2D(paDetailMap,vec2(p.z*2.3,p.y*.85),.55);
    vec4 texY=texture2D(paDetailMap,p.xz*1.7,.55);
    vec4 texZ=texture2D(paDetailMap,vec2(p.x*2.3,p.y*.85),.55);
    paTex=texX*w.x+texY*w.y+texZ*w.z;}
    float stain=paNoise(p*.88);
    float baseWeather=1.-smoothstep(.45,1.5,p.y);
    float patina=mix(.82,1.07,clamp(stain,0.,1.));
    diffuseColor.rgb*=patina*(1.+clamp((paTex.r-.5)*1.05,-.32,.32)*paFade)*(1.-baseWeather*.22*paMatType);
    `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 detail=(paTex.gb*2.-1.)*paFade*.16;
    normal=normalize(normal+vec3(detail.x,detail.y,0.));`);
  };
  mat.customProgramCacheKey=()=>isWood?'pa-weather-wood-v4':'pa-weather-reed-v4';
 };
}



