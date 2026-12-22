let lens='metal',comparing=false;
function fxFor(car,s,p){
 const limit=Model.clamp,air=limit(s.boost/46,0,1.35);
 const heat=limit((p.heat-43)/34+p.loss*.67+.04*max(0,-s.advance));
 const work=limit(p.power/car.values.at(-1)[0]),boost=limit(air*.8+p.torque/1100);
 return {
  spin:(car.turbo==='IS38'?.22:0)+air*1.93+work*.6,
  glow:limit(.8+(p.torque/car.values[0][1]-1)*1.32+air*.32,.4,2.1),
  jet:limit(.9+s.mix*.073+air*.42-p.loss*.65+work*.18,.35,2.1),
  ignition:s.advance*2.35-p.knock*2.2,heat,knock:p.knock>.15?limit(.28+p.knock/5):0,
  stress:limit(p.torque/car.values[1][1]-.92),work,boost,
  turbine:limit(.1+work*.42+boost*.18+heat*.53),
  exhaust:limit(.1+work*.46+boost*.13+heat*.53+max(0,-s.advance)*.035),
  piston:limit(.08+work*.37+boost*.12+heat*.46+p.knock*.018)
 }
}
function metalHeat(material,v,thermal,fx){
 const intensity=thermal?v*v*(1.55+1.55*fx.heat):max(0,v-.43)**2*3.65+fx.heat*v*.23;
 material.emissive.setRGB(intensity,intensity*(.021+.19*v**5),intensity*.004)
}
let lastProcess,savedPins,inspectBurn=false;
function updateProcess(p){
 const fx=engineFX;
 const warn=p.knock>.15,hot=p.heat>50;
 $('conditions').hidden=lens!=='temp'&&!heatSnapshot;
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
 const signature=[lens,warn,...[fx.piston,fx.exhaust,fx.turbine].map(t=>Math.round(t*100))].join('/');
 if(signature===lastProcess)return;
 lastProcess=signature;
 $('lensInfo').hidden=lens==='metal';
 if(lens==='metal')return;
 if(lens==='flow'){
  $('lensInfo').innerHTML='<span class="air">● Воздух</span><span class="fuel">● Впрыск</span><span class="gas">● Выпуск</span><span class="oil">● Масло</span>'
 }else{
  $('lensInfo').innerHTML=[['Поршни',fx.piston],['Выпуск',fx.exhaust],[thermalName(CAR),CAR.kind==='na'?fx.heat:fx.turbine]].map(([label,f])=>'<span>'+label+'<i style="--pct:'+Math.round(f*100)+'%"></i></span>').join('')
 }
 $('lensInfo').classList.toggle('flows',lens==='flow');
 if(lens==='temp'&&!warn)$('lensInfo').insertAdjacentHTML('beforeend','<small>Чем ярче свечение, тем выше тепловая нагрузка.</small>')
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
   float wave=pressure*(1.-smoothstep(1.21,1.90,d))*(1.-smoothstep(.1,.2,u));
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
  u.hot.value=thermal?fx.piston*(.38+.62*fx.heat):fx.heat*.86;u.pressure.value=pulse;
  u.age.value=t/39;u.lift.value=(deck-st.p-crown)/r;
  film.visible=visible&&(u.hot.value>.035||pulse>0);
  oil.visible=flow&&visible;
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
const boreFX=xs.map(x=>boreEffects(sceneRoot,x,41,223,28.75));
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
   let f=((j-j%4*.54)/pos.count+deg/720*rate)%1;
   let v=list[Math.floor(170*f)];
   pos.setXYZ(j,v.x+sin(28*f)*1.4,v.y+cos(23*f),v.z)
  }
  pos.needsUpdate=true;obj.material.opacity=min(1,(.5+.55*u)*(.8+fx.boost*.35));
  obj.material.size=(phoneView.matches?1.9:2.5)+fx.boost*1.35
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
 if(lens!=='metal'){mode='cut';focusPart('all',true);if(lens==='flow'){goal.yaw=CAR.variant?-19:-41;goal.pitch=motor.spec?.dual?-14:22;goal.zoom=.92}
  else if(!motor.spec?.dual){
   goal.pitch=4;goal.yaw=-11;goal.zoom=CAR.variant?min(1.26,595/(motor.span+62)):1.09
  }
 }
 updateProcess(Model.compute(config,rpm));dirty=true
};
