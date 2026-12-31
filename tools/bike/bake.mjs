// Bakes the downloaded bicycle into docs/map/bike/bike.bin, with the parts that turn kept apart.
// node tools/bike/bake.mjs <folder with node_modules: @gltf-transform/core, extensions, meshoptimizer> <bicycle.glb> <out.bin>
// The file: u32 points, u32 indices, then per point 3 x int16 place (1/10000 m, right/up/forward from the middle of the
// wheelbase on the ground), 3 x int8 normal, u8 part, 3 x u8 colour, u8 kind; then u16 indices.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const need=createRequire(path.resolve(process.argv[2])+'/'),load=n=>import(need.resolve(n))
const {NodeIO}=await load('@gltf-transform/core'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions'),{MeshoptSimplifier}=await load('meshoptimizer')
await MeshoptSimplifier.ready
const root=(await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(process.argv[3])).getRoot()
// The numbers of the objects in the file of prostoi1997. Everything else is the frame.
const parts={
 1:[30,31,33,35,37,39,41,43,45,46,48,52,54,55,67,68,70,129], // fork, bars, front mudguard
 2:[20,21,22,50,125],3:[57,58,60,81,82,84,127], // wheels
 4:[86,87,91,93,101,103],5:[89,95,97],6:[99,105,107],7:[138]} // cranks, right and left pedal, chain
const share={20:700,21:700,57:700,58:700,22:400,50:1500,60:1500,54:500,55:350,62:420,63:420,64:420,65:300,111:700,109:400,138:2400,43:700,113:300,26:260,33:500,
 72:400,67:400,84:300,115:900,121:200,131:500,133:200,86:700,87:500,81:350,82:300,24:200,37:200,39:150,41:120,45:240,123:250,129:200,48:100,76:120,97:200,107:200,93:120,103:120,95:200,105:200,35:100}
// 0 dull, 1 enamel, 2 chrome
const kinds={'Material.001':1,material:2,'Material.003':2,'Material.007':1}
const scale=.71/12.535,front=14.163,rear=-6.833,low=.2005,mid=(front+rear)/2
const srgb=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))
const points=[],index=[],unit=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)}
let before=0
for(const node of root.listNodes()){
 const mesh=node.getMesh();if(!mesh)continue
 const id=+node.getName().split('_')[1],part=+(Object.entries(parts).find(([,l])=>l.includes(id))?.[0]||0),m=node.getWorldMatrix()
 for(const p of mesh.listPrimitives()){
  const at=p.getAttribute('POSITION'),seen=new Map(),pos=[],to=[]
  for(let i=0;i<at.getCount();i++){
   const [x,y,z]=at.getElement(i,[]),w=[0,1,2].map(k=>m[k]*x+m[4+k]*y+m[8+k]*z+m[12+k])
   const v=[w[2]*scale,(w[1]-low)*scale,(w[0]-mid)*scale],key=v.map(a=>Math.round(a*20000)).join()
   if(!seen.has(key)){seen.set(key,pos.length/3);pos.push(...v)}
   to.push(seen.get(key))
  }
  const src=p.getIndices()?.getArray()||to.map((_,i)=>i),f=[]
  for(let i=0;i<src.length;i+=3){const t=[to[src[i]],to[src[i+1]],to[src[i+2]]];if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])f.push(...t)}
  before+=f.length/3
  const want=3*(share[id]||Math.min(f.length/3,120)),P=new Float32Array(pos)
  let F=new Uint32Array(f)
  if(F.length>want){
   const all=F;F=MeshoptSimplifier.simplify(all,P,3,Math.floor(want/3)*3,1,['Prune'])[0]
   if(F.length<want*.3)F=MeshoptSimplifier.simplify(all,P,3,Math.floor(want/3)*3,1)[0]
  }
  if(F.length>want*1.4)F=MeshoptSimplifier.simplifySloppy(F,P,3,null,Math.floor(want/3)*3,1)[0]
  // Smooth where the surface bends gently, sharp at edges.
  const nf=[],around=new Map(),V=i=>[P[3*i],P[3*i+1],P[3*i+2]]
  for(let i=0;i<F.length;i+=3){
   const [a,b,c]=[V(F[i]),V(F[i+1]),V(F[i+2])],u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k])
   const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];nf.push(n)
   for(let k=0;k<3;k++){const l=around.get(F[i+k])||[];l.push(i/3);around.set(F[i+k],l)}
  }
  const mat=p.getMaterial(),c=mat.getBaseColorFactor().slice(0,3).map(srgb),kind=kinds[mat.getName()]||0,own=new Map()
  for(let i=0;i<F.length;i++){
   const me=unit(nf[i/3|0]),n=[0,0,0]
   for(const t of around.get(F[i])){const o=unit(nf[t]);if(o[0]*me[0]+o[1]*me[1]+o[2]*me[2]>.6)for(let k=0;k<3;k++)n[k]+=nf[t][k]}
   const q=unit(n).map(v=>Math.round(v*127)),key=F[i]+','+q
   if(!own.has(key)){own.set(key,points.length);points.push([V(F[i]).map(v=>Math.round(v*10000)),q,part,c,kind])}
   index.push(own.get(key))
  }
  if(process.env.LIST)console.log(id,part,mat.getName(),f.length/3,'->',F.length/3)
 }
}
if(points.length>65535)throw Error('Too many points '+points.length)
const out=Buffer.alloc(8+points.length*14+index.length*2);out.writeUInt32LE(points.length,0);out.writeUInt32LE(index.length,4)
points.forEach(([p,n,part,c,kind],i)=>{const o=8+i*14;p.forEach((v,k)=>out.writeInt16LE(v,o+2*k));n.forEach((v,k)=>out.writeInt8(v,o+6+k));out[o+9]=part;c.forEach((v,k)=>out[o+10+k]=v);out[o+13]=kind})
index.forEach((v,i)=>out.writeUInt16LE(v,8+points.length*14+i*2))
fs.writeFileSync(process.argv[4],out)
console.log(before,'faces ->',index.length/3,'faces',points.length,'points',out.length,'bytes')
