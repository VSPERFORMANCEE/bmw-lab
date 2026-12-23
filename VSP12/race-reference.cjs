// VSP hand-built exteriors. Approximate landmarks from side, nose and tail photographs,
// in metres relative to the axle plan. One representative trim per platform.
// Source views (reference only, no photography is included in the exported mesh):
// Leon https://www.autouncle.ch/de-ch/d/6772139-gebraucht-2015-seat-leon-fr-150-ps
// W205 https://www.chceauto.pl/mercedes-benz-c-klasa-400-333km-2016-71296/foto13/
// B8 https://commons.wikimedia.org/wiki/File:Audi_A4_B8_Facelift_Limousine_Ambiente_1.8_TFSI_multitronic_Eissilber_Seite.JPG
// C7 https://otoba.ru/auto/audi/a6-c7.html
// W213 https://www.autoevolution.com/news/2017-mercedes-benz-e-class-w213-goes-on-sale-in-the-united-states-108628.html
// F20 https://www.autoevolution.com/cars/bmw-1-series-lci-f20-2015.html
const bodies={
 // cabin: rear/front belt, rear glass foot, roof ends, cowl, roof half-width, central pillar
 // sections: fore/aft corner sweep, sill height, grille top drop, deck drop, bonnet flute
 // quarter: rear return, top of quarter window, apex height, rake, upper sill sweep, lower kink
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
function ends(key,tools){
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
   for(const z of tip){
    const square=mercedes||a6,rx=square?.105:.043,ry=square?.039:.04;
    const point=(u,k,d)=>{
     const x=-L-.017+d,y=floor+.095;
     const arc=v=>square?Math.sign(v)*Math.abs(v)**.58:v;
     return [x,y+ry*k*arc(sin(2*PI*u)),s*z*W+rx*k*arc(cos(2*PI*u))]
    };
    patch('black',24,2,(u,v)=>point(u,v,.02));
    patch('chrome',24,3,(u,v)=>point(u,.86+.18*v,.016-.014*sin(PI*v)));
    patch('iron',24,1,(u,v)=>point(u,1.04,.016+.092*v))
   }
  }
 }
}
module.exports={bodies,section,ends};
