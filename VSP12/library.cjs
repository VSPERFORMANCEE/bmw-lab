const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8'),out='../output/VSP12/',tmp='../tmp/vsp12/';
for(let f of [out,out+'3D/',tmp])fs.mkdirSync(f,{recursive:true});
const src=read('layouts.js')+'\nfunction make(code){\n'+read('base.js').split('const xs=')[0]+read('family.js')+read('cylinders.js')+'\n}';
const THREE=require('./three.min.js'),{specs,make}=vm.runInNewContext(src+';({specs,make})',{THREE,console});
function test(M){
 let {spec,parts,units,R,L,shaft,tick,cams}=M,{n,key}=spec;
 assert.equal(parts.length,n);assert.equal(new Set(parts.map(p=>p.phase)).size,n);
 for(let [i,id] of spec.sequence.entries())assert(Math.abs(parts[id-1].phase-i*720/n)<1e-5);
 for(let a=0;a<=720;a++){
  let ss=tick(a);
  for(let [i,s] of ss.entries()){
   let p=parts[i],r=units[i].rodG;
   assert(Math.abs(Math.hypot(s.z,s.p-s.y)-L)<1e-6);
   let neck=new THREE.Vector3(0,R,0).applyAxisAngle(new THREE.Vector3(1,0,0),(a+p.pin)*Math.PI/180);
   let here=r.position.clone().applyQuaternion(units[i].root.quaternion);here.x=0;assert(here.distanceTo(neck)<.00001);
   if(spec.flat)assert(Math.abs(s.p-ss[(i+n/2)%n].p)<1e-6);
   assert(s.p+26<197&&s.p>=L-R-.01)
  }
  assert(Math.abs(shaft.rotation.x-cams[0].rotation.x*2)<1e-6)
 }
 for(let o of M.rigid){o.geometry.computeBoundingSphere();assert(Number.isFinite(o.geometry.boundingSphere.radius))}
 console.log(key,n,spec.rows,'rows',M.pieces,'parts',M.rigid.length,'meshes',spec.sequence.join('-'))
}
function exportMesh(M){
 let {spec,sceneRoot,groups,rigid,colors,dynamic,tick}=M;
 let data={key:spec.key,spec,materials:{},nodes:[],geo:[]};
 const binary=a=>Array.from(a,v=>Math.round(v*1e5)/1e5);
 for(let m of Object.values(colors))data.materials[m.name]=[...m.color,m.metalness,m.roughness];
 let ids=new Map([[sceneRoot,-1]]);
 const transform=g=>[...g.position,g.rotation.x,g.rotation.y,g.rotation.z,...g.scale].map(v=>+v.toFixed(7));
 tick(66);
 for(let o of [...groups,...rigid]){
  let node={name:o.name,parent:ids.get(o.parent),geom:-1,material:null,pose:transform(o),flags:o.userData};
  if(o.geometry){
   let b=o.geometry;node.geom=data.geo.length;node.material=o.material.name;
   data.geo.push({p:binary(b.attributes.position.array),n:binary(b.attributes.normal.array),idx:Array.from(b.index.array)})
  }
  ids.set(o,data.nodes.length);data.nodes.push(node)
 }
 for(let f=0;f<=120;f++){
  tick(f*6);
  for(let x of dynamic)(data.nodes[ids.get(x)].frames??=[]).push(transform(x))
 }
 fs.writeFileSync(tmp+spec.key+'.json',JSON.stringify(data))
}
let cmd=process.argv[2];
if(['test','export'].includes(cmd))for(let s of specs.filter(s=>!process.argv[3]||s.key===process.argv[3])){
 let M=make(s.key);test(M);if(cmd==='export')exportMesh(M)
}
if(cmd==='web'){
 let h=read('library.html'),b=f=>fs.readFileSync(f).toString('base64');
 let eff=read('effects.js'),stage=eff.split('const fires=')[0];
 for(let [k,v] of Object.entries({CSS:read('style.css')+read('library.css'),FONT:b('GolosText.ttf'),LOGO:b('VSP_on_light.svg'),THREE:read('three.min.js'),APP:[src,stage,read('post.js'),read('viewer.js')].join('\n')}))h=h.replace('@@'+k+'@@',()=>v);
 fs.writeFileSync(out+'Motors.html',h+'<!--\n'+read('THREE-LICENSE.txt')+'\n'+read('GolosText-OFL.txt').replaceAll('--','—')+'\n-->')
}
