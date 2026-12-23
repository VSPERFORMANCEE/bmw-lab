// All controls use the same profile, simulation and WebGL scene as the desktop page.
const phoneNav=document.querySelector('nav'),mainEl=document.querySelector('main');
const mobileSections=['engine','setup','plot','limits','sprint','questions'];
const dockLabels=['Мотор','Тюнинг','График','Риски','Разгон','FAQ'];
const dockIcons=[
 'M3 9h3l3-3h7v3h3v3h2v6h-3v-2h-2v3H8l-3-3H3z M9 3h7M12 3v3 M1 11v4',
 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 'M3 3v17h18M6 15l4-5 4 2 6-8',
 'M12 3 2 20h20L12 3z M12 9v4m0 3v.2',
 'M3 18a10 10 0 1 1 18 0H3z M12 15l5-6 M5 12l1 .5 M12 6v1',
 'M22 11a10 9 0 0 1-13 8.6L3 22l1-5A10 9 0 1 1 22 11z M9 9a3 3 0 1 1 5 2l-2 1.5 M12 15.5v.1'
];
function miniIcon(path){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'}
const navLinks=[...phoneNav.querySelectorAll('a')];
phoneNav.setAttribute('aria-label','Разделы симулятора');
navLinks.forEach((a,i)=>{
 a.innerHTML='<span class="wideLabel">'+a.textContent+'</span><span class="phoneOnly">'+miniIcon(dockIcons[i])+dockLabels[i]+'</span>';
 a.addEventListener('click',e=>{
  if(!phoneView.matches||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  const id=mobileSections[i];
  if(id==='setup')switchTab(false);
  if(location.hash!==a.hash)history.replaceState(null,'',a.hash);
  goPhone(id)
 })
});
const lab=$('lab'),carhead=$('carhead'),moveInfo=document.querySelector('.disclaimer');
moveInfo.lastElementChild.className='wideLabel';
moveInfo.insertAdjacentHTML('beforeend','<span class="phoneOnly"><strong>Учебная модель.</strong> Результаты примерные. Настройки нельзя переносить в ЭБУ автомобиля.</span>');
const buildProfiles=(name,element)=>{
 const wrap=document.createElement('div');wrap.className='phoneOnly quickProfiles';
 wrap.innerHTML='<div class="seg" role="group" aria-label="'+name+'">'+$('tune').innerHTML+'</div>';
 for(const b of wrap.querySelectorAll('button'))b.onclick=()=>selectTune(+b.dataset.tune);
 element.after(wrap);return wrap
};
const priceLink=$('setup').querySelector('.priceLink');
const engineProfiles=buildProfiles('Программа двигателя',carhead);
buildProfiles('Программа на графике',$('plot').querySelector('.heading'));
engineProfiles.insertAdjacentHTML('beforeend','<div class="peakLine" aria-live="polite"><span>Макс.</span><strong id="quickHP"></strong><strong id="quickNM"></strong><span>0–100 <b id="quickRun"></b></span></div>');
const largeProfiles=buildProfiles('Программа в режиме просмотра',$('mobilePart'));
largeProfiles.classList.add('largeProfiles');
const focusBtn=document.createElement('button');
focusBtn.className='square phoneOnly';focusBtn.id='expandEngine';
focusBtn.innerHTML=icon('full');focusBtn.setAttribute('aria-label','Развернуть двигатель');
$('markers').after(focusBtn);
// A drag may start on a moving hotspot. Capture it on the canvas like any
// other drag, and remember the initial target only for a stationary tap.
let touchedPin=null;
if(renderer){
 const surface=renderer.domElement;
 const down=surface.onpointerdown, up=surface.onpointerup;
 surface.onpointerdown=e=>{touchedPin=null;down(e)};
 $('pins').addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!phoneView.matches)return;
  const pin=e.target.closest('.pin');
  if(!pin)return;
  touchedPin=e.isPrimary?{pin,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  down(e)
 });
 surface.addEventListener('pointermove',e=>{
  if(touchedPin&&Math.hypot(e.clientX-touchedPin.x,e.clientY-touchedPin.y)>6)touchedPin=null
 });
 surface.onpointerup=e=>{
  if(touchedPin?.id===e.pointerId){
   const {pin}=touchedPin;touchedPin=null;surface.onpointercancel(e);pin.click()
  }else up(e)
 };
 surface.addEventListener('pointercancel',()=>{touchedPin=null})
}
function viewEngine(on){
 if(on===immersive)return;
 immersive=on;
 document.documentElement.classList.toggle('viewEngine',on);
 focusBtn.setAttribute('aria-label',on?'Свернуть двигатель':'Развернуть двигатель');
 focusBtn.setAttribute('aria-pressed',String(on));focusBtn.innerHTML=icon(on?'close':'full');
 for(const e of [document.querySelector('header'),moveInfo,phoneNav,carhead,engineProfiles,priceLink,$('setup'),document.querySelector('.tail')])e.inert=on;
 focusBtn.focus({preventScroll:true});
 setHint();
 dirty=true
}
focusBtn.onclick=()=>viewEngine(!immersive);
// Some touch browsers suppress the click immediately after a two-finger gesture.
let expandTouch;
focusBtn.addEventListener('touchstart',e=>{
 expandTouch=e.touches.length===1?e.touches[0]:null
},{passive:true});
focusBtn.addEventListener('touchend',e=>{
 const end=e.changedTouches[0],start=expandTouch;expandTouch=null;
 if(!start||e.touches.length||!e.cancelable||Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>9)return;
 e.preventDefault();viewEngine(!immersive)
},{passive:false});
document.addEventListener('keydown',e=>{if(immersive&&e.key==='Escape')viewEngine(false)});
const originalHint=$('hint').innerHTML;
function setHint(){
 if(!phoneView.matches){if(selected==='all')$('hint').innerHTML=originalHint;return}
 $('hint').textContent=selected!=='all'?'↺  Общий вид':immersive?'Вращайте пальцем · Масштаб щипком':'Смахните вбок для поворота или нажмите на деталь'
}
$('mobileTitle').insertAdjacentHTML('beforebegin','<button id="partBefore" aria-label="Предыдущая деталь">'+icon('left')+'</button><button id="partAfter" aria-label="Следующая деталь">'+icon('right')+'</button>');
function stepPart(d){
 const list=keys.filter(k=>k!=='all');focusPart(list[(list.indexOf(selected)+d+list.length)%list.length])
}
$('partBefore').onclick=()=>stepPart(-1);$('partAfter').onclick=()=>stepPart(1);
function showPartOnPhone(){
 setHint();
 if(immersive||selected==='all')return;
 const y=stage.getBoundingClientRect();
 if(y.top< -10||y.bottom>innerHeight-phoneNav.offsetHeight-130)stage.scrollIntoView({block:'start'})
}
const chosen=$('part').onchange;
$('part').onchange=e=>{chosen(e);if(phoneView.matches)stage.scrollIntoView({block:'start'})};
for(const id of ['prev','next']){
 const action=$(id).onclick;
 $(id).onclick=()=>{action();if(phoneView.matches)stage.scrollIntoView({block:'start'})}
}
const precise=[];
for(const [k,label] of controls){
 const input=$('val-'+k),wrap=document.createElement('div');wrap.className='precise';
 input.before(wrap);
 const adjust=dir=>{
  const b=document.createElement('button');b.className='phoneOnly nudge';b.type='button';
  b.innerHTML=icon(dir===1?'plus':'minus');b.setAttribute('aria-label',(dir===1?'Увеличить. ':'Уменьшить. ')+label);
  b.onclick=()=>{if(dir>0)input.stepUp();else input.stepDown();change(k,+input.value)};
  return b
 };
 const minus=adjust(-1),plus=adjust(1);wrap.append(minus,input,plus);precise.push({input,minus,plus})
}
// The setup panel shares the engine, crank angle and WebGL context with the full view.
// When the full view is offscreen render only the compact view at its own resolution.
function makeMonitor(){
 const panel=document.createElement('div'),stick=$('tune').parentElement;
 panel.id='tuneMonitor';
 panel.innerHTML='<button id="detailView" aria-pressed="false" aria-label="Увеличить цилиндры">'+
  '<canvas aria-hidden="true"></canvas><span></span></button>'+
  '<div class="readings"><label class="miniSpeed" for="tuneRpm"><b id="miniRpm"></b> об/мин</label>'+
  '<input type="range" min="1000" max="'+Model.redline+'" step="20" id="tuneRpm" aria-label="Обороты при настройке">'+
  '<div class="miniGauge"><span>Впуск</span><strong id="miniTemp"></strong></div>'+
  '<i id="miniHeat"></i><div class="miniGauge"><span>'+(CAR.diesel?'Жёсткое сгорание':'Риск детонации')+'</span></div><i id="miniKnock"></i>'+
  '<div class="miniActions"><button id="miniPlay"></button><button id="miniPull">Замер</button></div></div>';
 $('tune').after(panel);stick.classList.add('withMonitor');
 const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 const mini=$('detailView'),play=$('miniPlay'),pull=$('miniPull');
 const cycleView=document.createElement('button');
 cycleView.id='miniOptic';panel.append(cycleView);
 const choices=[...document.querySelectorAll('[data-lens]')];
 cycleView.onclick=()=>{
  const i=choices.findIndex(b=>b.dataset.lens===lens);
  choices[(i+1)%choices.length].click();
  zoomed=lens==='shock';viewLabel();dirty=true
 };
 const speed=$('tuneRpm');
 speed.oninput=()=>{stopMeasure();setRPM(+speed.value)};
 let zoomed=lens==='shock',independent=false,lastPlaying,visible=false;
 function viewLabel(){
  mini.setAttribute('aria-pressed',zoomed);
  mini.setAttribute('aria-label',zoomed?'Показать весь мотор':'Увеличить цилиндры');
  mini.querySelector('span').innerHTML=icon(zoomed?'minus':'plus')+(zoomed?'Весь мотор':'Цилиндры')
 }
 mini.onclick=()=>{zoomed=!zoomed;viewLabel();dirty=true};
 viewLabel();
 play.onclick=()=>{$('play').click();syncButtons()};
 pull.onclick=()=>{measure();syncButtons()};
 function syncButtons(){
  if(lastPlaying!==playing){
   lastPlaying=playing;play.innerHTML=icon(playing?'pause':'play');
   play.setAttribute('aria-label',playing?'Приостановить мотор':'Запустить мотор')
  }
  const running=measureStart!==null;
  if(pull.classList.contains('measuring')!==running){
   pull.classList.toggle('measuring',running);pull.textContent=running?'Стоп':'Замер'
  }
 }
 function update(p){
  if(!phoneView.matches)return;
  syncButtons();
  const i=choices.findIndex(b=>b.dataset.lens===lens);
  if(cycleView.dataset.lensName!==lens){
   if(lens==='shock'||cycleView.dataset.lensName==='shock'){zoomed=lens==='shock';viewLabel()}
   cycleView.dataset.lensName=lens;cycleView.textContent=choices[i].textContent+' ↻';
   cycleView.setAttribute('aria-label','Переключить вид на «'+choices[(i+1)%choices.length].textContent+'»')
  }
  $('miniRpm').textContent=fmt(rpm);
  speed.value=rpm;range('tuneRpm');
  $('miniTemp').textContent=fmt(p.heat)+' °C';
  panel.classList.toggle('hotIntake',p.heat>50);
  panel.classList.toggle('knocking',p.knock>.15);
  $('miniHeat').style.setProperty('--reading',Math.round(Model.clamp((p.heat-15)/65)*100)+'%');
  $('miniKnock').style.setProperty('--reading',Math.round(engineFX.knock*100)+'%')
 }
 function leave(){
  if(!independent)return;
  independent=false;layout();resize();lastFrame=0
 }
 function show(on){
  if(visible===on)return;
  visible=on;if(!visible)leave();
  dirty=true;lastFrame=0
 }
 function size(){
  const ratio=min(devicePixelRatio,1.65),w=Math.round(mini.clientWidth*ratio),h=Math.round(mini.clientHeight*ratio);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true}
  $('setup').style.setProperty('--monitor-offset',stick.offsetHeight+6+'px')
 }
 const observer=new ResizeObserver(size);observer.observe(mini);observer.observe(stick);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>show(entry.isIntersecting)).observe(mini);
 else{
  const check=()=>{const r=mini.getBoundingClientRect();show(r.width>0&&r.top<innerHeight&&r.bottom>0)};
  addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check()
 }
 function copy(){
  const source=renderer.domElement,w=canvas.width,h=canvas.height;
  const scale=min(source.width/w,source.height/h);
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(source,(source.width-w*scale)/2,(source.height-h*scale)/2,w*scale,h*scale,0,0,w,h)
 }
 function draw(){
  independent=true;
  const width=canvas.width,height=canvas.height;
  if(renderer.domElement.width!==width||renderer.domElement.height!==height){
   renderer.setPixelRatio(1);renderer.setSize(width,height,false);screenFX?.resize()
  }
  camera.aspect=width/height;camera.updateProjectionMatrix();
  const spec=motor.spec,oneBank=spec?.dual&&zoomed;
  // A cutaway stays visible here even when the main viewer is in exploded or exterior mode.
  for(const g of Object.values(layers)){
   g.position.set(0,0,0);
   g.visible=g.userData.show!=='outside'&&!(oneBank&&g.userData.b===1)&&!(zoomed&&['timing','turbo'].includes(g.userData.part))
  }
  for(const [i,o] of fires.entries())o.visible=!oneBank||i<spec.length;
  shadow.visible=!zoomed;shadow.position.y=-169;
  const target=zoomed?(spec?motor.focus.clone():V(-132,188,0)):V(...parts.all[3]);
  if(zoomed)target.x+=spec?spec.spacing*.75:66;
  const yaw=zoomed?-5:spec?.flat?-14:-17;
  const pitch=spec?.flat?78:spec?.dual?(zoomed?38:-12):zoomed?3:8;
  const fullHeight=spec?(spec.flat?740:spec.dual?536:508):619;
  const fullWidth=spec?spec.span+275:704;
  const span=zoomed?max(152,226/camera.aspect):max(fullHeight,fullWidth/camera.aspect);
  const a=yaw*rad,b=pitch*rad,d=span/(2*Math.tan(camera.fov*rad/2));
  camera.position.copy(target).addScaledVector(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),d);
  camera.lookAt(target);camera.updateMatrixWorld();
  motor.renderStep(angle,rot,rpm,engineFX,CAR.cc);
  if(screenFX)screenFX.draw();else renderer.render(scene,camera);
  copy()
 }
 return {get visible(){return visible&&phoneView.matches&&!immersive},get active(){return this.visible&&!engineVisible},leave,draw,copy,update,syncButtons}
}
if(renderer)phoneMonitor=makeMonitor();
function syncPhone(){
 $('quickHP').textContent=$('power').textContent+' л. с.';
 $('quickNM').textContent=$('torque').textContent+' Н·м';
 $('quickRun').textContent=$('accel').textContent+' с';
 for(const {input,minus,plus} of precise){
  minus.disabled=+input.value<=+input.min;plus.disabled=+input.value>=+input.max
 }
 phoneNav.dataset.level=String(currentCurve.level)
}
function goPhone(id){
 if(id==='engine'){
  if(selected!=='all')switchTab(true);
  if(innerHeight<720||selected!=='all')engineProfiles.scrollIntoView({block:'start'});
  else window.scrollTo(0,0)
 }
 else if(id==='setup'&&phoneMonitor){
  const before=$('setup').querySelector('.powertrain');
  window.scrollTo(0,scrollY+before.getBoundingClientRect().bottom)
 }
 else $(id).scrollIntoView({block:'start'});
 markSection()
}
let scrollQueued=false;
function markSection(){
 scrollQueued=false;if(!phoneView.matches||immersive)return;
 let active=0,threshold=Math.min(170,innerHeight*.28);
 for(let i=1;i<mobileSections.length;i++)if($(mobileSections[i]).getBoundingClientRect().top<=threshold)active=i;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)active=5;
 navLinks.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
