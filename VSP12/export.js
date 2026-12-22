const binary=a=>Array.from(a,v=>Math.round(v*1e5)/1e5);
let data={materials:{},nodes:[],geo:[]};
for(let m of Object.values(colors))data.materials[m.name]=[...m.color,m.metalness,m.roughness];
function addGeo(b){
 let p=b.attributes.position,N=b.attributes.normal;
 data.geo.push({p:binary(p.array),n:binary(N.array),idx:b.index?Array.from(b.index.array):Array.from({length:p.count},(_,i)=>i)});
 return data.geo.length-1
}
function addNode(name,parent,geom,material,object,flags){
 let id=data.nodes.length;data.nodes.push({name,parent,geom,material,flags,pose:[...object.position,object.rotation.x,object.rotation.y,object.rotation.z,...object.scale]});return id
}
runMotor(82,0);
let ids=new Map([[sceneRoot,-1]]);
for(let g of groups)ids.set(g,addNode(g.name,ids.get(g.parent),-1,null,g,g.userData));
for(let o of rigid)addNode(o.name,ids.get(o.parent),addGeo(o.geometry),o.material.name,o);
const anim=[shaft,rotor,...cams,...gears,...pistons,...conrods,...lifters.flatMap(v=>[v.stem,v.spring])];
let chainIds=[],linkGeo=links.map(x=>addGeo(x.geometry));
for(let i=0;i<count;i++){
 let n=addNode('Chain link '+i,ids.get(timing),-1,null,new T.Object3D());chainIds.push(n);
 for(let [j,m] of links.entries()){
  let o=new T.Object3D();o.position.x=[-6,6,0][j];
  addNode('Link '+i+' '+m.material.name,n,linkGeo[j],m.material.name,o)
 }
}
function sample(id,p){
 let obj=data.nodes[id];if(!obj.frames)obj.frames=[];
 if(obj.frames.length){let last=obj.frames.at(-1);for(let k=3;k<=5;k++)p[k]+=tau*Math.round((last[k]-p[k])/tau)}
 obj.frames.push(p.map(x=>Number(x.toFixed(6))))
}
let transform=new T.Matrix4(),dummy=new T.Object3D();
for(let frame=0;frame<=120;frame++){
 let a=frame*6;runMotor(a,rad*a*3.5);
 for(let g of anim)sample(ids.get(g),[...g.position,g.rotation.x,g.rotation.y,g.rotation.z,...g.scale]);
 for(let i=0;i<count;i++){
  pinMesh.getMatrixAt(i,transform);transform.decompose(dummy.position,dummy.quaternion,dummy.scale);
  sample(chainIds[i],[...dummy.position,dummy.rotation.x,0,0,1,1,1]);
 }
}
fs.writeFileSync(dir+'../tmp/ea888/scene.json',JSON.stringify(data));console.log(data.nodes.length,data.geo.length)
