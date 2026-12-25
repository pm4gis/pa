import * as THREE from 'three';
// Small irregular patches within the existing settlement: real scale wrack, rounded
// coastal shingle, shell fragments, dry grass, and a few wind-tolerant low plants.
export function groundDressing(scene,land,mobile){
 let seed=416109;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const mesh=(geometry,count,colour)=>{const mat=new THREE.MeshStandardMaterial({color:colour,roughness:.95,metalness:0,flatShading:true});const o=new THREE.InstancedMesh(geometry,mat,count);o.count=0;o.receiveShadow=true;scene.add(o);return o;};
 const stones=mesh(new THREE.IcosahedronGeometry(1,0),6000,0xffffff),shell=mesh(new THREE.SphereGeometry(1,7,3,0,Math.PI*2,0,Math.PI*.70),1600,0xffffff),twigs=mesh(new THREE.CylinderGeometry(.35,1,1,5,1),1800,0xffffff),leaf=mesh(new THREE.SphereGeometry(1,6,3),2600,0xffffff);
 const dummy=new THREE.Object3D(),col=new THREE.Color();
 function item(o,x,z,sx,sy,sz,yaw,base,tilt=0,offset=0){if(o.count>=o.instanceMatrix.count)return;dummy.position.set(x,land.H(x,z)+offset,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(tilt,yaw,tilt*.4);dummy.updateMatrix();o.setMatrixAt(o.count,dummy.matrix);col.set(base).multiplyScalar(.65+rnd()*.60);o.setColorAt(o.count,col);o.count++;}
 function creek(x,z){return Math.abs(x-land.creekX(-z))<land.creekWidth(-z)+.3}
 // Irregular pockets instead of uniform coverage; keep the central walking tracks comparatively bare.
 for(let j=0;j<112;j++){let x=-70+rnd()*140,z=-9-rnd()*67,rx=.6+rnd()*4,rz=.2+rnd()*1.7;const wet=-z<land.shoreAt(x)+2.5;if(creek(x,z))continue;
  let n=24+Math.floor(rnd()*52),hue=[0x77766c,0x968877,0x777c78,0xa7a18e,0x645e57][Math.floor(rnd()*5)];
  for(let i=0;i<n;i++){let a=rnd()*6.28,r=Math.sqrt(rnd()),xx=x+Math.cos(a)*rx*r,zz=z+Math.sin(a)*rz*r;if(creek(xx,zz)||land.H(xx,zz)<.09)continue;let v=.012+Math.pow(rnd(),3)*.066;
   item(stones,xx,zz,v*(.9+rnd()),v*(.25+rnd()*.40),v*.65,rnd()*6.28,hue,rnd()*.5,v*.12);
   if(wet&&rnd()<.5)item(shell,xx,zz,.015+rnd()*.028,.005+rnd()*.007,.013+rnd()*.032,rnd()*6.28,rnd()<.5?0xcfc1a3:0x9a9383,.2,.008);
   if(!wet&&rnd()<.22)item(twigs,xx,zz,.006+rnd()*.006,.07+rnd()*.17,.006+rnd()*.005,rnd()*6.28,0x78654c,1.5,.014);
  }
 }
 // Ground-hugging coastal vine foliage, concentrated on protected dry dunes.
 for(let j=0;j<35;j++){let x=-65+rnd()*130,z=-(land.shoreAt(x)+6+rnd()*10),r=.35+rnd()*1.05;if(creek(x,z))continue;
  for(let i=0;i<36;i++){let a=rnd()*6.28,d=rnd()*r,xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;item(leaf,xx,zz,.025+rnd()*.033,.005+rnd()*.009,.017+rnd()*.021,a,rnd()<.5?0x637646:0x455b33,.1,.035+rnd()*.035);}
 }
 for(const o of [stones,shell,twigs,leaf]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();}
 return {count:stones.count+shell.count+twigs.count+leaf.count};
}