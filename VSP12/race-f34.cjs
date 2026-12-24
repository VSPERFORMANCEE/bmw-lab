// Preserve PyongRacer's licensed GT shell and embedded attribution. Fit the
// trim to the actual imported triangles once at build time (no runtime casts).
// BMW F34 3 series GT side profile 2015   https://www.zoomocarcredit.com/used-bmw-3-series-newcastle-upon-tyne-tyne-and-wear-4596871
// BMW F34 320i gran turismo 2015 rear view   https://www.olx.ro/d/oferta/bmw-320i-2015-pachet-luxury-line-panorama-automata-piele-IDkdEHR.html
// BMW F34 GT front 2015   https://www.autoevolution.com/news/bmw-f34-3-series-gt-first-drive-by-autocar-56405.html
const T=require('./three.min.js');
module.exports=function fitGT(bytes,studio){
 const size=bytes.readUInt32LE(0),head=JSON.parse(bytes.toString('utf8',4,size+4));
 let at=4+size+size%2;
 const source=[],parts=[],surfaces={};
 const material=new T.MeshBasicMaterial({side:T.DoubleSide});
 for(const [key,n,k] of head.chunks){
  const start=at;
  const pos=new Int16Array(bytes.buffer,bytes.byteOffset+at,3*n);at+=9*n+n%2;
  const idx=new Uint16Array(bytes.buffer,bytes.byteOffset+at,k);at+=2*k;
  if(key.endsWith('*'))continue;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(pos,x=>x/1e4),3));
  g.setIndex(new T.BufferAttribute(idx,1));
  surfaces[key]=new T.Mesh(g,material);
  // Old mesh assigned a single luminous material to each complete lamp.
  source.push([key==='red'?'ruby':key==='led'?'lamp':key,n,k]);
  parts.push(bytes.subarray(start,at))
 }
 const kit=studio.carKit(true),{patch,stroke,ell}=kit;
 const {PI,sin,cos}=Math;
 const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const ray=new T.Raycaster(),v=(...p)=>new T.Vector3(...p);
 function cast(origin,dir,keys){
  ray.set(origin,dir);
  return ray.intersectObjects(keys.map(k=>surfaces[k]),false)[0]?.point
 }
 // Air dam, recessed slats, lower edge of the painted crossmember.
 patch('black',30,5,(u,t)=>[2.376-.05*(2*u-1)**2,.282+.117*t,(2*u-1)*(.316+.039*t)]);
 for(const y of [.309,.351,.386])stroke('iron',samples(24,u=>[2.381-.05*(2*u-1)**2,y,.319*(2*u-1)]),.006);
 stroke('rim',samples(36,u=>[2.373-.045*(2*u-1)**2,.268,.359*(2*u-1)]),.009);
 for(const s of [-1,1]){
  const rear=(z,y)=>cast(v(-3,y,s*z),v(1,0,0),['red']);
  for(const [lo,hi,h,slope] of [[.381,.788,.928,.05],[.405,.783,.875,.033],[.585,.798,.855,.011]]){
   const pts=samples(38,t=>{
    const z=lo+(hi-lo)*t,y=h+slope*t-.012*sin(PI*t);
    const p=rear(z,y);
    return p&&p.x<-1.95?[p.x-.006,y,s*z]:null
   }).filter(Boolean);
   if(pts.length>2)stroke('red',pts,.009)
  }
  for(const h of [.88,.953]){
   const pts=samples(22,t=>{
    const x=-2.097+.194*t,y=h+.052*t;
    const p=cast(v(x,y,s*1.1),v(0,0,-s),['red']);
    return p&&Math.abs(p.z)>.72?[x,y,p.z+s*.006]:null
   }).filter(Boolean);
   if(pts.length>2)stroke('red',pts,.007)
  }
  const lens=(z,y,d=.01)=>{
   const p=cast(v(3,y,s*z),v(-1,0,0),['lamp','led','paint']);
   return [(p&&p.x>2?p.x:2.302-.47*(z-.48))+d,y,s*z]
  };
  for(const [z,y,r] of [[.508,.702,.05],[.651,.707,.054]]){
   const center=lens(z,y);
   ell('black',...center,.01,.042,.044);
   ell('led',center[0]+.012,y,s*z,.005,.015,.015);
   stroke('led',samples(29,t=>{
    const a=PI*(.734+1.55*t);
    return lens(z+r*cos(a),y+Math.max(-.043,r*sin(a)),.017)
   }),.007)
  }
  stroke('metal',samples(25,t=>lens(.421+.344*t,.755+.023*t,.011)),.005);
  const duct=(u,t,d=0)=>{
   const z=.451+.092*t+u*(.371-.123*t);
   return [2.409-.352*z*z+.005*t+d,.312+.109*t+.041*u*t,s*z]
  };
  patch('black',18,6,(u,t)=>duct(u,t));
  stroke('metal',samples(18,u=>duct(u,.837,.009)),.008);
  stroke('rim',samples(17,u=>duct(u,.262,.007)),.005);
  ell('lamp',2.252,.371,s*.682,.015,.035,.038);
  stroke('rim',samples(20,u=>[2.264-.015*cos(2*PI*u),.371+.037*sin(2*PI*u),s*(.682+.038*cos(2*PI*u))]),.005);
  stroke('led',samples(12,u=>lens(.536+.177*u,.762+.006*u,.014)),.004);
  // Black side air breather behind each front arch.
  const side=(u,w,d)=>{
   const y=.408+.201*w,x=.879+.134*w+.123*u*(.3+.7*w);
   const p=cast(v(x,y,s*1.2),v(0,0,-s),['paint']);
   return [x,y,(p?.z??s*.899)+s*d]
  };
  patch('black',5,9,(u,t)=>side(u,t,.006));
  stroke('metal',samples(10,t=>side(.92,t,.009)),.005);
  stroke('metal',samples(8,t=>side(t,1,.009)),.006);
  stroke('ruby',[[-2.35,.463,.544*s],[-2.315,.467,.71*s]],.011);
  ell('black',-2.37,.327,s*.477,.006,.04,.04);
  stroke('metal',samples(22,u=>[-2.373,.327+.042*sin(2*PI*u),s*(.477+.042*cos(2*PI*u))]),.004)
 }
 for(const [x,y] of [[2.422,.482],[-2.307,.814]]){
  const d=Math.sign(x);
  patch('plate',1,1,(u,t)=>[x,y+.107*(t-.5),d*(.5-u)*.508]);
  for(let e of [-1,1])stroke('iron',[[x-d*.008,y+e*.055,-.254],[x-d*.008,y+e*.055,.254]],.007);
  for(let e of [-1,1])patch('black',1,1,(u,t)=>[x-d*.054*u,y+.107*(t-.5),e*.254])
 }
 // Add wheel geometry with a fixed brake caliper and separate rotating spokes.
 kit.wheels(head.R,.891,2,false,false);
 const extra=kit.pack({title:head.title}),size2=extra.readUInt32LE(0);
 head.chunks=source.concat(JSON.parse(extra.toString('utf8',4,4+size2)).chunks);
 head.plateName='3 GT F34';
 head.changes+=', VSP: fitted light guides, air breathers, registration plates, replacement wheels and brakes';
 const meta=Buffer.from(JSON.stringify(head)),prefix=Buffer.alloc(4);
 prefix.writeUInt32LE(meta.length);
 return Buffer.concat([prefix,meta,Buffer.alloc(meta.length%2),...parts,extra.subarray(4+size2+size2%2)])
};
