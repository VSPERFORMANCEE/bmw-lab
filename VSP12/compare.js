let resetGarage,pickingSide;
$('garage').addEventListener('click',e=>{
 const a=e.target.closest('a.version');
 if(!a||!pickingSide)return;
 e.preventDefault();
 const c=CARS.find(c=>c.slug+'.html'===a.getAttribute('href'));
 if(!c)return;
 pickingSide.value=c.id;
 $('garage').close();
 updateComparison()
});
function openGarage(side=null){
 pickingSide=side;
 const root=$('garage').querySelector('.finder');
 if(!resetGarage)resetGarage=mountFinder(root,CARS,CAR);
 resetGarage(side?CARS.find(c=>c.id===+side.value):CAR);
 $('garage').showModal();
 const list=root.querySelector('.matches'),active=list.querySelector('[aria-current]');
 if(active)list.scrollTop+=active.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.35
}
$('switchCar').onclick=()=>openGarage();
for(const b of document.querySelectorAll('[data-exit]'))b.onclick=()=>b.closest('dialog').close();
for(const dlg of [$('compare'),$('garage')])dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const b=dlg.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
});
const sides=[],simulators=new Map([[CAR.id,{Model,Acceleration}]]);
const orderedCars=[...CARS].sort((a,b)=>a.brand.localeCompare(b.brand)||a.name.localeCompare(b.name)||a.years.localeCompare(b.years)||a.values[0][0]-b.values[0][0]);
let compareAngle=0,compareView='motor',compareSpeed=2400,compareDirty=true,compareRunning=false,previousTime=0;
let savedView;
for(let i=0;i<2;i++){
 const node=document.createElement('div');node.className='twin';
 const tag=i?'Б':'А';
 node.innerHTML='<button class="pickSide" aria-haspopup="dialog" aria-label="Автомобиль '+tag+'"></button>'+
 '<select aria-label="Программа '+tag+'"><option>Сток</option><option>Stage 1</option><option>Stage 2</option><option>Свой</option></select>'+
 '<canvas aria-label="Разрез '+tag+'"></canvas><div class="twinNumbers"></div>';
 $('twins').append(node);
 const car=node.querySelector('button'),program=node.querySelector('select');
 car.onclick=()=>openGarage(car);
 const canvas=node.querySelector('canvas'),out=node.querySelector('.twinNumbers');
 sides.push({node,canvas,car,program,out,ctx:canvas.getContext('2d'),rotor:0});
 program.onchange=updateComparison
}
function updateComparison(){
 for(const side of sides){
  const c=side.profile=CARS.find(c=>c.id===+side.car.value);
  const programs=[...stageNames(c),'Свой'], previous=side.preferred||side.program.value;
  side.preferred=null;
  side.program.replaceChildren(...programs.map(label=>new Option(label,label)));
  side.program.value=programs.includes(previous)?previous:'Stage 1';
  side.car.textContent=c.brand+' '+c.name+' ⌄';
  if(!simulators.has(c.id))simulators.set(c.id,vehicleModel(c))
 }
 $('compRpm').max=Math.min(...sides.map(d=>simulators.get(d.profile.id).Model.redline));
 compareSpeed=+$('compRpm').value;
 if(comparing&&renderer)releaseEngines();
 $('compSpeed').textContent=fmt(compareSpeed);range('compRpm');
 for(const d of sides){
  const c=d.profile,n=c.id,j=d.program.selectedIndex;
  if(!simulators.has(n))simulators.set(n,vehicleModel(c));
  const {Model:m,Acceleration:a}=simulators.get(n);
  d.cc=c.cc;
  const isCustom=j===c.values.length;
  const s=isCustom?(c.id===CAR.id?custom:savedProfile(c,m.presets[1])):m.presets[j];
  const p=m.compute(s,compareSpeed),key=n+'-'+j+'-'+JSON.stringify(s);
  if(d.key!==key){
   const curve=m.curve(s);d.seconds=a.estimate(curve,s).seconds;d.peak=curve.hp.power;d.key=key
  }
  d.fx=fxFor(c,s,p);d.sample=p;
  d.out.innerHTML='<b>'+fmt(p.power)+' л. с.</b><b>'+fmt(p.torque)+' Н·м</b><span>Пик <strong>'+fmt(d.peak)+' л. с.</strong></span><span>0–100 <strong>'+(c.estimated||c.partial&&!c.values[j]?.[2]?'≈':'')+fmt(d.seconds,isCustom?2:1)+' с</strong></span><span>Нагрев<i class="twinMeter" style="--reading:'+Math.round(d.fx.piston*100)+'%"></i></span><span>'+(c.diesel?'Жёсткость':'Риск детонации')+'<i class="twinMeter" style="--reading:'+Math.round(d.fx.knock*100)+'%"></i></span><span>Впуск <strong>'+fmt(p.heat)+' °C</strong></span><span>'+c.turbo+' · '+(c.awd?'4×4':c.rear?'задний':'передний')+'</span><span>'+c.rig+' · '+c.engine+'</span><span>'+(c.gen?c.gen+' · ':'')+c.years+'</span><span>Сток '+c.values[0][0]+' л. с.</span>'+(c.listed?'<em>В названии '+c.listed+' л. с.</em>':'')+(p.knock>.15?(c.diesel?'<em>Жёсткое сгорание</em>':'<em>Риск детонации</em>'):'')
 }
 const [a,b]=sides;
 function diff(x,n=0){const z=+x.toFixed(n);return (z>0?'+':'')+fmt(z,n)}
 $('verdict').textContent='Справа относительно левого варианта  ·  '+diff(b.sample.power-a.sample.power)+' л. с.  ·  '+diff(b.sample.torque-a.sample.torque)+' Н·м  ·  '+diff(b.seconds-a.seconds,2)+' с до 100 км/ч';
 compareDirty=true
}
// A comparison owns at most two additional engine scenes.
const pool=new Map();
const keyFor=c=>c.variant?[c.rig,c.diesel,c.kind].join('/'):'EA888';
function releaseEngines(all=false){
 const active=all?[]:sides.map(d=>keyFor(d.profile));
 for(const [key,model] of pool){
  if(active.includes(key))continue;
  scene.remove(model.sceneRoot);
  const used=new Set();
  model.sceneRoot.traverse(o=>{if(o.isInstancedMesh)used.add(o);if(o.geometry)used.add(o.geometry);if(o.material)used.add(o.material)});
  for(const x of used)x.dispose();
  pool.delete(key)
 }
 motor.sceneRoot.visible=true
}
function getScene(c){
 let key=keyFor(c);
 if(key===keyFor(CAR))return motor;
 if(!pool.has(key)){
  const m=c.variant?makeVariant(c):makeEA();
  m.sceneRoot.visible=false;scene.add(m.sceneRoot);pool.set(key,m)
 }
 return pool.get(key)
}
function comparisonLayout(){
 if(renderer)releaseEngines();
 if(shadow){shadow.visible=compareView==='motor';shadow.position.y=-169}
 for(const b of document.querySelectorAll('[data-view]')){
  b.classList.toggle('active',b.dataset.view===compareView);b.setAttribute('aria-pressed',String(b.dataset.view===compareView))
 }
 compareDirty=true
}
function drawTwin(d,step){
 const c=d.profile,m=getScene(c);
 for(const other of [motor,...pool.values()])other.sceneRoot.visible=m===other;
 for(const g of Object.values(m.layers)){
  g.position.set(0,0,0);
  g.visible=g.userData.show!=='outside'&&
   (compareView==='boost'?g.userData.part==='turbo':compareView==='fire'?!['turbo','timing'].includes(g.userData.part):true)
 }
 for(const [i,o] of m.fires.entries())o.visible=compareView!=='boost'&&!(compareView==='fire'&&m.spec?.dual&&i>=m.spec.length);
 if(compareView==='fire'&&m.spec?.dual)for(const g of Object.values(m.layers))if(g.userData.b===1)g.visible=false;
 const [x,y,z,span,yaw,pitch]=c.variant?
  compareView==='boost'?[m.cx,m.cy,m.cz,264,-13,4]:compareView==='fire'?[...m.focus.toArray(),177,-7,m.spec.flat?78:m.spec.dual?39:5]:[24,m.spec.flat?0:90,0,m.spec.flat?750:610,-20,m.spec.flat?73:m.spec.dual?-12:10]:
  compareView==='boost'?[267,213,-95,198,-13,4]:compareView==='fire'?[-132,187,0,150,-5,4]:[18,110,0,690,-25,11];
 const distance=max(span,(compareView==='motor'?c.variant?m.span+315:752:span*.85)/camera.aspect)/(2*Math.tan(camera.fov*rad/2));
 let a=yaw*rad,b=pitch*rad;
 camera.position.set(x,y,z).addScaledVector(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),distance);camera.lookAt(x,y,z);camera.updateMatrixWorld();
 Object.assign(engineFX,d.fx);
 d.rotor+=step*rad*(2.1+d.fx.spin+compareSpeed/4200);
 m.renderStep(compareAngle,d.rotor,compareSpeed,d.fx,c.cc)
}

