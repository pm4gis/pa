import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Small interpretive working-area objects within the existing generic coastal settlement.
// These are anonymous everyday forms, not archaeological locations, taonga reproductions or named waka.
export async function addEverydayV4(scene,land,mobile,enhance){
 const root=new THREE.Group();root.name='V4: illustrative shore work and everyday storage';root.userData.interpretation='Representative coastal work goods; individual locations and forms illustrative.';scene.add(root);
 const H=land.H;let state=18400308;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;},r=(a,b)=>a+(b-a)*rand(),TAU=Math.PI*2;
 const batch=new Map(),materials=new Map(),counts={landingSleepers:0,paddles:0,netPanels:0,mats:0,kete:0,firewood:0,storagePitCovers:0,meshes:0,triangles:0};
 const material=(name,color,roughness=.88)=>{const m=new THREE.MeshStandardMaterial({name,color,roughness,vertexColors:true,side:THREE.DoubleSide});materials.set(name,m);return m;};
 const timber=material('Weathered timber landing sleepers',0x8a7252),endgrain=material('Weathered endgrain',0xa68b61),fibre=material('Flax fibre and lashings',0xa29159),darkFibre=material('Weathered flax fibre',0x76684d),earth=material('Pale compacted earth rim',0x6f6048),lining=material('Weathered woven storage cover',0x8a7952);
 const net=material('Natural fibre fishing net',0x88754f);net.transparent=true;net.depthWrite=false;net.opacity=.94;net.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\ndiffuseColor.a*=1.-smoothstep(9.,30.,length(vViewPosition));');};net.customProgramCacheKey=()=> 'everyday-v4-netfade';
 // Keep UV and colour buffers uniform so everything combines to a handful of draw calls.
 function add(g,m,color=1){let q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();if(!q.attributes.normal)q.computeVertexNormals();let n=q.attributes.position.count;if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));let col=new Float32Array(n*3);for(let i=0;i<n;i++){const k=color*(.94+.12*rand());col.set([k,k,k],i*3);}q.setAttribute('color',new THREE.BufferAttribute(col,3));(batch.get(m)|| (batch.set(m,[]),batch.get(m))).push(q);}
 function stick(a,b,rad,m=timber,rt=rad*.85,sides=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),len=v.length();if(len<.003)return;const g=new THREE.CylinderGeometry(rt,rad,len,sides,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());add(g,m,r(.77,1.08));}
 function poly(pts,faces,m,shade=1){const p=[],uv=[];for(const f of faces)for(let i=1;i<f.length-1;i++)for(const j of [f[0],f[i],f[i+1]]){p.push(...pts[j]);uv.push(pts[j][0]*.5,pts[j][2]*.5);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m,shade);}
 const pose=(x,z,a,u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v];
 function groundedLog(x,z,a,L,rad){const [ax,az]=pose(x,z,a,-L*.5,0),[bx,bz]=pose(x,z,a,L*.5,0),A=[ax,H(ax,az)+rad*.68,az],B=[bx,H(bx,bz)+rad*.78,bz];stick(A,B,rad,timber,rad*r(.68,.92),9);const v=new THREE.Vector3(...B).sub(new THREE.Vector3(...A)).normalize();for(const [p,d] of [[A,-1],[B,1]]){let Q=new THREE.Vector3(...p).addScaledVector(v,d*.007),C=new THREE.Vector3(...p).addScaledVector(v,d*.001);stick(C.toArray(),Q.toArray(),rad*.81,endgrain,rad*.80,9);}return [A,B];}
 // A few dragged rollers and worn short timbers adjacent to (not intersecting) the existing western waka.
 const bx=-29,bz=-land.shoreAt(bx)-4.8;
 for(let i=0;i<4;i++){const x=bx-1.5+i*1.12,z=bz+1.35+r(.0,.35);groundedLog(x,z,1.52+r(-.18,.20),r(.95,1.52),r(.069,.105));counts.landingSleepers++;}
 groundedLog(bx-6.0,bz-.91,.35,2.28,.13);counts.landingSleepers++;
 // Broad rounded wooden paddles laid landward on sand; stylised generic everyday tools.
 function paddle(x,z,a,L){const q=(u,v=0,y=.025)=>{const [xx,zz]=pose(x,z,a,u,v);return [xx,H(xx,zz)+y,zz];};stick(q(-L*.5,0,.035),q(L*.13,0,.047),.020,timber,.017,8);const rings=[[-L*.49,.027],[-L*.41,.038],[L*.11,.032],[L*.18,.055],[L*.30,.094],[L*.43,.10],[L*.50,.018]],pts=[],faces=[];for(const [u,w] of rings)for(const i of [-1,1])pts.push(q(u,w*i,.03+.012*Math.sin(u*2/L)));for(let i=0;i<rings.length-1;i++)faces.push([2*i,2*i+1,2*i+3,2*i+2]);poly(pts,faces,timber,.92);counts.paddles++;}
 paddle(bx+1.3,bz-1.8,.25,1.65);paddle(bx+2.2,bz-2.11,.14,1.52);paddle(37.4,-land.shoreAt(37.4)-8.1,-.12,1.47);
 // A modest rough drying frame offset from the existing fish-drying rack at x=-19, z=-14.
 // Diamond cells are deliberately unequal and use low-frequency sag. Fine fibres fade before their screen projection aliases.
 const nx=-37.2,nz=-8.6,nw=2.8,hh=1.46;const A=[nx-nw*.54,H(nx-nw*.54,nz),nz],B=[nx+nw*.54,H(nx+nw*.54,nz),nz];const yt=Math.max(A[1],B[1])+hh;
 for(const p of [A,B]){stick([p[0],p[1]-.06,p[2]],[p[0]+r(-.045,.045),yt+.13,p[2]+.018],.068,timber,.043);stick([p[0],H(p[0],p[2]-.75),p[2]-.75],[p[0],yt-.21,p[2]],.036,timber,.028);}
 stick([nx-nw*.59,yt,nz],[nx+nw*.59,yt-.09,nz+.018],.042,timber,.036);
 const cols=mobile?19:25,rows=mobile?10:14;
 const knot=(i,j)=>{const u=i/cols,v=j/rows,x=nx+(u-.5)*nw+Math.sin(i*1.37+j*1.95)*.022,y=yt-.075-v*1.04-.15*Math.sin(u*Math.PI)*Math.sin(v*Math.PI*.85)+Math.sin(i*1.39+j*2.1)*.022,z=nz+.10*Math.sin(u*2.8)*Math.sin(v*Math.PI)+.065*Math.sin(u*5.8+v*2.3);return [x,y,z];};
 for(let j=0;j<rows;j++)for(let i=0;i<=cols;i++){const p=knot(i,j);if(i<cols)stick(p,knot(i+1,j+1),.0038,net,.0034,4);if(i>0)stick(p,knot(i-1,j+1),.0038,net,.0034,4);}
 for(let i=0;i<cols;i+=3){let p=knot(i,0);stick([p[0],yt+.012,nz],p,.005,darkFibre,.004,5);}
 for(let j=0;j<rows;j++){stick(knot(0,j),knot(0,j+1),.006,net,.005,5);stick(knot(cols,j),knot(cols,j+1),.006,net,.005,5);}
 for(let i=0;i<cols;i+=2){const p=knot(i,rows);let g=new THREE.IcosahedronGeometry(.026,0);g.scale(1.4,.7,.8);g.translate(...p);add(g,earth,r(.7,1));}
 counts.netPanels++;
 // Mat fibres are merged geometry; subtle unequal thickness, closed edge and a slightly uneven surface.
 function mat(x,z,a,L,W){const p=(u,v,y=.025)=>{const [xx,zz]=pose(x,z,a,u,v);return [xx,H(xx,zz)+y,zz];};const pts=[],faces=[],N=9,M=5;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++)pts.push(p((i/N-.5)*L,(j/M-.5)*W,.016));for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;faces.push([k,k+1,k+N+2,k+N+1]);}poly(pts,faces,fibre,.76);
 for(let i=0;i<Math.ceil(L/.029);i++){let u=-L*.5+i*.029;stick(p(u,-W*.5),p(u,W*.5,.028),.006,i%5?fibre:darkFibre,.005,4);}
 for(let j=0;j<Math.ceil(W/.038);j++){let v=-W*.5+j*.038;stick(p(-L*.5,v,.03),p(L*.5,v,.031),.006,j%4?lining:darkFibre,.005,4);}
 for(const u of [-L*.5,L*.5])stick(p(u,-W*.5,.035),p(u,W*.5,.035),.014,darkFibre,.012,6);counts.mats++;}
 mat(-35.1,-10.6,-.26,1.28,.78);mat(22.2,-29.8,.47,1.09,.69);
 // Open generic kete, individually woven bodies, restrained handles, no symbolic design.
 function kete(x,z,a,R,h){const y=H(x,z),N=18,rows=12,pts=[],faces=[];const pt=(theta,t,off=0)=>{const rr=R*(.66+.37*Math.sin(t*Math.PI*.76))+off,[xx,zz]=pose(x,z,a,rr*Math.cos(theta),rr*.74*Math.sin(theta));return [xx,y+t*h+.012,zz];};for(let j=0;j<=rows;j++)for(let k=0;k<N;k++)pts.push(pt(k/N*TAU,j/rows));for(let j=0;j<rows;j++)for(let k=0;k<N;k++)faces.push([j*N+k,j*N+(k+1)%N,(j+1)*N+(k+1)%N,(j+1)*N+k]);poly(pts,faces,fibre,.84);
 const band=(j,k)=>pt(k/N*TAU,j/rows,.005);for(let j=1;j<=rows;j++)for(let k=0;k<N;k++){stick(band(j,k),band(j,(k+1)%N),.005,j%4?lining:darkFibre,.004,4);if(j<rows)stick(band(j,k),band(j+1,(k+1)%N),.004,fibre,.0035,4);}
 for(let side of [-1,1]){let prev=null;for(let i=0;i<=12;i++){const theta=i/12*Math.PI,[xx,zz]=pose(x,z,a,side*R*.81,R*.48*Math.cos(theta));const p=[xx,y+h+.13*Math.sin(theta),zz];if(prev)stick(prev,p,.012,fibre,.010,6);prev=p;}}
 counts.kete++;}
 kete(-34.2,-10.1,.3,.24,.32);kete(-34.74,-10.7,-.5,.18,.25);kete(21.5,-30.2,.11,.24,.36);
 // Modest stacked dry wood distinct from the old courtyard piles.
 for(const [x,z,a] of [[-35.5,-12.4,.25],[25.8,-41.6,-.28]])for(let layer=0;layer<3;layer++)for(let i=0;i<4-layer;i++){const [xx,zz]=pose(x,z,a,0,(i-(3-layer)*.5)*.16);const q=pose(xx,zz,a,-r(.33,.47),0),p=pose(xx,zz,a,r(.33,.48),0),y=H(xx,zz)+.058+layer*.103;stick([q[0],y,q[1]],[p[0],y+r(-.015,.025),p[1]],.063,timber,.049,7);counts.firewood++;}
 // Low, partly soil-sheltered storage covers: preserve actual terrain (no invented archaeological excavation).
 // Forms sit well away from whare doors and the working gardens; only an illustrative closed cover is shown.
 for(const [x,z,a] of [[-8.7,-54.0,.35],[-6.6,-54.5,-.24]]){const y=H(x,z),L=1.22,W=.84,N=20,pts=[],faces=[];for(let j=0;j<3;j++){let t=j/2;for(let i=0;i<N;i++){let th=i/N*TAU,rr=1-t*.31,[xx,zz]=pose(x,z,a,Math.cos(th)*L*.60*rr,Math.sin(th)*W*.65*rr);pts.push([xx,H(xx,zz)+.012+t*.15,zz]);}}for(let j=0;j<2;j++)for(let i=0;i<N;i++)faces.push([j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i]);poly(pts,faces,earth,.86);
 const p=(u,v)=>{let [xx,zz]=pose(x,z,a,u,v);return [xx,Math.max(y,H(xx,zz))+.122+.097*(1-Math.abs(v)/(W*.5)),zz];};for(let i=0;i<28;i++){const u=-L*.44+i*L*.88/27;stick(p(u,-W*.47),p(u,W*.47),.024,i%5?lining:darkFibre,.018,5);}for(const v of [-W*.42,W*.42])stick(p(-L*.49,v),p(L*.49,v),.034,timber,.031,7);counts.storagePitCovers++;}
 if(enhance)for(const m of materials.values())if(m!==net)enhance(m);
 for(const [mat,arr] of batch){const combined=mergeGeometries(arr,false);for(const g of arr)g.dispose();if(!combined)continue;combined.computeBoundingSphere();const mesh=new THREE.Mesh(combined,mat);mesh.castShadow=mat!==net;mesh.receiveShadow=true;mesh.name=mat.name;root.add(mesh);counts.meshes++;counts.triangles+=combined.getAttribute('position').count/3;}
 return counts;
}
