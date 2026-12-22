const casing=layer('01 · Block','block',[0,0,-88]),shell=layer('02 · Front casting','block',[0,0,110],'outside'),slice=layer('03 · Cut edges','block',[0,0,-88],'cut'),sump=layer('04 · Oil pan','block',[0,-138,0]),crank=layer('05 · Crankshaft','crank',[0,-36,38]),shaft=group(crank,'Crank'),rods=layer('06 · Rods and pistons','piston',[0,46,109]),pistons=[],conrods=[];
function cast(g,dir){
 let out=[[-190,0],[-190,dir*68],[-174,dir*76],[-138,dir*76],[-124,dir*68],[145,dir*68],[161,dir*78],[184,dir*75],[190,dir*52],[190,0]];
 for(let i=3;i>=0;i--)for(let j=0;j<=32;j++)out.push([xs[i]+41.88*cos(j*PI/32),dir*41.88*sin(j*PI/32)]);
 poly(g,iron,0,156,0,out,128,0,'xz');
 for(let y of [94,198,217])poly(g,y===217?alu:steel,0,y,0,out,5,0,'xz');
 for(let x of xs){
  ring(g,steel,x,155,0,41.83,41.25,129,'y',42,dir>0?-PI/2:PI/2,PI,.04);
  for(let dx of [-28,0,28])box(g,iron,x+dx,148,dir*69,6,103,12,2);
  for(let y of [115,178])bolt(g,x,y,dir*76,'z',6);
 }
 box(g,iron,0,1,dir*87,376,183,16,5);
 for(let y of [-83,-9,74])box(g,steel,0,y,dir*96,377,7,9,2);
 for(let x of [-176,-88,0,88,176]){
  box(g,iron,x,29,dir*90,14,144,24,4);
  for(let dx of [-40,40])rod(g,iron,[x,25,dir*95],[x+dx*.74,-78,dir*95],5,8);
  for(let y of [-60,52])cyl(g,steel,x,y,dir*99,9,11,'z',16)
 }
 for(let x of [-183,183])box(g,iron,x,4,dir*43,15,175,84,5);
}
cast(casing,-1);cast(shell,1);
for(let x of [-176,-88,0,88,176]){
 let side=abs(x)===176,xx=side?x*1.037:x;
 box(slice,cut,xx,155,0,side?15:5.25,129,1.1,.35);
 for(let y of [101,213])box(slice,alu,xx,y,.61,side?13:4.7,3,1,.2);
 if(side){box(slice,cut,x*1.04,0,1,14,181,1);for(let y of [-73,70,124,186])cyl(slice,dark,xx,y,1.6,4,1,'z',18)}
 box(casing,iron,x,-2,-55,19,64,48,4);
 ring(casing,iron,x,0,0,38,27,19,'x',36,PI/2,PI);
}
// Sump rim, windage tray, bearing saddles, cast stiffeners, galleries
for(let x of [-176,-88,0,88,176]){
 let side=abs(x)===176;
 poly(casing,iron,x,0,0,[[-81,-82],[-81,99],[-45,99],[-27,51],[0,38],[0,-40],[-24,-53],[-31,-82]],side?12:18,1.3,'zy');
 ring(casing,satin,x,0,0,37,27.2,21,'x',40,PI/2,PI);
 box(casing,iron,x,55,-41,18,70,25,4);
 box(casing,steel,x,82,-23,16,12,44,2);
 box(casing,iron,x,-59,-18,18,48,38,3);
 box(casing,steel,x,-49,2,18,20,7,2);
 bolt(casing,x,-47,6,'z',6,alu);
 bolt(casing,x,81,1,'z',4,brass);
 for(let y of [-70,62])cyl(casing,dark,x,y,-27,6,20,'x');
 tube(casing,brass,[[x,76,-17],[x+5,73,-15],[x+(x<0?14:-14),75,-16],[x+(x<0?18:-18),84,-12]],2.2,12);
}
for(let x of xs){
 for(let y of [-66,45]){cyl(casing,iron,x,y,-78,19,6,'z');ring(casing,dark,x,y,-73,15,12,5,'z');cyl(casing,steel,x,y,-71,10,3,'z')}
 for(let a of [-1,1])rod(casing,iron,[x+30*a,77,-79],[x,50,-79],5,8)
}
box(sump,black,0,-86,0,360,7,179,3);
box(sump,dark,0,-82,0,344,5,170,2);
for(let z of [-92,91]){
 box(sump,iron,0,-85,z,374,8,11,2);
 for(let x=-170;x<=170;x+=34)bolt(sump,x,-81,z,'y',4,steel)
}
for(let x of [-177,177])box(sump,iron,x,-86,0,14,9,180,2);
for(let x of xs){
 for(let z of [-56,-37,37,56])box(sump,rubber,x,-78,z,68,4,10,2);
 box(sump,iron,x,-80,1,7,4,142,1)
}
for(let y of [-91,-98]){
 box(sump,y===-91?iron:dark,0,y,0,384,6,206,3);
 for(let x=-174;x<=174;x+=29)bolt(sump,x,y+2,99,'z',4)
}
let pan=[[-182,-101],[182,-101],[180,-117],[164,-145],[141,-153],[-62,-153],[-81,-130],[-158,-130],[-182,-115]];
poly(sump,black,0,0,0,pan,176,3);
for(let i=-8;i<=8;i++){
 let h=i<-3?20:i===-3?32:43;box(sump,iron,i*19,-103-h/2,88,5,h,7,2)
}
for(let z of [-88,88])box(sump,dark,0,-110,z,354,5,7,2);
cyl(sump,steel,124,-134,92,11,8,'z');bolt(sump,124,-134,96,'z',8,brass);
for(let x of [-176,-88,0,88,176]){
 cyl(shaft,mirror,x,0,0,26,27,'x',44);
 for(let dx of [-11,11])ring(shaft,steel,x+dx,0,0,28,25,3,'x');
}
for(let i=0;i<4;i++){
 let x=xs[i],pin=group(shaft,'Throw '+(i+1),x);pin.rotation.x=-firing[i]*rad;
 cyl(pin,mirror,0,R,0,23.5,35,'x');
 for(let sign of [-1,1]){
  let plate=sign*22;
  poly(pin,steel,plate,0,0,[[-31,5],[-24,50],[-18,61],[-7,67],[7,67],[18,61],[24,50],[31,5],[45,-39],[37,-55],[16,-65],[-16,-65],[-37,-55],[-45,-39]],13,1.7,'zy');
  cyl(pin,iron,plate+sign*7,R,0,14,1,'x');cyl(pin,dark,plate+sign*7.7,R,0,9,.5,'x');
  for(let a of [-1,1])cyl(pin,dark,plate+sign*7.1,-43,a*21,5,1,'x',18);
  poly(pin,iron,plate,0,0,[[-41,-39],[-34,-53],[-16,-62],[16,-62],[34,-53],[41,-39],[26,-26],[-26,-26]],15,1,'zy')
 }
 let r=group(rods,'Connecting rod '+(i+1),x),p=group(rods,'Piston '+(i+1),x);
 conrods.push(r);pistons.push(p);
 ring(r,alu,0,0,0,30,23.7,25,'x');ring(r,gold,0,0,0,24,23.5,26,'x');
 for(let sign of [-1,1]){
  box(r,satin,0,-3,sign*27,22,18,10,2);
  cyl(r,dark,0,-8,sign*27,5,21);cyl(r,mirror,0,-18,sign*27,6,7,'y',6)
 }
 poly(r,satin,0,0,0,[[-20,20],[-11,43],[-8,122],[-11,133],[11,133],[8,122],[11,43],[20,20]],10,1.35,'zy');
 for(let sign of [-1,1]){
  rod(r,alu,[0,22,sign*15],[0,42,sign*9],5,8);
  box(r,alu,0,83,sign*8.6,18,89,4.6,1.3).rotation.x=-sign*.022;
 }
 for(let a of [-1,1]){
  box(r,iron,0,81,a*10.79,8,68,.65,.3).rotation.x=-a*.022;
  box(r,steel,0,81,a*11.2,6,65,.4,.15).rotation.x=-a*.022;
  bolt(r,0,11,a*28,'z',3.3,steel)
 }
 ring(r,steel,0,L,0,16,11,21,'x');ring(r,brass,0,L,0,11.8,11,22,'x');
 // Crown, lands, three ring packs and two relieved skirts
 lathe(p,alu,0,0,0,[[35,-3],[40,-3],[40,9],[40.9,10],[40.9,26.8],[39,28.7],[29,28.7],[25,26],[18,25],[0,25]],'y',64);
 for(let y of [13,18.3,23]){
  ring(p,dark,0,y,0,41.05,40.5,y===13?3.9:2.55);
  ring(p,mirror,0,y+.34,0,41.16,40.99,1.04);
 }
 for(let s of [0,PI]){
  lathe(p,satin,0,0,0,[[36,-18],[39,-18],[40.65,-16],[40.7,10],[36,10],[36,-18]],'y',26,s-.84,1.68);
  ring(p,iron,0,-6,0,40.85,40.64,16,'y',20,s-.55,1.1);
  for(let j=0;j<3;j++)ring(p,steel,0,-9+3*j,0,40.94,40.78,.65,'y',14,s-.4,.8)
 }
 for(let s of [-1,1]){
  ring(p,alu,s*23,0,0,17,10.99,23,'x');
  ring(p,black,s*35,0,0,13,10.7,1.5,'x');
  ring(p,mirror,s*36,0,0,11.5,9,2,'x')
 }
 for(let a of [-1,1])for(let b of [-1,1]){
   cyl(p,steel,a*18,27.89,b*21,8.2,.5,'y',24)
 }
 for(let y of [5,7,9,17,20,26])ring(p,steel,0,y,0,41.03,40.5,.36,'y',56);
 for(let j=0;j<20;j++)cyl(p,dark,41*sin(tau*j/20),12,41*cos(tau*j/20),.77,.7,'z',8).rotation.y=tau*j/20;
 ring(p,mirror,0,0,0,10.97,6.6,74,'x')
}
for(let [x,r,h,m] of [[-201,22,33,steel],[-232,28,28,dark],[-246,62,20,black],[-257,56,4,steel],[-262,34,8,dark],[-267,16,7,mirror],[200,31,34,steel],[219,111,12,iron],[228,102,7,steel],[233,46,6,dark]]){
 cyl(shaft,m,x,0,0,r,h,'x',r>45?72:32)
}
for(let k=0;k<6;k++)ring(shaft,steel,-254+k*3,0,0,63,61,1.4,'x',64);
for(let r of [41,52])tor(shaft,mirror,-259,0,0,r,1.1,'x');
cyl(shaft,iron,-273,0,0,13,7,'x',6);
for(let r of [47,64,94,105])tor(shaft,steel,212,0,0,r,1.7,'x',72);
for(let i=0;i<12;i++){
 let a=tau*i/12;
 cyl(shaft,dark,212,80*cos(a),80*sin(a),11,3,'x');
 cyl(shaft,black,210,80*cos(a),80*sin(a),9,2,'x')
}
for(let i=0;i<96;i++)box(shaft,steel,219,112*cos(tau*i/96),112*sin(tau*i/96),12,5,4,.65).rotation.x=tau*i/96;
for(let i=0;i<10;i++){
 let a=i*tau/10;bolt(shaft,236,36*cos(a),36*sin(a),'x',6);cyl(shaft,dark,232,78*cos(a),78*sin(a),13,2,'x');
 cyl(shaft,black,-260,44*cos(a),44*sin(a),5.5,3,'x')
}
