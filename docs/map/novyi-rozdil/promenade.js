// Estimated verge planting for the school walk. All geometry uses local metres.
import {widths,roadIndex} from './clearance.js'
import {near} from './sections.js?v=sv18'
import {tree} from './props.js?v=sv18'
const {min,max,hypot,sin,cos,abs}=Math
export const route=[[-2456,277],[-2539,344],[-2597,277],[-2782,435],[-2821,390],[-2855,418],[-2839,560],[-2788,539]]
function nearest(x,z,[a,b],[c,d]){
 const u=c-a,v=d-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return [a+t*u,b+t*v]
}
export function local(x,z,r=36){
 return near(x,z,r)||surveyed(x,z,r)
}
// The first surveyed walk also gets an estimated avenue. Sections list their own trees.
function surveyed(x,z,r){
 if(x< -2855-r||x> -2456+r||z<277-r||z>560+r)return false
 for(let i=1;i<route.length;i++){
  const [a,b]=nearest(x,z,route[i-1],route[i])
  if((x-a)**2+(z-b)**2<r*r)return true
 }
 return false
}
export const walking=c=>['path','footway','pedestrian','cycleway','steps'].includes(c)
export function landscape(rows,inside,roadAt,box){
 const roads=[],lots=[],trees=[],extra=[]
 for(const row of rows){
  const [kind,c,,,p]=row
  if(!p.some(([x,z])=>local(x,z,115)))continue
  if(kind==='r')roads.push(row)
  if(['b','parking','p','pitch','lake','playground'].includes(kind))lots.push(p)
  if(kind==='yard'){
   const [[x,z]]=p
   lots.push([[-6,-4],[6,-4],[6,4],[-6,4]].map(([a,b])=>[x+.76*a+.65*b,z-.65*a+.76*b]))
  }
 }
 const bounds=lots.map(p=>{
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
  return [min(...xs),min(...zs),max(...xs),max(...zs)]
 })
 function occupied(x,z,r){
  return lots.some((p,j)=>{
   const [l,b,u,v]=bounds[j]
   if(x+r<l||x-r>u||z+r<b||z-r>v)return false
   return inside(p,x,z)||p.some((a,i)=>{
   const [u,v]=nearest(x,z,a,p[(i+1)%p.length])
   return (u-x)**2+(v-z)**2<r*r
   })
  })
 }
 const motors=roads.filter(q=>!walking(q[1]))
 const drive=roadIndex(motors)
 // Connect the open edge of the play court to the nearest vehicle street.
 const yard=rows.find(q=>q[0]==='yard')
 if(yard){
  const [[x,z]]=yard[4]
  let best=28,link
  for(const [,c,,,p] of motors){
   const [u,v]=nearest(x,z,...p),len=hypot(u-x,v-z),w=(widths[c]||4)/2
   if(len>=best||len<w+5||(.65*(u-x)+.76*(v-z))/len>0.48)continue
   const dx=(u-x)/len,dz=(v-z)/len
   const start=min(6/abs(.76*dx-.65*dz),4/abs(.65*dx+.76*dz))
   let ok=true
   for(let i=start+1;i<len-w;i+=.5)if(occupied(x+i*dx,z+i*dz,.78)){ok=false;break}
   if(ok){best=len;link=['r','footway',0,0,[[x+start*dx,z+start*dz],[u-w*dx,v-w*dz]]]}
  }
  if(link){roads.push(link);extra.push(link)}
 }
 const path=roadIndex(roads.filter(q=>walking(q[1])))
 function plant(x,z,h,r){
  if(x<box[0]+r||x>box[2]-r||z<box[1]+r||z>box[3]-r||
     roadAt(x,z,r+.3)||drive(x,z,r+2.5)||path(x,z,r+.3)||occupied(x,z,r+.7)||
     trees.some(([a,b,k])=>hypot(x-a,z-b)<k+r+1.2))return
  trees.push([x,z,r]);extra.push(['avenue','',h,r,[[x,z]]])
 }
 if(yard){
  const [[x,z]]=yard[4]
  for(const [u,v,h] of [[-8,7,12],[-2,8,10],[6,8,13],[10,1,11],[-10,-2,9]])
   plant(x+.76*u+.65*v,z-.65*u+.76*v,h,2.65)
 }
 for(const [,c,,,[a,b]] of motors){
  const l=hypot(b[0]-a[0],b[1]-a[1]),w=(widths[c]||4)/2
  if(l<8||w<1.75||c==='rail')continue
  const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
  for(const s of [-1,1])for(let t=4+(s+1)*2;t<l-1;t+=13){
   const u=a[0]+dx*t,v=a[1]+dz*t
   if(!surveyed(u,v,7)||near(u,v,12))continue
   const f=sin(u*3+v),d=s*(w+6.2+f*.5)
   plant(u-dz*d,v+dx*d,10+2.7*f,2.35+.4*f)
  }
 }
 return {extra,drive,path,occupied}
}
// Leafless tree of the surveyed streets. Its crown shape follows from size and position.
export function deciduous(o,h,r,ground,tri,detail,more,thing){
 tree({ground,tri,detail,thing},o,{h,r,...more})
}
