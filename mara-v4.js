import * as THREE from 'three';
// Supplement the original māra kai with two practical, irregular adjacent plots.
// Coordinates belong to the illustrative scene only; no archaeological claim.
// Research-guided visual interpretation. Sources (checked 25 Dec 2026):
// Peter Adds, Te Ara, Growing kūmara (puke in rows or quincunx, sandy/gravelly soils, simple windbreaks):
// https://teara.govt.nz/en/kumara/page-2
// Louise Furey, Te Ara, Kūmara, hue and aute (traditional compact plants, few runners; spring planting, autumn harvest):
// https://teara.govt.nz/en/nga-tupu-mai-i-hawaiki-plants-from-polynesia/page-2
// Maggy Wassilieff, Te Ara, Māori gardens (ash, sand, gravel, brush fences and drainage margins):
// https://teara.govt.nz/en/gardens/page-1
// Hazel Petrie, Te Ara, Pigs and potatoes (early potato adoption):
// https://teara.govt.nz/en/kai-pakeha-introduced-foods/page-2
// Museum of New Zealand Te Papa Tongarewa, Once were gardeners (Te Āti Awa region 1850 example and gardening tools):
// https://www.tepapa.govt.nz/learn/for-educators/teaching-resources/ko-au-te-taiao/ko-au-te-taiao-explore/how-do-we-live-in-harmony-with-te-taiao/activity-b-once-were-gardeners
// Traditional cultivar/plot details are illustrative; no claim to exact local varieties, size, or layout.
// Existing storage model represents storage practice; no ritual markers, carvings or burials are added.
// Soil amendments are represented visually; the actual site’s soil composition is unresolved.
export function addMaraV4(scene,land,mobile=false,enhance){
 let seed=1840114;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const rr=(a,b)=>a+(b-a)*rng(),tau=Math.PI*2,H=land.H; let placementSeed=28031840;const layout=(a,b)=>{placementSeed=(Math.imul(placementSeed,1664525)+1013904223)>>>0;return a+(b-a)*placementSeed/4294967296;};
 const group=new THREE.Group();group.name='V4 enlarged māra kai';scene.add(group);
 const polygons=[
  [[-50.2,-40.0],[-47.6,-39.7],[-43.8,-40.2],[-40.4,-39.6],[-36.7,-40.7],[-37.4,-44.9],[-40.1,-45.6],[-45.0,-45.5],[-49.7,-45.1]],
  [[-43.1,-66.3],[-39.7,-66.1],[-36.0,-66.3],[-34.7,-68.9],[-35.1,-72.8],[-38.6,-73.7],[-42.6,-73.0],[-43.7,-70.1]]
 ];
 // Existing walk route and protective clearance around known tree trunks.
 const paths=[[-40,-12],[-28,-11],[-16,-14],[-8.45,-19.4],[-8.4,-25.5],[-5.8,-32.5],[-9.2,-40.2],[-10.6,-47.7],[-9.6,-57.8],[2.5,-63.4],[11.5,-66.9],[3,-72.5],[-17,-70.3],[-31,-63.2],[-38,-61.5],[-43.2,-62.2],[-51.9,-61],[-55,-48.8],[-53.7,-31.4],[-52.2,-17.1],[-44,-10.8],[-40,-12]];
 const trees=[[-44,-35],[47,-46],[-42,-80],[-54,-60],[41,-68],[-27,-74],[-38,-91],[57,-76],[-53,-78],[-46.31,-72.04],[-48.03,-67.79],[-47.54,-67.17],[-49.58,-72.49]];
 function distSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
 function inside(poly,x,z){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[j],b=poly[i];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
 function edge(poly,x,z){return Math.min(...poly.map((a,i)=>distSeg(x,z,a,poly[(i+1)%poly.length])));}
 function pathDist(x,z){let d=Infinity;for(let i=1;i<paths.length;i++)d=Math.min(d,distSeg(x,z,paths[i-1],paths[i]));return d;}
 function safe(x,z){const y=H(x,z),v=-z;return y>.15&&v>land.shoreAt(x)+4&&Math.abs(x-land.creekX(v))>land.creekWidth(v)+3.4&&pathDist(x,z)>2.2&&trees.every(([a,b])=>Math.hypot(x-a,z-b)>2.4);}
 function polygonArea(p){let s=0;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s)*.5;}
 const counts={plots:0,areaM2:0,mounds:0,kumaraMounds:0,potatoMounds:0,leaves:0,stems:0,fencePosts:0,amendmentFragments:0,boundaryStones:0,triangles:0,meshes:0,camera:null};
 // UV mapping from the existing scanned cultivated-soil photograph.
 const tex=typeof document!=='undefined'?new THREE.TextureLoader().load('cultivated-soil.jpg'):null;
 if(tex){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=mobile?2:6;}
 const soilBaseMat=new THREE.MeshStandardMaterial({map:tex,color:0xab9478,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.98,metalness:0,envMapIntensity:.22});
 const soilMoundMat=new THREE.MeshStandardMaterial({map:tex,color:0xb7a087,vertexColors:true,side:THREE.DoubleSide,roughness:.98,metalness:0,envMapIntensity:.22});
 const leafMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:0,side:THREE.DoubleSide,envMapIntensity:.24});
 const woodMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:.18,side:THREE.DoubleSide});
 const col=new THREE.Color(),mounds={p:[],c:[],i:[],uv:[]},foliage={p:[],c:[],i:[]},wood={p:[],c:[],i:[]},amendments={p:[],c:[],i:[]};
 function addFace(g,ps,inds,hue,contrast=.09,map=false){let k=g.p.length/3;
  for(let j=0;j<ps.length;j++){let p=ps[j];g.p.push(...p);col.set(hue).multiplyScalar(rr(1-contrast,1+contrast*.7));g.c.push(col.r,col.g,col.b);if(map)g.uv.push((p[0]*.82+p[2]*.31)/2.4,(p[2]*.94-p[0]*.26)/2.4);}
  g.i.push(...inds.map(i=>k+i));
 }
 function mesh(g,mat,name,shadow=false){if(!g.i.length)return;let b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));if(g.uv?.length)b.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2));b.setIndex(g.i);b.computeVertexNormals();b.computeBoundingSphere();const m=new THREE.Mesh(b,mat);m.name=name;m.castShadow=shadow&&!mobile;m.receiveShadow=true;group.add(m);counts.meshes++;counts.triangles+=g.i.length/3;}
 function patch(poly){
  let minX=Math.min(...poly.map(p=>p[0]))-.45,maxX=Math.max(...poly.map(p=>p[0]))+.45,minZ=Math.min(...poly.map(p=>p[1]))-.45,maxZ=Math.max(...poly.map(p=>p[1]))+.45;
  const step=mobile?.48:.31,nx=Math.ceil((maxX-minX)/step)+1,nz=Math.ceil((maxZ-minZ)/step)+1,p=[],uv=[],c=[],idx=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   let x=minX+(maxX-minX)*i/(nx-1),z=minZ+(maxZ-minZ)*j/(nz-1),d=edge(poly,x,z),signed=inside(poly,x,z)?d:-d,a=Math.max(0,Math.min(1,(signed+.15)/.60));
   if(!safe(x,z))a=0;let n=.89+.11*Math.sin(x*1.18+z*.81)+.07*Math.sin(x*.61-z*1.55);p.push(x,H(x,z)+.045,z);uv.push((x*.82+z*.31)/2.4,(z*.94-x*.26)/2.4);let grit=.07*Math.sin(x*6.9+z*2.1)+.045*Math.sin(x*5.6-z*4.4), ash=.055*Math.sin(x*2.4-z*.62); const shallowMargin=Math.exp(-Math.pow((signed-.48)/.24,2))*(.35+.25*Math.sin(x*.91+z*.8)); n=(n+grit+ash)*(1-.11*shallowMargin);c.push(n,n*.96,n*.88,a);
  }
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){let k=j*nx+i;idx.push(k,k+nx,k+1,k+1,k+nx,k+nx+1);}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,soilBaseMat);m.name='Māra cultivated earth, soft edges';m.receiveShadow=true;group.add(m);counts.meshes++;counts.triangles+=idx.length/3;counts.plots++;counts.areaM2+=polygonArea(poly);
 }
 function mound(x,z,rx,rz,rise,a){
  let g=mounds,N=mobile?12:18,R=[.26,.57,.82,1.02],p=[[x,H(x,z)+.055+rise,z]],inds=[];
  for(let j=0;j<R.length;j++)for(let i=0;i<N;i++){
   let t=i*tau/N,r=R[j]*(1+.10*Math.sin(i*2.47+a)+.04*Math.sin(t*3.0+j*.2)),u=Math.cos(t)*rx*r,v=Math.sin(t)*rz*r,xx=x+u*Math.cos(a)-v*Math.sin(a),zz=z+u*Math.sin(a)+v*Math.cos(a),h=rise*Math.pow(Math.max(0,1-r*r),1.30)*(.92+.08*Math.cos(t*2.4+a))
   p.push([xx,H(xx,zz)+.052+h,zz]);
  }
  for(let i=0;i<N;i++)inds.push(0,1+i,1+(i+1)%N);
  for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){let k=1+j*N+i,l=1+j*N+(i+1)%N;inds.push(k,l,k+N,l,l+N,k+N);}
  addFace(g,p,inds,0xbba88d,.10,true);counts.mounds++;
 }
 function twig(A,B,r0,r1,hue,sides=5){
  let a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),d=b.clone().sub(a).normalize(),u=(Math.abs(d.x)>.85?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0)).cross(d).normalize(),v=d.clone().cross(u).normalize();
  function p(o,r,k){let ang=k*tau/sides;return o.clone().addScaledVector(u,Math.cos(ang)*r).addScaledVector(v,Math.sin(ang)*r).toArray();}
  for(let i=0;i<sides;i++)addFace(wood,[p(a,r0,i),p(a,r0,i+1),p(b,r1,i+1),p(b,r1,i)],[0,1,2,0,2,3],hue);
  counts.stems++;
 }
 // Kūmara broad heart-shaped/tapering lobed leaves, a folded center and down-curved tip.
 // Potato leaves use rounded asymmetric compound shoots, taller than the creeping vine.
 const green=[0x688548,0x52743d,0x79964e,0x648b45,0x476a35,0x7c9455];
 function leaf(x,y,z,a,L,W,potato=false){
  let dx=Math.cos(a),dz=Math.sin(a),lx=-dz,lz=dx;
  const center=[x+dx*L*.42,y+L*.16,z+dz*L*.42];
  const pos=(t,w,h)=>[x+dx*L*t+lx*W*w,y+L*h,z+dz*L*t+lz*W*w];
  let p=potato?[pos(0,0,0),pos(.24,.37,.06),pos(.55,.48,.09),pos(.82,.27,.05),pos(1,0,-.025),pos(.82,-.27,.045),pos(.55,-.43,.08),pos(.24,-.41,.04),center]:
    [pos(.06,0,0),pos(-.10,.34,.025),pos(.16,.57,.07),pos(.44,.55,.09),pos(.70,.28,.05),pos(1,0,-.04),pos(.70,-.25,.05),pos(.44,-.50,.075),pos(.16,-.56,.04),pos(-.10,-.32,.015),center];
  let last=p.length-1,idx=[];for(let i=0;i<last;i++)idx.push(i,(i+1)%last,last);addFace(foliage,p,idx,green[Math.floor(rng()*green.length)],.10);counts.leaves++;
 }
 function crop(x,z,rx,rz,rise,potato){
  const y=H(x,z)+.06+rise;
  if(potato){
   let shoots=mobile?4:6;
   for(let j=0;j<shoots;j++){
    let a=j*tau/shoots+rr(-.5,.5),r=rr(.13,.35),h=rr(.15,.32),xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r,yy=y+h;
    twig([x,y,z],[xx,yy,zz],.011,.004,0x5e7540,4);
    leaf(xx,yy,zz,a,rr(.13,.24),rr(.08,.135),true);
    for(let k=1;k<=2;k++){let t=k/3,px=x+(xx-x)*t,py=y+(yy-y)*t,pz=z+(zz-z)*t;
     leaf(px,py,pz,a+rr(.65,1.35),rr(.08,.15),rr(.05,.087),true);
     leaf(px,py+.007,pz,a-rr(.65,1.35),rr(.08,.15),rr(.05,.087),true);
    }
   }
  }else{
   const vines=mobile?3:5; const runnerLength=rr(.36,.50); for(let j=0;j<(mobile?4:7);j++){let aa=j*tau/(mobile?4:7)+rr(-.4,.4),d=rr(.05,.18),xx=x+Math.cos(aa)*d,zz=z+Math.sin(aa)*d,yy=y+rr(.035,.095);leaf(xx,yy,zz,aa,rr(.13,.22),rr(.12,.18),false);}
   for(let j=0;j<vines;j++){
    let a=j*tau/vines+rr(-.6,.6),L=rr(.28,runnerLength),q0=[x,y+.045,z],steps=mobile?3:4;
    for(let k=1;k<=steps;k++){let t=k/steps,theta=a+.26*Math.sin(k*1.4+j),xx=x+Math.cos(theta)*L*t,zz=z+Math.sin(theta)*L*t,
      yy=H(xx,zz)+.075+rise*Math.pow(Math.max(0,1-Math.pow(L*t/Math.max(rx,rz),2)),1.35)+rr(.006,.048),q1=[xx,yy,zz];
      twig(q0,q1,.006,.004,0x6d7844,4);q0=q1;
      leaf(xx,yy+.015,zz,theta+(k%2?1.03:-1.03),rr(.14,.24),rr(.12,.20),false);
      if(k%2===0&&!mobile)leaf(xx,yy+.038,zz,theta-(k%2?1.15:-1.15),rr(.13,.21),rr(.10,.17),false);
    }
   }
  }
 }
 // A broken, low brush boundary on selected sides, rather than enclosing access.
 function brushLine(A,B,breakMiddle=false){
  let L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.floor(L/rr(.78,1.04)),last=null;
  for(let j=0;j<=n;j++){let t=j/n;if(breakMiddle&&t>.39&&t<.60){last=null;continue;}
   let x=A[0]+(B[0]-A[0])*t+rr(-.06,.06),z=A[1]+(B[1]-A[1])*t+rr(-.06,.06);if(!safe(x,z)){last=null;continue;}let y=H(x,z),h=rr(.29,.48),p=[x+rr(-.055,.055),y+h,z+rr(-.06,.06)];
   twig([x,y-.06,z],p,.026,.017,0x79664d,5);counts.fencePosts++;
   if(last){for(let k=0;k<2;k++)twig([last.x,last.y+.12+k*.18,last.z],[x,y+.13+k*.18+rr(-.025,.025),z],.013,.009,0x8e7758,5);}
   if(last){const nBrush=mobile?2:4;for(let k=0;k<nBrush;k++){let t=(k+rr(.15,.8))/nBrush,xx=last.x+(x-last.x)*t,zz=last.z+(z-last.z)*t,yy=H(xx,zz),lean=rr(-.10,.12),hB=rr(.20,.37);twig([xx,yy+.015,zz],[xx+lean,yy+hB,zz+rr(-.12,.12)],rr(.012,.019),.008,0x786b53,4);}} last={x,y,z};
  }
 }
  // Sparse plausible mixed coarse sand/gravel and charcoal. No bright repeated gravel lines.
 function stone(x,z,rx,rz,h,shade,yoff=.008){
  if(!safe(x,z))return;
  let N=7,a0=rr(0,tau),base=H(x,z)+.05+yoff,p=[[x+rr(-rx*.17,rx*.17),base+h,z+rr(-rz*.15,rz*.15)]],ids=[];
  for(let i=0;i<N;i++){
   let a=a0+i*tau/N,r=rr(.78,1.16),xx=x+Math.cos(a)*rx*r,zz=z+Math.sin(a)*rz*r;
   p.push([xx,H(xx,zz)+.048+yoff+rr(.005,h*.34),zz]);
  }
  for(let i=0;i<N;i++)ids.push(0,i+1,(i+1)%N+1);
  addFace(amendments,p,ids,shade,.13);
 }
 function amendmentsPatch(poly,centers){
  let minX=Math.min(...poly.map(a=>a[0])),maxX=Math.max(...poly.map(a=>a[0])),minZ=Math.min(...poly.map(a=>a[1])),maxZ=Math.max(...poly.map(a=>a[1]));
  let hues=[0x807b69,0xa29980,0x777267,0x918876,0x514a40,0x746b58];
  let n=Math.round(polygonArea(poly)*(mobile?2.0:4.6));
  for(let j=0;j<n;j++){
   let x=rr(minX,maxX),z=rr(minZ,maxZ);
   if(!inside(poly,x,z)||edge(poly,x,z)<.25||!safe(x,z)||centers.some(([a,b])=>Math.hypot(a-x,b-z)<.62))continue;
   let r=rr(.018,.056),h=r*rr(.23,.57);stone(x,z,r,r*rr(.65,1.3),h,hues[Math.floor(rng()*hues.length)],.005);counts.amendmentFragments++;
  }
  // Discontinuous low stone edging, as one possible wind shelter / garden boundary.
  // It is deliberately kept low and irregular, not a claim of archaeological walls here.
  const A=poly.at(-2),B=poly.at(-1),L=Math.hypot(B[0]-A[0],B[1]-A[1]),nEdge=Math.floor(L/.36);
  for(let j=0;j<nEdge;j++){if(rng()<.21)continue;let t=(j+.3)/nEdge,x=A[0]+t*(B[0]-A[0])+rr(-.11,.11),z=A[1]+t*(B[1]-A[1])+rr(-.12,.12);if(!safe(x,z))continue;stone(x,z,rr(.10,.19),rr(.10,.21),rr(.06,.13),hues[Math.floor(rng()*hues.length)],0);counts.boundaryStones++;}
 }

 for(let k=0;k<polygons.length;k++){
  const p=polygons[k];patch(p);
  let minX=Math.min(...p.map(a=>a[0]))+.65,maxX=Math.max(...p.map(a=>a[0]))-.65,minZ=Math.min(...p.map(a=>a[1]))+.65,maxZ=Math.max(...p.map(a=>a[1]))-.65;
  let row=0;const centers=[];
  for(let x=minX;x<maxX;x+=layout(1.38,1.85),row++){
   let z=minZ+layout(.05,.37)+(row%2)*.42;
   for(;z<maxZ;z+=layout(1.25,1.62)){
    const xx=x+layout(-.25,.27),zz=z+layout(-.21,.23);
    if(!inside(p,xx,zz)||edge(p,xx,zz)<.65||!safe(xx,zz)||centers.some(([a,b])=>Math.hypot(a-xx,b-zz)<1.12))continue;
    centers.push([xx,zz]);let potato=k===1?(row%3!==1):(row%3===0),rx=layout(.46,.69),rz=layout(.36,.52),rise=layout(.13,.24);mound(xx,zz,rx,rz,rise,layout(0,tau));crop(xx,zz,rx,rz,rise,potato);if(potato)counts.potatoMounds++;else counts.kumaraMounds++;
   }
  }
  brushLine(p[0],p[1]);brushLine(p[1],p[2]);brushLine(p[2],p[3],true);brushLine(p[3],p[4]);amendmentsPatch(p,centers);
  // Garden stakes around a handful of plots are naturally offset, all below waist height.
  for(let j=0;j<centers.length;j+=7){let [x,z]=centers[j],xx=x+rr(.35,.45),zz=z+rr(-.12,.13),y=H(xx,zz);twig([xx,y-.02,zz],[xx+rr(-.07,.09),y+rr(.28,.55),zz+rr(-.09,.08)],.017,.009,0x8d775b,5);}
 }
 mesh(amendments,woodMat,'Sparse sand, gravel, charcoal and low stone shelter edging',false);mesh(mounds,soilMoundMat,'Raised irregular soil mounds',false);mesh(foliage,leafMat,'Kūmara vines and potato compound leaves',true);mesh(wood,woodMat,'Vines, stems and brush garden stakes',false);
 counts.areaM2=Math.round(counts.areaM2*10)/10;
 counts.camera={position:[-47,H(-47,-31)+12,-31],target:[-42.7,H(-42.7,-55)+.25,-55],fov:54};
 group.userData.counts=counts;
 return counts;
}
