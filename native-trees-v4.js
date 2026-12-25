import * as THREE from 'three';
// Native tree morphology interpreted from NZPCN/DOC reference descriptions.
// Māori names are species labels only, not claims about a named historical site.
export function addNativeTreesV4(scene,land,mobile=false,enhance){
 let seed=910437;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const rr=(a,b)=>a+(b-a)*rng(),tau=Math.PI*2;
 const group=new THREE.Group();group.name='V4 native tree diversity';scene.add(group);
 const names=['māhoe','ngaio','kōwhai','karamū','tī kōuka','whārangi','kohekohe','northern rātā','kānuka','mānuka'];
 const references={
 'māhoe':'https://www.nzpcn.org.nz/flora/species/melicytus-ramiflorus-subsp-ramiflorus/',
 'ngaio':'https://www.nzpcn.org.nz/flora/species/myoporum-laetum/',
 'kōwhai':'https://www.doc.govt.nz/nature/native-plants/kowhai/',
 'karamū':'https://www.nzpcn.org.nz/flora/species/coprosma-robusta/',
 'tī kōuka':'https://www.doc.govt.nz/nature/native-plants/cabbage-tree-ti-kouka/'};
 const forms=[
 {h:4.5,r:2.0,fork:.9,n:8,bark:[0x928d80,0xa59f90,0x878574],leaf:[0x577347,0x6b854d,0x789052,0x486641],L:.19,W:.078,dense:1.0},
 {h:3.3,r:2.5,fork:.55,n:9,bark:[0x74665a,0x887969,0x65594d],leaf:[0x3e613e,0x4e723d,0x64864c,0x527747],L:.16,W:.070,dense:1.12},
 {h:5.3,r:1.75,fork:1.45,n:7,bark:[0x746858,0x61584b,0x837565],leaf:[0x687e44,0x80934c,0x596e38,0x73864c],L:.12,W:.045,dense:.92},
 {h:2.75,r:1.65,fork:.4,n:9,bark:[0x75664f,0x82755e,0x685d50],leaf:[0x527441,0x6b8c48,0x66873d,0x47693a],L:.19,W:.09,dense:1.19},
 null,
 {h:4.6,r:2.1,fork:1.15,n:7,bark:[0x776c58,0x8f7e6c,0x6c6559],leaf:[0x56854a,0x61934c,0x426b3e,0x83a161],L:.12,W:.062,dense:1.04},
 {h:7.0,r:2.45,fork:1.8,n:7,bark:[0x847d70,0x9a8c7c,0x756b5e],leaf:[0x3b683a,0x4a7942,0x638a45,0x446939],L:.19,W:.08,dense:1.12},
 {h:9.4,r:3.25,fork:2.2,n:8,bark:[0x71645a,0x817668,0x5e564b],leaf:[0x314f35,0x43643f,0x54754a,0x617d4d],L:.073,W:.034,dense:1.26},
 {h:5.6,r:1.8,fork:1.35,n:8,bark:[0x8c7864,0x786756,0x6d6053],leaf:[0x617745,0x72844c,0x52693e,0x7b8a54],L:.034,W:.012,dense:1.22},
 {h:3.0,r:1.68,fork:.37,n:9,bark:[0x8b6b54,0x80614a,0x9c7c60],leaf:[0x617547,0x74834f,0x52653d,0x85935a],L:.028,W:.012,dense:1.19}];
 const make=()=>({p:[],c:[],i:[]}),color=new THREE.Color();
 function face(g,pts,indices,shade,contrast=.14){
  let k=g.p.length/3;for(let j=0;j<pts.length;j++){g.p.push(...pts[j]);color.set(shade).multiplyScalar(rr(1-contrast,1+contrast*.48));g.c.push(color.r,color.g,color.b);}g.i.push(...indices.map(i=>k+i));
 }
 function geom(g){let out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));out.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));out.setIndex(g.i);if(g.n&&g.n.length===g.p.length)out.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));else out.computeVertexNormals();out.computeBoundingSphere();return out;}
 function pick(a){return a[Math.floor(rng()*a.length)];}
 function branch(g,A,B,r0,r1,palette,sides=mobile?5:7){
  const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),v=b.clone().sub(a).normalize(),u=(Math.abs(v.x)>.88?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0)).cross(v).normalize(),w=v.clone().cross(u).normalize();
  function ring(c,angle,r){return c.clone().addScaledVector(u,Math.cos(angle)*r).addScaledVector(w,Math.sin(angle)*r).toArray();}
  for(let i=0;i<sides;i++){const t=i*tau/sides,t1=(i+1)*tau/sides;face(g,[ring(a,t,r0),ring(a,t1,r0),ring(b,t1,r1),ring(b,t,r1)],[0,1,2,0,2,3],pick(palette),.1);}
 }
 function leaf(g,x,y,z,a,l,w,tilt,hue){
  const dx=Math.cos(a),dz=Math.sin(a),pt=(t,v,h=0)=>[x+dx*l*t-dz*w*v,y+tilt*l*t+h,z+dz*l*t+dx*w*v];
  const pts=[pt(0,0),pt(.23,-.38),pt(.55,-.50),pt(.80,-.30),pt(1,0),pt(.80,.30),pt(.55,.50),pt(.23,.38),pt(.47,0,w*.13)];
  face(g,pts,[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8],hue,.075);
 }
 function canopyLobe(g,c,rx,ry,rz,palette){
  // Smooth irregular distant canopy volume. Detailed nearby leaves are
  // rendered separately; the volume is used only at longer distances.
  const shape=new THREE.IcosahedronGeometry(1,1),arr=shape.attributes.position;
  const base=new THREE.Color(pick(palette)).multiplyScalar(.61);g.n??=[];
  for(let i=0;i<arr.count;i++){let x=arr.getX(i),y=arr.getY(i),z=arr.getZ(i),q=.90+.11*Math.sin(x*8+y*3+z*11);
   g.p.push(c[0]+x*rx*q,c[1]+y*ry*q,c[2]+z*rz*q);const normal=new THREE.Vector3(x/rx,y/ry,z/rz).normalize();g.n.push(normal.x,normal.y,normal.z);
   color.copy(base).multiplyScalar(.97+.10*y+.045*Math.sin(x*6+z*4));g.c.push(color.r,color.g,color.b);g.i.push(g.i.length);
  }shape.dispose();
 }
 function normalTree(k){
  const f=forms[k],b=make(),g=make(),mass=make();
  const a0=rr(0,tau),trunk=[Math.cos(a0)*.11,f.fork*.52,Math.sin(a0)*.13],fork=[Math.cos(a0)*.22,f.fork,Math.sin(a0)*.17];
  branch(b,[0,-.15,0],trunk,.18+(k===1?.07:0),.15,f.bark);branch(b,trunk,fork,.15,.105,f.bark);
  for(let i=0;i<f.n;i++){
   const a=a0+i*tau/f.n+rr(-.41,.41),r=f.r*rr(.49,1.02),h=f.h*rr(.66,.98),A=[Math.cos(a)*r*.38,f.fork+(h-f.fork)*.40,Math.sin(a)*r*.38],B=[Math.cos(a)*r,h,Math.sin(a)*r];
   branch(b,fork,A,.10,.061,f.bark);branch(b,A,B,.062,.026,f.bark);
   // Secondary lower crown shoots fill natural gaps without a uniform sphere.
   for(let n=0;n<(mobile?3:5);n++){let d0=a+n*1.25+rr(-.2,.2),t=rr(.38,.76),u=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],E=[u[0]+Math.cos(d0)*r*.31,u[1]+rr(-.24,.28),u[2]+Math.sin(d0)*r*.31];branch(b,u,E,.034,.011,f.bark,5);canopyLobe(mass,E,rr(.22,.36),rr(.18,.33),rr(.23,.39),f.leaf);for(let m=0;m<(mobile?20:34);m++){let aa=rr(0,tau),dd=Math.sqrt(rng())*rr(.08,.30),xx=E[0]+Math.cos(aa)*dd,zz=E[2]+Math.sin(aa)*dd,yy=E[1]+rr(-.14,.21),l=f.L*rr(.75,1.3);leaf(g,xx,yy,zz,aa,l,f.W*rr(.8,1.2),rr(-.45,.45),pick(f.leaf));}}
   const branches=mobile?5:8;
   for(let j=0;j<branches;j++){
    const aa=a+j*tau/branches+rr(-.45,.45),s=r*rr(.19,.45),E=[B[0]+Math.cos(aa)*s,B[1]+rr(-.45,.37),B[2]+Math.sin(aa)*s];
    branch(b,B,E,.026,.009,f.bark,5);canopyLobe(mass,E,rr(.29,.55),rr(.20,.37),rr(.31,.57),f.leaf);
    // Crown lobes consist of many folded broad leaves on fine secondary shoots.
    const N=Math.round((mobile?29:49)*f.dense);
    for(let q=0;q<N;q++){
     const t=rr(0,tau),d=Math.sqrt(rng())*rr(.23,.48),x=E[0]+Math.cos(t)*d,z=E[2]+Math.sin(t)*d,y=E[1]+rr(-.26,.29);
     if(q%9===0)branch(b,E,[x,y,z],.008,.0025,f.bark,4);
     let az=t+rr(-.8,.8),L=f.L*rr(.80,1.45),W=f.W*rr(.85,1.35);
     if(k===2||k===6){ // Compound-leaved kōwhai: each repeated compound shoot has opposed leaflets.
      const ux=Math.cos(az),uz=Math.sin(az);const n=mobile?3:5;
      for(let p=0;p<n;p++){
       let h0=p*(k===6?.09:.045),dx=x+ux*h0,dz=z+uz*h0;
       leaf(g,dx,y+p*.006,dz,az+.80,L*(k===6?.91:.64),W*.76,rr(-.25,.25),pick(f.leaf));
       leaf(g,dx,y+p*.006,dz,az-.80,L*(k===6?.91:.64),W*.76,rr(-.25,.25),pick(f.leaf));
      }
     }else if(k===5){
 for(let t of [-.85,0,.85])leaf(g,x,y,z,az+t,L*(t===0?1.1:.88),W,rr(-.25,.35),pick(f.leaf));
 }else if(k===8||k===9){
 for(let t=0;t<4;t++){let aa=az+t*1.3;leaf(g,x+Math.cos(aa)*.05,y+rr(-.025,.032),z+Math.sin(aa)*.05,aa,L*1.65,W*1.53,rr(-.5,.5),pick(f.leaf));}
 }else{
      leaf(g,x,y,z,az,L,W,rr(-.68,.58),pick(f.leaf));
      if(q%2===0)leaf(g,x+rr(-.04,.04),y+.035,z+rr(-.04,.04),az+rr(.9,2.9),L*.84,W*.82,rr(-.4,.4),pick(f.leaf));
     }
    }
   }
  }
  return [geom(b),geom(g),geom(mass)];
 }
 function tiTree(){
  const b=make(),g=make(),bark=[0x736a55,0x827866,0x645b4c],leafs=[0x5d763e,0x718346,0x4b6739,0x82924d,0x637843],dry=[0x877d50,0x8b8158,0x736748];
  const fork=[.10,2.85,-.14];branch(b,[0,-.14,0],[-.03,1.35,0],.155,.128,bark);branch(b,[-.03,1.35,0],fork,.128,.09,bark);
  for(let j=0;j<4;j++){
   let a=j*tau/4+rr(-.35,.35),d=rr(.58,1.35),Y=rr(3.75,5.0),E=[fork[0]+Math.cos(a)*d,Y,fork[2]+Math.sin(a)*d],m=[fork[0]+Math.cos(a)*d*.45,3.35,fork[2]+Math.sin(a)*d*.45];
   branch(b,fork,m,.09,.065,bark);branch(b,m,E,.065,.035,bark);
   const n=mobile?25:43;
   for(let k=0;k<n;k++){
    let aa=k*tau/n+rr(-.16,.16),dx=Math.cos(aa),dz=Math.sin(aa),L=rr(.62,1.04),W=rr(.037,.073),outer=k>n*.68,tipH=outer?rr(-.70,-.28):rr(.03,.46);
    let P=[[E[0],E[1],E[2]]],R=[],S=[];
    for(let q=1;q<=4;q++){let t=q/4,rad=L*t*(outer?.85:1),Y1=E[1]+Math.sin(t*Math.PI)*L*.43+tipH*t*t,xx=E[0]+dx*rad,zz=E[2]+dz*rad,w=W*Math.sin(t*Math.PI*.95);
     R.push([xx-dz*w*.5,Y1,zz+dx*w*.5]);S.push([xx+dz*w*.5,Y1+.01,zz-dx*w*.5]);}
    const pts=[P[0],R[0],S[0],R[1],S[1],R[2],S[2],R[3],S[3]],idx=[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6,5,7,6,6,7,8];
    face(g,pts,idx,outer&&k%3===0?pick(dry):pick(leafs),.12);
   }
  }
  return [geom(b),geom(g),null];
 }
 const barkMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,envMapIntensity:.26,metalness:0,side:THREE.DoubleSide});
 const foliageMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.18,metalness:0,side:THREE.DoubleSide});const massMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,envMapIntensity:.17,metalness:0,side:THREE.FrontSide});
 const counts={species:{},trees:0,triangles:0,meshes:0,references};
 const spots=[
 [[-28,-80,1.02],[41,-70,1.04],[-38,-91,.97],[57,-76,.91],[88,-104,1.26],[-110,-127,1.1]],
 [[-37,-29,.92],[45,-26,.92],[-86,-22,1.02],[65,-24,.93],[91,-41,1.1],[-115,-43,1.26]],
 [[-47,-82,1.12],[42,-58,.93],[-76,-78,1.0],[69,-70,.97],[-108,-61,1.12],[84,-127,1.22]],
 [[-32,-21,.85],[-35,-34,.91],[35,-61,.92],[-33,-86,.92],[48,-88,.96],[-84,-64,1.1],[93,-82,1.1]],
 [[-43,-35,1.04],[-70,-57,1.1],[44,-45,1.03],[-73,-35,.98],[-53,-78,1.1],[-70,-112,1.3],[-50,-102,.86],[83,-52,.95]],
 [[-48,-91,.95],[66,-93,1.0],[-83,-109,.92],[37,-104,.87],[117,-102,1.0],[-132,-132,1.0]],
 [[-48,-119,1.0],[61,-121,.91],[-91,-147,1.0],[96,-146,.95],[-137,-169,1.08],[136,-181,.92]],
 [[-82,-128,.98],[84,-155,1.07],[-140,-154,.93],[136,-172,.93],[-184,-195,.96],[190,-183,.90]],
 [[-54,-86,.93],[60,-84,.9],[-86,-91,.85],[91,-104,.91],[-122,-115,1.04],[126,-119,.93]],
 [[-47,-65,.91],[51,-61,.87],[-74,-53,.83],[80,-59,.9],[-110,-83,1.04],[112,-91,.94]]];
 for(let j=0;j<(mobile?25:62);j++){
 let x=rr(-217,217),z=rr(-222,-95);
 if(Math.abs(x)<76&&z>-114)continue;
 const k=[0,3,5,6,7,8,9][Math.floor(rng()*7)];
 spots[k].push([x,z,rr(.72,1.28)]);
 }
 const dummy=new THREE.Object3D(),tint=new THREE.Color(),chosen=[],lodSets=[];
 for(let i=0;i<names.length;i++){
  let geos=i===4?tiTree():normalTree(i);
  const placements=spots[i].filter(([x,z])=>{let v=-z,y=land.H(x,z);return v>land.shoreAt(x)+4&&Math.abs(x-land.creekX(v))>land.creekWidth(v)+2.4&&y>.18&&chosen.every(([xx,zz])=>Math.hypot(x-xx,z-zz)>5);});
  if(mobile&&placements.length>8)placements.length=8;
  for(let p of placements)chosen.push(p);
  const transforms=placements.map(([x,z,s])=>({x,z,s,angle:rr(0,tau),height:rr(.9,1.12),t:rr(.91,1.10)}));
  function mesh(g,mat,label,shadow){const m=new THREE.InstancedMesh(g,mat,transforms.length);m.name='V4 '+names[i]+' '+label;m.receiveShadow=true;m.castShadow=shadow;m.frustumCulled=false;group.add(m);counts.meshes++;return m;}
  const bark=mesh(geos[0],barkMat,'trunk and branches',!mobile);
  const leaves=mesh(geos[1],foliageMat,'individual leaves',false);
  const mass=geos[2]?mesh(geos[2],massMat,'native canopy mass',false):null;
  function fill(m,list){if(!m)return;let j=0;for(const p of list){dummy.position.set(p.x,land.H(p.x,p.z)-.025,p.z);dummy.rotation.set(0,p.angle,0);dummy.scale.set(p.s,p.s*p.height,p.s);dummy.updateMatrix();m.setMatrixAt(j,dummy.matrix);tint.setRGB(p.t,p.t,p.t);m.setColorAt(j,tint);j++;}m.count=j;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  fill(bark,transforms);fill(leaves,transforms);fill(mass,transforms);
  lodSets.push({leaves,mass,transforms,fill});
  counts.triangles+=(geos[0].index.count+geos[1].index.count+(geos[2]?.index.count||0))/3*transforms.length;
  counts.species[names[i]]=transforms.length;counts.trees+=transforms.length;
 }
 counts.update=function(camera){const p=camera.position;let near=0,far=0;for(const set of lodSets){if(!set.mass){set.fill(set.leaves,set.transforms);continue;}const close=[],distant=[];for(const t of set.transforms){if(Math.hypot(t.x-p.x,t.z-p.z)<(mobile?34:48))close.push(t);else distant.push(t);}set.fill(set.leaves,close);set.fill(set.mass,distant);near+=close.length;far+=distant.length;}counts.nearDetailed=near;counts.farCanopy=far;};group.userData.counts=counts;return counts;
}
