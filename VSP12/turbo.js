const turbo=layer('15 · Turbocharger','turbo',[142,48,-34]),charge=group(turbo,'IS family',268,216,-120);
charge.rotation.y=-.23;
const rotor=group(charge,'Rotor');
function snail(z,material,r,w){
 let p=[],id=[],N=70,K=20;
 for(let j=0;j<=N;j++){
  let t=j/N,a=t*PI*1.93,u=r+w*.48*t,b=w*(.48+.65*t);
  for(let k=0;k<=K;k++){
   let c=k*tau/K,v=u+b*cos(c);p.push(v*sin(a),v*cos(a),z+b*sin(c));
   if(j&&k){let l=j*(K+1)+k;id.push(l-K-2,l-1,l,l-K-2,l,l-K-1)}
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(id);geo.computeVertexNormals();mesh(charge,material,geo);
}
function wheel(g,z,n,m,r,h){
 for(let j=0;j<n;j++){
  let p=[],idx=[],N=10,K=7;
  for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){
   let f=i/N,d=k/K,a=tau*j/n+1.12*f-.34*d+.4*f*d,R=r*(.17+.8*f-.39*f*d);
   p.push(R*cos(a),R*sin(a),z+h*((1-f)**2*.56+.58*d));
   if(i*k){let u=i*(K+1)+k;idx.push(u-K-2,u-1,u,u-K-2,u,u-K-1)}
  }
  let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setIndex(idx);b.computeVertexNormals();mesh(g,m,b)
 }
 lathe(g,m,0,0,z,[[0,0],[r,0],[.5*r,.1*h],[r*.3,h*.35],[r*.18,h],[0,h]],'z')
}
snail(34,alu,45,19);snail(-50,bronze,42,19);
for(let [z,r,h,m] of [[-60,42,19,bronze],[-34,41,12,iron],[-24,32,12,steel],[-10,27,34,dark],[8,37,8,steel],[14,45,6,iron],[21,47,9,satin]])cyl(charge,m,0,0,z,r,h,'z',56);
cyl(rotor,steel,0,0,0,4,140,'z');
wheel(rotor,28,12,mirror,34,32);let hotWheel=group(rotor,'Turbine wheel',0,0,-68);hotWheel.rotation.x=PI;
wheel(hotWheel,0,11,bronze,32.4,29);
cyl(hotWheel,steel,0,0,30,7,8,'z',8);
cyl(hotWheel,dark,0,0,34,3,2,'z');
lathe(charge,alu,0,0,0,[[39,21],[41,34],[40,50],[34,58],[32,65],[32,76],[34,78],[34,82],[28,82],[27,64],[29,51],[36,40],[36,24],[39,21]],'z',64);
for(let z of [65,75,82])tor(charge,mirror,0,0,z,32,1.3);
cyl(rotor,mirror,0,0,64,5.6,11,'z',8);cyl(rotor,brass,0,0,72,5.4,6,'z',6);
for(let j=0;j<7;j++){
 let a=tau*j/7;bolt(charge,42*cos(a),42*sin(a),53,'z',4,steel)
}
tube(charge,alu,[[-20,49,34],[28,58,34],[76,54,34],[92,28,34],[93,-10,34]],20,30,24);
for(let y of [-8,-2,7])ring(charge,steel,93,y,34,21.5,19,3);
tube(charge,black,[[93,-8,34],[93,-51,34],[80,-88,15],[50,-115,-19]],18,24,18);
cyl(charge,steel,93,-16,34,19,9);
ring(charge,bronze,0,0,-88,40,33,25,'z');
ring(charge,steel,0,0,-102,45,33,6,'z');
for(let i=0;i<6;i++)cyl(charge,dark,39*cos(i*tau/6),39*sin(i*tau/6),-105,3,2,'z',12);
box(charge,iron,-23,-58,-4,102,24,32,4);box(charge,black,-50,-67,1,63,29,44,6);
cyl(charge,steel,-15,-67,1,12,18,'x');cyl(charge,mirror,9,-67,1,3.2,45,'x');
rod(charge,steel,[31,-67,1],[39,-50,-35],4);
for(let y of [239,268])tube(turbo,iron,[[5,y,-76],[36,y,-116],[84,y-7,-161],[130,246,-178],[170,253,-178],[263,268,-169]],17,30,18);
box(turbo,bronze,138,248,-176,12,57,51,4);
for(let y of [228,267])for(let z of [-194,-157])bolt(turbo,145,y,z,'x',4.2);
tube(turbo,steel,[[141,81,-90],[173,101,-123],[237,134,-136],[265,163,-136],[269,200,-136]],6);
tube(turbo,brass,[[121,315,-98],[164,307,-121],[214,285,-136],[264,237,-132]],3.8);
for(let x of [-120,-48,42,108])tube(head,iron,[[x,254,-72],[x,258,-92],[x*.5,254,-102],[8,251,-103]],15,18,14);
// Reinforcing ribs and hose connections
for(let j=0;j<7;j++){
 let a=tau*(j+.5)/7;
 rod(charge,satin,[31*cos(a),31*sin(a),64],[43*cos(a),43*sin(a),44],2.7,8,5.2);
}
for(let y of [-20,-24])ring(charge,steel,93,y,33,19.5,17,1.3,'y',28);
ring(charge,dark,48,-115,-19,20,15,13,'x');
cyl(charge,rubber,39,-115,-19,15,1,'x');
for(let j of [0,1,2]){
 let x=-126+j*88;
 cyl(casing,iron,x,18,-99,19,7,'z');
 ring(casing,dark,x,18,-104,17,14,4,'z');cyl(casing,steel,x,18,-106,12,4,'z');
}
for(let x of [-176,-88,0,88,176])for(let y of [-60,52,153,190]){
 let z=y>100?-76:-108;
 cyl(casing,steel,x,y,z,6,9,'z',6);cyl(casing,rubber,x,y,z-5,3,2,'z',6)
}
for(let z of [0,4])tube(casing,z?iron:dark,[[-178,113,-72],[-174,89,-106-z],[-160,61,-113-z],[-66,50,-115-z],[2,34,-125-z],[104,40,-114-z],[162,61,-99]],z?3:6);
for(let x of [-155,-88,-22,54,102]){
 let y=x<-100?60:x<0?48:38;
 box(casing,iron,x,y,-109,12,22,17,2);cyl(casing,steel,x,y,-118,6,5,'z',6)
}
tube(head,steel,[[199,290,-89],[192,303,-104],[82,304,-105],[21,288,-111],[-71,297,-100],[-118,306,-96]],5);
for(let x of [-156,-98,-54,0,54,98,156])box(head,steel,x,351,-96,15,27,9,3);
for(let v=0;v<4;v++)cyl(charge,steel,42+v*3,-115,-19,21,1,'x');
for(let x of [-159,159])for(let s of [-1,1]){
 box(head,iron,x,298,s*74,18,38,19,4);
 bolt(head,x,316,s*74,'y',6)
}
for(let x of xs){
 for(let z of [1,-1]){
   tube(intake,dark,[[x+z*13,256,89],[x+z*13,250,124],[x+z*13,218,165],[x+z*13,144,167]],9.5,24,12)
 }
 for(let y of [162,167,196,201])tor(intake,iron,x,y,166,21.5,1.22,'y',30);
 for(let x2 of [-31,31])bolt(intake,x+x2,117,166,'z',4);
 box(intake,black,x,264,114,20,26,32,3);box(intake,iron,x,263,132,15,12,6,2)
}
tube(intake,black,[[-161,270,131],[-53,270,137],[85,270,137],[158,272,135],[176,302,101],[151,341,88]],5);
for(let x of xs)ring(intake,steel,x,270,136,6,4,5,'x',20);
for(let x of [-168,-85,0,85,168])for(let y of [-53,48])bolt(shell,x,y,104,'z',6.3);
tube(shell,dark,[[-148,198,68],[-162,151,73],[-143,52,115],[-110,-8,118],[16,-6,121],[78,18,108],[168,47,105]],8);
for(let x of [-83,-40,15])ring(shell,steel,x,-6,120,10,7,5,'x',24);
for(let x of [-147,-72,0,72,147])for(let s of [-1,1])box(headCover,dark,x,381,s*45,6,7,65,2);
pack();
const throwsByCylinder=shaft.children.filter(g=>g.name.startsWith('Throw '));
function runMotor(angle,rot,cc=1984){
 shaft.rotation.x=angle*rad;rotor.rotation.z=rot;
 for(let c of cams)c.rotation.x=angle*rad/2;
 for(let [i,o] of gears.entries())o.rotation.x=angle*rad/(i?2:1);
 // Keep deck height constant in the educational cutaway.
 const radius=cc===1798?42.05:R,length=L+(R-radius);
 let states=xs.map((x,i)=>kinematics(angle,i,radius,length));
 for(let [i,v] of states.entries()){
  throwsByCylinder[i].position.y=(radius-R)*(i===0||i===3?1:-1);
  conrods[i].scale.y=length/L;
  pistons[i].position.y=v.p;conrods[i].position.set(xs[i],v.y,v.z);conrods[i].rotation.x=v.swing
 }
 for(let {stem,spring,i,s} of lifters){
  let h=s===1?states[i].inlet:states[i].outlet;stem.position.y=-h;spring.scale.y=1-h/39
 }
 positionChain(angle);return states
}
