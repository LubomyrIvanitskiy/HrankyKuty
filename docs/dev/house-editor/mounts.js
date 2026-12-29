// Surface-mounted openings use ordinary mesh parts so the map can read them directly.
const Mounts=(()=>{
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
 const sub=(a,b)=>a.map((v,i)=>v-b[i])
 const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
 function unit(a){
  const l=Math.hypot(...a)
  if(l<1e-8)throw Error('Торкніться середини поверхні')
  return a.map(v=>v/l)
 }
 function frame(hit,eye){
  const [a,b,c]=hit.triangle
  let n=unit(cross(sub(b,a),sub(c,a)))
  if(dot(n,eye)<0)n=n.map(x=>-x)
  const x=unit(cross(Math.abs(n[2])>.99999?[0,1,0]:[0,0,1],n))
  return {origin:hit.point.slice(),x,y:cross(n,x),n}
 }
 function world(f,x,y,z){
  return f.origin.map((v,i)=>v+x*f.x[i]+y*f.y[i]+z*f.n[i])
 }
 function defaults(kind){
  const win=kind==='window'
  return {kind,style:win?'double':'panel',frame:'#f9f3de',color:win?'#688899':'#905731',
   width:win?.9:.95,height:win?.95:2.1,porch:'none'}
 }
 function build(f,settings){
  const h={...defaults(settings.kind),...settings}
  h.color||=defaults(h.kind).color;h.frame||='#f9f3de'
  const l=h.width+2,base=M.create([[0,0],[l,0],[l,2],[0,2]])
  base.customRoof=true;base.floors[0].height=h.height+1
  base.floors[0].walls[0].holes.push({...h,t:.5,sill:0})
  const p=G.surface(h.kind==='window'?'Вікно':'Двері'),add=G.builder(p)
  for(const t of M.mesh(base)){
   if(t.target.hole!==0)continue
   add(t.points.map(([x,y,z])=>world(f,x-l/2,z-h.height/2,.018-y)),t.color)
  }
  p.mount={...f,settings:h}
  return p
 }
 function mappedFrame(m,p){
  const o=p.opening,[a,b]=o.axis,start=m.floors[0].points[o.wall]
  const origin=[start[0]+a*o.at,start[1]+b*o.at,(o.low+o.high)/2]
  let n=[-b,a,0]
  if(p.points.reduce((s,q)=>s+dot(sub(q,origin),n),0)<0)n=n.map(v=>-v)
  return {origin,x:[-n[1],n[0],0],y:[0,0,1],n}
 }
 function transform(p,old,f,sx=1,sy=1){
  const q=structuredClone(p)
  q.points=q.points.map(pt=>{
   const d=sub(pt,old.origin)
   return world(f,dot(d,old.x)*sx,dot(d,old.y)*sy,dot(d,old.n))
  })
  return q
 }
 function relocate(m,p,f){
  const o=p.opening
  const old=o?mappedFrame(m,p):p.mount
  const q=transform(p,old,f)
  const settings=o?{...defaults(o.kind),...p.design,width:o.half*2,height:o.high-o.low}:old.settings
  if(settings.style==='original')settings.style=defaults(settings.kind).style
  if(settings.porch==='original')settings.porch='none'
  delete q.survey;delete q.opening;delete q.design
  q.mount={...f,settings};q.near=[]
  return q
 }
 function change(p,key,value){
  const f=p.mount,h={...f.settings,[key]:value}
  if(key==='width'||key==='height'){
   const q=transform(p,f,f,h.width/f.settings.width,h.height/f.settings.height)
   q.mount.settings=h;return q
  }
  const q=build({origin:f.origin,x:f.x,y:f.y,n:f.n},h)
  if(q.colors.length===p.colors.length&&key!=='style'&&key!=='porch'){
   q.coats=p.coats||{};q.paint=p.paint
  }
  return q
 }
 function drag(p,project){
  const f=p.mount,origin=f.origin.slice(),points=p.points
  const o=project(origin),a=sub(project(world(f,1,0,0)),o),b=sub(project(world(f,0,1,0)),o)
  const det=a[0]*b[1]-a[1]*b[0]
  if(Math.abs(det)<1)return
  return (dx,dy)=>{
   const u=(dx*b[1]-dy*b[0])/det,v=(dy*a[0]-dx*a[1])/det
   const move=q=>q.map((t,i)=>t+u*f.x[i]+v*f.y[i])
   p.points=points.map(move);f.origin=move(origin)
  }
 }
 return {mappedFrame,frame,defaults,build,relocate,change,drag}
})()

