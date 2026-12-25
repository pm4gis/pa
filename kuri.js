import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
export function makeKuri(scene,H){
 let seed=1684;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const r=(a,b)=>a+(b-a)*random();
 function furTexture(base,patch,spotted){const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
  if(spotted){ctx.fillStyle=patch;for(let i=0;i<14;i++){let x=r(0,256),y=r(0,256),rx=r(16,44),ry=r(14,38);ctx.beginPath();ctx.ellipse(x,y,rx,ry,r(0,3),0,7);ctx.fill();}}
  for(let i=0;i<21000;i++){const x=r(0,256),y=r(0,256);ctx.strokeStyle=random()>.48?'rgba(255,248,219,.085)':'rgba(43,34,24,.10)';ctx.lineWidth=r(.4,1.25);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r(-1.5,2),y+r(2,9));ctx.stroke();}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;
 }
 const black=new THREE.MeshStandardMaterial({color:0x201f1c,roughness:.86}),eye=new THREE.MeshStandardMaterial({color:0x16120d,roughness:.37}),inner=new THREE.MeshStandardMaterial({color:0x6f5445,roughness:.9});
 function add(parent,geo,mat,pos,scale,rot=null){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function batchDirect(parent){const sets=new Map();for(const child of [...parent.children]){if(!child.isMesh)continue;child.updateMatrix();let g=child.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(child.matrix);const list=sets.get(child.material)||[];list.push(g);sets.set(child.material,list);parent.remove(child);}for(const [mat,arr] of sets){if(!arr.length)continue;const geom=mergeGeometries(arr,false);if(!geom)continue;const mesh=new THREE.Mesh(geom,mat);mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);arr.forEach(x=>x.dispose());}}
 function loft(rings,N=26){const pos=[],uv=[],idx=[];for(let j=0;j<rings.length;j++){const [z,y,rx,ry]=rings[j];for(let k=0;k<=N;k++){const a=2*Math.PI*k/N;const wav=1+.012*Math.sin(k*2.4+j*.81);pos.push(Math.cos(a)*rx*wav,y+Math.sin(a)*ry*wav,z);uv.push(k/N,j/(rings.length-1));}}for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){const i=j*(N+1)+k;idx.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
 function furTufts(rings,count=2200){
  const positions=[],uv=[],indices=[];
  for(let i=0;i<count;i++){let u=r(.04,.96),v=random(),j=Math.min(rings.length-2,Math.floor(u*(rings.length-1))),f=u*(rings.length-1)-j,A=rings[j],B=rings[j+1],q=A.map((x,k)=>x+(B[k]-x)*f),[z,y,rx,ry]=q,a=v*Math.PI*2,nx=Math.cos(a),ny=Math.sin(a),x=nx*rx,yy=y+ny*ry;
   // Soft short, backward-lying fur. Slightly longer around the neck and rump.
   let L=r(.009,.028)*(u>.57&&u<.83?1.3:1),w=r(.0012,.0024),k=positions.length/3;
   positions.push(x-ny*w,yy+nx*w,z,x+ny*w,yy-nx*w,z,x+nx*L*.35,yy+ny*L*.35,z-L);
   uv.push(v,u,v+.003,u,v,u-.014);indices.push(k,k+1,k+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 function taperedTail(curve,N=12,M=22){const pos=[],idx=[],uv=[];const F=curve.computeFrenetFrames(M,false);for(let j=0;j<=M;j++){const t=j/M,q=curve.getPointAt(t),rad=(.045+.014*Math.sin(pi*t))*Math.pow(1-t,.45)+.004;for(let k=0;k<=N;k++){const a=k/N*2*Math.PI,pp=q.clone().addScaledVector(F.normals[j],Math.cos(a)*rad).addScaledVector(F.binormals[j],Math.sin(a)*rad);pos.push(...pp.toArray());uv.push(k/N,t);}}for(let j=0;j<M;j++)for(let k=0;k<N;k++){const i=j*(N+1)+k;idx.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
 const pi=Math.PI;
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sh=shadowCanvas.getContext('2d'),grad=sh.createRadialGradient(64,64,6,64,64,61);grad.addColorStop(0,'rgba(20,19,16,.38)');grad.addColorStop(1,'rgba(20,19,16,0)');sh.fillStyle=grad;sh.fillRect(0,0,128,128);const shadowMap=new THREE.CanvasTexture(shadowCanvas);
 function makeDog(col,spots,scale,variant){
  const root=new THREE.Group(),body=new THREE.Group();scene.add(root);root.add(body);root.scale.setScalar(scale);
  const fur=new THREE.MeshStandardMaterial({map:furTexture(col,spots,!!spots),roughness:.96,metalness:0,envMapIntensity:.33});const solid=new THREE.MeshStandardMaterial({color:col,roughness:.94});const pale=new THREE.MeshStandardMaterial({color:variant===1?0xd0b999:col,roughness:.94});
  const ball=new THREE.SphereGeometry(1,24,16);const skull=new THREE.SphereGeometry(1,20,14);
  const torsoRings=[[-.48,.31,.012,.016],[-.44,.31,.083,.093],[-.37,.31,.132,.129],[-.25,.305,.147,.151],[-.12,.31,.146,.159],[.02,.32,.14,.162],[.15,.34,.161,.172],[.26,.355,.146,.162],[.34,.375,.108,.128],[.39,.39,.069,.083],[.42,.40,.022,.04]];add(body,loft(torsoRings),fur,[0,0,0],[1,1,1]); const hair=fur.clone();hair.side=THREE.DoubleSide;hair.roughness=.99;hair.envMapIntensity=.28;add(body,furTufts(torsoRings),hair,[0,0,0],[1,1,1]); 
  // heavy neck and low, short-legged frame; small terrier-like head instead of a large modern-breed muzzle
  const head=new THREE.Group();head.position.set(0,.38,.29);body.add(head);
  add(head,loft([[-.08,.012,.025,.032],[-.02,.022,.092,.112],[.055,.048,.112,.123],[.12,.07,.112,.116],[.20,.061,.104,.104],[.26,.04,.085,.073],[.32,.039,.066,.053],[.39,.043,.049,.038],[.424,.046,.028,.025]]),fur,[0,0,0],[1,1,1]);add(head,skull,black,[0,.045,.425],[.044,.032,.033]);
  for(let s of [-1,1]){add(head,skull,eye,[s*.092,.103,.275],[.014,.013,.015]);const ear=add(head,new THREE.ConeGeometry(.056,.149,7),fur,[s*.078,.207,.143],[.74,1,.55],[.15,0,s*-.23]);}
  const legs=[];for(const z of [-.25,.18])for(const s of [-1,1]){
   const pivot=new THREE.Group();pivot.position.set(s*.104,.27,z);body.add(pivot);
   add(pivot,ball,fur,[0,-.078,.002],[.049,.113,.043]);add(pivot,skull,solid,[0,-.176,.024],[.036,.070,.042]);add(pivot,skull,pale,[0,-.221,.047],[.044,.028,.063]);legs.push({pivot,s,z});
  }
  const tail=new THREE.Group();tail.position.set(0,.35,-.35);body.add(tail);
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.055,-.13),new THREE.Vector3(.016,.10,-.255),new THREE.Vector3(.028,.065,-.36)]);
  add(tail,taperedTail(curve),fur,[0,0,0],[1,1,1]);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.66,.93),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.68}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.001;root.add(shadow);
  for(const parent of [body,head,tail,...legs.map(l=>l.pivot)])batchDirect(parent);return {root,body,head,legs,tail};
 }
 const dogs=[makeDog('#b48e57','',.89,0),makeDog('#d6cbb0','#584333',.77,1),makeDog('#49433d','',.94,2)];
 const paths=[{x:-8.0,z:-45.0,rx:.95,rz:.87,phase:1.1},{x:1,z:-29,rx:2.9,rz:1.8,phase:2.2},{x:-37.2,z:-47.0,rx:1.1,rz:2.6,phase:0.3}];
 function update(t){for(let i=0;i<3;i++){const d=dogs[i],a=paths[i],f=t*.105+a.phase,x=a.x+Math.cos(f)*a.rx,z=a.z+Math.sin(f)*a.rz;d.root.position.set(x,H(x,z)+.015,z);d.root.rotation.y=Math.atan2(-a.rx*Math.sin(f),a.rz*Math.cos(f));d.body.position.y=.012*Math.sin(t*5+i);for(let j=0;j<d.legs.length;j++)d.legs[j].pivot.rotation.x=.28*Math.sin(t*4.9+(j%2===Math.floor(j/2)?0:Math.PI)+i);d.tail.rotation.y=.32*Math.sin(t*4.2+i);d.head.rotation.y=.1*Math.sin(t*.6+i);}}
 update(0);return {update,dogs:3};
}
