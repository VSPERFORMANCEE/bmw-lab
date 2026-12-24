// VS Performance — body stations, glazing, light housings and bumper inserts.
// Derived by eye from the reference photographs below, which remain external.
// Shell dimensions in metres. End-panel contours use fractional width and height.
// a4-b9 https://commons.wikimedia.org/wiki/File:2017_Audi_A4_%288W%29_sport_quattro_sedan_%282018-10-19%29_01.jpg
// a4-b9 https://commons.wikimedia.org/wiki/File:2017_Audi_A4_%288W%29_sport_quattro_sedan_%282018-10-19%29_02.jpg
// a4-b9 https://commons.wikimedia.org/wiki/File:Audi_A4_B9_sedans_%28FL%29_1X7A2441.jpg
// a4-b9 https://commons.wikimedia.org/wiki/File:Audi_A4_B9_sedans_%28FL%29_1X7A6816.jpg
// b-w246 https://commons.wikimedia.org/wiki/File:MERCEDES-BENZ_B-CLASS_%28W246%29_China_%282%29.jpg
// b-w246 https://commons.wikimedia.org/wiki/File:2018_Mercedes-Benz_B220d_Exclusive_Edition_2.1_Front.jpg
// astra-j https://commons.wikimedia.org/wiki/File:Opel_Astra_Design_Edition_%28J%29_%E2%80%93_Frontansicht_%281%29%2C_14._August_2011%2C_Heiligenhaus.jpg
// astra-j https://commons.wikimedia.org/wiki/File:Opel_Astra_J_rear-1_20100725.jpg
// astra-j https://commons.wikimedia.org/wiki/File:2012_Opel_Astra_%28AS%29_1.4_Turbo_5-door_hatchback_%282015-07-10%29_01.jpg
// astra-j https://commons.wikimedia.org/wiki/File:2012_Opel_Astra_%28AS%29_1.4_Turbo_5-door_hatchback_%282015-07-10%29_02.jpg
// s60-2 https://commons.wikimedia.org/wiki/File:Volvo_S60_D5_R-Design_%28II%29_%E2%80%93_Frontansicht%2C_25._M%C3%A4rz_2012%2C_Hilden.jpg
// s60-2 https://commons.wikimedia.org/wiki/File:Volvo_S60_D5_R-Design_%28II%29_%E2%80%93_Heckansicht%2C_25._M%C3%A4rz_2012%2C_Hilden.jpg
// s60-2 https://commons.wikimedia.org/wiki/File:2014_Volvo_S60_R-Design_D2_Automatic_1.6_Front.jpg
// s60-2 https://commons.wikimedia.org/wiki/File:2014_Volvo_S60_R-Design_D2_Automatic_1.6_Rear.jpg
// yeti https://commons.wikimedia.org/wiki/File:2011_Skoda_Yeti_S_TSi_1.2_Front.jpg
// yeti https://commons.wikimedia.org/wiki/File:2011_Skoda_Yeti_S_TSi_1.2_Rear.jpg
// yeti https://commons.wikimedia.org/wiki/File:%C5%A0koda_Yeti_diesel_Greenline_registered_July_2014_%28ie_post_2013_facelift%29_1598cc.JPG
// yeti https://commons.wikimedia.org/wiki/File:%C5%A0koda_Yeti_%28MSP16%29.jpg
// yeti https://commons.wikimedia.org/wiki/File:%C5%A0koda_Yeti.jpg
// v60 https://commons.wikimedia.org/wiki/File:Volvo_V60_%E2%80%93_Heckansicht%2C_12._Juni_2011%2C_D%C3%BCsseldorf.jpg
// v60 https://commons.wikimedia.org/wiki/File:Volvo_V60_aus_Loerrach.jpg
// v60 https://commons.wikimedia.org/wiki/File:Volvo_V60_D4_Summum_%28Facelift%29_%E2%80%93_Heckansicht%2C_18._August_2013%2C_Hilden.jpg
// v60 https://commons.wikimedia.org/wiki/File:2018_Volvo_V60_Cross_Country_2.0.jpg
const shells={
 'a4-b9':{
  year:2019,name:'A4 B9',wheel:2,lateWheel:6,
  cabin:[1.012,.906,-1.839,-1.033,.273,1.128,.655,-.162],
  sections:[.222,.205,.135,.17,.05,.436],quarter:[.069,.023,.047,.045,.009,.039],
  flank:[.859,.849,.832,.802,.749],shoulder:[-.007,.013,-.009,.013,-.004],
  plate:[.425,.558],wing:[.145,.201,.05,.136],
  cut:[[.562,.99],[.553,.803],[.595,.596],[.565,.437],[.476,.361]]
 },
 'b-w246':{
  year:2014,name:'B W246',wheel:1,lateWheel:4,
  cabin:[1.074,.943,-2.083,-1.737,.223,1.428,.702,-.075],
  sections:[.274,.174,.146,.196,.054,.299],quarter:[.101,.064,.035,.057,.032,.038],
  flank:[.891,.81,.785,.819,.741],shoulder:[-.011,.021,-.013,.018,-.015],
  plate:[.412,.52],wing:[.217,.156,.025,.219],lip:.258,
  cut:[[.696,.992],[.656,.751],[.628,.527],[.571,.359],[.513,.329]]
 },
 'astra-j':{
  year:2012,name:'ASTRA J',wheel:5,lateWheel:0,
  cabin:[1.097,.911,-2.075,-1.362,.194,1.319,.648,-.155],
  sections:[.311,.216,.148,.194,.073,.352],quarter:[.213,.097,.06,.053,.074,.089],
  flank:[.943,.897,.797,.793,.729],shoulder:[-.016,.028,-.012,.023,-.01],
  plate:[.419,.305],wing:[.239,.293,.029,.08],lip:.351,
  cut:[[.658,.998],[.636,.873],[.58,.71],[.491,.534],[.387,.48]]
 },
 's60-2':{
  year:2013,name:'S60',wheel:3,lateWheel:4,
  cabin:[1.055,.938,-1.946,-.919,.183,1.197,.637,-.182],
  sections:[.29,.237,.145,.203,.063,.335],quarter:[.169,.087,.067,.039,.037,.103],
  flank:[.907,.89,.806,.794,.724],shoulder:[-.014,.019,-.017,.021,-.006],
  plate:[.409,.584],wing:[.242,.207,.02,.274],
  cut:[[.487,.997],[.534,.796],[.564,.618],[.488,.418],[.348,.376]]
 },
 'yeti':{
  year:2014,name:'YETI',wheel:0,lateWheel:1,
  cabin:[1.096,.996,-2.034,-1.801,.455,1.266,.751,-.073],
  sections:[.164,.109,.177,.142,.019,.372],quarter:[.039,.021,.015,.029,.004,.021],
  flank:[.939,.914,.889,.856,.802],shoulder:[.001,.008,-.004,.012,-.003],
  plate:[.451,.557],wing:[.117,.076,.031,.19],lip:.194,
  cut:[[.751,.996],[.764,.675],[.748,.431],[.693,.321],[.573,.302]]
 },
 v60:{
  year:2013,name:'V60',wheel:0,lateWheel:2,
  cabin:[1.137,.938,-2.187,-1.606,.187,1.192,.657,-.179],
  sections:[.29,.184,.146,.203,.052,.335],quarter:[.136,.069,.036,.044,.024,.072],
  flank:[.941,.905,.815,.794,.724],shoulder:[-.013,.024,-.017,.021,-.006],
  plate:[.409,.615],wing:[.242,.186,.02,.245],lip:.279,
  cut:[[.702,.997],[.645,.812],[.557,.53],[.507,.407],[.436,.376]]
 }
};
const bodies={};
for(const [base,ref] of Object.entries(shells)){
 const estate=base==='v60';
 // The catalogue has only the updated V60. Its CC diesel has its own stance.
 bodies[base]={...ref,base,late:estate};
 bodies[base+(estate?'-cc':'-fl')]={...ref,base,late:true,wheel:ref.lateWheel,
   ...(estate?{name:'V60 CC',lift:.053}:{} )};
}
function register(designs,profiles){
 // The B9 was originally a direct studio profile. Keep the same axle locations.
 const b9=profiles['a4-b9'];
 designs['a4-b9']=['Audi A4','B9','sedan',2015,b9.slice(0,6).map(v=>v*100),[-b9[8],-b9[9],b9[10],b9[11]].map(x=>2*x/b9[0])];
 for(const [key,ref] of Object.entries(shells)){
  const [name,code,type,,size,windows]=designs[key],estate=key==='v60';
  designs[key+(estate?'-cc':'-fl')]=[name,code+(estate?' Cross Country':' '+ref.year+'+'),type,ref.year,size,windows]
 }
}

