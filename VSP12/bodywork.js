// Illustrative proportions in metres, not homologation or CAD dimensions.
// Length, width, height, axle spacing. Specific series override the class silhouette.
function bodySpec(c){
 const b=c.brand,n=c.name,g=c.gen||'',model=b+' '+n;
 const types={
  sedan:[4.72,1.84,1.44,2.81],saloon:[5.05,1.93,1.47,3],compact:[4.4,1.8,1.42,2.65],
  estate:[4.89,1.9,1.45,2.88],lift:[4.89,1.91,1.41,2.91],coupe:[4.58,1.87,1.35,2.73],
  hatch:[4.26,1.8,1.45,2.62],mini:[3.92,1.74,1.45,2.49],sport:[4.35,1.86,1.29,2.56],
  super:[4.48,1.97,1.2,2.66],wedge:[4.55,2,1.16,2.67],crossover:[4.49,1.85,1.65,2.68],
  suv:[4.86,1.95,1.75,2.9],fastSUV:[4.87,1.99,1.68,2.91],large:[5.07,2,1.87,3.01],
  box:[4.77,1.95,1.95,2.86],truck:[5.36,1.93,1.84,3.19],van:[5.13,1.96,2.02,3.13]
 };
 let type='sedan';
 if(/^(Amarok|Hunter|Hilux|GWM Poer|L200|X Class|T6$)/.test(n)||model==='JAC T9')type='truck';
 else if(/^(Multivan|Sharan|Touran|Caddy|Caravelle|Roomster|Kangoo|Grandis|H-1|Grand Starex|Sprinter|Citan|V Class|Viano|Vito|R Class|Caddy|Meriva|Zafira|Verso|Stavic|GN8)/.test(n)||model==='GAC M8')type='van';
 else if(/^(G Class|Wrangler|Defender|BJ40|Tank 300|T2$|H9$|Dargo)/.test(n))type='box';
 else if(/^(X[46]|Q8|RS Q8|SQ8|GL[CE] Coupe|Urus|F7x|CS85|Purosangue|FX|QX70|Range Rover Velar)/.test(n))type='fastSUV';
 else if(/^(X7|XM|G[L]S? Class|Land Cruiser|LX$|GX$|Range Rover$|Discovery$|Q7|SQ7|Escalade|Bentayga|Tank|Explorer|H5|H7|Pajero|Grand Cherokee|Mohave|Commander|Pathfinder|XC90|H3$|GS8|VX$)/.test(n)&&model!=='HONGQI H5')type='large';
 else if(/^(X[135]|Q[235]|SQ[25]|RS Q3|GL|ML|M Class|Macan|Cayenne|Touareg|Tiguan|Atlas|T-Roc|T-Cross|Taigo|Yeti|Formentor|Range|Discovery|Freelander|Kodiaq|Kamiq|RAV|Qashqai|CX-|Tiggo|XC|F7|SRX|Fortuner|Kuga|Santa Fe|Sportage|Sorento|Soul|Karoq|Duster|Tucson|Stelvio|X[57]0|CS|UNI-|MX$|Bestune|T77|T99|EcoSport|GS|Cityray|Coolray|EX5|Monjaro|Okavango|Jolion|HS|Creta|ix|EX$|QX|J[678]|F-Pace|Cherokee|Compass|Renegade|Dash|T1|X[379]|NX|RX|S6PRO|Levante|Countryman|Paceman|ASX|Outlander|Murano|Juke|X-Trail|C[57]$|Antara|Mokka|Koleos|S0|Actyon|Korando|Kyron|Nomad|Rexton|Tivoli|G05 Pro|T[4789]$|K[45]0|0[57]$|X-Cross)/.test(n)&&model!=='Lexus GS'||model==='Haval M6'||model==='EXEED LX')type=c.mass>1730?'suv':'crossover';
 else if(/^(RS4|RS6|V[4679]0|FF|GTC 4|Clubman)/.test(n))type='estate';
 else if(/^(A1$|S1$|Polo|Fabia|MiTo|Getz|Cooper|Corsa|Swift|Clio|Fiesta|Fortwo|Forfour|Beetle)/.test(n))type='mini';
 else if(/^(Golf|A[23]$|RS3|S3$|1er|Leon|Altea|Giulietta|Focus|Ceed|A Class|B Class|i30|Veloster|Astra|Megane|Auris|C30|Q30|Scirocco)/.test(n)||model==='Mazda 3'||model==='Mazda 3-6 MPS')type='hatch';
 else if(/^(A7|S7|RS7|Panamera|Stinger|Arteon|Passat CC|CLS|AMG GT 4|Insignia|Superb|Octavia|Rapide)/.test(n))type='lift';
 else if(/^(Aventador|Huracan|Gallardo|SF90)/.test(n))type='wedge';
 else if(/^(R8|i8|458|488|F8|4C)/.test(n)||b==='McLaren')type='super';
 else if(/^(911|Boxster|Cayman|TT|GT86|Supra|Z4|F-Type|SLS|AMG GT|SL|Roadster)/.test(n)||b==='Ferrari')type='sport';
 else if(/^(1M|2er|4er|6er|8er|M[2468]|A5|S5|RS5|Continental GT|Mustang|Genesis Coupe|Q60|XK|RC|GranTurismo|CL Class|CLK|CLC|Eos)/.test(n))type='coupe';
 else if(/^(7er|A8|S8|S Class|XJ|LS|Maybach|G90|Quattroporte|Continental|Flying|Mulsanne|Equus)/.test(n))type='saloon';
 else if(/^(Jetta|CLA|Accent|Rapid|Lancer|Fluence)/.test(n))type='compact';
 if(b==='Infiniti'&&['Q50','Q70'].includes(n))type='sedan';
 if(['X2','TXL','H6','400'].includes(n))type=n==='X2'?'fastSUV':'suv';
 if(n==='Phaeton')type='saloon';
 if(n==='C70')type='coupe';
 if(n==='V40-V40 CC')type='hatch';
 if(g==='E82'||g==='E8X LCI'&&/coupe/i.test(c.engine))type='coupe';
 if(g==='F44')type='compact';
 if(n==='Fortwo')types.mini=[2.7,1.64,1.55,1.85];
 if(n==='Sprinter')types.van=[5.92,2.03,2.44,3.66];
 const presets={
 'BMW 1M':[4.38,1.8,1.42,2.66],'BMW M2':g==='G87'?[4.58,1.89,1.4,2.75]:[4.47,1.85,1.41,2.69],
 'BMW 2er':g==='G42'?[4.55,1.84,1.39,2.74]:g==='F44'?types.compact:[4.43,1.77,1.41,2.69],
 'BMW M3':g==='G80'?[4.79,1.9,1.43,2.86]:[4.67,1.87,1.42,2.81],
 'BMW M4':g.startsWith('G')?[4.79,1.89,1.39,2.86]:[4.67,1.87,1.38,2.81],
 'BMW M5':g==='F10'?[4.91,1.89,1.46,2.96]:[4.98,1.9,1.47,2.98],
 'BMW M6':[4.9,1.9,1.37,2.85],'BMW X5M':[4.94,2.02,1.75,2.97],
 'Audi R8':g==='42'?[4.43,1.9,1.25,2.65]:[4.43,1.94,1.24,2.65],
 'Audi RS6':g==='C8'?[5,1.95,1.46,2.93]:[4.98,1.94,1.46,2.92],
 'Audi RS7':g==='4K'?[5.01,1.95,1.42,2.93]:[5.01,1.91,1.42,2.92],
 'Audi RS4':[4.78,1.87,1.44,2.83],'Audi RS3':[4.34,1.85,1.42,2.63],
 'Volkswagen Golf GTI':[4.27,1.8,1.44,2.63],'Volkswagen Golf R':[4.28,1.8,1.44,2.63],
 'Porsche 911':[4.51,1.85,1.3,2.45],'Mercedes G Class':[4.82,1.94,1.97,2.89],
 'Lamborghini Aventador':[4.78,2.03,1.14,2.7],'Lamborghini Huracan':[4.46,1.93,1.17,2.62]
 };
 const ranges={
  'BMW 3er':[4.65,1.82,1.43,2.81],'BMW 5er':[4.93,1.87,1.47,2.97],'BMW 7er':[5.16,1.91,1.48,3.07],
  'BMW X3':[4.71,1.89,1.67,2.86],'BMW X5':[4.89,1.97,1.76,2.96],'BMW M8':[4.87,1.91,1.36,2.83],
  'Audi A3':[4.32,1.79,1.43,2.63],'Audi S3':[4.33,1.79,1.4,2.63],'Audi A6':[4.94,1.89,1.46,2.91],
  'Audi A8':[5.14,1.95,1.46,2.99],'Audi S8':[5.14,1.95,1.46,2.99],'Audi SQ5':[4.65,1.91,1.63,2.82],
  'Audi Q5':[4.67,1.89,1.66,2.82],'Audi RS Q3':[4.43,1.85,1.58,2.61],'Audi TT':[4.18,1.83,1.35,2.51],
  'Porsche Macan':[4.69,1.92,1.63,2.81],'Porsche Cayenne':[4.91,1.97,1.7,2.9],'Porsche Panamera':[5.05,1.94,1.42,2.95],
  'Volkswagen Touareg':[4.85,1.96,1.72,2.89],'Volkswagen Tiguan':[4.48,1.84,1.66,2.68],
  'Bentley Continental GT':[4.81,1.94,1.4,2.75],'Ford Mustang':[4.78,1.91,1.38,2.72],
  'Mercedes A Class':[4.34,1.8,1.43,2.7],'Mercedes C Class':[4.7,1.81,1.44,2.84],'Mercedes E Class':[4.93,1.86,1.46,2.94],
  'Mercedes S Class':[5.19,1.91,1.5,3.12],'Mercedes AMG GT':[4.55,1.94,1.29,2.63],
  'MINI Cooper':[3.84,1.73,1.41,2.49],'Toyota Supra':[4.38,1.85,1.29,2.47],
  'Lamborghini Urus':[5.11,2.02,1.64,3],'Škoda Octavia RS':[4.69,1.81,1.45,2.68]
 };
 const [length,width,height,base]=presets[model]||ranges[model]||types[type];
 return {type,length,width,height,base}
}

