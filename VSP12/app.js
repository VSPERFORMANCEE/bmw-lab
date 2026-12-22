const $=id=>document.getElementById(id);
const icons={info:'M12 11v6 M12 7v.5 M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',full:'M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5',plus:'M4 12h16M12 4v16',pin:'M12 2v3M2 12h3M12 19v3M19 12h3M20 12a8 8 0 1 1-16 0a8 8 0 0 1 16 0M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0',minus:'M4 12h16',reset:'M4 10a8.6 8.6 0 1 1 1.2 7M4 4v6h6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',close:'M5 5l14 14M19 5L5 19',pause:'M8 6v12M16 6v12',play:'M7 4l12 8-12 8Z',orbit:'M3 12c0-6 18-6 18 0s-18 6-18 0M17 7l4 4 1-5M10 3c-3 6-3 12 0 18M14 3c3 6 3 12 0 18'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('i[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const parts={
 all:['Двигатель в сборе','Четыре поршня передают усилие на общий коленвал. За два его оборота в каждом цилиндре один раз сгорает смесь.','Программа управляет наддувом, впрыском и зажиганием. Выберите Stage и сравните показатели.',[14,118,0],1,-28,10],
 piston:['Поршни и шатуны','Газы давят на днище поршня. Через палец и шатун это усилие поворачивает коленвал. Кольца уплотняют цилиндр.','С ростом момента увеличивается нагрузка на поршень и шатун. Ход поршня остаётся равным 92,8 мм.',[-26,113,12],1.90,-19,8],
 crank:['Коленвал','Шатунные шейки смещены от оси на 46,4 мм. Поэтому за пол-оборота от верхней точки до нижней поршень проходит 92,8 мм.','Чем выше момент, тем больше нагрузка на вкладыши. При настройке важна плавная подача тяги на низких оборотах.',[0,3,0],1.46,-18,14],
 valves:['Распредвалы и клапаны','Два вала управляют 16 клапанами. Кулачок через привод открывает клапан, а пружина возвращает его на седло.','Положение распредвалов влияет на наполнение цилиндров. Здесь показан один условный профиль фаз.',[-37,285,22],2.25,-22,19],
 timing:['Цепь ГРМ','На два оборота коленвала приходится один оборот распредвалов. Цепь связывает их, а фазорегуляторы меняют моменты открытия клапанов.','Прошивка может менять целевые фазы. Износ цепи или натяжителя программно устранить нельзя.',[-210,181,0],1.35,-74,9],
 turbo:['Турбокомпрессор','Выхлоп вращает турбинное колесо. На том же валу компрессор сжимает воздух для цилиндров. Посмотрите на лопатки со стороны входа.','Больше воздуха позволяет добавить топливо. Рост наддува повышает температуру воздуха и нагрузку на турбину.',[281,208,-89],2.42,-7,6],
 fuel:['Впрыск топлива','Рампа подводит бензин под давлением к форсункам. Во время впуска в разрезе виден условный факел непосредственного впрыска.','С ростом массы воздуха требуется больше топлива. Производительность насоса и форсунок ограничивает прибавку.',[0,221,61],1.86,14,6],
 spark:['Свечи и катушки','Катушка создаёт высокое напряжение. В конце сжатия искра между электродами свечи поджигает смесь.','Угол зажигания влияет на отдачу. При детонации ЭБУ сдвигает зажигание, чтобы снизить нагрузку.',[-46,258,5],2.35,-16,4],
 head:['Головка блока','В головке находятся камеры сгорания, каналы, свечи и клапаны. Выпускной коллектор встроен в головку и охлаждается жидкостью.','Температура на выпуске ограничивает длительную нагрузку. Охлаждение помогает сохранять тягу.',[12,295,-15],1.63,23,22],
 block:['Блок цилиндров','Четыре цилиндра диаметром 82,5 мм образуют рабочий объём 1 984 см³. Красная кромка показывает плоскость разреза.','Чип-тюнинг не меняет объём цилиндров. Дополнительная тяга связана с массой воздуха, топливом и моментом зажигания.',[0,125,0],1.52,-14,10],
 intake:['Впускной коллектор','После охлаждения сжатый воздух через дроссель и четыре канала поступает к впускным клапанам.','ЭБУ согласует положение дросселя и наддув с запрошенным моментом. При нагреве плотность воздуха падает.',[5,178,132],1.54,24,7]
};
if(typeof CAR!=='undefined'&&CAR.cc===1798){
 parts.piston[2]=parts.piston[2].replace('92,8','84,1');
 parts.crank[1]=parts.crank[1].replace('46,4','42,05').replace('92,8','84,1')
}
const keys=Object.keys(parts),programs=[[220,350,'6,5',1],[310,450,'5,6',1.31],[330,480,'5,4',1.53]];
for(let k of keys)$('part').add(new Option(parts[k][0],k));
let mode='cut',selected='all',tune=0,angle=82,rot=0,rpm=2400,slow=60,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,pinsOn=true;
let cam={yaw:-28,pitch:10,zoom:1,center:V(14,118,0),apart:0},goal={...cam,center:cam.center.clone()};
let phoneMonitor;
let W,H,renderer,scene,camera,screenFX,shadow,dirty=true,stage=$('stage'),lastFrame,still=0;
function textInfo(){
 let a=programs[tune],p=parts[selected];
 for(let [i,id] of ['power','torque','accel'].entries())$(id).textContent=a[i];
 $('desc').textContent=p[1];$('part').value=selected;
 $('topic').textContent=tune?('Stage '+tune+'  ·  +'+(a[0]-220)+' л. с.  /  +'+(a[1]-350)+' Н·м'):'Что меняет чип-тюнинг';
 $('effect').textContent=selected==='all'&&tune?['','По сравнению со стоком двигатель получает больше воздуха и топлива. Посмотрите, как меняется свечение при рабочем ходе.','Программа рассчитана на доработанный автомобиль. Яркость горения и скорость турбины в модели условные.'][tune]:p[2];
 for(let b of document.querySelectorAll('[data-tune]')){b.classList.toggle('active',+b.dataset.tune===tune);b.setAttribute('aria-pressed',+b.dataset.tune===tune)}
 dirty=true
}
let isolated=false,alpha=1;
const covers=[shell,headCover,intake];
const ghost=new T.MeshStandardMaterial({color:0x91c5d5,metalness:.3,roughness:.36,transparent:true,opacity:.2,depthWrite:false,side:T.FrontSide});
for(let g of covers)g.traverse(o=>{if(o.isMesh)o.userData.original=o.material});
$('opacity').oninput=e=>{alpha=Number(e.target.value)/100;$('op').textContent=e.target.value+'%';range('opacity');layout()};
range('opacity');
$('solo').onclick=()=>{isolated=!isolated;layout()};
function layout(){
 $('glass').hidden=mode!=='outside'||selected!=='all';
 $('solo').hidden=selected==='all';
 $('solo').textContent=isolated?'Показать двигатель':'Только узел';
 $('solo').setAttribute('aria-pressed',isolated);
 let glass=mode==='outside'&&selected==='all'&&alpha<1;
 ghost.opacity=alpha*.55;
 for(let g of covers)g.traverse(o=>{if(o.isMesh){o.material=glass?ghost:o.userData.original;o.castShadow=!glass}});

 for(let g of Object.values(layers)){
  let {show,part}=g.userData;g.visible=show==='both'||show==='cut'&&mode!=='outside'||show==='outside'&&mode!=='cut';
  if(mode==='apart'&&(g===headCover||g===shell))g.visible=false;
  if(mode==='cut'&&selected==='spark'&&[inj,valves].includes(g))g.visible=false;
  if(mode==='cut'&&selected==='valves'&&[inj,plug].includes(g))g.visible=false;
  if(mode==='cut'&&selected==='turbo'&&[head,inj].includes(g))g.visible=false;
 }
 if(isolated)for(let g of Object.values(layers))g.visible=g.userData.part===selected&&g.userData.show!=='outside'||selected==='intake'&&g===intake;
 if(glass&&alpha===0)for(let g of covers)g.visible=false;
 for(let o of fires)o.visible=(mode==='cut'||glass)&&selected!=='turbo'&&!isolated;
 if(shadow)shadow.visible=!isolated;
 for(let b of document.querySelectorAll('[data-mode]')){let on=b.dataset.mode===mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)}
 dirty=true
}
function focusPart(k,keepMode=false){
 if(!keepMode)mode=k==='intake'?'outside':k==='all'?mode:'cut';
 isolated=false;selected=k;let p=parts[k];goal.center.set(...p[3]);goal.zoom=p[4];goal.yaw=p[5]+360*Math.round((cam.yaw-p[5])/360);goal.pitch=p[6];
 goal.apart=mode==='apart'?1:0;
 if(mode==='apart'){goal.center.set(124,143,0);goal.zoom=W<650?.51:.59;goal.yaw=-25;goal.pitch=22}
 $('hint').textContent=k==='all'?'Вращайте модель и нажимайте на детали':'↺  Общий вид   ·   '+p[0];
 $('hint').style.background=k==='all'?'':'#fffffff2';$('hint').style.pointerEvents=k==='all'?'none':'auto';$('hint').style.cursor='pointer';
 textInfo();layout()
}
$('part').onchange=e=>focusPart(e.target.value);
$('prev').onclick=()=>focusPart(keys[(keys.indexOf(selected)+keys.length-1)%keys.length]);
$('next').onclick=()=>focusPart(keys[(keys.indexOf(selected)+1)%keys.length]);
$('home').onclick=$('hint').onclick=()=>focusPart('all');
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
if(!document.fullscreenEnabled)$('full').style.display='none';
for(let b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;focusPart('all',true)};
for(let b of document.querySelectorAll('[data-tune]'))b.onclick=()=>{tune=+b.dataset.tune;textInfo()};
function toggle(on){
 playing=on;$('play').innerHTML='<i>'+icon(on?'pause':'play')+'</i>';$('play').setAttribute('aria-label',on?'Пауза':'Запустить');dirty=true
}
$('play').onclick=()=>toggle(!playing);
function zoom(f){goal.zoom=min(5,max(.37,goal.zoom*f));dirty=true}
$('zin').onclick=()=>zoom(1.25);$('zout').onclick=()=>zoom(.8);
$('markers').onclick=()=>{pinsOn=!pinsOn;$('markers').classList.toggle('active',pinsOn);$('markers').setAttribute('aria-pressed',pinsOn);dirty=true};
function range(id){let e=$(id);e.style.setProperty('--v',100*(e.value-e.min)/(e.max-e.min)+'%')}
$('rpm').oninput=e=>{rpm=+e.target.value;$('rpmText').textContent=rpm.toLocaleString('ru-RU');range('rpm');dirty=true};
$('slow').onchange=e=>{slow=+e.target.value};
$('cycle').oninput=e=>{toggle(false);angle=+e.target.value;rot=angle*rad*3.4;dirty=true};
range('rpm');toggle(playing);textInfo();layout();
const labels=['Работа','Выпуск','Впуск','Сжатие'],inks=['#ae4200','#594c41','#0068a3','#6242a6'];
let previous='';
function readout(states){
 $('cycle').value=Math.round(angle);$('angle').textContent=Math.round(angle)+'°';range('cycle');
 let v=states.map(s=>Math.floor(s.t/180));if(v.join()===previous)return;previous=v.join();
 $('phase').innerHTML=v.map((t,i)=>'<div style="color:'+inks[t]+'"><b>'+(i+1)+'</b>'+labels[t]+'</div>').join('')
}
const pins=[];
for(let [part,g,at] of [['timing',timing,[-238,321,42]],['valves',valves,[86,326,53]],['piston',rods,[-44,135,39]],['crank',crank,[87,0,45]],['turbo',turbo,[282,235,-46]],['fuel',inj,[-137,257,100]],['intake',intake,[0,124,170]],['spark',plug,[38,382,12]]]){
 let b=document.createElement('button');b.className='pin';b.setAttribute('aria-label',parts[part][0]);b.innerHTML='<span>'+parts[part][0]+'</span>';b.onclick=()=>focusPart(part);$('pins').append(b);pins.push({b,g,at,part})
}
function project(){
 let shown=[];
 for(let {b,g,at,part} of pins){
  let p=V(...at);if(part==='piston')p.y=pistons[1].position.y+12;
  p.add(g.position).project(camera);
  let x=(p.x+1)*W*.5,y=(1-p.y)*H*.5;
  let visible=pinsOn&&selected==='all'&&g.visible&&x>17&&x<W-17&&y>65&&y<H-42&&!(x>W-79&&y>H-184)&&!shown.some(([u,v])=>Math.hypot(u-x,v-y)<43);
  if(mode==='outside'&&alpha>.4&&['timing','valves','crank','piston','fuel'].includes(part))visible=false;
  if(mode!=='apart'&&Math.cos(cam.yaw*rad)<-.1&&part!=='turbo')visible=false;
  if(visible){shown.push([x,y]);b.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)'}
  b.style.display=visible?'flex':'none'
 }
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;camera.aspect=W/H;camera.updateProjectionMatrix();renderer.setPixelRatio(min(1.5,devicePixelRatio));renderer.setSize(W,H);screenFX?.resize();dirty=true
}
function frame(now){
 requestAnimationFrame(frame);
 let dt=min(.12,(now-(lastFrame||now))/1000);lastFrame=now;
 if(document.hidden||(!dirty&&!playing))return;if(stage.getBoundingClientRect().bottom<0&&!dirty)return;
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let step=reduced?1:1-Math.exp(-11*dt),remaining=cam.center.distanceTo(goal.center);cam.center.lerp(goal.center,step);
 for(let k of ['zoom','pitch','yaw','apart']){let d=goal[k]-cam[k];cam[k]+=d*step;remaining+=abs(d)*100}
 dirty=remaining>.01;
 if(playing){
  angle=(angle+dt*6*rpm/slow)%720;rot+=dt*6*rpm/slow*rad*(2.15+.9*tune+rpm/4200)
 }
 if(phoneMonitor?.active){phoneMonitor.draw();return}
 phoneMonitor?.leave();
 for(let g of Object.values(layers))g.position.set(...g.userData.move).multiplyScalar(cam.apart);
 intake.position.x=370*cam.apart;intake.position.z=235*cam.apart;shadow.position.y=-169-138*cam.apart;
 let st=runMotor(angle,rot,typeof CAR==='undefined'?1984:CAR.cc);gases(st,programs[tune][3],rpm/6500);readout(st);
 let span=max(608*H/max(100,H-100),746/camera.aspect)/cam.zoom;
 let a=cam.yaw*rad,b=cam.pitch*rad;
 let d=span/(2*Math.tan(camera.fov*rad/2));
 let target=cam.center.clone();target.y+=span*(W<600?12:11)/H;
 camera.position.copy(target).addScaledVector(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),d);camera.lookAt(target);camera.updateMatrixWorld();
 project();if(screenFX)screenFX.draw();else renderer.render(scene,camera)
 if(phoneMonitor?.visible)phoneMonitor.copy()
}
function interact(){
 const c=renderer.domElement,ptr=new Map();let start=null,dist=0,mid=null;
 c.oncontextmenu=e=>e.preventDefault();
 function pan(dx,dy){let scale=camera.position.distanceTo(cam.center)*.43/H;
  goal.center.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),-dx*scale).addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*scale)}
 function pair(){let [a,b]=[...ptr.values()];return [a.distanceTo(b),a.clone().lerp(b,.5)]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ptr.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));start=ptr.size===1&&e.button===0?[e.clientX,e.clientY]:null;if(ptr.size===2)[dist,mid]=pair()};
 c.onpointermove=e=>{
  let p=ptr.get(e.pointerId);if(!p)return;
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.set(e.clientX,e.clientY);
  if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)start=null;
  if(ptr.size===2){let [d,m]=pair();zoom(d/max(1,dist));pan(m.x-mid.x,m.y-mid.y);dist=d;mid=m}
  else if(e.buttons===2||e.shiftKey)pan(dx,dy);
  else {goal.yaw-=dx*.38;goal.pitch=min(84,max(-74,goal.pitch+dy*.32))}
  dirty=true
 };
 c.onpointercancel=e=>{ptr.delete(e.pointerId);start=null};
 c.onpointerup=e=>{
  ptr.delete(e.pointerId);if(!start)return;start=null;
  let r=c.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera({x:2*(e.clientX-r.left)/W-1,y:1-2*(e.clientY-r.top)/H},camera);
  let hit=ray.intersectObjects(Object.values(layers).filter(g=>g.visible&&(mode!=='outside'||alpha>.4||selected!=='all'||!covers.includes(g))),true)[0];
  if(hit){let g=hit.object;while(!g.userData.part&&g.parent)g=g.parent;focusPart(g.userData.part===selected?'all':g.userData.part||'all')}
  else if(selected!=='all')focusPart('all')
 };
 c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{passive:false});
 stage.onkeydown=e=>{
  if(e.target!==stage)return;
  let fn={' ':()=>toggle(!playing),ArrowLeft:()=>goal.yaw-=10,ArrowRight:()=>goal.yaw+=10,ArrowUp:()=>goal.pitch=min(84,goal.pitch+8),ArrowDown:()=>goal.pitch=max(-74,goal.pitch-8),'+':()=>zoom(1.2),'-':()=>zoom(.8),Home:()=>focusPart('all')}[e.key];if(fn){fn();dirty=true;e.preventDefault()}
 }
}
function init(){
 scene=new T.Scene();scene.add(sceneRoot);camera=new T.PerspectiveCamera(24,1,2,9000);
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}
 catch(e){$('loading').hidden=true;$('fallback').hidden=false;document.body.classList.add('static');for(let el of ['drive','cam','hint'])$(el).style.display='none';document.querySelector('.topline').style.display='none';document.querySelector('.phases').style.display='none';return}
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.91;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 shadow=environment(renderer,scene);if(renderer.capabilities.isWebGL2)screenFX=postprocess();stage.prepend(renderer.domElement);$('loading').hidden=true;
 new ResizeObserver(resize).observe(stage);resize();interact();requestAnimationFrame(frame)
}
init();
