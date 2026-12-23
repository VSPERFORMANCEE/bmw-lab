// Standalone race shares the catalogue, power curves, finder and acceleration trace.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const {cars,battlePicker}=require('./fleet.cjs');
const model='const QUARTER_REFS='+JSON.stringify(require('./quarter.json'),(k,v)=>k==='url'?undefined:v)+';\n'+read('simulation.js').split('const {Model,Acceleration}=vehicleModel(CAR);')[0];
if(!model.includes('return {Model,Acceleration}'))throw Error('Missing race physics');
// Guard against incompatible edits to the shared acceleration model or stage catalogue.
const {makeRun,finishTime,drivePoint}=Function(model+'\n'+read('battle-model.js')+'\nreturn {makeRun,finishTime,drivePoint}')();
for(const id of [718,353,506,113,1092,2825,2791]){
 const car=cars.find(c=>c.id===id);
 car.values.forEach(([, , seconds],index)=>{
  for(const fuel of [95,98,100]){
   const run=makeRun(car,index,fuel,true);
   const driver={reaction:.24,shifts:run.shifts.map(at=>({at,loss:.22}))};
   const t=finishTime(run,driver,true);
   if(!(t>run.end.at&&Math.abs(drivePoint(run,t,driver).x-402.336)<.005&&Math.abs(run.end.x-402.336)<.001))throw Error('Quarter mile '+id);
   if(seconds && seconds!==makeRun(car,index,undefined,false).end.at)throw Error('Sprint '+id)
  }
 })
}
// Every reference must correspond to this exact VSP engine and named stage.
const data=require('./quarter.json');
for(const [id,entry] of Object.entries(data)){
 const car=cars.find(c=>c.id===Number(id));
 if(!car||entry.stages['Сток'].hp!==car.values[0][0]||!entry.url.startsWith('https://dmt-racing.net/tuning-engine/'))throw Error('Quarter source '+id);
 for(const [name,row] of Object.entries(entry.stages)){
  const i=(car.stages||['Сток','Stage 1','Stage 2']).indexOf(name);
  if(i<0||!car.values[i]||!(row.seconds>7&&row.seconds<25))throw Error('Quarter stage '+id);
  for(const fuel of [95,98,100]){
   const run=makeRun(car,i,fuel,true),b=run.benchmark;
   if(!b||!Number.isFinite(run.end.v)||run.start100!==makeRun(car,i,fuel,false).end.at||
      Math.abs(run.end.x-402.336)>.0001||b.exact&&fuel===b.referenceFuel&&Math.abs(run.end.at-row.seconds)>.0001)
    throw Error('Quarter trace '+id+' '+name);
  }
 }
}
const inline=s=>s.replace(/<\/script/gi,'<\\/script');
const html=read('battle.html').replace('@@PICKER@@',()=>battlePicker(true))
 .replace('@@CSS@@',()=>read('finder.css')+'\n'+read('battle.css'))
 .replace('@@CODE@@',()=>inline([read('three.min.js'),';(()=>{\n"use strict";','const CARS='+JSON.stringify(cars)+';',read('finder.js'),model,read('battle-model.js'),read('bodywork.js'),read('coach.js'),read('race-mesh.js'),read('circuit.js'),read('battle.js'),'})();'].join('\n')))
 +'<!--'+['THREE-LICENSE.txt','GolosText-OFL.txt'].map(read).join('\n').replaceAll('--','—')+'-->';
const dest=path.resolve(__dirname,'../output/VSP12/Battle.html');
for(const file of ['rs7-4g.bin','m5-f10.bin']){
 const bytes=fs.readFileSync(path.join(__dirname,file));
 const meta=JSON.parse(bytes.toString('utf8',4,4+bytes.readUInt32LE(0)));
 if(!html.includes(meta.source)||!html.includes(meta.author.split(' (')[0])||!meta.license.startsWith('CC-BY-4.0'))throw Error('Missing credits '+file);
 fs.writeFileSync(path.join(path.dirname(dest),file),bytes)
}
fs.writeFileSync(dest,html);
console.log('VSP Battle',cars.length,html.length);