function queueMark(){if(!scrollQueued&&phoneView.matches){scrollQueued=true;requestAnimationFrame(markSection)}}
addEventListener('scroll',queueMark,{passive:true});addEventListener('resize',queueMark);
const originalState=$('state').onclick;
$('state').onclick=()=>phoneView.matches?goPhone('limits'):originalState();
$('jump').addEventListener('click',()=>{if(phoneView.matches)stage.scrollIntoView({block:'start'})});
const desktopBack=$('backSetup').onclick;
$('backSetup').onclick=()=>{desktopBack();if(phoneView.matches)goPhone('setup')};
function layoutPhone(){
 if(phoneView.matches){
  mainEl.prepend(carhead,engineProfiles,priceLink)
 }else{
  viewEngine(false);$('setup').prepend(carhead,engineProfiles,priceLink);
  navLinks.forEach(a=>a.removeAttribute('aria-current'))
 }
 $('sweep').textContent=measureStart===null?(phoneView.matches?'Замер':'Запустить замер'):'Остановить';
 setHint();queueMark();if(config)phoneMonitor?.update(Model.compute(config,rpm))
}
phoneView.addEventListener('change',layoutPhone);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 engineVisible=entry.isIntersecting;
 if(engineVisible)phoneMonitor?.leave();lastFrame=0;dirty=true
}).observe(stage);
layoutPhone();refresh();requestAnimationFrame(animateDashboard);
