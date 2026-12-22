'use strict';
const T=THREE, PI=Math.PI, tau=2*PI, rad=PI/180, V=(...a)=>new T.Vector3(...a), {sin,cos,sqrt,abs,min,max}=Math;
const sceneRoot=new T.Group(), groups=[], rigid=[], layers={},colors={},cache=new Map();
let pieces=0;
function mat(key,c,metalness=.78,roughness=.3){
 let m=new T.MeshStandardMaterial({color:c,metalness,roughness,side:T.DoubleSide});
 m.name=key; colors[key]=m;return m
}
const alu=mat('Alloy',0xc3cbd3,.8,.295),cut=mat('Section',0xd61f29,.49,.32), iron=mat('Iron',0x444e59,.71,.46),steel=mat('Steel',0x8693a3,.88,.25),mirror=mat('Chrome',0xd8e6f4,.94,.17),dark=mat('Oxide',0x242c35,.68,.31),black=mat('Polymer',0x14191f,.07,.45),rubber=mat('Seal',0x080c10,.05,.6),brass=mat('Brass',0xe8a451,.79,.27),bronze=mat('Hot',0x9a6950,.73,.43),gold=mat('Chain',0xb69b64,.85,.315),ceramic=mat('Ceramic',0xf3eee4,.15,.23),port=mat('Water',0x046989,.35,.28),red=mat('Coil',0xb60f18,.32,.32),satin=mat('Machined',0xa3aeb8,.66,.42);
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);groups.push(g);return g
}
function layer(key,part,move,show='both'){
 const g=group(sceneRoot,key);g.userData={part,move,show};layers[key]=g;return g
}
function geo(key,f){if(!cache.has(key))cache.set(key,f());return cache.get(key)}
function mesh(g,m,b,x=0,y=0,z=0){
 let o=new T.Mesh(b,m);o.position.set(x,y,z);g.add(o);pieces++;return o
}
function axis(o,a){if(a==='x')o.rotation.z=-PI/2;if(a==='z')o.rotation.x=PI/2;return o}
function cyl(g,m,x,y,z,r,h,a='y',n=32,r2=r,start=0,len=tau){
 return axis(mesh(g,m,geo(['c',r,h,n,r2,start,len].join(),()=>new T.CylinderGeometry(r2,r,h,n,1,false,start,len)),x,y,z),a)
}
function lathe(g,m,x,y,z,p,a='y',n=48,start=0,len=tau){
 return axis(mesh(g,m,geo(['l',...p,n,start,len].join(),()=>new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),n,start,len)),x,y,z),a)
}
function ring(g,m,x,y,z,r,ri,h,a='y',n=48,start=0,len=tau,b=.36){
 b=min(b,h*.33,(r-ri)*.4);let d=h/2;
 return lathe(g,m,x,y,z,[[ri,-d],[r-b,-d],[r,-d+b],[r,d-b],[r-b,d],[ri,d],[ri,-d]],a,n,start,len)
}
function tor(g,m,x,y,z,r,b,a='z',n=52,len=tau){
 let o=mesh(g,m,geo(['t',r,b,n,len].join(),()=>new T.TorusGeometry(r,b,9,n,len)),x,y,z);if(a==='x')o.rotation.y=PI/2;if(a==='y')o.rotation.x=PI/2;return o
}
function box(g,m,x,y,z,w,h,d,b=0){
 b=min(b,w*.49,h*.49,d*.49);
 return mesh(g,m,geo(['b',w,h,d,b].join(),()=>{
  let seg=b>0?6:1,buf=new T.BoxGeometry(w,h,d,seg,seg,seg);
  if(!b)return buf;
  let p=buf.attributes.position,N=buf.attributes.normal,sz=[w,h,d];
  for(let i=0;i<p.count;i++){
   let l=V().fromBufferAttribute(p,i),norm=V(),core=V();
   for(let j=0;j<3;j++){
    let f=l.getComponent(j)*2/sz[j],sg=Math.sign(f);
    core.setComponent(j,sg*(sz[j]/2-b));norm.setComponent(j,sg*max(0,(abs(f)-1/3)*1.5))
   }
   norm.normalize();l.copy(core).addScaledVector(norm,b);
   p.setXYZ(i,...l);N.setXYZ(i,...norm);
  }return buf
 }),x,y,z)
}
function poly(g,m,x,y,z,pts,d,b=0,plane='xy',holes=[]){
 let geom=geo(['p',...pts,d,b,plane,'h',...holes].join(),()=>{
 let s=new T.Shape();pts.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();
 for(let [u,v,r] of holes){let t=new T.Path();t.absarc(u,v,r,0,tau,true);s.holes.push(t)}
 let B=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:b>0,bevelSegments:2,bevelSize:b,bevelThickness:b,curveSegments:20});
 B.translate(0,0,b-d/2);if(plane==='zy')B.rotateY(-PI/2);if(plane==='xz')B.rotateX(PI/2);return B
 });return mesh(g,m,geom,x,y,z)
}
function rod(g,m,a,b,r,n=16,r2=r){
 let u=V(...a),v=V(...b),dir=v.clone().sub(u);
 let o=cyl(g,m,...u.lerp(v,.5),r,dir.length(),'y',n,r2);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o
}
function tube(g,m,ps,r,n=28,seg=10){
 let path=new T.CatmullRomCurve3(ps.map(a=>V(...a)));return mesh(g,m,new T.TubeGeometry(path,n,r,seg,false))
}
function bolt(g,x,y,z,a='z',r=5,m=steel){
 cyl(g,dark,x,y,z,r*1.22,1.35,a,16);
 let v=a==='x'?[1,0,0]:a==='y'?[0,1,0]:[0,0,1];
 let at=f=>[x+v[0]*f,y+v[1]*f,z+v[2]*f];
 cyl(g,m,...at(r*.36),r,r*.71,a,6);cyl(g,rubber,...at(r*.73),r*.48,.18,a,6)
}
function pack(){
 // Batch surfaces only within one rigid coordinate frame.
 for(let g of groups){
  let buckets=new Map();
  for(let o of [...g.children])if(o.isMesh&&!o.isInstancedMesh){
   let a=buckets.get(o.material)||[];a.push(o);buckets.set(o.material,a)
  }
  for(let [m,objs] of buckets){
   let count=0,index=0;for(let o of objs){let b=o.geometry;count+=b.attributes.position.count;index+=b.index?b.index.count:b.attributes.position.count}
   let p=new Float32Array(count*3),n=new Float32Array(count*3),ix=new (count>65535?Uint32Array:Uint16Array)(index),v=V(),k=0,j=0;
   for(let o of objs){
    o.updateMatrix();let b=o.geometry,pos=b.attributes.position,N=b.attributes.normal;
    let norm=new T.Matrix3().getNormalMatrix(o.matrix);
    for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i).applyMatrix4(o.matrix).toArray(p,(k+i)*3);
     v.fromBufferAttribute(N,i).applyMatrix3(norm).normalize().toArray(n,(k+i)*3)
    }
    if(b.index)for(let l of b.index.array)ix[j++]=l+k;else for(let i=0;i<pos.count;i++)ix[j++]=k+i;
    k+=pos.count;g.remove(o)
   }
   let b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('normal',new T.BufferAttribute(n,3));b.setIndex(new T.BufferAttribute(ix,1));
   let o=new T.Mesh(b,m);o.name=g.name+' '+m.name;o.castShadow=o.receiveShadow=true;g.add(o);rigid.push(o)
  }
 }
 cache.clear()
}
const xs=[-132,-44,44,132], firing=[0,540,180,360], R=46.4,L=144;
function kinematics(angle,i,radius=R,length=L){
 const R=radius,L=length;
 let t=(angle-firing[i]+1440)%720,a=t*rad,z=R*sin(a),y=R*cos(a),p=y+sqrt(L*L-z*z);
 return {t,z,y,p,swing:-Math.asin(z/L),inlet:lift(t,451,218),outlet:lift(t,266,220)}
}
function lift(t,c,span){return 9*max(0,cos((t-c)*PI/span))**2*(abs(t-c)<span/2?1:0)}
