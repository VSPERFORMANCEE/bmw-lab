// VS Performance. Approximate body landmarks measured by eye from the reference
// views below. The exported car meshes contain no photographs.
// https://en.wikipedia.org/wiki/Mercedes-Benz_GLA
// https://en.wikipedia.org/wiki/Porsche_Cayenne
// https://en.wikipedia.org/wiki/Mercedes-Benz_GLC
// https://en.wikipedia.org/wiki/Volkswagen_Tiguan
// https://en.wikipedia.org/wiki/Mercedes-Benz_C-Class_(W204)
// cayenne-958 https://www.bramley.com/stock/2012-porsche-cayenne-gts/10476
// cayenne-958 https://collectingcars.com/for-sale/2015-porsche-cayenne-turbo-1
// cayenne-958 https://www.larevueautomobile.com/fiche-technique-auto/Caracteristique-Porsche_Cayenne_14793.2015
// glc-x253 https://www.bramley.com/stock/print/2019-mercedes-benz-amg-glc-63-s-premium-4matic/13920
// glc-x253 https://www.carmudi.co.id/mobil-bekas-dijual/mercedes-benz/glc-class/glc250/indonesia
// glc-c253 https://www.cinch.co.uk/used-cars/mercedes-benz/glc-coupe/details/700b9d95-fc31-4a89-890f-b4ad5bc6d0b0
// glc-c253 https://autobusiness.com.br/veiculo/mercedes-benz-glc-63-amg-s-coupe-4matic-2020-2020/29198
// tiguan-1 https://www.autouncle.de/de/gebrauchtwagen/VW/Tiguan/y-2008
// tiguan-1 https://www.cargem.co.uk/used-volkswagen-tiguan-enfield-london-5437699
// c-w204 https://www.autotrader.ca/research/mercedes-benz/c-class/2012/
// c-w204 https://www.caranddriver.com/news/a15123745/2012-mercedes-benz-c63-amg-mercedes-c-class-news/
// Body coordinates in metres, grille and lamp paths in fractions of the end panel.
// Each trim is generated once and shared by its compatible catalogue engines.
const models={
 'gla-x156':{
  name:'GLA',years:[2014,2017],trims:['','45'],wheels:[1,5],
  cabin:[1.126,.985,-2.059,-1.493,.217,1.284,.651,-.102],
  sections:[.301,.171,.196,.185,.054,.328],quarter:[.184,.102,.049,.048,.057,.063],
  flank:[.909,.936,.847,.855,.789],shoulder:[-.021,.026,-.011,.023,-.01],
  plate:[.405,.59],wing:[.156,.146,.039,.216],lip:.314,
  cut:[[.688,.985],[.648,.862],[.632,.501],[.554,.367],[.432,.338]]
 },
 'cayenne-958':{
  name:'CAYENNE',years:[2010,2014],trims:['','gts','turbo'],wheels:[3,2],
  cabin:[1.173,1.078,-2.296,-1.659,.261,1.235,.728,-.14],
  sections:[.378,.223,.223,.209,.057,.39],quarter:[.163,.09,.062,.053,.054,.076],
  flank:[.964,.987,.922,.983,.791],shoulder:[-.014,.032,-.014,.028,-.017],
  plate:[.284,.504],wing:[.074,.178,.068,.258],lip:.362,
  cut:[[.671,.994],[.637,.811],[.639,.539],[.581,.32],[.464,.309]]
 },
 'glc-x253':{
  name:'GLC',years:[2015,2019],trims:['','43','63'],wheels:[5,1],
  cabin:[1.169,1.04,-2.213,-1.685,.231,1.125,.712,-.186],
  sections:[.276,.176,.213,.162,.055,.412],quarter:[.148,.069,.042,.053,.045,.053],
  flank:[.976,.949,.897,.912,.86],shoulder:[-.017,.018,-.015,.023,-.012],
  plate:[.417,.606],wing:[.141,.216,.044,.197],lip:.308,
  cut:[[.722,.995],[.698,.803],[.628,.514],[.554,.355],[.438,.347]]
 },
 'glc-c253':{
  name:'GLC',years:[2016,2019],trims:['','43','63'],wheels:[0,6],
  cabin:[1.234,1.039,-2.103,-1.016,.163,1.133,.684,-.196],
  sections:[.276,.227,.211,.162,.05,.412],quarter:[.227,.079,.075,.05,.049,.066],
  flank:[.998,.963,.877,.918,.861],shoulder:[-.021,.032,-.016,.025,-.012],
  plate:[.417,.382],wing:[.141,.249,.044,.205],
  cut:[[.667,.999],[.665,.795],[.623,.595],[.486,.548],[.34,.545]]
 },
 'tiguan-1':{
  name:'TIGUAN',years:[2007,2011],trims:[''],wheels:[5,2],
  cabin:[1.128,1.044,-2.104,-1.639,.366,1.319,.737,-.087],
  sections:[.249,.134,.217,.194,.044,.432],quarter:[.121,.064,.037,.036,.027,.049],
  flank:[.948,.946,.917,.916,.835],shoulder:[-.014,.016,-.007,.019,-.008],
  plate:[.389,.269],wing:[.126,.156,.064,.216],lip:.271,
  cut:[[.692,.991],[.688,.81],[.699,.562],[.632,.471],[.579,.453]]
 },
 'c-w204':{
  name:'C',years:[2011],trims:['','63'],wheels:[2],
  cabin:[.999,.894,-1.734,-.961,.183,1.041,.642,-.204],
  sections:[.222,.194,.141,.161,.046,.388],quarter:[.144,.079,.042,.043,.012,.065],
  flank:[.849,.839,.799,.787,.739],shoulder:[-.014,.017,-.008,.014,-.008],
  plate:[.421,.579],wing:[.125,.159,.062,.197],
  cut:[[.563,.997],[.502,.89],[.591,.506],[.452,.371],[.33,.364]]
 }
};
const bodies={};
for(const [base,model] of Object.entries(models))for(const [i,year] of model.years.entries())for(const trim of model.trims){
 const key=base+(i?'-fl':'')+(trim?'-'+trim:''),gla=base==='gla-x156',c=base==='c-w204',cay=base==='cayenne-958';
 const wheel=trim?({gts:4,turbo:6,43:0,45:4,63:i?4:0})[trim]:model.wheels[i];
 const name=trim?(cay?trim.toUpperCase():model.name+' '+trim):c?'W204':model.name;
 bodies[key]={...model,base,year,late:!!i,trim,name,wheel,performance:!!trim,
  lift:trim==='gts'||trim==='45'?-.021:trim?-.012:0,
  lip:gla&&trim?.369:model.lip,
  rearStar:c?.805:gla?.817:base==='glc-c253'?.776:.829}
}
function register(designs){
 for(const [key,ref] of Object.entries(bodies)){
  const [name,code,type,,size,windows]=designs[ref.base];
  designs[key]=[name,code.split(' ')[0]+(ref.late?' FL':'')+(ref.trim?' '+ref.trim.toUpperCase():''),type,ref.year,size,windows]
 }
}

