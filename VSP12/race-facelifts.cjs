// VS Performance. Two sets of lighting and bumper geometry for each shared shell.
// Distances use the studio axes (+x forward). Lamp polygons use panel fractions.
// Side, front and rear reference views only. No photographic textures.
// https://collectingcars.com/for-sale/2017-bmw-m240i
// https://www.thecarfinancecompanies.co.uk/used-mercedes-benz-cla-liverpool-merseyside-6407451
// https://www.auto123.com/en/new-cars/technical-specs/bmw/4-series/2015/coupe/435i/
// https://www.zoomocarcredit.com/used-vauxhall-insignia-newcastle-upon-tyne-tyne-and-wear-4744828
// https://www.volvista.pl/samochody-uzywane/volvo-v40-d4-r-design-20-d
// 2-f22 https://commons.wikimedia.org/wiki/File:2014-2018_BMW_M235i_%28F22%29_coupe_%282018-07-30%29_01.jpg
// 2-f22 https://commons.wikimedia.org/wiki/File:2014-2018_BMW_M235i_%28F22%29_coupe_%282018-07-30%29_02.jpg
// cla-c117 https://commons.wikimedia.org/wiki/File:Mercedes-Benz_CLA_180_Urban_%28C_117%29_%E2%80%93_Frontansicht%2C_18._August_2013%2C_Hilden.jpg
// cla-c117 https://commons.wikimedia.org/wiki/File:Mercedes-Benz_CLA_200_%28C_117%29_%E2%80%93_Heckansicht%2C_13._April_2013%2C_D%C3%BCsseldorf.jpg
// cla-c117 https://commons.wikimedia.org/wiki/File:MERCEDES_BENZ_CLA_%28C117%29_China_%282%29.jpg
// cla-c117 https://commons.wikimedia.org/wiki/File:2017_Mercedes-Benz_CLA_45_AMG_%28C_117%29_sedan_%282018-10-29%29_01.jpg
// cla-c117 https://commons.wikimedia.org/wiki/File:2017_Mercedes-Benz_CLA_45_AMG_%28C_117%29_sedan_%282018-10-29%29_02.jpg
// 4-f32 https://commons.wikimedia.org/wiki/File:2018_BMW_420i_M_Sport_Automatic_2.0_Front_%281%29.jpg
// 4-f32 https://commons.wikimedia.org/wiki/File:2018_BMW_420i_M_Sport_Automatic_2.0_Rear_%281%29.jpg
// insignia-a https://commons.wikimedia.org/wiki/File:Opel_Insignia_2.0_BiTurbo_CDTI_Sport_OPC_Line-Paket_%E2%80%93_Frontansicht%2C_3._April_2012%2C_Velbert.jpg
// insignia-a https://commons.wikimedia.org/wiki/File:Opel_Insignia_2.0_BiTurbo_CDTI_Sport_OPC_Line-Paket_%E2%80%93_Heckansicht%2C_3._April_2012%2C_Velbert.jpg
// insignia-a https://commons.wikimedia.org/wiki/File:2016_Opel_Insignia_in_Dark_Sea_Blue_Pearl_Effect%2C_front_left%2C_06-05-2025.jpg
// insignia-a https://commons.wikimedia.org/wiki/File:2016_Opel_Insignia_in_Dark_Sea_Blue_Pearl_Effect%2C_rear_left%2C_06-05-2025.jpg
// passat-cc https://commons.wikimedia.org/wiki/File:VW_Passat_CC_2.0_TDI_DSG_Reflexsilber.JPG
// passat-cc https://commons.wikimedia.org/wiki/File:VW_Passat_CC_2.0_TDI_DSG_Reflexsilber_Heck.JPG
// passat-cc https://commons.wikimedia.org/wiki/File:2013_Volkswagen_CC_%283CC_MY13.5%29_130TDI_sedan_%282015-11-11%29_01.jpg
// passat-cc https://commons.wikimedia.org/wiki/File:2013_Volkswagen_CC_%283CC_MY13.5%29_130TDI_sedan_%282015-11-11%29_02.jpg
// v40 https://commons.wikimedia.org/wiki/File:Volvo_V40_D3_Summum_Designpaket_%28II%29_%E2%80%93_Frontansicht%2C_17._September_2012%2C_D%C3%BCsseldorf.jpg
// v40 https://commons.wikimedia.org/wiki/File:2013_Volvo_V40_%28MY13%29_T4_Kinetic_hatchback_%282015-12-07%29_02.jpg
// v40 https://commons.wikimedia.org/wiki/File:2016_Volvo_V40_%28MY17%29_T3_Momentum_hatchback_%282018-10-12%29_01.jpg
// v40 https://commons.wikimedia.org/wiki/File:2016_Volvo_V40_%28MY17%29_T3_Momentum_hatchback_%282018-10-12%29_02.jpg
// v40 https://commons.wikimedia.org/wiki/File:2016_Volvo_V40_%28MY17%29_T3_Momentum_hatchback_%282018-10-12%29_01.jpg
const shells={
 '2-f22':{
  year:2017,name:'2 F22',wheel:2,lateWheel:4,
  cabin:[1.042,.947,-1.708,-.979,.194,.902,.627,-.463],
  sections:[.227,.18,.124,.211,.045,.346],quarter:[.156,.091,.052,.041,.013,.096],
  flank:[.96,.927,.88,.808,.739],shoulder:[-.012,.028,-.013,.018,-.003],
  plate:[.405,.632],wing:[.217,.161,.041,.179],tip:.583,
  cut:[[.47,.998],[.47,.63],[.427,.516],[.329,.488]]
 },
 '4-f32':{
  year:2017,name:'4 F32',wheel:0,lateWheel:6,
  cabin:[1.004,.934,-1.901,-.889,.106,.987,.641,-.485],
  sections:[.241,.188,.132,.222,.047,.294],quarter:[.135,.069,.061,.041,.016,.074],
  flank:[.89,.847,.804,.763,.712],shoulder:[-.008,.023,-.01,.021,-.015],
  plate:[.442,.568],wing:[.159,.159,.061,.172],tip:.647,
  cut:[[.457,.997],[.479,.761],[.521,.56],[.449,.445],[.334,.42]]
 },
 'cla-c117':{
  year:2016,name:'CLA C117',wheel:4,lateWheel:2,
  cabin:[1.064,.923,-1.841,-.954,.119,1.129,.609,-.158],
  sections:[.304,.276,.138,.191,.079,.32],quarter:[.123,.067,.081,.047,.007,.063],
  flank:[.677,.743,.827,.809,.691],shoulder:[-.018,.03,-.014,.016,-.016],
  plate:[.416,.651],wing:[.19,.211,.019,.106],tip:.606,
  cut:[[.506,.991],[.49,.783],[.413,.546],[.31,.514]]
 },
 'insignia-a':{
  year:2013,name:'INSIGNIA A',wheel:5,lateWheel:3,
  cabin:[1.077,.932,-2.083,-1.004,.247,1.239,.642,-.148],
  sections:[.308,.25,.149,.206,.051,.435],quarter:[.168,.112,.071,.053,.041,.063],
  flank:[.932,.87,.799,.787,.744],shoulder:[-.013,.018,-.01,.022,-.017],
  plate:[.394,.273],wing:[.214,.276,.022,.053],tip:.635,
  cut:[[.535,.995],[.523,.823],[.589,.645],[.526,.474],[.397,.45]]
 },
 'passat-cc':{
  year:2012,name:'CC',wheel:7,lateWheel:0,
  cabin:[1.019,.927,-1.943,-.991,.156,1.161,.635,-.134],
  sections:[.244,.215,.14,.205,.048,.481],quarter:[.116,.073,.065,.044,.024,.052],
  flank:[.829,.814,.791,.77,.716],shoulder:[-.003,.016,-.008,.014,-.006],
  plate:[.426,.259],wing:[.183,.224,.047,.162],tip:.604,
  cut:[[.53,.993],[.54,.793],[.62,.548],[.524,.465],[.421,.453]]
 },
 'v40':{
  year:2016,name:'V40',wheel:8,lateWheel:2,
  cabin:[1.158,.909,-2.03,-1.503,.062,1.189,.662,-.273],
  sections:[.261,.186,.141,.174,.071,.344],quarter:[.172,.092,.032,.048,.035,.068],
  flank:[1.04,.976,.886,.785,.75],shoulder:[-.015,.022,-.007,.019,-.01],
  plate:[.375,.246],wing:[.126,.189,.047,.171],lip:.325,tip:.577,
  cut:[[.711,.991],[.686,.729],[.628,.532],[.51,.488]]
 }
};
const bodies={};
for(const [base,ref] of Object.entries(shells)){
 bodies[base]={...ref,base,late:false};
 bodies[base+'-fl']={...ref,base,late:true,wheel:ref.lateWheel}
}
function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {base,late}=ref,F=dir>0;
 const two=base==='2-f22',four=base==='4-f32',bm=two||four;
 const cla=base==='cla-c117',cc=base==='passat-cc',op=base==='insignia-a',v40=base==='v40';
 const {sin,cos,PI}=Math;
 const opening=(pts,edge='iron')=>insert('black',both(pts),edge,.013);
 const span=(z,y,dy=0,m='metal',r=.006)=>stripe(m,[[-z,y+dy],[0,y],[z,y+dy]],r,.029);
 const honeycomb=(w,y0,y1)=>{
  for(let j=0;y0+j*.064<y1;j++)for(let i=-9;i<=9;i++){
   const z=.049*i+(j%2?.024:0);
   if(Math.abs(z)>w)continue;
   patch('iron',6,1,(t,v)=>map(z+(.024+.003*v)*sin(t*2*PI),y0+j*.064+(.034+.004*v)*cos(t*2*PI),.022+.004*v))
  }
 };
 if(F){
  if(bm){
   opening(two?[[.332,.079],[.402,.258],[.36,.301]]:[[.386,.079],[.514,.308],[.362,.334]]);
   honeycomb(two?.301:.37,.137,.279);
   span(two?.343:.391,.076,0,'rim',.008)
  }else if(cla){
   opening([[.295,.507],[.415,.558],[.487,.776],[.469,.859],[.36,.893]],'chrome');
   for(let j=0;j<5;j++)for(let i=-9;i<=9;i++){
    const z=(i+.5*(j%2))*.046;
    if(Math.abs(z)<.337+j*.025)ell('metal',...map(z,.57+j*.069,.028),.005,.006,.007)
   }
   span(.438,.712,.023,'chrome',.015);
   opening(late?[[.539,.07],[.472,.225],[.337,.326]]:[[.518,.08],[.446,.289],[.281,.325]]);
   honeycomb(.403,.134,.254);
   stripe('rim',both([[.882,.112],[.623,.061],[.495,.056],[.32,.066]]),.009)
  }else if(cc){
   opening(late?[[.439,.519],[.542,.876],[.393,.903]]:[[.332,.487],[.49,.849],[.369,.876]],'chrome');
   for(let j=0;j<(late?4:3);j++)span((late?.439:.35)+j*(late?.027:.052),.546+j*(late?.106:.145),.012,'metal',.009);
   opening(late?[[.862,.117],[.803,.286],[.428,.317]]:[[.332,.108],[.38,.291]]);
   for(let i=0;i<3;i++)span(late?.781:.321,.142+i*.052,0,'iron');
   span(.86,.093,.017,'chrome',.008)
  }else if(op){
   opening(late?[[.21,.48],[.341,.528],[.471,.816],[.424,.86]]:[[.267,.488],[.373,.572],[.453,.873],[.367,.898]],'chrome');
   for(let j=0;j<4;j++)span(.306+.035*j,.553+.078*j,.017,late?'rim':'metal',.007);
   stripe('chrome',both([[.412,.79],[.25,.737],[.113,.689]]),late?.017:.026,.043);
   opening([[.353,.103],[.405,.281],[.339,.304]]);
   span(.369,.195,.015,'rim')
  }else{
   opening([[.231,.491],[.334,.543],[.444,.85],[.358,.885]],'chrome');
   if(late)for(let i=-7;i<=7;i++)stripe('rim',[[.043*i,.547],[.056*i,.845]],.007,.024);
   else for(let j=0;j<4;j++)span(.298+.029*j,.569+.074*j,.015,'iron');
   stripe('chrome',[[.319,.547],[-.388,.854]],.014,.037);
   opening([[.759,.103],[.688,.144],[.363,.257],[.224,.263]]);
   span(.728,.093,.016,'metal',.008)
  }
 }else{
  stripe('dark',both(ref.cut),.004,.007);
  if(op&&late)span(.712,.732,.019,'chrome',.016);
  if(cc||op)span(.853,.419,-.013,'metal',.007);
  if(cla)span(.399,.763,.015,'metal',.008);
  if(v40){
   insert('black',both([[.513,.682],[.66,.787],[.747,.989]]),'iron',.016);
   // Spaced rear lettering, draped over the glass trim.
   for(const [j,glyph] of ['V','O','L','V','O'].entries()){
    const z=(j-2)*.128;
    const glyphLine=glyph==='V'?[[-.032,.03],[0,-.021],[.032,.03]]:glyph==='L'?[[-.025,.03],[-.025,-.019],[.026,-.019]]:
     seq(18,t=>[.029*cos(2*PI*t),.027*sin(2*PI*t)]);
    stripe('metal',glyphLine.map(([x,y])=>[x+z,y+.854]),.005,.035)
   }
  }
  opening(bm?[[.862,.029],[.811,.171],[.467,.239],[.337,.218]]:
   cla?[[.855,.029],[.797,.18],[.43,.178]]:
   [[.852,.034],[.783,.136],[.526,.139],[.361,.07]]);
  if(bm||cla)for(let j=-2;j<=2;j++)patch('black',2,3,(u,v)=>map(.148*j+.018*u,.033+.128*v,.069-.033*v));
  if(cla)span(.744,.172,.022,'metal',.009)
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.037)=>stripe(m,half(path),r,d);
  const lens=(path,rear=false)=>{
   insert(rear?'ruby':'lamp',half(path),'dark',.013);wrap(s,path)
  };
  const bulb=(z,y,r=.036)=>{
   ell('black',...map(s*z,y,.027),.013,r*1.16,r*1.16);
   emblem(s*z,y,r,'metal',.039);
   ell('led',...map(s*z,y,.047),.007,r*.44,r*.44)
  };
  if(F){
   if(bm){
    // Isolated kidney grilles on F22. The F32 light housings run to the frames.
    const gw=two?.354:.395;
    insert('black',half([[.017,.787],[.058,.834],[gw-.108,.855],[gw-.029,.843],[gw,.784],[gw-.033,.588],[gw-.108,.535],[.081,.535],[.018,.593]]),'chrome',.016);
    for(let i=0;i<8;i++){
     const x=.053+i*(gw-.112)/7;
     const rib=[[x,.562],[x+.013,.704],[x+.007,.824]];
     line('rim',rib,.008,.031);line('metal',rib,.0027,.039)
    }
    lens(two?[[.395,.664],[.507,.811],[.677,.879],[.914,.947],[.983,.88],[.94,.691],[.782,.605],[.551,.612],[.477,.68]]:
     [[.382,.757],[.633,.818],[.813,.901],[.991,.952],[.966,.75],[.845,.624],[.611,.59],[.453,.654]]);
    for(const z of two?[.586,.778]:[.546,.743]){
     const y=z>.67?.755:.72;
     bulb(z,y,.039);
     const ring=late?[[z-.077,y+.033],[z-.064,y-.043],[z-.033,y-.072],[z+.043,y-.072],[z+.077,y-.024],[z+.082,y+.051]]:
      seq(21,t=>{const a=PI*(.755+1.54*t);return [z+.071*cos(a),y+.086*sin(a)]});
     line('led',ring,.008,.054)
    }
    line(late?'led':'metal',two?[[.476,.774],[.612,.822],[.834,.871],[.922,.878]]:
     [[.399,.75],[.583,.793],[.796,.838],[.927,.888]],late?.007:.005,.046);
    const vent=two?[[.453,.321],[.51,.428],[.71,.483],[.891,.431],[.914,.174],[.784,.16],[.554,.144]]:
     [[.507,.31],[.616,.421],[.909,.467],[.934,.157],[.776,.124],[.583,.14]];
    insert('black',half(vent),'iron',.016);
    for(let j=0;j<3;j++)line('iron',[[.59,.189+j*.07],[.869,.225+j*.074]],.007,.028);
    line(late?'metal':'rim',[[.542,.255],[.72,.274],[.882,.277]],.011);
    if(four)bulb(.769,.296,.043)
   }else if(cla){
    lens([[.475,.589],[.554,.805],[.818,.95],[.962,.964],[.979,.845],[.916,.676],[.764,.641],[.625,.633]]);
    bulb(.658,.729,.043);bulb(.805,.784,.033);
    line('led',late?[[.528,.663],[.602,.798],[.752,.854],[.909,.904],[.939,.859]]:
     [[.544,.682],[.595,.774],[.781,.861],[.887,.884],[.905,.818],[.866,.754]],.009,.05);
    if(late)line('led',[[.706,.692],[.806,.706],[.883,.754]],.005,.047);
    insert('black',half(late?[[.534,.305],[.593,.403],[.815,.483],[.941,.433],[.93,.208],[.771,.159],[.577,.14]]:
     [[.533,.37],[.826,.469],[.938,.391],[.936,.18],[.697,.147],[.556,.191]]),'iron');
    for(let j=0;j<3;j++)line('iron',[[.597,.2+.066*j],[.868,.253+.067*j]],.006);
    if(late)line('metal',[[.602,.19],[.793,.211],[.902,.29]],.009)
   }else if(op){
    lens(late?[[.456,.735],[.62,.851],[.876,.955],[.982,.936],[.919,.741],[.757,.649],[.531,.639]]:
     [[.479,.59],[.527,.815],[.731,.888],[.973,.972],[.92,.723],[.82,.634],[.628,.588]]);
    bulb(.619,.727);bulb(.798,.788,.043);
    line('led',late?[[.518,.706],[.599,.8],[.861,.886],[.917,.886],[.852,.772]]:[[.536,.657],[.592,.789],[.859,.894]],.008,.051);
    insert('black',half(late?[[.497,.216],[.622,.333],[.931,.407],[.873,.204],[.796,.161],[.513,.146]]:
     [[.451,.279],[.766,.317],[.926,.205],[.894,.157],[.48,.139]]),'iron');
    line('chrome',late?[[.552,.157],[.787,.18],[.864,.231],[.926,.39]]:[[.487,.296],[.792,.324],[.907,.228]],.012);
    if(!late)bulb(.752,.225,.033)
   }else if(cc){
    lens(late?[[.467,.548],[.559,.866],[.828,.907],[.979,.94],[.976,.751],[.858,.627],[.671,.557]]:
     [[.38,.54],[.526,.829],[.794,.889],[.953,.929],[.978,.832],[.933,.675],[.797,.627],[.554,.535]]);
    bulb(.618,.699,.043);bulb(.794,.753,.046);
    line('metal',[[.562,.823],[.766,.861],[.929,.883]],.006);
    if(late){
     for(let i=0;i<17;i++){
      const t=i/16;
      ell('led',...map(s*(.55+.365*t),.614+.058*t+.084*t**5,.045),.006,.007,.007)
     }
     line('chrome',[[.44,.123],[.768,.142],[.818,.299]],.009);
     bulb(.679,.224,.032)
    }else{
     insert('black',half([[.463,.141],[.533,.304],[.845,.363],[.901,.158]]),'iron');
     bulb(.761,.24,.036);line('metal',[[.542,.311],[.864,.364]],.01)
    }
   }else{
    lens([[.496,.66],[.596,.814],[.863,.946],[.976,.911],[.952,.701],[.833,.633],[.616,.645]]);
    bulb(.711,.765,.041);bulb(.865,.791,.028);
    if(late){
     line('led',[[.537,.709],[.715,.736],[.865,.764]],.011,.052);
     line('led',[[.817,.851],[.866,.765],[.903,.704]],.011,.052)
    }else line('metal',[[.598,.783],[.791,.86],[.918,.877]],.007);
    line(late?'iron':'led',[[.548,.238],[.813,.261],[.887,.315]],.009);
    line('rim',[[.479,.195],[.81,.218],[.899,.282]],.006)
   }
  }else{
   if(bm){
    const inner=two?.467:.294;
    lens(two?[[.461,.772],[.576,.779],[.604,.875],[.818,.851],[.976,.797],[.989,.616],[.817,.561],[.504,.552],[.457,.626]]:
     [[.295,.769],[.503,.77],[.577,.852],[.786,.875],[.972,.819],[.992,.667],[.801,.566],[.622,.566],[.563,.644],[.31,.662]],true);
    if(late){
     line('red',[[inner+.026,two?.629:.691],[.65,.658],[.789,.657],[.899,.719],[.926,.782]],.014);
     line('red',[[.604,.803],[.757,.806],[.88,.781],[.824,.727],[.653,.716]],.009)
    }else{
     for(let i=0;i<2;i++)line('red',[[inner+.029,(two?.606:.688)+.052*i],[.671,.645+.065*i],[.856,.678+.061*i],[.926,.728+.05*i]],.008)
    }
    line('metal',[[inner+.028,.742],[inner+.111,.74]],.011);
    if(four)line('dark',[[.533,.789],[.562,.648]],.005,.052)
   }else if(cla){
    lens([[.377,.543],[.493,.738],[.698,.803],[.938,.907],[.991,.812],[.935,.647],[.82,.556],[.63,.536],[.499,.581]],true);
    line('red',[[.432,.585],[.555,.69],[.778,.744],[.918,.834],[.889,.712],[.795,.633],[.664,.628]],.011);
    if(late)line('red',[[.493,.607],[.656,.677],[.799,.688]],.009);
    line('metal',[[.576,.609],[.781,.597],[.852,.644]],.008)
   }else if(op){
    lens(late?[[.327,.734],[.546,.833],[.984,.908],[.92,.735],[.776,.624],[.512,.603],[.448,.659]]:
     [[.46,.722],[.587,.829],[.979,.93],[.887,.723],[.746,.596],[.562,.589]],true);
    line('red',late?[[.414,.732],[.595,.781],[.889,.849],[.832,.728],[.742,.693],[.605,.696]]:[[.533,.73],[.834,.834],[.788,.719],[.683,.648],[.595,.662]],.01);
    line('metal',[[.554,.684],[.72,.707]],.012)
   }else if(cc){
    lens(late?[[.365,.663],[.455,.797],[.669,.846],[.91,.891],[.984,.819],[.968,.682],[.857,.617],[.578,.608]]:
     [[.311,.611],[.364,.764],[.54,.851],[.786,.866],[.927,.819],[.984,.717],[.939,.622],[.839,.561],[.656,.556],[.445,.59]],true);
    if(late)line('red',[[.422,.69],[.515,.778],[.806,.813],[.915,.789],[.889,.713],[.788,.678],[.604,.672]],.009);
    else for(const z of [.482,.751]){
     emblem(s*z,.717,z<.5?.06:.083,'red',.039);
     emblem(s*z,.718,.034,'metal',.041)
    }
    line('dark',[[.561,.838],[.626,.587]],.004,.054)
   }else{
    lens([[.656,.761],[.765,.986],[.881,.942],[.996,.856],[.993,.699],[.871,.688],[.707,.714]],true);
    line('red',[[.711,.78],[.789,.91],[.885,.862],[.953,.764]],.012);
    line('metal',[[.727,.754],[.834,.755],[.903,.731]],.013)
   }
   line('ruby',v40?[[.467,.332],[.742,.292]]:[[.669,.284],[.909,.289]],.012);
   if(cc&&s===1)continue;
   for(const z of cc?[.559,.663]:[ref.tip])outlet(patch,s*z*W,L+.02,floor+.012,cla||op)
  }
 }
}
module.exports={bodies,ends,shells};

