// Survey drive 62-118 s, west of the market (section s01 has the stalls and the exchange).
// Seen: steel frame and spruces (62-70), corner park with willows and lanterns (71-81),
// pond verge and thujas (82-92), bus stop (93-95), hump and crossing (99-101),
// lane with the white-green hut (102-118).
// Estimated: tree positions along the rows, the spruce grove south of the road, pole spacing,
// stand and hut sizes, every rear elevation, widths of verges, paths and parking strips. The camera line is good to about 5 m.
import {box,tube,spruce,thuja as conifer,willow,shrub as bush,verge,pole,wires,sign,bins,shade} from '../props.js?v=sv17'
import {block} from '../block.js?v=sv17'
const {hypot,cos,sin,PI,max,min,floor,ceil,abs}=Math
// Mapped road axis, east to west.
const axis=[[-1189.4,-198.2],[-1199.3,-205.4],[-1261.7,-240.6],[-1285.6,-251.9],[-1318.2,-261.9],[-1333.3,-265.4],[-1350.4,-268.1],[-1386.5,-268.9],[-1421.5,-267.4],[-1443.8,-263.1],[-1460.9,-258.1],[-1648.9,-175.1],[-1784.8,-117]]
function seg(x){let i=1;while(i<axis.length-1&&axis[i][0]>x)i++
 const [a,b]=axis[i-1],[c,d]=axis[i],l=hypot(c-a,d-b);return [b+(d-b)*(x-a)/(c-a),(c-a)/l,(d-b)/l]}
