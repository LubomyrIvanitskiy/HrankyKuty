// Fourth drive, 0-102 s and 356-460 s: the main street from the low shop with the yellow front to the market junction,
// the market edge beside the supermarket, and the school-yellow building behind the Shevchenko monument.
// Seen: shop 0-12 and 360-366 s, brick garage 6 s, driveway and passage 372-376 s, black shop with arched windows 18-27 and
// 384 s, zebra 18-22 and 378-381 s, white shop at the car park 402-416 s, rusty sheets 453-460 s, yellow building 75-95 s.
// Sections s01 and s02 hold the long wall, the supermarket, the stalls and the park; they were adjusted to this film.
// Estimated: all heights (shops 3-4.6 m), depths of the porch and of the black shop, sheds behind the supermarket (only
// their tops show), every rear side. The car stood near (-1437,-267) at 75-94 s: statue and building line up from there.
import {own,tree,birch,shrub,spruce,thuja,fence,pole,box,tube,shade,grassTuft} from '../props.js?v=sv24'
import {area,strip,zebra,shell,crossing} from './s01.js?v=sv24'
const {hypot,min,max,abs,sin,cos,PI,round}=Math
const ROAD=0x7b7a76,WALK=0x7f7c76,GRASS=0x5c6a3d,CURB=0x98958c
const flat=(t,y)=>({...t,ground:()=>y}),top=(p,t)=>max(...p.map(q=>t.ground(...q)))
// Edge of a building seen from outside: u metres from its left end, d metres out of it.
function edge(t,y,[a,b],[c,e]){
 const l=hypot(c-a,e-b),d=[(c-a)/l,(e-b)/l],n=[d[1],-d[0]],k=.86+.1*abs(d[0]),at=(u,h,o=0)=>[a+d[0]*u+n[0]*o,y+h,b+d[1]*u+n[1]*o]
 return {l,d,n,at,xz:(u,o=0)=>[a+d[0]*u+n[0]*o,b+d[1]*u+n[1]*o],
  face:(u,v,h,H,o,col,q=1)=>t.quad(at(u,h,o),at(v,h,o),at(v,H,o),at(u,H,o),col,1,k*q),
  box:(u,v,h,H,o,O,col,cap=col)=>box(flat(t,y),[a+d[0]*(u+v)/2+n[0]*(o+O)/2,b+d[1]*(u+v)/2+n[1]*(o+O)/2],d,v-u,O-o,h,H,col,cap)}
}
function roof(t,p,y,h,c){t.fill(p,(a,b,d)=>t.tri([a[0],y+h,a[1]],[b[0],y+h,b[1]],[d[0],y+h,d[1]],c,2))}
// --- Low shop: grey rendered walls, yellow front on dark piers, open porch at its west end ---------------------------
function shop(p,t){
 const y=top(p,t),low=min(...p.map(q=>t.ground(...q)))-y-.8,grey=0x6f6a69,dark=0x4b494c,foot=0x7c7b7e,yellow=0xb9a838
 const A=[-1115.03,-213.49],B=[-1116.22,-215.82],C=[-1136.89,-206.51],D=[-1133.31,-198.38],G=[-1096.35,-207.68],H=[-1101.91,-219.69]
 const f=edge(t,y,C,B),s=edge(t,y,A,H),e=edge(t,y,H,G)
 if(!t.detail){
  roof(t,p,y,4.1,0x54524e)
  p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=edge(t,y,b,a);if(n.l<.1)return
   const front=abs(n.l-f.l)<.1;if(front)return
   n.face(0,n.l,low,4.5,0,grey);n.face(0,n.l,low,.9,.06,foot);n.face(-.1,n.l+.1,4.4,4.6,.14,0x4d4a45)})
  // Yellow front. The wall stands back behind piers.
  f.box(0,2.7,low,1,-3,-.02,foot,0x8b8883);f.face(2.7,f.l,low,4.4,-.7,grey);f.face(2.7,f.l,low,1,-.3,0x67676b)
  for(const [u,v] of [[0,.7],[2,2.9],[7.6,8.3],[10.9,11.6],[14.2,14.9],[17.5,18.3],[21.8,f.l]])f.box(u,v,low,3.6,-.72,.02,dark)
  f.box(.7,2,2.9,3.6,-.6,0,dark);f.face(2.7,2.95,1,4.4,-3,grey)
  f.face(18.3,f.l,low,4.4,-.1,grey)
  f.box(-.5,17.9,3.55,4.45,-.75,.55,yellow,0x6c675f);f.box(-.5,1,3.55,4.45,-2.5,-.75,yellow,0x6c675f)
  f.box(-.5,17.9,4.45,4.55,-.75,.6,0x5b574f)
  for(const u of [.6,6,11.5,16.9]){f.face(u-.28,u+.28,3.72,4.28,.57,0xa5402f)}
  // Blank poster fields in the colours of the film.
  f.face(3,7.5,1,3.4,.05,0xcdbb78);f.face(5.2,7,1.3,3,.07,0xe0dcc9)
  for(const u of [9.6,12.9,16.2]){f.face(u-.65,u+.65,1.2,3.2,-.64,yellow);f.face(u-.4,u+.4,2,2.7,-.62,0xa5402f)}
  // Entrance recess of the older half with its canopy and steps, 7-9 s.
  s.box(.2,.9,low,4.9,0,1.3,grey,0x54524e);s.box(.9,4.6,3.2,4.5,0,1.1,shade(grey,1.08),0x54524e);s.face(1.1,4.5,.9,3.2,.07,0x565254)
  s.face(2.2,3.6,1,3.1,.1,0x8b8b89);s.box(1.9,4.5,low,1,.05,1.3,0x8a8782)
  for(let i=0;i<4;i++)s.box(2.1,3.7,low,.78-i*.22,1.3+i*.32,1.62+i*.32,0x8f8c86)
  s.face(5.2,5.9,1.3,2.7,.08,0x35383b)
  s.face(7,13.6,1,4.1,.1,0xbba650);for(let i=0;i<14;i++){const a=i*PI/7,b=(i+1)*PI/7,P=(k,r,d)=>s.at(11.4+r*cos(k),2.55+r*sin(k),d);t.tri(P(0,0,.12),P(a,1.4,.12),P(b,1.4,.12),0xe3dfd0);t.tri(P(0,0,.14),P(a,.42,.14),P(b,.42,.14),0x9c3a34)}
  s.face(10.6,12.2,1.35,2.1,.13,0xd9bd45);s.face(7.4,9.3,3,3.5,.12,0x84453d);s.face(7.4,9.5,1.4,2.4,.12,0xb98a3c)
  // East end: air conditioner, bricked-up opening, stained foot.
  e.face(0,e.l,low,.75,.09,0x9d98a0);e.box(4.6,5.5,2.2,2.9,.02,.42,0xd6d5cf);e.face(7.6,8.6,1,2.6,.05,shade(grey,.9));for(const u of [2.4,6.6,9.8])e.face(u-.05,u+.05,.8,4.4,.04,0x565253)
  f.box(18.9,19.8,2.6,3.3,0,.4,0xd6d5cf)
  // Stairs down to the west with yellow rails.
  const w=edge(t,y,D,C)
  for(let i=0;i<5;i++)w.box(w.l-2.6,w.l-.1,low,.8-i*.2,i*.34,i*.34+.34,0x8d8a84)
  for(const u of [w.l-2.6,w.l-.1]){tube(t,w.at(u,1.9,0),w.at(u,.9,2),.03,0xc9b62f,4);tube(t,w.at(u,1.45,0),w.at(u,.45,2),.025,0xc9b62f,4);for(const o of [0,1,2])tube(t,w.at(u,-.4,o),w.at(u,1.9-o*.5,o),.025,0xc9b62f,4)}
  for(const h of [1.5,1.95])tube(t,f.at(.7,h,-.3),f.at(2,h,-.3),.03,0xc9b62f,4)
  return
 }
 f.face(3,7.5,1.02,1.08,.08,0x77746d)
 for(let i=0;i<9;i++)f.face(1.5+i*1.9,1.6+i*1.9,3.7+.5*abs(sin(i*3)),3.8+.5*abs(sin(i*3)),.57,0xe6dfa0)
 s.face(2.87,2.93,1,3.1,.12,0x5b5b5a);s.face(2.3,2.82,1.9,2.9,.12,0x4e5a60);s.face(2.98,3.5,1.9,2.9,.12,0x4e5a60);s.face(5.28,5.82,1.38,2.62,.1,0x56646b)
 for(const u of [2.1,3.7]){for(let i=0;i<4;i++)tube(t,s.at(u,.9-i*.22,1.4+i*.32),s.at(u,1.9-i*.22,1.4+i*.32),.018,0x6d6c69,3);tube(t,s.at(u,1.9,1.3),s.at(u,1.2,2.5),.025,0x6d6c69,4)}
 e.face(4.75,5.2,2.3,2.8,.44,0x77797a)
}
// Flat-roofed garages of silicate brick behind it, 6 s.
function garage(p,t){
 const y=shell(p,t,{h:3.6,wall:0xa9a39a,roof:0x35342f,base:0x8d877d,rim:.3,out:.25})
 const e=edge(t,y,[-1103.1,-202.25],[-1093.17,-207.29]),q=edge(t,y,[-1093.17,-207.29],[-1089.99,-201.09])
 if(!t.detail){for(const u of [2.4,6.2])e.face(u-1.2,u+1.2,0,2.3,.06,0x6b3832);q.face(2.2,3.3,0,2.2,.06,0x6b3832);return}
 for(const n of [e,q])for(let h=.5;h<3.3;h+=.27)n.face(0,n.l,h,h+.02,.015,0x8c867d)
}
// --- Yellow two-storey building with a salmon tile roof behind the monument ------------------------------------------
function yellowHouse(p,t){
 const y=top(p,t),low=min(...p.map(q=>t.ground(...q)))-y-1,H=6.9,wall=0xbcab7c,tile=0xa8685a
 const k=p.map((a,i)=>[edge(t,y,p[(i+1)%4],a),i]),long=k.filter(([e])=>e.l>21)
 const c=p.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]),R=p.map(([x,z])=>{const l=hypot(x-c[0],z-c[1]);return [c[0]+(x-c[0])*(1+1/l),c[1]+(z-c[1])*(1+1/l)]})
 for(const [e] of k){
  const n=round(e.l/3.1),w=e.l/n
  if(!t.detail){e.face(0,e.l,low,H,0,wall);e.face(0,e.l,low,.7,.05,0x8f8271);e.face(0,e.l,3.5,3.65,.06,0xd8cb9c);e.face(-.4,e.l+.4,H-.3,H+.05,.7,0xdad3bd)}
  for(let i=0;i<n;i++)for(const h of [1.2,4.6]){const m=(i+.5)*w
   if(!t.detail){e.face(m-.75,m+.75,h,h+1.7,.07,0xe3e1d8);e.face(m-.75,m+.75,h-.95,h-.05,.05,0x9a5a3c)}
   else for(const s of [-1,1])e.face(m+s*.36-.3,m+s*.36+.3,h+.1,h+1.6,.09,[0x4f5d65,0x616e74,0x46535b][(i+h|0)%3])}
 }
 if(t.detail)return
 // Hipped roof, dormers and chimneys.
 const P=(q,h)=>[q[0],y+h,q[1]],m=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],W=m(R[0],R[3],.5),E=m(R[1],R[2],.5),r0=m(W,E,.3),r1=m(W,E,.7),T=H+5
 t.quad(P(R[0],H),P(R[1],H),P(r1,T),P(r0,T),tile,1,1);t.quad(P(R[2],H),P(R[3],H),P(r0,T),P(r1,T),tile,1,.84);t.tri(P(R[3],H),P(R[0],H),P(r0,T),tile,1,.9);t.tri(P(R[1],H),P(R[2],H),P(r1,T),tile,1,.9)
 for(const [e] of long)for(const u of [.3,.7]){const a=e.l*u,A=e.at(a-1.7,H+.9,-.8),B=e.at(a+1.7,H+.9,-.8),C=e.at(a,H+2.5,-.8),D=e.at(a,H+2.5,-4);t.tri(A,B,C,0x8d5a4b);t.tri(e.at(a-.8,H+1.1,-.75),e.at(a+.8,H+1.1,-.75),e.at(a,H+2,-.75),0x3f4a52);t.quad(A,C,D,e.at(a-1.7,H+.9,-2),tile,1,.8);t.quad(B,C,D,e.at(a+1.7,H+.9,-2),tile,1,.95)}
 for(const u of [.3,.45,.62])box(flat(t,y+H),m(W,E,u),[1,0],1.1,.8,3.5,6.4,0xa5633c,0x77503a)
 // Stair tower at the west end.
 const q=m(p[1],p[2],.25);box(flat(t,y),[q[0]-.6,q[1]],[.99,.11],3,4.5,low,H+2.4,0xa5633c,0x8a5a41);box(flat(t,y),[q[0]-2.2,q[1]],[.99,.11],.3,2.4,2,H+.8,0x5b6a70)
}
// --- White shop with a dark red roof at the car park, 402-416 s. Its gable end carries a green sign field. ------------
const WHITE=[[-1184.59,-122.41],[-1190.16,-130.55],[-1202.88,-122.8],[-1203.67,-124.35],[-1208.05,-121.64],[-1202.88,-113.5],[-1198.51,-116.21],[-1197.31,-114.27]]
function whiteShop(p,t){
 const y=top(p,t),wall=0xcbcac5,red=0x6e3a36,h=3,a=WHITE[0],b=WHITE[1],e=edge(t,y,b,a),s=edge(t,y,[-1202.88,-122.8],b)
 if(!t.detail){
  p.forEach((q,i)=>{const n=edge(t,y,p[(i+1)%p.length],q);n.face(0,n.l,-1.2,h,0,wall);n.face(0,n.l,-1.2,.3,.05,0x86827a)})
  roof(t,p,y,h,0x5c3835)
  // Low double pitch along the building; a shaped front wall hides its end.
  const d=[-.854,.52],L=15.5,P=(u,v,k)=>{const q=e.xz(u,0);return [q[0]+d[0]*v,y+k,q[1]+d[1]*v]},m=e.l/2
  for(const [o,q] of [[-.5,1],[e.l+.5,.82]])t.quad(P(o,-.3,h-.05),P(o,L,h-.05),P(m,L,h+1.3),P(m,-.3,h+1.3),red,1,q)
  t.tri(P(0,L,h),P(e.l,L,h),P(m,L,h+1.25),wall)
  e.face(3.4,e.l-3.4,h-.2,h+1.4,.05,wall);t.tri(e.at(0,h,.05),e.at(3.4,h,.05),e.at(3.4,h+1.1,.05),wall);t.tri(e.at(e.l-3.4,h,.05),e.at(e.l,h,.05),e.at(e.l-3.4,h+1.1,.05),wall)
  e.face(m-1,m+1,2.6,3.7,.1,0x4d7a50);e.face(1,2.9,2.35,2.75,.1,0x35221f);e.face(m-.9,m+.9,0,2.3,.08,0xd9e3dc);e.face(m-.7,m+.7,.05,2.15,.1,0x3a4446);e.box(.4,e.l-.4,-.8,.12,0,1.4,0x8d8b84)
  s.face(8.5,10.4,.9,2.3,.06,0x9b9a92);return
 }
 e.face(1.2,2.7,2.45,2.65,.12,0xb0503a);e.face(m0(e.l)-.03,m0(e.l)+.03,.05,2.15,.12,0xcfd2cd);e.face(e.l-2.4,e.l-.9,1,2.2,.07,0x56646b)
 s.face(2.5,4,1,2.2,.07,0x56646b);for(let i=0;i<9;i++)s.face(8.55+i*.21,8.58+i*.21,.95,2.25,.08,0x5b5d5b);s.face(9.4,9.5,.95,2.25,.09,0xd8d7d2)
}
const m0=l=>l/2
// Plain sheds behind the supermarket: 400-430 s show only dark and rusty roofs above the white shop.
const shed=(wall,roofs,h=2.8)=>(p,t)=>{const y=shell(p,t,{h,wall,roof:roofs,base:0x77736b});if(t.detail)return
 p.forEach((a,i)=>{const e=edge(t,y,p[(i+1)%p.length],a);if(e.l>7)for(let u=2.2;u<e.l-1.6;u+=3.6)e.face(u-1,u+1,.05,2.1,.05,shade(wall,.78))})}
