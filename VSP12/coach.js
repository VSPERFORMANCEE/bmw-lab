// Body-line stations from tail to nose, in fractions of the half length.
// Backlight foot and header, windscreen header and cowl, roof width, belt height.
function styling(c,p){
 const {type:t}=p,b=c.brand,n=c.name,g=c.gen||'',year=Number(c.years.slice(0,4))||2017;
 const rearGlass={
  sedan:[-.74,-.45,.145,.515,.747,.67],compact:[-.76,-.48,.19,.57,.759,.647],saloon:[-.79,-.525,.13,.495,.771,.679],
  coupe:[-.845,-.39,.097,.475,.712,.684],lift:[-.938,-.427,.126,.532,.738,.69],
  estate:[-.976,-.766,.164,.528,.794,.65],hatch:[-.962,-.733,.19,.593,.763,.653],mini:[-.962,-.722,.224,.599,.774,.634],
  sport:[-.854,-.379,.053,.445,.681,.666],super:[-.946,-.377,.129,.685,.68,.682],wedge:[-.979,-.346,.115,.761,.651,.68],
  crossover:[-.955,-.71,.196,.573,.787,.65],suv:[-.97,-.767,.185,.533,.796,.644],large:[-.987,-.84,.199,.508,.827,.631],
  fastSUV:[-.949,-.527,.152,.514,.754,.67],truck:[-.343,-.299,.181,.5,.844,.636],box:[-.994,-.928,.343,.509,.874,.602],van:[-.994,-.89,.495,.814,.848,.573]
 };
 let shape=rearGlass[t];
 const profiles={
  BMW:{
   '1er':[-.952,-.699,.136,.517,.77,.656],'1M':[-.766,-.435,.119,.486,.754,.66],
   '2er':[-.782,-.43,.107,.466,.729,.671],'3er':[-.77,-.471,.127,.477,.742,.667],
   '4er':[-.865,-.415,.084,.457,.724,.677],'5er':[-.762,-.466,.1,.459,.751,.653],
   '6er':[-.833,-.362,.045,.433,.701,.694],'7er':[-.797,-.505,.094,.45,.765,.667],
   '8er':[-.898,-.374,.012,.423,.712,.711],M2:[-.782,-.431,.1,.462,.719,.671],
   M3:[-.777,-.465,.103,.456,.725,.678],M4:g.startsWith('G')?[-.88,-.383,.053,.439,.694,.693]:[-.829,-.401,.089,.455,.704,.675],
   M5:g==='F90'?[-.777,-.487,.095,.47,.746,.669]:[-.762,-.455,.1,.471,.747,.673],
   M6:[-.821,-.372,.048,.419,.693,.693],M8:[-.876,-.391,.018,.411,.683,.709],
   Z4:[-.606,-.412,-.044,.361,.697,.668],Z4M:[-.61,-.418,-.067,.335,.691,.655],
   X1:[-.964,-.709,.214,.58,.793,.639],X2:[-.912,-.617,.199,.55,.748,.685],
   X3:[-.968,-.759,.147,.497,.777,.636],X4:[-.939,-.517,.147,.498,.752,.678],
   X5:[-.964,-.774,.154,.483,.785,.647],X6:[-.954,-.516,.121,.474,.737,.682],
   X7:[-.991,-.863,.133,.472,.826,.645],XM:[-.952,-.708,.111,.469,.774,.683],
   i8:[-.901,-.333,.148,.629,.675,.679]
  },
  Audi:{A1:[-.971,-.672,.196,.601,.736,.656],A3:[-.953,-.734,.175,.589,.764,.648],
   A4:[-.738,-.46,.148,.517,.762,.661],A5:[-.829,-.398,.128,.493,.709,.685],
   A6:[-.779,-.463,.133,.509,.756,.665],A7:[-.923,-.449,.113,.52,.728,.691],
   A8:[-.786,-.51,.121,.497,.76,.675],R8:g==='42'?[-.913,-.351,.128,.686,.682,.662]:[-.93,-.338,.149,.691,.676,.683],
   TT:[-.904,-.361,.138,.552,.678,.668],Q2:[-.959,-.705,.164,.591,.788,.663],Q3:[-.949,-.668,.184,.589,.755,.676],
   Q5:[-.961,-.732,.16,.532,.773,.646],Q7:[-.978,-.804,.16,.492,.803,.657],Q8:[-.958,-.633,.13,.518,.759,.678],
   RS4:[-.973,-.774,.117,.51,.762,.666],RS6:g==='C8'?[-.974,-.763,.12,.517,.753,.683]:[-.98,-.788,.132,.516,.766,.66],
   RS7:g==='4K'?[-.944,-.443,.104,.524,.696,.703]:[-.913,-.425,.114,.511,.728,.686]},
  Volkswagen:{Golf:[-.972,-.77,.193,.605,.765,.645],Polo:[-.967,-.761,.237,.62,.753,.633],
   Jetta:[-.739,-.468,.178,.578,.765,.66],Beetle:[-.93,-.406,.137,.583,.687,.613],
   Tiguan:[-.973,-.771,.211,.551,.792,.651],Touareg:[-.972,-.744,.148,.537,.779,.655],
   Scirocco:[-.958,-.668,.156,.592,.735,.694],Passat:[-.748,-.493,.19,.536,.761,.658],Arteon:[-.896,-.468,.137,.532,.716,.701]},
  Porsche:{'911':[-.946,-.294,.134,.547,.641,.624],Boxster:[-.697,-.288,.097,.529,.651,.634],Cayman:[-.917,-.348,.117,.555,.651,.633],
   Macan:[-.968,-.63,.133,.523,.727,.662],Panamera:[-.954,-.511,.105,.487,.722,.66],Cayenne:[-.965,-.684,.147,.519,.742,.634]},
  Mercedes:{'A Class':[-.966,-.684,.204,.618,.752,.674],'C Class':[-.776,-.437,.121,.482,.724,.672],
   'E Class':[-.775,-.471,.101,.481,.737,.666],'S Class':[-.808,-.525,.094,.487,.758,.671],
   'G Class':[-.986,-.954,.412,.523,.885,.592],'AMG GT':[-.893,-.491,-.104,.309,.669,.658],
   'CLS Class':[-.842,-.423,.074,.453,.707,.713],'CLA Class':[-.836,-.41,.138,.502,.719,.688]},
  Lamborghini:{Aventador:[-.954,-.306,.115,.791,.611,.689],Huracan:[-.949,-.316,.171,.762,.641,.661],Urus:[-.951,-.556,.138,.519,.722,.707]},
  Toyota:{Supra:[-.874,-.418,.018,.422,.662,.691],GT86:[-.78,-.392,.104,.49,.691,.671]},
  Ford:{Mustang:[-.883,-.361,.041,.44,.69,.693]},MINI:{Cooper:[-.981,-.848,.295,.556,.806,.58]},
  'Land Rover':{'Range Rover':[-.99,-.828,.21,.492,.839,.6],Defender:[-.988,-.905,.28,.521,.856,.595]}
 };
 let key=n;
 if(b==='Audi')key=n.startsWith('TT')?'TT':n.replace(/^R?S ?Q/,'Q').replace(/^R?S(\d)$/,'A$1');
 if(b==='Volkswagen')key=n.split(' ')[0];
 if(b==='BMW'&&n.startsWith('X'))key=n.replace(/M$/,'');
 if(b==='Porsche'&&n.startsWith('911'))key='911';
 shape=profiles[b]?.[n]||profiles[b]?.[key]||shape;
 if(g==='F44')shape=rearGlass.compact;
 const slope=(year<2010?-.017:year>=2021?.009:0)-(t==='box'?.042:t==='hatch'?.033:0);
 const model=(b==='BMW'&&(/^[1-8]er$/.test(n)||/^X\d$/.test(n))?c.engine.split(' · ')[0]:n).replace(/\s*\d\.\d$/,'');
 return {shape,year,slope,badge:model&&/[a-zа-я]/i.test(model)?(n.startsWith('X')&&n!==model?n+' '+model.replace('LCI ',''):model.replace('LCI ','')):n}
}

