const fs=require('fs'),vm=require('vm'),dir=__dirname+'/';
const read=f=>fs.readFileSync(dir+f,'utf8'),b64=f=>fs.readFileSync(dir+f).toString('base64');
fs.mkdirSync(dir+'../tmp/ea888',{recursive:true});fs.mkdirSync(dir+'../output/EA888',{recursive:true});
const model=['base','block','head','chain','turbo'].map(s=>read(s+'.js')).join('\n')
 .replace('pack();',()=>read('detailing.js')+'\npack();');
const check=String.raw`
const assert=require('node:assert/strict');
let minP=Infinity,maxP=0;
for(let a=0;a<720;a++){
 let states=runMotor(a,0);
 for(let [i,v] of states.entries()){
  minP=min(minP,v.p);maxP=max(maxP,v.p);
  assert(abs(Math.hypot(v.p-v.y,v.z)-144)<1e-8);
  assert(abs(states[3-i].p-v.p)<1e-8);
  assert(v.p+28.7<220);
 }
}
assert(abs(maxP-minP-92.8)<1e-9);
for(const [cc,stroke] of [[1798,84.1],[1984,92.8]]){
 const high=runMotor(0,0,cc)[0].p,low=runMotor(180,0,cc)[0].p;
 assert(abs(high-low-stroke)<1e-9&&abs(high-190.4)<1e-9);
}
for(let mesh of rigid){mesh.geometry.computeBoundingSphere();assert(Number.isFinite(mesh.geometry.boundingSphere.radius))}
console.log({pieces,draws:rigid.length,triangles:rigid.reduce((a,b)=>a+b.geometry.index.count/3,0),minP,maxP,order:xs.map((_,i)=>i+1).sort((a,b)=>firing[a-1]-firing[b-1])});
`;
if(process.argv.includes('--audit')||process.argv.includes('--blender')){
 let code=process.argv.includes('--blender')?read('export.js'):check;
 vm.runInNewContext(model+'\n'+code,{THREE:require('./three.min.js'),console,require,fs,dir});
} else {
 let html=read('index.html');
 for(let [tag,v] of Object.entries({LOGO:b64('VSP_on_light.svg'),CSS:read('style.css'),FONT:b64('GolosText.ttf'),LIB:read('three.min.js'),APP:[model,read('effects.js'),read('post.js'),read('app.js')].join('\n'),PREVIEW:fs.existsSync(dir+'preview.webp')?b64('preview.webp'):''}))html=html.replace('@@'+tag+'@@',()=>v);
 html+='\n<!--\n'+read('THREE-LICENSE.txt')+'\n'+read('GolosText-OFL.txt').replaceAll('--','—')+'\n-->\n';
 fs.writeFileSync(dir+'../output/EA888/EA888.html',html)
}

