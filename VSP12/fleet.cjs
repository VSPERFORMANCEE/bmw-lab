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
 for(const name of ['golf.png','fleet.png','VSP_on_dark.svg','GolosText.ttf','preview.webp'])files.copyFileSync(__dirname+'/'+name,out+'cars/'+name);
}
function picker(compact=false,audi=false){
 const makes=audi?[]:['',...new Set(cars.map(c=>c.brand))];
 return '<div class="finder'+(compact?' compact':'')+'"><input aria-label="Поиск автомобиля" placeholder="Модель, год или мощность в стоке" type="search" autocomplete="off"><div class="makes">'+makes.map(make=>'<button data-make="'+make+'">'+(make||'Все')+'</button>').join('')+'</div><div class="engineFilters"><select aria-label="Топливо"><option value="">Любое топливо</option><option value="petrol">Бензин</option><option value="diesel">Дизель</option></select><select aria-label="Компоновка"><option value="">Все моторы</option>'+['R3','R4','R5','V6','VR6','V8','V10','V12','W12'].map(k=>'<option>'+k+'</option>').join('')+'</select></div><div class="found" role="status"></div><div class="matches"></div><div class="noCars" hidden>Нет совпадений <button>Сбросить фильтры</button></div></div>'
}
function appearance(c){
 const preset=cars.slice(0,5).find(x=>x.photo===c.photo);
 if(preset)return '.sideCar,.vehicle,.wheel{background-image:url(cars/'+(preset.sprite?'fleet':'golf')+'.png)}'+skin(preset,'body');
 const [l,t,r,b]=photos[c.photo].rect,w=r-l,h=b-t;
 const img='background-image:url(cars/'+c.photo+'.webp);background-size:'+20000/w+'% auto;background-position:'+l/(200-w)*100+'% '+t/(200-h)*100+'%;';
 return 'body{--ratio:'+w/h+'}.sideCar,.vehicle{'+img+'}.vehicle{transform:scaleX(-1)}.vehicle .wheel{display:none}.heroCar{width:min(44%,'+Math.round(95*w/h)+'px)}@media(max-width:950px){.heroCar{width:min(43%,'+Math.round(75*w/h)+'px);right:4%}}'
}
function buildCar(template,c){
 const vehicle=c.brand+' '+c.name+' '+c.gen+' · '+c.years+' · '+(c.listed||c.values[0][0])+' л. с.';
 const engine=c.engine;
 const data='<div class="powertrain"><span>'+c.turbo+'</span><span>'+(c.awd?'Полный привод':'Передний привод')+'</span><span>'+c.gear+'</span><span>≈ '+c.mass+' кг</span></div>';
 const names=c.name.split(' '),end=names.pop();
 const title=names.join(' ')+' <strong>'+end+'</strong>';
 const alert=(c.id===406?'В таблице VSP 800 → 1 050 Н·м. Прибавка по этим значениям +250 Н·м. ':'')+(c.listed?'В названии VSP '+c.listed+' л. с., в таблице '+c.values[0][0]+'. Расчёт по таблице. ':'')+(c.estimated?'В VSP нет времени 0–100. Разгон расчётный. ':'')+(c.check?'Для этой версии уточните код двигателя.':'');
 const note=alert?'<div class="catalogNote">'+alert+'</div>':'';
 const description='<p>Мощность и момент взяты из таблиц VSP. Для примера выбрана типовая комплектация. Масса с водителем, трансмиссия, параметры впуска, форма кривых и нагрев ориентировочные. Для конкретного автомобиля сверьте код двигателя. Изображение кузова иллюстративное.</p>'+data+(c.spec?'<a target="_blank" rel="noopener" href="'+c.spec+'">Справочные данные комплектации ↗</a>':'');
 const [hp,nm,time]=c.values[0];
 if(c.variant)template=template
 .replace(/<p>Учебная реконструкция[^]*?<\/p>/,'<p>Учебная компоновка '+c.rig+' для '+c.engine+'. Объём по каталогу VSP — '+c.cc+' см³. Размеры деталей, привод ГРМ, расположение вспомогательных узлов и фазы цикла условные.</p>')
 .replace(/<a [^>]+>Техническое описание Volkswagen ↗<\/a>/,'')
 .replace('Визуализирован непосредственный впрыск.','Впрыск показан условно.')
 .replace('скорость турбины','движение воздуха')
 .replace('alt="Разрез EA888" src="cars/preview.webp"','alt="Компоновка '+c.rig+'" src="3D/'+c.rig+'.webp"');
 if(c.brand==='Audi')template=template.replace('href="index.html" class="atlasLink">12 моторов','href="Audi.html" class="atlasLink">Все Audi');
 return template.replace(/(?:Volkswagen )?Golf GTI VII/g,vehicle)
 .replace('Симулятор тюнинга Golf GTI','Симулятор тюнинга '+vehicle)
 .replaceAll('2.0 TSI',engine)
 .replaceAll('92,8 мм',c.cc===1798?'84,1 мм':'92,8 мм')
 .replaceAll(cars[0].url,c.url)
 .replace('https://www.volkswagen-newsroom.com/en/new-golf-gti-international-press-presentation-2976','https://www.bar-tek.com/ea888-engine-codes')
 .replace('Техническое описание Volkswagen','Семейство EA888')
 .replace('VOLKSWAGEN • VII',c.brand+' · '+c.gen+' · '+c.years)
 .replace('Golf <strong>GTI</strong>',title)
 .replace('EA888 Gen 3</p>',(c.variant?c.rig:'EA888 Gen '+(c.cycle||'3'))+' · '+hp+' л. с.</p>')
 .replace('id="power">220','id="power">'+hp).replace('id="torque">350','id="torque">'+nm).replace('id="accel">6,5','id="accel">'+(time?String(time).replace('.',','):'—'))
 .replace(/<div class="heroCar">.*?<\/div>/,'<div class="heroCar"><div class="sideCar" role="img" aria-label="'+vehicle+'"></div></div><button id="switchCar" aria-label="Сменить автомобиль" aria-haspopup="dialog"><span>Сменить авто ⌄</span></button>')
 .replace('<div class="stick">',data+'<div class="stick">')
 .replace('<dialog id="about">','<dialog id="garage"><button class="x" aria-label="Закрыть" data-exit>×</button><h2>Выберите автомобиль</h2>'+picker(true)+'</dialog><dialog id="about">')
 .replace('<h2>О модели</h2>','<h2>О модели</h2>'+description)
 .replace('</header>','</header>'+note)
 .replace('Три эталонных результата приведены по каталогу VSP.',c.estimated?'В каталоге нет времени разгона. Все четыре результата рассчитаны симулятором.':'Три эталонных результата приведены по каталогу VSP.')
 .replace('Пики мощности, момента и время разгона для трёх эталонных вариантов взяты из каталога VSP.',c.estimated?'Время разгона рассчитано симулятором.':'Время разгона трёх базовых вариантов взято из VSP.')
 .replace('</style>',()=>appearance(c)+'</style>')
 .replace('@@ID@@',String(c.id))
}
function gallery(page,audi=false){
 if(audi)page=page.replace('VSP · Атлас двигателей','VSP · Симуляторы Audi').replace('Атлас двигателей','Audi').replace('href="Motors.html">Открыть 3D','href="index.html">Все марки').replace(/<h2>12 компоновок[^]*?<\/footer>/,'<footer><a href="https://vsperformance.ru/audi/">Каталог Audi на сайте VSP ↗</a></footer>');
 const content='<div class="garageHero"><em>Симулятор чип-тюнинга</em><h1>'+(audi?'Audi <strong>Lab</strong>':'Выберите автомобиль')+'</h1><p class="note">Выберите автомобиль и мощность в стоке. Сравните Stage 1 и Stage 2 на 3D-модели и в разгоне до 100 км/ч.</p></div>'+picker(false,audi)+'<p class="note">Годы указаны по каталогу VSP. На переходных версиях сверьте код двигателя.</p>';
 const css=read('finder.css')+'.garageHero{margin-top:24px}.garageHero h1{font-size:clamp(35px,4vw,54px);margin:2px 0;letter-spacing:-.05em}.finder{margin-bottom:20px}';
 const init=read('finder.js')+'\nmountFinder(document.querySelector(".finder"),'+JSON.stringify(audi?cars.filter(c=>c.brand==='Audi'):cars)+');';
 return page.replace(/<a class="hero"[^]*?<\/a>/,()=>content)
 .replace('Полный симулятор тюнинга доступен для Golf GTI VII.','')
 .replace('</style>',()=>css+'</style>').replace('</body>',()=>'<script>'+init+'</script></body>')
}
module.exports={cars,prepare,buildCar,gallery};