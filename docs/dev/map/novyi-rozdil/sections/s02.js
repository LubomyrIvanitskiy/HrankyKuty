// Survey drive 62-118 s, west of the market (section s01 has the stalls and the exchange).
// Seen: steel frame and spruces (62-70), corner park with willows and lanterns (71-81),
// pond verge and thujas (82-92), bus stop (93-95), hump and crossing (99-101),
// lane with the white-green hut (102-118).
// Estimated: tree positions along the rows, the spruce grove south of the road, pole spacing,
// stand and hut sizes, every rear elevation. The camera line is good to about 5 m.
import {box,tube,spruce,thuja,pole,wires,sign,bins} from '../props.js?v=sv1'
import {block} from '../block.js?v=sv1'
const {hypot,cos,sin,PI,max,min,floor}=Math
// Mapped road axis, east to west.
const axis=[[-1189.4,-198.2],[-1199.3,-205.4],[-1261.7,-240.6],[-1285.6,-251.9],[-1318.2,-261.9],[-1333.3,-265.4],[-1350.4,-268.1],[-1386.5,-268.9],[-1421.5,-267.4],[-1443.8,-263.1],[-1460.9,-258.1],[-1648.9,-175.1],[-1784.8,-117]]
function seg(x){let i=1;while(i<axis.length-1&&axis[i][0]>x)i++
 const [a,b]=axis[i-1],[c,d]=axis[i],l=hypot(c-a,d-b);return [b+(d-b)*(x-a)/(c-a),(c-a)/l,(d-b)/l]}
