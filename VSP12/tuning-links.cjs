// Run node VSP12/tuning-links.cjs to refresh the single-file integration for vsperformance.ru.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const cars=require('./cars.json');
const key=url=>decodeURIComponent(new URL(url).pathname).normalize('NFC').toLowerCase();
const lookup=Object.fromEntries(cars.map(c=>[key(c.url),c.slug+'.html']));
assert.equal(Object.keys(lookup).length,cars.length);
for(const value of Object.values(lookup))assert(!/[/?#]/.test(value));
function install(links){
 'use strict';
 const root=document.documentElement;
 if(root.dataset.site!=='tuning')return;
 const home='https://vsperformancee.github.io/bmw-lab/engines/';
 const button=(name,target,cls)=>{
  const a=document.createElement('a');
  a.dataset.vspLab='';a.className=cls;a.href=target;a.textContent=name;
  if(cls==='cta'){
   const arrow=document.createElement('span');
   arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';a.append(arrow)
  }
  return a
 };
 const menu=document.querySelector('#main-navigation .nav-list');
 if(menu&&!menu.querySelector('[data-vsp-lab]')){
  const li=document.createElement('li');
  li.append(button('VSP LAB',home,'vsp-lab-menu'));
  const anchor=menu.querySelector('[data-tuning-faq-link]');
  if(anchor)anchor.before(li);else menu.append(li)
 }
 if(root.dataset.kind==='home'){
  const actions=document.querySelector('.hero-actions');
  if(actions&&!actions.querySelector('[data-vsp-lab]')){
   const lab=button('VSP LAB',home,'cta');lab.classList.add('light');
   lab.setAttribute('aria-label','VSP LAB · Симулятор тюнинга и заезды');
   actions.querySelector('.cta')?.after(lab);
   if(!lab.parentNode)actions.append(lab)
  }
 }
 if(root.dataset.kind!=='card'||document.querySelector('[data-vsp-simulator]'))return;
 const resolve=url=>{
  try{
   const name=decodeURIComponent(new URL(url,location.href).pathname).normalize('NFC').toLowerCase();
   return links[name]
  }catch{return ''}
 };
 const file=resolve(location.href)||(root.dataset.nodeKey&&resolve(root.dataset.nodeKey));
 if(!file)return;
 const after=document.querySelector('.stage-summary')||document.querySelector('.vehicle-line')||document.querySelector('main h1');
 if(!after)return;
 const wrap=document.createElement('div');wrap.dataset.vspSimulator='';wrap.className='hero-actions';
 wrap.append(button('Открыть симулятор тюнинга',home+file,'cta'));
 after.after(wrap)
}
const source='/* VSP LAB | vsperformance.ru | '+cars.length+' */\n('+install.toString()+')('+JSON.stringify(lookup)+');\n';
function build(dest){fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'vsp-lab.js'),source)}
module.exports=build;
if(require.main===module)build(path.resolve(__dirname,'../output/VSP-LAB-Integration/assets'));
