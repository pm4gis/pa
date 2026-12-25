import * as THREE from 'three';
// Analytic, screen-filtered waves replace the old highly repeated normal tile.
// Each component is damped when it would occupy fewer than a few pixels.
export const coastalWaterTime={value:0};
export function makeWaterMaterial(stream=false){
 const mat=new THREE.MeshStandardMaterial({color:stream?0x3d5850:0x234f60,metalness:0,roughness:stream?.32:.28,envMapIntensity:stream?.38:.48,side:THREE.DoubleSide});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.paWaterTime=coastalWaterTime;shader.uniforms.paIsStream={value:stream?1:0};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   attribute float aShoreDepth;varying vec3 vPaWater;varying float vPaDepth;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vPaWater=(modelMatrix*vec4(position,1.)).xyz;vPaDepth=aShoreDepth;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vPaWater;varying float vPaDepth;uniform float paWaterTime,paIsStream;
   float paFilter(float phase){float fw=fwidth(phase);return 1.-smoothstep(.26,1.35,fw);}
   vec2 paRipples(vec2 p){
    float t=paWaterTime;
    vec2 d0=normalize(vec2(.73,.58)),d1=normalize(vec2(-.37,1.)),d2=normalize(vec2(.94,-.22)),d3=normalize(vec2(-.68,-.71));
    float f0=dot(p,d0)*1.92-t*.94, f1=dot(p,d1)*3.75-t*1.44+.25*sin(p.x*.16), f2=dot(p,d2)*7.42-t*2.32+.23*sin(p.y*.35), f3=dot(p,d3)*13.3-t*3.05;
    vec2 s=d0*cos(f0)*.042*paFilter(f0)+d1*cos(f1)*.026*paFilter(f1)+d2*cos(f2)*.017*paFilter(f2)+d3*cos(f3)*.006*paFilter(f3);
    float q=p.y*8.4+p.x*2.1-t*3.05,qq=p.y*3.9-p.x*4.4-t*1.77;
    vec2 creek=vec2(.017*cos(qq)*paFilter(qq),.033*cos(q)*paFilter(q)+.022*cos(qq)*paFilter(qq));
    return mix(s,creek,paIsStream);
   }`)
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=vPaWater.xz;
    float depth=max(.0,vPaDepth);
    float shallow=1.-smoothstep(.10,2.1,depth);
    float sandEdge=1.-smoothstep(.0,.38,depth);
    float patch=.5+.24*sin(p.x*.059+p.y*.087)+.18*sin(p.x*.103-p.y*.044);
    vec3 deep=mix(vec3(.017,.083,.166),vec3(.032,.143,.217),clamp(patch,0.,1.));
    vec3 shall=mix(vec3(.040,.109,.131),vec3(.028,.134,.177),patch);
    vec3 waterCol=mix(deep,shall,shallow*.85);
    waterCol=mix(waterCol,vec3(.16,.17,.13),sandEdge*.28);
    float channel=1.-smoothstep(.02,.22,depth);
    vec3 creek=mix(vec3(.029,.078,.072),vec3(.045,.105,.095),patch*.75);
    creek=mix(creek,vec3(.13,.13,.082),channel*.72);
    float flow=.5+.21*sin(p.y*2.33-paWaterTime*1.5+p.x*.38)+.13*sin(p.y*.84-paWaterTime*.72-p.x*1.1);
    creek*=mix(.85,1.11,flow);
    diffuseColor.rgb=mix(waterCol,creek,paIsStream);
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    float shimmer=clamp(length(paRipples(vPaWater.xz))*8.,0.,1.);
    roughnessFactor=mix(.33,.45,shallow*.57+shimmer*.18);
    roughnessFactor=mix(roughnessFactor,.32+channel*.11,paIsStream);
    `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 sl=paRipples(vPaWater.xz);
    normal=normalize(normal+mat3(viewMatrix)*vec3(sl.x,0.,sl.y));
   `)
   .replace('#include <opaque_fragment>',`vec3 waterBody=mix(vec3(.028,.112,.205),vec3(.105,.151,.128),shallow*.75);vec3 creekBody=mix(vec3(.035,.087,.075),vec3(.125,.13,.085),channel*.70);outgoingLight=mix(outgoingLight,mix(waterBody,creekBody,paIsStream)*1.55,mix(.58,.44,paIsStream));
   #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=>stream?'pa-stream-filtered-v4':'pa-harbour-filtered-v4';
 return mat;
}
// Consistent sampler policy. Preserve compressed mip chains; ordinary maps get
// trilinear filtering with bounded anisotropy and smooth alpha coverage.
export function filterSceneMaterial(mat,renderer){
 if(!mat)return;if(Array.isArray(mat)){for(const m of mat)filterSceneMaterial(m,renderer);return;}
 if(mat.userData.paAA)return;mat.userData.paAA=true;
 const cap=renderer.capabilities.getMaxAnisotropy();
 for(const key of ['map','normalMap','roughnessMap','metalnessMap','alphaMap','aoMap','emissiveMap','bumpMap']){
  const t=mat[key];if(!t||t.isVideoTexture||t.isRenderTargetTexture)continue;
  t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(cap,8);
  if(t.isCompressedTexture){if(t.mipmaps?.length>1)t.minFilter=THREE.LinearMipmapLinearFilter;}
  else if(t.image&&t.image.width&&t.image.height){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;}
  t.needsUpdate=true;
 }
 if(mat.alphaTest>0){mat.alphaToCoverage=true;mat.alphaTest=Math.min(mat.alphaTest,.38);}
 if(mat.normalScale)mat.normalScale.multiplyScalar(.87);
 if(mat.roughness!==undefined)mat.roughness=Math.max(mat.roughness,.33);
}
