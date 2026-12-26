const $=id=>document.getElementById(id);
const fmt=(n,d=0)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
// Metallic paint, high-contrast night telemetry and light-panel badges per lane.
const lanePalette=[
 {paint:'#474851',line:'#acafbf',badge:'#393d49'},
 {paint:'#174181',line:'#669cea',badge:'#204783'},
 {paint:'#60416f',line:'#b18ec7',badge:'#593c69'},
 {paint:'#69889d',line:'#8cc3d9',badge:'#43647d'}
];
const textName=c=>c.brand+' '+(c.id===526?'M240i':c.name);
const program=(c,i)=>stageNames(c)[i];
const getCar=id=>id&&CARS.find(c=>c.id===Number(id));
const params=new URLSearchParams(location.search);
const fuelTitle=(c,f)=>c.diesel?({95:'ДТ · ниже',98:'ДТ · обычное',100:'ДТ · выше'})[f]:'АИ-'+f;
const standard=(c,i)=>!c.diesel&&parseInt(program(c,i).slice(6),10)>=2?100:98;
function choice(c,index=0,fuel){
 if(!Number.isInteger(index)||!program(c,index))index=0;
 return {c,index,armed:true,fuel:[95,98,100].includes(fuel)?fuel:standard(c,index)}
}
const list=(params.get('grid')||'').split('~').slice(0,4).map(s=>s.split('.').map(Number)).filter(a=>getCar(a[0])).map(([id,i,f])=>choice(getCar(id),i,f));
const first=getCar(params.get('car'))||getCar(718);
let slots=list.length>=2?list:[choice(first,+params.get('stage'),+params.get('fuel')),choice(getCar(first.id===353?718:353))];
// A lane can compare the same car and Stage with and without a prepared start.
const launchMask=params.get('lc')||'';
if(/^[01]+$/.test(launchMask)&&launchMask.length===slots.length)
 slots.forEach((s,i)=>s.armed=launchMask[i]==='1');
