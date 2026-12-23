// Car origins are at ground level midway between the bumpers.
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
 scene.add(new T.HemisphereLight(0xfffaff,0x657eab,1.29));
 function light(color,p,x,y,z){const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)}
 light(0xfff1de,1.94,-3,6,3);light(0x84baff,1.78,4,2,-6);
 const glow=tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.12,.78],[.38,.26],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 function halo(g,x,y,z,w,h,color,alpha){
  const o=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false}));
  o.scale.set(w,h,1);o.position.set(x,y,z);g.add(o)
 }
 // The same wordmark is printed on the boards and stencilled on both shoulders.
 function wordmark(c,w,h,board){
  if(board){c.fillStyle='#0a162a';c.fillRect(0,0,w,h)}
  c.save();
  c.transform(1,0,-.27,1,37,0);
  c.fillStyle='#ed0928';c.fillRect(0,0,172,h);
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  c.font='900 100px Arial';c.fillText('VS',86,69,150);
  c.font='900 88px Arial';c.fillText('PERFORMANCE',544,69,682);
  for(let j=0;j<3;j++){
   c.fillStyle=['#ed0928','#fb4256','#ff98aa'][j];c.fillRect(909+j*30,0,17,h)
  }
  c.restore()
 }
 const ad=tex(1024,128,(c,w,h)=>wordmark(c,w,h,true));
 const adMat=new T.MeshBasicMaterial({map:ad});
 const stencil=new T.MeshBasicMaterial({map:tex(1024,128,(c,w,h)=>wordmark(c,w,h,false)),transparent:true,opacity:.85,depthWrite:false});
 const iron=phong(0x222c42),metal=phong(0xa6b8cf,62,.32),carbon=phong(0x0c111c,33,.12),rubber=phong(0x090c13,8),windowMat=phong(0x101f31,86,.49);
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
 const ctx={T,scene,group,mesh,phong,solid,box,pipe,panels,tex,halo,batch,metal,iron,carbon,rubber,windowMat,white,red,glow};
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
  for(const mat of mats){if(mat.userData.ownMap)mat.map.dispose();mat.dispose()}
  node.removeFromParent()
 }
 let wall;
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
   for(let x=-96;x<100;x+=8){
    const paint=mesh(road,new T.PlaneGeometry(4.72,.69),stencil,x-2.5,.018,s*(edge-.62));
    paint.rotation.x=-pi/2
   }
  }
  wall=group(road);
  box(wall,red,0,.026,edge,200,.035,.086);
  const z=-edge;
  box(wall,concrete,0,.37,z,200,.74,.5);
  box(wall,carbon,0,.789,z,200,.096,.61);
  box(wall,blue,0,.584,z+.26,200,.045,.026);
  for(let x=-100;x<100;x+=4){
   box(wall,metal,x,.34,z+.257,.04,.64,.018);
   box(wall,white,x,.877,z,.15,.1,.18);
   if(!(x%8))mesh(wall,new T.PlaneGeometry(6.7,.84),adMat,x+2,1.26,z);
   if(x%20===0){
    box(wall,iron,x,3.8,z-.4,.147,7.6,.147);
    box(wall,white,x,7.57,z+1.17,.23,.118,3.24);
    box(wall,blue,x,3,z+.016,.05,4,.08)
   }
  }
  batch(wall);
  batch(road);for(const node of [...rail.children])clear(node);
  box(rail,white,0,.012,0,.14,.012,n*3.44);
  for(let i=0;i<n;i++)box(rail,white,-4.95,.013,(i-(n-1)/2)*3.44,.075,.008,2.1);
  if(quarter){
   const f=mesh(rail,new T.PlaneGeometry(n*3.44,1.5),chequer,MILE4,.017,0);f.rotation.order='YXZ';f.rotation.y=pi/2;f.rotation.x=-pi/2;
   box(rail,white,MILE4,3,-edge,.28,6,.28);
   const overhead=mesh(rail,new T.PlaneGeometry(2*edge,1.16),adMat,MILE4,6,0);overhead.rotation.y=-pi/2;
  }
 }
 function lineup(slots,quarter,refresh){
  cars.forEach(a=>clear(a.car));cars=slots.map((s,i)=>coachwork(ctx,s.c,s.color));buildRoad(slots.length,quarter);
  const grid=cars;
  slots.forEach(({c,color},i)=>{
   const file=modelFile(c);
   if(!file)return;
   raceMesh(file).then(data=>{
    if(grid!==cars||r.getContext().isContextLost())return;
    const next=raceBody(ctx,data,color);
    clear(grid[i].car);grid[i]=next;
    next.imported=true;
    canvas.dataset.models=grid.filter(a=>a.imported).length;
    refresh()
   }).catch(e=>console.warn('3D',file,e))
  });
  canvas.dataset.models=0
 }
 const mirrorPos=V(),target=V(),forward=V(0,1,0);
 function paint(samples,mode,clock,quarter,follow=-1,orbit=null,pitch=null,zoom=1){
  const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt(1380000/(W*H)));
  if(Math.abs(canvas.width-W*ratio)>1||Math.abs(canvas.height-H*ratio)>1){
   r.setPixelRatio(ratio);r.setSize(W,H,false);r.getDrawingBufferSize(ground.uniforms.viewport.value);
   rt.setSize(Math.ceil(canvas.width*.49),Math.ceil(canvas.height*.49))
  }
  const front=Math.max(...samples.map(v=>v.x)),last=Math.min(...samples.map(v=>v.x)),gap=front-last;
  const hero=cars[follow];
  road.position.x=Math.round((hero?samples[follow].x:front)/40)*40;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(let i=0;i<samples.length;i++){
   const v=samples[i],{car,body,wheels,R,L}=cars[i];
   car.visible=!hero||i===follow;
   car.position.set(v.x-L,0,(i-(lanes-1)/2)*3.44);
   body.rotation.z=.014*Math.min(1,v.v/10)*Math.max(0,1-v.v/135);
   for(const wh of wheels)wh.rotation.z=-v.x/R
  }
  const aspect=W/H;
  const focus=mode===0?0:mode;
  let yaw=focus===1?.03:focus===2?-1.27:focus===3?-.04:focus===4?.84:reduced?-.71:-.88+.72*Math.min(1,clock/3.3)-.19*Math.sin(Math.min(clock,16)*.8);
  let tilt=focus===3?1.39:focus===2?.29:focus===1?.44:.234+.104*(lanes-2);
  if(hero){yaw=orbit??[-.88,.03,-1.27,-.04,.84][focus];tilt=pitch??(focus===3?1.39:.17)}
  if(!hero&&gap>12&&focus!==3)tilt+=Math.min(.4,(gap-12)*.013);
  const mid=(front+last)*.5-2.25;
  target.set(mid,.83,0);
  if(hero)target.copy(hero.car.position).setY(hero.h*.52);
  // Keep the fence behind the cars even when the viewer orbits across the track.
  wall.rotation.y=Math.cos(yaw)>=0?0:pi;
  for(const o of road.children)if(o.material===stencil)o.rotation.y=wall.rotation.y;
  const back=V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt));
  const right=V().crossVectors(forward,back).normalize(),up=V().crossVectors(back,right);
  let d=0;
  for(const {car,L,h,w} of (hero?[hero]:cars))for(const x of [-L,L])for(const y of [0,h+.04])for(const z of [-w,w]){
   const p=V(x,y,z).add(car.position).sub(target);
   d=Math.max(d,p.dot(back)+Math.max(Math.abs(p.dot(right))/(aspect*.9),Math.abs(p.dot(up))/.62)/Math.tan(camera.fov*pi/360))
  }
  camera.aspect=aspect;camera.far=1800;camera.updateProjectionMatrix();camera.position.copy(target).addScaledVector(back,hero?Math.max(4.05,d*.917/zoom):Math.max(d*.96,6.1));camera.lookAt(target);
  sky.position.set(target.x,26,0);
  mirrorCam.copy(camera);mirrorCam.position.y*=-1;mirrorCam.up.set(0,1,0);
  mirrorPos.copy(target);mirrorPos.y*=-1;mirrorCam.lookAt(mirrorPos);
  floor.visible=false;r.setRenderTarget(rt);r.render(scene,mirrorCam);floor.visible=true;
  r.setRenderTarget(null);r.render(scene,camera)
 }
 return {lineup,paint}
}