function coachwork(ctx,c,color){
 const {T,scene,group,mesh,phong,solid,box,pipe,panels,tex,halo,batch,metal,iron,carbon,rubber,windowMat,white,red,glow}=ctx;
 const pi=Math.PI,sides=[-1,1],{type,length,width,height:h,base}=bodySpec(c);
 const L=length/2,w=width/2,n=c.name,b=c.brand,audi=b==='Audi',bm=b==='BMW',merc=b==='Mercedes',vw=b==='Volkswagen',porsche=b==='Porsche',r8=n==='R8',wagon=type==='estate',van=type==='van',boxy=type==='box'||van,truck=type==='truck',suv=boxy||truck||['suv','large','fastSUV','crossover'].includes(type),hatch=['hatch','mini'].includes(type),long=boxy||wagon||hatch||suv&&!truck&&type!=='fastSUV',fast=type==='fastSUV'||type==='lift',exotic=['super','wedge'].includes(type),sport=type==='sport'||exotic,coupe=sport||type==='coupe',rs=audi&&n.startsWith('RS'),mcar=bm&&/^M|M$/.test(n),hot=rs||mcar||sport||c.values[0][0]>=400||/GTI|Golf R/.test(n);
 const R=van?.365:suv?(h>1.79?.409:.379):sport?.343:hot?.342:hatch?.315:.329;
 const shoulder=h*(boxy?.607:van?.58:long?.643:exotic?.681:suv?.646:.664);
 const car=group(scene),body=group(car),wheels=[],finish=phong(color,89,.205),shade=phong(0x121a29,67,.33),seam=solid(0x172034),tail=phong(0x690312),brake=solid(0xff3d28);
 const lip=suv?.213:sport?.092:.126;
 const center=truck?-.12:bm&&!suv?.094:r8?-.06:van?.08:0;
 const front=center+base/2,rear=center-base/2;
 const axles=[rear,front],arch=R+(suv?.079:.042);
 const bulge=t=>Math.exp(-((t*L-front)**2)/.133)+Math.exp(-((t*L-rear)**2)/.133);
 const half=t=>w*(.972+(hot?.036:.024)*bulge(t)-.024*t**8);
 const belt=t=>shoulder+.035*bulge(t)-.046*t-(sport?.16:.083)*Math.max(0,t)**3-.044*t**8;
 const inset=(z,t)=>Math.pow(Math.abs(z),4)*(boxy?.064:exotic?.249:.184)+.04*Math.abs(z)**2;
 function flank(t,z){return t*L-Math.sign(t)*Math.abs(t)**6*inset(z,t)}
 const capY=(t,z)=>belt(t)+.031*(1-z*z)-.038*Math.abs(z)**5-.043*Math.abs(t)**24+.016*Math.exp(-((Math.abs(z)-.62)**2)/.008)*Math.max(0,t);
 const round=v=>v<.35?-.059*((.35-v)/.35)**2:v>.804?-.068*((v-.804)/.196)**2:0;
 const rows=[];
 for(let j=0;j<=146;j++){
  const t=j/73-1,x=t*L,y=belt(t);
  const d=Math.min(...axles.map(a=>Math.abs(x-a)));
  const low=d<=arch?R+Math.sqrt(arch*arch-d*d):lip;
  const side=[[.948,low],[.995,low+.014],[.988,Math.max(low+.018,lip+.095)],[.977,Math.max(low+.019,y*.661)],[.996,Math.max(low+.022,y-.17)],[1,Math.max(low+.024,y-.145)],[.992,Math.max(low+.025,y-.095)],[.961,capY(t,.961)],[.902,capY(t,.902)],[.821,capY(t,.821)],[.62,capY(t,.62)],[.55,capY(t,.55)-.009],[.46,capY(t,.46)]];
  const profile=[...side,[0,capY(t,0)],...side.slice().reverse().map(([z,y])=>[-z,y])];
  rows.push(profile.map(([z,y])=>[flank(t,z)+Math.sign(t)*Math.abs(t)**9*round((y-lip)/(capY(t,z)-lip)),y,z*half(t)]))
 }
 panels(body,finish,rows);
 box(body,carbon,0,lip+.034,0,length-.24,.069,width*.82);
 // The roof, windshields and side windows share the same curved seams.
 const rearBase=truck?-.32:long?-.982:fast||sport?-.934:coupe?-.818:-.739;
 const rearTop=truck?-.305:long?(boxy?-.903:hatch?-.746:-.799):fast?-.46:sport?-.385:coupe?-.426:-.51;
 const noseTop=van?.548:boxy?.37:truck?.18:exotic?.11:bm&&!suv?.083:hatch?.245:.164;
 const noseBase=van?.857:boxy?.549:truck?.45:exotic?.671:sport?.523:bm&&!suv?.47:hatch?.62:.525;
 const beltZ=boxy?.952:.908,roofZ=boxy?.898:long?.772:sport?.68:.731;
 const top=(t,z)=>h-.072*z*z-(boxy?.039:.184)*((t-(rearTop+noseTop)/2)/(noseTop-rearTop))**2;
 const foot=(t,z)=>[flank(t,z),capY(t,z)+.004,z*half(t)];
 const crown=(t,z)=>[t*L,top(t,z),z*w*roofZ];
 const mix=(a,b,t)=>a.map((v,k)=>v*(1-t)+b[k]*t);
 const roofSkin=[];
 for(let j=0;j<=16;j++){
  const t=rearTop+(noseTop-rearTop)*j/16;
  roofSkin.push(Array.from({length:15},(_,l)=>crown(t,1-l/7)))
 }
 panels(body,mcar||exotic?shade:finish,roofSkin);
 for(const s of sides){
  const A=s<0?rearBase:noseBase,B=s<0?rearTop:noseTop;
  const glass=[];
  for(let i=0;i<=10;i++){
   const u=i/10;
   glass.push(Array.from({length:21},(_,j)=>{
    const z=1-j/10,v=mix(foot(A,z*beltZ),crown(B,z),u);
    v[0]+=s*Math.sin(u*pi)*.046*(1-.5*z*z);v[1]+=.021*Math.sin(u*pi);return v
   }))
  }
  panels(body,windowMat,glass);pipe(body,finish,glass.at(-1),.019);
  pipe(body,carbon,glass[0],.014);
  if(s<0&&long){
   const deck=glass[0].map(([x,y,z])=>[x-.021,y-.069,z]);
   panels(body,finish,[glass[0],deck]);pipe(body,red,glass[9].slice(8,13),.011)
  }
  if(truck)box(body,carbon,-L*.65,shoulder+.023,0,L*.596,.056,1.56)
 }
 for(const s of sides){
  const glass=[],upper=[],lower=[];
  for(let j=0;j<=36;j++){
   const u=j/36,t=rearBase+(noseBase-rearBase)*u,r=rearTop+(noseTop-rearTop)*u;
   const lo=foot(t,s*beltZ),hi=crown(r,s);
   hi[1]-=.018*(Math.exp(-((u-.021)**2)/.003)+Math.exp(-((u-.989)**2)/.005));
   lower.push(lo);upper.push(hi);
   glass.push(Array.from({length:9},(_,k)=>{
    const p=mix(lo,hi,k/8);p[2]+=s*.029*Math.sin(k*pi/8)*Math.sin(u*pi);return p
   }))
  }
  panels(body,windowMat,glass);
  pipe(body,hot?carbon:metal,lower,.014);pipe(body,finish,upper,.034);
  const border=(arr,q)=>arr.map(([x,y,z],i)=>[x+q*.022*Math.sin(i*pi/8),y+.015*Math.sin(i*pi/8),z]);
  const back=border(glass[0],-1),ap=border(glass.at(-1),1);
  pipe(body,finish,back,exotic?.119:boxy?.055:.081);pipe(body,finish,ap,.046);
  panels(body,finish,[back,glass[1],glass[2],glass[long?3:4]]);
  const pillar=coupe||truck?17:20;
  const B=glass[pillar].map(([x,y,z],j)=>[x+(j/8-.5)*.11,y,z+s*.01]);
  pipe(body,carbon,B,coupe?.023:.05);
  if(long&&!truck)pipe(body,carbon,glass[9],.038);
  if(bm&&!long)pipe(body,metal,[lower[6],lower[4],glass[3][2],glass[4][3]],.013);
  const edge=(x,y)=>[x,y,s*half(x/L)*(.991+.008*Math.cos(8*(y-.74)))];
  const sideEnd=front-arch-.059,sideStart=truck?-.77:rear+arch+.051;
  const door=coupe?-.61:truck?-.13:B[0][0],rail=lip+.099;
  for(const x of [door,sideEnd,...(!coupe?[sideStart]:[])]){
   const y=belt(x/L)-.049;
   pipe(body,seam,[edge(x,y),edge(x+.028,y-.13),edge(x+.015,rail+.138),edge(x-.025,rail)],.006)
  }
  for(const x of [door+.14,...(!coupe?[sideStart+.12]:[])]){
   box(body,hot?carbon:metal,x,belt(x/L)-.144,s*half(x/L),.166,.021,.027)
  }
  const sill=Array.from({length:15},(_,k)=>edge(sideStart+(sideEnd-sideStart)*k/14,lip+.034));
  pipe(body,hot?carbon:finish,sill,.044);pipe(body,shade,sill.map(([x,y,z])=>[x,y+.058,z]),.008);
  const mx=Math.min(front-.24,noseBase*L-.234),my=shoulder+.018;
  pipe(body,carbon,[[mx+.046,my-.037,s*w*.872],[mx,my+.072,s*(w+.067)]],.029);
  const mirror=mesh(body,new T.SphereGeometry(1,18,10),hot?carbon:finish,mx,my+.086,s*(w+.082));mirror.scale.set(.108,.077,.139);
  const pane=mesh(body,new T.SphereGeometry(1,12,8),metal,mx-.064,my+.087,s*(w+.089));pane.scale.set(.05,.05,.106);
  if(wagon||suv&&long&&!boxy)pipe(body,metal,upper.slice(3,34).map(([x,y,z])=>[x,y+.072,z*.935]),.018);
  if(r8||type==='wedge'){
   const coords=[[-1.077,.748],[-.803,1.028],[-.614,.76],[-.779,.206],[-.956,.22]];
   const panel=coords.map(([x,y])=>[x,y,s*(y>.8?.846:.99)*w]);
   panels(body,carbon,[[panel[1],panel[2]],[panel[0],panel[2]],[panel[4],panel[3]]]);
   pipe(body,carbon,[panel[1],panel[2],panel[3]],.031)
  }

  for(const x of axles){
   const wheel=group(car,x,R,s*(w-.109));wheels.push(wheel);
   const cylinder=(mat,r,depth,z)=>{const a=mesh(wheel,new T.CylinderGeometry(r,r,depth,42),mat,0,0,s*z);a.rotation.x=pi/2};
   const torus=(r,t,z,mat)=>mesh(wheel,new T.TorusGeometry(r,t,8,48),mat,0,0,s*z);
   const rim=R*(hot?.777:suv?.673:.717);
   cylinder(rubber,R-.013,.227,0);torus(R-.036,.034,.096,rubber);
   cylinder(carbon,rim,.24,0);cylinder(iron,rim*.812,.252,0);
   torus(rim,.011,.133,metal);torus(rim-.018,.008,.135,iron);torus(rim*.73,.006,.132,metal);
   const spokes=bm?5:audi?5:merc?7:vw?5:sport?6:8;
   const paintRim=exotic||rs?iron:metal;
   for(let j=0;j<spokes;j++){
    const a=2*pi*j/spokes;
    for(const q of sides){
     const path=[[.12,0],[.5,q*.07],[.934,q*(bm?.264:.135)]].map(([m,k])=>[rim*m*Math.cos(a+k),rim*m*Math.sin(a+k),s*(.154-.02*m)]);
     pipe(wheel,paintRim,path,.013);if(hot)pipe(wheel,metal,path.map(([x,y,z])=>[x,y,z+s*.012]),.004)
    }
   }
   box(body,hot?brake:carbon,x-.116,R,s*(w+.022),rim*.243,rim*.8,.013);
   cylinder(carbon,.055,.05,.145);cylinder(metal,.029,.054,.147);batch(wheel);
   const archLine=Array.from({length:31},(_,j)=>{
    const dx=arch*Math.cos(j*pi/30);
    return [x+dx,R+arch*Math.sin(j*pi/30),s*half((x+dx)/L)*.991]
   });
   pipe(body,suv?carbon:finish,archLine,suv?.031:.018);
   const liner=archLine.map(([x,y,z])=>[x,y,z*.76]);
   panels(body,rubber,[archLine,liner])
  }
 }
 // Radius along each corner carries the lights, air intakes and diffuser around the fender.
 const badge=tex(512,108,(g,w,h)=>{
  g.fillStyle='#f0f3f5';g.fillRect(0,0,w,h);g.fillStyle='#0c1522';g.font='bold 78px Arial';g.textAlign='center';
  g.fillText(c.id===526?'M240i':n.toUpperCase(),256,82,475)
 });
 const number=new T.MeshBasicMaterial({map:badge});number.userData.ownMap=true;
 for(const end of sides){
  const nose=end>0,y=belt(end),wide=half(end),H=y-lip;
  const P=(u,v,d=0)=>[flank(end,u)+end*(d+round(v)),lip+v*H,u*wide];
  function patch(mat,u1,u2,v1,v2,d=.009,slope=0){
   const layers=[];
   for(let i=0;i<=12;i++){
    const f=i/12,u=u1+(u2-u1)*f;
    layers.push([P(u+f*slope,v1,d),P(u,v2,d)])
   }
   panels(body,mat,layers)
  }
  const cap=[];
  for(let j=0;j<=54;j++){
   const u=j/27-1;
   cap.push([P(u,.018),P(u,.08),P(u,.31),P(u,.47),P(u,.7),P(u,.781),P(u,.83),P(u,.851),[flank(end,u)+end*round(1),capY(end,u),wide*u]])
  }
  panels(body,finish,cap);
  const strip=(mat,a,b,h,r,d)=>pipe(body,mat,Array.from({length:22},(_,j)=>P(a+(b-a)*j/21,h,d)),r);
  strip(carbon,-.971,.971,.042,.034,.025);
  patch(carbon,-.793,.793,.048,nose?.303:.216,.02);
  if(nose){
   if(bm){
    const tall=/^G8/.test(c.gen)&&mcar;
    for(const s of sides){
     const h=tall?.144:.53,wide=tall?.355:.42;
     const outline=[[.029,.884],[wide-.065,.86],[wide,.783],[wide-.034,h+.071],[wide-.11,h],[.061,h],[.029,h+.06],[.029,.884]].map(([u,v])=>P(s*u,v,.038));
     pipe(body,hot?iron:metal,outline,.016);
     patch(rubber,.035*s,(wide-.025)*s,h+.019,.84,.025);
     for(let j=0;j<7;j++){
      const z=s*(.066+j*(wide-.122)/6);pipe(body,iron,[P(z,h+.044,.043),P(z,.837,.043)],.009)
     }
    }
   }else if(!porsche&&(!exotic||r8)){
    patch(carbon,-.548,.548,audi?.189:.466,.806,.023);
    for(let i=0;i<(merc?13:6);i++){
     if(audi&&(rs||r8)){
      for(let j=0;j<20;j++){
       const u=(j-10)*.052+(i%2?.023:0),v=.22+i*.092;
       pipe(body,iron,[P(u,v,.039),P(u+.013,v+.036,.039),P(u+.044,v+.036,.039),P(u+.055,v,.039)],.004)
      }
     }else if(merc)pipe(body,metal,[P(-.49+i*.081,.489,.037),P(-.49+i*.081,.799,.037)],.009);
     else strip(i===5&&vw&&n.includes('GTI')?red:iron,-.55,.55,(audi?.26:.48)+i*(audi?.092:.057),.008,.034)
    }
    if(audi)for(const s of sides)pipe(body,metal,[[s*.39,.18],[s*.54,.33],[s*.55,.66],[s*.43,.816],[0,.816]].map(([z,v])=>P(z,v,.039)),.01)
   }
  }else{
   if(r8||type==='wedge')patch(carbon,-.926,.926,.297,.834,.024);
   if(porsche||type==='lift'&&!audi||audi&&['C8','4K','D5'].includes(c.gen)||type==='wedge')strip(red,-.823,.823,.768,.014,.052);
   if(mcar||fast||rs||coupe&&!r8)strip(hot?carbon:finish,-.839,.839,.944,.017,.007);
   if(long){strip(carbon,-.793,.793,.977,.014,.014);strip(carbon,-.56,.12,1.051,.012,.002)}
   for(let j=-2;j<=2;j++)box(body,carbon,end*L,.5*lip+.086,j*.142,.082,.114,.017)
  }
  for(const s of sides){
   const inner=nose?(bm?.423:audi?.527:.49):boxy?.685:bm?.386:.464;
   const mid=boxy&&!nose?.513:nose?.696:.717;
   const lamp=(u,v,d=.052)=>P(s*u,mid+v,d);
   const lit=nose?white:red;
   patch(nose?carbon:tail,s*inner,s*.949,mid-.088,mid+.092,.032);
   if(bm&&!nose){
    pipe(body,lit,[[inner,.064],[inner+.021,-.021],[.608,-.041],[.895,.009],[.943,.065]].map(([u,v])=>lamp(u,v)),.018);
    pipe(body,lit,[lamp(.569,.035),lamp(.806,.041),lamp(.918,.074)],.009)
   }else if(audi){
    pipe(body,lit,[lamp(inner,.071),lamp(.715,.067),lamp(.895,.087),lamp(.952,.058)],.013);
    for(let j=0;j<6;j++)pipe(body,lit,[lamp(inner+.02+.059*j,-.049),lamp(inner+.05+.059*j,.02)],.01)
   }else if(boxy&&!nose){
    for(let j=-1;j<2;j++)pipe(body,lit,[lamp(.716,j*.05),lamp(.909,j*.05)],.014)
   }else if(porsche&&nose||bm&&nose||b==='MINI'&&nose){
    for(let j=0;j<(bm?2:1);j++){
     const pos=lamp(bm?.56+.238*j:.748,.01);
     const o=mesh(body,new T.TorusGeometry(bm?.052:.09,.013,6,24),lit,...pos);o.rotation.y=pi/2
    }
   }else{
    pipe(body,lit,[lamp(inner,.052),lamp(.674,.046),lamp(.938,.085)],.015);
    pipe(body,lit,[lamp(inner+.064,-.037),lamp(.701,-.031),lamp(.921,.032)],.011)
   }
   const sideX=L-(sport?.413:.377);
   pipe(body,lit,[lamp(.898,.069),lamp(.973,.083),[end*sideX,belt(end*sideX/L)-.119,s*half(end*sideX/L)]],.013);
   halo(body,...lamp(.728,.046,.09),nose?.92:.76,.33,nose?0xc2ecff:0xff0022,nose?.64:.84);
   if(nose)patch(carbon,s*.615,s*.905,.146,.426,.029);
   else{
    strip(red,s*.663,s*.86,.31,.009,.038);
    if(hot||s<0||suv||n.includes('GTI')){
     const count=mcar||exotic&&!r8||porsche||n==='Golf R'?2:1;
     for(let j=0;j<count;j++){
      const u=s*(.597+j*.125),pos=P(u,.142,.074);
      const rim=mesh(body,new T.TorusGeometry(rs||r8?.067:.049,.01,7,30),metal,...pos);
      rim.rotation.y=pi/2;if(rs||r8)rim.scale.x=1.57;
      const hole=mesh(body,new T.CircleGeometry(rs||r8?.067:.049,24),rubber,...pos);
      hole.rotation.y=-pi/2;hole.scale.x=rim.scale.x
     }
    }
   }
  }
  if(nose){
   for(const s of sides){
    const seamLine=Array.from({length:16},(_,j)=>{
     const t=noseBase+(1-noseBase)*j/15,z=s*(.757-.158*j/15);
     return [flank(t,z)+round(1)*t**9,capY(t,z)+.003,z*half(t)]
    });
    pipe(body,shade,seamLine,.005);
    pipe(body,finish,seamLine.map(([x,y,z])=>[x,y-.003,z-s*.026]),.01)
   }
  }else{
   const seamLine=Array.from({length:19},(_,j)=>P(j/14-.643,.346,.012));
   pipe(body,seam,seamLine,.006);
   if(!long&&!exotic)pipe(body,finish,seamLine.map(([x,y,z])=>[x,y-.029,z]),.018)
  }
  if(!nose){patch(shade,-.313,.313,.375,.592,.033);strip(metal,-.318,.318,.597,.009,.038)}
  const plate=mesh(body,new T.PlaneGeometry(.51,.112),number,...P(0,nose?.308:.48,.067));plate.rotation.y=end*pi/2
 }
 if(long||exotic){
  const x=rearTop*L-(long?.09:.96),y=long?h-.033:shoulder+.15;
  box(body,exotic?carbon:finish,x,y,0,.191,.041,1.48);
  if(exotic)for(const s of sides)box(body,carbon,x,y-.111,s*.528,.07,.224,.031)
 }
 batch(body);
 const shadow=mesh(car,new T.PlaneGeometry(length*1.56,width*1.91),new T.MeshBasicMaterial({map:glow,color:0x000000,transparent:true,opacity:.99,depthWrite:false}),0,.015,0);shadow.rotation.x=-pi/2;
 for(const s of sides){
  const pool=mesh(car,new T.PlaneGeometry(4,.98),new T.MeshBasicMaterial({map:glow,color:0xa9d9ff,depthWrite:false,transparent:true,opacity:.42,blending:T.AdditiveBlending}),L+1.23,.019,.55*s);
  pool.rotation.x=-pi/2
 }
 return {car,body,wheels,R,L,h}
}
