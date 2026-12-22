let lens='metal',comparing=false;
function fxFor(car,s,p){
 const limit=Model.clamp,air=limit(s.boost/46,0,1.35);
 const heat=limit((p.heat-42)/35+p.loss+.04*max(0,-s.advance));
 const work=limit(p.power/car.values.at(-1)[0]),boost=limit(air*.8+p.torque/1100);
 return {
  spin:(car.turbo==='IS38'?.22:0)+air*1.93+work*.6,
  glow:limit(.8+(p.torque/car.values[0][1]-1)*1.32+air*.32,.4,2.1),
  jet:limit(.9+s.mix*.073+air*.42-p.loss*.65+work*.18,.35,2.1),
  ignition:s.advance*2.35-p.knock*2.2,heat,knock:limit(p.knock/4),
  stress:limit((p.torque-car.values[1][1])/85),work,boost,
  turbine:limit(.15+work*.46+boost*.18+heat*.39),
  exhaust:limit(.14+work*.47+boost*.11+heat*.53+max(0,-s.advance)*.035),
  piston:limit(.08+work*.4+boost*.12+heat*.34+p.knock*.06)
 }
}
let lastProcess;
function updateProcess(p){
 const fx=engineFX;
 const signature=[lens,p.knock>.15,...[fx.piston,fx.exhaust,fx.turbine].map(t=>Math.round(t*100))].join('/');
 if(signature===lastProcess)return;
 lastProcess=signature;
 $('lensInfo').hidden=lens==='metal';
 if(lens==='metal')return;
 const warn=p.knock>.15;
 if(lens==='flow'){
  $('lensInfo').innerHTML='<span class="air">● Воздух</span><span class="fuel">● Впрыск</span><span class="gas">● Выпуск</span>'
 }else{
  $('lensInfo').innerHTML=[['Поршни',fx.piston],['Выпуск',fx.exhaust],[thermalName(CAR),CAR.kind==='na'?fx.heat:fx.turbine]].map(([label,f])=>'<span>'+label+'<i style="--pct:'+Math.round(f*100)+'%"></i></span>').join('')
 }
 $('lensInfo').insertAdjacentHTML('beforeend','<small>'+(warn?(CAR.diesel?'Жёсткое сгорание · подача ограничена':'Риск детонации · ЭБУ сдвигает искру позже'):lens==='flow'?'Маршруты потоков показаны условно.':'Относительная тепловая нагрузка. Ярче — горячее.')+'</small>');
 $('lensInfo').classList.toggle('warn',warn)
}
// Draw time-coded paths through the ports and runner centre lines.
const streams=[];
function pathDots(coords,color,n,gate,rate){
 const curve=new T.CatmullRomCurve3(coords.map(a=>V(...a)));
 const list=curve.getSpacedPoints(170),geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
 const obj=new T.Points(geom,new T.PointsMaterial({color,size:3,sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true,opacity:.93,blending:T.NormalBlending}));
 obj.frustumCulled=false;obj.renderOrder=10;sceneRoot.add(obj);streams.push({obj,list,gate,rate});obj.visible=false
}
for(const [i,x] of xs.entries()){
 pathDots([[227,125,133],[162,125,130],[x,127,135],[x,148,167],[x,227,151],[x,251,81],[x,236,36],[x,218,16],[x+10,197,6]],0x25caff,39,s=>s[i].inlet/9,4);
 pathDots([[x,200,-10],[x,222,-17],[x,254,-61],[x,256,-92],[x*.5,254,-102],[8,251,-103],[64,250,-142],[152,250,-173],[253,265,-169]],0xff6524,34,s=>s[i].outlet/9,4);
 pathDots([[x+41,257,100],[x,257,100],[x,240,64],[x,223,32],[x,209,22]],0xffe176,15,s=>s[i].t>405&&s[i].t<545?1:0,5)
}
pathDots([[219,264,-175],[266,258,-166],[301,237,-177],[298,201,-185],[270,210,-213],[276,207,-246]],0xff7432,25,()=>.83,6);
pathDots([[241,216,40],[250,216,-45],[260,216,-82],[285,245,-76],[319,270,-64],[346,245,-64],[349,194,-65],[341,139,-83],[313,102,-119]],0x12bbff,42,()=>.95,6);
pathDots([[313,102,-119],[305,62,-88],[295,46,48],[290,54,125],[279,119,133],[227,125,133]],0x25caff,39,()=>.9,6);
const shock=xs.map(x=>{
 const o=new T.Mesh(new T.TorusGeometry(1,.045,5,50),new T.MeshBasicMaterial({color:0xff7c28,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 o.position.set(x,202,18);o.rotation.x=1.09;sceneRoot.add(o);o.visible=false;return o
});
function processFrame(states,deg,speed,fx){
 const show=lens==='flow'&&!comparing&&mode!=='apart'&&!isolated;
 for(let {obj,list,gate,rate} of streams){
  const u=show?gate(states):0;
  obj.visible=u>.04;if(!obj.visible)continue;
  const pos=obj.geometry.attributes.position;
  for(let j=0;j<pos.count;j++){
   let f=(j/pos.count+deg/720*rate)%1;
   let v=list[Math.floor(170*f)];
   pos.setXYZ(j,v.x+sin(28*f)*1.4,v.y+cos(23*f),v.z)
  }
  pos.needsUpdate=true;obj.material.opacity=min(1,(.5+.55*u)*(.8+fx.boost*.35));
  obj.material.size=(phoneView.matches?1.9:2.5)+fx.boost*1.35
 }
 const thermal=lens==='temp'&&!comparing;
 for(const [m,v] of [[hotSide,fx.turbine],[exhaustCast,fx.exhaust],[crowns,fx.piston],[liner,fx.piston*.5]]){
  const glow=thermal?v**2*1.75:max(0,v-.54)**2*2.55;
  m.emissive.setRGB(glow,glow*(.026+.19*v**4),glow*.003)
 }
 for(let [i,o] of shock.entries()){
  const st=states[i],a=st.t;
  o.visible=fires[i].visible&&fx.knock>.05&&a>9&&a<86;
  if(o.visible){
   o.position.y=(st.p+28.75+221)*.5;
   let t=((a-9)%22)/22;o.scale.setScalar(5+32*t);o.material.opacity=(1-t)*fx.knock
  }
  const f=fires[i].material.uniforms;
  f.rpm.value=speed/7000
 }
}
for(const b of document.querySelectorAll('[data-lens]'))b.onclick=()=>{
 lens=b.dataset.lens;
 for(const v of document.querySelectorAll('[data-lens]'))v.setAttribute('aria-pressed',String(v===b));
 if(lens!=='metal'){mode='cut';focusPart('all',true);if(lens==='flow'){goal.yaw=CAR.variant?-19:-41;goal.pitch=motor.spec?.dual?-14:22;goal.zoom=.92}}
 updateProcess(Model.compute(config,rpm));dirty=true
};
