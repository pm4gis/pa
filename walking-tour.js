import * as THREE from 'three';
export function makeWalkingTour(land,mobile){
 // An endless route along the visible tracks, through both open gateways, around the
 // māra and back beside the stream. All points remain within the same settlement.
 const nodes=[
  {p:[-40,-12],look:[-19,-17]},{p:[-28,-11],look:[-20,-14]},{p:[-16,-14],look:[-8.5,-22]},
  {p:[-8.45,-19.4],look:[-8.45,-29]},{p:[-8.4,-25.5],look:[-5,-38]},{p:[-5.8,-32.5],look:[3.6,-43]},
  {p:[-9.2,-40.2],look:[-6,-46]},{p:[-10.6,-47.7],look:[-3,-51]},{p:[-9.6,-57.8],look:[-16,-55]},
  {p:[2.5,-63.4],look:[11.5,-66]},{p:[11.5,-66.9],look:[10,-73]},{p:[3,-72.5],look:[-24,-71]},
  {p:[-17,-70.3],look:[-30,-61]},{p:[-31,-63.2],look:[-44,-54]},{p:[-38,-61.5],look:[-45,-53]},
  {p:[-43.2,-62.2],look:[-44.5,-54]},{p:[-51.9,-61],look:[-61,-46]},{p:[-55,-48.8],look:[-62,-33]},
  {p:[-53.7,-31.4],look:[-61,-18]},{p:[-52.2,-17.1],look:[-60,-8]},{p:[-44,-10.8],look:[-28,-12]}
 ];
 const pv=nodes.map(n=>new THREE.Vector3(n.p[0],0,n.p[1])),lv=nodes.map(n=>new THREE.Vector3(n.look[0],0,n.look[1]));
 const path=new THREE.CatmullRomCurve3(pv,true,'catmullrom',.13),look=new THREE.CatmullRomCurve3(lv,true,'catmullrom',.16);
 const dur=[],cum=[0];for(let i=0;i<nodes.length;i++){const a=pv[i],b=pv[(i+1)%nodes.length];const secs=Math.max(4.0,a.distanceTo(b)/.72);dur.push(secs);cum.push(cum.at(-1)+secs);}
 const pp=new THREE.Vector3(),tt=new THREE.Vector3();function update(camera,controls,seconds){let t=seconds%cum.at(-1),i=0;while(i<dur.length-1&&t>=cum[i+1])i++;
  const f=(t-cum[i])/dur[i],soft=f*.80+f*f*(3-2*f)*.20,u=(i+soft)/nodes.length;
  path.getPoint(u,pp);look.getPoint(u,tt);const eye=land.H(pp.x,pp.z)+1.72;pp.y=eye;tt.y=Math.min(eye+.12,land.H(tt.x,tt.z)+1.37);
  // A little extra clearance at the actual gateway rather than crossing fencing.
  camera.position.copy(pp);controls.target.copy(tt);camera.fov=mobile?52:48;camera.updateProjectionMatrix();controls.update();
 }
 return {update,duration:cum.at(-1)};
}
