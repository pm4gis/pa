export function makeAmbience(camera,land,button){
 let context=null,master=null,on=false,starting=false,sources=[],last=0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 async function loadLoop(url,id){const response=await fetch(url);if(!response.ok)throw Error(url);const raw=await response.arrayBuffer(),data=await context.decodeAudioData(raw);const source=context.createBufferSource();source.buffer=data;source.loop=true;source.loopStart=.06;source.loopEnd=Math.max(.1,data.duration-.08);const gain=context.createGain();gain.gain.value=0;
 // Equal power drift through the loop, with a conservative normalization for recordings of different levels.
 let rms=0,n=0;for(let channel=0;channel<data.numberOfChannels;channel++){const a=data.getChannelData(channel);for(let i=0;i<a.length;i+=23){rms+=a[i]*a[i];n++;}}rms=Math.sqrt(rms/n);const norm=clamp(.15/Math.max(.025,rms),.30,2.0);
 source.connect(gain);gain.connect(master);source.start(0,Math.min(data.duration-.1,Math.max(.06,data.duration*.14)));sources.push({id,source,gain,norm});return data.duration;
 }
 async function toggle(){if(starting)return;if(on){on=false;master.gain.setTargetAtTime(0,context.currentTime,.15);button.setAttribute('aria-pressed','false');button.innerHTML='<span>Oro · whakaweto</span><small>Sound off</small>';return;}
 if(!context){starting=true;button.disabled=true;button.innerHTML='<span>Oro</span><small>Loading sound…</small>';try{context=new (window.AudioContext||window.webkitAudioContext)();await context.resume();master=context.createGain();master.gain.value=0;const limiter=context.createDynamicsCompressor();limiter.threshold.value=-11;limiter.knee.value=16;limiter.ratio.value=6;limiter.attack.value=.025;limiter.release.value=.3;master.connect(limiter);limiter.connect(context.destination);const results=await Promise.allSettled([loadLoop('audio/shore.ogg','shore'),loadLoop('audio/forest-birds.ogg','birds'),loadLoop('audio/fire.ogg','fire')]);if(!sources.length)throw Error('No audio sources available');window.__PA_AUDIO_TEST={results:results.map(x=>x.status),durations:results.map(x=>x.value||0)};}catch(e){console.error('Ambience',e);button.innerHTML='<span>Oro</span><small>Sound unavailable</small>';button.disabled=false;starting=false;return;}starting=false;button.disabled=false;}
 await context.resume();on=true;master.gain.setTargetAtTime(.68,context.currentTime,.18);button.setAttribute('aria-pressed','true');button.innerHTML='<span>Oro · whakakā</span><small>Sound on</small>';update(performance.now()/1000);
 }
 function update(t){if(!on||!context||t-last<.15)return;last=t;const p=camera.position,d= Math.abs(-p.z-land.shoreAt(p.x)),fire=Math.hypot(p.x+6,p.z+46),forest=clamp((-p.z-10)/82,0,1);
 for(const s of sources){let level=s.id==='shore'?.22*Math.exp(-d/24)+.012:s.id==='birds'?.035+.12*forest:.20*Math.exp(-fire/4.2);s.gain.gain.setTargetAtTime(level*s.norm,context.currentTime,.23);}
 }
 button.addEventListener('click',toggle);return {update,toggle};
}
