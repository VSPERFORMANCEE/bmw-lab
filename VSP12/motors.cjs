// Build isolated scenes so a comparison can pair different layouts and fuels.
module.exports=function motors(read,app){
 const base=read('base.js'),baseLib=base.split('const xs=')[0],gas=read('effects.js');
 const processSrc=read('process.js'),controls=read('control.js');
 const proc=processSrc.slice(processSrc.indexOf('const streams='),processSrc.lastIndexOf('for(const b of document'));
 const common=processSrc.replace(proc,'');
 const ea=['function makeEA(){',base,read('block.js'),read('head.js'),read('chain.js'),
  read('turbo.js').replace('pack();',()=>read('detailing.js')+'\npack();'),gas.slice(gas.indexOf('const fires=')),proc,controls.slice(controls.indexOf('function heatMaterials')),
  'function renderStep(angle,rot,speed,fx,cc){let st=runMotor(angle,rot,cc);gases(st,fx.glow,speed/6500,fx.ignition,fx.jet);heatMaterials(st);processFrame(st,angle,speed,fx);return st}',
  'return {sceneRoot,layers,timing,valves,rods,crank,turbo,inj,intake,plug,pistons,shell,headCover,head,fires,renderStep,covers:[shell,headCover,intake]}}'].join('\n');
 const bank=read('family.js').replace('define(code)',"define(car.rig,car.brand==='Audi'||car.brand==='Lamborghini'||car.brand==='Porsche'&&car.rig==='V6')")
 .replace('const spec=', 'const spec=');
 const pistons=read('cylinders.js').split('dynamic.push')[0]
  .replace("top=group(B.cap,stuff+'Ignition',x)","top=group(B.cap,stuff+'Valve gear',x)")
  .replace(' for(let [y,rs,h,m] of [[201', " const tip=group(car.diesel?B.rail:B.coils,'Ignition point',x);tip.rotation.x=p.cant*rad;\n if(!car.diesel){for(let [y,rs,h,m] of [[201")
  .replace(/for\(let \[y,rs,h,m\] of \[\[201[^]*?(?= let fi=group)/,m=>m.replaceAll('(top,','(tip,')+'}\n')
  .replace("let fi=group(top,'Nozzle',0,198,F*27);fi.rotation.x=F*1.12;", "let fi=group(B.rail,'Nozzle',x,198,car.diesel?0:F*27);fi.rotation.x=car.diesel?0:F*1.12;")
  .replace('lathe(P,alu','lathe(P,crownMat');
 const tick=read('cylinders.js').split('pack();')[1].split('tick(68);')[0];
 const wheel=read('turbo.js').split('charge.rotation.y=')[1].split('for(let y of [239,268])')[0];
 const generic=['function makeVariant(car){',baseLib,bank,
  "const crownMat=mat('Piston crown',0xb7b9b8,.79,.34);for(let [i,B] of banks.entries()){B.rail=bank('Rail '+i,'fuel',centres[i],191,i);B.coils=bank('Coils '+i,'spark',centres[i],210,i)}",
  pistons,'function blower(charge){charge.rotation.y='+wheel+'return rotor}',tick,read('variant.js'),'}'].join('\n');
 const globals=base.split('\n')[1]+'\n'+gas.split('const fires=')[0];
 app=app.replace('const keys=Object.keys(parts)','configureParts(parts);const keys=Object.keys(parts)')
  .replace('const covers=[shell,headCover,intake]','const covers=motor.covers')
  .replace("if(mode==='apart'&&(g===headCover||g===shell))","if(mode==='apart'&&covers.includes(g)&&g!==intake)")
  .replace("if(mode==='cut'&&selected==='spark'", "if(!CAR.variant&&mode==='cut'&&selected==='spark'")
  .replace("if(mode==='cut'&&selected==='valves'", "if(!CAR.variant&&mode==='cut'&&selected==='valves'")
  .replace("if(mode==='cut'&&selected==='turbo'", "if(!CAR.variant&&mode==='cut'&&selected==='turbo'")
  .replace('function focusPart(k,keepMode=false){',"function focusPart(k,keepMode=false){inspectBurn=false;stage.classList.remove('burnView');")
  .replace("if(isolated)for(let g", "if(motor.spec?.dual&&mode==='cut'&&(inspectBurn||['head','spark','piston','valves','fuel'].includes(selected)))for(const g of Object.values(layers))if(g.userData.b===1)g.visible=false; if(isolated)for(let g")
  .replace("if(shadow)shadow.visible", "if(motor.spec?.dual&&mode==='cut'&&(inspectBurn||['head','spark','piston','valves','fuel'].includes(selected)))for(const o of fires.slice(motor.spec.length))o.visible=false; if(shadow)shadow.visible")
  .replace('intake.position.x=370','if(!CAR.variant)intake.position.x=370')
  .replace('intake.position.z=235','if(!CAR.variant)intake.position.z=235')
  .replace(/let st=runMotor\(angle,rot,.*?readout\(st\);/,'let st=motor.renderStep(angle,rot,rpm,engineFX,CAR.cc);readout(st);')
  .replace("for(let [part,g,at] of [[","for(let [part,g,at] of motor.markers||[[")
  .replace("let p=V(...at);if(part==='piston')","if(!parts[part])continue;let p=V(...at);if(!CAR.variant&&part==='piston')")
  .replace("let b=document.createElement('button');b.className='pin';","if(!parts[part])continue;let b=document.createElement('button');b.className='pin';")
  .replace("if(mode!=='apart'&&Math.cos","if(!CAR.variant&&mode!=='apart'&&Math.cos")
  .replace("p.add(g.position).project(camera);","if(CAR.variant)p.applyQuaternion(g.quaternion);p.add(g.position).project(camera);")
  .replace("init();","if(CAR.variant){const v=parts.all;cam.center.set(...v[3]);goal.center.copy(cam.center);goal.zoom=cam.zoom=v[4];goal.yaw=cam.yaw=v[5];goal.pitch=cam.pitch=v[6]}init();")
  .replace('if(mode===\'apart\'){goal.center.set(124','if(mode===\'apart\'){goal.center.set(CAR.variant?35:124')
  .replace("&&tune>0&&tune<3?", "&&!CAR.variant&&tune>0&&tune<3?")
  .replace('Яркость горения и скорость турбины в модели условные.','Цвет и яркость горения в модели условные.');
 return [globals,read('layouts.js'),ea,generic,read('post.js'),controls.split('function heatMaterials')[0],read('variants-ui.js'),common,app].join('\n')
}
