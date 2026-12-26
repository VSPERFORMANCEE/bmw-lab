// Edited, generated vehicle recordings. Mono PCM slices in frames, 24 kHz.
// Engine samples, crank-synchronous exhaust pulses and air noise. Audio starts on user input.
const raceAudio=(()=>{
 const slices={"R3": [0, 11913], "R4": [11913, 25389], "R5": [37302, 21737], "R6": [59039, 15603], "B4": [74642, 17813], "B6": [92455, 14011], "V6": [106466, 20407], "VR6": [126873, 15925], "V8": [142798, 30833], "V10": [173631, 37981], "V12": [211612, 29415], "W12": [241027, 21313], "clatter": [262340, 35495], "rumble": [297835, 32202], "growl": [330037, 14025], "intake": [344062, 13413], "turbo": [357475, 32045], "blower": [389520, 27815], "gear": [417335, 8640], "cut": [425975, 9000], "throat": [434975, 27190], "snap": [462165, 4320], "bark": [466485, 3960], "burble": [470445, 8976], "launch": [479421, 48000], "rubber": [527421, 18000]};
 // Approximate RPM of the sustained portion of each engine recording.
 // The second layer models the unequal acoustic paths to the two collectors.
 const tones={
  R3:[4600,'101',410], R4:[5370,'1010',460], R5:[5550,'10101',405],
  R6:[5800,'101010',380], VR6:[6590,'101100',340], V6:[4260,'101010',365],
  B4:[3810,'1100',310], B6:[5480,'101010',490], V8:[2245,'10010110',265],
  V10:[6600,'1010101010',520], V12:[6140,'101010101010',455], W12:[3780,'100110100110',300]
 };
 const unit=x=>Math.min(1,Math.max(0,x));
 // A 720-degree cycle lasts 960 frames at 3000 RPM and 24 kHz. Render
 // many cycles with small firing variations and wrap the decays at the seam.
 // Buffer playback tracks actual crank speed on the browser's audio thread.
 function exhaustLoop(pattern,diesel){
  const key='pipe'+pattern+(diesel?'d':'');
  if(samples[key])return key;
  const period=960,count=pattern.length,step=period/count,n=period*31;
  const buffer=samples[key]=ctx.createBuffer(1,n,24000),out=buffer.getChannelData(0);
  let seed=3819+count;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
  const scatter=Array.from(pattern,()=>noise());
  const path=pattern==='10010110'?.23:pattern==='1100'?.25:count===6?.145:.11;
  for(let i=0;i<31*count;i++){
   const k=i%count,far=pattern[k]==='0',offset=scatter[k];
   const start=Math.round(i*step+step*(.05+(far?path:0)+.037*offset+.041*noise()));
   const pressure=(far?.62:1)*(1+.19*offset+.32*noise());
   const width=(diesel?.057:.087)*step*(1+.32*noise());
   // Fast pressure front followed by rarefaction and a weaker reflection.
   for(let j=0;j<step*1.6;j++){
    const x=j/width,env=Math.exp(-x);
    const pulse=pressure*((x-.5*x*x)*env+.085*noise()*Math.exp(-x*.32));
    out[(start+j)%n]+=pulse;
    out[(start+j+Math.round(.39*step))%n]-=pulse*.33
   }
  }
  let sum=0;for(const x of out)sum+=x*x;
  const scale=.17/Math.sqrt(sum/n);
  for(let j=0;j<n;j++)out[j]*=scale;
  return key
 }
 function airLoop(){
  if(samples.flow)return 'flow';
  const a=(samples.flow=ctx.createBuffer(1,37049,24000)).getChannelData(0);
  let seed=765431;
  for(let i=0;i<a.length;i++)a[i]=(seed=Math.imul(seed,16807)>>>0)/2147483648-1;
  return 'flow'
 }
 // Let a short exhaust tail finish on the last car. Reset and mute also silence it.
 const tails=new Set();
 let nextPop=-Infinity;
 let ctx,master,samples={},voices=[],preview=null,enabled=true,failed=false;
 const button=document.getElementById('sound');
 try{enabled=localStorage.getItem('vsp.race.audio')!=='off'}catch{}
 function icon(){
  button.setAttribute('aria-pressed',String(enabled));
  button.title=enabled?'Выключить звук':'Включить звук';
  button.setAttribute('aria-label',button.title)
 }
 icon();
 function fail(e){
  if(failed)return;
  console.warn('Race audio',e);failed=true;enabled=false;icon();stop();
  toast('Браузер не смог включить звук. Заезд доступен без звука.')
 }
 function unlock(){
  if(!enabled||failed)return false;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const pcm=atob('@@SAMPLES@@');
    for(const [key,[offset,n]] of Object.entries(slices)){
     const buffer=samples[key]=ctx.createBuffer(1,n,24000),out=buffer.getChannelData(0);
     for(let j=0,k=offset*2;j<n;j++,k+=2){
      const value=pcm.charCodeAt(k)+256*pcm.charCodeAt(k+1);
      out[j]=(value>=32768?value-65536:value)/32768
     }
    }
    master=ctx.createDynamicsCompressor();
    master.threshold.value=-12;master.ratio.value=5;master.knee.value=9;
    master.attack.value=.004;master.release.value=.155;master.connect(ctx.destination)
   }
   if(ctx.state!=='running')ctx.resume().catch(fail);
   return true
  }catch(e){fail(e);return false}
 }
 function toggle(on){
  if(failed){toast('Звук недоступен в этом браузере');return}
  enabled=on;
  if(on)unlock();else stop();
  icon();try{localStorage.setItem('vsp.race.audio',enabled?'on':'off')}catch{}
 }
 button.onclick=()=>{toggle(!enabled);draw()};
 const ease=x=>{const u=unit(x);return u*u*(3-2*u)};
 const shiftDuration=c=>c.gear==='МКПП'?.27:/DSG|PDK|tronic|Робот/i.test(c.gear)?.103:.164;
 // Shared by the tachometer, race and replay. Manual changes use actual input times.
 function state(p,t){
  const r=p.run,d=p.driver,limit=r.redline,cvt=r.c.gear==='Вариатор';
  let gear=0,since=Infinity;
  if(!cvt)for(let k=0;k<r.shifts.length;k++){
   const age=d?t-(d.shifts[k]?.when??Infinity):p.track-r.shifts[k];
   if(age<0)break;
   gear++;since=age
  }
  const idle=(r.c.diesel?780:850)/limit;
  const start=p.start;
  const launch=r.launch?r.launch.rpm/limit:(r.c.awd?.41:.345)+(r.index?.026:0)+(r.c.gear==='МКПП'?.041:0);
  const stopped=t<0||p.track<0||d&&!d.launched;
  const speedAt=k=>r.rolling?126*1.32**k:r.shifts[k]==null?(k<3?126:126*1.32**(k-2)):atTrace(r,r.shifts[k]).v;
  // Brief clutch slip during launch, then follow road speed, not elapsed time.
  const ratio=(k,v)=>{
   const takeup=unit(v/Math.max(1,speedAt(k)));
   if(k||r.rolling)return Math.max(.39,.962*takeup);
   return launch+(.962-launch)*takeup-.047*Math.sin(Math.PI*2*takeup)*Math.exp(-takeup*1.9)
  };
  const hold=start?ease(start.hold):ease((t+1.4)/.94);
  const limiter=hold*hold*(start?.beat??.5);
  let rpm=stopped?idle+(launch-idle)*hold+.036*Math.sin(Math.PI*hold)+.026*(limiter-.5*hold*hold):
    cvt?launch+(.87-launch)*ease(p.track/1.53):ratio(gear,p.v);
  if(r.rolling)rpm=cvt?.53+.33*ease(Math.max(0,p.track)/.45):ratio(gear,p.v);
  if(!stopped&&!gear&&start){
   rpm+=.059*start.spin/8.6;
   if(!r.launch.armed)rpm+=.155*ease(start.age/.42)*(1-ease(start.age/1.1))
  }
  // Release the outgoing clutch, then let the next gear pull RPM down.
  if(gear&&since<.36){
   const f=since/shiftDuration(r.c);
   rpm+=(ratio(gear-1,p.v)-rpm)*(1-ease(f))-.025*Math.exp(-(((f-1.08)/.31)**2))
  }
  const remaining=cvt||d?Infinity:(r.shifts[gear]??Infinity)-p.track;
  const load=stopped&&r.rolling?.23:stopped?.095+.65*hold-.31*limiter+.15*Math.sin(Math.PI*hold):
    (.71+.29*ease(p.track/.17))*(.62+.38*ease(remaining/.066));
  return {rpm,load,gear,since,speed:p.v,start}
 }
 function voice(run,lane){
  const c=run.c,[recorded,pattern,res]=tones[c.rig];
  const diesel=c.diesel,manual=c.gear==='МКПП',dual=/DSG|PDK|tronic|Робот/i.test(c.gear);
  const turbo=['turbo','compound','twin','electric'].includes(c.kind);
  const blower=c.kind==='super'||c.kind==='compound';
  const power=unit((run.hp/c.values[0][0]-1)*1.6);
  const stage=stageNames(c)[run.index];
  const level=stage==='Stage 1+'?1.5:parseFloat(stage.slice(6))||run.index;
  const tune=unit(.34*level+.26*power),sport=level>=2;
  const cylinders=pattern.length;
  const displacement=c.cc/1000,bore=displacement/cylinders;
  const pitch=(run.redline/6900)**.68*(.5/bore)**.19;
  const specific=unit((c.values[0][0]/displacement-48)/140);
  const size=unit((displacement-1)/5),boostType=c.kind==='twin'?1.16:c.kind==='electric'?1.25:1;
  const cutTime=shiftDuration(c);
  const hot=/Cupra|GTI|RS\s?\d|^M\d|AMG|\bGTS\b/i.test(c.name+' '+c.engine);
  const flat=c.rig==='V8'&&/Ferrari|McLaren/.test(c.brand);
  const small=cylinders<5;
  const response=turbo?(c.kind==='electric'?.085:dual?.17:.31):.09;
  const now=()=>ctx.currentTime;
  const fade=(a,v,t=.035)=>a.setTargetAtTime(v,now(),t);
  const gain=ctx.createGain(),pan=ctx.createStereoPanner?.(),body=ctx.createBiquadFilter(),tone=ctx.createBiquadFilter();
  gain.gain.value=0;
  if(pan){gain.connect(pan);pan.connect(master)}else gain.connect(master);
  body.type='peaking';body.frequency.value=res*pitch*(.86+.33*specific);body.Q.value=1.3;
  const ignition=ctx.createGain();
  body.gain.value=1.5+1.6*tune;body.connect(ignition);ignition.connect(tone);tone.Q.value=-2;
  // Broad low-mid lift preserves the exhaust harmonics on small speakers.
  const warmth=ctx.createBiquadFilter(),sub=ctx.createBiquadFilter();
  warmth.type='lowshelf';warmth.frequency.value=205+58*size;
  warmth.gain.value=1.7+1.3*tune+.48*size;
  sub.type='highpass';sub.frequency.value=36;sub.Q.value=-3;
  tone.connect(warmth);warmth.connect(sub);sub.connect(gain);
  // A quiet early reflection from the track wall, not a second detuned engine.
  const wall=ctx.createDelay(.1),bounce=ctx.createGain(),dull=ctx.createBiquadFilter();
  wall.delayTime.value=.035+lane*.009;
  dull.frequency.value=1850;dull.Q.value=-4;bounce.gain.value=.178;
  sub.connect(wall);wall.connect(dull);dull.connect(bounce);bounce.connect(gain);
  const active=new Set();
  function sample(key,loop,bus,rate=1,vol=0,delay=0){
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   src.buffer=samples[key];src.loop=loop;src.playbackRate.value=rate;amp.gain.value=vol;
   src.connect(amp);amp.connect(bus);
   active.add(src);src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect()};
   src.start(now()+delay,loop?src.buffer.duration*((.217*lane+.113*run.index)%1):0);
   return (speed,amount)=>{fade(src.playbackRate,speed,.028);fade(amp.gain,amount,.018)}
  }
  const tube=ctx.createBiquadFilter();tube.type='lowpass';tube.Q.value=-4;
  tube.connect(body);
  const pulses=sample(exhaustLoop(flat?'10101010':pattern,diesel),true,tube);
  const intake=sample(cylinders>=10||small?'R6':'intake',true,body);
  // Soften the narrow high-mid whistle in the original four-cylinder loop.
  const motorEQ=c.rig==='R4'?ctx.createBiquadFilter():null;
  if(motorEQ){
   motorEQ.type='peaking';motorEQ.frequency.value=450;motorEQ.gain.value=-6;
   motorEQ.Q.value=1.05;motorEQ.connect(body)
  }
  const motor=sample(c.rig,true,motorEQ||body);
  // Bring out a little exhaust rasp only as throttle opens.
  const rasp=sample(diesel?'rumble':small?'throat':'growl',true,body);
  // Lower, broad resonance of the silencer plus filtered turbulent air.
  const chamber=ctx.createBiquadFilter(),wind=ctx.createBiquadFilter();
  chamber.type='lowpass';chamber.frequency.value=310;chamber.Q.value=-3;chamber.connect(warmth);
  wind.type='bandpass';wind.Q.value=.74;wind.connect(gain);
  const flow=sample(airLoop(),true,wind);
  const bass=sample(diesel?'W12':small?'growl':'throat',true,chamber);
  const injection=diesel&&sample('clatter',true,body);
  const whistle=turbo&&sample('turbo',true,gain),belt=blower&&sample('blower',true,gain);
  const staged=run.launch?.armed&&sample('launch',true,body);
  // Modulate the firing envelope at audio rate so the two-step is still
  // audible on a phone rendering fewer frames than the limiter cycles.
  let gate;
  if(staged&&!diesel&&c.gear!=='Вариатор'){
   const key='limiter';
   if(!samples[key]){
    const data=(samples[key]=ctx.createBuffer(1,2400,24000)).getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=-((.5-.5*Math.cos(i*2*Math.PI/data.length))**2)
   }
   gate=sample(key,true,ignition.gain)
  }
  let waiting=false;
  const birth=now();
  let pressure=0,stamp=birth;
  let prev=null,last=-Infinity,coast=false,lastRPM=0,lastStretch=1,nearby=false,lastPop=-Infinity;
  function release(shift,gear,stretch){
   if(shift){
    sample('gear',false,gain,(manual?.99:dual?1.64:1.28)*stretch,manual?.09:dual?.034:.028,.013);
    sample('cut',false,body,(1.14-.31*size)*stretch,(diesel?.07:dual?.22:.11)+(diesel?0:.12*tune),.012)
   }
   // Sparse, repeatable crackles on a hot petrol exhaust. Avoid a volley when
   // nearby cars change gear together. CVTs can still burble on throttle lift.
   if(diesel||!nearby||lastRPM<(shift?.59:.42)||now()<nextPop||now()-lastPop<.47)return;
   if(shift?(!sport||gear%2===0):(!level&&!hot))return;
   const strength=level===0?.105:sport?.42+.14*tune:.24;
   const variant=(gear+run.index+cylinders+Math.round(displacement*10))%3;
   const sound=shift?(variant?'snap':'bark'):sport?'burble':'bark';
   const rate=(1.16-.24*size+.031*variant)*(shift?1+.025*gear:1)*stretch;
   sample(sound,false,gain,rate,strength*(shift?.91:1),shift?cutTime*.27:.037);
   lastPop=now();nextPop=lastPop+(shift?.19:.31)
  }
  return {
   play(s,t,volume,position,slow,rear,lift,doppler=1){
    const stretch=(slow?.78:1)*doppler;
    const launch=s.start,held=launch?.hold||0;
    if(staged)staged((1.13+1.42*s.rpm)*stretch,held*(.18+.31*(launch?.beat||0))*(diesel?.48:1)*rear);
    if(gate)gate(run.launch.holdHz*.1*(slow?.5:1),held**4*(.45+.36*tune));
    // Trigger once on the car's own release, including a delayed manual start.
    if(launch&&!launch.waiting&&launch.age<.18&&(waiting||prev===null&&launch.age<.045)){
     const {slip,burst}=run.launch;
     if(slip>.105)sample('rubber',false,gain,(1.52-.65*slip+.04*lane)*stretch,.39*slip);
     if(burst&&volume>.13&&now()>=nextPop){
      sample('bark',false,body,(1.25-.27*size)*stretch,.42,.014);
      lastPop=now();nextPop=lastPop+.21
     }
    }
    waiting=!!launch?.waiting;
    const dt=Math.max(0,now()-stamp);stamp=now();
    const dip=ease((s.since/cutTime-.1)/.94);
    const floor=manual?.08:dual?.19:.28;
    const load=s.load*(floor+(1-floor)*dip);
    const rpm=s.rpm*(1+.0039*Math.sin(27*t+lane)+.0024*Math.sin(48*t+lane*2));
    const change=prev!==null&&s.gear>prev;
    nearby=volume>=.15;
    if(prev!==null&&t>=last&&t-last<.55&&(change||lift&&!coast))release(change,s.gear,stretch);
    prev=s.gear;last=t;coast=lift;lastRPM=rpm;lastStretch=stretch;
    const engineRPM=rpm*run.redline;
    const attack=unit((now()-birth)/.065);
    const open=ease((rpm-.29)/.58);
    const spool=ease((rpm-.2)/.39)*(1-.25*ease((rpm-.87)/.15));
    const target=Math.max(spool*load,held*(.51+.27*tune));
    pressure+=(target-pressure)*(1-Math.exp(-dt/(target>pressure?response:.115)));
    const road=unit((s.speed||0)/215);
    const kick=s.since/cutTime;
    const recovery=1+.14*Math.exp(-(((kick-1.34)/.5)**2));
    const push=load*(turbo?.68+.32*pressure:1)*recovery;
    const bark=unit((hot?.13:0)+tune*.65+(sport?.15:0)+specific*.12);
    fade(gain.gain,volume*attack,.018);
    if(pan)fade(pan.pan,position,.048);
    fade(tone.frequency,590+rpm*(1050+push*(diesel?1470:3220)+1500*bark)*(1.55-.55*rear),.024);
    fade(body.frequency,res*pitch*(.92+.19*specific+.12*open),.05);
    fade(chamber.frequency,186+105*push+108*bark,.035);
    fade(wind.frequency,560+480*road+1130*open*push,.08);
    fade(tube.frequency,370+(diesel?310:750)*push+295*open+250*bark,.034);
    // Only the cylinder pulses follow crank angle exactly. The recorded
    // mechanical texture stays in a useful range even at idle.
    const texture=engineRPM/recorded;
    const playback=(texture<.58?.22+.62*texture:texture)*stretch;
    if(motorEQ)fade(motorEQ.frequency,510*playback,.028);
    motor(playback,
     (.24+.44*push+.084*open)*(diesel?.57:small?.76:1)*(1.37-.39*rear));
    pulses(engineRPM*stretch/3000,(.135+.21*push+.083*bark+.037*open)*(diesel?.66:1)*(.59+.41*rear));
    intake((.19+rpm*(small?.88:1.04))*pitch*stretch,(.04+.175*open)*push*(1.55-.55*rear)*(diesel?.47:1));
    bass((.48+1.19*rpm)*pitch**.59*stretch,(.23+.33*push+.1*size+.17*bark)*(1-.16*open)*rear);
    rasp((.38+1.97*rpm)*pitch**.7*stretch,((small?.22:.13)+.2*bark+.09*open)*push*rear);
    flow((.84+.18*road+.03*lane)*stretch,.004+.039*push*open+.067*road**1.65);
    if(injection)injection((.48+1.34*rpm)*stretch,(.56-.24*rpm)*(.67+.33*push));
    if(whistle)whistle((.48+.38*rpm+.35*pressure)*boostType*stretch,pressure*(.033+.042*tune+.019*specific)*boostType*(1.56-.55*rear));
    if(belt)belt((.18+.48*rpm)*stretch,(.05+.095*tune)*load*rpm)
   },
   end(finish){
    const tail=finish&&!coast;
    if(tail){
     release(false,prev,lastStretch);
     // The last car should also close the throttle and coast after the line.
     fade(tone.frequency,710,.045);
     fade(chamber.frequency,145,.095);
     for(const src of active)if(src.loop)fade(src.playbackRate,src.playbackRate.value*.62,.23);
     tails.add(gain)
    }
    fade(gain.gain,0,tail?.206:.012);
    for(const src of active)src.stop(now()+(tail?.73:.09));
    setTimeout(()=>{
     tails.delete(gain);
     for(const node of [wall,dull,bounce,tube,chamber,wind,body,ignition,tone,warmth,sub,gain,pan,motorEQ])node?.disconnect()
    },tail?825:145)
   }
  }
 }
 function stop(finish=false){
  if(!finish){
   nextPop=-Infinity;
   for(const g of tails)g.gain.setTargetAtTime(0,ctx.currentTime,.009)
  }
  if(preview){
   cancelAnimationFrame(preview.raf);
   preview.el.setAttribute('aria-pressed','false');
   preview.el.querySelector('span').textContent='Послушать';
   preview=null
  }
  for(const v of voices)v.end(finish===true);
  voices=[]
 }
 function listen(run,el){
  const same=preview?.el===el;
  stop();if(same)return;
  if(!enabled)toggle(true);
  if(!unlock())return;
  try{
   const v=voice(run,0),previewStart=ctx.currentTime;
   voices=[v];preview={el};
   el.setAttribute('aria-pressed','true');
   const frame=()=>{
    if(!preview||preview.el!==el)return;
    const t=ctx.currentTime-previewStart;
    if(t>=3.65){stop();return}
    if(run.rolling){
     const dt=t-.54,pt=drivePoint(run,dt,null),sound=state({...pt,run},dt);
     v.play(sound,t,.65,0,false,1,t>2.95||dt>run.end.at);
     el.querySelector('span').textContent=fmt(Math.round(sound.rpm*run.redline/100)*100)+' об/мин';
     preview.raf=requestAnimationFrame(frame);return
    }
    const shiftAt=2.04-.29*unit((run.hp/run.c.mass-.05)/.21);
    const shift=run.c.gear!=='Вариатор'&&t>=shiftAt,lift=t>2.79;
    const release=.94,age=t-release;
    const rise=unit(age/(shiftAt-release)),fall=ease((t-2.79)/.86);
    const cut=shiftDuration(run.c),drop=shift?ease((t-shiftAt)/cut):0;
    const idle=(run.c.diesel?780:850)/run.redline;
    const climb=run.c.gear==='Вариатор'?.87:.96;
    const start=launchFrame(run,age<0?age*1.95:age,null);
    const base=run.launch.rpm/run.redline;
    const rpm=(base+(climb-base)*rise-drop*(.371-.327*unit((t-shiftAt-cut)/(2.79-shiftAt-cut))))*(1-fall)+idle*fall;
    const frameState=age<0?state({run,start,track:age,v:0},age):{rpm,gear:shift?1:0,since:shift?t-shiftAt:Infinity,load:lift?.12:1,start};
    v.play(frameState,t,.65,0,false,1,lift);
    el.querySelector('span').textContent=fmt(Math.round(frameState.rpm*run.redline/100)*100)+' об/мин';
    preview.raf=requestAnimationFrame(frame)
   };
   frame()
  }catch(e){fail(e)}
 }
 function update(frames,t,live,finish,focus,driver,cam,slow,done){
  if(!live){if(!preview&&voices.length)stop(done);return}
  if(!ctx||!enabled||failed)return;
  try{
   if(!voices.length)for(const [i,p] of frames.entries())voices.push(voice(p.run,i));
   const n=frames.length,main=focus>=0?focus:driver;
   const near=main>=0?frames[main].x:Math.max(...frames.map(p=>p.x));
   frames.forEach((p,i)=>{
    const s=state(p,t),lift=t>=finish[i],distance=Math.abs(near-p.x);
    if(lift){s.load=.08;s.rpm*=1-.54*unit((t-finish[i])/.95)}
    const level=main===i?.67:focus>=0?.07:driver>=0?.14/Math.sqrt(n-1):.69/Math.sqrt(n);
    const spread=main<0?i*2/(n-1)-1:Math.sign(i-main);
    const volume=level/(1+distance/37)*(lift?.72*(1-unit((t-finish[i])/1.3)):1);
    const ear=p.ear;
    const pan=ear?ear.pan:spread*(cam===4?-.53:.53);
    const rear=ear?1+.32*ear.rear:cam===2?1.27:cam===4?.76:1;
    const velocity=main<0?frames.reduce((a,f)=>a+f.v,0)/n:frames[main].v;
    const doppler=ear?1/(1+(p.v-velocity)*ear.rear/1234.8):1;
    voices[i].play(s,t,volume,pan,slow,rear,lift,doppler)
   })
  }catch(e){fail(e)}
 }
 window.addEventListener('pagehide',()=>stop());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {unlock,stop,state,listen,update}
})();
