import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Interpretive craft detail for the already-authored structures. Geometry is
// constrained to existing eaves, structural junctions, poles and thresholds.
export async function addCraftV4(scene,land,mobile,enhance){
 const group=new THREE.Group();group.name='Craft v4 – timber joinery, sheltered entrances and layered eaves';
 const rootCount={roofEnds:0,eaveBreaks:0,lashingJoints:0,lashingTurns:0,endgrainCaps:0,entrances:0,meshes:0,triangles:0};
 let seed=18400481;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},range=(a,b)=>a+(b-a)*rnd();
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0);
 const buckets={},materials={};
 function mat(key,name,value){const m=new THREE.MeshStandardMaterial({name,color:value,roughness:.99,metalness:0,side:THREE.DoubleSide,envMapIntensity:.25,vertexColors:true});materials[key]=m;buckets[key]=[];if(enhance)enhance(m);return m;}
 mat('wood','Silvered weathered timber, hand adzed',0x79684d);
 mat('end','Weathered timber endgrain',0xa08d70);
 mat('lash','Weathered flax fibre lashings',0xa38b60);
 mat('thatch','Weathered reed bundles',0xb29b75);
 mat('threshold','Weathered timber threshold',0x74634c);
 function add(key,g,c=1){
  if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();
  const p=g.attributes.position;
  if(!g.attributes.uv){const u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i);u[i*2+1]=p.getY(i)+p.getZ(i);}g.setAttribute('uv',new THREE.BufferAttribute(u,2));}
  if(!g.attributes.color){const col=new Float32Array(p.count*3);col.fill(c);g.setAttribute('color',new THREE.BufferAttribute(col,3));}
  buckets[key].push(g);rootCount.triangles+=p.count/3;
 }
 function stick(key,A,B,r1,r2=r1,k=7,c=1){
  const a=A.clone(),b=B.clone(),d=b.clone().sub(a);if(d.length()<.004)return;
  let g=new THREE.CylinderGeometry(r2,r1,d.length(),k,1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));g.translate(...a.lerp(b,.5).toArray());add(key,g,c);
 }
 // Rounded, unevenly packed fibre laps with a small loose tuck. Uses continuous
 // low-sided tubes rather than high-contrast parallel strips or a regular grid.
 function wrap(center,axis,rad,turns,r,span){
  axis=axis.clone().normalize();let U=(Math.abs(axis.y)>.8?V(1,0,0):Y).cross(axis).normalize(),W=axis.clone().cross(U).normalize();
  const start=range(0,Math.PI*2),pts=[],steps=turns*(mobile?11:16);
  for(let i=0;i<=steps;i++){
   const t=i/steps,th=start+t*turns*2*Math.PI,rr=rad*(1+.035*Math.sin(th*1.71+.4)+.019*Math.sin(th*3.13));
   pts.push(center.clone().addScaledVector(axis,(t-.5)*span+.005*Math.sin(th*1.13)).addScaledVector(U,rr*Math.cos(th)).addScaledVector(W,rr*Math.sin(th)));
  }
  let g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),steps,r,mobile?5:6,false);add('lash',g,range(.76,.97));
  if(!mobile){let a=pts.at(-1),b=a.clone().addScaledVector(axis,range(-.055,-.023)).addScaledVector(W,.014);stick('lash',a,b,r*.8,r*.5,5,.85);}
  rootCount.lashingJoints++;rootCount.lashingTurns+=turns;
 }
 // Broad, gently mottled cross section: no tiny concentric rings that would
 // alias at walking distance. Set proud of an existing cut by a few mm.
 function endCap(center,normal,r){
  normal=normal.clone().normalize();let u=(Math.abs(normal.y)>.8?V(1,0,0):Y).cross(normal).normalize(),w=normal.clone().cross(u).normalize();
  const p=[],col=[],ix=[],n=mobile?9:14;
  for(let i=0;i<4;i++){let q=[0,.28,.70,1][i];for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,rr=q*r*(1+.07*Math.sin(a*3+.3)+.034*Math.sin(a*7));
   const v=center.clone().addScaledVector(u,Math.cos(a)*rr).addScaledVector(w,Math.sin(a)*rr).addScaledVector(normal,.0015*Math.sin(a*3));
   p.push(...v.toArray());let tone=[.85,.96,.82,.66][i]*range(.94,1.06);col.push(tone,tone,tone);
  }}
  for(let i=0;i<3;i++)for(let j=0;j<n;j++){let k=i*n+j,l=i*n+(j+1)%n;ix.push(k,l,l+n,k,l+n,k+n);}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();add('end',g);rootCount.endgrainCaps++;
 }
 const houses=[[-19,39,3.45,5.5,.91,1.93,-.25,0,.86],[17,35,4.8,8.3,1.22,2.78,.17,2,1.38],[28,52,3.3,5.0,.86,1.88,2.29,0,.78],[-16,55,3.85,6.1,1.,2.12,2.87,1,.94],[3,57,4.25,6.8,1.20,2.52,2.65,1,1.1],[3.6,43,2.1,3.05,2.56,3.37,.07,3,0],[-3,51,2.2,3.1,1.45,2.0,.3,4,0],[-22,29,3.05,4.25,.68,1.62,.18,5,.53],[7,31,2.7,3.85,.64,1.48,-.34,5,.53],[21,51,3.1,4.05,.75,1.67,.44,5,.53]];
 for(const [u,v,w,L,eave,ridge,a,style,porch] of houses){
  const y=land.H(u,-v),hx=w/2,hy=L/2,lip=style===3?.24:style===4?.16:style===5?.31:.24+style*.055,over=style===3?.24:style===4?.11:style===5?.41:.24+.11*(style%2);
  const f=(x,z,h)=>V(u+x*Math.cos(a)-z*Math.sin(a),y+h,-(v+x*Math.sin(a)+z*Math.cos(a)));
  function surface(t,s,side){let h=eave+(ridge-eave)*t+.13;
   if(style<3)h+=.06*Math.sin(t*Math.PI)+.035*Math.sin(s*1.16+style)*Math.sin(t*Math.PI)+.024*Math.sin(s*2.03+side);
   h+=.021*Math.sin(s*3.72+side)*Math.sin(t*Math.PI)+.013*Math.sin(s*7.4+t*21.3)+.006*Math.sin(s*22.3+t*47);
   if(t<.07)h-=.035*(1-t/.07);
   return h;
  }
  // The v3 roof already has side eave thickness. Concentrate at its open gable
  // ends, close the cross section and break its silhouette with coarse bundles.
  for(let end of [-1,1])for(let side of [-1,1]){
   const s=end*(hy+over),p=[],col=[],ix=[],n=mobile?13:20;
   for(let j=0;j<=n;j++){
    const t=j/n,x=side*(hx+lip)*(1-t),h=surface(t,s,side);
    const depth=range(.105,.175),outer=s+end*range(.018,.055);
    // Curved, irregular edge transitions: top inset below existing roof, front
    // lip beyond actual end only, then return below the thatch toward the frame.
    const verts=[f(x,s,h-.009),f(x,outer,h-.034),f(x,outer+end*range(.005,.024),h-depth),f(x,s-end*.027,h-depth-.015)];
    for(let k=0;k<4;k++){p.push(...verts[k].toArray());const shade=[.99,.98,.75,.65][k]*range(.92,1.04);col.push(shade,shade,shade);}
    if(j<n)for(let k=0;k<3;k++){const m=j*4+k;ix.push(m,m+4,m+5,m,m+5,m+1);}
   }
   let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();add('thatch',g);rootCount.roofEnds++;
   // Sparse clusters instead of new fine repeated lines; their curved, tapered
   // profile fills deeper chips at the gable rake and side eave transitions.
   const nB=mobile?6:11;
   for(let j=0;j<nB;j++){
    const t=range(.035,.90),x=side*(hx+lip)*(1-t),h=surface(t,s,side);
    const A=f(x,s+end*.022,h-range(.05,.10)),B=f(x+side*range(.005,.035),s+end*range(.045,.080),h-range(.13,.22));
    stick('thatch',A,B,range(.023,.038),range(.008,.016),5,range(.82,1.03));rootCount.eaveBreaks++;
   }
  }
  if(!porch)continue;
  const low=style===5,front=-hy+porch,dw=low?.50:style===2?.99:.80,dh=low?eave:Math.min(1.15,eave*.85+.15),rad=low?.063:.082;
  for(let side of [-1,1]){
   const px=side*(hx-(low?0:.07)),center=f(px,-hy,eave-.045);
   wrap(center,Y,rad+.009,3+(rnd()>.5?1:0),low?.009:.012,range(.067,.105));
   // End-grain visible only on roof frame ends, below existing reed overhang.
   const A=f(side*hx,-hy,eave-.01),B=f(0,-hy,ridge-(low?0:.09));
   const axis=A.clone().sub(B).normalize();
   endCap(A.clone().addScaledVector(axis,.014),axis,low?.047:.064);
   // Uneven upright lintel/jamb binding, a modest plain functional joint.
   const J=f(side*(dw/2+(low?.02:0)),front,dh-.032);
   wrap(J,Y,low?.043:.049,3,.008,.061);
  }
  // Worn threshold below the opening, no new obstruction or invented details.
  const thresholdY=.022;
  stick('threshold',f(-dw/2-.055,front-.055,thresholdY),f(dw/2+.045,front-.055,thresholdY+.007),.038,.033,8,.90);
  // Small flattened, uneven sill braces just outside entrance corners.
  for(let sign of [-1,1])stick('wood',f(sign*(dw/2+.09),front-.12,.015),f(sign*(dw/2+.08),front+.05,.04),.026,.021,7,.82);
  rootCount.entrances++;
 }
 // Known gateway cross-rail ends, from the original authored geometry. Broad
 // staggered wraps at structural junctions only, no repetitive fence pattern.
 for(const [a,b] of [[[-10.3,22.2],[-6.6,22.6]],[[13.5,65.5],[9.5,66.6]]]){
  const A=V(a[0],land.H(a[0],-a[1])+2.30,-a[1]),B=V(b[0],land.H(b[0],-b[1])+2.34,-b[1]),axis=B.clone().sub(A).normalize();
  for(const [P,s] of [[A,1],[B,-1]]){
   wrap(P.clone().addScaledVector(axis,s*.135),axis,.162,3,.017,.12);
   // No additional posts: preserve the original gates and passage dimensions.
  }
 }
 for(const [key,arr] of Object.entries(buckets)){if(!arr.length)continue;const geo=mergeGeometries(arr,false);
  if(!geo){arr.forEach(g=>g.dispose());throw new Error('Craft v4 geometry batch incompatible: '+key);}
  const mesh=new THREE.Mesh(geo,materials[key]);mesh.name='Craft v4 '+key;mesh.castShadow=key==='thatch'||key==='wood';mesh.receiveShadow=true;group.add(mesh);arr.forEach(g=>g.dispose());rootCount.meshes++;
 }
 scene.add(group);return rootCount;
}
