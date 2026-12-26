// Sample the simulated velocity history, not render-frame deltas. A damped
// sprung mass therefore settles at the same pose on replay and on scrubbing.
function suspensionPose(run,t,driver,deck,base){
 if(t<=0||driver&&(!driver.launched||t<=driver.reaction))return [0,0];
 const dt=1/80,soft=Math.max(0,Math.min(1,(deck-1.32)/.64));
 const freq=2*Math.PI*(1.93-.54*soft),damping=.49+.063*soft;
 const wd=freq*Math.sqrt(1-damping*damping);
 let load=0,now=drivePoint(run,t,driver).v;
 for(let j=0;j<68&&t>j*dt;j++){
  const age=(j+.5)*dt,prev=drivePoint(run,t-(j+1)*dt,driver).v;
  const acc=Math.max(-.55,Math.min(1.48,(now-prev)/(3.6*dt*9.81)));
  load+=acc*dt*freq*freq/wd*Math.exp(-damping*freq*age)*Math.sin(wd*age);
  now=prev
 }
 // Wheelbase and estimated CG height set the load transfer. Keep tyre clearance.
 const transfer=Math.min(1.3,Math.max(-.43,load*deck*.365*5.25/base));
 const squat=Math.min(.034+.021*soft,transfer*(.033+.019*soft));
 const lift=transfer*(.043+.02*soft);
 return [Math.atan((squat+lift)/base),(lift-squat)/2]
}

// Use the tread envelope to centre imported wheel meshes. Reject stray vertices
// from adjoining parts before fitting the two axes.
function wheelFit(data){
 const tire=data.chunks.find(c=>c.key==='tire*'),R=data.R;
 let z=0,x=0,y=0;
 if(tire){
  const ring=new Float32Array(40),p=tire.positions;
  for(let i=0;i<p.length;i+=3){
   const a=p[i],b=p[i+1],r=Math.hypot(a,b);
   if(r>1.125*R)continue;
   const k=(Math.round(Math.atan2(b,a)*20/Math.PI)+40)%40;
   ring[k]=Math.max(ring[k],r);z=Math.max(z,Math.abs(p[i+2]))
  }
  if(!data.studio){
   let count=0;
   for(let j=0;j<20;j++)if(ring[j]>.83*R&&ring[j+20]>.83*R){
    const diff=ring[j]-ring[j+20];
    x+=Math.cos(j*Math.PI/20)*diff;y+=Math.sin(j*Math.PI/20)*diff;count++
   }
   if(count>=12){x/=count;y/=count}else{x=0;y=0}
  }
 }
 return {x,y,z:z||data.width*.443}
}

