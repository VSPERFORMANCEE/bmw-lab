// VSP hand-built exteriors. Approximate landmarks from side, nose and tail photographs,
// in metres relative to the axle plan. One representative trim per platform.
// Source views (reference only, no photography is included in the exported mesh):
// Leon https://www.autouncle.ch/de-ch/d/6772139-gebraucht-2015-seat-leon-fr-150-ps
// W205 https://www.chceauto.pl/mercedes-benz-c-klasa-400-333km-2016-71296/foto13/
// B8 https://commons.wikimedia.org/wiki/File:Audi_A4_B8_Facelift_Limousine_Ambiente_1.8_TFSI_multitronic_Eissilber_Seite.JPG
// C7 https://otoba.ru/auto/audi/a6-c7.html
// W213 https://www.autoevolution.com/news/2017-mercedes-benz-e-class-w213-goes-on-sale-in-the-united-states-108628.html
// F20 https://www.autoevolution.com/cars/bmw-1-series-lci-f20-2015.html
const facelifts=require('./race-facelifts.cjs');
const variants=require('./race-variants.cjs');
const trims=require('./race-trims.cjs');
const collection=require('./race-collection.cjs');
const touring=require('./race-touring.cjs');
const contours=require('./race-contours.cjs');
const apex=require('./race-apex.cjs');
const clubsport=require('./race-clubsport.cjs');
const catalogue=require('./race-catalogue.cjs');
const sculpt=require('./race-sculpt.cjs');
const shapes=require('./race-shapes.cjs');
const exteriors=require('./race-exteriors.cjs');
const coachSeries=require('./race-coachwork.cjs');
const signature=require('./race-signature.cjs');
const dynamic=require('./race-dynamic.cjs');
const bodies={
 ...contours.bodies,
 ...apex.bodies,
 ...clubsport.bodies,
 ...catalogue.bodies,
 ...sculpt.bodies,
 ...shapes.bodies,
 ...exteriors.bodies,
 ...coachSeries.bodies,
 ...signature.bodies,
 ...dynamic.bodies,
 ...touring.bodies,
 ...collection.bodies,
 ...trims.bodies,
 ...variants.bodies,
 ...facelifts.bodies,
 // cabin: rear/front belt, rear glass foot, roof ends, cowl, roof half-width, central pillar
 // sections: fore/aft corner sweep, sill height, grille top drop, deck drop, bonnet flute
 // quarter: rear return, top of quarter window, apex height, rake, upper sill sweep, lower kink
 // Reference points on the glass, belt line, rear quarter and both bumpers.
 // Wing contains fore/aft lamp extensions and the height below the shoulder.
// Audi A3 8V sportback 2014 side profile   https://www.autossegredos.com.br/materias-especiais-3/carros-com-teto-solar-ate-r-100-mil/
// Audi A3 8V sportback 2014 rear view   https://www.hensonmotorgroup.co.uk/used-audi-a3-newcastle-upon-tyne-tyne-and-wear-3817464
// Audi A3 8V 2013 front   https://www.motortrend.com/news/2012-geneva-2013-audi-a3
// Audi A5 8T coupe 2009 side profile   https://www.bilgalleri.dk/galleri/356678-audi_a5_coupe_2_0_tfsi
// Audi A5 coupe 2009 rear view   https://www.highclassautosales1.com/pre-owned-cars/detail/2009-Audi-A5/694737
// Audi A5 coupe 2009 front   https://www.minamotors.co.uk/vehicle/1388efa6aef454bf4c3550efc57342c5
// Ford Focus 2015 hatchback side view   https://www.zoomocarcredit.com/used-ford-focus-newcastle-upon-tyne-tyne-and-wear-3926770
// 2015 ford focus hatchback rear view   https://www.hensonmotorgroup.co.uk/used-ford-focus-newcastle-upon-tyne-tyne-and-wear-4931475
// Mercedes A Class W176 2013 side profile   https://www.autowereld.nl/mercedes-benz/a-klasse/180-ambition-led-stoelverwarming-42666968/foto.html
// Mercedes W176 2013 rear view   https://www.mad4wheels.com/mercedes-benz/a-klasse-w176-sport-2013/car-wallpaper-377213
// Mercedes W176 2013 front view   https://www.kbmotorpoint.co.uk/used-mercedes-benz-a-class-burton-on-trent-staffordshire-7789805
// Mercedes E Class sedan W212 2010 side profile   https://auto.ria.com/uk/auto_mercedes_benz_e_class_39537626.html
// 2010 mercedes E class W212 rear   https://www.planetcarsz.com/carros/mercedes-benz-e-class-2010
// Mercedes E class W212 2010 sedan front grille   https://63world.com/ar/%D8%B4%D8%A8%D9%83-%D9%85%D8%B1%D8%B3%D9%8A%D8%AF%D8%B3-w212-2010-2013/p1634194030
 'a3-8v':{
  cabin:[1.014,.901,-2.059,-1.51,.255,1.228,.673,-.071],
  sections:[.242,.176,.136,.172,.074,.426],quarter:[.131,.064,.034,.045,.009,.048],
  flank:[.859,.844,.815,.785,.736],shoulder:[-.007,.014,-.006,.012,-.009],
  plate:[.438,.575],wheel:0,wing:[.145,.241,.041,.142],lip:.258,
  cut:[[.738,.997],[.749,.677],[.655,.437],[.575,.405]],tip:[.551,.655],single:true
 },
 'a5-8t':{
  cabin:[.986,.885,-1.956,-.843,.16,1.036,.636,-.427],
  sections:[.237,.221,.125,.186,.06,.394],quarter:[.159,.088,.054,.047,.01,.067],
  flank:[.772,.835,.762,.794,.699],shoulder:[-.016,.028,-.014,.028,-.007],
  plate:[.423,.556],wheel:3,wing:[.136,.206,.049,.142],
  cut:[[.509,.995],[.549,.845],[.675,.627],[.683,.396],[.612,.363]],tip:[.699]
 },
 'focus-3':{
  cabin:[1.069,.903,-2.068,-1.57,.246,1.376,.664,-.113],
  sections:[.325,.203,.154,.204,.082,.258],quarter:[.245,.124,.048,.045,.064,.042],
  flank:[.902,.863,.771,.739,.661],shoulder:[-.023,.019,-.016,.025,-.015],
  plate:[.41,.56],wheel:1,wing:[.264,.344,.024,.118],lip:.354,
  cut:[[.739,.985],[.802,.815],[.758,.626],[.631,.343],[.545,.309]],tip:[.557],single:true
 },
 'a-w176':{
  cabin:[1.07,.919,-2.034,-1.419,.16,1.221,.637,-.115],
  sections:[.318,.22,.141,.184,.078,.304],quarter:[.202,.136,.058,.043,.059,.074],
  flank:[.896,.764,.746,.822,.747],shoulder:[-.018,.024,-.017,.018,-.015],
  plate:[.426,.603],wheel:4,wing:[.176,.218,.019,.082],lip:.297,
  cut:[[.657,.996],[.572,.819],[.663,.58],[.542,.406],[.462,.374]],tip:[.624],oval:true
 },
 'e-w212a':{
  cabin:[1.038,.929,-1.813,-1.09,.21,1.043,.681,-.121],
  sections:[.198,.178,.152,.172,.061,.442],quarter:[.094,.039,.037,.048,.008,.027],
  flank:[.792,.911,.803,.794,.748],shoulder:[-.004,.022,-.007,.014,-.005],
  plate:[.389,.605],wheel:5,wing:[.134,.196,.039,.136],
  cut:[[.484,.998],[.483,.828],[.592,.517],[.56,.419],[.447,.386]],tip:[.639],oval:true
 },
 'leon-5f':{
  cabin:[1.046,.871,-2.047,-1.543,.178,1.226,.66,-.139],
  sections:[.287,.155,.138,.169,.065,.37],quarter:[.186,.099,.034,.056,.069,.061],
  flank:[.859,.777,.731,.749,.772],shoulder:[.004,.012,-.012,.013,.002],
  plate:[.468,.259],wheel:2,tailWidth:.535,tip:[.617,.726]
 },
 'c-w205':{
  cabin:[1.009,.908,-1.807,-.986,.174,1.019,.611,-.071],
  sections:[.318,.295,.141,.15,.083,.32],quarter:[.125,.038,.073,.06,.012,.072],
  flank:[.716,.749,.798,.818,.746],shoulder:[-.012,.023,-.01,.016,-.016],
  plate:[.343,.556],wheel:4,tailWidth:.52,tip:[.61]
 },
 'a4-b8':{
  cabin:[1.002,.899,-1.787,-.913,.276,1.129,.642,-.146],
  sections:[.232,.196,.146,.169,.046,.483],quarter:[.044,.021,.047,.046,.006,.02],
  flank:[.849,.834,.809,.792,.744],shoulder:[-.008,.005,-.004,.008,-.006],
  plate:[.416,.52],wheel:0,tailWidth:.532,tip:[.582,.686]
 },
 'a6-c7':{
  cabin:[1.028,.914,-1.925,-.997,.288,1.211,.648,-.173],
  sections:[.281,.22,.141,.164,.049,.424],quarter:[.077,.026,.057,.046,.009,.038],
  flank:[.885,.866,.823,.806,.761],shoulder:[-.009,.021,-.007,.019,-.002],
  plate:[.427,.483],wheel:6,tailWidth:.55,tip:[.636]
 },
 'e-w213':{
  cabin:[1.026,.934,-1.917,-1.034,.253,1.126,.648,-.112],
  sections:[.302,.269,.145,.182,.094,.355],quarter:[.11,.032,.067,.053,.019,.063],
  flank:[.762,.784,.813,.827,.744],shoulder:[-.016,.024,-.014,.016,-.006],
  plate:[.314,.565],wheel:3,tailWidth:.56,tip:[.609]
 },
 '1-f20':{
  cabin:[1.008,.868,-2.044,-1.569,.059,.964,.658,-.218],
  sections:[.236,.167,.133,.154,.073,.351],quarter:[.158,.048,.045,.044,.036,.108],
  flank:[.859,.839,.786,.756,.715],shoulder:[-.009,.018,-.015,.024,-.012],
  plate:[.384,.263],wheel:5,tailWidth:.566,tip:[.552,.664]
 }
};
// Smooth sectional loft. Knots are at the two ends, both wheel centres and B pillar.
function section(stations,values,x){
 let j=0;
 while(j<3&&x>stations[j+1])j++;
 const t=Math.max(0,Math.min(1,(x-stations[j])/(stations[j+1]-stations[j])));
 const a=values[Math.max(0,j-1)],b=values[j],c=values[j+1],d=values[Math.min(4,j+2)];
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}