for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{compareView=b.dataset.view;comparisonLayout()};
$('compRpm').oninput=updateComparison;
function compToggle(on){
 compareRunning=on;$('compPlay').innerHTML=icon(on?'pause':'play');
 $('compPlay').setAttribute('aria-label',on?'Пауза':'Воспроизвести')
}
$('compPlay').onclick=()=>compToggle(!compareRunning);
// Render two parameter sets against the same geometry and phase with a single WebGL context.
// Only the current two frames are copied to the side-by-side presentation canvases.
function compareTick(now){
 if(!comparing||!renderer)return;
 requestAnimationFrame(compareTick);
 if($('garage').open)return;
 const dt=min(.12,(now-previousTime)/1000);
 if(!compareDirty&&(!compareRunning||dt<.033))return;
 previousTime=now;compareDirty=false;
 const [left]=sides,sw=left.canvas.clientWidth,sh=left.canvas.clientHeight;
 const w=Math.round(sw*min(devicePixelRatio,1.35)),h=Math.round(sh*min(devicePixelRatio,1.35));
 if(w<1||h<1)return;
 if(renderer.domElement.width!==w||renderer.domElement.height!==h){
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);screenFX?.resize()
 }
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const step=compareRunning?dt*6*compareSpeed/90:0;
 compareAngle=(compareAngle+step)%720;
 for(const d of sides){
  if(d.canvas.width!==w||d.canvas.height!==h){d.canvas.width=w;d.canvas.height=h}
  drawTwin(d,step);
  if(screenFX)screenFX.draw();else renderer.render(scene,camera);
  d.ctx.clearRect(0,0,w,h);d.ctx.drawImage(renderer.domElement,0,0)
 }
}
new ResizeObserver(()=>compareDirty=true).observe($('twins'));
$('compareBtn').onclick=()=>{
 if(comparing)return;
 stopMeasure();
 savedView={mode,selected,isolated,playing};
 compareAngle=angle;comparing=true;compareView='motor';
 for(let i=0;i<2;i++){
  sides[i].car.value=String(CAR.id);sides[i].preferred=i?(tune===personal?'Свой':Model.catalog[tune||Model.catalog.length-1].name):'Сток';
  sides[i].rotor=rot
 }
 $('compRpm').max=Model.redline;$('compRpm').value=rpm;compToggle(playing);updateComparison();
 if(renderer){mode='cut';isolated=false;selected='all';layout();comparisonLayout()}
 $('compare').showModal();$('compare').scrollTop=0;previousTime=performance.now();requestAnimationFrame(compareTick)
};
$('compare').onclose=()=>{
 comparing=false;
 if(renderer){
  releaseEngines(true);({mode,selected,isolated,playing}=savedView);layout();resize();live();lastFrame=0;dirty=true
 }
};
