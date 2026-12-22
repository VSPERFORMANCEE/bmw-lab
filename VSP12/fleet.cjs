const cars=require('./cars.json');
const files=require('node:fs');
const inline=name=>'url(data:image/png;base64,'+files.readFileSync(__dirname+'/'+name+'.png').toString('base64')+')';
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
function picker(current){
 return '<dialog id="garage"><button class="x" aria-label="Закрыть" data-exit>×</button><div class="eyebrow"><em></em>EA888 Gen 3</div><h2>Выберите автомобиль</h2><p>Мощность в л. с. для стока, Stage 1 и Stage 2</p>'+cars.map(c=>
 '<a href="'+c.slug+'.html" '+(current.id===c.id?'aria-current="page"':'')+'><span><b>'+c.brand+' '+c.name+'</b><small>'+c.gen+' · '+c.years+' · '+c.turbo+'</small></span><strong>'+c.values.map(r=>r[0]).join(' → ')+'</strong></a>').join('')+'</dialog>'
}
function buildCar(template,c){
 const vehicle=c.brand+' '+c.name+' '+c.gen,engine=c.brand==='Audi'?'2.0 TFSI':'2.0 TSI';
 const data='<div class="powertrain"><span>'+c.turbo+'</span><span>'+(c.awd?'Полный привод':'Передний привод')+'</span><span>'+c.gear+'</span><span>≈ '+c.mass+' кг</span></div>';
 const names=c.name.split(' '),end=names.pop();
 const title=names.join(' ')+' <strong>'+end+'</strong>';
 const description='<p>Данные по мощности, моменту, разгону и доработкам взяты из карточки VSP. Для расчёта выбрана типовая комплектация '+c.gear+' с водителем. Масса ориентировочная. Модель турбины, форма кривых, сцепление шин, потери и нагрев иллюстративны. Цвет нагретого металла усилен.</p>'+data+'<a target="_blank" rel="noopener" href="'+c.spec+'">Справочные данные комплектации ↗</a>';
 return template
 .replace(/(?:Volkswagen )?Golf GTI VII/g,vehicle)
 .replace('Симулятор тюнинга Golf GTI','Симулятор тюнинга '+vehicle)
 .replaceAll('2.0 TSI',engine)
 .replaceAll(cars[0].url,c.url)
 .replace('https://www.volkswagen-newsroom.com/en/new-golf-gti-international-press-presentation-2976','https://www.garrettmotion.com/wp-content/uploads/2021/08/Garrett_Performance_PowerMax_2.0L_VW_Turbocharger_898199-5001W-898200-5001W.pdf')
 .replace('Техническое описание Volkswagen','Семейство турбокомпрессоров')
 .replace('VOLKSWAGEN • VII',c.brand+' · '+c.gen)
 .replace('Golf <strong>GTI</strong>',title)
 .replace(/<div class="heroCar">.*?<\/div>/,'<div class="heroCar"><div class="sideCar" role="img" aria-label="'+vehicle+'"></div></div><button id="switchCar" aria-label="Сменить автомобиль" aria-haspopup="dialog"><span>Сменить авто ⌄</span></button>')
 .replace('<div class="stick">',data+'<div class="stick">')
 .replace('<dialog id="about">',picker(c)+'<dialog id="about">')
 .replace('<h2>О модели</h2>','<h2>О модели</h2>'+description)
 .replace('</style>',()=>'.sideCar,.vehicle,.wheel{background-image:'+inline(c.sprite?'fleet':'golf')+'}'+skin(c,'body')+'</style>')
 .replace('@@PROFILE@@',()=> 'const CARS='+JSON.stringify(cars)+',CAR=CARS['+c.sprite+'];')
}
function gallery(page){
 const cards=cars.map(c=>'<a class="fleetCard f'+c.sprite+'" href="'+c.slug+'.html"><small>'+c.brand+' · '+c.gen+'</small><div class="artBox"><div class="sideCar"></div></div><strong>'+c.name+' ↗</strong><small>'+c.values[0][0]+' → '+c.values[2][0]+' л. с.</small></a>').join('');
 const style='.roster .sideCar{background-image:'+inline('fleet')+'}.roster .f0 .sideCar{background-image:'+inline('golf')+'}'+cars.map(c=>skin(c,'.f'+c.sprite)).join('')+
 '.roster{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:18px 0 42px}.fleetCard{min-width:0;background:linear-gradient(140deg,#2c3944,#14191e);border:1px solid #fff2;padding:14px;border-radius:14px}.fleetCard:hover{border-color:#ff2639}.fleetCard strong{font-size:clamp(15px,1.35vw,23px)}.fleetCard small{margin:0}.artBox{display:grid;grid-template-columns:minmax(0,1fr);place-items:center;aspect-ratio:2.1;overflow:hidden;margin:6px -9px}.sideCar{width:100%;aspect-ratio:var(--ratio);background-position:center var(--offset);background-size:100% auto;background-repeat:no-repeat;filter:drop-shadow(0 6px 4px #0007)}.f0 .sideCar{transform:translateY(-18%)}.f0 .artBox{display:flex;align-items:flex-start}@media(max-width:850px){.roster{grid-template-columns:repeat(3,1fr)}}@media(max-width:560px){.roster{grid-template-columns:repeat(2,1fr);gap:9px}.fleetCard{padding:10px}.fleetCard small{font-size:12px}.fleetCard:last-child{grid-column:span 2;display:grid;grid-template-columns:1fr 1fr}.fleetCard:last-child .artBox{grid-column:2;grid-row:1/4;margin:0}}';
 return page.replace(/<a class="hero"[^]*?<\/a>/,'<div style="margin-top:24px"><em>Симулятор чип-тюнинга</em><h1 style="margin:5px 0 0">EA888 Gen 3</h1><p class="note">Выберите автомобиль. Сравните программы, проследите за работой двигателя и запустите заезд до 100 км/ч.</p></div><div class="roster">'+cards+'</div>')
 .replace('Полный симулятор тюнинга доступен для Golf GTI VII.','Для пяти автомобилей с EA888 доступны полные симуляторы.')
 .replace('</style>',()=>style+'</style>')
}
module.exports={cars,buildCar,gallery};
