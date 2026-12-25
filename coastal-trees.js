import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Original, small set of separately shaped native trees. Winding spreading
// pōhutukawa and the finer compound foliage of kōwhai, not one cloned crown.
export function coastalTrees(scene,land,enhance){
 let seed=91532;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},r=(a,b)=>a+(b-a)*rnd();const up=new THREE.Vector3(0,1,0);
 let treeCount=0,leafCount=0,flowerCount=0;
 for(const [species,x,z,scale,twist] of [['pohutukawa',-44,-35,1.04,.1],['pohutukawa',47,-46,.91,1.8],['pohutukawa',-42,-80,.84,3.2],['kowhai',-54,-60,.77,.8],['kowhai',41,-68,.82,2.3],['kowhai',-27,-74,.70,4.4]]){
  let poh=species==='pohutukawa',base=land.H(x,z),branches=[],P=[],C=[],I=[],F=[],FC=[],FI=[];
  const bark=new THREE.MeshStandardMaterial({color:poh?0x71685f:0x776e5c,roughness:.97,envMapIntensity:.3});bark.name='Weathered native timber';enhance(bark);
  function b(a,b,r0,r1){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);let g=new THREE.CylinderGeometry(r1,r0,d.length(),8,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());branches.push(g.index?g.toNonIndexed():g);}
  function leaf(c,a,L,W,colour){const dir=new THREE.Vector3(Math.cos(a),r(-.55,.42),Math.sin(a)).normalize(),lat=new THREE.Vector3(-Math.sin(a),r(-.22,.22),Math.cos(a)).normalize(),v=new THREE.Vector3(...c),tip=v.clone().addScaledVector(dir,L),m=v.clone().addScaledVector(dir,L*.48),l=m.clone().addScaledVector(lat,W*.5),rr=m.clone().addScaledVector(lat,-W*.5),ridge=m.clone().addScaledVector(up,W*.15),k=P.length/3;P.push(...v.toArray(),...l.toArray(),...tip.toArray(),...rr.toArray(),...ridge.toArray());I.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4);let color=new THREE.Color(colour);for(let j=0;j<5;j++){let q=color.clone().multiplyScalar(j===4?1.12:r(.83,1.07));C.push(q.r,q.g,q.b);}leafCount++;}
  function flower(c){let [x,y,z]=c;const color=new THREE.Color([0x9a2d24,0xbb3527,0xc9442f,0x8b2c25][Math.floor(rnd()*4)]);
   for(let j=0;j<12;j++){let a=r(0,2*Math.PI),rr=r(.012,.052)*scale,h=r(.017,.052)*scale,ww=.003*scale,k=F.length/3;F.push(x,y,z,x+Math.cos(a)*rr-ww,y+h,z+Math.sin(a)*rr,x+Math.cos(a)*rr+ww,y+h,z+Math.sin(a)*rr);FI.push(k,k+1,k+2);for(let i=0;i<3;i++)FC.push(color.r,color.g,color.b);}flowerCount++;}
  const point=(xx,y,zz)=>[x+xx*scale,base+y*scale,z+zz*scale];
  const root=point(0,-.12,0),fork=point(poh?.25:-.08,poh?1.55:2.15,poh?-.12:.06);b(root,point(-.1,.69,.04),.29*scale,.22*scale);b(point(-.1,.69,.04),fork,.22*scale,.16*scale);
  const arms=poh?7:5;
  for(let i=0;i<arms;i++){let a=i*6.28/arms+twist+r(-.28,.28),spread=poh?r(1.45,2.75):r(.83,1.45),height=poh?r(2.3,3.55):r(3.1,4.65),mid=point(Math.cos(a)*spread*.48,(poh?1.75:2.6)+r(-.16,.2),Math.sin(a)*spread*.48),end=point(Math.cos(a)*spread,height,Math.sin(a)*spread);
   b(fork,mid,.115*scale,.077*scale);b(mid,end,.077*scale,.036*scale);
   for(let j=0;j<7;j++){let aa=a+j*.78+r(-.44,.44),h=height+r(-.38,.62),sx=Math.cos(a)*spread+r(-.25,.25),sz=Math.sin(a)*spread+r(-.25,.25),branch=point(sx+Math.cos(aa)*r(.48,.96),h,sz+Math.sin(aa)*r(.48,.96));b(end,branch,.034*scale,.012*scale);
    // Several irregular leaf clusters per terminal twig; individual curved leaflets.
    for(let k=0;k<(poh?5:6);k++){let ab=aa+k*.77+r(-.35,.35),c=[branch[0]+Math.cos(ab)*r(.10,.48)*scale,branch[1]+r(-.22,.37)*scale,branch[2]+Math.sin(ab)*r(.10,.48)*scale];b(branch,c,.011*scale,.003*scale);
     const nn=poh?22:16;for(let n=0;n<nn;n++){let ad=r(0,6.28),rad=Math.sqrt(rnd())*(poh?.31:.25)*scale,cc=[c[0]+Math.cos(ad)*rad,c[1]+r(-.20,.22)*scale,c[2]+Math.sin(ad)*rad];
      if(poh){leaf(cc,ad,r(.057,.113)*scale,r(.026,.049)*scale,[0x3a5837,0x506947,0x637557,0x2c4d35][Math.floor(rnd()*4)]);if(n%9===0&&rnd()<.45)flower(cc);}
      else{for(let q=0;q<5;q++){let t=q*.022*scale,pp=[cc[0]+Math.cos(ad)*t,cc[1]+.008*q*scale,cc[2]+Math.sin(ad)*t];leaf(pp,ad+(q%2?1:-1)*.88,r(.022,.038)*scale,r(.010,.018)*scale,[0x71834b,0x4d6933,0x586c3f,0x83945c][Math.floor(rnd()*4)]);}}
     }
    }
   }
  }
  const bg=mergeGeometries(branches,false),bm=new THREE.Mesh(bg,bark);bm.castShadow=true;bm.receiveShadow=true;scene.add(bm);for(const g of branches)g.dispose();
  function mesh(pos,col,idx,rough){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:rough,envMapIntensity:.33}));m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  mesh(P,C,I,.84);if(F.length)mesh(F,FC,FI,.9);treeCount++;
 }return {treeCount,leafCount,flowerCount};
}
