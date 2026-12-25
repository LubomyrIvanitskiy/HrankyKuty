// Original illustrative house types. +Z is the entrance, +Y is up.
const fs=require('fs')
const doc={asset:{version:'2.0',generator:'Hranky-Kuty'},scene:0,scenes:[{nodes:[0,1,2]}],nodes:[],meshes:[],accessors:[],bufferViews:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}]}
const data=[]
const diff=(a,b)=>a.map((v,k)=>v-b[k]),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>a.map(x=>x/Math.hypot(...a))
for(let type=0;type<3;type++){
 const start=data.length,lo=[99,99,99],hi=[-99,-99,-99]
 let seed=456+type
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const wood=[.33,.207,.118],dark=[.161,.105,.064],pale=[.7,.54,.33],lime=[.92,.845,.73],paint=[[.16,.33,.36],[.41,.21,.125],[.28,.348,.207]][type],straw=[.587,.45,.282],rock=[.4,.36,.308]
 function face(col,mat,...ps){
  const normal=unit(cross(diff(ps[1],ps[0]),diff(ps[2],ps[0])))
  for(let i=2;i<ps.length;i++)for(let p of [ps[0],ps[i-1],ps[i]]){
   for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
   data.push(...p.slice(0,3),...normal,...col.map(v=>v**2.2),p[3]??p[0],p[4]??p[1],mat)
  }
 }
 function box(x,y,z,w,h,d,col,mat=0){
  const p=(a,b,c)=>[x+a*w/2,y+b*h,z+c*d/2]
  for(let k of [-1,1]){
   face(col,mat,p(-k,0,k),p(k,0,k),p(k,1,k),p(-k,1,k))
   face(col,mat,...[p(k,0,k),p(k,0,-k),p(k,1,-k),p(k,1,k)].map(q=>[...q,q[2],q[1]]))
  }
  face(col,mat,p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1))
  face(col,mat,p(-1,0,-1),p(1,0,-1),p(1,0,1),p(-1,0,1))
 }
 function beam(a,b,r,col){
  const axis=unit(diff(b,a)),u=unit(cross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),v=cross(axis,u)
  const pt=(p,j)=>p.map((x,i)=>x+r*(u[i]*Math.cos(j*1.571)+v[i]*Math.sin(j*1.571)))
  for(let j=0;j<4;j++)face(col,0,pt(a,j),pt(a,j+1),pt(b,j+1),pt(b,j))
 }
 const eave=type===2?2.64:2.44,top=eave+[3.1,2.62,3.38][type],ridge=[2.6,3.12,2][type]
 const front=type===1?3.6:4.28
 box(0,-1.8,0,10.18,2.19,5.74,rock,4)
 box(0,.36,0,10,eave-.17,5.6,lime,type===2?3:2)
 box(0,.38,0,10.12,.12,5.71,wood)
 for(let a of [-1,1]){
  const R=a>0?front:3.5
  function course(t,k,b=0){return [k*(5.78+(ridge-5.78)*t),eave+(top-eave)*t-.28*Math.sin(t*3.142)+b,a*R*(1-t)]}
  for(let j=0;j<7;j++){
   let t=j/7,v=(j+1)/7
   const m=(b,k,h)=>{const p=course(b,k,h);return [...p,p[0],b*4.9]}
   // Both corners of an end slope share the same X. Only Z changes sides.
   const side=(b,k,h)=>{
    const p=course(b,a,h)
    p[2]=k*(k>0?front:3.5)*(1-b)
    return [...p,p[2],b*4.8]
   }
   face(straw,1,m(t,-a,0),m(t,a,0),m(v,a,.046),m(v,-a,.046))
   if(j<6)face(straw,1,side(t,a,0),side(t,-a,0),side(v,-a,.046),side(v,a,.046))
   else face(straw,1,side(t,a,0),side(t,-a,0),side(v,a,.046))
   for(const f of [m,side])if(j>0)face(wood,0,f(t,-1,0),f(t,1,0),f(t,1,.046),f(t,-1,.046))
  }
  box(0,eave-.22,a*R,11.6,.23,.14,straw)
  box(a*5.76,eave-.22,(front-3.5)/2,.15,.23,front+3.5,straw)
  for(let j=0;j<92;j++){
   let x=(j+.5)*11.52/92-5.76
   face(straw.map(v=>v*(.68+.39*rand())),0,[x-.068,eave,a*(R+.08)],[x+.069,eave,a*(R+.08)],[x,eave-.24-.13*rand(),a*(R+.07)])
  }
  box(0,eave-.21,a*(R+2.78)/2,11.5,.12,R-2.76,dark)
  box(a*5.38,eave-.21,0,.8,.12,5.64,dark)
  for(let z of [-2.8,2.8])box(a*4.96,.32,z,.18,eave-.32,.18,wood)
  // End-wall casement with a recessed surround
  const X=a*5.05
  box(X,.92,-.48,.13,1.04,1.05,wood)
  box(X+a*.08,1,-.48,.055,.89,.89,[.093,.145,.155])
  box(X+a*.13,1,-.48,.055,.89,.05,pale)
  box(X+a*.13,1.55,-.48,.055,.05,.89,pale)
  box(X+a*.1,.89,-.48,.33,.09,1.22,paint)
 }
 box(0,top-.02,0,2*ridge+.42,.18,.44,wood)
 for(let x=-ridge;x<=ridge;x+=.64)for(let a of [-1,1])beam([x,top+.31,-a*.09],[x,top-.58,a*.91],.053,wood)
 const door=[.9,-1.34,0][type]
 for(const x of (type===0?[-3.62,-1.58,3.46]:type===1?[-3.64,1.33,3.15]:[-2.75,2.75])){
  box(x,.85,2.86,1.14,1.2,.17,dark)
  box(x,.96,2.96,.91,.94,.055,[.124,.191,.22])
  for(const a of [-1,1]){
   box(x+a*.51,.87,3,.115,1.12,.10,paint)
   box(x,.9+(a+1)*.52,3,1.18,.115,.13,paint)
   if(type===0){box(x+a*.835,.93,2.87,.46,1.01,.075,paint,0);for(const y of [1.08,1.74])box(x+a*.835,y,2.93,.46,.064,.05,dark)}
  }
  box(x,.95,3,.055,.95,.08,pale)
  for(const y of [1.26,1.61])box(x,y,3,.95,.046,.08,pale)
  box(x,.83,3,1.33,.11,.32,wood)
 }
 box(door,.16,2.87,1.34,2.04,.2,dark)
 for(let j=0;j<6;j++)box(door-.45+j*.18,.2,3,.169,1.83,.09,wood.map(t=>t*(.86+.4*rand())))
 for(const y of [.55,1.66])box(door-.28,y,3.07,.57,.052,.05,dark)
 box(door+.36,1.1,3.08,.1,.12,.1,dark)
 box(door,-.5,3.42,1.63,.69,.83,rock)
 if(type!==1){
  box(0,-.38,3.35,10.5,.57,1.12,wood,3)
  box(0,eave-.37,3.79,11.1,.21,.2,wood)
  for(const x of [-4.87,-2.15,2.15,4.87]){
   box(x,.17,3.79,.16,eave-.51,.16,wood,3)
   for(let d of [-1,1])beam([x,1.5,3.79],[x+d*.56,eave-.28,3.79],.084,wood)
   box(x,1.43,3.79,.21,.1,.21,paint)
  }
  box(-3.5,.62,3.66,2.25,.105,.42,pale)
  for(let x of [-4.36,-2.64])box(x,.15,3.66,.14,.48,.28,wood)
 }
 if(type===1){
  box(-1.32,3.5,1.15,.57,2,.56,lime,2)
  box(-1.32,5.43,1.15,.68,.14,.65,wood)
  box(-1.32,5.57,1.15,.43,.015,.4,dark)
 }
 const offset=start*4,count=(data.length-start)/12
 const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:count*48,byteStride:48,target:34962})-1
 const attributes={}
 for(let [name,byteOffset,t] of [['POSITION',0,'VEC3'],['NORMAL',12,'VEC3'],['COLOR_0',24,'VEC3'],['TEXCOORD_0',36,'VEC2'],['_SURFACE',44,'SCALAR']]){
  attributes[name]=doc.accessors.push({bufferView,byteOffset,count,componentType:5126,type:t,...(name==='POSITION'?{min:lo,max:hi}:{})})-1
 }
 doc.nodes.push({mesh:type,translation:[type*14,0,0]})
 doc.meshes.push({name:['Gallery','Cottage','Timber'][type],primitives:[{attributes,material:0}]})
 console.log(count/3)
}
if(!data.every(Number.isFinite))throw Error('invalid geometry')
const bin=Buffer.from(new Float32Array(data).buffer)
doc.buffers=[{byteLength:bin.length}]
let json=JSON.stringify(doc);while(json.length%4)json+=' '
const header=(...n)=>Buffer.from(new Uint32Array(n).buffer)
fs.writeFileSync(require('path').join(__dirname,'../../docs/map/cottages.glb'),Buffer.concat([header(0x46546c67,2,json.length+bin.length+28,json.length,0x4e4f534a),Buffer.from(json),header(bin.length,0x004e4942),bin]))
