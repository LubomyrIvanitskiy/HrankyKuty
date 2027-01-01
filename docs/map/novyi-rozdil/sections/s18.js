// Places nobody has filmed, as the people of the town remember them.
import {own,box,shade,willow} from '../props.js?v=sv15'
const {hypot,max,min}=Math
// Islands in the two lakes: raised, faced with concrete slabs, with many weeping willows. Their outlines are those of
// lakes.json, the land on them is raised by isles() of water.js. How many willows there are and how tall is a guess.
// y: the water, in metres above the sea.
const isles=[
 {y:272.5,ring:[[-1562.2,-94.5],[-1560.2,-105],[-1551.5,-105.7],[-1546.3,-99.2],[-1545.5,-93],[-1547.1,-91.4],[-1551.9,-90.6],[-1556.3,-87.9],[-1561,-91.4]],
  willows:[[-1550,-98,8.5,3.9],[-1557,-92,9.5,4.3],[-1559.1,-99.5,8,3.8],[-1552,-92.9,9,4.2],[-1552.5,-103.1,8,3.8],[-1555.5,-96.1,11,4.8],[-1559.9,-95.3,7.5,3.5],[-1557.1,-103.1,9,4.2],[-1548,-94.1,7,3.4]]},
 {y:278,ring:[[-2080.6,507],[-2092.9,514.7],[-2103.2,500.8],[-2085.7,483.7],[-2077.8,489.1]],
  willows:[[-2080.3,490.6,8,3.8],[-2084.5,494.6,9.5,4.3],[-2087.8,502.8,11,4.8],[-2082.2,503.4,8.5,3.9],[-2092.3,511.4,9,4.2],[-2088.8,491,8,3.8],[-2098.5,502.8,7.5,3.5],[-2092.7,501.1,10,4.5],[-2089.7,496.8,9,4.2],[-2087.9,508.8,8,3.8],[-2094.5,506.4,9.5,4.3],[-2085.2,486.8,7.5,3.5],[-2096.9,497.8,8.5,3.9]]}
]
// The ring moved inwards by d metres. area>0: it runs counter-clockwise.
function inset(ring,d){
 const n=ring.length,s=Math.sign(ring.reduce((a,p,i)=>{const q=ring[(i+1)%n];return a+p[0]*q[1]-q[0]*p[1]},0))
 const side=(p,q)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);return [-s*(q[1]-p[1])/l,s*(q[0]-p[0])/l]}
 return ring.map((p,i)=>{
  const a=side(ring[(i+n-1)%n],p),b=side(p,ring[(i+1)%n]),k=d/max(.4,1+a[0]*b[0]+a[1]*b[1])
  return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]
 })
}
function slabs({y,ring},t){
 if(t.detail)return
 const out=inset(ring,-.5),top=inset(ring,1.5),low=y-.44,high=y+1.2
 ring.forEach((p,i)=>{
  const j=(i+1)%ring.length,q=ring[j],n=max(1,Math.round(hypot(q[0]-p[0],q[1]-p[1])/2))
  const mix=(a,b,k,h)=>[a[0]+(b[0]-a[0])*k,h,a[1]+(b[1]-a[1])*k]
  for(let k=0;k<n;k++){
   // A slab, and the dark joint after it.
   const gap=.05/max(1,hypot(q[0]-p[0],q[1]-p[1])/n),a=k/n,b=(k+1-gap)/n,c=(k+1)/n,tone=.9+.16*((i*7+k*5)%4)/3
   const face=(a,b,color)=>t.quad(mix(out[i],out[j],a,low),mix(out[i],out[j],b,low),mix(top[i],top[j],b,high),mix(top[i],top[j],a,high),color,1,1)
   face(a,b,shade(0x9a9a92,tone));face(b,c,0x5b5c56)
   // Wet and overgrown at the water.
   const wet=(h,s)=>[0,1].map(e=>{const o=mix(out[i],out[j],e?b:a,low),u=mix(top[i],top[j],e?b:a,high);return o.map((v,m)=>v+(u[m]-v)*h+(m===1?s:0))})
   const [u,v]=wet(.2,.012),[w,x]=wet(.4,.012);t.quad(u,v,x,w,0x6f7361,1,1)
  }
 })
}
// The wooden footbridge to the island nearer to Malekhiv, from its south-western shore. The map data has its line.
const from=[-2119.5,467.5],to=[-2094.3,495.2],middle=[-2107.9,480.2]
function bridge(t){
 if(!(t=own(t,'thing',middle,{species:'footbridge',height:5})))return
 const L=hypot(to[0]-from[0],to[1]-from[1]),u=(to[0]-from[0])/L,v=(to[1]-from[1])/L,y=isles[1].y
 const deck=s=>y+min(1.38,.5+.16*s)-.05*max(0,s-L+1),at=(s,w,h)=>[from[0]+u*s-v*w,deck(s)+h,from[1]+v*s+u*w]
 // A beam between two places: seen from above, from below and from both sides.
 const beam=(a,b,w,wide,lo,hi,color)=>{
  const p=(s,e,h)=>at(s,w+e*wide/2,h)
  t.quad(p(a,-1,hi),p(b,-1,hi),p(b,1,hi),p(a,1,hi),color,1,1);t.quad(p(a,-1,lo),p(a,1,lo),p(b,1,lo),p(b,-1,lo),color,1,.6)
  for(const e of [-1,1])t.quad(p(a,e,lo),p(b,e,lo),p(b,e,hi),p(a,e,hi),color,1,e<0?.8:.9)
 }
 const posts=Math.round(L/2.5),wood=0x7d6a52
 if(!t.detail){
  for(let k=0;k<posts;k++){
   const a=L*k/posts,b=L*(k+1)/posts
   for(const e of [-1,1]){beam(a,b,e*.6,.14,-.24,-.05,0x5f5140);for(const h of [.5,.95])beam(a,b,e*.84,.05,h,h+.12,wood)}
   beam(a,b,0,1.7,-.05,0,wood)
  }
  for(let k=0;k<=posts;k++)for(const e of [-1,1]){
   const p=at(L*k/posts,e*.84,0),g=t.ground(p[0],p[2])
   box(t,[p[0],p[2]],[u,v],.12,.12,-.3,p[1]-g+1.12,0x6a5944)
  }
  return
 }
 // Near by the deck shows its boards.
 for(let s=.1,i=0;s<L-.1;s+=.2,i++)beam(s-.085,s+.085,0,1.74,0,.022,shade(0x8a765c,.86+.07*((i*5)%4)))
}
export default {
 id:'s18',
 bridges:[[from,to]],
 props:[
  ...isles.map(o=>({at:o.ring[0],draw(t){slabs(o,t);for(const [x,z,h,r] of o.willows)willow(t,[x,z],h,r)}})),
  {at:middle,draw:bridge}
 ]
}