// Two-layer lacquer and tinted glass. The strip reflections move in track
// coordinates so they slide along the body rather than sticking to the camera.
function enamel(T,color,glass=false,lighting={value:6.32},windowOpacity=.86){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{coat:{value:new T.Color(color)},glazing:{value:glass?1:0},opacityAtNormal:{value:windowOpacity},edge:lighting},
  vertexShader:`
   varying vec3 vN,vP,localP;
   void main(){
    localP=position;
    vP=(modelMatrix*vec4(position,1.)).xyz;
    vN=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
   }`,
  fragmentShader:`
   varying vec3 vN,vP,localP;
   uniform vec3 coat;uniform float glazing,edge,opacityAtNormal;
   float strip(float x,float w){return exp(-x*x/(w*w));}
   float repeatDist(float x,float period){return abs(mod(x+.5*period,period)-.5*period);}
   void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
    if(dot(n,v)<0.)n=-n;
    vec3 r=reflect(-v,n);
    float nv=clamp(dot(n,v),0.,1.);
    float fres=pow(1.-nv,5.);
    float sky=smoothstep(-.095,.26,r.y);
    vec3 env=mix(vec3(.019,.028,.052),vec3(.047,.105,.23),sky);
    env+=mix(vec3(.62,.27,.15),vec3(.32,.54,.91),smoothstep(-.45,.64,r.x))*strip(r.y-.095,.093);
    // Intersect reflection rays with the barrier, floodlights and distant towers.
    float travel=max(.02,(edge-sign(r.z)*vP.z)/max(.055,abs(r.z)));
    vec2 side=vP.xy+travel*r.xy;
    float fade=1.-smoothstep(19.,48.,travel);
    float lamps=repeatDist(side.x,20.);
    float mast=strip(lamps,.13)*smoothstep(0.,.48,side.y)*(1.-smoothstep(7.5,7.8,side.y));
    env+=fade*(vec3(.12,.45,.87)*mast+vec3(.6,.81,1.)*strip(side.y-.72,.082));
    float ad=repeatDist(side.x-2.,8.);
    env+=fade*strip(side.y-1.23,.31)*mix(vec3(.035,.105,.25),vec3(.64,.74,.91),smoothstep(1.7,2.,ad))*(.36+.56*strip(repeatDist(side.x,.72),.21));
    float ceiling=max(.1,(7.57-vP.y)/max(.035,r.y));
    vec2 pos=vP.xz+ceiling*r.xz;
    float beam=repeatDist(pos.x,20.);
    float reach=abs(abs(pos.y)-(edge-1.17));
    float spot=(strip(beam,.19)*5.5+strip(beam,.52)*1.3+strip(beam,1.51)*.24)
      *(1.-smoothstep(1.26,2.1,reach))*smoothstep(.085,.35,r.y);
    vec2 city=vP.xy+r.xy*(39.-sign(r.z)*vP.z)/max(.09,abs(r.z));
    float windows=strip(repeatDist(city.x,4.2),1.01)*strip(repeatDist(city.y,3.54),.44);
    env+=vec3(.52,.67,.91)*windows*smoothstep(1.5,6.,city.y)*(1.-smoothstep(19.,34.,city.y));
    env+=vec3(.71,.85,1.)*(spot+.68*strip(r.y-.46,.041)+.81*strip(r.y-.81,.022));
    env+=vec3(1.,.51,.21)*strip(r.y-.29,.031)*smoothstep(.22,.91,r.x);
    env+=vec3(.41,.57,.88)*strip(r.y+.145,.036);
    float key=max(0.,dot(n,normalize(vec3(-.25,.84,.38))));
    float kick=max(0.,dot(n,normalize(vec3(.58,.26,-.67))));
    float ao=smoothstep(.04,.65,vP.y);
    float pool=strip(repeatDist(vP.x,20.),4.6);
    vec3 dye=pow(coat,vec3(1.85));
    vec3 pigment=mix(dye*.47,coat,.04+.53*nv);
    float bounce=.16+.53*key+.37*kick+.25*smoothstep(-.16,.52,n.y)+.24*pool;
    vec3 base=pigment*bounce*(.31+.69*ao);
    base*=.69+.38*smoothstep(-.05,.35,n.y)+.22*strip(r.y-.11,.078);
    base+=coat*(.19*strip(n.y-.25,.12)+.19*strip(r.y-.19,.18)+.097*abs(n.x));
    // Fine metallic flecks stay in local coordinates; attenuate below pixel size.
    vec3 flake=fract(floor(localP*365.)*vec3(.1031,.103,.0973));
    flake+=dot(flake,flake.yzx+33.33);
    float sparkle=pow(fract((flake.x+flake.y)*flake.z),9.)*(1.-smoothstep(1.9,6.8,length(cameraPosition-vP)));
    float broad=pow(max(0.,dot(r,normalize(vec3(.08,.74,.5)))),45.);
    vec3 result=base*(1.-.57*fres)+env*(.113+.66*fres+.057*nv)+vec3(.68,.81,1.)*(.44*broad+.074*sparkle*key);
    if(glazing>.5)result=vec3(.005,.012,.021)+env*(.098+.56*fres)+vec3(.008,.018,.036)*sky+vec3(.065,.088,.146)*strip(r.y-.38,.16);
    result=result/(1.+.21*result);
    gl_FragColor=vec4(result,glazing>.5?mix(opacityAtNormal,1.,fres):1.);
    #include <colorspace_fragment>
   }`
 })
}
function coachwork(ctx,c,color){
 const {T,scene,group,mesh,phong,solid,box,pipe,panels,tex,halo,batch,metal,iron,carbon,rubber,white,red,glow}=ctx;
 const spec=bodySpec(c),{type,length,width,height:h,base}=spec,{shape,year,slope,badge}=styling(c,spec);
 const L=length/2,w=width/2,b=c.brand,n=c.name,g=c.gen||'',bm=b==='BMW',audi=b==='Audi',vw=b==='Volkswagen',mb=b==='Mercedes',mini=b==='MINI',porsche=b==='Porsche',lambo=b==='Lamborghini',r8=n==='R8',flat6=porsche&&/^911|Boxster|Cayman/.test(n);
 const truck=type==='truck',van=type==='van',square=type==='box',boxy=square||van,estate=type==='estate',hatch=['mini','hatch'].includes(type),suv=truck||boxy||['suv','crossover','large','fastSUV'].includes(type);
 const exotic=['super','wedge'].includes(type),sport=exotic||type==='sport',coupe=sport||type==='coupe',fast=['lift','fastSUV'].includes(type),long=estate||hatch||suv&&!fast&&!truck,rs=audi&&/^RS/.test(n),mcar=bm&&/^M|M$/.test(n),hot=rs||mcar||sport||c.values[0][0]>=400||/GTI|Golf R|Cup(r|ra)|\bRS\b/.test(n);
 const pi=Math.PI,sides=[-1,1],series=(N,fn)=>Array.from({length:N+1},(_,i)=>fn(i/N,i));
 const car=group(scene),body=group(car),wheels=[],finish=enamel(T,color,false,ctx.edge),glass=enamel(T,0x243650,true,ctx.edge);
 const dark=solid(0x050810),shadow=solid(0x0d1220),tint=phong(0x181a24,27),bright=phong(0xd2dae7,86,.32),garnet=phong(0x520416,55,.076),brake=solid(0xff3026),amber=solid(0xff9827);
 const ball=(root,m,x,y,z,a,d,e)=>{const o=mesh(root,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,d,e);return o};
 const line=(m,path,r=.006)=>pipe(body,m,path,r);
 const clamp=(v,a=0,d=1)=>Math.min(d,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
 const mix=(A,B,t)=>A.map((v,i)=>lerp(v,B[i],t));
 const wave=(x,w)=>Math.exp(-((x/w)**2));
 const R=clamp((suv?.216:exotic?.278:sport?.261:hot?.242:.224)*h,.292,suv?.417:.354);
 const lip=(suv?(square?.235:.188):hot?.096:.137),center=truck?-.12:bm&&!suv?.105:flat6?.057:exotic?-.045:van?.08:audi?.013:0;
 const front=center+base*.5,rear=center-base*.5,axles=[rear,front],arch=R+(suv?.065:hot?.028:.038);
 const [tailFoot,tailHigh,frontHigh,frontFoot,roofWidth,waist]=shape;
 const belt=h*(waist+slope),edge=boxy?.046:sport?.254:.214;
 const flare=t=>wave(t*L-front,.472)+(exotic?1.36:1.04)*wave(t*L-rear,.525);
 const half=t=>w*(.96+(hot?.053:.038)*flare(t)-(boxy?.011:sport?.069:.042)*Math.abs(t)**9);
 const shoulder=t=>belt+(boxy?.005:flat6?.063:sport?.041:hot?.034:.022)*flare(t)-(boxy?.004:.046)*t-(square?.004:sport?.114:.066)*Math.max(0,t)**3-.031*t**10;
 const face=(z)=>edge*(.28*z*z+.72*z**6);
 const skin=(t,z)=>L*t-Math.sign(t)*Math.abs(t)**8*face(z);
 const topY=(t,z)=>shoulder(t)+.031*(1-z*z)-(boxy?.035:.067)*z**10-.048*t**16+
  (.009+(flat6?.087:hot?.016:.009))*wave(Math.abs(z)-.746,.174)*clamp(t*2)-
  (sport?.048:.018)*wave(z,.42)*clamp(t*2);
 const round=v=>-.048*clamp((.36-v)/.36)**2-.075*clamp((v-.65)/.35)**2;
 const upper=(t,z)=>[skin(t,z)-Math.sign(t)*.075*t**10,topY(t,z),z*half(t)];
 const wheelGap=t=>Math.min(...axles.map(a=>Math.abs(t*L-a)));
 const sillWidth=(t,v)=>half(t)*(.983+.013*wave(v-.8,.20)+.012*wave(v-.086,.101)-.009*wave(v-.34,.197)+.004*wave(v-.715,.032));
 const shell=(t,v,s)=>[skin(t,1)+Math.sign(t)*t**10*round(v),lerp(lip,topY(t,1),v),s*lerp(sillWidth(t,v),half(t),clamp((v-.90)*10))];
 // Continuous shoulder and bumper roll, with a circular return into each wheel well.
 const edges=[-1,...axles.flatMap(a=>series(30,u=>(a-arch*Math.cos(u*pi))/L)),1];
 const stations=Array.from(new Set([...series(96,u=>u*2-1),...edges])).sort((a,b)=>a-b);
 const deck=stations.map(t=>series(40,u=>upper(t,2*u-1)));
 panels(body,finish,deck);
 for(const s of sides){
  const skinRows=stations.map(t=>{
   const dx=wheelGap(t),floor=dx<=arch+1e-6?R+Math.sqrt(Math.max(0,arch*arch-dx*dx)):lip;
   const lo=clamp((floor-lip)/(topY(t,1)-lip),0,.989);
   const row=[0,.036,.089,.15,.23,.365,.54,.675,.706,.72,.752,.805,.89,.953,.984].map(v=>shell(t,Math.max(lo,v),s));
   row.push(upper(t,s));return row
  });
  panels(body,finish,skinRows)
 }
 box(body,rubber,0,lip+.04,0,length-.44,.068,width*.777);
 // Glass bows across the car. A, B and rear pillars share the same stations as the roof.
 const roofAt=(a,z)=>{
  const t=lerp(tailHigh,frontHigh,a),k=2*a-1;
  return [L*t-(boxy?.018:.112)*k*z*z,h-(boxy?.033:.055)*z*z-.031*z**8-(boxy?.015:.066)*k*k,
   z*w*(roofWidth-.026*k*k)]
 };
 const waistAt=(a,z)=>upper(lerp(tailFoot,frontFoot,a),z*(boxy?.924:.88));
 const cab=(a,z,u)=>{
  const point=mix(waistAt(a,z),roofAt(a,z),u),k=Math.sin(u*pi);
  point[0]+=(2*a-1)*k*(boxy?.011:.045);
  point[1]+=k*((1-a)*(long?.029:fast||flat6?.106:.067)+a*(boxy?.017:.054));
  point[2]+=k*z*.033;return point
 };
 panels(body,mcar||exotic?carbon:finish,series(18,a=>series(18,v=>roofAt(a,2*v-1))));
 for(const end of [0,1]){
  const wind=series(14,u=>series(24,v=>cab(end,2*v-1,u)));
  panels(body,glass,wind);line(carbon,wind[0],.021);line(carbon,wind.at(-1),.012);
  for(const s of sides){
   const path=series(12,u=>cab(end,s,u));
   line(finish,path,end?.038:long?.053:exotic?.086:.064)
  }
  if(!end)line(red,wind[13].slice(9,16),.009);
  if(end)for(const z of [-.42,.4])line(carbon,[cab(1,z-.32,.053),cab(1,z,.047),cab(1,z+.288,.093)],.009)
 }
 const cabin=phong(0x202431,18);
 panels(body,cabin,series(14,a=>series(12,u=>{
  const z=u*2-1,A=waistAt(a,z);
  return [A[0],A[1]+.027+.012*(1-z*z),A[2]]
 })));
 for(const s of sides){
  const path=series(42,a=>series(12,u=>cab(a,s,u)));
  const rearLimit=exotic?.241:long?.093:bm?.171:.166;
  const opening=(u)=>rearLimit-.056*u+.043*(1-u)**7;
  const pane=series(15,u=>series(32,a=>cab(lerp(opening(u),.988,a),s,u)));
  panels(body,glass,pane);
  panels(body,finish,series(15,u=>series(7,a=>cab(a*opening(u),s,u))));
  line(hot?carbon:bright,series(18,u=>cab(opening(u),s,u)),.013);
  line(hot?carbon:bright,pane[0],.012);line(carbon,pane.at(-1),.019);
  line(finish,series(32,a=>roofAt(a,s)),.029);
  const divisor=truck?.51:coupe?.368:.517;
  const mullion=(v,r)=>line(carbon,series(10,u=>cab(v-.039*u,s,u)),r);
  if(!exotic)mullion(divisor,coupe?.019:.033);
  if(long&&!truck&&n!=='Cooper')mullion(.236,.024);
  if(estate||long&&suv&&!square)line(metal,series(16,a=>{const [x,y,z]=roofAt(.09+a*.81,s*.923);return [x,y+.044,z]}),.018);
  const seatX=lerp(tailHigh,frontHigh,.597)*L;
  ball(body,cabin,seatX,belt+.057,s*w*.414,.114,.163,.216).rotation.z=.22;
  ball(body,tint,seatX-.044,Math.min(belt+.215,h-.21),s*w*.414,.087,.085,.12);
  if(!coupe&&!truck)ball(body,cabin,tailHigh*L+.065,belt+.082,s*.412,.079,.087,.135);
  if(s<0)mesh(body,new T.TorusGeometry(.128,.018,7,30),carbon,lerp(frontFoot,frontHigh,.566)*L,belt+.008,s*.394).rotation.y=pi/2;
  const seam=(x,v)=>{const q=shell(x/L,v,s);q[2]+=s*.003;return q};
  const doorA=rear+arch+.051,doorB=front-arch-.066;
  const doorC=clamp(waistAt(divisor,s)[0],doorA+.1,doorB-.1);
  for(const x of [doorA,doorB,...(!coupe&&!mini?[doorC]:[])]){
   line(shadow,series(22,u=>seam(x+.032*Math.sin(pi*u),.094+u*.881)),.004)
  }
  for(const x of [coupe||mini?doorA+.168:doorC+.134,...(!coupe&&!mini?[doorA+.136]:[])]){
   const [X,Y,Z]=seam(x,.858);
   ball(body,shadeMat(),X,Y,Z,.091,.021,.015);
   ball(body,finish,X,Y+.011,Z+s*.014,.089,.013,.017)
  }
  const sill=series(18,u=>seam(lerp(rear+arch,front-arch,u),.058));
  line(hot?carbon:finish,sill,.038);
  line(finish,sill.map(([x,y,z])=>[x,y+.038,z]),.018);
  if(hot&&!r8)line(iron,series(10,u=>seam(doorA+.16+u*(doorB-doorA-.216),.143-.077*u)),.007);
  const [mx,my,mz]=cab(.904,s,.127);
  line(carbon,[[mx,my-.042,mz],[mx-.063,my+.011,s*(w+.037)]],.023);
  ball(body,carbon,mx-.08,my+.044,s*(w+.068),.113,.069,.147);
  ball(body,hot?carbon:finish,mx-.069,my+.067,s*(w+.072),.115,.056,.147);
  ball(body,bright,mx-.148,my+.038,s*(w+.078),.051,.042,.118);
  line(white,[[mx+.032,my+.045,s*(w+.054)],[mx+.009,my+.043,s*(w+.155)],[mx-.051,my+.054,s*(w+.201)]],.005)
 }
 function shadeMat(){return hot?carbon:metal}

 // Alloy wheel blanks, machined faces and stationary brake calipers.
 const rim=R*(hot?.79:suv?.664:.72);
 const template=group(car,0,0,0);
 const tyre=phong(0x10121a,8),gun=phong(0x414751,74,.15);
 function drum(r,depth,z,m){mesh(template,new T.CylinderGeometry(r,r,depth,44),m,0,0,z).rotation.x=pi/2}
 function ring(r,t,z,m){mesh(template,new T.TorusGeometry(r,t,6,46),m,0,0,z)}
 drum(R-.003,.188,0,tyre);ring(R-.034,.034,.085,tyre);
 drum(R-.038,.225,0,rubber);ring(rim+.013,.009,.114,rubber);
 drum(rim,.225,0,shadow);drum(rim*.787,.009,.115,iron);
 ring(rim,.009,.133,bright);ring(rim*.955,.005,.135,iron);
 ring(rim*.663,.004,.119,metal);drum(.061,.055,.123,iron);drum(.039,.06,.126,bright);drum(.031,.062,.127,carbon);
 const radial=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
 const spokes=bm?5:audi?5:mb?7:vw?5:exotic?6:8;
 for(let j=0;j<spokes;j++){
  const a=pi*2*j/spokes;
  for(const s of sides){
   const rows=[[.138,.03,.127,.089],[.48,.065,.14,.061],[.72,bm?.161:.11,.148,.056],[.94,vw?.241:rs?.263:.173,.139,.04],[1,vw?.261:.185,.123,.064]];
   const spoke=rows.map(([d,k,z,f])=>[radial(d*rim,a+s*k-f,z-.027),radial(d*rim,a+s*k-f,z),radial(d*rim,a+s*k,z+.007),radial(d*rim,a+s*k+f,z),radial(d*rim,a+s*k+f,z-.027)]);
   panels(template,hot?gun:metal,spoke);panels(template,bright,spoke.map(v=>v.slice(1,3)));pipe(template,bright,spoke.map(v=>v[2]),.006)
  }
 }
 for(let j=0;j<5;j++)ball(template,metal,...radial(.048,j*2*pi/5,.153),.007,.007,.006);
 batch(template);template.removeFromParent();
 const contact=tex(128,128,(g,W,H)=>{
  for(let i=0;i<42;i++){
   const k=i/42;g.fillStyle='rgba(0,0,4,.09)';g.beginPath();g.roundRect(i*.89,i*.89,W-i*1.78,H-i*1.78,24-14*k);g.fill()
  }
 });
 const shadowMat=new T.MeshBasicMaterial({map:contact,transparent:true,opacity:.93,depthWrite:false});shadowMat.userData.ownMap=true;
 function shade(x,z,dx,dz){mesh(car,new T.PlaneGeometry(dx,dz),shadowMat,x,.021,z).rotation.x=-pi/2}
 shade(0,0,length*1.29,width*1.23);
 for(const x of axles)for(const s of sides){
  const wheel=template.clone();car.add(wheel);wheel.position.set(x,R,s*(w-.144));wheel.scale.z=s;wheels.push(wheel);
  shade(x,s*(w-.125),.888,.433);
  const caliper=ball(body,hot?brake:iron,x-.131,R+.029,s*(w-.021),.041,rim*.481,.012);
  caliper.rotation.z=-.251;
  const edgePath=series(42,u=>{
   const dx=Math.cos(u*pi)*arch,t=(x+dx)/L;
   return [skin(t,1),R+arch*Math.sin(pi*u),s*(half(t)*.991)]
  });
  const layer=edgePath.map(([x,y,z])=>[x,y,z*.686]);
  panels(body,shadow,[edgePath,layer]);line(suv?carbon:finish,edgePath,suv?.028:.014);
  line(shadow,edgePath.map(([x,y,z])=>[x,y-.012,z*.988]),.011)
 }
 const nameTex=tex(512,108,(g,W,H)=>{
  g.fillStyle='#0b111a';g.fillRect(0,0,W,H);g.lineWidth=5;g.strokeStyle='#858e99';g.strokeRect(4,4,W-8,H-8);
  g.fillStyle='white';g.font='italic 900 78px Arial';g.textAlign='center';
  g.fillText((c.id===526?'M240i':badge).toUpperCase(),W/2,80,467)
 });
 const number=new T.MeshBasicMaterial({map:nameTex});number.userData.ownMap=true;
 const wordmark=tex(384,64,(ctx,W,H)=>{
  ctx.clearRect(0,0,W,H);ctx.font='800 52px Arial';ctx.textAlign='center';ctx.fillStyle='#f4f6fb';ctx.lineWidth=4;
  ctx.strokeStyle='#1f242d';ctx.strokeText(b.toUpperCase(),W/2,52,W-12);ctx.fillText(b.toUpperCase(),W/2,52,W-12)
 });
 const lettering=new T.MeshBasicMaterial({map:wordmark,alphaTest:.37,side:T.DoubleSide});
 lettering.userData.ownMap=true;
 const flat=solid(0x232931),chrome=solid(0xcfd7e2),ice=solid(0xaff6ff),redLed=solid(0xff1a29);
 function sculpt(end){
  const nose=end>0,wide=half(end);
  const point=(u,v,d=0)=>{
   const top=upper(end,u),side=shell(end,v,1),blend=Math.abs(u)**10;
   return [end*(L-face(u)+round(v)+d),lerp(lip,top[1],v),u*lerp(wide,side[2],blend)]
  };
  panels(body,finish,series(64,f=>series(26,u=>point(f*2-1,u))));
  const lineAt=(m,coords,r=.007,d=.022)=>line(m,coords.map(([z,v])=>point(z,v,d)),r);
  const strip=(m,a,b,v,r,d)=>line(m,series(28,u=>point(lerp(a,b,u),v,d)),r);
  // Loft a shaped insert over the curved fascia in concentric bands.
  function insert(m,xy,d=.022,trim=null,thick=.009){
   const poly=[];
   for(let j=0;j<xy.length;j++){
    const a=xy[j],b=xy[(j+1)%xy.length],N=1+Math.ceil(Math.abs(b[0]-a[0])*15);
    for(let i=0;i<N;i++)poly.push(mix(a,b,i/N))
   }
   const center=[0,1].map(k=>xy.reduce((a,p)=>a+p[k],0)/xy.length);
   poly.push(poly[0]);
   panels(body,m,series(9,f=>poly.map(p=>point(...mix(center,p,f),d))));
   if(trim)lineAt(trim,poly,thick,d+.004)
  }
  const both=pts=>[...pts,...pts.slice().reverse().map(([u,v])=>[-u,v])];
  strip(hot?carbon:iron,-.965,.965,.058,.031,.013);
  const low=both([[.498,.061],[.615,.278]]);
  if(nose){
   insert(shadow,low,.023,carbon);
   for(let j=0;j<3;j++)strip(iron,-.477,.477,.12+j*.053,.006,.029);
   for(const s of sides){
    const path=(m,xy,d,r,t)=>insert(m,xy.map(([z,v])=>[z*s,v]),d,r,t);
    const vent=exotic?[[.53,.125],[.597,.397],[.898,.495],[.937,.108]]:
      hot?[[.511,.143],[.627,.415],[.901,.475],[.907,.096],[.787,.091]]:[[.566,.187],[.649,.352],[.871,.354],[.908,.192]];
    path(dark,vent,.026,carbon,.012);
    for(let j=0;j<3;j++)lineAt(iron,[[s*.659,.184+j*.051],[s*.875,.191+j*.068]],.009,.041);
    if(!hot)ball(body,white,...point(s*.774,.247,.057),.021,.029,.045);
    if(bm){
     const big=/^G8[02]/.test(g)&&mcar,tall=g.startsWith('G')&&!big&&suv;
     const grille=big?[[.028,.867],[.286,.834],[.345,.719],[.311,.251],[.235,.123],[.06,.144],[.022,.231]]:
      [[.031,.862],[.263,.842],[.401,.777],[.364,tall?.489:.596],[.306,tall?.402:.519],[.092,tall?.428:.527],[.03,.633]];
     path(dark,grille,.039,hot?gun:bright,.019);
     if(big)for(let i=0;i<8;i++){
      const v=.226+i*.078;lineAt(iron,[[s*.052,v],[s*(.237+.071*Math.sin(i*pi/8)),v]],.009,.055)
     }else for(let i=0;i<8;i++){
      const z=.075+i*.036;lineAt(hot?gun:metal,[[s*z,.824-.032*i/8],[s*z,(tall?.46:.554)+.022*Math.cos(i)]],.008,.062)
     }
    }
   }
   if(audi||mb||vw||!bm&&!porsche&&!exotic){
    let shape=both([[.403,.398],[.519,.689],[.416,.848]]);
    if(audi)shape=both(r8?[[.346,.159],[.513,.372],[.515,.489],[.386,.746]]:year>=2018?[[.385,.127],[.575,.366],[.575,.526],[.451,.876]]:[[.408,.13],[.543,.283],[.547,.621],[.437,.858]]);
    if(mb)shape=both([[.362,.416],[.501,.536],[.495,.767],[.376,.829]]);
    if(vw)shape=both([[.502,.572],[.616,.786]]);
    if(b==='Lexus')shape=both([[.53,.108],[.38,.576],[.466,.859]]);
    if(b==='Alfa Romeo')shape=both([[.016,.226],[.195,.801]]);
    const depth=.042;
    insert(dark,shape,depth,hot?gun:metal,.012);
    if(rs||r8){
     for(let j=0;j<(r8?8:10);j++)for(let i=-8;i<9;i++){
      const u=i*.051+(j%2?.024:0)-.02,v=.195+.063*j;if(r8&&Math.abs(u)>.371)continue;
      lineAt(flat,[[u-.024,v],[u-.012,v+.031],[u+.012,v+.031],[u+.024,v]],.004,.052)
     }
    }else if(mb||b==='Jeep'||b==='Škoda'||b==='Maserati'){
     for(let i=-10;i<=10;i++)lineAt(mb?metal:gun,[[i*.041,.493],[i*.042,.795]],.007,.059)
    }else if(b!=='Alfa Romeo'){
     const count=vw?3:audi?7:4;
     for(let i=0;i<count;i++)strip(vw&&i===1&&n.includes('GTI')?red:i%2?metal:gun,-.455,.455,.78-i*(vw?.071:audi?.092:.08),.01,.058)
    }
   }
  }else{
   insert(carbon,both([[.772,.05],[.848,.239],[.458,.294],[.384,.342]]),.021,iron,.011);
   for(let i=-2;i<=2;i++)box(body,carbon,...point(.139*i,.138,.026),.089,.117,.017);
   insert(shadow,both([[.273,.379],[.307,.574]]),.02,iron,.009);
   if(r8||lambo&&!suv)insert(dark,both([[.91,.37],[.919,.791],[.645,.823]]),.024,iron,.014);
   if(long&&!square)lineAt(carbon,[[-.538,.968],[.114,.957]],.014,.042);
   if(flat6||porsche&&year>2017||audi&&['4K','D5','4M'].includes(g)||lambo&&suv||b==='Lincoln'||bm&&n==='7er'&&year>=2019){
    strip(garnet,-.849,.849,.763,.033,.036);strip(redLed,-.856,.856,.778,.008,.076)
   }
   for(const s of sides){
    strip(red,s*.629,s*.889,.328,.012,.048);
    if(square&&mb||s===1&&!hot&&!suv&&!/GTI/.test(n))continue;
    const quad=mcar||n==='Golf R'||mb&&hot||exotic&&!r8||porsche;
    for(let j=0;j<(quad?2:1);j++){
     const v=point(s*((r8?.696:.587)+.123*j),.157,.068),radius=rs||r8?.063:.048;
     const rim=mesh(body,new T.TorusGeometry(radius,.01,8,32),bright,...v);
     rim.rotation.y=pi/2;rim.scale.x=rs||r8?1.54:1;
     const bore=mesh(body,new T.CircleGeometry(radius,32),dark,...v);
     bore.rotation.y=-pi/2;bore.scale.x=rim.scale.x
    }
   }
  }

  // Light housings and DRLs follow the corner radii of the body.
  for(const s of sides){
   const mirror=xy=>xy.map(([z,v])=>[s*z,v]);
   const led=(xy,r=.011,m=nose?white:redLed)=>lineAt(m,mirror(xy),r,.042);
   const dot=(u,v,a=.046,d=.034,m=ice)=>ball(body,m,...point(s*u,v,.049),.017,d,a);
   const roundLamp=(u,v,rad,lit,ringMat)=>{
    const P=point(s*u,v,.016);
    ball(body,carbon,...P,.038,rad*1.22,rad*1.22);
    const ring=mesh(body,new T.TorusGeometry(rad,.011,7,30),ringMat,P[0]+end*.029,P[1],P[2]);
    ring.rotation.y=pi/2;ball(body,lit,P[0]+end*.031,P[1],P[2],.013,rad*.49,rad*.52)
   };
   if(flat6&&nose){led([[.657,.627],[.829,.615]],.008)}else if(nose&&(square||mini||b==='Bentley'||n==='Beetle')){
    roundLamp(.75,.72,square?.13:mini?.101:.081,ice,white);
    if(b==='Bentley')roundLamp(.562,.657,.053,ice,white)
   }else if(!nose&&b==='Ferrari'){
    roundLamp(.68,.749,.063,garnet,red);roundLamp(.854,.746,.055,garnet,red)
   }else if(!nose&&n==='Mustang'){
    for(let j=0;j<3;j++)led([[.5+.142*j,.596],[.558+.142*j,.843]],.034)
   }else if(!nose&&square){
    insert(garnet,mirror([[.64,.241],[.895,.266],[.887,.403],[.649,.389]]),.049,carbon);
    for(let i=0;i<2;i++)led([[.679,.31+.045*i],[.854,.319+.045*i]])
   }else{
    const inside=nose?(bm?.385:audi?.535:vw?.492:lambo?.386:.489):bm?.331:flat6?.274:.418;
    let shape=[[inside,.807],[.739,.836],[.954,.862],[.939,.707],[.832,.635],[inside+.072,.624]];
    if(nose&&audi)shape=r8?[[.447,.806],[.924,.883],[.873,.738],[.574,.674]]:[[inside,.787],[.916,.857],[.965,.808],[.942,.708],[.644,.638]];
    if(!nose&&bm)shape=[[inside,.792],[.797,.866],[.947,.819],[.951,.651],[.714,.623],[.601,.685],[.391,.668]];
    if(!nose&&vw)shape=[[inside,.765],[.911,.864],[.946,.664],[.727,.589],[.491,.63]];
    if(lambo)shape=[[.445,.817],[.935,.856],[.837,.66],[.662,.62]];
    insert(nose?carbon:garnet,mirror(shape),.026,nose?gun:shadow,.008);
    if(nose&&bm){
     for(const u of [.535,.768]){
      if(year<2015)roundLamp(u,.714,.052,bright,white);
      else{
       dot(u,.743,.043,.027,bright);led([[u-.087,.733],[u-.056,.662],[u+.041,.655],[u+.102,.749]],.013)
      }
     }
    }else if(!nose&&bm&&year<2014){
     for(let j=0;j<3;j++)led([[.441,.719+j*.03],[.624,.72+j*.029],[.781,.705+j*.048],[.903,.731+j*.034]],.009)
    }else if(!nose&&bm){
     led([[.378,.766],[.533,.741],[.639,.748],[.824,.814],[.916,.787]],.016);
     led([[.653,.682],[.745,.656],[.912,.713]],.013)
    }else if(r8&&nose){
     dot(.647,.759,.048,.03);dot(.776,.772,.049,.032);led([[.5,.789],[.63,.795],[.876,.843],[.84,.776]],.013);
    }else if(audi){
     if(nose){dot(.683,.737);dot(.807,.744)}
     led([[inside+.023,.762],[.723,.794],[.889,.819],[.933,.772]],.012);
     if(!nose&&year<2016&&!r8){led([[inside+.077,.68],[.65,.673],[.866,.71],[.916,.763]],.013)}else if(!nose||year>=2016)for(let k=0;k<6;k++){
      const u=inside+.052+(.86-inside)*k/6;led([[u,.661],[u+.037,.739+(u-.6)*.205]],.01)
     }else led([[.61,.704],[.673,.668],[.869,.723]],.009)
    }else if(lambo){
     led([[.52,.766],[.744,.733],[.868,.819]]);led([[.744,.733],[.837,.669]])
    }else if(!nose&&vw){
     led([[.463,.727],[.661,.754],[.88,.801],[.864,.717],[.717,.659],[.52,.68]],.014);
     led([[.667,.675],[.654,.747]],.012)
    }else if(!nose&&b==='Volvo'&&long){
     led([[.532,.695],[.832,.704],[.921,.798]],.021);
     line(redLed,series(18,k=>cab(0,s,.034+k*.887)),.019)
    }else if(!nose&&mb){
     for(let j=0;j<3;j++)led([[.51,.682+j*.043],[.705,.669+j*.058],[.924,.748+j*.04]],.009)
    }else{
     if(nose){dot(.639,.728);dot(.784,.735)}
     led([[inside+.04,.781],[.762,.804],[.919,.824]],.012);
     led([[inside+.121,.678],[.738,.671],[.907,.752]],.011)
    }
    const last=point(.927*s,.773,.054);
    const path=[last,point(.987*s,.795,.018),shell(end*(1-.323/L),.845,s)];
    line(nose?carbon:garnet,path,.024);
    line(nose?white:redLed,path.map(([x,y,z])=>[x+end*.015,y+.009,z+s*.014]),.01)
   }
   if(!square||nose)halo(body,...point(.728*s,.744,.116),nose?.647:.71,.294,nose?0xb3dfff:0xff0022,nose?.54:.69);
   if(nose){
    const seam=series(18,k=>upper(lerp(frontFoot,.979,k),s*(.752-.217*k)));
    line(shadow,seam,.004);
    line(finish,seam.map(([x,y,z])=>[x,y-.006,z-s*.018]),.012)
   }
  }
  // Brand-specific centre details and model script.
  const plate=mesh(body,new T.PlaneGeometry(.483,.109),number,...point(0,nose?.311:.477,.086));plate.rotation.y=end*pi/2;
  const medallion=point(0,nose?(bm?.96:.669):.757,nose?(bm?.023:.072):.037);
  const [X,Y,Z]=medallion;
  function hoop(r,z=0,m=bright,rr=.006){
   const o=mesh(body,new T.TorusGeometry(r,rr,7,32),m,X+end*.002,Y,z);o.rotation.y=pi/2
  }
  if(!audi&&!bm&&!vw&&!mb){
   const text=mesh(body,new T.PlaneGeometry(.356,.055),lettering,...point(0,nose?exotic||porsche?.952:.686:.757,nose?.077:.045));
   text.rotation.y=end*pi/2
  }
  if(audi)for(let j=0;j<4;j++)hoop(.036,(j-1.5)*.056,chrome,.005);
  else if(bm||mb||vw){
   const r=bm?.043:mb&&nose?.114:vw?.068:.055;
   const disk=mesh(body,new T.CircleGeometry(r,32),dark,X,Y,Z);disk.rotation.y=pi/2;
   hoop(r,0,chrome,.005);
   if(mb)for(let i=0;i<3;i++)line(chrome,[[X+end*.009,Y,0],[X+end*.009,Y+r*Math.cos(i*pi*2/3),r*Math.sin(i*pi*2/3)]],.008);
   if(bm)for(let j=0;j<4;j++){
    const disk=mesh(body,new T.CircleGeometry(.032,8,j*pi/2,pi/2),j%2?white:solid(0x2d83dc),X+end*.006,Y,Z);disk.rotation.y=pi/2
   }
   if(vw)for(const s of sides)for(const a of [[[.52,.79],[0,.008]],[[.906,.374],[.386,-.79],[0,-.116]]])line(chrome,a.map(([z,y])=>[X+.009*end,Y+y*r,s*z*r]),.006)
  }
  if(!nose&&(mcar||rs||n.includes('GTI'))){
   for(let j=0;j<3;j++){
    lineAt(mcar?[solid(0x3da9f8),solid(0x1e3982),redLed][j]:redLed,[[.472+j*.023,.576],[.503+j*.023,.619]],.009,.033)
   }
  }
 }
 sculpt(1);sculpt(-1);
 if(square){
  for(const s of sides){
   for(const a of axles){
    const path=series(24,u=>[a+Math.cos(u*pi)*(arch+.037),R+Math.sin(pi*u)*(arch+.042),s*(w+.006)]);
    line(carbon,path,.056);
    line(finish,path.map(([x,y,z])=>[x,y+.018,z+s*.019]),.048)
   }
   line(carbon,series(18,u=>shell(lerp(-.89,.883,u),.662,s)),.033);
   box(body,metal,center,lip,s*w,base-2*arch,.069,.165);
   box(body,amber,front+.174,shoulder(front/L)+.016,s*w*.769,.193,.054,.096)
  }
 }
 if(flat6){
  for(const s of sides){
   const fender=upper(.844,s*.721);
   const base=ball(body,carbon,...fender,.181,.067,.112);
   base.rotation.z=-.332;
   const o=mesh(body,new T.TorusGeometry(.098,.012,7,30),white,fender[0]+.012,fender[1]+.052,fender[2]);
   o.rotation.x=-pi/2;o.rotation.y=.343;o.scale.x=1.36
  }
  for(let i=0;i<6;i++)line(carbon,series(12,u=>upper(-.965+.014*i,(u-.5)*.81)),.008)
 }
 if(r8||lambo&&!suv||b==='McLaren'){
  for(const s of sides){
   const side=(x,y)=>[x,y,s*w*(y>belt?.852:.995)];
   const a=rear+arch+.017;
   panels(body,carbon,[[side(a+.037,.205),side(a+.283,.245)],[side(a-.042,belt-.122),side(a+.386,belt-.049)],[side(a-.09,belt+.042),side(a+.213,belt+.079)]]);
   for(let i=0;i<5;i++)line(iron,[side(a,.337+i*.061),side(a+.22,.386+i*.061)],.007)
  }
  for(let i=0;i<5;i++)line(carbon,series(8,j=>cab(0,(j-.5)*1.46,.162+i*.099)),.014)
 }
 if(mcar||n==='AMG GT'){
  for(const s of sides){
   const start=front-arch-.035;
   const slit=series(14,k=>shell((start-.235*k)/L,.689+.125*k,s));
   line(carbon,slit,.018);
   line(metal,slit.map(([x,y,z])=>[x,y-.025,z]),.005)
  }
 }
 if(long&&!boxy){
  const lip=series(24,u=>roofAt(0,2*u-1));
  panels(body,hot?carbon:finish,[lip,lip.map(([x,y,z])=>[x-.183,y-.024,z])]);
  line(finish,lip.map(([x,y,z])=>[x-.182,y-.029,z]),.018)
 }else if((hot||fast)&&!suv){
  const spoiler=series(24,u=>upper(-.971,1.66*(u-.5))),wing=exotic||n.includes('GT3')||n==='Lancer Evolution';
  const up=wing?.16:0;
  const rail=spoiler.map(([x,y,z])=>[x-(wing?.083:.021),y+up,z]);
  panels(body,carbon,[rail.map(([x,y,z])=>[x+.148,y-.029,z]),rail]);line(carbon,rail,.014);
  if(wing)for(const s of sides)box(body,carbon,...rail[12+7*s],.065,up*1.66,.038).position.y-=up*.8
 }
 if(truck)box(body,carbon,-L*.642,belt+.071,0,L*.555,.093,1.53);
 if(square){
  const cover=mesh(body,new T.CylinderGeometry(.337,.337,.2,48),carbon,-L-.073,belt-.023,0);cover.rotation.z=pi/2;
  const disk=mesh(body,new T.CircleGeometry(.307,48),finish,-L-.175,belt-.023,0);disk.rotation.y=-pi/2;
  mesh(body,new T.TorusGeometry(.309,.011,8,48),bright,-L-.179,belt-.023,0).rotation.y=pi/2
 }
 batch(body);
 for(const s of sides){
  const pool=mesh(car,new T.PlaneGeometry(4,.98),new T.MeshBasicMaterial({map:glow,color:0xb8e6ff,depthWrite:false,transparent:true,opacity:.385,blending:T.AdditiveBlending}),L+1.23,.019,.55*s);
  pool.rotation.x=-pi/2
 }
 return {car,body,wheels,R,L,h,w}
}
