// The same catalogue filters are used on the landing page and in the motor view.
function mountFinder(root,cars,current,detail=null){
 const labPicker=!!root.closest('#labDialog');
 const input=root.querySelector('input'),grid=root.querySelector('.matches'),status=root.querySelector('.found');
 const make=root.querySelector('.brandChoice'),empty=root.querySelector('.noCars');
 const clean=t=>t.toLowerCase().replace(/š/g,'s').replace(/ё/g,'е').replace(/[,]/g,'.').replace(/[·–+/-]/g,' ').replace(/\s+/g,' ').trim();
 const names={BMW:'бмв',Mercedes:'мерседес мерс benz бенц','Land Rover':'ленд ровер лэнд ровер',Toyota:'тойота',Ford:'форд',Volvo:'вольво',Hyundai:'хендай хундай',Kia:'киа кия',Lexus:'лексус',Nissan:'ниссан',Jaguar:'ягуар',Mazda:'мазда',Haval:'хавал хавейл',Geely:'джили',Chery:'чери',Renault:'рено',Mitsubishi:'митсубиси мицубиси',Jeep:'джип',Opel:'опель',Tank:'танк',MINI:'мини',Ferrari:'феррари',Lamborghini:'ламборгини',Volkswagen:'vw фольксваген',SEAT:'сеат',Audi:'ауди',Porsche:'порше порш','Škoda':'шкода'};
 const ru={A1:'а1',A3:'а3',A4:'а4',A5:'а5',A6:'а6',A7:'а7',Golf:'гольф',Tiguan:'тигуан',Passat:'пассат',Octavia:'октавия',Superb:'суперб',Kodiaq:'кодиак кодьяк',Karoq:'карок',Jetta:'джетта',Macan:'макан',Touareg:'туарег',Leon:'леон',Arteon:'артеон','Atlas-Teramont':'атлас терамонт',Polo:'поло',Beetle:'жук битл',Scirocco:'сирокко',Touran:'туран',Sharan:'шаран',Lamando:'ламандо','T-Roc':'т рок'};
 const alias={VII:'7',VI:'6',VIII:'8',III:'3',II:'2',I:'1'};
 const rows=cars.map(c=>({c,text:clean([c.brand,names[c.brand],c.name,ru[c.name.split(' ')[0]],c.gen,alias[c.gen],c.years,c.listed,c.values[0][0],c.engine,c.diesel?'дизель diesel':'бензин petrol',c.rig,c.name.replace(/^RS/,'рс').replace(/^Q/,'ку').replace(/^A/,'а').replace(/^S/,'с'),c.turbo,c.cycle,c.hybrid?'гибрид hybrid':''].join(' '))}));
 const [fuel,rig,stage]=root.querySelectorAll('.engineFilters select:not(.brandChoice)');
 const params=new URLSearchParams(location.search);
 let chosen=current;
 if(make&&!current)make.value=[...make.options].find(o=>clean(o.value)===clean(params.get('brand')||''))?.value||'';
 if(!current){input.value=params.get('q')||'';fuel.value=params.get('fuel')||'';rig.value=params.get('rig')||'';stage.value=params.get('stage')||''}
 function show(){
  const brand=make?.value||'';
  const words=clean(input.value).replace(/(^|\s)([махсевк])(?=\s*\d)/g,(_,space,s)=>space+'maxcebk'['махсевк'.indexOf(s)]).replace(/\b(rs|sq|q|a|s|r|m|x) (?=\d)/g,'$1').split(' ').filter(Boolean);
  let group=new Map(),count=0;
  const bodyType=detail?.select.value;
  for(const {c,text} of rows){
   if(bodyType&&detail.match(c)!==bodyType)continue;
   if(stage.value&&!(c.stages||(c.only1?['Stage 1']:['Stage 1','Stage 2'])).includes(stage.value))continue;
   if(brand&&brand!==c.brand||fuel.value&&fuel.value!==(c.diesel?'diesel':'petrol')||rig.value&&rig.value!==c.rig)continue;
   const [start,end]=(c.years.match(/\d{4}/g)||[]).map(Number);
   if(!words.every(w=>/^20\d\d$/.test(w)?+w>=start&&+w<=(end||new Date().getFullYear()):text.includes(w)||text.replaceAll(' ','').includes(w)))continue;
   count++;
   const key=c.brand+' '+c.name;
   if(!group.has(key))group.set(key,[]);
   group.get(key).push(c)
  }
  grid.scrollTop=0;
  if(!current&&!labPicker&&location.protocol.startsWith('http')){
   const url=new URL(location.href);
   for(const [key,val] of [['brand',brand],['q',input.value],['rig',rig.value],['fuel',fuel.value],['stage',stage.value]])if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
   if(url.href!==location.href)history.replaceState(null,'',url);
  }
  status.textContent='Моделей '+group.size+' · Версий '+count;
  empty.hidden=!!count;
  const list=[...group.values()].sort((a,b)=>a[0].brand.localeCompare(b[0].brand)||a[0].name.localeCompare(b[0].name));
  if(words.length){
   const exact=c=>words.includes(clean(c.name))||clean(c.name)===words.join(' ');
   list.sort((a,b)=>Number(exact(b[0]))-Number(exact(a[0])));
  }
  const card=c=>'<a class="version" href="'+c.slug+'.html" '+(chosen?.id===c.id?'aria-current="page"':'')+'><span><b>'+(c.gen?c.gen+' · ':'')+c.years+'</b><small>'+c.engine+' · '+c.rig+(c.only1?' · до Stage 1':c.stages?' · Stage '+c.stages.slice(1).map(s=>s.slice(6)).join(' / '):'')+(c.listed?' · в названии '+c.listed+' л. с.':'')+(c.estimated?' · разгон ≈':'')+'</small></span><strong>'+c.values.map(r=>r[0]).join(' → ')+'</strong></a>';
  grid.innerHTML=list.map(group=>{
   const c=group[0],hps=group.map(x=>x.values[0][0]),lo=Math.min(...hps),hi=Math.max(...hps);
   const img='<div class="carArt"><img loading="lazy" decoding="async" src="cars/'+c.photo+'.webp" alt=""></div>';
   const label='<span class="carName"><small>'+c.brand+'</small><b>'+c.name+'</b><small>'+lo+(hi===lo?'':'–'+hi)+' л. с.</small></span>';
   const body=img+label+'<i>'+(group.length>1?group.length+' ↓':'↗')+'</i>';
   if(group.length===1&&!current&&!c.listed&&!input.value)return '<a class="modelTile" href="'+c.slug+'.html">'+body+'</a>';
   const open=list.length===1||current&&group.some(x=>x.id===chosen.id);
   return '<details class="modelTile" '+(open?'open':'')+'><summary>'+body+'</summary><div class="variants"><small>Сток → доступные программы · л. с.</small>'+group.sort((a,b)=>a.years.localeCompare(b.years)||a.values[0][0]-b.values[0][0]).map(card).join('')+'</div></details>'
  }).join('');
 }
 function reset(c){chosen=c?.id?c:current;input.value='';if(make)make.value='';stage.value=fuel.value=rig.value='';show()}
 if(make)make.onchange=show;
 if(detail)detail.select.onchange=show;
 stage.onchange=fuel.onchange=rig.onchange=input.oninput=show;empty.querySelector('button').onclick=()=>{if(detail)detail.select.value='';reset()};
 grid.addEventListener('click',e=>{
  const head=e.target.closest('summary');
  if(!head||head.parentNode.open)return;
  requestAnimationFrame(()=>{
   const bounds=head.getBoundingClientRect();
   if(current||labPicker){grid.scrollTop+=bounds.top-grid.getBoundingClientRect().top}
   else if(bounds.top<0||bounds.bottom>innerHeight-158)head.scrollIntoView({block:'start'})
  })
 });
 grid.addEventListener('toggle',e=>{
  if(!e.target.open||!grid.contains(e.target))return;
  for(const d of grid.querySelectorAll('details[open]'))if(d!==e.target)d.open=false
 },true);
 show();
 return reset
}
