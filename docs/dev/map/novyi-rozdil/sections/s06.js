// Survey drive 342-392 s: service lane, avenue north-west to the gymnasium.
// The car comes down the lane (-2336,234) -> (-2361,200), turns right at 350 s
// and follows the avenue axis to the cross street at 388 s.
// Estimated: storey heights, roof pitch, verge widths, tree positions within
// about 3 m, rear elevations (plain continuation of the visible pattern).
import {spruce,thuja,fence,pole,wires,kiosk,hedge,sign,box,tube,shade} from '../props.js?v=sv1'
import {block} from '../block.js?v=sv1'
const {max,min,hypot,ceil,cos,sin,PI,abs}=Math
// Avenue frame: s metres from the gymnasium end, d metres to the north-east.
const P=(s,d)=>[-2539.28+.7766*s+.6301*d,343.82-.6301*s+.7766*d]
const A=[.7766,-.6301],N=[.6301,.7766]
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// Low pitched roof: eaves moved out by o, ridge plateau moved in by i.
function hip(p,t,y,i,rise,color,o=.75){
 if(t.detail)return
 const S=p.reduce((s,[a,b],k)=>{const [c,d]=p[(k+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 const ring=m=>p.map((q,k)=>{
  const a=p[(k+p.length-1)%p.length],b=p[(k+1)%p.length]
  const f=([x,z],[u,v])=>{const l=hypot(u-x,v-z);return [-(v-z)/l*S,(u-x)/l*S]}
  const n=f(a,q),r=f(q,b),c=max(.3,1+n[0]*r[0]+n[1]*r[1])
  return [q[0]+m*(n[0]+r[0])/c,q[1]+m*(n[1]+r[1])/c]
 })
 const e=ring(-o),r=ring(i),up=([x,z],h)=>[x,y+h,z]
 p.forEach((q,k)=>{
  const j=(k+1)%p.length,dx=p[j][0]-q[0],dz=p[j][1]-q[1],l=hypot(dx,dz)
  t.quad(up(e[k],0),up(e[j],0),up(r[j],rise),up(r[k],rise),color,2,.84+.14*dx/l)
  t.quad(up(e[k],-.28),up(e[j],-.28),up(e[j],.02),up(e[k],.02),0xd9d4c2,1,.9)
  t.quad(up(q,-.28),up(p[j],-.28),up(e[j],-.28),up(e[k],-.28),0xa9a493,1,.7)
 })
 t.fill(r,(a,b,c)=>t.tri(up(a,rise),up(b,rise),up(c,rise),color,2))
}
// Old street conifers carry their crown above a bare trunk.
function conifer(t,o,h,r,color,bare){
 if(t.detail)return
 tube(t,[o[0],t.ground(...o)-.2,o[1]],[o[0],t.ground(...o)+bare+h*.25,o[1]],.2,0x57493c,6,.13)
 spruce({...t,ground:(x,z)=>t.ground(x,z)+bare},o,h-bare,r,color)
}
// Box standing on a fixed level, for parts attached to buildings.
const on=(t,y)=>({...t,ground:()=>y})
function house(spec,i,rise,color,extra){
 return {at:spec.at,draw(p,t){
  const y=top(t,p),e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail)
  hip(p,t,y+e,i,rise,color)
  if(!t.detail)for(const q of spec.chimneys||[])box(on(t,y+e),q,A,1.1,.6,0,rise+1.1,0x9c8a75,0x6c6259)
  extra?.(p,t,y,e)
 }}
}
const yellow={floors:3,storey:3,plinth:.3,roof:'hip',base:0x9a9382,trim:0xded5b4,frames:[0xf0eee6,0xf0eee6,0x6f5a47],balcony:[0xdedbd2,0x9a9c93,0xe4e1d8]}
// Facade frame on a wall: u along the wall, h height, d outwards. a is the left
// corner as seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]]
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=.95)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {L,pt,face,slab}
}
// Supermarket in the former culture house (363-367 s). Five tall windows over
// three arched openings; the mapped outline carries the plan.
function culture(p,t){
 const y=top(t,p),H=9.4,cream=0xdac998,white=0xe9e5d6,low=min(...p.map(q=>t.ground(...q)))-y-1
 const S=p.length
 for(let i=0;i<S;i++){
  // The ring runs clockwise, so the left corner seen from outside is the next point.
  const w=wall(t,p[(i+1)%S],p[i],y),{L,face,slab,pt}=w
  const front=i===2,side=i===1
  if(!t.detail){
   face(0,L,low,H,0,cream);face(0,L,low,.05,.05,0x8b8478);slab(0,L,H-.95,H-.7,0,.14,white);slab(0,L,H-.2,H,0,.3,white)
  }
  if(front){
   const b=3.55,o=(L-5*b)/2
   for(let k=0;k<=5;k++)if(!t.detail)slab(o+k*b-.28,o+k*b+.28,4,H-.95,0,.2,white)
   if(!t.detail)slab(o-.5,o+5*b+.5,3.75,4,0,.25,white)
   for(let k=0;k<5;k++){
    const l=o+k*b+.38,r=o+(k+1)*b-.38,g=k?0xbfc9c8:0x46525a
    if(!t.detail)face(l,r,4.25,H-1.15,.05,g)
    else {
     for(let j=0;j<=4;j++)face(l+(r-l)*j/4-.045,l+(r-l)*j/4+.045,4.25,H-1.15,.08,0xf0eee6)
     for(let j=0;j<=4;j++)face(l,r,4.2+j*.99,4.3+j*.99,.08,0xf0eee6)
    }
   }
   for(let k=0;k<3;k++){
    const c=o+(k+1.5)*b,r=.95
    if(!t.detail){slab(c-r-.2,c+r+.2,.2,2.05,0,.05,white)
     const arc=(R,d,col)=>{for(let j=0;j<8;j++)t.tri(pt(c,2.05,d),pt(c+R*cos(j*PI/8),2.05+R*sin(j*PI/8),d),pt(c+R*cos((j+1)*PI/8),2.05+R*sin((j+1)*PI/8),d),col,1,.95)}
     arc(r+.2,.05,white);face(c-r,c+r,.3,2.05,.08,0x56686b);arc(r,.08,0x62757a)
    }else{
     for(const q of [-.34,.34])face(c+q-.04,c+q+.04,.3,2.8,.11,0xf0eee6)
     face(c-r,c+r,2,2.1,.11,0xf0eee6)
    }
   }
   if(!t.detail){
    const c=o+2.5*b
    slab(c-2.6,c+2,3.25,3.42,0,1.6,0x57605d);slab(c-1.1,c+2.2,3.75,4.5,.2,.4,0x24282a);slab(c-1.9,c-1.1,3.75,4.5,.2,.42,0xe0c032)
    for(let j=0;j<4;j++)slab(c-2+j*.15,c+3-j*.15,low,-.5+j*.2,0,2.6-j*.4,0xa39e94)
    face(.9,o+1.1,.9,1.9,.06,0xb0716b);slab(o+5*b-2.2,o+5*b+.6,.55,2.5,0,.08,0xa5636a)
    face(1.2,2.1,2,2.9,.06,0x56646a);face(o+3.9*b,o+4.25*b,2.4,3.4,.06,0x56646a)
   }
  }else if(side){
   for(let k=0;k<4;k++){const c=L*(k+.5)/4;if(!t.detail)face(c-.9,c+.9,4.4,7.9,.05,0x5b6a70);else for(const q of [-.9,0,.9])face(c+q-.05,c+q+.05,4.4,7.9,.08,0xf0eee6)}
   if(t.detail)for(const c of [3,7.5])slab(c,c+.9,2.6,3.2,0,.35,0xd9d8d2)
  }else if(L>8)for(let k=0;k<3;k++){const c=L*(k+.5)/3;if(!t.detail)face(c-.8,c+.8,4.6,6.6,.05,0x5b6a70)}
 }
 hip(p,t,y+H,5,2.5,0x9d9b97,.45)
 if(!t.detail)for(let i=0;i<S;i++){const w=wall(t,p[(i+1)%S],p[i],y);w.face(-.3,w.L+.3,H-.02,H+.2,.5,0x8d3f38)}
}
// Two-storey offices with a pharmacy (341, 348 s).
function offices(p,t){
 const y=top(t,p),spec={floors:2,storey:3.1,plinth:.35,roof:'hip',wall:0xaea39e,base:0x8a8581,trim:0x4b4746,face:P(246,0),awning:0x4b4746,
  frames:[0xf0eee6],front:['dwwvdvwvdv','.nWwWwWwWw'],back:'wwwwwwwwww',end:['.w.w.','.w.w.']}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),F=wall(t,p[2],p[1],y),E=wall(t,p[3],p[2],y)
 if(!t.detail){
  // Light render fields between grey piers, metal fascia above.
  F.face(.9,5,3.35,e-.3,.02,0xdcd8ce);F.face(5.5,8.6,3.35,e-.3,.02,0xd3cec3);E.face(3.6,7.6,.4,e-.2,.02,0xdcd8ce)
  F.slab(5,8.6,2.95,3.75,0,.18,0xe6e6e2);F.slab(13,18.5,2.75,3.55,0,.2,0xe4ebe4);F.slab(12.9,14.1,1.95,2.6,.1,.25,0x39a868)
  const q=[.55,-.05],up=(w,s,h,d)=>w.pt(s,e+h,d)
  for(const w of [F,E,wall(t,p[1],p[0],y),wall(t,p[0],p[3],y)]){
   t.quad(up(w,-.7,-.25,.7),up(w,w.L+.7,-.25,.7),up(w,w.L+q[1],1.5,q[1]),up(w,-q[1],1.5,q[1]),0x6a6665,1,.95)
   t.quad(up(w,-.7,-.25,.7),up(w,w.L+.7,-.25,.7),up(w,w.L,-.25,0),up(w,0,-.25,0),0x393634,1,.8)
  }
  t.fill(p,(a,b,c)=>t.tri([a[0],y+e+1.4,a[1]],[b[0],y+e+1.4,b[1]],[c[0],y+e+1.4,c[1]],0x6b6765,2))
 }else{
  // Roof ladder on the lane gable.
  for(const s of [10.3,10.8])E.face(s-.025,s+.025,2.2,e,.12,0x4d3c38)
  for(let h=2.4;h<e;h+=.35)E.face(10.3,10.8,h,h+.035,.13,0x4d3c38)
 }
}
// Rendered masonry wall with capped piers. dip: V-shaped panel tops.
function rendered(t,pts,dip){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,ceil(L/2.7)),dir=[c-a,d-b],q=k=>[a+(c-a)*k/n,b+(d-b)*k/n]
  for(let k=0;k<=n;k++)if(!t.detail){box(t,q(k),dir,.42,.42,-.3,1.75,0xb9bbbd);box(t,q(k),dir,.56,.56,1.75,1.87,0xaaa79b)}
  for(let k=0;k<n&&!t.detail;k++){
   const m=q(k+.5),h=dip?1:1.35
   box(t,m,dir,L/n-.3,.2,-.3,h,0xb4b7ba,0xa09c90)
   if(!dip)continue
   const y=t.ground(...m),W=(L/n-.3)/2,u=[dir[0]/L,dir[1]/L]
   for(const s of [-1,1])for(const o of [-.1,.1]){const v=(k,h)=>[m[0]+u[0]*k*s-u[1]*o,y+h,m[1]+u[1]*k*s+u[0]*o];t.tri(v(W,1),v(.12,1),v(W,1.5),0xb4b7ba)}
  }
 }
}
// Ground-following rectangle in the avenue frame.
function paint(t,s0,s1,d0,d1,h,c,step=3){
 if(t.detail)return
 const v=(s,d)=>{const q=P(s,d);return [q[0],t.ground(...q)+h,q[1]]}
 for(let a=s0;a<s1-.01;a+=step)for(let b=d0;b<d1-.01;b+=step){const e=min(s1,a+step),f=min(d1,b+step);t.quad(v(a,b),v(e,b),v(e,f),v(a,f),c,1,1)}
}
function zebra(t,s,red){
 for(let i=-4;i<4;i++){paint(t,s-1.6,s+1.6,i*.82+.1,i*.82+.52,.172,red?0xc8c4ba:0xdbd8cc);if(red)paint(t,s-1.6,s+1.6,i*.82+.52,i*.82+.92,.171,0x86625b)}
}
function school(t,s){
 // Worn lettering before the junction, 382 s.
 if(t.detail)return
 const g=[['0682','17'],['06','42','48'],['02860'],['618'],['618','35']]
 g.forEach((l,i)=>{const at=n=>[s-(1-(n/3|0))*.8,(i-2)*.8+.2+(n%3-1)*.26]
  for(const q of l)for(let j=1;j<q.length;j++){
   const a=at(+q[j-1]),b=at(+q[j]),L=hypot(a[0]-b[0],a[1]-b[1]),u=(a[1]-b[1])*.05/L,v=(b[0]-a[0])*.05/L
   const r=(s,d)=>{const o=P(s,d);return [o[0],t.ground(...o)+.178,o[1]]}
   t.quad(r(a[0]+u,a[1]+v),r(a[0]-u,a[1]-v),r(b[0]-u,b[1]-v),r(b[0]+u,b[1]+v),0xc9c6bb)
  }})
}
// Conifers [s,d,height,kind]: 1 spruce, 2 dense arborvitae-like cone.
const conifers=[
 // south-west verge
 [240,-7.4,15,1],[235,-10.8,10,2],[226,-10.9,11,2],[221,-10.6,10,2],[214,-11,11,2],[208,-7.3,14,1],[203,-10.9,9,2],
 [190,-7.3,15,1],[185,-10.8,14,1],[176,-7.3,16,1],[172,-10.8,15,1],[163,-7.4,16,1],[158,-10.8,16,1],[153,-7.3,17,1],[145,-10.8,16,1],[141,-7.3,17,1],[135,-10.8,15,1],
 [113,-7.4,15,1],[109,-11,17,1],[101,-7.3,18,1],[97,-10.8,18,1],[91.5,-7.4,17,1],[83,-10.9,18,1],[74,-7.3,18,1],[70,-10.9,17,1],[65,-7.3,18,1],[61,-10.8,10,2],[56,-7.4,17,1],[45,-7.3,17,1],[41,-10.8,16,1],[36,-7.4,17,1],[31,-10.8,11,2],[27,-7.3,16,1],[18,-10.8,13,1],
 [181,-11,15,1],[168,-11,15,1],[149.5,-10.9,16,1],[137,-7.4,16,1],[105,-10.9,17,1],[93,-10.9,17,1],[80,-7.4,17,1],[66,-11,17,1],[54.5,-11,16,1],[40.5,-7.3,16,1],[36,-10.9,15,1],[31.5,-7.4,16,1],[23,-10.9,14,1],
 // north-east verge
 [205,7.1,13,1],[189,7.2,15,1],[155.6,7.6,17,1],[142,7.3,12,2],[134.5,7.1,15,1],[131,8.6,13,1],[121,7.5,13,2],
 [84,7.4,15,1],[79,12.4,13,2],[74,12.8,14,1],[40,11.4,17,1],[36,12.8,18,1],[33,6.7,16,1],[29,11.4,17,1],[24,12.6,15,2],[19,11,14,2],[12,12.5,12,2],
 // pharmacy front
 [242,15,11,2],[246,15.6,12,2],[251,15,11,2]
]
const pines=[[9,5],[14,7.5],[20,5],[26,6.5],[-10,5],[-15,8],[-21,5],[-27,8]].map(([t,o],i)=>[-2543+.645*t-.769*o,346.5+.769*t+.639*o,9+i%3*1.6])
const trees=[]
const add=(h,r,...q)=>q.forEach(([s,d],i)=>trees.push([...P(s,d),h+1.3*sin(i*2.3+s),r+.25*sin(i+d)]))
add(12,2.5,[237,-7.2],[230.5,-7.6],[217.5,-7.3],[211,-7.5],[200,-7.3],[194,-10.7],[180.5,-7.4],[167.5,-7.3],[149,-7.3],[131.5,-7.4],[122,-7.3],[118,-10.9],[105,-7.7],[78.5,-10.5],[50,-10.8],[22.5,-7.3],[14,-7.3])
add(12.5,2.6,[215.5,7.3],[211.5,8.6],[200,7.2],[195,8.6],[183.5,7.3],[178,8.5],[172.5,7.2],[167,8.5],[162.5,7.2],[138.5,7.3],[126,7.4],[117.5,7.2],[99,7.3],[95.5,7.8],[92,7],[88,7.4],[95,13],[89,13.4],[44,6.7],[21,6.6],[15.5,6.6],[63,13.5],[55,14],[49,14.5],[236,7.3],[241.5,7.5],[247,7.3],[252.5,7.5],[221,8])
const poles=[220,192,163,133,106,78,50,20]
const lane=(k,o)=>[-2336.2-.596*k-.803*o,233.8-.803*k+.596*o] // o: metres to the north-west
const near=(s,d,draw)=>({at:P(s,d),draw})
export default {id:'s06',
route:[[-2336,233.8],[-2361.6,199.7],[-2539.3,343.8]],
trees,
buildings:[
 // 0 corner house with ground-floor shops, 343-353 s
 house({...yellow,at:[-2390,185],plinth:.1,base:0xbba79a,wall:0xc4b999,face:P(215,0),chimneys:[P(210,-28),P(228,-28)],
  front:['wwwwwdwwdw','wwwwwwwwbw','wwwwwwwwgw'],back:'wwwswwwsww',end:['.w.w','.w.w','.w.w']},5,2.5,0x77736d,(p,t,y)=>{
   const G=wall(t,p[0],p[5],y),L=G.L;if(t.detail)return
   G.face(L*.52,L,.02,3.7,.03,0xc9a9a0);G.slab(L*.5,L*.6,3.1,3.5,0,1,0x8e4549);G.slab(L*.72,L*.74,1.7,3.6,.05,.12,0x8b2f58)
  }),
 // 1 long yellow house, 352-366 s
 house({...yellow,at:[-2430,224],wall:0xcabd8e,face:P(160,0),chimneys:[P(180,-28),P(162,-28),P(145,-28)],
  front:['wwwdwwwwwwwwdwww','wbwwwwbwwwwbwwbw','wwwwwbwwwwbwwwww'],back:'wwswwwwswwwwsw',end:['wwwwwwwdww','wwwwwwgbww','wwwwwwgwww']},5,2.5,0x77736d),
 // 2 yellow corner house, 368-372 s
 house({...yellow,at:[-2475,262],wall:0xcdc08f,face:P(90,0),chimneys:[P(108,-28),P(92,-28),P(75,-28)],
  front:['wwwwwwwwwwwwdvww','wwwbwwwwwwwwwwww','wwwwwwwwbwwwwwbw'],back:'wwswwwwswwwwsw',end:['wwwwwwgwgw','wwwwwwwgbw','wwwwwwwwww']},5,2.5,0x6d6a66,(p,t,y)=>{
   if(t.detail)return
   const c=p.reduce((a,b)=>a[0]>b[0]?a:b)
   // White shopfront and glazed ground-floor loggias beside the corner.
   const G=wall(t,p[7],p[6],y)
   G.slab(G.L*.745,G.L*.88,3.1,3.6,0,.5,0xe3e0d6)
   for(const k of [7.5,14.5]){const o=[c[0]-.6579*k+.8*.753,c[1]-.753*k-.8*.6579];box(t,o,[.6579,.753],k>10?6:2.8,1.6,-.3,1.4,0xdcdad3);box(t,o,[.6579,.753],k>10?6:2.8,1.5,1.4,2.9,0x7c888c,k>10?0x7d4740:0xc9c9c4)}
  }),
 // 3 pale house by the junction, 377-380 s
 house({...yellow,at:[-2532,302],wall:0xc4bfa8,face:P(25,0),chimneys:[P(30,-28),P(14,-28)],
  front:['wwwwdwwwwww','wwwwwwwbwww','wwwbwwwwwww'],back:'wwwswwwswww',end:'.ww.'},5,2.5,0x77736d),
 // 4 four-storey brick house with a row of shops, 354-364 s
 house({at:[-2373,242],floors:4,storey:2.9,plinth:.9,roof:'hip',wall:0xb3a68a,base:0x6f6a63,trim:0xc9c2ab,face:P(190,0),
  balcony:[0xe2e0d9,0x77736b,0xa9b8a4],frames:[0xf0eee6,0xf0eee6,0x6f5a47],chimneys:[P(205,24),P(185,24),P(168,24)],
  front:['wwwvdv.vvdwvvdvw','gwwbwwbwwwgwwbwg','gwwbwwgwwwgwwgwg','gwwbwwbwwwbwwgwb'],back:['dwdwdwdwdwdwdwdw','gwbwsgwbwwgwsbwg'],end:['.w..','.w.w']},5,1.5,0x5f5b58,(p,t,y)=>{
   if(t.detail)return
   const a=p[0],b=p[3],W=wall(t,a,b,y),L=W.L
   W.face(0,L,.9,3.75,.02,0xd6c8b4);W.face(L*.2,L*.49,.9,3.75,.035,0xa98f80);W.face(L*.49,L*.68,.5,1.5,.04,0x54383c);W.slab(0,L,3.72,3.9,0,.25,0xd9d4c8)
   // Tiled canopy with a gable over the entrance.
   const q=(s,h,d)=>W.pt(s,h,d),l=L*.19,r=L*.5,c=L*.285
   t.quad(q(l,4.3,0),q(r,4.3,0),q(r,3.7,1.7),q(l,3.7,1.7),0x7d3f40,2,1);W.slab(l,r,3.5,3.7,0,1.7,0xd6d3c9)
   t.tri(q(c-2.6,3.7,1.9),q(c+2.6,3.7,1.9),q(c,4.9,1.9),0xb9a78c)
   for(const s of [-1,1])t.quad(q(c+s*2.8,3.65,1.95),q(c,4.95,1.95),q(c,5.1,0),q(c+s*2.8,3.8,0),0x6f6a66,2,.9)
   W.slab(c-1.7,c+1.9,3.75,4.25,1.9,2,0xc85a33);W.slab(c-1.1,c-.5,3,3.45,1.75,1.85,0xc9cf3a);W.face(c+.6,c+1.5,.9,3.1,.1,0x3f8f58)
  }),
 // 5 five-storey brick house behind the bus stop, 370-378 s, shop at the north-west end, 382 s
 house({at:[-2482,332],floors:5,storey:2.85,plinth:1,roof:'hip',wall:0xb39580,base:0x8a857b,band:0xb5afa3,trim:0xc4bba6,face:P(50,0),
  balcony:[0xe2e0d9,0xdcd9d0,0xa08c80],front:['vwwwdwwwwwdwwwwwdwww','gwwgwwgwwgwgwwgwwgwg','gwwbwwgwwgwgwwgwwxwg'],back:['wwswwwwswwwwswwwwsww'],end:['.w..','gw.w','.w.w','gw.w','.w.w']},5,1.5,0x5f5b58,(p,t,y)=>{
   if(t.detail)return
   const W=wall(t,p[2],p[1],y),l=1,r=8
   W.slab(l,r,.1,3.4,0,.15,0x2f3436);W.face(l+.5,r-2.6,.5,2.5,.2,0x59406b);W.face(l+.6,r-2.7,2.6,3.15,.2,0xd8d4e0);W.slab(r-2.4,r-2.3,.2,3.3,.15,.25,0xd0503a);W.face(r-1.9,r-.5,.3,2.9,.2,0x54605e)
  }),
 // 6 same series behind it, partly visible at 366 and 371 s
 {at:[-2450,369],floors:5,storey:2.85,plinth:1,wall:0xac9080,trim:0xb9ae9a,base:0x8a857b,roofColor:0x5f5b58,face:P(70,0),balcony:[0xe2e0d9,0x9a9c93],front:['wwwdwwwwdwww','gwwgwwgwwgwg'],back:'wwswwwwswwww',end:'.w.w'},
 {at:[-2412,300],draw:culture},
 // 8 low service building behind the supermarket, 366 s
 house({at:[-2386,329],floors:1,storey:3.2,plinth:.4,roof:'hip',wall:0xc9c4b4,base:0x8a857b,trim:0xc9c4b4,face:[-2394,310],front:'wwdwwwdw',back:'wwwwwwww',end:'w.w'},5.5,3,0x6a6764),
 {at:[-2327,207],draw:offices},
 // 10, 11 cream houses across the side street, 346-349 s
 house({...yellow,at:[-2338,143],wall:0xccc4a5,face:P(260,0),chimneys:[[-2332,140],[-2343,149]],front:'wwwwwbwwwww',back:'wwwswwwswww',end:'.w.w.'},5,2.5,0x6b6259),
 house({...yellow,at:[-2371,122],wall:0xccc4a8,face:[-2350,140],front:'wwbwwwwww',back:'wwwwbwwbwwwwww',end:'.w.w.'},5,2.5,0x6b6259)
],
props:[
 // Verge planting, in four chunks so that distant ones can be culled.
 ...[[0,60],[60,120],[120,180],[180,260]].map(([a,b])=>near((a+b)/2,0,t=>{
  for(const [s,d,h,k] of conifers)if(s>=a&&s<b)k===1?conifer(t,P(s,d),h,h*.145,[0x3d4d40,0x435141,0x37493d][(s*3|0)%3],1.9+(s*7|0)%3*.45):conifer(t,P(s,d),h,h*.19,0x4b5842,1.2)
  for(const s of poles)if(s>=a&&s<b){
   pole(t,P(s,-6.35),{h:8.4,arm:N,white:true})
   // Street banners, seen at 369, 377 and 379 s.
   if([133,50,78].includes(s)){const y=t.ground(...P(s,-6.35));if(!t.detail)box(on(t,y),P(s,-5.75),N,.75,.05,4.7,6,0xb49d93)}
   const n=poles[poles.indexOf(s)-1];if(n)wires(t,[P(n,-6.35),P(s,-6.35)],{h:8,count:2})
  }
 })),
 {at:[-2556,360],draw(t){for(const [x,z,h] of pines)spruce(t,[x,z],h,h*.26,0x3c5342)}},
 near(127,0,t=>{zebra(t,127);sign(t,P(124.5,6.5),A,{h:2.3});sign(t,P(129.5,-6.5),[-A[0],-A[1]],{h:2.3})}),
 near(8,0,t=>{zebra(t,8.5,true);school(t,15);sign(t,P(11.5,6.3),A,{h:2.6,color:0x2d62a6});if(!t.detail)box(t,P(11.45,6.3),N,.62,.05,1.6,2.15,0xd9dbd8)
  fence(t,[[-2527.8,348.6],[-2519.6,358.6]],{h:1.05,color:0x2e3130})}),
 // Bus stop and speed hump signs, platform, memorial stele, 374-378 s.
 near(66,7,t=>{
  sign(t,P(82,6.35),A,{h:2.75,size:.8,color:0x2b4f9c});sign(t,P(82.05,6.4),A,{shape:'triangle',h:1.8,size:.8})
  if(!t.detail){box(t,P(82.2,6.35),N,.46,.03,2.55,2.9,0xe8e9e6);box(t,P(81,7.3),A,.95,.6,0,.75,0xd9cf2e)}
  paint(t,54,77,5.75,8,.2,0xaaa69b)
  const o=P(46,11.3)
  if(!t.detail){
   box(t,o,N,3.4,1.5,-.3,.3,0x8f8a80)
   for(const s of [-.78,.78])box(t,P(46,11.3+s),N,.85,.42,.3,3.4,0xc4b4a4)
   box(t,o,N,.72,.5,.3,2.1,0x8c8b87);box(t,P(46.05,11.3),N,.6,.55,1.75,2.5,0xb0aea8);box(t,P(46.1,11.3),N,.42,.62,2.35,3.25,0xb0aea8)
  }else for(let i=0;i<6;i++)box(t,P(46.27,11.3),N,.5,.02,.55+i*.2,.62+i*.2,0xd9d7cf)
  hedge(t,[P(48,9.9),P(48,12.9)],{h:.45,w:.7,color:0x6a5647})
 }),
 near(75,17,t=>{hedge(t,[P(97,17),P(66,17)],{h:.95,w:1.1,color:0x6b5f50});hedge(t,[P(50,17),P(38,17)],{h:.9,color:0x3c4a38})}),
 // Supermarket forecourt: paving, low stone wall, kiosk and sales booth, 363-367 s.
 near(135,18,t=>{
  paint(t,114,146,15,24,.12,0x77756f)
  if(!t.detail)for(let s=114;s<144;s+=3)box(t,P(s+1.5,14.6),A,3.05,.45,-.3,.75,0x5d5952,0x827d73)
  const k=P(159,17.6)
  if(!t.detail){box(t,k,A,7,5,-.3,.18,0x8d8a82);box(t,P(159,14.9),A,7,.5,-.3,.06,0x6e6b64)}
  kiosk(t,k,[-N[0],-N[1]],{w:4.2,d:3.2,h:3,wall:0xa7a9a8,roof:0x2f3a78,sign:0x35407f})
  const w=wall(t,P(161.1,16),P(156.9,16),t.ground(...k))
  if(!t.detail)box(t,P(159,15.92),A,4.1,.08,.25,1.05,0xd3cf9a)
  const b=P(164.6,20.5)
  if(!t.detail){box(t,b,A,2.6,2.6,-.2,2.5,0x7b716c);box(t,b,A,2.9,3,2.5,2.65,0x55504e);box(t,P(164.6,19.15),A,1.9,.06,.8,1.9,0x6b2f35)}
 }),
 // Terrace in front of the shops, 356-361 s.
 near(185,15,t=>{
  if(t.detail)return
  for(let s=170;s<217;s+=3.1)box(t,P(s,16.6),A,3.15,2.6,-.5,.62,0x3f3e3b,0x9b968c)
  for(const s of [178,197,207])for(let i=0;i<3;i++)box(t,P(s,15.2-i*.3),A,3,.3,-.3,.47-i*.15,0x8d8980)
 }),
 // Lane: rendered wall of the offices, panel kiosk beside the house gable, 339-348 s.
 {at:[-2345,220],draw(t){
  rendered(t,[lane(3,-2.9),lane(15,-2.9)]);rendered(t,[lane(17,-2.9),lane(26.5,-2.9)])
  fence(t,[lane(15,-2.9),lane(17,-2.9)],{h:1.8,color:0xa3a7aa,post:2})
  const c=lane(26.5,-2.9);rendered(t,[c,[c[0]+.7745*6.5,c[1]-.6327*6.5]],true)
  const o=lane(18,4.8),d=[-.596,-.803],f=lane(20.75,4.8)
  if(!t.detail){
   box(t,o,d,5.4,3.6,-.3,2.75,0xaeb1b3);box(t,o,d,6.2,4.4,2.75,3,0x3f4887,0x4a5290)
   for(const a of [-2.7,2.7])for(const b of [-1.8,1.8])box(t,[o[0]+d[0]*a-d[1]*b,o[1]+d[1]*a+d[0]*b],d,.16,.16,-.2,2.75,0x3a4379)
   box(t,f,[.803,-.596],2.6,.05,.7,2.6,0x5b3357)
  }else for(let i=0;i<3;i++)box(t,lane(20.79,4.8),[.803,-.596],1.7,.04,.95+i*.55,1.35+i*.55,0xb03a5c)
 }},
 {at:P(224,7),draw(t){if(!t.detail)box(t,P(222.5,6.6),A,.95,.6,0,.75,0xd9cf2e)}},
 // Blue sheet-metal kiosk across the avenue, 346-349 s.
 {at:[-2352.5,180],draw(t){
  if(t.detail)return
  const o=[-2353.4,180.6],d=[.753,-.657]
  box(t,o,d,3.9,2.3,-.3,.5,0x6a6a66);box(t,o,d,4.1,2.5,.5,2.6,0x5f7d9f);box(t,o,d,4.7,3.1,2.6,2.76,0x5c4e45)
 }},
 {at:P(196,-21),draw(t){fence(t,[P(199.5,-21.5),P(191,-21.5)],{type:'mesh',h:1.3,color:0x4a4d4b});hedge(t,[P(199,-22.6),P(192,-22.6)],{h:1.1,color:0x6a5647})
  hedge(t,[P(121.5,-23),P(121.5,-48)],{h:1,color:0x5d4a40})}}
]}
