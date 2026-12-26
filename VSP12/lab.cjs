// Assemble navigation after the standalone simulators have passed their own checks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const cars=require('./cars.json');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const compact=({id,brand,name,gen,years,engine,rig,slug,photo,values,diesel,stages,only1,listed,turbo,hybrid,cycle})=>
 [id,brand,name,gen,years,engine,rig,slug,photo,values.map(v=>v[0]),+!!diesel,stages,+!!only1,listed,turbo,+!!hybrid,cycle];
const routes=[['sim','Catalog.html','Симулятор тюнинга','Симулятор'],['race','Fleet.html','Заезды','Заезды']];
const icons={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',

 sim:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 race:'M4 21V4c6-4 10 4 16 0v11c-6 4-10-4-16 0 M4 9.5c6-4 10 4 16 0 M9.3 3.2v11m5.4-9.4v11'
};
module.exports=function build(dest){
 const get=f=>fs.readFileSync(path.join(dest,f),'utf8');
 const write=(f,s)=>fs.writeFileSync(path.join(dest,f),s);
 const data='window.vspVehicles='+json(cars.map(compact))+';';
 const js=read('lab.js'),css=read('lab.css');
 const ver='?v='+require('node:crypto').createHash('sha256').update(data+js+css).digest('hex').slice(0,10);
 write('lab-cars.js',data);write('lab.js',js);write('lab.css',css);
 fs.copyFileSync(path.join(__dirname,'lab-race.png'),path.join(dest,'lab-race.png'));
 function decorate(html,mode,active='',car=null,tools=''){
  const base=mode==='bmw'?'engines/':'';
  const brand='<a class="lab-brand" data-lab="home" href="'+base+'index.html" aria-label="VSP LAB · Главная"><img src="'+base+'cars/VSP_on_light.svg" alt="VSP"><b>LAB</b></a>';
  const links=[['home','index.html','Главная','Главная'],...routes].map(([k,url,long,short])=>
   '<a data-lab="'+k+'" href="'+base+url+'"'+((active||mode)===k?' aria-current="page"':'')+'>'+
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'+
   short+'<span>'+long.slice(short.length)+'</span></a>').join('');
  const chooser='<a class="lab-pick" data-lab="catalog" href="'+base+'Catalog.html">Выбрать авто</a>';
  const bar='<div id="labBar" data-mode="'+mode+'" data-base="'+base+'">'+brand+'<div role="navigation" aria-label="Разделы VSP LAB" class="lab-links">'+links+'</div><div class="lab-tools">'+(tools||chooser)+'</div></div>';
  const head='<link rel="stylesheet" href="'+base+'lab.css'+ver+'">';
  const scripts=(car?'<script>window.vspVehicles='+json([compact(car)])+'</script>':'<script src="'+base+'lab-cars.js'+ver+'"></script>')+'<script src="'+base+'lab.js'+ver+'"></script>';
  html=html.replace('</head>',head+'</head>');
  if(mode==='bmw')return html.replace('</header>',()=>'</header>'+bar.replace(brand,'<a class="lab-brand" data-lab="home" href="engines/index.html">VSP LAB</a>')+scripts);
  const old=html.match(/<header[^>]*>[^]*?<\/header>/);
  assert(old,mode);
  return html.replace(old[0],()=>'<header class="lab-head"'+(mode==='car'?' id="engine"':'')+'>'+bar+'</header>'+scripts)
 }
 const gallery=get('index.html');
 const atlas=gallery.replace(/<main>[^]*?<h2>12 компоновок двигателя<\/h2>/,'<main><div class="garageHero"><em>3D-модели</em><h1>Атлас двигателей</h1></div><a id="labRig" hidden></a><h2>12 компоновок двигателя</h2>').replace(/<script>[^]*?<\/script>/,'');
 assert.equal((atlas.match(/class="item"/g)||[]).length,12);
 write('Atlas.html',decorate(atlas,'atlas','atlas'));
 const catalog=gallery.replace('VSP · Атлас двигателей','VSP LAB · Выбор автомобиля').replace(/<h2>12 компоновок[^]*?<\/footer>/,'').replace(/<a style="[^"]+" href="Battle.html">[^<]*<\/a>/,'');
 write('Catalog.html',decorate(catalog,'catalog','sim'));
 write('Audi.html',decorate(get('Audi.html').replace('href="Battle.html"','data-lab="race" href="Fleet.html"'),'audi','sim','', '<a href="Catalog.html" data-lab="catalog">Все марки ↗</a>'));
 const home=read('lab.html').replace('@@PICKER@@',()=>require('./fleet.cjs').battlePicker(false))
  .replace('@@FINDER@@',()=>read('finder.js')).replace('@@STYLE@@',()=>read('finder.css'))
  .replace('@@COUNT@@',cars.length.toLocaleString('ru-RU'));
 write('index.html',decorate(home,'home','','','<a href="https://vs-performance.ru/">Сервис</a><a href="https://vsperformance.ru/">Тюнинг</a>'));
 const controls=html=>html.match(/<button id="info"[^]*?(?=<\/header>)/)[0];
 for(const file of ['Motors.html','EA888.html']){
  const html=get(file);
  write(file,decorate(html,'motor','atlas',null,'<a data-lab="all" href="Atlas.html">Все моторы</a>'+controls(html)));
 }
 const battle=get('Battle.html');
 const share=battle.match(/<button id="share"[^]*?<\/button>/)[0];
 write('Battle.html',decorate(battle,'battle','race',null,'<a data-lab="race" href="Fleet.html">Соперники</a>'+share));
 write('Fleet.html',decorate(get('Fleet.html'),'fleet','race',null,'<a id="track" href="Battle.html">На трассу →</a>'));
 const bmw='../index.html';
 if(fs.existsSync(path.join(dest,bmw))&&!get(bmw).includes('id="labBar"'))
  write(bmw,decorate(get(bmw),'bmw','sim',cars.find(c=>c.id===526)));
 for(const car of cars){
  const file=car.slug+'.html',html=get(file);
  const business=html.match(/<div class="business">[^]*?<\/div>/)[0];
  const tools=business+'<a class="atlasLink" data-lab="catalog" href="Catalog.html">Все авто ↗</a>'+controls(html);
  write(file,decorate(html,'car','sim',car,tools));
 }
 console.log('VSP LAB OK',cars.length,'vehicles');
};
