function environment(renderer,scene){
 let w=768,h=384,data=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let a=(i/w-.5)*tau,b=(j/h-.5)*PI;
  let x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b);
  let u=.012+.046*max(y,0)+.032*(1-abs(y)),r=u,g=u,bl=u;
  function lamp(X,Y,Z,s,q,W,H){let f=1/Math.hypot(X,Y,Z),cx=(x*X+y*Y+z*Z)*f;
   if(cx<.3)return;
   let du=(x*Z-z*X)/Math.hypot(X,Z),dv=(y-cx*Y*f)/sqrt(1-Y*Y*f*f);
   let L=s*Math.exp(-((du/W)**6+(dv/H)**6));r+=L*(1+q);g+=L;bl+=L*(1-q)}
  lamp(-.8,1,.6,5,.08,.42,.23);lamp(.68,.4,.6,4,-.14,.12,.5);
  lamp(.1,.6,-1,6,-.19,.65,.16);lamp(-.64,-.25,-.6,2.5,.1,.18,.56);lamp(-.35,-.65,1,1.3,-.08,.66,.055);
  let n=(j*w+i)*4;data[n]=half(r);data[n+1]=half(g);data[n+2]=half(bl);data[n+3]=half(1)
 }
 let env=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;env.dispose();pm.dispose();
 let hemi=new T.HemisphereLight(0xdce9ff,0xa9a7a1,.28);scene.add(hemi);
 function light(c,l,x,y,z){let a=new T.DirectionalLight(c,l);a.position.set(x,y,z);a.target.position.y=115;scene.add(a,a.target);return a}
 let key=light(0xfff6e5,2.7,-345,740,480);
 light(0xbddcff,1.5,340,350,-420);light(0xdce9ff,.24,540,130,260);
 key.castShadow=true;Object.assign(key.shadow.camera,{left:-482,right:482,top:520,bottom:-514,near:50,far:1700});
 key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(innerWidth>750?2048:1024,innerWidth>750?2048:1024);key.shadow.normalBias=.74;key.shadow.bias=-.00016;key.shadow.radius=2;
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#000e');gr.addColorStop(.53,'#0007');gr.addColorStop(1,'#0000');ctx.fillStyle=gr;ctx.fillRect(0,0,256,256);
 let shadow=new T.Mesh(new T.PlaneGeometry(770,460),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}));shadow.rotation.x=-PI/2;shadow.position.y=-169;scene.add(shadow);
 return shadow
}
const gasV='varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const gasF=`
 varying vec3 v;uniform float phase,intensity,rpm,ignition,heatLoad,shockLoad,spray;
 float hash(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(mix(hash(a),hash(a+vec3(1,0,0)),b.x),mix(hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)),b.x),b.y),
 mix(mix(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),b.x),mix(hash(a+vec3(0,1,1)),hash(a+vec3(1)),b.x),b.y),b.z);}
 void main(){
 float a=phase,y=v.y+.5,x=v.x*2.,r=abs(x);
 float shifted=mod(a+ignition+720.,720.);
 float t=shifted>675.?shifted-720.:shifted;
 float f=smoothstep(-9.,9.,t)*(1.-smoothstep(60.,184.,t));
 float cool=smoothstep(344.,405.,a)*(1.-smoothstep(655.,715.,a));
 float compression=smoothstep(545.,650.,a)*(1.-smoothstep(684.,718.,a));
 float exhaust=smoothstep(132.,186.,a)*(1.-smoothstep(286.,358.,a));
 float streak=sin(x*14.+y*4.+a*.028);
 vec3 q=vec3(x*3.+streak*.24,y*3.-t*.035,v.z*3.+t*.017);
 float n=noise(q)*.65+noise(q*2.7)*.25+noise(q*6.8)*.1;
 float rim=1.-smoothstep(.76,1.,r);
 float front=(t+8.)*(.029+.004*rpm)-length(vec2(x,(1.-y)*.64))+(n-.5)*.37;
 f*=smoothstep(-.12,.08,front);
 float edge=1.-smoothstep(.0,.16,abs(front));
 float heat=clamp(1.05-r*.66-y*.38+(n-.49)*1.8+.28*edge,0.,1.);
 vec3 flame=mix(vec3(.83,.045,.002),vec3(1.,.47,.038),smoothstep(.08,.72,heat));
 flame=mix(flame,vec3(1.,.96,.68),smoothstep(.72,1.,heat));
 vec3 fresh=mix(vec3(.002,.34,1.),vec3(.34,.083,.9),compression);
 vec3 rgb=flame*f*(.42+.94*heat)*intensity+fresh*cool*(.18+.68*n)*intensity+vec3(.62,.10,.018)*exhaust*(.14+.43*n+heatLoad*.48);
 // Hot cylinder liner and reflected glow on the moving piston crown.
 rgb+=vec3(1.,.092,.004)*heatLoad*(.15+.46*n)*(exp(-7.*y)+smoothstep(.72,1.,r));
 float arc=abs(x-.045*sin(y*25.+t*.42));

 float spark=1.-smoothstep(1.,21.,abs(t+3.));
 rgb+=vec3(.51,.79,1.)*spark*(1.9*exp(-5.*length(vec2(x,1.-y)))+2.*exp(-39.*arc)*smoothstep(.32,.68,y));
 float inj=smoothstep(412.,443.,a)*(1.-smoothstep(502.,550.+(spray-1.)*36.,a));
 float d=1.-y;float jet=pow(max(0.,cos(atan(x,d+.08)*33.+streak*.19)),15.);
 rgb+=vec3(1.,.9,.52)*inj*jet*(.53+.85*n)*(1.-smoothstep(.35,.68+spray*.13,abs(x)/(d+.14)))*sqrt(max(0.,y))*spray;
 // Pressure fronts spread inward from the end gas after ignition.
 float impact=shockLoad*smoothstep(6.,20.,t)*(1.-smoothstep(83.,128.,t));
 float wave=length(vec2(x-.77,(y-.63)*.87));
 float crest=pow(.5+.5*cos(wave*22.-t*.31),5.);
 rgb=mix(rgb,vec3(1.,.018,.001),impact*.86);
 rgb+=impact*(vec3(2.,1.32,.56)*crest+vec3(1.6,.33,.06)*exp(-6.*wave));
 rgb*=.49+.51*rim;
 gl_FragColor=vec4(rgb,1.);
 }`;
const fires=xs.map((x,i)=>{
 let uniforms={heatLoad:{value:0},shockLoad:{value:0},spray:{value:1},phase:{value:0},intensity:{value:1},rpm:{value:0},ignition:{value:0}};
 let o=new T.Mesh(new T.CylinderGeometry(.5,.5,1,48),new T.ShaderMaterial({vertexShader:gasV,fragmentShader:gasF,uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 o.position.x=x;o.renderOrder=3;sceneRoot.add(o);
 return o
});
// The nozzle starts on the intake side. Constrain every droplet to the current chamber height.
const jets=xs.map(x=>{
 const count=140,geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
 let mat=new T.PointsMaterial({color:0xbcedff,transparent:true,size:1.55,depthWrite:false,blending:T.AdditiveBlending});
 let obj=new T.Points(geom,mat);obj.position.x=x;obj.frustumCulled=false;obj.renderOrder=5;sceneRoot.add(obj);return obj
});
let flash=new T.PointLight(0xff7022,0,131,1.56);sceneRoot.add(flash);
let ignite=new T.PointLight(0x9cebff,0,80,1.6);sceneRoot.add(ignite);
function gases(states,strength,load,advance=0,jetStrength=strength){
 flash.intensity=0;ignite.intensity=0;
 for(let [i,o] of fires.entries()){
  let st=states[i],y=st.p+28.75;
  o.material.uniforms.spray.value=jetStrength;
  o.material.uniforms.ignition.value=advance;o.material.uniforms.rpm.value=load;
  let shifted=(st.t+advance+720)%720,a=shifted>690?shifted-720:shifted;
  let fire=(1-Math.exp(-max(0,a+7)*.069))*max(0,1-abs(a-30)/130);
  if(o.visible&&fire>0){
   flash.position.set(xs[i],(y+222)/2,14);
   flash.intensity=fire*strength*strength*(550+load*1100)
  }
  if(o.visible&&abs(a+5)<14){
   ignite.position.set(xs[i],220,5);ignite.intensity=260*(1-abs(a+5)/14)
  }
  let particles=jets[i],pulse=min(1,max(0,(st.t-404)/29),max(0,(519+jetStrength*22-st.t)/35));
  particles.visible=o.visible&&pulse>0;
  if(particles.visible){
    let pos=particles.geometry.attributes.position;
    for(let n=0;n<pos.count;n++){
     let u=(n*.618034+st.t*.042)%1,d=(n%7)*tau/7+sin(n*123.56)*.18;
     let reach=min(78,219-y)*u;
     pos.setXYZ(n,sin(d)*reach*.36,221-reach,30+reach*(-.44+.29*cos(d)))
    }
    particles.material.opacity=min(1,pulse*jetStrength*.59);pos.needsUpdate=true
  }
  o.position.y=(y+223)*.5;o.scale.set(82.36,223-y,82.36);o.material.uniforms.phase.value=st.t;o.material.uniforms.intensity.value=strength*(.82+load*.35)
 }
}