function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {base,late,lift}=ref,F=dir>0;
 const audi=base==='a4-b9',mb=base==='b-w246',op=base==='astra-j',yeti=base==='yeti',estate=base==='v60';
 const opening=(pts,edge='iron')=>insert('black',both(pts),edge,.013);
 const span=(z,y,dy=0,m='metal',r=.006)=>stripe(m,[[-z,y+dy],[0,y],[z,y+dy]],r,.029);
 if(F){
  if(audi){
   opening(late?[[.449,.134],[.543,.615],[.395,.885]]:[[.376,.134],[.478,.666],[.349,.887]],'chrome');
   for(let j=0;j<7;j++)span((late?.44:.377)+.017*Math.min(j,4,9-j*1.1),.18+j*.101,.006,late?'iron':'metal',.007);
   span(.469,.073,0,'iron',.016)
  }else if(mb){
   opening(late?[[.303,.515],[.444,.568],[.482,.847],[.349,.885]]:[[.266,.501],[.408,.55],[.455,.858],[.362,.896]],'chrome');
   for(const y of [.634,.77]){
    span(late?.438:.401,y,.037,'chrome',late?.017:.023);
    span(late?.438:.401,y-.028,.037,'rim',.006)
   }
   opening(late?[[.54,.069],[.423,.294],[.336,.316]]:[[.462,.063],[.35,.275]]);
   span(.443,.077,0,'metal',.011);
  }else if(op){
   opening(late?[[.199,.507],[.377,.63],[.426,.81]]:[[.155,.486],[.32,.56],[.449,.844],[.32,.881]],'metal');
   for(let i=0;i<3;i++)span(.26+.037*i,.582+.071*i,.04,'iron');
   stripe('chrome',both([[.395,late?.768:.823],[.301,.763],[.12,.728],[.068,.703]]),late?.017:.025,.039);
   opening(late?[[.316,.064],[.429,.297],[.38,.338]]:[[.321,.079],[.379,.276]]);
   for(let i=0;i<3;i++)span(.312+i*.011,.115+.056*i,0,'iron')
  }else if(yeti){
   opening(late?[[.344,.554],[.496,.866],[.193,.893],[.099,.875],[.035,.836]]:[[.299,.555],[.368,.607],[.428,.907],[.135,.907],[.045,.851]],'chrome');
   for(let i=-9;i<=9;i++){
    const z=i*.037;
    stripe('rim',[[z,.578],[z*(late?1.32:1.168),.867-.044*(Math.abs(i)<3)]],.008,.025)
   }
   opening(late?[[.474,.102],[.413,.333]]:[[.414,.116],[.418,.336]]);
   for(let j=0;j<3;j++)span(.401,.148+.065*j,0,'iron');
   span(.522,.069,.012,'metal',.024)
  }else{
   opening(late?[[.236,.491],[.363,.545],[.461,.839],[.36,.877]]:[[.231,.485],[.326,.538],[.386,.824],[.356,.863]],'chrome');
   if(lift){
    for(let j=0;j<4;j++)for(let i=-6-j;i<=6+j;i++){
     const z=.044*(i+.48*(j%2));
     patch('rim',6,1,(t,v)=>map(z+(.024+.004*v)*Math.sin(t*2*Math.PI),.566+.076*j+(.036+.004*v)*Math.cos(t*2*Math.PI),.025))
    }
   }else for(let j=0;j<4;j++)span((late?.304:.294)+j*(late?.038:.021),.556+j*.081,.018,'rim',.007);
   stripe('chrome',[[late?.327:.293,.552],[late?-.407:-.352,.831]],.013,.04);
   opening(late?[[.858,.104],[.808,.256],[.53,.274],[.378,.327],[.26,.352]]:[[.459,.094],[.38,.264],[.274,.306]]);
   span(late?.802:.356,.149,.006,'iron',.01);
   span(lift?.688:.47,.072,.012,lift?'metal':'iron',lift?.026:.011)
  }
 }else{
  if(base==='s60-2'){
   for(const [j,g] of [...'VOLVO'].entries()){
    const points=g==='V'?[[-.029,.026],[0,-.021],[.029,.026]]:g==='L'?[[-.026,.026],[-.026,-.019],[.026,-.019]]:
     seq(18,t=>[.028*Math.cos(2*Math.PI*t),.026*Math.sin(2*Math.PI*t)]);
    stripe('metal',points.map(([x,y])=>[x+(j-2)*.131,y+.807]),.005,.047)
   }
  }
  opening(yeti||lift?[[.925,.035],[.907,.289],[.363,.255]]:[[.846,.021],[.786,.156],[.502,.164],[.386,.107]]);
  if(yeti||lift){
   insert('rim',both([[.643,.033],[.535,.192],[.351,.205]]),'metal',.027);
   for(let i=-2;i<=2;i++)stripe('metal',[[i*.185,.047],[i*.185,.174]],.009,.047)
  }
  if(audi&&late)span(.74,.731,.059,'chrome',.009);
  if(mb)span(.46,.656,.003,'chrome',.008);
  if(op)span(.35,.506,.052,'iron',.006);
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.037)=>stripe(m,half(path),r,d);
  const lens=path=>{insert(F?'lamp':'ruby',half(path),'dark',.013);wrap(s,path)};
  const bulb=(z,y,r=.036)=>{
   ell('black',...map(s*z,y,.027),.013,r*1.16,r*1.16);
   emblem(s*z,y,r,'metal',.039);
   ell('led',...map(s*z,y,.047),.007,r*.44,r*.44)
  };
  if(F){
   if(audi){
    lens(late?[[.517,.8],[.651,.86],[.945,.907],[.898,.645],[.623,.598]]:[[.435,.818],[.941,.908],[.897,.636],[.695,.586],[.622,.617],[.538,.609]]);
    bulb(.792,.741,.047);bulb(.669,.726,.032);
    if(late)for(let j=0;j<6;j++)line('led',[[.603+j*.052,.795+.008*j],[.627+j*.052,.752+.008*j]],.009);
    else line('led',[[.467,.802],[.697,.824],[.733,.86],[.907,.878],[.881,.683],[.706,.625]],.009);
    insert('black',half([[.531,.142],[.612,.349],[.878,.336],[.926,.119],[.727,.084]]),'iron',.012);
    line('rim',[[.577,.196],[.655,.216],[.895,.204]],.015);
    line('metal',late?[[.596,.145],[.838,.135],[.883,.169]]:[[.596,.295],[.836,.303],[.876,.252]],.008)
   }else if(mb){
    lens([[.464,.633],[.496,.801],[.746,.927],[.881,.93],[.943,.813],[.891,.596],[.647,.541]]);
    bulb(.783,.744,.065);bulb(.597,.679,.042);
    line('led',late?[[.506,.735],[.752,.895],[.874,.883],[.908,.824],[.881,.711]]:[[.517,.651],[.652,.59],[.856,.644],[.908,.822]],.011);
    insert('black',half(late?[[.52,.245],[.614,.33],[.873,.38],[.924,.134],[.684,.116]]:[[.49,.157],[.565,.304],[.864,.311],[.904,.143]]),'iron',.012);
    line(late?'chrome':'led',[[.581,.202],[.742,.194],[.868,.231]],.012);
    if(late)line('rim',[[.621,.203],[.83,.259],[.881,.316]],.009)
   }else if(op){
    lens([[.417,.675],[.482,.804],[.735,.881],[.922,.982],[.945,.751],[.859,.596],[.656,.557],[.566,.605]]);
    bulb(.76,.732,.055);bulb(.586,.693,.041);
    line('led',[[.499,.772],[.752,.847],[.888,.917],[.845,.831]],.009);
    insert('black',half(late?[[.515,.116],[.623,.341],[.814,.365],[.904,.285],[.89,.144]]:[[.49,.138],[.634,.318],[.883,.352],[.862,.192]]),'iron',.01);
    line('chrome',late?[[.56,.171],[.637,.289],[.85,.321]]:[[.561,.164],[.815,.198],[.861,.307]],.012);
    bulb(.763,.24,.033)
   }else if(yeti){
    lens(late?[[.471,.688],[.543,.88],[.931,.894],[.903,.598],[.602,.587]]:[[.437,.734],[.532,.878],[.843,.949],[.934,.876],[.902,.619],[.651,.574]]);
    bulb(.771,.748,.064);bulb(.604,.728,.043);
    if(late)line('led',[[.517,.727],[.626,.619],[.872,.632],[.896,.79]],.009);
    else bulb(.492,.55,.102);
    insert('iron',half(late?[[.559,.115],[.523,.362],[.909,.36],[.906,.135]]:[[.464,.04],[.45,.406],[.91,.54],[.944,.042]]),'black',.012);
    line(late?'chrome':'black',[[.582,.226],[.841,.246]],.015);
    if(late)bulb(.776,.22,.042)
   }else{
    lens(late?[[.432,.634],[.525,.807],[.915,.942],[.941,.764],[.867,.575],[.682,.56]]:[[.56,.541],[.591,.748],[.788,.901],[.928,.977],[.934,.757],[.853,.584],[.736,.527]]);
    if(!late)insert('lamp',half([[.357,.543],[.414,.768],[.548,.819],[.504,.602]]),'dark',.016);
    bulb(.784,.734,.059);bulb(late?.598:.652,.682,.043);
    line('metal',[[late?.515:.605,.779],[.743,.842],[.9,.914]],.009);
    if(late)line('led',[[.574,.283],[.816,.294],[.866,.269]],.012);
    else{
     insert('black',half([[.53,.185],[.694,.341],[.887,.383],[.843,.193]]),'iron',.014);
     line('led',[[.606,.221],[.814,.256]],.01)
    }
   }
  }else{
   if(audi){
    lens([[.353,.81],[.71,.878],[.986,.859],[.964,.64],[.755,.588],[.478,.623]]);
    line('red',late?[[.396,.769],[.503,.658],[.813,.64],[.931,.697]]:[[.431,.754],[.61,.784],[.665,.74],[.889,.772],[.946,.83]],.014);
    if(late)for(let i=0;i<5;i++)line('red',[[.658+i*.052,.816],[.679+i*.052,.756]],.008);
    else line('metal',[[.645,.689],[.887,.696]],.011);
    line('dark',[[.613,.854],[.646,.61]],.004,.051)
   }else if(mb){
    lens([[.436,.468],[.499,.683],[.669,.798],[.917,.766],[.993,.683],[.969,.456],[.703,.416]]);
    for(let i=0;i<2;i++)line('red',[[.493,.51+.081*i],[.677,.544+.093*i],[.903,.532+.091*i],[.955,.568+.084*i]],.012);
    line('metal',[[.578,.705],[.797,.731],[.916,.676]],.012);
    line('dark',[[.635,.753],[.677,.416]],.004,.05)
   }else if(op){
    lens([[.367,.634],[.518,.804],[.785,.89],[.993,.864],[.931,.695],[.756,.551],[.601,.555]]);
    line('red',[[.423,.645],[.569,.746],[.72,.746],[.917,.815],[.782,.65],[.659,.592]],.015);
    line('metal',[[.462,.637],[.574,.688],[.619,.659]],.013);
    line('dark',[[.59,.809],[.658,.561]],.005,.047)
   }else if(yeti){
    lens([[.653,.954],[.969,.942],[.987,.571],[.851,.457],[.657,.462]]);
    line('red',[[.701,.9],[.891,.9],[.934,.718],[.861,.548],[.692,.517]],.023);
    insert('metal',half([[.681,.63],[.838,.631],[.869,.764],[.681,.774]]),'ruby',.033);
    if(late)line('red',[[.681,.697],[.876,.697]],.009,.047)
   }else if(estate){
    lens([[.582,.725],[.751,.973],[.916,.945],[.995,.746],[.987,.591],[.789,.558],[.681,.595]]);
    line('red',[[.667,.729],[.774,.9],[.879,.928],[.937,.643],[.817,.608]],.017);
    line('metal',[[.69,.728],[.782,.771],[.818,.683],[.741,.675]],.019)
   }else{
    lens([[.41,.822],[.652,.962],[.782,.936],[.949,.683],[.996,.551],[.953,.471],[.717,.493],[.58,.708]]);
    line('red',[[.458,.821],[.665,.895],[.765,.871],[.935,.539],[.748,.56],[.668,.726]],.016);
    line('metal',[[.475,.813],[.629,.837],[.686,.799],[.568,.776]],.014)
   }
   line('ruby',yeti||lift?[[.677,.243],[.873,.253]]:op?[[.554,.144],[.786,.167]]:[[.665,.25],[.878,.251]],.011);
   if((yeti||op||mb&&!late)&&s>0)continue;
   outlet(patch,s*(op?.561:.628)*W,L+.02,floor+.012,audi&&late||mb||lift)
  }
 }
}
module.exports={bodies,ends,register};
