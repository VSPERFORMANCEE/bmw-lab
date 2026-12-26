// Standalone race shares the catalogue, power curves, finder and acceleration trace.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const {cars,battlePicker}=require('./fleet.cjs');
const model='const QUARTER_REFS='+JSON.stringify(require('./quarter.json'),(k,v)=>/url$/i.test(k)?undefined:v)+';\n'+read('simulation.js').split('const {Model,Acceleration}=vehicleModel(CAR);')[0];
if(!model.includes('return {Model,Acceleration}'))throw Error('Missing race physics');
// Guard against incompatible edits to the shared acceleration model or stage catalogue.
const {makeRun,finishTime,drivePoint,makeRoll}=Function(model+'\n'+read('battle-model.js')+'\nreturn {makeRun,finishTime,drivePoint,makeRoll}')();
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
 if(!car||entry.stages['Сток'].hp!==car.values[0][0]||!entry.url.startsWith('https://'))throw Error('Quarter source '+id);
 for(const [name,row] of Object.entries(entry.stages)){
  const i=(car.stages||['Сток','Stage 1','Stage 2']).indexOf(name);
  if(i<0||!car.values[i]||!(row.seconds||row.roll)||row.seconds&&!(row.seconds>7&&row.seconds<25)||row.roll&&!(row.roll>2&&row.roll<55))throw Error('Quarter stage '+id);
  for(const fuel of [95,98,100]){
   const rolling=makeRoll(car,i,fuel),anchor=rolling.benchmark;
   if(rolling.points[0].v!==100||rolling.end.v!==200||!Number.isFinite(rolling.end.at)||
      anchor?.exact&&fuel===anchor.referenceFuel&&Math.abs(rolling.end.at-row.roll)>.0001)
    throw Error('Rolling trace '+id+' '+name);
   if(!row.seconds)continue;
   const run=makeRun(car,i,fuel,true),b=run.benchmark;
   if(!Number.isFinite(run.end.v)||run.start100!==makeRun(car,i,fuel,false).end.at||
      Math.abs(run.end.x-402.336)>.0001||b?.exact&&fuel===b.referenceFuel&&Math.abs(run.end.at-row.seconds)>.0001)
    throw Error('Quarter trace '+id+' '+name);
  }
 }
}
for(const [id,seconds] of [[723,7.4],[378,8.4],[713,8.6],[2791,17.6]]){
 const run=makeRoll(cars.find(c=>c.id===id),0);
 if(Math.abs(run.end.at-seconds)>.001||Math.abs(drivePoint(run,-.9,null).x+25)>.001)throw Error('Rolling start '+id)
}
const registry=require('./race-catalog.json'),models={},attribution={};
// The filter describes the representative exterior actually shown in the race.
const bodyTypes={},legacyTypes={
 sedan:'m5-f10 s80-ii e-w212 bmw-f01 s-cl bmw-750 m3-f80 a4-b8 a4-b9 a6-c6 a6-c7 a6-c8',
 lift:'rs7-4g a7-4k bmw-gt octavia-rs octavia-a7 octavia-a5 octavia-a8',
 suv:'gle-c292 tiguan-ii rrs-l494 touareg-ii urus explorer g463 discovery-v q3-f3 q7 x5-e70 x5-f15 x5-g05',
 hatch:'a3-8y focus-st-iii golf7 leon golf6 golf8 leon-5f',
 estate:'rs6-c8',
 coupe:'jaguar-f mustang-vi m2-f87 bentley-gt huracan 720s r8-42 p911 rs5 gt3'
};
const knownTypes=Object.fromEntries(Object.entries(legacyTypes).flatMap(([type,names])=>names.split(' ').map(name=>[name,type])));
const assets=new Map(),studio=require('./race-studio.cjs');
for(const [file,{model:label,ids,trims={},studio:original=false}] of Object.entries(registry)){
 const name=file.slice(0,-4);
 if(!/^[a-z0-9-]+\.bin$/.test(file)||original!==Object.hasOwn(studio.profiles,name))throw Error('Unknown race file '+file);
 if(original&&studio.designs[name]&&studio.designs[name][0]!==label)throw Error('Incorrect body family '+file);
 const shape=studio.designs[name]?.[2]||knownTypes[name];
 if(!shape)throw Error('Missing race body type '+name);
 bodyTypes[file]=({compact:'hatch',cross:'suv',fast:'suv',mid:'coupe',roadster:'coupe',mpv:'van'})[shape]||shape;
 const asset=original?studio.build(name):fs.readFileSync(path.join(__dirname,file));
 const bytes=name==='bmw-gt'?require('./race-f34.cjs')(asset,studio):asset;
 assets.set(file,bytes);
 const size=bytes.readUInt32LE(0),meta=JSON.parse(bytes.toString('utf8',4,4+size));
 if(!meta.author||!meta.title||!!meta.studio!==original)throw Error('Missing author '+file);
 if(!original&&(!meta.source?.startsWith('https://sketchfab.com/3d-models/')||!meta.license?.startsWith('CC-BY-4.0')))throw Error('Missing credits '+file);
 if(original&&(!meta.title.startsWith(label+' ')||meta.author!=='VS Performance'))throw Error('Unexpected studio model '+file);
 let offset=4+size+size%2;
 for(const [type,n,k] of meta.chunks){
  if(!n||!k||k%3||n>65535)throw Error('Invalid mesh '+file);
  offset+=9*n+n%2;
  for(let j=0;j<k;j++,offset+=2)if(bytes.readUInt16LE(offset)>=n)throw Error('Invalid index '+file);
 }
 if(offset!==bytes.length||meta.axles.length!==2||!meta.chunks.some(([m])=>m.endsWith('*')))throw Error('Invalid chassis '+file);
 attribution[file]=[meta.title,meta.author,original?'https://github.com/VSPERFORMANCEE/bmw-lab/blob/main/VSP12/race-studio.cjs':meta.source,original];
 const variants=new Map();
 for(const [trim,refs] of Object.entries(trims))for(const id of refs){
  if(!trim.startsWith(label)||!ids.includes(id)||variants.has(id))throw Error('Invalid trim '+id);
  variants.set(id,trim)
 }
 for(const id of ids){
  const c=cars.find(c=>c.id===id);
  if(!c||models[id]||c.brand+' '+c.name!==(variants.get(id)||label))throw Error('Invalid model assignment '+id);
  models[id]=file
 }
}
if(Object.keys(models).length!==cars.length)throw Error('Unassigned vehicles in race catalogue');
console.log('Detailed cars',Object.keys(registry).length,'catalogue entries',Object.keys(models).length);
const inline=s=>s.replace(/<\/script/gi,'<\\/script');
const bank=fs.readFileSync(path.join(__dirname,'race-sound.wav'));
if(bank.toString('ascii',36,40)!=='data'||bank.readUInt32LE(24)!==24000||bank.readUInt16LE(22)!==1||bank.readUInt16LE(34)!==16)throw Error('Expected mono 24kHz 16-bit PCM');
const audio=read('race-sound.js').replace('@@SAMPLES@@',()=>bank.subarray(44).toString('base64'));
const html=read('battle.html').replace('@@PICKER@@',()=>battlePicker(true))
 .replace('@@CSS@@',()=>read('finder.css')+'\n'+read('battle.css'))
 .replace('@@CODE@@',()=>inline([read('three.min.js'),';(()=>{\n"use strict";','const CARS='+JSON.stringify(cars)+';',read('finder.js'),model,read('battle-model.js'),read('bodywork.js'),read('coach.js'),'const raceFiles='+JSON.stringify(models)+',raceTypes='+JSON.stringify(bodyTypes)+',raceAuthors='+JSON.stringify(attribution)+';',read('race-mesh.js'),read('circuit.js'),audio,read('battle.js'),'})();'].join('\n')))
 +'<!--'+['THREE-LICENSE.txt','GolosText-OFL.txt'].map(read).join('\n').replaceAll('--','—')+'-->';
const dest=path.resolve(__dirname,'../output/VSP12/Battle.html');
fs.mkdirSync(path.dirname(dest),{recursive:true});
for(const [file,bytes] of assets)fs.writeFileSync(path.join(path.dirname(dest),file),bytes);
fs.writeFileSync(dest,html);
console.log('VSP Battle',cars.length,html.length);
