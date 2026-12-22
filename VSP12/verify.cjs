const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let seed=11;
for(const CAR of require('./cars.json')){
const {Model,Acceleration}=vm.runInNewContext(fs.readFileSync(__dirname+'/simulation.js','utf8')+';({Model,Acceleration})',{CAR});
const metric=s=>{let c=Model.curve(s),run=Acceleration.estimate(c,s);
 for(let [i,p] of run.steps.entries()){assert(Number.isFinite(p.at));if(i)assert(p.at>run.steps[i-1].at)}
 return [c.hp.power,c.nm.torque,run.seconds,c.level].map(x=>+x.toFixed(3))};
for(let [i,s] of Model.presets.entries()){
 let c=Model.catalog[i],ref=metric(s);console.log(c.name,ref);
 assert.deepEqual(ref,[c.hp,c.nm,c.seconds,0])
}
let s=Model.presets[2];
for(let o of [{fuel:95},{air:43},{drive:24},{boost:63},{pump:68},{cap:290},{kit:0},{air:42,cool:0,pull:5},{mix:-3,advance:7}]){
 let a=metric({...s,...o});assert(a[2]!==CAR.values[2][2],CAR.slug+JSON.stringify(o))
}
for(let i=0;i<200;i++){
 const uniform=(a,b)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647,k=metric({...s,boost:uniform(0,65),cap:uniform(280,550),mix:uniform(-4,10),advance:uniform(-4,7),pump:uniform(65,115),fuel:uniform(95,100),drive:uniform(5,25),air:uniform(0,45),pull:uniform(1,5)});
 assert(k[2]>0&&k[1]<=550)
}
console.log(CAR.slug,'PASS 200')
}
