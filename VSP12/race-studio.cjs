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
const {cos,sin,PI,abs,max,min,sqrt,exp}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
function carKit(){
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
  add(m,new T.TubeGeometry(curve,max(5,pts.length*2),r,5,false))
 }
 function ell(m,x,y,z,a,b,c){
  add(m,new T.SphereGeometry(1,18,10).scale(a,b,c).translate(x,y,z))
 }
 function pack(meta,transform){
  const blocks=[];meta.chunks=[];
  for(const [key,{p,n,i}] of buckets){
   if(transform&&!key.endsWith('*')){
    for(let i=0;i<p.length;i+=3){
     const point=transform(p[i]/10000,p[i+1]/10000,p[i+2]/10000);
     for(let k=0;k<3;k++)p[i+k]=Math.round(point[k]*10000)
    }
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
 function wheels(R,W,style){
  const count=[5,7,5,10,5,6][style%6],wide=R*.345,side=W-.021,outer=.734*R;
  for(const s of [-1,1]){
   const cyl=(m,r,d,z)=>add(m+'*',new T.CylinderGeometry(r,r,d,48).rotateX(PI/2).translate(0,0,s*z));
   const rim=(m,r,t,z)=>add(m+'*',new T.TorusGeometry(r,t,6,56).translate(0,0,s*z));
   const section=[[.67,-2],[.86,-2],[.948,-1.94],[.995,-1.74],[1,-1.6],[1,-.38],[.988,-.22],[.944,-.08],[.85,0],[.74,-.034],[.69,-.14],[.67,-2]];
   patch('tire*',68,section.length-1,(t,v,i,j)=>[R*section[j][0]*cos(tau*t),R*section[j][0]*sin(tau*t),s*(side+wide*section[j][1])]);
   for(const z of [.82,.922])rim('disc',R*z,.002,side-.001);
   cyl('black',outer,.024,side-.076);cyl('disc',outer*.814,.013,side-.054);
   rim('chrome',outer,.008,side-.004);rim('metal',outer*.949,.005,side-.016);
   for(let j=0;j<count;j++){
    const a=tau*j/count;
    const point=(t,d,x)=>[outer*(cos(a)*t-sin(a)*d),outer*(sin(a)*t+cos(a)*d),s*(side+x)];
    const split=style%2===0||count<=6;
    for(const dir of split?[-1,1]:[0]){
     const w=split?.047:.079;
     const spoke=(v,u)=>point(.14+v*.83,.067*v+dir*(.035+.098*v)+w*u,-.019+.019*sin(v*2.7));
     patch('metal*',3,6,(u,v)=>spoke(v,u*2-1));
     for(const edge of [-1,1])patch('iron*',2,5,(u,v)=>{let p=spoke(v,edge);p[2]-=s*u*.024;return p});
     stroke('chrome*',seq(5,v=>spoke(v,-.85)),.0023)
    }
   }
   cyl('iron',.051,.045,side-.025);cyl('metal',.032,.014,side-.001);
   cyl('black',.022,.006,side+.006);
   for(let j=0;j<20;j++)ell('black*',outer*.724*cos(tau*j/20),outer*.724*sin(tau*j/20),s*(side-.045),.006,.006,.003);
   
   for(let j=0;j<5;j++)ell('black*',.041*cos(tau*j/5),.041*sin(tau*j/5),s*(side-.003),.006,.006,.003)
  }
 }
 return {add,patch,stroke,ell,pack,wheels}
}

function build(key){
 const [length,width,h,wb,over,R,back,front,tail,rh,fh,cowl,roof,bp]=profiles[key];
 const {patch,stroke,ell,pack,wheels}=carKit(),L=length/2,W=width/2,axles=[L-over,L-over-wb];
 const audi=key.startsWith('a'),bm=key.startsWith('x'),vw=key.startsWith('g'),seat=key.startsWith('l'),sk=key.startsWith('o');
 const hatch=vw||seat||bm,old=['a6-c6','a4-b8','x5-e70','golf6','octavia-a5'].includes(key);
 const floor=bm?.251:.162,cut=R+(bm?.069:.041),bf=bm?.248:.245,br=hatch?.174:.223;
 const belt=x=>mix(back,front,clamp((x-tail)/(cowl-tail)));
 const deck=x=>belt(x)-(.15+(vw?.041:0))*clamp((x-cowl)/(L-cowl))**1.55-.032*smooth((tail-x)/(L+tail))+.012;
 const crown=(x,z)=>deck(x)-.038*z*z+.017*exp(-(((z-.67)/.094)**2))-.054*smooth((z-.82)/.18);
 const nose=(dir,z)=>dir*(L-(dir>0?bf:br)*(.52*z*z+.48*z**8));
 const taper=(x,y)=>.012*(x/L)**4+.029*(1-smooth((y-floor)/.15))+.022*smooth((y-belt(x)+.162)/.143);
 const dist=x=>min(...axles.map(a=>abs(x-a)));
 const skin=(x,y)=>W-taper(x,y)-.018*exp(-((y-floor-.119)**2)/.014)-.009*exp(-((y-belt(x)+.267)**2)/.014)+.024*exp(-((Math.hypot(dist(x),max(0,y-R))-cut-.023)**2)/.0024)+.006*exp(-((y-belt(x)+.147)**2)/.00038);
 const flank=(x,y,s,d=0)=>[x,y,s*(skin(x,y)+d)];
 const sill=x=>dist(x)<cut?R+sqrt(max(0,cut*cut-dist(x)**2)):floor;
 const edge=(x,t)=>crown(x,abs(t));
 const F=(dir,z,t,d=0)=>{
  let x=nose(dir,abs(z)),y=mix(floor,edge(x,z),t);
  const relief=.049*(1-smooth(t/.14))+.052*smooth((t-.65)/.35)+.021*exp(-((t-.52)**2)/.005);
  return [x+dir*(d-relief*(1-abs(z)**6)),y,z*skin(x,y)]
 };
 const xs=seq(116,t=>mix(-L+br,L-bf,t));
 for(let a of axles)for(let s of [-1,1])for(let t of [0,.0001,.001,.004,.01,.02,.034,.054,.084,.1,.152])xs.push(a+s*(cut-t));
 xs.sort((a,b)=>a-b);
 function cap(u,z){
  const x=mix(nose(-1,abs(z)),nose(1,abs(z)),u),y=edge(x,z);
  return [x-(z**6-1)*(-.052)*(u**14-(1-u)**14),y,z*skin(x,y)]
 }
 patch('paint',82,44,(u,v)=>cap(u,2*v-1));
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
   patch(bm?'iron':'paint',54,4,(t,v)=>arch(t,v*(bm?.052:.021)));
   patch('black',54,3,(t,v)=>{let p=arch(t,0);p[2]-=s*v*.34;return p});
   stroke('dark',seq(38,t=>arch(t,0)),.006);
   patch('black',32,3,(t,v)=>[a+cut*cos(PI*t),floor+v*(R-floor+cut*sin(PI*t)),s*(W-.295)])
  }
  for(const off of [.019,.064])stroke(off<.05?'dark':bm?'chrome':'paint',seq(18,t=>flank(mix(axles[1]+cut,axles[0]-cut,t),floor+off,s)),.012);
  for(const [top,bot] of [[bp,bp+.05],[cowl-.145,axles[0]-cut-.11],[axles[1]+.053,axles[1]+cut+.054]]){
   const curve=seq(32,t=>{
    const x=mix(top,bot,smooth(t*1.72)),y=mix(belt(x)-.048,floor+.054,t);
    return flank(x,max(y,sill(x)+.004),s,.001)
   });stroke('iron',curve,.0036)
  }
  for(const x of [bp+.163,axles[1]+.39]){
   const y=belt(x)-.19,z=s*skin(x,y);
   ell('iron',x,y,z,.096,.018,.009);ell('paint',x,y+.006,z+s*.007,.087,.014,.017)
  }
  // Wrap the outer corner of each lens onto the wing.
  for(const end of [-1,1]){
   const head=end>0,depth=head?(bm?.19:.142):(bm?.32:seat?.257:vw?.244:.31);
   const corner=(u,v,d=.008)=>{
    const x0=nose(end,1),x=x0-end*(depth*u-.001);
    const top=edge(x0,1)-(head?.049:.096),bottom=top-(head?.106:old?.174:.139);
    const y=mix(bottom,top,v)+(head?.066:.029)*u+(1-v)*(head?.119:.116)*u**2;
    return flank(x,y,s,d)
   };
   patch(head?'lamp':'ruby',14,7,(u,v)=>corner(u,v));
   stroke(head?'led':'red',seq(12,t=>corner(t,.698,.016)),.009);
   if(!head){
    stroke('red',seq(11,t=>corner(t,.288,.016)),.008);
    stroke('ruby',seq(9,t=>flank(-L+br+t*.185,floor+.24+t*.018,s,.005)),.009);
   }
  }
  // Body-colour mirror shell with a black lower casting and indicator.
  const mx=cowl-.263,my=belt(mx)+.089;
  stroke('dark',[[mx+.049,my-.115,s*(W-.16)],[mx,my-.042,s*W],[mx-.03,my,s*(W+.037)]],.033);
  ell('dark',mx,my,s*(W+.049),.091,.066,.136);
  ell('paint',mx+.009,my+.019,s*(W+.049),.089,.061,.137);
  ell('glass',mx-.057,my+.002,s*(W+.049),.026,.05,.106);
  stroke('led',seq(8,t=>[mx+.096-.058*t*t,my+.007,s*(W+.05+.126*t)]),.004);
  stroke('iron',seq(30,t=>cap(mix(.5+cowl/length,.979,t),s*(.478+.28*(1-t)))),.0032)
 }
 // Greenhouse, swept pillars and separate glazing, crowned along both axes.
 const roofH=x=>h-(bm?.022:old?.058:.043)*((x-(rh+fh)/2)/((fh-rh)*.5))**2;
 const topW=x=>roof-.023*((x-(rh+fh)/2)/((fh-rh)*.5))**2;
 function lid(x,z){return [x,roofH(x)-.035*z*z,z*topW(x)]}
 patch('paint',32,24,(t,u)=>lid(mix(rh,fh,t),2*u-1));
 for(const dir of [-1,1]){
  const base=dir===1?cowl:tail,end=dir===1?fh:rh;
  function screen(z,v,lift=0){
   const x=base-dir*.093*z*z;
   const lower=[x,crown(x,.9*abs(z)),z*(W-.109)];
   let p=blend(lower,lid(end,z),v);
   p[1]+=.046*sin(v*PI)+lift;p[0]+=dir*(.034*sin(v*PI)+lift);return p
  }
  patch('paint',32,17,(t,v)=>screen(2*t-1,v));
  patch('glass',36,17,(t,v)=>screen((2*t-1)*(.941+.035*sin(PI*v)),.026+.942*v,.003));
  for(let v of [.026,.968])stroke('dark',seq(32,t=>screen((2*t-1)*.94,v,.006)),.009);
  if(dir<0&&hatch){
   patch('paint',22,8,(t,v)=>[rh-.173*v+.039,(h-.044)-.04*(2*t-1)**2+.03*sin(PI*v*.77),(2*t-1)*roof]);
   stroke('red',[[rh-.13,h-.028,-.208],[rh-.13,h-.028,.208]],.012);
   stroke('dark',seq(12,t=>screen(-.08+.54*t,.152+.058*t,.013)),.012)
  }
 }
 for(const s of [-1,1]){
  const cabin=(u,v,d=0)=>{
   const a=mix(tail+.093,rh,v),b=mix(cowl-.093,fh,v),x=mix(a,b,u);
   const p=mix(tail+.093,cowl-.093,u),q=mix(rh,fh,u);
   const y=mix(crown(p,.90),roofH(q)-.035,v)+.046*sin(v*PI);
   const z=mix(W-.109,topW(q),v)+.039*sin(PI*v)+.051*sin(PI*u)**.6*(1-v);
   return [x,y,s*(z+d)]
  };
  patch('paint',44,18,(u,v)=>cabin(u,v));
  patch('paint',44,3,(u,v)=>{let p=cabin(u,0);return blend(flank(p[0],edge(p[0],1),s),p,v)});
  for(const end of [0,1])patch('paint',4,18,(u,v)=>{
   const x=end?cowl-.093:tail+.093,p=cabin(end,v);
   return blend(p,[p[0]+(end?1:-1)*.034*sin(PI*v),p[1],p[2]],u)
  });
  function windowAt(u,v,d=.005){
   const left=(bm?.058:seat?.154:vw?.128:sk?.073:.059)+(hatch?.039:.078)*(1-smooth(v/.47))+.039*smooth((v-.67)/.33);
   const right=.967-.018*(1-smooth(v/.23))-.028*smooth((v-.68)/.32);
   return cabin(mix(left,right,u),.072+.849*v,d)
  }
  patch('glass',42,17,(u,v)=>windowAt(u,v));
  for(const k of [0,1]){
   const m=audi||bm?'chrome':'dark';
   stroke(m,seq(34,u=>windowAt(u,k,.008)),.009);stroke(m,seq(22,v=>windowAt(k,v,.008)),.009)
  }
  for(const [x,w,mat] of [[bp,.084,'dark'],[axles[1]+(bm?.31:.204),bm?.083:.022,bm?'paint':'dark']]){
   const panel=(t,v)=>{
    let a=windowAt(0,v),b=windowAt(1,v);
    return windowAt(clamp((x+(t-.5)*w+v*(x===bp?-.05:.12)-a[0])/(b[0]-a[0])),v,.014)
   };
   patch(mat,3,16,panel)
  }
  if(bm)stroke('metal',seq(26,t=>{let p=lid(mix(rh,fh,t),s*.856);p[1]+=.046*sin(PI*t)**.4;return p}),.019)
 }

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
  function emblem(z,y,r,m='chrome',offset=.038){
   stroke(m,seq(26,t=>map(z+r*cos(tau*t)/W,y+r*sin(tau*t)/(edge(nose(dir,z),z)-floor),offset)),.006)
  }
  const both=pts=>[...pts,...pts.slice().reverse().map(([z,y])=>[-z,y])];
  const wide=key==='a6-c8',g8=key==='golf8',newX=key==='x5-g05',round=key==='a6-c6';
  if(frontEnd){
   if(audi){
    const gw=wide?.575:round?.417:old?.465:.518;
    const grille=both([[gw-.095,.132],[gw,.262],[gw+.024,old?.724:.581],[gw-.062,.883]]);
    insert('black',grille,'chrome');
    for(let j=0;j<8;j++){
     let y=.197+j*.085,z=gw-.041+.045*sin(j*PI/7);
     stripe(j%2?'rim':'metal',[[-z,y],[z,y]],.008,.021)
    }
    if(round)for(let k=-4;k<=4;k++)stripe('rim',[[k*.083,.18],[k*.083,.81]],.004,.022);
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
   if(wide)stripe('chrome',[[-.94,.808],[.94,.808]],.011)
  }
  for(const s of [-1,1]){
   const half=points=>points.map(([z,y])=>[s*z,y]);
   if(frontEnd){
    if(bm){
     const x=newX?.45:.365,y=newX?.465:.565;
     insert('black',half([[.025,.849],[x-.075,.858],[x,.79],[x-.016,y+.065],[x-.091,y],[.084,y],[.025,y+.06]]),'chrome');
     for(let j=0;j<8;j++){
      const z=.066+(x-.134)*j/7;
      stripe('metal',half([[z,y+.036],[z+.011,.823]]),.008)
     }
    }
    const inner=audi?(wide?.591:round?.454:old?.488:.545):bm?(newX?.455:.389):.46;
    const hi=old?.884:.907,lo=g8?.668:old?.584:.638;
    const lens=key==='a6-c7'?[[inner,.803],[.994,.959],[.99,.771],[.841,.614],[.636,.644],[inner,.723]]:g8?[[.455,.829],[.662,.865],[.804,.935],[.989,.93],[.996,.709],[.819,.651],[.642,.695],[.527,.681]]:seat?[[.457,.84],[.994,.945],[.775,.594],[.597,.664]]:round?[[inner,.844],[.718,.916],[.999,.92],[.995,.678],[.833,.603],[.531,.587]]:
     [[inner,hi-.07],[.776,hi+.033],[.997,.933],[.998,.746],[.887,lo+.045],[inner+.121,lo],[inner,lo+.089]];
    insert('lamp',half(lens),'dark',.013);
    if(bm||old&&!seat){
     for(const z of [inner+.104,inner+.262]){
      emblem(s*z,.765,old?.054:.041,bm?'led':'chrome');
      const p=map(s*z,.765,.035);ell('led',...p,.014,.026,.026)
     }
    }else{
     for(let j=0;j<3;j++)stripe('metal',half([[inner+.062+j*.068,.776],[inner+.079+j*.068,.825]]),.014,.028)
    }
    const drl=key==='a6-c7'?[[.559,.741],[.678,.704],[.797,.695],[.927,.813],[.934,.877],[.711,.837]]:seat?[[.489,.824],[.908,.913],[.785,.651],[.612,.69]]:g8?[[.48,.825],[.692,.79],[.742,.866],[.923,.911]]:key==='a4-b9'?[[.565,.82],[.664,.849],[.692,.776],[.756,.861],[.92,.907]]:wide?[[.619,.758],[.726,.733],[.864,.799],[.945,.907]]:[[inner+.023,lo+.092],[inner+.14,lo+.044],[.863,lo+.115],[.932,.838]];
    stripe('led',half(drl),.012,.041);
    const vent=half(old?[[.542,.143],[.556,.321],[.813,.36],[.865,.204],[.831,.154]]:bm?[[.535,.15],[.597,.456],[.916,.51],[.917,.119],[.748,.093]]:seat?[[.55,.122],[.599,.321],[.906,.465],[.803,.134]]:[[.556,.168],[.601,.367],[.86,.432],[.903,.165],[.827,.112]]);
    insert('dark',vent,'iron');
    for(let k=0;k<3;k++)stripe(k===1?'rim':'iron',half([[.607,.198+k*.059],[.853,.191+k*.073]]),.009);
    stripe(old?'chrome':'iron',half([[.55,.137],[.888,.1],[.93,.178]]),.011)
   }else{
    const f=wide?.217:seat?.298:bm?.29:vw?.376:sk?(old?.547:.277):round?.365:key==='a6-c7'?.256:.342;
    const low=sk&&old?.422:seat?.649:newX?.689:old?.54:.612;
    const rear=seat?[[f,.791],[.998,.874],[.992,.669],[.675,.603],[.427,.682]]:bm?[[f,.803],[.996,.856],[.999,.653],[.635,low-.031],[.59,.685],[f,.688]]:sk&&old?[[f,.867],[.997,.9],[.999,.669],[.84,.438],[.629,.45]]:round?[[f,.779],[.743,.885],[.997,.859],[.998,.66],[.805,.567],[.504,.591]]:[[f,.811],[.81,.879],[.999,.881],[.999,.691],[.88,low],[f+.096,low+.031],[f,.731]];
    insert('ruby',half(rear),'dark');
    const arc=sk?(old?[[.909,.822],[.606,.806],[.658,.504],[.85,.512]]:[[.949,.827],[.398,.777],[.492,.703],[.878,.657]]):newX?[[.325,.742],[.677,.736],[.75,.812],[.94,.816]]:bm?[[.345,.789],[.872,.833],[.949,.746],[.687,.72],[.626,.665],[.445,.671]]:seat?[[.343,.792],[.893,.855],[.913,.726],[.65,.673],[.343,.792]]:[[f+.028,.775],[.765,.814],[.918,.788],[.856,low+.065],[f+.146,low+.091]];
    stripe('red',half(arc),.017,.03);
    if(wide||g8||sk&&!old)for(let j=0;j<4;j++)stripe('red',half([[.726+j*.042,.775],[.754+j*.042,.716]]),.007,.032);
    stripe('ruby',half([[.674,.289],[.909,.32]]),.011);
    const end=map(s*.578,.106,.026);
    ell('chrome',...end,.031,.042,.084);end[0]-=.013;ell('black',...end,.028,.033,.074)
   }
  }
  const badge=frontEnd?(bm?.949:.716):.777;
  if(audi)for(let j=0;j<4;j++)emblem((j-1.5)*.069,badge,.04,'chrome',.043);
  else if(seat){
   stripe('chrome',[[-.052,badge+.055],[.036,badge+.055],[.047,badge+.021],[-.022,badge+.021],[.042,badge-.048],[-.042,badge-.048]],.011,.052)
  }else{
   const p=map(0,badge,.042);ell('black',...p,.013,.055,.055);
   emblem(0,badge,.054);
   if(vw)for(const s of [-1,1])stripe('chrome',[[.022*s,badge+.062],[0,badge],[.019*s,badge-.046],[.049*s,badge+.031]],.005,.059);
   else if(bm)for(const a of [-1,1])stripe('led',[[0,badge],[a*.022,badge+a*.024]],.014,.056);
   else stripe('metal',[[-.036,badge+.026],[.014,badge-.033],[.04,badge-.033]],.012,.057)
  }
  const y=frontEnd?.477:.476;
  insert('plate',both([[.253,y-.068],[.259,y-.053],[.259,y+.061],[.25,y+.072]]),'rim',.039);
  for(const glyph of [
   [[-.142,.042],[-.103,-.042],[-.066,.042]],
   [[.033,.04],[-.028,.04],[-.031,.004],[.028,-.005],[.028,-.04],[-.035,-.04]],
   [[.07,-.04],[.07,.041],[.133,.041],[.133,-.008],[.072,-.008]]
  ])stripe('led',glyph.map(([z,v])=>[z,y+v]),.006,.056)
 }
 wheels(R,W,Object.keys(profiles).indexOf(key));
 const name=audi?'Audi '+key.slice(0,2).toUpperCase():bm?'BMW X5':vw?'Volkswagen Golf':seat?'SEAT Leon':'Škoda Octavia';
 return pack({title:name+' '+(vw?key.slice(4):key.split('-')[1].toUpperCase()),author:'VS Performance',studio:true,generic:true,length,width:width+.21,height:h,R,axles},(x,y,z)=>{
  const v=abs(z)/W,e=x<0?-1:1,overhang=smooth((abs(x)-L+.62)/.54);
  const reach=overhang*smooth((v-.575)/.437);
  const foot=1-smooth((y-floor)/.23),lip=smooth((y-(x<0?back:front)+.226)/.224);
  const trim=smooth((v-.864)/.16)*overhang;
  const delta=(old?.061:.037)*reach+.021*trim+overhang*(foot*.081+lip*.029);
  return [x-e*delta,y+overhang*foot*(e===1?.018:bm?.134:.072),z*(1-trim*.035-.024*reach-.021*overhang*foot)]
 })
}
if(require.main===module)for(const key of Object.keys(profiles))fs.writeFileSync(path.join(__dirname,key+'.bin'),build(key));
module.exports={build,carKit,profiles};

