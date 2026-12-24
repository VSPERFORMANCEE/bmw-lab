// VSP original meshes. Catalogue groups in decreasing order of coverage.
const variants=[["a5-f5","a5-f5-fl"],
 ["q5-8r","q5-8r-fl"],
 ["a8-d4","a8-d4-fl"],
 ["panamera-970","panamera-970-fl","panamera-970-gts","panamera-970-turbo","panamera-970-fl-gts","panamera-970-fl-turbo"],
 ["zafira-c","zafira-c-fl"],
 ["saab-93","saab-93-fl"],
 ["x5-g05","x5-g05-m","x5-g05-fl","x5-g05-ms","x5-g05-fl-m","x5-g05-fl-ms"],
 ["golf6","golf6-r","golf6-gti"],
 ["5-f10","5-f10-m550"],
 ["kuga-2","kuga-2-fl"],
 ["giulia-952","giulia-952-qv"],
 ["cls-c218","cls-c218-fl","cls-c218-amg","cls-c218-fl-amg"],
 ["x1-f48","x1-f48-fl"],
 ["jetta-6","jetta-6-fl"],
 ["polo-5","polo-5-fl"],
 ["a1-8x","a1-8x-fl","a1-8x-quattro"],
 ["q5-fy","q5-fy-fl"],
 ["3-e90","3-e90-335"],
 ["panamera-971","panamera-971-fl","panamera-971-turbo","panamera-971-fl-gts","panamera-971-fl-turbo"],
 ["grand-wk2","grand-wk2-fl","grand-wk2-srt"]];
