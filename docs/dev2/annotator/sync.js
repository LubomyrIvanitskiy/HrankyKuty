// Time in seconds. s is the fraction of the total route length, not a vertex index.
export function pathInfo(points){
 let length=0
 const ds=points.map(([x,z],i)=>length+=i?Math.hypot(x-points[i-1][0],z-points[i-1][1]):0)
 const fractions=ds.map(d=>d/(length||1))
 function at(s){
  if(points.length<2)return points[0]?.slice(0,2)||[0,0]
  let i=1
  while(i<points.length-1&&fractions[i]<s)i++
  const k=Math.min(1,Math.max(0,(s-fractions[i-1])/(fractions[i]-fractions[i-1]||1)))
  return [0,1].map(j=>points[i-1][j]*(1-k)+points[i][j]*k)
 }
 function car(s){
  const [x,z]=at(s),d=Math.min(.02,4/(length||1)),a=at(s-d),b=at(s+d)
  return [x,z,Math.atan2(b[0]-a[0],b[1]-a[1])]
 }
 function closest([x,z],guess){
  let best=Infinity,answer=0
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b
   const f=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const s=fractions[i-1]+f*(fractions[i]-fractions[i-1])
   const distance=Math.hypot(x-a-f*dx,z-b-f*dz)+Math.abs(guess-s)*3
   if(distance<best){best=distance;answer=s}
  }
  return answer
 }
 return {length,fractions,car,at,closest}
}
export function progress(marks,t,duration){
 let a=[0,0]
 for(const b of marks){
  if(t<b[0])return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])
  a=b
 }
 return a[1]+(1-a[1])*Math.min(1,Math.max(0,(t-a[0])/(duration-a[0]||1)))
}
export function place(marks,t,s){
 const next=marks.filter(([v])=>Math.abs(v-t)>.025)
 next.push([t,s]);next.sort((a,b)=>a[0]-b[0])
 if(next.some((r,i)=>i&&r[1]<next[i-1][1]))return null
 return next
}
export function camera(keys,t){
 let l=0,r=keys.length
 while(l<r){const m=(l+r)>>1;if(keys[m][0]<=t)l=m+1;else r=m}
 const a=keys[l-1],b=keys[l]
 if(!a)return [0,0]
 if(!b||b[0]-a[0]>.35)return a.slice(1)
 const k=(t-a[0])/(b[0]-a[0])
 return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]
}
export function writeKey(keys,t,yaw,pitch){
 const row=[t,+yaw.toFixed(5),+pitch.toFixed(5)]
 let i=keys.length
 while(i&&keys[i-1][0]>=t)i--
 if(keys[i]?.[0]===t)keys[i]=row
 else keys.splice(i,0,row)
}
// Manual poses are absolute. Interpolate their corrections to the route, not
// a straight line between landmarks (that would cut through buildings).
export function shotPose(route,marks,shots,t,duration){
 const base=v=>route.car(progress(marks,v,duration))
 const [x,z,yaw]=base(t)
 let a=null,b=null
 for(const shot of shots){if(shot[0]<=t)a=shot;else{b=shot;break}}
 function adjust(row){
  if(!row)return [0,0,0,0]
  const [u,v,h]=base(row[0])
  return [row[1]-u,row[2]-v,row[3]-h,row[4]]
 }
 const l=adjust(a),r=adjust(b)
 const start=a?.[0]??Math.max(0,(b?.[0]??0)-3),end=b?.[0]??Math.min(duration,start+3)
 const k=Math.max(0,Math.min(1,(t-start)/(end-start||1)))
 const mix=i=>l[i]*(1-k)+r[i]*k,d=r[2]-l[2]
 return [x+mix(0),z+mix(1),yaw+l[2]+Math.atan2(Math.sin(d),Math.cos(d))*k,mix(3)]
}

// Keep anchors on surviving segments at the same physical location.
// Interpolate the two adjoining segments onto their replacement in path order.
export function withoutPoint(points,marks,index){
 if(!Number.isInteger(index)||index<0||index>=points.length)throw Error('Вибери точку.')
 const next=points.filter((_,i)=>i!==index)
 const before=pathInfo(points),after=pathInfo(next)
 const pivot=before.fractions[index]
 const l=before.fractions[index-1]??0,r=before.fractions[index+1]??1
 const a=after.fractions[index-1]??0,b=after.fractions[index]??1
 const clamp=x=>Math.min(1,Math.max(0,x))
 const mapped=[]
 for(const [t,s] of marks){
  if(Math.abs(s-pivot)<1e-9||!index&&s<r||index===points.length-1&&s>l)continue
  const position=s<l?s*before.length/(after.length||1):s>r?1-(1-s)*before.length/(after.length||1):a+(b-a)*(s-l)/(r-l||1)
  mapped.push([t,after.length?Math.max(mapped.at(-1)?.[1]||0,clamp(position)):0])
 }
 return {points:next,marks:mapped}
}

// Map time anchors by segment and relative distance, even when the route crosses itself.
export function editVertex(points,marks,index,action,position){
 if(!points[index]||!['move','before','after'].includes(action))throw Error('Вибери точку.')
 const insert=action!=='move',at=index+Number(action==='after')
 if(insert&&points.length>=12000)throw Error('Досягнуто межі точок.')
 const [x,z]=position.slice(0,2).map(v=>Number(v.toFixed(2)))
 if(![x,z].every(v=>Number.isFinite(v)&&Math.abs(v)<=20000))throw Error('Вибери місце на карті.')
 const next=points.slice()
 next.splice(at,insert?0:1,[x,z,insert?null:points[index][2]])
 for(const p of [next[at-1],next[at+1]]){
  if(p&&Math.hypot(x-p[0],z-p[1])<.01)throw Error('Тут уже є сусідня точка. Вибери інше місце.')
 }
 const old=pathInfo(points).fractions,fresh=pathInfo(next).fractions
 const mapped=i=>fresh[i+Number(insert&&i>=at)]
 let right=1
 const adjusted=marks.map(([t,s])=>{
  if(old.length===1)return [t,mapped(0)]
  while(right<old.length-1&&old[right]<s)right++
  const left=right-1
  if(Math.abs(s-old[right])<1e-10)return [t,mapped(right)]
  if(Math.abs(s-old[left])<1e-10)return [t,mapped(left)]
  const k=Math.max(0,Math.min(1,(s-old[left])/(old[right]-old[left]||1)))
  return [t,mapped(left)+(mapped(right)-mapped(left))*k]
 })
 return {points:next,marks:adjusted,index:at}
}
