const gears=[],chainX=-214;
for(let z of [0,-CZ,CZ]){
 let r=z?42:21,N=z?36:18,y=z?CY:0,g=group(timing,'Phaser '+z,chainX,y,z);gears.push(g);
 cyl(g,steel,0,0,0,r-2,10,'x',56);
 for(let i=0;i<N;i++){let a=tau*i/N;box(g,gold,0,(r-1)*cos(a),(r-1)*sin(a),8,5.6,3.8,.6).rotation.x=a}
 cyl(g,dark,-7,0,0,r*.82,5,'x',48);
 cyl(g,satin,-12,0,0,r*.71,8,'x',48);
 tor(g,mirror,-16,0,0,r*.66,1.4,'x');
 if(z)for(let k=0;k<6;k++){
  let a=k*tau/6;cyl(g,iron,-16,21*cos(a),21*sin(a),6,1.5,'x',16);cyl(g,dark,-17,21*cos(a),21*sin(a),3,1.8,'x',6)
 }
 cyl(g,steel,-18,0,0,12,6,'x');cyl(g,mirror,-23,0,0,9,5,'x',6);cyl(g,black,-26,0,0,5,1,'x',6);
}
const segments=[];let chainLen=0;
function add(len,fn){segments.push({start:chainLen,end:chainLen+len,fn});chainLen+=len}
function chainLine(y,z,Y,Z){let a=Math.atan2(y-Y,Z-z);add(Math.hypot(Y-y,Z-z),k=>[y+(Y-y)*k,z+(Z-z)*k,a])}
function chainArc(y,z,r,a,b){add(r*(b-a),k=>{let u=a+(b-a)*k;return [y+r*cos(u),z+r*sin(u),u]})}
let beta=PI/2+Math.atan2(CZ,CY)+Math.asin(21/Math.hypot(CZ,CY)),my=CY+42*cos(beta),mz=CZ+42*sin(beta),by=21*cos(beta),bz=21*sin(beta);
chainLine(CY+42,-CZ,CY+42,CZ);chainArc(CY,CZ,42,0,beta);chainLine(my,mz,by,bz);chainArc(0,0,21,beta,tau-beta);chainLine(by,-bz,my,-mz);chainArc(CY,-CZ,42,tau-beta,tau);
const count=Math.round(chainLen/(tau*21/18)),pitch=chainLen/count,pose=new T.Object3D(),links=[];
for(let j of [-1,1]){
 let a=new T.InstancedMesh(new T.BoxGeometry(2.7,7,pitch*.97),j<0?gold:steel,count);
 a.frustumCulled=false;timing.add(a);links.push(a)
}
let pinMesh=new T.InstancedMesh(new T.CylinderGeometry(2.45,2.45,17,10).rotateZ(PI/2),mirror,count);pinMesh.frustumCulled=false;timing.add(pinMesh);links.push(pinMesh);
function positionChain(angle){
 for(let i=0;i<count;i++){
  let d=(i*pitch+angle*rad*21)%chainLen,S=segments.find(v=>v.end>d),[y,z,a]=S.fn((d-S.start)/(S.end-S.start));pose.rotation.x=a;
  for(let j=0;j<3;j++){
   pose.position.set(chainX+[-6,6,0][j],y,z);pose.updateMatrix();links[j].setMatrixAt(i,pose.matrix)
  }
 }
 for(let o of links)o.instanceMatrix.needsUpdate=true
}
for(let s of [-1,1]){
 let d=group(timing,'Chain shoe',chainX,172,s*68);d.rotation.x=s*(beta-PI/2);
 box(d,dark,0,0,0,19,213,11,4);box(d,bronze,0,0,-s*5,18,212,4,2);
 for(let y of [-85,66]){
  box(d,iron,14,y,6*s,35,25,20,3);cyl(d,mirror,-6,y,s*7,8,14,'x');cyl(d,dark,-14,y,s*7,5,3,'x',6)
 }
}
box(headCover,black,-222,329,0,37,110,205,15);
for(let z of [-CZ,CZ]){cyl(headCover,dark,-247,326,z,32,14,'x');cyl(headCover,steel,-255,326,z,24,7,'x')}
