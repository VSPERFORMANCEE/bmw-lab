for(let p of parts){
 let {b,deg,x,face:F,id}=p,B=banks[b],stuff='Cylinder '+id+' · ';
 let sleeve=group(B.caseB,stuff+'Bore',x),seal=group(B.inside,stuff+'Cut',x),cover=group(B.lid,stuff+'Outer wall',x),top=group(B.cap,stuff+'Ignition',x);
 for(let g of [sleeve,seal,cover,top])g.rotation.x=p.cant*rad;
 let r=radius;
 for(let s of [-1,1]){
  let back=s===-F,t=back?sleeve:cover,start=s<0?PI/2:-PI/2;
  for(let [m,y,h,R0,R1] of [[steel,138,117,r+.85,r],[iron,138,116,r+3,r+.85],[satin,87,9,r+4,r+2],[alu,194,5,r+4,r+2],[dark,198,2,r+4,r],[alu,202,5,r+4,r]])ring(t,m,0,y,0,R0,R1,h,'y',23,start,PI,.22);
  for(let y of [111,134,157,174])ring(t,iron,0,y,0,r+4,r+2,3,'y',16,start,PI);
  box(seal,cut,s*(r+1.6),139,0,3.55,117,1.8,.4);
  box(seal,cut,s*(r*.56),201,0,r*.91,4,1.8,.4).rotation.z=-s*.12;
  for(let dx of [-13.4,13.4]){
   let v=group(top,'Guide',dx,200,s*14);v.rotation.x=s*.38;
   let stem=group(v,stuff+'Valve '+s),spring=group(v,stuff+'Spring',0,19);
   act.push({i:id-1,s,stem,spring});
   ring(v,bronze,0,2,0,11.8,10.6,2,'y',18);
   cyl(v,brass,0,15,0,4.6,12,'y',12);
   cyl(v,steel,0,20,0,8.5,2,'y',14);
   lathe(stem,mirror,0,0,0,[[0,-1.7],[10.7,-1.7],[11,.7],[3,4],[2.5,6],[2.5,46],[0,46]],'y',16);
   cyl(stem,steel,0,45,0,8.4,3,'y',16);
   cyl(stem,mirror,0,47,0,4.5,11,'x',14);
   let points=[];for(let j=0;j<=42;j++){let a=tau*5*j/42;points.push([6.7*cos(a),2+22*j/42,6.7*sin(a)])}
   tube(spring,alu,points,1.26,43,5)
  }
  if(vr){
   let rocker=group(top,'Follower',0,246,s*32);
   box(rocker,steel,0,0,-p.cant*1.95,18,6,36,2)
  }
 }
 for(let [y,rs,h,m] of [[201,3,7,ceramic],[210,6,14,mirror],[219,8,7,steel],[233,5.6,22,ceramic],[265,9.3,46,black],[287,12,11,iron]])cyl(top,m,0,y,0,rs,h,'y',y===219?6:16);
 for(let j=0;j<4;j++)tor(top,steel,0,205+j*2,0,6,.45,'y',14);
 box(top,red,0,299,0,35,18,29,4);box(top,black,0,303,-19*F,20,10,19,3);
 tube(top,black,[[0,302,-25*F],[3,299,-36*F],[14,289,-44*F]],3.8,10,8);
 let fi=group(top,'Nozzle',0,198,F*27);fi.rotation.x=F*1.12;
 for(let [y,rs,h,m] of [[3,3,9,mirror],[15,5,16,steel],[27,6.3,9,brass],[35,6.9,10,dark]])cyl(fi,m,0,y,0,rs,h,'y',16);
 let root=bank(stuff+'Piston assembly','rods',deg,43,b);root.userData.row=p.row;
 let P=group(root,'Piston '+id,x),rodG=group(root,'Rod '+id,x);
 ring(rodG,satin,0,0,0,22,17,17,'x',28);ring(rodG,gold,0,0,0,17.4,16.9,18,'x',26);
 for(let d of [-1,1]){
  box(rodG,alu,0,0,d*20,17,11,9,1.6);cyl(rodG,dark,0,-7,d*20,3.5,17,'y',10);cyl(rodG,mirror,0,-14,d*20,4.4,5,'y',6);
  rod(rodG,satin,[0,15,d*13],[0,37,d*7],4,8);
  box(rodG,alu,0,74,d*7,15,82,4,1.2).rotation.x=-d*.023;
 }
 poly(rodG,steel,0,0,0,[[-15,15],[-9,40],[-7,111],[-10,123],[10,123],[7,111],[9,40],[15,15]],10,1,'zy');
 ring(rodG,steel,0,L,0,13,9,17,'x',24);ring(P,mirror,0,0,0,9,5.5,2*r-6,'x',20);
 lathe(P,alu,0,0,0,[[r-6,-4],[r-1,-4],[r-.5,8],[r-.5,24],[r-2,26],[r*.67,26],[r*.55,23],[0,23]],'y',36);
 for(let y of [10,16,21]){
  ring(P,dark,0,y,0,r-.25,r-.8,3,'y',36);ring(P,mirror,0,y+.34,0,r-.12,r-.42,1,'y',36)
 }
 for(let s of [0,PI]){
  ring(P,steel,0,-6,0,r-.8,r-4,20,'y',16,s-.74,1.48);
  ring(P,iron,0,-8,0,r-.58,r-.86,12,'y',16,s-.52,1.04)
 }
 for(let d of [-1,1]){
  ring(P,satin,d*(r*.5+.9),0,0,13.5,9,r-9,'x',22);
  ring(P,dark,d*(r-3),0,0,10,8.5,2,'x',22)
 }
 units.push({P,rodG,root,p})
}
dynamic.push(...units.flatMap(u=>[u.P,u.rodG]),...act.flatMap(o=>[o.stem,o.spring]),...cams,...camWheels);
pack();
function stateAt(a,p){
 let t=(a+1440-p.phase)%720,z=R*sin(t*rad),y=R*cos(t*rad);
 return {t,z,y,p:y+sqrt(L*L-z*z),swing:-Math.asin(z/L)}
}
function tick(angle){
 shaft.rotation.x=angle*rad;
 for(let cam of cams)cam.rotation.x=angle*rad/2;
 for(let cam of camWheels)cam.rotation.x=angle*rad*(cam.userData.crank?1:.5);
 let states=[];
 for(let {P,rodG,p} of units){
  let s=stateAt(angle,p);states.push(s);P.position.y=s.p;rodG.position.set(p.x,s.y,s.z);rodG.rotation.x=s.swing
 }
 for(let {i,s,stem,spring} of act){
  let t=states[i].t,c=s===1?451:266;
  let h=abs(t-c)<110?7*cos((t-c)*PI/220)**2:0;stem.position.y=-h;spring.scale.y=1-h/24
 }
 return states
}
tick(68);
return {spec,colors,sceneRoot,groups,layers,rigid,dynamic,pieces,units,shaft,cams,tick,stateAt,banks,parts,R,L,radius};
