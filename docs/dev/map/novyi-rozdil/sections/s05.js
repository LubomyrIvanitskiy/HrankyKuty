// Survey drive 262-344 s: past the front of school 2, left down the courtyard lane,
// right along the service lane behind the avenue houses, left to the avenue.
// Seconds used: 262-268 (houses by the school), 270-296 (school yard, fence, barrier),
// 296-314 (courtyard), 314-337 (service lane), 338-342 (kiosk, white wall).
// Estimated: storey 2.8 m, fence heights, the exact places of trees, poles and the
// brick hut (absent from the map). Elevations facing away from the route were not
// filmed and continue the visible pattern.
import {block} from '../block.js?v=sv1'
import {box,tube,fence,pole,wires,bins,thuja,sign} from '../props.js?v=sv1'
const {hypot,max}=Math
// Position along a leg of the route: s metres from its start, r metres to the right.
const leg=([a,b],[c,d])=>{
 const l=hypot(c-a,d-b),x=(c-a)/l,z=(d-b)/l
 const f=(s,r=0)=>[a+x*s+z*r,b+z*s-x*r]
 f.dir=[x,z];f.right=[z,-x];f.back=[-x,-z];f.left=[-z,x]
 return f
}
const route=[[-2121,190],[-2215,245],[-2265,183],[-2337,233],[-2361,201]]
const [A,C,D,E]=route.slice(1).map((p,i)=>leg(route[i],p))
const white=0xd9dad6,grey=0xaba491,brick=0xa08d72
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// Hipped roof over a four-cornered outline, with eaves.
function hip(t,p,h,{rise=2.4,over=.7,color=0x55534f,inset=6,chimneys=0}={}){
 if(t.detail)return
 const y=top(t,p)+h,q=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])?p:[p[1],p[2],p[3],p[0]]
 const c=[0,1].map(k=>q.reduce((s,v)=>s+v[k]/4,0)),L=hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),W=hypot(q[2][0]-q[1][0],q[2][1]-q[1][1])
 const d=[(q[1][0]-q[0][0])/L,(q[1][1]-q[0][1])/L],n=[(q[2][0]-q[1][0])/W,(q[2][1]-q[1][1])/W]
 const at=(a,b,k)=>[c[0]+d[0]*a+n[0]*b,y+k,c[1]+d[1]*a+n[1]*b],l=L/2+over,w=W/2+over,r=L/2-inset
 t.quad(at(-l,-w,0),at(l,-w,0),at(r,0,rise),at(-r,0,rise),color,1,.95)
 t.quad(at(l,w,0),at(-l,w,0),at(-r,0,rise),at(r,0,rise),color,1,.85)
 t.tri(at(l,-w,0),at(l,w,0),at(r,0,rise),color,1,.78);t.tri(at(-l,w,0),at(-l,-w,0),at(-r,0,rise),color,1,.9)
 t.quad(at(-l,-w,-.02),at(l,-w,-.02),at(l,w,-.02),at(-l,w,-.02),0x3f3e3b,1,.7)
 for(let i=0;i<chimneys;i++){const o=at((i+.5)/chimneys*L*.8-L*.4,1.6,0);box({...t,ground:()=>y},[o[0],o[2]],n,2.6,.7,rise*.4,rise+1.4,0xa7a297)}
}
const house=(spec,roof)=>(p,t)=>{block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail);if(roof)hip(t,p,spec.floors*2.8+(spec.plinth??.8)+.2,roof)}
// Panel lying on a wall of a building, from a to b in plan, h0..h1 above the building base.
function patch(t,p,a,b,h0,h1,color,out=.06){
 const y=top(t,p),l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*out,-(b[0]-a[0])/l*out],g=([x,z],h)=>[x+n[0],y+h,z+n[1]]
 t.quad(g(a,h0),g(b,h0),g(b,h1),g(a,h1),color,1,.92)
}
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
// Leafless shrubs: fans of bare twigs instead of a clipped hedge.
function hedge(t,pts,{h=1,w=1,color=0x5d5040}={}){
 if(t.detail)return
 const R=i=>{const v=Math.sin(i*127.1+pts[0][0])*43758.5;return v-Math.floor(v)}
 let k=0
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L]
  for(let j=0;j<L*20;j++,k+=7){
   const q=mix(a,b,R(k)),o=(R(k+1)-.5)*w,x=q[0]-u[1]*o,z=q[1]+u[0]*o,y=t.ground(x,z),H=h*(.5+.65*R(k+2)),g=(R(k+3)-.5)*.9*h,e=(R(k+4)-.5)*.9*h,c=.006+.008*R(k+5),d=R(k+6)*3
   t.tri([x-c*2*Math.cos(d),y-.1,z-c*2*Math.sin(d)],[x+c*2*Math.cos(d),y-.1,z+c*2*Math.sin(d)],[x+g,y+H,z+e],color,1,.7+.5*R(k+5))
   t.tri([x+g*.3,y+H*.3,z+e*.3],[x+g*.35,y+H*.42,z+e*.35],[x-e*.8,y+H*.9,z+g*.8],color,1,.65+.5*R(k+4))
  }
 }
}
// Welded picket fence of the school: pairs of bars joined by a hoop under the top rail.
function pickets(t,pts,{h=1.7,color=0xb9bdc4}={}){
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/2.6)),d=[b[0]-a[0],b[1]-a[1]]
  const strip=(u,v,h0,h1,c=1)=>{const p=mix(a,b,u/L),q=mix(a,b,v/L),y=t.ground(...p),Y=t.ground(...q);t.quad([p[0],y+h0,p[1]],[q[0],Y+h0,q[1]],[q[0],Y+h1,q[1]],[p[0],y+h1,p[1]],color,1,c)}
  if(!t.detail){for(let j=0;j<=n;j++)box(t,mix(a,b,j/n),d,.08,.08,-.2,h+.06,color);for(let j=0;j<n;j++){strip(j*L/n,(j+1)*L/n,h-.06,h);strip(j*L/n,(j+1)*L/n,.12,.17)};continue}
  for(let j=0,m=Math.round(L/.32);j<m;j++){const u=(j+.5)*L/m;strip(u-.09,u-.06,.15,h-.25);strip(u+.06,u+.09,.15,h-.25);strip(u-.09,u+.09,h-.28,h-.25);strip(u-.015,u+.015,h-.25,h-.05)}
 }
}
// Plastered wall with pillars, caps and the inverted triangle relief.
function wall(t,pts,color,relief,cap){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/3.6)),d=[b[0]-a[0],b[1]-a[1]]
  for(let j=0;j<=n;j++){const o=mix(a,b,j/n);box(t,o,d,.5,.5,-.3,2,color);box(t,o,d,.62,.62,2,2.12,cap)}
  for(let j=0;j<n;j++){
   const o=mix(a,b,(j+.5)/n);box(t,o,d,L/n,.24,-.4,1.65,color);box(t,o,d,L/n,.36,1.65,1.75,cap)
   const y=t.ground(...o),u=[d[0]/L,d[1]/L]
   for(const s of [-.14,.14]){const q=(k,h)=>[o[0]+u[0]*k-u[1]*s,y+h,o[1]+u[1]*k+u[0]*s];t.tri(q(-.7,1.6),q(.7,1.6),q(0,1),relief,1,.9)}
  }
 }
}
// Cream and taupe trade building with a low pitched roof and a dark lean-to on the lane.
function trade(p,t){
 const y=top(t,p),[s1,s0,n0,n1]=p,g=([x,z],h)=>[x,y+h,z],cream=0xd6d0b6,taupe=0xa79d94,H=6.6
 // p: east corner, south corner, west corner, north corner
 const out=(a,b,k,d)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),o=mix(a,b,k);return [o[0]-(b[1]-a[1])/l*d,o[1]+(b[0]-a[0])/l*d]}
 const sides=[[s1,s0,[taupe,cream,taupe]],[s0,n0,[cream,taupe,cream,taupe,cream,taupe,cream]],[n0,n1,[taupe,cream,taupe]],[n1,s1,[taupe,cream,taupe,cream,taupe,cream,taupe]]]
 if(!t.detail){
  for(const [a,b,c] of sides)c.forEach((v,i)=>{const q=mix(a,b,i/c.length),r=mix(a,b,(i+1)/c.length);t.quad(g(q,-1.5),g(r,-1.5),g(r,H),g(q,H),v,1,.94)})
  const r0=mix(s1,s0,.5),r1=mix(n1,n0,.5),R=H+1.3
  t.tri(g(s1,H),g(s0,H),g(r0,R),taupe,1,.94);t.tri(g(n0,H),g(n1,H),g(r1,R),taupe,1,.9)
  for(const [a,b,q,r] of [[s1,n1,r0,r1],[n0,s0,r1,r0]]){
   const m=mix(q,a,1.16),n=mix(r,b,1.16);t.quad(g(m,H-.2),g(n,H-.2),g(r,R+.06),g(q,R+.06),0x3b3a3a,1,.95)
   t.quad(g(m,H-.45),g(n,H-.45),g(n,H-.18),g(m,H-.18),0x2e2d2d)
  }
  // Lean-to on the north-east side: 2.6 m deep, 3.2 to 2.5 m high.
  const a=out(n1,s1,.16,-.0),b=out(n1,s1,1,0),sg=Math.sign((C(0)[0]-a[0]))||1,q=(k,d)=>{const o=out(n1,s1,k,d);return o}
  const dn=hypot(q(.5,2.6)[0]-D(64)[0],q(.5,2.6)[1]-D(64)[1])<hypot(q(.5,-2.6)[0]-D(64)[0],q(.5,-2.6)[1]-D(64)[1])?2.6:-2.6,c=q(.16,dn),d=q(1,dn)
  t.quad(g(c,-1.5),g(d,-1.5),g(d,2.6),g(c,2.6),0x3d3f43);t.quad(g(a,3.3),g(b,3.3),g(d,2.6),g(c,2.6),0x4a4b4d)
  for(const [u,v] of [[a,c],[b,d]])t.quad(g(u,-1.5),g(v,-1.5),g(v,2.6),g(u,3.3),0x3d3f43,1,.85)
  return
 }
 const win=(a,b,k,w,h,K,fl=1)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),e=w/2/l;for(const [m,o,c] of [[0,.05,0xe9e7df],[.06,.08,0x3f474c]]){
  const s=out(a,b,k-e+m/l,o*fl),f=out(a,b,k+e-m/l,o*fl);t.quad(g(s,h+m),g(f,h+m),g(f,K-m),g(s,K-m),c)}}
 const fl=(a,b)=>{const m=mix(p[0],p[2],.5),q=out(a,b,.5,1),r=out(a,b,.5,-1);return hypot(q[0]-m[0],q[1]-m[1])>hypot(r[0]-m[0],r[1]-m[1])?1:-1}
 for(let i=0;i<9;i++)win(n1,s1,(i+.6)/9.2,.9,4.5,5.4,fl(n1,s1))
 const e=fl(n0,n1);win(n0,n1,.52,1.5,4.3,5.3,e);win(n0,n1,.5,1.5,1.3,2.3,e)
 const o=out(n0,n1,.2,.5*e);box({...t,ground:()=>y},o,[n1[0]-n0[0],n1[1]-n0[1]],2,1,2.6,2.7,0x6a6765)
}
const orange={floors:4,wall:0xa98f6e,base:0x8d857a,trim:0x6d6459,front:['.wwwwwwwwwww.','.gwwgwwwgwwg.'],back:'.wwwswwwswww.',end:['.w.w','.w.w'],balcony:[white,0xdfe0dc,0xcfd2d0],face:[-2250,215],roof:'hip'}
const north={face:[-2230,235]}
const buildings=[
 // Yellow brick house with plaster patches opposite the school.
 {at:[-2166,201],draw(p,t){
  const s={floors:4,wall:brick,base:0x8d877d,trim:0x77716a,frames:[0xf0f0ee],balcony:[white,0xc9cac8,0x8c8a83],face:A(30),
   front:['wwswwwwwswwwwwsww','gwswgwgwswbwgwswg','gwswbwgwswgwbwswg','gwswgwbwswgwgwswb'],back:'wwwwwwwwwwwwwwwww',end:'.w.w.'}
  block(s,p,t.ground,t.quad,t.tri,t.fill,t.detail)
  if(t.detail)return
  const e=p[2],f=p[3],n=p[1],y={...t,ground:()=>top(t,p)}
  patch(t,p,mix(e,f,.64),e,.05,3.2,0xd3d0cb,-.05);patch(t,p,mix(e,f,.64),e,.05,3.2,0xd3d0cb,.05)
  patch(t,p,e,n,.05,3.3,0xcfccc8,.045);patch(t,p,e,n,.05,3.3,0xcfccc8,-.045)
  // Two-storey enclosed bay at the eastern corner.
  const m=mix(e,n,.045);box(y,[m[0]+.52*.7,m[1]+.85*.7],[n[0]-e[0],n[1]-e[1]],3.8,1.5,-.5,3.3,0xcbc9c6);box(y,[m[0]+.52*.8,m[1]+.85*.8],[n[0]-e[0],n[1]-e[1]],4.1,1.7,3.3,6.1,0xc0c3c3);box(y,[m[0]+.52*.9,m[1]+.85*.9],[n[0]-e[0],n[1]-e[1]],4.4,2.1,6.1,6.22,0x4c4a48)
 }},
 // Red-brown brick house at the corner of the courtyard lane.
 {at:[-2219,182],draw(p,t){
  const s={floors:4,wall:0x8c7462,base:0x8f8579,trim:0x6c625a,balcony:[0xc9cbc9,white,0xa9aaa5],face:[-2200,215],front:['wwswwwwwwswwwwwsw'],back:'wwwwwwwwwwwwwwwww',end:'.w..w.'}
  s.front=['wwswwwwwswwwwwsww','bwswgwbwswgwgwswg','gwswbwgwswgwbwswb','bwswgwbwswbwgwswg'];s.back=['wwwwwwwwwwwwwwwww','gwwwgwbwwwgwgwwwg']
  block(s,p,t.ground,t.quad,t.tri,t.fill,t.detail)
  if(t.detail)return
  const a=p[0],b=p[1];for(const o of [-.045,.045]){patch(t,p,mix(b,a,0),mix(b,a,.5),9.2,12,0xc7cacb,o)}
  box({...t,ground:()=>top(t,p)},[a[0]*.86+b[0]*.14-.75,a[1]*.86+b[1]*.14+.48],[b[0]-a[0],b[1]-a[1]],2.6,1.6,-.5,3,0xa6a9a8)
 }},
 // Grey plastered house behind the picket fence.
 {at:[-2260,219],draw:house({floors:4,wall:0xb0a994,base:0xa39d90,trim:0x6b665d,roof:'hip',face:C(50),balcony:[0x9fa39f,white,0x5f4a4b,0x7b8070,0xc8c9c5],
  front:['wwswwwwwswww','gwswbwgbwswg','gwswgwbgwswb','bwswgwgbwswg'],back:'wwwwwwwwwwww',end:'.w.w.'},{rise:1.7,over:.9})},
 // Long grey house closing the courtyard lane.
 {at:[-2277,168],floors:4,wall:grey,base:0x9a9588,trim:0x77736a,face:D(10),seams:false,balcony:[white,0x86898a,0xc4c6c3,0x5f4a4b,white,0x8b9aa5],
  front:['wwswwwwwswwwwwsww','gwswbwbwswbwbwswg','bwswgwgwswbwgwswb','gwswgwbwswgwgwswg'],back:'wwwwwwwwwwwwwwwww',end:'.w..w.'},
 // Orange brick houses, end-on to the service lane.
 {at:[-2293,245],draw:house({...orange,face:D(45,30)},{chimneys:3,rise:2.6,over:.9})},
 {at:[-2325,272],draw:house({floors:4,wall:0xb9b9ae,base:0x9b9b95,trim:0x6f5a4b,roof:'hip',face:[-2300,255],front:'WwWWwWWwWWwW',back:'wgwswgwgwswg',end:'.n.',frames:[0xeeeeea,0xeeeeea,0x6f5b4d]},{rise:1.5,over:.35,color:0x62605c})},
 {at:[-2357,298],draw:house({floors:4,wall:0x9f9d93,base:0x84827b,trim:0x6f6d67,face:[-2335,285],front:'wwwwwwwwwww',back:'gwswggwswg',end:'.w.w.',roof:'hip'},{rise:2.8,over:.8,chimneys:2})},
 // House with a pale ground floor by the avenue; the near gable has one window column.
 
 
]
const bare=(f,...l)=>l.map(([s,r,h=11,w=2.6])=>[...f(s,r).map(v=>+v.toFixed(1)),h,w])
const trees=[
 ...bare(A,[24,9,7,2],[34,15],[46,16,13,3],[56,13,12],[62,22,13],[68,12,13,3],[74,20,12],[79,8,12],[30,26],[40,30,13],[50,27,14],[14,20,14],[20,28,13],[112,7.5,11]),
 ...bare(C,[9,7.5,12,3],[14,13,11],[21,6.6,12,3.2],[33,7.5,6,1.5],[39,8,5,1.5],[47,6.8,9,3],[56,6.3,5,1.4],[66,5.5,6,1.5],[65,-7,7,2.4],[69,-13,6,2]),
 ...bare(D,[18,8,7,2],[26,7,8,2.4],[36,8,8,2.4],[44,8,10,3],[54,12,7,2],[62,9,9,2.6],[72,10,5,1.4],[80,8,5,1.3],[97,14,15,2.4],[103,10,14,2.4],[112,8,14,2.8],[10,-7.5,7,2.2])
]
const prop=(at,draw)=>({at,draw})
const props=[
 // School yard: big evergreens, the old and the new picket fence, gate leaves.
 prop([-2180,262],t=>{
  for(const [x,z,h,r] of [[-2181,262,10,2.6],[-2177.5,266,9.5,2.4],[-2183,258.5,8,2],[-2169,277,9,2.3],[-2161,288,8.5,2.2],[-2150,270,10,2.4],[-2140,262,11,2.6]])thuja(t,[x,z],h,r,0x34422f)
  hedge(t,[[-2190,258],[-2186,264]],{h:.9,w:1,color:0x6a5243})
 }),
 prop(A(75,8),t=>{
  pickets(t,[A(6,17),A(30,17),A(52,15),A(70,11),A(79.5,5.2)],{h:1.7,color:0x85827a})
  // Gate leaf and the light grey fence up to the barrier.
  pickets(t,[A(80,5),A(84,5)],{h:1.9,color:0xb9bdc4});pickets(t,[A(88,4.6),A(100,4.6),A(109,7.2),A(113.5,8.6)],{h:1.75,color:0xb9bdc4})
 }),
 prop(A(113,4),t=>{
  // Red and white barrier across the yard drive.
  const a=A(117.5,1.6),b=A(114.5,8.2),y=t.ground(...a),P=(k,h)=>[a[0]+(b[0]-a[0])*k,y+h,a[1]+(b[1]-a[1])*k]
  if(t.detail)return
  for(let i=0;i<14;i++)tube(t,P(i/14,1.15),P((i+1)/14,1.15),.055,i%2?0xa93430:0xe6e4de,6)
  for(let i=0;i<5;i++)tube(t,P(i*.07,.1+i*.21),P((i+1)*.07,.1+(i+1)*.21),.045,i%2?0xa93430:0xe6e4de,5)
  for(const k of [0,1])box(t,mix(a,b,k),[1,0],.13,.13,-.2,1.2,0xb8453f)
 }),
 prop(A(46,3.6),t=>{
  pole(t,A(46,3.4),{h:9,color:0x6d675f,white:true});pole(t,A(84,3.3),{h:9,color:0x8b867c});pole(t,A(31,3.2),{h:7.5,color:0xa9aba9,arm:A.left})
  pole(t,A(8,3.6),{h:9,color:0x6d675f});wires(t,[A(8,3.6),A(46,3.4),A(84,3.3),C(36,-4.6)],{h:8.7,count:3})
  sign(t,A(22,3),A.back,{shape:'triangle',h:2.5,size:.9})
  for(const s of [44,53])for(let i=0;i<5;i++)if(!t.detail)box(t,A(s,2.9),A.dir,.16,.16,i*.2,i*.2+.2,i%2?0xb23a3c:0xe5e4e0)
  hedge(t,[A(16,-3.6),A(28,-3.6),A(40,-3.6)],{h:1,w:1.1,color:0x66564a})
 }),
 // Rusty picket fence along the right of the courtyard lane; open where a mapped drive crosses.
 prop(C(14,4),t=>{
  pickets(t,[C(4.5,3.9),C(13,3.9),C(20.5,3.9)],{h:1.7,color:0x6e665a})
 }),
 prop(C(40,-5),t=>{
  pole(t,C(36,-4.6),{h:9,color:0x4b443d});pole(t,C(85,0),{h:9,color:0x55504a});wires(t,[C(36,-4.6),C(85,0)],{h:8.7,count:4})
  sign(t,C(35,-3.4),C.dir,{shape:'triangle',h:2.6,size:.9})
  if(!t.detail){const o=C(35,-3.4),d=C.dir,r=C.right,y=t.ground(...o),P=(k,h)=>[o[0]+r[0]*k-d[0]*.03,y+h,o[1]+r[1]*k-d[1]*.03];t.tri(P(-.48,2.13),P(.48,2.13),P(0,3.08),0x565a5c)}
  hedge(t,[C(56,-6.8),C(62,-6.6)],{h:.9,w:1.4});hedge(t,[C(66,4.5),C(73,4.8)],{h:1.2,w:1.8,color:0x6b4f42});hedge(t,[C(34,8.5),C(50,8.5)],{h:.8,w:1,color:0x5b5648})
  // Green frame in the yard and the low roof over a cellar entrance by the long house.
  if(!t.detail){for(const r of [-6,-7.8])tube(t,[C(58,r)[0],t.ground(...C(58,r)),C(58,r)[1]],[C(58,r)[0],t.ground(...C(58,r))+2.3,C(58,r)[1]],.05,0x5f8a6c,6)
   box(t,C(58,-6.9),C.right,1.9,.1,2.22,2.32,0x8a8a4c);box(t,D(13,-8),D.dir,4.5,1.6,-.2,.9,0x9d998f);box(t,D(13,-8),D.dir,5,2,.9,1,0x4d4a47)}
 }),
 // Service lane: plaster wall with pillars, corrugated fence, then the white wall to the avenue.
 prop(D(50,-4),t=>{
  wall(t,[D(40.5,-10.5),D(40.5,-3.4),D(57,-3.4)],0xa3907e,0x6f665c,0x8c8074)
  fence(t,[D(57.4,-3.4),D(67,-3.4),D(76,-3.4)],{type:'solid',h:2.25,color:0x969a9a,base:.12,post:3})
 }),
 prop(D(78,-4),t=>{
  wall(t,[D(76.4,-3.4),D(82.8,-3.4),E(6,-3.3)],0xc9cac8,0xaeb0af,0xdcdcd8)
  fence(t,[E(6.5,-3.3),E(8,-3.3)],{h:2.1,color:0xb6bbc0,post:1.5});wall(t,[E(8.4,-3.3),E(29,-3.3)],0xc9cac8,0xaeb0af,0xdcdcd8)
 }),
 prop(D(30,5),t=>{
  hedge(t,[D(9,4.4),D(24,4.2),D(44,4.2)],{h:1.5,w:2.2,color:0x5a4d43});hedge(t,[D(52,4.2),D(70,4),D(82,4.2)],{h:.75,w:1.8,color:0x5a5240})
  pole(t,D(34,6),{h:9,color:0x5b554d});pole(t,D(66,5.5),{h:9,color:0x6a655d});pole(t,D(96,7.6),{h:9.5,color:0xb9b8b2})
  if(!t.detail){const o=D(94,9.2),e=D(96,7.6),y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[e[0],y+8,e[1]],.13,0xa5a39c,6)}
  wires(t,[C(85,0),D(34,6),D(66,5.5),D(96,7.6)],{h:8.6,count:3})
 }),
 // Brick transformer hut with lilac steel doors, not on the map.
 prop(D(83,17),t=>{
  const o=D(83,17),d=D.dir,r=D.right,at=(a,b)=>[o[0]+d[0]*a+r[0]*b,o[1]+d[1]*a+r[1]*b],y=t.ground(...o),P=(a,b,h)=>{const q=at(a,b);return [q[0],y+h,q[1]]}
  if(!t.detail){
   box(t,o,d,6.4,5.4,-.8,3.4,0x9b8068)
   for(const s of [-1,1]){t.quad(P(s*3.6,-3.1,3.3),P(s*3.6,3.1,3.3),P(0,3.1,4.5),P(0,-3.1,4.5),0x4c453f,1,.95);t.tri(P(-3.2,s*2.7,3.4),P(3.2,s*2.7,3.4),P(0,s*2.7,4.4),0x9b8068)}
   for(const b of [-1.1,1.1])box(t,at(b*.72,-2.72),d,1.5,.08,.1,2.6,0xa28a94)
  }else{for(const b of [-.8,.8])for(let i=0;i<4;i++)box(t,at(b,-2.78),d,1.1,.04,.5+i*.12,.56+i*.12,0x7f6b75);box(t,at(-3.22,-.6),r,.9,.06,1.7,2.6,0x5b4a3e)}
 }),
 prop(D(102,5),t=>{
  bins(t,D(103,4.6),D.dir,{n:4,color:0x3c5a48,roof:0x3a4540});if(!t.detail)box(t,D(98.6,4.6),D.right,2,.2,0,1.3,0xb9bbb8)
 }),
 // Grey kiosk with a blue eave and a balloon and flower shop poster towards the avenue.
 prop(E(25.5,6.3),t=>{
  const o=E(25.5,6.3),d=E.dir,r=E.right,at=(a,b)=>[o[0]+d[0]*a+r[0]*b,o[1]+d[1]*a+r[1]*b]
  if(!t.detail){
   box(t,o,d,4.6,5.2,-.5,2.7,0xb9bcc2);box(t,at(.2,-.2),d,5.4,6,2.7,3,0x56609c,0x5b5f7a)
   for(const a of [-2.3,2.3])for(const b of [-2.6,2.6])box(t,at(a,b),d,.16,.16,-.3,2.7,0x3d478a)
   box(t,at(1.1,-2.64),d,2,.06,.7,2.5,0x3c2f55)
   fence(t,[at(-2.9,1),at(-2.9,3.6)],{type:'solid',h:2,color:0xa7adb0})
   for(const a of [-4.5,-7])box(t,at(a,-1.6),d,.09,.09,-.1,1,0x8a9080)
  }else{
   for(let i=0;i<3;i++)box(t,at(1.1,-2.7),d,1.5,.05,.88+i*.52,1.24+i*.52,0xa8284f)
   for(const [b,h,c] of [[.25,1.1,0xd9b43c],[1.95,1.5,0xe3dfd2],[.25,2.2,0xc7cf68],[1.95,.9,0xd88a3a]])box(t,at(b,-2.71),d,.22,.05,h,h+.22,c)
   for(let i=1;i<4;i++)box(t,at(-2.3+i*1.15,-2.61),d,.03,.03,0,2.7,0x9da0a6)
  }
 })
]
export default {id:'s05',route,pave:false,buildings,props,trees}
