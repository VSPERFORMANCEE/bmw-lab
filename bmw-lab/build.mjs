import {parts,pins,picker,viewer} from './parts.mjs'
import {notes,faq,extra} from './faq.mjs'
import fs from 'node:fs'
const read=n=>fs.readFileSync(new URL(n,import.meta.url),'utf8')
const icons={
 gasoline:'M3 21V4H14V21M1 21H16M3 11H14M14 14H16Q18 14 18 16V18Q18 21 20 21T22 18V8L18 4M19 6V10H22',
 repeat:'M20 5V11H14M4 19V13H10M20 11A8 8 0 0 0 5 7M4 13A8 8 0 0 0 19 17',
 guide:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 share:'M9 15L15 9M10 6L12 4A5 5 0 0 1 20 12L17 15M14 18L12 20A5 5 0 0 1 4 12L7 9',
 sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
 car:'M3 11L5 6Q5 5 7 5H17Q19 5 19 6L21 11V19H18V17H6V19H3ZM3 10H21M6 13H8M16 13H18M1 9L3 10M23 9L21 10',
 motor:'M6 8H16L19 11V17L16 20H9L6 17H4V10H6ZM9 4H15M12 4V8M1 10V17M21 10H23V17H21',
 expand:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
 settings:'M3 6H8M12 6H21M3 12H14M18 12H21M3 18H6M10 18H21M8 4H12V8H8ZM14 10H18V14H14ZM6 16H10V20H6Z',
 reset:'M4 5V10H9M4 10A8.5 8.5 0 1 1 5 17',
 chart:'M3 4V20H22M6 15L10 10L14 12L21 5',
 shield:'M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6ZM8 12L11 15L16 9',
 warn:'M12 3L22 20H2ZM12 9V13M12 16V16.2',
 run:'M6 4L20 12L6 20Z',pause:'M8 5V19M16 5V19',close:'M6 6L18 18M18 6L6 18',
 arrow:'M4 12H20M14 6L20 12L14 18',
 bulb:'M9 21H15M10 17Q10 15 7 12A7 7 0 1 1 17 12Q14 15 14 17Z'
}
const ic=n=>`<svg aria-hidden="true" class="i i-${n}" viewBox="0 0 24 24"><path d="${icons[n]}"/></svg>`
const hint=(n,title)=>`<button class="hint" data-hint="${n}" aria-label="Подробнее о параметре «${title}»">?</button>`
const ranges=[['boost','Наддув турбины',0,65,1],['cap','Ограничение момента',420,700,10],['advance','Момент зажигания',-4,7,1],['mix','Обогащение смеси',-4,10,1],['air','Температура воздуха',0,45,1],['low','Снижение тяги на низах',0,35,5],['pump','Доступная подача топлива',65,115,5],['pull','Заезд подряд',1,5,1],['drive','Потери до колёс',5,25,1]]
const range=([n,title,min,max,step])=>`<div class="param"><div class="row"><label for="${n}">${title}</label>${hint(n,title)}<output for="${n}" id="${n}Val"></output></div><input type="range" min="${min}" max="${max}" step="${step}" id="${n}" aria-describedby="${n}Note"><p class="note" hidden id="${n}Note">${notes[n]}</p>${['drive','pump','low','pull'].includes(n)?'<span class="subVal" id="'+n+'Live"></span>':''}</div>`
const tabs=(id,ls,label)=>`<div class="tabs" id="${id}" role="group" aria-label="${label}">${ls.map((x,i)=>`<button data-index="${i}">${x}</button>`).join('')}</div>`
const asset=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(new URL(name,import.meta.url)).toString('base64')
const priceUrl='https://vsperformance.ru/bmw/2er/f22-2014-2017/f22-m240i-340-ls/f22-2014-2017-f22-m240i-340-ls.html'
const output=new URL('../output/bmw-lab/',import.meta.url)
fs.mkdirSync(output,{recursive:true})
fs.writeFileSync(new URL('index.html',output),`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="color-scheme" content="dark light"><title>Симулятор тюнинга на примере BMW M240i — VSP</title>
<meta name="description" content="Как работает чип-тюнинг? На примере BMW M240i изучите турбомотор в разрезе, измените настройки и сравните разгон до 100 км/ч со стоком, Stage 1 и Stage 2.">
<style>/* ${read('vsp/GolosText-OFL.txt')} */ @font-face{font-family:Golos;src:url("${asset('vsp/GolosText.ttf','font/ttf')}") format("truetype");font-weight:400 900;font-display:swap}${read('style.css')}${read('vsp.css')}${read('sprint.css')}${read('loupe.css')}${read('mobile.css')}
a.priceLink{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:10px 12px;color:#fff;background:#e3000f;border-radius:8px;font-size:15px;line-height:1.25;font-weight:600;text-align:center;text-decoration:none;touch-action:manipulation}
a.priceLink:hover,a.priceLink:active{color:#fff;background:#bb000d;text-decoration:none}
a.priceLink:focus-visible{outline:3px solid #192825;outline-offset:3px}
a.priceLink svg{flex:none}
@media(max-width:355px){a.priceLink{font-size:14px;gap:6px;padding-inline:7px}}
#outcome .priceLink{margin-top:12px}
#b58Views{display:flex;gap:4px;padding:4px clamp(8px,2vw,24px)}
#b58Views button{flex:1;background:white;color:#192825;min-height:39px;border:1px solid #d5dfdc;border-radius:7px;padding:0 3px;font-weight:550;font-size:clamp(10px,2.95vw,13px)}
#b58Views button[aria-pressed=true]{color:white;background:#192825}
#b58Views button:nth-child(2)[aria-pressed=true]{background:#006892}
#b58Views button:nth-child(3)[aria-pressed=true]{background:linear-gradient(115deg,#492177,#b62241 82%)}
#b58Views button:nth-child(4)[aria-pressed=true]{background:#c60013}
#b58Note{margin:4px 14px 8px;color:#425651;text-align:center;font-size:12px}
#atlas[data-optic="2"]>img{filter:grayscale(1) sepia(1) saturate(6) hue-rotate(193deg) brightness(.6)}
#atlas[data-optic="1"]>img{filter:brightness(.7)}
#atlas:is([data-optic="1"],[data-optic="2"],[data-optic="3"]) .pin:not(:focus-visible){opacity:.14}

#options .octane button,#settings #fuel button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;height:auto;min-height:74px;padding:5px 2px;font-size:14px;font-weight:650;line-height:1.2;flex:1}
#options .octane small,#settings #fuel small{font-size:12px;font-weight:480;line-height:1.4;white-space:pre;color:inherit;font-variant-numeric:tabular-nums}
.fuelLegend{font-size:11px;line-height:1.4;font-weight:430;color:#495f59;margin-top:5px;text-align:center;width:100%}

#settings .fuel.row{flex-wrap:wrap;gap:5px}
#settings .fuel #fuel{display:flex;flex:1 0 100%;width:100%;margin-left:0}
#settings .fuelLegend{margin-top:0}
</style></head>
<body class="light">
<header><div class="wrap"><div class="identity"><a aria-label="VSP · Тюнинг" href="https://vsperformance.ru/"><img class="VSPday" src="${asset('vsp/VSP_on_light.svg','image/svg+xml')}" alt="VSP Vehicle Service & Performance"><img class="VSPnight" src="${asset('vsp/VSP_on_dark.svg','image/svg+xml')}" alt="VSP Vehicle Service & Performance"></a>
<div class="business"><a href="https://vs-performance.ru/">Сервис</a><a href="https://vsperformance.ru/">Тюнинг</a></div></div>
<nav><a class="toFaq" href="#faq">Вопросы и ответы</a><button id="share" aria-label="Поделиться">${ic('share')}<span>Поделиться</span></button><button id="theme" aria-label="Сменить тему">${ic('sun')}</button></nav>
</div></header>
<main class="wrap">
<section class="panel stage cutaway" id="stage">
<div class="stageHead"><div><h1>Симулятор тюнинга <span>на примере <b>BMW M240i</b> <em>F22</em></span></h1><p>B58 &nbsp;·&nbsp; 3.0 л &nbsp;·&nbsp; 6 цилиндров &nbsp;·&nbsp; Задний привод</p></div>
<div class="speedDial"><b id="carSpeed">0</b> км/ч</div></div>
<div class="visual"><div class="art"><div id="atlas"><img alt="Учебный продольный разрез рядного турбомотора B58" draggable="false" width="1635" height="962" src="${asset('b58.png','image/png')}">${pins}<div id="atlasTag" hidden></div></div></div>
<button id="expand" aria-label="Развернуть иллюстрацию">${ic('expand')}</button>
<div id="status"><i></i><span>Готова к старту</span></div></div>
<div id="b58Views" role="group" aria-label="Что показать в разрезе"><button>Мотор</button><button>Потоки</button><button>Тепловизор</button><button>Детонация</button></div><div id="b58Note" hidden></div>
<div id="engineScale" role="group" aria-label="Масштаб двигателя">
<button id="scaleDown" aria-label="Уменьшить двигатель">−</button><button id="scaleHome" aria-label="Показать весь двигатель">1×</button><button id="scaleUp" aria-label="Увеличить двигатель">+</button>
<span>Сведите или разведите пальцы</span></div>
${picker}
${tabs('sixProfiles',['Сток','Stage 1','Stage 2'],'Выберите вариант настройки')}
<button id="quickResult" aria-label="Показать мощность, момент и предупреждения"><b id="quickP"></b><b id="quickT"></b><b id="quickTime"></b>${ic('arrow')}</button>
<div class="runbox"><button id="run">${ic('run')}${ic('pause')}<span>Старт 0–100</span></button>
<div class="tach"><div class="ticks"></div><input aria-label="Обороты двигателя, об/мин" type="range" id="rpm" min="1000" max="7000" step="10" value="3500"></div>
<div class="rpm"><b id="rVal" data-readout>3 500</b> <small>об/мин</small></div></div>
<div id="sixTools" hidden>
<div class="sixLine"><div class="sixKey"><span><i></i>Впрыск</span><span><i></i>Горение</span><span id="sparkShift"></span></div>
<div class="sixBtns"><button id="slowSix" aria-pressed="false" title="В четыре раза медленнее">×0,25</button><button id="holdSix">${ic('pause')}<span>Стоп-кадр</span></button><button id="stepSix" title="Вперёд на 15° поворота коленвала" aria-label="Шаг на 15 градусов">+15°</button></div></div>
</div></section>
<aside class="panel outcome" id="outcome">
<div class="row"><h2><span class="desktopTitle">Что меняет чип-тюнинг?</span><span id="mobileTitle"></span></h2><button id="reset">${ic('reset')} Сброс</button></div>
${tabs('stages',['Сток','Stage 1','Stage 2'],'Выберите вариант настройки')}
<p id="desc"></p>
<div class="gains" aria-live="polite">
${['Пик мощности','Пик момента'].map((name,i)=>`<div class="gain"><div class="gainLine"><span>${name}</span><b id="gain${i}"></b></div><div class="gainValue"><strong id="total${i}"></strong> ${i?'Н·м':'л. с.'}<small>Сток · ${i?'500 Н·м':'340 л. с.'}</small></div><div class="gainBar"><i id="bar${i}"></i><b></b></div></div>`).join('')}
</div>
<a class="toSprint" href="#sprint"><span>Расчёт 0–100 км/ч</span><b id="catalogTime"></b>${ic("arrow")}</a>
<a class="priceLink" href="${priceUrl}" target="_blank" rel="noopener">Узнать стоимость тюнинга<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
<div class="tryIt"><div class="row"><h3>Измените условия</h3><button id="undoScenario" hidden>Вернуть</button></div>
<div id="scenarios" role="group" aria-label="Изменить условия">
<button aria-pressed="false">${ic('gasoline')}<span>Бензин<b>АИ-95</b></span></button>
<button aria-pressed="false">${ic('sun')}<span>Жара<b>+35 °C</b></span></button>
<button aria-pressed="false">${ic('repeat')}<span>Подряд<b>5 заездов</b></span></button></div>
<p id="scenarioResult" aria-live="polite"></p></div>
<button class="risk" data-hint="risk">${ic('shield')}${ic('warn')}<span aria-live="polite" aria-atomic="true"><span id="riskLevel" hidden></span><b id="riskTitle"></b><span id="riskInfo"></span></span>${ic('arrow')}</button>

</aside>
<section class="panel sprint" id="sprint" aria-labelledby="sprintHeading">
<div class="spHead"><div><div class="kicker">BMW M240i · 4 варианта</div><h2 id="sprintHeading">Разгон 0–100 км/ч</h2></div>
<div class="spControls"><button id="sprintReset" aria-label="Вернуть машины на старт" title="На старт">${ic('reset')}</button>
<button id="sprintPlay">${ic('run')}${ic('pause')}<span>Сравнить разгон</span></button></div></div>
<div class="spScale"><span>Профиль</span><div><b>0</b><b>25</b><b>50</b><b>75</b><b>100</b></div><span>Скорость</span><span>Время</span><span>К стоку</span></div>
<a id="battle" href="engines/Battle.html?car=526" style="display:block;text-align:center;background:#d80017;color:white;border-radius:10px;padding:12px 10px;margin:12px 0;font-weight:650;text-decoration:none">Заезд с другой машиной ↗</a>
<div id="sprintLanes"></div>
<div class="spScrub"><label for="sprintTime">Время от старта</label><input id="sprintTime" type="range" min="0" max="440" value="0" step="1"><output id="sprintClock" for="sprintTime">0,00 с</output></div>
<div class="spSummary"><span id="clientConditions"></span><b id="sprintResult"></b></div>
<p class="spNote">Сток, Stage 1 и Stage 2 — данные для BMW M240i из <a href="${priceUrl}" rel="noopener" target="_blank">каталога VSP</a>. В строке «Ваш вариант» показан расчёт для той же машины с выбранными настройками.</p>
<span role="status" id="raceNotice"></span></section>
<aside class="panel setup" id="settings">
<button class="mini" id="mini" data-hint="risk"><span id="miniP"></span><span id="miniT"></span><span id="miniTime"></span><span id="miniR"></span></button>
<div class="row"><h2>${ic('settings')}Настройки двигателя${hint("ecu","ЭБУ")}</h2></div>

${tabs('setupProfiles',['Сток','Stage 1','Stage 2'],'Базовая настройка двигателя')}
<div class="tuneLead"><button id="restoreProfile"></button><a href="#sprint" id="tuneTime"></a></div>
<button class="zones" data-hint="risk"><i></i>Внимание<i></i>Высокий риск <span>На шкалах</span></button>
<div class="parameters">${ranges.slice(0,4).map(range).join('')}</div>
<details id="conditions" open><summary>Бензин, погода и доработки</summary><div class="conditions">
<div class="fuel row">Бензин${hint('fuel','Бензин')}${tabs('fuel',['АИ-95','АИ-98','АИ-100'],'Октановое число')}<div class="fuelLegend">Расчёт для тех же настроек · мощность и 0–100 км/ч</div></div>
${range(ranges[4])}
<div><div class="kit row"><label for="kit">Доработанный выпуск</label>${hint('kit','Выпуск')}<input type="checkbox" id="kit" role="switch"></div></div>
<div><div class="kit row"><label for="cool">Усиленное охлаждение</label>${hint('cool','Охлаждение')}<input type="checkbox" id="cool" role="switch"></div></div></div></details>
<details id="more"><summary>Тяга, подача топлива и заезды</summary><div>${ranges.slice(5).map(range).join('')}</div></details>
<button id="tuneStatus" data-hint="risk">${ic("shield")}${ic("warn")}<span></span>${ic("arrow")}</button>
</aside>
<section class="panel chart" id="graph">
<div id="labCase" hidden>
<div class="row"><b id="caseName"></b><button id="backFAQ">К вопросу ↓</button></div>
<p id="lesson"></p><b id="caseRead"></b><div class="compareCase"><button id="optA"></button><button id="optB"></button></div><button id="caseAction"></button></div>
<div class="row"><h2>${ic('chart')}Мощность и момент${hint("plot","График")}</h2><label class="compare"><input id="compare" type="checkbox" checked> <span>Сравнить со стоком</span></label></div>
<div class="metrics">${['Мощность','Момент'].map((name,i)=>`<div><div class="metricTitle">${name}<span> · пик</span></div><strong id="peak${i}"></strong> <small>${i?'Н·м':'л. с.'}</small><b class="delta" id="delta${i}"></b></div>`).join('')}</div>
<div class="plot"><svg id="plot" role="img" aria-label="Кривые мощности и крутящего момента по оборотам"></svg></div>
<div class="read"><span id="at"></span><b id="atP"></b><b id="atT"></b><span id="ref">Сток</span></div>
<div class="dataNote"><span id="plotTip">Ведите пальцем по графику</span><button id="pin">Запомнить кривые</button></div>
</section>
<section class="panel explain"><div class="where" role="group" aria-label="Сравнить тягу при разных оборотах">${['Низкие обороты','Обгон','Высокие обороты'].map((n,i)=>`<button data-speed="${[1800,3500,5800][i]}">${n}<b>${['1 800','3 500','5 800'][i]} об/мин</b></button>`).join('')}</div>
<h2>${ic('bulb')}Что происходит при <span id="whyRPM"></span></h2>
<p id="roadFeel"></p><div class="telemetry">${[['Впуск','chargeTemp'],['Коррекция искры','retard'],['Запрос топлива','pump'],['На колёсах','drive']].map(([title,k])=>`<button data-hint="${k}"><span>${title} <i>?</i></span><strong id="${k}Metric"></strong></button>`).join('')}</div>
<p id="why"></p>
</section>
<section class="panel experiments" id="faq"><h2>${ic('guide')}Вопросы и ответы</h2>

<div id="questions">${faq}</div>
</section>
<footer><strong><b>V</b>нимание. <b>S</b>ервис. <b>P</b>рофессионализм.</strong>Результаты зависят от автомобиля и условий.</footer>
</main>
<nav id="mobileNav" aria-label="Разделы симулятора">${[['stage','motor','Мотор'],['sprint','car','Разгон'],['settings','settings','Настройки'],['graph','chart','График'],['faq','guide','Вопросы']].map(([id,icon,label])=>`<button data-section="${id}" aria-controls="${id}">${ic(icon)}${label}</button>`).join('')}</nav>
<dialog id="helper" aria-labelledby="modalName"><div class="row"><h2 id="modalName"></h2><button aria-label="Закрыть" id="close">${ic('close')}</button></div><div id="copy"></div></dialog>
${viewer}<div id="notice" role="status" hidden></div>
<script>const Parts=${JSON.stringify(parts)};const ExtraHelp=${JSON.stringify(extra)};${read('model.js')}${read('closeups.js')}${read('loupe.js')}${read('workshop.js')}${read('mechanics.js')}${read('inline-six.js')}${read('sprint.js')};${read('mobile.js')};${read('live.js')}</script></body></html>`)

