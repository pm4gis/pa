import * as THREE from 'three';
// Each clump has its own blade lengths, curls, branching and colour; positions
// reflect wet stream margins, protected dunes and unused ground.
export function detailedCoastalPlants(scene,land){
 let seed=71532;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const r=(a,b)=>a+(b-a)*rnd();
 const positions=[],colors=[],idx=[];let clumps=0,blades=0;
 const c0=new THREE.Color(),c1=new THREE.Color();
 function ribbon(base,a,L,W,bend,baseCol,tipCol,n=7){
  const start=positions.length/3,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;
  c0.set(baseCol);c1.set(tipCol);const at=new THREE.Color();
  for(let j=0;j<=n;j++){let t=j/n,ww=W*(.14+.86*Math.sin(Math.PI*Math.pow(t,.68)))*.5;
   let rise=L*(t-.24*t*t),reach=L*bend*t*t,tw=.4*Math.sin(t*2.6+a);
   for(let k of [-1,0,1]){positions.push(base[0]+dx*reach+sx*ww*k,base[1]+rise+(k===0?ww*.22:0)+tw*ww*k,base[2]+dz*reach+sz*ww*k);at.copy(c0).lerp(c1,t*.72).multiplyScalar(k===0?1.08:.86+rnd()*.11);colors.push(at.r,at.g,at.b);}
   if(j<n){let i=start+j*3;idx.push(i,i+1,i+3,i+1,i+4,i+3,i+1,i+2,i+4,i+2,i+5,i+4);}
  }blades++;
 }
 const stems=[],heads=[];function stem(x,z,h,lean,seedhead){
  const y=land.H(x,z),a=r(0,6.28),dx=Math.cos(a)*lean,dz=Math.sin(a)*lean;
  stems.push([x,y+h*.5,z,dx,h,dz,r(.004,.009)]);
  if(seedhead)heads.push([x+dx,y+h,z+dz,seedhead,r(.014,.023)]);
 }
 function tuft(x,z,sp){
  let y=land.H(x,z);if(y<.09)return;clumps++;
  if(sp==='raupo'){let n=8+Math.floor(rnd()*9);for(let i=0;i<n;i++){let bx=x+r(-.13,.13),bz=z+r(-.13,.13);ribbon([bx,land.H(bx,bz),bz],r(0,6.28),r(.58,1.25),r(.021,.046),r(.12,.66),0x486436,0x889454,10);}
   if(rnd()<.69)stem(x,z,r(.72,1.2),r(.02,.11),r(.12,.22));
  }else if(sp==='wiwi'){for(let i=0;i<15+Math.floor(rnd()*11);i++){let bx=x+r(-.16,.16),bz=z+r(-.16,.16),a=r(0,6.28);ribbon([bx,land.H(bx,bz),bz],a,r(.22,.61),r(.006,.013),r(.13,.59),0x5e6641,0x96946a,7);if(rnd()<.32)stem(bx,bz,r(.26,.54),r(.02,.11),.022);}
  }else{for(let i=0;i<10+Math.floor(rnd()*12);i++){let a=r(0,6.28);ribbon([x+r(-.07,.07),y,z+r(-.07,.07)],a,r(.10,.30),r(.016,.031),r(.85,1.9),0x737e45,0xb4aa6b,7);}}
 }
 for(let i=0;i<36;i++){let v=8+rnd()*87,sign=rnd()<.5?-1:1,x=land.creekX(v)+sign*(land.creekWidth(v)+.68+rnd()*1.10);tuft(x,-v,'raupo');}
 for(let k=0;k<18;k++){const x=-70+rnd()*140,v=land.shoreAt(x)+5+rnd()*8;for(let j=0;j<6;j++){let xx=x+r(-1.8,1.8),zz=-v+r(-1.0,1.0);if(Math.abs(xx-land.creekX(-zz))>land.creekWidth(-zz)+2)tuft(xx,zz,j%3?'wiwi':'ground');}}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92,envMapIntensity:.35});const m=new THREE.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 function rods(list,head=false){const geo=new THREE.CylinderGeometry(1,head?1:.8,1,7,1),mat=new THREE.MeshStandardMaterial({color:head?0x60432c:0x80734a,roughness:.92});const mesh=new THREE.InstancedMesh(geo,mat,list.length),d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);let i=0;for(const row of list){if(head){const [x,y,z,h,rad]=row;d.position.set(x,y+h*.5,z);d.scale.set(rad,h,rad);d.quaternion.identity();}else{const [x,y,z,dx,h,dz,rad]=row;d.position.set(x+dx*.5,y,z+dz*.5);d.scale.set(rad,Math.hypot(dx,h,dz),rad);d.quaternion.setFromUnitVectors(up,new THREE.Vector3(dx,h,dz).normalize());}d.updateMatrix();mesh.setMatrixAt(i++,d.matrix);}mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}
 rods(stems);rods(heads,true);return {clumps,blades};
}
