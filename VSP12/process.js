let lens='metal',comparing=false;
function fxFor(car,s,p){
 const limit=Model.clamp,air=limit(s.boost/46,0,1.35);
 const heat=limit((p.heat-43)/34+p.loss*.67+.04*max(0,-s.advance));
 const work=limit(p.power/car.values.at(-1)[0]),boost=limit(air*.8+p.torque/1100);
 return {
  spin:(car.turbo==='IS38'?.22:0)+air*1.93+work*.6,
  glow:limit(.8+(p.torque/car.values[0][1]-1)*1.32+air*.32,.4,2.1),
  jet:limit(.9+s.mix*.073+air*.42-p.loss*.65+work*.18,.35,2.1),
  ignition:(s.advance+p.sparkTrim)*2.35-p.knock*2.2,heat,knock:p.knock>.15?limit(.28+p.knock/5):0,
  stress:limit(p.torque/car.values[1][1]-.92),work,boost,
  turbine:limit(.1+work*.42+boost*.18+heat*.53),
  exhaust:limit(.1+work*.46+boost*.13+heat*.53+max(0,-s.advance)*.035-p.sparkTrim*.022),
  piston:limit(.08+work*.37+boost*.12+heat*.46+p.knock*.018)
 }
}
function metalHeat(material,v,thermal,fx){
 const intensity=thermal?v*v*(1.55+1.55*fx.heat):max(0,v-.43)**2*3.65+fx.heat*v*.23;
 material.emissive.setRGB(intensity,intensity*(.021+.19*v**5),intensity*.004)
}
// Colour the actual metal surfaces. Project world coordinates onto the nearest bore axis.
const irSignal={value:new T.Vector4()},irParts={value:new T.Vector3()};
function thermalFrame(fx){
 const enabled=lens==='temp'&&!comparing;
 irSignal.value.set(enabled?1:lens==="flow"&&!comparing?-1:0,fx.heat,fx.work,fx.boost);
 irParts.value.set(fx.piston,fx.exhaust,fx.turbine)
}
function installIR(){
 const theta=(motor.spec?.dual?motor.spec.angle/2:0)*rad;
 const basis=new T.Vector4(cos(theta),sin(theta),CAR.variant?198:223,motor.spec?.spacing||88);
 const done=new Set();
 motor.sceneRoot.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||done.has(m))return;
  done.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  const kind=({'Forged piston tops':1,'Piston crown':1,'Exhaust manifold':2,'Exhaust gas collector':2,'Hot':3,'Turbine housing':3,'Honed cylinder wall':4,'Water':5,'Polymer':5,'Seal':5,'Coil':5,'Chain':6})[m.name]||0;
  m.customProgramCacheKey=()=>key+'-ir';
  m.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer);
   Object.assign(shader.uniforms,{irState:irSignal,irLoads:irParts,irAxis:{value:basis},irType:{value:kind},irOffset:{value:(motor.spec?.length||4)%2?0:.5}});
   shader.vertexShader='varying float vIrLocal;varying vec3 irPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 irP=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    irP=instanceMatrix*irP;
   #endif
   vIrLocal=position.y;irPos=(modelMatrix*irP).xyz;
   #include <project_vertex>`);
   shader.fragmentShader=`
   varying float vIrLocal;varying vec3 irPos;uniform vec4 irState,irAxis;uniform vec3 irLoads;uniform float irType,irOffset;
   vec3 infrared(float t){
    vec3 col=mix(vec3(.006,.009,.066),vec3(.023,.055,.59),smoothstep(.0,.28,t));
    col=mix(col,vec3(.39,.009,.54),smoothstep(.26,.46,t));
    col=mix(col,vec3(1.15,.016,.047),smoothstep(.44,.64,t));
    col=mix(col,vec3(1.8,.30,.008),smoothstep(.60,.79,t));
    col=mix(col,vec3(2.6,1.31,.048),smoothstep(.77,.94,t));
    return mix(col,vec3(3.2,2.5,1.35),smoothstep(.93,1.07,t));
   }\n`+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(irState.x<-.5)outgoingLight*=.36;
   if(irState.x>.5){
    float h=irPos.y*irAxis.x+abs(irPos.z)*irAxis.y;
    float dx=(fract(irPos.x/irAxis.w+.5-irOffset)-.5)*irAxis.w;
    float dz=abs(irPos.z)*irAxis.x-irPos.y*irAxis.y;
    float rim=length(vec2(dx,dz));
    float dome=exp(-.00017*rim*rim-.00034*(h-irAxis.z)*(h-irAxis.z));
    float field=.062+.135*irState.y+.106*irState.z+.038*irState.w;
    field+=.12*smoothstep(-60.,185.,h)+dome*(.26+.26*irLoads.x);
    if(irType==1.)field=irLoads.x-.094+.19*smoothstep(0.,29.,vIrLocal);
    if(irType==2.)field=irLoads.y-.04+.07*cos(irPos.x*.04);
    if(irType==3.)field=irLoads.z-.045+.07*sin(irPos.y*.064);
    if(irType==4.)field=.2+irLoads.x*.58*smoothstep(72.,220.,h);
    if(irType==5.)field*=.58;
    if(irType==6.)field*=.74;
    float shade=.42+.42*abs(dot(normal,normalize(vec3(.25,.68,.8))))+.25*pow(1.-abs(normal.z),2.);
    outgoingLight=infrared(field)*shade+min(outgoingLight,vec3(1.))*.085;
   }
   #include <opaque_fragment>`);

  }
 })
}
installIR();
document.querySelector('[data-lens="shock"]').textContent=CAR.diesel?'Сгорание':'Детонация';
// A continuous centreline with travelling fronts and tapered tails, drawn through the casting.
let flowFilter='all';
function airRoute(root,points,channel,wide=false){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 const radius=channel==='fuel'?4:wide?9.8:7.6;
 const u={tone:{value:new T.Color({air:0x00baff,gas:0xff5124,fuel:0xffd433}[channel])},phase:{value:0},force:{value:0},cycles:{value:max(2,Math.round(path.getLength()/(wide?87:62)))}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 q;varying float edge;void main(){
 q=uv;edge=abs((normalMatrix*normal).z);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float phase,cycles,force;uniform vec3 tone;varying vec2 q;varying float edge;
 void main(){
  float lane=abs(sin(q.y*9.42478));
  float d=fract(phase-q.x*cycles-.095*(1.-edge));
  float trail=exp(-4.4*d);
  float thread=pow(lane,12.);
  float head=1.-smoothstep(.0,.12,d);
  float a=.39+.29*thread+.55*trail+.72*head;
  vec3 c=mix(tone*.38,tone*(.98+trail),smoothstep(.08,.58,edge));
  c+=vec3(.96)*head*edge+tone*.42*thread;
  gl_FragColor=vec4(c,min(.98,a*force));
 }`});
 const mesh=new T.Mesh(new T.TubeGeometry(path,64,radius,10),mat);
 root.add(mesh);mesh.renderOrder=wide?10:11;mesh.visible=false;
 // Cones show direction even when the cycle is paused.
 const count=max(1,Math.round(path.getLength()/143)),arrow=new T.InstancedMesh(
  new T.ConeGeometry(radius*1.52,radius*3.3,12),
  new T.MeshBasicMaterial({color:u.tone.value.clone().lerp(new T.Color(0xffffff),.35),transparent:true,depthTest:false,depthWrite:false}),count);
 const pose=new T.Object3D(),up=V(0,1,0),dir=V(),samples=path.getSpacedPoints(256);
 mesh.add(arrow);arrow.renderOrder=12;arrow.frustumCulled=false;
 return function(enabled,gate,deg,fx){
  mesh.visible=enabled&&(flowFilter==='all'||flowFilter===channel)&&gate>.015;
  if(!mesh.visible)return;
  const charge=channel==='fuel'?fx.jet*.55:fx.boost*.45+fx.work*.55;
  u.force.value=(.89+.68*charge)*min(1,.28+gate*1.35);
  u.phase.value=deg/720*(wide?9:6);
  for(let i=0;i<count;i++){
   const k=Math.floor(255*((i+deg/360)%count)/count);
   pose.position.copy(samples[k]);dir.subVectors(samples[k+1],samples[k]).normalize();
   pose.quaternion.setFromUnitVectors(up,dir);pose.scale.setScalar(.7+charge*.55);pose.updateMatrix();arrow.setMatrixAt(i,pose.matrix)
  }
  arrow.material.opacity=min(1,u.force.value);arrow.instanceMatrix.needsUpdate=true
 }
}
function pressureProfile(){
 const risk=engineFX.knock;
 const range=Array.from({length:241},(_,j)=>{
  const t=(j*3+540)%720,a=(t+engineFX.ignition+720)%720;
  const b=a>530?a-720:a;
  const y=42-8*Math.exp(-((min(t,720-t)/54)**2))-(17+7*engineFX.work)*Math.exp(-(((b-27)/(b<27?25:73))**2));
  const wave=b>6&&b<134?risk*13*sin((b-6)*.57)*Math.exp(-(b-6)/68):0;
  return [j*2,y,max(1.5,y-wave)]
 });
 const line=k=>range.map(r=>r[0]+','+r[k].toFixed(2)).join(' ');
 return '<div class="pulseBox"><svg viewBox="0 0 480 48" preserveAspectRatio="none" aria-label="Условная диаграмма давления в первом цилиндре"><path d="M0 24H480M120 0V48M240 0V48M360 0V48" stroke="#334741"/><polyline fill="none" stroke="#98b9ad" stroke-dasharray="3 3" points="'+line(1)+'"/><polyline fill="none" stroke="'+(risk?'#ff674e':'#55e4ba')+'" stroke-width="2" points="'+line(2)+'"/><path id="traceCursor" d="M0 0V48" stroke="white" stroke-width="2"/></svg><span>Цилиндр 1 · давление условное</span></div>'
}
function traceCycle(t){
 if(lens!=='shock'||comparing)return;
 const cursor=document.getElementById('traceCursor');
 if(cursor)cursor.setAttribute('transform','translate('+(((t+180)%720)*2/3).toFixed(1)+' 0)')
}


let lastProcess,savedPins,inspectBurn=false;
function updateProcess(p){
 const fx=engineFX;
 const warn=p.knock>.15,hot=p.heat>50;
 $('conditions').hidden=!['temp','shock'].includes(lens)&&!heatSnapshot;
 $('hotRun').setAttribute('aria-pressed',heatSnapshot?.test==='hot');
 $('shockRun').setAttribute('aria-pressed',heatSnapshot?.test==='shock');
 $('undoRun').hidden=!heatSnapshot;
 $('engineStatus').className=(warn?'shocking ':'')+(hot?'heated':'');
 $('heatBar').style.setProperty('--reading',Math.round(fx.piston*100)+'%');
 $('shockBar').style.setProperty('--reading',Math.round(fx.knock*100)+'%');
 const message=warn?(CAR.diesel?'Жёсткое сгорание · подача ограничена':'Риск детонации · ЭБУ сдвигает искру позже'):hot?'Горячий впуск · воздух менее плотный':'';
 const details=heatSnapshot?.test==='shock'?(CAR.diesel?'Ранний впрыск, ДТ с задержкой воспламенения':'Ранняя искра, АИ-95'):heatSnapshot?'5-й заезд при +35 °C':'';
 const note=[details,message].filter(Boolean).join(' · ');
 if($('warningLine').textContent!==note)$('warningLine').textContent=note;
 $('warningLine').hidden=!note;
 const signature=[lens,warn,fx.ignition.toFixed(1),Math.round(fx.knock*100),...[fx.piston,fx.exhaust,CAR.kind==='na'?fx.heat:fx.turbine,fx.work].map(t=>Math.round(t*100))].join('/');
 if(signature===lastProcess)return;
 lastProcess=signature;
 const info=$('lensInfo');
 info.hidden=lens==='metal';
 info.className=lens;
 $('lab').dataset.optic=lens;
 if(lens==='metal')return;
 if(lens==='flow'){
  if(!info.querySelector('[data-stream]')){
   info.innerHTML=[['all','Все'],['air','Впуск'],['gas','Выпуск'],['fuel','Впрыск'],['oil','Масло']].map(([key,title])=>'<button data-stream="'+key+'" class="'+key+'">'+title+'</button>').join('')+'<div class="explainFlow"></div>';
   for(const b of info.querySelectorAll('button'))b.onclick=()=>{flowFilter=b.dataset.stream;
    if(!playing&&flowFilter!=='all')angle=({air:451,gas:266,oil:178,fuel:CAR.diesel?710:463})[flowFilter];
    filterView();dirty=true}
  }
  filterView()
 }else if(lens==='temp'){
  info.innerHTML=[['Поршни',fx.piston],['Выпуск',fx.exhaust],[thermalName(CAR),CAR.kind==='na'?fx.heat:fx.turbine]].map(([label,f])=>'<span>'+label+'<i style="--pct:'+Math.round(f*100)+'%"></i></span>').join('')+
  '<div class="irScale">Холоднее <b>Тепловая нагрузка · условно</b> Горячее</div>'
 }else{
  info.innerHTML=pressureProfile()+'<div class="shockCopy"><b>'+(warn?(CAR.diesel?'Резкий рост давления':'Риск детонации'):'Плавное сгорание')+'</b>'+
   (CAR.diesel?(warn?'За время задержки накопилось больше топлива. Оно сгорает почти одновременно.':'При малой задержке топливо сгорает по мере впрыска.'):(warn?'Часть смеси самовоспламеняется у стенки. ЭБУ сдвигает искру позже.':'Пламя идёт от свечи к стенкам. Сравните с ранней искрой на АИ-95.'))+'</div>'
 }
}
function filterView(){
 const info=$('lensInfo');
 for(const b of info.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.stream===flowFilter));
 info.querySelector('.explainFlow').textContent=({
  all:'Нажмите на цвет, чтобы проследить один поток.',
  air:CAR.kind==='na'?'Воздух проходит через дроссель и открытые впускные клапаны.':'Компрессор сжимает воздух. Через впускные клапаны он поступает в цилиндры.',
  gas:['na','super'].includes(CAR.kind)?'На ходе выпуска поршень выталкивает газы в коллектор.':'Выхлоп вращает турбину. Через общий вал она приводит компрессор.',
  fuel:CAR.diesel?'У конца сжатия форсунка распыляет топливо в горячий воздух.':'Форсунка распыляет бензин. Увеличьте обогащение и сравните длительность впрыска.',
  oil:'Масляные струи отводят тепло от днища поршня снизу.'
 })[flowFilter]
}
function focusBurn(){
 inspectBurn=true;layout();stage.classList.add('burnView');
 $('hint').textContent='↺ Общий вид';
 if(CAR.variant)goal.center.copy(motor.focus);else goal.center.set(-132,188,0);
 goal.center.x+=42;goal.zoom=phoneView.matches?2.85:3.15;goal.yaw=-6;
 goal.pitch=motor.spec?.flat?78:motor.spec?.dual?38:4
}

// Local axes follow the bore, including inclined banks and boxer engines.
function boreEffects(root,x,r,deck,crown,face=1){
 const uniforms={hot:{value:0},pressure:{value:0},age:{value:0},lift:{value:0}};
 const film=new T.Mesh(new T.PlaneGeometry(3.2*r,3.8*r),new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
  vertexShader:'varying vec2 q;void main(){q=(uv-.5)*vec2(3.2,3.8);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  varying vec2 q;uniform float hot,pressure,age,lift;
  void main(){
   float x=abs(q.x),y=q.y-.83;
   float rim=exp(-6.*abs(x-.96))*smoothstep(-2.51,-1.7,y)*(1.-smoothstep(.0,.48,y));
   float crown=exp(-5.*abs(y+lift))*(1.-smoothstep(.68,1.21,x));
   float temp=hot*(.8*rim+.58*crown);
   float d=distance(vec2(.47,-.25),vec2(q.x,y));
   float u=fract(age-d*.53);
   float bounce=fract(age*1.35-length(vec2(q.x+.86,y+.42))*.64);
   float spread=1.-smoothstep(1.35,1.73,d);
   float waves=1.-smoothstep(.045,.18,u)+.56*(1.-smoothstep(.018,.11,bounce));
   float wave=pressure*spread*waves*(1.-smoothstep(.93,1.04,x))*smoothstep(-lift-.52,-lift,y)*(1.-smoothstep(.03,.38,y));
   vec3 tint=mix(vec3(1.,.092,.005),vec3(1.,.67,.04),crown*.78);
   tint=mix(tint,mix(vec3(1.,.90,.57),vec3(.98,.018,.003),smoothstep(.04,.09,u)),smoothstep(.0,.24,wave));
   gl_FragColor=vec4(tint,clamp(temp+wave,0.,.94));
  }`
 }));
 film.position.set(x,deck-.83*r,face*(r+1));film.renderOrder=6;root.add(film);
 // Oil jets track the underside of each moving piston in flow view.
 const count=26,geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
 const oil=new T.Points(geom,new T.PointsMaterial({color:0xe69715,size:2.5,sizeAttenuation:false,transparent:true,depthWrite:false,depthTest:false}));
 oil.position.x=x;oil.renderOrder=9;oil.frustumCulled=false;root.add(oil);
 return function(st,fx,visible,flow,thermal){
  const u=uniforms,t=(st.t+fx.ignition+720)%720;
  const pulse=fx.knock*min(1,max(0,(t-4)/13),max(0,(134-t)/40));
  u.hot.value=thermal?fx.piston*.5:fx.heat*.86;u.pressure.value=pulse*(lens==='shock'&&!comparing?1.65:1);
  film.material.depthTest=lens!=='shock'||comparing;
  u.age.value=t/39;u.lift.value=(deck-st.p-crown)/r;
  film.visible=visible&&(u.hot.value>.035||pulse>0);
  oil.visible=flow&&visible&&(flowFilter==="all"||flowFilter==="oil");
  if(!oil.visible)return;
  const pos=geom.attributes.position;
  for(let i=0;i<count;i++){
   const k=(i/count+st.t/90)%1;
   pos.setXYZ(i,r*(.79-k*.37)+2*k*sin(i*3),68+(st.p-77)*k,face*(20+4*k*cos(i)))
  }
  pos.needsUpdate=true
 }
}
// Draw time-coded paths through the ports and runner centre lines.
const streams=[];
function duct(coords,channel,gate,wide=false){
 const draw=airRoute(sceneRoot,coords,channel,wide);
 streams.push((show,states,deg,fx)=>draw(show,gate(states),deg,fx))
}
for(const [i,x] of xs.entries()){
 duct([[227,125,133],[162,125,130],[x,127,135],[x,148,167],[x,227,151],[x,251,81],[x,236,36],[x,218,16],[x+10,197,6]],'air',s=>s[i].inlet/9);
 duct([[x,200,-10],[x,222,-17],[x,254,-61],[x,256,-92],[x*.5,254,-102],[8,251,-103],[64,250,-142],[152,250,-173],[253,265,-169]],'gas',s=>s[i].outlet/9);
 duct([[x+41,257,100],[x,257,100],[x,240,64],[x,223,32],[x,209,22]],'fuel',s=>s[i].t>405&&s[i].t<545?1:0)
}
duct([[219,264,-175],[266,258,-166],[301,237,-177],[298,201,-185],[270,210,-213],[276,207,-246]],'gas',()=>.83,true);
duct([[241,216,40],[250,216,-45],[260,216,-82],[285,245,-76],[319,270,-64],[346,245,-64],[349,194,-65],[341,139,-83],[313,102,-119]],'air',()=>.95,true);
duct([[313,102,-119],[305,62,-88],[295,46,48],[290,54,125],[279,119,133],[227,125,133]],'air',()=>.9,true);
const boreFX=xs.map(x=>boreEffects(sceneRoot,x,41,223,28.75));
const shock=xs.map(x=>{
 const o=new T.Mesh(new T.TorusGeometry(1,.045,5,50),new T.MeshBasicMaterial({color:0xff7c28,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 o.position.set(x,202,18);o.rotation.x=1.09;sceneRoot.add(o);o.visible=false;return o
});
function processFrame(states,deg,speed,fx){
 const show=lens==='flow'&&!comparing&&mode!=='apart'&&!isolated;
 thermalFrame(fx);traceCycle(states[0].t);
 for(const draw of streams)draw(show,states,deg,fx);
 for(const jet of jets){
  if(show)jet.visible=jet.visible&&['all','fuel'].includes(flowFilter);
  jet.material.depthTest=!show;jet.material.size=show?3.5:1.55
 }
 const thermal=lens==='temp'&&!comparing;
 for(const [m,v] of [[hotSide,fx.turbine],[exhaustCast,fx.exhaust],[crowns,fx.piston],[liner,fx.piston*.5]]){
  metalHeat(m,v,thermal,fx)
 }
 for(let [i,o] of shock.entries()){
  const st=states[i],a=st.t;
  boreFX[i](st,fx,fires[i].visible,show,thermal);
  o.visible=fires[i].visible&&fx.knock>.05&&a>9&&a<86;
  if(o.visible){
   o.position.y=(st.p+28.75+221)*.5;
   let t=((a-9)%22)/22;o.scale.setScalar(5+32*t);o.material.opacity=(1-t)*fx.knock
  }
  const f=fires[i].material.uniforms;
  f.heatLoad.value=fx.heat;f.shockLoad.value=fx.knock;f.rpm.value=speed/7000
 }
}

for(const b of document.querySelectorAll('[data-lens]'))b.onclick=()=>{
 const next=b.dataset.lens;
 if(lens==='metal'&&next!=='metal'){
  savedPins=pinsOn;if(pinsOn)$('markers').click()
 }else if(lens!=='metal'&&next==='metal'&&pinsOn!==savedPins)$('markers').click();
 lens=next;
 if(lens==='metal'&&selected==='all'&&mode==='cut')focusPart('all');
 for(const v of document.querySelectorAll('[data-lens]'))v.setAttribute('aria-pressed',String(v===b));
 if(lens==='flow')flowFilter='all';
 if(lens!=='metal'){mode='cut';focusPart('all',true);if(lens==='flow'){goal.yaw=CAR.variant?-26:-34;goal.pitch=motor.spec?.flat?76:motor.spec?.dual?-14:22;goal.zoom=CAR.variant?parts.all[4]*1.09:1.04}
  else if(lens==='shock')focusBurn();
  else if(!motor.spec?.dual){
   goal.pitch=4;goal.yaw=-11;goal.zoom=CAR.variant?min(1.26,595/(motor.span+62)):1.09
  }
 }
 const reading=Model.compute(config,rpm);updateProcess(reading);phoneMonitor?.update(reading);dirty=true
};
