// Standalone VSP exterior modeller. Run node race-studio.cjs to rebuild the original cars.
// All distances in metres, nose at +X. Each column describes one styling generation:
// length, beam, height, wheelbase, front overhang, tyre radius, shoulder heights,
// rear window foot, rear header, front header, cowl, roof half-width, B pillar.
const T=require('./three.min.js'),fs=require('node:fs'),path=require('node:path');
const profiles={
 'a4-b8':[4.70,1.826,1.423,2.808,.864,.333,.982,.885,-1.79,-.978,.225,1.103,.634,-.184],
 'a4-b9':[4.75,1.842,1.427,2.82,.886,.337,1.003,.892,-1.86,-1.04,.24,1.128,.655,-.176],
 'a6-c6':[4.93,1.855,1.458,2.843,.998,.339,1.01,.896,-1.83,-.97,.288,1.185,.647,-.15],
 'a6-c7':[4.93,1.874,1.455,2.912,.912,.349,1.015,.904,-1.889,-1.074,.243,1.172,.662,-.19],
 'a6-c8':[4.94,1.886,1.457,2.924,.921,.355,1.035,.924,-1.954,-1.128,.286,1.197,.665,-.184],
 'x5-e70':[4.86,1.934,1.766,2.933,.855,.394,1.219,1.086,-2.324,-1.922,.379,1.276,.761,-.124],
 'x5-g05':[4.922,2.004,1.745,2.975,.873,.402,1.26,1.116,-2.32,-1.901,.34,1.279,.778,-.14],
 'golf6':[4.199,1.779,1.48,2.578,.865,.316,1.012,.887,-1.999,-1.633,.277,1.169,.665,-.192],
 'golf8':[4.284,1.789,1.456,2.636,.88,.329,1.002,.865,-2.019,-1.588,.286,1.176,.652,-.188],
 'leon-5f':[4.263,1.816,1.446,2.636,.854,.324,1.031,.869,-2.01,-1.479,.27,1.181,.667,-.164],
 'octavia-a5':[4.57,1.769,1.462,2.578,.918,.314,1.016,.9,-1.89,-1.188,.302,1.164,.643,-.15],
 'octavia-a8':[4.689,1.829,1.467,2.686,.91,.334,1.046,.91,-2.045,-1.187,.288,1.194,.671,-.154]
};
const {designs:series,dimensions}=require('./race-series.cjs');
const designs={...series};
for(const [key,{year}] of Object.entries(require('./race-facelifts.cjs').shells)){
 const [name,code,type,,size,windows]=series[key];
 designs[key+'-fl']=[name,code+' '+year+'+',type,year,size,windows]
}
require('./race-variants.cjs').register(designs,profiles);
require('./race-trims.cjs').register(designs);
require('./race-collection.cjs').register(designs,profiles);
require('./race-touring.cjs').register(designs);
require('./race-dynamic.cjs').register(designs,profiles);
require('./race-signature.cjs').register(designs,profiles);
require('./race-coachwork.cjs').register(designs);
require('./race-exteriors.cjs').register(designs);
require('./race-shapes.cjs').register(designs);
require('./race-sculpt.cjs').register(designs);
require('./race-contours.cjs').register(designs);
require('./race-apex.cjs').register(designs);
require('./race-clubsport.cjs').register(designs);
require('./race-catalogue.cjs').register(designs);
for(const [id,design] of Object.entries(designs))profiles[id]=dimensions(design);
const {cos,sin,PI,abs,max,min,sqrt,exp}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
function carKit(compact=false){
 const buckets=new Map();
 function add(m,g){
  if(!buckets.has(m))buckets.set(m,{p:[],n:[],i:[]});
  const {p,n,i}=buckets.get(m),base=p.length/3;
  if(!g.attributes.normal)g.computeVertexNormals();
  for(const a of g.attributes.position.array)p.push(Math.round(a*10000));
  for(const a of g.attributes.normal.array)n.push(Math.round(a*127));
  for(const a of g.index.array)i.push(a+base)
 }
 function patch(m,nu,nv,fn){
  if(compact){
   if(nu>11&&nu<100&&nu!==68)nu=Math.ceil(nu*.78);
   if(nv>7&&nu!==68)nv=Math.ceil(nv*.72)
  }
  const v=[],ix=[],g=new T.BufferGeometry();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   v.push(...fn(i/nu,j/nv,i,j));
   if(j&&i){let k=j*(nu+1)+i;ix.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);add(m,g)
 }
 function stroke(m,pts,r=.005){
  const chain=pts.map(p=>new T.Vector3(...p));
  const curve=new T.CatmullRomCurve3(chain,false,'catmullrom',.16);
  add(m,new T.TubeGeometry(curve,max(5,pts.length*(compact?1:2)),r,compact?4:5,false))
 }
 function ell(m,x,y,z,a,b,c){
  add(m,new T.SphereGeometry(1,compact?12:18,compact?7:10).scale(a,b,c).translate(x,y,z))
 }
 function pack(meta,transform){
  const blocks=[];meta.chunks=[];
  for(const [key,{p,n,i}] of buckets){
   if(transform&&!key.endsWith('*')&&key!=='plate'){
    for(let i=0;i<p.length;i+=3){
     const point=transform(p[i]/10000,p[i+1]/10000,p[i+2]/10000);
     for(let k=0;k<3;k++)p[i+k]=Math.round(point[k]*10000)
    }
   }
   // Final stamping moves the bonnet and bumper corners. Refit their normals.
   if(key==='paint'||key==='lamp'||key==='ruby'||key==='pane'){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();
    const ns=g.attributes.normal.array;
    for(let k=0;k<ns.length;k++)n[k]=Math.round(127*ns[k])
   }
   if(p.length/3>=65536||p.some(x=>!Number.isFinite(x)||abs(x)>32767)||n.some(x=>!Number.isFinite(x)))throw Error(meta.title+' / '+key);
   if(n.length%2)n.push(0);
   for(const a of [Int16Array.from(p),Int8Array.from(n),Uint16Array.from(i)])blocks.push(Buffer.from(a.buffer));
   meta.chunks.push([key,p.length/3,i.length])
  }
  const bytes=Buffer.from(JSON.stringify(meta)),head=Buffer.alloc(4);
  head.writeUInt32LE(bytes.length);
  return Buffer.concat([head,bytes,Buffer.alloc(bytes.length%2),...blocks])
 }
 function wheels(R,W,style,sport,tall,bronze=false){
  const count=[5,7,5,10,5,6,5,8,6][style],wide=R*(sport?.382:.345);
  const side=W+.001,outer=(sport?.776:tall?.689:.734)*R;
  for(const s of [-1,1]){
   const cyl=(m,r,d,z)=>add(m+'*',new T.CylinderGeometry(r,r,d,36).rotateX(PI/2).translate(0,0,s*z));
   const rim=(m,r,t,z)=>add(m+'*',new T.TorusGeometry(r,t,4,44).translate(0,0,s*z));
   const section=[[.67,-2],[.86,-2],[.948,-1.94],[.995,-1.74],[1,-1.6],[1,-.38],[.988,-.22],[.944,-.08],[.85,0],[.74,-.034],[.69,-.14],[.67,-2]];
   patch('tire*',68,section.length-1,(t,v,i,j)=>[R*section[j][0]*cos(tau*t),R*section[j][0]*sin(tau*t),s*(side+wide*section[j][1])]);
   for(const z of [.805,.914])rim('disc',R*z,.0017,side-.003);
   cyl('black',outer,.015,side-.088);
   cyl('rim',outer*.814,.011,side-.059);cyl('disc',outer*.41,.016,side-.055);
   rim('iron',outer*.987,.013,side-.014);rim('metal',outer,.004,side-.003);
   rim('disc',outer*.753,.002,side-.053);
   // Flat drill marks rather than hundreds of hidden sphere faces.
   for(let j=0;j<20;j++)for(const r of [.582,.694]){
    const a=tau*(j+r*2)/20;
    add('disc*',new T.CircleGeometry(.0045,6).translate(outer*r*cos(a),outer*r*sin(a),s*(side-.052)))
   }
   for(let j=0;j<count;j++){
    const a=tau*j/count;
    const point=(t,d,x)=>[outer*(cos(a)*t-sin(a)*d),outer*(sin(a)*t+cos(a)*d),s*(side+x)];
    const split=[0,2,4,5,6].includes(style);
    for(const dir of split?[-1,1]:[0]){
     // Different fork points, taper and concavity for cast and forged rims.
     const spoke=(v,u)=>{
      const fork=style===4?v*v:style===6?smooth((v-.09)/.85):style===2?sqrt(v):v;
      const sweep=[.015,.113,-.043,.038,.071,.024,-.082,.071,.145][style];
      const gap=dir*(.036+fork*(style===6?.19:style===5?.076:.117));
      const w=(split?.048:style===8?.143:.072)*(1-.24*v+.21*cos(v*tau));
      return point(.138+v*.848,sweep*v+gap+w*u,-.024+.029*sin(v*2.39)-.006*u*u)
     };
     const face=bronze?'bronze':sport||style===6?'iron':'metal';
     patch(face+'*',3,6,(u,v)=>spoke(v,u*2-1));
     for(const edge of [-1,1])patch('disc*',1,5,(u,v)=>{let p=spoke(v,edge);p[2]-=s*u*.024;return p});
     patch('chrome*',1,6,(t,v)=>{let p=spoke(v,-.99+t*(sport?.72:.38));p[2]+=s*.0016;return p})
    }
   }
   cyl('iron',.051,.045,side-.025);cyl('metal',.032,.014,side-.001);cyl('black',.024,.006,side+.006);
   for(let j=0;j<5;j++)add('black*',new T.CircleGeometry(.007,6).translate(.041*cos(tau*j/5),.041*sin(tau*j/5),s*(side-.001)));
   ell('ruby*',-R*.463,R*.069,s*(side-.044),R*.107,R*.262,.019)
  }
 }
 return {add,patch,stroke,ell,pack,wheels}
}

