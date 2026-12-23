const cars=require('./cars.json');
const files=require('node:fs');
// Source rectangles in the transparent side-profile atlas. Keep wheels aligned with hubs.
const carsArt=[null,[46,327,204,801,57],[438,711,244,812,55],[803,1074,237,805,54],[1165,1450,211,796,55]];
function skin(c,scope){
 const id=c.sprite;
 if(!id)return scope+'{--ratio:1.5;--offset:50%}';
 let [y,hub,rear,front,r]=carsArt[id],h=368;
 let style=scope+'{--ratio:'+(1024/h)+';--offset:'+100*y/(1536-h)+'%}';
 for(let [side,x] of [['rear',rear],['front',front]]){
  style+=scope+' .wheel.'+side+'{top:'+100*(hub-r-y)/h+'%;left:'+100*(x-r)/1024+'%;width:'+200*r/1024+'%;height:'+200*r/h+'%;background-size:'+102400/(2*r)+'% auto;background-position:'+100*(x-r)/(1024-2*r)+'% '+100*(hub-r)/(1536-2*r)+'%}'
 }
 return style
}
const photos=require('./thumbnails.json');
const read=f=>files.readFileSync(__dirname+'/'+f,'utf8');
function prepare(out){
 files.mkdirSync(out+'cars',{recursive:true});
 for(const [name,img] of Object.entries(photos))files.writeFileSync(out+'cars/'+name+'.webp',Buffer.from(img.data,'base64'));
 for(const name of ['golf.png','fleet.png','VSP_on_light.svg','GolosText.ttf','preview.webp'])files.copyFileSync(__dirname+'/'+name,out+'cars/'+name);
}
function picker(compact=false,audi=false){
 const makes=audi?[]:[...new Set(cars.map(c=>c.brand))].sort((a,b)=>a.localeCompare(b,'en'));
 const select=audi?'':'<select aria-label="Марка" class="brandChoice"><option value="">Все марки · '+makes.length+'</option>'+makes.map(m=>'<option>'+m+'</option>').join('')+'</select>';
 return '<div class="finder'+(compact?' compact':'')+'"><input aria-label="Поиск автомобиля" placeholder="Марка, модель, год или мощность" type="search" autocomplete="off"><div class="engineFilters">'+select+'<select aria-label="Топливо"><option value="">Любое топливо</option><option value="petrol">Бензин</option><option value="diesel">Дизель</option></select><select aria-label="Компоновка"><option value="">Все моторы</option>'+['R3','R4','R5','R6','V6','VR6','V8','V10','V12','W12','B4','B6'].map(k=>'<option>'+k+'</option>').join('')+'</select><select aria-label="Доступная программа"><option value="">Все программы</option><option>Stage 1</option><option>Stage 1+</option><option>Stage 2</option><option>Stage 3</option></select></div><div class="found" role="status"></div><div class="matches"></div><div class="noCars" hidden>Нет совпадений <button>Сбросить фильтры</button></div></div>'
}
function appearance(c){
 const preset=cars.slice(0,5).find(x=>x.photo===c.photo);
 if(preset)return '.sideCar,.vehicle,.wheel{background-image:url(cars/'+(preset.sprite?'fleet':'golf')+'.png)}'+skin(preset,'body');
 const [l,t,r,b]=photos[c.photo].rect,w=r-l,h=b-t;
 const img='background-image:url(cars/'+c.photo+'.webp);background-size:'+20000/w+'% auto;background-position:'+l/(200-w)*100+'% '+t/(200-h)*100+'%;';
 return 'body{--ratio:'+w/h+'}.sideCar,.vehicle{'+img+'}.vehicle{transform:scaleX(-1)}.vehicle .wheel{display:none}.heroCar{width:min(44%,'+Math.round(95*w/h)+'px)}@media(max-width:950px){.heroCar{width:min(43%,'+Math.round(75*w/h)+'px);right:4%}}'
}
function buildCar(template,c){
 const vehicle=c.brand+' '+c.name+(c.gen?' '+c.gen:'')+' · '+c.years+' · '+(c.listed||c.values[0][0])+' л. с.';
 const engine=c.engine;
 const data='<div class="powertrain"><span>'+c.turbo+'</span><span>'+(c.awd?'Полный привод':c.rear?'Задний привод':'Передний привод')+'</span><span>'+c.gear+'</span><span>≈ '+c.mass+' кг</span></div>';
 const names=c.name.split(' '),end=names.pop();
 const title=names.join(' ')+' <strong>'+end+'</strong>';
 const alert=([723,724].includes(c.id)?'Для Stage 3 указано 1 000+ л. с. и 1 250+ Н·м. В модели использованы нижние границы. ':'')+
 (c.partial?'Время Stage 3 рассчитано симулятором. ':'')+
 (c.id===2784?'В названии 1.5 TSI, в таблице 1 968 см³. Проверьте объём по коду двигателя. ':'')+
 (c.only1?'В каталоге VSP для этой версии есть только Stage 1. ':'')+
 (c.odd?'В таблице VSP один из показателей ухудшается на следующем этапе. Уточните данные перед заказом. ':'')+
 (c.id===865?'В двух таблицах разный разгон в стоке. Взято 5,5 с из таблицы Stage 1. ':'')+
 (c.id===2962?'В таблицах расходится момент в стоке. Взято 250 Н·м из таблицы Stage 2. ':'')+
 (c.hybrid?'Гибрид. В разрезе показан только ДВС. Электропривод отдельно не моделируется. ':'')+
 (c.id===1089?'Кузов показан на примере Genesis G80. ':'')+
 (c.id===406?'В таблице VSP 800 → 1 050 Н·м. Прибавка по этим значениям +250 Н·м. ':'')+(c.listed?'В названии VSP '+c.listed+' л. с., в таблице '+c.values[0][0]+'. Расчёт по таблице. ':'')+(c.estimated?'В VSP нет времени 0–100. Разгон расчётный. ':'')+(c.check?'Для этой версии уточните код двигателя.':'');
 const note=alert?'<div class="catalogNote">'+alert+'</div>':'';
 const description='<p>Мощность и момент взяты из таблиц VSP. Для примера выбрана типовая комплектация. Масса с водителем, трансмиссия, параметры впуска, форма кривых и нагрев ориентировочные. Для конкретного автомобиля сверьте код двигателя. Изображение кузова иллюстративное.</p>'+data+(c.spec?'<a target="_blank" rel="noopener" href="'+c.spec+'">Справочные данные комплектации ↗</a>':'');
 const [hp,nm,time]=c.values[0];
 if(c.stages){
  const buttons=c.stages.map((s,i)=>'<button data-tune="'+i+'"'+(i?'':' class="active"')+'>'+s+'</button>').join('');
  template=template.replace(/<div id="tune" class="seg">.*?<\/div>/,'<div id="tune" class="seg">'+buttons+'<button data-tune="'+c.stages.length+'">Свой</button></div>')
    .replace('Пики трёх эталонных вариантов','Пики базовых программ')
    .replace('Три эталонных результата приведены по каталогу VSP. Четвёртый автомобиль', (c.estimated?'Разгон рассчитан симулятором.':c.partial?'Для Stage 3 разгон рассчитан симулятором. Остальные программы приведены по VSP.':'Базовые результаты приведены по каталогу VSP.')+' Последний автомобиль')
    .replace('Время разгона трёх базовых вариантов', 'Время разгона доступных программ');
 }
 if(c.only1)template=template.replace('<button data-tune="2">Stage 2</button>','')
 .replace('Пики трёх эталонных вариантов','Пики стока и Stage 1')
 .replace('Три эталонных результата приведены по каталогу VSP. Четвёртый автомобиль', (c.estimated?'Разгон рассчитан симулятором.':'Сток и Stage 1 приведены по каталогу VSP.')+' Третий автомобиль')
 .replace('Время разгона трёх базовых вариантов','Время разгона стока и Stage 1');
 if(c.variant)template=template
 .replace(/<p>Учебная реконструкция[^]*?<\/p>/,'<p>Учебная компоновка '+c.rig+' для '+c.engine+'. '+(c.roundCC?'Объём по названию версии ≈ ':'Объём по каталогу VSP — ')+c.cc+' см³. Размеры деталей, привод ГРМ, расположение вспомогательных узлов и фазы цикла условные.</p>')
 .replace(/<a [^>]+>Техническое описание Volkswagen ↗<\/a>/,'')
 .replace('Визуализирован непосредственный впрыск.','Впрыск показан условно.')
 .replace('скорость турбины','движение воздуха')
 .replace('alt="Разрез EA888" src="cars/preview.webp"','alt="Компоновка '+c.rig+'" src="3D/'+c.rig+'.webp"');
 if(c.brand==='Audi')template=template.replace('href="index.html" class="atlasLink">12 моторов','href="Audi.html" class="atlasLink">Все Audi');
 const lanes=c.values.length+1;
 return template.replace('4 варианта',lanes+(lanes>4?' вариантов':' варианта')).replace(/(?:Volkswagen )?Golf GTI VII/g,vehicle)
 .replace('Симулятор тюнинга Golf GTI','Симулятор тюнинга '+vehicle)
 .replaceAll('2.0 TSI',engine)
 .replaceAll('92,8 мм',c.cc===1798?'84,1 мм':'92,8 мм')
 .replaceAll(cars[0].url,c.url)
 .replace('https://www.volkswagen-newsroom.com/en/new-golf-gti-international-press-presentation-2976','https://www.bar-tek.com/ea888-engine-codes')
 .replace('Техническое описание Volkswagen','Семейство EA888')
 .replace('VOLKSWAGEN • VII',c.brand+' · '+(c.gen?c.gen+' · ':'')+c.years)
 .replace('Golf <strong>GTI</strong>',title)
 .replace('EA888 Gen 3</p>',(c.variant?c.rig:'EA888 Gen '+(c.cycle||'3'))+' · '+hp+' л. с.</p>')
 .replace('id="power">220','id="power">'+hp).replace('id="torque">350','id="torque">'+nm).replace('id="accel">6,5','id="accel">'+(time?String(time).replace('.',','):'—'))
 .replace(/<div class="heroCar">.*?<\/div>/,'<div class="heroCar"><div class="sideCar" role="img" aria-label="'+vehicle+'"></div></div><button id="switchCar" aria-label="Сменить автомобиль" aria-haspopup="dialog"><span>Сменить авто ⌄</span></button><span id="fuelBadge"></span>')
 .replace('<div class="stick">',data+'<div class="stick">')
 .replace('<dialog id="about">','<dialog id="garage"><button class="x" aria-label="Закрыть" data-exit>×</button><h2>Выберите автомобиль</h2>'+picker(true)+'</dialog><dialog id="about">')
 .replace('<h2>О модели</h2>','<h2>О модели</h2>'+description)
 .replace('</header>','</header>'+note)
 .replace('Три эталонных результата приведены по каталогу VSP.',c.estimated?'В каталоге нет времени разгона. Все четыре результата рассчитаны симулятором.':'Три эталонных результата приведены по каталогу VSP.')
 .replace('Пики мощности, момента и время разгона для трёх эталонных вариантов взяты из каталога VSP.',c.estimated?'Время разгона рассчитано симулятором.':'Время разгона трёх базовых вариантов взято из VSP.')
 .replace('Время разгона трёх базовых вариантов',c.only1?'Время разгона стока и Stage 1':'Время разгона трёх базовых вариантов')
 .replace('12 моторов ↗','Все авто ↗')
 .replace('Время разгона доступных программ взято из VSP.',c.partial?'Для Stage 3 разгон расчётный.':'Время разгона доступных программ взято из VSP.')
 .replace('</style>',()=>appearance(c)+'</style>')
 .replace('@@ID@@',String(c.id))
}
function gallery(page,audi=false){
 if(audi)page=page.replace('VSP · Атлас двигателей','VSP · Симуляторы Audi').replace('Атлас двигателей','Audi').replace('href="Motors.html">Открыть 3D','href="index.html">Все марки').replace(/<h2>12 компоновок[^]*?<\/footer>/,'<footer><a href="https://vsperformance.ru/audi/">Каталог Audi на сайте VSP ↗</a></footer>');
 const content='<div class="garageHero"><em>Симулятор чип-тюнинга</em><h1>'+(audi?'Audi <strong>Lab</strong>':'Выберите автомобиль')+'</h1><p class="note">Выберите автомобиль и мощность в стоке. Сравните заводские настройки и доступные программы в 3D и в разгоне до 100 км/ч.</p><a style="display:inline-flex;margin:0 0 22px;background:#d80017;color:white;font-weight:650;font-size:16px;border-radius:10px;padding:13px 20px;text-decoration:none" href="Battle.html">Сравнить машины в заезде ↗</a></div>'+picker(false,audi)+'<p class="note">Годы указаны по каталогу VSP. На переходных версиях сверьте код двигателя.</p>';
 const css=read('finder.css')+'.garageHero{margin-top:24px}.garageHero h1{font-size:clamp(35px,4vw,54px);margin:2px 0;letter-spacing:-.05em}.finder{margin-bottom:20px}';
 const init=read('finder.js')+'\nmountFinder(document.querySelector(".finder"),'+JSON.stringify((audi?cars.filter(c=>c.brand==='Audi'):cars).map(({id,slug,brand,name,gen,years,engine,rig,diesel,photo,turbo,listed,estimated,values,cycle,hybrid,only1,stages})=>({id,slug,brand,name,gen,years,engine,rig,diesel,photo,turbo,listed,estimated,values:values.map(([p])=>[p]),cycle,hybrid,only1,stages})))+');';
 return page.replace(/<a class="hero"[^]*?<\/a>/,()=>content)
 .replace('Полный симулятор тюнинга доступен для Golf GTI VII.','')
 .replace('</style>',()=>css+'</style>').replace('</body>',()=>'<script>'+init+'</script></body>')
}
module.exports={battlePicker:picker,cars,prepare,buildCar,gallery};