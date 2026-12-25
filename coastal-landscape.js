import {physicalGround} from './physical-detail.js';
import * as THREE from 'three';
export async function makeCoastalLandscape(scene,mobile){
const [meta,b,shore]=await Promise.all([fetch('ground-height.json').then(r=>r.json()),fetch('ground-height.f32').then(r=>r.arrayBuffer()),fetch('shoreline.json').then(r=>r.json())]);const field=new Float32Array(b);
const mix=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},noise=(u,v)=>.5+.25*Math.sin(u*.19+v*.11)+.15*Math.sin(u*.081-v*.15+2)+.10*Math.sin(u*1.11+v*.38);
function oldH(x,v){let u=clamp((x-meta.x0)/meta.dx,0,meta.width-1.001),t=clamp((v-meta.v0)/meta.dv,0,meta.height-1.001),i=Math.floor(u),j=Math.floor(t),a=u-i,c=t-j,k=j*meta.width+i;return field[k]*(1-a)*(1-c)+field[k+1]*a*(1-c)+field[k+meta.width]*(1-a)*c+field[k+meta.width+1]*a*c;}
function shoreAt(x){if(x<=-78)return shore[0][1]+.45*Math.sin((x+78)*.025);if(x>=78)return shore.at(-1)[1]+.65*Math.sin((x-78)*.021);let i=clamp((x+78)/156*(shore.length-1),0,shore.length-1.001),k=Math.floor(i);return mix(shore[k][1],shore[k+1][1],i-k);}
const creekX=v=>-62+3.6*Math.sin(v*.055)+2.2*Math.sin(v*.178);
const creekY=v=>.045+Math.max(0,v)*.0025, creekWidth=v=>1.05+.25*Math.sin(v*.13)+.22*noise(v,9);
function genericH(x,v){const d=v-shoreAt(x),n=noise(x,v),crest=14+4*Math.sin(x*.039+1.4*noise(x,7));if(d<0)return d*.05;
 const sand=d*.066+(1.03+n*.65)*Math.exp(-Math.pow((d-crest)/6.2,2));const inland=1.1+.24*Math.sin(x*.063+v*.11)+.27*n;return mix(sand,inland,smooth(18,39,d));}
function H(x,z){let v=-z;let dx=Math.max(0,Math.abs(x)-78),dv=Math.max(0,v-100,-25-v),dist=Math.max(dx,dv);let margin=Math.max(smooth(66,78,Math.abs(x)),smooth(87,100,v),1-smooth(-25,-16,v));let base=mix(oldH(x,v),genericH(x,v),margin);const d=Math.abs(x-creekX(v)),w=creekWidth(v);if(v>-9&&v<248&&d<7.8){let water=creekY(v),shelf=d<=w?water-.22*(1-Math.pow(d/w,2))-.009:water+.46*smooth(w,w+2.8,d);let bank=mix(shelf,base,smooth(w+2.8,7.8,d));base=Math.min(base,bank);}// Small true surface relief at local scale, suppressed under water and the outer margin.
 const k=smooth(.16,.54,base)*(1-smooth(65,78,Math.abs(x)))*(1-smooth(89,100,v));
 const exposed=(.45+.55*noise(x*.83,v*.62));
 const bumps=.036*Math.sin(x*2.7+v*1.61)+.025*Math.sin(x*4.37-v*3.18)+.013*Math.sin(x*10.3+v*4.9);
 const wash=.045*Math.sin(x*.86+v*1.27)*smooth(.12,.52,base)*(1-smooth(10,24,v-shoreAt(x)));
 const dunePocket=.07*Math.sin(x*.81+v*.63)+.038*Math.sin(x*1.72-v*.91);const duneZone=(1-smooth(13.,28.,v-shoreAt(x)))*smooth(.22,.65,base);return base+k*exposed*(bumps+wash+duneZone*dunePocket);}
