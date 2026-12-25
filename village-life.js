import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export async function buildVillageLife(scene,mobile,enhance,terrainH){
 const [meta,buf]=await Promise.all([fetch('ground-height.json').then(r=>r.json()),fetch('ground-height.f32').then(r=>r.arrayBuffer())]);const field=new Float32Array(buf);
 const oldH=(x,z)=>{const u=THREE.MathUtils.clamp((x-meta.x0)/meta.dx,0,meta.width-1.001),v=THREE.MathUtils.clamp((-z-meta.v0)/meta.dv,0,meta.height-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*meta.width+i;return field[k]*(1-a)*(1-b)+field[k+1]*a*(1-b)+field[k+meta.width]*(1-a)*b+field[k+meta.width+1]*a*b;};
 const H=terrainH||oldH;
 let seed=184008;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}const rand=(a,b)=>a+(b-a)*rnd(),pi=Math.PI;
 const mats={},batch={};function material(name,c,rough=.9){const m=new THREE.MeshStandardMaterial({color:c,roughness:rough,side:THREE.DoubleSide});m.name=/wood/.test(name)?'Weathered timber':/fibre/.test(name)?'Flax fibre lashings':name;return mats[name]=m;}
 material('wood',0x6d593b);material('woodlight',0x9a7950);material('fibre',0xab874d);material('fibreDark',0x715234);material('char',0x282322);material('ash',0x53514b);material('stone',0x676865);material('shell',0xe7d9bc);material('shellgray',0xa6a8a1);material('mussel',0x384b46);material('shellbrown',0x9e8267);material('soil',0x62513c);material('soil2',0x796447);const soilTex=await new THREE.TextureLoader().loadAsync('cultivated-soil.jpg');soilTex.wrapS=soilTex.wrapT=THREE.RepeatWrapping;soilTex.colorSpace=THREE.SRGBColorSpace;mats.soil.map=soilTex;mats.soil2.map=soilTex;material('tuber',0xc2a06c);material('reedWall',0x80704c);mats.reedWall.name='Raupo stalk bundles';material('earthfloor',0x544b39);material('interior',0x191a14);material('ochre',0x874633);mats.ochre.name='Weathered timber';material('eel',0x4a4d37,.73);material('eelBelly',0x8c8868,.78);material('fishFin',0x807c66,.8);material('fish',0x8c9281,.64);material('fishdark',0x5b6255,.66);
 const leafMat=['0x4d732c','0x5c8135','0x879949','0x3e6326','0x6a8c3b','0x587644'].map((v,i)=>{const m=material('leaf'+i,Number(v),.96);m.color.multiplyScalar(.74);m.envMapIntensity=.25;return m;});
 function add(g,mat,pos=null,rot=null,sc=null){
  if(g.index)g=g.toNonIndexed();if(sc)g.scale(...sc);if(rot)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));if(pos)g.translate(...pos);
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv){const uv=new Float32Array(g.attributes.position.count*2);if(mat==='soil'||mat==='soil2'){for(let i=0;i<g.attributes.position.count;i++){uv[i*2]=g.attributes.position.getX(i)/1.6;uv[i*2+1]=g.attributes.position.getZ(i)/1.6;}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}delete g.attributes.color;
  (batch[mat]??=[]).push(g);
 }
 function poly(points,faces,mat){let p=[];for(const f of faces){for(let k=1;k<f.length-1;k++)for(const i of [f[0],f[k],f[k+1]])p.push(...points[i]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,mat);}
 function stick(a,b,r,mat='wood',rt=r*.75,n=7){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(rt,r,d.length(),n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());add(g,mat);}
 function stone(x,z,y,rx,rz,ry,mat){const g=new THREE.IcosahedronGeometry(1,1);const a=g.attributes.position;for(let i=0;i<a.count;i++){const b=.91+.16*rnd();a.setXYZ(i,a.getX(i)*b,a.getY(i)*b,a.getZ(i)*b);}g.computeVertexNormals();add(g,mat,[x,y,z],[rand(-.3,.3),rand(0,pi),rand(-.3,.3)],[rx,ry,rz]);}
 function soilPatch(x,z,rx,rz,mat='soil',rise=.05){const pts=[[x,H(x,z)+rise,z]],faces=[],N=24;for(const r0 of [.38,.72,1])for(let i=0;i<N;i++){const a=i*2*pi/N,r=r0*(.94+.085*Math.sin(i*1.73+rx));let xx=x+Math.cos(a)*rx*r,zz=z+Math.sin(a)*rz*r;pts.push([xx,H(xx,zz)+.013+rise*(1-r0*r0),zz]);}for(let i=0;i<N;i++)faces.push([0,i+1,(i+1)%N+1]);for(let j=0;j<2;j++)for(let i=0;i<N;i++)faces.push([1+j*N+i,1+j*N+(i+1)%N,1+(j+1)*N+(i+1)%N,1+(j+1)*N+i]);poly(pts,faces,mat);}
 function shell(x,z,y,L,W,mat){const pts=[],faces=[],N=14,R=5,a=rand(0,2*pi),flip=rnd()<.30?-1:1;for(let j=0;j<=R;j++){const t=j/R;for(let i=0;i<=N;i++){const q=i/N*pi,rx=Math.sin(q)*W*(.47+.53*t),rz=L*(t-.45);const ridge=1+.07*Math.sin(q*17);const h=flip*.38*L*Math.sin(q)*Math.sin(pi*t)*ridge;pts.push([x+Math.cos(a)*rz-Math.sin(a)*rx,y+h,z+Math.sin(a)*rz+Math.cos(a)*rx]);}}for(let j=0;j<R;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;faces.push([k,k+1,k+N+2,k+N+1]);}poly(pts,faces,mat);}
 // Small hearth at existing food preparation ring, glowing char, wood and a contained modest flame.
 const fx=-6,fz=-46,fy=H(fx,fz);soilPatch(fx,fz,.37,.30,'ash',.018);
 for(let i=0;i<7;i++){let a=rand(0,pi),d=rand(.15,.32),x=fx+rand(-.14,.14),z=fz+rand(-.14,.14);stick([x-d*Math.cos(a),fy+.035+i*.006,z-d*Math.sin(a)],[x+d*Math.cos(a),fy+.055+i*.004,z+d*Math.sin(a)],rand(.019,.034),i%3?'char':'wood',.016,6);}
 // Everyday shellfish refuse, outside the fence. An interpretive midden rather than a locational archaeological claim.
 const mx=-35.8,mz=-18.5;soilPatch(mx,mz,1.65,1.12,'soil2',.17);soilPatch(mx-.40,mz+.13,1.07,.82,'soil',.20);
 for(let i=0;i<410;i++){const a=rand(0,2*pi),r=Math.sqrt(rnd()),x=mx+Math.cos(a)*1.52*r,z=mz+Math.sin(a)*.95*r;const h=.15*(1-r*r)+rand(.01,.05);const typ=i%5,sz=rand(.022,.071),c=typ===0?'mussel':typ===1?'shellgray':typ===2?'shellbrown':'shell';shell(x,z,H(x,z)+h,sz*1.25,sz*rand(.42,.66),c);}
 // Kete: open woven baskets with varied wall curvature and individual cord/rim geometry.
 function basket(x,z,r,h,a,filled=false){
  const y=H(x,z);const n=32,ss=11,pts=[],faces=[];for(let j=0;j<=ss;j++){const t=j/ss,rad=r*(.66+.34*Math.sin(t*pi*.55));for(let i=0;i<n;i++){const th=i*2*pi/n;pts.push([x+Math.cos(th)*rad,y+t*h,z+Math.sin(th)*rad*.82]);}}
  for(let j=0;j<ss;j++)for(let i=0;i<n;i++)faces.push([j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i]);poly(pts,faces,'fibreDark');
  for(let j=1;j<=ss;j++){const t=j/ss,rad=r*(.66+.34*Math.sin(t*pi*.55));for(let i=0;i<n;i++){const u=i*2*pi/n,v=(i+1)*2*pi/n;stick([x+Math.cos(u)*rad,y+t*h,z+Math.sin(u)*rad*.82],[x+Math.cos(v)*rad,y+t*h,z+Math.sin(v)*rad*.82],.007,j===ss?'woodlight':((i+j)%3?'fibre':'fibreDark'),.007,4);}}
  for(let i=0;i<18;i++){const th=i*2*pi/18;stick([x+Math.cos(th)*r*.66,y+.012,z+Math.sin(th)*r*.55],[x+Math.cos(th)*r,y+h,z+Math.sin(th)*r*.82],.007,i%2?'fibreDark':'fibre',.009,4);}
  if(filled)for(let i=0;i<15;i++){const t=rand(0,pi*2),rr=rand(.02,r*.78),xx=x+Math.cos(t)*rr,zz=z+Math.sin(t)*rr*.75;stone(xx,zz,y+h*.86+rand(.008,.045),rand(.034,.058),rand(.035,.055),.034,'tuber');}
 }
 basket(-5.25,-44.8,.23,.27,.15,true);basket(-4.55,-44.8,.17,.25,.12,false);basket(-15.5,-36.4,.20,.25,0,false);basket(-20.8,-15.9,.24,.28,.2,false);basket(-50.1,-48.2,.25,.28,0,true);
 // Hīnaki fishing trap constructed as a tapered cylindrical woven lattice near the shore-working rack.
 function hinaki(x,z,a,L=.98,rad=.21){const y=H(x,z)+rad*.72,pts=[],N=20,M=15;const pose=(u,r,t)=>[x+Math.cos(a)*u-Math.sin(a)*r*Math.cos(t),y+r*Math.sin(t),z+Math.sin(a)*u+Math.cos(a)*r*Math.cos(t)];const radii=[];
  for(let i=0;i<=M;i++){let t=i/M,r=rad*(.69+.31*Math.sin(pi*t));radii.push(r);for(let j=0;j<N;j++)pts.push(pose((t-.5)*L,r,2*pi*j/N));}
  for(let i=0;i<=M;i++)for(let j=0;j<N;j++)stick(pts[i*N+j],pts[i*N+(j+1)%N],.009,'fibre',.008,5);
  for(let j=0;j<N;j++)for(let i=0;i<M;i++)stick(pts[i*N+j],pts[(i+1)*N+j],.006,j%3?'fibreDark':'fibre',.006,4);
  for(let j=0;j<12;j++){let th=j*2*pi/12;stick(pose(-L*.5,radii[0],th),pose(-L*.24,rad*.29,th),.007,'woodlight',.005,4);}
 }
 hinaki(-20.7,-16.5,.52,1.03,.19);hinaki(-22.1,-16.1,-.24,.83,.15);
 // Paddles, far less intrusive than a newly invented named carved object.
 function paddle(x,z,a,L=1.45){const y=H(x,z)+.04;const d=[Math.cos(a),Math.sin(a)],n=[-d[1],d[0]],tip=[x+d[0]*L,y,z+d[1]*L],m=[x+d[0]*L*.67,y,z+d[1]*L*.67];stick([x,y,z],m,.023,'woodlight',.019,8);const q=[m,[m[0]+n[0]*.075,m[1]+.012,m[2]+n[1]*.075],[tip[0]+n[0]*.058,tip[1],tip[2]+n[1]*.058],tip,[tip[0]-n[0]*.058,tip[1],tip[2]-n[1]*.058],[m[0]-n[0]*.075,m[1]+.012,m[2]-n[1]*.075]];poly(q,[[0,1,2,3,4,5]],'woodlight');}
 paddle(-29.8,-6.2,.22,1.38);paddle(-28.9,-6.7,.16,1.55);
 // A small tūāhu-free practical garden, following local accounts of kūmara and potato cultivation.
 // Three small low wharepuni with low entrances, extended eaves and individual reed cladding.
 const lowWhare=[[-22,-29,3.05,4.25,.68,1.62,-.18],[7,-31,2.7,3.85,.64,1.48,.34],[21,-51,3.1,4.05,.75,1.67,-.44]];
 function lowHouse(x,z,w,L,eave,ridge,a){const y=H(x,z),hx=w/2,hy=L/2;
  const f=(u,v,h)=>[x+u*Math.cos(a)-v*Math.sin(a),y+h,z+u*Math.sin(a)+v*Math.cos(a)];const front=-hy+.53,back=hy;
  const wall=(u0,v0,u1,v1,h)=>{poly([f(u0,v0,-.14),f(u1,v1,-.14),f(u1,v1,h),f(u0,v0,h)],[[0,1,2,3]],'reedWall');let n=Math.max(8,Math.floor(Math.hypot(u1-u0,v1-v0)/.037));for(let i=0;i<n;i++){let t=(i+.5)/n,u=u0+(u1-u0)*t,v=v0+(v1-v0)*t;stick(f(u,v,-.08),f(u+rand(-.009,.009),v+rand(-.009,.009),h+rand(-.035,.02)),rand(.009,.017),'fibreDark',rand(.005,.009),5);} };
  wall(-hx,front,-hx,back,eave);wall(hx,front,hx,back,eave);wall(-hx,back,hx,back,eave);wall(-hx,front,-.25,front,eave);wall(.25,front,hx,front,eave);
  poly([f(-hx,front,eave),f(hx,front,eave),f(0,front,ridge)],[[0,1,2]],'reedWall');poly([f(-hx,back,eave),f(hx,back,eave),f(0,back,ridge)],[[0,1,2]],'reedWall');
  poly([f(-.24,front+.12,-.05),f(.24,front+.12,-.05),f(.24,front+.12,eave),f(-.24,front+.12,eave)],[[0,1,2,3]],'interior');
  for(let q of [-.27,.27])stick(f(q,front,-.10),f(q,front,eave+.02),.037,'wood',.028,8);
  stick(f(-.3,front,eave),f(.3,front,eave),.043,'wood',.035,7);
  for(let q of [-hx,hx]){stick(f(q,-hy,-.08),f(q,-hy,eave),.063,'wood',.046,8);stick(f(q,-hy,eave),f(0,-hy,ridge),.065,'wood',.038,7);stick(f(q,front,.15),f(q,back,.15),.031,'wood',.024,6);}
  // The thick roof surfaces are generated separately from this frame.
  poly([f(-hx,front,-.035),f(hx,front,-.035),f(hx,back,-.035),f(-hx,back,-.035)],[[0,1,2,3]],'earthfloor');
  for(let j=0;j<4;j++)stick(f(-.43+j*.21,-hy,.01),f(-.43+j*.21,front-.03,.018),.017,'fibre',.012,5);
 }
 for(const w of lowWhare)lowHouse(...w);
 // Pourewa: modest timber viewing platform, lashed cross-braces and ladder.
 const tx=28.5,tz=-30.5,ty=H(tx,tz),th=3.45;
 for(let dx of [-.78,.78])for(let dz of [-.72,.72]){let x=tx+dx,z=tz+dz;stick([x,H(x,z)-.24,z],[x+dx*.1,ty+th+.13,z+dz*.1],.105,'wood',.075,8);for(let hh of [.62,1.73,3.16])for(let j=0;j<4;j++)for(let k=0;k<12;k++){let a=k*2*pi/12,b=(k+1)*2*pi/12,rr=.114;stick([x+Math.cos(a)*rr,ty+hh+j*.021,z+Math.sin(a)*rr],[x+Math.cos(b)*rr,ty+hh+j*.021,z+Math.sin(b)*rr],.009,'fibreDark',.008,5);}}
 for(let dz of [-.72,.72]){stick([tx-.89,ty+.59,tz+dz],[tx+.89,ty+3.15,tz+dz],.05,'wood',.039,6);stick([tx+.89,ty+.59,tz+dz],[tx-.89,ty+3.15,tz+dz],.05,'wood',.039,6);stick([tx-1.0,ty+th-.10,tz+dz],[tx+1.0,ty+th-.10,tz+dz],.080,'wood',.069,8);}
 for(let i=0;i<14;i++){let x=tx-.96+i*.138;stick([x,ty+th,tz-.91],[x+rand(-.014,.014),ty+th+.01,tz+.91],.065,'woodlight',.055,7);}
 for(let dx of [-.85,.85]){for(let dz of [-.82,.82])stick([tx+dx,ty+th,tz+dz],[tx+dx,ty+th+.78,tz+dz],.045,'wood',.034,7);stick([tx+dx,ty+th+.72,tz-.84],[tx+dx,ty+th+.72,tz+.84],.037,'wood',.028,6);}
 for(let dx of [-.28,.28])stick([tx+dx,H(tx+dx,tz-2.05),tz-2.05],[tx+dx,ty+th+.03,tz-.72],.053,'wood',.038,8);
 for(let j=1;j<=11;j++){let t=j/12,z=tz-2.05+t*1.33,hh=H(tx,tz-2.05)*(1-t)+(ty+th)*t;stick([tx-.33,hh,z],[tx+.33,hh,z],.027,'woodlight',.024,7);}
 // Restrained generic ochre-stained pou, without reproducing identifiable ancestral carvings.
 for(const [x,z,h] of [[-11.05,-23.1,2.95],[-5.85,-23.4,2.82],[10.4,-62.7,2.63]]){
  let y=H(x,z);stick([x,y-.15,z],[x+.035,y+h,z+.019],.135,'ochre',.103,10);
  for(let t of [.32,1.0,1.68])for(let j=0;j<4;j++)for(let k=0;k<12;k++){let a=k*2*pi/12,b=(k+1)*2*pi/12;stick([x+.151*Math.cos(a),y+t+j*.025,z+.151*Math.sin(a)],[x+.151*Math.cos(b),y+t+j*.025,z+.151*Math.sin(b)],.009,'fibreDark',.009,5);}
 }
 // Individually shaped raised mounds, interlaced vines and unequal leaf clusters; the old raised rows remain.
 function cropLeaf(x,y,z,a,L,w,mat,heart=false){const d=[Math.cos(a),Math.sin(a)],s=[-d[1],d[0]],pts=[],faces=[],N=8;
 for(let j=0;j<=N;j++){const t=j/N;let ww=w*(.06+.94*Math.pow(Math.sin(pi*t),heart?.64:.83));let rise=L*(.22*Math.sin(pi*t)-.16*t*t);for(let k=-1;k<=1;k++){pts.push([x+d[0]*L*t+s[0]*ww*k*.5,y+rise+(k===0?.035*Math.sin(pi*t):-.018*Math.sin(pi*t)),z+d[1]*L*t+s[1]*ww*k*.5]);}}
 for(let j=0;j<N;j++)for(let k=0;k<2;k++){const i=j*3+k;faces.push([i,i+1,i+4,i+3]);}poly(pts,faces,mat);}
 // The new garden is within a genuinely open area beyond the west fence.
 for(let row=0;row<6;row++)for(let col=0;col<8;col++){
  const x=-49+row*2.03+rand(-.20,.20),z=-(48+col*1.47+rand(-.25,.25)),y=H(x,z),potato=row<3;
  soilPatch(x,z,rand(.50,.62),rand(.40,.48),'soil2',.10);
  const n=16+Math.floor(rnd()*12);
  for(let k=0;k<n;k++){let a=rand(0,2*pi),rr=rand(.04,potato?.30:.46),xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr,yy=y+rand(.12,potato?.41:.22);
   if(potato)stick([x,y+.09,z],[xx,yy,zz],.0038,'fibreDark',.002,4);
   cropLeaf(xx,yy,zz,a,rand(.15,potato?.26:.31),rand(.075,.18),'leaf'+Math.floor(rnd()*6),!potato);
   if(potato)for(let b=0;b<2;b++){let aa=a+(b?1:-1)*.92;cropLeaf(xx+Math.cos(a)*.08,yy+.03,zz+Math.sin(a)*.08,aa,rand(.10,.16),rand(.06,.10),'leaf'+Math.floor(rnd()*6));}}
 }
 // Hand-woven low fencing and a kō resting near the edge of the māra.
 for(const line of [[[-51,-46.7],[-44,-46.9],[-37.5,-47.5]],[[-51,-46.7],[-51.6,-53],[-51.0,-60.1]],[[-51,-60.1],[-44,-60.5],[-37.4,-60.2]]]){
  for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/.86);
   for(let j=0;j<=n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=H(x,z);stick([x,y-.05,z],[x+rand(-.06,.06),y+rand(.38,.58),z+rand(-.06,.06)],.027,'wood',.019,6);}
   for(let k=0;k<2;k++)stick([a[0],H(...a)+.15+k*.22,a[1]],[b[0],H(...b)+.15+k*.22,b[1]],.014,'woodlight',.011,5);
  }
 }
 const kx=-48.8,kz=-47.3,ky=H(kx,kz);stick([kx,ky+.02,kz],[kx+.55,ky+1.26,kz-.28],.026,'woodlight',.017,8);stick([kx+.04,ky+.20,kz-.05],[kx+.25,ky+.18,kz-.08],.025,'wood',.018,7);
 // Drying fish on the existing working rack: individually irregular shapes, earthy silvered scales.
 for(let i=0;i<12;i++){const x=-19.8+rand(-.85,.85),z=-14+rand(-1.5,1.5),y=H(x,z)+1.17,a=rand(-.45,.45);
  const L=rand(.16,.31),w=rand(.035,.056);const g=new THREE.SphereGeometry(1,8,5);add(g,i%3?'fish':'fishdark',[x,y,z],[0,a,rand(-.14,.14)],[L*.50,w*.22,w]);const d=[Math.cos(a),-Math.sin(a)],n=[-d[1],d[0]];poly([[x+d[0]*L*.42,y,z+d[1]*L*.42],[x+d[0]*L*.72+n[0]*w*.80,y+.006,z+d[1]*L*.72+n[1]*w*.80],[x+d[0]*L*.72-n[0]*w*.80,y+.004,z+d[1]*L*.72-n[1]*w*.80]],[[0,1,2]],'fishdark');
 }
 // Hanging fish and tuna at the existing shore-side work area. Modest separate rack,
 // lashed rails, irregular lengths, flattened fish and slender eel bodies.
 const rx=-18.1,rz=-13.2,ry=H(rx,rz),rh=1.54;
 for(let dx of [-1.1,1.1]){stick([rx+dx,H(rx+dx,rz)-.09,rz],[rx+dx,ry+rh+.12,rz],.055,'wood',.041,8);stick([rx+dx,H(rx+dx,rz+.66),rz+.66],[rx+dx,ry+rh-.20,rz],.032,'wood',.021,6);}
 stick([rx-1.25,ry+rh,rz],[rx+1.25,ry+rh,rz],.035,'woodlight',.029,7);
 function hangingFish(x,y,z,L,wide,angle){const rings=[[-.04,.44],[-.13,.80],[-.30,1],[-.54,.65],[-.78,.28],[-.92,.10]];let pts=[],faces=[];const N=10;
  for(let j=0;j<rings.length;j++){let [h,k]=rings[j];for(let i=0;i<N;i++){let a=i/N*2*pi,xx=Math.cos(a)*wide*k,zz=Math.sin(a)*wide*k*.39;pts.push([x+xx*Math.cos(angle)-zz*Math.sin(angle),y+h*L,z+xx*Math.sin(angle)+zz*Math.cos(angle)]);}}
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++)faces.push([j*N+k,j*N+(k+1)%N,(j+1)*N+(k+1)%N,(j+1)*N+k]);poly(pts,faces,'fish');
  let end=y-L*.93;poly([[x,end,z],[x-wide*.7*Math.cos(angle),end-L*.13,z-wide*.7*Math.sin(angle)],[x,end-L*.065,z],[x+wide*.7*Math.cos(angle),end-L*.13,z+wide*.7*Math.sin(angle)]],[[0,1,2],[0,2,3]],'fishFin');
  stick([x,y+.045,z],[x,y-L*.03,z],.004,'fibreDark',.004,4);
 }
 for(let j=0;j<7;j++){let x=rx-.88+j*.26;hangingFish(x,ry+rh-.055,rz+rand(-.02,.02),rand(.28,.46),rand(.039,.061),rand(-.24,.24));}
 for(let j=0;j<4;j++){let x=rx-.98+j*.49,z=rz+.07,y=ry+rh-.04,L=rand(.53,.78),pts=[],faces=[],N=9,M=22;for(let i=0;i<=M;i++){let t=i/M,xx=x+Math.sin(t*5.1+j)*.038*t,zz=z+Math.sin(t*4.3+j)*.029*t,rr=(.023+rand(.004,.007))*(1-.86*Math.pow(t,2.7));for(let k=0;k<N;k++){let a=k*2*pi/N;pts.push([xx+rr*Math.cos(a),y-L*t,zz+rr*.74*Math.sin(a)]);}}
  for(let i=0;i<M;i++)for(let k=0;k<N;k++)faces.push([i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k]);poly(pts,faces,'eel');stick([x,y+.06,z],[x,y,z],.005,'fibreDark',.004,4);}
 // Lived-in detail along workspaces: gathered sticks, cut flax fibres and firewood.
 for(const [x,z,n] of [[-7.8,-47.5,24],[-3.7,-49.2,24],[-15.6,-36.6,25],[13.9,-43.0,32],[-22.8,-41.0,23],[4.4,-50.5,18]]){
  for(let i=0;i<n;i++){let xx=x+rand(-.62,.62),zz=z+rand(-.55,.55),yy=H(xx,zz)+.011,a=rand(0,pi*2),L=rand(.035,.29);stick([xx,yy,zz],[xx+Math.cos(a)*L,yy+rand(.001,.014),zz+Math.sin(a)*L],rand(.002,.008),i%4?'fibreDark':'woodlight',.003,4);}
 }
 // A woven working mat, loosely rolled fibre bundles and netting, placed in
 // the existing open occupation areas rather than creating new settlement space.
 function weaveMat(x,z,angle,L,W){const g=(u,v)=>{let xx=x+u*Math.cos(angle)-v*Math.sin(angle),zz=z+u*Math.sin(angle)+v*Math.cos(angle);return [xx,H(xx,zz)+.021+.006*Math.sin(u*19+v*9),zz];};
  for(let i=0;i<42;i++){let u=-L/2+L*i/41;for(let j=0;j<15;j++){let v=-W/2+W*j/15;stick(g(u,v),g(u+rnd()*.004,v+W/15),.0033,(i+j)%5?'fibre':'fibreDark',.003,4);}}
  for(let i=0;i<30;i++){let v=-W/2+W*i/29;for(let j=0;j<21;j++){let u=-L/2+L*j/21;stick(g(u,v+.002*((i+j)%2)),g(u+L/21,v),.0032,(i+j)%5?'fibreDark':'fibre',.003,4);}}
 }
 weaveMat(-13.9,-37.4,.23,1.26,.73);weaveMat(12.6,-43.1,-.34,1.04,.68);
 function fibreBundle(x,z,a){let y=H(x,z),dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;
  for(let i=0;i<28;i++){let o=rand(-.09,.09),L=rand(.42,.76),h=rand(.013,.10);let a0=[x+sx*o-dx*L*.5,y+h,z+sz*o-dz*L*.5],b0=[x+sx*o+dx*L*.5,y+h*.72,z+sz*o+dz*L*.5];stick(a0,b0,rand(.003,.008),i%5?'fibre':'fibreDark',.003,5);}
  for(let u of [-.13,.13])for(let k=0;k<14;k++){let t=k/14*2*pi,t2=(k+1)/14*2*pi;stick([x+dx*u+sx*.105*Math.cos(t),y+.063+.07*Math.sin(t),z+dz*u+sz*.105*Math.cos(t)],[x+dx*u+sx*.105*Math.cos(t2),y+.063+.07*Math.sin(t2),z+dz*u+sz*.105*Math.cos(t2)],.004,'fibreDark',.004,5);}
 }
 fibreBundle(-14.9,-37.9,.7);fibreBundle(-21.2,-16.9,.28);fibreBundle(-5.2,-48.4,1.1);
 // Hand-laid rope coils and small sticks beside the existing fishing equipment.
 for(let j=0;j<3;j++){const x=-22.5+j*.26,z=-17.2+j*.12,y=H(x,z)+.012;for(let k=0;k<100;k++){let t=k*.18,t2=t+.18,rr=.045+.004*k;stick([x+rr*Math.cos(t),y+.0005*k,z+rr*Math.sin(t)],[x+(rr+.004)*Math.cos(t2),y+.0005*(k+1),z+(rr+.004)*Math.sin(t2)],.004,'fibreDark',.004,4);}}
 const root=new THREE.Group();root.name='Everyday life: hearth, midden, māra, fishing and weaving';scene.add(root);
 if(enhance)for(const m of Object.values(mats))enhance(m);
 for(const [key,arr] of Object.entries(batch)){if(!arr.length)continue;const g=mergeGeometries(arr,false);if(!g)continue;const m=new THREE.Mesh(g,mats[key]);m.castShadow=true;m.receiveShadow=true;root.add(m);for(const q of arr)q.dispose();}
 // Small flickering flame and diffuse, wind-bent smoke using custom soft image textures. No other fires.
 function spriteTexture(smoke=false){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');if(smoke){const g=c.createRadialGradient(64,70,2,64,64,60);g.addColorStop(0,'rgba(120,116,111,0.54)');g.addColorStop(.43,'rgba(146,142,135,0.24)');g.addColorStop(1,'rgba(170,170,167,0)');c.fillStyle=g;c.fillRect(0,0,128,128);}else{const g=c.createRadialGradient(64,86,2,64,64,62);g.addColorStop(0,'rgba(255,250,174,1)');g.addColorStop(.25,'rgba(255,181,44,0.95)');g.addColorStop(.60,'rgba(239,89,12,0.55)');g.addColorStop(1,'rgba(130,30,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(35,110);c.bezierCurveTo(15,83,60,63,50,35);c.bezierCurveTo(46,24,67,11,67,2);c.bezierCurveTo(78,40,106,57,94,86);c.quadraticCurveTo(87,117,35,110);c.fill();}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
 const flames=[],smoke=[];const flameMap=spriteTexture(),smokeMap=spriteTexture(true);
 for(let i=0;i<9;i++){const m=new THREE.SpriteMaterial({map:flameMap,transparent:true,opacity:.82,depthWrite:false,blending:THREE.AdditiveBlending});const sp=new THREE.Sprite(m);sp.position.set(fx+rand(-.16,.16),fy+.10,fz+rand(-.13,.13));root.add(sp);flames.push({sp,x:sp.position.x,z:sp.position.z,phase:rand(0,6.28),size:rand(.15,.30)});}
 for(let i=0;i<18;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,transparent:true,opacity:.20,depthWrite:false}));root.add(sp);smoke.push({sp,phase:i/18,dx:rand(-.09,.09),dz:rand(-.08,.08)});}
 const light=new THREE.PointLight(0xffa44c,.65,2.4,2);light.position.set(fx,fy+.24,fz);root.add(light);
 function update(t){for(const {sp,x,z,phase,size} of flames){const f=.76+.22*Math.sin(t*7.4+phase)+.10*Math.sin(t*13.1+phase);sp.scale.set(size*.68*f,size*1.72*f,1);sp.position.set(x+.025*Math.sin(t*4+phase),fy+.14+size*.43*f,z+.018*Math.cos(t*5+phase));sp.material.opacity=.59+.27*f;sp.material.rotation=.08*Math.sin(t*2.7+phase);}for(const {sp,phase,dx,dz} of smoke){let f=(t*.15+phase)%1;sp.position.set(fx+dx+f*.69,fy+.33+f*2.2,fz+dz-f*.52);sp.scale.setScalar(.18+f*.68);sp.material.opacity=(1-f)*.43;sp.material.rotation=f*.67;}light.intensity=.55+.14*Math.sin(t*11.5);}
 return {update,structuresAdded:5,artifacts:root.children.length,views:[{position:[-8.9,H(-8.9,-40.5)+1.7,-40.5],target:[-5.9,fy+.42,-46],fov:43},{position:[-43.7,H(-43.7,-44.3)+3.25,-44.3],target:[-43.7,H(-43.7,-53.8)+.35,-53.8],fov:44}]};
}
