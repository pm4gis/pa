/* Spatial environmental sound, v4.
 Existing recordings (shore.ogg, forest-birds.ogg, fire.ogg) retain the original exhibit's credits/licence.
 Creek: original, non-musical procedural turbulence, synthesized locally by Web Audio.
 No added recordings, music, human speech or invented animal recordings. */
export function makeAmbience(camera,land,button){
 let context=null,master=null,active=false,starting=false,loaded=false,disposed=false,last=0,sources=[],intent=true,gestureAttached=false;
 const KEY='pa-v5.1-ambience',clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 try{if(localStorage.getItem(KEY)==='off')intent=false;}catch{}
 const test={results:[],durations:[],mix:{},intent,active:false,state:'idle',starts:0};window.__PA_AUDIO_TEST=test;
 function renderState(){
  if(!button)return;button.disabled=false;button.setAttribute('aria-pressed',intent?'true':'false');button.dataset.soundState=active?'playing':starting?'loading':intent?'ready':'muted';
  if(active){button.innerHTML='<span>Oro whakakā</span><small>Sound on</small>';button.title='Mute environmental sound';button.setAttribute('aria-label','Mute environmental sound');}
  else if(starting){button.innerHTML='<span>Oro whakakā</span><small>Starting sound…</small>';button.title='Mute environmental sound';button.setAttribute('aria-label','Mute environmental sound');}
  else if(intent){button.innerHTML='<span>Oro whakakā</span><small>Sound on</small>';button.title='Sound enabled; begins on interaction';button.setAttribute('aria-label','Environmental sound enabled');}
  else{button.innerHTML='<span>Oro whakaweto</span><small>Sound off</small>';button.title='Enable environmental sound';button.setAttribute('aria-label','Enable environmental sound');}
  Object.assign(test,{intent,active,state:context?.state||'idle'});
 }
 function persist(){try{localStorage.setItem(KEY,intent?'on':'off');}catch{}}
 function graph(){
  if(context)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  try{context=new AC({latencyHint:'playback'});master=context.createGain();master.gain.value=0;
   const limiter=context.createDynamicsCompressor();limiter.threshold.value=-17;limiter.knee.value=15;limiter.ratio.value=5;limiter.attack.value=.025;limiter.release.value=.36;master.connect(limiter);limiter.connect(context.destination);
   context.addEventListener('statechange',()=>{if(disposed)return;if(context.state==='running'&&intent){void start();}else if(context.state!=='running'){active=false;renderState();if(intent)attachGesture();}});
   return true;
  }catch(e){console.warn('Ambience is unavailable',e);return false;}
 }
 // Crossfade the end into the opening so the loop position is not an audible recurring cut.
 function seamless(data){
  const overlap=Math.min(Math.floor(data.sampleRate*.85),Math.floor(data.length/6)),length=data.length-overlap;
  if(overlap<64)return data;const out=context.createBuffer(data.numberOfChannels,length,data.sampleRate);
  for(let c=0;c<data.numberOfChannels;c++){const a=data.getChannelData(c),b=out.getChannelData(c);for(let i=0;i<overlap;i++){const t=i/(overlap-1),s=t*t*(3-2*t);b[i]=a[length+i]*(1-s)+a[i]*s;}for(let i=overlap;i<length;i++)b[i]=a[i];}return out;
 }
 function normalize(data){
  let square=0,n=0;for(let c=0;c<data.numberOfChannels;c++){const a=data.getChannelData(c);for(let i=0;i<a.length;i+=23){square+=a[i]*a[i];n++;}}return clamp(.14/Math.max(.018,Math.sqrt(square/Math.max(1,n))),.24,2.1);
 }
 function source(id,data){
  let raw=data;if(['tui','korimako','piwakawaka','riroriro','kaka','kea','kereru'].includes(id)&&data.duration>34){const len=Math.floor(data.sampleRate*32),start=Math.floor(data.sampleRate*Math.min(2,Math.max(0,data.duration-32)));raw=context.createBuffer(data.numberOfChannels,len,data.sampleRate);for(let c=0;c<data.numberOfChannels;c++)raw.getChannelData(c).set(data.getChannelData(c).subarray(start,start+len));}const buffer=seamless(raw),player=context.createBufferSource(),gain=context.createGain(),lowpass=context.createBiquadFilter();let pan=null;
  player.buffer=buffer;player.loop=true;gain.gain.value=0;lowpass.type='lowpass';lowpass.frequency.value=18000;lowpass.Q.value=.10;
  player.connect(lowpass);lowpass.connect(gain);if(context.createStereoPanner){pan=context.createStereoPanner();pan.pan.value=0;gain.connect(pan);pan.connect(master);}else gain.connect(master);
  player.start(0,buffer.duration*.13);const o={id,player,gain,pan,lowpass,norm:normalize(buffer),duration:buffer.duration};sources.push(o);return buffer.duration;
 }
 async function fetchTrack(url,id){const res=await fetch(url);if(!res.ok)throw Error('Audio HTTP '+res.status+' for '+url);return source(id,await context.decodeAudioData(await res.arrayBuffer()));}
 // Original stream ambience: independent filtered noise bands with variable turbulent impulses.
 // No oscillating tune or sampled sound. This is intentionally a small quiet naturalistic effect.
 function creekBuffer(){
  const rate=24000,duration=19,N=duration*rate,out=context.createBuffer(2,N,rate),a=out.getChannelData(0),b=out.getChannelData(1);let seed=18400308;
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
  let L=0,M=0,Q=0,R=0,foam=0,env=0,fast=0,envelope=0;
  for(let i=0;i<N;i++){const dt=i/rate,w=noise(),w2=noise();L+=.024*(w-L);M+=.21*(w-M);Q+=.014*(w2-Q);R+=.26*(w2-R);foam+=.00021*(w2-foam);
   if(i%Math.floor(rate*.021)===0){env=.55*env+.45*Math.abs(noise());}fast+=.0022*(env-fast);
   if(noise()>.9995)envelope=Math.max(envelope,.25+.42*Math.abs(noise()));envelope*=.99905;
   const flow=.82+.1*Math.sin(dt*.81+1.2)+.08*Math.sin(dt*2.17+.9);
   const core=((M-L)*.48+L*.24)*(flow+.45*fast)+(R-Q)*.21*(.4+fast)+(.17*w-.1*M)*envelope;
   a[i]=clamp(core*.92+(Q*.16+(R-Q)*.10)*flow,-.8,.8);b[i]=clamp(core*.86+(L*.13-(M-L)*.08)*flow+.045*w2*envelope,-.8,.8);
  }return out;
 }
 function attachGesture(){if(gestureAttached||!intent||disposed)return;gestureAttached=true;window.addEventListener('pointerdown',gesture,true);window.addEventListener('keydown',gesture,true);window.addEventListener('touchend',gesture,true);}
 function detachGesture(){if(!gestureAttached)return;gestureAttached=false;window.removeEventListener('pointerdown',gesture,true);window.removeEventListener('keydown',gesture,true);window.removeEventListener('touchend',gesture,true);}
 function gesture(e){if(!e.isTrusted||!intent||disposed)return;if(button&&(e.target===button||button.contains(e.target)))return;if(e.type==='keydown'&&['Tab','Shift','Control','Alt','Meta','Escape'].includes(e.key))return;void start(true);}
 async function start(fromGesture=false){
  if(disposed||!intent||!graph())return;
  if(context.state!=='running'){
   // The trusted event is the only trigger for resume when browser policy blocks autoplay.
   if(!fromGesture&&!navigator.userActivation?.hasBeenActive){attachGesture();renderState();return;}
   try{const resume=context.resume();await Promise.race([resume,new Promise(resolve=>setTimeout(resolve,950))]);}catch{}
   if(context.state!=='running'){attachGesture();renderState();return;}
  }
  detachGesture();if(starting||active||!intent||disposed)return;
  if(!loaded){starting=true;renderState();const results=await Promise.allSettled([fetchTrack('audio/shore.ogg','shore'),fetchTrack('audio/native/tui.mp3','tui'),fetchTrack('audio/native/korimako.mp3','korimako'),fetchTrack('audio/native/piwakawaka.mp3','piwakawaka'),fetchTrack('audio/native/riroriro.mp3','riroriro'),fetchTrack('audio/native/kaka.mp3','kaka'),fetchTrack('audio/native/kea.mp3','kea'),fetchTrack('audio/native/kereru.mp3','kereru'),fetchTrack('audio/fire.ogg','fire'),Promise.resolve().then(()=>source('creek',creekBuffer()))]);
   test.results=results.map(x=>x.status);test.durations=results.map(x=>x.status==='fulfilled'?x.value:0);loaded=sources.length>0;starting=false;if(!loaded){intent=false;renderState();return;}}
  if(!intent||disposed||context.state!=='running'){renderState();if(intent)attachGesture();return;}
  active=true;test.starts++;master.gain.setTargetAtTime(.72,context.currentTime,.42);last=-Infinity;update(performance.now()/1000);renderState();
 }
 function toggle(){
  if(disposed)return;
  if(active||starting){intent=false;active=false;persist();detachGesture();if(master&&context)master.gain.setTargetAtTime(0,context.currentTime,.19);renderState();return;}
  if(intent&&!active){persist();void start(true);return;}
  intent=true;persist();renderState();void start(true);
 }
 // Closest point on shoreline or meandering creek. Refine around coarse candidate.
 function nearest(p,f,min,max,step){
  const hypot=(x,z)=>Math.hypot(p.x-x,p.z-z);let best={d:Infinity,x:p.x,z:p.z,t:0};const check=t=>{const [x,z]=f(t),d=hypot(x,z);if(d<best.d)best={x,z,d,t};};
  for(let t=min;t<=max;t+=step)check(t);check(max);const k=best.t;for(let t=Math.max(min,k-step);t<=Math.min(max,k+step);t+=step/12)check(t);return best;
 }
 const birds=[{id:'tui',x:36,z:-76,h:5.4,g:.14,r:21,phase:.5},{id:'korimako',x:-42,z:-78,h:4.1,g:.13,r:19,phase:1.5},{id:'piwakawaka',x:-55,z:-40,h:2.5,g:.10,r:13,phase:2.7},{id:'riroriro',x:-9,z:-90,h:3.7,g:.085,r:18,phase:3.8},{id:'kaka',x:60,z:-69,h:7.0,g:.10,r:25,phase:4.8},{id:'kea',x:68,z:-92,h:8.6,g:.038,r:24,phase:5.1},{id:'kereru',x:-26,z:-84,h:6.2,g:.075,r:17,phase:6.2}];
 function update(t){
  if(!active||!context||t-last<.12)return;last=t;const p=camera.position;
  const shore=nearest(p,x=>[x,-land.shoreAt(x)],clamp(p.x-55,-250,250),clamp(p.x+55,-250,250),4.5);
  const stream=nearest(p,v=>[land.creekX(v),-v],clamp(-p.z-55,-9,248),clamp(-p.z+55,-9,248),5);
  const sd=shore.d,cd=Math.max(0,stream.d-land.creekWidth(stream.t)),alt=Math.max(0,p.y-Math.max(0,land.H(p.x,p.z))),fy=land.H(-3.1,-47.8),fd=Math.hypot(p.x+3.1,p.z+47.8,p.y-fy);
  let bird={d:Infinity,x:0,z:0};for(const q of birds){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bird.d)bird={x:q.x,z:q.z,d};}
  camera.updateMatrixWorld?.();const e=camera.matrixWorld?.elements||[1,0,0];const rx=e[0],rz=e[2];const direction=(x,z,wide=1)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);return d>.6?clamp((dx*rx+dz*rz)/d*wide,-.85,.85):0;};
  const a=Math.exp(-alt/24),mix={
   shore:{gain:(.34*Math.exp(-sd/27)+.013)*a,pan:direction(shore.x,shore.z,.60),hz:clamp(14000/(1+sd*.035),2200,16000)},
   creek:{gain:.32*Math.exp(-cd/7.0)*Math.exp(-alt/9),pan:direction(stream.x,stream.z,.80),hz:clamp(9200/(1+cd*.12),1300,11000)},
   fire:{gain:.14*Math.exp(-fd/4.1),pan:direction(-3.1,-47.8,.85),hz:clamp(12000/(1+fd*.17),1200,12000)}
  };
  for(const b of birds){const d=Math.hypot(p.x-b.x,p.z-b.z,p.y-(land.H(b.x,b.z)+b.h)),activity=.58+.31*Math.sin(t*.12+b.phase)+.11*Math.sin(t*.27+b.phase*1.9);mix[b.id]={gain:b.g*Math.exp(-d/b.r)*Math.max(.10,activity),pan:direction(b.x,b.z,.82),hz:clamp(14000/(1+d*.035),2600,15000)};}
  for(const s of sources){const v=mix[s.id],time=context.currentTime;s.gain.gain.setTargetAtTime(v.gain*s.norm,time,.30);s.lowpass.frequency.setTargetAtTime(v.hz,time,.40);if(s.pan)s.pan.pan.setTargetAtTime(v.pan,time,.25);}
  test.mix=Object.fromEntries(Object.entries(mix).map(([id,v])=>[id,{gain:+v.gain.toFixed(4),pan:+v.pan.toFixed(4),hz:Math.round(v.hz)}]));test.distances={shore:+sd.toFixed(2),creek:+cd.toFixed(2),fire:+fd.toFixed(2),woodland:+bird.d.toFixed(2)};
 }
 function dispose(){disposed=true;detachGesture();button?.removeEventListener('click',toggle);for(const s of sources)try{s.player.stop();}catch{};context?.close();active=false;renderState();}
 button?.addEventListener('click',toggle);renderState();
 if(intent){attachGesture();if(graph()&&context.state==='running')void start();else if(navigator.userActivation?.hasBeenActive)void start(false);}
 return {update,toggle,dispose,enable:()=>{if(intent&&!disposed)void start(true)}};
}


