const head=layer('07 · Cylinder head','head',[0,145,-45]),headCover=layer('08 · Valve cover','head',[0,233,26],'outside'),headCut=layer('09 · Gasket section','head',[0,145,-45],'cut'),valves=layer('10 · Valvetrain','valves',[0,140,20]),timing=layer('11 · Timing chain','timing',[-114,60,0]),plug=layer('12 · Ignition','spark',[0,205,0]),inj=layer('13 · Direct injection','fuel',[0,142,54]),intake=layer('14 · Intake manifold','intake',[0,67,182],'outside');
const cams=[],lifters=[];
for(let s of [-1,1]){
 let g=s===-1?head:headCover;
 for(let [y,h,d,z,m] of [[221,2,86,43,dark],[227,9,83,43,alu],[255,50,37,69,satin],[281,7,93,46,alu],[308,50,12,88,iron],[338,11,96,48,satin],[345,3,95,48,black],[355,16,92,46,iron],[365,5,85,42,black]]){
  box(g,m,0,y,s*z,378,h,d,2)
 }
 for(let x of [-178,-88,0,88,178]){
  box(g,satin,x,260,s*46,13,65,88,3);
  box(g,steel,x,308,s*89,12,57,15,2);
  for(let y of [239,261,321])bolt(g,x,y,s*94,'z',5);
  for(let dz of [11,76])bolt(g,x,368,s*dz,'y',5,alu);
  box(g,iron,x,357,s*45,17,14,92,4)
 }
 for(let x of xs)for(let y of [238,268,298,310])box(g,iron,x,y,s*91,73,4,8,1.5)
}
for(let x of [-182,-88,0,88,182]){
 box(headCut,cut,x,253,0,11,64,2,1);box(headCut,cut,x,345,0,13,23,2,1);
 for(let y of [240,268]){cyl(headCut,dark,x,y,1,4,2,'z');cyl(headCut,port,x,y,2,3,1,'z')}
}
for(let x of xs){
 for(let side of [-1,1]){
  let xx=x+side*25;box(headCut,cut,xx,225,0,40,7,2,1).rotation.z=-side*.15;
  box(head,satin,xx,227,-21,39,8,43,2).rotation.z=-side*.15
 }
 // Plug, terminal and coil body
 for(let [y,r,d,m,n] of [[227,4,11,ceramic],[222,1.2,5,mirror],[235,7,16,steel],[247,9,9,mirror,6],[266,6.6,32,ceramic],[312,10.6,67,black],[349,13,10,dark],[362,16,23,black]]){
  cyl(plug,m,x,y,0,r,d,'y',n||22)
 }
 for(let j=0;j<7;j++)tor(plug,steel,x,228+1.6*j,0,7,.6,'y',16);
 for(let j=0;j<5;j++)tor(plug,ceramic,x,258+3.6*j,0,6.4,1.15,'y',16);
 box(plug,red,x,378,0,43,22,44,5);box(plug,dark,x,375,-30,29,16,34,3);
 box(plug,black,x,389,0,27,1.7,22,.6);
 for(let j=-1;j<2;j++)box(plug,steel,x+j*6,390,0,3,1,14);
 tube(plug,black,[[x,375,-44],[x+5,376,-59],[x+20,375,-70]],4);
 let fi=group(inj,'Injector '+x,x,223,32);fi.rotation.x=1.11;
 for(let [y,r,h,m] of [[2,3.8,11,mirror],[16,5.6,19,steel],[28,8,7,brass],[41,9,21,steel],[58,8,15,dark],[71,6,14,mirror]]){
  cyl(fi,m,0,y,0,r,h,'y',20)
 }
 box(fi,black,0,54,-10,13,19,18,2);tor(fi,brass,0,65,0,7,1,'y');
}
rod(plug,black,[-169,375,-70],[176,375,-70],6);
for(let x of [-168,-88,0,88,168])ring(plug,steel,x,375,-70,7,5.9,5,'x',18);
cyl(inj,mirror,0,257,100,8,361,'x',32);
for(let x of xs){
 cyl(inj,brass,x,257,100,11,16,'x',10);cyl(inj,steel,x,257,100,9.5,23,'x');
}
for(let x of [-166,0,166]){box(inj,iron,x,264,95,15,34,17,2);bolt(inj,x,272,104)}
tube(inj,steel,[[178,257,100],[201,257,100],[203,285,87],[204,327,68],[191,327,46]],4,28);
const CY=326,CZ=46;
for(let s of [-1,1]){
 let cam=group(valves,s===1?'Intake cam':'Exhaust cam',0,CY,s*CZ);cams.push(cam);
 cyl(cam,mirror,0,0,0,10.3,423,'x');
 for(let x of [-177,-88,0,88,177]){
  cyl(cam,steel,x,0,0,14.7,24,'x');
  box(valves,iron,x,305,s*CZ,20,36,49,6);
  ring(valves,satin,x,CY,s*CZ,21,14.8,20,'x');
  for(let dz of [-19,19]){
   cyl(valves,alu,x,326,s*CZ+dz,5.8,34);bolt(valves,x,343,s*CZ+dz,'y',5)
  }
 }
 for(let [i,x] of xs.entries())for(let j of [-1,1]){
  let X=x+j*17.4;
  let lobe=group(cam,'Lobe',X);lobe.rotation.x=PI-(firing[i]+(s===1?451:266))*rad/2+s*.27;
  let pts=[];for(let j=0;j<36;j++){let a=tau*j/36,r=14+9*max(0,cos(a))**4;pts.push([r*sin(a),r*cos(a)])}
  poly(lobe,steel,0,0,0,pts,13,.4,'zy');cyl(lobe,mirror,0,0,0,13,15,'x',24);
  let holder=group(valves,'Guide',X,225,s*16.5);holder.rotation.x=s*.272;
  let stem=group(holder,'Valve'),spring=group(holder,'Spring',0,40,0);
  lifters.push({i,s,stem,spring});
  lathe(stem,mirror,0,0,0,[[0,-2],[13.2,-2],[14,-.7],[14,1.3],[8,3],[4,6],[3.1,10],[3.1,84],[0,84]],'y',24);
  ring(holder,bronze,0,2,0,15,13,2,'y',24);
  cyl(holder,brass,0,31,0,5.4,24,'y',16);cyl(holder,steel,0,40,0,11,4,'y',20);
  for(let [y,r,h,m] of [[79,11,4,alu],[82,7,3,steel],[84,5,3,mirror]])cyl(stem,m,0,y,0,r,h,'y',18);
  cyl(stem,steel,0,85,0,6.7,16,'x',18);
  let pts2=[];for(let k=0;k<=76;k++){let a=tau*6.5*k/76;pts2.push([8.1*cos(a),1.6+36*k/76,8.1*sin(a)])}
  tube(spring,mirror,pts2,1.63,78,6)
 }
}
for(let [x,r,h,m] of [[193,25,11,steel],[208,21,24,iron],[225,18,10,alu],[236,13,14,mirror],[248,15,10,black]])cyl(head,m,x,326,46,r,h,'x');
for(let i=0;i<6;i++)bolt(head,199,326+19*cos(tau*i/6),46+19*sin(tau*i/6),'x',3.3);
for(let x of xs){
 tube(intake,black,[[x,253,69],[x,244,124],[x,213,167],[x,144,167],[x,124,132]],21,25,24);
 for(let dy of [-1,1])tor(intake,iron,x,177+dy*17,167,21,1.8,'y');
}
box(intake,black,0,126,133,362,59,68,17);
for(let j=0;j<12;j++)box(intake,iron,-160+j*29,125,133,4,62,70,2);
cyl(intake,satin,193,126,133,34,50,'x');ring(intake,steel,226,126,133,32,27,28,'x');
cyl(intake,brass,232,126,133,26.8,3,'x').rotation.z+=.62;
box(intake,dark,202,99,106,38,53,43,5);
for(let z of [-47,47])box(headCover,black,0,374,z,352,18,66,8);
cyl(headCover,black,-104,396,47,30,22);cyl(headCover,brass,-104,408,47,20,3);box(headCover,black,-104,411,47,49,7,10,3);
