// Additional machined surfaces, wiring, fasteners and reliefs, batched with the original parts.
const hotSide=mat('Turbine housing',0x907264,.74,.46),exhaustCast=mat('Exhaust gas collector',0x766963,.65,.49),
 crowns=mat('Forged piston tops',0xb7b9b8,.79,.34),liner=mat('Honed cylinder wall',0x7d8b97,.83,.3);
for(const o of charge.children)if(o.material===bronze)o.material=hotSide;
for(const o of turbo.children)if(o.material===iron||o.material===bronze)o.material=exhaustCast;
for(const o of casing.children)if(o.material===steel&&o.position.y===155)o.material=liner;
for(const p of pistons){
 for(const o of p.children)if(o.material===alu&&o.geometry.type==='LatheGeometry'&&o.position.x===0)o.material=crowns;
 for(let h of [11,15.65,21.1,25.6])ring(p,mirror,0,h,0,41.08,40.86,.24,'y',56);
 for(let i=0;i<9;i++)ring(p,steel,0,28.71,0,30+i*.96,29.88+i*.96,.05,'y',48);
}
for(const [i,x] of xs.entries()){
 tube(casing,brass,[[x+40,57,9],[x+35,61,13],[x+32,68,20]],2.45,9,8);
 cyl(casing,steel,x+40,57,9,5,9,'x',6);
 // Coil connectors with strain relief and individual wire strands.
 box(plug,black,x+21,378,-13,16,14,16,2);
 box(plug,steel,x+24,385,-13,7,2,12,.5);
 for(let k=-1;k<=1;k++)tube(plug,k===0?dark:rubber,[[x+29,377+k*3,-12],[x+36,377+k*3,-14],[x+37,375+k*2,-42],[x+22,375,-69]],1.35,12,6);
 for(let k=-1;k<=1;k++)bolt(plug,x+11*k,389.7,0,'y',1.45);
 for(let s of [-1,1]){
  const X=x+s*16.5;
  for(let y of [216.2,218.8])box(headCut,steel,X,y,1,26,.7,1);
  cyl(inj,iron,x+s*11,257,100,10.4,4,'x',6);
  ring(inj,gold,x+s*15,257,100,9.3,8.05,1,'x',26);
  for(let a of [-1,1])bolt(head,X,281,a*29,'y',3.3,steel)
 }
 tube(inj,black,[[x,255,86],[x+12,267,95],[x+25,274,99],[x+33,274,99]],2.2,12);
 box(inj,black,x+10,251,82,17,13,16,2);box(inj,red,x+10,253,90,8,2,2);
 // Central ground electrode, insulator shoulder and contact.
 ring(plug,steel,x,224,0,6.65,4.4,2);
 tube(plug,mirror,[[x+4.4,224,0],[x+4.4,219,0],[x+1,218.35,0],[x,218.35,0]],.48,12,6);
 for(let a of [-1,1])ring(conrods[i],mirror,a*12.7,0,0,29,25.5,.9,'x',28)
}
tube(inj,black,[[-165,274,99],[-89,274,99],[2,274,99],[150,274,99],[188,289,84]],3.5);
for(let x of [-145,-80,-6,82,128])ring(inj,steel,x,274,99,4.5,3.55,3,'x',14);
// Turbo banjo connections, bearing housing tie bolts, inlet clamp, impeller boss.
for(let a=0;a<tau-.1;a+=tau/6){
 const x=31*cos(a),y=31*sin(a);
 cyl(charge,steel,x,y,-12,2.2,39,'z',10);
 cyl(charge,mirror,x,y,9,4,6,'z',6);
 cyl(charge,iron,x,y,-30,4,4,'z',6)
}
for(let z of [68,72])ring(charge,steel,0,0,z,33.2,31.8,1.3,'z',56);
box(charge,steel,0,34,71,16,6,9,1.3);bolt(charge,8,34,71,'x',2.8);
for(let j of [-1,1]){
 cyl(charge,brass,0,32*j,-10,8,13,'y',6);cyl(charge,steel,0,40*j,-10,6,5,'y',16);
 tube(charge,dark,[[0,41*j,-10],[2,54*j,-10],[-18,67*j,-10],[-68,57*j,-14]],3.6,18)
}
for(const z of [-55,-48,-41])ring(charge,hotSide,0,0,z,50,45,2,'z',48);
for(let x of [154,168,240,253])ring(turbo,steel,x,249+(x-154)*.16,-175,19,15,2,'x',24);
for(let a=0;a<tau-.1;a+=tau/8){
 let y=45*cos(a),z=45*sin(a);
 cyl(shaft,dark,-260,y,z,4.2,4,'x',6);cyl(shaft,mirror,-262,y,z,2.4,1,'x',8)
}
// A mipmapped grain map sampled in local space keeps surface detail fixed to each part.
const grainSize=256,grainData=new Uint8Array(grainSize*grainSize*4);
let grainSeed=352;
function grainRand(){grainSeed=grainSeed*16807%2147483647;return grainSeed/2147483647}
for(let y=0;y<grainSize;y++){
 let line=grainRand();
 for(let x=0;x<grainSize;x++){
  const i=(y*grainSize+x)*4;
  grainData[i]=255*grainRand();grainData[i+1]=255*(.28*grainRand()+line*.72);
  grainData[i+2]=128+76*sin((x+y)*PI/4)*sin((x-y)*PI/5.333333);grainData[i+3]=255
 }
}
const grainMap=new T.DataTexture(grainData,256,256);
grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping;grainMap.generateMipmaps=true;
grainMap.minFilter=T.LinearMipmapLinearFilter;grainMap.magFilter=T.LinearFilter;grainMap.needsUpdate=true;
function grain(m,ch,strength){
 m.customProgramCacheKey=()=>ch+strength;
 m.onBeforeCompile=shader=>{
  shader.uniforms.surfaceGrain={value:grainMap};
  shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
  shader.fragmentShader='uniform sampler2D surfaceGrain; varying vec3 localP;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+
    'vec2 uvG=localP.xy+localP.z*vec2(.73,.38);float grain=(texture2D(surfaceGrain,uvG/96.).'+ch+'-.5)*'+strength.toFixed(3)+';roughnessFactor=clamp(roughnessFactor+grain,.12,.87);diffuseColor.rgb*=1.+grain*.55;')
 }
}
for(const m of [iron,hotSide,exhaustCast,bronze,black])grain(m,'r',.35);
for(const m of [alu,satin,steel,crowns,brass])grain(m,'g',.18);
grain(liner,'b',.36);