// The grille, reflectors and light guides are fitted to the loft surface.
// Coordinates are lateral and vertical fractions of the end panel.
function coachwork(key,{dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}){
 const ref=bodies[key],a3=key==='a3-8v',a5=key==='a5-8t',ford=key==='focus-3',A=key==='a-w176',E=key==='e-w212a';
 const front=dir===1;
 const opening=(pts,edge='iron')=>insert('black',both(pts),edge,.013);
 const span=(z,y,dy=0,m='metal',r=.006)=>stripe(m,[[-z,y+dy],[0,y],[z,y+dy]],r,.029);
 const {PI,cos,sin}=Math;
 if(front){
  if(a3||a5){
   opening(a3?[[.327,.09],[.389,.129],[.482,.764],[.423,.864],[.359,.881]]:
    [[.325,.091],[.38,.142],[.461,.805],[.442,.863],[.361,.877]],'chrome');
   for(let j=0;j<8;j++){
    const t=j/7;
    span(.361+.073*t,.155+.658*t,.013,a3&&j%2?'iron':'rim',a3?.008:.006)
   }
   for(let i=-5;i<=5;i++)stripe('iron',[[.064*i,.136],[.08*i,.849]],.004,.022);
   span(.387,.066,0,'iron',.007)
  }else if(ford){
   opening([[.201,.449],[.307,.477],[.485,.696],[.469,.751],[.407,.81],[.268,.833]],'chrome');
   for(let i=0;i<5;i++)span([.31,.362,.412,.45,.409][i],.499+.069*i,.011,'metal',.0075);
   opening([[.404,.091],[.339,.239],[.274,.272]]);
   span(.345,.144,.012,'iron');
   stripe('rim',both([[.749,.116],[.484,.053],[.267,.067]]),.009)
  }else if(A){
   opening([[.306,.508],[.402,.546],[.495,.801],[.476,.879],[.393,.913]],'chrome');
   for(let j=0;j<2;j++)span(.411+.041*j,.631+.144*j,.029,'metal',.018);
   for(let j=0;j<5;j++)for(let i=-8;i<=8;i++){
    const z=.047*i+(j%2?.02:0);
    ell('rim',...map(z,.577+j*.07,.021),.004,.006,.007)
   }
   opening([[.532,.07],[.361,.286],[.292,.311]]);
   span(.394,.178,.011,'iron');
   stripe('metal',both([[.863,.142],[.682,.09],[.502,.056],[.427,.065]]),.008)
  }else{
   opening([[.266,.511],[.36,.562],[.449,.851],[.431,.909],[.337,.92]],'chrome');
   for(let j=0;j<4;j++)span(.335+.024*j,.571+.096*j,.031,'chrome',.01);
   stripe('chrome',[[0,.503],[0,.913]],.009,.036);
   for(let i of [-3,-2,-1,1,2,3])stripe('iron',[[.086*i,.536],[.103*i,.899]],.004);
   opening([[.351,.088],[.429,.269],[.334,.282]]);
   span(.363,.183,.017,'rim');span(.832,.326,.032,'chrome',.008)
  }
 }else{
  stripe('dark',both(ref.cut),.004,.006);
  if(E||a5||ford)span(E?.463:a5?.451:.642,E?.739:a5?.706:.687,.009,ford?'iron':'chrome',.009);
  opening(A?[[.87,.038],[.802,.134],[.531,.155]]:ford?[[.813,.027],[.708,.131],[.46,.149]]:
   E?[[.778,.028],[.748,.157],[.617,.183]]:[[.851,.041],[.779,.157],[.554,.163]]);
  stripe(E||A?'metal':'iron',both([[.84,.089],[.75,.163],[.526,.181]]),.008,.026);
  if(!E)for(let i=-2;i<=2;i++)patch('black',2,3,(u,v)=>map(.171*i+.013*u,.024+v*.108,.057-.036*v))
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.032)=>stripe(m,half(path),r,d);
  if(front){
   const lens=a3?[[.469,.824],[.681,.863],[.968,.951],[.99,.733],[.918,.663],[.767,.668],[.582,.618]]:
    a5?[[.472,.813],[.561,.867],[.957,.969],[.982,.701],[.833,.627],[.512,.595]]:
    ford?[[.488,.734],[.605,.844],[.989,.993],[.953,.751],[.813,.639],[.612,.618]]:
    A?[[.486,.612],[.629,.826],[.852,.961],[.962,.913],[.988,.756],[.873,.639],[.606,.563]]:
    [[.665,.612],[.78,.901],[.921,.976],[.974,.859],[.965,.662],[.709,.579]];
   insert('lamp',half(lens),'dark',.013);wrap(s,lens);
   if(E)insert('lamp',half([[.453,.806],[.679,.876],[.596,.586],[.524,.572]]),'dark',.014);
   const guides=a3?[[.516,.813],[.681,.83],[.894,.881],[.912,.713],[.773,.72],[.612,.661]]:
     a5?[[.539,.64],[.664,.699],[.815,.688],[.926,.74]]:
     ford?[[.539,.741],[.65,.824],[.927,.924]]:
     A?[[.563,.645],[.656,.795],[.83,.898],[.899,.867],[.917,.765]]:
     [[.712,.646],[.803,.653],[.917,.709]];
   if(E)line('led',[[.505,.784],[.537,.638],[.582,.638]],.006);
   if(a5){
    for(let i=0;i<15;i++){
     const t=i/14;
     ell('led',...map(s*(.55+.376*t),.652+.084*t+.015*sin(2*PI*t),.05),.007,.008,.008)
    }
   }else line('led',guides,.009,.049);
   const cores=a3?[.66,.758,.817,.787]:a5?[.622,.769,.812,.811]:ford?[.656,.732,.801,.789]:A?[.694,.711,.824,.777]:[.568,.708,.824,.765];
   for(let i=0;i<=2;i+=2){
    const z=cores[i]*s,y=cores[i+1],r=E?.043:i?.04:.032;
    ell('black',...map(z,y,.028),.014,r*1.17,r*1.17);
    emblem(z,y,r,'metal',.041);
    ell('led',...map(z,y,.045),.009,.017,.017)
   }
   const vent=a3?[[.488,.31],[.891,.368],[.934,.166],[.624,.14]]:
    a5?[[.481,.309],[.894,.407],[.943,.319],[.917,.154],[.553,.112]]:
    ford?[[.539,.316],[.88,.419],[.912,.205],[.611,.191]]:
    A?[[.438,.344],[.611,.426],[.896,.459],[.948,.259],[.819,.117],[.592,.139]]:
    [[.506,.106],[.624,.28],[.905,.39],[.953,.169],[.908,.122]];
   insert('black',half(vent),'iron',.012);
   for(let j=0;j<2;j++)line('rim',[[.623,.191+j*.052],[.876,.239+j*.056]],.006);
   if(a5||a3||ford){
    const z=s*(ford?.787:.812),y=ford?.305:a3?.266:.271;
    emblem(z,y,a5?.048:.031,'metal',.035);
    ell('lamp',...map(z,y,.028),.013,.028,.028)
   }
   if(E||A)line('led',E?[[.636,.187],[.866,.271]]:[[.637,.271],[.872,.325]],.009,.04)
  }else{
   const rear=a3?[[.453,.687],[.508,.815],[.758,.854],[.994,.904],[.98,.666],[.878,.631],[.696,.651]]:
    a5?[[.371,.789],[.455,.829],[.845,.858],[.981,.819],[.955,.631],[.698,.603],[.544,.655]]:
    ford?[[.72,.785],[.801,.963],[.947,.988],[.995,.87],[.989,.647],[.785,.66]]:
    A?[[.59,.817],[.681,.895],[.883,.914],[.975,.831],[.989,.664],[.91,.598],[.694,.589]]:
    [[.341,.776],[.832,.857],[.965,.824],[.999,.654],[.881,.556],[.496,.558]];
   insert('ruby',half(rear),'dark',.016);wrap(s,rear);
   const bars=a3?[[[.52,.724],[.685,.777],[.921,.819],[.921,.712],[.85,.678],[.728,.695]]]:
    a5?[[[.427,.777],[.855,.807],[.905,.769],[.889,.68],[.711,.659],[.559,.702]]]:
    ford?[[[.764,.78],[.834,.896],[.924,.879],[.954,.816]],[[.814,.708],[.941,.708]]]:
    A?[[[.651,.803],[.74,.839],[.87,.841],[.918,.782],[.908,.687],[.841,.65],[.731,.654]],[[.689,.769],[.856,.775]]]:
    [[[.43,.753],[.849,.799],[.935,.753]],[[.497,.617],[.868,.624],[.953,.702]]];
   for(let p of bars)line('red',p,.01,.04);
   if(ford||E||A)line('metal',E?[[.467,.69],[.915,.712]]:A?[[.696,.709],[.862,.718]]:[[.798,.758],[.951,.769]],.012);
   if(a3||E)line('dark',a3?[[.735,.84],[.741,.65]]:[[.486,.79],[.57,.553]],.004,.055);
   line('ruby',ford?[[.797,.217],[.897,.214]]:[[.699,.235],[.909,.263]],.012);
   if(ref.single&&s>0)continue;
   for(const z of ref.tip)outlet(patch,s*z*W,L+.026,floor+.008,ref.oval)
  }
 }
}
function outlet(patch,z,L,floor,square=false){
 const {sin,cos,PI}=Math,rx=square?.105:.043,ry=square?.039:.04;
 const arc=v=>square?Math.sign(v)*Math.abs(v)**.58:v;
 const point=(u,k,d)=>[-L-.017+d,floor+.095+ry*k*arc(sin(2*PI*u)),z+rx*k*arc(cos(2*PI*u))];
 patch('black',24,2,(u,v)=>point(u,v,.02));
 patch('chrome',24,3,(u,v)=>point(u,.86+.18*v,.016-.014*sin(PI*v)));
 patch('iron',24,1,(u,v)=>point(u,1.04,.016+.092*v))
}

