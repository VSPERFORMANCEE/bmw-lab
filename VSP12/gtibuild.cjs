const fs=require('fs');process.chdir(__dirname);
const src=f=>fs.readFileSync(f,'utf8'),asset=f=>fs.readFileSync(f).toString('base64');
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
.replace('gases(st,programs[tune][3],rpm/6500)','gases(st,engineFX.glow,rpm/6500);heatMaterials(st)')
.replace('textInfo();layout();\nconst labels','textInfo();layout();\nconst labels')
.replace("for(let [i,id] of ['power','torque','accel'].entries())$(id).textContent=a[i];",'')
.replace('selected===\'all\'&&tune?', 'selected===\'all\'&&tune>0&&tune<3?')
.replace('tune?(\'Stage ', 'tune===3?\'Ваш вариант\':tune?(\'Stage ')
.replace('if(document.hidden||(!dirty&&!playing))return;', 'if(document.hidden||(!dirty&&!playing))return;');
let effects=src('effects.js').replace('o.material.uniforms.phase.value=st.t','o.material.uniforms.phase.value=(st.t+engineFX.ignition+720)%720').replace('let a=st.t>690?st.t-720:st.t;', 'let shifted=(st.t+engineFX.ignition+720)%720;let a=shifted>690?shifted-720:shifted;').replace('pulse*strength*.52','pulse*engineFX.jet*.59').replace('519+strength*22','519+engineFX.jet*22');
// Only the GTI page has a scrolling dashboard below the WebGL scene.
app="const phoneView=matchMedia('(max-width:950px)');let engineVisible=true,immersive=false;\n"+app.replace('if(stage.getBoundingClientRect().bottom<0&&!dirty)return;',
 'if(!engineVisible)return;')
 .replace('else {goal.yaw-=dx*.38;goal.pitch=',"else {goal.yaw-=dx*.38;if(e.pointerType!=='touch'||!phoneView.matches||immersive)goal.pitch=")
 .replace('c.onpointercancel=e=>','c.onlostpointercapture=c.onpointercancel=e=>')
 .replace('min(1.5,devicePixelRatio)','min(phoneView.matches?1.35:1.5,devicePixelRatio)');
let code=['base','block','head','chain','turbo'].map(s=>src(s+'.js')).concat([src('simulation.js'),effects,src('post.js'),src('control.js'),app,src('live.js'),src('phone.js')]).join('\n');
html=html.replace('@@CSS@@','@@CSS@@'+src('phone.css'));
for(let [tag,v] of Object.entries({LOGO:asset('VSP_on_dark.svg'),CSS:src('style.css')+src('dashboard.css'),FONT:asset('GolosText.ttf'),CAR:asset('golf.png'),LIB:src('three.min.js'),APP:code,PREVIEW:asset('preview.webp')}))html=html.replace('@@'+tag+'@@',()=>v);
if(/@@[A-Z]+@@/.test(html)||!html.includes('id="phase"'))throw Error('Missing component');
fs.writeFileSync(out+'Golf-GTI.html',html+'<!--\n'+src('THREE-LICENSE.txt')+'\n'+src('GolosText-OFL.txt').replaceAll('--','—')+'\n-->');
