// Reuse the simulator's calibrated 0–100 trace, then integrate wheel power in SI units.
function makeRun(c,index,fuel,quarter,custom){
 const {Model:m,Acceleration:a}=vehicleModel(c);
 const settings={...(custom||m.presets[index]),fuel:fuel??m.presets[index].fuel};
 const curve=m.curve(settings),hp=curve.hp.power,base=a.estimate(curve,settings);
 const points=base.steps.map(({at,v,metres})=>({at,v,x:metres}));
 const shifts=points.filter((p,i)=>i&&points[i-1].v===p.v).map(p=>p.at);
 const initial=points.at(-1),start100=initial.at;
 if(quarter){
  const mass=c.mass,cdArea=.61+Math.min(.39,Math.max(0,mass-1350)*.00032);
  let speed=100/3.6,x=initial.x,time=start100,shift=126,cut=0;
  while(x<402&&time<90){
   const dt=.025;
   if(speed*3.6>=shift){shifts.push(time);shift*=1.32;cut=time+.14}
   const rpm=m.clamp(m.redline*.94*speed*3.6/shift,1000,m.redline);
   const k=Math.round((rpm-1000)/20);
   const force=time<cut?0:curve.points[k].wheelPower*735.49875/speed;
   const resistance=.014*mass*9.81+.61*cdArea*speed*speed;
   const acc=(Math.min(force,mass*(c.awd?10.6:6.9))-resistance)/mass;
   const next=speed+acc*dt,dx=dt*(next+speed)/2;
   const frac=Math.min(1,(402-x)/dx);
   x+=frac*dx;time+=frac*dt;speed+=acc*dt*frac;
   points.push({at:time,v:speed*3.6,x});
   if(frac<1)break
  }
  if(initial.x>=402){
   const k=points.findIndex(p=>p.x>=402),a=points[k-1],b=points[k],f=(402-a.x)/(b.x-a.x);
   points.splice(k,Infinity,{at:a.at+(b.at-a.at)*f,v:a.v+(b.v-a.v)*f,x:402})
  }
 }
 const end=points.at(-1);
 return {c,index,fuel,settings,hp,nm:curve.nm.torque,start100,points,redline:m.redline,shifts:shifts.filter(t=>t<end.at-.12),end}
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
 for(let j=0;j<20;j++){const mid=(a+b)/2;if(drivePoint(run,mid,driver).x<402)a=mid;else b=mid}
 return b
}
