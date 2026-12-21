function mountMobile({id,all,prefers,clamp}){
 const small=matchMedia('(max-width:910px), (max-width:1000px) and (max-height:550px)');
 const links=all('#mobileNav button');
 const sections=links.map(link=>id(link.dataset.section));
 function go(target){
  if(target===id('stage')) window.scrollTo({top:0,behavior:prefers.matches?'instant':'smooth'});
  else target.scrollIntoView({block:'start',behavior:prefers.matches?'instant':'smooth'})
 }
 links.forEach((link,i)=>link.onclick=()=>go(sections[i]));
 id('quickResult').onclick=()=>go(id('outcome'));
 let current=-1,queued=false;
 function highlight(){
  queued=false;
  if(!small.matches||document.body.classList.contains('zoom'))return;
  let index=0;
  sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=innerHeight*.28)index=i});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)index=links.length-1;
  if(index!==current){
   if(current>=0)links[current].removeAttribute('aria-current');
   links[index].setAttribute('aria-current','location');current=index
  }
 }
 function update(){
  if(!queued&&small.matches){requestAnimationFrame(highlight);queued=true}
 }
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',update);
 new ResizeObserver(update).observe(document.querySelector('main'));
 highlight();

 // Pan the complete assembly so the animated layers and part markers stay aligned.
 const atlas=id('atlas'),view=atlas.closest('.visual'),art=atlas.parentElement;
 const points=new Map();
 let active=false,scale=1,x=0,y=0,dragged=false,base;
 function render(z,tx,ty){
  const maxX=Math.max(0,(art.offsetWidth*z-view.clientWidth)/2);
  const maxY=Math.max(0,(art.offsetHeight*z-view.clientHeight)/2);
  x=clamp(tx,-maxX,maxX);y=clamp(ty,-maxY,maxY);scale=z;
  atlas.style.transform=active?'translate('+x+'px,'+y+'px) scale('+z+')':'';
  atlas.style.setProperty('--pinScale',1/Math.sqrt(z));
  id('scaleHome').textContent=Number(z.toFixed(1)).toLocaleString('ru-RU')+'×';
  id('scaleUp').disabled=z>=4;
  id('scaleDown').disabled=z<=1
 }
 function reset(){render(1,0,0)}
 function changeScale(factor){
  const z=clamp(scale*factor,1,4);
  render(z,x*z/scale,y*z/scale)
 }
 id('scaleHome').onclick=reset;
 id('scaleUp').onclick=()=>changeScale(1.5);
 id('scaleDown').onclick=()=>changeScale(1/1.5);
 function sync(){
  const show=small.matches&&document.body.classList.contains('zoom');
  if(show!==active){
   active=show;points.clear();dragged=false;
   if(active){
    id('stage').scrollTop=0;render(1.5,0,0)
   }else reset();
   update()
  }
 }
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 small.addEventListener('change',sync);
 new ResizeObserver(()=>{if(active)render(scale,x,y)}).observe(view);
 function pair(){
  const [a,b=a]=points.values(),rect=view.getBoundingClientRect();
  return {x:(a.x+b.x-rect.left-rect.right)/2,y:(a.y+b.y-rect.top-rect.bottom)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function restart(){base={...pair(),scale,tx:x,ty:y}}
 view.addEventListener('pointerdown',e=>{
  if(!active||e.target.closest('#expand')||points.size>=2)return;
  if(!points.size)dragged=false;
  else dragged=true;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});restart()
 });
 view.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const p=pair();
  if(!dragged&&Math.hypot(p.x-base.x,p.y-base.y)<6)return;
  dragged=true;
  if(!view.hasPointerCapture(e.pointerId))view.setPointerCapture(e.pointerId);
  const z=clamp(base.d?base.scale*p.d/base.d:base.scale,1,4);
  render(z,p.x-(base.x-base.tx)*z/base.scale,p.y-(base.y-base.ty)*z/base.scale)
 });
 function release(e){if(points.delete(e.pointerId)&&points.size)restart()}
 for(const type of ['pointerup','pointercancel'])view.addEventListener(type,release);
 view.addEventListener('lostpointercapture',e=>{if(e.target===view)release(e)});
 view.addEventListener('click',e=>{
  if(active&&dragged&&e.detail&&!e.target.closest('#expand'))e.stopPropagation()
 },true)
}
