function stageNames(car){return car.stages||(car.only1?['Сток','Stage 1']:['Сток','Stage 1','Stage 2'])}
function vehicleModel(car){
const diesel=!!car.diesel,na=car.kind==='na',custom=!!car.variant;
// Leave enough rpm for P = M * rpm / K even on high-revving cars.
const minLimit=20*Math.ceil((Math.max(...car.values.map(([hp,nm])=>hp*7024/nm))+220)/20);
const redline=Math.max(minLimit,diesel?5000:na&&car.values[0][0]>=420?8600:na?7600:car.rig==='R5'||car.rig==='V10'?7400:7000);
const capMin=Math.floor(Math.min(220,car.values[0][1]*.72)/10)*10,capMax=Math.ceil(Math.max(custom?0:550,Math.max(...car.values.map(v=>v[1]))*1.18)/10)*10;
const Model=(()=>{
const catalog=car.values.map(([hp,nm,seconds],i)=>({name:stageNames(car)[i],hp,nm,seconds}));
const large=car.turbo==='IS38';
const anchors={'Сток':[0,0,0,0],'Stage 1':[32,2,3,0],'Stage 1+':[39,2,4,1],'Stage 2':[46,3,5,1],'Stage 3':[57,3,7,1]};
const presets=catalog.map(({name,nm})=>{
 const [boost,advance,mix,kit]=anchors[name];
 // Stage 1+ can occupy the same position as Stage 2 in a shorter menu.
 const fuel=!diesel && Number.parseInt(name.split(' ')[1],10)>=2 ? 100 : 98;
 return {boost,advance,mix,fuel,air:20,kit,cap:nm,cool:kit,pull:1,pump:100,low:0,drive:car.awd?17:14}
});
const maxBoost=Math.max(46,presets.at(-1).boost);
const maxHp=Math.max(...catalog.map(v=>v.hp));
function segment(b){
 let a=0;
 while(a<presets.length-2&&b>presets[a+1].boost)a++;
 return a
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),pos=x=>Math.max(0,x);
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const K=60*735.49875/(2*Math.PI);
function hermite(x,a,b,u,v,du=0,dv=0){
 const t=(x-a)/(b-a);
 return u+(v-u)*smooth(t)+(b-a)*t*(1-t)*((1-t)*du-t*dv)
}
function reference(r,i){
 const cap=catalog[i].nm,peak=catalog[i].hp;
 if(custom||i>2||catalog[i].name==='Stage 3'){
  // Constrain the plateau by P = torque * rpm / K, then ease towards
  // the rated power. RPMs describe a family, not a measured dyno trace.
  const cross=peak*K/cap;
  const top=Math.min(redline-180,Math.max(cross+180,diesel?4040:na?redline-640:5580+i*160));
  const start=Math.min(cross*.68,na?cross*.75:diesel?1740:car.kind==='super'?2100:car.rig==='R5'?2350:1820);
  const end=Math.max(start,Math.min(cross*.94,na?cross*.89:diesel?2980:4580));
  if(r<start)return cap*(.48+.52*smooth((r-820)/(start-820)));
  if(r<=end)return cap;
  const p0=cap*end/K;
  const hp=r<top?peak-(peak-p0)*Math.pow((top-r)/(top-end),(top-end)/(cross-end)):r<=top+120?peak:peak*(1-.12*smooth((r-top-120)/(redline-top-120)));
  return hp*K/r
 }
 const top=i?(large?5800+100*i:5320+100*i):car.peak;
 const end=i?Math.min(large?Infinity:3940-40*i,Math.floor(peak*K/cap/20)*20-(large?480:160)):car.end;
 const start=i?(large?2260:1900)+80*i:car.start;
 if(r<start)return i?reference(r,0)+(cap-catalog[0].nm)*smooth((r-1250)/(start-1250)):hermite(r,1000,start,162,cap,.28,0);
 if(r<=end)return cap;
 const p0=cap*end/K;
 // Exponential ease-out avoids overshooting the published maximum.
 let hp=r<top?peak-(peak-p0)*Math.pow((top-r)/(top-end),(top-end)*cap/K/(peak-p0)):
 r<=6200?peak:hermite(r,6200,7000,peak,peak*.88,0,-.055);
 return hp*K/r
}
function compute(s,r){
 const {boost:b,cap,advance:a,mix:m,fuel:f,air,kit,cool=kit,pull=1,pump=100,low=0,drive=14}=s;
 const effort=smooth((r-1000)/1500),hi=smooth((r-redline*.50)/(redline*.42));
 const b1=Math.min(b/32,1),b2=pos(b-32)/14,extra=pos(b-maxBoost);
 const need=2*b1+clamp((b-39)/7), enrichment=3*b1+2*Math.min(1,b2)+2*pos(b-46)/11;
 const soak=(pull-1)*(cool?2.45:5.8)*(.65+.35*b/46);
 const heat=air+10+soak+(na?4+b*.06:8+b*.34)*(cool?.55:1)*(.35+.65*hi)*effort;
 const temp=pos(heat-50);
 const thin=pos(enrichment-m-1.6),flow=pos(b-(kit?maxBoost+2:32));
 const knock=pos(a+(b-46)*.040+(98-f)*.83+temp*.12+thin*.51-3.5);
 // Illustrative ignition adaptation relative to the programme's reference fuel.
 // Keep it separate from knock intervention. Blend through manual boost settings.
 const load=smooth((r-1000)/1400);
 const map100=smooth((b-39)/7);
 const sensitivity=.005+.011*b1+.005*clamp((b-32)/7)+.009*map100+.01*clamp((b-46)/11);
 const octane=clamp((f-98)/2)-map100;
 const trim=diesel?0:octane*sensitivity*load*(1+.18*clamp(temp/22))*(octane>0?1-clamp(knock):1);
 const sparkTrim=trim*60;
 // Warn when the selected torque cap allows more than the reference
 // curve for this boost. This isn't a mechanical gearbox rating.
 const left=segment(b),right=left+1;
 const fraction=clamp((b-presets[left].boost)/(presets[right].boost-presets[left].boost));
 const nominal=catalog[left].nm*(1-fraction)+catalog[right].nm*fraction;
 const stress=pos(Math.min(cap,nominal+19*b1+17*b2)-nominal)/20;
 const base=reference(r,left)*(1-fraction)+reference(r,right)*fraction;
 const request=base+effort*(b1*19+b2*17)*(1-smooth((r-(diesel?1800:3000))/(diesel?520:780)))*(custom?Math.min(1,catalog[0].nm/350):1);
 const lowCut=low*.01*(1-smooth((r-1900)/1500));
 const rated=catalog[left].hp*(1-fraction)+catalog[right].hp*fraction;
 const target=Math.min(cap,request,Math.max(1,rated)*K/r)*(1-lowCut);
 const utilization=target*r/K*(1+m/100)/((Math.max(maxHp*1.085,custom?0:large?423:car.cc===1798?282:358))*pump/100);
 const deficit=pos(utilization-1);
 const risks=[
 ['Предел подачи топлива',deficit/.1,'Расчётная потребность превышает доступную подачу. Модель снижает нагрузку. На машине проверяют, совпадает ли фактическое давление в рампе с заданным.'],
 ['Детонация',knock/3.3,'Высокое давление, ранняя искра и низкое октановое число повышают риск детонации. В модели ЭБУ сдвигает искру позже и снижает нагрузку.'],
 ['Нехватка топлива',thin/3.6,'При таком запросе воздуха обогащения мало. Растёт тепловая нагрузка на поршень и выпуск. В модели ЭБУ ограничивает момент.'],
 ['Пропускная способность',flow/12,'Запрос наддува превышает возможности выбранной комплектации в модели. На высоких оборотах растут потери и нагрев.'],
 ['Горячий впуск',temp/19,'Нагретый воздух менее плотный. Запас до детонации уменьшается, поэтому ЭБУ может снизить нагрузку. Сравните с усиленным охлаждением.'],
 ['Нагрузка на трансмиссию',stress,'Для выбранного наддува лимит допускает момент выше базовой кривой. Это повышает нагрузку на трансмиссию. Реальный допустимый момент зависит от коробки и её состояния.'],
 ['Избыток топлива',pos(m-enrichment-2)/6,'Лишнее топливо не даёт дополнительного воздуха. Слишком богатая смесь ухудшает сгорание и снижает отдачу.'],
 ['Поздняя искра',pos(need-a-2)/5,'Когда смесь загорается слишком поздно, часть энергии уходит в выпуск. Момент падает, а тепловая нагрузка на выпуск растёт.']
 ].sort((a,b)=>b[1]-a[1]);
 const loss=clamp((knock*.024+thin*.024+temp*.003+flow*(.002+.005*hi)+extra*.003+pos(need-a)*.011+pos(m-enrichment)*.009)*effort,0,.49);
 const airDensity=1-clamp((air-20)*.0015+soak*.001,0,.1);
 // Respect the selected torque cap and the available fuel supply.
 const delivered=Math.min(cap*(1-lowCut),target*(1+trim));
 const torque=delivered*(1-loss)*airDensity/Math.max(1,utilization);
 if(diesel)for(const risk of risks){
  const copy={'Детонация':['Жёсткое сгорание','Ранний впрыск и задержка воспламенения могут вызвать резкий рост давления. В модели снижаем нагрузку.'],'Нехватка топлива':['Несогласованная подача','Не хватает подачи топлива для выбранной нагрузки.'],'Избыток топлива':['Риск дымности','При избытке топлива относительно массы воздуха растёт образование сажи.'],'Поздняя искра':['Поздний впрыск','Позднее сгорание повышает температуру выпуска.']}[risk[0]];
  if(copy){risk[0]=copy[0];risk[2]=copy[1]}
 }
 if(na)for(const risk of risks){
  if(risk[0]==='Пропускная способность')risk[2]='Возможности впуска и выпуска ограничивают наполнение цилиндров.';
  if(risk[0]==='Нагрузка на трансмиссию')risk[2]='При данном наполнении повышенный лимит момента увеличивает нагрузку на трансмиссию.'
 }
 return {r,torque,lowCut,target,sparkTrim,utilization,wheelPower:torque*r/K*(1-drive/100),power:torque*r/K,heat,risks,loss,knock:knock*effort,limited:request>cap+.1,flow:torque*r/(K*catalog.at(-1).hp)}
}
function curve(s){
 const points=Array.from({length:1+(redline-1000)/20},(_,i)=>compute(s,1000+i*20));
 const peak=k=>points.reduce((a,b)=>b[k]>a[k]?b:a);
 const risks=points.at(-1).risks.map(row=>points.reduce((best,p)=>{const a=p.risks.find(t=>t[0]===row[0]);return a[1]>best[1]?a:best},row)).sort((a,b)=>b[1]-a[1]);
 return {points,hp:peak('power'),nm:peak('torque'),risks,level:risks[0][1]>=1?2:risks[0][1]>.08?1:0}
}
return {catalog,presets,segment,compute,curve,clamp,smooth,K,redline,capMin,capMax}
})();



// Relative acceleration model. Integrate time per km/h using delivered
// wheel torque, gear leverage and short shift interruptions. The gear
// windows and heat compensation are illustrative, not gearbox telemetry.
const Acceleration=(()=>{
 const shifts=car.awd?[48,78]:[44,73],cut=car.gear.startsWith('S')?.11:.12;
 const leverage=[6600/shifts[0],6660/shifts[1],63].map(v=>v*redline/7000);
 const ratio=v=>leverage[v<shifts[0]?0:v<shifts[1]?1:2];
 function rpm(v){
  return Math.max(1700,ratio(v)*v)
 }
 function trace(curve,s){
  const times=[0],distances=[0];
  const airFactor=Math.pow((273.15+s.air)/293.15,.32);
  for(let i=1;i<=100;i++){
   const v=i-.5,x=(rpm(v)-1000)/20,j=Math.floor(x);
   const p=curve.points[j],next=curve.points[j+1];
   const wheelTorque=(p.torque+(next.torque-p.torque)*(x-j))*(1-s.drive/100);
   const force=ratio(v)*wheelTorque*2*Math.PI*3.6/60;
   const drag=car.mass*.12+.405*(v/3.6)**2;
   const grip=car.mass*(car.awd?10.6:6.9);
   const dt=airFactor*car.mass/(3.6*Math.max(300,(custom?force/Math.pow(1+Math.pow(force/grip,4),.25):Math.min(force,grip))-drag));
   times.push(times[i-1]+dt);
   distances.push(distances[i-1]+v*dt/3.6)
  }
  return {times,distances,total:times[100]}
 }
 const bases=Model.presets.map(s=>trace(Model.curve(s),s));
 // Missing times stay null in the catalogue. In that case use the integrated
 // trace with illustrative launch delay and shift losses, labelled in the UI.
 const refs=Model.catalog.map((o,i)=>o.seconds??Math.round((bases[i].total+shifts.length*cut+.55)*10)/10);
 if(car.partial)for(let i=1;i<refs.length;i++)if(!Model.catalog[i].seconds)refs[i]=Math.round(10*refs[i-1]*bases[i].total/bases[i-1].total)/10;
 Model.catalog.forEach((o,i)=>{o.seconds=refs[i]});
 function estimate(curve,s){
  const raw=trace(curve,s),t=raw.total;
  // Interpolate calibration factors by requested load. Some VSP times
  // are identical or slower at the next stage. Never assume a monotone table.
  const a=Model.segment(s.boost),b=a+1;
  const u=Model.clamp((s.boost-Model.presets[a].boost)/(Model.presets[b].boost-Model.presets[a].boost));
  const target=t*((1-u)*refs[a]/bases[a].total+u*refs[b]/bases[b].total);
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
return {Model,Acceleration}
}
const {Model,Acceleration}=vehicleModel(CAR);
const personal=Math.max(3,Model.catalog.length);
