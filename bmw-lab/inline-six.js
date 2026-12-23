// Longitudinal cutaway. Angles in crank degrees, 0° starts intake.
// Rod length is resolved in 3D before projecting depth into the section.
const InlineSix=(()=>{
const {clamp,smooth}=Model,rad=Math.PI/180,tau=Math.PI*2;
const centers=[417,567,715,865,1013,1161],shift=[0,240,480,120,600,360];
function pose(cycle,i){
 const phase=(cycle+shift[i])%720,a=phase*rad,z=64*Math.sin(a);
 const y=692-64*Math.cos(a),length=Math.sqrt(161**2-z*z),wrist=y-length;
 return {phase,y,wrist,top:wrist-49,z,dx:z*.235,length}
}
function charge(s,p,base){
 // Visual response curves emphasise small changes around the stock profile.
 const spooled=smooth((p.r-1000)/1500),rpm=p.r/7000;
 const load=p.torque/base.torque-1,boost=s.boost/46*spooled;
 // Scale the gain against VSP's peak torque increase. Reserve headroom
 // for the mixture and timing controls even on the Stage 2 plateau.
 const gain=load/(Model.catalog[2].nm/Model.catalog[0].nm-1);
 const air=clamp(.15+.45*boost+.24*gain-p.loss*.85+.12*rpm);
 const fuel=clamp(.17+.32*gain+s.mix*.039+.10*rpm+.15*boost-.34*clamp((p.utilization-1)*3));
 const work=clamp(.18+.40*gain+.27*boost+.10*rpm-.26*clamp(p.knock/4));
 const spark=350-s.advance-p.sparkTrim+p.knock;
 const heat=clamp((p.heat-42)/35+.55*p.loss-p.sparkTrim*.022);
 return {air,fuel,work,spark,heat,span:96+fuel*86,rev:p.r/4200,
  rotor:(.24+.52*p.flow)*(1+air*1.6),retard:p.knock}
}
function mount(atlas){
 const canvas=document.createElement('canvas'),x0=301,y0=324;
 canvas.width=1302;canvas.height=486;canvas.id='liveSix';canvas.setAttribute('aria-hidden','true');
 atlas.querySelector('img').after(canvas);
 const ctx=canvas.getContext('2d');ctx.translate(-x0,-y0);
 const gradient=(g,colors)=>{colors.forEach((v,i)=>{const [at,c]=Array.isArray(v)?v:[i/(colors.length-1),v];g.addColorStop(at,c)});return g};
 const linear=(c,x,y,X,Y,...colors)=>gradient(c.createLinearGradient(x,y,X,Y),colors);
 const hor=(c,x,w,...v)=>linear(c,x,0,x+w,0,...v);
 const vert=(c,y,h,...v)=>linear(c,0,y,0,y+h,...v);
 function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 function ellipse(c,x,y,w,h,fill,stroke,lw=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);ink(c,fill,stroke,lw)
 }
 function ink(c,fill,stroke,lw=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
 }
 function path(c,d,fill,stroke,lw=1){
  const q=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(q)}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke(q)}
 }
 function glow(c,x,y,rx,ry,...colors){
  c.save();c.translate(x,y);c.scale(rx,ry);
  rect(c,-1,-1,2,2,gradient(c.createRadialGradient(0,0,0,0,0,1),colors));c.restore()
 }
 // Part textures, re-used at every crank angle. All coordinates in image pixels.
 let seed=365;
 function part(w,h,x,y,grain,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d',{willReadFrequently:true});c.translate(x,y);draw(c);
  if(grain){
   const data=c.getImageData(-x,-y,w,h),a=data.data;
   for(let i=0;i<a.length;i+=4){
    seed=seed*16807%2147483647;
    const d=(seed/2147483647-.5)*grain;
    for(let k=i;k<i+3;k++)a[k]+=d
   }
   c.putImageData(data,-x,-y)
  }
  return (g,X=0,Y=0)=>g.drawImage(el,X-x,Y-y)
 }
 const bronze=['#1b1615','#564c48','#968c84','#dad4ce','#837974','#433b39','#211f1e'];
 const silver=['#1c1a19','#473d38','#8f8580','#c8c0bb','#8f8987','#d1cfce','#f4f4f6','#b0aaab','#736b65','#433a33','#14100e'];
 const journal=['#0b0908','#807670','#ebe4df','#6d6360','#f4f4f8','#fff','#bbb4b1','#554b46','#191413','#a69e98','#393230','#090808'];
 const piston=part(132,106,66,2,15,c=>{
  const skirt='M-63 7Q0 17 63 7V89C53 78 21 80 0 80S-52 78-63 89Z';
  path(c,skirt,hor(c,-63,126,...silver),'#130f0e',2);
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   path(c,'M62 43Q47 39 48 53V64Q48 76 62 72',hor(c,48,14,'#483f39','#110e0c','#050404'),'#ffffff48',1.8);
   path(c,'M0 79Q52 76 62 87',null,'#ffffff8a',1.4);c.restore()
  }
  for(const y of [16,22,32]){
   path(c,'M-63 '+y+'q63 7 126 0',null,'#0c0908',y===32?5:3);
   path(c,'M-63 '+(y+2)+'q63 7 126 0',null,hor(c,-63,126,...silver),1.7);
   path(c,'M-62 '+(y-1)+'q62 7 124 0',null,'#ffffff99',1)
  }
  for(let x=-58;x<61;x+=6)rect(c,x,34.8-x*x*.00094,2,1.3,'#16120d');
  ellipse(c,0,7,63,6.6,hor(c,-64,128,...silver),'#fbf8f6aa');
  ellipse(c,0,5,61,5,vert(c,0,9,'#171313','#574e48','#d0cccb','#484039'));
  for(const x of [-25,25])ellipse(c,x,5,18,3.8,vert(c,1,7,'#191511','#fafafa','#897f79'));
  path(c,'M-61 8Q0 17 61 8',null,'#fffcfa',1.1)
 });
 const rod=part(60,179,30,7,20,c=>{
  path(c,'M-23 0C-12 69-17 108-22 144H22C15 104 13 54 23 0Z',hor(c,-22,44,...silver),'#1a1514',2);
  path(c,'M-11 20Q-5 109-11 133Q0 135 11 133Q5 90 11 20Z',hor(c,-11,22,'#61544d','#d5d0ca','#968b84','#c2b9b3','#e5e0dc','#605753'),'#4b403c',2);
  for(const k of [-1,1]){
   c.save();c.scale(k,1);
   path(c,'M17 25Q10 116 19 135',null,'#fff9ef',2);c.restore()
  }
  rect(c,-18,0,36,93,vert(c,0,93,'#000','#0604009c','#0000'))
 });
 const cap=part(60,87,30,43,22,c=>{
  path(c,'M-19 -34H19L23 -21V24L17 32H-17L-23 24V-21Z',hor(c,-23,46,...bronze),'#1b1512',2);
  rect(c,-20,-22,40,44,vert(c,-22,44,'#aea5a0','#736963','#4c433e','#92867f','#645952'));
  for(const x of [-20,19])rect(c,x,-21,1.8,44,'#beb6af');
  for(const j of [1,-1]){
   c.save();c.scale(1,j);rect(c,-20,22,40,3,'#241f1d');
   rect(c,-18,25,36,6,vert(c,25,6,'#ccbdb4','#594f4b'));
   ellipse(c,0,31,13,5,'#2d2724','#ded7d1');
   rect(c,-10,31,20,6,hor(c,-10,20,...silver));
   ellipse(c,0,37,10,3.6,'#8e8279','#ddd4c9');ellipse(c,0,37,6,2.4,'#433934');c.restore()
  }
 });
 const web=part(38,221,19,110,29,c=>{
  path(c,'M-8 -103C-23 -72-14 -14-16 31L-15 93Q0 110 14 95L16 32C17 -4 9 -81 8 -101Z',hor(c,-16,32,'#221b19','#ada199','#665b56','#594e48','#837870','#29221e'),'#110e0d',2);
  path(c,'M-8 -99Q-16 -84-13 25L-12 91L8 94L9 20Q11 -84 3 -100Z',vert(c,-100,205,'#3b312c','#9f938f','#c5bdb8','#554c49','#81756e','#3b322f','#15100e'),'#afa49d');
  path(c,'M-12 -75L-13 69M11 -47L11 7',null,'#ece4df80',1.8);
  path(c,'M-14 40L10 40L9 95H-14Z','#100d0b38')
 });
 const blockMask=new Path2D('M346 576H1226V640H1249V742H1232L1235 790Q1220 800 1208 800H358L345 789V747H307V645H346Z');
 for(const x of [492,641,790,939,1087]){
  // Reverse winding exposes the original webs of the cast block.
  blockMask.moveTo(x-9,576);blockMask.lineTo(x-9,633);blockMask.lineTo(x+9,633);blockMask.lineTo(x+9,576);blockMask.closePath();
  blockMask.moveTo(x-13,800);blockMask.lineTo(x+13,800);blockMask.lineTo(x+6,761);blockMask.lineTo(x-6,761);blockMask.closePath()
 }
 const deck=part(950,406,-304,-397,11,c=>{
  rect(c,304,397,950,406,'#080606');
  for(const x of centers){
   rect(c,x-67,404,134,283,hor(c,x-67,134,'#100d0c','#292320','#463d39','#7f7570','#aca6a3','#675e59','#423a36','#332b27','#14100e'));
   rect(c,x-67,406,134,282,vert(c,406,282,'#100a08bc','#0000','#120e0c65','#070504','#0d0a09'));
   for(let i=0;i<32;i++)rect(c,x-66,408+i*5.5,132,.6,'#ffffff0c');
   glow(c,x,766,94,83,'#302825','#0e0b0a00');
   for(const v of [-1,1]){
    c.save();c.translate(x,0);c.scale(v,1);
    path(c,'M64 580L64 638H74V764L62 786H42L48 635L57 588Z',hor(c,42,33,'#0b0908','#332b29','#746d69','#080706'),'#140e0b');
    c.restore()
   }
  }
  rect(c,305,650,944,85,vert(c,650,85,...journal));
  for(let i=0;i<7;i++){
   const x=343+i*148.8;
   for(const v of [-22,18]){
    rect(c,x+v,647,5,90,'#0b0908');
    rect(c,x+v+1,648,3,88,vert(c,648,88,...journal))
   }
   if(i===6)break;
   rect(c,x+39,648,71,91,'#0a0807')
  }
 });
 const impeller=part(164,164,82,82,13,c=>{
  ellipse(c,0,0,80,80,'#0d0c0b','#b2a7a1',2);
  for(let j=0;j<10;j++){
   c.rotate(tau/10);
   path(c,'M10 -6Q39 -3 73 -29Q80 -17 78 5Q39 18 10 5Z',linear(c,29,-17,50,24,'#171514','#bdb6b2','#746e6b','#393533','#100d0c','#090808'));
   path(c,'M11 -2Q37 -2 73 -29',null,hor(c,10,64,'#52483f','#fff','#b7b2af','#504542'),2.7)
  }
  ellipse(c,0,0,21,21,hor(c,-20,40,...silver),'#161412',2);
  path(c,'M-15 -6L-2 -16L13 -10L16 6L2 16L-13 10Z',vert(c,-16,32,...journal),'#f4f3f2',1.7);
  ellipse(c,0,0,8,8,'#231d18','#ded9d5',2);
  ellipse(c,0,0,4,4,'#0a0806')
 });
 function crank(c,h,angle){
  const {y,dx,z,wrist,length}=h,cos=(692-y)/64;
  // Counterweights are opposite their crankpins. Elliptical projection
  // makes the front/back travel visible along the shaft.
  rect(c,dx-42,y-34,84,68,vert(c,y-34,68,...journal));
  for(const side of [-1,1]){
   c.save();c.translate(side*40,692);
   const proj=.50+.5*Math.abs(cos);
   c.transform(side,0,-dx/101,proj,0,0);
   web(c);
   rect(c,-12,-95,20,190,vert(c,-95,190,'#0004','#0000','#0006'));
   c.restore()
  }
  c.save();c.translate(0,wrist);c.transform(1,-dx/length,dx/161,length/161,0,0);
  rod(c);c.restore();
  c.save();c.translate(dx,y);c.rotate(-Math.atan2(dx,length));
  cap(c);c.restore();
  for(const dir of [-1,1]){
   c.save();c.translate(dir*39+dx*.7,y);
   ellipse(c,0,0,12,30,vert(c,-30,60,'#fbf7f386','#c9bab048','#0005'));
   c.restore()
  }
  // Oil drilling and moving reflection on the main journals.
  if(z>0)ellipse(c,-74,692-37*cos,4,4*z/64,'#170f0b','#998f86');
  rect(c,-90,692-38*Math.cos(angle*2),30,2,'#ffffff55')
 }
 function turbo(c,turn,q){
  c.save();c.translate(1501,441);c.scale(.939,1.016);
  c.save();c.rotate(turn);impeller(c);c.restore();
  glow(c,-22,-48,98,63,'#fff6ed3d','#fff0');
  // Flow markers make speed readable even when the blades appear to alias.
  c.rotate(turn);
  const a=q.air;
  c.lineCap='round';
  for(let i=0;i<3;i++){
   c.rotate(tau/3);
   c.beginPath();c.arc(0,0,83,0,.24+1.23*a);
   ink(c,null,'rgba(24,184,255,'+(.35+.56*a)+')',3+6*a);
   ink(c,null,'#defaff',1+a*1.7);
   ellipse(c,83*Math.cos(.24+1.23*a),83*Math.sin(.24+1.23*a),2+3*a,2+3*a,'#fff')
  }
  c.restore()
 }
 // Separate small surfaces keep the rest of the casting untouched.
 function inset(x,y,w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;el.setAttribute('aria-hidden','true');
  Object.assign(el.style,{position:'absolute',left:x/16.35+'%',top:y/9.62+'%',width:w/16.35+'%',height:h/9.62+'%',pointerEvents:'none'});
  atlas.querySelector('img').after(el);
  const c=el.getContext('2d');c.translate(-x,-y);
  return [c,()=>c.clearRect(x,y,w,h)]
 }
 const [drive,wipe]=inset(22,560,82,272),[flow,clearFlow]=inset(1170,14,452,754);
 function pulley(a){
  wipe();const c=drive;
  c.save();c.translate(61,695);c.scale(.242,1);
  c.beginPath();c.arc(0,0,105,0,tau);c.arc(0,0,29,0,tau,true);c.clip();
  c.rotate(a);
  for(let n=0;n<6;n++){
   c.rotate(tau/6);
   ellipse(c,67,0,11,13,'#0e0d0e','#737170',3);
   ellipse(c,67,0,6,8,'#353131','#a5a09c',2);
  }
  rect(c,74,-4,30,8,'#fff5ce');
  rect(c,-105,-3,19,6,'#a3988e');
  c.restore()
 }
 const duct=new Path2D('M1518 303 C1512 201 1479 123 1358 97 Q1286 76 1180 76');
 const exhaust=new Path2D('M1291 691 C1455 695 1479 692 1491 575');
 function gasStreams(turn,q){
  clearFlow();
  function track(route,intensity,hot){
   const c=flow;c.save();c.lineCap='round';
   const shade=hot?'255,96,12':'0,185,255';
   c.strokeStyle='rgba('+shade+','+(.06+.32*intensity)+')';
   c.lineWidth=(q.view===1?25:7)+22*intensity;c.stroke(route);
   c.setLineDash([6+35*intensity,64-35*intensity]);c.lineDashOffset=-turn*70/tau;
   c.lineWidth=(q.view===1?10:2)+7*intensity;c.strokeStyle='rgba('+shade+','+(.41+intensity*.57)+')';c.stroke(route);
   c.lineWidth=1+intensity*2;c.strokeStyle=hot?'#ffeb99':'#bdfaff';c.stroke(route);
   c.restore()
  }
  track(duct,q.air,false);track(exhaust,clamp(.84*q.work+q.heat*.64),true)
 }
 function plug(c,h,q){
  const t=h.phase,spark=q.spark,fire=t-spark;
  // At-risk timing is shown as a distinct amber ring during compression.
  if(q.retard>.05&&t>205&&t<spark+26){
   c.save();c.globalAlpha=smooth((t-205)/46)*(1-smooth((t-spark)/26));
   glow(c,0,365,31,42,'#ffb12bce','#ff640000');
   ellipse(c,0,366,18,29,null,'#ff940e',2+clamp(q.retard/4)*4);c.restore()
  }
  if(fire>=0&&fire<38){
   c.save();c.globalAlpha=1-smooth((fire-15)/23);
   glow(c,0,400,49,38,'#fff','#ffec7e99','#ffc72f00');
   path(c,'M1 392L-4 400L5 402L-2 410',null,'#fff',3.7);
   c.restore()
  }
 }
 function chamber(c,h,q,i){
  const {phase:t,top}=h,H=top-400;
  const {air,fuel,work,spark,heat,span}=q;
  c.save();
  c.beginPath();c.rect(-63,400,126,H+6);c.clip();c.translate(0,400);
  const vapour=smooth(t/52)*(1-smooth((t-spark+4)/25));
  if(vapour){
   c.globalAlpha=vapour*(.25+.68*air);
   rect(c,-65,0,130,H+4,vert(c,0,H,'#003b74','#008edc','#42cfff'));
   glow(c,0,H*.8,78,H*.94,'#e1fcff','#0fbfff88','#036bb500')
  }
  // An illustrative single pulse, with droplets following the jets.
  const age=t-23;
  if(age>0&&age<span+24){
   const f=smooth(age/20)*(1-smooth((age-span)/24)),L=Math.min(H+6,age*3.1)*( .7+.3*fuel);
   c.globalAlpha=f*(.56+.44*fuel);
   glow(c,0,L*.55,30+42*fuel,L*.77,'#fff','#41ecffb8','#00a6ff00');
   for(let j=-5;j<=5;j++){
    if(Math.abs(j)>2+3.4*fuel&&Math.abs(j)!==5)continue;
    const dx=j*(.057+fuel*.044)*L;
    c.beginPath();c.moveTo(0,0);c.lineTo(dx,L);
    ink(c,null,vert(c,0,L,'#fff','#c8ffff','#4edbff00'),1.8+fuel*2);
    for(let k=0;k<8;k++){
     const a=((age*.026+k*.125+j*.342+2)%1);
     const x=dx*a+Math.sin(k*21+j*4+i)*a*7;
     ellipse(c,x,a*L,1.3+fuel,2.1+fuel,'#d9ffff')
    }
   }
   glow(c,0,5,21,18,'#fff','#77edffb3','#02a9ff00')
  }
  const fire=t-spark;
  if(fire>=0&&fire<273){
   const burnt=smooth(fire/20),tail=1-smooth((fire-75-67*work)/108);
   const intensity=burnt*tail;
   c.globalAlpha=Math.min(1,intensity*(.67+.55*work)+heat*.17);
   rect(c,-64,0,128,H+5,vert(c,0,H,'#8e1000','#ff5412','#ff8b16','#c61f00'));
   const radius=30+work*55;
   glow(c,0,H*.46,radius*1.6,H*(.6+work*.48),'#fffde0','#ffdc49','#ff7b00bb','#ff4e0000');
   // Eddies advance with the combustion front, including on frame step.
   c.globalAlpha=intensity;
   for(let j=0;j<9;j++){
    const x=(j-4)*14,tip=H*(.25+.32*Math.sin(j*8+fire*.085));
    c.beginPath();c.moveTo(x-18,H);
    c.bezierCurveTo(x-9,H*.68,x-24,H*.49,x,tip);
    c.bezierCurveTo(x-3,H*.62,x+20,H*.45,x+17,H);
    ink(c,vert(c,tip,H-tip,'#fff99cb0','#ffb11a00','#ff5e001a'))
   }
   for(let n=0;n<11;n++){
    const u=n*2.399+i*.6+fire*.018;
    const x=Math.cos(u)*radius*.56,y=H*(.39+.29*Math.sin(u*1.7+fire*.022));
    glow(c,x,y,10+work*22,H*(.21+work*.16),n%3?'#fffbd9cd':'#ffb815dd','#ffb90000')
   }
   c.globalAlpha=intensity*(.39+.6*work);
   for(let k=0;k<21;k++){
    const y=(k*.149+fire*.006)%1;
    const x=56*Math.sin(i+k*32+fire*.023);
    ellipse(c,x,H*y,1.5,2.9,'#fffa94')
   }
   c.globalAlpha=intensity;
   rect(c,-63,0,126,H+5,hor(c,-63,126,'#6c0b0066','#ff730000','#ff730000','#ff730000','#6c0b0066'));
   if(fire<31){
    c.globalAlpha=1-smooth((fire-14)/17);
    glow(c,0,6,47,37,'white','#c4eaff','#4c8cff00');
    path(c,'M1 0L-5 8L4 10L-2 23',null,'white',4)
   }
  }
  c.restore();
  piston(c,0,top);
  if(t>spark&&t<600){
   const glowLevel=smooth((t-spark)/23)*(1-smooth((t-spark-76-60*work)/116));
   c.save();c.globalAlpha=glowLevel*(.52+.48*work);
   ellipse(c,0,top+6,62,7,hor(c,-62,124,'#cf320066','#ffd759','#fff','#ffd759','#cf320066'));
   rect(c,-62,top+7,124,39,vert(c,top+7,39,'#ff8b1acd','#ff490000'));c.restore()
  }
 }
 const bores=new Path2D();
 for(const x of centers){
  bores.moveTo(x-66,608);bores.lineTo(x-66,415);
  bores.quadraticCurveTo(x-66,397,x,401);
  bores.quadraticCurveTo(x+66,397,x+66,415);
  bores.lineTo(x+66,608);bores.closePath()
 }
 // Top mask and crankcase must have identical winding on their overlap.
 const mask=new Path2D();mask.addPath(bores);mask.addPath(blockMask);
 let cycle=450,turn=0;
 const pistonPin=atlas.querySelector('[data-part="piston"]'),rodPin=atlas.querySelector('[data-part="rod"]');
 function drawLayers(c,poses,q){
  c.save();
  if(q.view===2){
   const heat=clamp(.17+.37*q.work+.58*q.heat+.08*q.rev);
   c.save();c.clip(mask);rect(c,300,370,960,465,'#0e19b266');c.restore();
   for(const [i,h] of poses.entries()){
    const x=centers[i],y=h.top;
    const tint=heat>.82?'#fff5ab':heat>.48?'#ff8b17':'#d733bf';
    glow(c,x,428,114,117,tint+'cd','#fe163c5c','#6a00d000');
    glow(c,x,y,93,61,tint,'#da116b80','#492dff00');
    rect(c,x-61,y,122,32,vert(c,y,32,tint,'#cb305976','#aa218800'))
   }
   glow(c,1474,499,162,210,heat>.8?'#fff38ee0':'#ff623ac9','#fe1b4e82','#6810bd00')
  }else if(q.view===1){
   for(const [i,h] of poses.entries()){
    const air=h.phase<180;
    if(!air&&h.phase<540)continue;
    const x=centers[i],y=401+(h.top-400)*.7;
    const line=air?'M1264 347 H'+(x+45)+' Q'+x+' 347 '+x+' 400 L'+(x-12)+' '+y:
     'M'+(x+16)+' '+y+' L'+(x+12)+' 397 Q'+(x+12)+' 367 '+(x+65)+' 367 H1375 Q1470 367 1480 489';
    c.lineCap='round';c.lineJoin='round';
    path(c,line,null,air?'#00aaff90':'#ff550088',16+q.air*12);
    c.save();c.setLineDash([25,38]);c.lineDashOffset=-cycle*63/45;
    path(c,line,null,air?'#9ffaff':'#ffe6ad',8+q.air*5);c.restore()
   }
  }else if(q.view===3&&q.retard>.05){
   for(const [i,h] of poses.entries()){
    const age=h.phase-q.spark;
    if(age<7||age>144)continue;
    const x=centers[i],k=clamp(q.retard/3+.25);
    c.save();c.beginPath();c.rect(x-63,400,126,h.top-397);c.clip();
    rect(c,x-63,400,126,h.top-397,'#eb001490');
    for(let n=0;n<4;n++){
     const radius=((age*2.7+n*37)%148);
     c.globalAlpha=k*(1-radius/210);
     ellipse(c,x+49,412,radius,radius*.79,null,'#ff4017',13);
     ellipse(c,x+49,412,radius,radius*.79,null,'#fff9a8',6)
    }
    c.restore()
   }
  }
  c.restore()
 }
 function render(dt,q,step=0){
  cycle=(cycle+360*q.rev*dt+step)%720;
  turn=(turn+tau*q.rotor*(dt+step/(360*q.rev)))%tau;
  const c=ctx;c.clearRect(x0,y0,canvas.width,canvas.height);
  const poses=centers.map((_,i)=>pose(cycle,i));
  atlas.poses=poses;
  c.save();c.clip(mask);deck(c);
  poses.forEach((h,i)=>{
   c.save();c.translate(centers[i],0);
   crank(c,h,h.phase*rad);chamber(c,h,q,i);
   c.restore()
  });
  c.restore();
  // Light from the plug extends into the head beyond the bore clip.
  poses.forEach((h,i)=>{
   c.save();c.translate(centers[i],0);plug(c,h,q);c.restore()
  });
  turbo(c,turn,q);pulley(cycle*rad);gasStreams(turn,q);if(q.view)drawLayers(c,poses,q);
  pistonPin.style.top=(poses[1].top+54)/9.62+'%';
  rodPin.style.top=(poses[0].wrist+poses[0].length*.52)/9.62+'%';
  rodPin.style.left=(centers[0]+poses[0].dx*.52)/16.35+'%';
  canvas.dataset.angle=cycle.toFixed(1);
  canvas.dataset.rotor=turn.toFixed(3);
  canvas.dataset.spark=q.spark.toFixed(1)
 }
 return {render,reset(){
  wipe();clearFlow();atlas.poses=null;cycle=450;turn=0;ctx.clearRect(x0,y0,canvas.width,canvas.height);
  pistonPin.style.top=537/9.62+'%';rodPin.style.top=568/9.62+'%';rodPin.style.left=420/16.35+'%'
 }}
}
return {pose,charge,mount}
})();

