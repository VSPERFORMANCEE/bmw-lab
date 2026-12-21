// Orthographic cutaway renderer. Millimetre-like drawing units use +Y down, +Z toward the viewer.
function createWorkshop(canvas){
 const g=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!g)return null;
 const {PI,sin,cos,sqrt,abs,hypot,max,min,atan2}=Math,T=2*PI;
 const program=(vertex,pixel)=>{
  let p=g.createProgram();
  for(const [kind,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,pixel]]){
   const shader=g.createShader(kind);g.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source);g.compileShader(shader);
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader));
   g.attachShader(p,shader);g.deleteShader(shader)
  }
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
  return new Proxy({p},{get:(obj,key)=>key in obj?obj[key]:obj[key]=g.getUniformLocation(p,key)})
 };
 const projection=`
 uniform mat4 cam;
 uniform vec4 crop;
 vec4 project(vec3 P){
  vec3 q=(cam*vec4(P,1)).xyz;
  return vec4((q.xy-crop.xy)/crop.zw*vec2(2.,-2.)+vec2(-1.,1.),-q.z/510.,1.);
 }`;
 const surface=program(projection+`
 layout(location=0) in vec3 v;
 layout(location=1) in vec3 n;
 layout(location=2) in vec4 alloy;
 uniform mat4 part;
 out vec3 norm,local,pos;
 out vec4 paint;
 void main(){
  pos=(part*vec4(v,1)).xyz;
  gl_Position=project(pos);
  norm=mat3(cam)*mat3(part)*n;
  local=v;paint=alloy;
 }`,`
 in vec3 norm,local,pos;
 in vec4 paint;
 uniform vec4 flame;
 out vec4 frag;
 float hash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float band(float y,float c,float w,float s){return 1.-smoothstep(w,w+s,abs(y-c));}
 void main(){
  vec3 N=normalize(norm);
  if(N.z<0.)N=-N;
  float r=paint.a;
  vec3 base=paint.rgb;
  if(r>1.5){frag=vec4(base,1.);return;}
  float grain=hash(floor(local*5.7))-.5;
  float brush=hash(floor(vec3(local.x*.04,local.y*4.8,local.z*.08)))-.5;
  float rough=clamp(r+grain*r*.11,.03,1.);
  N=normalize(N+rough*rough*.073*vec3(grain,hash(floor(local.zxy*4.))-.5,brush));
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float s=.017+rough*.36;
  float edge=pow(1.-abs(N.z),3.);
  vec3 env=vec3(.12,.128,.145)+vec3(.21,.22,.24)*max(0.,-R.y);
  env+=vec3(1.,.98,.93)*band(R.y+.21*R.x,-.54,.18,s)*(.33+.9*band(R.x,-.28,.6,s));
  env+=vec3(.87,.94,1.)*band(R.x+.24*R.y,-.67,.065,s)*1.12;
  env+=vec3(1.,.93,.86)*band(R.x-.37*R.z,.55,.09,s)*1.3;
  env+=vec3(.76,.84,.96)*band(R.y-.08*R.x,.57,.07,s)*.53;
  env+=vec3(.78,.83,.88)*band(R.y,.84,.022,s)*.46;
  env+=vec3(.98,.89,.76)*band(R.x+.12*R.y,-.18,.024,s)*.48*band(R.z,1.,.3,s);
  env*=1.-.56*band(R.y+.26*R.x,.08,.07,s);
  float key=dot(N,normalize(vec3(-.57,-.84,.6)));
  float fill=dot(N,normalize(vec3(.82,.25,.32)));
  float illumination=.32+.58*max(key,0.)+.21*max(fill,0.)+.12*N.z;
  vec3 metal=base*(env*(1.15-.92*r)+illumination*(.19+.71*r));
  metal+=vec3(.38,.41,.42)*edge*(1.-r*.55);
  metal+=base*(grain*(.018+.13*r)+brush*.036*(1.-r));
  vec3 shoulder=max(vec3(0.),metal-.74);
  metal=min(vec3(.74),metal)+.26*(1.-exp(-shoulder*3.4));
  float d=distance(pos,flame.xyz);
  metal+=vec3(1.,.39,.075)*flame.w*exp(-d*.025)*1.15;
  frag=vec4(metal,1.);
 }`);
 const gas=program(projection+`
 layout(location=0) in vec4 pt;
 layout(location=1) in vec4 tint;
 uniform float px;
 out vec4 rgba;
 void main(){gl_Position=project(pt.xyz);gl_PointSize=clamp(pt.w*px,1.,220.);rgba=tint;}`,`
 in vec4 rgba;out vec4 frag;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;float f=max(0.,1.-dot(p,p));
  frag=vec4(rgba.rgb,rgba.a*f*f);
 }`);
 const resolve=program(`
 out vec2 uv;
 void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
 }`,`
 in vec2 uv;
 out vec4 frag;
 uniform sampler2D finish;
 uniform highp sampler2D zMap;
 uniform vec2 pitch;
 uniform float scale;
 void main(){
  float z=texture(zMap,uv).r;
  vec3 rgb=texture(finish,uv).rgb;
  vec2 xy=(uv-vec2(.5,.57))*vec2(1.13,1.);
  vec3 back=mix(vec3(.066,.082,.084),vec3(.25,.285,.28),max(0.,1.-length(xy)*1.37));
  float shade=0.;
  vec2 arm=vec2(.3,1.);
  for(int i=1;i<=12;i++){
   arm=mat2(-.737,.675,-.675,-.737)*arm;
   vec2 offset=arm*float(i)*pitch*min(3.,scale);
   float gap=(z-texture(zMap,uv+offset).r)*1020.;
   shade+=smoothstep(.42,3.,gap)*(1.-smoothstep(8.,56.,gap));
  }
  if(z>.99999){
   float shadow=texture(zMap,uv+pitch*vec2(3.,10.)).r;
   rgb+=back*(shadow<.999?.62:1.);
  }else rgb*=1.-min(.61,shade*.07);
  frag=vec4(rgb,1.);
 }`);
 const fb=g.createFramebuffer();
 function target(depth){
  const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
  const filter=depth?g.NEAREST:g.LINEAR;
  for(let mode of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,mode,filter);
  for(let dim of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,dim,g.CLAMP_TO_EDGE);
  g.texImage2D(g.TEXTURE_2D,0,depth?g.DEPTH_COMPONENT24:g.RGBA8,canvas.width,canvas.height,0,depth?g.DEPTH_COMPONENT:g.RGBA,depth?g.UNSIGNED_INT:g.UNSIGNED_BYTE,null);
  g.framebufferTexture2D(g.FRAMEBUFFER,depth?g.DEPTH_ATTACHMENT:g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return t
 }
 g.bindFramebuffer(g.FRAMEBUFFER,fb);let color=target(false),depth=target(true);
 function resize(w,h){
  canvas.width=w;canvas.height=h;
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.deleteTexture(color);g.deleteTexture(depth);
  color=target(false);depth=target(true)
 }
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Depth framebuffer');
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),plus=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n);
 const unit=a=>mul(a,1/(hypot(...a)||1)),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
 const M=(x=0,y=0,z=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
 function rot(axis,a){const A=M(),i=(axis+1)%3,j=(axis+2)%3;A[i*5]=A[j*5]=cos(a);A[i*4+j]=sin(a);A[j*4+i]=-sin(a);return A}
 const X=a=>rot(0,a),Y=a=>rot(1,a),Z=a=>rot(2,a);
 function dot(A,B){
  const C=[];
  for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)C.push(A[j]*B[i]+A[j+4]*B[i+1]+A[j+8]*B[i+2]+A[j+12]*B[i+3]);return C
 }
 const chain=(...A)=>A.reduce(dot);
 function apply(m,[x,y,z],w=1){return [0,1,2].map(j=>m[j]*x+m[j+4]*y+m[j+8]*z+w*m[j+12])}
 function batch(sizes){
  const vao=g.createVertexArray(),buffer=g.createBuffer();
  g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);
  let loc=0,offset=0;
  for(let n of sizes){g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc++,n,g.FLOAT,false,sizes.reduce((a,b)=>a+b)*4,offset);offset+=n*4}
  return {vao,buffer}
 }
 const solid=batch([3,3,4]),glitter=batch([4,4]),indices=g.createBuffer();
 g.bindVertexArray(solid.vao);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,indices);
 let vertices=[],faces=[],chunks=[],matrix=M(),paintEffects=[],lights=[],kind,particleData=new Float32Array(8*10000),amount;
 const steel=[.80,.79,.78,.28],silver=[.94,.935,.91,.17],polish=[1,.98,.955,.085],cast=[.56,.55,.53,.77],alum=[.81,.805,.79,.57],iron=[.43,.405,.385,.48],dark=[.195,.19,.184,.5],black=[.062,.067,.07,.8],rubber=[.10,.109,.115,.85],copper=[.92,.427,.183,.34],gold=[.92,.67,.29,.26],brass=[.64,.42,.252,.58],ceramic=[1,.995,.945,.82],cut=[.86,.049,.043,.6],oil=[.56,.26,.061,.55];
 const blue=[.055,.61,1],orange=[1,.25,.035],mist=[.54,.9,1],amber=[1,.65,.14];
 const rep=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i*T/n)};
 function within(m,fn){const save=matrix;matrix=dot(matrix,m);fn();matrix=save}
 function moving(pose,fn){
  const start=faces.length;fn();chunks.push({start,count:faces.length-start,pose})
 }
 function vert(v,n,m){vertices.push(...apply(matrix,v),...apply(matrix,n,0),...m)}
 function quad(a,b,c,d,m){
  const n=unit(cross(sub(b,a),sub(d,a))),i=vertices.length/10;
  for(const v of [a,b,c,d])vert(v,n,m);
  faces.push(i,i+1,i+2,i,i+2,i+3)
 }
 function patch(U,V,fn,m){
  const start=vertices.length/10;
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
   const u=i/U,v=j/V,a=fn(u,v),dx=sub(fn(min(1,u+.001),v),fn(max(0,u-.001),v)),dy=sub(fn(u,min(1,v+.001)),fn(u,max(0,v-.001)));
   vert(a,unit(cross(dx,dy)),m);
   const p=start+j*(U+1)+i;if(i<U&&j<V)faces.push(p,p+1,p+U+1,p+1,p+U+2,p+U+1)
  }
 }
 // Turned profiles. Each pair is [axial position, radius]. Arcs leave physical cut faces.
 function lat(x,y,z,profile,m=steel,axis='y',start=0,span=T,n=56){
  const pt=(h,c,s)=>axis==='y'?[x+c,y+h,z+s]:axis==='x'?[x+h,y+c,z+s]:[x+c,y+s,z+h];
  const normal=(h,c,s)=>axis==='y'?[c,h,s]:axis==='x'?[h,c,s]:[c,s,h];
  for(let a=1;a<profile.length;a++){
   const [u,r]=profile[a-1],[v,R]=profile[a],len=hypot(v-u,R-r);
   if(!len)continue;
   const dr=(r-R)/len,dh=(v-u)/len;
   for(let j=0;j<=n;j++){
    const t=start+span*j/n,c=cos(t),s=sin(t),N=normal(dr,c*dh,s*dh),i=vertices.length/10;
    vert(pt(u,c*r,s*r),N,m);vert(pt(v,c*R,s*R),N,m);
    if(j)faces.push(i-2,i-1,i,i,i-1,i+1)
   }
  }
 }
 function cylinder(x,y,z,r,h,m=steel,axis='y',n=48){
  const f=min(.9,r*.12,h*.2);
  lat(x,y,z,[[0,0],[0,r-f],[f,r],[h-f,r],[h,r-f],[h,0]],m,axis,0,T,n)
 }
 const disk=(x,y,z,r,h,m,n=56)=>cylinder(x,y,z,r,h,m,'z',n);
 function ring(x,y,z,r,inside,h,m=steel,axis='z',start=0,span=T,n=64){
  const b=min(.7,h*.17,(r-inside)*.3);
  lat(x,y,z,[[0,inside],[0,r-b],[b,r],[h-b,r],[h,r-b],[h,inside+b],[h-b,inside],[0,inside]],m,axis,start,span,n)
 }
 function box(x,y,z,w,h,d,m=cast){
  const a=x+w,b=y+h,c=z+d;
  quad([x,y,c],[a,y,c],[a,b,c],[x,b,c],m);quad([x,y,z],[a,y,z],[a,b,z],[x,b,z],m);
  for(const X of [x,a])quad([X,y,z],[X,b,z],[X,b,c],[X,y,c],m);
  for(const Y of [y,b])quad([x,Y,z],[a,Y,z],[a,Y,c],[x,Y,c],m)
 }
 function plate(points,z,d,m=steel,bevel=.965){
  const [x,y]=mul(points.reduce(plus),1/points.length),C=[x,y,z+d];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],f=v=>[x+(v[0]-x)*bevel,y+(v[1]-y)*bevel,z+d];
   quad([...a,z],[...b,z],[...b,z+d-1],[...a,z+d-1],m);
   quad([...a,z+d-1],[...b,z+d-1],f(b),f(a),m);
   quad(C,f(a),f(b),f(b),m);quad([x,y,z],[...a,z],[...b,z],[...b,z],m)
  }
 }
 function hex(x,y,z,r,m=steel){
  const p=Array.from({length:6},(_,i)=>[x+r*cos(i*T/6),y+r*sin(i*T/6)]);
  plate(p,z,r*.68,m,.9)
 }
 function bolt(x,y,z,r=5){
  disk(x,y,z,r*1.14,1.7,dark,20);disk(x,y,z+1.6,r,2.4,silver,24);hex(x,y,z+3.9,r*.8);hex(x,y,z+4+r*.54,r*.38,black)
 }
 function sweep(fn,r,m,steps=40,around=12,span=T,start=0){
  const startIndex=vertices.length/10;
  let dir;
  for(let j=0;j<=steps;j++){
   const u=j/steps,p=fn(u),t=unit(sub(fn(min(1,u+.001)),fn(max(0,u-.001))));
   if(!dir)dir=abs(t[2])<.94?[0,0,1]:[1,0,0];
   const side=unit(cross(t,dir));dir=unit(cross(side,t));
   const width=typeof r==='function'?r(u):r;
   for(let i=0;i<=around;i++){
    const a=start+i*span/around,N=plus(mul(dir,cos(a)),mul(side,sin(a)));
    vert(plus(p,mul(N,width)),N,m);
    const k=startIndex+j*(around+1)+i;
    if(j<steps&&i<around)faces.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1)
   }
  }
 }
 function wire(a,b,r,m){sweep(t=>plus(a,mul(sub(b,a),t)),r,m,1,12)}
 function coil(x,y,z,r,h,turns,gauge,m){
  sweep(t=>[x+r*cos(t*turns*T),y+h*t,z+r*sin(t*turns*T)],gauge,m,ceil(turns*26),9)
 }
 const ceil=Math.ceil;
 const fract=a=>a-Math.floor(a),rand=(i)=>fract(sin(i*12.9898)*43758.5453);
 function dotLight(x,y,z,size,c,a){
  if(a<=0||amount>=particleData.length)return;
  particleData[amount++]=x;particleData[amount++]=y;particleData[amount++]=z;particleData[amount++]=size;
  particleData[amount++]=c[0];particleData[amount++]=c[1];particleData[amount++]=c[2];particleData[amount++]=a
 }
 function stream(fn,r,col,count=120,speed=2,strength=()=>1){
  paintEffects.push(o=>{
   const f=strength(o);
   if(f<.01)return;
   for(let i=0;i<count;i++){
    const u=fract(rand(i+511)+o.t*speed),p=fn(u),d=(rand(i+24)-.5)*r*1.6;
    const a=rand(i+30)*T;
    dotLight(p[0]+sin(a)*d,p[1]+cos(a)*d,p[2]+d,2.1+rand(i+68)*3.2,col,.35+.55*f);
    if(i%3===0)dotLight(...p,r*2.35,col,.043*f)
   }
  })
 }
 
 function models(k){
  if(k==='turbo'||k==='out')snail(k==='out');
  if(['piston','case','rod','crank'].includes(k))bottom(k);
  if(['inject','rail','spark'].includes(k))fuelSystem(k);
  if(k==='valve'||k==='cam')cams(k);
  if(['gate','duct','cooler'].includes(k))induction(k);
  if(['oil','alternator','belt'].includes(k))accessories(k)
 }
 // Twisted blades on the compressor and turbine wheels. Both surfaces rotate about the shaft.
 function wheel(hot){
  lat(0,0,0,[[-34,0],[-34,93],[-28,99],[-21,98],[-15,73],[-6,54],[10,36],[23,27],[45,17],[53,15],[53,0]],hot?iron:steel,'z',0,T,96);
  ring(0,0,45,18,14,2,polish);ring(0,0,48.5,16,12,1.3,iron);
  const count=hot?12:7;
  rep(count,(i,a)=>{
   for(const splitter of hot?[0]:[0,1]){
    const f=(u,v)=>{
     const h=u*(splitter?.68:1),r=99-(hot?76:83)*h+v*h*(hot?37:30);
     const z=-19+h*h*65+(hot?41-20*h:13+14*sin(h*PI)+h*7)*v;
     const b=a+splitter*PI/count+h*1.14+v*(.13+.61*h)-.22*sin(PI*h);
     return [r*cos(b),r*sin(b),z]
    };
    patch(21,8,f,hot?brass:silver);
    sweep(u=>f(u,1),hot?1.15:.86,hot?steel:polish,24,7);
    sweep(v=>f(0,v),.87,silver,6,6)
   }
  });
  disk(0,0,51,16,5,polish);hex(0,0,56,13.2,iron);disk(0,0,65,6,1.8,silver);hex(0,0,67,4.2,dark)
 }
 function snail(hot){
  const x=hot?306:232,y=167,side=hot?-1:1,body=hot?brass:alum;
  const spiral=u=>[x+side*(111+u*5)*cos(-PI*.5-(1-u)*T),y+(111+u*5)*sin(-PI*.5-(1-u)*T),-18];
  sweep(spiral,u=>19+u*19,body,132,44);
  sweep(u=>[x+side*83*u,51,-18],u=>38-7*u,body,12,24,PI,-PI*.5);
  ring(x+side*77,51,-18,40,31,6,alum,'x');
  const outlet=u=>[x+side*262*u,51,-18];
  sweep(outlet,38,body,8,36,PI,PI/2);sweep(outlet,30,iron,8,36,PI,PI/2);
  for(const s of [-1,1]){
   box(min(x,x+side*261),51+s*34-3,-18,261,6,4,silver);
   box(min(x,x+side*261),51+s*37-1,-14,261,2,1.6,cut)
  }
  for(const f of [82,172,241,249]){
   ring(x+side*f,51,-18,43,29,7,steel,'x');
   if(f<230){box(x+side*f-4,9,-12,18,14,17,cast);bolt(x+side*f+4,15,5,4)}
  }
  ring(x,y,-44,124,99,68,body);
  lat(x,y,0,[[10,127],[20,128],[28,124],[33,112],[41,110],[44,107],[44,103],[42,101],[24,100],[-40,100]],body,'z',0,T,100);
  ring(x,y,40,111,102,5,silver);ring(x,y,45.1,108,106,1,dark);ring(x,y,-21,102,99,43,iron);
  rep(10,(i,a)=>{
   const X=x+119*cos(a),Y=y+119*sin(a);
   disk(X,Y,23,10,9,body);bolt(X,Y,32,6)
  });
  moving(o=>dot(M(x,y,0),Z(o.a*(hot?-2:2))),()=>wheel(hot));
  stream(u=>outlet(hot?1-u:u),19,hot?orange:blue,136,3,o=>.3+.7*o.q.air);
  paintEffects.push(o=>{
   rep(76,i=>{
    const f=fract(rand(i+114)+o.t*2),R=hot?95-67*f:26+68*f,a=rand(i+750)*T+o.a*2+f*1.35;
    dotLight(x+cos(a)*R,y+sin(a)*R,65-f*5,1.4+rand(i+35)*2.1,hot?orange:mist,.18+.38*o.q.air)
   })
  })
 }
 function halfShell(x,y,z,r,inside,h,mat,axis='y'){
  ring(x,y,z,r,inside,h,mat,axis,PI,PI,44);
  for(const sign of [-1,1]){
   const w=r-inside,offset=sign<0?-r:inside;
   if(axis==='y'){
    box(x+offset,y,z-1,w,h,2,mat);box(x+(sign<0?-r:r-1.6),y,z+1,1.6,h,1,cut)
   }else{
    box(x,y+offset,z-1,h,w,2,mat);box(x,y+(sign<0?-r:r-1.6),z+1,h,1.6,1,cut)
   }
  }
 }
 function lower(t){
  const a=t*T*2,dx=40*sin(a),dy=sqrt(110**2-dx**2),y=242-40*cos(a)-dy;
  return {a,dx,dy,y}
 }
 function piston(open=false){
  lat(0,0,0,[[-34,0],[-34,22],[-37,28],[-37,51],[-36,54.7],[-31,55],[-30,54],[-17,54],[-16,55],[-12,55],[-12,0]],alum,'y',0,T,86);
  lat(0,0,0,[[-12,55],[14,55],[24,54],[26,52],[26,48],[18,46],[-12,45]],alum,'y',open?PI:0,open?PI:T,86);
  ring(0,-37,0,55,49,3,silver,'y');
  for(const h of [-30,-24,-17]){
   ring(0,h,0,55.25,52,4.6,black,'y');
   ring(0,h+.66,0,55.7,54,2.1,polish,'y');
   if(h===-17)rep(66,(_,a)=>disk(55.45*cos(a),h+3.45,55.45*sin(a),.78,.5,iron,8))
  }
  for(let i=0;i<6;i++)ring(0,14+i*1.12,0,55.05-i*.13,53,.28,iron,'y',open?PI:0,open?PI:T,96);
  if(open){
   for(const s of [-1,1]){
    const arc=s<0?PI-.98:0;
    ring(0,-12,0,55,47,37,alum,'y',arc,.98,36);
    box(s<0?-32:26,-12,39,6,36,6,steel);
    box(s<0?-32:30,-12,45,2,36,.7,cut);
    box(s<0?-46:19,-12,-15,27,19,18,alum);
    box(s<0?-45:21,-12,2,24,3,2,iron)
   }
   ring(0,0,-38,11,6,56,polish);
   disk(0,0,15,7,2,dark);
   ring(0,0,17,10,7,2,steel);
   return
  }
  disk(0,0,51,16,4,iron);ring(0,0,54,15.2,11,3,steel);disk(0,0,55,11.3,1.4,black);
  ring(0,0,56,10.5,8,1,silver);ring(0,0,57,12.7,11.6,1.3,polish,'z',.42,T-.81);
  for(const s of [-1,1]){disk(23*s,-5,50,2.1,1,iron,14);disk(23*s,-5,51,1.24,1,black,14)}
 }
 function connecting(section=false){
  const p=[[-15,0],[-11,22],[-12,72],[-22,103],[-18,114],[18,114],[22,103],[12,72],[11,22],[15,0]];
  plate(p,-10,20,steel);
  plate([[-8,14],[-5,24],[-6,78],[-10,89],[10,89],[6,78],[5,24],[8,14]],10,1.5,iron);
  for(const s of [-1,1]){
   wire([s*11,14,10],[s*10,74,10],2,polish);
   cylinder(20*s,95,0,5.4,31,steel);
   cylinder(20*s,119,0,6,6,iron,'y',6)
  }
  disk(0,0,-13,15,26,steel);ring(0,0,13,13.3,10,2,gold);
  if(section){
   ring(0,0,12,16,13,2.4,silver);
   disk(0,-13,14,1.3,1,black,14);
   for(const i of [-1,1])wire([i*13,1,10],[i*9,24,10],1.1,steel)
  }
  disk(0,110,-12,22,25,alum);ring(0,110,13,20,16,1.5,polish);
  disk(0,110,13,15.8,2,iron);ring(0,110,15,14,9,2,steel);
  disk(0,110,15,8.8,.7,dark);disk(0,110,16,6.6,.6,steel)
 }
 function fire(o,x,y,w,z,t){
  const age=t-o.q.spark/720;
  if(age<0||age>.28)return;
  const amount=min(1,age*40)*min(1,(.28-age)*7)*(.55+.45*o.q.work);
  rep(90,i=>{
   const dx=(rand(i+660)-.5)*w*1.43,u=fract(rand(i+21)+age*2.7);
   dotLight(x+dx,32+u*(y-72),z+rand(i+14)*10,w*(.3+rand(i+32)*.57),[1,.11+u*.29,.016],amount*.47);
   dotLight(x+dx*1.14,31+u*(y-72),z+10,1.5+rand(i+35)*2.2,[1,.68,.18],amount*.8);
  });
  if(age<.025)dotLight(x,34,z+7,36,mist,1-age*40)
 }
 function bottom(k){
  const multi=k==='crank',count=multi?6:1;
  if(!multi){
   const jacket=k==='case';
   halfShell(270,20,0,69,57,190,cast);
   halfShell(270,24,0,58,56.5,186,silver);
   for(const s of [-1,1]){
    const x=s>0?335:166;
    box(x,23,-60,39,180,51,cast);
    for(let i=0;i<5;i++){
     box(x,30+i*35,-11,39,8,14,alum);
     bolt(x+19,34+i*35,2,4.7)
    }
    if(!jacket){
     for(let i=0;i<5;i++)box(s>0?363:143,38+i*31,-43,35,6,34,cast)
    }
   }
   box(161,9,-54,218,14,63,alum);box(161,21,5,218,2,5,cut);
   for(const x of [180,360])bolt(x,16,9,6);
   disk(270,242,-70,62,12,iron);ring(270,242,-59,61,55,3,silver);
   moving(o=>chain(M(270,242,-24),Z(o.a*2)),()=>{
    disk(0,0,-20,51,15,cast);
    plate([[-17,-46],[17,-46],[19,4],[45,26],[28,45],[0,53],[-28,45],[-45,26],[-19,4]],-5,10,iron);
    disk(0,-40,1,16,18,silver);bolt(-20,31,5,7);bolt(20,31,5,7)
   });
   moving(o=>{const h=lower(o.t);return chain(M(270,h.y,0),Z(-Math.asin(h.dx/110)))},()=>connecting(k==='rod'));
   moving(o=>M(270,lower(o.t).y,0),()=>piston(k==='rod'));
   lights.push(o=>[270,42,18,2*max(0,1-abs(o.t-.574)*8)]);
   paintEffects.push(o=>{
    const y=lower(o.t).y;fire(o,270,y,54,0,o.t);
    if(o.t<.40)rep(80,i=>dotLight(270+(rand(i+17)-.5)*87,30+fract(o.t*2+rand(i+21))*(y-68),2,7+rand(i+777)*11,blue,.12*o.q.air))
   });
   if(jacket){
    const channel=u=>u<.36?[150,253-u*650,22]:u<.64?[150+240*(u-.36)/.28,19,22]:[390,19+(u-.64)*650,22];
    sweep(channel,14,steel,88,16,PI,PI/2);sweep(channel,12,dark,88,16,PI,PI/2);
    stream(channel,10,blue,340,1)
   }
   return
  }
  // Six crank throws share one axis. Their depth changes by the crank radius.
  const offsets=[0,2,4,1,5,3];
  for(let i=0;i<6;i++){
   const x=77+77*i,t=o=>fract(o.t+offsets[i]/6);
   halfShell(x,23,0,37,32,179,cast);
   box(x-37,12,-32,74,16,36,alum);bolt(x-24,20,5,4);
   moving(o=>M(x,lower(t(o)).y,0),()=>{const S=M();S[0]=S[10]=.57;within(dot(S,Y(PI/2)),piston)});
   moving(o=>{const h=lower(t(o));return chain(M(x,h.y,0),X(Math.asin(h.dx/110)))},()=>{
    const S=scale(.95,1,.95);within(dot(S,Y(PI/2)),connecting)
   });
   moving(o=>chain(M(x,242,0),X(-lower(t(o)).a)),()=>{
    cylinder(-19,-40,0,14,38,polish,'x');
    for(const s of [-1,1]){
     const a=s*20;
     cylinder(a-5,0,0,16,10,iron,'x');
     box(a-5,-42,-11,10,82,22,cast);
     cylinder(a-5,34,0,20,10,iron,'x');
     cylinder(a-5,-40,0,15,10,steel,'x')
    }
    cylinder(-39,0,0,17,15,steel,'x');cylinder(24,0,0,17,15,steel,'x')
   });
   paintEffects.push(o=>fire(o,x,lower(t(o)).y,30,1,t(o)))
  }
 }

 function cams(k){
  const pair=k==='valve';
  for(let i=0;i<(pair?2:1);i++){
   const x=pair?175+i*190:270,phase=o=>o.a-(pair?(i?1.75:.25):1)*PI;
   const lift=o=>max(0,45*cos(phase(o))-21);
   // A circular base and the eccentric nose define the contact with the bucket.
   moving(o=>chain(M(x,55,0),Z(phase(o))),()=>{
    const contour=[];
    for(let j=0;j<=32;j++){
     const a=PI*.5+Math.acos(21/45)+(T-2*Math.acos(21/45))*j/32;
     contour.push([33*cos(a),33*sin(a)])
    }
    for(let j=0;j<=16;j++){const a=PI*.5+(j/8-1)*Math.acos(21/45);contour.push([12*cos(a),45+12*sin(a)])}
    plate(contour,-22,44,steel,.95);
    disk(0,0,-60,24,85,cast);ring(0,0,25,23,15,2,polish);disk(0,0,26,15,2,dark);bolt(0,0,28,10);
    disk(16,7,27,3,1,black);disk(-12,13,27,2.1,1,dark)
   });
   for(const s of [-1,1]){
    box(x+(s<0?-83:39),183,-46,44,45,46,cast);
    box(x+(s<0?-83:81),183,0,2,45,1,cut);
    cylinder(x+s*59,173,-20,9,10,silver,'y',6)
   }
   halfShell(x,183,0,49,37,44,cast);
   ring(x,182,0,24,8,7,steel,'y');
   cylinder(x,144,0,14,39,brass);
   moving(o=>M(x,lift(o),0),()=>{
    lat(0,0,0,[[88,0],[88,39],[89,42],[95,42],[97,24],[99,20],[99,7],[200,7],[209,10],[214,16],[221,34],[224,36],[228,36],[229,32],[229,0]],polish);
    ring(0,92,0,42.4,39,2,iron,'y');
    ring(0,218,0,24,15,2,cast,'y')
   });
   moving(o=>{const h=lift(o),m=M(x,100+h,0);m[5]=(44-h)/44;return m},()=>coil(0,0,0,22,44,6,3,steel));
   stream(u=>[x-21,231+u*85,5],13,i?orange:blue,78,i?-6:6,o=>lift(o)/24);
   stream(u=>[x+21,231+u*85,5],13,i?orange:blue,78,i?-6:6,o=>lift(o)/24)
  }
 }
 function jet(x,y,width,length,o,f,z=0){
  if(f<=0)return;
  rep(370,i=>{
   const a=i%7*T/7,u=fract(rand(i+482)+o.t*9),L=u*length;
   const d=(.88*cos(a)+.21*(rand(i+16)-.5))*width*u;
   dotLight(x+d,y+L,z+sin(a)*width*u,1.3+rand(i+824)*2.8,mist,f*(.93-.54*u));
   if(i%3===0)dotLight(x+d,y+L,z+sin(a)*width*u,6+u*13,blue,f*.11)
  })
 }
 function fuelSystem(k){
  if(k==='rail'){
   cylinder(30,65,0,17,478,steel,'x');
   for(const x of [30,483])cylinder(x,65,0,22,26,iron,'x',6);
   rep(6,i=>{
    const x=77+77*i;
    cylinder(x,78,0,14,26,alum);cylinder(x,99,0,8,63,polish);
    cylinder(x,141,0,21,30,dark);cylinder(x,175,0,14,24,steel);
    for(const y of [81,96,138,169,180,197])ring(x,y,0,y<120?16:y<180?21:15,7,4,silver,'y');
    cylinder(x,199,0,6,18,iron);ring(x,203,0,7,5,4,copper,'y');
    box(x+13,145,-8,17,16,16,rubber);
    const order=[0,4,2,5,1,3].indexOf(i);
    paintEffects.push(o=>jet(x,217,27,91,o,max(0,min(1,4*(1-abs(o.t-(order+.5)/6)*13)))*(.55+.45*o.q.fuel)))
   });
   return
  }
  if(k==='inject'){
   halfShell(270,16,0,75,51,105,cast);
   halfShell(270,18,0,52,43,105,steel);
   for(let i=0;i<8;i++)halfShell(270,24+9*i,0,78,74,5,dark);
   for(const s of [-1,1]){
    const x=s>0?289:226;
    box(x,46,-12,25,78,20,iron);box(x,44,8,24,3,3,black);
    for(let i=0;i<18;i++)wire([x,49+4*i,9],[x+24,49+4*i,9],1.9,copper);
    const p=[[18,114],[75,114],[75,128],[34,173],[26,189],[3,189],[6,182],[17,166]].map(([a,b])=>[270+s*a,b]);
    plate(p,-16,20,steel);
    wire([270+s*73,127,4],[270+s*32,173,4],1.35,cut)
   }
   halfShell(270,172,0,27,11,18,iron);
   cylinder(270,2,0,19,18,silver);coil(270,18,0,12,25,5,2,steel);
   const opening=o=>min(1,max(0,1-abs(o.t-.35)/(.14+.14*o.q.fuel))*4);
   moving(o=>M(270,-14*opening(o),0),()=>{
    lat(0,0,0,[[42,0],[42,17],[65,17],[70,9],[158,9],[167,14],[172,13],[182,6],[186,2],[187,0]],polish);
    for(const y of [48,55,62,151])ring(0,y,0,y<80?17.2:10,8,2,dark,'y')
   });
   paintEffects.push(o=>jet(270,190,72+32*o.q.fuel,128,o,opening(o)*(.5+.5*o.q.fuel)));
   return
  }
  const ignite=o=>o.t-o.q.spark/720;
  lat(270,0,0,[[4,0],[4,29],[9,32],[87,32],[90,30],[93,0]],ceramic);
  for(let i=0;i<5;i++)lat(270,15+i*12,0,[[0,31],[2,39],[5,41],[9,39],[11,31]],ceramic);
  cylinder(270,81,0,49,31,steel,'y',6);
  for(const y of [79,111,118])cylinder(270,y,0,46,5,polish);
  cylinder(270,124,0,34,41,iron);
  coil(270,124,0,35,39,7,3,steel);
  ring(270,117,0,46,36,3,copper,'y');
  cylinder(270,164,0,16,12,ceramic);cylinder(270,173,0,7,12,polish);
  box(290,162,-8,10,49,16,steel);box(263,201,-8,35,10,16,steel);disk(294,203,8,3,1,iron);
  const flash=o=>max(0,1-abs(ignite(o))/.04);
  lights.push(o=>[270,192,0,flash(o)*.67+max(0,1-abs(ignite(o)-.12)/.12)]);
  paintEffects.push(o=>{
   const a=ignite(o),f=flash(o);
   if(f>0){
    dotLight(270,193,10,46,[.23,.47,1],f*.56);
    rep(45,i=>{
     const x=270+sin(PI*i/44)*(sin(i*.29+o.a*31)*2.8+1.25*sin(i*.81+o.a*42));
     dotLight(x,184.4+i*.39,6,3.8,[.26,.45,1],f*.52);
     dotLight(x,184.4+i*.39,7,1.9,[.90,.96,1],f)
    })
   }
   if(a>.012&&a<.32){
    const R=min(1,a*6.8),b=min(1,(a-.012)*22)*max(0,1-abs(a-.13)/.19);
    rep(190,i=>{
     const angle=rand(i+196)*T,d=R*sqrt(rand(i+817));
     dotLight(270+87*d*cos(angle),194+36*R+69*d*sin(angle),d*13,11+55*R,[1,.31+rand(i+21)*.27,.065],b*(.1+.19*o.q.work))
    })
   }
  })
 }

 function induction(k){
  if(k==='cooler'){
   // Cut face of the plate pack. The two fluids have separate passages.
   box(65,39,-24,410,238,37,iron);
   for(const x of [68,440]){
    box(x,45,13,31,224,28,alum);
    for(const y of [62,254])bolt(x+15,y,41,7)
   }
   for(const y of [34,269]){
    box(62,y,6,412,15,37,alum);box(64,y,43,408,2,1.4,cut)
   }
   halfShell(14,161,7,37,31,53,alum,'x');halfShell(474,161,7,37,31,53,alum,'x');
   for(const x of [20,507])ring(x,161,7,41,32,8,steel,'x');
   rep(6,i=>{
    const y=68+36*i;
    box(100,y-12,9,340,23,13,dark);
    box(100,y+11,15,340,4,19,silver);
    for(let j=0;j<28;j++){
     const x=101+12*j;
     wire([x,y-8,23],[x+6,y+9,23],.78,iron);wire([x+6,y+9,23],[x+12,y-8,23],.78,iron)
    }
    paintEffects.push(o=>{
     const h=.22*o.q.heat;
     rep(62,j=>{
      const u=fract(rand(i*77+j+17)+o.t*2),c=[max(.1,1.3-u*1.65+h),.36+u*.36,min(1,.05+1.55*u-h)];
      dotLight(101+337*u,y+rand(j+532)*11-6,29,4,c,.86);
      dotLight(101+337*u,y,28,20,c,.19)
     })
    })
   });
   const path=u=>u<.33?[140,14+u*806,49]:u<.67?[140+257*(u-.33)/.34,280,49]:[397,280-(u-.67)*806,49];
   sweep(path,11,alum,99,16,PI,PI/2);sweep(path,8,dark,99,16,PI,PI/2);
   for(const x of [140,397])cylinder(x,9,49,15,16,silver,'y',6);
   stream(path,7,blue,315,1);return
  }
  if(k==='duct'){
   const hose=u=>[28+484*u,218-108*Model.smooth((u-.24)*2.1),0];
   sweep(hose,46,rubber,80,24,PI,PI/2);sweep(hose,38,dark,80,24,PI,PI/2);
   for(const sign of [-1,1]){
    const edge=(u,r)=>{const [x,y]=hose(u),t=unit(sub(hose(u+.001),hose(u-.001)));return [x-t[1]*sign*r,y+t[0]*sign*r,0]};
    patch(64,1,(u,v)=>edge(u,38+v*8),iron);
    sweep(u=>edge(u,44),1.2,cut,50,6)
   }
   for(const x of [44,99,409,483]){
    const y=x<200?218:110;
    ring(x,y,0,49,39.2,17,steel,'x');ring(x+3,y,0,50,48,2,dark,'x');
    box(x-1,y-50,-8,18,16,16,alum);bolt(x+8,y-42,9,6)
   }
   for(let j=0;j<9;j++){
    const u=.49+j*.025,t=sub(hose(u+.01),hose(u-.01));
    within(dot(M(...hose(u)),Z(atan2(t[1],t[0]))),()=>ring(0,0,0,51,45,6,rubber,'x',PI,PI,26))
   }
   stream(hose,31,blue,400,2,o=>.28+.72*o.q.air);return
  }
  const main=u=>[19+502*u,240,-18];
  const bypass=u=>[66+410*u,240-130*min(1,sin(u*PI)*2.52),-15];
  for(const [pipe,r] of [[main,29],[bypass,22]]){
   sweep(pipe,r,brass,96,24,PI,PI/2);sweep(pipe,r-5,iron,96,24,PI,PI/2);
   for(const side of [-1,1])sweep(u=>{
    const p=pipe(u),v=unit(sub(pipe(u+.001),pipe(u-.001)));
    return [p[0]-v[1]*side*(r-2),p[1]+v[0]*side*(r-2),p[2]]
   },2.3,copper,90,8)
  }
  for(const x of [32,490])ring(x,240,-18,36,22,14,cast,'x');
  ring(271,240,-36,70,53,56,brass);
  ring(271,240,20,69,55,4,steel);
  rep(8,(_,a)=>bolt(271+62*cos(a),240+62*sin(a),24,5));
  moving(o=>chain(M(271,240,0),Z(o.a*3),scale(.52,.52,.52)),()=>wheel(true));
  cylinder(202,40,0,21,140,iron,'x');
  for(let i=0;i<9;i++)ring(213+i*13,40,0,24,19,6,steel,'x');
  cylinder(272,50,-23,9,60,steel);
  const fraction=o=>.5-.5*cos(o.a);
  moving(o=>chain(M(272,110,-12),Z(1.48*fraction(o))),()=>{
   disk(0,0,-12,7,42,silver);box(-3,-19,-13,6,38,29,polish);
   plate([[-4,-28],[-5,4],[5,4],[4,-28]],28,6,steel);bolt(0,-26,34,4);bolt(0,0,34,6)
  });
  const control=o=>1.48*fraction(o);
  moving(o=>{const x=26*sin(control(o)),y=110-26*cos(control(o)),m=M(272+x,60,34);m[5]=(y-60)/40;return m},()=>{
   cylinder(0,0,0,3.8,40,steel)
  });
  moving(o=>M(272+26*sin(control(o)),55,34),()=>{box(-10,-9,-30,20,15,34,cast);bolt(0,0,4,6)});
  stream(main,20,orange,168,3,o=>1-.55*fraction(o));stream(bypass,14,orange,151,3,fraction)
 }
 function scale(a,b,c){const m=M();m[0]=a;m[5]=b;m[10]=c;return m}
 function sheave(r){
  cylinder(0,0,-17,r,32,iron,'z',72);
  for(let i=0;i<5;i++)ring(0,0,-14+i*6,r+1,r-4,2,steel,'z');
  disk(0,0,15,r*.945,4,dark);
  ring(0,0,19,r*.95,r*.84,7,steel);
  ring(0,0,20,r*.82,r*.79,1,iron);
  disk(0,0,19,r*.36,10,cast);
  rep(6,(_,a)=>{
   const x=r*.585*cos(a),y=r*.585*sin(a);
   disk(x,y,19,r*.154,1,black,26);ring(x,y,20,r*.15,r*.126,1.8,steel,'z',0,T,30);
   bolt(r*.275*cos(a),r*.275*sin(a),29,r*.049)
  });
  disk(0,0,28,r*.205,5,polish);
  hex(0,0,33,r*.16,steel);hex(0,0,33+r*.115,r*.082,dark)
 }
 function accessories(k){
  if(k==='belt'){
   const x1=139,y1=178,x2=397,y2=106,R=104,r=65;
   const d=hypot(x2-x1,y2-y1),a=atan2(y2-y1,x2-x1),b=Math.acos((R-r)/d);
   const p=(x,y,r,f)=>[x+r*cos(f),y+r*sin(f),0],L=sqrt(d*d-(R-r)**2),S=r*2*b,B=R*(T-2*b),total=2*L+S+B;
   const mix=(A,B,t)=>plus(A,mul(sub(B,A),t));
   const path=u=>{
    let s=fract(u)*total;
    if(s<L)return mix(p(x1,y1,R,a-b),p(x2,y2,r,a-b),s/L);
    s-=L;if(s<S)return p(x2,y2,r,a-b+s/r);
    s-=S;if(s<L)return mix(p(x2,y2,r,a+b),p(x1,y1,R,a+b),s/L);
    return p(x1,y1,R,a+b+(s-L)/R)
   };
   for(const [x,y,radius] of [[x1,y1,R],[x2,y2,r]]){
    moving(o=>dot(M(x,y,0),Z(o.a*5*R/radius)),()=>sheave(radius))
   }
   for(let i=-2;i<=2;i++)sweep(u=>plus(path(u),[0,0,6*i]),4,rubber,148,8);
   rep(16,i=>moving(o=>{
    const f=i/16+o.t*5*T*R/total,A=path(f),D=sub(path(f+.001),A);
    return dot(M(...A),Z(atan2(D[1],D[0])))
   },()=>box(-3,-3,-14,6,6,31,i===0?ceramic:iron)));return
  }
  if(k==='alternator'){
   disk(270,160,-45,145,21,iron);
   ring(270,160,-30,146,132,54,alum);
   ring(270,160,20,146,140,5,silver);
   rep(24,(i,a)=>within(dot(M(270,160,0),Z(a)),()=>{
    box(-10,-135,-18,20,38,36,dark);
    for(let j=0;j<7;j++){
     const y=-103-j*4.4;
     sweep(u=>[11*cos(u*T),y,22*sin(u*T)],2.14,copper,18,6)
    }
    box(-10,-99,-17,20,5,35,steel);
    if(i%4===0)bolt(0,-137,24,5.6)
   }));
   moving(o=>dot(M(270,160,0),Z(o.a*3)),()=>{
    disk(0,0,-22,79,35,iron);
    ring(0,0,9,86,52,8,copper);
    rep(12,(i,a)=>within(Z(a),()=>plate([[-14,-42],[-12,-81],[5,-91],[16,-56],[10,-40]],6,19,cast)));
    disk(0,0,15,55,15,alum);ring(0,0,30,51,32,5,steel);
    rep(8,(_,a)=>bolt(41*cos(a),41*sin(a),35,4));
    disk(0,0,30,26,22,polish);hex(0,0,52,16);disk(0,0,63,8,2,dark)
   });return
  }
  plate([[32,227],[508,227],[461,306],[78,306]],-67,53,cast);
  plate([[47,236],[494,236],[455,298],[84,298]],-14,6,oil);
  box(32,224,-4,477,6,10,silver);
  for(let i=0;i<7;i++)bolt(54+i*70,227,6,3.7);
  const path=u=>u<.47?[127,275-u*439,2]:u<.8?[127+(u-.47)*806,69,2]:[393,69+(u-.8)*1030,2];
  sweep(path,15,alum,100,24,PI,PI/2);sweep(path,11,iron,100,18,PI,PI/2);
  stream(path,9,amber,242,2);
  ring(127,153,-20,61,51,44,cast);
  rep(8,(_,a)=>bolt(127+56*cos(a),153+56*sin(a),24,4));
  disk(127,153,-22,54,10,dark);
  for(const s of [-1,1]){
   moving(o=>dot(M(127,153+s*24,16),Z(s*o.a*2+(s>0?PI/12:0))),()=>{
    disk(0,0,-18,20,25,steel);
    rep(12,(i,a)=>within(Z(a),()=>plate([[-4.8,-18],[-3.4,-23],[-2.2,-27.5],[2.2,-27.5],[3.4,-23],[4.8,-18]],-17,24,steel,.963)));
    ring(0,0,7,17,13,1.3,polish);bolt(0,0,8,9)
   })
  }
  ring(393,97,-22,87,74,49,alum);ring(393,97,26,76,67,3,gold);
  moving(o=>dot(M(393,97,18),Z(o.a*2)),()=>{
   disk(0,0,-28,67,43,steel);ring(0,0,15,62,47,3,silver);
   bolt(0,0,15,23);disk(38,0,15,6,1,black)
  });
  stream(u=>[393+70*cos(u*T),97+70*sin(u*T),30],3,amber,140,2)
 }

 function build(k){
  kind=k;vertices=[];faces=[];chunks=[];paintEffects=[];lights=[];
  models(k);
  chunks.sort((a,b)=>a.start-b.start);
  const all=[];let cursor=0;
  for(const ch of chunks){
   if(ch.start>cursor)all.push({start:cursor,count:ch.start-cursor});
   all.push(ch);cursor=ch.start+ch.count
  }
  if(cursor<faces.length)all.push({start:cursor,count:faces.length-cursor});
  chunks=all;
  g.bindVertexArray(solid.vao);g.bindBuffer(g.ARRAY_BUFFER,solid.buffer);
  g.bufferData(g.ARRAY_BUFFER,new Float32Array(vertices),g.STATIC_DRAW);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(faces),g.STATIC_DRAW);
  vertices=null;faces=null
 }
 let state,angle=0,crop=[0,0,540,320],cam=M(),queue=0;
 function queueDraw(){if(!queue)queue=requestAnimationFrame(()=>{queue=0;render()})}
 function render(){
  if(!state||g.isContextLost())return;
  const big=canvas.clientWidth>840;
  if(big&&canvas.width<1500)resize(1512,896);
  else if(!big&&canvas.width>1500)resize(972,576);
  const o=state,pitch=['turbo','out','belt','alternator','gate','oil'].includes(kind)?.085:.042;
  cam=chain(M(270,160),X(pitch),Y(angle*PI/180),M(-270,-160));
  const W=canvas.width,H=canvas.height,sz=W/crop[2],I=M();
  function start(p){g.useProgram(p.p);g.uniformMatrix4fv(p.cam,false,cam);g.uniform4fv(p.crop,crop)}
  g.viewport(0,0,W,H);g.bindFramebuffer(g.FRAMEBUFFER,fb);
  g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  start(surface);g.bindVertexArray(solid.vao);
  g.uniform4fv(surface.flame,lights[0]?lights[0](o):[0,0,0,0]);
  for(const ch of chunks){
   const m=ch.pose?ch.pose(o):I;
   if(!m)continue;
   g.uniformMatrix4fv(surface.part,false,m);
   g.drawElements(g.TRIANGLES,ch.count,g.UNSIGNED_INT,ch.start*4)
  }
  amount=0;
  for(const fn of paintEffects)fn(o);
  if(amount){
   g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE);g.depthMask(false);
   start(gas);g.uniform1f(gas.px,sz);
   g.bindVertexArray(glitter.vao);g.bindBuffer(g.ARRAY_BUFFER,glitter.buffer);
   g.bufferData(g.ARRAY_BUFFER,particleData.subarray(0,amount),g.DYNAMIC_DRAW);
   g.drawArrays(g.POINTS,0,amount/8)
  }
  g.bindVertexArray(null);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(true);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(resolve.p);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,color);g.uniform1i(resolve.finish,0);
  g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,depth);g.uniform1i(resolve.zMap,1);
  g.uniform2f(resolve.pitch,1/W,1/H);g.uniform1f(resolve.scale,sz*.68);
  g.drawArrays(g.TRIANGLES,0,3)
 }
 return {
  open(k){state=null;angle=0;if(kind!==k)build(k)},refresh:queueDraw,
  draw(t,s,p,q){state={t,s,p,q,a:T*t};queueDraw()},
  crop(x,y,w,h){crop=[x,y,w,h];queueDraw()},
  turn(degrees){angle=degrees;queueDraw()},
  project(x,y,z){return apply(cam,[x,y,z])}
 }
}

