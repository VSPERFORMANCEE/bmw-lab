// Catalogue batch 15. Hand-set silhouette and glass stations in mm, end treatments
// and lens edges in local bumper coordinates. Each trim maps to one catalogue car.
// id, cabin, sections, glass, head/tail return, roof lip, grille width,
// headlamp inner/outer level and depth, rear lamp inner edge, level and depth, trims.
const profiles={
 'vsp-2252':['GT3',[950,809,-1847,-844,310,1196,612,-412],[353,243,108,205,64,431],[192,76,98,51,54,151],[224,197,0,0,0,0,0,52,73,18],['GT3:3','rs38:GT3 RS:6','rs40:RS 4.0:8']],
 'vsp-2303':['987',[960,807,-1837,-961,303,1169,606,-495],[332,216,119,197,47,418],[237,91,87,56,59,135],[229,208,0,0,0,0,0,47,72,17],['CAYMAN:1','s:CAYMAN S:4','r:CAYMAN R:6']],
 'vsp-29':['MITO',[1051,869,-1864,-1161,257,1108,617,-397],[316,177,154,192,62,384],[215,104,57,51,86,121],[244,107,169,0,0,0,0,0,0,0],['MiTo:3','155:MiTo:6']],
 'vsp-10':['4C',[876,738,-1639,-853,313,1077,574,-405],[317,176,112,189,33,394],[263,95,89,54,67,153],[232,133,0,0,0,0,0,0,0,0],['4C:7']],
 'vsp-361':['RS8P',[1005,871,-2021,-1464,268,1147,649,-167],[237,145,131,143,41,474],[151,67,39,39,53,85],[202,222,215,414,64,81,18,44,74,18],['RS3:6']],
 'vsp-362':['RS8V',[1022,887,-2046,-1508,274,1168,648,-157],[263,157,122,151,46,473],[153,64,37,42,49,92],[233,246,218,463,67,84,15,38,77,14],['RS3:8','fl:RS3:6']],
 'vsp-364':['RS8Y',[1059,904,-2068,-1441,239,1191,660,-132],[241,187,124,145,52,521],[177,65,41,44,61,113],[268,259,227,494,71,87,12,35,78,13],['RS3:4']],
 'vsp-380':['S38P',[997,864,-2017,-1485,271,1142,642,-173],[242,148,142,146,38,453],[148,62,38,46,53,84],[214,218,178,407,65,81,19,46,73,19],['S3:7']],
 'vsp-381':['S38V',[1011,878,-2034,-1491,276,1163,645,-139],[247,156,132,147,43,465],[156,76,36,39,48,97],[227,235,191,439,69,83,14,39,77,15],['S3:4','fl:S3:7']],
 'vsp-386':['S4B9',[1004,891,-1767,-948,198,1005,662,-135],[258,187,134,148,48,453],[149,61,52,41,32,113],[236,216,0,473,71,84,13,35,76,15],['S4 TDI:5','tfsi:S4:7']],
 'vsp-391':['S5F5',[986,862,-1849,-893,128,1001,638,-412],[278,219,127,158,58,431],[176,59,69,45,46,142],[258,241,0,488,69,83,13,32,76,14],['S5 TDI:4','tfsi:S5:8']],
 'vsp-393':['S6C6',[1023,902,-1734,-1006,219,1089,675,-139],[247,186,149,139,52,441],[154,68,48,52,37,83],[216,201,0,415,63,78,19,42,72,18],['S6 V10:3']],
 'vsp-394':['S6C7',[1032,914,-1789,-993,187,1022,686,-161],[261,197,139,153,51,458],[157,62,53,48,33,106],[247,224,0,457,66,82,16,36,76,15],['S6:4','fl:S6:7']],
 'vsp-396':['S6C8',[1049,931,-1832,-1030,154,1041,694,-152],[248,184,134,146,47,491],[164,59,52,42,31,104],[253,241,0,514,71,86,12,32,75,13],['S6:8','tdi:S6 TDI:5']],
 'vsp-398':['S74G',[1027,899,-2174,-938,108,1005,656,-173],[276,226,132,167,61,467],[172,68,67,53,41,132],[257,253,0,469,69,83,14,34,73,15],['S7:3','fl:S7:6']],
 'vsp-400':['S74K',[1055,921,-2226,-991,133,1022,662,-163],[277,217,129,158,54,494],[181,63,64,43,39,141],[273,274,0,525,72,85,11,30,78,12],['S7:4','tdi:S7 TDI:7']],
 'vsp-412':['SQ5',[1196,1011,-2146,-1428,235,1147,697,-148],[243,166,172,157,54,499],[159,72,41,43,54,109],[241,236,215,488,68,85,15,36,74,16],['SQ5 TDI:4','tfsi:SQ5:6']],
 'vsp-414':['SQ7',[1246,1083,-2365,-1755,288,1186,754,-122],[231,159,202,143,45,503],[145,59,32,39,47,85],[258,254,214,527,72,85,13,32,76,14],['SQ7:6','tdi:SQ7 TDI:7']],
 'vsp-416':['SQ8',[1240,1062,-2258,-1321,206,1134,706,-196],[265,163,188,135,53,519],[186,71,51,45,69,128],[277,272,228,552,74,86,11,28,77,12],['SQ8:8','tdi:SQ8 TDI:4']],
 'vsp-433':['TT8J',[951,849,-1823,-937,301,1177,638,-447],[309,195,124,174,64,394],[184,65,86,57,58,163],[254,221,0,407,62,81,18,46,73,16],['TT RS:3','plus:RS PLUS:6']],
 'vsp-435':['TT8S',[963,842,-1857,-924,282,1155,642,-427],[286,194,117,166,56,412],[176,62,86,52,52,161],[266,243,0,486,68,84,14,39,76,15],['TT RS:8']],
 '5-g60':['G60',[1086,971,-1849,-1012,126,1016,701,-168],[244,164,147,131,49,474],[165,58,47,54,27,118],[244,236,0,438,69,86,13,33,77,10],['520d:2','540d:540d:7']],
 'vsp-703':['I8',[957,789,-1916,-937,248,1235,583,-486],[320,198,112,186,32,429],[235,97,79,47,67,177],[276,285,0,364,63,84,14,37,78,18],['i8:6','lci:i8:4']],
 'vsp-731':['F92',[1008,853,-1877,-841,54,919,618,-457],[297,196,113,154,57,466],[188,61,62,45,41,141],[267,272,0,482,71,84,10,31,78,10],['M8:6','comp:M8 COMP:8']],
 'x1-u11':['U11',[1173,1014,-2111,-1511,284,1196,704,-116],[218,143,185,132,46,463],[171,88,27,48,47,114],[221,199,192,415,68,84,15,37,78,16],['X1 18d:5','23d:X1 23d:7']],
 'x3-g45':['G45',[1191,1056,-2207,-1486,204,1072,721,-145],[227,146,197,126,48,472],[154,66,35,49,61,111],[254,235,226,452,69,84,14,38,76,16],['X3 20d:4','40d:X3 40d:8']],
 'vsp-792':['F97',[1194,1028,-2186,-1446,192,1052,716,-159],[241,158,181,154,49,474],[164,63,37,42,52,112],[235,242,219,423,65,83,15,39,75,16],['X3 M:4','comp:X3M COMP:6']],
 'vsp-811':['F98',[1177,1013,-2133,-1072,121,1039,673,-182],[258,164,174,155,57,461],[201,78,56,47,69,131],[252,259,0,426,66,84,15,33,78,10],['X4 M:4','comp:X4M COMP:6']],
 'vsp-875':['G07',[1312,1151,-2441,-1956,319,1182,786,-98],[241,129,227,129,37,493],[128,43,26,38,38,79],[231,245,219,432,82,87,6,36,75,12],['X7 40d:5','m60i:M60i:8']],
 'vsp-884':['G09',[1301,1136,-2322,-1328,162,1004,704,-176],[213,142,193,113,47,521],[186,65,51,43,71,137],[248,317,236,489,81,87,6,35,79,10],['XM:6','label:XM LABEL:8']]
};