let placement=null
function startPlacement(kind,operation='add',source=null){
 placement={kind,operation,source}
 vertices=false;three=true;cut=false
 setPanel(false);refresh()
}
function cancelPlacement(){
 placement=null;setPanel(true);refresh()
}
function placeOnSurface(hit){
 if(!hit?.triangle)return error('Торкніться поверхні будинку')
 const target=hit.kind==='part'&&model.parts[hit.index]
 if(target?.opening||target?.mount||hit.hole!=null)return error('Виберіть вільне місце на поверхні')
 const {kind,operation,source}=placement
 const eye=[Math.sin(az)*Math.cos(tilt),Math.cos(az)*Math.cos(tilt),Math.sin(tilt)]
 edit(()=>{
  const f=Mounts.frame(hit,eye)
  const src=source?.part!=null?model.parts[source.part]:null
  const holes=source?.wall!=null?M.edges(model.floors[source.level])[source.wall].w.holes:null
  const h=holes?holes[source.hole]:null
  const p=src?Mounts.relocate(model,src,f):kind==='balcony'?Balconies.build(f):Mounts.build(f,h||Mounts.defaults(kind))
  placement=null
  if(operation==='move'&&src){
   if(src.historyId)p.historyId=src.historyId
   model.parts[source.part]=p;usePart(source.part)
  }else{
   if(operation==='move'&&holes)holes.splice(source.hole,1)
   addPart(p)
  }
  $('props').parentElement.scrollTop=0
 })
}
function mountActions(out,kind,source,remove){
 const bar=document.createElement('div')
 bar.className='mountActions'
 for(const [label,op] of [['Копіювати','copy'],['Перенести','move'],['Видалити','delete']]){
  const b=document.createElement('button')
  b.textContent=label
  if(op==='delete')b.className='danger'
  b.onclick=()=>op==='delete'?confirmAction(kind==='gate'?'Видалити ворота?':kind==='balcony'?'Видалити балкон?':kind==='door'?'Видалити двері?':'Видалити вікно?',()=>edit(remove)):startPlacement(kind,op,source)
  bar.append(b)
 }
 out.append(bar)
}

// Surveyed details are still ordinary mesh parts. Match geometry, not colour,
// so old repainted copies work and already moved or deleted parts stay put.
const fixtureNames={window:'Вікно',door:'Двері',gate:'Ворота',balcony:'Балкон'}
let detailRanges=[]
function separateDetails(m,reference,ranges){
 const src=m.parts?.[0],ref=reference.parts?.[0]
 if(!ranges.length||!m.exact||src?.kind!=='mesh'||ref?.kind!=='mesh'||src.mount||src.opening)return
 const groups=new Map(),taken=new Map(),near=new Set(src.near)
 const point=(p,j)=>p.points[p.indices[j]]
 function same(start,first,count){
  if(start+count>src.colors.length||first+count>ref.colors.length)return false
  for(let k=0;k<count*3;k++){
   const a=point(src,start*3+k),b=point(ref,first*3+k)
   if(!a.every((v,i)=>Math.abs(v-b[i])<.0001))return false
  }
  return true
 }
 for(const r of ranges){
  let first=r.first
  if(!same(first,r.first,r.count)){
   first=src.colors.findIndex((_,i)=>same(i,r.first,r.count))
   if(first<0)continue
  }
  const key=r.key||r
  if(!groups.has(key))groups.set(key,{kind:r.kind,wall:r.wall,ids:[]})
  const g=groups.get(key)
  for(let i=first;i<first+r.count;i++)if(!taken.has(i)){g.ids.push(i);taken.set(i,g)}
 }
 if(!taken.size||taken.size===src.colors.length)return
 function copy(name,ids){
  const p=G.surface(name),add=G.builder(p)
  if(src.skin)p.skin=src.skin
  for(const i of ids){
   const j=p.colors.length
   if(src.paint[i])p.paint[j]=src.paint[i]
   if(src.coats?.[i]!=null)p.coats[j]=src.coats[i]
   add([0,1,2].map(k=>point(src,i*3+k).slice()),src.colors[i],
    src.ink.length?[0,1,2].map(k=>src.ink.slice(i*12+k*4,i*12+k*4+4)):null,near.has(i))
  }
  return p
 }
 const outline=m.floors[0].points
 for(const {kind,wall,ids} of groups.values()){
  if(!ids.length)continue
  const p=copy(fixtureNames[kind],ids)
  let a=outline[wall],b=outline[(wall+1)%outline.length]
  if(!a){
   // Detached gates, shop fronts and courtyard windows have their own axes.
   let best=0
   for(let j=0;j<p.indices.length;j+=3)for(let k=0;k<3;k++){
    const u=point(p,j+k),v=point(p,j+(k+1)%3),l=Math.hypot(u[0]-v[0],u[1]-v[1])
    if(l>best){a=u;b=v;best=l}
   }
  }
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  const x=[(b[0]-a[0])/length,(b[1]-a[1])/length,0],y=[0,0,1],n=[-x[1],x[0],0]
  const extent=axis=>{
   const values=p.points.map(q=>q.reduce((s,v,i)=>s+v*axis[i],0))
   return [Math.min(...values),Math.max(...values)]
  }
  const [lo,hi]=extent(x),[base,top]=extent(y),[back,front]=extent(n)
  const offset=wall==null?back:a[0]*n[0]+a[1]*n[1]
  const origin=x.map((v,i)=>v*(lo+hi)/2+n[i]*offset+y[i]*(top+base)/2)
  const settings={...Mounts.defaults(kind==='gate'?'door':kind),width:hi-lo,height:top-base}
  if(kind==='balcony')Object.assign(settings,{rail:'metal',thickness:.16,postHeight:1,depth:Math.max(.01,front-back),floorColor:'#aaaaaa'})
  p.mount={origin,x,y,n,settings}
  p.fixture=kind
  m.parts.push(p)
 }
 m.parts[0]=copy(src.name,src.colors.map((_,i)=>i).filter(i=>!taken.has(i)))
}
function shiftFixture(p,axis,distance){
 const f=p.mount,delta=f[axis].map(v=>v*distance)
 for(const q of [f.origin,...p.points])for(let i=0;i<3;i++)q[i]+=delta[i]
}