// --- Black shop with three arched windows, 18-27 and 384 s ------------------------------------------------------------
function blackShop(t){
 const o=[-1194,-176.6],d=[.71,.704],f=[.704,-.71],y=t.ground(-1190,-176.5),a=[o[0]-d[0]*6,o[1]-d[1]*6],b=[o[0]+d[0]*6,o[1]+d[1]*6]
 const e=edge(t,y,a.map((v,i)=>v+f[i]*3),b.map((v,i)=>v+f[i]*3))
 if(!t.detail){
  box(flat(t,y),o,d,12,6,-1,3.7,0x35363b,0x45464a);box(flat(t,y),[o[0]+f[0]*.3,o[1]+f[1]*.3],d,12.6,6.8,3.7,3.9,0x29292c)
  e.face(1,2.1,.1,2.4,.05,0xe4e3de);e.box(.6,2.5,-.8,.1,0,1,0x8b8881)
  for(const u of [3.9,6.6,9.9]){e.face(u-.85,u+.85,.9,1.9,.05,0xe2e1dc);for(let i=0;i<8;i++){const P=k=>e.at(u+.85*cos(k*PI/8),1.9+.85*sin(k*PI/8),.05);t.tri(P(i),P(i+1),e.at(u,1.9,.05),0xe2e1dc)}}
  return
 }
 e.face(1.2,1.5,.9,2.2,.07,0x5b666c);e.face(1.6,1.9,.9,2.2,.07,0x5b666c)
 for(const u of [3.9,6.6,9.9]){for(const s of [-.37,.37])e.face(u+s-.29,u+s+.29,1,1.82,.07,0x59656b)
  for(let i=0;i<3;i++){const P=(k,r)=>e.at(u+r*cos(k),1.98+r*sin(k),.07),g=.12+i*PI/3,h=(i+1)*PI/3-.12;t.quad(P(g,.2),P(g,.72),P(h,.72),P(h,.2),0x59656b)}}
 for(let u=.4;u<12;u+=.5)if(abs(u-1.5)>.7)e.face(u,u+.02,.1,.8,.02,0x45464b)
}
// --- Streets ---------------------------------------------------------------------------------------------------------
// Kerb stones along a line; paint keeps the old whitewash on most of them.
function kerb(t,pts,paint=.3,h=.36){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,e]=pts[i],l=hypot(c-a,e-b),n=max(1,round(l/1.5))
  for(let j=0;j<n;j++){const q=(j+.5)/n,w=abs(sin(i*7.1+j*3.3));box(t,[a+(c-a)*q,b+(e-b)*q],[c-a,e-b],l/n-.03,.18,-.15,h,w<paint?0xbdbab0:shade(CURB,.88+.15*w))}}
}
const NORTH=[[-1099.2,-219.5],[-1101.3,-223.8],[-1103.6,-226.3],[-1108,-224.5],[-1128,-214.8],[-1146,-205.7],[-1151.5,-202.3],[-1154.8,-198],[-1155.8,-192],[-1153.2,-180]]
const ISLE=[[-1087.6,-211],[-1094,-223.3],[-1096,-227.6],[-1095.2,-229.9],[-1092,-231.7],[-1070,-241.4],[-1052.5,-249]]
function street(t){
 const worn=(x,z)=>shade(ROAD,.99+.02*abs(sin(x*.7+z*1.3)))
 area(t,[[-1052,-249],[-1070,-241.3],[-1092,-231.6],[-1096,-227.6],[-1094,-223.3],[-1087.6,-211],[-1083,-202],[-1088.5,-199.2],[-1099.2,-219.5],[-1103.6,-226.2],[-1104,-239],[-1052,-261.5]],.21,worn,1)
 area(t,[...NORTH,[-1149,-180],[-1147,-191],[-1142,-199.5],[-1137.3,-206.8],[-1116.4,-216.1],[-1115.2,-213.8],[-1102,-219.9]],.25,(x,z)=>shade((x*3+z*5)%17<3?0x6f6a60:WALK,.93+.1*abs(sin(x*1.7+z))),1)
 kerb(t,NORTH,.2)
 area(t,[...ISLE,[-1052.5,-243],[-1070,-235],[-1089,-226.4],[-1090.5,-222.5],[-1084.5,-211]],.2,(x,z)=>(x*5+z*3)%13<3?0x6f6b43:GRASS,2.2)
 kerb(t,ISLE,.65)
 zebra(t,[-1163.8,-208.6],[-1156.9,-196.6],3.4)
 // Patches, a manhole on the forecourt and the driveway joint.
 if(!t.detail)for(const [x,z] of [[-1112,-219.6],[-1152,-196.4],[-1149.6,-199.6]])for(let i=0;i<10;i++){const P=(k,r)=>{const a=x+r*cos(k*PI/5),b=z+r*sin(k*PI/5);return [a,t.ground(a,b)+.36,b]};t.tri(P(i,.45),P(i+1,.45),P(0,0),0x8e8a82)}
}
// Driveway from the street to the passage of the corner block, with lawns and kerbs on both sides, 372-376 s.
const ahead=(u,d=0)=>[-1146-.9285*u+.3713*d,-241.4+.3713*u+.9285*d]
function driveway(t){
 const a=ahead(19,-12.5),b=ahead(19,6),c=[-1154.6,-211.2]
 strip(t,[a,b],8.2,.27,0x716f6a);strip(t,[b,c],6.4,.275,0x716f6a)
 const side=s=>[ahead(19+s*4.3,.6),ahead(19+s*3.5,7),ahead(19+s*3.3,20),[-1155.4-s*3.9,-213.4+s*1.6]]
 kerb(t,side(1),.15);kerb(t,side(-1),.15)
}
function goldBin(t,o,d){if(!(t=own(t,'thing',o,{species:'bins',height:1})))return;if(t.detail)return
 box(t,o,d,1,.65,.05,.35,0xbfb02a);box(t,o,d,1.15,.8,.35,.65,0xc9ba30);box(t,o,d,1.3,.95,.65,.95,0xd2c337,0xddd04a)}
