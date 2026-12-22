// Generic engine cutaways. All dimensions here are visual, in the coordinates of the atlas.
const inj=banks[0].rail,plug=banks[0].coils,head=banks[0].cap,valves=banks[0].valveB;
const timing=gear,crank=turn,rods=units[1].root,pistons=units.map(u=>u.P);
const shell=banks[0].lid,headCover=shell,covers=[];
for(const g of Object.values(layers)){
 const id=g.userData.part;
 g.userData.part=({shaft:'crank',base:'block',shell:'block',case:'block',section:'block',rods:'piston',cams:'valves'})[id]||id;
 if(g.userData.show==='outside')covers.push(g)
}
const intake=layer('Inlet','intake',[0,65,155],'outside');
const turbo=layer('Charge module','turbo',[110,60,8]);
const cx=end+82,cy=143,cz=dual?24:-28;
const spins=[],thermal=mat('Exhaust manifold',0xa0775a,.72,.44);
for(const [i,B] of banks.entries()){
 const manifold=group(intake,'Manifold');manifold.rotation.x=centres[i]*rad;
 cyl(manifold,black,0,180,118,20,span,'x');
 cyl(B.rail,steel,0,car.diesel?262:228,car.diesel?0:77,8,span,'x');
 for(const p of parts.filter(p=>p.b===i)){
  const {x}=p;
  tube(manifold,satin,[[x,180,118],[x,207,105],[x,218,87],[x,212,51]],12);
  if(car.diesel){
   cyl(B.rail,steel,x,248,0,7,43);cyl(B.rail,brass,x,268,0,10,9,'y',6);
   cyl(B.rail,dark,x,288,0,9,29);box(B.rail,black,x,306,0,27,15,18,3);
   tube(B.rail,mirror,[[x,257,4],[x,271,21],[x-11,282,13],[x-12,263,6]],2.5)
  }else{
   tube(B.rail,mirror,[[x,211,55],[x,218,72],[x,229,79]],4.5);
   tor(B.rail,brass,x,228,77,9,1.8,'x')
  }
 }
 cyl(B.cap,thermal,0,148,-111,23,span,'x')
}
const belt=car.kind==='super'||car.kind==='compound';
const na=car.kind==='na',two=car.kind==='twin',epc=car.kind==='electric';
function compressor(x,y,z){
 const housing=group(turbo,'Belt driven compressor',x,y,z);
 box(housing,iron,0,0,-34,126,77,10,5);
 for(let d of [-1,1]){
  const rotor=group(housing,'Helical rotor',d*25);
  cyl(rotor,mirror,0,0,0,8,98,'z');cyl(rotor,brass,0,0,54,10,9,'z',6);
  for(let k=0;k<4;k++){
   let pts=[];
   for(let j=0;j<=16;j++){let a=k*PI/2+d*j*.135;pts.push([16*sin(a),16*cos(a),j*5-36])}
   tube(rotor,satin,pts,9,20,10)
  }
  spins.push([rotor,d,1]);ring(housing,alu,d*25,0,0,35,29,81,'z',38,d>0?0:PI,PI);
  tor(housing,mirror,d*25,0,43,30,3,'z',42)
 }
 for(let d of [-1,1])box(housing,satin,0,d*31,0,56,7,85,2);
 tube(housing,black,[[0,30,0],[0,59,0],[-46,67,0],[-90,62,0]],15)
}
if(na){
 const throat=group(turbo,'Throttle',cx,cy,cz);
 ring(throat,alu,0,0,0,56,46,74,'z');tor(throat,steel,0,0,38,51,5);
 const blade=group(throat,'Butterfly');cyl(blade,brass,0,0,0,45,3,'z',56);
 cyl(throat,mirror,0,0,0,5,131,'x');box(throat,black,64,0,0,19,58,56,4);
 for(let a=0;a<8;a++)bolt(throat,51*cos(a*PI/4),51*sin(a*PI/4),41,'z',3);
 spins.push([blade,0,2])
}
if(belt)compressor(cx,cy+(car.kind==='compound'?84:0),cz);
if(!na&&car.kind!=='super'){
 for(let j=0;j<(car.units||(two?2:1));j++){
  const y=car.units?cy+(j%2?54:-54):cy+(two?(j?64:-64):belt?-58:0);
  const c=group(turbo,'Turbocharger',cx+(car.units?(j>1?55:-55):0),y,cz);
  c.scale.setScalar(car.units?.48:two||belt||epc?.65:.84);
  spins.push([blower(c),1,0]);
  tube(turbo,thermal,[[c.position.x,y,cz-(car.units?50:67)],[cx,y,cz-139],[end+27,y,cz-158],[end-8,133,-110]],12)
 }
 if(epc){
  const c=group(turbo,'Electric compressor',cx,cy+110,cz);
  cyl(c,black,0,0,-31,30,56,'z');ring(c,satin,0,0,0,42,30,40,'z');
  const fan=group(c,'EPC rotor');cyl(fan,steel,0,0,10,7,35,'z');
  for(let i=0;i<10;i++){let b=group(fan,'Blade');b.rotation.z=i*tau/10;box(b,mirror,0,17,13,6,24,12,2).rotation.y=.38}
  spins.push([fan,1,3])
 }
}
tube(turbo,black,[[cx-14,cy+39,cz],[cx-35,cy+70,cz],[end+3,cy+65,cz],[end-6,181,103]],15);
for(let m of [iron,satin,steel,crownMat,thermal]){
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat grit=fract(sin(dot(floor(vViewPosition.xy*3.),vec2(12.9898,78.233)))*43758.5453);roughnessFactor=clamp(roughnessFactor+(grit-.5)*.11,.16,.9);')
 }
}
pack();
const fires=[],jets=[],paths=[];
function dots(g,color,n,overlay){
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
 const obj=new T.Points(geom,new T.PointsMaterial({color,size:overlay?2.45:1.55,sizeAttenuation:false,depthTest:!overlay,depthWrite:false,transparent:true}));
 obj.renderOrder=overlay?8:4;obj.frustumCulled=false;g.add(obj);return obj
}
const shader=car.diesel?gasF.replace('float spark=1.-smoothstep(1.,21.,abs(t+3.));','float spark=0.;').replace('float inj=smoothstep','float inj=0.*smoothstep'):gasF;
for(const {p} of units){
 const g=new T.Group();sceneRoot.add(g);g.rotation.x=p.deg*rad;g.position.x=p.x;
 let uniforms={phase:{value:0},intensity:{value:1},rpm:{value:0},ignition:{value:0}};
 const fire=new T.Mesh(new T.CylinderGeometry(radius-.7,radius-.7,1,32),new T.ShaderMaterial({vertexShader:gasV,fragmentShader:shader,uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 fire.renderOrder=3;g.add(fire);fires.push(fire);jets.push(dots(g,0xffdb79,85,false));
 for(let d of [1,-1]){
  const path=new T.CatmullRomCurve3([[0,189,4],[0,208,d*16],[0,210,d*67],[0,184,d*108],[0,148,d*111],[span*.5-p.x,148,d*111]].map(a=>V(...a)));
  paths.push({list:path.getSpacedPoints(90),obj:dots(g,d>0?0x33dfff:0xff713b,28,true),i:p.id-1,d})
 }
}
function renderStep(angle,rotation,speed,fx){
 const states=tick(angle),flow=lens==='flow'&&!comparing&&mode==='cut'&&!isolated;
 for(let [rotor,d,kind] of spins){
  if(kind===2)rotor.rotation.x=.72+.72*fx.boost;
  else if(kind===1)rotor.rotation.z=d*angle*rad*2+(d<0?.785:0);
  else rotor.rotation.z=rotation*(kind===3?1.5:1)
 }
 for(const [i,fire] of fires.entries()){
  const st=states[i],u=fire.material.uniforms;
  fire.position.y=(st.p+26+198)*.5;fire.scale.y=198-st.p-26;
  u.phase.value=st.t;u.intensity.value=fx.glow*(.86+.25*fx.work);u.ignition.value=fx.ignition;u.rpm.value=speed/7000;
  let jet=jets[i],time=car.diesel?(st.t+40+fx.ignition)%720:st.t-406;
  jet.visible=fire.visible&&time>0&&time<(car.diesel?42+fx.jet*9:99+fx.jet*26);
  if(!jet.visible)continue;
  const pos=jet.geometry.attributes.position;
  for(let k=0;k<pos.count;k++){
   let t=(k*.618+time*.04)%1,a=k%7*tau/7+.05*sin(k*7),reach=Math.min(196-st.p-26,67)*t;
   const r=car.diesel?t*Math.min(31,(196-st.p-26)*2.1):reach*.30;
   pos.setXYZ(k,r*sin(a),196-reach,(car.diesel?0:25-reach*.45)+r*cos(a))
  }
  pos.needsUpdate=true;jet.material.opacity=min(1,.66*fx.jet);jet.material.depthTest=!flow;jet.material.size=flow?2.5:1.5
 }
 for(const {obj,list,i,d} of paths){
  const st=states[i];obj.visible=flow&&fires[i].visible&&abs(st.t-(d>0?451:266))<104;
  if(!obj.visible)continue;
  const pos=obj.geometry.attributes.position;
  for(let j=0;j<pos.count;j++){
   const u=(j/pos.count+angle/180)%1;
   let v=list[Math.floor(90*(d>0?1-u:u))];pos.setXYZ(j,v.x,v.y,v.z)
  }
  pos.needsUpdate=true;obj.material.size=2+fx.boost*1.35
 }
 const thermalView=lens==='temp'&&!comparing;
 for(const [m,v] of [[thermal,fx.exhaust],[bronze,fx.turbine],[crownMat,fx.piston]]){
  let intensity=thermalView?v*v*1.95:max(0,v-.55)**2*2.35;
  m.emissive.setRGB(intensity,intensity*.08,.003*intensity)
 }
 return states
}
const first=parts[0],x0=first.x,x1=units[1].p.x,focus=V(x0,167,0).applyAxisAngle(V(1,0,0),first.deg*rad);
const markers=[['timing',timing,[-end,230,20]],['piston',rods,[x1,110,15]],['crank',crank,[span*.21,0,20]],['turbo',turbo,[cx,cy,cz+31]],['valves',valves,[span*.29,245,30]],['fuel',inj,[x0,236,48]],['intake',intake,flat?[0,118,-175]:[0,175,125]],['spark',plug,[0,296,0]]];
return {sceneRoot,layers,timing,valves,rods,crank,turbo,inj,intake,plug,pistons,shell,headCover,head,fires,renderStep,covers,markers,spec,focus,cx,cy,cz,span,end};
