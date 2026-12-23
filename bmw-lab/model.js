const Model=(()=>{
// VSP catalogue for the BMW M240i F22. The RPM anchors below are illustrative.
const catalog=[
 {name:'Сток',hp:340,nm:500,seconds:4.4},
 {name:'Stage 1',hp:420,nm:650,seconds:3.6},
 {name:'Stage 2',hp:450,nm:690,seconds:3.4}
];
const presets=[
 {boost:0,advance:0,mix:0,fuel:98,air:20,kit:0},
 {boost:32,advance:2,mix:3,fuel:98,air:20,kit:0},
 {boost:46,advance:3,mix:5,fuel:100,air:20,kit:1}
].map((s,i)=>({...s,cap:catalog[i].nm,cool:s.kit,pull:1,pump:100,low:0,drive:14}));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),pos=x=>Math.max(0,x);
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const K=60*735.49875/(2*Math.PI);
function hermite(x,a,b,u,v,du=0,dv=0){
 const t=(x-a)/(b-a);
 return u+(v-u)*smooth(t)+(b-a)*t*(1-t)*((1-t)*du-t*dv)
}
function reference(r,i){
 const peak=catalog[i].hp,top=[5500,5800,5800][i],cap=presets[i].cap;
 // End each torque plateau early enough for power to rise monotonically
 // to the published peak, with a continuous first derivative.
 const start=[1520,1940,2040][i],end=[4500,3780,3840][i];
 if(i&&r<start)return reference(r,0)+(cap-500)*smooth((r-1250)/(start-1250));
 if(r<start)return hermite(r,1000,start,275,cap,.28,0);
 if(r<=end)return cap;
 const p0=cap*end/K;
 const hp=r<top&&i===0?peak-(peak-p0)*Math.pow((top-r)/(top-end),(top-end)*cap/K/(peak-p0)):r<top?hermite(r,end,top,p0,peak,cap/K,0):hermite(r,top,7000,peak,peak*.865,0,-.078);
 return hp*K/r
}
function compute(s,r){
 const {boost:b,cap,advance:a,mix:m,fuel:f,air,kit,cool=kit,pull=1,pump=100,low=0,drive=14}=s;
 const effort=smooth((r-1000)/1500),hi=smooth((r-3500)/2900);
 const b1=Math.min(b/32,1),b2=pos(b-32)/14,extra=pos(b-46);
 const need=2*b1+b2, enrichment=3*b1+2*b2;
 const soak=(pull-1)*(cool?2.45:5.8)*(.65+.35*b/46);
 const heat=air+10+soak+(8+b*.34)*(cool?.55:1)*(.35+.65*hi)*effort;
 const temp=pos(heat-50);
 const thin=pos(enrichment-m-1.6),flow=pos(b-(kit?48:32));
 const knock=pos(a+(b-46)*.040+(98-f)*.83+temp*.12+thin*.51-3.5);
 // Illustrative ignition adaptation relative to the programme's reference fuel.
 // Keep it separate from knock intervention. Blend through manual boost settings.
 const load=smooth((r-1000)/1400);
 const map100=smooth((b-39)/7);
 const sensitivity=.005+.011*b1+.005*clamp((b-32)/7)+.009*map100+.01*clamp((b-46)/11);
 const octane=clamp((f-98)/2)-map100;
 const trim=octane*sensitivity*load*(1+.18*clamp(temp/22))*(octane>0?1-clamp(knock):1);
 const sparkTrim=trim*60;
 // Warn when the selected torque cap allows more than the reference
 // curve for this boost. This isn't a mechanical gearbox rating.
 const nominal=catalog[0].nm+(catalog[1].nm-catalog[0].nm)*b1+(catalog[2].nm-catalog[1].nm)*Math.min(1,b2);
 const stress=pos(Math.min(cap,nominal+19*b1+17*b2)-nominal)/20;
 const stock=reference(r,0),one=reference(r,1),two=reference(r,2);
 const base=stock+b1*(one-stock)+b2*pos(two-one);
 const request=base+effort*(b1*19+b2*17)*(1-smooth((r-3000)/780));
 const lowCut=low*.01*(1-smooth((r-1900)/1500));
 const target=Math.min(cap,request)*(1-lowCut);
 const utilization=target*r/K*(1+m/100)/(480*pump/100);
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
 // Respect the selected torque cap and the available fuel supply.
 const delivered=Math.min(cap*(1-lowCut),target*(1+trim));
 const torque=delivered*(1-loss)/Math.max(1,utilization);
 return {r,torque,lowCut,target,sparkTrim,utilization,wheelPower:torque*r/K*(1-drive/100),power:torque*r/K,heat,risks,loss,knock:knock*effort,limited:request>cap+.1,flow:torque*r/(K*catalog[2].hp)}
}
function curve(s){
 const points=Array.from({length:301},(_,i)=>compute(s,1000+i*20));
 const peak=k=>points.reduce((a,b)=>b[k]>a[k]?b:a);
 const risks=points[300].risks.map(row=>row[0]==='Предел подачи топлива'?points.reduce((best,p)=>{const a=p.risks.find(t=>t[0]===row[0]);return a[1]>best[1]?a:best},row):row).sort((a,b)=>b[1]-a[1]);
 return {points,hp:peak('power'),nm:peak('torque'),risks,level:risks[0][1]>=1?2:risks[0][1]>.08?1:0}
}
return {catalog,presets,compute,curve,clamp,smooth,K}
})();