const bodies={},mm=a=>a.map(x=>x/1000);
for(const [base,[id,c,sect,q,optics,versions]] of Object.entries(profiles)){
 const cabin=mm(c),sections=mm(sect),quarter=mm(q),[back,front]=cabin;
 for(const spec of versions){
  const parts=spec.split(':'),trim=parts.length===3?parts.shift():'',key=base+(trim?'-'+trim:'');
  const late=trim==='fl',m=['F97','F98','F92','G09'].includes(id)||trim==='m60i';
  const rs=/^(RS|TT)/.test(id),gt=id==='GT3',split=id==='G09'||id==='G07';
  const performance=!['G60','G45','U11','G07','MITO','987'].includes(id)||m||!!trim;
  const bulge=gt&&trim||rs||m||id==='4C'?.041:performance?.026:.016;
  const rear=back-(performance?.111:.14),fore=front-(split?.136:.105);
  bodies[key]={base,id,trim,late,m,rs,gt,split,performance,cabin,sections,quarter,name:parts[0],optics,
   fleet:true,apex:true,trims:true,coach:true,wheel:+parts[1],lip:optics[2]/1000,
   lift:trim==='r'||trim.startsWith('rs')?-.019:performance?-.011:0,
   flank:[rear-.072,rear,(rear+fore)/2-.061,fore,fore-sections[3]*.71],
   shoulder:[-bulge*.4,bulge,-bulge*.51,bulge*.83,-bulge*.52],
   plate:[id==='I8'?.306:split?.237:m?.412:gt||id==='987'?.39:.43,id==='I8'?.425:.478],
   wing:[optics[0]/1000,optics[1]/1000,split?.036:.054,optics[9]>15?.137:.093]}
 }
}
function register(designs){
 for(const [key,r] of Object.entries(bodies)){
  const [name,code,type,year,dims,glass]=designs[r.base];
  const date=r.late?({RS8V:2017,S38V:2016,S6C7:2014,S74G:2014})[r.id]:
   r.trim==='lci'?2018:r.id==='SQ7'?2020:year;
  designs[key]=[name,code+(r.trim?' '+r.trim.toUpperCase():''),type,date,dims,glass]
 }
}
function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {id,trim:t,late,m,rs,gt,split,optics}=ref,front=dir>0;
 const is=(...a)=>a.includes(id),p=gt||id==='987',alfa=is('MITO','4C'),small=id==='4C';
 const audi=rs||id.startsWith('S'),q=id.startsWith('SQ'),tt=id.startsWith('TT');
 const classic=is('S6C6','RS8P','S38P','TT8J'),newA=is('S6C8','S74K','SQ8','SQ7','RS8Y');
 const xm=id==='G09',i8=id==='I8',modern=is('G45','G60','U11'),black=t==='comp'||t==='plus'||t==='m60i';
 const metal=black?'iron':xm?(t?'ruby':'bronze'):i8?'blue':'metal';
 const [w,hin,hout,dep,rin,rout,rdep]=optics.slice(3).map((v,i)=>v/(i?100:1000));
 const wide=(n,y,mat='metal',r=.008,d=.024)=>stripe(mat,[[-n,y+.007],[0,y],[n,y+.007]],r,d);
 const open=(pts,mat='iron')=>insert('black',both(pts),mat,.012);
 const grid=(width,y,rows,step=.063)=>{
  for(let i=0;i<rows;i++)for(let j=-9;j<=9;j++){
   const x=(j+(i%2)*.5)*step,h=y+i*step;
   if(Math.abs(x)<width)stripe('rim',[[x-step/2,h],[x,h+.036],[x+step/2,h]],.004,.026)
  }
 };
 if(front){
  if(audi){
   open(classic?[[w-.09,.147],[w-.043,.224],[w,.794],[w-.036,.862]]:
    newA||q?[[w-.142,.163],[w,.414],[w-.049,.739],[w-.163,.886]]:
    [[w-.108,.146],[w,.54],[w-.024,.769],[w-.132,.881]],rs&&!classic?'iron':'chrome');
   if(rs){
    grid(w-.103,.223,9);
    wide(w-.116,.168,'metal',.013);
    for(let i=-5;i<=5;i++)stripe('metal',[[.031*i,.219],[.031*i+.014,.239]],.006,.036)
   }else if(q&&id!=='SQ5'){
    for(let j=-4;j<=4;j++)stripe('metal',[[j*.083,.232],[j*.096,.5],[j*.084,.822]],.014,.028)
   }else{
    for(let j=0;j<8;j++)wide(w-.091+.036*Math.sin(j*.47),.225+j*.081,classic?'rim':'metal',j%2?.006:.009);
    if(classic||!late&&is('S6C7','S74G'))for(let j=-5;j<=5;j++)stripe('rim',[[j*.05,.2],[j*.062,.801]],.005,.028)
   }
   stripe('ruby',[[-.296,.633],[-.215,.633]],.018,.043);
   stripe('chrome',[[-.246,.619],[-.191,.619],[-.238,.647],[-.187,.647]],.006,.049)
  }else if(alfa){
   open([[.019,.091],[.166,.686],[.157,.799],[.049,.859]],'chrome');
   for(let j=0;j<6;j++)wide(.032+j*.021,.231+j*.099,small?'rim':'metal',.009);
  }else if(p){
   open([[.374,.129],[.351,.404],[.231,.453]],'iron');
   if(gt){grid(.302,.163,4);wide(.321,.626,'iron',.016)}
   else for(let j=0;j<3;j++)wide(.313,.18+.081*j,'rim')
  }else open([[.378,.095],[.315,.338],[.227,.401]]);
  wide(.8,.061,rs||gt||m?'black':'iron',.019);
 }else{
  open([[.727,.05],[.848,.168],[.74,.224],[.33,.231],[.228,.294]],'iron');
  if(m||rs||gt||small||i8)for(let j=-3;j<=3;j++){
   if(gt&&Math.abs(j)<2)continue;
   stripe('rim',[[j*.092,.065],[j*.086,.223]],.012,.031)
  }
  if(is('S74K','SQ8')){wide(.72,.72,'ruby',.034);wide(.723,.726,'red',.008,.043)}
  if(is('SQ7','G07','S6C8'))wide(.823,.713,'metal',.009,.042);
  if(i8)open([[.347,.631],[.493,.825],[.361,.897]],'black');
  if(small)wide(.621,.646,'black',.069)
 }
 for(const s of [-1,1]){
  const side=pts=>pts.map(([x,y])=>[x*s,y]);
  const line=(mat,pts,r=.009,d=.023)=>stripe(mat,side(pts),r,d);
  const lens=(pts,mat=front?'lamp':'ruby')=>{insert(mat,side(pts),'dark',.014);wrap(s,pts)};
  const oval=(x,y,a,b,mat,border,tilt=0)=>insert(mat,side(seq(32,u=>{
   const f=u*6.283185;return [x+a*Math.cos(f)+tilt*Math.sin(f),y+b*Math.sin(f)]
  }).slice(0,-1)),border,.019);
  if(front){
   if(!p&&!alfa&&!audi){
    const base=split?.354:id==='F92'?.558:i8?.513:modern?.403:.466;
    const high=i8?.843:split?.948:.892;
    const kidney=xm?[[.023,.391],[w-.086,.317],[w,.431],[w-.019,.836],[w-.116,.921],[.018,.884]]:
     [[.019,base+.058],[w*.66,base],[w-.032,base+.037],[w,high-.108],[w-.051,high-.024],[.092,high],[.018,high-.041]];
    insert('black',side(kidney),metal,.017);
    line(metal,[...kidney,kidney[0]],split?.017:.011,.035);
    if(!i8)for(let j=1;j<=8;j++){
     const x=.026+(w-.059)*j/9;
     const y=base+.056*(1-j/9);
     if(xm)line('rim',[[.059,y+.056*j],[w-.075,y+.047*j]],.007,.036);
     else{
      const slant=id==='G45'&&j>4?.082:.006;
      line(black?'rim':'metal',[[x,y+.033],[x-slant,high-.051]],m?.006:.008,.032);
      if(m)line('rim',[[x+.014,y+.026],[x+.009,high-.05]],.005,.032)
     }
    }
    if(m&&s<0)for(const [j,color]of ['blue','rim','ruby'].entries())line(color,[[.25+j*.019,high-.132],[.264+j*.019,high-.087]],.009,.048)
   }
   if(p||alfa){
    const x=gt?.733:p?.724:small?.748:.701,y=small?.757:.756;
    if(gt)oval(x,y,.129,.203,'lamp','metal',.025);
    else insert('lamp',side([[x-.123,.637],[x-.108,.793],[x+.049,.953],[x+.135,.923],[x+.146,.736],[x+.072,.578],[x-.058,.562]]),'metal',.018);
    oval(x,y,.069,.119,'metal','rim');
    emblem(x*s,y,.05,'led',.034);
    if(small)for(let j=0;j<5;j++)ell('led',...map(s*(.808+j*.014),.655+j*.052,.046),.014,.012,.012)
   }else{
    const x=w+.032,dy=dep-(late?.031:0),y=hin+(late?.04:0);
    const poly=[[x,y+.043],[x+.056,y+.105],[.827,hout+.042],[.984,hout],[.953,hout-dy],[.791,hout-dy-.057],[x+.063,y-dy*.54]];
    lens(poly);
    if(split){
     line('led',[[x+.012,y+.031],[.82,hout-.023],[.951,hout-.02]],.011);
     insert('black',side([[.551,.375],[.536,.619],[.841,.656],[.888,.378]]),'iron',.015);
     for(const z of [.632,.756])oval(z,.523,.048,.077,'lamp','rim')
    }else if(audi){
     if(newA||late||id==='TT8S'){
      line('led',[[x+.025,y+.024],[.771,hout-.013],[.906,hout+.004]],.01);
      for(let j=0;j<(newA?6:4);j++)line('led',[[.769+.028*j,hout-.08],[.788+.028*j,hout-.042]],.006)
     }else{
      line('led',[[x+.044,y+.038],[x+.098,y-dy*.23],[.846,hout-dy+.028],[.93,hout-.056]],.009);
      for(const z of [.664,.789])emblem(s*z,hout-.081,.03,'metal')
     }
    }else{
     for(const z of [x+.095,x+.237]){
      const h=y+.027+(hout-y)*((z-x)/(.98-x))-.063;
      line('led',modern?[[z-.017,h+.064],[z-.042,h-.016],[z+.026,h+.009]]:
       [[z-.057,h+.054],[z-.039,h-.013],[z+.038,h-.015],[z+.064,h+.05]],.01)
     }
    }
   }
   const lo=alfa?.238:p?.443:split?.536:audi?w+.084:.436,hi=split?.297:rs||m?.491:p?.416:.37;
   insert('black',side([[lo,.123],[lo+.052,hi-.039],[.826,hi],[.913,.182],[.851,.105]]),rs||m?'iron':'rim',.014);
   for(let j=0;j<(m||rs?2:3);j++)line(j===2&&(p||id==='S6C6')?'led':'rim',[[lo+.071,.178+j*.077],[.841,.198+j*.076]],.007);
   if(m||rs||i8)line(i8?'blue':'metal',[[lo,.105],[lo+.043,hi],[.791,hi+.007]],.012)
  }else{
   if(alfa){
    const x=small?.738:.778;
    oval(x,.729,.122,.152,'ruby','iron');
    emblem(x*s,.729,.077,'red',.046);
    emblem(x*s,.729,.041,'metal',.044)
   }else{
    const y=rout+(late?.032:0),x=rin,h=rdep-(late?.026:0);
    lens(i8?[[.372,.835],[.75,.846],[.983,.863],[.956,.635],[.564,.588],[.422,.623]]:
     p?[[x,y+.027],[.632,y+.088],[.961,y+.056],[.976,y-h+.061],[.779,y-h+.006],[x+.059,y-h+.079]]:
     xm||id==='F98'?[[.341,.799],[.682,.836],[.991,.852],[.988,.735],[.757,.718],[.421,.753]]:
     [[x,y+.003],[.754,y+.075],[.982,y+.063],[.985,y-h+.023],[.847,y-h-.032],[x+.114,y-h+.009],[x+.023,y-h*.43]]);
    if(i8)line('red',[[.426,.766],[.571,.64],[.839,.639],[.934,.803],[.774,.812]],.017);
    else if(xm||id==='F98')line('red',[[.392,.788],[.648,.803],[.969,.815],[.887,.764],[.732,.754]],.012);
    else if(p)line('red',[[x+.06,y],[.711,y+.043],[.936,y+.019],[.881,y-h+.082],[.723,y-h+.055],[x+.09,y-h+.102]],.011);
    else if(id==='G45')line('red',[[.429,.749],[.603,.693],[.784,.781],[.944,.798],[.761,.715],[.83,.612]],.014);
    else{
     line('red',[[x+.037,y-.026],[.727,y+.026],[.939,y+.013],[.901,y-h+.04],[.764,y-h+.025]],.01);
     if(audi&&newA)for(let j=0;j<6;j++)line('red',[[.611+j*.047,y-.073],[.628+j*.047,y-.014]],.006);
     else if(h>.115)line('red',[[x+.099,y-h+.047],[.783,y-h+.029]],.008)
    }
   }
   line('ruby',[[.705,.303],[.876,.331]],.011);
   if(xm){
    for(const level of [.088,.197]){
     const hex=(u,v,d)=>{const a=Math.PI*2*u,r=1/Math.cos((a+Math.PI/6)%(Math.PI/3)-Math.PI/6);
      return [-L-.036+d,floor+level+.044*r*v*Math.sin(a),s*(.554+.081*r*v*Math.cos(a))]};
     patch('black',24,2,(u,v)=>hex(u,v,.013));
     patch('metal',24,3,(u,v)=>hex(u,.86+.14*v,.008-.014*Math.sin(Math.PI*v)))
    }
   }else if(gt||id==='987'){
    if(gt||t)outlet(patch,s*.058,L+.029,floor);
    else if(s===1)outlet(patch,0,L+.03,floor,true)
   }else if(rs){
    const pipe=(u,v,d)=>[-L-.033+d,floor+.102+.057*v*Math.sin(6.283*u),s*(.576+.116*v*Math.cos(6.283*u))];
    patch('black',28,2,(u,v)=>pipe(u,v,.007));
    patch('metal',28,3,(u,v)=>pipe(u,.9+.1*v,-.009*Math.sin(Math.PI*v)))
   }else if(m||audi)for(const z of (m?[.412,.538]:[.503,.622]))outlet(patch,s*z*W,L+.017,floor);
   else if(small||id==='MITO'&&s===-1)outlet(patch,.574*s,L+.016,floor)
  }
 }
}
module.exports={bodies,register,ends};
