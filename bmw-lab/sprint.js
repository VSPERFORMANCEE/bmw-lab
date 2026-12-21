// Relative acceleration model. Integrate time per km/h using delivered
// wheel torque, gear leverage and short shift interruptions. The gear
// windows and heat compensation are illustrative, not gearbox telemetry.
const Acceleration=(()=>{
 const shifts=[44,73],cut=.12;
 function rpm(v){
  return v<44?Math.max(1700,150*v):v<73?92*v:63*v
 }
 function trace(curve,s){
  const times=[0],distances=[0];
  const airFactor=Math.pow((273.15+s.air)/293.15,.32);
  for(let i=1;i<=100;i++){
   const v=i-.5,x=(rpm(v)-1000)/20,j=Math.floor(x);
   const p=curve.points[j],next=curve.points[j+1];
   const wheelTorque=(p.torque+(next.torque-p.torque)*(x-j))*(1-s.drive/100);
   const ratio=v<44?150:v<73?92:63;
   const dt=airFactor*1900/(ratio*wheelTorque);
   times.push(times[i-1]+dt);
   distances.push(distances[i-1]+v*dt/3.6)
  }
  return {times,distances,total:times[100]}
 }
 const bases=Model.presets.map(s=>trace(Model.curve(s),s));
 const refs=Model.catalog.map(o=>o.seconds);
 function estimate(curve,s){
  const raw=trace(curve,s),t=raw.total;
  // Continuous piecewise calibration against all three VSP reference times.
  const a=t>=bases[1].total?0:1,b=a+1;
  const u=(t-bases[a].total)/(bases[b].total-bases[a].total);
  const target=t>bases[0].total?refs[0]*t/bases[0].total:
   t<bases[2].total?refs[2]*t/bases[2].total:refs[a]+(refs[b]-refs[a])*u;
  const seconds=Math.round(target*100)/100;
  const scale=(seconds-shifts.length*cut)/t;
  const steps=[{at:0,v:0,metres:0}];
  let lost=0,coast=0;
  for(let i=1;i<=100;i++){
   const at=raw.times[i]*scale+lost;
   const metres=raw.distances[i]*scale+coast;
   steps.push({at:i===100?seconds:at,v:i,metres});
   if(shifts.includes(i)){
    lost+=cut;coast+=i*cut/3.6;
    steps.push({at:at+cut,v:i,metres:metres+i*cut/3.6})
   }
  }
  return {seconds,steps}
 }
 function point(profile,time){
  const {seconds,steps}=profile;
  const done=time>=seconds,t=Model.clamp(time,0,seconds);
  let lo=0,hi=steps.length-1;
  while(hi-lo>1){
   const mid=(hi+lo)>>1;
   if(steps[mid].at<=t)lo=mid;else hi=mid
  }
  const a=steps[lo],b=steps[hi],f=(t-a.at)/(b.at-a.at);
  const speed=done?100:a.v+(b.v-a.v)*f;
  return {speed,done,rpm:Math.round((a.v===b.v?rpm(a.v-.01)*(1-f)+rpm(b.v)*f:rpm(speed))/10)*10,
    metres:a.metres+(b.metres-a.metres)*f}
 }
 return {estimate,point}
})();
function mountSprint(){
 const $=n=>document.getElementById(n),profiles=Model.catalog.map((c,i)=>({...c,...Acceleration.estimate(Model.curve(Model.presets[i]),Model.presets[i])}));
 const time=$('sprintTime'),play=$('sprintPlay'),stockTime=profiles[0].seconds;
 profiles.push({...profiles[1],name:'Ваш вариант'});
 const format=(v,d=1)=>v.toFixed(d).replace('.',',');
 const coupe=i=>`<svg class="sprintCar" aria-hidden="true" viewBox="0 0 168 58">
 <defs>
 <linearGradient id="spBody${i}" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".14" stop-color="currentColor"/><stop offset=".52" stop-color="currentColor"/><stop offset="1" stop-color="#0a1120"/></linearGradient>
 <linearGradient id="spGlass${i}" x2=".8" y2="1"><stop stop-color="#98b0c1"/><stop offset=".5" stop-color="#2f4151"/><stop offset="1" stop-color="#0d131d"/></linearGradient>
 </defs>
 <ellipse cx="84" cy="51" rx="79" ry="3" fill="#121922" opacity=".18"/>
 <path fill="url(#spBody${i})" stroke="#12202b" d="M5 25L3 20L20 19L46 8Q53 5 76 5Q90 5 112 20L149 24L161 30L165 43L160 47H11L3 41Z"/>
 <path d="M30 20L49 10Q57 7 76 8Q87 8 106 21L59 20Z" fill="url(#spGlass${i})" stroke="#0a1520" stroke-width="1.7"/>
 <path d="M62 8L58 21M104 21L100 24H107L108 21Z" stroke="#101720" stroke-width="3"/>
 <path d="M5 24Q80 28 152 27L140 25M49 42L111 41M9 21L25 20" fill="none" stroke="#fff" opacity=".79"/>
 <path d="M59 22L57 34L60 43H108L109 24M61 27H69M112 32L116 30L115 38" stroke="#0a1626" opacity=".6" fill="none"/>
 <path d="M144 28L161 31L162 34H153Z" fill="#eefaff"/><path d="M3 25H19L15 30H4Z" fill="#fa283d"/>
 <path d="M152 39L164 37V42H150ZM8 43H23M44 46H120" stroke="#111a24" stroke-width="2"/>
 ${[33,132].map(x=>`<g transform="translate(${x} 41)"><circle r="13.8" fill="#0b121a"/><circle r="9.3" stroke="#ccd4db" stroke-width="1.6" fill="#2f3842"/><g class="spoke">${Array.from({length:7},(_,k)=>'<path d="M0 0L-2 -9L3 -6Z" fill="#b5bdc6" transform="rotate('+k*360/7+')"/>').join('')}</g><circle r="2" fill="#fff"/></g>`).join('')}</svg>`;
 const host=$('sprintLanes');
 host.innerHTML=profiles.map(({name,hp,nm,seconds},i)=>`<div class="sprintLane">
 <div class="sprintName"><b>${name}</b><small>${hp} л. с. · ${nm} Н·м</small></div>
 <div class="sprintTrack"><div class="spPath"><div class="spTrace"></div><div class="spCar">${coupe(i)}</div></div></div>
 <span class="spSpeed">0 км/ч</span><strong>${format(seconds)} с</strong>
 <span class="spDelta">${i?'−'+format(stockTime-seconds)+' с':'Сток'}</span>
 </div>`).join('');
 const rows=[...host.children].map(node=>({node,label:node.querySelector('.spSpeed')}));
 let maxTime=stockTime,elapsed=0;
 const custom=rows[3].node;
 custom.id='clientCar';
 function update(curve,s){
  const complete=elapsed>=maxTime;
  const client=Acceleration.estimate(curve,s);
  const reference=profiles.slice(0,3).findIndex(p=>p.seconds===client.seconds);
  profiles[3]=client;
  maxTime=Math.max(client.seconds,stockTime);
  time.max=Math.round(100*maxTime);
  const delta=Math.round((client.seconds-stockTime)*100)/100;
  custom.querySelector('small').textContent=Math.round(curve.hp.power)+' л. с. · '+Math.round(curve.nm.torque)+' Н·м';
  custom.querySelector('strong').textContent=format(client.seconds,2)+' с';
  const difference=custom.querySelector('.spDelta');
  difference.textContent=(delta<0?'−':delta>0?'+':'')+format(Math.abs(delta),2)+' с';
  difference.classList.toggle('slower',delta>0);
  $('clientConditions').textContent='АИ-'+s.fuel+' · '+(s.air>0?'+':'')+s.air+' °C · '+s.pull+'-й заезд';
  $('sprintResult').textContent=reference>=0?'Как у профиля «'+profiles[reference].name+'»':format(Math.abs(delta),2)+' с '+(delta<0?'быстрее':'медленнее')+' стока';
  display(complete?maxTime:elapsed);
  return client.seconds
 }
 function display(t){
  elapsed=Model.clamp(t,0,maxTime);
  time.value=Math.round(elapsed*100);
  time.style.setProperty('--pos',elapsed/maxTime*100+'%');
  $('sprintClock').textContent=format(elapsed,2)+' с';
  time.setAttribute('aria-valuetext',format(elapsed,2)+' с');
  let own;
  for(const [i,row] of rows.entries()){
   const p=Acceleration.point(profiles[i],elapsed);
   row.node.style.setProperty('--pct',p.speed+'%');
   row.node.style.setProperty('--turn',p.metres*175+'deg');
   row.node.classList.toggle('finished',p.done);
   row.label.textContent=(p.done?100:Math.floor(p.speed))+' км/ч';
   if(i===3)own=p
  }
  return own
 }
 function controls(playing,paused){
  play.querySelector('span').textContent=playing?'Пауза':paused?'Продолжить':elapsed>=maxTime?'Повторить':'Сравнить разгон';
  play.classList.toggle('racing',playing)
 }
 return {update,display,controls,get duration(){return maxTime},get elapsed(){return elapsed},get seconds(){return profiles[3].seconds}}
}


