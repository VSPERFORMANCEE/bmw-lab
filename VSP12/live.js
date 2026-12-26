const refs=Model.presets.map(s=>Model.curve(s)),stockRuns=refs.map((c,i)=>Acceleration.estimate(c,Model.presets[i]));
const fmt=(n,d=0)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d}),storage=profileKey(CAR);
function profileKey(c){return c.sprite?'vsp-ea888-'+c.slug+'-custom-1':'vsp-ea888-gti-custom-1'}
let config,custom={...Model.presets[1]},currentCurve,currentRun,customRun,heatSnapshot=null,helpPart,pausedAt=0,measureStart=null,raceStart=null,raceTime=0,profiles,modeFlags=[true,true,true],chartSize,runLimit,trackSpan,fastest,raceScale=1,showGap=true;
function savedProfile(car,base){
 try{let s=JSON.parse(localStorage.getItem(profileKey(car)));
 if(s&&controls.every(([k,,lo,hi])=>Number.isFinite(s[k])&&s[k]>=(k==='cap'?Math.floor(Math.min(220,car.values[0][1]*.72)/10)*10:lo)&&s[k]<=(k==='cap'?Math.ceil(Math.max(car.variant?0:550,Math.max(...car.values.map(v=>v[1]))*1.18)/10)*10:hi))&&opts.every(([k,,,v])=>v.includes(s[k])))return {...base,...s}
 }catch{}
 return {...base}
}
custom=savedProfile(CAR,Model.presets[1]);
function switchTab(partsActive,viaEngine=false){
 $('params').hidden=partsActive;$('explainer').hidden=!partsActive;
 $('settingsTab').classList.toggle('active',!partsActive);$('partsTab').classList.toggle('active',partsActive);
 if(viaEngine&&innerWidth>950&&$('explainer').getBoundingClientRect().bottom<60)$('setup').scrollIntoView({block:'start'});
 $('mobilePart').hidden=!partsActive||selected==='all';
 if(partsActive&&selected!=='all'){$('mobileTitle').textContent=parts[selected][0];$('mobileCopy').textContent=parts[selected][1]+' '+parts[selected][2]}
 if(viaEngine&&innerWidth<=950){$('setup').classList.add('showNode')}else if(!partsActive)$('setup').classList.remove('showNode')
 if(phoneView.matches){
  setHint();
  if(viaEngine)showPartOnPhone()
 }
}
$('settingsTab').onclick=$('backSetup').onclick=$('goSettings').onclick=()=>switchTab(false);
$('hidePart').onclick=()=>focusPart('all');
$('partsTab').onclick=()=>switchTab(true);
function helpRow(parent,title,body,part,id){
 let div=document.createElement('div');div.className='control';
 div.innerHTML='<div class="row"><label for="'+id+'">'+title+'</label><button aria-label="Подробнее. '+title+'" class="help">?</button><span class="space"></span></div>';
 div.querySelector('.help').onclick=()=>{$('helpTitle').textContent=title;$('helpText').textContent=body;helpPart=part;$('help').showModal()};
 $(parent).append(div);return div
}
$('riskInfo').onclick=()=>{$('helpTitle').textContent='Цветные полосы под шкалой';$('helpText').textContent='Они показывают, где при остальных выбранных условиях симулятор видит снижение запаса или высокий риск. Тёмная риска отмечает текущее положение. Например, сравните зону зажигания на АИ-95 и АИ-100. Это учебная оценка. По ней нельзя определить безопасные настройки автомобиля.';$('jump').hidden=true;$('help').showModal()};
$('help').onclose=()=>{$('jump').hidden=false};
$('dismiss').onclick=()=>$('help').close();
$('jump').onclick=()=>{$('help').close();focusPart(helpPart);$('lab').scrollIntoView({block:'start'})};
for(let [idx,[k,label,lo,hi,step,u,body,part]] of controls.entries()){
 let id='val-'+k,row=helpRow(idx<5?'mainSliders':'extra',label,body,part,id),input=document.createElement('input'),out=document.createElement('output');
 out.id='out-'+k;row.firstChild.append(out);row.append(input);
 if(!['low','drive'].includes(k)){let line=document.createElement('div');line.className='zones';line.id='zones-'+k;line.setAttribute('aria-hidden','true');row.append(line)}
 Object.assign(input,{type:'range',min:lo,max:hi,step,id});input.oninput=()=>change(k,+input.value,true);
 input.onchange=flushControls
}
for(let [k,label,choices,values,body,part] of opts){
 let row=helpRow('options',label,body,part,'set-'+k+'0'),holder=document.createElement('div');holder.className='seg';
 for(let [i,title] of choices.entries()){
  let b=document.createElement('button');b.textContent=title;b.id='set-'+k+i;b.onclick=()=>change(k,values[i]);holder.append(b)
 }row.append(holder)
 if(k==="fuel"&&!CAR.diesel){holder.classList.add("octane");row.insertAdjacentHTML("beforeend",'<div class="fuelLegend">Расчёт для тех же настроек · мощность и 0–100 км/ч</div>')}
}
$('answers').innerHTML=faqs.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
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
let deferredUpdate=0;
function flushControls(){
 if(!deferredUpdate)return;
 clearTimeout(deferredUpdate);deferredUpdate=0;
 if(!CAR.diesel)compareFuel($('set-fuel0').parentElement,config,currentCurve);
 zones();drawChart();live()
}
function restoreSpeed(){
 if(heatSnapshot){slow=heatSnapshot.slow;$('slow').value=slow}
}
function change(k,v,drag=false){
 restoreSpeed();
 custom={...config,[k]:v};tune=personal;heatSnapshot=null;refresh(true,drag&&phoneView.matches)
}
function selectTune(i){
 restoreSpeed();
 if(heatSnapshot){custom=heatSnapshot.custom;if(inspectBurn)focusPart('all')}
 tune=i;heatSnapshot=null;refresh()
}
for(let b of document.querySelectorAll('[data-tune]'))b.onclick=()=>selectTune(+b.dataset.tune);
$('resetTune').onclick=()=>{restoreSpeed();if(inspectBurn)focusPart('all');custom={...Model.presets[1]};tune=0;heatSnapshot=null;refresh(true);switchTab(false)};
$('shockTitle').textContent=CAR.diesel?'Жёсткость сгорания':'Риск детонации';
$('shockRun').textContent=CAR.diesel?'Ранний впрыск':'Ранняя искра';
function scenario(test){
 const saved=heatSnapshot;
 if(!test||saved?.test===test){
  if(!saved)return;
  restoreSpeed();heatSnapshot=null;custom=saved.custom;tune=saved.tune;
  refresh();setRPM(saved.rpm);toggle(saved.playing);angle=saved.angle;rot=saved.rot;
  document.querySelector('[data-lens="'+saved.lens+'"]').click();
  return
 }
 heatSnapshot={...(saved||{custom:{...custom},config:{...config},tune,rpm,lens,angle,rot,playing,slow}),test};
 slow=max(test==='shock'?240:60,heatSnapshot.slow);$('slow').value=slow;
 const base=heatSnapshot.config;
 custom=test==='hot'?{...base,air:35,pull:5,cool:0}:{...base,advance:7,fuel:95};
 tune=personal;refresh();
 document.querySelector('[data-lens="'+(test==='shock'?'shock':'temp')+'"]').click();
 setRPM(Math.max(heatSnapshot.rpm,Math.round(Model.redline*.78)));

 angle=test==='shock'?62:86;toggle(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
$('hotRun').onclick=()=>scenario('hot');
$('shockRun').onclick=()=>scenario('shock');
$('undoRun').onclick=()=>scenario(null);
$('hot').onclick=()=>{
 const open=!heatSnapshot;
 scenario(open?'hot':null);
 if(open)$('lab').scrollIntoView({block:'start'})
};
$('state').onclick=()=>$('limits').scrollIntoView({block:'center'});
const gaugeNames=['Модель не ограничивает тягу','Снижен запас','Зона риска'];
function zones(){
 let typical=[.4,.67,.78,.9,1].map(p=>p*Model.redline);
 for(let [k,,lo,hi,step] of controls){
  let bar=$('zones-'+k);if(!bar)continue;
  const affects={boost:[0,1,2,3,4,5,6,7],cap:[0,5],mix:[0,1,2,6],advance:[1,7],air:[1,4],pull:[1,4],pump:[0]};
  let byName=['Предел подачи топлива','Детонация','Нехватка топлива','Пропускная способность','Горячий впуск','Нагрузка на трансмиссию','Избыток топлива','Поздняя искра'];
  if(CAR.diesel)byName=['Предел подачи топлива','Жёсткое сгорание','Несогласованная подача','Пропускная способность','Горячий впуск','Нагрузка на трансмиссию','Риск дымности','Поздний впрыск'];
  if(k==='cap')step=10;
  let samples=Math.round((hi-lo)/step),states=[];
  for(let j=0;j<=samples;j++){
   let c={...config,[k]:lo+j*step},risk=0;
   for(let r of typical){
    let h=Model.compute(c,r).risks.find(row=>affects[k].includes(byName.indexOf(row[0])));
    risk=Math.max(risk,h?.[1]||0)
   }
   states.push(risk>=1?'#d50011':risk>.08?'#d77a00':'#becdc8')
  }
  let seg=[],start=0;
  for(let j=1;j<=samples+1;j++)if(states[j]!==states[start]){
   seg.push(states[start]+' '+Math.max(0,(start-.5)/samples*100)+'% '+Math.min(100,(j-.5)/samples*100)+'%');start=j
  }
  bar.style.background='linear-gradient(to right,'+seg.join(',')+')';
  bar.style.setProperty('--pos',(config[k]-lo)/(hi-lo)*100+'%')
 }
}
const battleLink=document.createElement('a');
battleLink.className='battleLink';battleLink.textContent='Заезд с другой машиной ↗';
document.querySelector('#sprint .heading').after(battleLink);
function refresh(persist=false,drag=false){
 clearTimeout(deferredUpdate);deferredUpdate=0;
 if(persist)try{localStorage.setItem(storage,JSON.stringify(custom))}catch{$('params').lastElementChild.textContent='Изменения доступны до закрытия страницы.'}
 config={...(tune===personal?custom:Model.presets[tune])};
 const preset=tune===personal?Model.presets.reduce((best,p,i)=>Math.abs(p.boost-config.boost)<Math.abs(Model.presets[best].boost-config.boost)?i:best,0):tune;
 battleLink.href='Battle.html?car='+CAR.id+'&stage='+preset+'&fuel='+config.fuel;
 window.vspLab?.raceSetup(preset,config.fuel);
 battleLink.textContent='Заезд с другой машиной'+(tune===personal?' · '+stageNames(CAR)[preset]:'')+' ↗';
 $('fuelBadge').textContent=CAR.diesel?'ДТ':'АИ‑'+config.fuel;
 currentCurve=Model.curve(config);currentRun=Acceleration.estimate(currentCurve,config);
 const customCurve=tune===personal?currentCurve:Model.curve(custom);
 customRun=tune===personal?currentRun:Acceleration.estimate(customCurve,custom);
 textInfo();
 $('power').textContent=fmt(currentCurve.hp.power);$('torque').textContent=fmt(currentCurve.nm.torque);$('accel').textContent=(CAR.estimated||CAR.partial&&!CAR.values[tune]?.[2]?'≈':'')+fmt(currentRun.seconds,tune===personal?2:1);
 for(let [k,label,lo,hi,step,u] of controls){
  let x=$('val-'+k);x.value=config[k];range(x.id);
  let display=(['mix','advance'].includes(k)&&config[k]>0?'+':'')+config[k]+u;
  $('out-'+k).value=display;x.setAttribute('aria-valuetext',display)
 }
 for(let [k,,labels,values] of opts)for(let [i,v] of values.entries()){
  let b=$('set-'+k+i),on=v===config[k];b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)
 }
 if(!drag&&!CAR.diesel)compareFuel($('set-fuel0').parentElement,config,currentCurve);
 let c=currentCurve,issue=c.risks[0],lev=c.level;
 $('state').className='level'+lev;$('stateTxt').textContent=lev?gaugeNames[lev]+' · '+issue[0].toLowerCase():gaugeNames[0];
 $('riskIntro').textContent=lev?issue[2]:'При выбранных условиях модель не обнаружила выраженных ограничений. Реальное состояние мотора проверяют по диагностическим данным.';
 let visible=c.risks.filter(r=>r[1]>.08).slice(0,4);
 let rows=visible.length?visible:[c.risks.find(r=>r[0]==='Горячий впуск'),c.risks.find(r=>r[0]===(CAR.diesel?'Жёсткое сгорание':'Детонация'))];
 $('risks').innerHTML=rows.map(([t,v,d])=>'<details class="risk level'+(v>=1?2:v>.08?1:0)+'"><summary><i class="lamp"></i>'+t+'<small>'+(v>=1?'Риск':v>.08?'Внимание':'Без ограничения')+'</small></summary><p>'+d+'</p></details>').join('');
 $('hot').textContent=heatSnapshot?'Вернуть настройки':'Проверить нагрев';
 $('heatHelp').textContent=heatSnapshot?(heatSnapshot.test==='hot'?'Пятый заезд, +35 °C, штатное охлаждение. ':CAR.diesel?'Ранний впрыск и увеличенная задержка воспламенения. ':'Ранняя искра и АИ-95. ')+'Пиковая мощность '+fmt(c.hp.power)+' л. с. Время разгона '+fmt(currentRun.seconds,2)+' с.':'Сравните этот вариант с пятым заездом подряд при +35 °C на штатном охлаждении.';
 const stockTime=Model.catalog[0].seconds;
 $('delta').textContent='Ваш вариант '+(customRun.seconds===stockTime?'повторяет результат стока.':(customRun.seconds<stockTime?'быстрее':'медленнее')+' стока на '+fmt(abs(stockTime-customRun.seconds),2)+' с.')+'  '+fmt(customRun.seconds,2)+' с до 100 км/ч.';
 profiles=[...stockRuns,customRun];
 runLimit=Math.max(...profiles.map(r=>r.seconds));fastest=Math.min(...profiles.map(r=>r.seconds));
 // Keep a fixed distance scale during a replay, even when the cars are close together.
 trackSpan=10;
 for(let j=1;j<=32;j++)trackSpan=Math.max(trackSpan,positions(runLimit*j/32).spread*1.1);
 $('timer').max=Math.round(runLimit*100);raceStart=null;raceTime=0;raceFrame(0);
 for(let [n,profile] of profiles.entries()){
  const i=n===stockRuns.length?personal:n;
  $('end'+i).textContent=(CAR.estimated||CAR.partial&&!CAR.values[i]?.[2]?'≈':'')+fmt(profile.seconds,i===personal?2:1)+' с';$('ref'+i).textContent=fmt(i===personal?customCurve.hp.power:Model.catalog[i].hp)+' л. с.'
 }
 stopMeasure();
 if(drag){
  for(let [k,,lo,hi] of controls)$('zones-'+k)?.style.setProperty('--pos',(config[k]-lo)/(hi-lo)*100+'%');
  deferredUpdate=setTimeout(flushControls,100)
 }else{zones();drawChart()}
 live();dirty=true;syncPhone()
}
function live(){
 let p=Model.compute(config,rpm);
 $('hpLive').textContent=fmt(p.power);$('nmLive').textContent=fmt(p.torque);$('tempLive').textContent=fmt(p.heat);
 $('gRpm').textContent=fmt(rpm)+' об/мин';$('gPower').textContent=fmt(p.power)+' л. с.';$('gTorque').textContent=fmt(p.torque)+' Н·м';$('gWheel').textContent=fmt(p.wheelPower)+' л. с. на колёсах';
 $('chartRpm').value=rpm;
 if(chartSize){
  let {x,yP,yT}=chartSize;
  let k=x(rpm);$('cursor').setAttribute('x1',k);$('cursor').setAttribute('x2',k);
  for(let id of ['cp','ct']){$(id).setAttribute('cx',k);$(id).setAttribute('cy',id==='cp'?yP(p.power):yT(p.torque))}
 }
 Object.assign(engineFX,fxFor(CAR,config,p));
 updateProcess(p);phoneMonitor?.update(p);
 $('tele').className=p.heat>60?'hot':'';dirty=true;
}
function setRPM(v){rpm=Model.clamp(Math.round(v/20)*20,1000,Model.redline);$('rpm').value=rpm;$('rpmText').textContent=fmt(rpm);range('rpm');live()}
$('rpm').oninput=e=>{stopMeasure();setRPM(+e.target.value)};
$('chartRpm').oninput=e=>{stopMeasure();setRPM(+e.target.value)};
function stopMeasure(){
 measureStart=null;phoneMonitor?.syncButtons();$('pull').textContent='Замер';$('sweep').textContent=phoneView.matches?'Замер':'Запустить замер'
}
function measure(){
 if(measureStart!==null){stopMeasure();return}
 measureStart=performance.now();toggle(true);$('pull').textContent='Стоп';$('sweep').textContent='Остановить';setRPM(1000)
}
$('sweep').onclick=$('pull').onclick=measure;
$('play').addEventListener('click',stopMeasure);$('cycle').addEventListener('input',stopMeasure);
function drawChart(){
 let svg=$('chart'),w=svg.parentNode.clientWidth||600,h=w<480?238:285;
 let left=36,right=w-35,bottom=h-33,top=13,maxP=Math.max(200,Math.ceil(Math.max(currentCurve.hp.power,CAR.values[0][0])/100)*100),maxT=Math.ceil(Math.max(currentCurve.nm.torque,CAR.values[0][1])/100)*100;
 let x=r=>left+(r-1000)/(Model.redline-1000)*(right-left),yP=v=>bottom-v/maxP*(bottom-top),yT=v=>bottom-v/maxT*(bottom-top);
 chartSize={x,yP,yT};
 let a=[];svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.style.height=h+'px';
 for(let j=0;j<=4;j++){
  let y=bottom-j/4*(bottom-top);
  a.push('<path stroke="#d0dcd8" d="M'+left+' '+y+'H'+right+'"/><text text-anchor="end" fill="#d50011" x="'+(left-7)+'" y="'+(y+4)+'">'+j*maxP/4+'</text><text x="'+(right+6)+'" fill="#176c68" y="'+(y+4)+'">'+j*maxT/4+'</text>')
 }
 for(let r=1000;r<=Model.redline;r+=w<330?2000:1000){
  let X=x(r);
  a.push('<path stroke="#edf2f0" d="M'+X+' '+top+'V'+bottom+'"/><text x="'+X+'" text-anchor="middle" fill="#5b6965" y="'+(h-10)+'">'+r+'</text>')
 }
 let path=(pts,k,y,c,stock)=>'<path d="'+pts.map((o,i)=>(i?'L':'M')+x(o.r).toFixed(2)+' '+y(o[k]).toFixed(2)).join('')+'" stroke="'+c+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+(stock?'stroke-dasharray="5 6" opacity=".58" stroke-width="1.7"':'stroke-width="3"')+'/>';
 for(let stock of [true,false]){
  if(stock&&!modeFlags[2])continue;
  let p=stock?refs[0].points:currentCurve.points;
  if(modeFlags[0])a.push(path(p,'power',yP,'#d50011',stock));
  if(modeFlags[1])a.push(path(p,'torque',yT,'#176c68',stock))
 }
 a.push('<line id="cursor" y1="'+top+'" y2="'+bottom+'" stroke="#355a52"/><circle id="cp" fill="#d50011" stroke="white" r="'+(modeFlags[0]?5:0)+'"/><circle id="ct" fill="#176c68" stroke="white" r="'+(modeFlags[1]?5:0)+'"/>');
 svg.innerHTML=a.join('')
}
for(let [j,id] of ['lineP','lineT','lineStock'].entries())$(id).onclick=()=>{
 modeFlags[j]=!modeFlags[j];if(!modeFlags[0]&&!modeFlags[1])modeFlags[1-j]=true;
 ['lineP','lineT','lineStock'].forEach((el,k)=>$(el).setAttribute('aria-pressed',modeFlags[k]));drawChart();live()
};
new ResizeObserver(()=>{drawChart();live()}).observe($('chart').parentNode);
for(let [n,title] of [...stageNames(CAR),'Ваш вариант'].entries()){
 const i=n===stockRuns.length?personal:n;
 let lane=document.createElement('div');lane.className='lane lane'+(i===personal?3:Math.min(i,2));if(i!==personal)lane.dataset.stage=title;
 lane.innerHTML='<div class="carname"><b>'+title+'</b><small id="ref'+i+'"></small></div><div class="road" id="road'+i+'"><i class="trail"></i><div id="car'+i+'" class="runner"><div class="vehicle"><i class="wheel rear"></i><i class="wheel front"></i></div></div></div><div class="finish"><b id="end'+i+'"></b><small id="speed'+i+'"></small><strong class="split" id="split'+i+'"></strong></div>';
 $('lanes').append(lane)
}
function positions(t){
 const frames=profiles.map(r=>{
  const v=Acceleration.point(r,t);
  // Only for the moving camera. Do not extrapolate acceleration past the measured speed.
  v.distance=v.metres+max(0,t-r.seconds)*100/3.6;
  return v
 });
 const distances=frames.map(v=>v.distance),front=max(...distances);
 return {frames,front,spread:front-min(...distances)}
}
function raceFrame(t){
 raceTime=t;$('clock').textContent=fmt(t,2)+' с';$('timer').value=Math.round(t*100);range('timer');
 const {frames,front,spread}=positions(t),cameraStart=max(0,front-trackSpan);
 const finished=t>=runLimit;
 $('raceGuide').textContent=showGap?(t?'Разрыв '+fmt(spread,1)+' м':'Отрыв в метрах'):'0 → 100 км/ч';
 $('lanes').classList.toggle('racing',t>0&&!finished);
 for(let [n,r] of profiles.entries()){
  const i=n===stockRuns.length?personal:n;
  const v=frames[n],road=$('road'+i),gap=front-v.distance;
  const pct=showGap?100*Model.clamp((v.distance-cameraStart)/trackSpan):v.speed;
  road.style.setProperty('--pos',pct+'%');
  road.style.setProperty('--scroll',showGap?cameraStart*100/trackSpan+'%':'0%');
  road.style.setProperty('--rot',(showGap?v.distance:v.metres)*179+'deg');
  const best=r.seconds===fastest;
  road.parentNode.classList.toggle('bestRun',best&&t>=fastest);
  $('speed'+i).textContent=(v.done?'100':fmt(Math.floor(v.speed)))+' км/ч';
  $('speed'+i).classList.toggle('finished',v.done);
  $('split'+i).textContent=!t?'':finished||!showGap&&v.done?
   (best?'Лучшее':'+'+fmt(r.seconds-fastest,2)+' с'):showGap?(spread<.05?'Вровень':gap<.05?'Впереди':'−'+fmt(gap,1)+' м'):'';
 }
 $('race').textContent=raceStart!==null?'Пауза':t>=runLimit?'Повторить':t>0?'Продолжить':'Начать заезд';
}
function raceView(gap){
 showGap=gap;$('gapView').setAttribute('aria-pressed',gap);$('speedView').setAttribute('aria-pressed',!gap);raceFrame(raceTime)
}
$('gapView').onclick=()=>raceView(true);
$('speedView').onclick=()=>raceView(false);
$('slowRace').onclick=()=>{
 raceScale=raceScale===1?4:1;
 if(raceStart!==null)raceStart=performance.now()-raceTime*1000*raceScale;
 $('slowRace').setAttribute('aria-pressed',raceScale===4);
 $('slowRace').textContent=raceScale===1?'Замедлить ×4':'Обычная скорость'
};
$('timer').oninput=e=>{raceStart=null;raceFrame(+e.target.value/100)};
$('race').onclick=()=>{
 if(raceStart!==null)raceStart=null;
 else{if(raceTime>=runLimit)raceTime=0;raceStart=performance.now()-raceTime*1000*raceScale}
 raceFrame(raceTime)
};
$('rewind').onclick=()=>{raceStart=null;raceFrame(0)};
function animateDashboard(now){
 requestAnimationFrame(animateDashboard);
 if(measureStart!==null){let frac=Model.clamp((now-measureStart)/8500);setRPM(1000+frac*(Model.redline-1000));if(frac>=1)stopMeasure()}
 if(raceStart!==null){let t=Model.clamp((now-raceStart)/(1000*raceScale),0,runLimit);if(t>=runLimit)raceStart=null;raceFrame(t)}
}
// The responsive controls need to be mounted before the first refresh.