const textureLoader=new THREE.TextureLoader(),heroMap=await textureLoader.loadAsync(mobile?'pa-albedo-v3-mobile.jpg':'pa-albedo-v3.jpg');heroMap.colorSpace=THREE.SRGBColorSpace;heroMap.anisotropy=8;
const outerMap=await textureLoader.loadAsync('pa-outer-v3.jpg');outerMap.colorSpace=THREE.SRGBColorSpace;outerMap.anisotropy=4;
const heroMat=await physicalGround(textureLoader,new THREE.MeshStandardMaterial({map:heroMap,toneMapped:true,side:THREE.DoubleSide,roughness:.93,metalness:0,envMapIntensity:.37}),mobile);
const outerMat=new THREE.MeshStandardMaterial({map:outerMap,toneMapped:true,side:THREE.DoubleSide,roughness:.97,metalness:0,envMapIntensity:.37});
function terrainMesh(x0,x1,v0,v1,step,hero=false){
 const nx=Math.ceil((x1-x0)/step)+1,nv=Math.ceil((v1-v0)/step)+1,positions=[],uv=[],colors=[],idx=[];
 for(let j=0;j<nv;j++){const v=mix(v0,v1,j/(nv-1));for(let i=0;i<nx;i++){const x=mix(x0,x1,i/(nx-1));positions.push(x,H(x,-v),-v);uv.push(hero?(x+78)/156:(x+250)/500,hero?(v+25)/125:(v+25)/275);if(!hero){const d=v-shoreAt(x),n=noise(x,v),green=smooth(20,55,d)*(.50+.46*n);const dirt=new THREE.Color(.88,.80,.68),herb=new THREE.Color(.43,.60,.31);dirt.lerp(herb,green);if(Math.abs(x-creekX(v))<3.8)dirt.multiplyScalar(.72);colors.push(dirt.r,dirt.g,dirt.b);}}}
 for(let j=0;j<nv-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;idx.push(k,k+1,k+nx,k+1,k+nx+1,k+nx);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(!hero)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,hero?heroMat:outerMat);mesh.name=hero?'Coastal pā – detailed land':'Flat coastal scrub beyond the pā';mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
terrainMesh(-78,78,-25,100,mobile?.36:.28,true);
terrainMesh(-250,-78,-25,250,1.6);terrainMesh(78,250,-25,250,1.6);terrainMesh(-78,78,100,250,1.6);
// Sea and stream share gentle real-time normal movement, rather than a noisy flat colour.
function ripples(){const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d'),d=c.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x/256*2*Math.PI,v=y/256*2*Math.PI,a=.16*Math.cos(u*3+v*7)+.08*Math.cos(u*7-v*5),b=.23*Math.cos(v*9+u*2)+.06*Math.sin(u*11-v*4),k=(y*256+x)*4;d.data[k]=128+a*110;d.data[k+1]=128+b*110;d.data[k+2]=244;d.data[k+3]=255;}c.putImageData(d,0,0);const w=new THREE.CanvasTexture(cv);w.wrapS=w.wrapT=THREE.RepeatWrapping;w.repeat.set(170,220);return w;}
const normal=ripples(),seaMaterial=new THREE.MeshStandardMaterial({color:0x123748,metalness:.12,roughness:.29,normalMap:normal,normalScale:new THREE.Vector2(.22,.22),envMapIntensity:.85,side:THREE.DoubleSide});
const N=1001,DX=500/(N-1),waterline=new Float32Array(N);
for(let i=0;i<N;i++){let x=-250+i*DX,v0=shoreAt(x)-4.5,previous=v0,p0=H(x,-v0)-.038,found=shoreAt(x);
 for(let step=1;step<=34;step++){let v=v0+step*.30,q=H(x,-v)-.038;if(p0<0&&q>=0){found=previous+(.30*(-p0)/(q-p0));break;}previous=v;p0=q;}waterline[i]=found;}
function edge(x){let n=clamp((x+250)/DX,0,N-1.001),i=Math.floor(n);return mix(waterline[i],waterline[i+1],n-i);}
const seaPos=[],seaUV=[],seaInd=[];for(let i=0;i<N;i++){let x=-250+i*DX,v=waterline[i]-9;seaPos.push(x,.038,-v,x,.038,250);seaUV.push(x/500,0,x/500,1);if(i<N-1){let k=i*2;seaInd.push(k,k+2,k+1,k+1,k+2,k+3);}}
const seaGeo=new THREE.BufferGeometry();seaGeo.setAttribute('position',new THREE.Float32BufferAttribute(seaPos,3));seaGeo.setAttribute('uv',new THREE.Float32BufferAttribute(seaUV,2));seaGeo.setIndex(seaInd);seaGeo.computeVertexNormals();const sea=new THREE.Mesh(seaGeo,seaMaterial);scene.add(sea);
const rows=15,nearP=new Float32Array(N*rows*3),nearUV=new Float32Array(N*rows*2),nearI=[];
for(let i=0;i<N;i++){const x=-250+i*DX;for(let j=0;j<rows;j++){const d=-9+j*9.27/(rows-1),k=i*rows+j;nearP.set([x,.038,-waterline[i]-d],k*3);nearUV.set([x/500,(d+9)/250],k*2);if(i<N-1&&j<rows-1)nearI.push(k,k+rows,k+1,k+1,k+rows,k+rows+1);}}
const nearG=new THREE.BufferGeometry();nearG.setAttribute('position',new THREE.BufferAttribute(nearP,3));nearG.setAttribute('uv',new THREE.BufferAttribute(nearUV,2));nearG.setIndex(nearI);nearG.computeVertexNormals();const nearSea=new THREE.Mesh(nearG,seaMaterial);nearSea.frustumCulled=false;scene.add(nearSea);
function waveY(x,d,t){const fade=smooth(-9,-5.5,d)*(1-smooth(-.5,.27,d));return .038+fade*(.036*Math.sin(d*2.45-t*1.53+.20*Math.sin(x*.15))+.012*Math.sin(d*5.2-t*2.4+x*.045));}
const streamNormal=normal.clone();streamNormal.repeat.set(.9,1.6);streamNormal.needsUpdate=true;
const streamMat=new THREE.MeshStandardMaterial({color:0x294b47,metalness:.08,roughness:.26,normalMap:streamNormal,normalScale:new THREE.Vector2(.24,.3),envMapIntensity:.85,side:THREE.DoubleSide});
const sp=[],su=[],si=[];for(let i=0;i<=710;i++){let v=-8+i*256/710,x=creekX(v),w=creekWidth(v);sp.push(x-w,creekY(v),-v,x+w,creekY(v),-v);su.push(0,v/4,1,v/4);if(i<710){let k=i*2;si.push(k,k+1,k+2,k+1,k+3,k+2);}}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));sg.setIndex(si);sg.computeVertexNormals();const stream=new THREE.Mesh(sg,streamMat);stream.name='Small coastal stream';scene.add(stream);
// A soft breaker at each actual waterline, with fractional alpha, tapered foam and short wind gaps.
const foamLayers=[];
for(let j=0;j<3;j++){const pos=new Float32Array((N-1)*6*3),uv=new Float32Array((N-1)*6*2),alpha=new Float32Array((N-1)*6);
 for(let i=0;i<N-1;i++){const k=i*12;uv.set([i*.5,0,(i+1)*.5,0,(i+1)*.5,1,i*.5,0,(i+1)*.5,1,i*.5,1],k);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aFoam',new THREE.BufferAttribute(alpha,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute float aFoam;varying float strength;varying vec2 uvFoam;void main(){uvFoam=uv;strength=aFoam;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying float strength;varying vec2 uvFoam;uniform float t;void main(){float br=.58+.25*sin(uvFoam.x*6.7+uvFoam.y*18.+t*.3)+.17*sin(uvFoam.x*13.2-uvFoam.y*8.1+t*.4);float feather=sin(uvFoam.y*3.14159);float alpha=strength*feather*clamp(br,.22,1.);gl_FragColor=vec4(.94,.96,.92,alpha);}'});
 const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=2;scene.add(mesh);foamLayers.push({mat,pos,alpha,g,j});
}
let previous=-1;
function update(t){
 normal.offset.set((t*.006)%1,(t*.011)%1);streamNormal.offset.set((t*.008)%1,(-t*.14)%1);
 if(t-previous<.067)return;previous=t;
 for(let i=0;i<N;i++)for(let j=0;j<rows;j++){const d=-9+j*9.27/(rows-1),k=i*rows+j;nearP[k*3+1]=waveY(-250+i*DX,d,t);}
 nearG.attributes.position.needsUpdate=true;
 for(const layer of foamLayers){const {mat,pos,alpha,g,j}=layer;mat.uniforms.t.value=t;let phase=(t*.105+j*.33)%1,fade=Math.sin(phase*Math.PI);
  for(let i=0;i<N-1;i++){let x=-250+i*DX,x1=x+DX,sw=.11*Math.sin(x*.17+t*.35+j*.85)+.043*Math.sin(x*.58+j*1.7);let d=-.18-j*1.12-(1-phase)*.82+sw,d1=-.18-j*1.12-(1-phase)*.82+.11*Math.sin(x1*.17+t*.35+j*.85)+.043*Math.sin(x1*.58+j*1.7);let gap=smooth(.18,.54,noise(x*.72,j*8));let w=(.12+.085*noise(x*1.9,j*4))*fade;let strength=(j===0?.82:.51)*fade*gap;let y=waveY(x,d,t)+.008,y1=waveY(x1,d1,t)+.008;let z=-waterline[i]-d,z1=-waterline[i+1]-d1;pos.set([x,y,z,x1,y1,z1,x1,y1,z1+w,x,y,z,x1,y1,z1+w,x,y,z+w],i*18);alpha.fill(strength,i*6,i*6+6);}
  g.attributes.position.needsUpdate=true;g.attributes.aFoam.needsUpdate=true;}
}
update(0);
return {H,creekX,creekWidth,shoreAt:edge,update};
}