let rolling=['100-200','200'].includes(params.get('race')),quarter=!rolling&&params.get('race')!=='100',seat=Number(params.get('seat')),manual=params.has('seat')&&Number.isInteger(seat)&&seat>=0&&seat<slots.length;
if(!manual)seat=0;
let engine=null,cam=0,painted=0,follow=-1,orbit=null,pitch=null,zoom=1;
const fingers=new Map();
function resetView(){
 orbit=null;pitch=null;zoom=1;fingers.clear();
 $('world').style.touchAction=follow<0?'pan-y':'none'
}
function focusCar(i){
 follow=i;if(i<0&&cam===7)setLens(0);resetView();$('unzoom').hidden=i<0;
 for(const [j,item] of [...$('telemetry').children].entries())item.setAttribute('aria-pressed',j===i);
 $('screen').classList.toggle('detail',i>=0);remember();
 draw()
}
$('unzoom').onclick=()=>focusCar(-1);
const pinchDistance=()=>{
 const [a,b]=[...fingers.values()];
 return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))
};
$('world').onpointerdown=e=>{
 if(follow<0)return;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 $('world').setPointerCapture(e.pointerId)
};
$('world').onpointermove=e=>{
 const p=fingers.get(e.pointerId);
 if(!p||follow<0)return;
 const W=e.currentTarget.clientWidth;
 const d=fingers.size===2?pinchDistance():0;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(d)zoom=Math.max(.78,Math.min(1.7,zoom*pinchDistance()/d));
 else{
  orbit=(orbit??cameraAngles[cam])+dx*5.6/W;
  pitch=Math.max(.048,Math.min(1.53,(pitch??cameraPitch[cam])+dy*2.55/W));
  if(cam===7){orbit=Math.max(-1.07,Math.min(.94,orbit));pitch=Math.min(.71,pitch)}
 }
 draw()
};
$('world').onlostpointercapture=e=>fingers.delete(e.pointerId);
$('world').addEventListener('wheel',e=>{
 if(follow<0||e.ctrlKey)return;
 e.preventDefault();zoom=Math.max(.78,Math.min(1.7,zoom*Math.exp(-e.deltaY*.001)));
 draw()
},{passive:false});
const cameras=['Авто','Сбоку','Сзади','Сверху','Спереди','У трассы','Облёт','Колесо'];
const cameraAngles=[-.86,.015,-1.27,-.015,1.08,-1.134,-1.05,-.424];
const cameraPitch=[.172,.093,.194,1.462,.197,.038,.58,.07];
const lens=$('lens');
cameras.forEach((v,i)=>lens.add(new Option(v,i)));
const lensKeys=['auto','side','rear','top','front','low','orbit','wheel'];
function setLens(i){
 cam=i;lens.value=String(i);$('cam').querySelector('span').textContent=cameras[i];
 resetView()
}
function useFlat(){
 engine=null;raceCredits([]);follow=-1;$('screen').classList.remove('detail');$('unzoom').hidden=true;$('world').hidden=true;$('flat').hidden=false;$('cam').hidden=true;
 $('flat').innerHTML=slots.map(({c},i)=>'<div style="border-color:'+lanePalette[i].line+'"><img alt="" src="cars/'+c.photo+'.webp"></div>').join('')
}
try{engine=circuit($('world'))}catch(e){console.warn('2D mode',e)}
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();useFlat();draw()});
const describe=c=>[c.gen,c.years,c.gen&&c.engine.startsWith(c.gen+' · ')?c.engine.slice(c.gen.length+3):c.engine,c.values[0][0]+' л. с.'].filter(Boolean).join(' · ');
const option=(text,value,selected)=>'<option value="'+value+'"'+(selected?' selected':'')+'>'+text+'</option>';
let winner='';
let phase='idle',paused=false,slow=false,previous=0,time=0,green=0,driver=null,playingBack=false,finish=[],duration=0,resetFinder,pickIndex,notice='',noticeUntil=0,raf=0;
const locked=()=>phase==='start'||phase==='run'||phase==='replay';
function gridLink(){
 const u=new URL(location.href);u.search='';u.hash='';
 u.searchParams.set('grid',slots.map(s=>[s.c.id,s.index,s.fuel].join('.')).join('~'));
 u.searchParams.set('race',rolling?'100-200':quarter?'402':'100');
 if(slots.some(s=>!s.armed))u.searchParams.set('lc',slots.map(s=>+s.armed).join(''));
 if(manual)u.searchParams.set('seat',seat);
 if(cam)u.searchParams.set('cam',lensKeys[cam]);
 if(follow>=0)u.searchParams.set('focus',follow);
 return u
}
function remember(){
 if(location.protocol.startsWith('http'))history.replaceState(null,'',gridLink())
}
function openPicker(i){
 if(locked())return;
 raceAudio.stop();pickIndex=i;
 const finder=$('garage').querySelector('.finder');
 if(!resetFinder){
  const select=document.createElement('select'),bar=document.createElement('div'),stats=finder.querySelector('.found');
  select.id='bodyType';select.setAttribute('aria-label','Кузов в заезде');
  const types={'':'Все кузова',sedan:'Седаны',suv:'Кроссоверы и внедорожники',hatch:'Хэтчбеки',lift:'Лифтбеки',coupe:'Купе и родстеры',estate:'Универсалы',pickup:'Пикапы',van:'Минивэны и фургоны'};
  for(const [id,title] of Object.entries(types))select.add(new Option(title,id));
  bar.className='meshFilter';stats.before(bar);bar.append(stats,select);
  resetFinder=mountFinder(finder,CARS,first,{select,match:c=>raceTypes[modelFile(c)]})
 }
 resetFinder(slots[i]?.c||first);$('garage').showModal();$('garage').scrollTop=0;
 finder.querySelector('input').focus({preventScroll:true})
}
$('garage').addEventListener('click',e=>{
 const a=e.target.closest('a.version');if(!a)return;
 e.preventDefault();
 const c=CARS.find(c=>c.slug+'.html'===a.getAttribute('href'));if(!c)return;
 slots[pickIndex]=choice(c);$('garage').close();setup()
});
$('close').onclick=()=>$('garage').close();
$('add').onclick=()=>openPicker(slots.length);
function setup(){
 follow=-1;if(cam===7)setLens(0);resetView();$('screen').classList.remove('detail');$('unzoom').hidden=true;
 $('slots').replaceChildren();$('seat').replaceChildren();
 $('add').hidden=slots.length>=4;
 slots.forEach((s,i)=>{
  const {c,index,fuel}=s;
  s.color=lanePalette[i].paint;s.run=rolling?makeRoll(c,index,fuel):prepareLaunch(makeRun(c,index,fuel,quarter),s.armed,quarter);
  const el=document.createElement('article');el.className='entry';el.style.setProperty('--color',lanePalette[i].badge);
  el.innerHTML='<button class="pick" aria-label="Выбрать автомобиль '+(i+1)+'" aria-haspopup="dialog"><b class="badge">'+(i+1)+'</b><img src="cars/'+c.photo+'.webp" alt=""><span><strong>'+textName(c)+'</strong><small>'+describe(c)+'</small><em>Сменить авто ↗</em></span></button>'+
   (slots.length>2?'<button class="del" aria-label="Убрать автомобиль '+(i+1)+'">×</button>':'')+
   '<div class="choice"><select aria-label="Программа '+(i+1)+'">'+stageNames(c).map((v,n)=>option(v,n,index===n)).join('')+'</select><select aria-label="Топливо '+(i+1)+'">'+[95,98,100].map(f=>option(fuelTitle(c,f),f,f===fuel)).join('')+'</select></div>'+
   '<div class="data"><b>'+fmt(s.run.hp)+' л. с.</b><span>'+fmt(s.run.nm)+' Н·м</span><span>'+(s.run.unavailable?'Нет 200 км/ч':(rolling?'100–200':quarter?'¼ мили':'0–100')+' ≈ '+fmt(s.run.end.at,2)+' с')+'</span><a href="'+c.slug+'.html">Мотор ↗</a></div>';
  const listen=document.createElement('button');
  listen.className='listen';listen.setAttribute('aria-pressed','false');
  listen.setAttribute('aria-label','Звук '+textName(c)+' · '+program(c,index));
  listen.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4"/></svg><span>Послушать</span><small>'+c.rig+' · '+program(c,index)+'</small>';
  listen.onclick=()=>raceAudio.listen(s.run,listen);
  if(!rolling){
  const lc=document.createElement('button');
  lc.className='launchControl';lc.setAttribute('role','switch');
  lc.setAttribute('aria-checked',String(s.armed));
  lc.setAttribute('aria-label','Launch Control · '+textName(c)+' № '+(i+1));
  lc.innerHTML='<b>Launch Control</b><span>'+(s.armed?fmt(s.run.launch.rpm)+' об/мин':'Обычный старт')+'</span><i></i>';
  lc.onclick=()=>{s.armed=!s.armed;setup();$('slots').children[i].querySelector('.launchControl').focus({preventScroll:true})};
  el.append(lc)
  }else if(s.run.unavailable){
   const note=document.createElement('small');note.className='shortfall';
   note.textContent='За 60 с модель не набирает 200 км/ч. Измените настройки или выберите другую машину.';
   el.append(note)
  }
  el.append(listen);
  $('slots').append(el);
  $('seat').add(new Option((i+1)+' · '+textName(c),i));
  el.querySelector('.pick').onclick=()=>openPicker(i);
  if(slots.length>2)el.querySelector('.del').onclick=()=>{
   slots.splice(i,1);if(i===seat)seat=0;else if(i<seat)seat--;setup()
  };
  const [stage,petrol]=el.querySelectorAll('select');
  stage.onchange=()=>{s.index=+stage.value;s.fuel=standard(c,s.index);setup()};
  petrol.onchange=()=>{s.fuel=+petrol.value;setup()}
 });
 $('seat').value=seat;$('seat').hidden=!manual;$('instructions').hidden=!manual;
 $('hint').hidden=manual;$('timing').hidden=!manual;
 raceCredits(engine?slots:[]);
 const prepared=slots.filter(s=>s.armed).length;
 $('screen').classList.toggle('rolling',rolling);
 const unavailable=slots.flatMap((s,i)=>s.run.unavailable?[i+1]:[]);
 $('rollWarning').hidden=!unavailable.length;
 $('rollWarning').textContent=unavailable.length?'№ '+unavailable.join(', ')+' не достигает 200 км/ч за 60 с. Измените Stage, машину или режим.':'';
 $('hint').textContent=rolling?'Старт со 100':prepared?'Launch Control · '+prepared+' из '+slots.length:'Обычный старт';
 $('legend').textContent=(rolling?'До зелёного сигнала все держат 100 км/ч. Побеждает тот, кто первым разгонится до 200 км/ч. ':'Launch Control удерживает обороты перед стартом. Отключите его у одной из двух одинаковых машин и сравните разгон. Это режим симулятора, наличие системы в автомобиле зависит от комплектации. ')+(engine?'Нажмите на скорость, чтобы приблизить машину и выделить звук её мотора. Повторное нажатие вернёт общий вид.':'');
 for(const b of $('distance').children)b.setAttribute('aria-pressed',b.dataset.mode===(rolling?'roll':quarter?'quarter':'sprint'));
 for(const b of $('pilot').children)b.setAttribute('aria-pressed',(b.dataset.auto==='no')===manual);
 $('telemetry').innerHTML=slots.map((s,i)=>'<button title="Приблизить или вернуться к заезду" aria-label="Приблизить '+textName(s.c)+' № '+(i+1)+'" class="read" style="--color:'+lanePalette[i].line+'"><span>'+(i+1)+' · <em>'+s.c.brand+' </em>'+(s.c.id===526?'M240i':s.c.name)+'</span><b></b><small></small></button>').join('');
 [...$('telemetry').children].forEach((el,i)=>el.onclick=()=>{if(engine)focusCar(i===follow?-1:i)});
 const signature=slots.map(s=>s.c.id).join('-')+quarter+':'+rolling;
 if(signature!==painted){
  if(engine)try{engine.lineup(slots,quarter,draw)}catch(e){console.warn(e);useFlat()}
  else useFlat();
  painted=signature
 }
 remember();reset()
}
for(const b of $('distance').children)b.onclick=()=>{rolling=b.dataset.mode==='roll';quarter=b.dataset.mode==='quarter';setup()};
for(const b of $('pilot').children)b.onclick=()=>{manual=b.dataset.auto==='no';setup()};
$('seat').onchange=()=>{seat=+$('seat').value;setup()};
lens.onchange=()=>{
 setLens(+lens.value);
 if(cam===7&&follow<0)focusCar(manual?seat:slots.length-1);
 else{remember();draw()}
};
$('share').onclick=async()=>{
 const url=gridLink().href;
 if(location.protocol==='file:'){toast('Ссылка доступна в онлайн-версии');return}
 try{
  if(navigator.share){await navigator.share({title:'VSP Battle',url});return}
  await navigator.clipboard.writeText(url);toast('Ссылка на состав заезда скопирована')
 }catch(e){if(e.name!=='AbortError'){$('copyUrl').value=url;$('copyBox').showModal();$('copyUrl').select()}}
};
let toastTimer;
function toast(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function runs(){
 finish=slots.map((s,i)=>finishTime(s.run,i===seat?driver:null,quarter));
 duration=Math.max(.001,...finish)
}
function reset(){
 raceAudio.stop();
 phase='idle';paused=false;playingBack=false;driver=null;notice='';noticeUntil=0;time=0;previous=0;
 $('result').hidden=true;runs();controls();draw()
}
function controls(){
 const live=locked();
 for(const node of document.querySelectorAll('#lineup button,#lineup select,#pilot button,#distance button,#seat'))node.disabled=live;
 $('pause').hidden=!live||!manual||playingBack;
 $('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза');
 $('slow').disabled=manual&&live&&!playingBack;
 $('go').disabled=!$('rollWarning').hidden;
 $('seek').disabled=$('go').disabled||phase==='start'||manual&&phase==='run'||phase==='false';
 $('go').textContent=paused?'Продолжить':!live?(phase==='idle'?rolling?'Старт с хода':'На старт':'Ещё заезд'):playingBack||!manual?'Пауза':!driver.launched?'Газ':driver.shifts.length<slots[seat].run.shifts.length?'Передача +':'Пауза';
 $('go').classList.toggle('ready',manual&&phase==='run'&&driver?.launched===false);
 $('slow').textContent=slow?'×1':'×0,5';$('slow').setAttribute('aria-pressed',slow);
 $('slow').setAttribute('aria-label',slow?'Обычная скорость':'Замедлить вдвое')
}
function start(replay=false){
 if(!replay)reset();else raceAudio.stop();
 raceAudio.unlock();
 $('result').hidden=true;time=0;previous=performance.now();paused=false;playingBack=replay;
 if(replay){phase='replay';time=-green}
 else{
  phase='start';green=2.42+(manual?Math.random()*.48:0);time=-green;
  if(manual){driver={launched:false,reaction:0,shifts:[]};slow=false}
 }
 if($('screen').getBoundingClientRect().top<0||$('controls').getBoundingClientRect().bottom>innerHeight)$('arena').scrollIntoView({block:'start',behavior:'instant'});
 controls();draw();queue()
}
function flash(msg){notice=msg;noticeUntil=time+.68}
function launch(auto){
 driver.launched=true;driver.reaction=Math.max(0,time);
 flash(auto?'Автостарт':'Реакция '+fmt(driver.reaction,2)+' с');runs();controls()
}
function driveShift(auto){
 const run=slots[seat].run,at=run.shifts[driver.shifts.length];if(at==null)return;
 const t=drivePoint(run,time,driver).track;
 const error=t-at;
 if(error<-.85){flash('Ещё рано');return}
 const good=error>=-.26&&error<=.018;
 const loss=auto?.38:good?0:Math.min(.36,Math.max(.05,Math.abs(error+.12)*.52));
 // Only remove drive time from this input onwards, never jump back along the track.
 driver.shifts.push({at:Math.max(t,at),when:time,loss,good,auto});
 flash(auto?'Автопереключение':good?'Точно!':error<0?'Рано · +'+fmt(loss,2)+' с':'Поздно · +'+fmt(loss,2)+' с');
 runs();controls()
}
function hit(){
 if($('go').disabled)return;
 if(!locked()){start();return}
 if(paused||!manual||playingBack){pause();return}
 if(phase==='start'){phase='false';time=0;controls();draw();return}
 if(!driver.launched){launch(false);draw();return}
 if(driver.shifts.length<slots[seat].run.shifts.length&&time<finish[seat])driveShift(false);
 else pause()
}
function pause(){
 if(!locked())return;
 if(paused)raceAudio.unlock();
 paused=!paused;previous=performance.now();controls();draw();queue()
}
$('go').onclick=hit;$('pause').onclick=pause;$('reset').onclick=reset;$('replay').onclick=()=>start(true);
$('slow').onclick=()=>{slow=!slow;controls();draw()};
$('seek').oninput=e=>{
 raceAudio.stop();if(locked())paused=true;
 else {phase='review';$('result').hidden=true}
 time=duration*+e.target.value/1000;controls();draw()
};
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('select,input')||e.repeat)return;
 if(e.code==='Space'&&(locked()||e.target===document.body||e.target===$('go'))){e.preventDefault();hit()}
 if(e.code==='KeyP'||e.code==='Escape')pause();
 if(e.code==='KeyR')reset()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&locked()&&!paused)pause()});
