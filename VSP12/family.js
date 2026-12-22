const spec=define(code),{n,parts,span,spacing,centres,flat,dual,vr}=spec;
const R=39,L=131,radius=vr?34:39,deck=197,end=span/2+(dual?19:5);
const bottom=layer('01 · Bedplate','base',[0,-85,0]),turn=layer('02 · Rotating assembly','shaft',[0,0,0]),shaft=group(turn,'Crank'),gear=layer('03 · Drive','timing',[-82,0,0]);
const banks=[],units=[],cams=[],act=[],camWheels=[],dynamic=[shaft];
function bank(name,part,deg,shift,b,show='both'){
 let a=deg*rad,g=layer(name,part,[0,shift*cos(a),shift*sin(a)],show);g.rotation.x=a;g.userData.b=b;return g
}
function gearwheel(g,x,y,z,r,teeth){
 cyl(g,steel,x,y,z,r-1,9,'x',36);cyl(g,dark,x-5,y,z,r*.84,4,'x');
 ring(g,gold,x-8,y,z,r*.74,r*.53,4,'x',28);cyl(g,steel,x-9,y,z,r*.33,8,'x',12);cyl(g,rubber,x-14,y,z,r*.2,3,'x',6);
 for(let i=0;i<teeth;i++){
  let a=tau*i/teeth;box(g,gold,x,y+r*cos(a),z+r*sin(a),8,4,4).rotation.x=a
 }
 for(let j=0;j<6;j++){
  let a=tau*j/6;cyl(g,mirror,x-8,y+r*.48*cos(a),z+r*.48*sin(a),2.6,4,'x',6)
 }
}
function buildCore(){
 let width=end*2,low=flat?-77:-92;
 box(bottom,black,0,low,0,width+14,21,155,8);
 box(bottom,iron,0,low-17,0,width-6,21,142,8);
 box(bottom,dark,span*.1,low-33,0,width*.62,23,125,7);
 for(let i=0;i<spec.length*3;i++){
  let x=width*((i+.5)/(spec.length*3)-.5);
  box(bottom,steel,x,low-12,0,5,21,147,1.3);
  if(abs(x-span*.1)<width*.29)box(bottom,iron,x,low-30,0,6,30,128,2)
 }
 for(let d of [-1,1]){
  box(bottom,satin,0,low+10,d*74,width+16,6,10,2);
  for(let i=0;i<=spec.length*2;i++)bolt(bottom,(i-spec.length)*spacing/2,low+11,d*75,'y',4)
 }
 if(!dual)box(bottom,iron,0,5,-70,width,153,13,6);
 let skin=layer('04 · Lower casting','shell',[0,-92,0],'outside');
 for(let s of [-1,1]){
  let half=flat?26:dual?40:76;
  box(skin,iron,0,low+half+4,76*s,width,half*2,11,5);
  for(let y of [low+14,low+half*2])box(skin,steel,0,y,82*s,width+4,6,6,2);
  for(let j=0;j<=spec.length;j++){
    let x=j*spacing-span/2;
    box(skin,iron,x,low+half+5,84*s,10,half*2,11,2);cyl(skin,steel,x,low+half+4,89*s,6,6,'z',6);
    if(j<spec.length)for(let d of [0,1])rod(skin,iron,[x+spacing*d,low+14,s*82],[x+spacing/2,low+half*2,s*82],4,8)
  }
  ring(skin,iron,s*end,0,0,73,20,11,'x',36);
  for(let j=0;j<10;j++)cyl(skin,steel,s*(end+6),61*cos(j*tau/10),61*sin(j*tau/10),5,7,'x',6)
 }
 for(let x of [-end+7,end-7])box(bottom,iron,x,low+9,0,11,8,157,2);
 for(let j=0;j<spec.length;j++)for(let d of [-1,1])box(bottom,dark,(j+.5)*spacing-span*.5,low+12,d*35,spacing*.71,3,18,1);

 for(let j=0;j<=spec.length;j++){
  let x=j*spacing-span/2;
  cyl(shaft,mirror,x,0,0,20,20,'x',32);
  ring(bottom,iron,x,0,0,29,20.2,13,'x',30,PI*.49,PI*1.03);
  for(let i of [-1,1]){
   rod(bottom,iron,[x,-14,i*19],[x,low+13,i*54],7,8);
   box(bottom,satin,x,low+19,i*54,14,11,26,2);bolt(bottom,x,low+25,i*54,'y',4.5);
   ring(shaft,bronze,x+i*8,0,0,21,19,2,'x',24)
  }
  if(j===spec.length)continue;
  const pair=parts.filter(p=>p.j===j),c=x+spacing/2;
  for(let p of pair){
   let u=group(shaft,'Crankpin '+p.id,p.x);u.rotation.x=p.pin*rad;
   let h=dual?(flat?31.99:22):36;
   cyl(u,mirror,0,R,0,16.9,h,'x',26);
   if(dual&&p.b===0&&abs(p.pin-pair[1].pin)>.01){
    let A=pair[1].pin*rad-u.rotation.x;
    rod(u,steel,[h/2,R,0],[h/2,R*cos(A),R*sin(A)],15,14)
   }
  }
  for(let s of [-1,1]){
   let p=pair[s===1?pair.length-1:0],x0=spacing*.5-13;
   let w=group(shaft,'Web '+j+' '+s,c+s*x0);w.rotation.x=p.pin*rad;
   poly(w,steel,0,0,0,[[-22,36],[-12,53],[10,53],[23,38],[21,0],[36,-37],[24,-51],[0,-58],[-25,-51],[-36,-37],[-20,0]],10,1,'zy');
   poly(w,iron,0,0,0,[[-33,-36],[-23,-48],[0,-55],[23,-48],[33,-36],[19,-22],[-19,-22]],12,1,'zy');
   let reach=x0-(dual?(flat?16:11):0);
   cyl(w,mirror,-s*reach*.5,R,0,16.9,reach,'x',24);
   cyl(w,steel,s*5,0,0,19,10,'x');
   for(let z of [-14,14])cyl(w,dark,0,-36,z,4,15,'x',14)
  }
 }
 for(let [x,r,h,m] of [[-end-17,17,68,steel],[-end-54,47,19,dark],[-end-64,37,4,steel],[-end-69,21,8,iron],[-end-74,12,8,alu],[end+1,19,41,steel],[end+19,83,12,iron],[end+28,76,6,steel],[end+35,28,8,dark]])cyl(shaft,m,x,0,0,r,h,'x',r>45?64:32);
 for(let j=0;j<6;j++)ring(shaft,steel,-end-62+j*3,0,0,48,46,1,'x');
 for(let i=0;i<68;i++){let a=tau*i/68;box(shaft,satin,end+19,84*cos(a),84*sin(a),11,6,4).rotation.x=a}
 for(let i=0;i<8;i++){let a=tau*i/8;cyl(shaft,black,-end-67,29*cos(a),29*sin(a),4,3,'x',12);bolt(shaft,end+38,21*cos(a),21*sin(a),'x',4.4);cyl(shaft,dark,end+32,55*cos(a),55*sin(a),10,3,'x',20)}
 cyl(shaft,dark,-end-79,0,0,8,4,'x',6)
}
function buildBank(angle,b){
 const label='Bank '+(b+1)+' · ',caseB=bank(label+'Crankcase','case',angle,57,b),cap=bank(label+'Top','head',angle,120,b),valveB=bank(label+'Camshafts','cams',angle,120,b),lid=bank(label+'Housing','shell',angle,160,b,'outside'),inside=bank(label+'Section','section',angle,57,b,'cut');
 const F=flat&&b?-1:1,depth=vr?83:63;
 banks.push({caseB,cap,valveB,lid,inside,F});
 let xoff=dual?(b?1:-1)*(flat?16:11):0,axes=vr?42:36;
 for(let s of [-1,1]){
  let behind=s===-F,hg=behind?cap:lid,bg=behind?caseB:lid;
  box(bg,iron,xoff,137,s*(depth-6),span+4,115,13,5);
  box(hg,satin,xoff,211,s*(depth-5),span+4,27,17,5);
  box(hg,iron,xoff,240,s*(depth+2),span+7,36,9,3);
  box(hg,dark,xoff,279,s*(depth*.5),span+12,17,depth+6,5);
  box(hg,steel,xoff,269,s*(depth*.5),span+14,4,depth+5,1.4);
  box(hg,black,xoff,289,s*(depth*.5),span+4,4,depth,1);
  box(hg,steel,xoff,193,s*depth,span+6,7,9,2);
  for(let j=0;j<spec.length;j++){
   let x=xoff+(j+.5)*spacing-span*.5;
   for(let y of [105,156]){cyl(bg,steel,x,y,s*(depth+4),10,7,'z',16);cyl(bg,dark,x,y,s*(depth+8),6,4,'z',6)}
   tube(hg,behind?bronze:dark,[[x,209,s*(depth-3)],[x,207,s*(depth+27)],[x-10,187,s*(depth+44)],[x-10,153,s*(depth+49)]],13,12,12);
   tor(hg,steel,x,208,s*(depth+16),13.3,1.7,'z',24)
  }
  cyl(hg,behind?iron:black,xoff-8,148,s*(depth+49),21,span,'x',30);
  for(let j=0;j<=spec.length;j++){
   let x=xoff+j*spacing-span/2;
   box(bg,iron,x,143,s*depth,10,105,19,3);
   box(hg,satin,x,233,s*depth,9,65,17,2);
   box(hg,iron,x,283,s*depth*.5,9,16,depth+3,2);
   bolt(hg,x,291,s*(depth-8),'y',4);
   bolt(bg,x,174,s*(depth+9),'z',4)
  }
  let cam=group(valveB,label+(s===1?'Intake cam':'Exhaust cam'),0,257,s*axes);cams.push(cam);
  cyl(cam,mirror,-13,0,0,8,2*end+55,'x',24);
  for(let j=0;j<=spec.length;j++){
   let x=xoff+j*spacing-span/2;
   ring(valveB,satin,x,257,s*axes,15,8.1,13,'x',24);
   box(valveB,iron,x,240,s*axes,12,23,33,3);
   for(let d of [-1,1])bolt(valveB,x,253,s*axes+d*12,'y',3.3)
  }
  for(let p of parts.filter(p=>p.b===b)){
   let ext=vr?p.cant*rad:0;
   for(let d of [-1,1]){
    let lobe=group(cam,'Lobe '+p.id,p.x+d*13.4);lobe.rotation.x=PI-(p.phase+(s===1?451:266))*rad*.5+s*.29+ext;
    let pts=[];for(let i=0;i<22;i++){let a=tau*i/22,r=10+7*max(0,cos(a))**4;pts.push([r*sin(a),r*cos(a)])}
    poly(lobe,steel,0,0,0,pts,10,.4,'zy');
   }
  }
  let gx=-end-12-b*17,gearObj=group(gear,label+'Phaser',gx);
  let u=angle*rad;gearObj.position.y=257*cos(u)-s*axes*sin(u);gearObj.position.z=257*sin(u)+s*axes*cos(u);
  gearwheel(gearObj,0,0,0,31,26);camWheels.push(gearObj);
 }
 let gx=-end-12-b*17,guide=group(gear,label+'Timing guides',gx);guide.rotation.x=angle*rad;
 let gearObj=group(gear,label+'Sprocket',gx);gearwheel(gearObj,0,0,0,15.5,13);gearObj.userData.crank=true;camWheels.push(gearObj);
 // Timing path follows the tangents of one small and two large sprockets.
 let beta=PI/2+Math.atan2(axes,257)+Math.asin(15.5/Math.hypot(axes,257)),path=[];
 for(let d=0;d<=23;d++){let a=d*beta/23;path.push([0,257+31*cos(a),axes+31*sin(a)])}
 for(let d=0;d<=25;d++){let a=beta+d*(tau-2*beta)/25;path.push([0,15.5*cos(a),15.5*sin(a)])}
 for(let d=0;d<=23;d++){let a=tau-beta+d*beta/23;path.push([0,257+31*cos(a),-axes+31*sin(a)])}
 // The static asset keeps solid links. The interactive rig drives the same path.
 if(typeof animatedDrive==='function')animatedDrive(guide,path);
 else for(let j=0;j<path.length;j++){
  let a=path[j],d=path[(j+1)%path.length],segments=Math.ceil(V(...a).distanceTo(V(...d))/7);
  for(let k=0;k<segments;k++){
   let p=V(...a).lerp(V(...d),k/segments);
   cyl(guide,gold,0,p.y,p.z,2.1,12,'x',8)
  }
  for(let side of [-1,1])rod(guide,steel,[side*4,a[1],a[2]],[side*4,d[1],d[2]],2.45,6);
 }
 for(let d of [-1,1]){
   rod(guide,dark,[0,52,d*33],[0,212,d*(axes+30)],5,8);
   for(let y of [63,193])cyl(guide,steel,7,y,d*(y===63?35:axes+26),8,23,'x',14)
 }
 cyl(lid,black,xoff-span*.3,298,depth*.64,18,14);cyl(lid,brass,xoff-span*.3,306,depth*.64,15,3);
 box(lid,dark,xoff-span*.3,310,depth*.64,29,6,8,2);
 for(let j=0;j<=spec.length;j++){
  let x=xoff+j*spacing-span/2;
  box(cap,iron,x,236,-F*depth*.43,9,68,depth*.92,3);
  box(cap,cut,x,219,0,7,47,2,.8);
  box(caseB,iron,x,138,-F*12,7,120,31,2);
  box(inside,cut,x,139,3*F,6,120,2,.6);
  for(let y of [91,184])cyl(inside,dark,x,y,5*F,2.35,3,'z',10)
 }
}
buildCore();for(let [b,a] of centres.entries())buildBank(a,b);