function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {base,late,trim,performance:hot}=ref,F=dir>0;
 const gla=base==='gla-x156',c=base==='c-w204',cay=base==='cayenne-958',vw=base==='tiguan-1';
 const coupe=base==='glc-c253',glc=coupe||base==='glc-x253',gts=trim==='gts',turbo=trim==='turbo';
 const {sin,cos,PI}=Math;
 const opening=(pts,edge='iron')=>insert('black',both(pts),edge,.013);
 const span=(z,y,dy=0,m='metal',r=.006)=>stripe(m,[[-z,y+dy],[0,y],[z,y+dy]],r,.029);
 const mesh=(w,y0,rows)=>{
  for(let j=0;j<rows;j++)for(let i=-9;i<=9;i++){
   const z=.051*(i+.48*(j%2));
   if(Math.abs(z)<w)patch('iron',6,1,(t,v)=>map(z+(.026+.004*v)*sin(t*2*PI),y0+j*.066+(.034+.004*v)*cos(t*2*PI),.022+.004*v))
  }
 };
 if(F){
  if(cay){
   opening(turbo?[[.38,.09],[.45,.161],[.393,.55],[.35,.581]]:
    gts?[[.435,.154],[.394,.438],[.332,.541]]:[[.367,.102],[.431,.167],[.363,.464],[.294,.51]]);
   for(let j=0;j<5;j++)span(.386-.011*j,.172+j*.077,.008,gts?'iron':'rim',.01);
   for(let i=-3;i<=3;i++)stripe('iron',[[i*.104,.129],[i*.092,.502]],.009,.034);
   span(.51,.084,.013,hot?'black':'metal',.019)
  }else if(vw){
   opening(late?[[.353,.539],[.503,.867],[.373,.878]]:[[.291,.511],[.411,.683],[.46,.858],[.321,.887]],'chrome');
   for(let j=0;j<3;j++)span((late?.372:.311)+j*.043,.59+j*.119,.006,late?'chrome':'rim',.009);
   opening(late?[[.357,.096],[.423,.302]]:[[.351,.072],[.402,.335],[.257,.36]]);
   for(let j=0;j<3;j++)span(.336+j*.014,.131+j*.06,0,'iron',.007);
   span(.624,.053,.019,'rim',.02)
  }else{
   const bars=glc&&(trim==='63'||trim==='43'&&late);
   opening(c?[[.341,.528],[.431,.854],[.406,.88]]:gla?
    [[.292,.492],[.409,.566],[.486,.829],[.391,.893],[.269,.903]]:
    [[.369,.509],[.449,.582],[.497,.834],[.424,.898],[.254,.921]],'chrome');
   if(bars){
    for(let i=-7;i<=7;i++){
     const z=i*.059;
     stripe('chrome',[[z*.954,.531+.051*(i/7)**4],[z,.725],[z*.986,.89-.029*(i/7)**2]],.012,.036)
    }
   }else if(c){
    for(const y of hot?[.706]:[.605,.707,.799])span(.34+(y-.61)*.209,y,.008,'chrome',hot?.023:.012);
    if(hot)mesh(.31,.58,4)
   }else if(coupe||trim==='43'){
    for(let j=0;j<5;j++)for(let i=-9;i<=9;i++){
     const z=(i+.5*(j%2))*.047;
     if(Math.abs(z)<.347+j*.026)ell('metal',...map(z,.569+j*.071,.026),.006,.007,.008)
    }
    span(.448,.706,.01,'chrome',.022)
   }else{
    for(const y of hot?[.683]:[.626,.773]){
     const w=y<.7?.426:.454;
     span(w,y,.024,'chrome',hot?.027:.019);
     span(w-.014,y-.024,.024,'rim',.006);
     if(late&&!hot)for(let i=-3;i<=3;i++)if(i)stripe('black',[[i*.126-.031,y+.021],[i*.126+.027,y+.021]],.008,.051)
    }
   }
   opening(hot?[[.503,.062],[.398,.294],[.327,.318]]:
    c?[[.412,.104],[.33,.291]]:[[.542,.061],[.427,.253],[.351,.293]]);
   if(hot)mesh(.373,.125,3);
   else for(let j=0;j<2;j++)span(.384,.132+.061*j,0,'iron');
   if(!hot&&!c)stripe('metal',both([[.546,.067],[.415,.286],[.323,.312]]),.024,.037);
   else span(.537,.063,.01,'black',.014)
  }
 }else{
  stripe('dark',both(ref.cut),.0035,.006);
  if(!cay&&!vw)span(coupe?.45:c?.478:.562,coupe?.761:c?.698:.731,.006,'chrome',.009);
  if(cay){
   // Seven outlines following the curved tailgate.
   const glyphs=[[[0,0],[0,1],[1,1],[1,.49],[0,.49]],[[0,0],[0,1],[1,1],[1,0],[0,0]],
    [[0,0],[0,1],[1,1],[1,.5],[0,.5],[1,0]],[[1,1],[0,1],[0,.51],[1,.51],[1,0],[0,0]],
    [[1,1],[0,1],[0,0],[1,0]],[[0,0],[0,1],[0,.49],[1,.49],[1,1],[1,0]],[[1,1],[0,1],[0,.5],[.86,.5],[0,.5],[0,0],[1,0]]];
   glyphs.forEach((g,i)=>stripe(gts?'black':'metal',g.map(([a,b])=>[(i-3)*.082+(a-.5)*.05,.733+b*.047]),.004,.038))
  }
  opening(hot?[[.89,.016],[.869,.219],[.456,.222],[.283,.149]]:
   c?[[.814,.042],[.778,.144],[.417,.111]]:[[.94,.027],[.93,.225],[.591,.228],[.385,.172]]);
  if(!hot&&!c)insert('rim',both([[.504,.035],[.373,.167],[.281,.178]]),'metal',.027);
  if(hot)span(.481,.141,-.018,'rim',.008)
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.037)=>stripe(m,half(path),r,d);
  const lens=path=>{
   insert(F?'lamp':'ruby',half(path),'dark',.013);
   if(!cay||!F)wrap(s,path)
  };
  const vent=path=>insert('black',half(path),'iron',.013);
  const bulb=(z,y,r=.036)=>{
   ell('black',...map(s*z,y,.027),.014,r*1.17,r*1.17);
   emblem(s*z,y,r,'metal',.038);
   ell('led',...map(s*z,y,.049),.007,r*.45,r*.45)
  };
  if(F){
   if(cay){
    lens(late?[[.501,.67],[.543,.799],[.713,.98],[.804,.993],[.906,.917],[.942,.799],[.898,.685],[.741,.638],[.564,.615]]:
     [[.491,.657],[.574,.831],[.748,.963],[.84,.967],[.918,.882],[.904,.704],[.831,.637],[.591,.593]]);
    bulb(.744,.791,.058);bulb(.583,.704,.034);
    if(late)for(let u of [-1,1])for(let v of [-1,1])ell('led',...map(s*(.751+u*.094),.793+v*.097,.046),.011,.013,.013);
    else line('metal',[[.546,.656],[.796,.679],[.876,.739]],.008);
    vent(turbo?[[.446,.479],[.592,.555],[.91,.558],[.931,.338],[.846,.132],[.52,.144]]:
     [[.445,.418],[.528,.524],[.853,.545],[.908,.47],[.869,.205],[.557,.191]]);
    for(let j=0;j<3;j++)line('rim',[[.52,.25+.076*j],[.867,.27+.076*j]],.012);
    for(let j=0;j<(turbo&&late?2:1);j++)line('led',[[.498,.441+j*.048],[.671,.468+j*.048],[.879,.469+j*.048]],.01);
    if(!turbo)bulb(.754,.133,.035)
   }else if(vw){
    lens(late?[[.397,.556],[.51,.865],[.922,.894],[.903,.627],[.813,.553]]:
     [[.394,.633],[.496,.821],[.712,.896],[.887,.863],[.925,.701],[.859,.541],[.706,.51],[.604,.567]]);
    bulb(.752,.712,.068);bulb(.561,.693,.041);
    if(late){
     for(let j=0;j<10;j++)ell('led',...map(s*(.489+.039*j),.591+.016*(j/9)**3,.045),.009,.009,.009);
     line('led',[[.863,.622],[.886,.822],[.765,.838]],.007)
    }else line('metal',[[.438,.642],[.556,.604],[.68,.56],[.816,.595]],.009);
    vent(late?[[.49,.309],[.894,.343],[.888,.135],[.573,.103]]:[[.471,.28],[.793,.378],[.899,.258],[.835,.129],[.543,.096]]);
    bulb(.745,.229,.05);
    for(let j=0;j<2;j++)line('rim',[[.504,.199+j*.062],[.662,.207+j*.062]],.01)
   }else{
    if(c){
     lens([[.418,.55],[.461,.797],[.59,.786],[.746,.924],[.932,.903],[.924,.684],[.864,.562]]);
     line('metal',[[.478,.763],[.59,.748],[.763,.884],[.894,.866]],.011);
     line('led',[[.468,.594],[.828,.605],[.901,.65]],.008)
    }else if(gla){
     lens([[.471,.634],[.545,.814],[.763,.93],[.899,.936],[.935,.771],[.841,.57],[.587,.536]]);
     line('led',late?[[.512,.702],[.638,.829],[.863,.89],[.901,.813],[.851,.701]]:
      [[.52,.674],[.623,.793],[.746,.866],[.882,.894]],.012)
    }else{
     lens(late?[[.469,.644],[.523,.833],[.865,.891],[.933,.845],[.91,.642],[.815,.581],[.577,.573]]:
      [[.453,.634],[.533,.846],[.782,.903],[.919,.914],[.945,.764],[.851,.593],[.596,.534]]);
     line('led',late?[[.519,.683],[.564,.788],[.828,.847],[.893,.812],[.874,.673],[.818,.623],[.566,.624]]:
      [[.493,.652],[.601,.79],[.761,.842],[.899,.878]],.011)
    }
    bulb(.758,.74,.059);bulb(.59,.679,.037);
    if(hot){
     vent(c?[[.532,.304],[.914,.324],[.859,.112],[.607,.111]]:
      [[.479,.278],[.617,.429],[.898,.457],[.943,.273],[.874,.106],[.622,.095]]);
     for(let i=0;i<2;i++)line('rim',[[.579,.168+i*.077],[.886,.178+i*.077]],.012);
     line(c?'led':'iron',[[.562,c?.293:.314],[.879,c?.31:.348]],.012);
     if(glc)line('metal',[[.553,.108],[.493,.266],[.627,.398],[.843,.421]],.01)
    }else{
     vent(c?[[.51,.253],[.828,.334],[.902,.163],[.596,.12]]:gla?
      [[.708,.131],[.783,.386],[.892,.406],[.889,.243],[.839,.168]]:
      [[.558,.157],[.659,.378],[.867,.38],[.914,.231],[.842,.155]]);
     if(c)line('led',[[.589,.201],[.834,.267]],.013);
     else if(gla&&!late)bulb(.817,.288,.031);
     else if(glc)for(let j=0;j<2;j++)line('iron',[[.636,.21+.065*j],[.864,.231+.065*j]],.01)
    }
   }
  }else{
   if(cay){
    lens(late?[[.38,.627],[.419,.782],[.67,.867],[.905,.841],[.99,.733],[.935,.619],[.64,.567],[.469,.584]]:
     [[.343,.723],[.428,.83],[.745,.904],[.939,.837],[.989,.664],[.864,.562],[.558,.581],[.416,.61]]);
    line('red',late?[[.429,.68],[.479,.76],[.677,.809],[.87,.796],[.944,.729],[.89,.673],[.475,.636],[.429,.68]]:
     [[.39,.713],[.493,.783],[.731,.857],[.905,.795],[.887,.681],[.756,.631],[.461,.655]],.013);
    line(late?'red':'metal',[[.476,.69],[.66,.714],[.903,.727]],.01);
    if(!late)for(let j=0;j<7;j++)line('red',[[.511+.049*j,.705],[.514+.049*j,.758]],.006)
   }else if(vw){
    lens([[.418,.601],[.474,.814],[.619,.859],[.873,.854],[.984,.789],[.972,.606],[.831,.536],[.582,.556]]);
    if(late){
     for(let j=0;j<2;j++)line('red',[[.479,.647+j*.074],[.727,.64+j*.098],[.862,.668+j*.087],[.924,.725]],.012);
     line('ruby',[[.471,.761],[.624,.81],[.896,.789]],.012)
    }else{
     for(let z of [.571,.811])emblem(s*z,.699,.078,'red',.039);
     line('metal',[[.482,.661],[.644,.664]],.011)
    }
   }else if(c){
    lens([[.528,.491],[.632,.807],[.913,.845],[.98,.787],[.905,.567],[.813,.492]]);
    for(let i=0;i<3;i++)line('red',[[.587+.024*i,.535+.103*i],[.791,.533+.105*i],[.881+.023*i,.585+.092*i]],.012);
    line('metal',[[.601,.669],[.89,.689]],.014);
    line('metal',[[.615,.707],[.905,.724]],.007)
   }else if(gla){
    lens([[.429,.667],[.514,.811],[.799,.877],[.952,.829],[.99,.657],[.903,.544],[.617,.521],[.503,.557]]);
    if(late)for(let i=0;i<2;i++)line('red',[[.49,.655+i*.074],[.614,.62+i*.102],[.884,.665+i*.084],[.947,.728+i*.043]],.013);
    else line('red',[[.465,.684],[.563,.774],[.819,.812],[.923,.775],[.931,.68],[.852,.59],[.591,.579],[.465,.684]],.016);
    line('metal',[[.51,.691],[.853,.721]],.011)
   }else{
    const h=coupe?.04:0;
    const raise=path=>path.map(([z,y])=>[z,y+h]);
    lens(raise(coupe?[[.339,.68],[.437,.786],[.76,.821],[.942,.803],[.993,.711],[.918,.607],[.552,.602],[.407,.627]]:
     [[.399,.649],[.466,.793],[.728,.838],[.942,.813],[.994,.653],[.892,.552],[.576,.549],[.46,.577]]));
    if(late)for(let j=0;j<2;j++){
     const z=.524+j*.251;
     const ring=seq(30,t=>{
      const arc=k=>Math.sign(k)*Math.abs(k)**.58;
      return [z+(j?.123:.081)*arc(cos(2*PI*t)),.693+(coupe?.052:.074)*arc(sin(2*PI*t))]
     });
     line('red',raise(ring),.01)
    }else for(let i=0;i<2;i++)line('red',raise([[.448,.672+.037*i],[.561,.635+.089*i],[.839,.639+.109*i],[.948,.701+.042*i]]),.013)
   }
   line('ruby',coupe?[[.634,.371],[.852,.378]]:vw?[[.641,.201],[.924,.23]]:[[.614,.284],[.891,.298]],.012);
   if(vw&&s>0)continue;
   if(hot||vw){
    // Separate rectangular exhaust tips on GLC 63; round paired tips on C63 and Cayenne.
    const squared=glc&&trim==='63'||gla;
    for(const z of [.572,.691]){
     if(!squared)outlet(patch,s*z*W,L+.016,floor+.015);
     else outlet((m,n,k,fn)=>patch(m,n,k,(u,v)=>{
      const p=fn(u,v);p[2]=s*z*W+(p[2]-s*z*W)*.47;return p
     }),s*z*W,L+.019,floor+.014,true)
    }
   }else outlet(patch,s*.642*W,L+.015,floor+.015,!c)
  }
 }
}
module.exports={bodies,register,ends};
