import * as THREE from 'three';
// Pā v4 natural landscape, local illustrative coordinates in metres.
// Deterministic clustered vegetation. No new footprints or geographical claims.
export function addLandscapeV4(scene,land,mobile=false){
 const seed0=196083;let seed=seed0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const rr=(a,b)=>a+(b-a)*rng(),tau=Math.PI*2;
 const group=new THREE.Group();group.name='V4 | Natural coastal landscape';scene.add(group);
 const counts={scrub:0,groundcover:0,wetBank:0,leafLitter:0,roots:0,trackEdge:0,triangles:0,meshes:0};
 const col=new THREE.Color(),dummy=new THREE.Object3D(),vec=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 const geomBuffer=()=>({p:[],c:[],idx:[]});
 function face(g,p,c,idx){
   let k=g.p.length/3;g.p.push(...p.flat());
   for(let i=0;i<p.length;i++){col.set(c).multiplyScalar(i===4?1.03:rr(.84,1.07));g.c.push(col.r,col.g,col.b);}
   g.idx.push(...idx.map(i=>i+k));
 }
 function geo(g){
  let o=new THREE.BufferGeometry();
  o.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));
  o.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));
  o.setIndex(g.idx);o.computeVertexNormals();o.computeBoundingSphere();return o;
 }
 function leaf(g,x,y,z,a,l,w,tilt,shade,arch=.18){
  let dx=Math.cos(a),dz=Math.sin(a),dy=tilt;
  let mid=[x+dx*l*.47,y+dy*l*.47,z+dz*l*.47];
  face(g,[[x,y,z],[mid[0]-dz*w*.5,mid[1],mid[2]+dx*w*.5],[x+dx*l,y+dy*l,z+dz*l],[mid[0]+dz*w*.5,mid[1],mid[2]-dx*w*.5],[mid[0],mid[1]+w*arch,mid[2]]],shade,[0,1,4,1,2,4,2,3,4,3,0,4]);
 }
 function twig(g,A,B,r0,r1,shade,sides=5){
  const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),d=b.clone().sub(a).normalize(),r=new THREE.Vector3(1,0,0);
  if(Math.abs(d.x)>.9)r.set(0,0,1);
  r.cross(d).normalize();const f=d.clone().cross(r).normalize();
  for(let j=0;j<sides;j++){
   const t=j*tau/sides,n=(j+1)*tau/sides;
   const v=(o,ang,rad)=>o.clone().addScaledVector(r,Math.cos(ang)*rad).addScaledVector(f,Math.sin(ang)*rad).toArray();
   face(g,[v(a,t,r0),v(a,n,r0),v(b,n,r1),v(b,t,r1)],shade,[0,1,2,0,2,3]);
  }
 }
 const pal=[0x455b39,0x546b46,0x667a47,0x3d553b,0x61754a,0x798354];
 // Named coastal and shelter species, each with a distinct branch habit and leaf scale.
 const shrubForms=[
 {name:'taupata',r:[.46,.93],h:[.36,.69],l:[.055,.105],w:[.55,.87],leaf:[0x3f6740,0x597c4b,0x6d8a4c],arms:8,rough:.72},
 {name:'mingimingi',r:[.27,.70],h:[.55,.91],l:[.018,.045],w:[.31,.52],leaf:[0x627648,0x84905a,0x4e613d],arms:9,rough:.95},
 {name:'koromiko',r:[.29,.62],h:[.55,.96],l:[.09,.15],w:[.17,.31],leaf:[0x536d40,0x6f854e,0x869665],arms:7,rough:.88},
 {name:'akiraho',r:[.37,.72],h:[.48,.85],l:[.035,.072],w:[.43,.63],leaf:[0x7e855e,0x90956d,0x657251],arms:8,rough:.94},
 {name:'coastal tree daisy',r:[.43,.84],h:[.46,.79],l:[.035,.085],w:[.30,.44],leaf:[0x7e8b71,0x697b61,0x98a08a],arms:8,rough:.95},
 {name:'kawakawa',r:[.38,.69],h:[.47,.82],l:[.10,.17],w:[.78,.99],leaf:[0x386b37,0x508347,0x6d904c],arms:7,rough:.85},
 {name:'hangehange',r:[.31,.65],h:[.54,.89],l:[.075,.12],w:[.45,.62],leaf:[0x5d8748,0x7c9b59,0x8cab65],arms:7,rough:.91},
 {name:'karamū',r:[.35,.80],h:[.50,.91],l:[.105,.17],w:[.52,.71],leaf:[0x457344,0x5b8650,0x709450],arms:8,rough:.81}
 ];
 function heart(g,x,y,z,a,l,w,tilt,shade){let dx=Math.cos(a),dz=Math.sin(a),pt=(u,v,h=0)=>[x+dx*u-dz*v,y+tilt*u+h,z+dz*u+dx*v];let ps=[pt(0,0),pt(l*.16,-w*.37),pt(l*.40,-w*.5),pt(l*.78,-w*.24),pt(l,0),pt(l*.78,w*.24),pt(l*.40,w*.5),pt(l*.16,w*.37),pt(l*.43,0,w*.12)];face(g,ps,shade,[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);}
 function shrubLobe(g,c,rad,h,shade){const q=new THREE.IcosahedronGeometry(1,1),P=q.attributes.position,base=new THREE.Color(shade).multiplyScalar(.65);for(let i=0;i<P.count;i+=3){let pts=[];for(let j=0;j<3;j++){let k=i+j,x=P.getX(k),y=P.getY(k),z=P.getZ(k),w=.91+.12*Math.sin(x*7+y*9+z*5);pts.push([c[0]+x*rad*w,c[1]+y*h*w,c[2]+z*rad*w]);}face(g,pts,base,[0,1,2]);}q.dispose();}
 function shrubGeometry(kind){
   const g=geomBuffer(),f=shrubForms[kind],arms=mobile?Math.max(4,f.arms-3):f.arms;
   for(let j=0;j<arms;j++){
    let a=j*tau/arms+rr(-.45,.49),r=rr(...f.r),h=rr(...f.h),lean=kind===0?.15:kind===1?.05:.18;
    const B=[Math.cos(a)*r*.4,h*.53,Math.sin(a)*r*.4],E=[Math.cos(a)*r+lean,h,Math.sin(a)*r];twig(g,[0,.04,0],B,.036,.018,0x746653);twig(g,B,E,.018,.007,0x746653);shrubLobe(g,E,rr(.12,.22),rr(.11,.18),f.leaf[j%f.leaf.length]);
    const n=mobile?(kind===1?12:8):(kind===1?19:14);
    for(let k=0;k<n;k++){
     const aa=rr(0,tau),dis=Math.sqrt(rng())*rr(.10,.38),x=E[0]+Math.cos(aa)*dis,z=E[2]+Math.sin(aa)*dis,y=E[1]+rr(-.19,.22);
     if(k%4===0)twig(g,E,[x,y,z],.007,.0025,0x756953,4);
     const shade=f.leaf[(j+k)%f.leaf.length],l=rr(...f.l),w=l*rr(...f.w),tilt=rr(-.46,.39);
     if(kind===5)heart(g,x,y,z,aa,l,w,tilt,shade);else leaf(g,x,y,z,aa,l,w,tilt,shade);
     if(kind===0||kind===2||kind===7)leaf(g,x,y+.017,z,aa+Math.PI+rr(-.17,.17),l*.89,w*.9,tilt,shade);
    }
   }
   return geo(g);
 }
 function rosetteGeometry(wet){
   const g=geomBuffer(),n=wet?(mobile?8:12):(mobile?5:8);
   for(let i=0;i<n;i++){
    let a=i*tau/n+rr(-.35,.35),h=wet?rr(.4,.92):rr(.14,.35),r=wet?rr(.27,.60):rr(.19,.48),w=wet?rr(.045,.12):rr(.07,.15);
    let side=[-Math.sin(a),0,Math.cos(a)],x=Math.cos(a),z=Math.sin(a);
    const base=[x*.04,.025,z*.04],mid=[x*r*.38,h*.84,z*r*.38],end=[x*r,h*.42,z*r],ridge=[mid[0],mid[1]+w*.17,mid[2]];
    face(g,[base,[mid[0]+side[0]*w,mid[1],mid[2]+side[2]*w],end,[mid[0]-side[0]*w,mid[1],mid[2]-side[2]*w],ridge],pal[(i+(wet?0:2))%pal.length],[0,1,4,1,2,4,2,3,4,3,0,4]);
   }
   return geo(g);
 }
 function litterGeometry(){
  let g=geomBuffer();for(let j=0;j<(mobile?4:7);j++){let a=rr(0,tau),d=rr(.015,.13),l=rr(.06,.16);leaf(g,Math.cos(a)*d,rr(.01,.035),Math.sin(a)*d,a+rr(-1,1),l,l*.46,rr(-.05,.09),[0x82765b,0x897e62,0x74654b,0x8e805f][j%4],.12);}
  return geo(g);
 }
 const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.94,metalness:0,envMapIntensity:.27});
 const groundMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.99,metalness:0,envMapIntensity:.18});
 const rootG=geomBuffer();
 const shrubs=shrubForms.map((_,i)=>shrubGeometry(i)),cover=rosetteGeometry(false),bank=rosetteGeometry(true),litter=litterGeometry();
 function instances(g,points,mat,label,shadow=false){
  if(!points.length)return;
  let mesh=new THREE.InstancedMesh(g,mat,points.length);mesh.name='V4 '+label;
  mesh.receiveShadow=true;mesh.castShadow=shadow&&!mobile;
  for(let i=0;i<points.length;i++){let [x,z,yaw,sx,sy,sz,yoffset,tint]=points[i];dummy.position.set(x,land.H(x,z)+yoffset,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);col.setRGB(tint,tint,tint);mesh.setColorAt(i,col);}
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.computeBoundingBox();group.add(mesh);counts.meshes++;counts.triangles+=points.length*(g.index.count/3);
 }
 const paths=[[-40,-12],[-28,-11],[-16,-14],[-8.45,-19.4],[-8.4,-25.5],[-5.8,-32.5],[-9.2,-40.2],[-10.6,-47.7],[-9.6,-57.8],[2.5,-63.4],[11.5,-66.9],[3,-72.5],[-17,-70.3],[-31,-63.2],[-38,-61.5],[-43.2,-62.2],[-51.9,-61],[-55,-48.8],[-53.7,-31.4],[-52.2,-17.1],[-44,-10.8],[-40,-12]];
 const court=[[-29,-25],[-16,-21],[-2,-23],[15,-21],[31,-24],[40,-35],[37,-50],[27,-62],[8,-67],[-10,-65],[-25,-57],[-33,-43],[-29,-25]];
 function distSeg(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
 function pathDist(x,z){let d=Infinity;for(let i=1;i<paths.length;i++)d=Math.min(d,distSeg(x,z,paths[i-1],paths[i]));return d;}
 function good(x,z,creekPadding=.35){const v=-z,y=land.H(x,z);return Math.abs(x)<244&&v<244&&v>land.shoreAt(x)+1.8&&Number.isFinite(y)&&y>.12&&Math.abs(x-land.creekX(v))>land.creekWidth(v)+creekPadding;}
 function point(x,z,sx,sy=1,sz=sx,yoffset=-.015){return [x,z,rr(0,tau),sx,sy,sz,yoffset,rr(.85,1.13)];}
 // Organic connected scrub mosaics outside the authored inner village. Avoid a straight horizon wall.
 const far=shrubForms.map(()=>[]),spacing=mobile?8.4:6.3;
 for(let v=22;v<239;v+=spacing)for(let px=-238;px<239;px+=spacing){
  let x=px+rr(-spacing*.49,spacing*.49),z=-v+rr(-spacing*.49,spacing*.49);
  if(Math.abs(x)<81&&-z<105||!good(x,z,3.1))continue;
  const beachDepth=-z-land.shoreAt(x);
  if(beachDepth<12)continue;
  let n=.49+.23*Math.sin(x*.061+z*.052)+.19*Math.sin(z*.094-x*.047)+.09*Math.sin(x*.177+z*.148);
  const margin=Math.max(Math.abs(x)-78,-z-103),p=Math.max(.12,Math.min(.88,(n-.14)*1.38))*Math.min(1,margin/18);
  if(rng()>p)continue;
  let scale=rr(1.20,2.95);if(beachDepth<25)scale*=.67;
  const s=point(x,z,scale,scale*rr(.56,1.17),scale*rr(.74,1.25));let species=beachDepth<28?Math.floor(rng()*5):Math.floor(rng()*shrubForms.length);far[species].push(s);
 }
 for(let i=0;i<shrubForms.length;i++){instances(shrubs[i],far[i],material,shrubForms[i].name+' scrub');counts.scrub+=far[i].length;}counts.shrubSpecies=Object.fromEntries(shrubForms.map((f,i)=>[f.name,far[i].length]));
 // Low, scattered coastal vegetation outside selected palisade edges. Empty gateways & the walking route remain clear.
 const cp=[],lp=[],tp=[],wetp=[];
 for(let i=1;i<court.length;i++){
  let A=court[i-1],B=court[i],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
  const nx=-dz/len,nz=dx/len; // exterior of clockwise local x,z polygon.
  const n=Math.max(1,Math.floor(len/(mobile?1.75:1.1)));
  for(let j=0;j<n;j++){let t=(j+rr(.15,.85))/n,baseX=A[0]+dx*t,baseZ=A[1]+dz*t;
   if(rng()<.38)continue;
   for(let k=0;k<(mobile?2:4);k++){
    let d=rr(1.0,2.9),x=baseX+nx*d+rr(-.42,.42),z=baseZ+nz*d+rr(-.42,.42);
    if(!good(x,z,1.3)||pathDist(x,z)<2.2||x>-52&&x<-35&&z<-45&&z>-63)continue;
    let s=rr(.35,.87);cp.push(point(x,z,s,s*rr(.66,1.0)));
    if(rng()<.7)lp.push(point(x+rr(-.15,.15),z+rr(-.15,.15),rr(.75,1.5),1,rr(.8,1.4),.007));
   }
  }
 }
 // Wet stream fringe: discontinuous dense patches with occasional open mud, respecting water and crossings.
 for(let v=9;v<225;v+=mobile?2.7:1.65){
   for(const side of [-1,1]){
    if(Math.sin(v*.19+side*1.8)+.35*Math.sin(v*.46) < -.56||rng()<.24)continue;
    let n=mobile?2:4;
    for(let j=0;j<n;j++){
     let vv=v+rr(-1.1,1.1),z=-vv,x=land.creekX(vv)+side*(land.creekWidth(vv)+rr(.52,1.98));
     if(!good(x,z,.32)||pathDist(x,z)<2.5)continue;
     let s=rr(.45,1.2);wetp.push(point(x,z,s,s*rr(.62,1.09)));
    }
   }
 }
 // Loose worn-edge detail in sparse, irregular pockets, separated from central tread.
 for(let i=1;i<paths.length;i++){
  let A=paths[i-1],B=paths[i],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
  for(let j=0;j<len*.7;j++){
   if(rng()<.55)continue;let t=rng(),sgn=rng()<.5?-1:1,d=rr(1.8,2.7),x=A[0]+t*dx-sgn*dz/len*d,z=A[1]+t*dz+sgn*dx/len*d;
   if(!good(x,z,1.0)||pathDist(x,z)<1.7)continue;
   for(let k=0;k<(mobile?2:4);k++){let xx=x+rr(-.25,.25),zz=z+rr(-.25,.25);if(!good(xx,zz,1.0)||pathDist(xx,zz)<1.6)continue;tp.push(point(xx,zz,rr(.6,1.0),.65,rr(.7,1.2),.006));}
  }
 }
 // Existing hero tree positions from coastal-trees.js. Buttress roots follow modeled terrain, not a fixed flat plane.
 const trees=[[-44,-35,1.04],[47,-46,.91],[-42,-80,.84],[-54,-60,.77],[41,-68,.82],[-27,-74,.70]];
 for(const [x,z,s] of trees){
  for(let i=0;i<5;i++){
   let a=i*tau/5+rr(-.65,.65),l=rr(.65,1.37)*s,r0=rr(.09,.15)*s,pts=[];
   for(let j=0;j<=4;j++){let t=j/4,d=.11+l*t,xx=x+Math.cos(a+t*.24)*d,zz=z+Math.sin(a+t*.24)*d;
    pts.push([xx,land.H(xx,zz)+r0*(1-t)*.50-.015,zz]);}
   for(let j=0;j<4;j++){let r=r0*(1-j/4);twig(rootG,pts[j],pts[j+1],r,Math.max(.008,r0*(1-(j+1)/4)),0x746a59,5);}
   counts.roots++;
  }
  for(let j=0;j<(mobile?17:36);j++){let a=rr(0,tau),r=Math.sqrt(rng())*1.7*s,x1=x+Math.cos(a)*r,z1=z+Math.sin(a)*r;if(good(x1,z1)&&pathDist(x1,z1)>1.5)lp.push(point(x1,z1,rr(.75,1.3),.7,rr(.75,1.3),.005));}
 }
 instances(cover,cp,material,'coastal dune groundcover and young pīngao');counts.groundcover=cp.length;
 instances(bank,wetp,material,'harakeke wet bank fringe');counts.wetBank=wetp.length;
 instances(litter,lp,groundMat,'scattered leaf litter');counts.leafLitter=lp.length;
 instances(litter,tp,groundMat,'worn track edges');counts.trackEdge=tp.length;
 const rootGeo=geo(rootG),rootMesh=new THREE.Mesh(rootGeo,groundMat);rootMesh.name='V4 exposed native tree roots';rootMesh.receiveShadow=true;group.add(rootMesh);
 counts.meshes++;counts.triangles+=rootGeo.index.count/3;
 group.userData.counts=counts;
 return counts;
}
