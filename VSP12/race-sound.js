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
  const launch=(r.c.awd?.43:.36)+(r.index?.025:0);
  const stopped=t<0||p.track<0||d&&!d.launched;
  const target=r.shifts[gear],vmax=target==null?(gear<3?126:126*1.32**(gear-2)):atTrace(r,target).v;
  const rpm=stopped?idle+(launch-idle)*unit((t+1.4)/1.18):
    cvt?launch+(.87-launch)*unit(p.track/1.6):
    gear?Math.max(.43,Math.min(.986,.96*p.v/Math.max(1,vmax))):
    launch+(.96-launch)*unit(p.v/Math.max(1,vmax));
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
  const cutTime=manual?.24:dual?.095:.15;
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
  const motor=sample(c.rig,true,body),high=sample(upper,true,body),exhaust=sample(pipe,true,body);
  const injection=diesel&&sample('clatter',true,body);
  const whistle=turbo&&sample('turbo',true,gain),belt=blower&&sample('blower',true,gain);
  const birth=now();
  let prev=null,last=-Infinity,coast=false;
  function release(shift,stretch){
   if(turbo)sample('valve',false,gain,(1.28-.18*size)*stretch,(diesel?.044:.09)*(.72+1.7*tune),.015);
   if(shift)sample('gear',false,gain,(manual?.98:dual?1.64:1.26)*stretch,manual?.33:dual?.19:.14,.02);
   if(shift||sport&&!diesel)sample('cut',false,body,(1.24-.32*size)*stretch,
     (diesel?.19:dual?.44:.29)+(!diesel?.35*tune:0),shift?0:.09)
  }
  return {
   play(s,t,volume,position,slow,rear,lift){
    const stretch=slow?.78:1,rpm=s.rpm;
    const dip=unit(s.since/cutTime),load=s.load*(.16+.84*dip);
    const change=prev!==null&&s.gear>prev;
    if(prev!==null&&t>=last&&t-last<.55&&(change||lift&&!coast))release(change,stretch);
    prev=s.gear;last=t;coast=lift;
    const rate=(.17+.83*rpm)*pitch*stretch;
    const attack=unit((ctx.currentTime-birth)/.085);
    fade(gain.gain,volume*attack,.024);
    if(pan)fade(pan.pan,position,.06);
    fade(tone.frequency,520+rpm*(1350+load*(diesel?1600:3400)+2100*tune),.04);
    motor(base*rate,(.38+.48*load)*(diesel?.78:1));
    high(rate*(c.rig==='V8'?1.26:1.05),load*unit((rpm-.23)*1.52)*(diesel?.13:.37+.22*tune));
    exhaust((.46+1.03*rpm)*stretch*(1.15-.37*size),(.26+.22*load+.22*size+.12*specific+.41*tune+(sport?.19:0))*rear);
    if(injection)injection((.58+1.32*rpm)*stretch,.54-.22*rpm);
    if(whistle)whistle((.44+.81*rpm)*boostType*stretch,unit((rpm-.21)*1.58)*load*(.084+.14*tune)*boostType);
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
    const shift=run.c.gear!=='Вариатор'&&t>=1.88,lift=t>2.79;
    const rise=unit((t-.23)/1.65),fall=unit((t-2.79)/.86);
    const rpm=(shift?.58+.35*unit((t-1.88)/.91):.15+.81*rise)*(1-.83*fall);
    v.play({rpm,gear:shift?1:0,since:shift?t-1.88:Infinity,load:lift?.12:.17+.83*unit((t-.18)*4)},t,.65,0,false,1,lift);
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
    voices[i].play(s,t,volume,spread*(cam===4?-.53:.53),slow,cam===2?1.27:cam===4?.76:1,lift)
   })
  }catch(e){fail(e)}
 }
 window.addEventListener('pagehide',()=>stop());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {unlock,stop,state,listen,update}
})();
