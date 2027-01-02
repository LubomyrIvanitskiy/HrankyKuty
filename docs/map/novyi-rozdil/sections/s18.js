// Places nobody has filmed, as the people of the town remember them.
import {own,box,shade,willow} from '../props.js?v=sv25'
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
// The banks of both lakes are faced with concrete slabs all the way round, as a resident says. The line of the water is that
// of lakes.json. The size of the slabs and how far up they reach is a guess.
export const shores=[
 {y:272.5,ring:[[-1606.7,-49.9],[-1617.1,-29.4],[-1628.6,-10],[-1650.1,12.9],[-1734.7,86.1],[-1757.8,115.6],[-1764.9,128.7],[-1765.3,143.1],[-1763.8,160.9],[-1756.6,165.2],[-1750.2,163.6],[-1742.3,159.7],[-1711.3,126.4],[-1682.3,98.9],[-1607.5,62.9],[-1574.9,38.4],[-1551.9,12.5],[-1532.8,-31.7],[-1525.6,-39.9],[-1510.5,-47.6],[-1506.2,-51.9],[-1483.5,-163.5],[-1481.5,-180.5],[-1489.1,-201.9],[-1496.6,-205.3],[-1503,-205.3],[-1577.7,-175.9],[-1592,-155],[-1594.8,-136.7],[-1596.8,-99.5],[-1600,-69.3]]},
 {y:278,ring:[[-2158.5,667.8],[-2146.1,678.3],[-2119.5,691.8],[-2098.1,695.7],[-2087.7,692.2],[-2080.2,686],[-2074.6,666.2],[-2085.3,643.8],[-2114,629.4],[-2124.7,616.3],[-2117.5,595.3],[-2105.6,592.6],[-2103.6,580.6],[-2113.6,576.3],[-2100.4,559.7],[-2063.1,534.9],[-2042,508.9],[-2034.8,482.6],[-1994.3,443],[-1990.3,433.7],[-1993.9,420.9],[-2046,377.5],[-2055.1,374.8],[-2062.7,381.4],[-2112.8,457],[-2139.8,510.8],[-2153.3,546.1],[-2172.4,629.4],[-2170.8,643.8]]}
]
// How far from the water the rows of slabs meet, in metres: the first row goes down under it.
const rows=[-1,.55,2.1,3.6]
// One stretch of a bank between two corners. Grass shows in the open joints.
function bank({y,ring},i,t){
 if(t.detail)return
 const j=(i+1)%ring.length,lines=rows.map(d=>inset(ring,-d)).map(r=>[r[i],r[j]]),L=hypot(ring[j][0]-ring[i][0],ring[j][1]-ring[i][1]),n=max(1,Math.round(L/2))
 const P=(row,k,lift)=>{const [a,b]=lines[row],x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;return [x,max(t.ground(x,z)+.14,y-.07+.26*row)+lift,z]}
 const between=(p,q,k)=>p.map((v,m)=>v+(q[m]-v)*k)
 for(let k=0;k<n;k++)for(let r=0;r<3;r++){
  const h=(i*7+k*5+r*3)%11,sunk=h===4?-.05:0,a=k/n,b=(k+1-.03)/n,tone=.88+.17*((i*5+k*3+r*7)%6)/5
  const A=P(r,a,sunk),B=P(r,b,sunk),C=P(r+1,b,0),D=P(r+1,a,0),c=between(B,C,.97),d=between(A,D,.97)
  if(r){t.quad(A,B,c,d,shade(h===7?0x85857a:0x9a9a92,tone),1,1);continue}
  // Wet and green at the line of the water.
  const m=between(A,D,.62),o=between(B,C,.62);t.quad(A,B,o,m,shade(0x646955,tone),1,1);t.quad(m,o,c,d,shade(0x86877c,tone),1,1)
 }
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
  ...shores.flatMap(o=>o.ring.map((p,i)=>{const q=o.ring[(i+1)%o.ring.length];return {at:[(p[0]+q[0])/2,(p[1]+q[1])/2],draw(t){bank(o,i,t)}}})),
  {at:middle,draw:bridge}
 ]
}