const reference=require('./race-reference.cjs');
function build(key){
 const ref=reference.bodies[key],base=ref?.base;
 const fleet=ref?.fleet,fid=ref?.id,p992=fid==='992',gtr=fid==='AMGGT'&&ref.trim==='r';
 const catalogue=ref?.catalog;
 const clubsport=ref?.clubsport,openM=fid==='Z4E85';
 const series13=ref?.series13,boxster=catalogue&&ref.kit==='open'||openM||ref?.box||fid==='B981'||fid==='B982',aventador=fid==='AV',r8=fid==='R8';
 const series14=ref?.series14,cs=fid==='F90'&&ref.trim==='cs',doubleCab=catalogue&&ref.bed||fid==='W470';
 const apex=ref?.apex,i8=apex&&fid==='I8',ttRS=apex&&!clubsport&&fid.startsWith('TT');
 const roofBlack=catalogue&&ref.roofBlack||clubsport&&(ref.weissach||['M3G80','M4G82','M5G90','M3E92','M6E63','S18X'].includes(fid))||apex&&['I8','F92','G09','4C'].includes(fid)||series14&&['F90','M6','AT2','J7','F7','TCROSS'].includes(fid);
 const singleDoor=fid==='JK'||fid==='R55'||fid==='COR';
 const cargo=fid==='SPRINTER'||fid==='W906'||fid==='CITAN',swept=catalogue&&ref.swept||clubsport&&['X6E71','X6F86','RS74K','RSQ84M','RS58T','M4G82'].includes(fid)||apex&&['F98','SQ8','S74G','S74K','S5F5','4C','987','I8','G09'].includes(fid)||series14&&['F96','X150','GIU','LEV','G15','FX','MD','I40','BL','JOL','AT2','F7'].includes(fid)||series13&&['R8','AV','X290','C981','C982','R58','Q8','VZ'].includes(fid)||fid==='F16'||fid==='CLS'||fid==='AMGGT'||fid==='STINGER'||fid==='8S'||p992;
 const spare=fid==='KJ'||fid==='ECO'&&!ref.late,hardtop=fid==='SL'||fid==='Z4'||fid==='EOS';
 const newBody=ref?.series11||fleet,pajero=base==='vsp-2075',p997=base==='vsp-2238'||p992||ref?.gt,turbo997=p997&&ref.trim.startsWith('turbo');
 const slk=base==='vsp-1959'||fid==='SLC',evo=base==='vsp-1372',kodiaq=base==='vsp-2486'||fid==='KAMIQ',club=fid==='R55'||base==='vsp-2002',coupeGT=key==='cayenne-9y-gt';
 const coach=ref?.coach,x2f=base==='vsp-758',x6e=base==='x6-e71',x7g=base==='vsp-877',sixGT=base==='vsp-657';
 const touran=base==='vsp-3028',astraK=base==='astra-k',shortFab=base==='fabia-2',cla2=base==='cla-c118';
 const signature=ref?.signature,x4=base==='x4-g02'||base==='x4-f26',clk=base==='vsp-1639',sl=base==='sl-r231',eClass=base==='e-w211';
 const vEstate=base==='vsp-3123',vHigh=base==='vsp-3135'||fid==='C30'||fid==='XC90',b7=base==='passat-b7';
 const dynamic=ref?.dynamic,tt8=clubsport&&fid.startsWith("TTS")||ttRS||base==='tt-8j',xj=base==='vsp-1235',x6=base==='x6-g06';
 const t6=base==='caravelle-t6'||base==='multivan-t6',multi=fid==='T5'||fid==='V'||fid==='VIANO'||base==='multivan-t6'||base==='caravelle-t5',sharan=base==='vsp-2946',sliding=catalogue&&ref.shape==='van'||fleet&&['T5','KANGOO','SPRINTER','W906','V','VIANO','CITAN'].includes(fid)||t6||sharan||base==='caravelle-t5'||base==='caddy-3'||base==='caddy-4';
 const touring=ref?.touring,xc=base==='vsp-3146',gp=ref?.trim==='gp',rsMegane=key==='vsp-2379-rs';
 const trimBody=ref?.trims!==undefined;
 const gla=base==='gla-x156',glc=base==='glc-x253'||base==='glc-c253',w204=base==='c-w204',cay=base==='cayenne-958',tiguan=base==='tiguan-1';
 const yeti=base==='yeti',v60=base==='v60',s60=base==='s60-2',astra=base==='astra-j',bclass=base==='b-w246',lift=ref?.lift||0;
 const f22=base==='2-f22',f32=base==='4-f32',cla=base==='cla-c117',v40=base==='v40',insignia=base==='insignia-a',cc=base==='passat-cc';
 const [length,width,h,wb,over,R,back,front,tail,rh,fh,cowl,roof,bp]=ref?[...profiles[key].slice(0,6),...ref.cabin]:profiles[key];
 const {patch,stroke,ell,pack,wheels}=carKit(!!designs[key]),L=length/2,W=width/2,axles=[L-over,L-over-wb];
 const [label,code,shape,year]=designs[key]||[],brand=label?.split(' ')[0];
 const audi=label?brand==='Audi':key.startsWith('a'),bm=label?brand==='BMW':key.startsWith('x');
 const vw=label?brand==='Volkswagen':key.startsWith('g'),seat=label?brand==='SEAT':key.startsWith('l'),sk=label?brand==='Škoda':key.startsWith('o');
 const mb=brand==='Mercedes',tall=label?['suv','cross','fast','pickup'].includes(shape):bm;
 const pickup=shape==='pickup',roadster=shape==='roadster',short=shape==='compact',mid=shape==='mid';
 const van=shape==='van',estate=shape==='estate',coupe=catalogue&&ref.sportWagon||rsMegane||key==='a1-8x-quattro'||shape==='coupe'||roadster||short||mid,fast=shape==='fast',mpv=shape==='mpv';
 const hatch=label?tall&&(!fast||touring)&&!pickup||['hatch','estate','mpv','van','compact'].includes(shape):vw||seat||bm;
 const old=label?year<2012:['a6-c6','a4-b8','x5-e70','golf6','octavia-a5'].includes(key);
 const mini=brand==='MINI',cooper=label==='MINI Cooper',jeep=brand==='Jeep',land=brand==='Land',volvo=brand==='Volvo',ford=brand==='Ford',opel=brand==='Opel',porsche=brand==='Porsche',alfa=brand==='Alfa',jag=brand==='Jaguar',saab=brand==='Saab',clio=brand==='Renault';
 const mazda=brand==='Mazda',cad=brand==='Cadillac',bent=brand==='Bentley',mas=brand==='Maserati',toy=brand==='Toyota',kia=brand==='Kia',hyun=brand==='Hyundai';
 const beetle=label==='Volkswagen Beetle',smart=brand==='Smart',circles=label==='Tank Tank 300'||beetle||bent||label==='Jeep Cherokee'&&code==='KJ'||key==='vsp-1639';
 const offroad=catalogue?ref.spare:label==='Tank Tank 300'||label==='Tank Tank 500'||label==='BAIC BJ40'||label==='JETOUR T2'||label==='Mercedes G Class'||label==='Jeep Wrangler'||label==='Land Rover Defender';
 const rs=audi&&/^Audi RS/.test(label),mcar=bm&&/^BMW (M[2-8]|X\dM)/.test(label),amg=label?.startsWith('Mercedes AMG');
 const wing=catalogue?ref.fixedWing:ttRS||apex&&fid==='987'&&ref.trim==='r'||fid==='X150'&&ref.trim==='rs'||series13&&(['sv','gt4','perf'].includes(ref.trim)||r8&&ref.trim==='plus'||fid==='M4'&&ref.trim==='gts')||/^Porsche 911 GT|^Mitsubishi Lancer Evolution|^Ford Focus RS/.test(label);
 const exotic=brand==='Ferrari'||brand==='McLaren';
 const sport=ref?.performance||wing||exotic||/ OPC$| GTI$| RS$| i30 N$|^BMW 1M|^Mercedes SLS/.test(label)||mid||rs||mcar||amg||audi&&/^Audi (S|TT )/.test(label)||brand==='Cupra'||label==='Kia Stinger'||label==='Ford Focus RS';
 const vGrille=brand==='Nissan'||brand==='Infiniti',shield=brand==='Genesis'||brand==='Lexus',china=['Haval','Geely','JAECOO','Changan','Chery','EXEED','OMODA','Tank','FAW','SOUEAST','GAC','JETOUR','KAIYI','BELGEE','HONGQI','XCITE','WEY','TENET','BAIC','ESTEO','SWM','JAC','LIVAN','DONGFENG','VOLGA'].includes(brand);
 const square=catalogue&&ref.rugged||brand==='Tank'||/^JETOUR T|^BAIC BJ|^Haval H[359]|^JAECOO J7/.test(label)||offroad||pickup||label==='Mercedes GLK Class'||van||land||jeep||yeti,longLight=volvo&&hatch;
 const modern=year>=2019,low=shape==='lift'||coupe;
 const floor=ref?ref.sections[2]:mid?.111:tall?(shape==='cross'?.204:.251):van?.242:low?.148:.162,cut=R+(smart?.023:tall?.069:.041),bf=ref?ref.sections[0]:smart?.117:square?.178:mini?.298:porsche?.356:bm?.248:.245,br=ref?ref.sections[1]:smart?.065:square?.101:hatch?.174:.223;
 const belt=x=>mix(back,front,clamp((x-tail)/(cowl-tail)));
 const stations=[-L,axles[1],bp,axles[0],L];
 const deck=x=>ref?belt(x)-ref.sections[3]*clamp((x-cowl)/(L-cowl))**(mb?1.87:bm?2.45:1.67)-ref.sections[4]*smooth((tail-x)/(L+tail))+.012:belt(x)-((porsche?.221:square?.097:van?.084:mpv?.118:.15)+(vw&&hatch?.041:0))*clamp((x-cowl)/(L-cowl))**1.55-.032*smooth((tail-x)/(L+tail))+.012;
 // Keep the wheel house under the front fender on low, mid-engined bodies.
 const archClearance=(x,z)=>{
  if(!series13&&!series14&&!apex)return 0;
  const r=dist(x)/(cut+.086);
  if(r>=1)return 0;
  const edgeHeight=deck(x)-.098+.022*exp(-((dist(x)/.6)**2));
  const clearance=R+(cut+.046)*sqrt(1-r*r)-edgeHeight;
  return max(0,clearance)*smooth((z-.47)/.49)
 };
 const crown=(x,z)=>deck(x)+archClearance(x,z)+
  (fid==='M3E92'?.046*smooth((x-cowl)/.25)*smooth((L-x)/.42)*(1-smooth((z-.137)/.167)):0)+
  (w204&&sport?.045*smooth((x-cowl)/.25)*smooth((L-x)/.32)*(1-smooth((z-.18)/.125)):0)+(porsche?.062*smooth((x-cowl)/.55)*exp(-(((z-.735)/.17)**2)):0)-.044*z*z+.024*exp(-(((z-.708)/.109)**2))-.054*((max(0,z-.84)/.16)**2)+.022*exp(-((dist(x)/.6)**2))*smooth((z-.5)/.43);
 const nose=(dir,z)=>dir*(L-(dir>0?bf:br)*(.52*z*z+.48*z**8));
 const taper=(x,y)=>.018*(x/L)**4+.029*(1-smooth((y-floor)/.15))+.022*smooth((y-belt(x)+.162)/.143);
 const dist=x=>min(...axles.map(a=>abs(x-a)));
 // Rolled shoulders over each axle, pressed door surfaces and a curved rocker.
 const lineAt=x=>ref?reference.section(stations,ref.flank,x):belt(x)-.138+(key==='e-w212a'?.079*exp(-(((x-axles[1])/.53)**2)):0)-(mb?.035:seat?.06:bm?.025:0)*x/L;
 const skin=(x,y)=>{
  const arc=Math.hypot(dist(x),max(0,y-R))-cut;
  const shoulder=lineAt(x)-y,midDoor=clamp(1-(x/L)**4);
  const lip=exp(-((arc-.026)**2)/.0027)*.021;
  const swell=(sport?.034:tall?.027:.019)*exp(-((dist(x)/.59)**2))*smooth((y-floor)/.27);
  const flute=.019*exp(-((shoulder-.19)**2)/.027)+.011*exp(-((y-floor-.119)**2)/.012);
  const fold=(mb?.019:.012)*exp(-((shoulder+.016)**2)/.0023)-.007*exp(-((shoulder-.059)**2)/.003);
  const stamping=ref?reference.section(stations,ref.shoulder,x)*smooth((y-floor)/.48)
    +.016*exp(-(((y-floor-.126-(mb?.159:seat?.101:.047)*clamp(-x/L+.3))/.061)**2))*midDoor:0;
  // W176 rising lower crease and W212 rear arch relief.
  const contour=key==='a-w176'?.016*exp(-((y-.352-.407*clamp((.36-x)/1.61)**1.64)**2)/.0038)*midDoor:
   key==='e-w212a'?.019*exp(-(((x-axles[1])/.676)**2)-((y-.839)**2)/.004):0;
  let crease=0;
  if(base){
   const sweep=coach?(seat?.337+.142*clamp((x+.73)/1.61)**2:astraK?.291+.289*clamp((-x-.063)/.93)**2:
    cla2?.265+.138*clamp((.47-x)/1.73)**2:mini?.34:mas?.272+.231*clamp((-x+.13)/1.23)**2:
    x6e||x2f?.382+.161*clamp((-x+.42)/1.64)**2:tall?.413-.032*x:bm?.288-.039*x:.311-.019*x):signature?(beetle?.248+.133*(x/L)**2:pickup?.49:sl?.255+.179*clamp((.55-x)/1.77)**2:
    x4?.317+.186*clamp(-x/L+.3)**2:mb?.347+.136*clamp((.35-x)/1.74)**2:tall?.427-.041*x:.293-.023*x):dynamic?(sliding?.448:tt8?.279+.102*(x/L)**2:x6?.333+.241*clamp((.55-x)/1.82)**2:
    xj?.262+.071*clamp(-x/L+.3):mb?.374+.166*clamp((.451-x)/1.693)**2:bm?.33-.053*x:.31-.018*x):gla?.405+.327*clamp((.36-x)/1.57)**1.92:glc?.416+.112*clamp(-x/L+.3)**2:
    cay?.464-.036*x:w204?.297-.029*x:tiguan?.377:bclass?.34+.348*clamp((.36-x)/1.61)**1.64:astra?.296+.332*clamp((x-.25)/.54)**2:cla?.353+.319*clamp((.36-x)/1.66)**1.85:insignia?.294+.423*clamp((x-.027)/.745)**2:
    f22||f32?.302+.17*clamp(-x/L+.23)**2:.318;
   const lower=y-sweep,blade=(gla||glc||bclass||astra?.012:cla?.018:insignia?.015:.009);
   crease=midDoor*(blade*exp(-(lower**2)/.0038)-.01*exp(-((lower-.077)**2)/.009)
    +.008*exp(-((shoulder+.008)**2)/.00091))
  }
  return W-taper(x,y)+lip+swell+midDoor*(fold-flute)+stamping+contour+crease
 };
 const flank=(x,y,s,d=0)=>[x,y,s*(skin(x,y)+d)];
 const sill=x=>dist(x)<cut?R+sqrt(max(0,cut*cut-dist(x)**2)):floor;
 const edge=(x,t)=>crown(x,abs(t));
 const F=(dir,z,t,d=0)=>{
  let x=nose(dir,abs(z)),y=mix(floor,edge(x,z)-.028*(1-z**8),t);
  const bonnet=dir>0;
  const plate=ref?.plate[1];
  const inset=ref&&!bonnet?.052*smooth((.464-abs(z))/.153)*(1-smooth((abs(plate-t)-.087)/.079)):0;
  const cove=ref&&!bonnet?inset+.012*exp(-((t-(hatch?.385:.306))**2)/.0019):(bonnet||offroad)?.012*exp(-((t-.52)**2)/.005):
    .058*smooth((.508-abs(z))/.153)*smooth((t-.29)/.108)*smooth((.686-t)/.097)+.015*exp(-((t-.314)**2)/.0019);
  const relief=.049*(1-smooth(t/.14))+.052*(bonnet?t**5:t**9)+cove;
  return [x+dir*(d-relief*(1-abs(z)**6)),y,z*skin(x,y)]
 };
 const xs=seq(116,t=>mix(-L+br,L-bf,t));
 for(let a of axles)for(let s of [-1,1])for(let t of [0,.0001,.001,.004,.01,.02,.034,.054,.084,.1,.152])xs.push(a+s*(cut-t));
 xs.sort((a,b)=>a-b);
 function cap(u,z){
  const x=mix(nose(-1,abs(z)),nose(1,abs(z)),u);
  const hood=smooth((x-cowl+.18)/.32)*smooth((L-x)/.28);
  const ridge=ref?mix(ref.sections[5],.774,clamp((L-x)/(L-cowl))):.448+.248*clamp((L-x)/(L-cowl));
  const y=edge(x,z)-.028*(u**29+(1-u)**26)*(1-z**8)+hood*((sport?.033:.014)*exp(-((z/.363)**4))+.012*exp(-(((abs(z)-ridge)/.056)**2)));
  return [x-(z**6-1)*(-.052)*(u**14-(1-u)**14),y,z*skin(x,y)]
 }
 patch('paint',83,58,(u,v)=>cap(u,2*v-1));
 patch('dark',1,1,(u,v)=>[mix(-L+.12,L-.12,u),floor,1.31*(v-.5)]);
 for(const s of [-1,1]){
  patch('paint',xs.length-1,31,(u,t,i)=>{
   let x=xs[i],y=max(sill(x),mix(floor,edge(x,1),t));return flank(x,y,s)
  });
  for(const a of axles){
   function arch(t,d){
    const ang=clamp((t-.1)/.8)*PI;
    const x=a+(cut+d)*cos(ang),y=R+(cut+d)*sin(ang)-(R-floor)*max(0,1-10*min(t,1-t));
    return flank(x,y,s,.003)
   }
   const clad=tall&&!ref?.performance||xc||mini||lift>0;
   patch(clad?'iron':'paint',54,4,(t,v)=>arch(t,v*(clad?.052:.021)));
   patch('black',54,3,(t,v)=>{let p=arch(t,0);p[2]-=s*v*.34;return p});
   stroke('dark',seq(38,t=>arch(t,0)),.006);
   patch('black',32,3,(t,v)=>[a+cut*cos(PI*t),floor+v*(R-floor+cut*sin(PI*t)),s*(W-.295)])
  }
  for(const off of [.019,.064])stroke(off<.05?'dark':bm?'chrome':'paint',seq(18,t=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+off,s)),.012);
  const seams=[[bp,bp+.044],[cowl-.149,min(cowl-.097,axles[0]-cut-.044)]];
  if(lift>0||yeti||!sport&&(gla||glc||tiguan||cay)){
   const rocker=(t,v,d)=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+.013+(.115+.048*(2*t-1)**6)*v,s,d);
   patch('iron',26,5,(t,v)=>rocker(t,v,.028+.019*sin(PI*v)));
   stroke(lift||glc||tiguan?'metal':'black',seq(24,t=>rocker(t,.45,.049)),.012);
   if(yeti)stroke('iron',seq(24,t=>rocker(t,1.66,.018)),.021)
  }
  if(glc&&!sport){
   const board=(u,v)=>flank(mix(axles[1]+cut+.031,axles[0]-cut-.031,u),floor+.016+.023*v,s,.026+.055*v);
   patch('rim',24,3,board);
   for(let j=1;j<24;j++)stroke('black',[board(j/24,.44),board(j/24,1)],.007)
  }
  if(w204||tiguan){
   stroke(w204?'metal':'iron',seq(28,t=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+(w204?.243-.043*t:.158),s,.012)),w204?.006:.014)
  }
  if(ref?.collection){
   const a=axles[1]+cut+.018,b=axles[0]-cut-.018;
   if(!sport&&(tall||mpv)){
    const sillEdge=(u,v)=>flank(mix(a,b,u),floor+.016+v*(.074+.075*(2*u-1)**4),s,.012+.019*(1-v));
    patch(sport?'iron':'paint',23,3,sillEdge);
    stroke(sport?'rim':'metal',seq(24,t=>sillEdge(t,.22)),.007)
   }
   if((bm&&tall||alfa&&sport||porsche)&&b>a+.25){
    const gill=(t,v)=>flank(b-.205+.175*t+.051*v,front-.169-(porsche?.221:.116)*v*(.48+.52*t),s,.013);
    patch(sport||porsche?'black':'iron',8,5,gill);
    for(const v of [.16,.55])stroke(sport?'rim':'chrome',seq(9,t=>gill(t,v)),.006)
   }
   if(jeep||saab||opel||mb){
    stroke(jeep||saab?'metal':'iron',seq(32,t=>flank(mix(a,b,t),floor+.219+(opel?.191*(1-t)**4:mb?.093*t:.014*t),s,.009)),jeep?.012:.006)
   }
  }
  if(touring){
   const a=axles[1]+cut+.018,b=axles[0]-cut-.018;
   if(porsche||xc||clio||land||van||mini||alfa||base==='vsp-269'){
    const blade=(u,v)=>flank(mix(a,b,u),floor+.013+v*(porsche?.134+.125*(1-u)**4:clio?.097+.122*(1-u)**3:van?.188:.092+.05*(2*u-1)**6),s,.012+.023*(1-v));
    patch('iron',26,5,blade);
    stroke(sport||mini?'rim':'metal',seq(24,t=>blade(t,.217)),.008)
   }
   if(gp||rsMegane||xc){
    for(const hub of axles){
     const eyebrow=(t,v,d)=>{const a=PI*t,r=cut+.018+v*(gp?.085:.047);
      return flank(hub+r*cos(a),R+r*sin(a),s,.021+.032*(1-v)+d)};
     patch('iron',32,5,(t,v)=>eyebrow(t,v,0));
     stroke(gp?'red':'rim',seq(32,t=>eyebrow(t,.8,.006)),.006)
    }
   }
   if(base==='5-g30'||alfa&&sport){
    const gill=(t,v)=>flank(b-.152+.122*t+.052*v,front-.134-.114*v*(.52+t*.48),s,.014);
    patch('black',7,4,gill);stroke('metal',seq(8,t=>gill(t,.21)),.006)
   }
   if(land||van||xc||base==='vsp-1910'){
    stroke(land||xc?'iron':'metal',seq(41,t=>flank(mix(a,b,t),floor+(land?.377:van?.253:.211)+.038*t,s,.009)),land?.024:.008)
   }
  }
  if(dynamic){
   const a=axles[1]+cut+.018,b=axles[0]-cut-.018;
   if(sliding||tall||base==='7-g11'){
    const sillEdge=(u,v)=>flank(mix(a,b,u),floor+.012+v*((sliding?.111:.092)+.042*(2*u-1)**6),s,.012+.019*(1-v));
    patch(tall&&!sport||van&&!multi?'iron':'paint',23,4,sillEdge);
    stroke(sport?'rim':'metal',seq(24,t=>sillEdge(t,.28)),.007);
    if(mb||base==='vsp-324'){
     const board=(u,v)=>flank(mix(a+.024,b-.024,u),floor+.041+.022*v,s,.025+.069*v);
     patch('iron',22,4,board);
     stroke('chrome',seq(24,t=>board(t,1)),.012);
     for(let j=1;j<24;j++)stroke('black',[board(j/24,.27),board(j/24,.92)],.006)
    }
   }
   if(sliding){
    const runner=(t,v)=>flank(mix(-L+.158,axles[1]+.314,t),lineAt(axles[1])-.039+.048*v,s,.01);
    patch('black',30,3,runner);stroke(multi?'chrome':'rim',seq(26,t=>runner(t,.73)),.008);
    if(t6)stroke(multi?'chrome':'iron',seq(32,t=>flank(mix(a,b,t),floor+.278,s,.009)),multi?.012:.021)
   }
   if((bm&&(sport||base==='7-g11'||base==='x3-g01')||xj||ref.trim==='v12')&&!ref.hybrid){
    const port=(u,v)=>flank(b-.208+.167*u+.046*v,front-.157-(xj?.052:.16)*v*(.34+.66*u),s,.016);
    patch('black',7,5,port);stroke('metal',seq(10,t=>port(t,.233)),.006);
    if(base==='7-g11')stroke('chrome',seq(22,t=>flank(mix(a,b-.022,t),floor+.136+.281*t**16,s,.014)),.014)
   }
   if(ref.hybrid&&s===-1){
    const x=b-.148,y=front-.162;
    stroke('dark',seq(36,t=>flank(x+.103*cos(tau*t),y+.079*sin(tau*t),s,.008)),.004);
    stroke('blue',[flank(x-.043,y,s,.011),flank(x+.044,y,s,.011)],.008)
   }
  }
  if(coach){
   const a=axles[1]+cut+.021,b=axles[0]-cut-.021;
   const band=(u,v)=>flank(mix(a,b,u),floor+.016+.087*v+.042*(2*u-1)**6,s,.009+.019*(1-v));
   patch(tall&&!sport||mini?'iron':'paint',28,4,band);
   stroke(mini&&ref.trim.startsWith('jcw')?'red':sport?'iron':'metal',seq(32,t=>band(t,.47)),.007);
   if(newBody){
    if(jag||slk||evo){
     const inlet=(u,v,d=.014)=>flank(b-.041-.209*u-.052*v,front-.124-(slk?.146:evo?.175:.071)*v*(1-.46*u),s,d);
     patch('black',12,6,(u,v)=>inlet(u,v));
     for(let i=0;i<(slk?2:evo?3:1);i++)stroke(sport?'rim':'metal',seq(13,t=>inlet(t,.18+.31*i,.026)),.009);
     if(jag&&sport)stroke('red',[inlet(.06,.68,.032),inlet(.301,.68,.032)],.006)
    }
    if(turbo997){
     const duct=(u,v,d=.017)=>flank(a+.011+.166*u+.044*v,floor+.265+.27*v*(1-.71*u),s,d);
     patch('black',12,9,(u,v)=>duct(u,v));
     for(const i of [0,.49,1])stroke(i===.49?'rim':'paint',seq(15,t=>duct(t,i,.027)),.009)
    }
    if(p997&&s===1){
     const cap=t=>flank(axles[0]-.351+.058*cos(t*tau),front-.097+.057*sin(t*tau),s,.012);
     stroke('iron',seq(30,cap),.004)
    }
    if(van){
     const runner=(t,v)=>flank(mix(-L+.164,axles[1]+.276,t),lineAt(axles[1])-.052+.048*v,s,.012);
     patch('black',26,3,runner);stroke('rim',seq(27,t=>runner(t,.71)),.007);
     stroke(ref.trim?'metal':'iron',seq(30,t=>flank(mix(a,b,t),floor+.238,s,.019)),.017)
    }
    if(saab||jeep||clio||pajero){
     const strip=t=>flank(mix(a,b,t),floor+.231+.071*(1-t),s,.021);
     stroke(jeep||clio?'iron':'paint',seq(29,strip),jeep?.037:.021);
     if(pajero||saab)stroke('metal',seq(29,t=>{const p=strip(t);p[2]+=s*.021;return p}),.006)
    }
    if(pajero||jeep||evo||kodiaq||base==='vsp-1792'){
     for(const hub of axles){
      const mould=(u,v)=>{
       const angle=u*PI,r=cut+.012+v*(pajero?.105:.061);
       return flank(hub+r*cos(angle),R+r*sin(angle),s,.009+.04*(1-v))
      };
      patch(pajero||jeep?'paint':'iron',46,7,mould);
      stroke('rim',seq(42,t=>mould(t,.036)),.006)
     }
    }
   }
   if(apex){
    if(clubsport&&ref.gt){
     // The 911's charge-air scoop runs up from the sill into the rear haunch.
     const inlet=(u,v,d=.019)=>flank(a+.057-.107*v+u*(.101+.117*v),floor+.265+.333*v-.086*u,s,d);
     patch('black',12,12,(u,v)=>inlet(u,v));
     for(const i of [0,1]){
      stroke('iron',seq(13,t=>inlet(t,i,.027)),.011);
      stroke('rim',seq(13,t=>inlet(i,t,.026)),.008)
     }
     if(!ref.weissach)stroke('paint',seq(12,t=>inlet(t,.458,.028)),.013)
    }
    if(clubsport&&['RS4B7','RS4B8','RS4B9','RS6C6','M2G87','M3G80','M5G90'].includes(fid)){
     // Shoulder ledge above the wheel cutout, pinched back into each door.
     for(const hub of axles){
      const arch=(u,v)=>flank(hub+(cut+.026+.052*v)*cos(PI*u),R+(cut+.022+.041*v)*sin(PI*u),s,.001+.031*(1-v)*sin(PI*u));
      patch('paint',42,6,arch)
     }
    }
    if(fid==='M5G90'&&s===-1){
     const x=b-.129,y=front-.279;
     stroke('iron',seq(36,t=>flank(x+.11*Math.sign(cos(tau*t))*abs(cos(tau*t))**.61,y+.076*Math.sign(sin(tau*t))*abs(sin(tau*t))**.61,s,.006)),.003)
    }
    if(fid==='Z4E85'){
     const x=b-.167,y=front-.134;
     ell('metal',...flank(x,y,s,.013),.053,.052,.009);
     ell('blue',...flank(x,y,s,.02),.04,.04,.008);
     stroke('rim',seq(26,t=>flank(mix(a+.09,b-.219,t),floor+.183+.348*t**1.66,s,.012)),.007)
    }
    if(ref.box||fid==='987'||fid==='4C'){
     const c=fid==='4C',port=(u,v,d=.018)=>flank(a+.022+.091*v+(.182+.048*v)*u,floor+.133+v*(c?.441-.225*u:.347-.087*u)+.032*u,s,d);
     patch('black',12,12,(u,v)=>port(u,v));
     for(const i of [0,1]){
      stroke('iron',seq(13,t=>port(t,i,.027)),.011);
      stroke('rim',seq(13,t=>port(i,t,.027)),.007)
     }
     if(!c)for(let j=1;j<=3;j++)stroke('metal',seq(9,t=>port(t,j/4,.031)),.008)
    }
    if(i8){
     const swoop=(u,v)=>flank(mix(a,b,u),floor+.042+.21*(1-u)**3+v*(.068+.291*(1-u)**4+.106*u**7),s,.029+.024*(1-v));
     patch('black',38,9,swoop);
     stroke('blue',seq(39,t=>swoop(t,.274)),.014)
    }
    if(ref.m||ref.rs||ref.gt&&ref.trim||fid==='G60'){
     const edgeLine=(u,v)=>flank(mix(a,b,u),floor+.024+v*(.064+.056*(2*u-1)**6),s,.034+.031*(1-v));
     patch('black',32,6,edgeLine);
     stroke(fid==='G09'&&ref.trim||ref.trim==='rs40'?'ruby':'rim',seq(29,t=>edgeLine(t,.369)),.008);
     if(ref.m||fid==='G60'){
      const gill=(t,v)=>flank(b-.041-.226*t-.054*v,front-.151-.073*v*(1-t*.845),s,.019);
      patch('black',13,5,gill);
      for(const [j,color]of ['blue','metal','red'].entries())stroke(color,[gill(.24+j*.075,.21),gill(.297+j*.075,.76)],.006)
     }
     if(ref.gt)for(let j=0;j<2;j++)stroke(ref.trim==='rs40'?'ruby':'iron',seq(31,t=>flank(mix(a,b,t),floor+.176-.054*t+j*.043,s,.021)),j?.005:.017)
    }
   }
   if(catalogue){
    const {tag,face,kit,track,mc,gt,rugged,bed}=ref;
    const moulded=rugged||kit==='arches'||kit==='black'&&tall;
    if(moulded){
     for(const hub of axles){
      const mould=(u,v)=>{
       const angle=u*PI,r=cut+.012+v*(rugged?.065:.037);
       return flank(hub+r*cos(angle),R+r*sin(angle),s,.012+.038*(1-v))
      };
      patch(rugged||kit==='arches'?'iron':'black',44,5,mould);
      stroke('rim',seq(38,t=>mould(t,.041)),.006);
      if(['T400','BJ40','T2'].includes(tag))for(let j=1;j<=6;j++)ell('metal',...mould(j/7,.3),.011,.011,.014)
     }
    }
    if(sport||moulded||kit==='chrome'){
     const sillLine=(u,v)=>flank(mix(a,b,u),floor+.016+v*(.061+(rugged?.013:.083)*(1-u)**5+.04*u**6),s,.029+(rugged?.067:.032)*(1-v));
     patch(kit==='chrome'?'paint':'iron',30,5,sillLine);
     stroke(['I30N','GTI','CEEDGT','S1'].includes(tag)?'ruby':rugged||kit==='chrome'?'metal':'rim',seq(30,t=>sillLine(t,.341)),.009)
    }
    if(mid||face==='supra'){
     const slim=tag==='458'||face==='supra',height=Math.min(back-floor-.147,.523);
     const port=(u,v,d=.02)=>{
      const dx=mc?(.442+.32*(1-v))*(1-u)**1.44:slim?.158*(1-u):(.296-.128*v)*(1-u);
      return flank(a+.013+dx+(.174-.132*u)*v,floor+.146+height*(.84*v+.16*u)+.054*u,s,d)
     };
     patch('black',21,13,(u,v)=>port(u,v));
     for(const j of [0,1]){
      stroke(mc?'iron':'paint',seq(21,t=>port(t,j,.032)),.013);
      stroke('iron',seq(19,t=>port(j,t,.033)),.009)
     }
     if(mc){
      const blade=(u,v)=>port(u,.119+.147*v+.566*(1-u)**2,.048+.02*v);
      patch(tag==='570GT'?'paint':'rim',22,4,blade);
      stroke('paint',seq(23,t=>blade(t,1)),.013)
     }else if(!slim)stroke('rim',seq(14,t=>port(t,.537,.034)),.012)
    }
    if(face==='sls'||face==='inf'||tag==='GT86'||gt&&!mid||kit==='rally'||tag==='EVO'){
     const size=face==='sls'?.459:face==='inf'?.166:.264;
     const port=(u,v,d=.021)=>flank(b-.041-size*u-.072*v,front-.164-(face==='sls'?.223:face==='inf'?.251:.116)*v*(1-.46*u),s,d);
     patch('black',13,9,(u,v)=>port(u,v));
     for(const j of [0,1])stroke('rim',seq(14,t=>port(t,j,.027)),.007);
     if(face==='inf')for(let j=1;j<5;j++)stroke('metal',seq(11,t=>port(j/5,t,.03)),.008);
     else for(const j of [.28,.71])stroke(face==='sls'?'chrome':'rim',seq(16,t=>port(t,j,.034)),.011)
    }
    if(bed){
     stroke('iron',seq(20,t=>flank(tail-.092,floor+.046+t*(back-floor-.117),s,.007)),.005);
     stroke('metal',seq(20,t=>flank(mix(-L+.177,tail-.117,t),back-.124,s,.018)),.009)
    }
    if(tag==='S1'||tag==='EVO'||track&&gt||tag==='WRC'){
     for(let j=0;j<2;j++)stroke(tag==='WRC'?'blue':'iron',seq(28,t=>flank(mix(a,b,t),floor+.144+.061*(1-t)+.043*j,s,.013)),j?.005:.014)
    }
   }
   if(series14){
    if(land||fid==='FX'||fid==='BENTA'||fid==='H9'||fid==='DH'||fid==='G15'||fid==='G29'||fid==='G70'){
     const shark=fid==='FX',rr=fid==='L322',long=fid==='G15'||fid==='G29'||fid==='BENTA';
     const length=shark?.18:rr?.143:long?.27:.157,depth=shark?.279:rr?.361:long?.134:land?.159:.109;
     const port=(u,v,d=.015)=>flank(b-.043-length*u-(long||shark?.074:.013)*v,front-.147-depth*v*(long?1-.69*u:1),s,d);
     patch('black',12,9,(u,v)=>port(u,v));
     for(const i of [0,1]){
      stroke(sport?'rim':'metal',seq(13,t=>port(t,i,.026)),.008);
      stroke(sport?'rim':'metal',seq(13,t=>port(i,t,.026)),.006)
     }
     if(rr||shark||fid==='FREE'){
      for(let j=1;j<=4;j++)stroke('metal',seq(15,t=>port(j/5,t,.021)),.009)
     }else for(const v of [.33,.67])stroke(sport?'rim':'chrome',seq(14,t=>port(t,v,.028)),.009)
    }
    if(fid==='F90'||fid==='M6'||fid==='F96'){
     for(const [i,m] of ['blue','led','red'].entries())stroke(m,seq(3,t=>flank(b-.12+i*.015+.012*t,front-.13+.025*t,s,.029)),.006)
    }
    if(fid==='S8'||fid==='SPUR'||fid==='G70'||fid==='DH'||fid==='H9'||fid==='M139'||fid==='L322'||fid==='G15'){
     stroke('chrome',seq(32,t=>flank(mix(a,b,t),floor+.129+.045*(1-t),s,.012)),.01)
    }
    if(fid==='RS6'||fid==='RSQ3'||fid==='F96'||fid==='G29'||fid==='X150'||cs){
     const blade=(u,v)=>flank(mix(a,b,u),floor+.02+v*(.063+.096*(1-u)**6+.044*u**7),s,.035+.027*(1-v));
     patch('black',26,5,blade);
     stroke(cs?'bronze':ref.trim==='perf'?'metal':'rim',seq(24,t=>blade(t,.293)),.009)
    }
    if(fid==='AT2'||fid==='J7'||fid==='JOL'||fid==='F7'||fid==='TCROSS'||fid==='AT1'){
     const sillLine=t=>flank(mix(a,b,t),floor+.108+.054*(1-t)**3+.079*t**9,s,.02);
     stroke('iron',seq(27,sillLine),.031);
     stroke(fid==='J7'?'metal':'rim',seq(27,t=>{const p=sillLine(t);p[2]+=s*.031;return p}),.008)
    }
    if(doubleCab||fid==='PRADO'||fid==='COMMAND'||fid==='H9'){
     const trim=(u,v)=>flank(mix(a,b,u),floor+.289+.048*v+.034*(1-u),s,.019);
     patch(jeep?'iron':'paint',24,3,trim);stroke('metal',seq(24,t=>trim(t,.211)),.007)
    }
    if(fid==='GIU'&&ref.trim==='qv'){
     patch('led',7,5,(u,v)=>flank(b-.038-.124*u-.062*(1-u)*v,front-.098-.099*(1-u)*v,s,.016));
     ell('iron',...flank(b-.093,front-.133,s,.023),.019,.02,.007)
    }
   }
   if(series13){
    if(brand==='Genesis'||fid==='X290'||fid==='F13'||fid==='MUL'||cad){
     const inlet=(u,v,d=.014)=>flank(b-.046-.143*u-.095*v,front-.157-(brand==='Genesis'?.199:.084)*v*(1-.46*u),s,d);
     patch('iron',12,6,(u,v)=>inlet(u,v));
     for(const i of [.21,.78])stroke(sport?'rim':'metal',seq(13,t=>inlet(t,i,.027)),.009)
    }
    if(fid==='LC'||fid==='REX'||fid==='GEL'||fid==='JK'){
     const step=(u,v)=>flank(mix(a,b,u),floor+.016+.017*v,s,.025+.127*v);
     patch('iron',25,5,step);stroke('metal',seq(26,t=>step(t,.986)),.012);
     for(let i=1;i<25;i++)stroke('black',[step(i/25,.29),step(i/25,.94)],.006);
     if(fid==='GEL'&&ref.trim==='63')for(const x of [a+.166,a+.301]){
      ell('chrome',x,floor+.054,s*(W+.134),.065,.048,.052);
      ell('black',x,floor+.054,s*(W+.167),.051,.037,.023)
     }
    }
    if(fid==='X222'||fid==='MUL'||fid==='PHAE'||fid==='D5'||fid==='D3'||fid==='E65'){
     stroke('chrome',seq(27,t=>flank(mix(a,b,t),floor+.13+.037*(1-t),s,.012)),.011)
    }
    if(aventador||r8||porsche){
     // Duct lip and recessed core in front of the rear wheel.
     const intake=(u,v,d=.023)=>{
      const x=a+.044+(aventador?.484:r8?.321:.24)*u+(aventador?.376:r8?.123:.094)*v;
      const y=floor+.082+v*(aventador?.532:r8?.551:.385)*(1-(aventador?.541:.381)*u)+(aventador?.129*u:0);
      return flank(x,y,s,d+.022*(1-u))
     };
     patch('black',17,12,(u,v)=>intake(u,v));
     for(const i of [0,1])stroke(r8?'rim':'paint',seq(19,t=>intake(t,i,.034)),.014);
     stroke('iron',seq(14,t=>intake(.029,t,.037)),.019);
     if(aventador){
      patch('iron',12,6,(u,v)=>intake(u,.069+.116*v,.029));
      stroke('paint',seq(18,t=>intake(.98,t,.041)),.018)
     }
     if(porsche)for(const v of [.33,.67])stroke('rim',seq(12,t=>intake(t,v,.028)),.009);
     if(r8)patch('iron',12,9,(u,v)=>flank(a+.137+.27*u+.029*v,floor+.4+v*(back-.456-floor),s,.021))
    }
    if(fid==='M4'||fid==='VZ'||fid==='G42'||aventador){
     stroke(ref.trim==='gts'?'red':'iron',seq(31,t=>band(t,.203)),.012)
    }
   }
   if(fleet){
    if(fid==='AMGGT'||fid==='STINGER'||fid==='Z4'||fid==='SL'){
     const gt=fid==='AMGGT',z4=fid==='Z4',width=gt?.344:z4?.252:.193;
     const port=(u,v,d=.015)=>flank(b-.041-width*u-(gt?.011:.084)*v,front-.157-v*(gt?.183:z4?.081:.157)*(1-u*.58),s,d);
     patch('black',12,9,(u,v)=>port(u,v));
     for(const v of gt?[.42]:[.16,.65])stroke(sport?'rim':'metal',seq(13,t=>port(t,v,.028)),gt?.014:.009);
     if(gt||fid==='SL')for(let j=1;j<=7;j++)stroke('rim',[port(j/8,.059,.022),port(j/8,.944,.022)],.005);
     if(z4)ell('blue',...port(.44,.55,.033),.033,.033,.009)
    }
    if(fid==='D4'){
     const spareTrim=(t,v)=>flank(mix(-L+.139,L-.254,t),front-.238+.044*v,s,.019);
     patch('iron',49,4,spareTrim);
     stroke('metal',seq(46,t=>spareTrim(t,.84)),.005)
    }
    if(fid==='D4'||fid==='DSPORT'||fid==='VELAR'){
     const upright=fid==='D4',slot=(u,v,d=.019)=>flank(b-.019-u*(upright?.142:.208)-.012*v,front-.13-v*(upright?.242:.088),s,d);
     patch('iron',8,7,(u,v)=>slot(u,v));
     for(const v of [.199,.51,.813])stroke(sport?'rim':'metal',seq(11,t=>slot(t,v,.029)),.006)
    }
    if(cargo||fid==='KANGOO'||fid==='F16'||fid==='T5'){
     const strip=(u,v)=>flank(mix(a,b,u),floor+.17+.104*v,s,.014);
     patch(van?'iron':'paint',32,5,strip);
     stroke(fid==='SPRINTER'?'black':'metal',seq(27,t=>strip(t,.2)),.006)
    }
    if(fid==='JUKE'&&sport||fid==='GOLF'&&ref.trim==='cs'){
     stroke(fid==='JUKE'?'red':'black',seq(32,t=>band(t,.203)),.012)
    }
   }
   if(fleet&&['D4','GL','GLE','X164','X166','X167','F16','PRADO','H9','L322','L320','W470','COMMAND'].includes(fid)||x7g||base==='ml-w166'||x6e||pajero||base==='vsp-1849'){
    const step=(t,v)=>flank(mix(a+.033,b-.033,t),floor+.063+.018*v,s,.025+.082*v);
    patch('iron',26,5,step);stroke('metal',seq(28,t=>step(t,.982)),.011);
    for(let i=1;i<27;i++)stroke('black',[step(i/27,.27),step(i/27,.91)],.006)
   }
   if(touran||base==='fabia-2'||base==='jetta-5'||base==='vsp-2414'){
    const strip=(u,d)=>flank(mix(a,b,u),floor+.233+.058*(1-u),s,d);
    stroke(shortFab&&!sport?'iron':'paint',seq(26,u=>strip(u,.008)),.021);
    if(!shortFab)stroke('metal',seq(26,u=>strip(u,.028)),.005)
   }
   if(mini||bm&&(x7g||sixGT)){
    const vent=(u,v,d=.014)=>flank(b-(mini?.193:.097)+u*(mini?.169:.074)-v*(mini?.042:.077),
     front-.156-v*(mini?.118:.209)*(.82+.18*u),s,d);
    patch('iron',8,7,(u,v)=>vent(u,v));
    for(let j=0;j<2;j++)stroke(mini&&sport&&j===0?'red':'metal',seq(14,u=>vent(u,.17+j*.37,.022)),.007);
    if(sixGT||x7g)stroke('metal',seq(30,t=>flank(mix(a,b-.125,t),floor+.097+.43*t**16,s,.014)),.009)
   }
   if(mini||x2f||fleet&&['JUKE','ASX','TROC','Q30','J7','AT1','AT2','TCROSS','W470','RAV','JOL','F7'].includes(fid)||base==='vsp-2188'){
    for(let hub of axles){
     const eyebrow=(t,v)=>{const a=t*PI,r=cut+.012+v*(mini?.078:.057);
      return flank(hub+r*cos(a),R+r*sin(a),s,.012+.033*(1-v))};
     patch(sport&&!mini?'paint':'iron',40,6,eyebrow);
     stroke('rim',seq(40,t=>eyebrow(t,.03)),.005)
    }
   }
   if(mas){
    for(let j=0;j<3;j++){
     const x=axles[0]-cut-.082-.092*j,y=front-.144-.008*j;
     const oval=(t,k,d)=>flank(x+.039*k*cos(t*tau),y+.025*k*sin(t*tau),s,d);
     patch('black',20,3,(u,v)=>oval(u,v,.013));
     stroke('metal',seq(19,t=>oval(t,1,.019)),.005)
    }
   }
  }
  if(signature){
   const a=axles[1]+cut+.013,b=axles[0]-cut-.013;
   const band=(u,v)=>flank(mix(a,b,u),floor+.016+.091*v+.037*(2*u-1)**6,s,.009+.019*(1-v));
   patch(sport||beetle?'paint':tall?'iron':'paint',28,4,band);
   stroke(sport?'iron':'metal',seq(32,t=>band(t,.46)),.008);
   if(pickup||base==='ml-w164'||base==='vsp-1864'||base==='touareg-1'){
    const step=(t,v)=>flank(mix(a+.041,b-.041,t),floor+.065+.019*v,s,.026+.095*v);
    patch('iron',25,5,step);stroke('metal',seq(26,t=>step(t,.986)),.012);
    for(let i=1;i<25;i++)stroke('black',[step(i/25,.29),step(i/25,.88)],.006)
   }
   if(eClass||clk||b7||base==='a6-c6'||vEstate||base==='superb-2'||base==='touareg-1'){
    const strip=(u,d)=>flank(mix(a,b,u),floor+(tall?.392:eClass||clk?.323:.269)+.065*(1-u),s,d);
    stroke('paint',seq(32,u=>strip(u,.008)),eClass||clk?.029:.018);
    stroke('metal',seq(32,u=>strip(u,eClass||clk?.035:.024)),.006)
   }
   if(sl||jag||bm&&sport||bent&&ref.late){
    const l=sl?.235:jag?.223:.161;
    const vent=(u,v,d=.014)=>flank(b-l-.024+l*u+(sl?-.037:-.041)*v,front-.144-v*(sl?.142:.086)*(.51+.49*u),s,d);
    patch('black',12,6,(u,v)=>vent(u,v));
    for(let j=0;j<(sl?2:1);j++)stroke(sport?'rim':'metal',seq(14,u=>vent(u,.19+j*.44,.027)),sl?.013:.008);
    if(sl)for(let i=1;i<9;i++)stroke('iron',[vent(i/9,.06,.02),vent(i/9,.94,.02)],.005)
   }
   if(beetle||pickup||base==='touareg-1'&&sport){
    for(let hub of axles){
     const eyebrow=(t,v)=>{const angle=t*PI,r=cut+.012+v*(beetle?.149:.08);
      return flank(hub+r*cos(angle),R+r*sin(angle),s,.012+(beetle?.061:.043)*(1-v)**.66)};
     patch('paint',48,10,eyebrow);
     stroke('iron',seq(49,t=>eyebrow(t,.02)),.006)
    }
   }
  }
  if(f32){
   const duct=(u,v,d=.01)=>flank(axles[0]-.527-.109*v+(.039+.096*v)*u,.399+.231*v,s,d);
   patch('black',6,10,(u,v)=>duct(u,v));
   stroke('metal',seq(12,t=>duct(.09,t,.016)),.006);
   stroke('rim',seq(8,t=>duct(t,.97,.014)),.007)
  }
  if(tt8&&s===1){
   const cap=(u,v)=>flank(axles[1]-.245+.102*v*cos(tau*u),back-.148+.102*v*sin(tau*u),s,.012);
   patch('metal',32,4,cap);stroke('rim',seq(32,t=>cap(t,.83)),.006);
   for(let j=0;j<6;j++)ell('black',...cap(j/6,.93),.007,.007,.008)
  }else if(base&&s===1&&!sliding&&!p997){
   const x0=axles[1]-.153,y0=back-.201;
   stroke('dark',seq(44,t=>{const f=q=>Math.sign(q)*abs(q)**.57;return flank(x0+.117*f(cos(tau*t)),y0+.078*f(sin(tau*t)),s,.003)}),.003)
  }
  if(pickup)seams.push([tail-.06,tail-.06]);
  if(!singleDoor&&!coupe&&!cooper&&!((signature||doubleCab)&&pickup))seams.push([axles[1]+(sliding?.273:.125),axles[1]+cut+.047]);
  for(const [top,bot] of seams){
   const curve=seq(24,t=>{
    const x=mix(top,bot,smooth(t*1.3)),y=mix(belt(x)-.059,floor+.048,t);
    return flank(x,max(y,sill(x)+.006),s,.001)
   });stroke('dark',curve,.0031)
  }
  for(const x of ((signature||doubleCab)&&pickup?[bp+.174,tail+.313]:sliding?[bp+.174,bp-.147]:singleDoor||coupe||cooper||base==='clio-4'||fid==='JUKE'||fid==='GIU'?[bp+.183]:touring&&opel?[bp+.169,bp-.162]:[bp+.183,axles[1]+.432])){
   const y=max(sill(x)+.046,belt(x)-.173),z=s*skin(x,y);
   ell('iron',x,y,z,.082,.022,.008);
   ell('paint',x,y+.006,z+s*.007,.092,.017,.021);
   stroke(mb||tall&&bm?'chrome':'paint',seq(5,u=>[x-.072+.144*u,y+.012,s*(abs(z)+.024-.01*(u*2-1)**2)]),.004)
  }
  const sillA=axles[1]+cut+.012,sillB=axles[0]-cut-.012;
  const rocker=t=>floor+.078+(mb?.114:seat?.076:bm?.042:.019)*(1-t)**2;
  patch(sport?'iron':'paint',24,4,(t,v)=>flank(mix(sillA,sillB,t),mix(floor+.018,rocker(t),v),s,.005+.022*sin(PI*v)));
  stroke(mb||tall?'chrome':'iron',seq(18,t=>flank(mix(sillA,sillB,t),floor+.035,s,.024)),.005);
  if(van&&!sliding)stroke('dark',seq(14,t=>flank(mix(-L+.358,bp-.123,t),belt(0)-.206,s,.005)),.014)
  if(offroad){
   stroke('dark',seq(18,t=>flank(mix(-L+.198,L-.214,t),front-.262,s,.019)),.026);
   for(const a of axles)patch(jeep?'iron':'paint',32,5,(u,v)=>{
    const x=a+(cut+.04)*cos(PI*u);
    return flank(x,R+(cut+.04)*(sin(PI*u)**.52),s,.012+.08*v)
   });
   if(mb){
    stroke('metal',seq(12,t=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+.013,s,.064)),.041);
    ell('lamp',axles[0]+.313,front-.069,s*(W-.163),.088,.055,.061)
   }else for(const x of [bp+.077,cowl-.21])for(const y of [floor+.23,front-.358])ell('iron',...flank(x,y,s,.013),.049,.024,.021)
  }
  if(mid&&audi&&!r8){
   patch('iron',9,9,(u,v)=>flank(axles[1]+cut+.094+.186*u-.108*v,mix(floor+.079,back-.032,v),s,.011))
  }
  if(sport){
   const a=axles[1]+cut,b=axles[0]-cut;
   patch('iron',22,4,(t,v)=>flank(mix(a,b,t),floor+.013+(.063+.042*abs(2*t-1)**5)*v,s,.018+.022*(1-v)));
   stroke('metal',seq(18,t=>flank(mix(a,b,t),floor+.037,s,.044)),.005);
   if(mcar){
    const vent=(u,v)=>flank(b-.017-.179*u,front-.094-.053*v*(1-u*.67),s,.012);
    patch('black',8,6,vent);stroke('metal',seq(10,t=>vent(t,.226)),.007)
   }
  }
  if(!series13&&((mas&&!coach)||mid||label==='Porsche Boxster'||label==='Porsche Cayman')){
   const x0=mas?axles[0]-cut-.111:axles[1]+cut+.122;
   if(mas)for(let i=0;i<3;i++)ell('black',...flank(x0-i*.085,front-.168,s,.005),.033,.022,.011);
   else{
    const scoop=(u,v)=>{
     const x=x0+.175*u-.042-.071*(1-v);
     return flank(x,max(sill(x)+.03,floor+.116+v*.379*(1-.68*u)),s,.022)
    };
    patch('black',11,9,scoop);
    for(const i of [0,1])stroke('rim',seq(12,t=>scoop(t,i)),.01)
   }
  }
  if(land||mini||van){
   const z=s*(W-.009);
   if(land&&!evo&&!fleet)for(let k=0;k<3;k++){
    const x=axles[0]-.553-k*.044;
    stroke('iron',seq(7,t=>flank(x,.725+.322*t,s,.006)),.014)
   }
   if(mini&&!coach)ell('chrome',axles[0]-.351,belt(axles[0])-.18,z,.071,.019,.012);
   if(van&&!sliding)stroke('dark',seq(12,t=>flank(axles[1]-.34,mix(floor+.08,back-.089,t),s,.004)),.006)
  }
  if((cla||bm&&base&&!tall&&!(coach&&hatch)||x6e||cla2||ref?.collection&&alfa&&sport||x6||tt8||x4||signature&&sport&&(jag||sl||bent))&&s===1){
   const lip=(u,t)=>{const z=(2*u-1)*.796,x=nose(-1,abs(z))+.174-.095*t;
    const rise=(cla?.027:.014)*(1-z**4)*t*t;
    return [x,crown(x,abs(z))-.013+rise,z*skin(x,deck(x))]};
   patch('paint',36,6,lip);
   patch('paint',36,3,(u,v)=>{const p=lip(u,1);p[1]-=.056*v;return p});stroke('paint',seq(36,t=>lip(t,1)),.007)
  }
  // Body-colour mirror shell with a black lower casting and indicator.
  const mx=cowl-.263,my=belt(mx)+.089;
  stroke('dark',[[mx+.049,my-.115,s*(W-.16)],[mx,my-.042,s*W],[mx-.03,my,s*(W+.037)]],.033);
  ell('dark',mx,my,s*(W+.049),.091,.066,.136);
  ell((series14||apex)&&audi?(ref.trim==='plus'?'iron':'metal'):mini||land||roofBlack?'black':'paint',mx+.009,my+.019,s*(W+.049),.089,.061,.137);
  ell('glass',mx-.057,my+.002,s*(W+.049),.026,.05,.106);
  stroke('led',seq(8,t=>[mx+.096-.058*t*t,my+.007,s*(W+.05+.126*t)]),.004);
  stroke('dark',seq(31,t=>{
   const z=ref?mix(.785,ref.sections[5],t):.555+.242*(1-t),u=(cowl-.039-nose(-1,z))/(nose(1,z)-nose(-1,z));
   const p=cap(mix(u,1,t),s*z);p[1]+=.001;return p
  }),.0024)
 }
 // Greenhouse, swept pillars and separate glazing, crowned along both axes.
 const archRoof=beetle||label?.startsWith('Porsche 911')||mid||label?.startsWith('Audi TT');
 // Different sill, roof crown, header rake and quarter glass for each generation.
 // Rear corner width at sill and at waist, crown, belt rise, front / rear glass sweep.
 const form={
  'vsp-723':[.159,.054,.064,.023,.042,.063],'vsp-378':[.105,.037,.087,.048,.045,.086],
  'a4-b8':[.137,.045,.054,.008,.036,.052],'a4-b9':[.124,.033,.048,.011,.036,.048],
  'a6-c7':[.144,.049,.067,.017,.041,.065],'a6-c8':[.108,.026,.057,.021,.036,.049],
  'a3-8v':[.125,.078,.033,.018,.037,.029],'a5-8t':[.126,.04,.077,.034,.045,.069],
  'c-w205':[.148,.051,.081,.037,.049,.079],'e-w213':[.125,.043,.074,.026,.05,.074],
  'a-w176':[.244,.151,.049,.072,.054,.04],'1-f20':[.173,.069,.049,.034,.045,.044],
  'leon-5f':[.204,.118,.043,.063,.042,.04],'focus-3':[.225,.125,.061,.063,.056,.043],
  'golf6':[.131,.109,.032,.011,.034,.023],'golf8':[.133,.118,.034,.023,.036,.026],
  'x5-g05':[.108,.057,.024,.016,.036,.025],'x5-e70':[.104,.056,.032,.009,.039,.028]
 }[key]||[smart?.18:mini||square?.05:bm?.162:hatch?.169:low?.13:.119,
  smart?.139:mini||square?.025:tall||estate?.047:hatch?.084:low?.052:.044,
  archRoof?.102:square?.013:tall&&!fast||estate?.028:low||mb?.068:.05,
  square?.004:coupe?.042:hatch?.033:.014,square?.028:.043,square?.022:low?.073:.047];
 const [heel,kink,drop,rise,rake,fall]=ref?[ref.quarter[0],ref.quarter[1],ref.quarter[2],ref.quarter[4],ref.quarter[3],form[5]]:form;
 const along=x=>(x-(rh+fh)/2)/((fh-rh)*.5);
 const roofH=x=>h-drop*along(x)**2;
 const topW=x=>roof-(square?.016:.044)*along(x)**2;
 const lid=(x,z)=>[x,roofH(x)-.033*z*z-.019*z**8,z*topW(x)];
 // Hermite blend into the roof. Both glazing and the outer pillars use the same boundary.
 function pane(dir,z,v){
  const base=dir===1?cowl:tail,end=dir===1?fh:rh;
  const x=base-dir*.093*z*z;
  const lower=[x,crown(x,.90*abs(z)),z*(W-.109)];
  const p=blend(lower,lid(end,z),v),bow=sin(PI*v);
  p[1]+=(dir>0?rake:fall)*bow+.021*v*v*bow;
  p[0]+=dir*(.035*bow+.029*v*v*bow);
  p[2]+=z*.033*bow;
  return p
 }
 if(catalogue){
  const {tag,face,trim,mc}=ref;
  const point=(u,z,d=.01)=>{
   const x=mix(cowl,L,u),p=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);
   p[1]+=d;return p
  };
  if(face==='supra'){
   // Twin roof crowns above the seats and a raised trailing edge on the hatch.
   for(const s of [-1,1])patch('paint',24,18,(u,v)=>{
    const p=lid(mix(rh,fh,u),v*s);p[1]+=.049*sin(u*PI)*sin(v*PI)**1.5;return p
   });
   patch('paint',32,10,(u,v)=>{const z=(2*u-1)*.84,p=cap(.083-.072*v,z);p[1]+=.09*v*v*(1-z*z);return p})
  }
  if(tag==='EVO'||tag==='FOCUS'&&sport||ref.gt||tag==='MPS'){
   for(const s of [-1,1]){
    const pos=tag==='EVO'?.023:mc?.395:.284;
    const vent=(u,v,d=.011)=>point(.162+v*(mc?.403:.281),s*(pos+.086*v+u*(tag==='EVO'?.283:.134)*(1-.421*v)),d);
    patch('iron',10,12,(u,v)=>vent(u,v));
    if(!mc)for(let j=1;j<5;j++)stroke('rim',seq(10,t=>vent(t,j/5,.018)),.007)
   }
  }
  if(trim==='speciale'||trim==='tdf'||tag==='WRC'){
   for(const s of [-1,1])patch(tag==='WRC'?'blue':'iron',6,30,(u,v)=>point(.068+.833*v,s*(.031+.086*u),.009))
  }
  if(tag==='600LT'){
   for(const s of [-1,1]){
    const tube=(u,v,d)=>{const x=-L+.212+.089*cos(tau*u)*v,z=s*(.176+.082*sin(tau*u)*v);
     const p=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);p[1]+=d;return p};
    patch('black',24,3,(u,v)=>tube(u,v,.024));
    patch('metal',24,3,(u,v)=>tube(u,.88+.12*v,.025+.016*sin(v*PI)))
   }
  }
 }
 if(clubsport&&(ref.gt||fid==='M3E92'||fid==='M3G80'||fid==='M4G82'||fid==='M5G90')){
  const top=(u,z,d=.009)=>{
   const x=mix(cowl,L,u),point=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);
   point[1]+=d;return point
  };
  if(ref.trim==='rs'||ref.weissach){
   for(const s of [-1,1])patch('iron',13,26,(u,v)=>top(.062+.878*v,s*((ref.weissach?.079:0)+u*(.413-.082*v)),.008))
  }
  for(const s of [-1,1]){
   if(ref.weissach){
    const duct=(u,v)=>top(.291+.291*v,s*(.168+.058*v+(u-.5)*(.145-.112*v)),.017);
    patch('black',9,16,duct);
    stroke('rim',seq(10,t=>duct(t,.012)),.009);
    for(let i=0;i<5;i++)stroke('iron',seq(9,t=>top(.222+i*.046+.02*t,s*(.679+.138*t),.013)),.014)
   }else if(fid==='M3E92'){
    patch('black',12,6,(u,v)=>top(.238+.112*v,s*(.323+.099*u),.011));
    for(let j=1;j<=3;j++)stroke('rim',seq(8,t=>top(.24+j*.026,s*(.323+.099*t),.017)),.005)
   }else if(!ref.gt){
    stroke('paint',seq(33,t=>top(.07+.829*t,s*(.202+.195*t),.006+.012*sin(PI*t))),.012)
   }
  }
 }
 if(apex&&(i8||ref.gt)){
  const hoodPoint=(u,v,d)=>{
   const z=(u*2-1)*(i8?.227+.101*v:.25-.107*v);
   const x=i8?mix(cowl+.164,L-.397,v):mix(cowl+.097,L-.111,v);
   const pt=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);pt[1]+=d;return pt
  };
  if(i8){
   patch('black',24,23,(u,v)=>hoodPoint(u,v,.009));
   stroke('rim',seq(25,u=>hoodPoint(u,.532,.018)),.016);
   for(const s of [-1,1]){
    const sail=(u,v)=>{
     const p=pane(-1,s*(.83+.164*v),1-u);
     p[1]+=.008+.047*sin(u*PI)*v;p[2]+=s*(.109*sin(u*PI)+.021*u)*v;return p
    };
    patch('paint',25,10,sail);
    stroke('blue',seq(29,t=>sail(t,.985)),.008)
   }
  }else if(ref.trim==='rs40'){
   for(const sign of [-1,1])patch('iron',6,32,(u,v)=>hoodPoint(.5+sign*(.131+.079*u),v,.007))
  }
 }
 if(cs||fid==='X150'&&sport||fid==='LEV'&&sport){
  for(const s of [-1,1]){
   const vent=(u,v,d=.009)=>{
    const x=mix(cowl,L,.248+.296*v),z=s*(.308+.081*v+(.182-.089*v)*u);
    const p=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);p[1]+=d;return p
   };
   patch('black',9,14,(u,v)=>vent(u,v));
   for(let j=1;j<6;j++)stroke('rim',seq(9,t=>vent(t,j/6,.016)),.006)
  }
 }
 if(fid==='STINGER'||fid==='AMGGT'||fid==='SL'){
  for(const s of [-1,1]){
   const vent=(u,v,d=.009)=>{
    const x=mix(cowl+.286,L-.423,.13+.38*v),z=s*(.362+.126*u+.094*v);
    const p=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);p[1]+=d;return p
   };
   patch('iron',8,12,(u,v)=>vent(u,v));
   for(let j=1;j<=6;j++)stroke('rim',seq(9,t=>vent(t,j/7,.014)),.006)
  }
 }
 if(sport){
  if(wing||gtr){
   const wingY=back+(catalogue?(ref.tag==='600LT'?.116:.201):ref?.weissach?.257:ttRS?.114:apex&&fid==='987'?.109:apex&&ref.gt?(ref.trim?.228:.158):gtr?.139:r8?.106:aventador?.228:.201);
   for(const s of [-1,1]){
    patch('black',6,3,(u,v)=>[mix(-L+.184,-L+.279,u)-v*.102,mix(back-.045,wingY,v),s*.454]);
    patch('iron',5,4,(u,v)=>[-L-.056+.296*u,wingY-.048+v*.097,s*W*.906])
   }
   patch('black',36,10,(u,v)=>[-L-.041+.247*v,wingY+.043*(1-v)**3+.012*(2*u-1)**2,(2*u-1)*W*.91]);
   stroke('rim',seq(32,t=>[-L-.041,wingY+.043+.012*(2*t-1)**2,(2*t-1)*W*.91]),.012)
  }else if(!p997&&!hatch&&!(touring&&(bm||mb))&&!(dynamic&&bm)&&!(signature&&(x4||jag||sl||bent))&&!(coach&&(bm||cla2))){
   const lip=(u,v)=>{const z=.872*(2*u-1),x=nose(-1,abs(z))+.107-.091*v;return [x,crown(x,abs(z))+.004+.033*v*v,z*W]};
   patch('black',34,6,lip);
   stroke('iron',seq(32,t=>lip(t,1)),.009)
  }
  for(const d of [-1,1])patch('iron',44,5,(u,v)=>F(d,(2*u-1)*.953,.014+v*.063,.044-.027*v));
  for(let i=-2;i<=2;i++)if(!apex||!porsche||i)patch('black',3,4,(u,v)=>F(-1,i*.164+.028*u,v*.149,.066-.032*v))
 }
 if(fid==='D4'){
  // Raised rear roof and twin roof rails.
  const raised=(t,z)=>{
   const x=mix(rh+.04,bp+.17,t),p=lid(x,z);
   p[1]+=.092*(1-smooth((t-.823)/.173))*(1-smooth((abs(z)-.859)/.14));return p
  };
  patch('paint',34,30,(u,v)=>raised(u,v*2-1));
  patch('paint',32,3,(u,v)=>blend(lid(rh+.04,2*u-1),raised(0,2*u-1),v));
  for(let s of [-1,1])stroke('iron',seq(27,t=>{const p=raised(t,s*.801);p[1]+=.026;return p}),.019)
 }
 if(offroad){
  const y=back-.043;
  ell('black',-L-.068,y,0,.159,R*1.04,R*1.04);
  ell(jeep?'iron':'paint',-L-.116,y,0,.139,R*.945,R*.945);
  stroke('metal',seq(44,t=>[-L-.163,y+R*.945*sin(tau*t),R*.945*cos(tau*t)]),.018)
 }
 if(series13&&offroad){
  const y=back-.043;
  if(jeep){
   stroke('rim',seq(49,t=>[-L-.239,y+.202*sin(tau*t),.202*cos(tau*t)]),.024);
   for(let j=0;j<5;j++)stroke('metal',[[-L-.265,y,0],[-L-.248,y+.189*sin(tau*j/5),.189*cos(tau*j/5)]],.027)
  }else{
   const point=a=>[-L-.261,y+.114*cos(a),.114*sin(a)];
   stroke('metal',seq(32,t=>point(t*tau)),.011);
   for(let j=0;j<3;j++)stroke('chrome',[[-L-.263,y,0],point(tau*j/3)],.012)
  }
 }
 if(pickup){
  if(catalogue&&ref.bed&&(ref.index||ref.tag==='T9')||signature||doubleCab&&ref.trim==='350'){
   for(const s of [-1,1]){
    const rail=t=>[tail-.109-.313*t-.113*t**3,back+.034+.396*Math.sin(t*PI),s*(.771-.041*Math.sin(t*PI))];
    stroke('metal',seq(28,rail),.035);
    if(s===1){const top=rail(.5);stroke('metal',seq(20,t=>[top[0],top[1]+.016*sin(t*PI),top[2]*(2*t-1)]),.034)}
    stroke('iron',[rail(.61),[-L+.311,back+.033,s*.766]],.022);
    stroke('iron',seq(24,t=>[mix(tail-.103,-L+.151,t),back+.028,s*.802]),.022)
   }
  }
  // Lined cargo bed, tailgate seam and side rails behind the double cab.
  const bed=(u,v,d=0)=>{const x=mix(-L+.088,tail-.05,u),z=.864*(v*2-1);return [x,crown(x,abs(z))+.012+d,z*W]};
  patch('dark',22,28,(u,v)=>bed(u,v));
  for(let i=1;i<17;i++)stroke('iron',seq(16,u=>bed(u,i/17,.006)),.009);
  for(const s of [0,1]){
   stroke('paint',seq(20,u=>bed(u,s,.024)),.035);
   stroke('paint',seq(22,v=>bed(s,v,.023)),.036)
  }
 }
 if(spare){
  const y=back-.162;
  ell('black',-L-.056,y,0,.172,R,R);
  ell(fid==='KJ'?'iron':'paint',-L-.101,y,0,.141,R*.913,R*.913);
  stroke('rim',seq(40,t=>[-L-.177,y+R*.764*sin(t*tau),R*.764*cos(t*tau)]),.009);
  if(fid==='KJ')for(let j=0;j<5;j++)ell('metal',-L-.235,y+.087*sin(tau*j/5),.087*cos(tau*j/5),.009,.013,.013)
 }
 if(pajero){
  // The spare sits outside the rear crossmember. Shape the pressed cover and recessed centre separately.
  const disc=(u,r,d)=>[-L-.181-d,back-.16+r*sin(tau*u),r*cos(tau*u)];
  patch('iron',48,6,(u,v)=>disc(u,.39,.066-.28*v));
  patch('paint',48,12,(u,v)=>disc(u,.389*v,.066+.042*(1-v**4)));
  stroke('chrome',seq(50,t=>disc(t,.358,.092)),.013);
  patch('paint',26,5,(u,v)=>[-L-.313+.029*(2*u-1)**4,back-.287+.258*v,(2*u-1)*.434]);
  stroke('iron',seq(28,t=>[-L-.319+.029*(2*t-1)**4,back-.032,(2*t-1)*.435]),.019);
  for(const z of [-.314,.314])ell('led',-L-.306,back-.151,z,.01,.021,.022);
  patch('plate',1,1,(u,v)=>[-L-.32,back-.16+.11*(v-.5),(u-.5)*.51]);
 }
 if(p997){
  // Air slots follow the curved engine cover between the glass and the spoiler.
  if(p992){
   for(let j=-9;j<=9;j++){
    const z=j*.053;
    stroke(Math.abs(j)<2?'red':'iron',seq(9,t=>{
     const x=tail-.047-.185*t+.048*z*z;
     const a=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);a[1]+=.011;return a
    }),.009)
   }
  }else for(let i=0;i<6;i++)stroke('iron',seq(26,t=>{
   const z=.874*(t-.5),x=tail-.031-.034*i+.026*(2*t-1)**2;
   const a=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);a[1]+=.008;return a
  }),.009);
  if(ref.trim.startsWith('targa')){
   const glass=(u,v)=>{const a=lid(mix(rh+.012,fh-.081,u),.893*(2*v-1));a[1]+=.008;return a};
   patch('glass',26,22,glass);
   for(const v of [0,1])stroke('metal',seq(32,t=>glass(t,v)),.012);
   stroke('dark',seq(24,t=>glass(.473,t)),.009)
  }
  if(turbo997){
   for(const s of [-1,1])patch('iron',4,6,(u,v)=>[-L+.139+.113*u-.076*v,back-.032+.156*v,s*.387]);
   const aero=(u,v)=>[-L+.24-.263*v,back+.118+.022*(2*u-1)**2+.03*v**3,(2*u-1)*W*.811];
   patch('paint',36,9,aero);stroke('dark',seq(33,t=>aero(t,1)),.015)
  }
 }
 if(newBody&&mini&&ref.trim&&ref.trim!=='sd'){
  const point=(u,v)=>{const z=(u-.5)*.546,x=cowl+.255+.126*v;
   const a=cap((x-nose(-1,abs(z)))/(nose(1,abs(z))-nose(-1,abs(z))),z);a[1]+=.059*v*(1-.9*(2*u-1)**4)+.003;return a};
  patch('paint',23,6,point);
  patch('black',24,4,(u,v)=>{const p=point(u,1);p[1]-=.052*v;p[0]+=.01;return p});
  stroke('rim',seq(25,t=>point(t,1)),.006)
 }
 if(coach&&mini&&ref.trim.startsWith('jcw')){
  for(const s of [-1,1])patch('red',22,4,(t,u)=>{const p=lid(mix(rh,fh,t),s*(.298+.164*u));p[1]+=.005;return p})
 }
 if(sl||slk||hardtop){
  for(const x of [rh+.12,fh-.088])stroke('iron',seq(29,t=>{const p=lid(x,2*t-1);p[1]+=.003;return p}),.005);
  patch('glass',18,12,(u,v)=>{const p=lid(mix(rh+.139,fh-.105,u),.823*(2*v-1));p[1]+=.006;return p})
 }
 if(boxster){
  // Open cockpit with upholstered deck edge, hoops and a wind deflector.
  for(const s of [-1,1]){
   const arc=(t,d)=>[tail+.277-.039*sin(PI*t),back+.016+.237*sin(PI*t)**.63,s*(.395+.183*cos(PI*t)+d)];
   stroke('trim',seq(32,t=>arc(t,0)),.033);stroke('metal',seq(32,t=>arc(t,.029)),.012);
   stroke('trim',seq(24,t=>[mix(tail+.051,cowl-.094,t),belt(mix(tail+.051,cowl-.094,t))+.004,s*(W-.102+.05*sin(PI*t))]),.034);
   const fair=(u,v)=>[tail-.697+.789*u,back+.013+(openM?.044:.084)*u*sin(v*PI),s*(.164+.473*v)];
   patch('paint',18,12,fair);patch('trim',14,3,(u,v)=>blend(fair(1,u),[tail+.167,back-.017,s*(.164+.473*u)],v))
  }
  patch('pane',17,5,(u,v)=>[tail+.239,back+.205*v,.401*(u-.5)]);
  stroke('trim',seq(25,t=>lid(fh,t*2-1)),.021)
 }else patch(roadster||mini||land||roofBlack||fid==='M4'||fid==='JK'?'black':'paint',32,24,(t,u)=>lid(mix(rh,fh,t),2*u-1));
 for(const dir of [-1,1]){
  if(boxster&&dir<0)continue;
  const screen=(z,v,d=0)=>{let p=pane(dir,z,v);p[1]+=d;p[0]+=dir*d;return p};
  const frame=roadster||mini||land||xj&&dir<0?'dark':'paint';
  const span=v=>fid==='G29'&&dir<0?.751-.052*v:.93+.043*sin(PI*v)-.043*(1-smooth(v/.14))-.031*smooth((v-.83)/.17);
  for(const s of [-1,1]){
   patch(frame,4,19,(u,v)=>screen(s*mix(span(v),1,u),v));
   stroke('dark',seq(24,v=>screen(s*span(v),v,.002)),.012)
  }
  for(const v of [0,.961])patch(frame,34,2,(u,t)=>screen((2*u-1)*span(v+t*.039),v+t*.039));
  if(fid==='G29'&&dir<0){
   patch('trim',34,19,(t,v)=>screen((2*t-1)*span(v),v));
   patch('pane',30,14,(t,v)=>screen((2*t-1)*span(.158+.582*v),.158+.582*v,.009));
   for(const v of [.158,.74])stroke('iron',seq(26,t=>screen((2*t-1)*span(v),v,.013)),.009)
  }else patch(cargo&&dir<0?'paint':'pane',34,19,(t,v)=>screen((2*t-1)*span(v),v));
  for(let v of [.043,.958])stroke('dark',seq(30,t=>screen((2*t-1)*span(v),v,.003)),.012);
  if(cargo&&dir<0){
   for(const s of [-1,1]){
    for(const v of [.14,.839])stroke('rim',seq(19,t=>screen(s*(.087+.747*t),v,.009)),.005);
    for(const z of [.087,.834])stroke('rim',seq(19,t=>screen(s*z,.14+.699*t,.009)),.005)
   }
  }
  if(dir<0&&(cargo||fid==='KANGOO'))stroke('black',seq(23,t=>screen(0,t,.016)),.033);
  if(dir<0&&club)stroke('black',seq(18,t=>screen(0,t,.016)),.021);
  if(dir<0&&coach&&mini&&ref.trim==='jcw306')stroke('red',seq(20,t=>screen(.78*(t*2-1),.946,.013)),.009);
  if(dir>0)for(let k=0;k<2;k++){
   stroke('black',seq(14,t=>screen(-.83+k*.79+t*.77,.079+.028*t+.023*k,.008)),.009);
   stroke('dark',seq(7,t=>screen(-.21+k*.7-.29*t,.032+.064*t,.009)),.008)
  }
  if(mid&&(!apex||catalogue&&ref.face==='wedge')&&dir<0){
   for(let j=0;j<5;j++)stroke('iron',seq(16,t=>screen((2*t-1)*.92,.1+.152*j,.012)),.021)
  }
  if(dir<0&&p997){
   // The original generic flap sits above the tapered rear deck.
   if(!turbo997)stroke('paint',seq(34,t=>{const z=(t-.5)*1.48;
    const a=cap(.027,z);a[1]+=.009;return a}),.009)
  }else if(dir<0&&porsche&&!tall){
   patch('paint',24,6,(t,v)=>[-L+.139-.135*v,back+.002+.022*v-.028*(2*t-1)**2,(2*t-1)*W*.83])
  }
  if(dir<0&&signature&&beetle){
   if(sport)patch('iron',31,4,(u,v)=>{const z=1.46*(u-.5),p=pane(-1,z,.183);p[0]-=.166*v;p[1]+=.019*v;return p});
   stroke('dark',seq(12,t=>screen(-.08+.54*t,.119+.045*t,.013)),.012)
  }else if(dir<0&&ref&&(hatch||coupeGT)){
   if(gp){
    for(const s of [-1,1]){
     patch('iron',7,3,(u,v)=>[rh-.257+.215*u,h-.067+.122*v,s*(.555+.036*u)]);
     patch('iron',7,5,(u,v)=>[rh-.341+.249*u+.048*v,h-.058+.132*v,s*(.659+.057*v)]);
     stroke('red',seq(9,t=>[rh-.301+.208*t,h+.064-.019*t,s*.721]),.012)
    }
    patch('black',23,6,(t,v)=>[rh-.323+.206*v,h+.049-.025*v+.018*(2*t-1)**2,(2*t-1)*.715])
   }
   // Anchor the roof spoiler on the header instead of hovering above the windscreen.
   const lip=(u,v)=>{
    const z=2*u-1,p=lid(rh,z);
    return [rh+.084-(ref.lip??(seat?.281:.254))*v,p[1]+.002+(ref.lip?.011:.027)*sin(v*PI*.75),p[2]*(1+.035*v)]
   };
   patch('paint',28,6,lip);
   patch('dark',28,4,(u,v)=>{const a=lip(u,1);a[1]-=.021*v;return a});
   patch('black',28,4,(u,v)=>{const a=lip(u,v);a[1]-=.021;return a});
   stroke('red',seq(12,t=>{const p=lip(.325+.35*t,1);p[1]-=.009;p[0]-=.004;return p}),.008);
   if(club)for(const s of [-1,1])stroke('dark',seq(14,t=>screen(s*(.19+.511*t),.148+.053*t,.014)),.011);
   else if(!cargo)stroke('dark',seq(12,t=>screen(-.08+.54*t,.152+.058*t,.013)),.012)
  }else if(dir<0&&hatch&&!offroad){
   patch(mini||land?'dark':'paint',22,8,(t,v)=>[rh-.173*v+.039,(h-.044)-.04*(2*t-1)**2+.03*sin(PI*v*.77),(2*t-1)*roof]);
   stroke('red',[[rh-.13,h-.028,-.208],[rh-.13,h-.028,.208]],.012);
   stroke('dark',seq(12,t=>screen(-.08+.54*t,.152+.058*t,.013)),.012)
  }
 }
 for(const s of [-1,1]){
  if(boxster){
   const foot=pane(1,s,0);
   stroke('trim',seq(16,t=>pane(1,s,t)),.019);
   patch('pane',8,8,(u,v)=>blend([mix(foot[0],.372,u),front-.01,foot[2]],pane(1,s,.39*u),v));
   continue
  }
  const cabin=(u,v,d=0)=>{
   const p=mix(tail+.093,cowl-.093,u),q=mix(rh,fh,u);
   const a=pane(-1,1,v),b=pane(1,1,v);
   const x=mix(a[0],b[0],u);
   const bow=sin(PI*v),cross=sin(PI*u);
   const y=mix(crown(p,.90),roofH(q)-.052,v)+(mix(fall,rake,u)+.021*v*v)*bow;
   const z=mix(W-.109+.047*cross,topW(q),v)+.033*bow;
   return [x,y,s*(z+d)]
  };
  for(const [x] of [[bp],[cowl-.149],...(!singleDoor&&!coupe&&!cooper&&!((signature||doubleCab)&&pickup)?[[axles[1]+.125]]:[])]){
   const u=clamp((x-tail-.093)/(cowl-tail-.186));
   const sill=cabin(u,0,.002);
   stroke('dark',[flank(x,belt(x)-.059,s,.003),flank(x,edge(x,1),s,.002),sill,cabin(u,.05,.002)],.003)
  }
  const border=smart?'metal':roadster||mini||land||roofBlack&&!bm?'black':'paint';
  const left=v=>swept||tt8||x6||xj||x4||x6e||cla2||coach&&mas||signature&&(jag||bent||beetle)?heel-.053*sin(v*PI)+ref.quarter[5]*v**3:
   (ref?.collection||touring&&!sk||dynamic&&!sk)&&shape==='lift'?heel-.034*sin(v*PI)+ref.quarter[5]*v**3:
   (ref?.collection||touring||dynamic||signature||coach)&&bm?heel-(heel-kink)*smooth(v/.33)+ref.quarter[5]*v**5:
   glc&&fast?.199-.129*v+.045*v**5:
   trimBody?heel-(heel-kink)*Math.sin(v*Math.PI*.71)+ref.quarter[5]*v**6:
   cla?heel-.088*v+.085*v**3:ref?kink+(heel-kink)*(1-smooth(v/(bm?.236:seat?.363:mb?.62:.5)))+
   ref.quarter[5]*(1-sqrt(1-v**(bm?3:seat?6:4)))+(key==='a4-b8'?.042*v:0):kink+(heel-kink)*(1-smooth(v/(bm?.29:.56)))+(square?.024:hatch?.052:.065)*(1-sqrt(1-v**4));
  const right=v=>.96-.015*(1-smooth(v/.14))-.043*(1-sqrt(1-v**6));
  const rail=u=>(fid==='ROOM'?.039+.153*smooth((u-.51)/.058):ref?.056:.036)+rise*(1-u)**3+(touring&&opel?.077*smooth((u-.35)/.1):0);
  const head=u=>.921-(swept||tt8||x6||x4||x6e||cla2||coach&&mas||beetle&&signature?.137*(1-u)**5:0)-((ref?.collection||touring&&!sk||dynamic&&!sk)&&shape==='lift'?.113*(1-u)**5:0)-(square?.01:.018)*(2*u-1)**6;
  function windowAt(u,v,d=.003){
   return cabin(mix(left(v),right(v),u),mix(rail(u),head(u),v),d)
  }
  // Real apertures instead of a second opaque body panel behind the glass.
  for(const k of [0,1]){
   patch(border,7,18,(u,v)=>cabin(mix(k,k?right(v):left(v),u),mix(rail(k),head(k),v)));
   patch(border,40,5,(u,v)=>cabin(mix(left(k),right(k),u),mix(k,k?head(u):rail(u),v)));
   for(const a of [0,1])patch(border,4,3,(u,v)=>cabin(mix(a,a?right(k):left(k),u),mix(k,k?head(a):rail(a),v)));
   const m=apex&&fid==='G09'?(ref.trim?'ruby':'bronze'):(audi||bm||mb||v40||insignia||vw&&!hatch)&&!sport?'chrome':'iron';
   stroke('black',seq(32,u=>windowAt(u,k,.004)),.015);
   stroke(m,seq(32,u=>windowAt(u,k,.013)),.007);
   stroke(m,seq(19,v=>windowAt(k,v,.006)),.009)
  }
  patch('pane',44,19,(u,v)=>windowAt(u,v,0));
  patch('paint',44,4,(u,v)=>{let p=cabin(u,0);return blend(flank(p[0],edge(p[0],1),s),p,v)});
  const pillars=clk||sl||slk||hardtop||fid==='CL'||fid==='G29'||signature&&bent?[]:[[bp,f22?.086:f32?.071:coupe?.045:.107,'black']];
  if(base==='ml-w166'||fid==='GLE'){
   const quarter=(t,v)=>{
    const x=mix(-1.572,-1.213,v)+.179*t;
    const a=windowAt(0,v),b=windowAt(1,v);
    return windowAt(clamp((x-a[0])/(b[0]-a[0])),v,.017)
   };
   patch('paint',5,17,quarter);
   for(const t of [0,1])stroke('iron',seq(18,v=>quarter(t,v)),.008)
  }else if(touran||x7g)pillars.push([axles[1]+.263,.092,'black']);
  else if((signature||doubleCab)&&pickup)pillars.push([tail+.341,.028,'black']);
  else if(sliding)pillars.push([axles[1]+.273,t6?.113:.078,multi?'black':'paint']);
  else if(fid==='ROOM')pillars.push([axles[1]+.171,.044,'black']);
  else if(!singleDoor&&!coupe&&!cooper&&!(ref&&(bm&&(!tall||x6||x4||x6e||x2f)||seat||key==='a-w176')))pillars.push([axles[1]+(tall||estate||van?.36:.249),tall||estate||van?.077:.019,'black']);
  for(const [x,w,mat] of pillars){
   const panel=(t,v)=>{
    let a=windowAt(0,v),b=windowAt(1,v);
    return windowAt(clamp((x+(t-.5)*w+v*(x===bp?-.05:.12)-a[0])/(b[0]-a[0])),v,.014)
   };
   patch(mat,3,16,panel)
  }
  if(catalogue){
   if(ref.rear==='pillar'){
    const rise=volvo?.918:cad?.789:.633;
    const fin=(u,v,d=.018)=>cabin(.006+u*.047,.016+v*rise,d);
    patch('ruby',7,18,(u,v)=>fin(u,v));
    stroke('red',seq(22,t=>fin(.46,t,.026)),.011);
    const bridge=(u,v)=>{const p=blend(F(-1,s*(.805+.104*u),.871,.023),fin(u,0),v);
     p[0]-=.032*sin(PI*v);p[1]+=.044*sin(PI*v);p[2]+=s*.039*sin(PI*v);return p};
    patch('ruby',6,10,bridge);stroke('red',seq(11,t=>bridge(.45,t)),.009)
   }
   if(smart||ref.kit==='black'||ref.tag==='SOUL'){
    const fin=(u,v)=>cabin(.004+u*(left(v)-.005),.194+.229*v+.116*u,.015);
    patch(smart?'metal':'black',12,7,fin)
   }
   if(ref.face==='sls'||ref.face==='inf'||ref.tag==='Q60'){
    stroke('metal',seq(24,t=>windowAt(0,t,.016)),.009)
   }
  }
  if(series14){
   if(fid==='GIU'){
    patch('black',7,12,(u,v)=>windowAt(.027+.066*u,.328+.473*v,.026));
    stroke('rim',[windowAt(.062,.381,.033),windowAt(.061,.739,.033)],.011)
   }
   if(fid==='AT2'||fid==='TCROSS'||fid==='J7'||fid==='F7'){
    const fin=(u,v)=>cabin(.004+u*(left(v)-.005),.194+.229*v+.116*u,.015);
    patch(roofBlack?'black':'paint',12,7,fin);
    if(!bm)stroke('metal',seq(15,t=>fin(t,.037)),.005)
   }
   if(fid==='G70'||fid==='G15'||fid==='M6'||fid==='E63'){
    stroke('metal',seq(22,t=>windowAt(0,t,.016)),.008)
   }
   if(fid==='H9'||fid==='PRADO'||fid==='COMMAND'){
    const corner=(u,v)=>cabin(.011+.045*u,.02+v*(fid==='H9'?.78:fid==='PRADO'?.387:.231),.018);
    patch('ruby',7,15,corner);
    stroke('red',seq(17,t=>corner(.562,t)),.011);
    if(!jeep){
     const link=(u,t,d=0)=>{
      const p=blend(F(-1,s*(.785+.103*u),.876+.019*u,.023),corner(u,0),t);
      p[0]-=.058*sin(t*PI)+d;p[1]+=.059*sin(t*PI);p[2]+=s*.022*sin(t*PI);return p
     };
     patch('ruby',9,15,(u,v)=>link(u,v));stroke('red',seq(16,t=>link(.52,t,.009)),.01)
    }
   }
   if(fid==='BENTA'||fid==='G70'||fid==='L322'){
    const x=tail+.422,panel=(t,v)=>{const a=windowAt(0,v),b=windowAt(1,v);return windowAt(clamp((x+.116*t+.195*v-a[0])/(b[0]-a[0])),v,.019)};
    patch(land?'black':'paint',8,17,panel);stroke('metal',seq(19,t=>panel(.913,t)),.009)
   }
  }
  if(series13){
   if(fid==='ROOM'||fid==='W906'||fid==='S40'){
    const lamp=(u,v,d=.018)=>cabin(.006+.049*u,v*(fid==='ROOM'?.61:fid==='W906'?.44:.235),d);
    patch('ruby',7,14,(u,v)=>lamp(u,v));stroke('red',seq(18,t=>lamp(.471,t,.025)),.011)
   }
   if(fid==='R8'||aventador||smart||fid==='ROOM'){
    const fin=(u,v)=>cabin((smart?.265:.002)+(smart?.102:aventador?.237:r8?.134:.065)*u+(smart?.037:.043)*v,v,.024);
    patch(smart?'metal':aventador?'paint':'iron',8,18,fin);
    stroke(smart?'chrome':'rim',seq(21,t=>fin(.982,t)),.007)
   }
   if(fid==='X222'){
    const x=tail+.426,panel=(t,v)=>{const a=windowAt(0,v),b=windowAt(1,v);return windowAt(clamp((x+.154*t+.175*v-a[0])/(b[0]-a[0])),v,.019)};
    patch('paint',8,17,panel);stroke('metal',seq(19,t=>panel(.913,t)),.011)
   }
  }
  if(smart&&series13){
   const pillar=(u,v)=>{
    const y=mix(floor+.088,belt(bp)-.025,v);
    const x=mix(axles[1]+cut+.021,bp-.186,v)+.183*u;
    return flank(x,y,s,.012)
   };
   patch('metal',14,22,pillar);
   stroke('rim',seq(18,t=>pillar(.982,t)),.006);
   stroke('metal',seq(21,t=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+.09,s,.026)),.032)
  }else if(smart)stroke('metal',seq(18,t=>flank(bp-.065-.21*t,belt(bp)-.054-t*(belt(bp)-floor-.11),s,.029)),.052);
  if(sliding){
   const x0=axles[1]+.273;
   if(multi){
    const edge=(x,v)=>{const a=windowAt(0,v),b=windowAt(1,v);return windowAt(clamp((x-a[0])/(b[0]-a[0])),v,.018)};
    stroke('black',seq(18,t=>edge(x0+.539,t)),.012);
    stroke('black',seq(17,t=>edge(x0+.536*t,.484)),.009)
   }
  }
  if(coach){
   if(cargo){
    const panel=(u,v,d=.034)=>{
     const x=windowAt(0,v)[0],span=windowAt(1,v)[0]-x;
     return windowAt(clamp(u*(bp-x-.054*v)/span),v,d)
    };
    patch('paint',38,21,(u,v)=>panel(u,v));
    for(const v of [.047,.951])stroke('iron',seq(32,t=>panel(t*.976+.011,v,.038)),.004);
    stroke('dark',seq(18,t=>panel(.481,t,.039)),.005)
   }
   if(fid==='Q30'||fid==='JUKE'){
    const boomerang=(u,v)=>windowAt(.009+.049*u+.089*(1-v)**3+.048*v**4,v,.022);
    patch('paint',7,18,boomerang);
    stroke('chrome',seq(21,t=>boomerang(1,t)),.007);
    if(fid==='JUKE')stroke('black',[windowAt(.145,.537,.027),windowAt(.141,.797,.027)],.016)
   }
   if(evo||fid==='VELAR'||fid==='DSPORT'){
    patch('black',7,17,(u,v)=>cabin(.003+u*(left(v)-.005),.052+.859*v,.014));
   }
   if(base==='vsp-1264'){
    stroke('iron',[windowAt(.105,.5,.024),windowAt(.102,.741,.024)],.016)
   }
   if(p997&&ref.trim.startsWith('targa'))stroke('chrome',seq(28,t=>windowAt(t,1,.021)),.012);
   if(x2f){
    // Roundel on the C pillar, seated on its curved surface.
    const disc=(a,r,d)=>{
     const v=.475+.104*r*sin(a),x=cabin(.062,.475)[0]+.043*r*cos(a);
     const lo=cabin(0,v)[0],hi=cabin(1,v)[0];
     return cabin((x-lo)/(hi-lo),v,d)
    };
    patch('black',28,3,(u,v)=>disc(u*tau,v,.015));
    stroke('metal',seq(30,t=>disc(t*tau,1,.02)),.004);
    for(let j=0;j<4;j++)patch(j%2?'led':'blue',7,3,(u,v)=>disc((j+u)*PI*.5,v*.686,.022))
   }
   if(astraK){
    const divider=(u,v)=>cabin(.004+(left(v)-.005)*u,.39+.21*v+.084*u,.015);
    patch('black',9,14,divider);
    stroke('metal',seq(15,t=>divider(t,.026)),.005)
   }
   if(touran||base==='vsp-2414'){
    const x=touran?.137:.177;
    stroke('black',seq(15,t=>windowAt(1-x+.058*t,t,.017)),.015)
   }
  }
  if(xj){
   patch('black',9,14,(u,v)=>cabin(.006+u*(left(v)-.009),.043+.881*v,.013));
   const tailLamp=(u,v,d=0)=>{
    const a=F(-1,s*(.751+.139*u),.85+.083*u,.025);
    const b=cabin(.014+.031*u,.43+.104*u,.015);
    const p=blend(a,b,v);p[0]-=.066*sin(PI*v)+d;p[2]+=s*.035*sin(PI*v);return p
   };
   patch('ruby',7,12,(u,v)=>tailLamp(u,v));
   for(const u of [.25,.71])stroke('red',seq(14,t=>tailLamp(u,t,.008)),.009)
  }
  if(base==='clio-4'){
   patch('black',5,4,(t,v)=>windowAt(.027+.057*t,.279+.451*v,.019));
   stroke('rim',[windowAt(.041,.37,.025),windowAt(.041,.662,.025)],.01)
  }
  if(base==='vsp-269'){
   patch('rim',6,16,(t,v)=>cabin(.016+(left(v)-.027)*t,.065+.862*v,.014))
  }
  if((touring||series14)&&van){
   const lamp=(t,v,d=0)=>{const a=pane(-1,.846+.145*t,.016+.85*v);a[0]-=.026+d;a[2]*=s;return a};
   patch('ruby',5,16,(t,v)=>lamp(t,v));stroke('red',seq(18,t=>lamp(.68,t,.008)),.012)
  }
  if(v40||v60||xc||vHigh||vEstate){
   // Tail lamp ribbon bends from the upper edge of the rear glass into the shoulder.
   const ribbon=(t,u,d=0)=>{
    const p=pane(-1,.871+.126*u,.013+.89*t);
    p[0]-=.029+d;p[1]+=.01;p[2]=s*(p[2]+.012);return p
   };
   patch('ruby',20,5,(t,u)=>ribbon(t,u));
   stroke('red',seq(20,t=>ribbon(t,.74,.007)),.012);
   // Bridge the return between the sloping glass and the upright lamp.
   const elbow=(t,u,d=0)=>{
    const a=F(-1,s*(.755+.152*u),.91+.023*u,.028+d),b=ribbon(0,u,d);
    const p=blend(a,b,t);p[0]-=.036*sin(PI*t);p[1]+=.046*sin(PI*t);return p
   };
   patch('ruby',10,6,(t,u)=>elbow(t,u));stroke('red',seq(18,t=>elbow(t,.74,.007)),.012);
   if(s===1&&!xc){
    const bridge=(u,t)=>{
     const z=u*2-1;
     const a=F(-1,z*.765,.953,.023),b=pane(-1,z*.898,.063);
     const p=blend(a,b,t);p[0]-=.03*sin(PI*t);p[1]+=.04*sin(PI*t);return p
    };
    patch(v60?'glass':'black',42,12,bridge);
    if(v60||vHigh||vEstate){
     for(const [j,g] of [...'VOLVO'].entries()){
      const pts=g==='V'?[[-.028,.026],[0,-.021],[.028,.026]]:g==='L'?[[-.024,.026],[-.024,-.019],[.024,-.019]]:
       seq(18,t=>[.027*cos(tau*t),.024*sin(tau*t)]);
      stroke('metal',pts.map(([x,y])=>{
       const p=bridge(.5+((j-2)*.128+x)/1.33,.302);
       p[0]-=.013;p[1]+=y;return p
      }),.005)
     }
    }
   }
  }else if(yeti){
   patch('black',6,18,(u,v)=>cabin(.048*u,.996*v,.013))
  }else if(longLight){
   const rail=(t,q)=>{
    const p=cabin(.009+.058*q,t,.014);
    p[0]+=(1-q)*.048*t;p[2]+=s*.01;return p
   };
   const end=longLight?.93:.394;
   patch('ruby',8,14,(u,v)=>rail(.014+v*end,u));
   stroke('red',seq(12,t=>rail(.027+t*(end-.015),.47)),.014)
  }
  if(fid==='FX'||fid==='LEV'||fid!=='D4'&&fid!=='JK'&&fid!=='GEL'&&tall&&!fast&&!pickup||estate||touran||fid==='5T'||fid==='ZAFIRA')stroke(ref?.performance?'iron':'metal',seq(26,t=>{let p=lid(mix(rh,fh,t),s*.856);p[1]+=.046*sin(PI*t)**.4;return p}),.019)
 }

 // A low-poly interior, visible through the actual window openings.
 const cushion=(x,z,top,w,seat)=>{
  const y=belt(x),span=top-y;
  ell('trim',x,y+span*.07,z,.085,span*.71,w);
  const neck=seat?.097:.074;
  for(const s of [-1,1]){
   stroke('rim',[[x,y,z+s*.055],[x-.021,top-.045,z+s*.055]],.008);
   if(seat)ell('trim',x+.047,y+span*.048,z+s*w*.79,.083,span*.51,.056)
  }
  ell('trim',x-.028,top-neck*.68,z,.077,neck,w*.626)
 };
 const row=mix(bp,fh,.35),dash=cowl-(cowl-fh)*.265;
 patch('trim',24,12,(u,v)=>{
  const x=mix(tail+.045,cowl-.035,u),z=2*v-1;
  return [x,max(crown(x,.81*abs(z)),deck(x))+.028,z*(W-.127)]
 });
 for(const s of [-1,1]){
  cushion(row,s*W*.427,h-(low?.172:.191),min(W*.251,.231),true);
  if(!singleDoor&&!coupe&&rh<bp-.38)cushion(mix(rh,bp,.22),s*W*.45,h-.25,.185,false)
 }
 ell('trim',dash,belt(dash)+.017,0,.232,.085,W-.157);
 const wx=mix(row,dash,.74),wy=belt(wx)+.101,wz=-.41*W;
 const ring=(x,y)=>[wx-.32*y,wy+y,wz+x];
 stroke('trim',seq(32,t=>ring(.167*cos(tau*t),.167*sin(tau*t))),.021);
 for(let i=0;i<3;i++)stroke('rim',[ring(0,0),ring(.159*cos(PI*i/2),-.159*sin(PI*i/2))],.012);
 ell('trim',wx,wy,wz,.042,.054,.084);
 const rearView=pane(1,0,.795);
 ell('black',rearView[0]-.064,rearView[1]-.042,0,.034,.039,.127);
 stroke('dark',[rearView,[rearView[0]-.064,rearView[1]-.042,0]],.013);
 for(const dir of [-1,1]){
  const frontEnd=dir>0;
  patch('paint',64,24,(t,v)=>F(dir,2*t-1,v));
  const map=(z,y,d=.01)=>F(dir,z,y,d);
  function stripe(m,pts,r=.007,d=.023){
   const line=[];
   for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j],n=Math.ceil(16*Math.hypot(b[0]-a[0],b[1]-a[1]));
    for(let i=0;i<n;i++)line.push(map(...blend(a,b,i/n),d))
   }
   line.push(map(...pts.at(-1),d));stroke(m,line,r)
  }
  function insert(m,outline,trim=null,d=.01){
   const center=outline.reduce((a,b)=>a.map((v,i)=>v+b[i]/outline.length),[0,0]);
   for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    patch(m,Math.ceil(14*Math.hypot(b[0]-a[0],b[1]-a[1]))+1,9,(u,t)=>map(...blend(center,blend(a,b,u),t),d))
   }
   if(trim)stripe(trim,[...outline,outline[0]],.009,d+.004)
  }
  // Carry one facet of the actual lens polygon around the quarter panel.
  function wrap(s,poly){
   let best=-1,from,to;
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length];
    const score=min(a[0],b[0])+.14*abs(a[1]-b[1]);
    if(score>best){best=score;from=a;to=b}
   }
   if(from[1]>to[1])[from,to]=[to,from];
   const start=nose(dir,1),len=frontEnd?(bm?.091:.105):bm?.245:seat?.202:.231;
   const tip=frontEnd?.042:mb?.119:.082;
   function surface(t,v,d=0){
    const [z,y]=blend(from,to,v);
    if(ref){
     const y0=mix(y,frontEnd?.869:seat?.826:.762,frontEnd?.29:.12);
     if(t<=0)return map(s*mix(z,1,1+t),mix(y,y0,1+t),.014+d);
     const a=map(s,y0,.014),x=start-dir*t*(ref.wing?.[frontEnd?0:1]??(frontEnd?(bm?.142:.106):(seat?.184:mb?.172:.243)));
     const endY=edge(x,1)-(ref.wing?.[frontEnd?2:3]??(frontEnd?.028:seat?.076:mb?.116:.14));
     if(key==='focus-3'&&!frontEnd){
      // Long, hooked outer reflector above the rear wheel.
      const k=t**3,y=mix(a[1],endY,k)+.032*sin(PI*t)*(v-.15);
      const p=flank(x,y,s,(.008+d)*smooth(t/.36));p[0]-=(.014+d)*(1-t);return p
     }
     const q=trimBody?mix(a[1],endY,t**1.56)+(v-.48)*.042*sin(PI*t):
      base?mix(a[1],endY,t**1.35)+(v-.48)*.054*sin(PI*t):mix(a[1],endY,t*t)+(ref.wing?.006:.017)*sin(PI*t);
     const p=flank(x,q,s,(.008+d)*smooth(t/.36));
     p[0]+=dir*(.014+d)*(1-t);return apex?blend(a,p,smooth(t/.17)):p
    }
    const y0=mix(frontEnd?.739:.647,frontEnd?.939:.873,v);
    if(t<=0)return map(s*mix(z,1,1+t),mix(y,y0,1+t),.014+d);
    const a=map(s,y0,.014);
    const x=start-dir*len*t;
    const yt=edge(x,1)-tip;
    const q=mix(a[1],yt,t)+(v-.41)*t*(1-t)*.093;
    const p=flank(x,q,s,(.008+d)*smooth(t/.36));
    p[0]+=dir*(.014+d)*(1-t);return p
   }
   const m=frontEnd?'lamp':'ruby';
   patch(m,6,5,(t,v)=>surface(t-1,v));
   patch(m,10,5,(t,v)=>surface(t,v));
   stroke(frontEnd?'rim':'red',seq(16,t=>surface(t*1.95-1,.737,.005)),frontEnd?.004:.007);
   if(!frontEnd)stroke('red',seq(12,t=>surface(t*1.74-1,.39,.005)),.006)
  }
  function emblem(z,y,r,m='chrome',offset=.038){
   stroke(m,seq(26,t=>map(z+r*cos(tau*t)/W,y+r*sin(tau*t)/(edge(nose(dir,z),z)-floor),offset)),.006)
  }
  const both=pts=>[...pts,...pts.slice().reverse().map(([z,y])=>[-z,y])];
  const wide=key==='a6-c8'||audi&&(modern||code==='FY'),g8=key==='golf8',newX=key==='x5-g05'||bm&&year>=2018,round=key==='a6-c6'||audi&&year<=2010;
  const tallGrille=key==='4-g22'||bm&&code==='G82',dual=key==='e-w211'||key==='e-w212a';
  const narrow=modern&&!tall||key==='cls-c257',classic=mb&&old&&label!=='Mercedes A Class';
  const hoodStar=fid==='X222'||dual||eClass||code==='W221'||base==='vsp-1910';
  if(ref){
   reference.ends(key,{dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor})
  }else{
  if(frontEnd){
   if((mid&&!audi&&!bm&&!alfa)||exotic){
    insert('black',both([[.451,.095],[.298,.408],[.109,.416]]),'rim');
    stripe('metal',[[-.443,.105],[0,.139],[.443,.105]],.011)
   }else if(vGrille||shield||china||brand==='Mitsubishi'||brand==='Cupra'){
    const face=shield?[[.073,.208],[.456,.41],[.519,.825],[.311,.874]]:
     china?[[.388,.184],[.493,.261],[.519,.797],[.409,.877]]:
     vGrille?[[.258,.352],[.501,.848],[.307,.867]]:[[.259,.43],[.434,.787],[.338,.822]];
    insert('black',both(face),'chrome');
    if(vGrille||brand==='Mitsubishi')stripe('chrome',[[-.498,.823],[-.278,.419],[.278,.419],[.498,.823]],.024,.039);
    for(let i=0;i<6;i++){
     const y=mix(face[0][1]+.083,.798,i/5),z=china?.441:.235+i*.034;
     stripe('rim',[[-z,y],[z,y]],.01);
     if(china)for(const d of [-1,1])stripe('metal',[[d*i*.071,.223],[d*i*.083,.818]],.006)
    }
    if(!china)insert('dark',both([[.472,.122],[.37,.281]]),'iron')
   }else if(smart){
    insert('black',both([[.326,.481],[.433,.612],[.403,.817],[.257,.861]]),'metal');
    for(let i=0;i<5;i++)stripe('rim',[[-.357,.552+.054*i],[.357,.552+.054*i]],.009);
    insert('dark',both([[.479,.145],[.419,.361]]),'iron')
   }else if(mazda||mas||cad||bent||hyun||kia||toy||beetle){
    const outline=mazda?[[.052,.323],[.364,.44],[.505,.82],[.361,.877]]:
     mas?[[.247,.26],[.392,.334],[.483,.68],[.378,.781]]:
     cad?[[.051,.367],[.424,.456],[.493,.874],[.262,.854]]:
     bent?[[.335,.289],[.396,.371],[.405,.792],[.343,.849]]:
     hyun?[[.314,.198],[.499,.609],[.38,.833]]:
     kia?[[.159,.641],[.395,.59],[.491,.778],[.315,.828],[.097,.792]]:
     beetle?[[.402,.114],[.503,.334],[.434,.389]]:
     modern?[[.487,.139],[.361,.497],[.111,.672]]:[[.32,.529],[.487,.807],[.28,.825]];
    insert('black',both(outline),beetle?'iron':'chrome');
    if(mas||bent){
     for(let j=-7;j<=7;j++){
      const z=j*.044;
      stripe('metal',[[z*.93,.313],[z,.753]],.006);
      if(bent)stripe('rim',[[-.361,.567+z*.66],[.361,.567+z*.66]],.005)
     }
    }else if(!kia&&!beetle)for(let j=0;j<5;j++){
     const y=mix(outline[0][1]+.078,outline.at(-1)[1]-.051,j/4),z=toy&&modern?.419-.067*j:.284+j*.031;
     stripe(cad?'metal':'iron',[[-z,y],[z,y]],.008)
    }
    if(!hyun&&!bent&&!beetle&&!(toy&&modern))insert('dark',both([[.479,.113],[.38,kia?.441:.253]]),'rim');
    if(mazda)stripe('chrome',[[-.69,.794],[-.489,.722],[-.36,.453],[0,.32],[.36,.453],[.489,.722],[.69,.794]],.014,.035)
   }else if(porsche){
    insert('black',both([[.328,.082],[.427,.409],[.403,.521]]),'iron');
    for(let i=0;i<5;i++)stripe('rim',[[-.332,.156+.061*i],[.332,.156+.061*i]],.008)
   }else if(mini){
    insert('black',both([[.327,.358],[.457,.473],[.398,.77],[.301,.833]]),'chrome');
    for(let i=0;i<5;i++)stripe('metal',[[-.38+.011*i,.512+.062*i],[.38-.011*i,.512+.062*i]],.009);
    insert('black',both([[.45,.131],[.418,.294]]),'iron')
   }else if(jeep){
    for(let j=-3;j<=3;j++){
     const x=j*.131;
     insert('black',[[x-.048,.578],[x+.048,.578],[x+.05,.855],[x+.032,.888],[x-.032,.888],[x-.05,.855]],'chrome')
    }
    insert('dark',both([[.464,.162],[.506,.348]]),'iron')
   }else if(alfa){
    insert('black',both([[.04,.159],[.207,.638],[.233,.821],[.072,.821]]),'chrome');
    for(let i=0;i<7;i++)stripe('iron',[[-.055-.022*i,.291+.072*i],[.055+.022*i,.291+.072*i]],.009);
    for(const d of [-1,1])insert('dark',[[d*.154,.141],[d*.237,.389],[d*.802,.353],[d*.931,.161]],'iron')
   }else if(ford||opel||volvo||land||jag||saab||clio){
    const gw=land?.52:volvo?.394:jag?.405:clio?.471:.5;
    const base=land?.625:clio?.653:opel||saab?.547:.412;
    const crown=land?.883:clio?.808:.854;
    const opening=ford?[[.309,.429],[.51,.666],[.432,.846],[.334,.872]]:
      opel?[[.243,.482],[.411,.581],[.493,.789],[.375,.84]]:
      [[gw-.105,base],[gw-.024,base+.048],[gw,crown-.041],[gw-.047,crown]];
    insert('black',both(opening),clio?'dark':'chrome');
    if(volvo||jag){
     for(let j=-6;j<=6;j++)stripe('rim',[[j*.053,.466],[j*.058,.808]],.006);
     if(volvo)stripe('chrome',[[-.371,.46],[.371,.821]],.014,.028)
    }else if(opel||saab){
     stripe('chrome',[[-.437,.767],[0,.684],[.437,.767]],.023,.029);
     if(saab)for(const d of [-1,1])stripe('metal',[[d*.258,.57],[d*.274,.841]],.01)
    }else if(!clio){
     for(let j=0;j<4;j++){
      const y=mix(base+.068,crown-.038,j/3),z=gw*(ford?.675+.159*sin(j):.921);
      stripe(land?'metal':'rim',[[-z,y],[z,y]],.009)
     }
    }
    insert('black',both([[.491,.103],[.421,.332]]),'iron')
   }else if(audi){
    const gw=wide?.575:round?.417:old?.465:.518;
    const grille=both([[gw-.095,.132],[gw,.262],[gw+.024,old?.724:.581],[gw-.062,.883]]);
    insert('black',grille,rs?'iron':'chrome');
    if(rs){
     // Diamond honeycomb follows the actual six-sided opening.
     for(let j=0;j<10;j++)for(let i=-9;i<=9;i++){
      const y=.197+j*.067,z=(i+(j%2)*.5)*.064;
      if(abs(z)>gw-.028-.056*abs((y-.52)/.36)**3)continue;
      patch('rim',6,1,(t,v)=>{
       const a=t*tau,r=.91+.09*v;
       return map(z+.0365*r*sin(a),y+.043*r*cos(a),.019+.003*v)
      })
     }
    }else for(let j=0;j<8;j++){
     let y=.197+j*.085,z=gw-.041+.045*sin(j*PI/7);
     stripe(j%2?'iron':'rim',[[-z,y],[z,y]],.007,.021)
    }
    if(round)for(let k=-4;k<=4;k++)stripe('rim',[[k*.083,.18],[k*.083,.81]],.004,.022);
   }else if(mb){
    const gw=dual?.39:modern?.491:.469;
    insert('black',both([[gw-.128,.476],[gw-.052,.515],[gw,.784],[gw-.049,.874],[.18,.904]]),'chrome');
    if(amg){
     for(let j=-6;j<=6;j++)stripe('metal',[[j*.063,.535],[j*.058,.83]],.009)
    }else if(hoodStar){
     for(let j=0;j<4;j++)stripe('chrome',[[-.317-j*.012,.575+.082*j],[.317+j*.012,.575+.082*j]],.009);
     stripe('chrome',[[0,.512],[0,.891]],.009)
    }else{
     for(let j=-7;j<=7;j++){
      const z=j*.053;
      stripe('iron',[[z*.95,.565],[z,.829]],.006)
     }
     for(const y of classic?[.603,.703,.8]:modern?[.697]:[.644,.745]){
      stripe('chrome',[[-gw+.029,y+.024],[0,y],[gw-.029,y+.024]],modern?.018:.012,.028)
     }
    }
    insert('black',both([[.445,.117],[.506,.156],[.368,.357],[.193,.365]]),'iron');
    stripe('metal',[[-.487,.133],[0,.115],[.487,.133]],.009)
   }else if(vw&&label){
    const depth=key==='passat-b6'?.11:modern?.525:.555;
    insert('black',both([[.356,depth],[.467,depth+.045],[.55,.87]]),'chrome');
    for(let i=0;i<3;i++)stripe('chrome',[[-.524,.62+i*.102],[.524,.62+i*.102]],.01);
    insert('dark',both([[.443,.126],[.507,.325],[.446,.359]]),'iron');
    for(const y of [.177,.241,.307])stripe('rim',[[-.434,y],[.434,y]],.008)
   }else if(!bm){
    const bottom=vw?(g8?.722:.599):.542;
    insert('black',both([[.345,bottom],[.43,bottom+.033],[.505,.853],[.37,.867]]),sk?'chrome':'iron');
    if(sk)for(let k=-8;k<=8;k++)stripe('rim',[[k*.045,.599],[k*.053,.835]],.007);
    else stripe(vw?'chrome':'iron',[[-.44,.744],[.44,.744]],.01);
    insert('dark',both([[.466,.119],[.496,.165],[.431,.388],[.328,.409]]),'iron');
    for(let j=0;j<4;j++)stripe('iron',[[-.43,.166+.061*j],[.43,.166+.061*j]],.009)
   }else{
    insert('black',both([[.37,.092],[.485,.298],[.421,.36]]),'iron');
   }
  }else{
   insert('iron',both([[.567,.014],[.715,.155],[.479,.225]]),'dark');
   stripe('chrome',[[-.67,.132],[-.46,.176],[.46,.176],[.67,.132]],.008);
   if((label==='Kia Stinger'||label==='Audi Q8'||label==='Cupra Formentor'||label==='BMW X6M'&&modern||porsche&&year>=2018))stripe('red',[[-.98,.763],[0,.776],[.98,.763]],.019);
   if(wide)stripe('chrome',[[-.94,.808],[.94,.808]],.011)
  }
  for(const s of [-1,1]){
   const half=points=>points.map(([z,y])=>[s*z,y]);
   if(frontEnd){
    if(circles||offroad){
     for(const [x,y,r] of (bent||key==='vsp-1639'?[[.589,.755,.117],[.841,.792,.092]]:[[.726,.733,.137]])){
      ell('lamp',...map(s*x,y,.023),.036,r,r);
      emblem(s*x,y,r,'chrome',.044);emblem(s*x,y,r*.711,'led',.058);
      ell('metal',...map(s*x,y,.054),.017,r*.427,r*.427)
     }
     insert('dark',half([[.567,.134],[.621,.354],[.842,.382],[.886,.151]]),'iron');
     continue
    }
    if(mini||porsche){
     const x=.721,y=.784;
     const oval=(r,h)=>seq(24,t=>[x+r*cos(tau*t),y+h*sin(tau*t)]).slice(0,-1);
     if(mini)insert('lamp',half(oval(.168,.231)),'chrome',.016);
     if(mini){
      stripe('led',half(seq(28,t=>[x+.139*cos(t*tau),y+.188*sin(t*tau)])),.012,.035);
      emblem(s*x,y,.053,'metal');ell('led',...map(s*x,y,.035),.019,.038,.038);
      emblem(s*.649,.263,.056,'chrome');ell('lamp',...map(s*.649,.263,.01),.017,.053,.054)
     }else{
      // Lenses wrap over the fender onto the bonnet.
      const lensAt=(u,v,d)=>{
       const z=s*(.73+.151*u),t=.865+v*.172;
       if(t<=1)return map(z,t,d);
       let p=cap(1-(t-1)*.43,z);
       p[1]+=d;p[0]+=d;return p
      };
      const lensPoint=(u,v,d)=>lensAt(u*sqrt(1-.5*v*v),v*sqrt(1-.5*u*u)+.279,d);
      patch('lamp',16,15,(u,v)=>lensPoint(2*u-1,2*v-1,.018));
      stroke('metal',seq(32,t=>lensPoint(cos(t*tau),sin(t*tau),.021)),.005);
      for(let j=0;j<4;j++)ell('led',...lensPoint(j%2?.386:-.386,j>1?.548:-.272,.032),.019,.025,.025);

      insert('black',half([[.432,.118],[.531,.444],[.919,.476],[.903,.138]]),'iron');
      for(const y of [.196,.283,.38])stripe(y>.36?'led':'rim',half([[.547,y],[.878,y+.019]]),.011)
     }
     continue
    }
    if(exotic){
     insert('lamp',half([[.393,.716],[.845,.984],[.975,.916],[.791,.625],[.527,.621]]),'iron');
     stripe('led',half(brand==='McLaren'?[[.47,.721],[.607,.792],[.899,.93],[.767,.699],[.628,.687]]:[[.49,.695],[.707,.786],[.906,.94]]),.013,.044);
     insert('black',half([[.466,.1],[.557,.422],[.893,.531],[.903,.156]]),'rim');
     continue
    }
    if(mid&&brand==='Lamborghini'){
     insert('lamp',half([[.37,.717],[.999,.947],[.813,.603],[.62,.548]]),'iron');
     stripe('led',half([[.436,.704],[.698,.717],[.942,.876]]),.013,.044);
     stripe('led',half([[.698,.717],[.812,.638]]),.012,.045);
     insert('black',half([[.421,.11],[.575,.471],[.899,.551],[.94,.104]]),'rim');
     continue
    }
    if(bm){
     const x=tallGrille?.383:newX?.45:old?.323:.365,y=tallGrille?.155:newX?.465:.565;
     const frame=half([[.015,.847],[x-.069,.864],[x,.79],[x-.021,y+.066],[x-.089,y],[.084,y],[.015,y+.069]]);
     insert('black',frame,mcar?'iron':'chrome');
     for(let j=0;j<(mcar?6:8);j++){
      const z=.072+(x-.149)*j/(mcar?5:7);
      for(const k of mcar?[-.011,.011]:[0]){
       const rib=half([[z+k,y+.016],[z+.011+k,.711],[z+.008+k,.835]]);
       stripe(mcar?'iron':'rim',rib,.008,.024);
       stripe(mcar?'rim':'metal',rib,.0026,.032)
      }
     }
    }
    const inner=land?.526:jeep?.486:ford?.534:alfa?.341:mb?(dual?.427:.497):vw&&label?.536:audi?(wide?.591:round?.454:old?.488:.545):bm?(newX?.455:.389):.46;
    const hi=old?.884:.907,lo=g8?.668:old?.584:.638;
    const lens=key==='a6-c7'?[[inner,.803],[.994,.959],[.99,.771],[.841,.614],[.636,.644],[inner,.723]]:g8?[[.455,.829],[.662,.865],[.804,.935],[.989,.93],[.996,.709],[.819,.651],[.642,.695],[.527,.681]]:seat?[[.457,.84],[.994,.945],[.775,.594],[.597,.664]]:round?[[inner,.844],[.718,.916],[.999,.92],[.995,.678],[.833,.603],[.531,.587]]:
     [[inner,hi-.07],[.776,hi+.033],[.997,.933],[.998,.746],[.887,lo+.045],[inner+.121,lo],[inner,lo+.089]];
    if(dual){
     for(const [cx,rx,ry] of [[.515,.092,.127],[.774,.148,.178]]){
      const shape=key==='e-w211'?seq(20,t=>[cx+rx*cos(t*tau),.732+ry*sin(t*tau)+rx*.19*cos(t*tau)]).slice(0,-1):
        [[cx-rx,.835],[cx+rx,.89],[cx+rx*.77,.61],[cx-rx*.82,.623]];
      insert('lamp',half(shape),'chrome',.012);
      emblem(s*cx,.736,rx*.516,'led');ell('led',...map(s*cx,.737,.04),.015,.026,.026)
     }
    }else{
    const drawn=alfa?[[.297,.702],[.811,.914],[.97,.887],[.818,.665],[.462,.621]]:
     land||jeep||van?[[inner,.842],[.992,.883],[.968,.641],[inner,.62]]:
     ford||opel||clio?[[inner,.777],[.991,.977],[.896,.714],[.543,.609]]:
     mb?(modern?[[inner,.755],[.915,.953],[.99,.926],[.91,.714],[.695,.679],[.561,.696]]:
      [[inner,.798],[.668,.887],[.901,.964],[.982,.831],[.863,.622],[.653,.597],[.554,.644]]):
     bm&&narrow?[[inner,.817],[.976,.921],[.945,.768],[.773,.674],[.532,.695]]:
     key==='5-e60'?[[.377,.811],[.724,.877],[.986,1.016],[.94,.796],[.82,.645],[.534,.609],[.412,.681]]:
     vw&&label?[[.536,.866],[.926,.929],[.997,.827],[.885,.641],[.571,.613]]:lens;
    insert('lamp',half(drawn),'dark',.013);
    wrap(s,drawn);
    // Deep projector barrels and separate light guides.
    for(const [j,z] of [inner+.116,inner+(bm?.282:.234)].entries()){
     const cy=(bm&&narrow?.778:mb&&modern?.757:ford?.744:.752)+.026*j;
     const r=(bm&&!narrow?.05:old?.046:.033)*(j?.92:1);
     if(z>.871||seat&&j)continue;
     const ring=(radius,d)=>seq(17,t=>map(s*(z+radius*cos(t*tau)/W),cy+radius*sin(t*tau)/(edge(nose(1,z),z)-floor),d));
     const p=map(s*z,cy,.027);
     ell('black',...p,.014,r,r);stroke(bm&&!modern?'led':'rim',ring(r,.04),bm?.006:.004);
     ell('metal',...map(s*z,cy,.045),.009,r*.58,r*.58);
     ell('led',...map(s*z,cy+.006,.053),.005,r*.29,r*.29)
    }
    const drl=key==='a6-c7'?[[.559,.741],[.678,.704],[.797,.695],[.927,.813],[.934,.877],[.711,.837]]:seat?[[.489,.824],[.908,.913],[.785,.651],[.612,.69]]:g8?[[.48,.825],[.692,.79],[.742,.866],[.923,.911]]:key==='a4-b9'?[[.565,.82],[.664,.849],[.692,.776],[.756,.861],[.92,.907]]:wide?[[.619,.758],[.726,.733],[.864,.799],[.945,.907]]:[[inner+.023,lo+.092],[inner+.14,lo+.044],[.863,lo+.115],[.932,.838]];
    const brows=volvo&&year>=2015?[[inner+.025,.759],[.921,.799]]:land||jeep||van?[[inner+.035,.804],[inner+.055,.674],[.91,.713],[.927,.823]]:
     ford||opel||clio||alfa?[[inner+.034,.771],[.842,.892],[.911,.916]]:
     mb?(modern?[[.546,.755],[.819,.855],[.933,.902],[.883,.781]]:[[.548,.779],[.653,.84],[.876,.905],[.909,.843],[.855,.744]]):
     bm&&modern?[[.514,.772],[.576,.707],[.65,.719],[.705,.801],[.756,.739],[.855,.767],[.925,.848]]:
     key==='5-e60'?[[.417,.8],[.691,.844],[.957,.971]]:
     vw&&label?[[.552,.665],[.827,.688],[.936,.817]]:drl;
    if(key==='vsp-378'||key==='a6-c8'){
     stripe('led',half([[.607,.792],[.713,.849],[.931,.888]]),.009,.044);
     for(let i=0;i<5;i++){
      const z=.721+.042*i;
      stripe('led',half([[z,.819+.007*i],[z+.019,.781+.008*i]]),.005,.046)
     }
    }else if(key==='vsp-723'){
     for(const z of [.565,.739])stripe('led',half([[z-.065,.767],[z-.041,.708],[z+.038,.708],[z+.073,.801]]),.008,.046);
     stripe('metal',half([[.469,.805],[.818,.887],[.939,.892]]),.005,.038)
    }else if(!bm||modern||key==='5-e60')stripe('led',half(brows),.008,.044);
    if(bm&&!modern)stripe('metal',half([[inner+.012,.833],[.763,.926],[.934,.925]]),.006,.038);
    if(volvo&&year>=2015)stripe('led',half([[.758,.874],[.777,.756],[.729,.679]]),.015,.038);
    if(key==='e-w213')stripe('led',half([[.567,.735],[.697,.783],[.856,.832]]),.009,.041)
    }
    if(alfa)continue;
    const vent=half(old?[[.542,.143],[.556,.321],[.813,.36],[.865,.204],[.831,.154]]:bm?[[.535,.15],[.597,.456],[.916,.51],[.917,.119],[.748,.093]]:seat?[[.55,.122],[.599,.321],[.906,.465],[.803,.134]]:[[.556,.168],[.601,.367],[.86,.432],[.903,.165],[.827,.112]]);
    insert('dark',vent,'iron');
    for(let k=0;k<3;k++)stripe(k===1?'rim':'iron',half([[.607,.198+k*.059],[.853,.191+k*.073]]),.009);
    stripe(old?'chrome':'iron',half([[.55,.137],[.888,.1],[.93,.178]]),.011)
   }else{
    const f=wide?.217:seat?.298:bm?.29:vw?.376:sk?(old?.547:.277):round?.365:key==='a6-c7'?.256:.342;
    const low=sk&&old?.422:seat?.649:newX?.689:old?.54:.612;
    if(brand==='Ferrari'&&year<2020){
     for(const z of (year<2015?[.753]:[.559,.829])){
      ell('ruby',...map(s*z,.721,.024),.042,.097,.097);
      emblem(s*z,.721,.075,'red',.063);emblem(s*z,.721,.033,'iron',.067)
     }
     ell('black',...map(s*.627,.132,.029),.043,.05,.106);
     continue
    }
    const rear=jeep&&offroad?[[.671,.814],[.945,.84],[.948,.524],[.677,.512]]:
     mb&&offroad?[[.488,.309],[.921,.334],[.933,.198],[.484,.197]]:
     cad?[[.77,.929],[.955,.993],[.99,.45],[.858,.296]]:
     mazda?[[.283,.751],[.737,.895],[.998,.797],[.87,.601],[.67,.551],[.582,.651]]:
     pickup?[[.736,.891],[.984,.877],[.969,.389],[.741,.397]]:
     mini||van?[[.696,.808],[.752,.895],[.965,.893],[.982,.449],[.706,.431]]:
     porsche?[[.244,.782],[.829,.883],[.993,.865],[.932,.653],[.452,.594],[.265,.656]]:
     square?[[.442,.825],[.992,.874],[.984,.631],[.52,.597]]:
     volvo?[[.278,.723],[.741,.843],[.901,.934],[.984,.723],[.763,.573],[.587,.571]]:
     ford||opel?[[.359,.808],[.989,.925],[.988,.623],[.712,.502],[.471,.676]]:
     mb?(classic?[[.464,.82],[.908,.914],[.996,.822],[.956,.564],[.655,.517],[.491,.634]]:modern?[[.22,.727],[.933,.91],[.991,.811],[.897,.638],[.621,.62]]:[[.42,.854],[.935,.917],[.991,.813],[.917,.55],[.611,.554],[.437,.691]]):seat?[[f,.791],[.998,.874],[.992,.669],[.675,.603],[.427,.682]]:bm?[[f,.803],[.996,.856],[.999,.653],[.635,low-.031],[.59,.685],[f,.688]]:sk&&old?[[f,.867],[.997,.9],[.999,.669],[.84,.438],[.629,.45]]:round?[[f,.779],[.743,.885],[.997,.859],[.998,.66],[.805,.567],[.504,.591]]:[[f,.811],[.81,.879],[.999,.881],[.999,.691],[.88,low],[f+.096,low+.031],[f,.731]];
    insert('ruby',half(rear),'dark');
    if(!mini&&!van&&!pickup&&!cad&&!offroad)wrap(s,rear);
    const arc=jeep&&offroad?[[.723,.765],[.887,.76],[.896,.593],[.732,.58],[.723,.765]]:
     mb&&offroad?[[.511,.266],[.894,.283]]:
     cad?[[.827,.864],[.91,.891],[.921,.471],[.892,.422]]:
     mazda?[[.352,.741],[.621,.779],[.745,.811],[.832,.724],[.781,.643],[.689,.642],[.618,.732]]:
     pickup?[[.781,.837],[.936,.835],[.911,.461],[.809,.461]]:
     mini||van?[[.749,.771],[.781,.833],[.919,.822],[.91,.526],[.76,.528],[.749,.771]]:
     porsche?[[.29,.749],[.923,.813],[.882,.727],[.482,.661],[.29,.749]]:
     volvo?[[.401,.721],[.757,.784],[.894,.879],[.928,.74],[.753,.649]]:
     square?[[.48,.788],[.93,.811],[.915,.679],[.564,.667]]:
     mb?(modern?[[.336,.749],[.89,.843],[.867,.704],[.673,.668],[.336,.749]]:[[.508,.78],[.889,.834],[.914,.698],[.827,.62],[.605,.638],[.514,.722]]):sk?(old?[[.909,.822],[.606,.806],[.658,.504],[.85,.512]]:[[.949,.827],[.398,.777],[.492,.703],[.878,.657]]):newX?[[.325,.742],[.677,.736],[.75,.812],[.94,.816]]:bm?[[.345,.789],[.872,.833],[.949,.746],[.687,.72],[.626,.665],[.445,.671]]:seat?[[.343,.792],[.893,.855],[.913,.726],[.65,.673],[.343,.792]]:[[f+.028,.775],[.765,.814],[.918,.788],[.856,low+.065],[f+.146,low+.091]];
    const light=key==='a6-c7'?[[.305,.772],[.796,.825],[.913,.795],[.861,.697],[.388,.714],[.305,.772]]:
     key==='leon-5f'?[[.323,.767],[.929,.847],[.696,.669],[.49,.711],[.323,.767]]:
     key==='1-f20'?[[.349,.763],[.829,.814],[.929,.754],[.848,.689],[.645,.689]]:arc;
    stripe('red',half(light),.011,.03);
    if(!van&&!pickup&&!offroad&&(mb&&!classic||audi&&!round||bm&&!old)){
     const z0=mb&&!modern?.584:bm?.475:.446;
     stripe('red',half([[z0,.728],[.748,.747],[.867,.773]]),.007,.036);
     if(mb&&!modern)stripe('red',half([[.627,.67],[.785,.692],[.868,.722]]),.006,.037)
    }
    if(mini&&year>=2014)for(const v of [-1,1])stripe('red',half([[.753,.653+.136*v],[.906,.653-.107*v]]),.008,.032);
    if(wide||g8||sk&&!old)for(let j=0;j<4;j++)stripe('red',half([[.726+j*.042,.775],[.754+j*.042,.716]]),.007,.032);
    stripe('ruby',half([[.674,.289],[.909,.32]]),.011);
    // Hollow exhaust tips with rolled rims and a recess in the valance.
    const quad=mcar||amg||exotic;
    for(const z of quad?[.519,.646]:[.589]){
     const rx=quad?.049:rs?.102:mb?.084:.071,ry=quad?.048:rs?.052:.041;
     const x=-L-.048,y=floor+(tall?.119:.109),cz=s*z*W;
     const point=(u,k,d)=>[x+d,y+ry*k*sin(u*tau),cz+rx*k*cos(u*tau)];
     patch('black',22,2,(u,v)=>point(u,v*.92,.012));
     patch('chrome',24,3,(u,v)=>point(u,.84+.21*v,.014-.013*sin(PI*v)));
     patch('iron',22,2,(u,v)=>point(u,1.05,.014+v*.106));
    }
   }
  }
  }
  if(catalogue&&offroad&&!frontEnd){
   patch('plate',1,1,(u,v)=>[-L-.057,floor+.096+.093*v,(.5-u)*.492]);continue
  }
  if((offroad||pajero)&&!frontEnd)continue;
  if(spare&&!frontEnd){
   patch('plate',1,1,(u,v)=>[-L-.048,floor+.132+.109*(v-.5),(u-.5)*.51]);continue
  }
  const badge=frontEnd?(coach&&sk?.917:(signature||series14||apex)&&alfa?.86:signature&&bent?.938:signature&&sk?.919:(ref?.collection||touring)&&alfa?.842:base==='vsp-2932'||sk&&(touring||dynamic)?.916:bm?.949:(v40||s60||v60)?.687:yeti?.925:.716):tiguan?.682:f22?.836:insignia?.748:.777;
  if(xc&&!frontEnd){
   stripe('iron',[[-.075,.7],[.075,.7]],.01,.018)
  }else if(jeep&&(series13||ref?.collection)){
   for(let j=0;j<4;j++)stripe('metal',[[.041*j-.064,frontEnd?.919:.773],[.041*j-.064,frontEnd?.956:.816]],.01,.026)
  }else if(bm&&base&&frontEnd){
   // The roundel lies on the bonnet rather than on the grille.
   const point=(a,r,h)=>{
    const x=L-.133+.049*r*sin(a),z=.049*r*cos(a);
    return [x,crown(x,abs(z/W))-.001+h,z]
   };
   for(let j=0;j<4;j++)patch(j%2?'led':'blue',9,3,(u,v)=>point((u+j)*PI/2,v*.738,.005));
   patch('black',36,2,(u,v)=>point(tau*u,.735+.265*v,.005));
   stroke('metal',seq(32,t=>point(t*tau,1,.005)),.003)
  }else if((v40||s60||v60||vHigh||vEstate)&&!frontEnd){
   // Integrated rear lettering sits above the hatch release.
   stripe('iron',[[-.076,.705],[.076,.705]],.009,.021)
  }else if(exotic){
   if(brand==='Ferrari')insert('metal',both([[.031,badge-.049],[.032,badge+.055]]),'iron',.044);
   else stripe('metal',[[-.092,badge],[.038,badge+.028],[.075,badge+.022],[.044,badge-.013]],.009,.047)
  }else if(brand==='Mitsubishi'){
   for(let j=0;j<3;j++){
    const t=j*tau/3;
    insert('chrome',[[0,0],[.022,.031],[0,.075],[-.022,.031]].map(([x,y])=>[x*cos(t)+y*sin(t),badge+(y*cos(t)-x*sin(t))*1.32]),null,.051)
   }
  }else if(mazda||kia||hyun||toy){
   stripe('chrome',seq(32,t=>[.084*cos(t*tau),badge+.052*sin(t*tau)]),.007,.054);
   if(mazda)stripe('metal',[[-.077,badge+.02],[0,badge-.018],[.077,badge+.02]],.01,.056);
   if(toy)stripe('metal',seq(24,t=>[.025*cos(t*tau),badge+.061*sin(t*tau)]),.005,.057)
  }else if(mas&&coach){
   const y=frontEnd?.613:.769;
   for(const k of [-1,0,1])stripe('chrome',[[0,y-.136],[0,y-.031],[k*.051,y+.044],[k*.063,y+.122]],.009,.055);
   stripe('chrome',[[-.044,y-.043],[.044,y-.043]],.006,.06)
  }else if(mas){
   for(const z of [-.04,0,.04])stripe('chrome',[[0,badge-.109],[z,badge-.032],[z,badge+.052]],.008,.06)
  }else if(bent||cad){
   insert('metal',both([[.061,badge-.045],[.075,badge+.054]]),'chrome',.05);
   if(bent)stripe('chrome',[[-.171,badge+.023],[0,badge],[.171,badge+.023]],.013,.071)
  }else if(porsche){
   if(frontEnd)insert('metal',[[0,.725],[-.045,.793],[-.045,.851],[.045,.851],[.045,.793]],'iron',.039);
   else if(!cay)for(let j=-3;j<=3;j++)stripe('metal',[[j*.05,.689],[j*.05,.721]],.011,.036)
   }else if(xj||(signature||newBody)&&jag){
   if(frontEnd){emblem(0,.69,.059,'chrome',.044);ell('ruby',...map(0,.69,.039),.012,.051,.051)}
   else stripe('metal',[[-.108,.816],[-.031,.862],[.038,.851],[.097,.826],[.055,.806],[-.018,.835]],.008,.036)
  }else if(ford||land||jag){
   const y=frontEnd?(base==='mondeo5'?.931:(key==='focus-3'?.922:land?.731:.695)):touring&&land?.727:.767;
   const z=touring&&land&&!frontEnd?.546:land?.31:0;
   ell('metal',...map(z,y,.034),.017,.04,.084);
   ell('iron',...map(z,y,.047),.013,.032,.069)
  }else if(clio||base==='vsp-2379'){
   const y=frontEnd?.711:.756;
   stripe('chrome',[[0,y-.101],[.061,y],[0,y+.105],[-.061,y],[0,y-.101]],.014,.055)
  }else if(jeep){
   if(!frontEnd)stripe('metal',[[-.092,.778],[.092,.778]],.017,.038)
  }else if(mini){
   const y=frontEnd?.911:.746;
   stripe('metal',[[-.132,y+.018],[0,y-.008],[.132,y+.018]],.012,.036);emblem(0,y,.041)
  }else if(mb){
   const y=frontEnd?(hoodStar?.951:.706):ref?.rearStar??(cla?.862:.765),r=frontEnd?(hoodStar?.033:.103):.053;
   ell('black',...map(0,y,.041),.014,r,r);
   emblem(0,y,r,'chrome',.059);
   for(let j=0;j<3;j++){
    const t=j*tau/3;
    stripe('chrome',[[0,y],[r*sin(t)/W,y+r*cos(t)/(deck(dir*L)-floor)]],r*.134,.061)
   }
  }else if(audi)for(let j=0;j<4;j++)emblem((j-1.5)*.069,badge,.04,'chrome',.043);
  else if(seat){
   stripe('chrome',[[-.052,badge+.055],[.036,badge+.055],[.047,badge+.021],[-.022,badge+.021],[.042,badge-.048],[-.042,badge-.048]],.011,.052)
  }else{
   const p=map(0,badge,.042);ell('black',...p,.013,.055,.055);
   emblem(0,badge,.054);
   if(v40||s60||v60||vEstate||vHigh)stripe('metal',[[-.038,badge],[.038,badge]],.009,.061);
   else if(opel)stripe('chrome',[[-.087,badge+.024],[.043,badge+.024],[-.039,badge-.024],[.086,badge-.024]],.008,.057);
   else if(vw)for(const s of [-1,1])stripe('chrome',[[.022*s,badge+.062],[0,badge],[.019*s,badge-.046],[.049*s,badge+.031]],.005,.059);
   else if(bm)for(let i=0;i<4;i++)patch(i%2?'led':'blue',7,2,(t,v)=>{
    const a=PI*.5*(i+t);
    return [p[0]+dir*.014,p[1]+.037*v*cos(a),.037*v*sin(a)]
   });
   else stripe('metal',[[-.036,badge+.026],[.014,badge-.033],[.04,badge-.033]],.012,.057)
  }
  if(frontEnd&&alfa&&!ref?.collection&&!touring&&!signature&&!series14&&!apex)continue;
  const offset=frontEnd&&alfa?-.493:0;
  const y=ref?ref.plate[frontEnd?0:1]:frontEnd?(mini?.355:audi?.46:.47):.488;
  if(offset){
   // Offset Alfa Romeo plate follows the corner of the bumper.
   const point=(u,v)=>[L-.018+.106*(.5-u),map(offset,y)[1]+.109*(v-.5),offset+.491*(.5-u)];
   patch('plate',1,1,(u,v)=>{const p=point(u,v);p[1]+=lift;return p});
   for(const v of [0,1])stroke('iron',[point(0,v),point(1,v)],.006);
   continue
  }
  const plateY=map(0,y)[1],px=dir*(L+(frontEnd?(base==='4-g22'||apex?.057:.03):trimBody?-.032:ref&&hatch?-.018:-.046));
  if(!frontEnd&&!ref){
   stripe('dark',[[-.641,.853],[-.632,.553],[-.566,.369],[-.472,.318],[.472,.318],[.566,.369],[.632,.553],[.641,.853]],.0035,.005);
   stripe(mb&&!sport||vw?'metal':'iron',[[-.321,.635],[0,.633],[.321,.635]],.008,.014);
   for(const s of [-1,1])stripe('led',[[s*.127,.616],[s*.18,.616]],.003,.009)
  }
  patch('plate',1,1,(u,v)=>[px,plateY+lift+.109*(v-.5),dir*(.5-u)*.508]);
  for(const v of [-1,1])stroke('iron',[[px-dir*.008,plateY+v*.056,-.251],[px-dir*.008,plateY+v*.056,.251]],.006);
 }
 const wheel=ref?ref.wheel:rs?6:mcar?4:amg?0:bm?(old?3:tall?5:2):mb?(old?7:4):audi?(old?0:6):seat?2:vw?(modern?8:0):porsche?3:sport?6:tall?5:old?1:7;
 wheels(R,W,wheel,sport,tall,cs||ref?.weissach);
 const name=label||(audi?'Audi '+key.slice(0,2).toUpperCase():bm?'BMW X5':vw?'Volkswagen Golf':seat?'SEAT Leon':'Škoda Octavia');
 return pack({...(base?{plateName:ref.name}:{}),title:name+' '+(code||(vw?key.slice(4):key.split('-')[1].toUpperCase())),author:'VS Performance',studio:true,generic:true,length,width:width+.21,height:h+lift,R,axles},(x,y,z)=>{
  const v=abs(z)/W,e=x<0?-1:1,overhang=smooth((abs(x)-L+.62)/.54);
  const reach=overhang*smooth((v-.575)/.437);
  const foot=1-smooth((y-floor)/.23),lip=smooth((y-(x<0?back:front)+.226)/.224);
  const trim=smooth((v-.864)/.16)*overhang;
  const softness=beetle?.113:archRoof?.071:mb?.029:vw&&label?-.019:0;
  const curve=square?.042:mb?.102:old?.092:.074;
  const delta=softness*reach+curve*reach+.012*trim+overhang*(foot*(trimBody&&e<0?.035:.076)+lip*(e>0?.046:.011));
  const droop=(series13||apex)&&mid?.034*smooth((x-axles[0]-.21)/.52):archRoof||exotic?smooth((x-cowl)/(L-cowl))*(signature&&beetle?.031:.078+.026*exp(-((v/.61)**2))):0;
  const soften=.017*trim*smooth((y-(e>0?front:back)+.275)/.23);
  return [x-e*delta,y+lift-soften-droop*(1-foot)-(label&&e<0&&low?.055*lip*overhang:0)+overhang*foot*(e===1?.018:trimBody?.024:tall?.134:.072),z*(1-trim*.022-.034*reach-.028*overhang*foot)]
 })
}
if(require.main===module)for(const key of Object.keys(profiles))fs.writeFileSync(path.join(__dirname,key+'.bin'),build(key));
module.exports={build,carKit,profiles,designs};
