const fs=require('fs');process.chdir(__dirname);
const src=f=>fs.readFileSync(f,'utf8');
const out='../output/VSP12/';fs.mkdirSync(out,{recursive:true});
let html=src('index.html');
let expl=html.slice(html.indexOf('<div class="sectionLabel">Узлы'),html.indexOf('<div class="phases">'));
let phases=html.slice(html.indexOf('<div class="phases">'),html.indexOf('</aside>'));
html=html.slice(0,html.indexOf('<aside>'))+src('dashboard.html').replace('@@EXPLAIN@@',expl)+'\n'+html.slice(html.indexOf('<dialog id="about"'));
html=html.replace('EA888 Gen 3 · Моторная лаборатория VSP','VSP · Симулятор тюнинга Golf GTI').replace('<header>','<header id="engine">').replace('<strong>Моторная лаборатория</strong>',`<strong>Симулятор тюнинга</strong><div class="business"><a href="https://vs-performance.ru/" target="_blank" rel="noopener">Сервис</a><a href="https://vsperformance.ru/" target="_blank" rel="noopener">Тюнинг</a></div>`).replace('<button id="info"',`<a href="index.html" class="atlasLink">12 моторов ↗</a><button id="info"`).replace('</header>',`</header>
<nav><a href="#engine">Двигатель</a><a href="#setup" id="goSettings">Настройки</a><a href="#plot">График</a><a href="#limits">Нагрузка</a><a href="#sprint">Разгон</a><a href="#questions">FAQ</a></nav>
<div class="disclaimer"><b>!</b><div><strong>Учебная модель на примере Volkswagen Golf GTI VII.</strong> Результаты приблизительные. Значения регуляторов нельзя переносить в ЭБУ автомобиля.</div></div>`)
.replace('<div id="drive">',`<div id="mobilePart" hidden><button id="hidePart" aria-label="Закрыть"><i data-icon="close"></i></button><b id="mobileTitle"></b><p id="mobileCopy"></p></div><div id="tele"><div><b id="hpLive"></b> л. с.</div><div><b id="nmLive"></b> Н·м</div><div><b id="tempLive"></b> °C на впуске</div><button id="pull" class="action">Замер</button></div><div id="drive">`)
.replace('min="800" max="6500" step="100"','min="1000" max="7000" step="20"')
.replace('</section>\n<aside',phases+'</section>\n<aside')
.replace('Пики мощности, момента и время разгона взяты из каталога VSP для этой версии.','Пики мощности, момента и время разгона для трёх эталонных вариантов взяты из каталога VSP. Для своего варианта симулятор учитывает выбранные параметры.');
let app=src('app.js').replace(/for\(let b of document.querySelectorAll\('\[data-tune\]'\)\)b.onclick=.*?\n/,'').replace('let a=programs[tune],p=parts[selected];','let a=programs[tune]||programs[0],p=parts[selected];').replace('textInfo();layout()','textInfo();layout();if(typeof switchTab==="function")switchTab(k!=="all",k!=="all")')
.replace('2.15+.9*tune+rpm/4200','2.1+engineFX.spin+rpm/4200')
.replace('gases(st,programs[tune][3],rpm/6500)','gases(st,engineFX.glow,rpm/6500,engineFX.ignition,engineFX.jet);heatMaterials(st)')
.replace('textInfo();layout();\nconst labels','textInfo();layout();\nconst labels')
.replace("for(let [i,id] of ['power','torque','accel'].entries())$(id).textContent=a[i];",'')
.replace('selected===\'all\'&&tune?', 'selected===\'all\'&&tune>0&&tune<3?')
.replace('tune?(\'Stage ', 'tune===3?\'Ваш вариант\':tune?(\'Stage ')
.replace('if(document.hidden||(!dirty&&!playing))return;', 'if(document.hidden||(!dirty&&!playing))return;');
let effects=src('effects.js');
// All simulator pages have a scrolling dashboard below the WebGL scene.
app="const phoneView=matchMedia('(max-width:950px)');let engineVisible=true,immersive=false;\n"+app.replace('if(stage.getBoundingClientRect().bottom<0&&!dirty)return;',
 'if(!engineVisible)return;')
 .replace('else {goal.yaw-=dx*.38;goal.pitch=',"else {goal.yaw-=dx*.38;if(e.pointerType!=='touch'||!phoneView.matches||immersive)goal.pitch=")
 .replace('c.onpointercancel=e=>','c.onlostpointercapture=c.onpointercancel=e=>')
 .replace('min(1.5,devicePixelRatio)','min(phoneView.matches?1.35:1.5,devicePixelRatio)');
app=app.replace(/programs=\[\[220.*?\];/,"programs=Model.catalog.map(c=>[c.hp,c.nm,c.seconds]);")
 .replace('a[0]-220','a[0]-programs[0][0]').replace('a[1]-350','a[1]-programs[0][1]')
 .replace('heatMaterials(st)','heatMaterials(st);processFrame(st,angle,rpm,engineFX)')
 .replace('if(!engineVisible)return;','if(comparing||(!engineVisible&&!phoneMonitor?.visible))return;');
app=app.replace("tune===3?'Ваш вариант':tune?('Stage '+tune","tune===personal?'Ваш вариант':tune?(Model.catalog[tune].name")
 .replace('tune>0&&tune<3?', 'tune>0&&tune<personal?').replace('][tune]:p[2]','][Math.min(tune,2)]:p[2]');
const fleet=require('./fleet.cjs');
fleet.prepare(out);
const profiles='const CARS='+JSON.stringify(fleet.cars)+',CAR=CARS.find(c=>c.id===Number(document.body.dataset.vehicle));';
let code=[profiles,src('finder.js'),src('simulation.js'),require('./motors.cjs')(src,app),src('live.js'),src('compare.js'),src('phone.js')].join('\n');
html=html.replace('<div id="tele">',src('instruments.html')+'<div id="tele">')
 .replace('<dialog id="about">',src('comparison.html')+'<dialog id="about">');
const css=['style','dashboard','phone','fleet','finder'].map(f=>src(f+'.css')).join('\n').replace('data:font/ttf;base64,@@FONT@@','GolosText.ttf');
fs.writeFileSync(out+'cars/lab.css',css);
html=html.replace('data:image/svg+xml;base64,@@LOGO@@','cars/VSP_on_light.svg')
 .replace('data:image/webp;base64,@@PREVIEW@@','cars/preview.webp')
 .replace('<style>@@CSS@@</style>','<link rel="stylesheet" href="cars/lab.css?v='+require('node:crypto').createHash('sha256').update(css).digest('hex').slice(0,12)+'"><style></style>');
// Share the heavy renderer across models and invalidate it when the source changes.
const bundle=src('three.min.js')+';\n'+code;
const hash=require('node:crypto').createHash('sha256').update(bundle).digest('hex').slice(0,12);
fs.writeFileSync(out+'ea888.js',bundle);
html=html.replace('<body','<body data-vehicle="@@ID@@"').replace('<script>@@LIB@@</script><script>@@APP@@</script>','<script src="ea888.js?v='+hash+'"></script>');
for(const car of fleet.cars){
 const page=fleet.buildCar(html,car);
 if(/@@[A-Z]+@@/.test(page)||!page.includes('id="phase"'))throw Error('Missing component '+car.slug);
 fs.writeFileSync(out+car.slug+'.html',page+'<!--\n'+src('THREE-LICENSE.txt')+'\n'+src('GolosText-OFL.txt').replaceAll('--','—')+'\n-->');
}
