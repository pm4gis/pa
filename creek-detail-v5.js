import * as THREE from 'three';
// Fixed, individually authored scenic creek treatment. All stones/wood are
// actual local CC0 scanned geometry (no sphere/icosahedron substitutes).
// Coordinates: v = metres inland; creek flow is toward decreasing v (+Z).
// [scan component, v, fractional channel offset, sx, sy, sz, yaw, burial m]
export const CREEK_ROCK_PLAN=[
 ['Rock_Broad',16.2,-.56,.92,.91,.92,.42,.045],['Rock_Tall',16.8,.29,.80,.83,.83,-.62,.057],['Rock_Oval',17.7,.79,.76,.72,.79,.95,.040],['Rock_Small',18.18,-.9,.80,.72,.87,-.55,.035],
 ['Rock_Stipple',21.65,-.98,1.02,.83,.96,.32,.050],['Rock_LowWide',23.8,.56,.83,.90,.85,-.91,.035],['Rock_Flat',24.45,-.36,.76,.73,.70,.15,.045],['Rock_Cobble',25.31,-.69,.91,.98,.95,-.8,.034],
 ['Rock_Block',28.4,1.04,1.03,1.01,.94,-.35,.052],['Rock_Slope',30.72,.18,.93,1.02,.93,.73,.047],['Rock_Rounded',31.18,-.51,.87,.9,.87,-.45,.048],['Rock_Thin',32.01,.72,.78,.76,.8,.51,.025],['Rock_Mid',32.71,-.93,.80,.83,.84,.2,.047],
 ['Rock_Pancake',35.25,1.09,.96,.81,.92,1.61,.035],['Rock_Broad',38.56,-.43,1.01,.88,.96,1.18,.052],['Rock_Tall',39.36,.48,.88,.91,.89,-.38,.055],['Rock_Crescent',40.15,.93,.91,.8,.85,.6,.041],['Rock_Smooth',40.88,-.92,.93,.9,.92,-1.10,.048],['Rock_Lentil',41.43,.08,.86,.74,.84,.44,.028],
 ['Rock_Quarry',44.51,.77,.94,.87,.91,.27,.037],['Rock_LowWide',47.19,-.62,.96,.96,.99,-.15,.044],['Rock_Stout',47.87,.28,.83,.83,.84,1.04,.04],['Rock_Small',48.6,.93,.8,.82,.8,.35,.024],['Rock_Oval',50.58,-1.04,.89,.88,.90,-.81,.039],
 ['Rock_Block',53.22,-.18,.86,.93,.88,.58,.053],['Rock_Flat',54.15,.74,.78,.70,.81,-.33,.042],['Rock_Rounded',55.01,-.55,.92,.88,.94,1.23,.045],['Rock_Cobble',55.73,-.84,.83,.79,.82,.41,.032],['Rock_Slender',56.91,.34,.90,.95,.88,-.76,.038],
 ['Rock_Stipple',59.8,1.10,1.04,.95,1.03,.95,.042],['Rock_Broad',63.31,.30,.82,.92,.84,-.63,.049],['Rock_Slope',64.12,-.49,.99,.92,1.03,.28,.046],['Rock_Mid',64.90,.86,.79,.78,.81,-1.15,.031],['Rock_Stout',65.41,-.91,.93,.82,.89,.81,.040],
 ['Rock_Pancake',68.32,-1.06,.88,.82,.92,-.14,.037],['Rock_Smooth',71.97,.62,.92,.94,.90,.70,.044],['Rock_Tall',72.85,-.20,.78,.86,.80,1.06,.055],['Rock_Quarry',73.71,-.84,.80,.78,.83,-.81,.031],['Rock_Thin',74.43,.76,.84,.72,.81,.24,.022]
];
export const CREEK_BAR_PLAN=[
 ['Gravel_Bar_A',19.0,.86,1.00,.86,.87,.49,.026],['Gravel_Bar_B',26.52,-.84,.79,.80,.76,-.36,.025],
 ['Gravel_Bar_C',33.91,.94,.69,.79,.78,.12,.037],['Gravel_Bar_D',42.73,-.88,.96,.85,.81,1.21,.025],
 ['Gravel_Bar_E',51.77,.93,.60,.83,.69,-.28,.035],['Gravel_Bar_F',60.95,-.89,.80,.77,.81,.74,.027],
 ['Gravel_Bar_B',69.85,.91,.69,.78,.75,.11,.029]
];
// Fixed hand-outlined ground patches. Fractional bank offset, along-creek
// offset (m). Irregular edges feather into actual heightfield.
const BANK_PATCHES=[
 ['Damp_Mud',17.9,1,[[.77,-1.12],[1.23,-1.53],[1.55,-.72],[1.48,.41],[1.35,1.42],[.82,.99]],.23],
 ['Bank_Shingle',22.1,-1,[[.66,-.80],[1.02,-1.32],[1.47,-.97],[1.52,.18],[1.20,1.52],[.74,.98]],1.17],
 ['Damp_Mud',27.88,-1,[[.80,-1.58],[1.32,-1.83],[1.52,-.55],[1.54,.68],[1.17,1.62],[.82,.94]],2.64],
 ['Bank_Shingle',31.4,1,[[.73,-1.13],[1.18,-1.78],[1.49,-.66],[1.53,.61],[1.25,1.78],[.74,1.24]],3.25],
 ['Damp_Mud',38.55,-1,[[.75,-1.72],[1.16,-1.86],[1.59,-.91],[1.49,.61],[1.28,1.66],[.80,1.21]],4.11],
 ['Bank_Shingle',44.5,1,[[.67,-1.06],[1.03,-1.69],[1.42,-.98],[1.58,.35],[1.22,1.46],[.77,1.06]],5.12],
 ['Damp_Mud',51.3,-1,[[.73,-1.41],[1.25,-1.90],[1.47,-.95],[1.56,.35],[1.21,1.64],[.78,1.02]],6.47],
 ['Bank_Shingle',56.8,1,[[.76,-1.34],[1.23,-1.72],[1.54,-.54],[1.39,.75],[1.15,1.40],[.78,.80]],7.22],
 ['Damp_Mud',64.3,-1,[[.75,-1.64],[1.14,-1.95],[1.60,-.71],[1.52,.73],[1.21,1.76],[.78,1.12]],8.39],
 ['Bank_Shingle',71.8,1,[[.69,-1.12],[1.07,-1.59],[1.51,-.71],[1.55,.41],[1.16,1.56],[.76,.92]],9.16]
];
const BRANCH_PLAN=[
 ['dry_branches_medium_01_a',25.83,-1.12,1.12,.52,1.02,.62,.012],
 ['dry_branches_medium_01_c',42.21,.99,1.22,.68,1.18,-.53,.018],
 ['dry_branches_medium_01_b',57.83,-1.04,.93,.58,1.06,1.12,.012],
 ['dry_branches_medium_01_a',69.15,1.06,.80,.48,.82,-.86,.017]
];
const smooth=(a,b,x)=>{let t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const creekY=v=>.045+Math.max(0,v)*.0025;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
function namedAsset(scene){
 scene.updateMatrixWorld(true);let map=new Map;
 scene.traverse(n=>{if(n.name&&(n.name.startsWith('Rock_')||n.name.startsWith('Gravel_Bar_')||n.name.startsWith('dry_branches_medium_01_')||n.name==='Damp_Mud'||n.name==='Bank_Shingle')){let pieces=[];n.traverse(m=>{if(m.isMesh)pieces.push({geometry:m.geometry,mat:m.material,local:m.matrixWorld.clone()});});if(pieces.length)map.set(n.name,{node:n,pieces,box:new THREE.Box3().setFromObject(n)});}});
 return map;
}
function matrixFor(row,land,box,center=false){
 const [name,v,f,sx,sy,sz,a,bury]=row,x=land.creekX(v)+f*land.creekWidth(v),z=-v,base=land.H(x,z)-bury;
 const mat=new THREE.Matrix4().compose(vec(x,base,z),new THREE.Quaternion().setFromAxisAngle(vec(0,1,0),a),vec(sx,sy,sz));
 if(center){const c=box.getCenter(vec(0,0,0));mat.multiply(new THREE.Matrix4().makeTranslation(-c.x,-box.min.y,-c.z));}
 return {mat,x,z,v,f,base,sy,sx,sz,a};
}
function bankMaterial(source){
 const mat=source.clone();mat.name='Creek feathered '+source.name;mat.transparent=true;mat.depthWrite=false;mat.side=THREE.DoubleSide;mat.roughness=.87;
 mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float aBankAlpha; varying float vBankA;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBankA=aBankAlpha;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vBankA;').replace('#include <alphatest_fragment>','#include <alphatest_fragment>\ndiffuseColor.a*=smoothstep(0.,1.,vBankA)*.83;');};mat.customProgramCacheKey=()=>source.name+'-creekBankV5';return mat;
}
function addBankPatches(group,land,palette){
 let total=0;
 for(const name of ['Damp_Mud','Bank_Shingle']){const source=palette.get(name)?.pieces[0]?.mat;if(!source)throw Error('Creek bank palette missing '+name);const p=[],uv=[],alpha=[],ix=[];
  for(const [kind,v0,side,outline,shift] of BANK_PATCHES){if(kind!==name)continue;
   let center=outline.reduce((a,b)=>[a[0]+b[0]/outline.length,a[1]+b[1]/outline.length],[0,0]),n=outline.length,start=p.length/3;
   function put(off,dv,A){let v=v0+dv,x=land.creekX(v)+side*off*land.creekWidth(v),z=-v;p.push(x,land.H(x,z)+.013+.009*A,z);uv.push(x*.61+shift,z*.61+shift*.29);alpha.push(A);}
   put(...center,1);
   for(const [scale,A] of [[.45,.98],[.76,.69],[1,0]])for(const pt of outline)put(center[0]+(pt[0]-center[0])*scale,center[1]+(pt[1]-center[1])*scale,A);
   for(let i=0;i<n;i++){let a=start+1+i,b=start+1+(i+1)%n;ix.push(start,a,b);for(let j=0;j<2;j++){let c=a+j*n,d=b+j*n;ix.push(c,c+n,d+n,c,d+n,d);}}total++;
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('aBankAlpha',new THREE.Float32BufferAttribute(alpha,1));geo.setIndex(ix);geo.computeVertexNormals();let mesh=new THREE.Mesh(geo,bankMaterial(source));mesh.name='Authored '+name+' scalloped bank patches';mesh.renderOrder=1;mesh.receiveShadow=true;group.add(mesh);
 }return total;
}
function wakeMaterial(clock){
 return new THREE.ShaderMaterial({name:'Filtered individual stone wakes',transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:true,fog:true,
 uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uFlowTime:clock}]),
 vertexShader:`
 attribute float aWakeStrength,aWakePhase,aWakeEdge; varying vec2 vWake; varying float vStrength,vPhase,vEdge; varying vec3 vWorld;
 #include <fog_pars_vertex>
 void main(){vWake=uv;vStrength=aWakeStrength;vPhase=aWakePhase;vEdge=aWakeEdge;vWorld=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
 fragmentShader:`
 uniform float uFlowTime; varying vec2 vWake; varying float vStrength,vPhase,vEdge; varying vec3 vWorld;
 #include <fog_pars_fragment>
 float band(float x,float w){float aa=max(fwidth(x),.01);return 1.-smoothstep(w*.38,w+aa,abs(x));}
 void main(){float x=vWake.x,t=vWake.y;float bow=band(t-(.14+.13*x*x),.055)*(1.-smoothstep(.13,1.,abs(x)));
 float forkX=.24+.45*t;float fork=band(abs(x)-forkX,.095+.046*t)*smoothstep(.20,.38,t)*(1.-smoothstep(.58,1.,t));
 // Irregular advected foam knots on separate wakes; screen derivative fade
 // removes fine features at distance instead of introducing white stripes.
 float q=t*14.4-uFlowTime*2.4+vPhase+x*2.8;float r=t*8.1-uFlowTime*1.5-x*3.7+vPhase*.64;
 float rip=.66+.20*sin(q)*(1.-smoothstep(.26,1.35,fwidth(q)))+.14*sin(r)*(1.-smoothstep(.26,1.35,fwidth(r)));
 float d=distance(cameraPosition,vWorld);float fade=1.-smoothstep(16.,48.,d);
 float a=clamp((bow*.29+fork*.35)*rip*vStrength*vEdge*fade,0.,.34);
 gl_FragColor=vec4(.71,.77,.74,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
}
function addWakes(group,land,rockPlacements,clock,mobile){
 const P=[],uv=[],strength=[],phase=[],edge=[],idx=[];let count=0;
 for(const q of rockPlacements){let w=land.creekWidth(q.v),depth=creekY(q.v)-q.base,above=q.h-depth;
  if(Math.abs(q.f)>.84||above<.022||q.h<.155)continue;
  // Each wake follows actual channel curvature and remains inside wetted bed.
  const length=THREE.MathUtils.clamp(q.l*2.5+.45,.74,1.85),width=THREE.MathUtils.clamp(q.w*.83+.095,.28,.63),start=q.v+q.l*.57,off=q.f*w;
  const N=mobile?9:13,M=8,base=P.length/3,s=THREE.MathUtils.clamp(above*2.7+.23,.34,.92);
  for(let j=0;j<=N;j++){let t=j/N,v=start-length*t;for(let k=0;k<=M;k++){let u=k/M*2-1,x=land.creekX(v)+off+u*width*(.68+.32*t),z=-v;
   const boundary=(land.creekWidth(v)-Math.abs(x-land.creekX(v)));P.push(x,creekY(v)+.014,z);uv.push(u,t);strength.push(s);phase.push(q.v*.83+q.f*4.1);edge.push(smooth(.025,.16,boundary)*smooth(0,.09,t)*(1-smooth(.85,1,t))*(1-smooth(.8,1,Math.abs(u))));}}
  for(let j=0;j<N;j++)for(let k=0;k<M;k++){let a=base+j*(M+1)+k;idx.push(a,a+1,a+M+1,a+1,a+M+2,a+M+1);}count++;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aWakeStrength',new THREE.Float32BufferAttribute(strength,1));g.setAttribute('aWakePhase',new THREE.Float32BufferAttribute(phase,1));g.setAttribute('aWakeEdge',new THREE.Float32BufferAttribute(edge,1));g.setIndex(idx);
 const mat=wakeMaterial(clock);mat.uniforms.uFlowTime=clock;const m=new THREE.Mesh(g,mat);m.name='Creek localized animated stone bow waves';m.renderOrder=5;group.add(m);return count;
}
/**
 * loader: the viewer's configured GLTFLoader (KTX2 + Meshopt)
 * base: path containing Creek-Rocks.glb, Creek-Bank.glb, Creek-Branches.glb
 */
export async function addCreekDetailV5(scene,land,mobile,loader,renderer,base='./FilmAssets/creek/'){
 if(!loader?.loadAsync)throw Error('Creek Detail V5 requires existing configured GLTFLoader');
 const group=new THREE.Group();group.name='V5 authored creek stones, gravel bars and damp banks';
 const [rocksAsset,banksAsset,branchesAsset]=await Promise.all(['Creek-Rocks.glb','Creek-Bank.glb','Creek-Branches.glb'].map(f=>loader.loadAsync(base+f)));
 const rockMap=namedAsset(rocksAsset.scene),bankMap=namedAsset(banksAsset.scene),branchMap=namedAsset(branchesAsset.scene);
 const byType=new Map,rockPlacements=[];const stats={rocks:0,rockVariants:0,gravelBars:0,bankPatches:0,driftwood:0,wakes:0,meshes:0,triangles:0,waterTransparent:false,noRandomPlacement:true};
 function place(row,asset,category,center=false){const [name]=row;let source=asset.get(name);if(!source)throw Error('Creek scanned asset missing '+name);let q=matrixFor(row,land,source.box,center),dim=source.box.getSize(vec(0,0,0));if(category==='rock'){rockPlacements.push({...q,h:dim.y*q.sy,w:dim.x*q.sx,l:dim.z*q.sz,name});stats.rocks++;}else if(category==='bar')stats.gravelBars++;else stats.driftwood++;
  const key=category+'/'+name;let batch=byType.get(key);if(!batch){batch={source,category,list:[]};byType.set(key,batch);}batch.list.push(q.mat);
 }
 CREEK_ROCK_PLAN.forEach(r=>place(r,rockMap,'rock'));CREEK_BAR_PLAN.forEach(r=>place(r,rockMap,'bar'));BRANCH_PLAN.forEach(r=>place(r,branchMap,'wood',true));stats.rockVariants=new Set(CREEK_ROCK_PLAN.map(r=>r[0])).size;
 for(const {source,category,list} of byType.values())for(const p of source.pieces){const mat=p.mat.clone();mat.name='Creek damp '+p.mat.name;mat.roughness=Math.min(.91,mat.roughness??.82);mat.metalness=0;mat.envMapIntensity=.30;
  // Stone slightly darkened by wetness, actual scanned diffuse/normal retained.
  if(category==='rock'){mat.color.multiply(new THREE.Color(.78,.82,.83));mat.roughness*=.79;}else if(category==='bar'){mat.color.multiply(new THREE.Color(.83,.86,.84));mat.roughness*=.92;}else mat.color.multiply(new THREE.Color(.83,.84,.78));
  if(renderer)for(const k of ['map','normalMap','roughnessMap'])if(mat[k]){mat[k].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());mat[k].minFilter=THREE.LinearMipmapLinearFilter;}
  const mesh=new THREE.InstancedMesh(p.geometry,mat,list.length);mesh.name='Scanned creek '+category+' '+source.node.name;for(let i=0;i<list.length;i++)mesh.setMatrixAt(i,list[i].clone().multiply(p.local));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=!mobile&&category!=='bar';group.add(mesh);stats.meshes++;stats.triangles+=(p.geometry.index?p.geometry.index.count/3:p.geometry.attributes.position.count/3)*list.length;
 }
 stats.bankPatches=addBankPatches(group,land,bankMap);const clock={value:0};stats.wakes=addWakes(group,land,rockPlacements,clock,mobile);
 // Keep the existing creek geometry/terrain/flow clock. Its original shader
 // was opaque; make the shallow gravel and submerged stones visible beneath
 // a subdued translucent reflective water surface. Ocean stays unchanged.
 const stream=scene.getObjectByName('Small coastal stream');
 if(stream?.material?.fragmentShader?.includes('gl_FragColor=vec4(outCol,1.);')){
  const m=stream.material;m.fragmentShader=m.fragmentShader.replace('vec3(.018,.068,.047),vec3(.045,.105,.080)','vec3(.024,.070,.068),vec3(.048,.107,.095)').replace('gl_FragColor=vec4(outCol,1.);','float creekAlpha=clamp(.34+.39*smoothstep(.015,.23,depth)+.16*f,.36,.87); gl_FragColor=vec4(outCol,creekAlpha);');
  m.transparent=true;m.depthWrite=false;m.needsUpdate=true;stream.renderOrder=3;stats.waterTransparent=true;
 }
 scene.add(group);return {update(t){clock.value=t;},stats,rockPlacements};
}
