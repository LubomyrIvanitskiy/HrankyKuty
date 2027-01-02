// OpenMapTiles z14 -> Hranky-Kuty local metres. Shared by the browser and offline exporter.
const utf=new TextDecoder(), PI=Math.PI
export function reader(bytes){
 let i=0
 function take(n){if(n<0||i+n>bytes.length)throw Error('Invalid tile length');i+=n;return bytes.subarray(i-n,i)}
 function num(){
  let v=0
  for(let m=1;m<1e21&&i<bytes.length;m*=128){
   const n=bytes[i++];v+=(n&127)*m;if(n<128)return v
  }
  throw Error('Invalid varint')
 }
 function fields(fn){
  while(i<bytes.length){
   const k=num(),w=k&7
   if(![0,1,2,5].includes(w))throw Error('Invalid protobuf wire type')
   fn(k>>>3,w===0?num():take(w===2?num():w===5?4:8))
  }
 }
 return {num,fields,more:()=>i<bytes.length}
}
export function value(b){
 let v
 reader(b).fields((k,t)=>{
  if(k===1)v=utf.decode(t)
  else if(k===2||k===3)v=new DataView(t.buffer,t.byteOffset,t.length)[k===2?'getFloat32':'getFloat64'](0,true)
  else v=k===6?delta(t):t
 })
 return v
}
export const delta=n=>n&1?-(n+1)/2:n/2
// Where zero is and how long a degree is there. Each settlement may have its own, so that its metres are true.
export const frame={lon:24.164,lat:49.472,mx:74100,mz:111180}
export const settle=f=>Object.assign(frame,f)
export const point=(x,y)=>[(360*x/16384-180-frame.lon)*frame.mx,(180/PI*Math.atan(Math.sinh(PI*(1-y/8192)))-frame.lat)*frame.mz]
const column=x=>Math.floor((frame.lon+x/frame.mx+180)/360*16384),row=z=>Math.floor((1-Math.asinh(Math.tan((frame.lat+z/frame.mz)*PI/180))/PI)*8192)
export function grid([l,b,r,t]){
 const cells=[]
 for(let x=column(l);x<=column(r);x++)for(let y=row(t);y<=row(b);y++){
  const [x0,z1]=point(x,y),[x1,z0]=point(x+1,y+1)
  if(x0<r&&x1>l&&z0<t&&z1>b)cells.push({x,y,key:x+'-'+y,box:[Math.max(l,x0),Math.max(b,z0),Math.min(r,x1),Math.min(t,z1)]})
 }
 return cells
}
export const area=p=>p.reduce((s,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return s+x*b-a*y},0)/2
function crop(p,k,bound){
 const j=k%2,out=[]
 for(let i=0;i<p.length;i++){
  const a=p[(i+p.length-1)%p.length],b=p[i]
  const inside=v=>k<2?v[j]>=bound:v[j]<=bound
  if(inside(a)!==inside(b)){
   const f=(bound-a[j])/(b[j]-a[j])
   out.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])])
  }
  if(inside(b))out.push(b)
 }
 return out
}
function line(a,b,box){
 let u=0,v=1
 for(let k=0;k<4;k++){
  const j=k%2,d=b[j]-a[j],r=box[k]-a[j]
  if(!d){if(k<2?r>0:r<0)return;continue}
  if((d>0)===(k<2))u=Math.max(u,r/d);else v=Math.min(v,r/d)
 }
 if(v>u)return [u,v].map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
}
export function decode(bytes,{x,y,box,inspect}){
 const rows=[],[left,top]=point(x,y),[right,low]=point(x+1,y+1),tile=[left,low,right,top]
 reader(bytes).fields((id,layer)=>{
  if(id!==3)return
  let name,extent=4096
  const features=[],keys=[],vals=[]
  reader(layer).fields((k,b)=>{
   if(k===1)name=utf.decode(b)
   if(k===2)features.push(b)
   if(k===3)keys.push(utf.decode(b))
   if(k===4)vals.push(value(b))
   if(k===5)extent=b
  })
  if(!(inspect&&['poi','housenumber'].includes(name))&&!['building','transportation','landuse','landcover','water','park','waterway'].includes(name))return
  for(const raw of features){
   let type,geom
   const tags=Object.create(null)
   reader(raw).fields((k,b)=>{
    if(k===2){const r=reader(b);while(r.more())tags[keys[r.num()]]=vals[r.num()]}
    if(k===3)type=b
    if(k===4)geom=b
   })
   if(inspect&&type===1&&geom){
    const r=reader(geom);r.num();inspect(tags,point(x+delta(r.num())/extent,y+delta(r.num())/extent))
   }
   if(!geom||type<2||tags.brunnel==='tunnel'||tags.hide_3d)continue
   const c=tags.class||'',kind=name==='building'?'b':name==='transportation'?(type===2?'r':'p'):name==='waterway'?'w':name==='water'?'lake':name==='park'?'park':c
   if(!['b','r','p','w','lake','park','wood','forest','grass','pitch','parking','playground','cemetery','garden'].includes(kind))continue
   let u=0,v=0,path
   const paths=[],r=reader(geom)
   while(r.more()){
    const n=r.num(),cmd=n&7
    if(cmd===7)continue
    if(cmd!==1&&cmd!==2)throw Error('Invalid geometry')
    for(let i=0;i<(n>>>3);i++){
     u+=delta(r.num());v+=delta(r.num())
     if(cmd===1)paths.push(path=[])
     path.push(point(x+u/extent,y+v/extent))
    }
   }
   const add=p=>rows.push([kind,c,+tags.render_height||0,+tags.render_min_height||0,p.map(a=>a.map(n=>Math.round(n*100)/100)),...(kind==='r'&&tags.brunnel==='bridge'?[true]:[])])
   for(let p of paths){
    if(type===2){
     for(let i=1;i<p.length;i++){const seg=line(p[i-1],p[i],box);if(seg)add(seg)}
    }else if(area(p)<0){
     // A building is never cut where one cell ends inside a tile: the whole of it goes to the cell with its middle.
     // Cut in two, its halves would be taken for two houses, and a house from the film would get a second one on top.
     if(kind==='b'){
      tile.forEach((v,k)=>p=crop(p,k,v))
      const mid=k=>p.reduce((q,a)=>[Math.min(q[0],a[k]),Math.max(q[1],a[k])],[Infinity,-Infinity]).reduce((q,v)=>q+v/2,0),u=mid(0),v=mid(1)
      if(!(u>=box[0]&&u<box[2]&&v>=box[1]&&v<box[3]))continue
     }else box.forEach((v,k)=>p=crop(p,k,v))
     if(area(p)<-1)add(p)
    }
   }
  }
 })
 return rows
}
export async function download(cell,signal){
 const r=await fetch('https://tiles.openfreemap.org/planet/latest/14/'+cell.x+'/'+cell.y+'.pbf',{signal})
 if(!r.ok)throw Error('Map tile '+r.status)
 return decode(new Uint8Array(await r.arrayBuffer()),cell)
}
