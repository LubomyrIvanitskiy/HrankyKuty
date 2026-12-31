// Bakes one downloaded animated animal (GLB) into a small file for the map: docs/map/farm/<name>.bin
// node tools/farm/bake.mjs <folder with node_modules> <file.glb> <name> '<json options>'
// options: height or length (metres), yaw (degrees, so that the nose looks along +z), triangles, texture (pixels),
//          clips {name: {of: clip index, frames, from, to}}, drop [mesh or material names]
// The file: u32 length of the head, head (JSON), padding to 4, then per frame n x (3 x int16 place, 2 x int8 normal),
// n x 2 x u16 picture place, k x u16 faces, and the picture.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const need=createRequire(path.resolve(process.argv[2])+'/')
const load=async n=>import(need.resolve(n))
const {NodeIO}=await load('@gltf-transform/core'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions')
const {MeshoptSimplifier}=await load('meshoptimizer'),sharp=(await load('sharp')).default
const [,,,file,name,json='{}']=process.argv,opt=JSON.parse(json)
const doc=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(file),root=doc.getRoot()
await MeshoptSimplifier.ready

const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
const compose=(t,[x,y,z,w],s)=>[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1]
const put=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)}

const clips=root.listAnimations()
if(opt.list){
 console.log('clips',clips.map((a,i)=>i+' '+a.getName()+' '+Math.max(...a.listSamplers().map(s=>s.getInput().getMax([])[0])).toFixed(2)+'s'))
 for(const m of root.listMeshes())for(const p of m.listPrimitives())console.log('mesh',m.getName(),p.getMaterial()?.getName(),'verts',p.getAttribute('POSITION').getCount(),'faces',(p.getIndices()?.getCount()??0)/3,'morphs',p.listTargets().length,p.listSemantics().join())
 for(const t of root.listTextures())console.log('picture',t.getName(),t.getSize(),t.getMimeType())
 for(const m of root.listMaterials())console.log('material',m.getName(),m.getAlphaMode(),m.getBaseColorFactor(),m.getBaseColorTexture()?.getName())
 process.exit()
}
// The value of one channel at a time.
function value(sampler,t,size,turn){
 const ti=sampler.getInput().getArray(),out=sampler.getOutput(),cubic=sampler.getInterpolation()==='CUBICSPLINE',at=i=>{const a=[];const j=cubic?i*3+1:i;for(let c=0;c<size;c++)a.push(out.getNormalized()?out.getElement(j,[])[c]:out.getArray()[j*size+c]);return a}
 if(t<=ti[0])return at(0)
 let i=ti.length-1
 if(t>=ti[i])return at(i)
 i=0;while(ti[i+1]<=t)i++
 const k=sampler.getInterpolation()==='STEP'?0:(t-ti[i])/(ti[i+1]-ti[i]),a=at(i),b=at(i+1)
 const s=turn&&a.reduce((n,v,j)=>n+v*b[j],0)<0?-1:1
 const v=a.map((u,j)=>u+(b[j]*s-u)*k)
 return turn?unit(v):v
}
// Movements the author did not make: joints turned about the side axis over what the clip does.
// bend {joint: [degrees, swing, where in the circle it starts, lift while going forward, circles in the clip]}, down and back are plus.
function lean(m,q,u){
 const [base,swing=0,start=0,lift=0,times=1,wag=0,drop=0]=q,f=2*Math.PI*(u*times+start),a=(base+swing*Math.sin(f)+lift*Math.max(0,-Math.cos(f)))*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[x,y,z]=m.slice(12)
 const w=(opt.yaw||0)*Math.PI/180,C=Math.cos(w),S=Math.sin(w),go=[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1],back=[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]
 // Drop: a short neck that has to reach the grass, in metres.
 if(drop){m=[...m];m[13]-=drop/scale;go[13]+=drop/scale;back[13]-=drop/scale}
 // Wag: from side to side about the upright axis.
 if(wag){const r=wag*Math.PI/180*Math.sin(2*Math.PI*u+1),e=Math.cos(r),h=Math.sin(r);m=mul(back,mul([e,0,-h,0,0,1,0,0,h,0,e,0,0,0,0,1],mul(go,m)))}
 return mul(back,mul([C,0,S,0,0,1,0,0,-S,0,C,0,0,0,0,1],mul([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1],mul([C,0,-S,0,0,1,0,0,S,0,C,0,0,0,0,1],mul(go,m)))))
}
// A walk by the feet: each hoof stands still on the ground while the body goes over it, then it is lifted and carried
// forward. The two joints above follow the hoof. gait {step, stand (part of the circle on the ground), up, sink (metres),
// legs: [[upper joint, lower joint, fetlock, when it starts, 1 = the knee looks forward, -1 = back, move forward (metres)]]}
const side=p=>{const w=(opt.yaw||0)*Math.PI/180;return [-p[0]*Math.sin(w)+p[2]*Math.cos(w),p[1]]}
function strides(gait,clip,t,u,size){
 const at=worlds(clip,t,null,0),name=new Map([...at.keys()].map(n=>[n.getName(),n])),out={},deg=180/Math.PI,ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),near=a=>Math.atan2(Math.sin(a),Math.cos(a))
 for(const [upper,lower,foot,start,knee,shift=0,up=gait.up] of gait.legs){
  const [H,K,F]=[upper,lower,foot].map(n=>side(at.get(name.get(n)).slice(12))),a=Math.hypot(K[0]-H[0],K[1]-H[1]),b=Math.hypot(F[0]-K[0],F[1]-K[1])
  const f=(u+start)%1,air=f>gait.stand?(f-gait.stand)/(1-gait.stand):0,ease=air*air*(3-2*air),lift=Math.sin(Math.PI*air)**1.3
  const go=air?-.5+ease:.5-f/gait.stand,T=[F[0]+(shift+gait.step*go)/size,F[1]+(gait.sink+up*lift)/size]
  const d=Math.min((a+b)*.9995,Math.max(Math.abs(a-b)*1.01,Math.hypot(T[0]-H[0],T[1]-H[1]))),way=ang(H,T),open=Math.acos(Math.min(1,Math.max(-1,(a*a+d*d-b*b)/(2*a*d))))
  // Angles are counted from straight up, forward is plus: a leg looks down, so a knee to the front turns the upper bone back.
  const one=way-knee*open,P=[H[0]+a*Math.sin(one),H[1]+a*Math.cos(one)],E=[H[0]+d*Math.sin(way),H[1]+d*Math.cos(way)]
  const A=near(one-ang(H,K)),all=near(ang(P,E)-ang(K,F))
  out[upper]=[A*deg];out[lower]=[near(all-A)*deg];out[foot]=[-all*deg*(1-.75*lift)+34*lift]
 }
 return out
}
function worlds(clip,t,bend,u){
 const own=new Map()
 for(const c of clip?.listChannels()||[]){
  const n=c.getTargetNode(),p=c.getTargetPath();if(!n||p==='weights')continue
  if(!own.has(n))own.set(n,{});own.get(n)[p]=value(c.getSampler(),t,p==='rotation'?4:3,p==='rotation')
 }
 const all=new Map()
 const visit=(n,up)=>{const o=own.get(n)||{};let m=mul(up,compose(o.translation||n.getTranslation(),o.rotation||n.getRotation(),o.scale||n.getScale()));if(bend?.[n.getName()])m=lean(m,bend[n.getName()],u);all.set(n,m);for(const c of n.listChildren())visit(c,m)}
 for(const s of root.listScenes())for(const n of s.listChildren())visit(n,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
 return all
}
const parts=[]
for(const node of root.listNodes()){
 const mesh=node.getMesh();if(!mesh)continue
 for(const p of mesh.listPrimitives()){
  const mat=p.getMaterial()
  if((opt.drop||[]).some(d=>d===mesh.getName()||d===mat?.getName()))continue
  const pos=p.getAttribute('POSITION'),count=pos.getCount()
  parts.push({node,skin:node.getSkin(),mat,count,pos,nor:p.getAttribute('NORMAL'),uv:p.getAttribute('TEXCOORD_'+(mat?.getBaseColorTextureInfo()?.getTexCoord()||0)),joints:p.getAttribute('JOINTS_0'),weights:p.getAttribute('WEIGHTS_0'),faces:p.getIndices()?Array.from(p.getIndices().getArray()):Array.from({length:count},(_,i)=>i)})
 }
}
function pose(clip,t,bend,u){
 const all=worlds(clip,t,bend,u),P=[],N=[]
 for(const q of parts){
  const bind=q.skin?.getInverseBindMatrices(),bones=q.skin?.listJoints().map((j,i)=>mul(all.get(j),bind.getElement(i,[]))),own=all.get(q.node)
  for(let i=0;i<q.count;i++){
   const v=q.pos.getElement(i,[]),n=q.nor?.getElement(i,[])||[0,1,0];let m=own
   if(bones){const j=q.joints.getElement(i,[]),w=q.weights.getElement(i,[]),sum=w.reduce((a,b)=>a+b,0)||1;m=new Array(16).fill(0);for(let c=0;c<4;c++)if(w[c])for(let e=0;e<16;e++)m[e]+=bones[j[c]][e]*w[c]/sum}
   P.push(put(m,...v));const o=[m[0]*n[0]+m[4]*n[1]+m[8]*n[2],m[1]*n[0]+m[5]*n[1]+m[9]*n[2],m[2]*n[0]+m[6]*n[1]+m[10]*n[2]];N.push(unit(o))
  }
 }
 return {P,N}
}
// All pictures side by side in one row, plain colours as small squares.
const mats=[...new Set(parts.map(p=>p.mat))],S=opt.texture||512
const wide=mats.length,tiles=[];let cut=false
for(const [i,m] of mats.entries()){
 const t=m?.getBaseColorTexture(),f=m?.getBaseColorFactor()||[1,1,1,1],c=f.map(v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)))
 let img=t?sharp(Buffer.from(t.getImage())).resize(S,S,{fit:'fill'}):sharp({create:{width:S,height:S,channels:3,background:{r:c[0],g:c[1],b:c[2]}}})
 if(t){
  // Feathers are cut out by the transparent parts, elsewhere the picture is whole.
  if(m.getAlphaMode()==='OPAQUE')img=img.removeAlpha()
  else{
   cut=true;const raw=await img.ensureAlpha().raw().toBuffer(),mean=[0,0,0];let n=0
   for(let j=0;j<raw.length;j+=4)if(raw[j+3]>200){n++;for(let k=0;k<3;k++)mean[k]+=raw[j+k]}
   for(let j=0;j<raw.length;j+=4)if(raw[j+3]<128)for(let k=0;k<3;k++)raw[j+k]=mean[k]/n
   img=sharp(raw,{raw:{width:S,height:S,channels:4}})
  }
 }
 if(t&&c.slice(0,3).some(v=>v<250))img=img.linear(c.slice(0,3).map(v=>v/255),[0,0,0])
 tiles.push({input:await img.png().toBuffer(),left:i*S,top:0})
}
const sheet=sharp(cut?{create:{width:wide*S,height:S,channels:4,background:{r:0,g:0,b:0,alpha:0}}}:{create:{width:wide*S,height:S,channels:3,background:'#888'}}).composite(tiles.map(t=>({...t,blend:'over'})))
const picture=cut?await (wide>1?sheet:sharp(tiles[0].input)).webp({quality:86,alphaQuality:90,exact:true}).toBuffer():await sheet.jpeg({quality:86,mozjpeg:true}).toBuffer()
const UV=[],faces=[];let base=0
for(const q of parts){
 const k=mats.indexOf(q.mat),e=1.5/S
 for(let i=0;i<q.count;i++){let [u,v]=q.uv?.getElement(i,[])||[.5,.5];if(u<0||u>1)u-=Math.floor(u);if(v<0||v>1)v-=Math.floor(v);UV.push((k+Math.min(1-e,Math.max(e,u)))/wide,v)}
 for(const f of q.faces)faces.push(base+f);base+=q.count
}
// Fewer triangles where the shape does not need them.
const first=pose(clips[Object.values(opt.clips||{})[0]?.of??0],0)
// Points of one place and picture are one point, with the middle normal.
const wideness=Math.max(...[0,1,2].map(a=>{let l=1/0,h=-1/0;for(const p of first.P){l=Math.min(l,p[a]);h=Math.max(h,p[a])}return h-l}))
const same=new Map(),first1=[],group=[]
first.P.forEach((p,i)=>{const key=[...p.map(v=>Math.round(v/wideness*20000)),UV[i*2].toFixed(4),UV[i*2+1].toFixed(4)].join();if(!same.has(key)){same.set(key,i);first1[i]=[]}const j=same.get(key);first1[j].push(i);group[i]=j})
let F=Uint32Array.from(faces,i=>group[i])
const goal=(opt.triangles||4000)*3
if(F.length>goal){
 const attr=Float32Array.from(UV),span=Math.max(...[0,1,2].map(a=>Math.max(...first.P.map(p=>p[a]))-Math.min(...first.P.map(p=>p[a]))))
 const [r,err]=MeshoptSimplifier.simplifyWithAttributes(F,Float32Array.from(first.P.flat()),3,attr,2,[.4,.4],null,goal,.03,[])
 console.log('faces',F.length/3,'->',r.length/3,'error',err.toFixed(4),'span',span.toFixed(3));F=r
}
const map=new Map(),kept=[];const I=Uint16Array.from(F,i=>{if(!map.has(i)){map.set(i,kept.length);kept.push(i)}return map.get(i)})
if(kept.length>65535)throw Error('too many vertices')
// Turn, size and stand on the ground, by the first pose.
const a=(opt.yaw||0)*Math.PI/180,rot=([x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)]
const f0=kept.map(i=>rot(first.P[i])),lo=[0,1,2].map(c=>Math.min(...f0.map(p=>p[c]))),hi=[0,1,2].map(c=>Math.max(...f0.map(p=>p[c])))
const scale=opt.length?opt.length/(hi[2]-lo[2]):(opt.height||1)/(hi[1]-lo[1]),mid=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]
const frames=[],list={}
for(const [id,c] of Object.entries(opt.clips||{idle:{of:0}})){
 const clip=clips[c.of??0],end=c.to??Math.max(...(clip?.listSamplers()||[]).map(s=>s.getInput().getMax([])[0])),from=c.from||0,n=c.frames||16
 list[id]={at:frames.length,n,time:c.time||+(end-from).toFixed(3),once:c.once||undefined,speed:c.speed}
 for(let i=0;i<n;i++){
  const time=from+(end-from)*i/(c.once?n-1:n),q=pose(clip,time,c.gait?{...strides(c.gait,clip,time,i/n,scale),...c.bend}:c.bend,i/n),p=kept.map(j=>rot(q.P[j]).map((v,k)=>(v-mid[k])*scale)),nn=kept.map(j=>rot(unit([0,1,2].map(c=>first1[j].reduce((s,i)=>s+q.N[i][c],0)))))
  // Legs without joints: everything under the belly steps, left and right in turn.
  if(c.stride){const {top,swing,lift}=c.stride;for(const v of p)if(v[1]<top){const f=2*Math.PI*(i/n+(v[0]<0?.5:0)),k=1-Math.max(0,v[1])/top;v[2]-=swing*Math.sin(f)*k;v[1]+=lift*Math.max(0,-Math.cos(f))*Math.min(1,k*3)}}
  // A walk that goes away from its place: the map moves the animal itself.
  if(c.hold){const x=p.reduce((s,v)=>s+v[0],0)/p.length,z=p.reduce((s,v)=>s+v[2],0)/p.length;for(const v of p){v[0]-=x;v[2]-=z}}
  if(c.floor){const y=Math.min(...p.map(v=>v[1]));for(const v of p)v[1]-=y}
  frames.push([p,nn])
 }
}
let top=0;for(const [p] of frames)for(const v of p)for(const c of v)top=Math.max(top,Math.abs(c))
const unitSize=top/32767
const n=kept.length,body=Buffer.alloc(frames.length*n*8+n*4+I.length*2+picture.length);let o=0
for(const [p,nn] of frames)for(let i=0;i<n;i++){
 for(const v of p[i]){body.writeInt16LE(Math.round(v/unitSize),o);o+=2}
 // Octahedral normal in two bytes.
 let [x,y,z]=nn[i];const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;z/=l
 if(y<0)[x,z]=[(1-Math.abs(z))*(x<0?-1:1),(1-Math.abs(x))*(z<0?-1:1)]
 body.writeInt8(Math.round(x*127),o++);body.writeInt8(Math.round(z*127),o++)
}
for(const i of kept){body.writeUInt16LE(Math.round(Math.min(1,Math.max(0,UV[i*2]))*65535),o);body.writeUInt16LE(Math.round(Math.min(1,Math.max(0,UV[i*2+1]))*65535),o+2);o+=4}
for(const i of I){body.writeUInt16LE(i,o);o+=2}
picture.copy(body,o)
const size=[0,1,2].map(c=>+((hi[c]-lo[c])*scale).toFixed(3))
let head=JSON.stringify({n,k:I.length,cut:cut||undefined,frames:frames.length,unit:unitSize*32767,size,clips:list,picture:picture.length,marks:Object.fromEntries(Object.entries(opt.marks||{}).map(([id,[x,y,z]])=>[id,f0.map((p,i)=>[Math.hypot(...p.map((v,c)=>(v-mid[c])*scale-[x,y,z][c])),i]).sort((a,b)=>a[0]-b[0])[0][1]])),by:opt.by})
while((Buffer.byteLength(head)+4)%4)head+=' '
const h=Buffer.from(head),len=Buffer.alloc(4);len.writeUInt32LE(h.length)
const out=new URL('../../docs/map/farm/',import.meta.url);fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(new URL(name+'.bin',out),Buffer.concat([len,h,body]))
console.log(name,head.trim(),'KB',Math.round((4+h.length+body.length)/1024))
