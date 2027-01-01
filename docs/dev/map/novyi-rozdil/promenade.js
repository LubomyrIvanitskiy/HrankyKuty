// Estimated verge planting for the school walk. All geometry uses local metres.
import {widths,roadIndex} from './clearance.js'
import {near} from './sections.js?v=sv1'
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
   if(!surveyed(u,v,7))continue
   const f=sin(u*3+v),d=s*(w+6.2+f*.5)
   plant(u-dz*d,v+dx*d,10+2.7*f,2.35+.4*f)
  }
 }
 return {extra,drive,path,occupied}
}
// Tapered limbs with separate forks and short lateral shoots, as in the winter survey.
export function deciduous([x,z],h,r,ground,tri,detail){
 const y=ground(x,z),seed=x*7+z*11,bark=0x54493f
 const pt=(a,d,k)=>[x+r*d*cos(a)+.28*k*sin(seed),y+h*k,z+r*d*sin(a)+.34*k*cos(seed)]
 function limb(a,b,w,v,n=3){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz),m=hypot(dx,dz)||1
  const u=dx||dz?[dz/m,0,-dx/m]:[1,0,0],t=dx||dz?[-dx*dy/(l*m),m/l,-dz*dy/(l*m)]:[0,0,1]
  const ring=(p,i,s)=>p.map((q,j)=>q+s*(u[j]*cos(i*6.283185/n)+t[j]*sin(i*6.283185/n)))
  for(let i=0;i<n;i++){
   const A=ring(a,i,w),B=ring(a,i+1,w),C=ring(b,i,v),D=ring(b,i+1,v)
   const light=.76+.19*sin(i*6.283185/n)
   tri(A,B,C,bark,1,light);if(v)tri(C,B,D,bark,1,light)
  }
 }
 const fork=.24+.07*sin(seed)
 if(!detail){
  limb(pt(seed,0,-.03),pt(seed,.055,fork),h*.021,h*.014,7)
  limb(pt(seed,.055,fork),pt(seed,.14,.74),h*.014,.045,5)
 }
 for(let j=0;j<8;j++){
  const a=seed+j*2.4,k=j/8,d=.86-.41*k+.09*sin(a*4),top=.74+.27*k+.06*cos(a)
  const root=pt(seed,.055+.085*k,fork+(.74-fork)*k),mid=pt(a,d*.51,top-.24),tip=pt(a+.17,d*.86,top-.09)
  if(!detail){
   limb(root,mid,.092-.047*k,.048,4);limb(mid,tip,.051,.026);limb(tip,pt(a,d,top),.028,0)
  }else for(const s of [-1,1]){
   const end=pt(a+.46*s,d*.94,top-.04+.034*s)
   limb(mid,end,.039,.014)
   for(let i=-1;i<=1;i++)limb(end,pt(a+.46*s+i*.23,d*(1+.08*i),top+.06+.03*sin(i+a)),.016,0)
   limb(tip,pt(a+.17+s*.32,d*1.1,top+.02),.022,0)
  }
 }
}
