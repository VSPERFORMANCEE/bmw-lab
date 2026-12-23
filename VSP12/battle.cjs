// Standalone race shares the catalogue, power curves, finder and acceleration trace.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const {cars,battlePicker}=require('./fleet.cjs');
const model=read('simulation.js').split('const {Model,Acceleration}=vehicleModel(CAR);')[0];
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
   if(!(t>run.end.at&&Math.abs(drivePoint(run,t,driver).x-402)<.005&&Math.abs(run.end.x-402)<.001))throw Error('Quarter mile '+id);
   if(seconds && seconds!==makeRun(car,index,undefined,false).end.at)throw Error('Sprint '+id)
  }
 })
}
const inline=s=>s.replace(/<\/script/gi,'<\\/script');
const html=read('battle.html').replace('@@PICKER@@',()=>battlePicker(true))
 .replace('@@CSS@@',()=>read('finder.css')+'\n'+read('battle.css'))
 .replace('@@CODE@@',()=>inline([read('three.min.js'),';(()=>{\n"use strict";','const CARS='+JSON.stringify(cars)+';',read('finder.js'),model,read('battle-model.js'),read('circuit.js'),read('battle.js'),'})();'].join('\n')))
 +'<!--'+['THREE-LICENSE.txt','GolosText-OFL.txt'].map(read).join('\n').replaceAll('--','—')+'-->';
const dest=path.resolve(__dirname,'../output/VSP12/Battle.html');
fs.writeFileSync(dest,html);
console.log('VSP Battle',cars.length,html.length);

