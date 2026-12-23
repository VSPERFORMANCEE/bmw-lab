// Edited, generated vehicle recordings. Mono PCM slices in frames, 24 kHz.
// All voices play samples. No sound is started by page load.
const raceAudio=(()=>{
 const slices={"R3": [0, 11913], "R4": [11913, 25389], "R5": [37302, 21737], "R6": [59039, 15603], "B4": [74642, 17813], "B6": [92455, 14011], "V6": [106466, 20407], "VR6": [126873, 15925], "V8": [142798, 30833], "V10": [173631, 37981], "V12": [211612, 29415], "W12": [241027, 21313], "clatter": [262340, 35495], "rumble": [297835, 32202], "growl": [330037, 14025], "intake": [344062, 13413], "turbo": [357475, 32045], "blower": [389520, 27815], "valve": [417335, 15240], "gear": [432575, 8640], "cut": [441215, 9000]};
 // Relative speed of the main sample near redline, upper register, exhaust, resonance (Hz).
 const tones={
  R3:[1.62,'R4','rumble',470],R4:[1.08,'R6','growl',570],R5:[1.23,'R4','growl',455],
  R6:[1.62,'intake','rumble',380],VR6:[1.06,'R6','growl',330],V6:[1.58,'R6','growl',360],
  B4:[2.15,'R4','growl',270],B6:[2.06,'VR6','rumble',510],V8:[2.68,'intake','growl',236],
  V10:[1.18,'B6','growl',520],V12:[1.35,'V6','rumble',305],W12:[1.75,'V12','growl',260]
 };
 const unit=x=>Math.min(1,Math.max(0,x));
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
    master.attack.value=.003;master.release.value=.15;master.connect(ctx.destination)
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
 const shiftDuration=c=>c.gear==='МКПП'?.245:/DSG|PDK|tronic|Робот/i.test(c.gear)?.105:.174;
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
  const launch=(r.c.awd?.41:.345)+(r.index?.026:0)+(r.c.gear==='МКПП'?.041:0);
  const stopped=t<0||p.track<0||d&&!d.launched;
  const speedAt=k=>r.shifts[k]==null?(k<3?126:126*1.32**(k-2)):atTrace(r,r.shifts[k]).v;
  const ratio=(k,v)=>k===0?launch+(.958-launch)*unit(v/Math.max(1,speedAt(k))):
    Math.max(.39,Math.min(.989,.962*v/Math.max(1,speedAt(k))));
  let rpm=stopped?idle+(launch-idle)*ease((t+1.35)/1.07):
    cvt?launch+(.87-launch)*ease(p.track/1.53):ratio(gear,p.v);
  // Release the outgoing clutch, then let the next gear pull RPM down.
  if(gear&&since<.36){
   const f=since/shiftDuration(r.c);
   rpm+=(ratio(gear-1,p.v)-rpm)*(1-ease(f))-.017*Math.exp(-(((f-1.08)/.31)**2))
  }
  return {rpm,load:stopped?.17+.3*unit((t+1.4)/1.18):1,gear,since}
 }
 function voice(run,lane){
  const c=run.c,[base,upper,pipe,res]=tones[c.rig];
  const diesel=c.diesel,manual=c.gear==='МКПП',dual=/DSG|PDK|tronic|Робот/i.test(c.gear);
  const turbo=['turbo','compound','twin','electric'].includes(c.kind);
  const blower=c.kind==='super'||c.kind==='compound';
  const power=unit((run.hp/c.values[0][0]-1)*1.6);
  const stage=stageNames(c)[run.index];
  const level=stage==='Stage 1+'?1.5:parseFloat(stage.slice(6))||run.index;
  const tune=unit(.34*level+.26*power),sport=level>=2;
  const displacement=c.cc/1000,bore=displacement/parseInt(c.rig.replace(/\D/g,''));
  const pitch=(run.redline/6900)**.68*(.5/bore)**.19;
  const specific=unit((c.values[0][0]/displacement-48)/140);
  const size=unit((displacement-1)/5),boostType=c.kind==='twin'?1.16:c.kind==='electric'?1.25:1;
  const cutTime=shiftDuration(c);
  const cylinders=parseInt(c.rig.replace(/\D/g,''));
  // Crossfade the existing recording layers according to displacement and load.
  // The firing order fundamental of a four-stroke is RPM * cylinders / 120 Hz.
  const hot=/Cupra|GTI|RS\d|^M\d|AMG|\b[46]3\b/.test(c.name+' '+c.engine);
  const small=cylinders<5,light=c.mass<1470;
  const air=small?(diesel?'V6':hot||light?'R5':c.brand==='Mercedes'?'VR6':'R6'):upper;
  const manifold=diesel?'V8':small&&!light&&!hot?'rumble':pipe;
  const response=turbo?(c.kind==='electric'?.085:dual?.17:.31):.09;
  const now=()=>ctx.currentTime;
  const fade=(a,v,t=.035)=>a.setTargetAtTime(v,now(),t);
  const gain=ctx.createGain(),pan=ctx.createStereoPanner?.(),body=ctx.createBiquadFilter(),tone=ctx.createBiquadFilter();
  gain.gain.value=0;
  if(pan){gain.connect(pan);pan.connect(master)}else gain.connect(master);
  body.type='peaking';body.frequency.value=res*pitch*(.86+.33*specific);body.Q.value=1.3;
  body.gain.value=2+2*tune;body.connect(tone);tone.Q.value=-2;tone.connect(gain);
  const active=new Set();
  function sample(key,loop,bus,rate=1,vol=0,delay=0){
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   src.buffer=samples[key];src.loop=loop;src.playbackRate.value=rate;amp.gain.value=vol;
   src.connect(amp);amp.connect(bus);
   active.add(src);src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect()};
   src.start(now()+delay,loop?src.buffer.duration*((.217*lane+.113*run.index)%1):0);
   return (speed,amount)=>{fade(src.playbackRate,speed,.028);fade(amp.gain,amount,.018)}
  }
  const motor=sample(c.rig,true,body),high=sample(air,true,body),exhaust=sample(manifold,true,body);
  const bass=sample(diesel?'W12':small?'B4':'V8',true,body);
  const injection=diesel&&sample('clatter',true,body);
  const whistle=turbo&&sample('turbo',true,gain),belt=blower&&sample('blower',true,gain);
  const birth=now();
  let prev=null,last=-Infinity,coast=false;
  function release(shift,stretch,strength=1){
   if(turbo&&!diesel)sample('valve',false,gain,(1.38-.2*size)*stretch,(dual?.078:.096)*(.58+1.57*tune)*strength,.016);
   if(shift)sample('gear',false,gain,(manual?.99:dual?1.64:1.28)*stretch,manual?.27:dual?.145:.114,.018);
   if(shift||sport&&!diesel)sample('cut',false,body,(1.25-.35*size)*stretch,
     (diesel?.11:dual?.36:.19)+(!diesel?.37*tune:0),shift?.016:.068)
  }
  return {
   play(s,t,volume,position,slow,rear,lift,doppler=1){
    const stretch=(slow?.78:1)*doppler,rpm=s.rpm;
    const dip=ease(s.since/cutTime);
    const load=s.load*((manual?.11:dual?.28:.36)+(manual?.89:dual?.72:.64)*dip);
    const change=prev!==null&&s.gear>prev;
    if(prev!==null&&t>=last&&t-last<.55&&(change||lift&&!coast))release(change,stretch,change?1:.76);
    prev=s.gear;last=t;coast=lift;
    const rate=(.115+.885*rpm)*pitch*stretch;
    const attack=unit((ctx.currentTime-birth)/.085);
    const open=ease((rpm-.32)/.51),spool=ease((rpm-.18)/.44)*(1-.36*ease((rpm-.85)/.16));
    const refill=.32+.68*ease((s.since-cutTime*.52)/response);
    const pressure=spool*refill*(.36+.64*load);
    const firing=rpm*run.redline*cylinders/120;
    const pulse=unit(firing/169);
    const exhaustBias=(hot?.12:0)+tune*.38+(sport?.113:0);
    fade(gain.gain,volume*attack,.024);
    if(pan)fade(pan.pan,position,.048);
    fade(tone.frequency,480+rpm*(1190+load*(diesel?1290:3370)+2120*tune+520*specific)*(1.57-.56*rear),.042);
    fade(body.frequency,res*pitch*(.73+.3*specific+.27*rpm),.042);
    motor(base*rate,(.23+.46*load+.19*open)*(diesel?.62:1)*(1.3-.3*rear));
    high(rate*(c.rig==='V8'?1.26:small?.89+.19*specific:1.04),load*open*(diesel?.142:.275+.136*specific+.124*tune)*(1.5-.48*rear));
    // Keep an audible lower register at idle, fading it out before replay speeds get metallic.
    bass((diesel?.53:small?.88:.81)*(.73+1.42*pulse)*stretch,(.13+.44*(1-open))*(1-.38*pulse)*rear);
    exhaust((.39+(.97+.13*specific)*rpm)*stretch*(1.15-.37*size),(.23+.28*load+.18*size+.09*specific+exhaustBias*(.44+.56*load))*rear);
    if(injection)injection((.58+1.32*rpm)*stretch,.55-.23*rpm);
    if(whistle)whistle((.48+.38*rpm+.35*pressure)*boostType*stretch,pressure*(.059+.116*tune+.048*specific)*boostType*(1.56-.55*rear));
    if(belt)belt((.18+.48*rpm)*stretch,(.05+.095*tune)*load*rpm)
   },
   end(finish){
    const tail=finish&&!coast;
    if(tail){
     release(false,1);
     for(const src of active)if(src.loop)fade(src.playbackRate,src.playbackRate.value*.6,.15)
    }
    fade(gain.gain,0,tail?.085:.017);
    for(const src of active)src.stop(now()+(tail?.42:.11));
    setTimeout(()=>{body.disconnect();tone.disconnect();gain.disconnect();pan?.disconnect()},tail?490:180)
   }
  }
 }
 function stop(finish=false){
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
   const v=voice(run,0),start=ctx.currentTime;
   voices=[v];preview={el};
   el.setAttribute('aria-pressed','true');
   const frame=()=>{
    if(!preview||preview.el!==el)return;
    const t=ctx.currentTime-start;
    if(t>=3.65){stop();return}
    const shiftAt=1.89-.29*unit((run.hp/run.c.mass-.05)/.21);
    const shift=run.c.gear!=='Вариатор'&&t>=shiftAt,lift=t>2.79;
    const rise=unit((t-.23)/(shiftAt-.23)),fall=ease((t-2.79)/.86);
    const cut=shiftDuration(run.c),drop=shift?ease((t-shiftAt)/cut):0;
    const idle=(run.c.diesel?780:850)/run.redline;
    const rpm=(idle+(.96-idle)*rise-drop*(.371-.327*unit((t-shiftAt-cut)/(2.79-shiftAt-cut))))*(1-fall)+idle*fall;
    v.play({rpm,gear:shift?1:0,since:shift?t-shiftAt:Infinity,load:lift?.12:.17+.83*unit((t-.18)*4)},t,.65,0,false,1,lift);
    el.querySelector('span').textContent=fmt(Math.round(rpm*run.redline/100)*100)+' об/мин';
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
    const level=main===i?.7:focus>=0?.07:driver>=0?.23/Math.sqrt(n-1):.68/Math.sqrt(n);
    const spread=main<0?i*2/(n-1)-1:Math.sign(i-main);
    const volume=level/(1+distance/48)*(lift?.72*(1-unit((t-finish[i])/1.3)):1);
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
