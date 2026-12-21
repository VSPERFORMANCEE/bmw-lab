function mountLens({id,all,write,image,seekTo,view}){
 const lens=id('lens'),scheme=id('viewport'),photo=id('enginePhoto'),plane=id('photoPlane'),map=id('mapInset'),finder=id('finder');
 const marks=all('#markers .spot'),lines=all('#markers g'),buttons=all('#features button'),caption=id('demoLabel');
 const api={open,clear,photo:false,get suffix(){return this.photo?'/engine':active<0?'':'/'+(active+1)}},W=540,H=320,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const contacts=new Map();
 let marked=true;
 const angle=id('viewAngle'),dialog=id('detail');
 function syncMarks(){
  const show=marked&&!api.photo&&zoom<=1.001&&active<0&&(!view()||angle.value==='0');
  id('markers').hidden=!show;id('markSwitch').setAttribute('aria-pressed',show);
  showCaption()
 }
 id('markSwitch').onclick=()=>{
  marked=id('markers').hidden;
  if(marked)home();else syncMarks()
 };
 api.syncMarks=syncMarks;
 function cinema(on){
  dialog.classList.toggle('cinema',on);dialog.scrollTop=0;view()?.refresh();
  id('cinema').setAttribute('aria-pressed',on);
  const title=on?'Свернуть анимацию':'Развернуть анимацию';
  id('cinema').title=title;id('cinema').setAttribute('aria-label',title);
  id('cinema').querySelector('path').setAttribute('d',on?'M4 9H9V4M15 4V9H20M20 15H15V20M4 15H9V20':'M9 4H4V9M15 4H20V9M20 15V20H15M4 15V20H9')
 }
 id('cinema').onclick=()=>cinema(!dialog.classList.contains('cinema'));
 dialog.oncancel=e=>{if(dialog.classList.contains('cinema')){e.preventDefault();cinema(false)}};
 let zoom=1,x=270,y=160,topic,items,active=-1,frame,vector;
 for(const el of [plane,map]){
  const img=image.cloneNode(false);img.alt='';img.draggable=false;el.prepend(img)
 }
 const showCaption=()=>write('demoLabel',api.photo?'Красная метка показывает узел на разрезе. Перетащите изображение, чтобы осмотреть соседние детали.':zoom>1?'Перетащите изображение или нажмите на масштаб для сброса.':topic[7]+(id('markers').hidden?' · Включите метки для разбора.':' · Нажмите на номер для разбора.'));
 function draw(){
  const [w,h]=[W/zoom,H/zoom];
  x=clamp(x,w/2,W-w/2);y=clamp(y,h/2,H-h/2);
  const x0=x-w/2,y0=y-h/2;
  if(api.photo){
   plane.style.transform='scale('+zoom+') translate('+(-100*x0/W)+'%,'+(-100*y0/H)+'%)';
   finder.style.transform='translate(-50%,-50%) scale('+(1/zoom)+')';
   Object.assign(map.lastElementChild.style,{width:100/zoom+'%',height:100/zoom+'%',top:100*y0/H+'%',left:100*x0/W+'%'});
  }else {vector.setAttribute('viewBox',[x0,y0,w,h].join(' '));view()?.crop(x0,y0,w,h)}
  syncMarks();
  lens.classList.toggle('pannable',zoom>1);
  write('lensHome',Number(zoom.toFixed(1)).toLocaleString('ru-RU')+'×');
  id('lensOut').disabled=zoom<=1;id('lensIn').disabled=zoom>=maxZoom()
 }
 function maxZoom(){return api.photo?6:4}
 function frameAt(z,cx,cy){
  zoom=clamp(z,1,maxZoom());x=cx;y=cy;draw()
 }
 function resetSelection(i=-1){
  active=i;write('copyPart',i>=0?'Ссылка на деталь':'Ссылка на узел');id('partLink').hidden=true;
  id('magnifiedInfo').hidden=i<0;caption.hidden=i>=0;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 }
 function setMode(photoMode){
  api.photo=photoMode;if(photoMode||!view())cinema(false);
  scheme.hidden=photoMode||!!view();photo.hidden=!photoMode;
  id('workshop').hidden=id('angleBar').hidden=photoMode||!view();
  id('toggleDemo').parentNode.hidden=photoMode;
  id('photoView').setAttribute('aria-pressed',photoMode);id('schemeView').setAttribute('aria-pressed',!photoMode);
  if(!photoMode)api.resume?.()
 }
 function home(){
  if(view())id('straight').click();
  resetSelection();
  if(api.photo)frameAt(items[0],topic[1]*W/1635,topic[2]*H/962);
  else frameAt(1,W/2,H/2)
 }
 function clear(){contacts.clear();frame=null;api.photo=false;lens.classList.remove('dragging');if(!dialog.open){cinema(false);marked=true}}
 function open(part){
  const keepPhoto=api.photo;clear();topic=part;items=Closeups[topic[0]];vector=scheme.firstElementChild;
  for(const n of [...buttons,...marks,...lines])n.classList.remove('highlighted');
  for(let i=0;i<3;i++){
   const [px,py,mx,my,,label]=items[i+1],b=marks[i],line=lines[i].firstElementChild;
   b.style.left=mx/W*100+'%';b.style.top=my/H*100+'%';
   b.setAttribute('aria-label','Увеличить · '+label);b.title=label;
   line.setAttribute('x1',mx);line.setAttribute('y1',my);
   anchor(i,px,py);
   buttons[i].querySelector('span').textContent=label
  }
  finder.style.left=100*topic[1]/1635+'%';finder.style.top=100*topic[2]/962+'%';
  photo.setAttribute('aria-label',topic[3]+' на разрезе двигателя');
  setMode(keepPhoto);home()
 }
 function anchor(i,px,py){
  const g=lines[i],l=g.firstElementChild,p=g.lastElementChild;
  l.setAttribute('x2',px);l.setAttribute('y2',py);p.setAttribute('cx',px);p.setAttribute('cy',py)
 }
 // Track the moving pins in the same 540 × 320 coordinate space as the SVG.
 api.track=(k,i,y,dx,dy)=>{
  if(k==='piston'){anchor(0,270,y-34);anchor(1,211,y-24);anchor(2,270,y)}
  if(k==='rod'){const offset=view()?dx:dx*1.43;anchor(0,270,y);anchor(1,270+offset*.5,y+dy*.5);anchor(2,270+offset,y+dy)}
  if(k==='crank'&&i===2)anchor(1,231+(view()?0:.6*dx),y+dy);
  if(k==='crank'&&i===5)anchor(2,462,y-15)
 };
 api.lift=(k,i,lift)=>{
  if(k==='valve')anchor(i,i?365:175,225+lift);
  if(k==='cam'){anchor(1,249,121+lift*.5);anchor(2,270,225+lift)}
 };
 function select(i){
  if(active===i){home();return}
  const fromMarker=id('markers').contains(document.activeElement);
  const [px,py,,,z,title,info,t]=items[i+1];
  if(view())id('straight').click();
  setMode(false);resetSelection(i);
  if(t!==undefined)seekTo(t);
  frameAt(z,px,py);
  write('detailLabel',(i+1)+' · '+title);write('detailText',info);
  if(fromMarker)id('overview').focus({preventScroll:true});
  if(matchMedia('(max-width:760px)').matches)id('detail').scrollTop=0
 }
 buttons.forEach((b,i)=>{
  b.onclick=marks[i].onclick=()=>select(i);
  for(const node of [b,marks[i]]){
   const highlight=on=>{for(const n of [b,marks[i],lines[i]])n.classList.toggle('highlighted',on)};
   node.onpointerenter=()=>highlight(true);node.onpointerleave=()=>highlight(false);
   node.onfocus=()=>highlight(true);node.onblur=()=>highlight(false)
  }
 });
 api.show=key=>{
  if(key==='engine')id('photoView').click();
  else{setMode(false);home();if(/^[1-3]$/.test(key))select(Number(key)-1)}
 };
 id('overview').onclick=()=>{const i=active;marked=true;home();marks[i]?.focus({preventScroll:true})};
 id('schemeView').onclick=()=>{setMode(false);home()};
 id('photoView').onclick=()=>{setMode(true);home()};
 id('lensHome').onclick=home;
 function adjust(z,atX=.5,atY=.5,dragX=0,dragY=0){
  const nz=clamp(z,1,maxZoom());
  if(nz===1&&active>=0)resetSelection();
  frameAt(nz,x+(atX-.5)*W*(1/zoom-1/nz)-dragX*W/nz,y+(atY-.5)*H*(1/zoom-1/nz)-dragY*H/nz)
 }
 const inc=()=>adjust(zoom*1.4),dec=()=>adjust(zoom/1.4);
 id('lensIn').onclick=inc;id('lensOut').onclick=dec;
 lens.onkeydown=e=>{
  if(e.target!==lens)return;
  const fn={'+':inc,'=':inc,'-':dec,'0':home,ArrowLeft:()=>adjust(zoom,.5,.5,.1),ArrowRight:()=>adjust(zoom,.5,.5,-.1),ArrowDown:()=>adjust(zoom,.5,.5,0,-.1),ArrowUp:()=>adjust(zoom,.5,.5,0,.1)}[e.key];
  if(fn){e.preventDefault();fn()}
 };
 function point(e){
  const b=lens.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
 }
 lens.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.deltaY)return;
  const z=zoom*Math.exp(-clamp(e.deltaY,-125,125)*.0024);
  if(z<1&&zoom===1||z>maxZoom()&&zoom===maxZoom())return;
  e.preventDefault();adjust(z,...point(e))
 },{passive:false});
 lens.ondblclick=e=>{if(!e.target.closest('button'))adjust(zoom>1.01?1:2.25,...point(e))};
 function pair(){
  const [a,b]=contacts.values();
  if(!b)return a&&[a[0],a[1],0];
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot((b[0]-a[0])*W,(b[1]-a[1])*H))]
 }
 let rotateFrom=null;
 lens.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return;
  lens.setPointerCapture(e.pointerId);contacts.set(e.pointerId,point(e));frame=pair();lens.classList.add('dragging');rotateFrom=view()&&!api.photo&&contacts.size===1&&zoom<=1?[frame[0],+angle.value]:null
 };
 lens.onpointermove=e=>{
  if(!contacts.has(e.pointerId))return;
  contacts.set(e.pointerId,point(e));const now=pair();
  if(rotateFrom){angle.value=Math.round(rotateFrom[1]+(now[0]-rotateFrom[0])*100);angle.oninput()}
  else if(frame&&(zoom>1||frame[2]))adjust(zoom*(frame[2]?now[2]/frame[2]:1),frame[0],frame[1],now[0]-frame[0],now[1]-frame[1]);
  frame=now
 };
 lens.onpointerup=lens.onpointercancel=lens.onlostpointercapture=e=>{
  contacts.delete(e.pointerId);rotateFrom=null;frame=pair();if(!frame)lens.classList.remove('dragging')
 };
 return api
}
