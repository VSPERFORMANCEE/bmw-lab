const T=THREE,V=(...a)=>new T.Vector3(...a),{min,max,sin,cos,abs,sqrt,PI}=Math,tau=PI*2,rad=Math.PI/180;
let cam={yaw:-29,pitch:14,zoom:1,center:V(),apart:0},goal={...cam,center:V()},W,H,renderer,scene,camera,screenFX,shadow,dirty=true,lastFrame,model,mode='cut',angle=74,rot=0,rpm=2400,slow=60,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,stage=$('stage'),selected=0,which=-1,view='auto',effects=[],labels=[],tokens=[],scaleW,scaleH;
function loadModel(key){
 if(!specs.some(x=>x.key===key))key='R4';
 if(model){
  scene?.remove(model.sceneRoot);
  let geos=new Set(),mats=new Set();
  model.sceneRoot.traverse(x=>{if(x.isMesh){geos.add(x.geometry);mats.add(x.material)}});
  for(let o of [...geos,...mats])o.dispose()
 }
 model=make(key);which=-1;selected=0;
 let s=model.spec,eng=model.sceneRoot;
 scene?.add(eng);
 $('family').textContent=s.title;
 $('subtitle').textContent=(s.angle?'Угол '+s.angle+'°':'Один ряд')+'  ·  '+s.coverage.toLocaleString('ru-RU')+' из 3 165 позиций VSP';
 $('num').textContent=s.n;$('rows').textContent=s.rows;$('interval').textContent=s.interval+'°';$('note').textContent=s.note;
 for(let k of ['glb','blend']){$(k).href='3D/'+key+'.'+k;$(k).download=key+'.'+k}
 $('fallback').querySelector('img').src='3D/'+key+'.webp';
 for(let b of $('motors').children){b.classList.toggle('active',b.textContent===key);b.setAttribute('aria-pressed',b.textContent===key)}
 $('banks').replaceChildren();$('order').replaceChildren();$('pins').replaceChildren();
 if(s.dual)for(let [id,l] of ['Обе стороны','Первая','Вторая'].entries()){
  let b=document.createElement('button');b.textContent=l;b.onclick=()=>{which=id-1;selected=0;choose(0)};$('banks').append(b)
 }
 effects=[];labels=[];tokens=[];
 for(let {root,p} of model.units){
  let mat=new T.ShaderMaterial({vertexShader:gasV,fragmentShader:gasF,uniforms:{phase:{value:0},intensity:{value:1.04},rpm:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  let o=new T.Mesh(new T.CylinderGeometry(.5,.5,1,24),mat);root.add(o);o.position.x=p.x;effects.push(o);
  let b=document.createElement('button');b.textContent=p.id;b.setAttribute('aria-label','Цилиндр '+p.id);b.onclick=()=>choose(p.id);
  labels.push(b);$('pins').append(b)
 }
 $('order').style.setProperty('--cols',s.n>6?s.n/2:s.n);
 for(let id of s.sequence){let b=document.createElement('button');b.textContent=id;b.onclick=()=>choose(selected===id?0:id);tokens[id-1]=b;$('order').append(b)}
 look(view);Object.assign(cam,{...goal,center:goal.center.clone()});
 try{history.replaceState(null,'','#'+key)}catch{}
}
function choose(id){
 let s=model.spec;selected=id;
 if(id&&s.dual)which=s.parts[id-1].b;else if(!id&&selected>0)which=-1;
 if(id&&mode!=='open')mode='cut';
 if(id){let p=s.parts[id-1];
 goal.center.copy(V(p.x,142,0).applyAxisAngle(V(1,0,0),p.deg*rad));goal.pitch=s.flat?78:Math.min(66,Math.max(-48,-p.deg+9));goal.yaw=-16;goal.zoom=2.15;
 }else look(view);
 layout()
}
function pick(hit){
 let o=hit.object;
 while(o&&!o.userData.part)o=o.parent;
 if(!o)return;
 let near=model.units.filter(u=>which<0||which===u.p.b).map(u=>[u.p.id,u.root.localToWorld(V(u.p.x,146,0)).distanceTo(hit.point)]).sort((a,b)=>a[1]-b[1])[0];
 choose(near[0]===selected?0:near[0])
}
function layout(){
 let s=model.spec;
 for(let g of Object.values(model.layers)){
  let {b,part,show}=g.userData;g.visible=show==='both'||show==='cut'&&mode!=='outside'||show==='outside'&&mode==='outside';
  if(mode==='open')g.visible=['rods','shaft','cams'].includes(part);
  if(which>=0&&b!==undefined&&b!==which)g.visible=false;
  if((which>=0||mode==='apart')&&g===model.layers['03 · Drive'])g.visible=which<0
 }
 for(let o of effects)o.visible=mode==='cut';
 for(let [i,b] of [...$('banks').children].entries())b.classList.toggle('active',i-1===which);
 for(let b of document.querySelectorAll('[data-mode]'))b.classList.toggle('active',b.dataset.mode===mode);
 for(let b of document.querySelectorAll('[data-angle]'))b.classList.toggle('active',b.dataset.angle===view&&!selected);
 goal.apart=mode==='apart'?1:0;dirty=true;
 $('hint').textContent=selected?'↺   Вернуть общий план':'Вращайте модель или выберите цилиндр';
 $('hint').style.pointerEvents=selected?'auto':'none';$('hint').style.cursor='pointer';
}
function look(option){
 let s=model.spec;view=option;selected=0;
 let a=option==='end'?[-89,4]:option==='top'?[0,86]:s.flat?[-39,58]:s.dual?[-46,24]:s.vr?[-30,28]:[-29,13];
 goal.pitch=a[1];goal.yaw=a[0];goal.zoom=1;goal.center.set(-9,s.flat?-6:s.dual?74:97,0);
 scaleH=s.flat?555:s.dual?545:512;scaleW=s.span+(s.dual?394:224);
 if(view==='end')scaleW=s.flat?785:s.dual?700:390;
 if(view==='top'){scaleH=s.flat?733:s.dual?658:370;scaleW=s.span+208}
 if(view==='auto'&&s.flat){scaleW=s.n===4?745:803;scaleH=s.n===4?646:720}
 if(view==='auto'&&s.dual&&!s.flat){scaleH=605;scaleW=max(scaleW,805)}
 if(s.flat&&view==='end')scaleH=364;if(s.dual&&!s.flat&&view==='auto')goal.pitch=14;
 layout()
}
function draw(now){
 requestAnimationFrame(draw);let dt=min(.12,(now-(lastFrame||now))/1000);lastFrame=now;
 if(document.hidden||(!dirty&&!playing)||stage.getBoundingClientRect().bottom<0)return;
 let s=model.spec,factor=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-11*dt),remaining=cam.center.distanceTo(goal.center);cam.center.lerp(goal.center,factor);
 for(let k of ['zoom','apart','yaw','pitch']){let d=goal[k]-cam[k];cam[k]+=factor*d;remaining+=abs(d)*100}dirty=remaining>.01;
 if(playing)angle=(angle+6*rpm*dt/slow)%720;
 let states=model.tick(angle);
 for(let g of Object.values(model.layers))g.position.set(...g.userData.move).multiplyScalar(cam.apart);
 for(let [i,o] of effects.entries()){
  let y=states[i].p+26;
  o.position.y=(199+y)*.5;o.scale.set(model.radius*1.98,199-y,model.radius*1.98);o.material.uniforms.phase.value=states[i].t
 }
 shadow.position.y=-150-85*cam.apart;
 let span=max(scaleH*H/(H-(W<550?85:106)),scaleW/camera.aspect)*(1+.37*cam.apart)/cam.zoom;
 let a=cam.yaw*rad,b=cam.pitch*rad;
 let d=span/(2*Math.tan(camera.fov*rad/2)),target=cam.center.clone();target.y+=span*10/H;
 camera.position.copy(target).addScaledVector(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),d);camera.lookAt(target);camera.updateMatrixWorld();
 model.sceneRoot.updateMatrixWorld();
 let used=[];
 for(let [i,{root,p}] of model.units.entries()){
  let q=V(p.x,301,0).applyMatrix4(root.matrixWorld).project(camera),x=(q.x+1)*W/2,y=(1-q.y)*H/2;
  let b=labels[i],on=root.visible&&mode!=='open'&&!selected&&x>15&&x<W-15&&y>65&&y<H-38&&!used.some(([u,v])=>Math.hypot(u-x,v-y)<25);
  b.hidden=!on;if(on){b.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)';used.push([x,y])}
  b.classList.toggle('lit',states[i].t<180);tokens[i].classList.toggle('active',states[i].t<180);tokens[i].classList.toggle('selected',selected===i+1);
 }
 $('angle').textContent=Math.round(angle)+'°';$('cycle').value=Math.round(angle);range('cycle');
 if(selected){let v=states[selected-1];$('cycleinfo').textContent='Цилиндр '+selected+'  ·  '+['Рабочий ход','Выпуск','Впуск','Сжатие'][Math.floor(v.t/180)]+'  ·  '+(model.L+model.R-v.p).toFixed(1).replace('.',',')+' мм от ВМТ'}
 else $('cycleinfo').textContent='Выберите номер, чтобы увидеть ход поршня. Оранжевый цвет отмечает рабочий ход.';
 if(screenFX)screenFX.draw();else renderer.render(scene,camera)
}
for(let s of specs){
 let b=document.createElement('button');b.textContent=s.key;b.title=s.title;b.onclick=()=>loadModel(s.key);$('motors').append(b)
}
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
if(!document.fullscreenEnabled)$('full').hidden=true;
for(let b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;look(view)};
for(let b of document.querySelectorAll('[data-angle]'))b.onclick=()=>look(b.dataset.angle);
$('home').onclick=$('hint').onclick=()=>{which=-1;look('auto')};
function frame(t){draw(t)}
const focusPart=()=>look('auto');
range('rpm');toggle(playing);init();loadModel(location.hash.slice(1));