function queue(){if(!raf&&locked()&&!paused)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0;if(!locked()||paused)return;
 const dt=Math.max(0,now-previous)/1000;previous=now;time+=dt*(slow?.5:1);
 if(phase==='start'&&time>=0){phase='run';controls()}
 if(phase==='run'&&driver){
  if(!driver.launched&&time>=1.55)launch(true);
  if(driver.launched){
   const run=slots[seat].run,k=driver.shifts.length;
   if(k<run.shifts.length&&drivePoint(run,time,driver).track>=run.shifts[k]+.32)driveShift(true)
  }
 }
 if(time>=duration){time=duration;phase='done';playingBack=false;controls();results()}
 draw();queue()
}
function draw(){
 const t=Math.max(0,time);
 const waiting=manual&&driver&&!driver.launched;
 const frames=slots.map((s,i)=>{
  const u=i===seat?driver:null;
  const coasting=waiting&&i===seat;
  const p=drivePoint(s.run,coasting?0:rolling?time:t,u);
  if(rolling&&coasting)p.x=time*100/3.6;
  if(t>finish[i]&&quarter){
   const end=drivePoint(s.run,finish[i],u);
   p.x=MILE4+end.v*(t-finish[i])/3.6;p.v=end.v
  }
  p.run=s.run;p.elapsed=waiting&&i===seat?0:t;p.driver=u;
  if(!rolling&&phase!=='idle'&&phase!=='false')p.start=launchFrame(s.run,time,u);
  return p
 });
 const lead=Math.max(...frames.map(f=>f.x));
 if(engine)engine.paint(frames,cam,t,quarter,follow,orbit,pitch,zoom,Math.min(1,t/Math.min(...finish)),locked()&&!paused?(slow?1/156:1/78):0);
 else{
  const min=Math.min(...frames.map(f=>f.x));
  frames.forEach((f,i)=>$('flat').children[i].firstChild.style.left=80*(f.x-min)/Math.max(14,lead-min)+'%')
 }
 raceAudio.update(frames,time,locked()&&!paused,finish,follow,manual?seat:-1,cam,slow,phase==='done');
 $('watch').textContent=fmt(t,2)+' с';
 $('limit').textContent=rolling?'100–200 км/ч':quarter?'¼ мили':'100 км/ч';
 $('seek').value=Math.round(t/duration*1000);
 const charging=phase==='start'||playingBack&&time<0;
 const count=charging?Math.min(3,1+Math.floor((green+time)/.72)):0;
 $('screen').classList.toggle('charging',charging);
 const armed=slots.some(s=>s.armed);
 [...$('lights').children].forEach((el,i)=>el.className=count>i?'on':phase!=='false'&&phase!=='idle'&&time>=0&&(t<.95||waiting)?'green':'');
 const msg=paused?'Пауза':phase==='false'?'Фальстарт · дождитесь зелёного':charging?(manual&&!playingBack?'Ждите зелёного':rolling?'С хода · 100 км/ч':armed?'Launch Control':'Обычный старт'):waiting?'Газ!':phase==='done'?winner:playingBack?'Повтор':phase==='run'&&t<noticeUntil?notice:phase==='run'&&t<.48?'Старт!':'';
 $('banner').textContent=msg;$('banner').hidden=!msg;
 frames.forEach((p,i)=>{
  const item=$('telemetry').children[i],gap=lead-p.x;
  const done=t>=finish[i],speed=done&&quarter?drivePoint(slots[i].run,finish[i],i===seat?driver:null).v:p.v;
  const holding=!rolling&&(charging||waiting&&i===seat);
  if(holding){
   const state=raceAudio.state(p,time);
   const revs=Math.round(state.rpm*p.run.redline/50)*50;
   item.children[1].textContent=fmt(revs);
   item.children[2].textContent=p.run.launch.armed?'LC · об/мин':'об/мин';
   item.style.setProperty('--charge',Math.round(100*Math.min(1,revs/p.run.launch.rpm))+'%');
   item.classList.toggle('armed',p.run.launch.armed);
   return
  }
  item.classList.remove('armed');
  if(rolling){
   item.style.setProperty('--charge',Math.max(0,Math.min(100,speed-100))+'%');
  }
  item.children[1].textContent=fmt(rolling&&!done?Math.min(199,Math.floor(speed)):speed)+' км/ч';
  item.children[2].textContent=p.run.unavailable?'Нет 200':done?fmt(finish[i],2)+' с':!t?program(slots[i].c,slots[i].index):gap<.05?fmt(p.x,1)+' м':'−'+fmt(gap,1)+' м'
 });
 if(manual){
  const run=slots[seat].run,pt=frames[seat].track;
  const gear=driver?driver.shifts.filter(x=>x.when<=t).length:0,next=run.shifts[gear],prev=run.shifts[gear-1]||0;
  const high=next??run.end.at+.45,delay=high-pt;
  const ratio=delay<0?.98:delay<.26?.76+.18*Math.min(1,1-delay/.26):Math.min(.76,.19+.57*(pt-prev)/Math.max(.01,high-prev-.26));
  $('timing').querySelector('i').style.left=Math.min(98,Math.max(0,ratio*100))+'%';
  $('rev').textContent=(gear+(rolling?3:1))+'-я · '+fmt(Math.round(run.redline*raceAudio.state(frames[seat],phase==='idle'?-2:time).rpm/50)*50)+' об/мин';
  $('guide').textContent=phase==='idle'?'Старт по зелёному':waiting?(phase==='run'?'Нажмите «Газ»':'На старт'):t>=finish[seat]?'Финиш':next==null?'Газ автоматически':delay<-.018?'Поздно!':delay<=.26?'Передача +':'Ждите зону';
 }
}
function results(){
 const order=finish.map((at,i)=>({at,i})).sort((a,b)=>a.at-b.at),top=order[0];
 winner=top.at.toFixed(2)===order[1].at.toFixed(2)?'Ничья':'Победа · № '+(top.i+1)+' '+textName(slots[top.i].c);
 $('result').hidden=false;
 $('places').innerHTML=order.map(({i,at},j)=>{
  const s=slots[i],v=drivePoint(s.run,at,i===seat?driver:null),tie=at.toFixed(2)===top.at.toFixed(2);
  return '<div><span class="badge" style="--color:'+lanePalette[i].badge+'">'+(i+1)+'</span><span>'+textName(s.c)+(s.c.gen?' '+s.c.gen:'')+(manual&&i===seat?' · Вы':'')+'<small>'+program(s.c,s.index)+' · '+fuelTitle(s.c,s.fuel)+(rolling?'':s.armed?' · LC':' · Без LC')+' · '+(quarter?fmt(v.v)+' км/ч':fmt(v.x,1)+' м')+'</small></span><b>'+fmt(at,2)+' с<small>'+(tie?(order.filter(x=>x.at.toFixed(2)===top.at.toFixed(2)).length>1?'Ничья':'Победа'):'+'+fmt(at-top.at,2)+' с')+'</small></b></div>'
 }).join('');

 $('result').querySelector('h2').textContent=rolling?'100–200':'Финиш';
 $('feedback').textContent=driver?'Реакция '+fmt(driver.reaction,2)+' с. Точных переключений '+driver.shifts.filter(x=>x.good).length+' из '+driver.shifts.length+'. Чистое время '+fmt(finish[seat]-driver.reaction,2)+' с.':rolling?'При достижении 200 км/ч скорость второго автомобиля — '+fmt(drivePoint(slots[order[1].i].run,top.at,null).v,1)+' км/ч.':quarter?'Отрыв на финише от второго места — '+fmt(Math.max(0,MILE4-drivePoint(slots[order[1].i].run,top.at,null).x),1)+' м.':'До 100 км/ч быстрее на '+fmt(order[1].at-top.at,2)+' с.';
}
let resizeId;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(draw)});
setup();
if(engine){
 const initialView=lensKeys.indexOf(params.get('cam'));
 if(initialView>0)setLens(initialView);
 const carIndex=Number(params.get('focus'));
 if(params.has('focus')&&Number.isInteger(carIndex)&&slots[carIndex])focusCar(carIndex);
 else if(cam===7)focusCar(manual?seat:slots.length-1);
 else if(cam){remember();draw()}
}
document.fonts.ready.then(draw);
