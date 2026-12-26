(()=>{
 'use strict';
 const bar=document.getElementById('labBar'),{base,mode}=bar.dataset,key='vsp.lab.car.v1';
 const cars=window.vspVehicles.map(([id,brand,name,gen,years,engine,rig,slug,photo,hp,diesel,stages,only1,listed,turbo,hybrid,cycle])=>
  ({id,brand,name,gen,years,engine,rig,slug,photo,hp,diesel,stages,only1,listed,turbo,hybrid,cycle,values:hp.map(p=>[p])}));
 const index=new Map(cars.map(c=>[c.id,c]));
 const query=new URLSearchParams(location.search);
 // Old links to a filtered catalogue still open the same search.
 if(mode==='home'&&['q','brand','fuel','stage','rig'].some(k=>query.has(k))){
  location.replace('Catalog.html'+location.search);return
 }
 const read=()=>{try{return index.get(Number(localStorage.getItem(key)))}catch{return null}};
 const fixed=mode==='car'||mode==='bmw';
 const back=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
 const initial=fixed?cars[0]:back&&mode==='home'?read():index.get(+query.get('car'))||read();
 const label=c=>[c.brand,c.id===526?'M240i':c.name.startsWith(c.brand+' ')?c.name.slice(c.brand.length+1):c.name,c.gen].filter(Boolean).join(' ');
 let current;
 function draw(){
  const c=current,arg=c?'?car='+c.id:'',atlas='Atlas.html'+arg;
  const sim=c?c.slug+'.html':'Catalog.html',motor=c?'Motors.html'+arg+'#'+c.rig:atlas;
  const paths={home:'index.html'+arg,all:atlas,atlas:mode==='motor'?atlas:motor,sim,race:'Fleet.html'+arg,catalog:'Catalog.html'+arg,
   plot:c?sim+'#plot':'Catalog.html',pair:c?'Battle.html?grid='+c.id+'.0.98~'+c.id+'.1.98&race=402':'Fleet.html'};
  for(const a of document.querySelectorAll('a[data-lab]'))a.href=base+paths[a.dataset.lab];
  const pick=bar.querySelector('.lab-pick');
  if(pick){
   pick.textContent=c?label(c)+' · '+c.hp[0]+' л. с.':'Выбрать авто';
   pick.title=c?'Сменить автомобиль · '+pick.textContent:'Выбрать авто';
  }
  if(mode==='atlas'){
   const rig=document.getElementById('labRig');rig.hidden=!c;
   if(c){rig.href=motor;rig.textContent=label(c)+' · Открыть '+c.rig+' в 3D →'}
   for(const a of document.querySelectorAll('a.item')){
    const match=c&&a.hash==='#'+c.rig;
    a.classList.toggle('lab-match',!!match);
    a.href='Motors.html'+arg+a.hash
   }
  }
  if(mode!=='home')return;
  const el=id=>document.getElementById(id);
  const demo=c||index.get(723);
  el('labHome').classList.toggle('picked',!!c);
  el('labSelection').textContent=c?label(c):'Выберите автомобиль';
  el('labDetails').textContent=c?[c.years,c.engine,c.rig,c.hp[0]+' л. с.'].join(' · '):el('labDetails').dataset.hint;
  el('labPhoto').src='cars/'+demo.photo+'.webp';el('labPhoto').hidden=!c;
  el('labOpen').textContent=c?'Сменить авто':'Найти авто';
  el('labClear').hidden=!c;
  el('labMotor').src='3D/'+demo.rig+'.webp';
  el('labLayout').textContent=c?c.rig+' · 3D':'12 компоновок';
  el('labAll').textContent=c?'Все моторы':'Посмотреть V8 в разрезе';
  el('labAll').href=c?atlas:'Motors.html#V8';
  el('labAtlas').textContent=c?'Открыть '+c.rig+' в 3D':'Открыть атлас';
  el('labSim').textContent=c?'Настроить мотор':'Выбрать авто';
  el('labGraph').textContent=c?'График мощности':'Пример · BMW M5';
  el('labGraph').href=c?paths.plot:'?car=723';
  el('labGraph').onclick=c?null:e=>{e.preventDefault();select(723)};
  el('labPair').hidden=!c;
  el('labExample').hidden=!!c;
  el('labChartLabel').textContent=c?'Мощность · л. с.':'BMW M5 · л. с.';
  const graph=el('labChart'),peak=Math.max(...demo.hp);
  graph.replaceChildren(...demo.hp.map((n,i)=>{
   const col=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');
   b.textContent=n;s.textContent=demo.stages?.[i]||(i?'Stage '+i:'Сток');
   col.style.setProperty('--level',n/peak*100+'%');col.append(b,s);return col
  }))
 }
 function select(id){
  current=index.get(Number(id))||null;
  try{if(current)localStorage.setItem(key,current.id);else localStorage.removeItem(key)}catch{}
  if(mode==='home'||mode==='fleet'){
   const url=new URL(location.href);
   if(current)url.searchParams.set('car',current.id);else url.searchParams.delete('car');
   if(url.href!==location.href&&location.protocol.startsWith('http'))history.replaceState(history.state,'',url)
  }
  if(document.readyState!=='loading'||mode!=='home'&&mode!=='atlas')draw()
 }
 window.vspLab={select,get id(){return current?.id}};
 select(initial?.id);
 if(mode==='motor'&&initial&&!location.hash&&location.pathname.endsWith('/Motors.html')){
  history.replaceState(history.state,'','#'+initial.rig)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  draw();
  if(mode!=='home')return;
  const dlg=document.getElementById('labDialog'),root=dlg.querySelector('.finder');
  let ready=false;
  document.getElementById('labChoose').onclick=()=>{
   if(!ready){mountFinder(root,cars);ready=true}
   dlg.showModal();root.querySelector('input').focus()
  };
  document.getElementById('labClear').onclick=()=>select(null);
  document.getElementById('labClose').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');if(!a)return;
   const c=cars.find(c=>c.slug+'.html'===a.getAttribute('href'));
   if(c){e.preventDefault();dlg.close();select(c.id)}
  });
 });
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  if(fixed||mode==='battle'||mode==='fleet')select(current?.id);
  else {try{select(localStorage.getItem(key))}catch{draw()}}
 })
})();