// d metres to the right (north) of the axis at x, and the westward direction there.
const off=(x,d)=>{const [z,u,v]=seg(x);return [x+v*d,z-u*d]}
const way=x=>seg(x).slice(1),back=x=>way(x).map(q=>-q),north=x=>{const [,u,v]=seg(x);return [v,-u]},south=x=>north(x).map(q=>-q)
// Lane to the north: s metres from the junction, d to the right (east).
const lane=(s,d)=>[-1648.9+.385*s+.923*d,-175.1+.923*s-.385*d]
// --- ground surfaces, shared with s03 -----------------------------------------
// A line with sideways offsets: at(s,d) lies s metres along it and d metres to its right.
export function track(pts){
 const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const len=L[L.length-1],P=s=>{let i=1;while(i<pts.length-1&&L[i]<s)i++;const q=(s-L[i-1])/(L[i]-L[i-1]||1),[a,b]=pts[i-1],[c,d]=pts[i];return [a+(c-a)*q,b+(d-b)*q]}
 const dir=s=>{const k=min(2,len/3),a=P(max(0,s-k)),b=P(min(len,s+k)),l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 return {len,L,dir,at:(s,d=0)=>{const o=P(s),[u,v]=dir(s);return d?[o[0]+v*d,o[1]-u*d]:o}}
}
const noise=(a,b)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)}
export const turf=0x737b50,litter=0x6a6050,mud=0x605952,tar=0x5f5e5c
const mix=(a,b,k)=>[16,8,0].reduce((v,i)=>v|Math.round((a>>i&255)*(1-k)+(b>>i&255)*k)<<i,0)
// Grass that gives way to leaves and bare soil in places.
export const grass=(a=turf,b=litter,k=.4)=>(s,d)=>shade(mix(a,b,k*noise(floor(s/5),floor(d/3))+.25*noise(s,d)),.94+.1*noise(d,s))
// Draped ribbon between two offsets a and b (numbers or functions of s).
export function ribbon(t,T,s0,s1,a,b,color,{h=.105,tag=2.25,step=2,wide=2.2}={}){
 if(t.detail)return
 const f=v=>typeof v==='function'?v:()=>v,n=max(1,ceil((s1-s0)/step));a=f(a);b=f(b)
 let m=1;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;m=max(m,ceil(abs(b(s)-a(s))/wide))}
 const p=(i,j)=>{const s=s0+(s1-s0)*i/n,o=T.at(s,a(s)+(b(s)-a(s))*j/m);return [o[0],t.ground(...o)+h,o[1]]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const s=s0+(s1-s0)*(i+.5)/n,c=typeof color==='function'?color(s,a(s)+(b(s)-a(s))*(j+.5)/m):color
  t.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c,tag,1)}
}
// Kerb stones at offset d. paint: every other stone whitewashed; worn: some are missing or sunk.
export function kerb(t,T,s0,s1,d,{paint=false,worn=0,h=.27,w=.17,color=0x8d8a82}={}){
 if(t.detail)return
 const n=max(1,Math.round((s1-s0)/(paint?1.15:2)))
 for(let i=0;i<n;i++){
  const q=noise(i+s0,d);if(q<worn)continue
  const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+.97)/n,H=h-(q<worn*2?.07:0),c=paint&&i%2?shade(0xd4d1c6,.86+.16*q):shade(paint?0x77756f:color,.86+.2*q)
  const P=(s,e,k)=>{const o=T.at(s,d+e);return [o[0],t.ground(...o)+k,o[1]]}
  t.quad(P(a,-w/2,H),P(b,-w/2,H),P(b,w/2,H),P(a,w/2,H),c);t.quad(P(a,-w/2,0),P(b,-w/2,0),P(b,-w/2,H),P(a,-w/2,H),c,1,.8);t.quad(P(a,w/2,0),P(b,w/2,0),P(b,w/2,H),P(a,w/2,H),c,1,.8)
 }
}
// Irregular patch of leaves, mud or asphalt.
export function patch(t,[x,z],r,color,{h=.115,tag=2.25,long=1,dir=[1,0]}={}){
 if(t.detail)return
 const l=hypot(...dir)||1,u=dir[0]/l,v=dir[1]/l,p=(i,k)=>{const a=i%10*PI/5,R=r*k*(.78+.4*noise(x+i%10,z)),b=R*long*cos(a),c=R*sin(a),o=[x+u*b-v*c,z+v*b+u*c];return [o[0],t.ground(...o)+h,o[1]]}
 for(let i=0;i<10;i++){const c=shade(color,.93+.12*noise(i,x));t.tri(p(i,.5),p(i+1,.5),p(0,0),c,tag,1);t.quad(p(i,.5),p(i+1,.5),p(i+1,1),p(i,1),c,tag,1)}
}
// Thuja on bare trunks: passers-by and cars keep the lower boughs clipped.
export function thuja(t,o,h,r,lift=1.3,color=0x4b543d,white){
 const y=t.ground(...o)
 if(!t.detail){
  for(const k of r>1.5?[-.22,.2]:[0])tube(t,[o[0]+k,y-.1,o[1]+k*.6],[o[0]+k*.5,y+lift+h*.25,o[1]],.13,0x5a4c3f,5,.08)
  if(white)tube(t,[o[0],y,o[1]],[o[0],y+1,o[1]],.17,0xc9c7b6,5)
 }
 conifer({...t,ground:()=>y+lift},o,h-lift,r,color)
}
const shrub=(t,...a)=>t.detail||bush(t,...a)
const level=(t,y)=>({...t,ground:()=>y})
// Cyrillic signs as strokes on a 1 x 1.5 grid.
const glyph={А:[[0,0,.5,1.5],[.5,1.5,1,0],[.2,.5,.8,.5]],Т:[[0,1.5,1,1.5],[.5,0,.5,1.5]],Б:[[0,0,0,1.5],[0,1.5,.9,1.5],[0,.8,.9,.8],[.9,.8,.9,0],[0,0,.9,0]]}
function text(t,o,face,s,y,size,color,gap=1.35){
 const l=hypot(...face),f=[face[0]/l,face[1]/l],r=[-f[1],f[0]],g=t.ground(...o),w=size*.1
 const p=(a,b)=>[o[0]+r[0]*a,g+y+b,o[1]+r[1]*a]
 ;[...s].forEach((c,i)=>{for(const [a,b,u,v] of glyph[c]||[]){
  const x=(i*gap-(s.length*gap-.35)/2)*size,L=hypot(u-a,v-b),e=-(v-b)/L*w,h=(u-a)/L*w
  t.quad(p(x+a*size-e,b*size-h),p(x+u*size-e,v*size-h),p(x+u*size+e,v*size+h),p(x+a*size+e,b*size+h),color)
 }})
}
const edgesOf=p=>p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z);return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}})
const atEdge=({x,z,dx,dz},y)=>(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d]
// Plain low pavilion on an outline. Returns its floor level.
function hut(p,t,{h=3,wall=0xa9a8a3,roof=0x5c6062,base=0x77746d,trim=0x4b4f52}={}){
 const ys=p.map(q=>t.ground(...q)),y=max(...ys)
 if(!t.detail){
  t.fill(p,(a,b,c)=>t.tri([a[0],y+h,a[1]],[b[0],y+h,b[1]],[c[0],y+h,c[1]],roof,2))
  for(const e of edgesOf(p)){
   const at=atEdge(e,y),f=(a,b,d,c)=>t.quad(at(0,a,d),at(e.l,a,d),at(e.l,b,d),at(0,b,d),c,1,.84+.14*Math.abs(e.dx))
   f(min(...ys)-y-.8,h,0,wall);f(-.3,.35,.03,base);f(h-.22,h+.05,.08,trim)
  }
 }
 return y
}
// A framed window on an edge.
function pane(t,e,y,a,b,h,H,frame=0x34478a,parts=2,glass=0x5d6a6d){
 if(!t.detail)return
 const at=atEdge(e,y),f=(a,b,h,H,d,c)=>t.quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),c)
 f(a,b,h,H,.05,frame);const w=(b-a-.1)/parts
 for(let i=0;i<parts;i++){f(a+.1+i*w,a+i*w+w,h+.1,H-.1,.07,0xf0f0ea);f(a+.16+i*w,a+i*w+w-.06,h+.16,H-.16,.09,glass)}
}
// Pedestrian crossing sign: blue square with a white triangle.
function crossing(t,o,face){
 sign(t,o,face,{h:2.6,size:.8,color:0x2f6fb4});if(t.detail)return
 const l=hypot(...face),f=face.map(q=>q/l),r=[f[1],-f[0]],y=t.ground(...o)+2.6,p=(a,b)=>[o[0]+r[0]*a+f[0]*.07,y+b,o[1]+r[1]*a+f[1]*.07]
 t.tri(p(-.3,-.28),p(.3,-.28),p(0,.3),0xf1f1ea)
 const q=(a,b)=>{const v=p(a,b);return [v[0]+f[0]*.02,v[1],v[2]+f[1]*.02]} // walking figure
 for(const [a,b,c,d] of [[0,.1,0,.06],[0,.05,-.02,-.08],[-.02,-.08,-.1,-.23],[-.02,-.08,.08,-.23],[0,.02,.09,-.05],[0,.02,-.08,-.06]]){const L=hypot(c-a,d-b),e=-(d-b)/L*.022,h=(c-a)/L*.022;t.quad(q(a-e,b-h),q(c-e,d-h),q(c+e,d+h),q(a+e,b+h),0x23262b)}
}
const surf=(t,q,h)=>[q[0],t.ground(...q)+h,q[1]]
function zebra(t,x,red){
 if(t.detail)return
 for(let k=0;k<8;k++){const d=-3.3+k*.88
  for(const [a,b] of [[-2,0],[0,2]])t.quad(...[[a,d],[b,d],[b,d+.46],[a,d+.46]].map(([u,v])=>surf(t,off(x+u,v),.215)),0xdcdad0)
  if(red)for(const [a,b] of [[-2,0],[0,2]])t.quad(...[[a,d+.46],[b,d+.46],[b,d+.88],[a,d+.88]].map(([u,v])=>surf(t,off(x+u,v),.21)),0xb9655a)
 }
}
// Park lantern: dark post with lanterns on curled arms.
function lantern(t,o,n=4){
 if(t.detail)return
 const [x,z]=o,y=t.ground(x,z),c=0x2c302f
 tube(t,[x,y-.1,z],[x,y+.7,z],.16,c,6,.1);tube(t,[x,y+.7,z],[x,y+3.9,z],.055,c,5)
 for(let i=0;i<n;i++){const a=i*2*PI/n+.5,p=(d,h)=>[x+d*cos(a),y+h,z+d*sin(a)]
  tube(t,p(0,3.1),p(.55,3.75),.03,c,4);tube(t,p(.55,3.75),p(.55,4.15),.12,0x59605d,4,.3);tube(t,p(.55,4.15),p(.55,4.4),.34,c,4,.03)}
}
function bench(t,o,dir,c=0x7d6b50){
 if(t.detail)return
 const l=hypot(...dir),d=dir.map(q=>q/l);box(t,o,d,1.9,.45,.42,.5,c)
 for(const a of [-.7,.7])box(t,[o[0]+d[0]*a,o[1]+d[1]*a],d,.12,.4,0,.42,0x8e8b84)
}
const yellowBin=(t,o,d)=>{ // tapered tub with a sloping lid
 if(t.detail)return
 const y=t.ground(...o)+.05,P=(a,b,h)=>[o[0]+d[0]*a-d[1]*b,y+h,o[1]+d[1]*a+d[0]*b],R=(a,b,h,g=h)=>[P(-a,-b,h),P(a,-b,h),P(a,b,g),P(-a,b,g)]
 const wrap=(A,B,c)=>{for(let i=0;i<4;i++)t.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],c,1,[.85,.95,.88,.78][i])}
 wrap(R(.42,.28,0),R(.58,.4,.6),0xcdc021);wrap(R(.64,.46,.58),R(.64,.46,.68),0xe0d32c);wrap(R(.64,.46,.68),R(.54,.34,.78,.94),0xe0d32c);t.quad(...R(.54,.34,.78,.94),0xe9de3c)
}
// Low stand with a green ribbed roof at the end of the market row, 62-63 s.
function stand(t){
 if(t.detail)return
 const c=[-1266.5,-228.5],a=[-.9,-.43],f=[.43,-.9],y=t.ground(...c),e=(u,v,h)=>[c[0]+a[0]*u+f[0]*v,y+h,c[1]+a[1]*u+f[1]*v]
 const k=[[-2.7,-2.2],[2.7,-2.2],[2.7,2.2],[-2.7,2.2]]
 for(let i=0;i<4;i++){const q=k[i];t.tri(e(...q,2.35),e(...k[(i+1)%4],2.35),e(0,0,3.5),0x48695d,1,.85+i*.06);tube(t,e(q[0]*.86,q[1]*.86,-.5),e(q[0]*.86,q[1]*.86,2.5),.06,0x5b5148,4)}
 box(t,[c[0]-f[0]*1.8,c[1]-f[1]*1.8],a,4.6,.1,-.3,1.9,0x6a5f4f)
}
// Abandoned steel frame behind the spruces, rust red on a low green wall (62-67 s).
function frame(t){
 if(t.detail)return
 const o=off(-1281,16.5),a=[-.955,-.295],n=[-.295,.955],c=0x8a4636,P=(u,v)=>[o[0]+a[0]*u+n[0]*v,o[1]+a[1]*u+n[1]*v]
 const y=t.ground(...P(14,5)),T=(u,v,h)=>{const q=P(u,v);return [q[0],y+h,q[1]]},N=6,S=4.6,D=10
 const bar=(p,q,r=.05)=>tube(t,p,q,r,c,4)
 for(let i=0;i<=N;i++){const u=i*S
  for(const v of [0,D/2,D])bar(T(u,v,-1.5),T(u,v,v===D/2?5:3.5),.075)
  bar(T(u,0,3.5),T(u,D/2,5));bar(T(u,D/2,5),T(u,D,3.5));bar(T(u,0,3.5),T(u,D,3.5))
  for(const v of [D/4,D*3/4])bar(T(u,v,3.5),T(u,v,4.25),.035)
  if(i<N)for(const v of [0,D]){bar(T(u,v,3.5),T(u+S,v,3.5));bar(T(u,v,2.6),T(u+S,v,2.6),.035);bar(T(u,v,1.2),T(u+S,v,1.2),.03);if(i%2===0)bar(T(u,v,2.6),T(u+S,v,3.5),.03)}
 }
 for(const [v,h] of [[D/4,4.25],[D/2,5],[D*3/4,4.25]])bar(T(0,v,h),T(N*S,v,h))
 for(const v of [0,D])for(let i=0;i<N;i++)box(t,P((i+.5)*S,v),a,S,.25,-.3,.55,0x4d5b48,0x8b8d80)
 for(const u of [0,N*S])for(const v of [D/4,D*3/4])box(t,P(u,v),n,D/2,.25,-.3,.55,0x4d5b48,0x8b8d80)
}
// Green beer-garden tent behind the thujas (96, 107-117 s). Only the canopy is visible.
function tent(p,t){
 if(t.detail)return
 const y=max(...p.map(q=>t.ground(...q)))
 for(const [cx,cz,w,d] of [[-1611.3,-162.6,8,6],[-1617.9,-160.2,6,5.4]]){
  const u=[-.91,.415],v=[.415,.91],q=(a,b,h)=>[cx+u[0]*a*w/2+v[0]*b*d/2,y+h,cz+u[1]*a*w/2+v[1]*b*d/2],k=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const a=k[i],b=k[(i+1)%4]
   t.tri(q(...a,2.5),q(...b,2.5),q(0,0,3.9),0x5b9482,1,.84+.07*i);t.quad(q(...a,2.2),q(...b,2.2),q(...b,2.5),q(...a,2.5),0x3f7565)
   tube(t,q(a[0]*.96,a[1]*.96,-.5),q(a[0]*.96,a[1]*.96,2.5),.05,0x4d7469,4)}
 }
}
function cottage(p,t){ // cream kiosk with a maroon pitched roof, 76 and 83 s
 const y=hut(p,t,{h:2.6,wall:0xd8c79d,base:0x9a8d75,trim:0x6c3d36}),e=edgesOf(p),c=[p.reduce((s,q)=>s+q[0]/4,0),p.reduce((s,q)=>s+q[1]/4,0)]
 for(const q of e)pane(t,q,y,q.l/2-.5,q.l/2+.5,.95,2,0xefe9da,2)
 if(t.detail)return
 const r=p.map(([x,z])=>[c[0]+(x-c[0])*1.14,y+2.55,c[1]+(z-c[1])*1.14]),g=e.map((_,i)=>[(r[i][0]+r[(i+1)%4][0])/2,y+4.1,(r[i][2]+r[(i+1)%4][2])/2])
 const s=e[0].l<e[1].l?1:0,a=i=>r[(i+s)%4],G=[g[s],g[(s+2)%4]]
 t.tri(a(0),a(1),G[0],0xd8c79d);t.tri(a(2),a(3),G[1],0xd8c79d)
 t.quad(a(1),a(2),G[1],G[0],0x7a423b,1,.95);t.quad(a(3),a(0),G[0],G[1],0x7a423b,1,.85)
}
function tower(p,t){
 const c=[-1678.5,-128]
 const h=block({floors:9,storey:3,plinth:1.2,wall:0xbab3a0,base:0xaca591,trim:0x9d9686,seams:true,face:[-1690,-170],
  front:'gwwbwsgwgwwbsg',back:'w.w.s.w.w',end:['.w.','...'],balcony:[0xa8a496,0xc9c4b4,0x8a8272],roofColor:0x66645e},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 if(t.detail)return
 const g=level(t,max(...p.map(q=>t.ground(...q)))+h-.4)
 for(const o of [[-1689,-120.5],[-1668,-131.5]]){box(g,o,[.933,-.36],7,5,0,2.9,0xb3aa95);box(g,o,[.933,-.36],9,7,2.9,3.15,0x45443f)}
}
// A long block on a slope: equal parts, each on its own ground level. parts run left to
// right as seen from the road.
function stepped(p,t,spec,parts){
 const e=edgesOf(p),i=e[0].l>e[1].l?0:1,a=p[i],b=p[i+1],c=p[(i+2)%4],d=p[(i+3)%4],n=parts.length,q=(u,v,k)=>[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k]
 const flip=(a[1]+b[1])<(c[1]+d[1]),A=flip?c:a,B=flip?d:b,C=flip?a:c,D=flip?b:d // A-B looks at the road
 const E=edgesOf([A,B,C,D])[0],west=E.dx<0
 for(let k=0;k<n;k++){
  const u=k/n,v=(k+1)/n,r=[q(A,B,u),q(A,B,v),q(D,C,v),q(D,C,u)],m=q(r[0],r[1],.5)
  block({...spec,back:t.detail?'.':spec.back,front:parts[west?n-1-k:k][0],face:[m[0]-E.dz*40,m[1]+E.dx*40]},r,t.ground,t.quad,t.tri,t.fill,t.detail)
  if(!t.detail){ // dark strip of glass brick over the entrance, a grey canopy below it (39523, 25-31 s)
   const plan=parts[west?n-1-k:k][0],y=max(...r.map(o=>t.ground(...o))),f=[-E.dz,E.dx],L=hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]),H=spec.floors*spec.storey+1.1
   const P=(u,d)=>[r[0][0]+E.dx*u+f[0]*d,r[0][1]+E.dz*u+f[1]*d],V=(u,h,d)=>{const o=P(u,d);return [o[0],y+h,o[1]]},g={...t,ground:()=>y}
   if(typeof plan==='string')[...plan].forEach((c,i)=>{if(c!=='s')return
    const u=(plan.length-i-.5)*L/plan.length;t.quad(V(u-.6,3,.07),V(u+.6,3,.07),V(u+.6,H,.07),V(u-.6,H,.07),0x55574f);for(let h=3.5;h<H;h+=.75)t.quad(V(u-.6,h,.09),V(u+.6,h,.09),V(u+.6,h+.07,.09),V(u-.6,h+.07,.09),0x74756a)
    box(g,P(u,.8),[E.dx,E.dz],2.9,1.6,2.45,2.68,0x6e7274,0x858889)})
  }
  if(!t.detail){const o=q(r[0],r[1],.02);tube(t,surf(t,[o[0]-E.dz*.12,o[1]+E.dx*.12],0),surf(t,[o[0]-E.dz*.12,o[1]+E.dx*.12],14),.07,0x8f918e,4)} // downpipe
 }
}
function stop(t){
 if(t.detail){ // timetable board inside, blank because unreadable
  box(t,off(-1569.6,8.5),north(-1569),.06+1.3,.1,.5,2.1,0x3e3038);return
 }
 // Lay-by and platform.
 for(let x=-1552;x>-1578;x-=2){const a=x>-1554?0:1,b=x<-1575?0:1
  t.quad(...[[x,3.3],[x-2,3.3],[x-2,b?6.4:3.5],[x,a?6.4:3.5]].map(([u,v])=>surf(t,off(u,v),.27)),0x666563,.51)
  if(a&&b)t.quad(...[[x,6.4],[x-2,6.4],[x-2,10.4],[x,10.4]].map(([u,v])=>surf(t,off(u,v),.33)),0x96938b)}
 const c=-1567,w=way(c),n=north(c),P=(u,d)=>{const o=off(c,d);return [o[0]+w[0]*u,o[1]+w[1]*u]},k=0x3c4043
 for(const u of [-2.3,0,2.3])box(t,P(u,10),w,.09,.09,0,2.5,k)
 for(const u of [-2.3,2.3])box(t,P(u,8.1),w,.09,.09,0,2.7,k)
 box(t,P(0,10),w,4.5,.05,.3,2.2,0x6b7a7f);box(t,P(-2.3,9.1),n,1.7,.05,.3,2.2,0x6b7a7f);box(t,P(2.3,9),n,1.5,.18,.15,2.3,0xa7a9a8)
 box(t,P(0,9),w,5.2,2.6,2.6,2.72,k);box(t,P(0,9.6),w,3.4,.4,.42,.5,0x7b6a50)
 const o=off(-1578.5,5.8);sign(t,o,back(-1578),{h:3,size:.1,color:0xffffff});box(t,o,n,.72,.05,2.35,3.45,0x2f4fae);box(t,[o[0]-w[0]*.04,o[1]-w[1]*.04],n,.56,.05,2.62,3.12,0xf1f1ec)
 box(t,off(-1577,7.5),w,.45,.45,0,.85,0x8b8071)
}
function atb(t){
 const o=off(-1456,9.5),f=back(-1446),n=north(-1446)
 if(t.detail){text(t,[o[0]+f[0]*.14,o[1]+f[1]*.14],f,'АТБ',5.15,.36,0xc9302c);return}
 tube(t,surf(t,o,-.1),surf(t,o,4.3),.06,0x26282a,6);box(t,o,n,1.9,.16,4.15,6,0x9d9f9e);box(t,[o[0]+f[0]*.04,o[1]+f[1]*.04],n,1.78,.14,4.85,5.94,0xf0f0ec);box(t,[o[0]+f[0]*.04,o[1]+f[1]*.04],n,1.78,.14,4.21,4.85,0x252729)
}
function billboard(t){
 if(t.detail)return
 const o=off(-1484,-10.5),f=back(-1484),n=north(-1484),b=(a,w,y,Y,c,k)=>box(t,[o[0]+n[0]*a+f[0]*k,o[1]+n[1]*a+f[1]*k],n,w,.12,y,Y,c)
 for(const a of [-1.8,1.8])b(a,.18,-.2,2.7,0x6e7274,0)
 b(0,6.3,2.6,5.8,0x8a8d8c,0);b(0,6.1,2.7,5.7,0xd2c53e,.06);b(-1.2,2.3,3.5,4.4,0x66706a,.1);b(-1.2,2.9,4.3,4.75,0x6b8a3a,.13);b(-1.9,1,4.7,5.1,0x4f7436,.14);b(-.9,1.1,4.7,5.25,0xa8b65a,.14);b(-1.4,.5,4.7,5.4,0xc98a3a,.15);b(-.4,.5,4.5,4.9,0x8a4b3a,.15);for(const q of [-2,-.5])b(q,.3,3.2,3.5,0x3d4245,.13);b(1.6,2.3,4.9,5.15,0xe6e3c4,.1);b(1.7,1.9,3.5,3.7,0xe6e3c4,.1);b(1.5,2.3,3.15,3.35,0xe6e3c4,.1)
}
function transformer(t){ // white-green hut by the tower, 100-105 s
 const o=[-1652.5,-149],w=[.93,-.36],y=t.ground(...o)
 if(t.detail){for(let k=.95;k<2.3;k+=.16)box(t,[o[0]-.36*1.56,o[1]-.93*1.56],w,3.3,.03,k,k+.02,0xb9bbb7);return}
 box(t,o,w,4,3,-.4,.75,0x2f7a45);box(t,o,w,3.96,2.96,.75,2.5,0xdcddd8);box(t,[o[0]+w[0]*1.97,o[1]+w[1]*1.97],[.36,.93],3.02,.1,.7,2.5,0x2f7a45)
 const p=(a,b,h)=>[o[0]+w[0]*a+.36*b,y+h,o[1]+w[1]*a+.93*b],k=[[-2.3,-1.8],[2.3,-1.8],[2.3,1.8],[-2.3,1.8]]
 for(let i=0;i<4;i++)t.tri(p(...k[i],2.45),p(...k[(i+1)%4],2.45),p(0,0,3.7),0x5f574f,1,.85+.07*i)
}
// --- road edges along the avenue ----------------------------------------------
const M=track(axis),S=x=>{let i=1;while(i<axis.length-1&&axis[i][0]>x)i++;return M.L[i-1]+(M.L[i]-M.L[i-1])*(x-axis[i-1][0])/(axis[i][0]-axis[i-1][0])}
const street=(t,x0,x1,a,b,c,o)=>ribbon(t,M,S(x0),S(x1),a,b,c,o),stones=(t,x0,x1,d,o)=>kerb(t,M,S(x0),S(x1),d,o)
const pave={h:.19,tag:.5},walk=track([[-1409,-262.4],[-1428,-256.5],[-1447.7,-247.2],[-1643.3,-162.7],[-1714.9,-130.6]]),farWalk=track([[-1466.8,-270.9],[-1484,-263.4],off(-1496,-10.3),off(-1574,-10.3),off(-1586,-13.4),[-1714,-163.4]])
const L=track([[-1648.9,-175.1],[-1617.9,-100.7]]) // the pond lane from its junction
const green=grass(),shade1=grass(0x6b6b45,litter,.9),dry=grass(0x72704a,litter,.6)
// Shared soil under everything, so that no map ground shows between the surfaces, and plain
// asphalt over the mapped centre dashes: the footage has no markings but the crossings.
function bed(t){
 street(t,-1426,-1704,-13.5,26,shade1,{h:.085,step:2,wide:2.8});street(t,-1252,-1700,-.14,.14,0x696968,{h:.185,tag:.51,step:3})
}
function avenueEast(t){ // 62-82 s: dark asphalt pavement right at a low kerb
 stones(t,-1252,-1311,3.62,{worn:.12});street(t,-1252,-1312,3.8,7.2,tar,pave);street(t,-1252,-1312,7.2,13,dry,{h:.1})
 stones(t,-1327,-1446,3.62,{});street(t,-1326,-1449,3.8,7.3,0x565554,pave)
 // Corners of the side street at the park, 70-72 s.
 for(const q of [[off(-1311,3.7),[-1315,-257.5],[-1317,-254],[-1318,-245]],[[-1323.3,-246],[-1324,-253],[-1326,-257.5],off(-1330,3.7)]]){const T=track(q);kerb(t,T,0,T.len,0);ribbon(t,T,0,T.len,0,q[0][1]<-256?2.6:2.6,tar,{h:.18,tag:.5})}
 // South side: parked cars stand in a strip between the road and the kerb.
 for(const [a,b] of [[-1252,-1324],[-1378,-1453]]){stones(t,a,b,-3.62,{worn:.1});street(t,a,b,-7.2,-3.8,tar,pave)}
 street(t,-1324,-1366,-6.1,-3.3,0x67655f,{h:.15,tag:.51});stones(t,-1324,-1366,-6.2);street(t,-1324,-1366,-9.4,-6.3,tar,pave)
 street(t,-1378,-1452,-16,-7.2,dry,{h:.1})
}
function avenueWest(t){ // 82-100 s: whitewashed kerb, wide verge, then the footpath
 for(const [a,b] of [[-1451,-1552.5],[-1577.5,-1632],[-1640.3,-1641],[-1656,-1700]])stones(t,a,b,3.62,{paint:true})
 street(t,-1451,-1552,3.8,12.6,green);street(t,-1426,-1449,7.3,10.5,green);street(t,-1578,-1641,3.8,12.4,(s,d)=>(d>8?shade1:green)(s,d));street(t,-1552,-1578,10,13,shade1)
 street(t,-1657,-1704,3.8,13,shade1)
 // Behind the path: grass to the pond, then trodden soil under the evergreens.
 street(t,-1448,-1505,15.5,26,green,{h:.08});street(t,-1505,-1642,14.5,22,shade1,{h:.08})
 ribbon(t,walk,0,walk.len,s=>s<34?-1.3-(34-s)*.03:-1.35,1.35,0x595756,{h:.2,tag:.5,wide:1.4,step:1.6})
 // Link from the crossing to the path, trodden line at 97 s.
 const k=track([off(-1637.5,3.8),off(-1637.3,8),off(-1638.5,13.5)]);ribbon(t,k,0,k.len,-1.5,1.4,0x605e5c,{h:.18,tag:.5,wide:3});for(const d of [-1.6,1.5])kerb(t,k,0,k.len-1.5,d,{h:.24})
 const m=track([off(-1601,3.8),off(-1603,12.6)]);ribbon(t,m,0,m.len,-.5,.5,mud,{h:.12})
 for(const [x,d,q] of [[-1513,8,3],[-1525,8.6,2.6],[-1594,8,3.4],[-1605,8.2,3],[-1615,8,3],[-1626,8,3.4],[-1664,8,3.5],[-1680,8,3.5]])patch(t,off(x,d),q,litter,{h:.12,long:1.3,dir:way(x)})
}
function avenueSouth(t){ // 82-100 s, left side
 stones(t,-1470,-1488,-3.62,{paint:true});stones(t,-1592,-1632.5,-3.62,{paint:true});stones(t,-1642.5,-1652,-3.62,{paint:true})
 street(t,-1470,-1488,s=>-3.8-min(8,(s-S(-1470))*.8),-3.8,green)
 street(t,-1488,-1592,-8.9,-3.3,0x5f5e5b,{h:.15,tag:.51}) // parking in front of the shops opens straight to the road (39523, 13-16 s)
 street(t,-1592,-1700,-12.6,s=>s>S(-1653)?-6.3:-3.8,green);street(t,-1652,-1700,-6.1,-3.3,0x64625e,{h:.15,tag:.51});stones(t,-1652,-1700,-6.2)
 ribbon(t,farWalk,0,farWalk.len,-1.25,1.25,0x646260,{h:.2,tag:.5,wide:1.3});ribbon(t,farWalk,118,farWalk.len,-9,-1.3,dry,{h:.08})
 const k=track([off(-1637.5,-3.8),off(-1637.5,-13)]);ribbon(t,k,0,k.len,-1.5,1.5,0x8a8781,{h:.18,tag:.5,wide:3})
}
function corner(t){ // 101-106 s: the mouth of the lane
 for(const q of [[lane(3.72,8.2),lane(4.1,5.6),lane(5.4,3.95),lane(7.5,3.1),lane(11.5,3)],[lane(3.72,-8),lane(4.1,-5.6),lane(5.4,-3.95),lane(7.5,-3.1),lane(12.3,-3)]]){const T=track(q);kerb(t,T,0,T.len,0,{paint:true})}
 ribbon(t,L,4.3,12,s=>s<7?3.1+(7-s)*1.6:3.1,8.5,grass(0x78834a),{h:.1});ribbon(t,L,4.3,12,-9.5,s=>s<7?-3.1-(7-s)*1.6:-3.1,grass(0x76804a),{h:.1})
 // Where the footpath crosses, the kerb stops; beyond it the lane has soft edges.
 ribbon(t,L,15,42,2.7,7.5,grass(mud,litter,.6),{h:.11});ribbon(t,L,15,46,-10,-2.9,grass(0x6d6a46,litter,.8),{h:.1})
 kerb(t,L,33,48,3,{worn:.35,h:.2})
}
const pathZ=x=>-163-(x+1643)*.431 // the mapped footpath beside the verge
const wob=i=>sin(i*7.3)
// Evergreens behind the footpath: dense group, loose columns, a gap to the pond, then a wall.
const greens=[]
for(let i=0;i<9;i++)greens.push([-1490-i*1.9,2.8+wob(i)*.5,8.5+wob(i*3)*1.2,1.9,1])
for(const [x,h,r] of [[-1509.5,11,1.6],[-1513,9.5,2],[-1517,10.5,2],[-1521,7,1.2],[-1530,9,1.9]])greens.push([x,3,h,r,1.2])
for(let i=0;i<16;i++)greens.push([-1537-i*2.8,2.7+wob(i)*.7,10.6+wob(i*5)*1.8,2.1+.3*wob(i*2),1.3])
for(let i=0;i<14;i++)greens.push([-1581-i*3.3,2.2,10+wob(i*4)*1.5,1.9,1.9])
const inCafe=x=>x<-1588&&x>-1600
const spruces=[[-1271,10.5,12],[-1276,8.6,11],[-1280.5,9.4,13],[-1285,8.4,12],[-1289.5,9.2,13.5],[-1294,8.3,12],[-1298.5,9,13],[-1304,8.6,12.5],[-1309.5,9.3,14]].map(([x,d,h])=>[...off(x,d),h])
const dark=[[-1296,-214,16],[-1301,-212,15],[-1306,-215,14]]
const grove=[[-1409,-288],[-1415,-293],[-1421,-287],[-1427,-292],[-1433,-286],[-1439,-291],[-1445,-286],[-1438,-298],[-1426,-300]]
const lamps=[-1330,-1357,-1396,-1432,-1476,-1512,-1549,-1586,-1626,-1664]
const at=(q,draw)=>({at:q,draw})
export default {
 id:'s02',pave:false,
 route:[[-1250,-231.8],[-1262,-238.5],[-1286,-249.7],[-1318.5,-259.7],[-1350,-266],[-1386,-266.8],[-1421,-265.3],[-1443,-261],[-1460,-256],[-1647,-173.5],[-1643,-158],[-1638,-146]],
 // Bare street and park trees. Crowns read as lime, chestnut and birch on the footage.
 trees:[[-1339,-257,6,2.6],[-1334,-243,7,2.6],[-1341,-245,7.5,2.6],[-1349.5,-247,7,2.4],[-1425,-231,7,2.4],
  [...off(-1467,8.5),6,1.3],[...off(-1474,9),4,1.2],[...off(-1481,8),4,1.1],[...off(-1500,8.5),10,3.2],[...off(-1508,10),7,1.8],[...off(-1517,8.5),11,3.4],[...off(-1527,9),11,3.4],[...off(-1541,8.5),10,3.2],[...off(-1549.5,9.5),7,2],
  [...off(-1586,9),7,2],[...off(-1594,8.5),12,3.6],[...off(-1605,9),8,2.4],[...off(-1615,8.5),11,3.2],[...off(-1625,8.6),12,3.8],[...off(-1632.5,8.4),12,3.8],
  [-1660.5,-159,12,3.6],[-1655.7,-152.7,11,2.8],[-1649.4,-152.3,11,3],[-1645.5,-143,10,3],[-1668,-154.5,11,3.2],[-1676,-151,11,3.2],
  [...off(-1605,-11),11,3.4],[...off(-1617,-10),11,3.4],[...off(-1655,-9.5),9,3],[...off(-1670,-9.5),9,3]],
 buildings:[
  {at:[-1482.3,-278],draw:cottage},
  {at:[-1598,-174],draw:(p,t)=>{hut(p,t,{h:2.8,wall:0x6b5f50,roof:0x59605c})}}, // dark hut behind thujas
  {at:[-1612,-164],draw:tent},
  // Five-storey panel block along the road; only the street side was filmed.
  // The roof steps up the hill, one step for each pair of stairs (99 s).
  {at:[-1698,-191],draw:(p,t)=>stepped(p,t,{floors:5,storey:2.85,wall:0xaaa68d,base:0x8b8877,trim:0x5f5b52,back:'w.w.w.w',end:'wg.',balcony:[0xd6d4cb,0xcfcdc2,0xa5a294]},
   [['wWwswwW'],['gwwwsww'],['wwWswwg'],['wwnswWw'],['gwwswww'],['wWwswwn']])},
  // Its neighbour shows above the shopping centre at 76-83 s.
  {at:[-1647,-268],floors:5,storey:2.85,wall:0xa8a288,base:0x77736a,trim:0x5f5b52,face:[-1600,-250],front:'wwggwwwgbwwwggwwwwbgwwwg',back:'w.w.w.w.w.w',end:'wg',balcony:[0xdcdbd4,0xa5a294,0xc6c2b4]},
  {at:[-1678,-128],draw:tower}
 ],
 props:[
  at([-1545,-214],bed),at([-1340,-262],avenueEast),at([-1560,-210],avenueWest),at([-1575,-215],avenueSouth),at([-1645,-165],corner),
  at([-1266.5,-228.5],stand),at([-1292,-238],frame),
  at([-1290,-236],t=>{for(const [x,z,h] of spruces)spruce(t,[x,z],h,2.7,0x34452f);for(const [x,z,h] of dark)spruce(t,[x,z],h,2.6,0x2b3d31);for(const x of [-1287,-1296])bench(t,off(x,6.7),way(x))}),
  at([-1425,-290],t=>{if(!t.detail)for(const [i,[x,z]] of grove.entries())spruce(t,[x,z],12+i%3,3,0x2c3b2d)}),
  // Crossings: 70 s, the red and white one at 81 s (placed by the fourth drive, 96-102 s), 100 s. Speed hump at 99 s.
  at([-1308,-259],t=>{zebra(t,-1310);crossing(t,off(-1306.5,5.6),back(-1306))}),
  at([-1424,-267],t=>{zebra(t,-1449,true);crossing(t,off(-1445,5.6),back(-1445))}),
  at([-1638,-180],t=>{zebra(t,-1637.5);crossing(t,off(-1633.5,5.6),back(-1634))
   if(!t.detail)for(let d=-3.2;d<3.3;d+=.92)box(t,off(-1621,d),north(-1621),.86,.45,.13,.19,0x3f3f3d,(d*10&1)?0x8c8a55:0x4a4a47)}),
  // Corner park.
  at([-1380,-250],t=>{
   willow(t,[-1350,-253],10.5,5.4);willow(t,[-1436,-240],9.5,5);willow(t,[-1455,-237],8.5,4.4)
   for(const [x,z] of [[-1357,-254],[-1366.5,-257],[-1366.5,-248],[-1386.5,-250.5],[-1399,-243.5]])lantern(t,[x,z])
   bench(t,[-1354,-249],[0,1]);bench(t,[-1353.6,-254.5],[.2,1]);bench(t,[-1367,-252],[0,1])
   if(!t.detail){
    for(const g of [[[-1392.5,-259.6],[-1366,-259.6]],[[-1352,-256.6],[-1349.5,-256.6],[-1343,-249.3],[-1327,-243.7]]])for(let i=1;i<g.length;i++){const [a,b]=g[i-1],[c,d]=g[i];box(t,[(a+c)/2,(b+d)/2],[c-a,d-b],hypot(c-a,d-b),.16,-.1,.2,0xbab5a6)}
    for(let i=0;i<5;i++)box(t,[-1391.5+i*.3,-250.5-i*.5],[1,.35],5,.45,0,.55-.08*i,0xb9a468,0xcdb878)
   }
  }),
  // Pond verge.
  at([-1455,-251],atb),
  at([-1462,-250],t=>{yellowBin(t,off(-1459.5,6),way(-1462));yellowBin(t,off(-1474,-6.2),way(-1474));yellowBin(t,off(-1629.5,5.8),way(-1629))}),
  at([-1480,-256],billboard),
  at([-1550,-205],t=>{for(const [x,d,h,r,l] of greens)if(!t.detail||x<-1534&&x>-1612)thuja(t,[x,pathZ(x)+(inCafe(x)?1.9:d)],h,r*1.2,l*.8)
   if(!t.detail){const o=[-1526,-203];for(const a of [-1.1,1.1])box(t,[o[0]+a,o[1]],[1,0],.1,.1,-.2,3.6,0x7c8081);box(t,o,[1,0],2.6,.1,1.3,3.7,0xb9c6cf);box(t,[o[0],o[1]-.06],[1,0],2.5,.06,3.1,3.6,0x5d7fa3)}}),
  at([-1567,-205],stop),
  // Main-road sign over the hump warning.
  at([-1592,-195],t=>{const o=off(-1591.5,5.7),f=back(-1592);sign(t,o,f,{shape:'triangle',h:2.1,size:.85});sign(t,o,f,{shape:'diamond',h:2.95,size:.95,color:0xe0cf1c})}),
  // South side lights and their wires, one lamp per span.
  at([-1500,-250],t=>{const p=lamps.map(x=>off(x,-6.6));p.forEach((o,i)=>pole(t,o,{h:8.3,arm:north(lamps[i])}));wires(t,p,{h:8,count:2})}),
  at([-1606,-205],t=>{for(const [x,d,h] of [[-1628.5,-11,7],[-1646,-10,6.5]])thuja(t,off(x,d),h,2.2,.4,0x3c4a38)
   bench(t,off(-1643,-11),way(-1643),0x3f7a58)
   box(t,off(-1633,-6.2),north(-1633),.7,.05,t.detail?2.05:2,2.6,0xe3e3dd);if(!t.detail)tube(t,surf(t,off(-1633,-6.15),0),surf(t,off(-1633,-6.15),2.4),.03,0xb9bab5,5)}),
  // Lane: leaning brace and pole at the corner, hut, scrub, lamp, containers, whitewashed trunks.
  at([-1656,-162],t=>{
   const o=[-1657.5,-164.5];pole(t,o,{h:8.5});if(!t.detail)tube(t,surf(t,[-1660,-164],-.2),surf(t,[-1658,-164.5],7.2),.13,0x6a5f51,6)
   sign(t,[-1653.5,-163.8],[.95,-.4],{shape:'triangle',h:2.3,size:.8})
   spruce(t,lane(6.5,4.7),3.6,1.1,0x46624a)
   for(const [x,z,h] of [[-1664,-155.5,8],[-1666.5,-151.5,8.5],[-1661.5,-152,7.5],[-1672,-149.5,8.5],[-1671,-155,7.5]])thuja(t,[x,z],h,1.9,1.7)
  }),
  at([-1652.5,-149],transformer),
  at([-1638,-146],t=>{
   for(let i=0;i<9;i++)shrub(t,lane(20+i*2.2,-5.6-1.6*(i%2)),1.9+.3*(i%3));verge(t,[lane(14,-4),lane(38,-4)],{w:1.6,h:.5});pole(t,lane(27,-3.4),{h:8,color:0xb5b2a8,arm:[.923,-.385]});bins(t,lane(41.5,-5.4),[.385,.923],{n:3,color:0x3a4a68,roof:0x4c565c})
   for(let i=0;i<4;i++)thuja(t,lane(11.5+i*2.1,3.9+.35*wob(i)),9.5+wob(i*3),1.9,2.1,0x454f36,true)
  })
 ]
}
