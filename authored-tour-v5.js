import * as THREE from 'three';
const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)};
const TAU=Math.PI*2;
// Hand-authored low coastal flight, with an altitude envelope over the actual
// architecture and native canopy bounds. Detail passes stay low in open areas.
export function makeFlythrough(land,mobile,bounds=[]){
 const route=[
  // x, eye above ground, z; look x, y above ground, z
  [-42,14,7,-20,1,-20],[-51,3.8,-5,-57,.7,-14],[-57,3.2,-14,-62,.5,-23],
  [-60,3.4,-29,-61,.4,-36],[-56,4.3,-44,-43,.65,-54],[-48,3.5,-49,-43,.4,-57],
  [-42,4.5,-58,-40,.4,-66],[-36,6,-62,-18,.9,-55],[-25,8,-61,-15,1.2,-55],
  [-8,4.2,-59,-3,1.1,-51],[-7,3.0,-46,-3,.7,-49],[-5,3.6,-36,4,1.5,-43],
  [8,6,-29,18,1.5,-35],[23,7,-26,28,2.4,-30],[31,7,-19,23,1,-9],
  [34,3.3,-8,17,.6,-4],[20,3.1,1,6,.3,-6],[0,3.2,5,-19,.5,-10],
  [-24,7,9,-30,.6,-10]
 ];
 const ground=(x,z)=>Math.max(.05,land.H(x,z));
 const eye=new THREE.CatmullRomCurve3(route.map(([x,y,z])=>new THREE.Vector3(x,y+ground(x,z),z)),true,'centripetal',.44);
 const target=new THREE.CatmullRomCurve3(route.map((r)=>new THREE.Vector3(r[3],r[4]+ground(r[3],r[5]),r[5])),true,'centripetal',.40);
 eye.arcLengthDivisions=900;eye.updateArcLengths();
 const N=1200,raw=[],heights=[],distances=[0],positions=[],looks=[],speed=5.5;
 const obstacleTop=(x,z)=>{let top=ground(x,z)+2.8;for(const b of bounds){if(x>=b.min[0]-1.25&&x<=b.max[0]+1.25&&z>=b.min[2]-1.25&&z<=b.max[2]+1.25)top=Math.max(top,b.max[1]+1.45);}return top;};
 for(let i=0;i<N;i++){let u=i/N,t=eye.getUtoTmapping(u),p=eye.getPoint(t);positions.push(p);looks.push(target.getPoint(t));raw.push(Math.max(p.y,obstacleTop(p.x,p.z)));if(i)distances.push(distances.at(-1)+Math.hypot(p.x-positions[i-1].x,p.z-positions[i-1].z));}
 const horizontal=distances.at(-1)+Math.hypot(positions[0].x-positions.at(-1).x,positions[0].z-positions.at(-1).z);
 // A smooth, broad altitude envelope anticipates obstacles rather than popping
 // upward. The second pass smooths while keeping the conservative envelope.
 for(let i=0;i<N;i++){let h=raw[i];for(let j=0;j<N;j++){const d0=Math.abs(distances[j]-distances[i]),d=Math.min(d0,horizontal-d0);if(d<34)h=Math.max(h,raw[j]-.042*d*d);}heights.push(h);}
 const filtered=heights.map((h,i)=>{let v=0,n=0;for(let k=-8;k<=8;k++){v+=heights[(i+k+N)%N];n++;}return Math.max(raw[i],v/n+.18);});
 for(let i=0;i<N;i++)positions[i].y=filtered[i];
 const arc=[0];for(let i=1;i<=N;i++)arc.push(arc.at(-1)+positions[i%N].distanceTo(positions[i-1]));
 const length=arc.at(-1),duration=length/speed;
 function sample(d){d=((d%length)+length)%length;let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(arc[m]<=d)lo=m;else hi=m;}const a=(d-arc[lo])/Math.max(.00001,arc[lo+1]-arc[lo]);return {position:positions[lo].clone().lerp(positions[(lo+1)%N],a),feature:looks[lo].clone().lerp(looks[(lo+1)%N],a)};}
 // The camera moves through the scene like a bird, looking along its own
 // trajectory, with short glances towards nearby features in front and to
 // either side. A broad forward look-ahead anticipates upcoming turns.
 function pose(u){const d=((u%1+1)%1)*length,{position:p,feature}=sample(d),ahead=sample(d+8.5).position,behind=sample(d-4.5).position;
   const travel=ahead.clone().sub(p);travel.y=0;travel.normalize();
   const facing=travel.clone(),poi=feature.clone().sub(p);poi.y=0;const poiDistance=poi.length();if(poiDistance>.4){poi.normalize();const dot=travel.dot(poi);
     // A detail glance is only allowed within the forward hemisphere.
     const weight=.58*THREE.MathUtils.smoothstep(dot,-.08,.8)*THREE.MathUtils.smoothstep(25-poiDistance,0,15);facing.lerp(poi,weight).normalize();}
   const viewDist=8.0,baseY=ground(p.x+facing.x*viewDist,p.z+facing.z*viewDist);
   const featureY=feature.y;const pitchY=Math.min(p.y-.18,Math.max(baseY+.6,p.y-Math.min(4.4,Math.max(1.0,(p.y-baseY)*.48))));
   const look=new THREE.Vector3(p.x+facing.x*viewDist,pitchY,p.z+facing.z*viewDist);
   const pre=p.clone().sub(behind);pre.y=0;pre.normalize();const turn=pre.x*travel.z-pre.z*travel.x;const bank=THREE.MathUtils.clamp(turn*.14,-.09,.09);
   return {position:p,target:look,bank};}
 let intro=null,last=-1,offset=0;
 function reset(){intro=null;last=-1;}
 function update(camera,controls,seconds){
  if(!intro||seconds<last){let best=Infinity,at=0;for(let k=0;k<160;k++){const u=k/160,q=pose(u).position,d=q.distanceToSquared(camera.position);if(d<best){best=d;at=u}}offset=at;const end=pose(offset);intro={start:camera.position.clone(),look:controls.target.clone(),end,duration:4.2};}
  last=seconds;let p,q,bank=0;
  if(seconds<intro.duration){const t=seconds/intro.duration,a=smooth(t),clear=Math.max(intro.start.y,intro.end.position.y,...bounds.map(b=>b.max[1]+3),14);q=intro.look.clone().lerp(intro.end.target,a);
   if(t<.30){p=intro.start.clone();p.y=THREE.MathUtils.lerp(p.y,clear,smooth(t/.30));}
   else if(t<.70){p=intro.start.clone().lerp(intro.end.position,smooth((t-.30)/.40));p.y=clear;}
   else{p=intro.end.position.clone();p.y=THREE.MathUtils.lerp(clear,p.y,smooth((t-.70)/.30));}
  }else{const v=pose(offset+(seconds-intro.duration)/duration);p=v.position;q=v.target;bank=v.bank;}
  camera.position.copy(p);controls.target.copy(q);camera.fov=mobile?55:48;camera.updateProjectionMatrix();controls.update();camera.rotateZ(bank);
 }
 let min=Infinity,max=0,low=0,clear=Infinity,minForwardDot=1;for(let j=0;j<2400;j++){const v=pose(j/2400),p=v.position,h=p.y-ground(p.x,p.z),next=sample(j/2400*length+8.5).position,dir=next.sub(p),gaze=v.target.clone().sub(p);dir.y=gaze.y=0;minForwardDot=Math.min(minForwardDot,dir.normalize().dot(gaze.normalize()));min=Math.min(min,h);max=Math.max(max,h);if(h<7)low++;clear=Math.min(clear,p.y-obstacleTop(p.x,p.z));}
 return {update,reset,pose,duration,qa:{closedLoop:true,metres:+length.toFixed(1),seconds:+duration.toFixed(1),speedMetresPerSecond:speed,minGroundClearanceMetres:+min.toFixed(2),maxGroundClearanceMetres:+max.toFixed(2),percentBelow7m:+(low/24).toFixed(1),minGuardMargin:+clear.toFixed(2),minForwardDot:+minForwardDot.toFixed(3),obstacleBounds:bounds.length,waypoints:route.length}};
}
// A quiet orbit around a selected feature. Controlled slow arcs at eye-level
// keep the camera away from nearby buildings; the overhead view rotates fully.
export function makeFeatureOrbit(index,camera,controls,land,mobile){
 const target=controls.target.clone(),start=camera.position.clone(),offset=start.clone().sub(target);
 const overview=index===2;let R=Math.hypot(offset.x,offset.z),az=Math.atan2(offset.z,offset.x);
 if(overview&&R<2){R=9;az=Math.PI/2;}
 const minEye=index===4?3.5:index===5?2.8:index===0||index===6?2.3:3.25;
 const sector=[.43,.38,Math.PI,.38,.52,.44,.40][index]||.45;
 function update(seconds){
  const a=overview?az+seconds*.025:az+sector*Math.sin(seconds*.035),p=new THREE.Vector3(target.x+Math.cos(a)*R,start.y,target.z+Math.sin(a)*R);
  if(!overview)p.y=Math.max(start.y,land.H(p.x,p.z)+minEye);
  const blend=smooth(seconds/3);camera.position.copy(start).lerp(p,blend);controls.target.copy(target);controls.update();
 }
 return {update,index,qa:{index,fullOrbit:overview,radius:+R.toFixed(2)}};
}
