import * as THREE from 'three';
// These surfaces follow the six already-authored roof frames; thick, weathered
// hand-laid reed covering hides the coarse under-roof and exposed construction.
export async function refineRoofs(scene,land,mobile){
 const loader=new THREE.TextureLoader();
 const [diff,norm,rough]=await Promise.all(['roof-albedo.jpg','roof-normal.jpg','roof-rough.jpg'].map(x=>loader.loadAsync(x)));
 diff.colorSpace=THREE.SRGBColorSpace;for(const t of [diff,norm,rough]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=mobile?4:8;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;}
 const mat=new THREE.MeshStandardMaterial({map:diff,normalMap:norm,normalScale:new THREE.Vector2(.49,.49),roughnessMap:rough,roughness:.94,metalness:0,side:THREE.DoubleSide,envMapIntensity:.35,color:0xbca886});
 const edgeMat=mat.clone();edgeMat.color.set(0xcbb890);edgeMat.normalMap=null;edgeMat.roughness=1;edgeMat.envMapIntensity=.65;edgeMat.emissive.set(0x392e1e);edgeMat.emissiveIntensity=.26;
 const data=[[-19,39,3.45,5.5,.91,1.93,-.25,0],[17,35,4.8,8.3,1.22,2.78,.17,2],[28,52,3.3,5.0,.86,1.88,2.29,0],[-16,55,3.85,6.1,1.,2.12,2.87,1],[3,57,4.25,6.8,1.20,2.52,2.65,1],[3.6,43,2.1,3.05,2.56,3.37,.07,3],[-3,51,2.2,3.1,1.45,2.0,.3,4],[-22,29,3.05,4.25,.68,1.62,.18,5],[7,31,2.7,3.85,.64,1.48,-.34,5],[21,51,3.1,4.05,.75,1.67,.44,5]];
 let seed=99043;let rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let covered=0,fibres=0;
 for(const [u,v,w,L,eave,ridge,a,style] of data){
  const y=land.H(u,-v),hx=w/2,hy=L/2,lip=style===3?.24:style===4?.16:style===5?.31:.24+style*.055,over=style===3?.24:style===4?.11:style===5?.41:.24+.11*(style%2);
  function f(x,z,h){return [u+x*Math.cos(a)-z*Math.sin(a),y+h,-(v+x*Math.sin(a)+z*Math.cos(a))];}
  for(let side of [-1,1]){
   const pp=[],uv=[],ix=[],nn=Math.ceil((L+2*over)/.07),rr=32;
   function surface(t,s){const xx=side*(hx+lip)*(1-t);let h=eave+(ridge-eave)*t+.13;
    if(style<3)h+=.06*Math.sin(t*Math.PI)+.035*Math.sin(s*1.16+style)*Math.sin(t*Math.PI)+.024*Math.sin(s*2.03+side);
    // A slight sag, varying ridge depth and individual weathered reed layers.
    h+=.021*Math.sin(s*3.72+side)*Math.sin(t*Math.PI)+.013*Math.sin(s*7.4+t*21.3)+.006*Math.sin(s*22.3+t*47.);
    if(t<.07)h-=.035*(1-t/.07);
    return f(xx,s,h);
   }
   for(let j=0;j<=nn;j++){let s=-hy-over+(L+2*over)*j/nn;for(let i=0;i<=rr;i++){let t=i/rr;pp.push(...surface(t,s));uv.push((s+.19*style)/1.4, t*Math.hypot(hx+lip,ridge-eave)/1.45);}}
   for(let j=0;j<nn;j++)for(let i=0;i<rr;i++){let k=j*(rr+1)+i;ix.push(k,k+1,k+rr+1,k+1,k+rr+2,k+rr+1);}
   // Entire roof edge has an irregular cross section, rather than a paper-thin plane.
   let eP=[],eUv=[],eI=[];
   for(let j=0;j<=nn;j++){let s=-hy-over+(L+2*over)*j/nn,top=surface(0,s),bottom=f(side*(hx+lip)*(.99+.015*Math.sin(s*8.2)),s,eave-.13+.025*Math.sin(s*5.4)+.017*Math.sin(s*13.7));eP.push(...top,...bottom);eUv.push(s/1.1,0,s/1.1,.16);if(j<nn)eI.push(2*j,2*j+1,2*j+2,2*j+1,2*j+3,2*j+2);}
   function mesh(p,uv,i,m){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(i);g.computeVertexNormals();const q=new THREE.Mesh(g,m);q.castShadow=true;q.receiveShadow=true;scene.add(q);}
   mesh(pp,uv,ix,mat);mesh(eP,eUv,eI,edgeMat);
   // Thousands of short, tapered broken ends: silhouette detail at the eave, not a repetitive pattern across the roof.
   let pos=[],col=[],ind=[];const color=new THREE.Color();
   for(let j=0;j<nn*3;j++){let s=-hy-over+rand()*(L+2*over),t=rand()*.085,top=surface(t,s),len=.045+rand()*.13,x=side*(hx+lip)+side*len*(.25+rand()*.65),tip=f(x,s+(rand()-.5)*.045,eave-.07-rand()*.11);
    let ww=.0035+rand()*.006,k=pos.length/3;const sidev=[-Math.sin(a)*ww,0,-Math.cos(a)*ww];pos.push(top[0]-sidev[0],top[1],top[2]-sidev[2],top[0]+sidev[0],top[1],top[2]+sidev[2],...tip);
    color.set([0x8c7752,0x9c8356,0x665a40,0xb09b70][Math.floor(rand()*4)]).multiplyScalar(.81+rand()*.31);for(let z=0;z<3;z++)col.push(color.r,color.g,color.b);ind.push(k,k+1,k+2);fibres++;}
   let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,envMapIntensity:.21}));m.castShadow=true;m.receiveShadow=true;scene.add(m);
  }covered++;
 }return {covered,fibres};
}