const at=(q,draw)=>({at:q,draw}),slim={color:0x565a5c}
// Rusty sheets and the shelter roof at the far side of the supermarket's lot, 453-460 s.
function lot(t){
 const line=[[-1200.5,-60.5],[-1198,-54],[-1194.5,-46]]
 fence(t,line,{type:'solid',h:1.5,color:0x685c4a,postColor:0x4a4038,post:2.2})
 fence(t,[[-1194,-44.8],[-1190.5,-37.5]],{type:'bars',h:1.5,color:0x6d6f6c,base:.1})
 if(!t.detail){
  const y=t.ground(-1203,-50),P=(u,v,h)=>[-1202.5+.4*u-.9*v,y+h,-52+.92*u+.4*v]
  for(const h of [0,.1])t.quad(P(-7,-1,3-h),P(7,-1,2.5-h),P(7,3.5,3-h),P(-7,3.5,3.5-h),h?0x3a342e:0x2c2b2a,1,h?.6:1)
  for(const u of [-6.5,0,6.5])for(const v of [-.8,3.2]){const a=P(u,v,-.5),b=P(u,v,3+(v>0?.3:-.2)-u*.03);tube(t,a,b,.08,0x4b3a30,5)}
 }else for(let i=0;i<30;i++)grassTuft(t,[-1199.6+i*.2+.3*sin(i*5),-60+i*.47],.9,.3,0x8a7c58,8)
}
function darkBooth(t,o){ // container shelter of dark sheets by the lane, 452 s
 if(!(t=own(t,'thing',o,{species:'kiosk',height:2.5})))return
 if(!t.detail){box(t,o,[-.843,.538],3,2.1,0,2.3,0x36393d);box(t,o,[-.843,.538],3.3,2.5,2.3,2.45,0x55595c);return}
 for(let i=0;i<9;i++)box(t,[o[0]-.843*(i-4)*.35-.538*1.07,o[1]+.538*(i-4)*.35-.843*1.07],[-.843,.538],.05,.04,.1,2.25,0x6f7274)
}
export default {
 id:'s23',route:[],pave:false,
 buildings:[
  {at:[-1118,-207],draw:shop},
  {at:[-1096.5,-201.8],draw:garage},
  {at:[-1378,-162],draw:yellowHouse},
  {at:[-1198,-121],outline:WHITE,draw:whiteShop},
  {at:[-1198.5,-84.5],draw:shed(0x53565a,0x3b3d40,3.6)},
  {at:[-1208,-98],draw:shed(0xa9a59b,0x553a34)},
  {at:[-1219.5,-111],draw:shed(0x8f8a7e,0x4a403b)},
  {at:[-1225,-125],draw:shed(0x77807a,0x3d4a44)},
  {at:[-1219,-71],draw:shed(0x6d6a63,0x3f3e3c)},
  {at:[-1208,-137],draw:shed(0xb5b1a7,0x4f3733,3)}
 ],
 hide:[[-1187.5,-124],[-1188.6,-87]],
 props:[
  at([-1100,-225],street),at([-1160,-224],driveway),at([-1192,-177.5],blackShop),at([-1197,-50],lot),
  at([-1090,-228],t=>{tree(t,[-1087,-229],{h:10.5,r:4.4,form:'broad',mistletoe:false});shrub(t,[-1086.6,-229.3],.7,.6);goldBin(t,[-1093,-228.9],[-.8,.6])}),
  at([-1150,-197],t=>{crossing(t,[-1149.8,-201.6],[.9,-.43])
   goldBin(t,[-1149,-191.5],[.3,1]);goldBin(t,[-1147.9,-188.8],[.3,1]);tree(t,[-1142.5,-195.5],{h:7.5,r:3,form:'orchard'})}),
  // Dark evergreens, a bare fruit tree and the pole before the balconies of the corner block, 2-5 and 362-364 s.
  at([-1148,-233],t=>{for(const [x,z,h,r] of [[-1150.8,-232.3,8.5,2.2],[-1152.6,-234.6,7,1.8],[-1143.2,-236.6,9.5,2.1],[-1140.5,-238.6,8,1.8]])thuja(t,[x,z],h,r,0x3c4a36)
   shrub(t,[-1147.2,-235.5],3.2,2.2);tree(t,[-1145.5,-231.5],{h:6.5,r:3,form:'orchard'});pole(t,[-1153,-228.6],{h:9,color:0x8d8a83})}),
  // Street light with its wires along the north kerb of the market, and the slim lamps of the car park.
  at([-1168,-165],t=>{pole(t,[-1187.5,-188.8],{h:8.5,arm:[.5,-.8],color:0x6b6964});pole(t,[-1166.6,-129],{h:8.5,arm:[-.8,.5],...slim})}),
  at([-1180,-52],t=>{pole(t,[-1172.5,-63],{h:9,arm:[-.5,-.8],...slim});pole(t,[-1186,-43],{h:9,arm:[-.5,-.8],...slim});darkBooth(t,[-1174.8,-62.6])}),
  // Kerbed entry to the car park and broken stones on the gravel beside it, 399-414 s.
  at([-1176,-134],t=>{kerb(t,[[-1171.6,-139.6],[-1176.5,-131],[-1182,-121.8],[-1186.5,-116.5]],0)
   if(!t.detail)for(let i=0;i<9;i++)box(t,[-1174.5-.7*i+.5*sin(i*4),-142+.35*i+sin(i*7)*.6],[1,.3*i],.5,.35,-.05,.25+.1*abs(sin(i*3)),0x9c998d)
   area(t,[[-1170.8,-141.5],[-1182,-136.5],[-1187.5,-138.5],[-1182.5,-141.5],[-1182.8,-149.5],[-1170,-147.5]],.225,(x,z)=>shade(0x66686b,.9+.25*abs(sin(x*5+z*9))),2.2,1.5)
   area(t,[[-1173.2,-139],[-1183,-122.8],[-1188.5,-131.6],[-1182,-135]],.215,(x,z)=>(x*3+z*7)%11<4?0x6a6a44:0x6b675d,2.2)}),
  at([-1203,-109],t=>{birch(t,[-1200.9,-110.2],11,2.8);birch(t,[-1206.3,-107.9],12,2.9);birch(t,[-1190.5,-116],9.5,2.3)}),
  // Spruces and bare trees round the monument, 75-94 s.
  at([-1390,-198],t=>{spruce(t,[-1401,-190],9.5,2.3,0x2c3d30);spruce(t,[-1390,-194],9,2.3,0x2c3d30);spruce(t,[-1376,-203],11.5,3,0x2c3d30);tree(t,[-1384,-187],{h:8,r:2.6});tree(t,[-1368,-196],{h:7,r:2.4});tree(t,[-1362,-188],{h:7.5,r:2.6})})
 ],
 trees:[]
}
