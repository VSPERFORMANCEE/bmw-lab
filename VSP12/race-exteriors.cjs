// VS Performance. Individual shell curves, in metres with the nose along +X.
// Rows: belt, glass and roof limits; bumper and hood radii; window contours;
// five belt crease heights and shoulder offsets; plates, lamp returns, wheel, roof lip.
const families=[["mondeo4","mondeo4-eco","mondeo4-tdci"],
 ["vsp-1199","vsp-1199-s","vsp-1199-30d","vsp-1199-35t"],
 ["xf-x260","xf-x260-s","xf-x260-30d","xf-x260-35t"],
 ["vsp-1264","vsp-1264-fl"],
 ["vsp-1372","vsp-1372-fl","vsp-1372-si4","vsp-1372-fl-sd4","vsp-1372-fl-si4"],
 ["cls-c219","cls-c219-55","cls-c219-63","cls-c219-500"],
 ["vsp-1792","vsp-1792-35","vsp-1792-45","vsp-1792-45s"],
 ["vsp-1849","vsp-1849-53","vsp-1849-450","vsp-1849-63s"],
 ["vsp-1959","vsp-1959-55","vsp-1959-350"],
 ["vsp-2002","vsp-2002-s","vsp-2002-sd","vsp-2002-jcw231","vsp-2002-jcw306"],
 ["mini-r56","mini-r56-s","mini-r56-sd","mini-r56-jcw"],
 ["country-r60","country-r60-s","country-r60-sd","country-r60-jcw"],
 ["vsp-2075","vsp-2075-fl","vsp-2075-fl-v6"],
 ["vsp-2238","vsp-2238-4s","vsp-2238-gts","vsp-2238-targa","vsp-2238-turbo","vsp-2238-turbos","vsp-2238-targa4s"],
 ["cayenne-9y","cayenne-9y-s","cayenne-9y-gt","cayenne-9y-se","cayenne-9y-gts","cayenne-9y-turbo","cayenne-9y-hybrid"],
 ["clio-3"],
 ["vsp-2407","vsp-2407-aero"],
 ["vsp-2486","vsp-2486-fl","vsp-2486-tsi"],
 ["caddy-3","caddy-3-tdi"],
 ["caravelle-t5","caravelle-t5-tsi"]];
