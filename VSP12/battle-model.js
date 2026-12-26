const MILE4=402.336;
// Both high-speed events integrate the same wheel power and road load.
// Stop at the actual crossing, never round the timer to the next tick.
function pull(c,curve,m,points,shifts,rolling){
 const mass=c.mass,cdArea=.61+Math.min(.39,Math.max(0,mass-1350)*.00032);
 const cvt=c.gear==='Вариатор';
 let speed=100/3.6,{x,at:time}=points.at(-1),shift=126,cut=0;
 while(rolling?time<60:x<MILE4&&time<90){
  const dt=rolling?Math.min(.025,60-time):.025;
  if(!cvt&&speed*3.6>=shift){shifts.push(time);shift*=1.32;cut=time+.14}
  const rpm=m.clamp(m.redline*(cvt?.86:.94*speed*3.6/shift),1000,m.redline);
  const k=Math.round((rpm-1000)/20);
  const force=time<cut?0:curve.points[k].wheelPower*735.49875/speed;
  const resistance=.014*mass*9.81+.61*cdArea*speed*speed;
  const acc=(Math.min(force,mass*(c.awd?10.6:6.9))-resistance)/mass;
  if(rolling&&time>=cut&&acc<=0)break;
  const cross=rolling?speed+acc*dt>=200/3.6:x+dt*(speed+.5*acc*dt)>=MILE4;
  const step=!cross?dt:rolling?(200/3.6-speed)/acc:2*(MILE4-x)/(speed+Math.sqrt(speed*speed+2*acc*(MILE4-x)));
  x+=step*(speed+.5*acc*step);time+=step;speed+=acc*step;
  points.push({at:time,v:cross&&rolling?200:speed*3.6,x:cross&&!rolling?MILE4:x});
  if(cross)break
 }
}
function makeRoll(c,index,fuel){
 const {Model:m}=vehicleModel(c),base=m.presets[index];
 const settings={...base,fuel:fuel??base.fuel},curve=m.curve(settings);
 const points=[{at:0,v:100,x:0}],shifts=[];
 pull(c,curve,m,points,shifts,true);
 const end=points.at(-1),unavailable=end.v!==200;
 const source=QUARTER_REFS[c.id]?.stages,record=source?.[stageNames(c)[index]];
 let benchmark=null;
 if(!unavailable&&record?.roll&&!record.ignoreRoll){
  // Normalize only like-for-like packages. Do not copy times to a different
  // engine, tune or fuel. Keep the curve's octane response and distance integral.
  const [hp,nm]=c.values[index];
  const reference=[{at:0,v:100,x:0}];
  if(settings.fuel!==base.fuel)pull(c,m.curve(base),m,reference,[],true);
  const raw=settings.fuel===base.fuel?end.at:reference.at(-1).at;
  const factor=record.roll*(record.hp/hp)**1.08*(record.nm/nm)**.06/raw;
  if(Math.abs(record.hp/hp-1)<=.16&&Math.abs(record.nm/nm-1)<=.23&&factor>=.74&&factor<=1.26){
   for(const p of points){p.at*=factor;p.x*=factor}
   for(let j=0;j<shifts.length;j++)shifts[j]*=factor;
   benchmark={...record,exact:hp===record.hp&&nm===record.nm,referenceFuel:base.fuel}
  }
 }
 return {c,index,fuel,settings,benchmark,rolling:true,unavailable,hp:curve.hp.power,nm:curve.nm.torque,start100:0,points,redline:m.redline,shifts:shifts.filter(t=>t<end.at-.12),end}
}
// Reuse the simulator's calibrated 0–100 trace, then integrate wheel power in SI units.
function makeRun(c,index,fuel,quarter,custom,raw=false){
 const {Model:m,Acceleration:a}=vehicleModel(c);
 const settings={...(custom||m.presets[index]),fuel:fuel??m.presets[index].fuel};
 const curve=m.curve(settings),hp=curve.hp.power,base=a.estimate(curve,settings);
 const points=base.steps.map(({at,v,metres})=>({at,v,x:metres}));
 const shifts=points.filter((p,i)=>i&&points[i-1].v===p.v).map(p=>p.at);
 const initial=points.at(-1),start100=initial.at;
 if(quarter){
  pull(c,curve,m,points,shifts,false);
  if(initial.x>=MILE4){
   const k=points.findIndex(p=>p.x>=MILE4),a=points[k-1],b=points[k],f=(MILE4-a.x)/(b.x-a.x);
   points.splice(k,Infinity,{at:a.at+(b.at-a.at)*f,v:a.v+(b.v-a.v)*f,x:MILE4})
  }
 }
 // Anchor the reference fuel trace, keeping the stock VSP launch through 100 km/h.
 // The catalogue specifies no octane. Preserve the simulator's relative fuel response.
 const source=quarter&&!raw&&QUARTER_REFS[c.id],record=source?.stages?.[stageNames(c)[index]];
 let benchmark=null;
 if(record?.seconds&&initial.x<MILE4){
  const [hp0,nm0]=c.values[index],exact=hp0===record.hp&&nm0===record.nm;
  const ref=settings.fuel===m.presets[index].fuel&&!custom?{end:points.at(-1),start100,x:initial.x}:makeRun(c,index,undefined,true,null,true);
  const reference=ref.end.at;
  // Approximate ET dependence on specific power (total exponent about one third).
  const weight=(hp,nm)=>hp**.28*nm**.05;
  const power=weight(hp0,nm0),anchor=weight(record.hp,record.nm);
  let calibrated=record.seconds*anchor/power;
  // Interpolate between adjacent reference packages on the same car when VSP
  // falls between them. Never extrapolate a large gap across other cars.
  if(!exact){
   const other=Object.values(source.stages).filter(v=>v.seconds).map(v=>({...v,k:weight(v.hp,v.nm)}))
    .filter(v=>power<anchor?v.k<=power:v.k>=power)
    .sort((a,b)=>Math.abs(a.k-power)-Math.abs(b.k-power))[0];
   if(other&&other.k!==anchor)calibrated=record.seconds+(other.seconds-record.seconds)*(power-anchor)/(other.k-anchor)
  }
  const target=calibrated*(points.at(-1).at/reference);
  const old=points.at(-1).at-start100,span=target-start100,dx=MILE4-initial.x;
  // Stretch the time axis and integrate the scaled velocity above 100. This
  // preserves both position and speed at the join and distance at the finish.
  const k=(dx/span-100/3.6)/(dx/old-100/3.6);
  // Reject incompatible ETs instead of inventing an implausible trap speed.
  // Qualify once at the reference fuel, so changing octane never switches calibration.
  const refDistance=MILE4-(ref.x??atTrace(ref,ref.start100).x);
  const refScale=(refDistance/(calibrated-ref.start100)-100/3.6)/(refDistance/(reference-ref.start100)-100/3.6);
  const exit=ref.end.v,adjusted=100+(exit-100)*refScale;
  if(k>0&&span>0&&Math.abs(adjusted/exit-1)<=.105){
   const ratio=span/old;
   for(const p of points){
    if(p.at<=start100)continue;
    const dt=p.at-start100;
    p.x=initial.x+ratio*(dt*100/3.6+k*(p.x-initial.x-dt*100/3.6));
    p.v=100+(p.v-100)*k;p.at=start100+dt*ratio
   }
   points.at(-1).at=target;points.at(-1).x=MILE4;
   for(let j=0;j<shifts.length;j++)if(shifts[j]>start100)shifts[j]=start100+(shifts[j]-start100)*ratio;
   benchmark={...record,exact,referenceFuel:m.presets[index].fuel};
  }
 }
 const end=points.at(-1);
 return {c,index,fuel,settings,benchmark,hp,nm:curve.nm.torque,start100,points,redline:m.redline,shifts:shifts.filter(t=>t<end.at-.12),end}
}
// Corrections are lost drive time. Cruise during missed shifts, then rejoin the trace at the
// same speed. Both the racing camera and replay use the same timeline.
function atTrace(run,t){
 const list=run.points;
 if(t<=0)return {v:list[0].v,x:t*list[0].v/3.6};
 if(t>=run.end.at)return {v:run.end.v,x:run.end.x+(t-run.end.at)*run.end.v/3.6};
 let lo=0,hi=list.length-1;
 while(hi-lo>1){let j=(lo+hi)>>1;if(list[j].at<t)lo=j;else hi=j}
 const a=list[lo],b=list[hi],f=(t-a.at)/(b.at-a.at);
 return {v:a.v+(b.v-a.v)*f,x:a.x+(b.x-a.x)*f}
}
function drivePoint(run,t,driver){
 let track=t-(driver?.reaction||0),coast=0;
 if(driver)for(const item of driver.shifts){
  const loss=Math.max(0,Math.min(item.loss,track-item.at));
  track-=loss;coast+=loss*atTrace(run,item.at).v/3.6
 }
 const p=atTrace(run,track);
 return {x:p.x+coast+(run.rolling?(driver?.reaction||0)*100/3.6:0),v:p.v,track}
}
function finishTime(run,driver,quarter){
 if(!driver)return run.end.at;
 const total=run.end.at+driver.reaction+driver.shifts.reduce((n,k)=>n+k.loss,0);
 if(!quarter)return total;
 let a=0,b=total;
 for(let j=0;j<20;j++){const mid=(a+b)/2;if(drivePoint(run,mid,driver).x<MILE4)a=mid;else b=mid}
 return b
}


