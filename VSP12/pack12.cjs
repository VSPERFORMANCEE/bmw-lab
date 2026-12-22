const fs=require('fs'),assert=require('node:assert/strict');
const file=__dirname+'/../output/VSP12/3D/'+process.argv[2]+'.glb',b=fs.readFileSync(file);
let end=20+b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,end)),bin=Buffer.from(b.subarray(end));
const main={name:'EA888 Gen 3 · 720°',channels:[],samplers:[]},fixed=new Set();
for(let clip of doc.animations){
 let offset=main.samplers.length;
 for(let ch of clip.channels)main.channels.push({...ch,sampler:ch.sampler+offset});
 for(let samp of clip.samplers){
  main.samplers.push(samp);
  let a=doc.accessors[samp.input],v=doc.bufferViews[a.bufferView],off=8+(v.byteOffset||0)+(a.byteOffset||0);
  assert.equal(a.componentType,5126);
  if(!fixed.has(off)){
   let t0=bin.readFloatLE(off);assert(Math.abs(t0-1/30)<1e-5||Math.abs(t0)<1e-6);
   for(let i=0;i<a.count;i++){let p=off+i*4;bin.writeFloatLE(bin.readFloatLE(p)-t0,p)}
   a.min=[0];a.max=[bin.readFloatLE(off+4*(a.count-1))];fixed.add(off)
  }
 }
}
assert.equal(new Set(main.channels.map(c=>c.target.node+c.target.path)).size,main.channels.length);
doc.animations=[main];
let json=Buffer.from(JSON.stringify(doc)),padding=Buffer.alloc((4-json.length%4)%4,32),h=Buffer.from(b.subarray(0,20));
h.writeUInt32LE(json.length+padding.length,12);h.writeUInt32LE(20+json.length+padding.length+bin.length,8);
fs.writeFileSync(file,Buffer.concat([h,json,padding,bin]));
console.log('Clip:',main.channels.length,'channels',Math.max(...main.samplers.map(s=>doc.accessors[s.input].max[0])),'seconds')