const shells={
 mondeo4:['MONDEO',[1.041,.924,-1.873,-1.065,.284,1.25,.677,-.098],[.304,.193,.149,.174,.059,.461],[.151,.074,.061,.041,.046,.09],
 [.912,.945,.831,.79,.69],[-.014,.018,-.012,.022,-.018],[.386,.481],[.268,.232,.053,.166],2,0],
 'vsp-1199':['F-PACE',[1.162,1.038,-2.163,-1.348,.247,1.122,.713,-.164],[.251,.158,.205,.152,.048,.367],[.176,.094,.049,.043,.097,.119],
 [.988,1.036,.914,.872,.763],[-.011,.036,-.018,.027,-.015],[.4,.454],[.225,.266,.046,.118],7,.256],
 'xf-x260':['XF',[1.054,.924,-1.953,-1.064,.193,1.124,.657,-.191],[.295,.226,.139,.161,.053,.37],[.174,.097,.073,.047,.058,.143],
 [.902,.959,.818,.808,.676],[-.018,.03,-.014,.024,-.019],[.412,.467],[.243,.284,.042,.113],5,0],
 'vsp-1264':['COMPASS',[1.09,.987,-2.031,-1.664,.391,1.194,.685,-.024],[.204,.12,.195,.122,.037,.507],[.124,.089,.027,.037,.096,.041],
 [.933,.958,.882,.874,.805],[-.008,.036,-.009,.041,-.012],[.391,.552],[.109,.121,.049,.216],1,.138],
 'vsp-1372':['EVOQUE',[1.243,1.038,-2.052,-1.597,.341,1.191,.706,-.108],[.214,.111,.211,.119,.034,.53],[.178,.121,.034,.043,.074,.088],
 [1.046,1.114,.961,.887,.808],[-.006,.038,-.014,.033,-.016],[.434,.453],[.241,.222,.064,.148],5,.264],
 'cls-c219':['CLS',[1.004,.898,-1.875,-.951,.163,1.086,.623,-.203],[.34,.242,.133,.19,.107,.416],[.222,.135,.089,.056,.073,.167],
 [.787,.914,.818,.748,.625],[-.021,.031,-.017,.023,-.021],[.389,.492],[.275,.269,.035,.188],3,0],
 'vsp-1792':['GLB',[1.123,.999,-2.177,-1.809,.397,1.205,.703,-.064],[.239,.117,.198,.135,.029,.454],[.098,.055,.026,.037,.042,.067],
 [.978,1.019,.892,.886,.785],[-.007,.03,-.008,.023,-.016],[.411,.466],[.181,.175,.064,.159],2,.188],
 'vsp-1849':['GLE',[1.212,1.088,-2.242,-1.143,.252,1.159,.73,-.193],[.266,.184,.198,.147,.057,.473],[.213,.109,.089,.044,.095,.15],
 [1.012,1.115,.931,.927,.809],[-.013,.044,-.019,.03,-.015],[.426,.459],[.214,.253,.057,.139],5,0],
 'vsp-1959':['SLK',[.958,.871,-1.261,-.702,-.038,.816,.599,-.546],[.266,.205,.124,.159,.048,.37],[.148,.063,.046,.046,.041,.086],
 [.789,.879,.714,.734,.622],[-.014,.034,-.016,.031,-.022],[.386,.493],[.196,.202,.045,.147],3,0],
 'vsp-2002':['F54',[.975,.898,-2.048,-1.827,.456,1.094,.685,-.062],[.305,.098,.144,.158,.027,.514],[.076,.042,.02,.031,.023,.042],
 [.842,.859,.797,.779,.665],[-.006,.025,-.012,.021,-.011],[.386,.373],[.098,.139,.046,.135],1,.153],
 'mini-r56':['R56',[.922,.852,-1.768,-1.52,.359,.938,.621,-.257],[.322,.097,.133,.164,.021,.546],[.101,.061,.023,.028,.027,.045],
 [.786,.83,.756,.749,.626],[-.008,.034,-.009,.03,-.016],[.361,.456],[.105,.078,.073,.186],2,.142],
 'country-r60':['R60',[1.055,.94,-1.931,-1.639,.364,1.047,.669,-.082],[.289,.128,.177,.14,.031,.508],[.115,.057,.034,.032,.053,.075],
 [.898,.96,.821,.828,.719],[-.008,.035,-.012,.028,-.014],[.397,.481],[.139,.093,.058,.226],1,.185],
 'vsp-2075':['PAJERO',[1.185,1.124,-2.296,-2.086,.436,1.241,.762,.012],[.192,.101,.24,.113,.021,.487],[.08,.04,.019,.027,.021,.033],
 [1.031,1.074,.96,1.001,.898],[-.006,.045,-.012,.04,-.01],[.376,.203],[.14,.093,.056,.246],2,.157],
 'vsp-2238':['997',[.911,.86,-1.887,-.831,.161,1.088,.576,-.376],[.368,.246,.122,.149,.055,.344],[.208,.142,.086,.061,.056,.158],
 [.734,.865,.692,.771,.551],[-.019,.065,-.022,.038,-.024],[.311,.413],[.153,.184,.032,.167],3,0],
 'cayenne-9y':['CAYENNE',[1.185,1.052,-2.278,-1.539,.31,1.18,.718,-.139],[.311,.171,.192,.197,.038,.393],[.162,.08,.046,.048,.085,.11],
 [.989,1.067,.925,.914,.714],[-.009,.036,-.011,.033,-.015],[.397,.437],[.219,.267,.041,.123],7,.239],
 'gt':['CAYENNE',[1.211,1.045,-2.285,-1.272,.271,1.152,.695,-.171],[.309,.192,.176,.193,.046,.393],[.199,.115,.067,.048,.107,.144],
 [1.011,1.108,.924,.927,.721],[-.011,.046,-.016,.038,-.016],[.391,.312],[.225,.288,.038,.129],6,.246],
 'clio-3':['CLIO',[1.013,.883,-1.883,-1.503,.334,1.167,.62,-.062],[.323,.142,.149,.197,.038,.425],[.176,.082,.051,.056,.093,.109],
 [.817,.893,.755,.73,.604],[-.015,.026,-.018,.027,-.019],[.372,.433],[.263,.187,.041,.175],2,.145],
 'vsp-2407':['9-5',[.971,.903,-1.69,-1.019,.312,1.186,.626,-.102],[.264,.162,.148,.157,.046,.486],[.159,.077,.043,.042,.03,.075],
 [.822,.868,.79,.764,.691],[-.014,.014,-.009,.017,-.011],[.402,.462],[.137,.171,.06,.147],1,0],
 'vsp-2486':['KODIAQ',[1.139,1.018,-2.21,-1.786,.387,1.238,.722,-.059],[.221,.133,.187,.137,.036,.381],[.128,.07,.029,.038,.068,.075],
 [.98,1.031,.936,.884,.803],[-.008,.025,-.009,.024,-.01],[.407,.474],[.178,.225,.064,.129],2,.212],
 'caddy-3':['CADDY',[1.084,.965,-2.123,-2.01,.56,1.375,.73,.081],[.232,.076,.181,.177,.022,.436],[.067,.031,.016,.028,.012,.018],
 [.922,.965,.854,.836,.721],[-.004,.015,-.007,.013,-.009],[.426,.529],[.139,.093,.061,.215],1,.105],
 'caravelle-t5':['T5',[1.21,1.091,-2.356,-2.219,.916,1.718,.806,.27],[.187,.069,.205,.134,.021,.474],[.054,.025,.013,.024,.009,.017],
 [1.029,1.059,.982,.944,.826],[-.004,.013,-.006,.014,-.009],[.427,.503],[.161,.086,.055,.248],2,.111]
};
const bodies={};
const rims={eco:4,tdci:7,s:3,'30d':5,'35t':1,si4:3,sd4:6,500:1,55:4,63:6,35:4,45:0,'45s':6,450:7,53:4,'63s':6,350:1,
 sd:5,jcw:6,jcw231:6,jcw306:4,v6:7,'4s':1,gts:0,targa:5,targa4s:7,turbo:4,turbos:6,gt:6,se:8,hybrid:5,aero:3,tsi:4,tdi:5};