// Badge, cabin in metres, bumper radii / clearance / deck, side glass,
// shoulder crease heights & offsets, plate centres, wrap lengths & tips,
// wheel, roof lip, and front / rear lamp outlines (inboard z, lower,
// upper, outer lower & upper, heel z). Z and Y normalised to each end.
const shapes={
 'a5-f5':['A5',[.983,.883,-2.116,-1.035,.211,1.091,.657,-.234],[.242,.192,.135,.177,.065,.394],[.122,.079,.049,.041,.064,.076],
 [.864,.881,.833,.829,.729],[-.016,.028,-.009,.024,-.009],[.428,.539],[.153,.203,.044,.138],6,0,[.522,.647,.809,.716,.954,.649],[.323,.651,.802,.632,.893,.53]],
 'q5-8r':['Q5',[1.144,1.054,-2.17,-1.641,.317,1.172,.727,-.11],[.268,.161,.212,.192,.051,.445],[.126,.067,.041,.042,.036,.046],
 [.984,.975,.941,.934,.851],[-.009,.017,-.008,.018,-.012],[.421,.552],[.114,.176,.068,.207],5,.277,[.465,.577,.818,.644,.926,.533],[.342,.577,.786,.614,.866,.467]],
 'a8-d4':['A8',[1.022,.925,-1.972,-1.153,.296,1.238,.703,-.199],[.236,.171,.143,.174,.059,.438],[.129,.052,.04,.031,.011,.078],
 [.886,.893,.867,.848,.772],[-.008,.013,-.006,.011,-.01],[.467,.548],[.122,.185,.054,.153],2,0,[.487,.629,.838,.674,.91,.562],[.322,.645,.852,.637,.884,.442]],
 'panamera-970':['970',[1.027,.898,-2.286,-1.122,.163,1.085,.659,-.271],[.354,.268,.127,.234,.089,.473],[.139,.088,.054,.061,.088,.054],
 [.811,.899,.766,.816,.689],[-.025,.046,-.016,.043,-.021],[.383,.476],[.123,.228,.016,.133],3,0,[.511,.546,.854,.69,.97,.681],[.383,.645,.746,.73,.975,.615]],
 'zafira-c':['ZAFIRA',[1.092,.94,-2.206,-1.763,.499,1.519,.752,-.119],[.293,.116,.153,.211,.036,.472],[.101,.049,.036,.053,.045,.045],
 [.897,.964,.822,.83,.656],[-.012,.013,-.012,.018,-.016],[.441,.531],[.204,.221,.042,.142],0,.222,[.421,.552,.771,.682,.953,.675],[.375,.693,.823,.622,.903,.68]],
 'saab-93':['9-3',[.992,.888,-1.733,-.966,.288,1.211,.624,-.214],[.225,.17,.142,.159,.044,.32],[.125,.053,.043,.039,.023,.066],
 [.847,.842,.787,.803,.757],[-.012,.012,-.007,.014,-.008],[.434,.522],[.094,.11,.088,.191],1,0,[.536,.612,.819,.634,.873,.666],[.442,.57,.841,.538,.864,.589]],
 'x5-g05':['X5',[1.244,1.131,-2.288,-1.85,.347,1.236,.788,-.127],[.205,.132,.23,.157,.046,.428],[.125,.054,.034,.036,.023,.05],
 [1.046,1.079,1.011,1.031,.941],[-.013,.028,-.012,.022,-.011],[.386,.533],[.186,.232,.076,.212],5,.281,[.507,.639,.811,.721,.91,.72],[.331,.638,.798,.648,.879,.565]],
 'golf6':['GOLF',[1.019,.917,-1.99,-1.614,.259,1.168,.682,-.127],[.238,.128,.145,.19,.052,.389],[.196,.13,.033,.048,.017,.041],
 [.866,.865,.829,.819,.728],[-.011,.016,-.009,.018,-.009],[.423,.279],[.155,.137,.053,.176],0,.253,[.39,.566,.802,.646,.928,.648],[.358,.614,.807,.57,.868,.514]],
 '5-f10':['F10',[1.016,.923,-1.921,-1.074,.159,1.04,.662,-.224],[.226,.184,.146,.138,.049,.359],[.127,.051,.037,.032,.011,.074],
 [.887,.862,.818,.807,.749],[-.009,.017,-.008,.015,-.007],[.436,.521],[.166,.216,.059,.179],2,0,[.463,.618,.757,.666,.911,.598],[.36,.639,.831,.582,.906,.571]],
 'kuga-2':['KUGA',[1.168,1.021,-2.145,-1.635,.405,1.396,.681,-.164],[.276,.146,.21,.206,.051,.411],[.141,.082,.052,.068,.037,.078],
 [.96,1.019,.857,.899,.764],[-.019,.027,-.016,.026,-.018],[.427,.489],[.209,.271,.039,.121],7,.312,[.432,.61,.762,.661,.956,.655],[.339,.616,.735,.613,.934,.609]],
 'giulia-952':['GIULIA',[.999,.911,-1.828,-.961,.129,1.034,.64,-.244],[.291,.22,.128,.2,.073,.288],[.158,.089,.044,.048,.03,.067],
 [.857,.895,.766,.815,.698],[-.017,.041,-.015,.033,-.015],[.403,.498],[.162,.237,.047,.142],3,0,[.31,.602,.729,.698,.938,.621],[.311,.618,.723,.624,.911,.495]],
 'cls-c218':['CLS',[1.021,.917,-2.054,-.996,.222,1.163,.633,-.23],[.255,.258,.139,.174,.099,.411],[.142,.092,.057,.063,.076,.084],
 [.815,.87,.769,.861,.774],[-.023,.045,-.02,.024,-.02],[.417,.522],[.198,.287,.043,.192],4,0,[.469,.56,.744,.617,.946,.697],[.291,.641,.731,.502,.966,.649]],
 'x1-f48':['X1',[1.118,1.012,-2.091,-1.619,.332,1.194,.69,-.137],[.237,.147,.194,.17,.039,.377],[.111,.05,.043,.045,.027,.059],
 [.925,.952,.891,.863,.821],[-.017,.021,-.013,.019,-.015],[.426,.51],[.165,.2,.074,.186],2,.274,[.465,.607,.771,.678,.93,.668],[.356,.647,.819,.579,.888,.541]],
 'jetta-6':['JETTA',[.999,.92,-1.758,-1.024,.296,1.247,.646,-.188],[.217,.156,.148,.165,.044,.415],[.114,.061,.038,.038,.012,.062],
 [.856,.857,.832,.821,.762],[-.009,.012,-.006,.012,-.009],[.423,.52],[.108,.158,.066,.175],0,0,[.434,.599,.848,.645,.907,.563],[.386,.608,.832,.61,.876,.516]],
 'polo-5':['POLO',[1.011,.889,-1.882,-1.443,.266,1.137,.628,-.143],[.225,.136,.149,.172,.051,.431],[.15,.079,.042,.05,.025,.055],
 [.837,.851,.804,.789,.689],[-.017,.013,-.007,.016,-.012],[.424,.274],[.165,.113,.057,.207],0,.222,[.414,.602,.816,.647,.92,.581],[.581,.514,.856,.544,.871,.643]],
 'a1-8x':['A1',[1.004,.888,-1.846,-1.312,.231,1.077,.632,-.174],[.282,.197,.139,.196,.059,.428],[.173,.095,.044,.064,.03,.079],
 [.836,.862,.799,.832,.717],[-.019,.021,-.011,.023,-.019],[.437,.556],[.135,.121,.046,.178],6,.277,[.461,.6,.744,.652,.936,.636],[.392,.62,.795,.599,.88,.549]],
 'q5-fy':['Q5',[1.159,1.065,-2.193,-1.654,.302,1.152,.729,-.143],[.223,.139,.204,.169,.049,.418],[.122,.064,.043,.045,.025,.057],
 [.988,1.018,.923,.947,.871],[-.011,.025,-.009,.024,-.009],[.437,.514],[.14,.187,.055,.162],6,.291,[.52,.62,.819,.692,.914,.691],[.351,.64,.785,.618,.866,.537]],
 '3-e90':['E90',[.986,.899,-1.666,-.966,.126,.989,.647,-.185],[.241,.185,.135,.136,.049,.324],[.127,.046,.04,.038,.019,.077],
 [.839,.83,.773,.779,.738],[-.014,.016,-.009,.019,-.009],[.44,.542],[.109,.158,.076,.21],1,0,[.426,.572,.777,.647,.889,.565],[.416,.63,.835,.529,.882,.576]],
 'panamera-971':['971',[1.014,.883,-2.33,-1.029,.156,1.061,.655,-.27],[.327,.256,.127,.222,.102,.473],[.132,.093,.058,.06,.098,.055],
 [.798,.889,.756,.834,.712],[-.026,.047,-.021,.045,-.017],[.379,.317],[.147,.206,.021,.131],6,0,[.523,.544,.818,.672,.956,.7],[.296,.699,.837,.71,.918,.572]],
 'grand-wk2':['WK2',[1.226,1.116,-2.301,-1.871,.347,1.222,.753,-.132],[.176,.108,.237,.129,.034,.416],[.091,.046,.036,.029,.017,.041],
 [1.01,1.029,.964,.982,.91],[-.006,.021,-.009,.021,-.009],[.415,.509],[.115,.165,.106,.23],5,.259,[.564,.615,.848,.615,.883,.687],[.411,.607,.822,.635,.86,.514]]
};
const bodies={};
for(const group of variants){
 const base=group[0], [badge,cabin,sections,quarter,flank,shoulder,plate,wing,rim,lip,front,rear]=shapes[base];
 for(const key of group){
  const suffix=key.slice(base.length),late=suffix.startsWith('-fl'),trim=suffix.replace(/^-fl/,'').slice(1);
  const wheel=({m:4,ms:6,r:6,gti:3,m550:4,qv:3,amg:0,quattro:8,335:2,srt:4,turbo:6,gts:4})[trim]??(late?(rim+2)%8:rim);
  const name=({m:'X5 M',ms:late?'M60i':'M50',amg:'CLS 63',quattro:'A1 Q',r:'GOLF R',qv:'QV'})[trim]||trim.toUpperCase()||badge;
  bodies[key]={base,late,trim,name,wheel,cabin:trim==='quattro'?[...cabin.slice(0,7),-.397]:cabin,sections,quarter,flank,shoulder,plate,wing,front,rear,
   trims:true,collection:true,performance:!!trim,lift:trim?trim==='srt'?-.041:-.017:0,
   lip:lip+(lip&&trim?.07:0),rearStar:.824}
 }
}
function register(designs,profiles){
 for(const [key,model] of Object.entries({'x5-g05':['BMW X5','G05','suv',2018],golf6:['Volkswagen Golf','VI','hatch',2008]})){
  const p=profiles[key];
  designs[key]=[...model,p.slice(0,6).map(v=>v*100),[-p[8],-p[9],p[10],p[11]].map(v=>v*2/p[0])]
 }
 for(const [key,ref] of Object.entries(bodies)){
  const [name,code,type,year,size,windows]=designs[ref.base];
  designs[key]=[name,code+(ref.late?' FL':'')+(ref.trim?' '+ref.trim.toUpperCase():''),type,year,size,windows]
 }
}
function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {base,late,trim,performance:hot}=ref,F=dir>0;
 const a8=base==='a8-d4',a1=base==='a1-8x',a5=base==='a5-f5',fy=base==='q5-fy',audi=a8||a1||a5||fy||base==='q5-8r';
 const x5=base==='x5-g05',x1=base==='x1-f48',e90=base==='3-e90',bm=x5||x1||e90||base==='5-f10';
 const golf=base==='golf6',polo=base==='polo-5',vw=golf||polo||base==='jetta-6',gti=trim==='gti',R=trim==='r';
 const p971=base==='panamera-971',porsche=p971||base==='panamera-970',turbo=trim==='turbo';
 const jeep=base==='grand-wk2',saab=base==='saab-93',alfa=base==='giulia-952',cls=base==='cls-c218',opel=base==='zafira-c',ford=base==='kuga-2';
 const edge=hot?'iron':'chrome',opening=(pts,m='iron')=>insert('black',both(pts),m,.012);
 const span=(z,y,dy=0,m='metal',r=.006)=>stripe(m,[[-z,y+dy],[0,y],[z,y+dy]],r,.024);
 const ribs=(z,y,count,pitch,delta=0,m='rim')=>{for(let j=0;j<count;j++)span(z+j*delta,y+j*pitch,.004,m,.008)};
 const grilleMesh=(z,y,rows)=>{
  for(let j=0;j<rows;j++)for(let i=-9;i<=9;i++){
   const k=(i+.5*(j%2))*.045;
   if(Math.abs(k)<z)patch('rim',6,1,(t,v)=>map(k+(.023+.003*v)*Math.sin(t*6.283),y+j*.057+(.032+.004*v)*Math.cos(t*6.283),.019))
  }
 };
 if(F){
  if(audi){
   const w=ref.front[0]-.028,b=fy?.222:a8?.174:a5?.154:.194;
   opening(fy||a5?[[w*.762,b],[w+.042,.392],[w-.005,.737],[w-.105,late?.879:.912]]:
    [[w*.791,b],[w*.916,b+.061],[w,.789],[w-(late?.081:.031),.884]],edge);
   if(late&&(fy||a5)||hot)grilleMesh(w-.067,b+.06,10);
   else ribs(w*.826,b+.081,8,.078,.005,a8?'metal':'rim');
   if(fy&&!late)for(let i=-3;i<=3;i++)stripe('metal',[[i*.112,.26],[i*.12,.828]],.006,.026)
  }else if(vw){
   opening([[.336,.561],[ref.front[0]+.021,.839]],hot?'black':'metal');
   ribs(.344,.605,late?3:2,late?.086:.154,.017,gti?'red':hot?'iron':'metal');
   opening(R?[[.309,.069],[.416,.344]]:gti?[[.309,.108],[.501,.34]]:[[.4,.109],[.432,.328]]);
   if(hot)grilleMesh(.307,.149,3);else ribs(.389,.166,3,.061,.008);
   if(late)span(.811,.116,.016,'chrome',.009);
   if(hot)stripe(gti?'red':'metal',[[.196,.707],[.271,.707]],.017,.041)
  }else if(alfa){
   opening([[.014,.133],[.141,.46],[.245,.804],[.166,.829]],'chrome');
   for(let j=0;j<8;j++)span(.027+.024*j,.239+.073*j,.009,'rim',.007)
  }else if(porsche){
   opening(turbo?[[.34,.097],[.467,.196],[.392,.516]]:[[.323,.106],[.437,.431],[.327,late?.497:.461]]);
   ribs(.313,.156,4,.072,.016);span(.652,.076,.024,edge,.013)
  }else if(ford){
   opening(late?[[.303,.479],[.448,.587],[.37,.841]]:[[.334,.573],[.41,.757],[.274,.804]],'chrome');
   ribs(.316,.623,late?2:1,.11,.016,'chrome');
   opening(late?[[.433,.118],[.318,.34]]:[[.432,.104],[.321,.481]]);ribs(.37,.16,late?3:5,.063,-.015)
  }else{
   if(cls){
    opening([[.364,.504],[.462,.774],[.377,.88],[.229,.9]],'chrome');
    if(late)grilleMesh(.365,.571,5);
    span(.42,.706,.031,'chrome',.021);if(!late||hot)span(.391,.626,.033,'chrome',.012)
   }else if(saab){
    opening([[.211,.583],[.329,.832]],'chrome');ribs(.204,.646,3,.067,.028);span(.252,.758,0,'metal',.012)
   }else if(opel){
    opening([[.235,.529],[.407,.812],[.329,.862]],'chrome');span(.397,.692,.084,'chrome',.023)
   }else if(jeep){
    for(let i=-3;i<=3;i++){
     const x=.154*i,y=late?.656:.579;
     insert('black',[[x-.046,y],[x-.063,y+.038],[x-.065,.876],[x+.065,.876],[x+.063,y+.038],[x+.046,y]],edge,.014);
     for(const z of [-.028,0,.028])stripe('rim',[[x+z,y+.026],[x+z,.846]],.005,.028)
    }
   }
   const w=hot?.467:saab?.513:.399;
   opening([[w,.108],[w+(hot?-.088:.042),hot?.351:.317]]);
   if(hot)grilleMesh(w-.111,.156,3);else ribs(w-.017,.151,3,.061,.011);
   if(jeep||x5||hot)span(.832,.068,.015,hot?'black':'metal',.018)
  }
 }else{
  const low=ref.plate[1]<.35,z=jeep||fy||x5||opel?.677:golf||polo?.582:.52;
  stripe('dark',both([[z,.991],[z-.024,.835],[z+.016,.6],[z-.072,low?.496:.366],[z-.182,low?.472:.341]]),.0035,.006);
  if(a1&&hot)insert('black',both([[.545,.486],[.729,.784]]),null,.005);
  if(p971){
   insert('ruby',both([[.516,.778],[.513,late?.878:.844]]),'iron',.016);
   span(.583,.818,.013,'red',.013);if(late)span(.495,.852,0,'red',.006)
  }
  if(a8||opel||fy&&late||jeep&&!late)span(.839,a8?.764:.715,.038,'chrome',.01);
  if(saab&&late)span(.517,.791,.017,'rim',.014);
  if(porsche||cls&&hot)span(.697,.975,.005,hot?'black':'iron',.014);
  const w=hot?.812:.737;
  insert('iron',both([[w,.019],[w+.019,.103],[w-.134,hot?.241:.179],[.359,hot?.208:.144]]),'dark',.013);
  if(hot)for(let i=-3;i<=3;i++)stripe('black',[[.1*i,.024],[.092*i,.167]],.012,.037);
  if(R)span(.142,.123,0,'black',.05)
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.037)=>stripe(m,half(path),r,d);
  const panel=(path,edge='iron')=>insert('black',half(path),edge,.013);
  const bulb=(z,y,r=.036,halo=false)=>{
   ell('black',...map(s*z,y,.027),.013,r*1.14,r*1.14);
   emblem(s*z,y,r,halo?'led':'metal',.041);
   ell('led',...map(s*z,y,.047),.006,r*.41,r*.41)
  };
  if(F){
   if(bm){
    const M=trim==='m',w=x5?.502:x1&&late?.464:e90?.364:.406,b=x5?.475:x1&&late?.533:.581;
    panel([[.029,b+.033],[.094,b],[w*.79,b+.025],[w-.013,b+.103],[w,.836],[w-.066,.891],[.075,.889],[.019,.855]],edge);
    if(M&&late)for(let j=0;j<6;j++)line('rim',[[.049,.541+j*.058],[.425,.561+j*.058]],.011);
    else for(let j=0;j<9;j++){
     let z=.068+(w-.114)*j/8;
     line(M?'rim':hot?'iron':'metal',[[z*.916,b+.035],[z,.855]],.008,.029);
     if(M)line('iron',[[z*.916+.017,b+.036],[z+.016,.854]],.005)
    }
    if(x5||x1&&late)line(edge,[[.008,b+.029],[.008,.88]],.014)
   }else if(saab)panel([[.281,.584],[.386,.829],[.506,.828],[.417,.586]],'chrome');
   if(alfa){
    panel([[.125,.144],[.253,.477],[.792,.478],[.862,.299],[.73,.131]]);
    for(let j=0;j<4;j++)line('rim',[[.188+.024*j,.201+j*.073],[.775,.215+j*.073]]);
    if(hot)line('black',[[.023,.074],[.678,.073],[.911,.119]],.026)
   }else{
    const w=audi?ref.front[0]+.042:gti?.552:.488;
    panel(porsche?[[.424,.112],[.472,turbo?.526:.438],[.787,.491],[.883,.345],[.795,.131]]:
     opel&&!late?[[.52,.184],[.761,.625],[.889,.691],[.829,.209]]:
     hot?[[w,.117],[w+.027,.347],[.83,x5?.521:.441],[.894,.203],[.811,.09]]:
     [[w,.149],[w+.045,.333],[.81,late?.402:.333],[.849,.21],[.79,.147]]);
    if(porsche||hot||late){
     for(let j=0;j<(turbo||R?4:3);j++)line('rim',[[w+.041,.166+.058*j],[.799,.19+.061*j]],.009,.025);
     line(porsche||R||cls&&!late?'led':edge,[[w+.034,.306],[.798,.339],[.841,.304]],.011)
    }else if(!a5&&!a8)bulb(.709,.247,.037);
    if(opel&&!late)line('chrome',[[.877,.757],[.784,.536],[.582,.189]],.014)
   }
  }else{
   line('red',[[.645,.306],[.817,.311],[.864,.351]],.012);
   if(R||hot&&trim!=='ms'&&trim!=='335'&&trim!=='quattro'&&trim!=='srt'&&!gti&&trim!=='m550'){
    const center=alfa?.641:x5?.464:.584;
    for(const z of R?[.066]:[center,center+.114])outlet(patch,s*z*W,L+.019,floor+.008)
   }else if(hot||!polo&&!golf&&!a1&&!opel&&!saab||s===1){
    const square=x5||a8||porsche||cls||fy||jeep&&!hot||trim==='m550';
    outlet(patch,s*.642*W,L+.018,floor+.008,square)
   }
  }

  // Independent light buckets with return faces on the fenders.
  const [z,b,t,o,h,k]=F?ref.front:ref.rear;
  const dy=late?(F?(x5?.077:.039):.027):0;
  let outline=[[z,b+dy+.041],[z,t],[k,t+.34*(h-t)],[.957,h],[.974,o+dy],[k,b+dy]];
  if(F&&porsche)outline=[[.526,.723],[.564,.873],[.701,.985],[.863,.976],[.919,.845],[.894,.669],[.782,.581],[.609,.593]];
  if(!F&&bm)outline=[[z,b],[z,t],[.911,h],[.974,h-.033],[.953,o],[k,o-.014],[k,b-.029]];
  if(!F&&golf)outline=[[.358,.758],[.44,.826],[.883,.88],[.973,.793],[.924,.627],[.775,.563],[.484,.591],[.377,.648]];
  if(!F&&cls)outline=[[.288,.696],[.483,.791],[.958,.967],[.962,.681],[.851,.533],[.694,.539],[.544,.644]];
  if(!F&&saab)outline=[[.44,.576],[.567,.793],[.897,.894],[.969,.81],[.923,.532],[.644,.54]];
  if(!F&&porsche&&!p971)outline=[[.383,.697],[.519,.811],[.809,.961],[.951,.932],[.968,.716],[.633,.648]];
  insert(F?'lamp':saab&&late?'rim':'ruby',half(outline),'dark',.013);wrap(s,outline);
  if(F){
   if(porsche){
    bulb(.717,.766,.069);
    if(late||p971)for(let y of [.677,.852])for(let x of [.633,.808])bulb(x,y,.017);
    else line('led',[[.593,.667],[.78,.638],[.869,.719]],.009)
   }else if(bm&&late){
    for(let x of [.612,.784])line('led',x5?[[x-.049,.797],[x,.742],[x+.059,.83]]:[[x-.064,.777],[x-.027,.691],[x+.036,.709],[x+.076,.81]],.012);
   }else{
    const c=z+(.948-z)*.34,y=(b+t+dy)*.5;
    bulb(c,y+.013,late?.028:bm?.048:.039,bm);
    if(!late||bm)bulb(.791,(h+o)*.5,bm?.052:.034,bm);
    if(audi&&late)for(let j=0;j<6;j++){
     let x=.695+.04*j;line('led',[[x,h-.114+.009*j],[x+.022,h-.067+.009*j]],.006)
    }
    if(!bm)line('led',alfa||cls||late||saab?[[z+.034,t-.038],[k,t+.33*(h-t)-.036],[.925,h-.038]]:
     [[z+.033,b+.11],[k,b+.044],[.863,o+.041],[.928,o+.104]],late?.01:.007);
   }
  }else if(golf||polo&&!late){
   for(const x of golf?[.494,.767]:[.753]){
    emblem(s*x,.721,golf?.061:.082,'red');emblem(s*x,.721,.036,'metal');
    if(R||gti)line('red',[[x-.081,.683],[x,.637],[x+.087,.675]],.011)
   }
  }else if(jeep||a1||x5&&late){
   line('red',[[z+.058,t-.039],[.866,h-.045],[.897,o+.059],[k,b+.043],[z+.058,b+.064],[z+.058,t-.039]],.016);
   line('metal',[[z+.104,t-.099],[.737,h-.113]],.009)
  }else{
   const a=cls||!p971&&porsche;
   line('red',[[z+.048,t-.049],[k,t+(h-t)*.36-.04],[.904,h-.059],[.865,o+.05],[k,b+.042]],.012);
   line(saab||!late&&vw?'metal':'red',[[z+.082,b+.078],[k,b+.091],[.822,a?h-.149:o+.093]],.008);
   if(audi&&late||fy||p971)for(let j=0;j<6;j++){
    const x=.599+j*.046;line('red',[[x,t-.086],[x+.028,t-.036+.006*j]],.007)
   }
   if(bm)line('red',[[z+.05,b+.045],[k+.044,b+.04],[k+.062,o+.024],[.846,o+.024]],.011)
  }
 }
}
module.exports={bodies,register,ends};

