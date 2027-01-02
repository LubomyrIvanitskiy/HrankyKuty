// The square with the memorial to the fighters for the freedom of Ukraine, from two photos of 31 December 2026.
// The place of the camera was found from the corners of the two blocks behind, the sizes follow from it: the memorial
// is 10 m high and stands 22 m from the middle of the avenue, its face to the road.
// Estimated: whatever lies behind the memorial and in front of the yellow line, and the eastern end of the paving.
import {own,span,box,tube,shrub,grassTuft,shade,tree,thuja} from '../props.js?v=sv22'
import {cedar,glyph} from './s09.js?v=sv22'
const {sin,cos,PI,hypot,floor,ceil,max,min,abs}=Math
const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)}
// u: metres to the east along the avenue from the corner with the side street, d: from its middle towards the block.
const O=[-1784.8,-117],E=[.917,-.398],N=[.398,.917],Z=[-.398,-.917],W=[-.917,.398]
const at=(u,d)=>[O[0]+u*E[0]+d*N[0],O[1]+u*E[1]+d*N[1]]
const MID=-27.2,AX=22.6
// ---------- paving ----------
const brick=0x5f4f49,H=.17
function floorTools(t){
 const P=(u,d,h=H)=>{const o=at(u,d);return [o[0],t.ground(...o)+h,o[1]]}
 const flat=(a,b,c,e,col,h=H,tag=.49)=>t.quad(P(a,b,h),P(c,b,h),P(c,e,h),P(a,e,h),col,tag,1)
 const plain=(a,b,c,e)=>{const n=max(1,ceil((c-a)/2)),m=max(1,ceil((e-b)/2));for(let i=0;i<n;i++)for(let j=0;j<m;j++)flat(a+(c-a)*i/n,b+(e-b)*j/m,a+(c-a)*(i+1)/n,b+(e-b)*(j+1)/m,shade(brick,.95+.1*rnd(i+a,j+b)))}
 return {P,flat,plain}
}
// One woven lozenge in its own piece of paving, row by row, so that nothing lies over anything else.
const bands=[[.98,0xb08c3c],[.74,0x6e3b38],[.5,0x3f3d3f],[.3,0xbfb8a4]]
function gem(F,uc,dc,hw,hd){
 const n=11,R=.62,q=2*R/n
 if(hd>R){F.flat(uc-hw,dc-hd,uc+hw,dc-R,brick);F.flat(uc-hw,dc+R,uc+hw,dc+hd,brick)}
 for(let j=0;j<n;j++){
  const a=dc-R+j*q,b=a+q,k=abs(j-5)/5.6,w=bands.map(([r])=>max(0,r-k*.98))
  let x=hw
  const put=(y,c)=>{if(x-y<.005)return;if(y<=0){F.flat(uc-x,a,uc+x,b,c)}else{F.flat(uc-x,a,uc-y,b,c);F.flat(uc+y,a,uc+x,b,c)}x=y}
  put(w[0],brick);bands.forEach(([,c],i)=>{if(x>0)put(i<3?w[i+1]:0,i===3&&j===5?0x454345:c)})
 }
}
function paving(t){
 if(t.detail)return
 const F=floorTools(t),{plain,flat}=F,L=-35,R=-15
 plain(L,10,R,14.75);for(let u=L;u<R;u+=2)flat(u,14.75,u+2,14.87,0xa98538);plain(L,14.87,R,15.85)
 plain(L,15.85,-33.9,17.15);plain(-16.3,15.85,R,17.15);for(let k=-3;k<5;k++)gem(F,-26.2+2.2*k,16.5,1.1,.65)
 plain(L,17.15,R,17.5)
 plain(L,17.5,-33.8,25.7);plain(-31.6,17.5,-31,25.7);plain(-23.4,17.5,-23,25.7);plain(-20.8,17.5,R,25.7)
 for(const u of [-32.7,-21.9])for(let k=0;k<5;k++)gem(F,u,18.32+1.64*k,1.1,.82)
 plain(L,25.7,R,27)
 // Lawn behind the fence, up to the block.
 for(let u=-36;u<-15.5;u+=3)for(let d=27.2;d<48;d+=3)flat(u,d,min(u+3,-15.5),min(d+3,48.5),shade(rnd(u,d)>.45?0x6c7447:0x67603f,.92+.14*rnd(d,u)),.1,2.25)
}
// A straight kerb or beam between two places, hi and lo over the land.
function beam(t,a,b,w,lo,hi,col,step=2.4){
 const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/step)),x=(b[1]-a[1])/L*w/2,y=(b[0]-a[0])/L*w/2
 const P=(k,s,h)=>{const u=a[0]+(b[0]-a[0])*k-s*x,d=a[1]+(b[1]-a[1])*k+s*y,o=at(u,d);return [o[0],t.ground(...o)+h,o[1]]}
 const l=Array.isArray(lo)?k=>lo[0]+(lo[1]-lo[0])*k:()=>lo,g=Array.isArray(hi)?k=>hi[0]+(hi[1]-hi[0])*k:()=>hi
 for(let i=0;i<n;i++){const p=i/n,q=(i+.985)/n,c=shade(col,.94+.1*rnd(i,a[0]+b[1]))
  t.quad(P(p,-1,g(p)),P(q,-1,g(q)),P(q,1,g(q)),P(p,1,g(p)),c,1,1)
  for(const s of [-1,1])t.quad(P(p,s,l(p)),P(q,s,l(q)),P(q,s,g(q)),P(p,s,g(p)),c,1,s<0?.82:.9)}
 for(const k of [0,1])t.quad(P(k,-1,l(k)),P(k,1,l(k)),P(k,1,g(k)),P(k,-1,g(k)),col,1,.86)
}
// ---------- flower bed with the steps ----------
const bed={l:-31,r:-23.4,f:17.5,b:25.7},slab={l:-29.75,r:-24.65,f:20.4,b:24.2,h:.44}
function garden(t){
 const {P}=floorTools(t),paint=0xb4bac0
 const {l,r,f,b}=bed
 if(t.detail)return
 for(const [p,q] of [[[l,f],[r,f]],[[r,f],[r,b]],[[r,b],[l,b]],[[l,b],[l,f]]])beam(t,p,q,.22,0,.34,paint,2.6)
 // Crushed stone: red by the memorial, black along the kerb.
 const lift=d=>.24+.16*min(1,max(0,(d-f)/(slab.f-f))),side=d=>{const k=(d-f)/(slab.f-f);return [l+.15+(slab.l-l-.15)*k,r-.15+(slab.r-r+.15)*k]}
 const rows=9,cols=24,steps=[MID-.95,MID+.95]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const d0=f+.1+(slab.f-f-.1)*j/rows,d1=f+.1+(slab.f-f-.1)*(j+1)/rows,[a0,b0]=side(d0),[a1,b1]=side(d1)
  const p=(k,a,b)=>k<cols/2?a+(steps[0]-a)*k/(cols/2):steps[1]+(b-steps[1])*(k-cols/2)/(cols/2)
  const draw=(k0,k1,A,B)=>{const c=rnd(i,j)<.12+.9*Math.min(1,max(0,(j-1.6)/3.4))?[0x7c5249,0x8a5d52,0x6d4740][floor(rnd(j,i)*3)]:[0x3b3a3b,0x454446,0x313132][floor(rnd(j,i)*3)]
   t.quad(P(A,d0,lift(d0)),P(B,d0,lift(d0)),P(k1,d1,lift(d1)),P(k0,d1,lift(d1)),c,2.25,1)}
  const right=i>=cols/2,K=i+1,A=right&&i===cols/2?steps[1]:p(i,a0,b0),A1=right&&i===cols/2?steps[1]:p(i,a1,b1),B=!right&&K===cols/2?steps[0]:p(K,a0,b0),B1=!right&&K===cols/2?steps[0]:p(K,a1,b1)
  draw(A1,B1,A,B)
 }
 // Soil at the sides and behind.
 const soil=(q,i)=>t.quad(...q.map(([u,d,h])=>P(u,d,h)),[0x4a3d37,0x51443b][i%2],2.25,1)
 ;[[l,slab.l,-1],[r,slab.r,1]].forEach(([e,s],i)=>{soil([[e,f+.1,.24],[e,slab.f,.24],[s,slab.f,.4],[s,slab.f,.4]],i);for(let d=slab.f;d<b;d+=1.35)soil([[e,d,.24],[e,min(b,d+1.35),.24],[s,min(b,d+1.35),.36],[s,d,.36]],i)})
 soil([[slab.l,slab.b,.36],[slab.r,slab.b,.36],[slab.r,b,.24],[slab.l,b,.24]],1)
 const rust=0x4e3732
 beam(t,[l+.15,f+.15],[slab.l,slab.f],.14,.1,[.33,.5],rust,1.2);beam(t,[r-.15,f+.15],[slab.r,slab.f],.14,.1,[.33,.5],rust,1.2)
 // Steps: brown kerbs, treads of red and dark tiles.
 for(const s of steps)beam(t,[s,f+.12],[s,slab.f],.13,0,[.36,.5],rust,1.4)
 const T=[[17.62,18.5,.22],[18.5,19.42,.33],[19.42,slab.f,.43]]
 T.forEach(([a,c,h],i)=>{
  const u0=steps[0]+.06,u1=steps[1]-.06,n=9,w=(u1-u0)/n
  for(let k=0;k<n;k++)t.quad(P(u0+k*w,a+.1,h),P(u0+(k+1)*w,a+.1,h),P(u0+(k+1)*w,c,h),P(u0+k*w,c,h),k<2||k>6?shade(0x7d4a40,.94+.12*rnd(k,i)):shade(0x504b49,.94+.12*rnd(k,i)),.5,1)
  t.quad(P(u0,a,h),P(u1,a,h),P(u1,a+.1,h),P(u0,a+.1,h),0x5b413b,.5,1);t.quad(P(u0,a,h-.16),P(u1,a,h-.16),P(u1,a,h),P(u0,a,h),rust,1,.9)
 })
 // Low floodlights.
 for(const [u,d] of [[-30.3,18],[-24.2,17.95]]){box(t,at(u,d),E,.24,.12,.22,.44,0x26282a)}
}
function bushes(t){
 if(t.detail)return
 // Barberry along both sides of the bed and dry fountain grass at the corners.
 const Q=[[-30.6,21.2,.75],[-30.3,22.1,.8],[-30.6,23.1,.8],[-30.3,24.1,.75],[-30.9,20.2,.6],[-24.2,20.1,.8],[-24,21,.9],[-24.3,21.9,.85],[-24,22.8,.9],[-24.1,23.8,.85],[-29,25.3,.7],[-27.5,25.3,.7],[-26,25.3,.7]]
 for(const [u,d,h] of Q){shrub(t,at(u,d),h*1.15,.75,0x553a37);for(let i=0;i<3;i++)grassTuft(t,at(u+.5*(rnd(i,u)-.5),d+.8*(rnd(i,d)-.5)),h*1.05,.5,i?0x4f3533:0x6a473e,26)}
 for(const [u,d,h] of [[-30.7,19.1,.7],[-23.75,18.7,.95],[-23.7,19.4,1],[-23.75,20.2,.9]])grassTuft(t,at(u,d),h,.42,0x8a6f55,24)
}
// ---------- low dark fence of short boards on a white kerb ----------
function paling(t,pts){
 const s=pts.map(q=>at(...q)),m=at((pts[0][0]+pts.at(-1)[0])/2,pts[1][1])
 if(!(t=own(t,'fence',m,{species:'bars',height:.7,width:span(s),line:s})))return
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1])
  if(!t.detail){beam(t,a,b,.18,0,.2,0xb4bac0);beam(t,a,b,.05,.3,.62,0x3b2f29)}
  else{const n=Math.round(L/.14),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],dir=[E[0]*u[0]+N[0]*u[1],E[1]*u[0]+N[1]*u[1]]
   for(let k=0;k<n;k++){const s=(k+.5)*L/n,o=at(a[0]+u[0]*s,a[1]+u[1]*s),y=t.ground(...o);for(const e of [-1,1]){const q=(v,h)=>[o[0]+dir[0]*v-dir[1]*e*.045,y+h,o[1]+dir[1]*v+dir[0]*e*.045],c=rnd(k,i)>.8?0x7a5a3a:[0x42342d,0x4d3d33,0x392e29][k%3];t.quad(q(-.045,.24),q(.045,.24),q(.045,.7),q(-.045,.7),c,1,1)}}}
 }
}
// Lamp: dark post, scrolled bracket and two white globes.
function lamp(t,o){
 if(!(t=own(t,'thing',o,{species:'pole',height:3.7})))return
 if(t.detail)return
 const y=t.ground(...o),P=(a,h)=>[o[0]+E[0]*a,y+h,o[1]+E[1]*a],c=0x3d3431
 tube(t,P(0,-.2),P(0,.9),.075,c,6,.055);tube(t,P(0,.9),P(0,3.35),.045,c,6)
 for(const s of [-1,1]){
  const arc=[[0,2.95],[.18,2.86],[.36,2.92],[.45,3.12]];for(let i=1;i<4;i++)tube(t,P(s*arc[i-1][0],arc[i-1][1]),P(s*arc[i][0],arc[i][1]),.022,c,4)
  tube(t,P(s*.45,3.1),P(s*.45,3.18),.07,c,6);tube(t,P(s*.45,3.16),P(s*.45,3.3),.1,0xe9e9e4,8,.19);tube(t,P(s*.45,3.3),P(s*.45,3.43),.19,0xf0f0ec,8,.16);tube(t,P(s*.45,3.43),P(s*.45,3.54),.16,0xf0f0ec,8,.03)
 }
}
// ---------- the memorial ----------
function memorial(t){
 const o=at(MID,AX)
 if(!(t=own(t,'thing',o,{species:'monument',height:10.1,width:5})))return
 const base=t.ground(...o)
 // a: to the right as seen from the road, f: towards the road, h: up.
 const P=(a,h,f)=>[o[0]+E[0]*a+Z[0]*f,base+h,o[1]+E[1]*a+Z[1]*f]
 const quad=(a,b,c,d,col,k=1)=>t.quad(P(...a),P(...b),P(...c),P(...d),col,1,k)
 const tri=(a,b,c,col,k=1)=>t.tri(P(...a),P(...b),P(...c),col,1,k)
 const stone=0xb9b8b4,gold=0xb98f3a,bronze=0x3b3733
 // A tapered block: half width, front, back at the foot and at the top.
 const taper=([w,f,b],[W,F,B],h,H,c,lid=c)=>{
  const q=[[-w,h,f],[w,h,f],[w,h,b],[-w,h,b]],r=[[-W,H,F],[W,H,F],[W,H,B],[-W,H,B]]
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(q[i],q[j],r[j],r[i],c,[1,.86,.8,.74][i])}
  quad(...r,lid,1)
 }
 const w=h=>1.4-.56*(h-.84)/7.4,fr=h=>1.35-.53*(h-.84)/7.4,bk=h=>-.55+.1*(h-.84)/7.4
 if(t.detail){
  // СЛАВА УКРАЇНІ – ГЕРОЯМ СЛАВА! in gilded letters over the arch.
  const s='СЛАВА УКРАЇНІ-ГЕРОЯМ СЛАВА!',R=1.04,y=3.32,size=.115,n=s.length,lo=PI*1.03,step=PI*1.06/(n-1)
  ;[...s].forEach((ch,i)=>{const a=lo-i*step,c=cos(a),v=sin(a)
   const put=(x,z,e)=>{const X=(x-.45)*size,Y=R+z*size,u=c*Y+v*X,h=y+v*Y-c*X;return [u,h,fr(h)+e]}
   for(const q of ch==='-'?[[.1,.75,.8,.75]]:glyph[ch]||[])for(let k=2;k<q.length;k+=2){const [A,B,C,D]=q.slice(k-2,k+2),L=hypot(C-A,D-B),p=-(D-B)/L*.15,r=(C-A)/L*.15
    quad(put(A-p,B-r,.035),put(C-p,D-r,.035),put(C+p,D+r,.035),put(A+p,B+r,.035),0xc79a35)}
  })
  // Lines of the brass plate, not to be read.
  for(let i=0;i<7;i++)quad([.98-(i%3)*.03,.74-i*.042,1.92],[1.42+(i%2)*.03,.74-i*.042,1.92],[1.42+(i%2)*.03,.752-i*.042,1.92],[.98-(i%3)*.03,.752-i*.042,1.92],0x5d4a20)
  return
 }
 // Granite slab and plinth.
 taper([2.55,AX-slab.f,AX-slab.b],[2.55,AX-slab.f,AX-slab.b],-.7,slab.h,0x4b4e4f,0x676b6c)
 taper([1.98,1.78,-1.05],[1.76,1.6,-.85],slab.h,.84,stone,0xc2c1bd)
 quad([.92,.42,1.84],[1.48,.42,1.84],[1.48,.8,1.84],[.92,.8,1.84],0xa98a3e)
 quad([.92,.8,1.84],[1.48,.8,1.84],[1.48,.8,1.6],[.92,.8,1.6],0x8a7030)
 quad([.92,.42,1.84],[.92,.8,1.84],[.92,.8,1.55],[.92,.42,1.55],0x8a7030,.8);quad([1.48,.42,1.84],[1.48,.8,1.84],[1.48,.8,1.55],[1.48,.42,1.55],0x8a7030,.9)
 // Shaft with an arched niche.
 const r=.9,sill=1.75,spring=3.32,top=8.24,deep=.05,S=(a,h,e=0)=>[a,h,fr(h)+e]
 for(const s of [-1,1]){
  quad([s*w(.84),.84,fr(.84)],[s*w(.84),.84,bk(.84)],[s*w(top),top,bk(top)],[s*w(top),top,fr(top)],stone,s<0?.8:.88)
  quad(S(s*r,sill),S(s*w(sill),sill),S(s*w(spring),spring),S(s*r,spring),stone)
  quad([s*r,sill,fr(sill)],[s*r,sill,deep],[s*r,spring,deep],[s*r,spring,fr(spring)],stone,s<0?.84:.74)
 }
 quad([-w(.84),.84,bk(.84)],[w(.84),.84,bk(.84)],[w(top),top,bk(top)],[-w(top),top,bk(top)],stone,.76)
 quad(S(-w(.84),.84),S(w(.84),.84),S(w(sill),sill),S(-w(sill),sill),stone)
 quad([-r,sill,fr(sill)],[r,sill,fr(sill)],[r,sill,deep],[-r,sill,deep],0xc6c5c1,.95)
 const A=14,cap=4.3,arc=i=>[r*-cos(i*PI/A),spring+r*sin(i*PI/A)]
 for(let i=0;i<A;i++){const [a,h]=arc(i),[b,H]=arc(i+1),e=x=>x/r*w(cap)
  quad(S(a,h),S(b,H),S(i===A-1?w(cap):e(b),cap),S(i===0?-w(cap):e(a),cap),stone)
  quad(S(a,h),S(b,H),[b,H,deep],[a,h,deep],stone,.62+.2*abs(i-A/2)/A)
  tri([a,h,deep],[b,H,deep],[0,spring,deep],0xc4c4c6,.9)
 }
 for(const s of [-1,1])tri(S(s*r,spring),S(s*w(spring),spring),S(s*w(cap),cap),stone)
 quad([-r,sill,deep],[r,sill,deep],[r,spring,deep],[-r,spring,deep],0xc4c4c6,.9)
 quad(S(-w(cap),cap),S(w(cap),cap),S(w(top),top),S(-w(top),top),stone)
 // Flared cross: four wedges, deep valleys between them, the same on both faces.
 const C=9.05,F=fr(top)+.14,B=bk(top)-.1
 for(const [face,k] of [[F,1],[B,.8]])for(let i=0;i<4;i++){
  const g=i*PI/2,V=(u,h,f)=>[u*cos(g)-h*sin(g),C+u*sin(g)+h*cos(g),f],m=face*.25+(F+B)/2*.75
  const a=V(-.2,.2,face),b=V(-.6,1.03,face),c=V(.6,1.03,face),d=V(.2,.2,face),e=V(-.72,.98,m),q=V(.72,.98,m),z=V(-.3,.3,m),y=V(.3,.3,m)
  quad(a,b,c,d,stone,k*[.98,.94,.9,.96][i])
  quad(b,e,z,a,stone,k*[.6,.66,.5,.72][i]);quad(c,q,y,d,stone,k*[.72,.5,.66,.6][i])
  quad(b,c,q,e,stone,k*[1.05,.8,.6,.84][i])
 }
 for(let i=0;i<4;i++){const g=i*PI/2,V=(u,h,f)=>[u*cos(g)-h*sin(g),C+u*sin(g)+h*cos(g),f],f=F*.25+(F+B)/2*.75,b=B*.25+(F+B)/2*.75
  quad(V(-.72,.98,f),V(.72,.98,f),V(.72,.98,b),V(-.72,.98,b),stone,[1.05,.78,.58,.86][i])
  for(const s of [-1,1])quad(V(s*.72,.98,f),V(s*.3,.3,f),V(s*.3,.3,b),V(s*.72,.98,b),stone,.62)
  quad(V(-.3,.3,f),V(.3,.3,f),V(.3,.3,b),V(-.3,.3,b),stone,.7)}
 quad([-.3,C-.3,F-.01],[.3,C-.3,F-.01],[.3,C+.3,F-.01],[-.3,C+.3,F-.01],stone,.9)
 quad([-.3,C-.3,B+.01],[.3,C-.3,B+.01],[.3,C+.3,B+.01],[-.3,C+.3,B+.01],stone,.72)
 const plate=(l,b,r,T,f,c,e=.09)=>{quad([l,b,f],[r,b,f],[r,T,f],[l,T,f],c);for(const x of [l,r])quad([x,b,f],[x,T,f],[x,T,f-e],[x,b,f-e],c,.7);for(const h of [b,T])quad([l,h,f],[r,h,f],[r,h,f-e],[l,h,f-e],c,h===T?1:.6)}
 plate(-.16,C-.5,.16,C+.5,F+.1,gold);plate(-.47,C-.16,.47,C+.16,F+.1,gold)
 plate(-.11,C-.45,.11,C+.45,F+.125,0xc08a62,.03);plate(-.42,C-.11,.42,C+.11,F+.125,0xc08a62,.03)
 {const R=[[0,.27],[.07,.07],[.27,0],[.07,-.07],[0,-.27],[-.07,-.07],[-.27,0],[-.07,.07]];R.forEach((p,i)=>{const q=R[(i+1)%8];tri([p[0],C+p[1],F+.14],[q[0],C+q[1],F+.14],[0,C,F+.18],gold,i%2?.75:1)})
  for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4;quad([.085*cos(a),C+.085*sin(a),F+.19],[.085*cos(b),C+.085*sin(b),F+.19],[.11*cos(b),C+.11*sin(b),F+.19],[.11*cos(a),C+.11*sin(a),F+.19],0x6b5220)}}
 // Bronze: the mother under a veil holds her fallen son across her knees.
 // A round body between two places with its own radii at both ends; squash flattens it from front to back.
 const limb=(rings,c=bronze,n=8,squash=1)=>{
  const M=rings.map(([a,h,f],i)=>{const p=rings[max(0,i-1)],q=rings[min(rings.length-1,i+1)],L=hypot(q[0]-p[0],q[1]-p[1])||1;return [-(q[1]-p[1])/L,(q[0]-p[0])/L]})
  const ring=i=>Array.from({length:n},(_,k)=>{const [a,h,f,R]=rings[i],g=k*2*PI/n,x=R*cos(g);return [a+M[i][0]*x,h+M[i][1]*x,f+R*squash*sin(g)]})
  let last=ring(0)
  const lid=(q,k)=>{for(let j=2;j<n;j++)tri(q[0],q[j-1],q[j],c,k)}
  lid(last,.7)
  for(let i=1;i<rings.length;i++){const now=ring(i);for(let k=0;k<n;k++){const j=(k+1)%n,g=(k+.5)*2*PI/n,up=M[i][1]*cos(g);quad(last[k],last[j],now[j],now[k],c,.8+.5*up+.26*sin(g)+.12*(rnd(k,i+rings[0][0])-.5))}last=now}
  lid(last,1)
 }
 const q=.72 // the figures sit this far in front of the axis
 limb([[.05,1.75,q,.72],[.08,2.1,q+.02,.66],[.06,2.45,q-.02,.44],[.02,2.8,q-.08,.36],[0,3.02,q-.08,.33],[-.03,3.16,q-.06,.18]],bronze,10,.72)
 limb([[-.03,3.1,q-.03,.15],[-.08,3.26,q+.02,.2],[-.11,3.42,q+.04,.18],[-.1,3.54,q+.02,.07]],0x3d3833,8,1.05) // veil
 limb([[-.13,3.3,q+.17,.05],[-.15,3.38,q+.19,.08],[-.14,3.46,q+.15,.05]],0x6a625a,6) // face in the shade of the veil
 limb([[-.3,3.02,q,.13],[-.48,2.74,q+.16,.12],[-.46,2.5,q+.34,.09],[-.3,2.42,q+.42,.06]]);limb([[.3,3,q,.13],[.46,2.74,q+.16,.12],[.58,2.52,q+.3,.09],[.7,2.45,q+.38,.06]])
 // Knees and the folds of the robe down to the sill.
 limb([[-.34,1.76,q+.42,.2],[-.3,2.1,q+.44,.2],[-.22,2.34,q+.3,.16]]);limb([[.44,1.76,q+.42,.2],[.4,2.1,q+.44,.22],[.28,2.36,q+.3,.16]])
 for(let i=0;i<9;i++){const a=-.72+i*.19;limb([[a*1.08,1.75,q+.52-abs(a)*.16,.085],[a+.03*(i%3-1),2.02,q+.5-abs(a)*.16,.06],[a*.8,2.3,q+.4,.03]],i%2?0x35302c:0x4a443e,5)}
 // The son: head at the left, arm hanging, knees at the right.
 limb([[-1.07,2.18,q+.54,.08],[-.99,2.25,q+.54,.145],[-.88,2.31,q+.52,.12]],0x57504a)
 limb([[-.86,2.34,q+.5,.1],[-.7,2.36,q+.5,.19],[-.42,2.32,q+.52,.2],[-.1,2.24,q+.54,.16],[.2,2.26,q+.54,.18]],0x57504a,9,.9)
 limb([[-.68,2.3,q+.66,.08],[-.74,2.05,q+.7,.065],[-.64,1.8,q+.72,.05]],0x57504a,6)
 for(const s of [0,.15])limb([[.12,2.28,q+.42+s,.15],[.42,2.44,q+.42+s,.14],[.68,2.58,q+.4+s,.12],[.74,2.4,q+.44+s,.11],[.7,2.08,q+.46+s,.08],[.74,1.8,q+.5+s,.07]],s?0x57504a:0x453f3a,7)
 limb([[.76,1.76,q+.22,.17],[.78,2.3,q+.2,.15],[.8,2.84,q+.2,.09]],0x38332f,7)
 // Wreaths: a large oval one in the middle, a striped one leaning at the left.
 const wreath=(a,h,f,W,H,cols,lean=0,turn=0)=>{for(let k=0;k<3;k++)for(let i=0;i<22;i++){const g=i*2*PI/22+k*.14,R=1-.27*k,x=W*R*cos(g),y=H*R*sin(g),s=.062,c=cols(k,i),X=a+x*cos(turn),D=f+x*sin(turn)-lean*(y+H)+.03*rnd(i,k)
   const m=[X,h+y,D+.05];for(let j=0;j<4;j++){const b=j*PI/2+i,e=b+PI/2;tri([X+s*cos(b),h+y+s*sin(b),D],[X+s*cos(e),h+y+s*sin(e),D],m,c,.8+.1*j)}}
  const n=14;for(let i=0;i<n;i++){const g=i*2*PI/n,e=g+2*PI/n;tri([a+W*cos(g)*cos(turn),h+H*sin(g),f+W*cos(g)*sin(turn)-lean*(H*sin(g)+H)-.03],[a+W*cos(e)*cos(turn),h+H*sin(e),f+W*cos(e)*sin(turn)-lean*(H*sin(e)+H)-.03],[a,h,f-lean*H-.03],0x26322c)}
  for(const s of [-1,1])tube(t,P(a+s*.12,h-H*.6,f),P(a+s*.3,.44,f+.12),.012,0x55524c,3)}
 wreath(0,1.18,2,.42,.56,(k,i)=>k===0?[0x32569a,0x3f6bb0,0x2b4680][i%3]:k===1?(i%2?0xd9dcae:0x43663a):[0x5c8dc0,0x8fbd62,0x3b62a4][i%3],.12)
 wreath(-1.12,1.36,1.72,.26,.5,(k,i)=>floor((sin(i*2*PI/22)*(1-.27*k)+1)*3.4)%2?0xd8b62c:0x2f62b2,.18,-.5)
 // Small wooden triple cross.
 box({...t,ground:()=>base},[P(.58,0,1.68)[0],P(.58,0,1.68)[2]],E,.05,.05,.84,1.3,0x5b3424);for(const [h,l] of [[1.2,.34],[1.1,.24]])box({...t,ground:()=>base},[P(.58,0,1.68)[0],P(.58,0,1.68)[2]],E,l,.05,h,h+.05,0x6a3d2a)
}
export default {
 id:'s28',route:[],pave:false,buildings:[],trees:[],
 props:[
  {at:at(-25,15),draw:paving},{at:at(MID,AX-.1),draw(t){garden(t);bushes(t)}},{at:at(MID,AX),draw:memorial},
  {at:at(-27,27),draw(t){paling(t,[[-35.1,20],[-35.1,27.1],[-19.6,27.1],[-19,24.6]])}},
  {at:at(-27,28.5),draw(t){for(const [u,d] of [[-37,17],[-36.6,29.5],[-31.2,28.3],[-20.7,28.3],[-14.6,21]])lamp(t,at(u,d))}},
  // Between the fence and the block: dark thujas and a bare tree at the left, slim junipers, a strip of bare bushes.
  {at:at(-32,31),draw(t){
   for(const [u,d,h,r,c] of [[-40.4,31,8.6,1.7,0x3f4836],[-38.6,32.6,9.2,1.8,0x454b37],[-36.9,31,7.6,1.5,0x4b4c38]])cedar(t,at(u,d),h,r,.9,c,.12)
   tree(t,at(-32.9,32.4),{h:9.4,r:2.6})
   for(const [u,d,h] of [[-35.2,28.9,2.5],[-33.1,29.2,2.9],[-24.2,29.2,2.9],[-21.9,29,2.8]])if(!t.detail)thuja(t,at(u,d),h,.36,0x46584d)
   if(!t.detail){shrub(t,at(-34.1,29.3),1.5,.8,0x8a4a34);for(let i=0;i<17;i++)shrub(t,at(-35.5+i*1.12+.4*rnd(i),30.6+3.5*rnd(i,2)),1.1+.9*rnd(i,3),.8,[0x5b4b40,0x66513f,0x53423a][i%3]);for(let i=0;i<14;i++)grassTuft(t,at(-31+i*.95,28.3+1.2*rnd(i,7)),.7+.4*rnd(i,8),.35,0x8d785a,10)}
  }}
 ]
}
