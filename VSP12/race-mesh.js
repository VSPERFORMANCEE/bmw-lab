// VSP originals and CC BY 4.0 exteriors. Credits are embedded in
// each binary and shown in Battle's footer. Coordinates in metres, +X forward.
const modelFile=c=>raceFiles[c.id];
function raceCredits(slots){
 const box=document.getElementById('meshAuthors');
 box.replaceChildren();
 let licensed=false;
 for(const file of new Set(slots.map(s=>modelFile(s.c)).filter(Boolean))){
  const [title,author,url,original]=raceAuthors[file],link=document.createElement('a');
  if(!original)licensed=true;
  link.href=url;link.target='_blank';link.rel='noopener';
  link.textContent=title+' · '+author.split(' (')[0];
  box.append(link,document.createElement('br'))
 }
 document.getElementById('meshLicense').hidden=!licensed;
 document.getElementById('credits').hidden=!box.childElementCount
}
const meshRequests=new Map();
function raceMesh(file){
 if(meshRequests.has(file)){
  const cached=meshRequests.get(file);
  meshRequests.delete(file);meshRequests.set(file,cached);
  return cached
 }
 // Keep a few recent starting grids when browsing on a phone.
 if(meshRequests.size>=12)meshRequests.delete(meshRequests.keys().next().value);
 {
  const request=fetch(file).then(res=>{
   if(!res.ok)throw Error('HTTP '+res.status);
   return res.arrayBuffer()
  }).then(bytes=>{
   const size=new DataView(bytes).getUint32(0,true);
   const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)));
   let at=4+size+size%2;
   const chunks=meta.chunks.map(([key,n,k])=>{
    const coords=new Int16Array(bytes,at,n*3);at+=6*n;
    const normals=new Int8Array(bytes,at,n*3);at+=3*n+n%2;
    const index=new Uint16Array(bytes,at,k);at+=2*k;
    return {key,positions:Float32Array.from(coords,x=>x/10000),normals,index}
   });
   if(at!==bytes.byteLength||!chunks.length)throw Error('Invalid mesh');
   return {...meta,chunks}
  }).catch(e=>{if(meshRequests.get(file)===request)meshRequests.delete(file);throw e});
  meshRequests.set(file,request)
 }
 return meshRequests.get(file)
}
function raceBody(ctx,data,color){
 const {T,scene,group,mesh,phong,solid,box,tex,halo,metal,iron,carbon,white,red,glow}=ctx;
 const {length,height:h,width,R,axles}=data,w=width/2,L=length/2;
 const audi=data.title.startsWith('Audi');
 const car=group(scene),body=group(car),wheels=axles.map(x=>group(car,x,R,0));
 const glass=enamel(T,0x243650,true);
 glass.transparent=false;glass.depthWrite=true;
 const tire=new T.MeshPhongMaterial({color:0x10131b,specular:0x222534,shininess:14,side:T.DoubleSide});
 const mats={paint:enamel(T,color),glass,dark:carbon,iron,black:solid(0x060811),chrome:phong(0xd2d8e6,86,.31),
  led:white,metal,disc:phong(0x23252e,23,.06),rim:phong(0x606a79,57,.15),tire,red,ruby:phong(0x960015,60,.045),
  lamp:phong(0x243248,76,.32),plate:solid(0x0c1421)};
 for(const {key,positions,normals,index} of data.chunks){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(positions,3));
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  g.setIndex(new T.BufferAttribute(index,1));
  if(key.endsWith('*'))for(const axle of wheels)mesh(axle,g,mats[key.slice(0,-1)]);
  else mesh(body,g,mats[key])
 }
 if(data.generic){
  // Separate axles share geometry. Brake calipers stay fixed in the wheel arches.
  for(const s of [-1,1]){
   const z=s*width*.376;
   for(const x of axles){
    mesh(body,new T.CylinderGeometry(R*.56,R*.56,.028,28),mats.disc,x,R,z).rotation.x=Math.PI/2;
    box(body,red,x-R*.34,R+.018,z+s*.018,R*.18,R*.39,.024)
   }
   halo(body,L-.215,h*.46,s*width*.3,.67,.29,0xbadfff,.39);
   halo(body,-L+.17,h*.56,s*width*.31,.81,.31,0xff0529,.46)
  }
  raceShadows(ctx,car,length,width-.14,axles,w-.09);
  return {car,body,wheels,R,L,h,w}
 }
 const trim=group(body),{pipe,batch}=ctx;
 const plate=tex(512,104,(g,W,H)=>{
  g.fillStyle='#111627';g.fillRect(0,0,W,H);
  g.fillStyle='#ec072a';g.fillRect(10,9,142,86);
  g.fillStyle='#fff';g.font='italic 1000 55px Arial';g.fillText('VSP',23,72);
  g.font='900 72px Arial';g.textAlign='center';g.fillText(audi?'RS 7':'M5',326,78)
 });
 const plaque=new T.MeshBasicMaterial({map:plate});plaque.userData.ownMap=true;
 function sign(x,y){
  mesh(trim,new T.PlaneGeometry(.498,.101),plaque,x,y,0).rotation.y=Math.sign(x)*Math.PI/2
 }
 sign(audi?-2.377:-2.291,audi?.723:.804);
 if(!audi){
  sign(2.46,.46);
  const badge=tex(128,128,g=>{
   g.fillStyle='#050914';g.fillRect(0,0,128,128);
   g.translate(64,64);g.strokeStyle='#e2e4ff';g.lineWidth=4;
   g.beginPath();g.arc(0,0,61,0,Math.PI*2);g.stroke();
   for(let i=0;i<4;i++){
    g.fillStyle=i%2?'#ffffff':'#1386e4';g.beginPath();g.moveTo(0,0);g.arc(0,0,42,i*Math.PI/2,(i+1)*Math.PI/2);g.fill()
   }
  });
  const logo=new T.MeshBasicMaterial({map:badge});logo.userData.ownMap=true;
  const front=mesh(trim,new T.CircleGeometry(.051,32),logo,2.403,.769,0);
  front.rotation.order='YXZ';front.rotation.set(-.965,Math.PI/2,0);
  mesh(trim,new T.CircleGeometry(.059,32),logo,-2.305,.905,0).rotation.y=-Math.PI/2
 }
 for(const s of [-1,1]){
  const line=(m,points,r)=>pipe(trim,m,points.map(([x,y,z])=>[x,y,s*z]),r);
  if(audi){
   ctx.panels(trim,mats.black,[[[-.39,.965,s*.772],[-.07,.965,s*.772]],[[-.44,1.17,s*.705],[-.1,1.17,s*.705]],[[-.46,1.335,s*.62],[-.125,1.335,s*.62]]]);
   continue
  }
  // Twin light rings sit on the sloping lens, following its curvature.
  for(const z0 of [.526,.657]){
   const pts=Array.from({length:29},(_,i)=>{
    const a=2*Math.PI*i/28,z=z0+.054*Math.cos(a),y=.671+.049*Math.sin(a)+.11*(z0-.52);
    return [2.478-.454*z*z-.37*(y-.66),y,z]
   });
   line(white,pts,.009)
  }
  line(white,[[2.344,.702,.473],[2.312,.73,.55],[2.26,.745,.639],[2.182,.751,.741],[2.124,.759,.771]],.006);
  const frame=[[2.436,.708,.034],[2.438,.72,.102],[2.424,.726,.216],[2.402,.718,.328],[2.385,.68,.362],[2.392,.561,.311],[2.417,.548,.123],[2.445,.561,.04],[2.436,.708,.034]];
  line(mats.chrome,frame,.012);
  for(let i=0;i<10;i++){
   const z=.052+i*.0295,x=2.429-.368*z*z;
   line(iron,[[x,.56,z],[x+.002,.703,z]],.008)
  }
  box(trim,mats.black,2.362,.635,.174*s,.025,.148,.269);
  if(s>0)box(trim,mats.black,2.324,.319,0,.033,.183,.677);
  ctx.panels(trim,mats.black,[
   [[2.309,.27,.437*s],[2.242,.265,.556*s],[2.207,.263,.689*s]],
   [[2.315,.396,.464*s],[2.249,.435,.584*s],[2.215,.446,.719*s]]
  ]);
  for(let i=0;i<3;i++)line(iron,[[2.312,.288+.049*i,.46],[2.251,.294+.051*i,.575],[2.218,.298+.052*i,.683]],.007);
  line(red,[[-2.276,.816,.365],[-2.264,.825,.452],[-2.257,.824,.525],[-2.279,.826,.59],[-2.246,.837,.66],[-2.187,.851,.72],[-2.076,.879,.777]],.011);
  line(red,[[-2.273,.858,.373],[-2.26,.86,.494],[-2.271,.863,.59],[-2.234,.874,.661],[-2.156,.895,.732]],.009);
  for(const z of [.456,.553]){
   mesh(trim,new T.CircleGeometry(.044,24),mats.black,-2.458,.319,s*z).rotation.y=-Math.PI/2;
   mesh(trim,new T.TorusGeometry(.045,.004,6,24),metal,-2.459,.319,s*z).rotation.y=-Math.PI/2
  }
 }
 batch(trim);
 const sides=[-1,1];
 for(const s of sides){
  for(const x of axles){
   const z=s*(audi?.872:.859);
   box(body,red,x-.132,R+.026,z,.061,.145,.032);
   if(!audi)mesh(body,new T.CylinderGeometry(.219,.219,.035,40),mats.disc,x,R,z-.02*s).rotation.x=Math.PI/2
  }
  halo(body,L-.155,.72,s*.63,.85,.39,0xa6cfff,.59);
  halo(body,-L+.11,audi?.854:.82,s*.64,.91,.39,0xff0529,.56);
 }
 raceShadows(ctx,car,length,width-.19,axles,w-.11);
 return {car,body,wheels,R,L,h,w}
}