// Photo references for proportions only. No external images in the meshes.
// a5-f5 https://uae.yallamotor.com/new-cars/audi/a5-sportback/2018/45-tfsi-design-quattro-252-hp
// q5-8r https://www.legacycarsinc.com/pre-owned-cars/detail/2012-Audi-Q5/699716
// a8-d4 https://www.autouncle.pl/pl/d/7758260-uzywany-2014-audi-a8
// panamera-970 https://www.abccar.com.tw/Car/1997044
// zafira-c https://direktcar.ro/licitatie-opel-zafira-tourer-2012-3617-second-hand
// saab-93 https://www.cars.com/research/saab-9_3-2004/
// x5-g05 https://www.automobilesreview.com/pictures/bmw/2024-x5-m-competition/wallpaper-01.html
// golf6 https://www.motordesktop.com/volkswagen/2010-volkswagen-golf-r/
// 5-f10 https://jammer.ie/vehicle/140002-bmw-5-series-2012
// kuga-2 https://getoutlines.com/vector-drawings/2480/2016-ford-kuga-drawings
// giulia-952 https://www.bramley.com/stock/2017-alfa-romeo-giulia-quadrifoglio/12585
// cls-c218 https://motostacja.com/jaki-olej-do/mercedes-benz-cls-c218-cls-500-218373-2011-2017-300kw-408km-4663ccm-m278922/
// x1-f48 https://www.art-automobiles.fr/nos-vehicules/bmw-x1-f48-sdrive-20ia-190-sport-line-bva/248
// jetta-6 https://www.carvana.com/vehicle/2460892
// polo-5 https://www.autoevolution.com/cars/volkswagen-polo-5-doors-2014.html
// a1-8x https://www.carsales.com.au/editorial/details/audi-a1-quattro-international-launch-29003/
// q5-fy https://www.autobild.de/videos/audi-q5-2020-neuvorstellung-facelift-suv-infos-retusche-design-ruecklechten-stossfaenger-14985245.html
// 3-e90 https://commons.wikimedia.org/wiki/File%3ABMW_3er_%28E90%29_Facelift_20090720_rear.JPG
// panamera-971 https://m.bobaedream.co.kr/cyber/cview/773697
// grand-wk2 https://www.autouncle.pl/pl/d/7827526-uzywany-2018-jeep-grand-cherokee-250-km