// d metres to the right (north) of the axis at x, and the westward direction there.
const off=(x,d)=>{const [z,u,v]=seg(x);return [x+v*d,z-u*d]}
const way=x=>seg(x).slice(1),back=x=>way(x).map(q=>-q),north=x=>{const [,u,v]=seg(x);return [v,-u]},south=x=>north(x).map(q=>-q)
// Lane to the north: s metres from the junction, d to the right (east).
const lane=(s,d)=>[-1648.9+.385*s+.923*d,-175.1+.923*s-.385*d]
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
}
const surf=(t,q,h)=>[q[0],t.ground(...q)+h,q[1]]
function zebra(t,x,red){
 if(t.detail)return
 for(let k=0;k<8;k++){const d=-3.3+k*.88
  for(const [a,b] of [[-2,0],[0,2]])t.quad(...[[a,d],[b,d],[b,d+.46],[a,d+.46]].map(([u,v])=>surf(t,off(x+u,v),.215)),0xdcdad0)
  if(red)for(const [a,b] of [[-2,0],[0,2]])t.quad(...[[a,d+.46],[b,d+.46],[b,d+.88],[a,d+.88]].map(([u,v])=>surf(t,off(x+u,v),.21)),0xb9655a)
 }
}
// Weeping willow: arched limbs in the far pass, hanging shoots split between passes.
function willow(t,[x,z],h=9,r=5){
 const y=t.ground(x,z),pt=(a,d,k)=>[x+r*d*cos(a),y+h*k,z+r*d*sin(a)],bark=0x5b4d3c
 if(!t.detail)tube(t,[x,y-.2,z],[x+.25,y+h*.3,z+.1],.36,bark,7,.27)
 for(let i=0;i<9;i++){
  const a=i*.698+x,k=.82+.16*sin(i*2.4+z),path=[[x+.25,y+h*.28,z+.1],pt(a,.3,k*.72),pt(a+.1,.62,k),pt(a+.2,.95,k*.86)]
  if(!t.detail)for(let j=1;j<4;j++)tube(t,path[j-1],path[j],.17/j,bark,4,.13/j)
  for(let j=0;j<16;j++){
   if((j%2===0)===t.detail)continue
   const q=.3+j*.046,b=a+.25*sin(j*5+i),top=k*(q<.62?.72+(q-.3)*.87:1-(q-.62)*.42),s=pt(b,q,top),e=pt(b+.06,q+.07,max(.14,top-.42-.16*sin(j*3+i)))
   for(const [u,v] of [[.03,0],[0,.03]])t.tri([s[0]-u,s[1],s[2]-v],[s[0]+u,s[1],s[2]+v],e,0x87754a,1,.8+.25*sin(i+j))
  }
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
function bench(t,o,dir){
 if(t.detail)return
 const l=hypot(...dir),d=dir.map(q=>q/l);box(t,o,d,1.9,.45,.42,.5,0x7d6b50)
 for(const a of [-.7,.7])box(t,[o[0]+d[0]*a,o[1]+d[1]*a],d,.12,.4,0,.42,0x8e8b84)
}
// Evergreen with a bare trunk, clipped by passers-by: crown starts at `lift`.
function tree(t,o,h,r,lift=1.5,color=0x46503a,white){
 if(t.detail)return
 const y=t.ground(...o);tube(t,[o[0],y-.1,o[1]],[o[0]+.1,y+lift+.8,o[1]],.1,white?0x9c9484:0x4e4336,5,.08)
 if(white)tube(t,[o[0],y,o[1]],[o[0],y+1,o[1]],.115,0xc9c7b6,5)
 const H=h-lift,R=[[0,.55],[.1,1],[.38,1.02],[.64,.78],[.85,.42],[1,0]],hash=i=>{const q=sin(o[0]*3.1+o[1]*7.7+i*12.9)*4375.5;return q-floor(q)}
 const p=(j,i)=>{i%=7;const w=r*R[j][1]*(.72+.5*hash(j*7+i)),a=(i+j*.5)*2*PI/7;return [o[0]+w*cos(a),y+lift+H*(R[j][0]+(j&&j<5?.09*(hash(j*9+i+50)-.5):0)),o[1]+w*sin(a)]}
 for(let j=0;j<5;j++)for(let i=0;i<7;i++){const k=.68+.5*hash(j*31+i*3);t.tri(p(j,i),p(j,i+1),p(j+1,i),color,1,k);if(j<4)t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),color,1,k*.82)}
}
const yellowBin=(t,o,d)=>{if(t.detail)return;box(t,o,d,.95,.65,.12,.55,0xd6c81e);box(t,o,d,1.15,.8,.55,.95,0xeadc28,0xf2e83a)}
// Green net on posts round the closed-off square, 78-81 s.
function net(t,pts){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,floor(L/1.3)),P=q=>[a+(c-a)*q,b+(d-b)*q]
  const H=j=>1.75+.3*sin(j*1.9+i)-.25*(j%3===1),B=j=>.06*(j%2)
  for(let j=0;j<n;j++){const s=P(j/n),e=P((j+1)/n),k=.85+.22*sin(j*2.3+i)
   t.quad(surf(t,s,B(j)),surf(t,e,B(j+1)),surf(t,e,H(j+1)),surf(t,s,H(j)),0x2c4640,1,k)
   if(j%2===0)tube(t,surf(t,s,0),surf(t,s,2.1),.035,0x6d5b43,4)}
 }
}
// Low stand with a green ribbed roof at the end of the market row, 62-63 s.
function stand(t){
 if(t.detail)return
 const c=[-1266.5,-228.5],a=[-.9,-.43],f=[.43,-.9],y=t.ground(...c),e=(u,v,h)=>[c[0]+a[0]*u+f[0]*v,y+h,c[1]+a[1]*u+f[1]*v]
 const k=[[-2.7,-2.2],[2.7,-2.2],[2.7,2.2],[-2.7,2.2]]
 for(let i=0;i<4;i++){const q=k[i];t.tri(e(...q,2.35),e(...k[(i+1)%4],2.35),e(0,0,3.5),0x48695d,1,.85+i*.06);tube(t,e(q[0]*.86,q[1]*.86,-.5),e(q[0]*.86,q[1]*.86,2.5),.06,0x5b5148,4)}
 box(t,[c[0]-f[0]*1.8,c[1]-f[1]*1.8],a,4.6,.1,-.3,1.9,0x6a5f4f)
}
// Leafless scrub as fans of thin twigs.
function scrub(t,[x,z],h=2,n=14){
 const y=t.ground(x,z)
 for(let i=0;i<n;i++){if((i%2===0)===t.detail)continue
  const a=i*2.4,d=.35+.5*(i*.618%1),b=[x+.3*cos(a),y-.05,z+.3*sin(a)],q=[x+h*d*cos(a),y+h*(.75+.3*sin(i*5)),z+h*d*sin(a)]
  t.tri([b[0]-.07*sin(a),b[1],b[2]+.07*cos(a)],[b[0]+.07*sin(a),b[1],b[2]-.07*cos(a)],q,0x4f433a);t.tri([q[0]-.4*sin(a),q[1]-h*.1,q[2]+.4*cos(a)],[b[0],y+h*.35,b[2]],[b[0]+.1,y+h*.27,b[2]],0x574a40)}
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
 const s=e[0].l<e[1].l?0:1,a=i=>r[(i+s)%4],G=[g[s],g[(s+2)%4]]
 t.tri(a(0),a(1),G[0],0xd8c79d);t.tri(a(2),a(3),G[1],0xd8c79d)
 t.quad(a(1),a(2),G[1],G[0],0x7a423b,1,.95);t.quad(a(3),a(0),G[0],G[1],0x7a423b,1,.85)
}
function tower(p,t){
 const c=[-1678.5,-128]
 const h=block({floors:9,storey:3,plinth:1.2,wall:0xc2b9a2,base:0xb3aa95,trim:0xa29a87,seams:true,face:[-1690,-170],
  front:'gwwbwsgwgwwbsg',back:'wgwwswwgwwsw',end:['.w.','...'],balcony:[0xa8a496,0xc9c4b4,0x8a8272],roofColor:0x66645e},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 if(t.detail)return
 const g=level(t,max(...p.map(q=>t.ground(...q)))+h-.4)
 for(const o of [[-1689,-120.5],[-1668,-131.5]]){box(g,o,[.933,-.36],7,5,0,2.9,0xb3aa95);box(g,o,[.933,-.36],9,7,2.9,3.15,0x45443f)}
}
function stop(t){
 if(t.detail){ // timetable board inside, blank because unreadable
  box(t,off(-1569.6,8.5),north(-1569),.06+1.3,.1,.5,2.1,0x3e3038);return
 }
 // Lay-by and platform.
 for(let x=-1552;x>-1578;x-=2){const a=x>-1554?0:1,b=x<-1575?0:1
  t.quad(...[[x,3.3],[x-2,3.3],[x-2,b?6.4:3.5],[x,a?6.4:3.5]].map(([u,v])=>surf(t,off(u,v),.27)),0x55565a)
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
 b(0,6.3,2.6,5.8,0x8a8d8c,0);b(0,6.1,2.7,5.7,0xd2c53e,.06);b(-1.1,2.1,3.3,4.3,0x57683f,.1);b(-1,1.6,4.3,5.1,0x8da04a,.1)
}
function transformer(t){ // white-green hut by the tower, 100-105 s
 const o=[-1652.5,-149],w=[.93,-.36],y=t.ground(...o)
 if(t.detail){for(let k=.95;k<2.3;k+=.16)box(t,[o[0]-.36*1.56,o[1]-.93*1.56],w,3.3,.03,k,k+.02,0xb9bbb7);return}
 box(t,o,w,4,3,-.4,.75,0x2f7a45);box(t,o,w,3.96,2.96,.75,2.5,0xdcddd8);box(t,[o[0]+w[0]*1.97,o[1]+w[1]*1.97],[.36,.93],3.02,.1,.7,2.5,0x2f7a45)
 const p=(a,b,h)=>[o[0]+w[0]*a+.36*b,y+h,o[1]+w[1]*a+.93*b],k=[[-2.3,-1.8],[2.3,-1.8],[2.3,1.8],[-2.3,1.8]]
 for(let i=0;i<4;i++)t.tri(p(...k[i],2.45),p(...k[(i+1)%4],2.45),p(0,0,3.7),0x5f574f,1,.85+.07*i)
}
const pathZ=x=>-163-(x+1643)*.431 // the mapped footpath beside the verge
const wob=i=>sin(i*7.3)
// Evergreens behind the footpath: dense group, loose columns, a gap to the pond, then a wall.
const greens=[]
for(let i=0;i<9;i++)greens.push([-1490-i*1.9,2.8+wob(i)*.5,8.5+wob(i*3)*1.2,1.9,1.3])
for(const [x,h,r] of [[-1509.5,11,1.6],[-1513,9.5,2],[-1517,10.5,2],[-1521,7,1.2],[-1530,9,1.9]])greens.push([x,3,h,r,1.2])
for(let i=0;i<16;i++)greens.push([-1537-i*2.8,2.7+wob(i)*.7,10+wob(i*5)*1.8,2+.3*wob(i*2),1.5])
for(let i=0;i<14;i++)greens.push([-1582-i*3.5,1.9,9+wob(i*4)*1.5,1.7,2])
const inCafe=x=>x<-1588&&x>-1600
const spruces=[[-1271,10.5,12],[-1276,8.6,11],[-1280.5,9.4,13],[-1285,8.4,12],[-1289.5,9.2,13.5],[-1294,8.3,12],[-1298.5,9,13],[-1304,8.6,12.5],[-1309.5,9.3,14]].map(([x,d,h])=>[...off(x,d),h])
const dark=[[-1296,-214,16],[-1301,-212,15],[-1306,-215,14]]
const grove=[[-1409,-288],[-1415,-293],[-1421,-287],[-1427,-292],[-1433,-286],[-1439,-291],[-1445,-286],[-1438,-298],[-1426,-300]]
const lamps=[-1330,-1357,-1396,-1432,-1476,-1512,-1549,-1586,-1626,-1664]
const at=(q,draw)=>({at:q,draw})
export default {
 id:'s02',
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
  {at:[-1698,-191],floors:5,storey:2.85,wall:0xaaa492,base:0x77736a,trim:0x8d887b,seams:true,front:'wwgwswwgwwbwswgwwwgwswwbwwgwswgw',back:'wgwwswgwwwgwswwgwwgwswwgw',end:'.w.',balcony:[0xa5a294,0xd6d4cb,0x8b7c68]},
  // Its neighbour shows above the shopping centre at 76-83 s.
  {at:[-1647,-268],floors:5,storey:2.85,wall:0xa8a291,base:0x77736a,trim:0x8d887b,face:[-1600,-250],front:'wwgwwgwwbwwwgwwgwwwbgww',back:'wswwgwwswwgwwsww',end:'.w.',balcony:[0xdcdbd4,0xa5a294,0xc6c2b4]},
  {at:[-1678,-128],draw:tower}
 ],
 props:[
  at([-1266.5,-228.5],stand),at([-1292,-238],frame),
  at([-1290,-236],t=>{for(const [x,z,h] of spruces)spruce(t,[x,z],h,2.7,0x34452f);for(const [x,z,h] of dark)spruce(t,[x,z],h,2.6,0x2b3d31);for(const x of [-1287,-1296])bench(t,off(x,6.7),way(x))}),
  at([-1425,-290],t=>{for(const [i,[x,z]] of grove.entries())spruce(t,[x,z],12+i%3,3,0x2c3b2d)}),
  // Crossings: 70 s, the red and white one at 81 s, 100 s. Speed hump at 99 s.
  at([-1308,-259],t=>{zebra(t,-1310);crossing(t,off(-1306.5,5.6),back(-1306))}),
  at([-1424,-267],t=>{zebra(t,-1424,true);crossing(t,off(-1421,5.6),back(-1421))}),
  at([-1638,-180],t=>{zebra(t,-1637.5);crossing(t,off(-1633.5,5.6),back(-1634))
   if(!t.detail)for(let d=-3.2;d<3.3;d+=.92)box(t,off(-1621,d),north(-1621),.86,.5,.15,.25,0x3f3f3d,(d*10&1)?0x8c8a55:0x4a4a47)}),
  // Corner park.
  at([-1380,-250],t=>{
   willow(t,[-1350,-253],10.5,5.4);willow(t,[-1436,-240],9.5,5);willow(t,[-1455,-237],8.5,4.4)
   for(const [x,z] of [[-1357,-254],[-1366.5,-257],[-1366.5,-248],[-1386.5,-250.5],[-1399,-243.5]])lantern(t,[x,z])
   bench(t,[-1354,-249],[0,1]);bench(t,[-1353.6,-254.5],[.2,1]);bench(t,[-1367,-252],[0,1])
   if(!t.detail){
    for(const g of [[[-1392.5,-259.6],[-1366,-259.6]],[[-1352,-256.6],[-1349.5,-256.6],[-1343,-249.3],[-1327,-243.7]]])for(let i=1;i<g.length;i++){const [a,b]=g[i-1],[c,d]=g[i];box(t,[(a+c)/2,(b+d)/2],[c-a,d-b],hypot(c-a,d-b),.16,-.1,.2,0xbab5a6)}
    for(let i=0;i<5;i++)box(t,[-1391.5+i*.3,-250.5-i*.5],[1,.35],5,.45,0,.55-.08*i,0xb9a468,0xcdb878)
   }
   net(t,[[-1398,-256.5],[-1404,-255],[-1413,-251.5],[-1421,-250],[-1430.5,-245.5]])
  }),
  // Pond verge.
  at([-1455,-251],atb),
  at([-1462,-250],t=>{yellowBin(t,off(-1459.5,6),way(-1462));yellowBin(t,off(-1474,-6.2),way(-1474));yellowBin(t,off(-1629.5,5.8),way(-1629))}),
  at([-1480,-256],billboard),
  at([-1550,-205],t=>{for(const [x,d,h,r,l] of greens)if(!inCafe(x))tree(t,[x,pathZ(x)+d],h,r,l)
   if(!t.detail){const o=[-1526,-203];for(const a of [-1.1,1.1])box(t,[o[0]+a,o[1]],[1,0],.1,.1,-.2,3.6,0x7c8081);box(t,o,[1,0],2.6,.1,1.3,3.7,0xb9c6cf);box(t,[o[0],o[1]-.06],[1,0],2.5,.06,3.1,3.6,0x5d7fa3)}}),
  at([-1567,-205],stop),
  // Main-road sign over the hump warning.
  at([-1592,-195],t=>{const o=off(-1591.5,5.7),f=back(-1592);sign(t,o,f,{shape:'triangle',h:2.1,size:.85});sign(t,o,f,{shape:'diamond',h:2.95,size:.95,color:0xe0cf1c})}),
  // South side lights and their wires, one lamp per span.
  at([-1500,-250],t=>{const p=lamps.map(x=>off(x,-6.6));p.forEach((o,i)=>pole(t,o,{h:8.3,arm:north(lamps[i])}));wires(t,p,{h:8,count:2})}),
  at([-1606,-205],t=>{for(const [x,d,h] of [[-1628.5,-11,7],[-1646,-10,6.5]])thuja(t,off(x,d),h,2.2,0x3c4a38)
   box(t,off(-1633,-6.2),north(-1633),.7,.05,t.detail?2.05:2,2.6,0xe3e3dd);if(!t.detail)tube(t,surf(t,off(-1633,-6.15),0),surf(t,off(-1633,-6.15),2.4),.03,0xb9bab5,5)}),
  // Lane: leaning brace and pole at the corner, hut, scrub, lamp, containers, whitewashed trunks.
  at([-1656,-162],t=>{
   const o=[-1657.5,-164.5];pole(t,o,{h:8.5});if(!t.detail)tube(t,surf(t,[-1660,-164],-.2),surf(t,[-1658,-164.5],7.2),.13,0x6a5f51,6)
   sign(t,[-1653.5,-163.8],[.95,-.4],{shape:'triangle',h:2.3,size:.8})
   spruce(t,lane(6.5,4.7),3.6,1.1,0x46624a)
   for(const [x,z,h] of [[-1664,-155.5,8],[-1666.5,-151.5,8.5],[-1661.5,-152,7.5],[-1672,-149.5,8.5],[-1671,-155,7.5]])tree(t,[x,z],h,1.9,1.9,0x46503a)
  }),
  at([-1652.5,-149],transformer),
  at([-1638,-146],t=>{
   for(let i=0;i<9;i++)scrub(t,lane(22+i*2,-6-1.6*(i%2)),1.7+.3*(i%3));pole(t,lane(27,-3.4),{h:8,color:0xb5b2a8,arm:[.923,-.385]});bins(t,lane(41.5,-5.4),[.385,.923],{n:3,color:0x3a4a68,roof:0x4c565c})
   for(let i=0;i<15;i++)tree(t,lane(13.5+i*2.1,3.9+.35*wob(i)),8.5+wob(i*3),1.7,3,0x4a5439,true)
  })
 ]
}