function raceShadows(ctx,car,length,width,axles,w){
 const {T,tex,mesh,glow}=ctx,L=length/2,sides=[1,-1],pi=Math.PI;
 const contact=tex(128,128,(g,W,H)=>{
  for(let i=0;i<42;i++){
   const k=i/42;g.fillStyle='rgba(0,0,4,.09)';g.beginPath();g.roundRect(i*.89,i*.89,W-i*1.78,H-i*1.78,24-14*k);g.fill()
  }
 });
 const shadowMat=new T.MeshBasicMaterial({map:contact,transparent:true,opacity:.93,depthWrite:false});shadowMat.userData.ownMap=true;
 function shade(x,z,dx,dz){mesh(car,new T.PlaneGeometry(dx,dz),shadowMat,x,.021,z).rotation.x=-pi/2}
 shade(0,0,length*1.29,width*1.23);
 for(const x of axles)for(const s of sides)shade(x,s*(w-.125),.888,.433);
 for(const s of sides){
  const pool=mesh(car,new T.PlaneGeometry(4,.98),new T.MeshBasicMaterial({map:glow,color:0xb8e6ff,depthWrite:false,transparent:true,opacity:.385,blending:T.AdditiveBlending}),L+1.23,.019,.55*s);
  pool.rotation.x=-pi/2
 }
}
