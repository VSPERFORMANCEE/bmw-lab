import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {parts} from './parts.mjs'
const closeups=runInNewContext(readFileSync(new URL('./closeups.js',import.meta.url),'utf8')+';Closeups')
assert.deepEqual(Object.keys(closeups).sort(),parts.map(p=>p[0]).sort())
for(const [key] of parts){
 const [scale,...points]=closeups[key]
 assert(scale>1&&scale<=6&&points.length===3,key)
 for(const [x,y,mx,my,zoom,label,hint,phase] of points){
  assert(x>=0&&x<=540&&y>=0&&y<=320&&mx>=30&&mx<=510&&my>=30&&my<=290,key)
  assert(zoom>1&&zoom<=4&&label&&hint&&(!Number.isFinite(phase)||phase>=0&&phase<1),key)
 }
}
console.log('PASS: 17 engine locations and 51 animated detail views')
const {catalog,curve,presets,compute,K}=runInNewContext(readFileSync(new URL('./model.js',import.meta.url),'utf8')+';Model')
for(const [i,s] of presets.entries()){
 assert.equal(s.fuel,i>=2?100:98)
 const {hp,nm,level}=curve(s)
 assert.equal(Math.round(hp.power),[340,420,450][i])
 assert.equal(hp.r,i?5800:5500)
 assert.equal(nm.torque,[500,650,690][i]);assert.equal(nm.torque,s.cap);
 assert.equal(catalog[i].seconds,[4.4,3.6,3.4][i]);
 const {points}=curve(s)
 for(let r=1000;r<=7000;r++){
  const p=compute(s,r)
  assert(p.power<=catalog[i].hp+1e-8 && p.torque<=catalog[i].nm)
  if(i)assert(p.torque>=compute(presets[i-1],r).torque-1e-6,'profile ordering at '+r)
  if(r%20===0)assert.equal(p.power,points[(r-1000)/20].power)
  if(r>1000)assert((p.power-compute(s,r-1).power)*(r<=hp.r?1:-1)>=-1e-8,'power trend '+r)
 }
 assert.equal(level,0)
 console.log('profile',i,'peak',hp.power,'at',hp.r,'rpm,',nm.torque,'Nm')
}
assert.equal(compute(presets[0],1520).torque,500)
assert.equal(compute(presets[0],4500).torque,500)
assert.equal(curve({...presets[2],kit:0}).level,2)
assert.equal(curve({...presets[2],fuel:95,air:43}).level,2)
assert.ok(curve({...presets[1],cap:480}).hp.power>400)
for(const boost of [0,20,32,46,65])for(const cap of [420,650,690,700])for(const air of [0,20,45])for(const fuel of [95,98,100])for(const advance of [-4,0,3,7])for(const kit of [0,1])for(const mix of [-4,3,10]){
 const s={boost,cap,air,fuel,advance,kit,mix};
 for(let r=1000;r<=7000;r+=100){
 const p=compute(s,r)
 assert(p.torque>0&&p.torque<=cap&&p.power>0&&p.power<=500)
 assert(Math.abs(p.power*K/r-p.torque)<.00001)
 }
}
for(let t=0;t<=720;t++){
 const a=t*Math.PI/180,dx=53*Math.sin(a),z=Math.sqrt(120**2-dx**2)
 const crown=383-53*Math.cos(a)-z-35;
 assert(crown>=175&&crown<=282)
 assert(383-53*Math.cos(a)+20<463)
 assert(Math.abs(Math.hypot(dx,z)-120)<1e-8)
}
const html=readFileSync(new URL('../output/bmw-lab/index.html',import.meta.url),'utf8')
const embedded=[...html.matchAll(/data:(?:image\/(?:png|svg\+xml)|font\/ttf);base64,([A-Za-z0-9+/=]+)/g)]
const body=html.split('<script>')[0]
const ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size,'Duplicate ids')
assert(!body.includes('4 такта')&&!ids.includes('engine')&&!ids.includes('phases'))
assert.equal((body.match(/data-test="/g)||[]).length,9)
assert.equal((body.match(/<button[^>]*data-part="/g)||[]).length,17)
const assets=['vsp/GolosText.ttf','vsp/VSP_on_light.svg','vsp/VSP_on_dark.svg','b58.png']
assert.equal(embedded.length,assets.length)
for(const [i,name] of assets.entries())assert(Buffer.from(embedded[i][1],'base64').equals(readFileSync(new URL(name,import.meta.url))))
const source=embedded.reduce((s,[blob])=>s.replace(blob,'embedded'),html)
assert(!/<img[^>]*src="(?!embedded)/.test(source))
assert(compute({...presets[1],low:25},1800).torque<compute(presets[1],1800).torque)
assert.equal(compute({...presets[1],low:25},4000).torque,compute(presets[1],4000).torque)
assert.equal(curve({...presets[2],pump:75}).level,2)
assert(curve({...presets[2],pump:75}).hp.power<400)
assert.equal(compute({...presets[2],drive:20},5800).wheelPower,360)
assert(compute({...presets[1],pull:5},5800).heat>compute({...presets[1],pull:5,cool:1},5800).heat)
assert(!source.match(/<script[^>]+src|<iframe|rs7|C:\\Users|Authorization|\.bin\b/i))
console.log('PASS: 263520 samples, crank clearance, self-contained build')
const {pose,charge}=runInNewContext(['model.js','inline-six.js'].map(file=>readFileSync(new URL('./'+file,import.meta.url),'utf8')).join('\n')+';InlineSix')
const order=[]
for(let t=0;t<720;t++){
 for(let i=0;i<6;i++){
  const h=pose(t,i)
  if(h.phase===360)order.push([t,i+1])
  assert(h.top>=418&&h.top<=546&&h.y+41<800)
  assert(Math.abs(Math.hypot(h.z,h.length)-161)<1e-8)
  assert(Math.abs(h.top-pose(t,5-i).top)<1e-8)
  assert(Math.abs(h.top-pose(t+720,i).top)<1e-8)
 }
}
assert.deepEqual(order.map(([t])=>t),[0,120,240,360,480,600])
assert.deepEqual([...order.slice(3),...order.slice(0,3)].map(([,i])=>i),[1,5,3,6,2,4])
const effect=(s,r=3500)=>charge(s,compute(s,r),compute(presets[0],r))
for(const r of [3000,3500,5500,6200]){
 const [a,b,c]=presets.map(s=>effect(s,r))
 for(const k of ['air','rotor','work','fuel','span'])assert(a[k]<b[k]&&b[k]<c[k],k+' at '+r)
 assert(c.spark<b.spark&&b.spark<a.spark)
}
assert(effect(presets[1],6500).rev>effect(presets[1],1300).rev*4)
assert(effect({...presets[1],mix:6}).fuel>effect(presets[1]).fuel)
assert(effect({...presets[2],fuel:95}).spark>effect(presets[2]).spark)
assert(effect({...presets[2],pump:70},5800).fuel<effect(presets[2],5800).fuel)
console.log('PASS: inline six kinematics, firing sequence, timing, fuel and boost response')
const race=runInNewContext(['model.js','sprint.js'].map(file=>readFileSync(new URL('./'+file,import.meta.url),'utf8')).join('\n')+';Acceleration')
const calc=s=>race.estimate(curve(s),s)
for(const preset of presets){
 const a={...preset,fuel:98},b={...preset,fuel:100};
 assert(curve(b).hp.power>curve(a).hp.power);
 assert(curve(b).nm.torque<=preset.cap && calc(b).seconds<=calc(a).seconds);
 assert(effect(b,5800).spark<effect(a,5800).spark)
}
const profiles=presets.map(calc)
assert.deepEqual(Array.from(profiles,x=>x.seconds),[4.4,3.6,3.4])
for(let tick=0;tick<=440;tick++){
 const racers=profiles.map(c=>race.point(c,tick/100))
 assert.equal(racers.filter(x=>x.done).length,Number(tick>=340)+Number(tick>=360)+Number(tick>=440))
 for(const x of racers) assert(x.speed>=0&&x.speed<=100&&x.done===(x.speed===100))
}
for(const i of [1,2]){
 const normal=presets[i],base=calc(normal).seconds
 for(const change of [{air:35},{low:30},{fuel:95},{pull:5},{drive:23},{pump:70},{mix:-3},{advance:7},{cap:490},{boost:10}]){
  const next=calc({...normal,...change})
  assert(next.seconds>base,JSON.stringify([i,change,base,next.seconds]))
 }
}
for(const profile of presets){
 for(const air of [0,20,45])for(const fuel of [95,98,100])for(const pump of [65,110])for(const drive of [5,25])for(const low of [0,35]){
 const next=calc({...profile,air,fuel,pump,drive,low})
 let previous=-1
 for(let t=0;t<=Math.ceil(next.seconds*100);t++){
  const p=race.point(next,t/100)
  assert(p.speed>=previous&&p.rpm>=1000&&p.rpm<=7000&&p.metres>=0)
  previous=p.speed
 }
 assert.equal(previous,100)
 }
}
assert(calc({...presets[1],air:45,fuel:95,drive:25,pump:65}).seconds>4.4)
assert(!/MHD|410 л\. с\.|440 л\. с\.|570 Н·м|620 Н·м|Как рассчитаны показатели|Методика и источники|стенд|id="views"|id="car"/i.test(source))
assert(source.includes('f22-m240i-340-ls.html'))
console.log('PASS: VSP reference times, custom drivetrain response, slow finishes and single-page build')


