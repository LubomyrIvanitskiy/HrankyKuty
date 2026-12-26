// All distances are in metres. X/Y are plan coordinates, Z is elevation.
globalThis.HouseModel=(()=>{
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
const area=p=>p.reduce((s,a,i)=>s+cross([0,0],a,p[(i+1)%p.length]),0)/2
function project(p,a,b){
 const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(length(a,b)**2||1)))
 const q=mix(a,b,t)
 return {t,q,d:length(q,p)}
}
const wall=(width=.28)=>({width,color:null,holes:[]})
function create(points=[[0,0],[10,0],[10,7],[0,7]],count=1){
 return {version:1,color:'#ddceb6',roof:'#526b6d',rise:2,axis:1,
 floors:Array.from({length:count},()=>({height:3,points:structuredClone(points),walls:points.map(()=>wall()),inside:[]}))}
}
function edges(f){
 return f.points.map((a,i)=>({a,b:f.points[(i+1)%f.points.length],w:f.walls[i]})).concat(f.inside)
}
// Ear clipping keeps a concave footprint, including re-entrant corners.
function triangles(points){
 let p=area(points)>0?points.slice():points.slice().reverse(),out=[]
 while(p.length>2){
  let i=p.findIndex((b,i)=>{
   const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length]
   if(cross(a,b,c)<=1e-8)return false
   if(p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>=-1e-9&&cross(b,c,q)>=-1e-9&&cross(c,a,q)>=-1e-9))return false
   out.push([a,b,c]);return true
  })
  if(i<0)throw Error('Перевірте контур будинку')
  p.splice(i,1)
 }
 return out
}
function validate(m){
 for(const f of m.floors){
  const p=f.points
  if(Math.abs(area(p))<.5)throw Error('Замалий контур')
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
   if(j===i+1||!i&&j===p.length-1)continue
   const a=p[i],b=p[(i+1)%p.length],c=p[j],d=p[(j+1)%p.length]
   if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||project(a,c,d).d<.001||project(c,a,b).d<.001)throw Error('Зовнішні стіни перетинаються')
  }
  triangles(p)
  for(const {a,b,w} of edges(f)){
   let l=length(a,b),end=0
   if(!Number.isFinite(l)||l<.01)throw Error('Закоротка стіна')
   for(const h of [...w.holes].sort((a,b)=>a.t-b.t)){
    if(h.t*l-h.width/2<end-1e-7||h.t*l+h.width/2>l+1e-7||h.sill+h.height>f.height)throw Error('Отвір не вміщається або перекриває інший')
    end=h.t*l+h.width/2
   }
  }
 }
}
const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
// Triangle soup shared by the village renderer and the independent preview.
function mesh(m,cut=null,foundation=.18){
 let out=[],z=0
 function tri(a,b,c,col,roof=false){out.push({points:[a,b,c],color:col,roof})}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 for(const [k,f] of m.floors.entries()){
  if(cut!==null&&k!==cut)continue
  let top=z+f.height
  const slab=triangles(f.points)
  for(const t of slab)tri(...t.map(p=>[...p,z]),'#d6bd96')
  if(k<m.floors.length-1&&cut===null)for(const t of slab)tri(...t.map(p=>[...p,top-.01]),'#d6bd96')
  for(const {a,b,w} of edges(f)){
   const l=length(a,b),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,r=w.width/2
   const at=(x,y,d)=>[a[0]+u*x-v*d,a[1]+v*x+u*d,z+y]
   function box(x,X,y,Y,d,col){
    if(X<=x||Y<=y)return
    const ring=h=>[at(x,h,-d),at(X,h,-d),at(X,h,d),at(x,h,d)]
    const lo=ring(y),hi=ring(Y)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],col)}
    quad(...hi,col);quad(...lo,col)
   }
   let cursor=-r
   const block=(x,X,y=0,Y=f.height)=>box(x,X,y,Y,r,w.color||m.color)
   for(const h of [...w.holes].sort((a,b)=>a.t-b.t)){
    const x=l*h.t-h.width/2,X=x+h.width,y=h.sill,Y=y+h.height
    block(cursor,x);block(x,X,0,y);block(x,X,Y)
    box(x,X,y,Y,.025,h.color)
    const frame='#f9f3de'
    for(const s of [x,X-.055])box(s,s+.055,y,Y,.065,frame)
    for(const s of [y,Y-.055])box(x,X,s,s+.055,.065,frame)
    if(h.kind==='window')box(l*h.t-.025,l*h.t+.025,y,Y,.055,frame)
    cursor=X
   }
   block(cursor,l+r)
   if(k===0&&cut===null)box(-r,l+r,-foundation,0,r,'#898175')
  }
  z=top
  if(k!==m.floors.length-1||cut!==null)continue
  const axis=m.axis,coords=f.points.map(p=>p[axis]),lo=Math.min(...coords),hi=Math.max(...coords),mid=(lo+hi)/2
  const up=p=>[...p,z+m.rise*(1-Math.abs(p[axis]-mid)/(hi-mid))]
  function split(a,b){
   return (a[axis]-mid)*(b[axis]-mid)<0?[a,mix(a,b,(mid-a[axis])/(b[axis]-a[axis]))]:[a]
  }
  for(const t of slab){
   const ring=t.flatMap((p,i)=>split(p,t[(i+1)%3]))
   for(const sign of [-1,1]){
    const part=ring.filter(p=>sign*(p[axis]-mid)>=-1e-8)
    for(let j=2;j<part.length;j++)tri(up(part[0]),up(part[j-1]),up(part[j]),m.roof,true)
   }
  }
  f.points.forEach((a,i)=>{
   const b=f.points[(i+1)%f.points.length],line=[...split(a,b),b]
   for(let j=1;j<line.length;j++){
    const p=line[j-1],q=line[j]
    quad([...p,z],[...q,z],up(q),up(p),f.walls[i].color||m.color)
   }
  })
 }
 return out
}
return {create,wall,length,area,project,mix,edges,validate,mesh,rgb}
})()
