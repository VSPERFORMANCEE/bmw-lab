
(()=>{
'use strict';
const $=s=>document.querySelector(s),id=n=>document.getElementById(n),all=s=>[...document.querySelectorAll(s)];
const write=(k,t)=>{const el=id(k);if(el.textContent!==String(t))el.textContent=t};
const attr=(k,a,v)=>id(k).setAttribute(a,v),trans=(k,t)=>attr(k,'transform',t);
const {presets,curve,compute,clamp,smooth}=Model;
const stock=curve(presets[0]),params=['boost','cap','advance','mix','air','low','pump','pull','drive'],fuels=[95,98,100],names=Model.catalog.map(c=>c.name);
const fmt=x=>Math.round(x).toLocaleString('ru-RU'),signed=x=>x>0?'+'+x:String(x).replace('-','−');
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
let mode=1,s={...presets[mode]},result,r=3500,playing=false,paused=false,visible=true,frame=0,last=0,noticeTimer,chartMap;
function pressed(g,i){all('#'+g+' button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))}
function tabs(g,fn){all('#'+g+' button').forEach((el,i)=>el.onclick=()=>fn(i))}
function fill(n,v){
 const el=id(n);el.value=v;
 el.style.setProperty('--pos',(100*(v-el.min)/(el.max-el.min))+'%');
}
let memory=null;
function bands(k){
 const el=id(k),lo=+el.min,hi=+el.max,step=+el.step,all=[];
 for(let v=lo;v<=hi;v+=step){
 const candidate={...s,[k]:v},rows=compute(candidate,7000).risks;
 const supply=rows.find(a=>a[0]==='Предел подачи топлива');
 for(let rpm=4400;rpm<=6600;rpm+=100)supply[1]=Math.max(supply[1],(compute(candidate,rpm).utilization-1)*10);
 all.push(rows)
 }
 const minimum=new Map(all[0].map(([n])=>[n,Math.min(...all.map(ls=>ls.find(a=>a[0]===n)[1]))]));
 const colors=all.map(ls=>{
 const value=Math.max(0,...ls.filter(([n,v])=>v>minimum.get(n)+.001).map(x=>x[1]));
 return value>=1?'var(--red)':value>.08?'var(--warn)':'transparent'
 });
 const stops=[];
 for(let i=0;i<colors.length;i++){
 if(i&&colors[i]===colors[i-1])continue;
 let j=i;while(colors[j+1]===colors[i])j++;
 stops.push(colors[i]+' '+100*clamp((i-.5)/(colors.length-1))+'% '+100*clamp((j+.5)/(colors.length-1))+'%')
 }
 el.style.setProperty('--zones','linear-gradient(to right,'+stops.join(',')+')');
 el.style.setProperty('--border',colors[(s[k]-lo)/step]==='transparent'?'var(--action)':colors[(s[k]-lo)/step]);
}
const sprint=mountSprint(),seconds=t=>t.toFixed(2).replace('.',',')+' с';
const six=InlineSix.mount(id('atlas'));
let engaged=false,stationary=false,slow=false,inSight=true,visual;
const moving=()=>engaged&&!stationary&&inSight;
function syncSix(){
 id('sixTools').hidden=false;
 id('atlas').classList.toggle('motion',engaged);
 attr('slowSix','aria-pressed',slow);
 $('#holdSix span').textContent=stationary||!engaged?'Пуск':'Стоп-кадр';
 $('#holdSix path').setAttribute('d',stationary||!engaged?'M6 4L20 12L6 20Z':'M8 5V19M16 5V19');
 attr('holdSix','title',stationary||!engaged?'Оживить разрез на выбранных оборотах':'Остановить двигатель и разгон');
}
function activate(frozen=false){
 engaged=true;stationary=frozen;syncSix();schedule()
}
let b58View=0;
function selectB58View(i){
 b58View=i;pressed('b58Views',i);id('atlas').dataset.optic=i;
 id('b58Note').hidden=i===0
}
selectB58View(0);
tabs('b58Views',i=>{
 selectB58View(i);
 if(!engaged)activate(prefers.matches);
 paint()
});
function drawSix(p,dt=0,step=0){
 if(!engaged)return;
 visual=InlineSix.charge(s,p,compute(presets[0],r));
 visual.view=b58View;
 if(b58View){
  const copy=['','Голубой поток идёт на впуск, оранжевый — на выпуск.',
   'Чем светлее поршни и турбина, тем выше тепловая нагрузка. Шкала условная.',
   p.knock>.05?'Риск детонации. Кольца в камере показывают волны давления. ЭБУ сдвигает искру позже.':'Сгорание плавное. Сравните с ранней искрой и АИ-95 в настройках.'][b58View];
  if(id('b58Note').textContent!==copy)write('b58Note',copy)
 }
 six.render(stationary?0:dt*(slow?.25:1),visual,step);

 const late=p.knock>.05;
 id('sparkShift').classList.toggle('late',late);
 const angle=+(350-visual.spark).toFixed(1);
 write('sparkShift',late?'ЭБУ −'+p.knock.toFixed(1).replace('.',',')+'°':'Искра '+signed(angle).replace('.',',')+'°');
}
function stopFrame(step){
 if(playing)run();
 activate(true);drawSix(compute(s,r),0,step)
}
id('holdSix').onclick=()=>{
 if(engaged&&!stationary){stopFrame(0);return}
 if(paused){run();return}
 activate();paint();last=0
};
id('slowSix').onclick=()=>{slow=!slow;if(!engaged){activate();paint()}syncSix()};
id('stepSix').onclick=()=>stopFrame(15);
new IntersectionObserver(es=>{inSight=es.at(-1).isIntersecting;last=0;schedule()},{rootMargin:'60px'}).observe(id('stage'));
// Quick experiments share the same model and controls as the settings panel.
const trials=[['fuel',95],['air',35],['pull',5]];
const originals=new Map();

function experiment(i){
 const [k,v]=trials[i];
 if(s[k]===v){s[k]=originals.get(k)??presets[mode][k];originals.delete(k)}
 else{originals.set(k,s[k]);s[k]=v}
 change()
}
tabs('scenarios',experiment);
id('undoScenario').onclick=()=>{
 for(const [k,v] of trials)if(s[k]===v)s[k]=originals.get(k)??presets[mode][k];
 originals.clear();change()
};
id('restoreProfile').onclick=()=>stage(mode);
function compareFuel(holder,settings,selected){
 const fuels=[95,98,100];
 for(const [i,button] of [...holder.querySelectorAll('button')].entries()){
  const fuel=fuels[i],cfg={...settings,fuel};
  const curve=fuel===settings.fuel?selected:Model.curve(cfg);
  const time=Acceleration.estimate(curve,cfg).seconds;
  const hp=Math.round(curve.hp.power).toLocaleString('ru-RU');
  const t=time.toFixed(2).replace('.',',');
  let stats=button.querySelector('small');
  if(!stats){
   stats=document.createElement('small');button.append(stats);
   button.setAttribute('aria-label','АИ-'+fuel)
  }
  stats.textContent=hp+' л. с.\n'+t+' с';
  button.setAttribute('aria-description',hp+' л. с., разгон до 100 км/ч за '+t+' с')
 }
}
function clientSummary(modified){
 compareFuel(id('fuel'),s,result);
 const stories=['Заводские настройки BMW M240i для сравнения.','Меняем прошивку, оставляем штатные детали.','В этом профиле меняем прошивку, дорабатываем выпуск и усиливаем охлаждение.'];
 const value=sprint.update(result,s);
 write('catalogTime',seconds(value));write('miniTime',seconds(value));write('tuneTime','0–100 · '+seconds(value));
 if(!playing&&!paused&&sprint.elapsed>=sprint.duration)racePosition(0,false);
 if(playing||paused){
  racePosition(sprint.elapsed);
  if(sprint.elapsed>=sprint.duration)playing=paused=false
 }
 raceControls();
 write('mobileTitle',mode?'Что меняет '+names[mode]+'?':'Сток · Заводская программа');
 write('desc',modified&&Object.keys(s).some(k=>s[k]!==presets[mode][k]&&!['air','fuel','pull'].includes(k))?'Свои настройки на основе профиля «'+names[mode]+'».':stories[mode]);
 write('restoreProfile',modified?'Вернуть настройки «'+names[mode]+'»':'Профиль · '+names[mode]+'');
 id('restoreProfile').disabled=!modified;
 const base=[Math.round(stock.hp.power),Math.round(stock.nm.torque)];
 [result.hp.power,result.nm.torque].forEach((value,i)=>{
  const n=Math.round(value),diff=n-base[i];
  write('total'+i,n);
  write('gain'+i,diff?signed(diff)+(i?' Н·м':' л. с.'):'Как в стоке');
  id('bar'+i).style.width=Math.min(100,n/(i?750:500)*100)+'%'
 });
 const selected=trials.some(([k,v])=>s[k]===v);
 all('#scenarios button').forEach((b,i)=>b.setAttribute('aria-pressed',s[trials[i][0]]===trials[i][1]));
 id('undoScenario').hidden=!selected;
 const delta=Math.round((value-Model.catalog[mode].seconds)*100);
 const gain=delta?(delta>0?'Медленнее':'Быстрее')+' на '+seconds(Math.abs(delta)/100)+' относительно «'+names[mode]+'»':'';
 write('scenarioResult',gain||id('clientConditions').textContent);
 $('#tuneStatus span').textContent=result.level?id('riskLevel').textContent+' · '+id('riskTitle').textContent:'Без предупреждений · Подробнее';
 id('tuneStatus').dataset.level=result.level;
}
function road(p){
 const delta=Math.round(p.torque)-Math.round(compute(presets[0],p.r).torque);
 const intro=delta?'Момент на '+Math.abs(delta)+' Н·м '+(delta>0?'выше':'ниже')+', чем в стоке. ':'Момент на этих оборотах такой же, как в стоке. ';
 write('roadFeel',intro);
 for(const b of all('[data-speed]'))b.setAttribute('aria-pressed',Number(b.dataset.speed)===p.r)
}
for(const b of all('[data-speed]'))b.onclick=()=>setRpm(+b.dataset.speed);
function stage(i){
 originals.clear();
 mode=i;s={...presets[i]};change()
}
function change(lesson=''){
 if(!lesson)closeCase();
 if(result&&!lesson&&!engaged)activate(prefers.matches);
 if(lesson){stop();paused=false;if(engaged){stationary=prefers.matches;syncSix();schedule()}}

 id('lesson').hidden=!lesson;write('lesson',lesson);
 result=curve(s);
 pressed('stages',mode);pressed('sixProfiles',mode);pressed('setupProfiles',mode);pressed('fuel',fuels.indexOf(s.fuel));id('kit').checked=s.kit===1;id('cool').checked=s.cool===1;
 const modified=Object.keys(s).some(k=>s[k]!==presets[mode][k]);
 const units={boost:signed(s.boost)+' %',cap:s.cap+' Н·м',advance:signed(s.advance)+'°',mix:signed(s.mix)+' %',air:s.air+' °C',pump:s.pump+' %',pull:s.pull+' из 5',drive:s.drive+' %',low:s.low+' %'};
 params.forEach(k=>{fill(k,s[k]);write(k+'Val',units[k]);attr(k,'aria-valuetext',units[k])});
 params.forEach(bands);
 const [topic,score,reason]=result.risks[0];
 $('.risk').dataset.level=result.level;
 const severity=['Без предупреждений','Внимание','Высокий риск'][result.level];
 id('riskLevel').hidden=!result.level;
 write('riskLevel',result.level?severity:'');
 write('riskTitle',result.level?(topic==='Пропускная способность'?'Предел наддува':topic):severity);
 write('riskInfo',!result.level?'Расчёт не учитывает износ конкретного автомобиля.':reason.split('. ')[0]+'.');
 clientSummary(modified);
 write('miniP',fmt(result.hp.power)+' л. с.');write('miniT',fmt(result.nm.torque)+' Н·м');
 write('quickP',id('miniP').textContent);write('quickT',id('miniT').textContent);write('quickTime','0–100 · '+id('miniTime').textContent);
 write('miniR',result.level?severity:'Без замечаний');id('mini').dataset.level=result.level;
 updatePeaks();
 drawPlot();paint()
}
function updatePeaks(){
 const battle=id('battle');
 const raceStage=presets.reduce((best,p,i)=>Math.abs(p.boost-s.boost)<Math.abs(presets[best].boost-s.boost)?i:best,0);
 battle.search='?car=526&stage='+raceStage+'&fuel='+s.fuel;
 battle.textContent='Заезд с другой машиной · '+['Сток','Stage 1','Stage 2'][raceStage]+' ↗';
 const baseline=memory||stock;
 [result.hp.power,result.nm.torque].forEach((value,i)=>{
 const v=Math.round(value),delta=v-Math.round(i?baseline.nm.torque:baseline.hp.power);
 write('peak'+i,v);write('delta'+i,delta?signed(delta):'');id('delta'+i).classList.toggle('neg',delta<0)
 });
 write('pin',memory?'Сравнить со стоком':'Запомнить кривые');
 write('ref',memory?'Замер А':'Сток');
 $('.compare span').textContent=memory?'Сравнить с А':'Сравнить со стоком';
 $('.compare span').dataset.short=memory?'Замер А':'Сток';
}
id('pin').onclick=()=>{
 const had=!!memory;closeCase();memory=had?null:result;id('compare').checked=true;updatePeaks();drawPlot();paint();
 toast(memory?'Кривые А сохранены для сравнения. Измените настройки.':'Сравнение со стоком включено')
};
function drawPlot(){
 const el=id('plot'),{width:w,height:h}=el.getBoundingClientRect();
 if(!w||!result)return;
 const small=w<450,left=small?29:35,right=w-left,top=11,base=h-23,wide=right-left;
 const x=r=>left+(r-1000)/6000*wide, yP=p=>base-p/500*(base-top),yT=t=>base-t/750*(base-top);
 chartMap={left,right,wide,x,yP,yT};
 el.setAttribute('viewBox','0 0 '+w+' '+h);
 let grid='',paths='';
 for(let i=0;i<6;i++){
 const y=yP(i*100);
 grid+='<path stroke="var(--grid)" opacity=".68" d="M'+left+' '+y+'H'+right+'"/><text x="'+(left-6)+'" y="'+(y+4)+'" text-anchor="end" style="fill:var(--blue)">'+i*100+'</text><text x="'+(right+6)+'" y="'+(y+4)+'" style="fill:var(--orange)">'+i*150+'</text>'
 }
 for(let r=1000;r<=7000;r+=1000){
 const X=x(r);
 grid+='<path stroke="var(--grid)" opacity=".65" stroke-dasharray="3 4" d="M'+X+' '+top+'V'+base+'"/><text x="'+X+'" text-anchor="middle" y="'+(h-4)+'">'+r+'</text>'
 }
 const ref=id('compare').checked;
 id('ref').hidden=!ref;
 const line=(data,key,y)=>'M'+data.points.map(p=>x(p.r).toFixed(2)+' '+y(p[key]).toFixed(2)).join('L');
 for(const [key,y,c] of [['power',yP,'blue'],['torque',yT,'orange']]){
 const d=line(result,key,y);
 if(key==='power')paths+='<path fill="url(#powerShade)" d="'+d+'V'+base+'H'+left+'Z"/>';
 if(ref)paths+='<path stroke="var(--mute)" opacity=".73" stroke-width="1.55" stroke-dasharray="6 5" fill="none" d="'+line(memory||stock,key,y)+'"/>';
 paths+='<path fill="none" stroke="var(--'+c+')" stroke-linejoin="round" stroke-width="2.8" d="'+d+'"/>'
 }
 el.innerHTML='<defs><linearGradient id="powerShade" x2="0" y2="1"><stop stop-color="#e3000f" stop-opacity=".24"/><stop offset="1" stop-color="#e3000f" stop-opacity=".02"/></linearGradient></defs>'+grid+paths+
 '<g id="cursor"><path d="M0 '+top+'V'+base+'" stroke="var(--fg)" opacity=".7" stroke-dasharray="4 3"/><circle id="dotP" r="5" fill="var(--blue)" stroke="var(--panel)" stroke-width="2"/><circle id="dotT" r="5" fill="var(--orange)" stroke="var(--panel)" stroke-width="2"/></g>'
 point(compute(s,r))
}
function point(p){
 if(!chartMap)return;
 const {x,yP,yT}=chartMap;
 trans('cursor','translate('+x(p.r)+' 0)');attr('dotP','cy',yP(p.power));attr('dotT','cy',yT(p.torque));
 write('at',fmt(p.r)+' об/мин');write('atP',fmt(p.power)+' л. с.');write('atT',fmt(p.torque)+' Н·м')
}
function explainPoint(p){
 const base=(memory||stock).points[Math.round((p.r-1000)/20)];
 const delta=Math.round(p.torque-base.torque);
 if(id('more').open){
  write('driveLive','На пике двигателя на колёсах ≈ '+fmt(result.hp.wheelPower)+' л. с.');
  write('pumpLive','На '+fmt(r)+' об/мин нужно '+fmt(p.utilization*100)+' % доступной подачи.');
  write('lowLive','На 1 800 об/мин — '+fmt(result.points[40].torque)+' Н·м.');
  write('pullLive','На '+fmt(r)+' об/мин на впуске около '+fmt(p.heat)+' °C.');
 }
 write('whyRPM',fmt(p.r)+' об/мин?');
 write('chargeTempMetric',fmt(p.heat)+' °C');
 write('retardMetric',(p.knock>.04?'−':'')+p.knock.toFixed(1).replace('.',',')+'°');
 write('pumpMetric',fmt(p.utilization*100)+' %');
 write('driveMetric','≈ '+fmt(p.wheelPower)+' л. с.');
 id('pumpMetric').classList.toggle('over',p.utilization>1);
 id('retardMetric').classList.toggle('over',p.knock>.1);
 id('chargeTempMetric').classList.toggle('over',p.heat>50);
 const compare=delta?'Момент '+(delta>0?'выше':'ниже')+' на '+Math.abs(delta)+' Н·м по сравнению '+(memory?'с замером А.':'со стоком.'):'Момент здесь такой же, как '+(memory?'в замере А.':'в стоке.');
 let msg;
 if(p.utilization>1)msg='Запрос топлива выше доступной подачи. Модель ограничивает нагрузку. Увеличение наддува здесь почти не поможет.';
 else if(p.knock>.1)msg='ЭБУ сдвигает искру позже, чтобы снизить риск детонации. Часть тяги теряется.'+(s.fuel===95?' Сравните с АИ-'+presets[mode].fuel+'.':' Проверьте нагрев впуска и угол зажигания.');
 else if(p.heat>50)msg='Воздух после охладителя горячий. Модель снижает нагрузку. Сравните с первым заездом при +20 °C.';
 else if(p.lowCut>.001)msg='В этом примере тяга на низких оборотах ограничена. К 3 400 об/мин ограничение плавно исчезнет.';
 else if(p.loss>.003)msg='Часть запроса теряется. '+p.risks[0][2];
 else if(p.limited)msg='ЭБУ удерживает момент у заданного потолка. Пока момент постоянен, мощность растёт вместе с оборотами.';
 else if(p.r>=result.hp.r)msg='Двигатель уже достиг пика мощности. Дальше момент падает настолько быстро, что рост оборотов не компенсирует потерю тяги.';
 else if(p.r<1800)msg='На низких оборотах расход выхлопных газов ещё мал. По мере раскрутки турбины в цилиндры поступает больше воздуха и момент растёт.';
 else msg='Мощность зависит от момента и оборотов. Перемещайте точку вправо и смотрите, как растёт мощность даже при почти неизменном моменте.';
 write('why',(memory?compare+' ':'')+msg)
}
function paint(dt=0){
 const p=compute(s,r);
 fill('rpm',r);write('rVal',fmt(r));point(p);explainPoint(p);road(p);
 if(engaged)$('#status span').textContent=fmt(p.power)+' л. с.  ·  '+fmt(p.torque)+' Н·м';
 drawSix(p,dt)
}
function schedule(){
 if(!frame&&visible&&!document.hidden&&!$('dialog[open]')&&(playing||moving()))frame=requestAnimationFrame(tick)
}
function raceControls(){
 id('stage').classList.toggle('running',playing);
 $('#run span').textContent=playing?'Пауза':paused?'Продолжить':sprint.elapsed>=sprint.duration?'Повторить':'Старт 0–100';
 sprint.controls(playing,paused)
}
function racePosition(time,follow=true){
 const p=sprint.display(time);
 write('carSpeed',p.done?100:Math.floor(p.speed));
 if(follow)r=p.rpm
}
function tick(now){
 frame=0;
 const dt=last?Math.max(0,(now-last)/1000):0;last=now;
 if(!visible||document.hidden||$('dialog[open]')){last=0;return}
 if(!playing){
  if(moving()&&visual)six.render(Math.min(dt,.05)*(slow?.25:1),visual)
 }else{
  racePosition(sprint.elapsed+dt);
  if(sprint.elapsed>=sprint.duration){
   playing=paused=false;raceControls();
   write('raceNotice','Финиш. Разгон до 100 км/ч с выбранными настройками занял '+seconds(sprint.seconds)+'.')
  }
  paint(Math.min(dt,.05))
 }
 schedule()
}
function stop(){
 playing=paused=false;racePosition(0,false);raceControls();
 write('raceNotice','');$('#status span').textContent='Готова к старту'
}
function run(){
 if(playing){
  playing=false;paused=true;activate(true)
 }else{
  if(!paused)racePosition(0);
  paused=false;playing=true;last=performance.now();write('raceNotice','');activate()
 }
 raceControls();paint();schedule()
}
id('sprintPlay').onclick=run;
id('sprintReset').onclick=()=>{stop();r=1700;activate(true);paint()};
id('sprintTime').oninput=e=>{
 playing=false;racePosition(+e.target.value/100);
 paused=sprint.elapsed>0&&sprint.elapsed<sprint.duration;
 activate(true);raceControls();paint()
};
function setRpm(v){
 if(playing||paused||sprint.elapsed>0)stop();
 if(!engaged)activate(prefers.matches);
 r=Math.round(clamp(v,1000,7000)/10)*10;paint()
}
function zoom(){
 const on=document.body.classList.toggle('zoom');
 attr('expand','aria-label',on?'Свернуть иллюстрацию':'Развернуть иллюстрацию');
 for(const e of all('header,main>:not(.stage)'))e.inert=on;
 if(!on)id('expand').focus({preventScroll:true})
}
tabs('sixProfiles',stage);tabs('setupProfiles',stage);tabs('stages',stage);tabs('fuel',i=>{s.fuel=fuels[i];change()});
for(const k of params)id(k).oninput=e=>{s[k]=+e.target.value;change()};
for(const k of ['kit','cool'])id(k).onchange=e=>{s[k]=+e.target.checked;change()};
id('reset').onclick=()=>{id('conditions').open=true;id('more').open=false;memory=null;id('compare').checked=true;stop();paused=false;r=3500;slow=false;stage(0);engaged=stationary=false;six.reset();selectB58View(0);syncSix();stop()};id('run').onclick=run;id('rpm').oninput=e=>setRpm(+e.target.value);
id('compare').onchange=drawPlot;
id('theme').onclick=()=>document.body.classList.toggle('light');
id('expand').onclick=zoom;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')&&document.body.classList.contains('zoom'))zoom()});
const plot=id('plot');
function pick(e){setRpm(1000+(e.clientX-plot.getBoundingClientRect().left-chartMap.left)/chartMap.wide*6000)}
// Only a tap or an intentional horizontal drag should change the RPM.
let plotTouch;
plot.onpointerdown=e=>{
 if(!e.isPrimary)return;
 plot.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch')plotTouch={x:e.clientX,y:e.clientY};
 else pick(e)
};
plot.onpointermove=e=>{
 if(!e.isPrimary)return;
 if(plotTouch&&e.pointerType==='touch'){
  const dx=Math.abs(e.clientX-plotTouch.x),dy=Math.abs(e.clientY-plotTouch.y);
  if(Math.max(dx,dy)<7)return;
  plotTouch=null;
  if(dy>dx){plot.releasePointerCapture(e.pointerId);return}
 }
 if(plot.hasPointerCapture(e.pointerId)||(!playing&&e.pointerType==='mouse'&&!paused&&sprint.elapsed===0))pick(e)
};
plot.onpointerup=e=>{if(e.isPrimary&&plotTouch){plotTouch=null;pick(e)}};
plot.onpointercancel=plot.onlostpointercapture=e=>{if(e.isPrimary)plotTouch=null};
let lab=null;
const tasks=[
 [1,3500,presets[0],{},'Сравните со стоком на средних оборотах. При обгоне на той же передаче разница в тяге заметнее всего по моменту.','Показать сток','Вернуть Stage 1'],
 [2,5850,{}, {kit:0,cool:0},'В этом примере штатный выпуск ограничивает поток газов на высоких оборотах. Сравните мощность с доработками и без них.','Добавить выпуск и охлаждение','Убрать доработки'],
 [1,3200,{}, {cap:480},'Лимит 480 Н·м ограничивает тягу, даже если турбина может подать больше воздуха. Проверьте другой лимит.','Поднять лимит до 650 Н·м','Вернуть 480 Н·м'],
 [1,1800,{}, {low:25},'На низких оборотах разгон можно смягчить без потери пиковой мощности. Сравните тягу здесь и на 4 000 об/мин.','Убрать ограничение на низах','Смягчить тягу'],
 [2,6200,{air:43},{air:43,fuel:95},'В обоих случаях на улице +43 °C. Посмотрите, насколько блок управления сдвигает искру при смене бензина.','Перейти на АИ-100','Сравнить с АИ-95'],
 [1,5800,{}, {pull:5},'После пяти заездов без паузы на впуске жарче. Сравните температуру с первым заездом.','Показать первый заезд','Показать пятый заезд'],
 [2,5800,{}, {pump:75},'В варианте с подачей 75 % топлива на высоких оборотах не хватает. Сравните верх красной кривой.','Вернуть подачу 100 %','Ограничить подачу до 75 %'],
 [0,5500,{}, {drive:20},'Чем больше потери в трансмиссии, тем дольше разгон при той же мощности двигателя.','Снизить потери до 14 %','Увеличить потери до 20 %'],
 [2,5600,{}, {air:40,fuel:95,pull:4},'В жару на АИ-95 после четырёх заездов у двигателя меньше запаса до детонации. Сравните с первым заездом при +20 °C на АИ-100.','Вернуть исходные условия','Повторить в жару']
];
function closeCase(){
 if(!lab)return;
 if(memory===lab.ref)memory=null;
 lab=null;id('labCase').hidden=true
}
function showCase(i,original=false){
 const [profile,at,reference,variation,lesson,act,back]=tasks[i];
 stop();paused=false;originals.clear();mode=profile;
 const a={...presets[mode],...reference},b={...presets[mode],...variation};
 lab={i,original,ref:curve(a)};memory=lab.ref;
 s=original?a:b;r=at;
 id('compare').checked=true;id('more').open=[3,5,6,7].includes(i);
 id('conditions').open=true;
 id('labCase').hidden=false;
 write('caseName','Опыт '+(i+1)+' из 9');
 write('caseAction',original?back:act);
 const read=o=>{
  const p=compute(o,at);
  if(i===4)return p.knock.toFixed(1).replace('.',',')+'°';
  if(i===5)return fmt(p.heat)+' °C';
  if(i===7)return seconds(Acceleration.estimate(curve(o),o).seconds);
  return [0,2,3].includes(i)?fmt(p.torque)+' Н·м':fmt(p.power)+' л. с.'
 };
 const metric=({4:'Коррекция искры',5:'Температура впуска',7:'Разгон 0–100 км/ч'})[i]||([0,2,3].includes(i)?'Момент':'Мощность');
 const labels=[['Сток','Stage 1'],['С доработками','Без доработок'],['Лимит 650','Лимит 480'],['Обычная тяга','Мягкий разгон'],['АИ-100','АИ-95'],['Первый заезд','Пятый заезд'],['Подача 100 %','Подача 75 %'],['Потери 14 %','Потери 20 %'],['Прохлада, АИ-98','Жара, АИ-95']][i];
 write('caseRead',i===7?metric:metric+' при '+fmt(at)+' об/мин');
 for(const [j,key] of ['optA','optB'].entries()){
  const el=id(key);el.classList.toggle('picked',original===(j===0));
  el.setAttribute('aria-pressed',el.classList.contains('picked'));
  el.textContent=(j?'Б':'А')+' · '+labels[j];
  const val=document.createElement('b');val.textContent=read(j?b:a);el.append(val)
 }
 change(lesson)
}
for(const b of all('[data-test]'))b.onclick=()=>{
 showCase(+b.dataset.test);
 id('graph').scrollIntoView({block:'start',behavior:prefers.matches?'instant':'smooth'})
};
id('optA').onclick=()=>{if(lab)showCase(lab.i,true)};
id('optB').onclick=()=>{if(lab)showCase(lab.i,false)};
id('caseAction').onclick=()=>{if(lab)showCase(lab.i,!lab.original)};
id('backFAQ').onclick=()=>{
 if(!lab)return;
 const item=id('faq-'+(lab.i+1));item.open=true;item.scrollIntoView({block:'start'});item.querySelector('summary').focus({preventScroll:true})
};
const help={

 ecu:['Что делает ЭБУ?','Электронный блок управления двигателем рассчитывает требуемый момент, определяет наполнение цилиндров и управляет подачей топлива и искрой. При чип-тюнинге меняют связи между этими параметрами.','Вместо множества карт по нагрузке и оборотам здесь несколько регуляторов. Проценты и углы учебные. Ограничения реального двигателя зависят от его версии и состояния.'],
 boost:['Запрос наддува','Турбина использует энергию выхлопа для привода компрессора. ЭБУ управляет перепускным клапаном и наполнением цилиндров, чтобы получить требуемый момент.','Здесь указано условное изменение запроса относительно стока. Давление во впуске зависит от оборотов и температуры. Прирост на ползунке не равен приросту мощности.'],
 cap:['Лимит момента','ЭБУ сопоставляет запрос водителя с ограничениями двигателя и коробки. Если лимит достигнут, дальнейшее увеличение наддува может не добавить тяги.','В модели один ползунок заменяет множество ограничителей по передачам и режимам. Фактический момент может оказаться ниже лимита.'],
 advance:['Опережение зажигания','Угол показывает условный сдвиг искры в градусах поворота коленвала относительно стока. Плюс означает более раннюю искру.','Слишком раннее зажигание повышает риск детонации, слишком позднее снижает момент и может нагреть выпуск. ЭБУ корректирует угол по сигналу датчиков детонации.'],
 mix:['Обогащение смеси','При большей массе воздуха нужно больше топлива. Этот ползунок показывает условную добавку топлива на единицу воздуха при полной нагрузке относительно стока.','В реальной калибровке используют целевую лямбду и контролируют давление топлива. При нехватке топлива может расти температура, а избыток ухудшает сгорание.'],
 fuel:['Октановое число','Октановое число характеризует стойкость бензина к детонации. Более высокое число само по себе не гарантирует прирост мощности.','В стоке и на Stage 1 базовый бензин — АИ-98, со Stage 2 — АИ-100. Симулятор предполагает, что под нагрузкой ЭБУ адаптирует зажигание к бензину. На АИ-100 разница заметнее на высоких оборотах. Если момент уже ограничен, его пик может остаться прежним. Эффект расчётный и зависит от конкретной прошивки.'],
 air:['Температура воздуха','Это температура окружающей среды. После компрессора воздух нагревается. Перед подачей в цилиндры воздух проходит через охладитель.','Под графиком нажмите «Впуск», чтобы узнать, как температура воздуха влияет на тягу. В жару растёт вероятность коррекции зажигания.'],
 ...ExtraHelp,
};
function show(title,html){write('modalName',title);id('copy').innerHTML=html;id('helper').showModal()}
function explain(k){
 if(k==='risk'){
 const list=result.risks.filter(x=>x[1]>.08);
 return show('Что ограничивает отдачу', (list.length?list.map(([n,v,t])=>'<p><b style="color:var(--'+(v>=1?'red':'warn')+')">'+n+'</b><br>'+t+'</p>').join(''):'<p>Заметных отклонений в этой модели нет. Это не гарантия безопасности реального двигателя.</p>')+
 '<p><b>Цвет на шкалах</b> показывает, где изменение одного параметра добавит риск при остальных текущих настройках. Оранжевый показывает снижение запаса, красный — выраженный риск. Границы пересчитываются при движении ползунков.</p><p>Общая оценка учитывает весь проход. Все пороги условны. В реальности смотрят логи коррекций зажигания, лямбды, давления топлива, наддува и температур.</p>')
 }
 const [name,...parts]=help[k];show(name,parts.map(t=>'<p>'+t+'</p>').join(''))
}
all('[data-hint]').forEach(b=>b.onclick=()=>explain(b.dataset.hint));
id('close').onclick=()=>id('helper').close();id('helper').onclose=()=>{last=0;schedule()};
id('helper').onclick=e=>{if(e.target!==id('helper'))return;const b=id('helper').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)id('helper').close()};
function toast(t){clearTimeout(noticeTimer);write('notice',t);id('notice').hidden=false;noticeTimer=setTimeout(()=>id('notice').hidden=true,3500)}
id('share').onclick=async()=>{
 const web=/^https?:$/.test(location.protocol),link=new URL(location.href);
 link.hash='dyno='+[mode,...params.slice(0,5).map(k=>s[k]),s.fuel,s.kit,r,2,s.cool,...params.slice(5).map(k=>s[k])].join(',');
 const summary='BMW M240i F22 · '+names[mode]+' · Учебная модель\n'+fmt(result.hp.power)+' л. с. / '+fmt(result.nm.torque)+' Н·м · 0–100 км/ч ≈ '+seconds(sprint.seconds)+'\n'+params.map(k=>$('label[for="'+k+'"]').textContent+' '+id(k+'Val').textContent).join(', ')+', АИ-'+s.fuel+', '+(s.kit?'доработанный выпуск':'штатный выпуск')+', '+(s.cool?'усиленное охлаждение':'штатное охлаждение');
 const text=web?link.href:summary;
 try{await navigator.clipboard.writeText(text);toast(web?'Ссылка на настройки скопирована':'Результат скопирован. Ссылка доступна на сайте.')}
 catch{show(web?'Ссылка на настройки':'Результат замера','<p>Скопируйте текст ниже.</p><textarea readonly style="width:100%;margin-top:12px" rows="6"></textarea>');$('textarea').value=text;$('textarea').select()}
};
function load(){
 if(!location.hash.startsWith('#dyno='))return;
 const vals=location.hash.slice(6).split(',').map(Number);
 if(![10,15].includes(vals.length)||!vals.every(Number.isInteger)||!presets[vals[0]]||!fuels.includes(vals[6])||![0,1].includes(vals[7])||vals[8]<1000||vals[8]>7000||![0,1,2].includes(vals[9]))return;
 if(vals.length===10)vals.push(vals[7],0,100,1,14);
 const values=[...vals.slice(1,6),...vals.slice(11)];
 if(![0,1].includes(vals[10])||params.some((k,i)=>values[i]<+id(k).min||values[i]>+id(k).max||(values[i]-id(k).min)%id(k).step))return;
 mode=vals[0];params.forEach((k,i)=>s[k]=values[i]);s.fuel=vals[6];s.kit=vals[7];r=vals[8];s.cool=vals[10];originals.clear();id('more').open=params.slice(5).some(k=>s[k]!==presets[mode][k])
}
function deepFAQ(){
 const target=/^#faq-[1-9]$/.test(location.hash)&&id(location.hash.slice(1));
 if(target){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))}
}
all('.copyQ').forEach(button=>button.onclick=async()=>{
 const url=new URL(location.href);
 url.hash='faq-'+button.dataset.q;
 const web=/^https?:$/.test(location.protocol),link=web?url.href:'/bmw-lab/'+url.hash;
 try{await navigator.clipboard.writeText(link);toast(web?'Ссылка на вопрос скопирована':'Скопирован путь для размещения в /bmw-lab/')}
 catch{show('Ссылка на вопрос','<p>Скопируйте адрес</p><textarea readonly style="width:100%" rows="3"></textarea>');$('textarea').value=link;$('textarea').select()}
});
id('more').ontoggle=()=>{if(result)paint()};
window.addEventListener('hashchange',deepFAQ);
mountExplorer({id,all,write,compute,prefers,schedule,context:()=>({s,r})});
load();change();syncSix();paint();deepFAQ();
mountMobile({id,all,prefers,clamp});
new ResizeObserver(drawPlot).observe($('.plot'));
new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;last=0;schedule()},{rootMargin:'120px'}).observe($('main'));
document.addEventListener('visibilitychange',()=>{last=0;schedule()});
prefers.addEventListener('change',()=>{if(prefers.matches&&engaged)stopFrame(0)});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#dyno=')){load();change();syncSix();paint()}})
})();

