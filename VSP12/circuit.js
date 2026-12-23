// Original parametric bodywork, in metres. Car photos stay in the selector.
function circuit(canvas){
 const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI;
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.4,1100);
 scene.background=new T.Color(0x26366c);scene.fog=new T.FogExp2(0x51629b,.0037);
 let seed=34171;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a};
 const phong=(color,shine=45,reflectivity=0)=>new T.MeshPhongMaterial({color,specular:0xaebee7,shininess:shine,envMap:reflectivity?env:null,reflectivity,combine:T.MixOperation,side:T.DoubleSide});
 const solid=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
 function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(parent,mat,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
 function tex(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a
 }
 function skyPaint(c,w,h){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [k,v] of [[0,'#03081b'],[.46,'#101844'],[.63,'#354e99'],[.72,'#b389bc'],[.77,'#ffb49a'],[1,'#324878']])g.addColorStop(k,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<800;i++){c.fillStyle='rgba(225,243,255,'+rand()*.84+')';c.fillRect(rand()*w,rand()*h*.69,1.4,1.4)}
  for(let i=0;i<270;i++){
   const x=rand()*w,y=h*(.62+rand()*.17),width=10+rand()*55;
   c.fillStyle=['#243367','#26335b','#101a44'][i%3];c.fillRect(x,y,width,h-y);
   for(let j=0;j<width-4;j+=5)for(let k=3;k<h-y;k+=6)if(rand()>.59){
    c.fillStyle=['#c8dcfb','#608ac5','#ffd3a0','#909ecd'][Math.floor(rand()*4)];c.fillRect(x+2+j,y+k,2.4,2)
   }
  }
 }
 const skyTex=tex(3072,768,skyPaint);
 const sky=mesh(scene,new T.CylinderGeometry(460,460,340,80,1,true),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}));
 const env=tex(1024,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  for(const [k,v] of [[0,'#202838'],[.4,'#0c1327'],[.47,'#3b527a'],[.5,'#dedffa'],[.55,'#263455'],[.7,'#16244d'],[1,'#839cdd']])grad.addColorStop(k,v);
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<45;i++){c.fillStyle=['#e1faff','#fff1d8','#ceecff'][i%3];c.fillRect(rand()*w,264+rand()*92,16+rand()*82,2+rand()*6)}
 });
 env.mapping=T.EquirectangularReflectionMapping;
 scene.add(new T.HemisphereLight(0xfffaff,0x657eab,1.7));
 function light(color,p,x,y,z){const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)}
 light(0xfff1de,2.25,-3,6,3);light(0x84baff,2,4,2,-6);
 const glow=tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.12,.78],[.38,.26],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 function halo(g,x,y,z,w,h,color,alpha){
  const o=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false}));
  o.scale.set(w,h,1);o.position.set(x,y,z);g.add(o)
 }
 const ad=tex(1024,128,(c,w,h)=>{
  c.fillStyle='#13233a';c.fillRect(0,0,w,h);
  c.fillStyle='#e5112d';c.fillRect(0,0,234,h);
  c.fillStyle='white';c.font='italic 1000 91px Arial';c.fillText('VSP',23,97);
  c.font='italic 800 76px Arial';c.fillText('PERFORMANCE',265,92);
  for(let j=0;j<3;j++){c.beginPath();c.moveTo(939+j*28,0);c.lineTo(896+j*28,128);c.lineWidth=15;c.stroke()}
 });
 const adMat=new T.MeshBasicMaterial({map:ad});
 const iron=phong(0x222c42),metal=phong(0xa6b8cf,62,.32),carbon=phong(0x0c111c,33,.12),rubber=phong(0x090c13,8),windowMat=phong(0x0b1626,105,.28);
 const white=solid(0xe3fcff),red=solid(0xff172d),blue=solid(0x41c7ff);
 function pipe(g,m,coords,radius){
  const curve=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
  return mesh(g,new T.TubeGeometry(curve,Math.max(3,coords.length*3),radius,6),m)
 }
 // Batch rigid parts by material to avoid hundreds of draw calls on mobile.
 function batch(node){
  const bins=new Map();
  for(const o of [...node.children]){
   if(!o.isMesh||o.isInstancedMesh||o.children.length)continue;
   if(!bins.has(o.material))bins.set(o.material,[]);
   bins.get(o.material).push(o)
  }
  for(const [m,objects] of bins){
   if(objects.length<2)continue;
   const data={position:[],normal:[],uv:[]};
   for(const o of objects){
    o.updateMatrix();
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrix);
    for(const k in data)for(const x of g.attributes[k].array)data[k].push(x);
    node.remove(o);o.geometry.dispose();if(o.geometry!==g)g.dispose()
   }
   const g=new T.BufferGeometry();
   for(const k in data)g.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='uv'?2:3));
   mesh(node,g,m)
  }
 }
 function panels(root,m,rows){
  const geo=new T.BufferGeometry(),pts=[],uv=[],indices=[];
  const n=rows[0].length;
  rows.forEach((row,i)=>row.forEach((p,j)=>{
   pts.push(...p);uv.push(i/(rows.length-1),j/(n-1));
   const a=i*n+j;if(i&&j)indices.push(a-n-1,a-1,a,a-n-1,a,a-n)
  }));
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();mesh(root,geo,m)
 }
 const plate=tex(256,72,(c,w,h)=>{c.fillStyle='#e8f2ff';c.fillRect(0,0,w,h);c.fillStyle='#112237';c.font='italic 900 60px Arial';c.textAlign='center';c.fillText('VSP',128,58)});
 const plateMat=new T.MeshBasicMaterial({map:plate});
 function makeVehicle(c,color,i){
  const car=group(scene),body=group(car),wheels=[];
  const label=c.name+' '+c.engine;
  const suv=/^(X[1-7]|X[ -]Trail|Q[2-9]|SQ|RS Q|GL|ML|GLE|Cayenne|Macan|Touareg|Tiguan|Atlas|Range|Discovery|Defender|Land Cruiser|Kodiaq|RAV|Qashqai|CX-|Tiggo|XC|F7|H[369]|Patrol|LX|GX|Fortuner|Kuga|Santa Fe|Sportage|Sorento|Karoq|Duster|Tucson)/i.test(label)||c.mass>2150;
  const exotic=!suv&&(/^(R8|911|718|Cayman|Boxster|GT-R|AMG GT|SLR|F-Type|Hurac|Avent|488|458|720S)/i.test(label)||['Ferrari','McLaren','Lamborghini'].includes(c.brand)&&!label.startsWith('Urus'));
  const hatch=!suv&&!exotic&&(/^(Golf|Polo|A[123] |RS3|S3 |1er|Leon|Cooper|Focus|Fiesta|Mini|Fabia|Ceed|A-Class|i30|Clio)/i.test(label)||c.mass<1260);
  const coupe=exotic||/^(M2|M4|2er|4er|TT|S5|RS5|1M|Mustang|Camaro|BRZ|MX-5)/i.test(label);
  const h=suv?1.73:exotic?1.22:coupe?1.37:1.47;
  const L=suv?2.36:hatch?2.04:exotic?2.22:2.31;
  const w=suv?.985:exotic?1:.929,R=suv?.394:exotic?.349:.335;
  const finish=phong(color,56,.14),lip=solid(color),roof=suv||hatch;
  const shoulder=suv?1.065:exotic?.788:.912;
  const wheelX=L*.605;
  // Cross sections follow sill, shoulder and hood. Wheel arch cutouts track the actual wheel centres.
  const rows=[];
  for(let k=0;k<=92;k++){
   const t=k/46-1,x=t*L,abs=Math.abs(t);
   const end=Math.pow(abs,10),front=Math.max(0,t),fender=Math.exp(-((abs-.605)**2)/.027);
   const z=w*(.974+.028*fender-.11*end);
   const y=shoulder-.083*end-.078*front+.04*fender;
   const d=Math.abs(Math.abs(x)-wheelX);
   const low=d<R+.036?R+Math.sqrt((R+.036)**2-d*d):.135+(suv?.07:0);
   const side=[[x,low,z*.95],[x,Math.max(low,y*.62),z],[x,Math.max(low+.015,y-.12),z],[x,y-.027,z*.957],[x,y,z*.81]];
   rows.push([...side,[x,y+.018,0],...side.slice().reverse().map(([x,y,z])=>[x,y,-z])])
  }
  panels(body,finish,rows);
  const aft=roof?-.92:-.78,topA=roof?-.77:exotic?-.39:-.46,topF=exotic?.12:.16,wind=exotic?.62:.53;
  const glassRows=[];
  function crown(x,y,b){return [[x,y,b],[x,y+.051,b*.87],[x,y+.082,0],[x,y+.051,-b*.87],[x,y,-b]]}
  const rx=L*topA,fx=L*topF;
  const a=crown(rx,h-.08,w*.693),b=crown(fx,h-.092,w*.685);
  const c1=crown(aft*L,shoulder-.08,.84*w),c2=crown(wind*L,shoulder-.092,.852*w);
  panels(body,windowMat,[c1,a]);panels(body,windowMat,[b,c2]);
  panels(body,finish,[a,crown((rx+fx)/2,h-.058,w*.715),b]);
  for(const s of [-1,1]){
   const A=a[s<0?4:0],B=b[s<0?4:0],C=c1[s<0?4:0],D=c2[s<0?4:0];
   panels(body,windowMat,[[C,[C[0],shoulder-.11,s*.851*w]],[A,[rx,shoulder-.04,s*w*.922]],[B,[fx,shoulder-.056,s*w*.91]],[D,[D[0],shoulder-.1,s*w*.85]]]);
   pipe(body,finish,[C,A],roof?.076:.098);pipe(body,finish,[A,B],.036);pipe(body,finish,[B,D],.046);
   pipe(body,carbon,[[rx*.33,h-.062,s*w*.69],[rx*.33,shoulder,s*w*.915]],.043);
   pipe(body,metal,[[C[0],shoulder-.02,s*.889*w],[0,shoulder-.02,s*.933*w],[D[0],shoulder-.056,s*.9*w]],.012);
   for(const x of (coupe?[-.46]:[-.88,.05]))box(body,metal,x,shoulder-.105,s*w*.976,.157,.025,.031);
   box(body,carbon,0,.146,s*w*.973,1.89,.089,.079);
   pipe(body,carbon,[[.75,shoulder,s*w*.91],[.78,shoulder+.086,s*(w+.085)]],.027);
   const mirror=mesh(body,new T.SphereGeometry(1,14,9),finish,.76,shoulder+.114,s*(w+.09));mirror.scale.set(.144,.069,.096);
   for(const x of [-wheelX,wheelX]){
    const wheel=group(car,x,R,s*(w-.087));wheels.push(wheel);
    function rim(mat,radius,depth,z){const o=mesh(wheel,new T.CylinderGeometry(radius,radius,depth,36),mat,0,0,s*z);o.rotation.x=pi/2}
    rim(rubber,R,.242,0);rim(carbon,R*.786,.25,0);rim(iron,R*.636,.251,0);
    mesh(wheel,new T.TorusGeometry(R*.743,.013,6,42),metal,0,0,s*.128);
    const spokes=exotic?10:suv?6:8;
    for(let j=0;j<spokes;j++){
     const a=j*2*pi/spokes;
     box(wheel,metal,R*.41*Math.cos(a),R*.41*Math.sin(a),s*.137,R*.65,.033,.024).rotation.z=a+.13
    }
    rim(carbon,.052,.044,.138);rim(metal,.024,.048,.14);batch(wheel);
    const arch=Array.from({length:21},(_,j)=>[x+(R+.037)*Math.cos(j*pi/20),R+(R+.037)*Math.sin(j*pi/20),s*(w*.99)]);
    pipe(body,suv?carbon:finish,arch,.026)
   }
  }
  box(body,carbon,0,.18,0,L*1.94,.08,1.54);
  for(const s of [-1,1]){
   const front=s>0,top=shoulder-(front?.155:.08),x=L*s;
   box(body,finish,x-s*.033,(top+.14)/2,0,.068,top-.14,w*1.65);
   box(body,carbon,x,.208,0,.07,.155,w*1.68);
   box(body,carbon,x+s*.015,.34,0,.043,front?.26:.135,w*(front?1.06:1.42));
   box(body,carbon,x+s*.02,.14,0,.098,.052,w*1.79);
   for(const q of [-1,1]){
    const z=q*w*.579,y=top-.114;
    box(body,carbon,x,y,z,.06,.147,.45);
    for(const m of [-1,1]){
     const lamp=box(body,front?white:red,x+s*.037,y+.031*m,z,.024,.023,.386);
     lamp.rotation.x=q*(exotic?.007:.105)
    }
    halo(body,x+s*.072,y,z,.82,.32,front?0x9feaff:0xff0022,front?.53:.84);
    if(front){
     box(body,carbon,x+.027,.358,q*.671,.055,.17,.19);
     for(let j=0;j<5;j++)box(body,iron,x+.043,.35,q*(.05+j*.09),.02,.244,.019)
    }else{
     for(let j=0;j<2;j++){
      const dz=q*(.55+j*.118);
      mesh(body,new T.TorusGeometry(.051,.012,8,22),metal,x-.068,.227,dz).rotation.y=pi/2;
      box(body,rubber,x-.048,.227,dz,.026,.1,.11)
     }
     box(body,red,x-.025,.39,q*.677,.021,.024,.137)
    }
    pipe(body,front?white:red,[[x,y+.04,q*w*.784],[x*.962,y+.066,q*w*.931],[x*.892,y+.094,q*w*.975]],.014)
   }
   const badge=mesh(body,new T.PlaneGeometry(.428,.119),plateMat,x+s*.073,front?.306:.483,0);badge.rotation.y=s*pi/2
  }
  if(exotic){
   box(body,carbon,-L-.042,shoulder-.19,0,.028,.138,1.58);
   box(body,red,-L-.062,shoulder-.155,0,.018,.021,1.56);
   for(const q of [-1,1]){
    const side=box(body,carbon,-.77,shoulder-.059,q*w*.96,.39,.62,.045);side.rotation.z=-.29;
    box(body,carbon,-.71,.412,q*w*.99,.36,.33,.041).rotation.z=-.22
   }
  }
  if(coupe||hatch){
   const y=hatch?h-.028:shoulder+(exotic?.164:.047);
   box(body,carbon,-L*.915,y,0,.167,.037,1.58);
   for(const q of [-1,1])box(body,carbon,-L*.901,y-(exotic?.116:.056),q*.54,.044,exotic?.239:.098,.055)
  }
  batch(body);
  const shadow=mesh(car,new T.PlaneGeometry(L*2.9,w*3.4),new T.MeshBasicMaterial({map:glow,color:0x000000,transparent:true,opacity:.99,depthWrite:false}),0,.015,0);shadow.rotation.x=-pi/2;
  for(let s of [-1,1]){
   const splash=mesh(car,new T.PlaneGeometry(4,.98),new T.MeshBasicMaterial({map:glow,color:0xa9d9ff,depthWrite:false,transparent:true,opacity:.47,blending:T.AdditiveBlending}),L+1.23,.019,.55*s);
   splash.rotation.x=-pi/2
  }
  return {car,body,wheels,R,L}
 }

 const track=group(scene),rail=group(scene);
 const asphalt=tex(512,512,(c,w,h)=>{
  const data=c.createImageData(w,h);
  for(let i=0;i<data.data.length;i+=4){const n=rand()*74+46;data.data.set([n,n,n,255],i)}
  c.putImageData(data,0,0);
  for(let i=0;i<800;i++){c.fillStyle='rgba(6,10,26,'+rand()*.28+')';c.fillRect(rand()*w,rand()*h,rand()*160,rand()*3)}
 });
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
 const rt=new T.WebGLRenderTarget(384,192),mirrorCam=camera.clone();
 const ground=new T.ShaderMaterial({uniforms:{mir:{value:rt.texture},noiseTex:{value:asphalt},viewport:{value:new T.Vector2()}},
 vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 wp;uniform sampler2D mir,noiseTex;uniform vec2 viewport;
 void main(){
 vec2 uv=gl_FragCoord.xy/viewport;uv.y=1.-uv.y;
 float a=texture2D(noiseTex,wp.xz*vec2(.24,.55)).r;
 float b=texture2D(noiseTex,wp.xz*.08).r;
 vec3 n=texture2D(mir,uv+(vec2(b,a)-.12)*vec2(.025,.24)).rgb;
 float k=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),3.);
 vec3 col=vec3(.016,.029,.056)*(.5+2.6*a)+n*(.07+.16*k+.21*b);
 col=mix(col,vec3(.08,.13,.29),smoothstep(42.,192.,distance(wp,cameraPosition)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const floor=mesh(scene,new T.PlaneGeometry(3200,2400).rotateX(-pi/2),ground,300);
 const lanePaint=solid(0x929fb3),concrete=phong(0x485371),warm=solid(0xffaa64);
 const check=tex(512,64,(ctx,w,h)=>{
  for(let i=0;i<32;i++)for(let j=0;j<4;j++){ctx.fillStyle=(i+j)%2?'#152339':'#ffffff';ctx.fillRect(i*16,j*16,16,16)}
 });
 const chequer=new T.MeshBasicMaterial({map:check});
 function clear(node){
  const mats=new Set();
  node.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.material)mats.add(o.material)});
  for(const mat of mats)mat.dispose();
  node.removeFromParent()
 }
 let cars=[],lanes=0,road=group(scene),cameraMode=0;
 const buildings=tex(384,512,(c,w,h)=>{
  c.fillStyle='#192747';c.fillRect(0,0,w,h);
  for(let i=0;i<32;i++)for(let j=0;j<50;j++){
   c.fillStyle=rand()<.4?['#accded','#6ea6f2','#fff1ca','#6a76ac'][Math.floor(rand()*4)]:'#243762';
   c.fillRect(i*12,j*10,8,4)
  }
 });
 const tower=new T.MeshBasicMaterial({map:buildings});
 for(let s of [-1,1])for(let x=-140;x<720;x+=13+rand()*12){
  const h=7+rand()**3*66,z=s*(37+rand()*75),w=11+rand()*14;
  box(track,tower,x,h/2,z,w,h,14);
  if(h>30){box(track,rand()>.5?blue:red,x,h+.19,z,w,.3,14.2);box(track,iron,x,h+1.6,z,w*.45,3,7)}
 }
 batch(track);
 // The near strip repeats in world space with the moving camera.
 function buildRoad(n,quarter){
  clear(road);road=group(scene);lanes=n;
  const edge=n*1.72+1.16;
  for(let j=0;j<=n;j++){
   const z=3.44*(j-n*.5);
   if(!j||j===n)box(road,lanePaint,0,.005,z,200,.008,.1);
   else for(let x=-100;x<100;x+=4)box(road,lanePaint,x,.005,z,2.1,.008,.09)
  }
  for(const s of [-1,1]){
   const z=s*edge;
   if(s>0){box(road,red,0,.026,z,200,.035,.086);continue}
   box(road,concrete,0,.37,z,200,.74,.5);
   box(road,carbon,0,.789,z,200,.096,.61);
   box(road,s<0?blue:red,0,.584,z-s*.26,200,.045,.026);
   for(let x=-100;x<100;x+=4){
    box(road,metal,x,.34,z-s*.257,.04,.64,.018);
    box(road,white,x,.877,z,.15,.1,.18);
    if(!(x%8)){
     const board=mesh(road,new T.PlaneGeometry(6.7,.84),adMat,x+2,1.26,z);
     board.rotation.y=s>0?pi:0
    }
    if(x%20===0){
     box(road,iron,x,3.8,z+s*.4,.147,7.6,.147);
     box(road,white,x,7.57,z-s*1.17,.23,.118,3.24);
     box(road,s<0?blue:red,x,3,z-s*.016,.05,4,.08)
    }
   }
  }
  batch(road);for(const node of [...rail.children])clear(node);
  box(rail,white,0,.012,0,.14,.012,2*edge);
  for(let i=0;i<n;i++)box(rail,white,-4.95,.013,(i-(n-1)/2)*3.44,.075,.008,2.1);
  if(quarter){
   const f=mesh(rail,new T.PlaneGeometry(2*edge,1.5),chequer,402,.017,0);f.rotation.order='YXZ';f.rotation.y=pi/2;f.rotation.x=-pi/2;
   for(const s of [-1,1])box(rail,white,402,3,edge*s,.28,6,.28);
   const overhead=mesh(rail,new T.PlaneGeometry(2*edge,1.35),adMat,402,6,0);overhead.rotation.y=-pi/2;
  }
 }
 function lineup(slots,quarter){
  cars.forEach(a=>clear(a.car));cars=slots.map((s,i)=>makeVehicle(s.c,s.color,i));buildRoad(slots.length,quarter)
 }
 const mirrorPos=V(),target=V(),forward=V(0,1,0);
 function paint(samples,mode,clock,quarter){
  const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt(1380000/(W*H)));
  if(Math.abs(canvas.width-W*ratio)>1||Math.abs(canvas.height-H*ratio)>1){
   r.setPixelRatio(ratio);r.setSize(W,H,false);r.getDrawingBufferSize(ground.uniforms.viewport.value);
   rt.setSize(Math.ceil(canvas.width*.49),Math.ceil(canvas.height*.49))
  }
  const front=Math.max(...samples.map(v=>v.x)),last=Math.min(...samples.map(v=>v.x)),gap=front-last;
  road.position.x=Math.round(front/40)*40;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(let i=0;i<samples.length;i++){
   const v=samples[i],{car,body,wheels,R,L}=cars[i];
   car.position.set(v.x-L,0,(i-(lanes-1)/2)*3.44);
   body.rotation.z=.014*Math.min(1,v.v/10)*Math.max(0,1-v.v/135);
   for(const wh of wheels)wh.rotation.z=-v.x/R
  }
  const aspect=W/H;
  const focus=mode===0?0:mode;
  let yaw=focus===1?.03:focus===2?-1.27:focus===3?-.04:reduced?-.71:-.80+.67*Math.min(1,clock/3.3)-.19*Math.sin(Math.min(clock,16)*.8);
  let tilt=focus===3?1.39:focus===2?.29:focus===1?.44:.265+.092*(lanes-2);
  if(gap>12&&focus!==3)tilt+=Math.min(.4,(gap-12)*.013);
  const mid=(front+last)*.5-2.25;
  target.set(mid,.83,0);
  const back=V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt));
  const right=V().crossVectors(forward,back).normalize(),up=V().crossVectors(back,right);
  let d=0;
  for(const {car,L} of cars)for(const x of [-L,L])for(const y of [0,1.54])for(const z of [-1,1]){
   const p=V(x,y,z).add(car.position).sub(target);
   d=Math.max(d,p.dot(back)+Math.max(Math.abs(p.dot(right))/(aspect*.9),Math.abs(p.dot(up))/.62)/Math.tan(camera.fov*pi/360))
  }
  camera.aspect=aspect;camera.far=1800;camera.updateProjectionMatrix();camera.position.copy(target).addScaledVector(back,Math.max(d,6.1));camera.lookAt(target);
  sky.position.set(mid,26,0);
  mirrorCam.copy(camera);mirrorCam.position.y*=-1;mirrorCam.up.set(0,1,0);
  mirrorPos.copy(target);mirrorPos.y*=-1;mirrorCam.lookAt(mirrorPos);
  floor.visible=false;r.setRenderTarget(rt);r.render(scene,mirrorCam);floor.visible=true;
  r.setRenderTarget(null);r.render(scene,camera)
 }
 return {lineup,paint}
}