// The normal catalogue run already represents a prepared start. Only an
// unprepared launch needs a different trace. This is a simulator option,
// not a claim that the vehicle has a factory launch control system.
function prepareLaunch(run,armed,quarter){
 const c=run.c,auto=c.gear==='Вариатор',awd=c.awd;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const weight=c.mass/1000;
 const thrust=clamp((run.nm/weight-120)/355);
 const sport=clamp((run.hp/weight-65)/310);
 const boosted=['turbo','compound','twin','electric'].includes(c.kind);
 const name=stageNames(c)[run.index];
 const stage=clamp((name==='Stage 1+'?1.5:parseInt(name.slice(6))||0)/3);
 const target=run.redline*((c.diesel?.39:auto?.34:.37)+.067*!!awd+.087*sport+.027*stage+.031*(c.gear==='МКПП'));
 const rpm=armed?50*Math.round(target/50):c.diesel?780:850;
 const slip=clamp((.045+thrust*.47+sport*.36+.14*stage)*(awd?.54:c.rear?.87:1)*(armed?1:.64));
 const loss=.105+.17*thrust+.074*sport+(boosted?.106:.02)+(awd?.052:0);
 const burst=armed&&stage>=2/3&&!c.diesel&&!auto;
 run.launch={armed,rpm,slip,burst,holdHz:8+stage*3+sport*2,spinTime:.34+slip*.59};
 if(armed)return run;
 // Stretch only the low-speed segment. Integrate the extra distance at the
 // local velocity, then interpolate the true finish line crossing.
 const points=run.points;
 const ramp=Math.min(.91,run.start100*.245,(run.shifts[0]??1.5)*.81);
 const delay=t=>loss*(1-(1-clamp(t/ramp))**2);
 let dx=0,prior=0;
 for(let j=1;j<points.length;j++){
  const p=points[j],a=points[j-1],dt=delay(p.at);
  dx+=(p.v+a.v)*(dt-prior)/7.2;prior=dt;
  p.at+=dt;p.x+=dx;
  if(quarter&&p.x>=MILE4){
   const f=(MILE4-a.x)/(p.x-a.x);
   p.at=a.at+f*(p.at-a.at);p.v=a.v+f*(p.v-a.v);p.x=MILE4;
   points.length=j+1;break
  }
 }
 run.start100+=loss;run.end=points.at(-1);
 run.shifts=run.shifts.map(t=>t+delay(t)).filter(t=>t<run.end.at-.12);
 return run
}

// Shared animation clock. Negative age means the car is still on the brakes.
// Wheel spin distance is the integral of a smooth slip-speed pulse.
function launchFrame(run,t,driver){
 const l=run.launch;
 const age=driver&&!driver.launched?Math.min(t,0):t-(driver?.reaction||0);
 const waiting=t<0||driver&&(!driver.launched||age<0);
 const hold=waiting&&l.armed?Math.min(1,Math.max(0,(t+1.57)/.68)):0;
 const beat=.5+.5*Math.sin(2*Math.PI*l.holdHz*t+run.c.id*.07);
 const u=waiting?0:Math.min(1,Math.max(0,age/l.spinTime));
 const peak=l.slip*8.6;
 const spin=peak*Math.sin(Math.PI*u)**2;
 const extra=peak*l.spinTime*(u*.5-Math.sin(2*Math.PI*u)/(4*Math.PI));
 const flash=l.burst&&!waiting&&age>=0&&age<.135?Math.sin(Math.PI*age/.135):0;
 return {age,waiting,hold,beat,spin,extra,flash}
}
