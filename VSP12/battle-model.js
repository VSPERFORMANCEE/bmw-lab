const MILE4=402.336;
// Reuse the simulator's calibrated 0–100 trace, then integrate wheel power in SI units.
function makeRun(c,index,fuel,quarter,custom,raw=false){
 const {Model:m,Acceleration:a}=vehicleModel(c);
 const settings={...(custom||m.presets[index]),fuel:fuel??m.presets[index].fuel};
 const curve=m.curve(settings),hp=curve.hp.power,base=a.estimate(curve,settings);
 const points=base.steps.map(({at,v,metres})=>({at,v,x:metres}));
 const shifts=points.filter((p,i)=>i&&points[i-1].v===p.v).map(p=>p.at);
 const initial=points.at(-1),start100=initial.at;
 if(quarter){
  const mass=c.mass,cdArea=.61+Math.min(.39,Math.max(0,mass-1350)*.00032);
  let speed=100/3.6,x=initial.x,time=start100,shift=126,cut=0;
  while(x<MILE4&&time<90){
   const dt=.025;
   if(speed*3.6>=shift){shifts.push(time);shift*=1.32;cut=time+.14}
   const rpm=m.clamp(m.redline*.94*speed*3.6/shift,1000,m.redline);
   const k=Math.round((rpm-1000)/20);
   const force=time<cut?0:curve.points[k].wheelPower*735.49875/speed;
   const resistance=.014*mass*9.81+.61*cdArea*speed*speed;
   const acc=(Math.min(force,mass*(c.awd?10.6:6.9))-resistance)/mass;
   const next=speed+acc*dt,dx=dt*(next+speed)/2;
   const frac=Math.min(1,(MILE4-x)/dx);
   x+=frac*dx;time+=frac*dt;speed+=acc*dt*frac;
   points.push({at:time,v:speed*3.6,x});
   if(frac<1)break
  }
  if(initial.x>=MILE4){
   const k=points.findIndex(p=>p.x>=MILE4),a=points[k-1],b=points[k],f=(MILE4-a.x)/(b.x-a.x);
   points.splice(k,Infinity,{at:a.at+(b.at-a.at)*f,v:a.v+(b.v-a.v)*f,x:MILE4})
  }
 }
 // Anchor the reference fuel trace, keeping the stock VSP launch through 100 km/h.
 // The catalogue specifies no octane. Preserve the simulator's relative fuel response.
 const source=quarter&&!raw&&DMT[c.id],record=source?.stages?.[stageNames(c)[index]];
 let benchmark=null;
 if(record&&initial.x<MILE4){
  const [hp0,nm0]=c.values[index],exact=hp0===record.hp&&nm0===record.nm;
  const reference=settings.fuel===m.presets[index].fuel&&!custom?points.at(-1).at:makeRun(c,index,undefined,true,null,true).end.at;
  // Approximate ET dependence on specific power (total exponent about one third).
  const weight=(hp,nm)=>hp**.28*nm**.05;
  const power=weight(hp0,nm0),anchor=weight(record.hp,record.nm);
  let calibrated=record.seconds*anchor/power;
  // Interpolate between adjacent DMT packages on the same car when VSP
  // falls between them. Never extrapolate a large gap across other cars.
  if(!exact){
   const other=Object.values(source.stages).map(v=>({...v,k:weight(v.hp,v.nm)}))
    .filter(v=>power<anchor?v.k<=power:v.k>=power)
    .sort((a,b)=>Math.abs(a.k-power)-Math.abs(b.k-power))[0];
   if(other&&other.k!==anchor)calibrated=record.seconds+(other.seconds-record.seconds)*(power-anchor)/(other.k-anchor)
  }
  const target=calibrated*(points.at(-1).at/reference);
  const old=points.at(-1).at-start100,span=target-start100,dx=MILE4-initial.x;
  // Stretch the time axis and integrate the scaled velocity above 100. This
  // preserves both position and speed at the join and distance at the finish.
  const k=(dx/span-100/3.6)/(dx/old-100/3.6);
  if(k>0&&k<4&&span>0){
   const ratio=span/old;
   for(const p of points){
    if(p.at<=start100)continue;
    const dt=p.at-start100;
    p.x=initial.x+ratio*(dt*100/3.6+k*(p.x-initial.x-dt*100/3.6));
    p.v=100+(p.v-100)*k;p.at=start100+dt*ratio
   }
   points.at(-1).at=target;points.at(-1).x=MILE4;
   for(let j=0;j<shifts.length;j++)if(shifts[j]>start100)shifts[j]=start100+(shifts[j]-start100)*ratio;
   benchmark={...record,url:source.url,exact,referenceFuel:m.presets[index].fuel};
  }
 }
 const end=points.at(-1);
 return {c,index,fuel,settings,benchmark,hp,nm:curve.nm.torque,start100,points,redline:m.redline,shifts:shifts.filter(t=>t<end.at-.12),end}
}
// Corrections are lost drive time. Cruise during missed shifts, then rejoin the trace at the
// same speed. Both the racing camera and replay use the same timeline.
function atTrace(run,t){
 const list=run.points;
 if(t<=0)return {v:0,x:0};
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
 return {x:p.x+coast,v:p.v,track}
}
function finishTime(run,driver,quarter){
 if(!driver)return run.end.at;
 const total=run.end.at+driver.reaction+driver.shifts.reduce((n,k)=>n+k.loss,0);
 if(!quarter)return total;
 let a=0,b=total;
 for(let j=0;j<20;j++){const mid=(a+b)/2;if(drivePoint(run,mid,driver).x<MILE4)a=mid;else b=mid}
 return b
}
