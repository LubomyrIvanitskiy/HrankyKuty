// The streets of the town and the roads of the village as one net for the autopilot.
// Lines that meet share a point with exactly the same coordinates, so that a driver can go from one to another.
const {min,max,hypot,abs,floor}=Math,SQUARE=32
const along=([x,z],s)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=max(0,min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1))),at=[s.a[0]+dx*t,s.a[1]+dz*t];return {t,at,d:hypot(x-at[0],z-at[1])}}
function squares(segments){
 const grid=new Map()
 for(const s of segments)for(let i=floor((min(s.a[0],s.b[0])-10)/SQUARE);i<=floor((max(s.a[0],s.b[0])+10)/SQUARE);i++)for(let j=floor((min(s.a[1],s.b[1])-10)/SQUARE);j<=floor((max(s.a[1],s.b[1])+10)/SQUARE);j++){
  const k=i*65536+j;if(grid.has(k))grid.get(k).push(s);else grid.set(k,[s])
 }
 return ([x,z])=>grid.get(floor(x/SQUARE)*65536+floor(z/SQUARE))||[]
}
// roads: [[width,line]] of the village. streets: {x,z,dx,dz,r} of the town. Returns [[width,[a,b]]].
export function net(roads,streets){
 const old=[],fresh=[],cuts=new Map()
 for(const [width,line] of roads)if(width>=2.8)for(let i=1;i<line.length;i++)old.push({a:line[i-1],b:line[i],width})
 const nearOld=squares(old)
 // Points closer than a metre are one crossing.
 const places=new Map(),spot=([x,z])=>{
  const i=floor(x),j=floor(z)
  for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const p of places.get((i+u)+','+(j+v))||[])if(hypot(p[0]-x,p[1]-z)<1)return p
  const p=[x,z],k=i+','+j;if(places.has(k))places.get(k).push(p);else places.set(k,[p]);return p
 }
 const seen=new Set()
 for(const e of streets){
  const from=[e.x,e.z],to=[e.x+e.dx,e.z+e.dz],l=hypot(e.dx,e.dz)
  // The edge of the town is drawn in both surveys. The one of the village stays.
  const same=p=>nearOld(p).some(s=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1];return along(p,s).d<6&&abs(dx*e.dx+dz*e.dz)>.9*l*hypot(dx,dz)})
  if(same(from)&&same(to)&&same([e.x+e.dx/2,e.z+e.dz/2]))continue
  const a=spot(from),b=spot(to),k=[a,b].map(String).sort().join('/')
  if(a===b||seen.has(k))continue
  seen.add(k);fresh.push({a,b,width:2*e.r})
 }
 const cut=(s,at)=>{if(cuts.has(s))cuts.get(s).push(at);else cuts.set(s,[at])}
 const nearFresh=squares(fresh),ends=new Map()
 for(const s of fresh)for(const p of [s.a,s.b])ends.set(p,(ends.get(p)||0)+1)
 const joints=[]
 for(const [p,n] of ends){
  let met=false
  for(const s of nearFresh(p))if(s.a!==p&&s.b!==p&&along(p,s).d<1){cut(s,p);met=true}
  // A street that ends beside a road of the village runs into it.
  if(n>1||met)continue
  let best=null
  for(const s of nearOld(p)){const q=along(p,s);if(q.d<12&&(!best||q.d<best.q.d))best={s,q}}
  if(!best)continue
  const {s,q}=best,at=hypot(q.at[0]-s.a[0],q.at[1]-s.a[1])<1?s.a:hypot(q.at[0]-s.b[0],q.at[1]-s.b[1])<1?s.b:q.at
  if(at===q.at)cut(s,at)
  // Closer than a step the two points become one.
  if(hypot(at[0]-p[0],at[1]-p[1])>.15)joints.push([5.6,[p,at]])
  else{p[0]=at[0];p[1]=at[1]}
 }
 const out=[]
 for(const s of [...old,...fresh]){
  const far=p=>hypot(p[0]-s.a[0],p[1]-s.a[1]),line=[s.a,...(cuts.get(s)||[]).sort((p,q)=>far(p)-far(q)),s.b]
  for(let i=1;i<line.length;i++)if(line[i]!==line[i-1])out.push([s.width,[line[i-1],line[i]]])
 }
 return [...out,...joints]
}
