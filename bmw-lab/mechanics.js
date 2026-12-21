function mountExplorer({id,all,write,compute,prefers,schedule,context}){
 const dialog=id('detail'), atlas=id('atlas'), image=atlas.querySelector('img'), tag=id('atlasTag');
 const {sin,cos,PI,sqrt,abs,max,min}=Math, tau=2*PI;
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const url=n=>n[0]==='#'||n==='none'?n:'url(#m'+n+')';
 const path=(d,c='chrome',border='#161b1f',w=1)=>'<path d="'+d+'" fill="'+url(c)+'" stroke="'+url(border)+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,c='chrome',r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+url(c)+'"/>';
 const disk=(x,y,r,c='edge',border='#131618',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+url(c)+'" stroke="'+url(border)+'" stroke-width="'+w+'"/>';
 const group=(tr,s)=>'<g transform="'+tr+'">'+s+'</g>', at=(x,y,s)=>group('translate('+x+' '+y+')',s);
 const spin=(n,svg)=>rep(n,i=>group('rotate('+360*i/n+')',svg));
 const live=(name,svg)=>'<g data-m="'+name+'">'+svg+'</g>';
 const grad=(name,str,a=0,b=1)=>'<linearGradient id="m'+name+'" x2="'+a+'" y2="'+b+'">'+str.split(' ').map((c,i,arr)=>'<stop offset="'+i/(arr.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 const defs='<defs>'+grad('chrome','202526 7c8486 dbe0e1 ffffff 9da5a6 84898a 444848 1c2123 828889')+
 grad('brass','4e2c1a b4713e ffc699 8a4c26 30190b 8d6951')+
 grad('shaft','0e1011 42494a 939b9e e5e9e9 ffffff bbc1c3 92999c 676e71 363f43 121616 72797b',1,0)+
 grad('edge','121719 9fa6a9 fbfdfc 888f90 41464a 141619 848b90 f7f7f7 656b70 24292a',.67,.85)+
 grad('block','525a5c 919b9e 4e595e 798489 303638 747b7c',.85,.45)+
 grad('cavity','080a0b 2b3033 101618 333a3c 0a0c0d',1,0)+
 grad('copper','422011 92421e f69b4d 9b491f 421b0e 6b301b',1,0)+
 grad('vane','222526 9ba3a5 f1f4f3 565d62 151a1c',.88,.15)+
 grad('temp','ff8040 eca363 7cd6e3 37a0d7',1,0)+
 '<radialGradient id="mflame" cy="0" r=".95"><stop stop-color="#fff"/><stop offset=".19" stop-color="#fff5c3"/><stop offset=".47" stop-color="#f8a144"/><stop offset="1" stop-color="#e34a05" stop-opacity=".12"/></radialGradient><radialGradient id="mflash"><stop stop-color="white"/><stop offset=".18" stop-color="#dbf9ff"/><stop offset="1" stop-color="#488dff" stop-opacity="0"/></radialGradient></defs>';
 const bolt=(x,y,r=6)=>at(x,y,disk(0,0,r+1,'#111719','#7d8587')+disk(0,0,r,'edge')+group('scale('+r/10+')',path('M-6 0L-3 -5H3L6 0L3 5H-3Z','#0a0c0d','#b0b6b7',.5)));
 const band=(x,y,angle=0)=>at(x,y,group('rotate('+angle+')',rect(-10,-34,20,68,'chrome',4)+rect(-5,-33,10,66,'#232a2c')+bolt(0,-27,4)+bolt(0,27,4)));
 function pipe(d,c,n,w=43){
 return path(d,'none','#0c1012',w+18)+path(d,'none','edge',w+14)+path(d,'none','#12191b',w+5)+path(d,'none',c,w)+path(d,'none','#1a1e20',w-4)+live(n,'<path d="'+d+'" fill="none" stroke="'+url(c)+'" stroke-width="'+w*.20+'" stroke-dasharray="14 22" stroke-linecap="round"/>')
 }
 const hub=r=>disk(0,0,r,'edge')+disk(0,0,r*.78,'#313b40','#202324')+spin(6,bolt(0,r*.59,r*.095))+bolt(0,0,r*.32);
 const casing=(r,hot)=>disk(0,0,r+3,'#151616')+disk(0,0,r,hot?'brass':'edge')+disk(0,0,r-7,'block')+disk(0,0,r-14,'#1b2022')+disk(0,0,r-19,'none',hot?'#ff8b38':'#4cc0f1',4)+spin(12,bolt(0,r-8,4.7));
 function impeller(hot){
 const center=hot?306:232;
 const blades=spin(11,path('M-9 -16Q-47 -40 -18 -99Q-2 -86 9 -67Q-19 -46 7 -12Z','vane','#0f1315',.7)+path('M-9 -16Q-47 -40 -18 -99Q-24 -47 -9 -16Z',hot?'brass':'edge','none')+path('M-3 -25Q-26 -45 9 -67','none','#f8fafc',1.3));
 return (hot?pipe('M42 63H171Q304 63 306 126','#ff8a36','flow',42)+band(58,63)+band(147,63):pipe('M233 128Q245 56 333 56H494','#56c3ef','flow',44)+band(395,56)+band(476,56))+
 at(center,167,casing(129,hot)+disk(0,0,103,'cavity','edge',7)+live('rotor',blades)+disk(0,0,23,'edge')+bolt(0,0,14))+
 at(center,167,live('pulse',disk(0,0,96,'none',hot?'#ffaa57':'#9fe7ff',2.5)));
 }
 function mechanism(k){
 const cold='#58c5f8',hot='#fe8738';
 if(k==='turbo'||k==='out')return impeller(k==='out');
 if(k==='gate')return pipe('M29 240H510',hot,'flow')+pipe('M70 239Q70 110 162 110H383Q470 110 470 239','#a75c36','bypass',32)+band(42,240)+band(496,240)+
 at(271,240,casing(69,true)+live('rotor',group('scale(.45)',spin(11,path('M0 0Q-48 -43 -21 -100L4 -74Q-12 -36 8 -1Z','edge'))))+bolt(0,0,14))+
 rect(192,24,160,40,'chrome',6)+rect(208,18,124,39,'block',4)+rep(9,i=>rect(218+i*12,18,5,39,'shaft'))+rect(265,57,14,55,'shaft')+
 at(272,110,live('flap',rect(-4,-19,8,38,'edge',2))+bolt(0,0,6));
 if(k==='duct')return pipe('M32 218H152Q211 218 247 165T349 110H505',cold,'flow',70)+[57,96,411,474].map((x,i)=>at(x,i<2?218:110,group('scale(1 1.48)',band(0,0)))).join('')+rep(7,i=>at(290+i*11,119-i*2.7,group('rotate('+(-34+i*5)+')',rect(-3,-43,6,9,'chrome')+rect(-3,34,6,9,'chrome'))));
 if(k==='cooler')return pipe('M24 161H512','#67bad8','stream',54)+band(47,161)+band(492,161)+
 rect(80,40,380,242,'edge',9)+rect(88,48,364,226,'cavity',5)+rep(45,i=>rect(95+i*8,55,4,210,'shaft'))+
 rep(6,i=>rect(91,61+i*34,358,19,'#162025',3)+rect(100,65+i*34,340,11,'temp',4))+
 live('flow',rep(6,i=>'<path d="M104 '+(71+i*34)+'h333" stroke="#fff" stroke-dasharray="9 27" opacity=".85" stroke-width="3"/>'))+
 pipe('M140 25V284H397V25','#5fbfe8','water',10)+[91,449].map(x=>bolt(x,51)+bolt(x,270)).join('');
 if(k==='rail')return rect(42,48,456,34,'chrome',6)+rect(29,43,23,44,'chrome',4)+rect(481,43,23,44,'chrome',4)+
 rep(6,i=>at(77+77*i,80,rect(-8,0,16,76,'shaft')+rect(-16,-9,32,28,'chrome',3)+rect(-21,62,42,37,'shaft',5)+rect(-14,95,28,30,'shaft')+rect(-6,123,12,16,'shaft')+
 live('jet'+i,rep(6,j=>path('M0 139L'+(j*10-25)+' 211','none','#9adfff',1.8)))));
 if(k==='inject')return rect(198,20,144,74,'shaft',9)+rep(11,i=>rect(198,27+i*5,144,2,'#262b2c'))+
 path('M201 91H339V140L291 192H249L201 140Z','shaft')+path('M221 39H319V134L276 178V192H264V178L221 134Z','#0b161b')+
 rect(229,52,82,69,'copper')+rep(14,i=>rect(229,53+i*4.8,82,2,'#662700'))+live('needle',rect(260,34,20,126,'shaft')+path('M260 156H280L270 189Z','edge'))+
 live('mist',rep(32,i=>'<path d="M270 191L'+(177+i*6)+' 312" stroke="#c3eeff" stroke-width="1.7" stroke-dasharray="'+(i%4+1)+' '+(5+i%6)+'"/>'));
 if(k==='cam'||k==='valve')return valves(k==='cam');
 if(k==='spark')return rect(237,9,66,119,'shaft',9)+rep(6,i=>rect(228,17+i*10,84,8,'chrome',4))+
 path('M217 85H322L334 105L321 119H215L207 104Z','shaft')+rect(234,117,72,48,'shaft')+rep(8,i=>rect(232,119+6*i,76,3,'chrome'))+
 rect(261,161,18,24,'shaft')+path('M294 164V211H267V201H284V164Z','edge')+
 live('flash',disk(270,193,78,'flash','none')+path('M269 181L276 188L262 196L271 201','none','#fff',3))+
 live('burn',disk(270,219,88,'flame','none'));
 if(['piston','rod','crank','case'].includes(k))return cylinders(k);
 if(k==='belt')return path('M125.9 74.8L388.8 41.5A65 65 0 0 1 423.4 165.4L181.2 273A104 104 0 1 1 125.9 74.8Z','none','#060807',15)+live('rubber','<path d="M125.9 74.8L388.8 41.5A65 65 0 0 1 423.4 165.4L181.2 273A104 104 0 1 1 125.9 74.8Z" stroke="#757a7e" stroke-width="3" stroke-dasharray="6 10" fill="none"/>')+
 at(139,178,live('pulley',hub(104)))+at(397,106,live('small',hub(65)));
 if(k==='alternator')return at(270,160,disk(0,0,146,'edge')+disk(0,0,132,'cavity')+spin(24,rect(-10,-130,20,37,'copper',6)+rep(5,i=>rect(-9,-125+5*i,18,1,'#4e190b')))+live('rotor',disk(0,0,90,'block')+spin(10,path('M-11 -52L-17 -88H14L8 -52Z','vane'))+hub(51))+spin(12,bolt(0,139,5)));
 if(k==='oil')return path('M38 226H490L454 303H75Z','block')+path('M56 243H474L445 292H86Z','#885123')+rect(61,242,408,6,'brass')+
 pipe('M121 271V133Q121 69 192 69H308M393 156V273','#ebb04a','flow',19)+
 at(127,153,disk(0,0,60,'edge')+disk(0,0,52,'cavity')+live('rotor',spin(12,rect(-6,-47,12,23,'edge'))+hub(36)))+
 at(393,97,disk(0,0,88,'block')+disk(0,0,72,'#e69833')+live('pulley',hub(65)));
 }
function valves(single){
 return (single?[270]:[175,365]).map((x,i)=>at(x,0,
 rect(-83,184,166,45,'block',4)+rect(-46,186,92,42,'cavity')+
 rect(-28,140,56,46,'shaft')+
 live('spring'+i,rep(9,j=>group('translate(0 '+(99+5*j)+') rotate(5)',rect(-26,0,52,5,'chrome',2))))+
 live('stem'+i,rect(-7,91,14,127,'shaft')+rect(-44,88,88,9,'chrome',4)+path('M-7 198Q-8 218 -36 222V229H36V222Q8 218 7 198Z','shaft'))+
 at(0,55,live('cam'+i,path('M-29.19 15.4A33 33 0 1 1 29.19 15.4L10.61 50.6A12 12 0 0 1 -10.61 50.6Z','edge')+disk(0,0,24,'block')+bolt(0,0,15)))+
 live('valveFlow'+i,rep(6,j=>'<path d="M'+(-37+15*j)+' 243l'+(j-2.5)*9+' 57" fill="none" stroke="'+(i?'#fb9647':'#6dcaff')+'" stroke-dasharray="9 10" stroke-width="3"/>'))
 )).join('')
}
function pistonModule(i,w){
 const core=rect(-52,33,104,197,'cavity')+rect(-55,21,110,15,'block')+rect(-62,20,12,206,'shaft')+rect(50,20,12,206,'shaft')+
 rep(4,j=>rect(-62,32+j*42,5,8,'chrome')+rect(57,32+j*42,5,8,'chrome'))+
 live('comb'+i,rect(-49,36,98,124,'flame'))+
 at(0,242,live('web'+i,disk(0,0,49,'#272b2c','edge',4)+path('M-10 -38Q0 -53 10 -38L16 9L40 19Q0 66 -40 19L-16 9Z','edge')+bolt(0,0,13)+bolt(-13,26,6)+bolt(13,26,6)))+
 live('con'+i,path('M-12 0H12L9 88L18 112H-18L-9 88Z','shaft')+rect(-5,17,10,76,'cavity',4)+disk(0,110,19,'edge')+bolt(0,110,13))+
 live('crown'+i,path('M-49 -26H49V31H26Q0 15 -26 31H-49Z','shaft','#110d08')+
 rep(3,j=>rect(-49,-21+j*6,98,4,'#101212')+rect(-49,-21+j*6,98,2,'chrome'))+disk(0,8,16,'block')+bolt(0,8,11));
 return group('scale('+w+' 1)',core)
}
function cylinders(k){
 if(k==='crank')return rect(39,233,462,17,'chrome')+rep(6,i=>at(77+77*i,0,pistonModule(i,.6)));
 if(k==='case')return rect(119,28,301,223,'block',14)+pipe('M82 282H173V52H362V282H455','#51bdff','water',27)+at(270,0,pistonModule(0,1.04));
 return at(270,0,group('scale(1.43 1)',pistonModule(0,1)))+rep(7,i=>rect(151,47+i*24,33,8,'chrome')+rect(356,47+i*24,33,8,'chrome'))
}
let selected=-1,phase=.06,frame=0,last=0,stopped=true,speed=1,nodes={},focusIndex=0,holdUntil=0;
let workshop=null,attempted=false;
const canvas=id('workshop'),angle=id('viewAngle');
function setupView(k,title){
 if(!attempted){
  attempted=true;
  try{workshop=createWorkshop(canvas)}catch(error){console.warn(error)}
 }
 try{workshop?.open(k)}catch(error){console.warn(error);workshop=null}
 canvas.setAttribute('aria-label',title+' в разрезе');
 write('schemeView',workshop?'3D-анимация':'Анимация');
 write('overview',workshop?'Общий вид':'К схеме')
}
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();workshop=null;if(dialog.open)lens.show('')
});
canvas.addEventListener('webglcontextrestored',()=>{attempted=false});
angle.oninput=()=>{
 const degrees=+angle.value;write('straight',(degrees>0?'+':'')+degrees+'°');
 angle.style.setProperty('--pos',(degrees+32)*100/64+'%');workshop?.turn(degrees);
 lens.syncMarks()
};
id('straight').onclick=()=>{angle.value=0;angle.oninput()};
function step(t){
 const {s,r}=context(),p=compute(s,r),k=Parts[selected][0],a=t*tau;
 const response=InlineSix.charge(s,p,compute(Model.presets[0],r));
 if(workshop&&!lens.photo)workshop.draw(t,s,p,response);
 const move=(n,tr)=>{const el=nodes[n];if(el)el.setAttribute('transform',tr)};
 const fade=(n,x)=>{const el=nodes[n];if(el)el.setAttribute('opacity',max(0,min(1,x)))};
 const turn=(n,angle)=>move(n,'rotate('+angle+')');
 const slide=(n,x,y)=>move(n,'translate('+x+' '+y+')');
 const progress=(n,v)=>{if(nodes[n])nodes[n].setAttribute('stroke-dashoffset',v)};
 const bump=(u,w=.10)=>max(0,1-abs(t-u)/w);
 const spins=k==='oil'?2:3;
 turn('rotor',360*t*spins);turn('pulley',k==='belt'?1800*t:720*t);turn('small',2880*t);
 progress('flow',-360*t);progress('water',-252*t);progress('stream',-216*t);
 progress('rubber',-t*3264);progress('bypass',-t*360);
 const gate=.5-.5*cos(a);
 turn('flap',85*gate);fade('bypass',.08+.92*gate);
 move('pulse','scale('+(k==='out'?1-.8*t:.2+.8*t)+')');fade('pulse',sin(PI*t)*.65);
 progress('mist',-t*72);const jet=min(1,bump(.35,.14+.14*response.fuel)*4);
 slide('needle',0,-14*jet);fade('mist',jet*(.44+.56*response.fuel));
 [0,4,2,5,1,3].forEach((c,i)=>fade('jet'+c,min(1,4*max(0,1-abs(t-(i+.5)/6)*13))));
 for(let i=0;i<2;i++){
 // The radial support of a cam with an offset nose determines follower travel.
 const angle=a-(k==='cam'?PI:(i?1.75:.25)*PI);
 const lift=max(0,45*cos(angle)-21);
 if(k==='valve'||k==='cam'&&!i)lens.lift(k,i,lift);
 turn('cam'+i,angle*180/PI);slide('stem'+i,0,lift);
 move('spring'+i,'translate(0 '+(144*lift/45)+') scale(1 '+(1-lift/45)+')');
 fade('valveFlow'+i,lift/24);progress('valveFlow'+i,(i?1:-1)*t*266);
 }
 const ignition=(350-s.advance+p.knock)/720;
 fade('flash',bump(ignition,.043));const burn=max(0,min(1,(t-ignition)*6.5));
 move('burn','translate(270 219) scale('+burn+') translate(-270 -219)');fade('burn',bump(ignition+.16,.17)*(.45+.55*response.work));
 for(let i=0;i<(k==='crank'?6:1);i++){
 const local=(t+[0,2,4,1,5,3][i]/6)%1,theta=local*tau*2;
 const dx=40*sin(theta),dy=sqrt(110**2-dx**2),y=242-40*cos(theta)-dy;
 lens.track(k,i,y,dx,dy);
 turn('web'+i,theta*180/PI);slide('crown'+i,0,y-8);
 move('con'+i,'translate(0 '+y+') rotate('+(-Math.asin(dx/110)*180/PI)+')');
 move('comb'+i,'translate(0 36) scale(1 '+((y-70)/124)+') translate(0 -36)');
 fade('comb'+i,max(0,1-abs(local-.60)/.112)*(.40+.60*response.work));
 }
 id('seek').value=Math.round(t*1000);id('seek').style.setProperty('--pos',t*100+'%')
}
function tick(now){
 frame=0;if(!dialog.open||stopped||document.hidden||lens.photo)return;
 if(now<holdUntil){last=0;frame=requestAnimationFrame(tick);return}
 if(workshop&&last&&now-last<15){frame=requestAnimationFrame(tick);return}
 const dt=last?min(.065,(now-last)/1000):0;last=now;
 const {r,s}=context(),k=Parts[selected][0],load=compute(s,r).flow;
 const rate=k==='belt'?.39+r/16000:['turbo','duct','out','cooler','gate'].includes(k)?(.51+.86*load+.22*s.boost/46):(.6+r/7800);
 phase=(phase+dt*speed*rate/3.45)%1;step(phase);frame=requestAnimationFrame(tick)
}
function play(go){
 stopped=!go;last=0;holdUntil=0;write('toggleDemo',go?'Пауза':'Запустить');
 if(frame)cancelAnimationFrame(frame);frame=0;
 if(go&&dialog.open&&!document.hidden)frame=requestAnimationFrame(tick)
}
const lens=mountLens({id,all,write,image,view:()=>workshop,seekTo(t){
 if(!workshop||prefers.matches)play(false);
 phase=t;step(t);
 if(!stopped)holdUntil=performance.now()+1050
}});
function refresh(){
 const {s,r}=context(),link=Parts[selected][6],p=compute(s,r);
 const field=id(link),slider=id('linked'),toggle=field.type==='checkbox';
 slider.min=toggle?0:field.min;slider.max=toggle?1:field.max;slider.step=toggle?1:field.step;
 slider.value=toggle?Number(field.checked):field.value;
 slider.style.setProperty('--pos',(slider.value-slider.min)*100/(slider.max-slider.min)+'%');
 const label=link==='rpm'?'Обороты двигателя':document.querySelector('label[for="'+link+'"]').textContent;
 write('linkName',label);const val=toggle?(field.checked?'Вкл.':'Выкл.'):link==='rpm'?r+' об/мин':id(link+'Val').textContent;
 write('linkValue',val);slider.setAttribute('aria-valuetext',val);
 const info={pull:'Температура впуска ≈ '+Math.round(p.heat)+' °C',pump:'Запрос топлива — '+Math.round(p.utilization*100)+' % подачи',advance:'Коррекция зажигания — '+p.knock.toFixed(1).replace('.',',')+'°',low:'При 1 800 об/мин — '+Math.round(compute(s,1800).torque)+' Н·м'};
 write('effect',(info[link]||'При '+r+' об/мин — '+Math.round(p.torque)+' Н·м')+' · '+Math.round(p.power)+' л. с. при '+r+' об/мин');
 if(!info[link])write('effect',Math.round(p.torque)+' Н·м и '+Math.round(p.power)+' л. с. при '+r+' об/мин');
 step(phase)
}
function openPart(i){
 selected=(i+Parts.length)%Parts.length;id('partLink').hidden=true;write('copyPart','Ссылка на узел');
 const [k,x,y,title,how,why,key,caption]=Parts[selected];
 write('partIndex','BMW B58  /  Узел '+(selected+1)+' из '+Parts.length);write('partName',title);write('principle',how);write('relation',why);write('demoLabel',caption+' · Схема');
 id('viewport').innerHTML='<svg role="img" aria-label="'+caption+'" viewBox="0 0 540 320">'+defs+mechanism(k)+'</svg>';
 nodes=Object.fromEntries(all('#viewport [data-m]').map(n=>[n.dataset.m,n]));
 phase=({spark:.48,inject:.31,rail:.09,rod:.58,piston:.55,crank:.6,gate:.25,cam:.37,valve:.11})[k]??.22;
 if(!dialog.open){speed=1;write('slow','1×');dialog.showModal()}
 setupView(k,title);lens.open(Parts[selected]);refresh();play(!prefers.matches);dialog.scrollTop=0;id('choosePart').value=''
}
const find=k=>Parts.findIndex(p=>p[0]===k);
id('linked').oninput=e=>{
 const el=id(Parts[selected][6]);
 if(el.type==='checkbox'){el.checked=+e.target.value===1;el.dispatchEvent(new Event('change'))}
 else{el.value=e.target.value;el.dispatchEvent(new Event('input'))}
 refresh()
};
id('toggleDemo').onclick=()=>play(stopped);
id('slow').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;write('slow',String(speed).replace('.',',')+'×')};
id('seek').oninput=e=>{play(false);phase=+e.target.value/1000;step(phase)};
id('nextPart').onclick=()=>openPart(selected+1);id('prevPart').onclick=()=>openPart(selected-1);
id('leave').onclick=()=>dialog.close();id('backPart').onclick=()=>{dialog.close()};
lens.resume=()=>{if(!stopped)play(true);else if(selected>=0)step(phase)};
dialog.onclose=()=>{play(false);lens.clear();clear();schedule()};
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
document.addEventListener('visibilitychange',()=>{if(dialog.open&&!stopped)play(true)});
prefers.addEventListener('change',()=>{if(prefers.matches&&dialog.open)play(false)});
// The whole image is clickable. Repeat the valve, plug and crank targets along the six bores.
function hit(e){
 const b=image.getBoundingClientRect(),x=(e.clientX-b.left)*1635/b.width,y=(e.clientY-b.top)*962/b.height;
 if(e.target.closest('.pin'))return find(e.target.closest('.pin').dataset.part);
 if(y>804&&x>190&&x<1340)return find('oil');
 if(x>1280){
 if(y<240)return find('duct');
 if(y>600)return find('out');
 if(x<1410&&y>430)return find('gate');
 return find('turbo')
 }
 if(x<320)return find(y>382&&y<620&&x>144?'alternator':'belt');
 if(y<114)return find('cooler');
 if(y<192)return find('rail');
 const near=Math.abs(x-(417+149*Math.round((x-417)/149)));
 if(y<305)return find(near<28&&y<258?'inject':'cam');
 if(y<403)return find(near<20?'spark':'valve');
 if(x>1228||x<346||near>64&&y<620)return find('case');
 
 const idx=Math.max(0,Math.min(5,Math.round((x-417)/149)));
 const part=atlas.poses?.[idx],top=part?.top??[405,500,451,451,500,405][idx];
 if(part&&y<top)return find(part.phase<245?'inject':'spark');
 return find(y<top+88?'piston':y>(part?part.y-39:622)?'crank':'rod')
}
const pins=all('.pin');
function clear(){tag.hidden=true;for(const p of pins)p.classList.remove('active');write('hoverPart','Нажмите на узел, чтобы увеличить')}
function hint(i){
 if(i===focusIndex&&!tag.hidden)return;
 focusIndex=i;clear();
 const [,x,y,n]=Parts[i];write('hoverPart',n);write('atlasTag',n);tag.hidden=false;
 pins[i].classList.add('active');
 const bound=tag.offsetWidth/2+4;
 tag.style.left=max(bound,min(atlas.clientWidth-bound,atlas.clientWidth*x/1635))+'px';
 tag.style.top=(atlas.clientHeight*y/962+(y<180?19:-50))+'px'
}
atlas.onpointermove=e=>{if(e.pointerType!=='touch')hint(hit(e))};
atlas.onpointerleave=clear;
pins.forEach((p,i)=>{p.onfocus=()=>hint(i);p.onblur=clear});
atlas.onclick=e=>openPart(hit(e));
id('choosePart').onchange=e=>{if(e.target.value)openPart(find(e.target.value))};
 function linkedPart(){
 const [key,focus]=location.hash.slice(6).split('/');
 const idx=location.hash.startsWith('#part-')?find(key):-1;
 if(idx>=0){openPart(idx);lens.show(focus)}else if(dialog.open)dialog.close()
 }
 window.addEventListener('hashchange',linkedPart);queueMicrotask(linkedPart);
 id('copyPart').onclick=async()=>{
 const hash='#part-'+Parts[selected][0]+lens.suffix;
 const u=new URL(location.href);u.hash=hash;
 const address=/^https?:$/.test(location.protocol)?u.href:'/bmw-lab/'+hash;
 try{await navigator.clipboard.writeText(address);write('copyPart','Скопировано');setTimeout(()=>write('copyPart','Ссылка на узел'),2000)}
 catch{const box=id('partLink');box.hidden=false;box.value=address;box.select()}
 };
}