// Reproject the actual rim through a short angular shutter. Only the visible
// wheel faces are redrawn, after a single GPU copy. No full-screen blur.
function wheelShutter(T,r){
 const pass=new T.Scene(),origin=new T.Vector2(),plane=new T.PlaneGeometry(2,2);
 let frame=null;
 const mat=()=>new T.ShaderMaterial({
  uniforms:{image:{value:null},arc:{value:0}},depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   varying vec2 q;
   varying vec3 hub,dx,dy;
   void main(){
    mat4 m=projectionMatrix*modelViewMatrix;
    hub=m[3].xyw;dx=m[0].xyw;dy=m[1].xyw;
    q=position.xy;gl_Position=m*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 q;
   varying vec3 hub,dx,dy;
   uniform sampler2D image;uniform float arc;
   vec2 screenAt(vec2 p){
    vec3 a=hub+dx*p.x+dy*p.y;
    return .5+.5*a.xy/a.z;
   }
   void main(){
    float radius=length(q);
    if(radius>.91||radius<.055)discard;
    vec3 sum=vec3(0.);
    float stepAngle=arc/15.;
    float c=cos(stepAngle),s=sin(stepAngle);
    mat2 shift=mat2(c,s,-s,c);
    float start=-7.*stepAngle;
    vec2 p=mat2(cos(start),sin(start),-sin(start),cos(start))*q;
    for(int k=0;k<15;k++){
     vec3 col=texture2D(image,screenAt(p)).rgb;
     sum+=col*col;p=shift*p;
    }
    vec3 src=texture2D(image,screenAt(q)).rgb;
    float strength=smoothstep(.055,.185,radius)*(1.-smoothstep(.72,.91,radius));
    gl_FragColor=vec4(mix(src,sqrt(sum/15.),strength),1.);
   }`
 });
 const faces=[];
 return (cars,samples,camera,shutter)=>{
  let n=0;
  if(!shutter)return;
  for(let i=0;i<cars.length;i++){
   const {car,wheels,hub,R}=cars[i];
   if(!car.visible||!hub)continue;
   const p=samples[i],drivenX=(p.run.c.rear?Math.min:Math.max)(...wheels.map(a=>a.position.x));
   const dz=camera.position.z-car.position.z;
   if(Math.abs(dz)<=hub.z)continue;
   for(const axle of wheels){
    const slip=p.run.c.awd||axle.position.x===drivenX?p.start?.spin||0:0;
    const arc=Math.min(1.56,shutter*(p.v/3.6+slip)/R);
    if(arc<.065)continue;
    const z=car.position.z+Math.sign(dz)*(hub.z+.011);
    const x=car.position.x+axle.position.x;
    const dist=Math.hypot(x-camera.position.x,camera.position.y-R,z-camera.position.z);
    if(Math.abs(dz)/dist<.17||R*r.domElement.height*camera.projectionMatrix.elements[5]/dist<10)continue;
    if(!faces[n]){const mesh=new T.Mesh(plane,mat());pass.add(mesh);faces.push(mesh)}
    const o=faces[n++];o.visible=true;o.position.set(x,R,z);o.scale.setScalar(R);
    o.material.uniforms.arc.value=arc
   }
  }
  if(!n)return;
  const {width,height}=r.domElement;
  if(!frame||frame.image.width!==width||frame.image.height!==height){
   frame?.dispose();frame=new T.FramebufferTexture(width,height);
   frame.minFilter=frame.magFilter=T.LinearFilter
  }
  for(let i=0;i<faces.length;i++){
   faces[i].visible=i<n;faces[i].material.uniforms.image.value=frame
  }
  r.copyFramebufferToTexture(origin,frame);
  r.autoClear=false;
  try{r.render(pass,camera)}finally{r.autoClear=true}
 }
}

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
  const changed=/^(?:a3-8v|a5-8t|focus-3|a-w176|e-w212a|bmw-gt)\.bin$/.test(file);
  const restyled=/^(?:2-f22|4-f32|cla-c117|insignia-a|passat-cc|v40)(?:-fl)?\.bin$/.test(file);
  const revised=/^(?:(?:a4-b9|b-w246|astra-j|s60-2|yeti)(?:-fl)?|v60(?:-cc)?)\.bin$/.test(file);
  const trim=/^(?:gla-x156|cayenne-958|glc-[xc]253|tiguan-1|c-w204)(?:-fl)?(?:-45|-43|-63|-turbo|-gts)?\.bin$/.test(file);
  const collection=/^(?:a5-f5|q5-8r|a8-d4|panamera-970|zafira-c|saab-93|x5-g05|golf6|5-f10|kuga-2|giulia-952|cls-c218|x1-f48|jetta-6|polo-5|a1-8x|q5-fy|3-e90|panamera-971|grand-wk2)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const touring=/^(?:vsp-31|range-l405|vsp-1910|vsp-233|5-e60|5-g30|vsp-1987|mini-f56|vsp-2176|vsp-2306|vsp-2379|passat-b6|passat-b8|vsp-2932|vsp-3146|vsp-269|vsp-1452|clio-4|vsp-2536|vsp-2688)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const catalogue=/^(?:insignia-b|s60-3|jetta-7|polo-lift|vsp-(?:2090|2101|2105|2365|2368|2483|2660|2667|2699|3046|447|449|904|906|908|916|919|925|927|930|935|937|947|949|951|954|959|962|964|966|970|975|1014|1066|1091|1096|1099|1101|1103|1106|1119|1124|1126|1128|1130|1142|1147|1149|1187|1189|1193|1293|1297|1299|1303|1328|1334|1406|1408|1966|2064|2066|2069|2097|2099|2149|2174|2196|2377|2493|2589|2596|2598|2603|2616|2618|2620|2636|2644|2647|2654|2674|2676|2944|3133|439|440|441|442|443|895|910|911|912|913|914|915|918|921|922|923|924|929|932|933|934|939|940|945|946|953|956|957|958|961|968|969|972|973|974|1016|1017|1061|1062|1063|1064|1065|1068|1075|1076|1077|1078|1079|1080|1081|1089|1090|1098|1105|1111|1115|1116|1117|1118|1132|1133|1167|1174|1185|1186|1191|1192|1198|1295|1296|1301|1302|1305|1306|1307|1308|1309|1310|1311|1405|1410|1411|1412|1413|1414|1415|1448|1463|1473|1474|1475|1476|1477|1478|1479|1481|1482|2063|2068|2074|2082|2083|2089|2104|2138|2139|2151|2219|2477|2600|2601|2602|2609|2610|2622|2623|2624|2625|2626|2627|2628|2629|2630|2631|2646|2649|2678|2928|2929|2930|2931|2968|3085|3145|3162|3163|3164|3165))(?:-[a-z0-9]+)?\.bin$/.test(file);
  const clubsport=/^(?:vsp-437|vsp-2246|vsp-2263|vsp-359|vsp-360|vsp-365|vsp-366|vsp-367|vsp-368|vsp-370|vsp-378|vsp-379|vsp-402|vsp-406|vsp-407|vsp-436|vsp-506|vsp-708|vsp-709|vsp-713|vsp-718|vsp-719|vsp-726|vsp-727|vsp-870|vsp-871|vsp-894|vsp-2245)(?:-[a-z0-9]+)?\.bin$/.test(file);
  const apex=/^(?:vsp-2252|vsp-2303|vsp-29|vsp-362|vsp-381|vsp-386|vsp-391|vsp-394|vsp-396|vsp-398|vsp-400|vsp-412|vsp-414|vsp-416|vsp-433|5-g60|vsp-703|vsp-731|x1-u11|x3-g45|vsp-792|vsp-811|vsp-875|vsp-884|vsp-10|vsp-361|vsp-364|vsp-380|vsp-393|vsp-435)(?:-[a-z0-9]+)?\.bin$/.test(file);
  const contours=/^(?:vsp-2656|vsp-2663|vsp-2670|vsp-2957|vsp-3042|vsp-3158|vsp-26|vsp-356|vsp-371|vsp-383|vsp-388|vsp-403|vsp-444|vsp-461|vsp-650|7-g70|vsp-700|vsp-723|vsp-728|vsp-872|vsp-891|vsp-1069|vsp-1072|vsp-1086|vsp-1093|vsp-1108|vsp-1112|vsp-1121|vsp-1144|vsp-1151|vsp-1168|vsp-1171|vsp-1195|vsp-1245|vsp-1253|vsp-1261|vsp-1312|vsp-1353|range-l322|vsp-1379|vsp-1428|vsp-1431|vsp-1439|vsp-1449|b-w245|vsp-1599|vsp-1636|vsp-1984|vsp-1999|vsp-2071)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const sculpt=/^(?:vsp-2547|vsp-2591|vsp-2611|vsp-2903|polo-6|vsp-3049|a1-gb|a8-d3|a8-d5|vsp-343|vsp-352|vsp-408|vsp-464|2-g42|vsp-653|7-e65|vsp-714|vsp-896|vsp-900|vsp-941|focus-4|kuga-1|vsp-1082|vsp-1134|vsp-1138|vsp-1154|vsp-1163|vsp-1181|vsp-1289|vsp-1315|vsp-1324|vsp-1424|vsp-1469|a-w169|vsp-1524|vsp-1752|vsp-1900|vsp-1968|vsp-2009|vsp-2053|vsp-2093|vsp-2108|vsp-2140|vsp-2255|vsp-2259|vsp-2295|vsp-2299|vsp-2605|vsp-2632|vsp-2650)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const shapes=/^(?:golf8|multivan-t5|vsp-2961|2-f44|x6-f16|vsp-1175|vsp-1336|vsp-1347|vsp-1399|vsp-1442|vsp-1518|vsp-1602|cls-c257|vsp-1761|gle-w167|vsp-1904|sl-r230|vsp-1972|vsp-1978|vsp-2047|vsp-2057|cayenne-957|vsp-2371|octavia-a8|vsp-2638|vsp-2746|touareg-3|vsp-3036|tt-8s|x3-e83|vsp-886|vsp-977|vsp-1158|vsp-1215|vsp-1248|vsp-1256|grand-wk|vsp-1319|vsp-1434|vsp-1464|b-w247|vsp-1756|vsp-1873|vsp-1878|vsp-1954|vsp-2084|vsp-2144|zafira-b|vsp-2233|vsp-2478)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const exteriors=/^(?:mondeo4|vsp-1199|xf-x260|vsp-1264|vsp-1372|cls-c219|vsp-1792|vsp-1849|vsp-1959|vsp-2002|mini-r56|country-r60|vsp-2075|vsp-2238|cayenne-9y|clio-3|vsp-2407|vsp-2486|caddy-3|caravelle-t5)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const coachwork=/^(?:vsp-1416|cla-c118|gla-h247|ml-w166|country-f60|astra-k|vsp-2188|vsp-2414|fabia-2|fabia-3|jetta-5|vsp-2826|vsp-3028|1-e87|1-f40|4-g22|vsp-657|vsp-758|x6-e71|vsp-877)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const signature=/^(?:vsp-3123|vsp-3135|vsp-1|a6-c6|x1-e84|x4-g02|a-w177|vsp-1639|e-w211|vsp-1864|ml-w164|sl-r231|superb-2|vsp-2679|vsp-2702|passat-b7|touareg-1|vsp-451|x4-f26|xf-x250)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const dynamic=/^(?:caddy-4|vsp-2946|a3-8p|a6-c8|vsp-280|vsp-324|tt-8j|3-g20|7-g11|x3-f25|x3-g01|x5-e70|x6-g06|mondeo5|vsp-1235|gle-w166|octavia-a5|superb-3|caravelle-t6|multivan-t6)(?:-[a-z0-9-]+)?\.bin$/.test(file);
  const request=fetch(file+'?body='+(catalogue?19:clubsport?18:apex?17:contours?16:sculpt?15:shapes?14:exteriors?13:coachwork?12:signature?11:dynamic?10:touring?9:collection?8:trim?7:revised?6:restyled?5:changed?4:3)).then(res=>{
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
 const {length,height:h,width}=data,w=width/2,L=length/2;
 const hub=wheelFit(data),R=data.R+hub.y,axles=data.axles.map(x=>x+hub.x);
 const audi=data.title.startsWith('Audi');
 const car=group(scene),body=group(car),wheels=axles.map(x=>group(car,x,R,0));
 const glass=enamel(T,0x243650,true,ctx.edge);
 glass.transparent=false;glass.depthWrite=true;
 const tire=new T.MeshPhongMaterial({color:0x10131b,specular:0x222534,shininess:14,side:T.DoubleSide});
 const mats={paint:enamel(T,color,false,ctx.edge),glass,dark:carbon,iron,black:solid(0x060811),chrome:phong(0xd2d8e6,86,.31),
  led:white,metal,disc:phong(0x23252e,23,.06),rim:phong(0x606a79,57,.15),tire,red,ruby:phong(0x960015,60,.045),
  lamp:phong(0x243248,76,.32),plate:solid(0x0c1421)};
 if(data.chunks.some(c=>c.key==='bronze'||c.key==='bronze*'))mats.bronze=phong(0xc39553,74,.24);
 const cabin=data.studio&&data.chunks.some(c=>c.key==='pane');
 if(cabin||data.plateName){
  const badge=tex(512,108,(g,W,H)=>{
   g.fillStyle='#0a111c';g.fillRect(0,0,W,H);
   g.strokeStyle='#aab4c3';g.lineWidth=5;g.strokeRect(2,2,W-4,H-4);
   g.fillStyle='#e50921';g.fillRect(10,10,153,88);
   g.font='italic 1000 58px Arial';g.fillStyle='#fff';g.fillText('VSP',23,75);
   const name=data.plateName||data.title.split(' ').slice(1).join(' ').replace(' Class','');
   g.textAlign='center';g.font='bold 59px Arial';g.fillText(name.toUpperCase(),334,75,305)
  });
  mats.plate=new T.MeshBasicMaterial({map:badge,side:T.DoubleSide});
  mats.plate.userData.ownMap=true;
 }
 if(cabin){
  mats.blue=solid(0x1589dd);
  mats.trim=new T.MeshPhongMaterial({color:0x303443,specular:0x383947,shininess:13,side:T.DoubleSide});
  const pane=mats.pane=enamel(T,0x243650,true,ctx.edge,.45);
  pane.depthWrite=true
 }
 for(const {key,positions,normals,index} of data.chunks){
  const g=new T.BufferGeometry();
  const rotating=key.endsWith('*'),brake=key==='red*'||key==='ruby*';
  const centered=rotating&&(hub.x||hub.y);
  g.setAttribute('position',new T.BufferAttribute(centered?positions.slice():positions,3));
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  if(key==='plate'&&(cabin||data.plateName)){
   const uv=new Float32Array(positions.length/3*2);
   for(let i=0;i<uv.length;i+=8)uv.set([0,0,1,0,0,1,1,1],i);
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  g.setIndex(new T.BufferAttribute(index,1));
  if(rotating){
   if(centered)g.translate(-hub.x,-hub.y,0);
   for(const axle of wheels){
    const material=mats[key.slice(0,-1)];
    if(brake)mesh(car,g,material,axle.position.x,R,0);
    else mesh(axle,g,material)
   }
  }
  else mesh(body,g,mats[key])
 }
 if(data.generic){
  // Separate axles share geometry. Brake calipers stay fixed in the wheel arches.
  for(const s of [-1,1]){
   const z=s*(hub.z-(data.studio?.067:.072));
   if(!cabin&&!data.plateName)for(const x of axles){
    mesh(car,new T.CylinderGeometry(R*.563,R*.563,.021,40),mats.disc,x,R,z).rotation.x=Math.PI/2;
    if(!data.chunks.some(c=>c.key==='red*'))box(car,red,x-R*.417,R+.02,z+s*.021,R*.165,R*.39,.022).rotation.z=-.127
   }
   halo(body,L-.215,h*.46,s*width*.3,1.05,.41,0xbadfff,.57);
   halo(body,-L+.17,h*.56,s*width*.31,1.24,.47,0xff0529,.68)
  }
  raceShadows(ctx,car,length,width-.14,axles,w-.09);
  return {car,body,wheels,R,L,h,w,hub}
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
   box(car,red,x-.132,R+.026,z,.061,.145,.032);
   if(!audi)mesh(car,new T.CylinderGeometry(.219,.219,.035,40),mats.disc,x,R,z-.02*s).rotation.x=Math.PI/2
  }
  halo(body,L-.155,.72,s*.63,.85,.39,0xa6cfff,.59);
  halo(body,-L+.11,audi?.854:.82,s*.64,.91,.39,0xff0529,.56);
 }
 raceShadows(ctx,car,length,width-.19,axles,w-.11);
 return {car,body,wheels,R,L,h,w,hub}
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
  pool.rotation.x=-pi/2;
  const tail=mesh(car,new T.PlaneGeometry(1.71,.56),new T.MeshBasicMaterial({map:glow,color:0xff0814,depthWrite:false,transparent:true,opacity:.22,blending:T.AdditiveBlending}),-L-.28,.022,s*width*.313);
  tail.rotation.x=-pi/2
 }
}
