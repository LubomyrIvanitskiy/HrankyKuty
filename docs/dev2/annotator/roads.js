import {pathInfo} from './sync.js?v=point2'
import {dist} from './route.js'

const drivable=new Set(['motorway','trunk','primary','secondary','tertiary','minor','residential','unclassified','living_street','service','track','road','street'])
export function roadSegments(rows){
 return rows.filter(({r})=>drivable.has(r[1])).map(({r})=>[...r[4],!!r[5]])
}
const round=n=>Math.round(n*100)/100
function projection([x,y],{a:[u,v],dx,dy}){
 const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
 return [round(u+t*dx),round(v+t*dy)]
}
function cells(a,b,pad,visit){
 for(let x=Math.floor((Math.min(a[0],b[0])-pad)/40);x<=Math.floor((Math.max(a[0],b[0])+pad)/40);x++)
 for(let y=Math.floor((Math.min(a[1],b[1])-pad)/40);y<=Math.floor((Math.max(a[1],b[1])+pad)/40);y++)visit(x+','+y)
}
// Split road lines at junctions and projected stops. Only join bridges at their ends.
function network(segments,points){
 const index=new Map(),nodes=new Map(),edges=[]
 function node(p){
  const id=p.join(',')
  if(!nodes.has(id))nodes.set(id,{p,links:new Map()})
  return nodes.get(id)
 }
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const left=Math.min(...xs)-500,right=Math.max(...xs)+500,bottom=Math.min(...zs)-500,top=Math.max(...zs)+500
 for(const [a,b,bridge] of segments){
  if(Math.max(a[0],b[0])<left||Math.min(a[0],b[0])>right||Math.max(a[1],b[1])<bottom||Math.min(a[1],b[1])>top)continue
  if(!dist(a,b))continue
  const dx=b[0]-a[0],dy=b[1]-a[1],edge={a,b,dx,dy,bridge,cuts:new Set([node(a),node(b)])}
  const nearby=new Set()
  cells(a,b,.5,k=>{
   if(!index.has(k))index.set(k,[])
   const group=index.get(k)
   for(const e of group)nearby.add(e)
   group.push(edge)
  })
  for(const e of nearby){
   if(bridge||e.bridge)continue
   const det=dx*e.dy-dy*e.dx
   if(det){
    const x=e.a[0]-a[0],y=e.a[1]-a[1]
    const t=(x*e.dy-y*e.dx)/det,u=(x*dy-y*dx)/det
    if(t>=0&&t<=1&&u>=0&&u<=1){
     const n=node([round(a[0]+t*dx),round(a[1]+t*dy)])
     edge.cuts.add(n);e.cuts.add(n)
     continue
    }
   }
   // Small coordinate differences at tile boundaries.
   for(const p of [a,b])if(dist(p,projection(p,e))<.45)e.cuts.add(node(p))
   for(const p of [e.a,e.b])if(dist(p,projection(p,edge))<.45)edge.cuts.add(node(p))
  }
  edges.push(edge)
 }
 const stops=points.map((p,i)=>{
  const choices=new Map()
  cells(p,p,35,k=>{
   for(const e of index.get(k)||[]){
    const pos=projection(p,e),d=dist(p,pos)
    if(d>35)continue
    // At an intersection prefer a road running along the recorded leg.
    let alignment=0
    for(const other of [points[i-1],points[i+1]])if(other){
     const dx=other[0]-p[0],dy=other[1]-p[1]
     alignment=Math.max(alignment,Math.abs(dx*e.dx+dy*e.dy)/(Math.hypot(e.dx,e.dy)*Math.max(1,Math.hypot(dx,dy))))
    }
    const score=d+(1-alignment)*Math.min(20,d*3)
    const k=pos.join(',')
    if(!choices.has(k)||choices.get(k).score>score)choices.set(k,{score,e,pos})
   }
  })
  const sorted=[...choices.values()].sort((a,b)=>a.score-b.score)
  if(!sorted.length)return [{n:null,score:0}]
  return sorted.filter(c=>c.score<=sorted[0].score+18).slice(0,4).map(({score,e,pos})=>{
   const n=node(pos);e.cuts.add(n);return {n,score}
  })
 })
 for(const {a,cuts} of edges){
  const list=[...cuts].sort((p,q)=>dist(p.p,a)-dist(q.p,a))
  for(let i=1;i<list.length;i++){
   const u=list[i-1],v=list[i],d=dist(u.p,v.p)
   u.links.set(v,d);v.links.set(u,d)
  }
 }
 return stops
}
function shortest(a,b,limit){
 if(!a||!b||a===b)return null
 const cost=new Map([[a,0]]),prev=new Map(),open=new Set([a])
 while(open.size){
  let best=Infinity,n
  for(const v of open){
   const score=cost.get(v)+dist(v.p,b.p)
   if(score<best){best=score;n=v}
  }
  if(best>limit)return null
  if(n===b){
   const result=[]
   for(;n;n=prev.get(n))result.push(n.p)
   return result.reverse()
  }
  open.delete(n)
  for(const [v,d] of n.links){
   const next=cost.get(n)+d
   if(next>=(cost.get(v)??Infinity))continue
   cost.set(v,next);prev.set(v,n);open.add(v)
  }
 }
 return null
}
// A tap just inside a side street can make consecutive legs retrace
// the same short branch. Keep the control and its time at the junction.
export function trimBranches(line,ids,gaps=[]){
 const remove=new Set(),moved=new Map()
 for(let k=1;k<ids.length-1;k++){
  const i=ids[k]
  let left=i,right=i,length=0
  while(left>ids[k-1]+1&&right<ids[k+1]-1&&dist(line[left-1],line[right+1])<.05){
   length+=dist(line[left],line[left-1])
   left--;right++
  }
  if(left===i||length>20||dist(line[left-1],line[right+1])<.05)continue
  // Preserve a genuine out-and-back (both neighbours on the same approach).
  const [x,z]=line[left],a=line[left-1],b=line[right+1]
  if((a[0]-x)*(b[0]-x)+(a[1]-z)*(b[1]-z)>.9*dist(a,line[left])*dist(b,line[left]))continue
  moved.set(i,[x,z,line[i][2]])
  for(let j=left;j<=right;j++)if(j!==i)remove.add(j)
 }
 if(!remove.size)return {line,ids,gaps}
 const next=[],index=[]
 line.forEach((p,i)=>{if(!remove.has(i)){index[i]=next.length;next.push(moved.get(i)??p)}})
 return {line:next,ids:ids.map(i=>index[i]),gaps:gaps.map(i=>index[i])}
}
export function followRoads(points,marks,segments){
 // Choose a consistent sequence, not the nearest street for each tap.
 // A slightly farther parallel road can avoid a long detour or a dead end.
 const choices=network(segments,points),stops=[],legs=[],missed=[]
 for(const c of choices[0])c.cost=c.score*2
 for(let i=1;i<points.length;i++){
  const direct=dist(points[i-1],points[i])
  for(const c of choices[i]){
   c.cost=Infinity
   for(const prev of choices[i-1]){
    const path=shortest(prev.n,c.n,direct*4+100)
    let length=0
    if(path)for(let j=1;j<path.length;j++)length+=dist(path[j-1],path[j])
    const cost=prev.cost+c.score*2+(path?Math.abs(length-direct):1000+direct*4)
    if(cost<c.cost)Object.assign(c,{cost,prev,path})
   }
  }
 }
 let last=choices.at(-1).reduce((a,b)=>a.cost<=b.cost?a:b)
 for(let i=points.length-1;i>=0;i--){
  stops[i]=last.n
  if(i){
   legs[i-1]=last.path
   if(!last.path)missed.unshift(i)
  }
  last=last.prev
 }
 if(!legs.some(Boolean))throw new RangeError('Немає з’єднаних доріг.')
 let out=[],ids=[],gaps=[]
 for(let i=0;i<points.length;i++){
  const p=points[i],leg=legs[i-1]
  if(leg)for(let j=1;j<leg.length-1;j++){
   const a=out.at(-1),b=leg[j],c=leg[j+1]
   const length=dist(a,c)
   if(length&&Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/length<.02&&dist(a,b)+dist(b,c)<length+.02)continue
   out.push([...b,null])
  }
  if(i&&!leg)gaps.push(out.length)
  ids.push(out.length)
  const pos=leg||legs[i]?stops[i].p:p
  out.push([pos[0],pos[1],p[2]??null])
  if(out.length>12000)throw new RangeError('Забагато точок. Скороти маршрут.')
 }
 ;({line:out,ids,gaps}=trimBranches(out,ids,gaps))
 const before=pathInfo(points).fractions,after=pathInfo(out).fractions
 const mapped=marks.map(([t,s])=>{
  let i=1
  while(i<before.length-1&&before[i]<s)i++
  const f=(s-before[i-1])/(before[i]-before[i-1]||1)
  const a=after[ids[i-1]],b=after[ids[i]]
  return [t,s===1?1:Math.min(b,Math.max(a,a+f*(b-a)))]
 })
 return {points:out,marks:mapped,index:-1,missed,gaps,ids}
}

// Translate time anchors within their own leg. A crossing can occur more
// than once in a tour, so coordinate-only matching is ambiguous.
export function geometry(controls,line=controls,ids=controls.map((_,i)=>i),gaps=[]){
 const route=pathInfo(line),raw=pathInfo(controls).fractions
 const routed=ids.map(i=>route.fractions[i])
 function map(s,from,to){
  if(s==null||line===controls||s===0||s===1||from.length<2)return s
  let l=0,r=from.length-1
  while(r-l>1){const m=(l+r)>>1;if(from[m]<s)l=m;else r=m}
  return to[l]+(to[r]-to[l])*(s-from[l])/(from[r]-from[l]||1)
 }
 return {line,route,ids,gaps,forward:s=>map(s,raw,routed),back:s=>map(s,routed,raw)}
}
export function autoRoute(controls,segments){
 if(controls.length<2)return geometry(controls)
 try{
  const result=followRoads(controls,[],segments)
  return geometry(controls,result.points,result.ids,result.gaps)
 }catch(e){
  if(!(e instanceof RangeError))throw e
  return geometry(controls,controls,undefined,controls.slice(1).map((_,i)=>i+1))
 }
}
