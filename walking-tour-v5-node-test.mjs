import * as THREE from './vendor/build/three.module.js';
// A continuous, arc-length paced pedestrian loop. Route coordinates follow
// authored approach/courtyard tracks, both gateway openings and the open
// margin beside the gardens. Collision checks use the original structure/
 // fence plans plus v3/v4 work areas and the optional live native asset layout.
export function makeWalkingTour(land,mobile,layout=null){
 const P=(x,z)=>new THREE.Vector2(x,z),D=(a,b)=>a.distanceTo(b);
 const boxes=[],circles=[],walls=[];
 const box=(name,x,z,w,L,a=0)=>boxes.push({name,x,z,hx:w/2,hz:L/2,a});
 const circle=(name,x,z,r)=>circles.push({name,x,z,r});
 const line=(name,a,b,r)=>walls.push({name,a:P(...a),b:P(...b),r});
 const roofFrames=[[-19,-39,3.45,5.5,.25], [17,-35,4.8,8.3,-.17],[28,-52,3.3,5,-2.29],[-16,-55,3.85,6.1,-2.87],[3,-57,4.25,6.8,-2.65],[3.6,-43,2.1,3.05,-.07],[-3,-51,2.2,3.1,-.3],[-22,-29,3.05,4.25,-.18],[7,-31,2.7,3.85,.34],[21,-51,3.1,4.05,-.44]];
 roofFrames.push(...[[-12,-31,3.473,5.502,0.53],[-9.5,-40,2.54,4.05,-0.74],[-24,-47,3.171,5.024,-1.18],[-13,-48,2.697,4.3,0.7],[-10,-60,3.246,5.143,-0.38],[1,-29,2.76,4.4,-0.2],[10.5,-39,3.171,5.024,0.77],[23.7,-42,2.603,4.15,-2.28],[31,-39,3.133,4.964,0.58],[17.5,-59,2.729,4.35,-2.46],[12.1,-49,3.095,4.904,-0.65]]);
 roofFrames.forEach(([x,z,w,L,a],i)=>box('roof '+i,x,z,w+.90,L+1.02,a));
 // Raised pataka has an access ladder extending toward the front.
 box('pataka ladder',3.6,-41.0,1.0,2.3,-.07);
 box('pourewa and ladder',28.5,-30.9,2.7,4.3);
 const fence=[[[-29,-25],[-16,-21],[-10.3,-22.2]],[[-6.6,-22.6],[-2,-23],[15,-21],[31,-24],[40,-35],[37,-50],[27,-62],[13.5,-65.5]],[[9.5,-66.6],[8,-67],[-10,-65],[-25,-57],[-33,-43],[-29,-25]]];
 for(let set of fence)for(let i=0;i<set.length-1;i++)line('palisade',set[i],set[i+1],.28);
 for(const [x,z] of [[-11.05,-23.1],[-5.85,-23.4],[10.4,-62.7],[-27,-29]])circle('structural pole',x,z,.29);
 // v3 garden fences and cultivated surfaces, original rear crops.
 box('new garden',-44.4,-54.0,14.2,14.6,.0);
 box('rear cultivation',-54.3,-73.8,13.0,19.2);
 box('V4 mara north',-43.5,-42.65,13.7,6.1);box('V4 mara south',-39.2,-69.9,9.4,7.8);
 box('drying rack',-19,-14,3.1,5.0,.12);box('fish rack',-18.1,-13.2,2.85,1.4);
 const shoreAt=x=>land.shoreAt?land.shoreAt(x):0;
 box('west waka',-29,-shoreAt(-29)-4.8,10.1,2.0,.24);box('east waka',36,-shoreAt(36)-6.2,7.2,2.0,-.15);
 box('net frame',-37.2,-8.6,3.7,2.0);
 box('shore work goods',-34.9,-11.2,3.8,3.6);
 box('midden',-35.8,-18.5,3.8,2.9);
 for(const [x,z,r] of [[-6,-46,1.8],[14,-44,1.6],[-11,-47,1.1],[-8.7,-54,1.0],[-6.6,-54.5,1.0],[-15.6,-36.6,1.5],[-22.8,-41,1.4],[13.9,-43,1.1],[4.4,-50.5,1.05],[-7.8,-47.5,1.12],[-3.7,-49.2,1.12],[-20.8,-15.9,1.3],[-22.1,-16.1,1.0],[5,-55,.9],[-12,-58,1.3],[-26,-49,1.2],[25.8,-41.6,1.0],[22.2,-29.8,1.15]])circle('working goods',x,z,r);
 for(const [x,z] of [[-44,-35],[47,-46],[-42,-80],[-54,-60],[41,-68],[-27,-74]])circle('hero tree trunk',x,z,1.45);
 for(const [x,z] of [[-39,-55],[-37,-29],[-43,-74],[-32,-21],[-35,-34],[35,-61],[-43,-35],[-50,-58],[-53,-78],[-38,-91]])circle('V4 native tree',x,z,1.20);
 if(layout?.assets)for(const [key,set] of Object.entries(layout.assets)){
  if(!/kanuka|karamu|mahoe|mamaku|rimu|totara|kahikatea|pohutukawa|kowhai/.test(key))continue;
  for(const a of set.instances||[]){const [x,,z]=a.position;if(x<-62||x>43||z<-85||z>-6)continue;let s=Math.max(...(a.scale||[1,1,1]));circle('native woody plant',x,z,Math.min(.95,Math.max(.23,s*.48)));}
 }
 box('V5 garden',-43,-54,14.3,24.2);
 for(const [x,z,r] of [[-37,-42,1.1],[-40,-64,1.2],[43,-60,1.1],[-15,-78,1.1],[-56,-32,.7],[-58,-64,.7],[49,-50,.7],[-27,-70,.7],[-13,-18,.6],[-32,-48,1.55],[42,-45,1.7],[-49,-77,1.55],[12,-74,1.7],[32,-68,.85],[-24,-77,.85],[-37,-29,1.05],[38,-27,.95],[-55,-20,1.1],[-13,-73,1.1],[28,-75,1],[-29.8,-37.2,1.4],[-45,-20,1.2],[44,-18,1.2],[57,-57,1.2],[-43,-68,1.0],[-26,-80,1.2],[43,-74,1.2],[-53,-19,.9],[46,-24,.9],[-40,-20,1.0]])circle('V5 native tree or shrub',x,z,r);
 if(layout?.forest)for(const [key,x,v,s] of layout.forest){if(x<-63||x>48||v<16||v>88)continue;let r=/karamu|taupata/.test(key)?1.02*s:.52*s;circle('authored native woodland',x,-v,r);}
 for(const [x,z,r] of [[-13.9,-34.3,0.29900000000000004],[-14.8,-32.6,0.44849999999999995],[-10.6,-34.4,0.46799999999999997],[-11.4,-36.1,0.42900000000000005],[-25.1,-44.5,0.46149999999999997],[-25.8,-44.3,0.312],[-19.3,-48.5,0.481],[-20.1,-47.9,0.559],[-11.9,-57,0.41600000000000004],[-14.2,-60.2,0.828],[-9.6,-56.7,0.481],[3.8,-31.7,0.49400000000000005],[2.6,-34.4,0.29250000000000004],[11.6,-36.4,0.559],[13.8,-39.4,0.46799999999999997],[12.6,-42.6,0.46149999999999997],[25.7,-43.6,0.312],[25.8,-40.8,0.533],[32.3,-45.9,0.7705],[30,-43.9,0.4745],[19.6,-56.1,0.44849999999999995],[18.8,-55.9,0.481],[14.9,-48.5,0.2795],[14,-50.4,0.45499999999999996],[-23.1,-10.1,0.5525],[-20.4,-10.7,0.481],[-31.9,-6.6,1.333],[-13.5,-8.7,2.7359999999999998],[-15.9,-12.4,0.5005000000000001],[-9.8,-15.8,1.2160000000000002]])circle('new working goods',x,z,r);
 const margin=.48,obstacle=(p)=>{
  let best={distance:Infinity,name:''};const test=(d,name)=>{if(d<best.distance)best={distance:d,name};};
  for(const o of boxes){const x=p.x-o.x,z=p.y-o.z,c=Math.cos(o.a),s=Math.sin(o.a),u=Math.abs(x*c+z*s)-o.hx,v=Math.abs(-x*s+z*c)-o.hz;test(Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(Math.max(u,v),0),o.name);}
  for(const o of circles)test(Math.hypot(p.x-o.x,p.y-o.z)-o.r,o.name);
  for(const o of walls){const dx=o.b.x-o.a.x,dz=o.b.y-o.a.y,t=THREE.MathUtils.clamp(((p.x-o.a.x)*dx+(p.y-o.a.y)*dz)/(dx*dx+dz*dz),0,1);test(Math.hypot(p.x-o.a.x-dx*t,p.y-o.a.y-dz*t)-o.r,o.name);}
  if(land.creekX&&land.creekWidth)test(Math.abs(p.x-land.creekX(-p.y))-land.creekWidth(-p.y),'stream bank');
  if(land.shoreAt)test(-p.y-land.shoreAt(p.x),'waterline');
  return best;
 };
 const safe=p=>obstacle(p).distance>=margin;
 function safeLine(a,b){const n=Math.max(1,Math.ceil(D(a,b)/.20));for(let i=0;i<=n;i++)if(!safe(a.clone().lerp(b,i/n)))return false;return true;}
 // Deliberately choose the open ends of the north and south gateways rather
 // than shortcutting diagonally across the palisade or the garden beds.
 const landmarks=[
 [-49,-14,-60,-14],[-40,-15,-29,-10],[-30,-16.9,-25,-13],[-24,-19,-19,-14],[-14,-19,-8.5,-22],[-8.5,-21,-8.4,-29],[-8.35,-25.1,-7,-33],
 [-7,-30,-19,-39],[-4,-37,3.6,-43],[-1,-39,3.6,-43],[-.8,-46,3.6,-43],[1.0,-51,5,-57],[7.6,-53,15,-48],[9.8,-59,3,-57],[11.7,-64.4,11.7,-68],[11.65,-67.0,8,-70],[10,-70,-12,-68],[-5,-69,-16,-55],[-18,-69,-25,-61],[-31,-64,-42,-57],[-35.1,-61.7,-48,-54],[-35.4,-54.4,-43,-53],[-36.5,-46.2,-45,-51],[-37.7,-38.2,-44,-35],[-39,-29,-30,-28],[-40,-23,-26,-18],[-48,-18,-60,-18]
 ];
 const desired=landmarks.map(([x,z])=>P(x,z));
 function moveToSafe(p){if(safe(p))return p;for(let r=.25;r<4;r+=.25){for(let i=0;i<32;i++){let a=i*Math.PI/16,q=P(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);if(safe(q))return q;}}throw Error('No safe pedestrian waypoint near '+p.toArray());}
 // Bounded local A-star fallback only for segments that intersect a known
 // obstacle. Grid cells use the same continuous clearance predicate as final QA.
 function detour(a,b){
  if(safeLine(a,b))return [a,b];
  const step=.42,pad=6,x0=Math.min(a.x,b.x)-pad,z0=Math.min(a.y,b.y)-pad,nx=Math.ceil((Math.abs(a.x-b.x)+2*pad)/step)+1,nz=Math.ceil((Math.abs(a.y-b.y)+2*pad)/step)+1;
  const pt=(i,j)=>P(x0+i*step,z0+j*step),key=(i,j)=>j*nx+i;
  const near=(p)=>{let best=null,dd=Infinity;for(let j=Math.max(0,Math.round((p.y-z0)/step)-3);j<Math.min(nz,Math.round((p.y-z0)/step)+4);j++)for(let i=Math.max(0,Math.round((p.x-x0)/step)-3);i<Math.min(nx,Math.round((p.x-x0)/step)+4);i++){let q=pt(i,j),d=D(q,p);if(d<dd&&safeLine(p,q)){best=key(i,j);dd=d;}}return best;};
  const start=near(a),goal=near(b);if(start===null||goal===null)throw Error('No clear local connection');
  const g=new Map([[start,0]]),parent=new Map(),open=[start],closed=new Set(),coord=k=>pt(k%nx,Math.floor(k/nx)),goalP=coord(goal),valid=new Map();
  function isValid(k){if(!valid.has(k))valid.set(k,safe(coord(k)));return valid.get(k);}
  while(open.length){let bi=0,score=Infinity;for(let i=0;i<open.length;i++){let k=open[i],f=g.get(k)+D(coord(k),goalP);if(f<score){bi=i;score=f;}}
   let k=open.splice(bi,1)[0];if(closed.has(k))continue;if(k===goal){let result=[b];while(k!==start){result.push(coord(k));k=parent.get(k);}result.push(coord(start),a);result.reverse();let compact=[result[0]];for(let i=1;i<result.length;){let j=result.length-1;while(j>i&&!safeLine(compact.at(-1),result[j]))j--;compact.push(result[j]);i=j+1;}return compact;}
   closed.add(k);let i=k%nx,j=Math.floor(k/nx),p=coord(k);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let ii=i+dx,jj=j+dz;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;let kk=key(ii,jj);if(closed.has(kk)||!isValid(kk)||!safeLine(p,coord(kk)))continue;let q=coord(kk),cost=g.get(k)+D(p,q)*(1+.10*Math.max(0,1.2-obstacle(q).distance));if(cost<(g.get(kk)??Infinity)){g.set(kk,cost);parent.set(kk,k);open.push(kk);}}
  }
  throw Error('No safe walking path: '+a.toArray()+' to '+b.toArray());
 }
 let route=[],detours=0,adjusted=0;const nodePoints=desired.map(p=>{let q=moveToSafe(p);if(D(p,q)>.01)adjusted++;return q;});
 for(let i=0;i<nodePoints.length;i++){const seg=detour(nodePoints[i],nodePoints[(i+1)%nodePoints.length]);if(seg.length>2)detours++;route.push(...seg.slice(0,-1));}
 // Rounded corners replace sharp polyline turns only when the sampled curve
 // is clear; short straight portions are resampled at constant spatial spacing.
 let smooth=[];const push=p=>{if(!smooth.length||D(smooth.at(-1),p)>.001)smooth.push(p);};
 for(let i=0;i<route.length;i++){let a=route[(i+route.length-1)%route.length],b=route[i],c=route[(i+1)%route.length],r=Math.min(.85,D(a,b)*.30,D(b,c)*.30),A=b.clone().lerp(a,r/Math.max(.001,D(a,b))),C=b.clone().lerp(c,r/Math.max(.001,D(b,c)));
  let curve=[];for(let j=0;j<=10;j++){let t=j/10;curve.push(A.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(C,t*t));}
  if(curve.every(safe)&&curve.every((p,j)=>j===0||safeLine(curve[j-1],p)))curve.forEach(push);else push(b);
 }
 smooth.push(smooth[0].clone());let samples=[],cum=[0],minClear=Infinity,nearest='';for(let i=0;i<smooth.length-1;i++){let a=smooth[i],b=smooth[i+1],n=Math.max(1,Math.ceil(D(a,b)/.16));for(let j=0;j<n;j++){let q=a.clone().lerp(b,j/n),o=obstacle(q);if(o.distance<minClear){minClear=o.distance;nearest=o.name;}if(o.distance<margin-.001)throw Error('Tour clearance failed at '+q.toArray()+': '+o.name);if(samples.length)cum.push(cum.at(-1)+D(samples.at(-1),q));samples.push(q);}}
 samples.push(samples[0].clone());cum.push(cum.at(-1)+D(samples.at(-2),samples.at(-1)));const total=cum.at(-1),speed=mobile?.75:.83,duration=total/speed;
 function pointAt(d){d=(d%total+total)%total;let lo=0,hi=cum.length-1;while(hi-lo>1){const k=(lo+hi)>>1;if(cum[k]<=d)lo=k;else hi=k;}return samples[lo].clone().lerp(samples[hi],(d-cum[lo])/Math.max(.0001,cum[hi]-cum[lo]));}
 // Smooth the ground-following height independently from horizontal motion,
 // retaining constant eye height and avoiding jumps across terrain triangles.
 function pose(d){let q=pointAt(d),next=pointAt(d+3.1),prev=pointAt(d-2.1),dir=next.clone().sub(prev).normalize(),y=0;for(const off of [-.6,-.3,0,.3,.6]){let p=pointAt(d+off);y+=land.H(p.x,p.y)/5;}
  const eye=y+1.70;let view=q.clone().addScaledVector(dir,7.8);
  // Bias gaze to nearby authored points of interest except at gateways.
  let influence=P(0,0),sum=0,gateFade=1;
  for(let i=0;i<nodePoints.length;i++){let distance=D(nodePoints[i],q),t=THREE.MathUtils.clamp(1-distance/9,0,1),w=t*t*(3-2*t);if([5,6,14,15].includes(i)){gateFade=Math.min(gateFade,1-w);continue;}if(w<=0)continue;let heading=P(landmarks[i][2],landmarks[i][3]).sub(q).normalize();influence.addScaledVector(heading,w);sum+=w;}
  if(sum>0){let weight=.32*gateFade*Math.min(1,sum);dir.multiplyScalar(1-weight).addScaledVector(influence.multiplyScalar(1/sum),weight).normalize();view=q.clone().addScaledVector(dir,7.8);}
  return {position:new THREE.Vector3(q.x,eye,q.y),target:new THREE.Vector3(view.x,eye-.12,view.y)};}
 const qa={routeSamples:samples.length,routeMetres:+total.toFixed(2),minClearanceMetres:+minClear.toFixed(3),nearestObstacle:nearest,adjustedWaypoints:adjusted,detourSegments:detours,obstacleBoxes:boxes.length,obstacleCircles:circles.length,fenceSegments:walls.length,closedLoop:true,clearancePassed:true};
 let start=null,lastTime=-1,offset=0;const mix=(a,b,t)=>a.clone().lerp(b,t),ease=t=>t*t*(3-2*t);
 function update(camera,controls,seconds){
  if(start===null||seconds<lastTime){let near=0,dist=Infinity;for(let i=0;i<samples.length;i++){let d=Math.hypot(samples[i].x-camera.position.x,samples[i].y-camera.position.z);if(d<dist){near=i;dist=d;}}offset=cum[near]||0;const end=pose(offset),current=camera.position.clone(),currentTarget=controls.target.clone(),direct=safeLine(P(current.x,current.z),P(end.position.x,end.position.z))&&Math.abs(current.y-end.position.y)<3;start={current,currentTarget,end,duration:direct?Math.max(1.4,Math.min(4,dist/.9)):5.5,direct};}
  lastTime=seconds;let pp,tt;
  if(seconds<start.duration){let t=seconds/start.duration;if(start.direct){let a=ease(t);pp=mix(start.current,start.end.position,a);tt=mix(start.currentTarget,start.end.target,a);}else{
   // From aerial/obstructed free view, rise clear of all roofs, traverse
   // above the settlement, lower vertically onto a verified route point.
   const top=Math.max(start.current.y,start.end.position.y)+9;
   if(t<.27){let a=ease(t/.27);pp=start.current.clone();pp.y=THREE.MathUtils.lerp(start.current.y,top,a);}else if(t<.68){let a=ease((t-.27)/.41);pp=mix(start.current,start.end.position,a);pp.y=top;}else{pp=start.end.position.clone();pp.y=THREE.MathUtils.lerp(top,start.end.position.y,ease((t-.68)/.32));}tt=mix(start.currentTarget,start.end.target,ease(t));}
  }else{const p=pose(offset+(seconds-start.duration)*speed);pp=p.position;tt=p.target;}
  camera.position.copy(pp);controls.target.copy(tt);camera.fov=mobile?52:48;camera.updateProjectionMatrix();controls.update();
 }
 return {update,duration,qa,pointAt,poseAt:pose,canMove:(a,b)=>{const A=P(a.x,a.z),B=P(b.x,b.z);return safeLine(A,B)||(!safe(A)&&obstacle(B).distance>obstacle(A).distance);}};
}