const plates={eco:'ECOBOOST',tdci:'TDCI',jcw231:'JCW 231',jcw306:'JCW 306',targa4s:'TARGA 4S',turbo:'TURBO',turbos:'TURBO S',gt:'TURBO GT',se:'TURBO SE',tsi:'TSI',tdi:'TDI'};
for(const group of families){
 const base=group[0];
 for(const key of group){
  const suffix=key.slice(base.length),late=suffix.startsWith('-fl'),trim=suffix.replace(/^-fl/,'').slice(1);
  const [badge,cabin,sections,quarter,flank,shoulder,plate,wing,wheel,lip]=shells[trim==='gt'?'gt':base];
  const hot=['eco','s','si4','55','63','35','45','45s','53','63s','jcw','jcw231','jcw306','gts','turbo','turbos','gt','se','aero'].includes(trim);
  const rim=rims[trim]??wheel;
  const mini=['F54','R56','R60'].includes(badge);
  const name=trim?(plates[trim]||(['CLS','GLB','GLE','SLK'].includes(badge)?badge+' '+trim:mini&&trim.length<=2?'MINI '+trim:trim==='s'?badge+' S':trim).toUpperCase()):mini?'MINI':badge;
  bodies[key]={base,badge,cabin,sections,quarter,flank,shoulder,plate,wing,late,trim,name,
   trims:true,coach:true,series11:true,performance:hot,wheel:late?(rim+2)%9:rim,rearStar:.818,
   lip:lip+(lip&&hot?.048:0),lift:trim==='gt'?-.033:hot?-.015:0}
 }
}
function register(designs){
 for(const [key,r]of Object.entries(bodies)){
  const [name,code,type,year,dims,glass]=designs[r.base];
  const t=r.trim,gt=t==='gt',p=r.badge==='997';
  const date=r.late?({COMPASS:2011,EVOQUE:2016,PAJERO:2015,KODIAQ:2021})[r.badge]:year;
  const size=gt?[494,200,164,290,98,40]:p?[t.startsWith('turbo')?445:444,185,131,235,99,34]:
   r.badge==='R56'?[372,168,141,247,68,31]:r.badge==='PAJERO'?[468,188,187,278,93,40]:dims;
  designs[key]=[name,code+(r.late?' FL':'')+(t?' '+t.toUpperCase():''),gt?'fast':type,date,size,glass]
 }
}
// Coordinates are half-widths and heights above each bumper's lower edge.
const lenses={
 MONDEO:[[[.381,.642],[.518,.804],[.938,.931],[.884,.639],[.721,.547],[.501,.563]],[[.302,.726],[.59,.897],[.843,.872],[.97,.759],[.876,.575],[.556,.604]]],
 'F-PACE':[[[.44,.68],[.514,.829],[.928,.902],[.883,.728],[.722,.623],[.515,.618]],[[.308,.703],[.56,.816],[.959,.839],[.912,.691],[.715,.639],[.609,.567],[.46,.591]]],
 XF:[[[.421,.652],[.539,.808],[.934,.93],[.877,.686],[.716,.592],[.498,.593]],[[.27,.741],[.555,.854],[.892,.812],[.953,.681],[.748,.638],[.574,.548],[.433,.577]]],
 COMPASS:[[[.487,.613],[.512,.835],[.865,.859],[.916,.761],[.859,.603]],[[.683,.467],[.697,.953],[.917,.92],[.934,.47]]],
 EVOQUE:[[[.437,.663],[.457,.803],[.971,.845],[.931,.667],[.801,.601],[.573,.638]],[[.436,.726],[.476,.838],[.942,.848],[.925,.674],[.581,.64]]],
 CLS:[[[.394,.637],[.472,.784],[.854,.973],[.94,.869],[.839,.639],[.659,.549],[.504,.552]],[[.293,.599],[.661,.842],[.932,.927],[.904,.678],[.778,.54],[.487,.515]]],
 GLB:[[[.443,.693],[.498,.848],[.865,.881],[.942,.801],[.905,.581],[.626,.587]],[[.363,.695],[.433,.802],[.879,.863],[.947,.782],[.915,.585],[.58,.587]]],
 GLE:[[[.467,.658],[.495,.844],[.881,.91],[.945,.764],[.886,.586],[.68,.56]],[[.235,.702],[.811,.832],[.95,.824],[.875,.641],[.61,.62],[.407,.663]]],
 SLK:[[[.405,.657],[.529,.846],[.871,.929],[.928,.762],[.872,.584],[.601,.535]],[[.391,.658],[.475,.833],[.897,.896],[.952,.733],[.79,.587],[.498,.573]]],
 F54:[[],[[.461,.567],[.492,.745],[.795,.781],[.914,.69],[.883,.491],[.746,.427],[.562,.458]]],
 R56:[[],[[.723,.446],[.729,.856],[.834,.896],[.923,.806],[.913,.458],[.825,.415]]],
 R60:[[[.543,.663],[.621,.893],[.799,.932],[.912,.799],[.887,.533],[.671,.517]],[[.682,.455],[.711,.881],[.794,.934],[.916,.848],[.954,.543],[.826,.403]]],
 PAJERO:[[[.432,.61],[.442,.863],[.912,.908],[.94,.603],[.672,.572]],[[.708,.42],[.715,.939],[.916,.962],[.956,.426]]],
 '997':[[],[[.373,.658],[.477,.824],[.914,.862],[.933,.687],[.846,.534],[.535,.578]]],
 CAYENNE:[[[.466,.636],[.581,.868],[.817,.941],[.906,.804],[.879,.661],[.669,.546]],[[.341,.709],[.544,.789],[.929,.862],[.917,.662],[.817,.587],[.51,.611]]],
 CLIO:[[[.386,.61],[.639,.826],[.887,.958],[.927,.842],[.841,.549],[.662,.461],[.463,.502]],[[.599,.553],[.736,.921],[.884,.963],[.947,.767],[.881,.49],[.717,.443]]],
 '9-5':[[[.322,.694],[.398,.883],[.841,.88],[.94,.809],[.855,.58],[.692,.529],[.413,.547]],[[.331,.649],[.373,.833],[.846,.838],[.95,.703],[.894,.533],[.567,.555]]],
 KODIAQ:[[[.43,.723],[.459,.853],[.961,.919],[.854,.69],[.552,.649]],[[.379,.696],[.541,.881],[.942,.902],[.926,.646],[.818,.481],[.633,.56]]],
 CADDY:[[[.428,.62],[.443,.817],[.904,.884],[.916,.646],[.548,.561]],[[.766,.316],[.765,.974],[.937,.959],[.932,.311]]],
 T5:[[[.463,.579],[.462,.858],[.924,.871],[.912,.576]],[[.712,.35],[.718,.893],[.929,.879],[.928,.352]]]
};
function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {badge:id,trim:t,late,performance:hot}=ref,front=dir>0;
 const ford=id==='MONDEO',pace=id==='F-PACE',jag=pace||id==='XF',jeep=id==='COMPASS',evo=id==='EVOQUE';
 const cls=id==='CLS',glb=id==='GLB',gle=id==='GLE',slk=id==='SLK',mb=cls||glb||gle||slk;
 const club=id==='F54',r56=id==='R56',r60=id==='R60',mini=club||r56||r60,jcw=t.startsWith('jcw');
 const paj=id==='PAJERO',p=id==='997',cay=id==='CAYENNE',gt=t==='gt',turbo=t.startsWith('turbo');
 const clio=id==='CLIO',saab=id==='9-5',sk=id==='KODIAQ',bus=id==='T5',van=bus||id==='CADDY';
 const open=(pts,m='iron')=>insert('black',both(pts),m,.014);
 const wide=(w,y,m='metal',r=.008,bow=.004)=>stripe(m,[[-w,y+bow],[0,y],[w,y+bow]],r,.029);
 const bars=(w,y,n,gap,taper=0,m='rim',r=.008)=>{for(let j=0;j<n;j++)wide(w+j*taper,y+j*gap,m,r)};
 const mesh=(w,y,n,gap=.062)=>{
  for(let i=0;i<n;i++)for(let j=-6;j<=6;j++){
   const x=(j+(i%2)*.5)*.064;
   if(Math.abs(x)<w)stripe('rim',[[x-.032,y+i*gap],[x,y+i*gap+.028],[x+.032,y+i*gap]],.004,.026)
  }
 };
 if(front){
  if(ford){
   open([[.298,.593],[.391,.828],[.179,.851]],'chrome');
   bars(.278,.644,3,.066,.028,'metal');
   open([[.539,.11],[.416,.463],[.277,.485]],'rim');bars(.483,.169,5,.06,-.021)
  }else if(jag){
   open([[.263,.414],[.39,.46],[.441,.774],[.357,.869],[.227,.897]],hot?'iron':'chrome');
   mesh(.35,.506,6);if(t==='s')stripe('red',[[.221,.58],[.31,.593]],.013,.044)
  }else if(jeep){
   for(let j=-3;j<=3;j++){
    const x=j*(late?.136:.125);
    insert('black',[[x-.047,.53],[x-.048,.869],[x+.048,.869],[x+.046,.53]],'chrome',.015);
    for(let i=0;i<5;i++)stripe('rim',[[x-.041,.566+i*.06],[x+.041,.566+i*.06]],.006,.032)
   }
  }else if(evo){
   open([[.367,.548],[.461,.843]],hot?'black':'metal');
   bars(.358,.628,2,.119,.039,hot?'iron':'metal',.019);
   for(let j=-6;j<=6;j++)stripe('rim',[[j*.057,.556],[j*.067,.81]],.005,.044);
   for(let j=-5;j<=5;j++)stripe('metal',[[j*.064,.904],[j*.064,.945]],.011,.023)
  }else if(mb){
   open(cls?[[.279,.472],[.398,.804],[.268,.867]]:
    slk?[[.304,.458],[.401,.571],[.392,.856],[.204,.892]]:
    [[.324,.447],[.461,.562],[.449,.827],[.328,.901],[.187,.911]],hot?'rim':'chrome');
   if(hot&&!cls&&!slk){
    for(let j=-6;j<=6;j++){
     const x=j*.067;
     stripe('chrome',[[x*.884,.491],[x,.647],[x*.901,.87-.043*(j/6)**2]],.012,.035)
    }
   }else if(cls)bars(.291,.542,hot?2:3,hot?.21:.109,.025,'chrome',.017);
   else{
    mesh(.359,.535,5);wide(glb||gle?.433:.385,.7,'chrome',.021,.016);
    if(glb)wide(.416,.614,'metal',.012)
   }
  }else if(mini){
   open(r56?[[.31,.493],[.409,.767],[.318,.841],[.17,.85]]:[[.338,.438],[.428,.644],[.367,.806],[.282,.85]],jcw?'iron':'chrome');
   if(t)mesh(.341,.518,5);else bars(.311,.535,5,.063,.008,'chrome',.01);
   if(t)wide(.36,.653,jcw?'red':'metal',.013);
   if(t)stripe('red',[[.188,.568],[.239,.577],[.197,.621],[.242,.63]],.01,.04)
  }else if(paj){
   open([[.329,.46],[.438,.608],[.418,.906]],'chrome');
   bars(.331,.544,late?3:2,late?.137:.214,.024,'chrome',late?.021:.033)
  }else if(p||cay){
   open(p?[[.327,.132],[.371,.341],[.218,.362]]:[[.413,.109],[.391,.517],[.211,.516]]);
   bars(p?.314:.377,.167,p?3:5,.072,.002,gt?'iron':'rim',.01)
  }else if(saab){
   open([[.16,.516],[.273,.759],[.266,.855],[.106,.833]],'chrome');
   bars(.142,.586,4,.065,.028,'metal')
  }else if(sk){
   open(late?[[.317,.517],[.441,.743],[.371,.885],[.156,.876]]:[[.287,.521],[.431,.84],[.166,.874]],'chrome');
   for(let j=-7;j<=7;j++)stripe('rim',[[j*.038,.548],[j*.053,.83]],.012,.034)
  }else if(van){
   open([[bus?.442:.39,.553],[.457,.86]]);
   bars(.397,.593,bus?3:2,bus?.112:.21,.019,t?'chrome':'metal',.011);
   if(bus)wide(.906,.554,'rim',.011)
  }
  if(!ford&&!cay&&!p){
   const w=van?.621:clio?.52:hot?.473:.407;
   open([[w,.118],[w+(hot||clio?-.077:.033),clio?.421:.329]]);
   if(hot)mesh(.369,.159,3);else bars(w-.027,.164,3,.057,.003)
  }
  if(paj||evo||jeep||glb||gle||pace||sk)wide(.759,.082,hot?'iron':'metal',.019,.034)
 }else{
  const side=van||paj?.683:jeep||mini&&!club?.639:p?.496:.538;
  stripe('dark',both([[side,.983],[side-.019,.815],[side,.567],[side-.038,.355],[side-.137,.326]]),.0035,.006);
  if(club)stripe('black',[[0,.991],[0,.267]],.006,.017);
  if(jag||saab||paj||cls||slk||jeep||p&&t!=='gts'&&!turbo||t==='tsi')wide(p?.499:jag?.538:.41,.665,p?'red':'chrome',p?.019:.011,.016);
  if(cay){wide(.902,.724,'ruby',.029);wide(.902,.736,'red',.008)}
  if(paj)wide(.67,.257,'metal',.015);
  if(mini&&!club)wide(.349,.629,jcw?'black':'metal',.024);
  if(evo)wide(.516,.692,'iron',.021);
  insert('iron',both([[.792,.025],[.872,.127],[.684,hot?.253:.192],[.38,hot?.195:.143]]),'black',.012);
  if(hot||gt)for(let j=-3;j<=3;j++)stripe('black',[[j*.125,.039],[j*.117,.16]],.011,.032);
  if(paj||glb&&!hot||jeep||evo&&!hot||sk)wide(.434,.145,'metal',.022)
 }
 for(const s of [-1,1]){
  const half=path=>path.map(([z,y])=>[s*z,y]);
  const line=(m,path,r=.007,d=.039)=>stripe(m,half(path),r,d);
  const vent=(pts,m='iron')=>insert('black',half(pts),m,.014);
  const oval=(z,y,w,h)=>seq(24,j=>[z+w*Math.cos(Math.PI*2*j),y+h*Math.sin(Math.PI*2*j)]).slice(0,-1);
  function projector(z,y,r,halo=false){
   ell('black',...map(s*z,y,.028),.012,r*1.14,r*1.14);
   emblem(s*z,y,r,halo?'led':'metal',.044);
   ell('led',...map(s*z,y,.051),.008,r*.45,r*.45)
  }
  if(front){
   if(saab||clio)vent(clio?[[.09,.591],[.094,.786],[.393,.855],[.339,.679]]:[[.189,.529],[.291,.825],[.378,.808],[.329,.585]],clio?'rim':'chrome');
   const inner=van?.679:ford?.563:clio?.564:.49;
   if(paj&&late)line('chrome',[[.425,.869],[.403,.524],[.531,.381],[.586,.117]],.027);
   if(p||cay||hot||jag||mb||evo){
    vent([[inner,.134],[inner+.043,p||cay?.402:.333],[.829,cay?.481:.422],[.927,.23],[.844,.119]],hot?'black':'rim');
    if(cay||turbo||gt||jag||hot||mb){
     for(let j=0;j<(cay?4:3);j++)line('rim',[[.551,.173+.062*j],[.869,.182+.072*j]],.01);
     if(gt||jcw||t==='45s'||t==='63s')line(jcw?'red':'iron',[[.656,.131],[.929,.203],[.86,.441]],.017)
    }
    if(p||slk||cls||cay||jag||evo)line('led',[[.555,.334],[.85,.374]],.011);
    if(p&&turbo)line('led',[[.558,.223],[.836,.251]],.01)
   }else{
    vent([[inner,.155],[inner+.041,.326],[.872,.361],[.922,.183]]);
    projector(van?.809:.753,.249,van?.036:.044)
   }
   if(sk){
    vent([[.513,.438],[.52,.564],[.773,.619],[.718,.457]],'metal');
    line('led',[[.558,.506],[.708,.542]],.009)
   }
   if(ford||paj&&late)line('led',paj?[[.818,.145],[.855,.403]]:[[.609,.19],[.897,.23]],.012)
  }else{
   line('red',[[.646,.259],[.85,.283]],.011);
   const pipe=(z,rect=false)=>outlet(patch,s*z*W,L+.02,floor+.008,rect);
   if(gt||r56&&t)pipe(.068);
   else if(p&&turbo||evo&&t||mb&&(t==='450'||t==='500')||cay&&!hot)pipe(.616,true);
   else if(mb&&hot&&t!=='35'||cay&&hot||p&&['gts','4s','targa4s'].includes(t)){
    for(const z of [.512,.643])pipe(z)
   }else if(jag&&!t){if(s===1){pipe(.54);pipe(.659)}}
   else if(mb||mini&&t||p||jag||ford&&t||saab&&t||(!sk&&!van&&s===1))pipe(.624,mb&&!hot);
   if(gle&&hot||gt)line('iron',[[.88,.261],[.911,.489],[.849,.534]],.014)
  }
  let lens=lenses[id][front?0:1];
  const round=front&&(r56||club||p||jeep&&!late);
  if(round)lens=oval(p?.706:jeep?.723:.735,jeep?.711:.728,jeep?.151:p?.132:.162,p?.23:jeep?.184:.222);
  if(late&&sk&&front)lens=[[.442,.759],[.545,.899],[.948,.919],[.901,.768],[.68,.7],[.503,.704]];
  if(late&&evo&&front)lens=[[.449,.714],[.466,.829],[.954,.855],[.909,.687],[.756,.653],[.554,.648]];
  insert(front?'lamp':'ruby',half(lens),round||saab||mini?'chrome':'dark',.016);
  if(!round&&!mini&&!jeep&&!van)wrap(s,lens);
  if(front){
   if(round||r60){
    const x=jeep?.723:p?.706:.735;
    projector(x,.737,p?.055:.067);
    if(!jeep)line(p?'metal':club?'led':'chrome',oval(x,.728,.128,.176).concat([[x+.128,.728]]),.009);
    if(!club)line('metal',[[x-.087,.621],[x+.084,.619]],.01)
   }else if(jag){
    projector(.695,.741,.044);
    line('led',[[.501,.751],[.534,.668],[.687,.652],[.883,.774],[.907,.835]],.012)
   }else if(mb){
    projector(.732,.731,.05);projector(.559,.688,.034);
    if(glb||gle)for(let j=0;j<2;j++)line('led',[[.528+.185*j,.66],[.553+.185*j,.793],[.695+.185*j,.807]],.011);
    else line('metal',[[.469,.668],[.607,.581],[.795,.617],[.867,.812]],.008)
   }else if(cay){
    projector(.699,.741,.043);
    for(let i of [-1,1])for(let j of [-1,1])line('led',[[.677+i*.086,.743+j*.082],[.72+i*.086,.752+j*.082]],.011)
   }else if(evo||sk){
    line('led',evo&&late?[[.503,.765],[.697,.763],[.743,.706],[.883,.724]]:[[.511,.782],[.58,.702],[.796,.742],[.891,.809]],.011);
    if(!late)projector(.706,.758,.032)
   }else{
    projector(.747,.72,.053);projector(.557,.688,.039);
    if(van||jeep||paj)line('metal',[[.5,.638],[.839,.634],[.886,.789]],.007);
    if(saab||clio||ford)line('metal',[[.464,.66],[.609,.562],[.804,.61],[.883,.791]],.009)
   }
  }else if(jag){
   const x=pace?.548:.524;
   line('red',[[.352,.72],[x-.08,.7],[x,.611],[x+.086,.691],[.873,.773]],.016);
   line('red',[[x-.079,.709],[x,.783],[x+.08,.711]],.009)
  }else if(club){
   line('red',[[.517,.664],[.802,.71],[.859,.636],[.784,.519],[.556,.535],[.517,.664]],.014);
   line('metal',[[.61,.618],[.786,.63]],.012);
   for(const z of [.059,.128])line('metal',[[z,.498],[z,.662]],.01)
  }else if(mini||van||jeep||paj){
   const x=van&&!bus?.796:.753;
   line('red',[[x,.498],[x,.816],[.874,.832],[.898,.49],[x,.498]],.015);
   for(let j=0;j<3;j++)line(j===1?'metal':'red',[[x,.535+.102*j],[.894,.534+.102*j]],.013)
  }else if(evo){
   for(const x of [.608,.797])emblem(s*x,.744,.043,'red',.039)
  }else if(sk){
   line('red',[[.481,.737],[.841,.835],[.863,.699],[.798,.555],[.642,.616]],.017);
   line('metal',[[.606,.704],[.79,.746]],.01)
  }else if(glb||gle){
   for(let i=0;i<2;i++){
    const x=.547+.211*i;
    line('red',[[x-.073,.71],[x,.763+i*.018],[x+.093,.759],[x+.108,.691],[x+.032,.665],[x-.073,.71]],.01)
   }
  }else if(cls){
   for(let j=0;j<3;j++)line('red',[[.495+j*.079,.591+j*.072],[.807,.626+j*.086],[.889,.721+j*.055]],.011)
  }else if(cay){
   line('red',[[.465,.714],[.839,.791],[.896,.751],[.827,.645],[.553,.652]],.012)
  }else if(clio){
   emblem(s*.773,.687,.064,'red',.043);line('red',[[.643,.552],[.814,.536],[.881,.773]],.013)
  }else{
   line('red',[[.434,.699],[.634,.793],[.855,.774],[.896,.681],[.819,.619],[.545,.639],[.434,.699]],.012);
   if(!ford)line('metal',[[.511,.703],[.819,.719]],.009)
  }
 }
}
module.exports={bodies,register,ends};
// Photography used for proportion studies only.
// mondeo4 https://www.automobilesreview.com/pictures/ford/2011-mondeo/wallpaper-07.html
// vsp-1199 https://www.olx.ro/d/oferta/jaguar-f-pace-2017-2-0-diesel-180-cp-4x4-rate-variante-IDkbDe4.html
// xf-x260 https://www.km77.com/coches/jaguar/xf/2016/imagenes/listado-completo
// vsp-1264 https://www.carsdirect.com/jeep/compass/2008/pictures
// vsp-1372 https://www.drewsmotorco.co.uk/vehicle-details/used-land-rover-range-rover-evoque-2-0-ed4-se-tech-suv-5dr-diesel-manual-fwd-euro-6-s-s-150-ps-for-sale-in-berkshire-u11644/
// cls-c219 https://auto.ru/catalog/cars/mercedes/cls_klasse/3966309/3966310/
// vsp-1792 https://v.daum.net/v/AHqh1C9Qv0
// vsp-1849 https://www.bcchauto.ro/mercedes-benz-gle-coupe-350d-4matic-amg-line-ID3689
// vsp-1959 https://mercedes-slk-class.infocar.ua/test8205_slk-class_id1346.html
// vsp-2002 https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=01505526612683032
// mini-r56 https://www.cars.com/research/mini-cooper-2011/
// country-r60 https://www.ennxo.com/product/1006565
// vsp-2075 https://fejer.hu/mitsubishi-pajero-v80
// vsp-2238 https://collectingcars.com/for-sale/2010-porsche-911-997-2-carrera-manual
// cayenne-9y https://www.caranddriver.com/reviews/a15078337/2019-porsche-cayenne-first-drive-review/
// clio-3 https://www.bolha.com/avto-oglasi/renault-clio-iii-1.2-16v-oglas-3881931
// vsp-2407 https://www.larevueautomobile.com/fiche-technique-auto/Caracteristique-Saab_9-5_3195.2007
// vsp-2486 https://www.carsalesfactory.co.uk/used-skoda-kodiaq-bury-greater-manchester-7356210
// caddy-3 https://commons.wikimedia.org/wiki/File%3AVW_Caddy_1.2_TSI_Roncalli_%282K%2C_Facelift%29_%E2%80%93_Heckansicht%2C_31._Dezember_2012%2C_Hilden.jpg
// caravelle-t5 https://www.olx.pl/d/oferta/vw-caravelle-t5-lift-wersja-long-2012-9osobowy-2-0-102km-2xklima-dobry-stan-CID5-ID19A00O.html
// Compass FL https://www.carweek.com/research/jeep/compass/2012
// Cayenne GT https://www.pistonheads.com/news/ph-driven/2022-porsche-cayenne-turbo-gt--ph-review/45709
// 997 Turbo https://www.hexagonclassics.com/car/porsche-911--997-2--turbo-coupe--2010-3355
// Pajero https://www.carcity.com.au/stock/details/10016500-3127/2008-mitsubishi-pajero-used
// Clubman https://www.exchangeandmart.co.uk/reviews/mini/clubman/2015/214213
// Evoque https://www.motor.es/noticias/range-rover-evoque-2016-primeras-imagenes-201519654.html