function ends(key,tools){
 if(contours.bodies[key])return contours.ends(bodies[key],tools,outlet);
 if(apex.bodies[key])return apex.ends(bodies[key],tools,outlet);
 if(clubsport.bodies[key])return clubsport.ends(bodies[key],tools,outlet);
 if(catalogue.bodies[key])return catalogue.ends(bodies[key],tools,outlet);
 if(sculpt.bodies[key])return sculpt.ends(bodies[key],tools,outlet);
 if(shapes.bodies[key])return shapes.ends(bodies[key],tools,outlet);
 if(exteriors.bodies[key])return exteriors.ends(bodies[key],tools,outlet);
 if(coachSeries.bodies[key])return coachSeries.ends(bodies[key],tools,outlet);
 if(signature.bodies[key])return signature.ends(bodies[key],tools,outlet);
 if(dynamic.bodies[key])return dynamic.ends(bodies[key],tools,outlet);
 if(touring.bodies[key])return touring.ends(bodies[key],tools,outlet);
 if(collection.bodies[key])return collection.ends(bodies[key],tools,outlet);
 if(trims.bodies[key])return trims.ends(bodies[key],tools,outlet);
 if(variants.bodies[key])return variants.ends(bodies[key],tools,outlet);
 if(bodies[key].base)return facelifts.ends(bodies[key],tools,outlet);
 if(bodies[key].wing)return coachwork(key,tools);
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const leon=key==='leon-5f',c=key==='c-w205',e=key==='e-w213',a4=key==='a4-b8',a6=key==='a6-c7',bm=key==='1-f20';
 const mercedes=c||e,audi=a4||a6,front=dir===1;
 const {tip,tailWidth}=bodies[key];
 const {sin,cos,PI}=Math;
 const grille=(path,trim='iron')=>insert('black',both(path),trim,.014);
 const rail=(y,z,m='rim',r=.006,d=.026)=>stripe(m,[[-z,y],[0,y-.006],[z,y]],r,d);
 const net=(x0,x1,y0,y1,step)=>{
  for(let j=0;y0+j*step*1.17<y1;j++){
   const y=y0+j*step*1.17;
   for(let x=x0+(j%2)*step*.5;x<=x1;x+=step){
    patch('iron',6,1,(t,v)=>map(x+(.45+.1*v)*step*sin(2*PI*t),y+(.69+.1*v)*step*cos(2*PI*t),.021+.004*v))
   }
  }
 };
 if(front){
  if(leon){
   grille([[.248,.57],[.31,.597],[.434,.852],[.424,.878]],'chrome');
   net(-.283,.283,.64,.829,.046);
   grille([[.518,.109],[.39,.347],[.348,.376]]);
   net(-.36,.36,.158,.333,.053);
   rail(.101,.52,'rim',.009);
  }else if(mercedes){
   const w=c?.48:.542;
   grille(c?[[.308,.45],[.395,.507],[.484,.775],[.466,.856],[.398,.89]]:
    [[.36,.469],[.484,.532],[.542,.818],[.517,.893],[.439,.912]],'chrome');
   if(c){
    for(const y of [.634,.781])stripe('metal',[[-w+.05,y+.023],[0,y],[w-.05,y+.023]],.019,.031)
   }else{
    for(let i=0;i<5;i++){
     const y=.55+.071*i;
     for(let j=-10;j<=10;j++){
      const z=j*.045+(i%2?.02:0);
      if(Math.abs(z)<.39+i*.018)ell('metal',...map(z,y,.023),.004,.005,.007)
     }
    }
    rail(.707,.489,'chrome',.014,.035)
   }
   grille(c?[[.403,.077],[.515,.113],[.371,.341],[.241,.38]]:
    [[.44,.093],[.595,.138],[.497,.298],[.284,.39]]);
   for(const y of [.142,.211,.28])rail(y,.39,'iron');
   stripe('chrome',[[-.916,.148],[-.699,.097],[-.49,.083],[0,.069],[.49,.083],[.699,.097],[.916,.148]],.01,.028)
  }else if(audi){
   grille(a4?[[.358,.106],[.437,.167],[.475,.673],[.409,.877],[.36,.903]]:
    [[.38,.093],[.45,.142],[.532,.655],[.433,.892],[.391,.919]],'chrome');
   for(let j=0;j<8;j++){
    const y=.167+j*.093;
    rail(y,(a4?.403:.426)+(a4?.046:.074)*sin(j*PI/7),j%2?'metal':'rim',a4?.005:.007)
   }
   if(a4)for(let j=-4;j<=4;j++)stripe('iron',[[j*.083,.138],[j*.091,.858]],.004,.019);
  }else{
   grille([[.384,.109],[.443,.268],[.384,.412]]);
   net(-.34,.34,.158,.371,.058);
  }
 }else{
  const rearHatch=bm||leon;
  if(!rearHatch){
   // Cut line around the boot, below the two-piece tail lamps.
   const w=tailWidth,lower=c?.371:e?.352:a4?.304:.285;
   stripe('dark',both([[w,.989],[w+.042,.806],[w+.009,.55],[w-.058,lower+.049],[w-.142,lower]]),.004,.005);
   if(mercedes||a4)rail(c?.688:e?.696:.648,w-.025,'metal',.009,.027)
  }else{
   stripe('iron',both([[.663,.996],[.607,.679],[.579,.459],[.482,.403]]),.004,.005);
   rail(.406,.472,'dark',.005,.011);
  }
  grille(mercedes?[[.721,.028],[.748,.171],[.692,.207],[.418,.166]]:
   rearHatch?[[.801,.016],[.774,.104],[.345,.074]]:[[.769,.013],[.709,.156],[.524,.182]],'iron');
  if(mercedes)rail(.177,.552,'chrome',.008);
  if(a6)rail(.193,.747,'metal',.006)
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.032)=>stripe(m,half(path),r,d);
  if(front){
   if(bm){
    insert('black',half([[.017,.831],[.081,.865],[.326,.865],[.389,.788],[.353,.575],[.291,.532],[.073,.532],[.018,.585]]),'chrome');
    for(let i=0;i<8;i++){
     const x=.064+i*.036;
     line('rim',[[x,.56],[x+.013,.702],[x+.006,.836]],.006,.026)
    }
   }
   const lens=leon?[[.446,.843],[.665,.888],[.989,.958],[.926,.818],[.73,.609],[.55,.67]]:
    c?[[.495,.753],[.631,.83],[.864,.946],[.958,.899],[.953,.755],[.868,.61],[.661,.56],[.556,.608]]:
    e?[[.537,.772],[.721,.866],[.946,.948],[.99,.861],[.938,.666],[.791,.586],[.612,.61]]:
    a4?[[.45,.789],[.672,.864],[.982,.889],[.965,.729],[.813,.603],[.556,.568],[.493,.629]]:
    a6?[[.502,.79],[.742,.866],[.996,.946],[.977,.802],[.855,.653],[.68,.608],[.533,.693]]:
    [[.386,.767],[.605,.869],[.895,.95],[.984,.908],[.957,.72],[.796,.577],[.528,.568],[.446,.663]];
   insert('lamp',half(lens),'dark',.013);wrap(s,lens);
   const guides=leon?[[[.49,.834],[.91,.924],[.725,.66],[.549,.709],[.49,.834]]]:
    c?[[[.533,.754],[.68,.821],[.882,.886],[.916,.819],[.893,.736]]]:
    e?[[[.578,.767],[.706,.835],[.832,.875]],[[.646,.71],[.759,.769],[.922,.829],[.911,.746]]]:
    a4?[[[.487,.767],[.611,.819],[.915,.857],[.908,.758],[.778,.645],[.552,.621],[.512,.678]]]:
    a6?[[[.546,.772],[.658,.7],[.814,.713],[.927,.823]],[[.562,.797],[.924,.901]]]:
    [[[.425,.741],[.493,.643],[.59,.639],[.661,.74]],[[.688,.754],[.739,.665],[.84,.687],[.893,.854]]];
   for(const g of guides)line('led',g,.009,.047);
   const cores=leon?[[.643,.78]]:bm?[[.56,.724],[.781,.766]]:a6?[[.673,.765],[.787,.788]]:a4?[[.602,.731],[.783,.764]]:c?[[.654,.702],[.807,.752]]:[[.729,.706],[.861,.76]];
   for(const [z,y] of cores){
    const r=leon?.026:a6?.023:.033;
    ell('black',...map(s*z,y,.026),.012,r*1.17,r*1.17);
    emblem(s*z,y,r,'rim',.039);ell('led',...map(s*z,y,.047),.006,.014,.014)
   }
   const vent=leon?[[.556,.138],[.484,.364],[.82,.398],[.883,.282],[.77,.144]]:
    c?[[.477,.28],[.572,.44],[.752,.469],[.911,.354],[.938,.183],[.811,.146],[.612,.148]]:
    e?[[.534,.336],[.698,.449],[.922,.416],[.953,.129],[.768,.104],[.622,.171]]:
    a4?[[.545,.28],[.602,.354],[.885,.379],[.921,.187],[.614,.173]]:
    a6?[[.537,.312],[.932,.426],[.912,.279],[.718,.147],[.574,.149]]:
    [[.461,.316],[.612,.494],[.888,.494],[.945,.386],[.892,.156],[.684,.099],[.537,.133]];
   insert('black',half(vent),'iron');
   for(let i=0;i<3;i++)line(i===2&&audi?'metal':'iron',[[.603,.202+i*.051],[.855,.238+i*.058]],.007,.023);
   if(a4||bm){
    const z=bm?.786:.809,y=bm?.349:.261;
    emblem(s*z,y,bm?.044:.033,'metal',.039);
    ell('lamp',...map(s*z,y,.031),.014,.028,.028)
   }
  }else{
   const rear=leon?[[.267,.761],[.588,.826],[.984,.884],[.939,.759],[.71,.633],[.496,.66]]:
    bm?[[.286,.77],[.589,.794],[.773,.916],[.98,.88],[.992,.614],[.705,.571],[.581,.655],[.322,.666]]:
    c?[[.49,.564],[.581,.745],[.724,.865],[.897,.907],[.987,.834],[.961,.655],[.824,.533],[.593,.513]]:
    e?[[.546,.677],[.655,.841],[.835,.882],[.991,.811],[.945,.613],[.833,.544],[.616,.566]]:
    a4?[[.282,.737],[.397,.825],[.821,.873],[.996,.826],[.976,.604],[.808,.569],[.582,.618],[.363,.624]]:
    [[.299,.806],[.746,.86],[.98,.846],[.996,.649],[.82,.586],[.347,.617]];
   insert('ruby',half(rear),'dark',.013);wrap(s,rear);
   const bars=leon?[[[.327,.756],[.882,.839],[.695,.682],[.504,.697],[.327,.756]]]:
    bm?[[[.342,.718],[.658,.718],[.82,.805],[.934,.81]],[[.654,.669],[.796,.707],[.934,.72]]]:
    c?[[[.565,.586],[.789,.621],[.925,.701]],[[.616,.684],[.783,.708],[.93,.781]],[[.684,.775],[.814,.792],[.909,.847]]]:
    e?[[[.604,.677],[.701,.79],[.891,.815],[.927,.757],[.841,.622],[.671,.617],[.604,.677]],[[.688,.697],[.862,.731]]]:
    a4?[[[.344,.743],[.457,.793],[.856,.809],[.933,.769],[.916,.673],[.851,.646],[.449,.682],[.344,.743]]]:
    [[[.356,.785],[.801,.812],[.931,.784],[.911,.68],[.396,.669],[.356,.785]],[[.466,.733],[.864,.747]]];
   for(const path of bars)line('red',path,c?.011:.009);
   if(audi||bm||leon)line('dark',[[tailWidth,.818],[tailWidth-.017,.638]],.004,.044);
   line('ruby',[[.682,.282],[.903,.31]],.011);
   if((bm||leon||a4)&&s>0)continue;
   for(const z of tip)outlet(patch,s*z*W,L,floor,mercedes||a6)
  }
 }
}
module.exports={bodies,section,ends};
