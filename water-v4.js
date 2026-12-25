import * as THREE from 'three';
// Analytical Fresnel water with screen-filtered directional ripples, shallow
// sediment colour, soft sky reflections and a subdued solar glint.
export const coastalWaterTime={value:0};
export function makeWaterMaterial(stream=false){
 const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{paWaterTime:coastalWaterTime,paIsStream:{value:stream?1:0}}]);
 uniforms.paWaterTime=coastalWaterTime;
 const mat=new THREE.ShaderMaterial({uniforms,fog:true,side:THREE.DoubleSide,toneMapped:true,depthWrite:true,vertexShader:`
 attribute float aShoreDepth;varying vec3 vWater;varying vec3 vNormal;varying float vDepth;
 #include <fog_pars_vertex>
 void main(){vWater=(modelMatrix*vec4(position,1.)).xyz;vNormal=normalize(mat3(modelMatrix)*normal);vDepth=aShoreDepth;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,fragmentShader:`
 uniform float paWaterTime,paIsStream;varying vec3 vWater;varying vec3 vNormal;varying float vDepth;
 #include <fog_pars_fragment>
 float filterWave(float phase){return 1.-smoothstep(.26,1.35,fwidth(phase));}
 vec2 ripples(vec2 p){float t=paWaterTime;vec2 d0=normalize(vec2(.73,.58)),d1=normalize(vec2(-.37,1.)),d2=normalize(vec2(.94,-.22)),d3=normalize(vec2(-.68,-.71));float f0=dot(p,d0)*1.92-t*.94,f1=dot(p,d1)*3.75-t*1.44+.25*sin(p.x*.16),f2=dot(p,d2)*7.42-t*2.32+.23*sin(p.y*.35),f3=dot(p,d3)*13.3-t*3.05;vec2 s=d0*cos(f0)*.059*filterWave(f0)+d1*cos(f1)*.040*filterWave(f1)+d2*cos(f2)*.022*filterWave(f2)+d3*cos(f3)*.008*filterWave(f3);float q=p.y*8.4+p.x*2.1-t*3.05,qq=p.y*3.9-p.x*4.4-t*1.77;vec2 c=vec2(.019*cos(qq)*filterWave(qq),.036*cos(q)*filterWave(q)+.022*cos(qq)*filterWave(qq));return mix(s,c,paIsStream);}
 void main(){
  vec2 p=vWater.xz;float detail=1.-smoothstep(12.,42.,distance(cameraPosition,vWater));vec2 sl=ripples(p)*detail;vec3 N=normalize(vec3(vNormal.x,abs(vNormal.y),vNormal.z)+vec3(sl.x,0.,sl.y)),V=normalize(cameraPosition-vWater);float cosV=clamp(dot(N,V),0.,1.);
  float f=.021+.979*pow(1.-cosV,5.);vec3 R=reflect(-V,N);
  // Blue-grey atmosphere, warm sunlight and a subdued dark-blue harbour body.
  vec3 sky=mix(vec3(.18,.25,.35),vec3(.32,.39,.46),smoothstep(0.,.78,R.y));
  float depth=max(0.,vDepth),shallow=1.-smoothstep(.14,2.9,depth),edge=1.-smoothstep(.0,.32,depth);
  float var=.5+detail*(.12*sin(p.x*.059+p.y*.087)+.08*sin(p.x*.103-p.y*.044));
  vec3 ocean=mix(vec3(.018,.073,.155),vec3(.032,.125,.20),var);
  vec3 sandWater=mix(vec3(.062,.115,.122),vec3(.08,.16,.165),var);
  vec3 body=mix(ocean,sandWater,shallow*.83);body=mix(body,vec3(.15,.16,.12),edge*.52);
  float bank=1.-smoothstep(.015,.23,depth);vec3 creek=mix(vec3(.018,.068,.047),vec3(.045,.105,.080),var);creek=mix(creek,vec3(.14,.145,.10),bank*.58);
  float current=.5+.19*sin(p.y*2.33-paWaterTime*1.5+p.x*.38)+.12*sin(p.y*.84-paWaterTime*.72-p.x*1.1);
  creek*=mix(.85,1.12,current);body=mix(body,creek,paIsStream);
  vec3 L=normalize(vec3(-78.,50.,32.));vec3 halfVec=normalize(V+L);float glare=pow(max(dot(N,halfVec),0.),mix(110.,65.,paIsStream))*.13*detail;
  float reflected=clamp(f*mix(.65,.29,paIsStream),0.,.76);
  vec3 outCol=mix(body,sky,reflected)+vec3(.90,.82,.66)*glare;
  gl_FragColor=vec4(outCol,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`});
 return mat;
}
export function filterSceneMaterial(mat,renderer){
 if(!mat)return;if(Array.isArray(mat)){for(const m of mat)filterSceneMaterial(m,renderer);return;}
 if(mat.userData.paAA)return;mat.userData.paAA=true;const cap=renderer.capabilities.getMaxAnisotropy();
 for(const key of ['map','normalMap','roughnessMap','metalnessMap','alphaMap','aoMap','emissiveMap','bumpMap']){
  const t=mat[key];if(!t||t.isVideoTexture||t.isRenderTargetTexture)continue;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(cap,8);
  if(t.isCompressedTexture){if(t.mipmaps?.length>1)t.minFilter=THREE.LinearMipmapLinearFilter;}
  else if(t.image&&t.image.width&&t.image.height){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;}t.needsUpdate=true;
 }
 if(mat.alphaTest>0){mat.alphaToCoverage=true;mat.alphaTest=Math.min(mat.alphaTest,.38);}
 if(mat.normalScale)mat.normalScale.multiplyScalar(.87);
 if(mat.roughness!==undefined)mat.roughness=Math.max(mat.roughness,.33);
}



