// Car origins are at ground level midway between the bumpers.
function circuit(canvas){
 const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI;
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.4,1100);
 scene.background=new T.Color(0x26366c);scene.fog=new T.FogExp2(0x4f6190,.0056);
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
 const shutterPass=wheelShutter(T,r);
 const ctx={edge:{value:6.32},T,scene,group,mesh,phong,solid,box,pipe,panels,tex,halo,batch,metal,iron,carbon,rubber,windowMat,white,red,glow};
 const track=group(scene),rail=group(scene);
 const asphalt=tex(512,512,(c,w,h)=>{
  const data=c.createImageData(w,h);
  for(let i=0;i<data.data.length;i+=4){const n=rand()*74+46;data.data.set([n,n,n,255],i)}
  c.putImageData(data,0,0);
  for(let i=0;i<800;i++){c.fillStyle='rgba(6,10,26,'+rand()*.28+')';c.fillRect(rand()*w,rand()*h,rand()*160,rand()*3)}
 });
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
 const rt=new T.WebGLRenderTarget(384,192),mirrorCam=camera.clone();
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const ground=new T.ShaderMaterial({uniforms:{lanePhase:{value:0},mir:{value:rt.texture},noiseTex:{value:asphalt},viewport:{value:new T.Vector2()}},
 vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 wp;uniform sampler2D mir,noiseTex;uniform vec2 viewport;uniform float lanePhase;
 void main(){
 vec2 uv=gl_FragCoord.xy/viewport;uv.y=1.-uv.y;
 float a=texture2D(noiseTex,wp.xz*vec2(.24,.55)).r;
 float b=texture2D(noiseTex,wp.xz*.08).r;
 float shoulder=smoothstep((lanePhase+.5)*3.44+1.,(lanePhase+.5)*3.44+1.5,abs(wp.z));
 float ride=abs(mod(wp.z-3.44*lanePhase+1.72,3.44)-1.72);
 float rubber=1.-smoothstep(.085,.29,abs(ride-.76));
 float wet=smoothstep(.058,.186,b*.61+a*.39);
 float dist=distance(wp,cameraPosition);
 float k=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),3.);
 float ripple=(.24+.76*(1.-wet))*(1.-.55*k);
 uv+=(vec2(a,b)-.12)*vec2(.012,.148)*ripple;
 vec2 blur=vec2(.0008,.0018+.006*ripple);
 vec3 n=texture2D(mir,uv).rgb*.42;
 n+=.18*(texture2D(mir,uv+blur).rgb+texture2D(mir,uv-blur).rgb);
 n+=.11*(texture2D(mir,uv+blur.yx*.87).rgb+texture2D(mir,uv-blur.yx*.87).rgb);
 vec3 col=vec3(.011,.017,.031)*(.48+3.1*a+.84*b)*(1.-.32*rubber);
 col+=n*(.102+.225*k+.126*wet)*(1.-.22*rubber);
 float pool=exp(-pow(abs(mod(wp.x+10.,20.)-10.)*.24,2.));
 col+=vec3(.009,.015,.022)*pool*(.42+3.*a);
 col*=1.-.56*shoulder;
 col=mix(col,vec3(.077,.102,.196),smoothstep(49.,260.,dist));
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
 // Alternating glass and concrete facades. Window spacing is in metres,
 // with grouped floors and occasional illuminated roof plant.
 const facades=[0,1,2].map(style=>{
  const map=tex(512,512,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,['#192a43','#152438','#172239'][style]);bg.addColorStop(1,'#080e1a');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   const count=[16,12,24][style],step=w/count;
   for(let j=0;j<10;j++){
    const y=51.2*j,lit=rand()<.33;
    c.fillStyle='#070e1f';c.fillRect(0,y,w,5);
    c.fillStyle='#253047';c.fillRect(0,y+6,w,2);
    let warm=false,active=false;
    for(let i=0;i<count;i++){
     if(!(i%3)||rand()<.21){warm=rand()<.36;active=rand()<(lit?.73:.154)}
     const x=i*step+2,wh=style===2?31:25;
     c.fillStyle=active?warm?'#ffd69f':'#a9d8fc':(rand()<.4?'#162c46':'#091528');
     c.globalAlpha=active?.32+rand()*.63:.85;c.fillRect(x,y+11,step-4,wh);
     c.globalAlpha=1;c.fillStyle='#060b1988';
     c.fillRect(x,y+11+wh*.72,step-4,wh*.28);
     if(active&&rand()<.5)c.fillRect(x+step*.27,y+22,step*.24,15)
    }
   }
  });
  map.wrapT=T.RepeatWrapping;
  return new T.MeshBasicMaterial({map})
 });
 for(let s of [-1,1])for(let x=-270;x<1110;x+=16+rand()*19){
  const h=12+rand()**2*71,z=s*(51+rand()*91),w=16+rand()*17;
  const tower=box(track,facades[Math.floor(rand()*3)],x,h/2,z,w,h,18);
  const uv=tower.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.ceil(h/34));
  if(h>30){
   box(track,rand()>.5?blue:red,x,h+.13,z,w,.16,18.1);
   box(track,iron,x,h+1.6,z,w*.45,3,7);
   if(rand()>.56){box(track,iron,x,h+6,z,.26,9,.26);box(track,red,x,h+10.5,z,.48,.54,.48)}
  }
 }
 batch(track);
 // The near strip repeats in world space with the moving camera.
 function buildRoad(n,quarter){
  clear(road);road=group(scene);lanes=n;
  const edge=n*1.72+1.16;ctx.edge.value=edge;ground.uniforms.lanePhase.value=(n-1)*.5;
  for(let j=0;j<=n;j++){
   const z=3.44*(j-n*.5);
   if(!j||j===n)box(road,lanePaint,0,.005,z,1040,.008,.1);
   else for(let x=-400;x<400;x+=4)box(road,lanePaint,x,.005,z,2.1,.008,.09)
  }
  for(const s of [-1,1]){
   for(let x=-144;x<144;x+=8){
    const paint=mesh(road,new T.PlaneGeometry(4.72,.69),stencil,x-2.5,.018,s*(edge-.62));
    paint.rotation.x=-pi/2
   }
  }
  wall=group(road);
  box(wall,red,0,.026,edge,1040,.035,.086);
  box(wall,concrete,0,.055,edge+.31,1040,.097,.45);
  for(let x=-200;x<=200;x+=8)box(wall,white,x,.112,edge+.25,.32,.022,.17);
  const z=-edge;
  box(wall,concrete,0,.37,z,1040,.74,.5);
  box(wall,carbon,0,.789,z,1040,.096,.61);
  box(wall,blue,0,.584,z+.26,1040,.045,.026);
  // Service buildings give low cameras a continuous horizon along the strip.
  for(let x=-240;x<241;x+=20){
   const h=3.87+1.36*Math.cos(x*pi/20);
   box(wall,carbon,x,h/2,z-17,19.96,h,9);
   box(wall,metal,x,h,z-17,20,.15,9.3);
   box(wall,iron,x,h*.55,z-12.47,18.42,h*.55,.08);
   box(wall,x%40?blue:warm,x,h*.77,z-12.33,18.02,.087,.05);
   for(let k=-3;k<=3;k++)box(wall,carbon,x+k*2.7,h*.52,z-12.33,.16,h*.72,.16)
  }
  for(let x=-300;x<300;x+=4){
   if(Math.abs(x)>115){
    if(x%20===0){
     box(wall,iron,x,3.8,z-.4,.147,7.6,.147);
     box(wall,white,x,7.57,z+1.17,.23,.118,3.24)
    }
    continue
   }
   box(wall,metal,x,.34,z+.257,.04,.64,.018);
   box(wall,white,x,.877,z,.15,.1,.18);
   box(wall,carbon,x,.248,z+.263,3.97,.077,.014);
   box(wall,warm,x+.18,.336,z+.283,.16,.054,.021);
   if(!(x%8))mesh(wall,new T.PlaneGeometry(6.7,.84),adMat,x+2,1.26,z);
   if(x%20===0){
    box(wall,iron,x,3.8,z-.4,.147,7.6,.147);
    box(wall,carbon,x,7.71,z+1.17,.354,.164,3.41);
    box(wall,white,x,7.57,z+1.17,.23,.118,3.24);
    if(Math.abs(x)<=60)halo(wall,x,7.48,z+1.17,5.23,1.82,0xb0dfff,.73);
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
  cars.forEach(a=>clear(a.car));buildRoad(slots.length,quarter);cars=slots.map(s=>coachwork(ctx,s.c,s.color));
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
 function paint(samples,mode,clock,quarter,follow=-1,orbit=null,pitch=null,zoom=1,progress=0,shutter=0){
  const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt(1380000/(W*H)));
  if(Math.abs(canvas.width-W*ratio)>1||Math.abs(canvas.height-H*ratio)>1){
   r.setPixelRatio(ratio);r.setSize(W,H,false);r.getDrawingBufferSize(ground.uniforms.viewport.value);
   rt.setSize(Math.ceil(canvas.width*.49),Math.ceil(canvas.height*.49))
  }
  const front=Math.max(...samples.map(v=>v.x)),last=Math.min(...samples.map(v=>v.x)),gap=front-last;
  const hero=cars[follow];
  road.position.x=Math.round((hero?samples[follow].x:(front+last)*.5)/40)*40;
  const reduced=reducedMotion.matches;
  for(let i=0;i<samples.length;i++){
   const v=samples[i],{car,body,wheels,R,L}=cars[i];
   car.visible=!hero||i===follow;
   car.position.set(v.x-L,0,(i-(lanes-1)/2)*3.44);
   const ax=wheels.map(wh=>wh.position.x),frontAxle=Math.max(...ax),rearAxle=Math.min(...ax);
   const [angle,heave]=suspensionPose(v.run,v.elapsed,v.driver,cars[i].h,frontAxle-rearAxle);
   body.rotation.z=angle;
   body.position.y=heave-(frontAxle+rearAxle)*.5*Math.sin(angle);
   body.rotation.x=.0015*Math.sin(v.x*.75)*Math.min(1,v.v/85);
   for(const wh of wheels)wh.rotation.z=-v.x/R
  }
  // Timed, continuous camera moves use race time, so replays and seeks match.
  const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const race=ease(0,1,progress),launch=ease(.04,1.36,clock);
  const approach=ease(.68,.982,progress);
  const speed=Math.min(1,Math.max(...samples.map(v=>v.v))/205);
  const aspect=W/H,close=mode===7&&hero;
  const sweep=mode===6&&!reduced;
  let yaw=orbit??cameraAngles[mode],tilt=pitch??cameraPitch[mode];
  let fov=[36,29,44,32,38,53,37,48][mode];
  if(!mode){
   if(!hero){
    yaw=reduced?-.81:-.879+.26*launch+1.11*ease(.08,.72,progress)-.52*approach;
    tilt=.217+.093*(lanes-2)+(reduced?0:.145*launch+.29*approach+.17*ease(.24,.56,progress));
    fov=reduced?37:40-9*race+3*approach
   }else if(orbit==null&&!reduced){
    yaw=-.86+1.49*ease(0,.88,progress);tilt=.148+.117*race
   }
  }
  if(sweep&&orbit==null){
   yaw=-1.05+2.17*race;
   tilt=hero?.215+.48*Math.sin(pi*race):.58+.46*Math.sin(pi*race)+.054*(lanes-2)
  }
  if(!hero){
   if(mode===1)tilt=Math.max(tilt,.486+.038*(lanes-2));
   if(mode!==3&&mode!==5)tilt=Math.min(1.29,tilt+Math.min(.36,Math.max(0,gap-11)*.014))
  }
  const mid=(Math.max(...cars.map(c=>c.car.position.x+c.L))+Math.min(...cars.map(c=>c.car.position.x-c.L)))*.5;
  target.set(mid,mode===5?.56:.78,0);
  if(hero){
   target.copy(hero.car.position).setY(hero.h*(mode===5?.386:.49));
   if(close){
    target.x+=Math.max(...hero.wheels.map(w=>w.position.x))-.18;
    target.z+=hero.w*.84;target.y=hero.R+.091
   }
  }
  // Stabilised tracking with a subtle speed-dependent chassis vibration.
  if(!reduced&&(mode===5||close)){
   const x=hero?samples[follow].x:front;
   target.y+=speed*.006*(Math.sin(2.3*x)+.47*Math.sin(5.2*x))
  }
  camera.fov=fov;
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
  camera.aspect=aspect;camera.far=1800;camera.updateProjectionMatrix();camera.position.copy(target).addScaledVector(back,close?Math.max(1.22,Math.max(1.64,2.35/aspect)/zoom):hero?Math.max(3.21,d*.931/zoom):Math.max(d*.958,6.1));camera.lookAt(target);
  // Project audio into the same view as the car, including a hand-rotated camera.
  for(let i=0;i<samples.length;i++){
   const p=cars[i].car.position,dx=p.x-camera.position.x,dz=p.z-camera.position.z;
   const distance=Math.max(1,Math.hypot(dx,camera.position.y-.62,dz));
   const stereo=(dx*right.x+dz*right.z)/distance;
   samples[i].ear={pan:.78*Math.tanh(3.2*stereo),rear:dx/distance}
  }
  sky.position.set(target.x,66,0);
  mirrorCam.copy(camera);mirrorCam.position.y*=-1;mirrorCam.up.set(0,1,0);
  mirrorPos.copy(target);mirrorPos.y*=-1;mirrorCam.lookAt(mirrorPos);
  floor.visible=false;r.setRenderTarget(rt);r.render(scene,mirrorCam);floor.visible=true;
  r.setRenderTarget(null);r.render(scene,camera);
  shutterPass(cars,samples,camera,shutter)
 }
 return {lineup,paint}
}
