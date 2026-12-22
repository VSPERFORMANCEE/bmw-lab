let resetGarage;
function openGarage(){
 const root=$('garage').querySelector('.finder');
 if(!resetGarage)resetGarage=mountFinder(root,CARS,CAR);
 else resetGarage();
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
 node.innerHTML='<select aria-label="Автомобиль '+tag+'">'+orderedCars.map(c=>'<option value="'+c.id+'">'+c.brand+' '+c.name+' · '+(c.listed||c.values[0][0])+' · '+c.gen+' '+c.years+'</option>').join('')+'</select>'+
 '<select aria-label="Программа '+tag+'"><option>Сток</option><option>Stage 1</option><option>Stage 2</option><option>Свой</option></select>'+
 '<canvas aria-label="Разрез '+tag+'"></canvas><div class="twinNumbers"></div>';
 $('twins').append(node);
 const [car,program]=node.querySelectorAll('select');
 const canvas=node.querySelector('canvas'),out=node.querySelector('.twinNumbers');
 sides.push({node,canvas,car,program,out,ctx:canvas.getContext('2d'),rotor:0});
 car.onchange=program.onchange=updateComparison
}
function updateComparison(){
 compareSpeed=+$('compRpm').value;
 $('compSpeed').textContent=fmt(compareSpeed);range('compRpm');
 for(const d of sides){
  const c=orderedCars[d.car.selectedIndex],n=c.id,j=d.program.selectedIndex;
  if(!simulators.has(n))simulators.set(n,vehicleModel(c));
  const {Model:m,Acceleration:a}=simulators.get(n);
  d.cc=c.cc;
  const s=j===3?(c.id===CAR.id?custom:savedProfile(c,m.presets[1])):m.presets[j];
  const p=m.compute(s,compareSpeed),key=n+'-'+j+'-'+JSON.stringify(s);
  if(d.key!==key){
   const curve=m.curve(s);d.seconds=a.estimate(curve,s).seconds;d.peak=curve.hp.power;d.key=key
  }
  d.fx=fxFor(c,s,p);d.sample=p;
  d.out.innerHTML='<b>'+fmt(p.power)+' л. с.</b><b>'+fmt(p.torque)+' Н·м</b><span>Пик <strong>'+fmt(d.peak)+' л. с.</strong></span><span>0–100 <strong>'+(c.estimated?'≈':'')+fmt(d.seconds,j===3?2:1)+' с</strong></span><span>Впуск <strong>'+fmt(p.heat)+' °C</strong></span><span>'+c.turbo+' · '+(c.awd?'4×4':'передний')+'</span><span>'+c.gen+' · '+c.years+'</span><span>Сток '+c.values[0][0]+' л. с.</span>'+(c.listed?'<em>В названии '+c.listed+' л. с.</em>':'')+(p.knock>.15?'<em>Риск детонации</em>':'')
 }
 const [a,b]=sides;
 function diff(x,n=0){const z=+x.toFixed(n);return (z>0?'+':'')+fmt(z,n)}
 $('verdict').textContent='Справа относительно левого варианта  ·  '+diff(b.sample.power-a.sample.power)+' л. с.  ·  '+diff(b.sample.torque-a.sample.torque)+' Н·м  ·  '+diff(b.seconds-a.seconds,2)+' с до 100 км/ч';
 compareDirty=true
}
function comparisonLayout(){
 for(const g of Object.values(layers)){
  g.position.set(0,0,0);
  g.visible=g.userData.show!=='outside'&&
    (compareView==='boost'?g.userData.part==='turbo':compareView==='fire'?!['turbo','timing'].includes(g.userData.part):true)
 }
 for(const o of fires)o.visible=compareView!=='boost';
 if(shadow){shadow.visible=compareView==='motor';shadow.position.y=-169}
 for(const b of document.querySelectorAll('[data-view]')){
  b.classList.toggle('active',b.dataset.view===compareView);b.setAttribute('aria-pressed',String(b.dataset.view===compareView))
 }
 compareDirty=true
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
 const [x,y,z,span,yaw,pitch]=compareView==='boost'?[267,213,-95,198,-13,4]:compareView==='fire'?[-132,187,0,150,-5,4]:[18,110,0,690,-25,11];
 const distance=max(span,(compareView==='motor'?752:span*.85)/camera.aspect)/(2*Math.tan(camera.fov*rad/2));
 let a=yaw*rad,b=pitch*rad;
 camera.position.set(x,y,z).addScaledVector(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),distance);camera.lookAt(x,y,z);camera.updateMatrixWorld();
 const step=compareRunning?dt*6*compareSpeed/90:0;
 compareAngle=(compareAngle+step)%720;
 for(const d of sides){
  if(d.canvas.width!==w||d.canvas.height!==h){d.canvas.width=w;d.canvas.height=h}
  Object.assign(engineFX,d.fx);
  d.rotor+=step*rad*(2.1+d.fx.spin+compareSpeed/4200);
  const st=runMotor(compareAngle,d.rotor,d.cc);
  gases(st,d.fx.glow,compareSpeed/6500,d.fx.ignition,d.fx.jet);heatMaterials(st);processFrame(st,compareAngle,compareSpeed,d.fx);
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
  sides[i].car.value=String(CAR.id);sides[i].program.selectedIndex=i?tune||2:0;
  sides[i].rotor=rot
 }
 $('compRpm').value=rpm;compToggle(playing);updateComparison();
 if(renderer){mode='cut';isolated=false;selected='all';layout();comparisonLayout()}
 $('compare').showModal();$('compare').scrollTop=0;previousTime=performance.now();requestAnimationFrame(compareTick)
};
$('compare').onclose=()=>{
 comparing=false;
 if(renderer){
  ({mode,selected,isolated,playing}=savedView);layout();resize();live();lastFrame=0;dirty=true
 }
};
