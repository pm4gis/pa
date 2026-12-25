import * as THREE from 'three';
// Native, low-growing coastal and damp-margin plants. Separate leaf silhouettes
// for ferns, vines and lilies; controlled variations within irregular colonies.
export function addGroundFloraV4(scene,land,mobile){
 let seed=80987;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const r=(a,b)=>a+(b-a)*rnd(),tau=Math.PI*2;
 const counts={},group=new THREE.Group();scene.add(group);const color=new THREE.Color();
 function geo(){return {p:[],c:[],i:[]}}
 function face(g,p,ind,c){const b=g.p.length/3;g.p.push(...p.flat());for(let k=0;k<p.length;k++){color.set(c).multiplyScalar(r(.87,1.08));g.c.push(color.r,color.g,color.b);}g.i.push(...ind.map(x=>b+x));}
 function leaf(g,x,y,z,a,L,W,c,curv=.15){let dx=Math.cos(a),dz=Math.sin(a),pt=(u,v,h)=>[x+dx*u-dz*v,y+h,z+dz*u+dx*v];face(g,[pt(0,0,0),pt(L*.45,-W*.5,L*.09),pt(L,0,L*curv),pt(L*.45,W*.5,L*.09),pt(L*.45,0,L*.12+W*.12)],[0,1,4,1,2,4,2,3,4,3,0,4],c);}
 function fern(kind){const g=geo(),pal=kind===0?[0x416d40,0x5b854d,0x729552]:kind===1?[0x476e3e,0x688748,0x84a35a]:[0x6c8f4c,0x81a061,0x456c39];let n=mobile?5:7;
  for(let j=0;j<n;j++){let a=j*tau/n+r(-.36,.36),L=r(.44,.78)*(kind===2?.72:1),h=r(.18,.42),dx=Math.cos(a),dz=Math.sin(a),M=kind===2?8:13;
   for(let k=1;k<M;k++){let t=k/M,x=dx*L*t,z=dz*L*t,y=.04+Math.sin(t*Math.PI*.87)*h,lp=L*(.18+.06*rnd())*Math.sin(Math.PI*t),w=kind===0?lp*.24:kind===1?lp*.34:lp*.75;let c=pal[(j+k)%pal.length];
    if(kind===2){for(let sign of [-1,1]){let aa=a+sign*1.1,xx=x+Math.cos(aa)*lp*.4,zz=z+Math.sin(aa)*lp*.4;const pts=[[x,y,z],[xx+Math.cos(aa-1)*w,y+.02,zz+Math.sin(aa-1)*w],[xx+Math.cos(aa)*lp*.6,y+.05,zz+Math.sin(aa)*lp*.6],[xx+Math.cos(aa+1)*w,y+.02,zz+Math.sin(aa+1)*w]];face(g,pts,[0,1,2,0,2,3],c);}}
    else for(let sign of [-1,1])leaf(g,x,y,z,a+sign*1.0,lp,w,c,.05);
   }
  }return g;
 }
 function vine(kind){let g=geo();for(let j=0;j<8;j++){let a=r(0,tau),rr=r(.24,.57);for(let k=0;k<8;k++){let t=k/8,x=Math.cos(a+t*.8)*rr*t,z=Math.sin(a+t*.8)*rr*t;let L=kind===0?r(.018,.048):r(.045,.083),W=L*(kind===0?.88:.76);leaf(g,x,.022+r(0,.035),z,a+r(-1,1),L,W,[0x566f43,0x67834b,0x779555][k%3],.08);}}
  return g;
 }
 function lily(){let g=geo(),n=mobile?9:15;for(let i=0;i<n;i++){let a=r(0,tau),L=r(.35,.67),W=r(.028,.057),dx=Math.cos(a),dz=Math.sin(a),points=[];for(let j=0;j<=6;j++){let t=j/6,h=L*Math.sin(t*Math.PI*.73)*.65,reach=L*t*.83,w=W*Math.sin(t*Math.PI*.96);points.push([dx*reach-dz*w*.5,h,dz*reach+dx*w*.5],[dx*reach+dz*w*.5,h+.005,dz*reach-dx*w*.5]);}
   for(let j=0;j<6;j++)face(g,[points[j*2],points[j*2+1],points[j*2+2],points[j*2+3]],[0,1,2,1,3,2],[0x577449,0x779457,0x87a568][i%3]);}return g;}
 function build(g){let a=new THREE.BufferGeometry();a.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));a.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));a.setIndex(g.i);a.computeVertexNormals();return a;}
 const materials=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide,envMapIntensity:.34});
 const species=[['shield fern',fern(0)],['shining spleenwort',fern(1)],['maidenhair',fern(2)],['pōhuehue',vine(0)],['native shore bindweed',vine(1)],['rengarenga',lily()]];
 const pts=species.map(()=>[]),n=mobile?70:140;
 // More sheltered stream margin and pockets of coastal vegetation, near rough trees.
 for(let i=0;i<n;i++){let v=r(16,108),side=rnd()<.5?-1:1,x=land.creekX(v)+side*(land.creekWidth(v)+r(2.2,5.0)),z=-v;if(land.H(x,z)<.20||x>-55&&x<-34&&z<-34&&z>-70)continue;
  pts[i%3].push([x,z,r(.64,1.18)]);
  if(i%4===0)pts[5].push([x+r(-.3,.3),z+r(-.6,.6),r(.64,1.03)]);
 }
 for(let i=0;i<n;i++){let x=r(-70,75),z=-(land.shoreAt(x)+r(7,17));if(land.H(x,z)<.18||Math.abs(x-land.creekX(-z))<land.creekWidth(-z)+2.5||x>-33&&x<9&&z>-22&&z<-7)continue;pts[3+i%2].push([x,z,r(.48,1.3)]);}
 const dummy=new THREE.Object3D();for(let k=0;k<species.length;k++){const [name,raw]=species[k],g=build(raw),mesh=new THREE.InstancedMesh(g,materials,pts[k].length);mesh.name=name;for(let j=0;j<pts[k].length;j++){let [x,z,s]=pts[k][j];dummy.position.set(x,land.H(x,z)+.008,z);dummy.rotation.y=r(0,tau);dummy.scale.set(s,s*r(.8,1.12),s);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);}mesh.receiveShadow=true;mesh.castShadow=!mobile;mesh.computeBoundingSphere();group.add(mesh);counts[name]=pts[k].length;}
 return counts;
}
