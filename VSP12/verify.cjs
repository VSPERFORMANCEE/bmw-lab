const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let seed=11;
const cars=require('./cars.json');
const model=vm.runInThisContext(fs.readFileSync(__dirname+'/simulation.js','utf8').split('const {Model,Acceleration}=vehicleModel(CAR);')[0]+';vehicleModel');
assert.equal(new Set(cars.map(c=>c.slug)).size,cars.length);
assert.equal(new Set(cars.map(c=>c.id)).size,cars.length);
assert.equal(new Set(cars.map(c=>c.url)).size,cars.length);
const layouts=vm.runInNewContext(fs.readFileSync(__dirname+'/layouts.js','utf8')+';define');
const photos=require('./thumbnails.json');
for(const CAR of cars){
 const layout=layouts(CAR.rig,CAR.brand==='Audi');
 assert.equal(new Set(layout.parts.map(p=>p.phase)).size,layout.n);
 assert(photos[CAR.photo]&&CAR.engine&&CAR.url.startsWith('https://vsperformance.ru/'));
 assert.equal(typeof CAR.diesel,'boolean');
 assert.equal(CAR.values.length,CAR.stages?.length||(CAR.only1?2:3));
 assert(CAR.values.every(([hp,nm,t])=>hp>0&&nm>0&&(CAR.estimated?t===null:t>0||CAR.partial&&t===null)),CAR.slug);
assert.equal(cars[CAR.sprite],CAR);
const {Model,Acceleration}=model(CAR);
assert.equal(Model.presets.length,CAR.values.length);
assert.equal(new Set(Model.catalog.map(p=>p.name)).size,CAR.values.length);
const metric=s=>{let c=Model.curve(s),run=Acceleration.estimate(c,s);
 for(let [i,p] of run.steps.entries()){assert(Number.isFinite(p.at));if(i)assert(p.at>run.steps[i-1].at)}
 return [c.hp.power,c.nm.torque,run.seconds,c.level].map(x=>+x.toFixed(3))};
for(let [i,s] of Model.presets.entries()){
 let c=Model.catalog[i],ref=metric(s);
 assert.equal(s.fuel,!CAR.diesel&&['Stage 2','Stage 3'].includes(c.name)?100:98,CAR.slug+' '+c.name);
 assert(c.seconds>0&&c.seconds<30);
 if(!CAR.diesel&&i){
  const other=metric({...s,fuel:s.fuel===98?100:98});
  const [lo,hi]=s.fuel===98?[ref,other]:[other,ref];
  assert(Math.round(hi[0])>Math.round(lo[0])&&hi[1]>=lo[1]&&hi[2]<=lo[2],CAR.slug+' '+c.name+' AI-98/100');
  assert(hi[1]<=s.cap, CAR.slug+' torque limit')
 }
 if(CAR.values[i][2]!=null)assert.equal(c.seconds,CAR.values[i][2]);
 assert.deepEqual(ref,[c.hp,c.nm,c.seconds,0],CAR.slug+JSON.stringify(ref))
}
let s=Model.presets.at(-1);
for(let o of [{fuel:95},{air:43},{drive:24},{boost:63},{pump:68},{cap:Model.capMin},...(CAR.only1?[]:[{kit:0}]),{air:42,cool:0,pull:5},{mix:-3,advance:7}]){
 let a=metric({...s,...o});assert(a[2]>0&&(a[2]!==Model.catalog.at(-1).seconds||a[0]!==Model.catalog.at(-1).hp||a[1]!==Model.catalog.at(-1).nm),CAR.slug+JSON.stringify(o))
}
const count=process.argv.includes('--full')?200:10;
for(let i=0;i<count;i++){
 const uniform=(a,b)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647,k=metric({...s,boost:uniform(0,65),cap:uniform(Model.capMin,Model.capMax),mix:uniform(-4,10),advance:uniform(-4,7),pump:uniform(65,115),fuel:uniform(95,100),drive:uniform(5,25),air:uniform(0,45),pull:uniform(1,5)});
 assert(k[2]>0&&k[1]<=Model.capMax*1.04)
}
if(CAR.sprite%500===0)console.log(CAR.slug,'PASS',count)
}
