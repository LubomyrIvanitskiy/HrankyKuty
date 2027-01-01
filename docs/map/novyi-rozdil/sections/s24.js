// Fifth drive (39523), 0-68 s: from the monument west past the shopping centre, up the avenue to the square, into the yard.
// s02 and s09 draw the avenue; this section adds what the new film shows: the north front of the shopping centre (5-17 s),
// dark drinks shop and cafe with the green board (15-27 s), dense pollarded limes, thujas and spruces (25-50 s), the mouth
// of the side road (43-46 s), a board on blue posts (52 s), zebra and wreath at the white stele (57-58 s), glazed shop,
// red-tiled porch and rusty notice pillar at the yard (60-66 s).
// The film is zoomed by turns, so depths are estimates: length of the north front (70 m), place of the dark shop (moved
// some metres west, clear of the mapped paths), tree places to about 3 m. Adverts are panels in their colours, no lettering.
import {own,box,tube,spruce,shrub,tree,sign,shade} from '../props.js?v=sv18'
import {track,ribbon,kerb,patch,grass,litter} from './s02.js?v=sv18'
import {lime,cedar} from './s09.js?v=sv18'
const {hypot,max,min,cos,sin,PI,floor}=Math
const A=track([[-1443.8,-263.1],[-1460.9,-258.1],[-1648.9,-175.1],[-1784.8,-117],[-1949,-45.7]])
const ax=[[-1443.8,-263.1],[-1460.9,-258.1],[-1648.9,-175.1],[-1784.8,-117],[-1949,-45.7]]
const S=x=>{let i=1;while(i<4&&ax[i][0]>x)i++;return A.L[i-1]+(A.L[i]-A.L[i-1])*(x-ax[i-1][0])/(ax[i][0]-ax[i-1][0])}
const off=(x,d)=>A.at(S(x),d) // d metres to the right (north) of the road axis
const W=[-.917,.398],E=[.917,-.398],N=[.398,.917],Z=[-.398,-.917]
const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)}
const at=(q,draw)=>({at:q,draw})
const str=(t,x0,x1,a,b,c,o)=>ribbon(t,A,S(x0),S(x1),a,b,c,o)
// A wall from left corner a to right corner b as seen from outside. Openings follow the ground, the top is level.
function wall(t,a,b){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],g0=t.ground(...a),g1=t.ground(...b),g=s=>g0+(g1-g0)*s/L
 const pt=(s,y,d)=>[a[0]+u[0]*s+n[0]*d,y,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1,G)=>t.quad(pt(l,(G??g(l))+h,d),pt(r,(G??g(r))+h,d),pt(r,(G??g(r))+k,d),pt(l,(G??g(l))+k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c,G)=>{const P=(s,q,e)=>pt(s,(G??g(s))+q,e);face(l,r,h,k,D,c,1,G)
  for(const s of [l,r])t.quad(P(s,h,d),P(s,h,D),P(s,k,D),P(s,k,d),c,1,.76)
  t.quad(P(l,k,d),P(r,k,d),P(r,k,D),P(l,k,D),c,1,1.05);t.quad(P(l,h,d),P(r,h,d),P(r,h,D),P(l,h,D),c,1,.6)}
 return {L,u,n,g,pt,face,slab}
}
const red=0x55282b,dark=0x46494e,lit=0xb9ad6c
// ---------- north front of the shopping centre ----------
// s19 drew the building 34 m deep with a blank north wall. The film shows a front of about 70 m here, so a wing goes on
// to the west and both parts get their fronts. K = north-east corner, U = along the front to the west.
const K=[-1502.63,-252.56],U=[-.921,.39],I=[-.39,-.921],Q=(s,i)=>[K[0]+U[0]*s+I[0]*i,K[1]+U[1]*s+I[1]*i],LEN=71,DEEP=21
function mall(t){
 const M=(s,i)=>[-1535+.39*s-.921*i,-329+.921*s+.39*i],top=max(...[M(0,0),M(83,0),M(83,34),M(0,34),M(41.5,0)].map(q=>t.ground(...q)))+6.6
 const c=[Q(33.6,0),Q(LEN,0),Q(LEN,DEEP),Q(33.6,DEEP)],w=wall(t,Q(0,0),Q(LEN,0)),T=max(top,max(...c.map(q=>t.ground(...q)))+5.6) // s runs from the corner
 const band=(s0,s1,y0,y1,d,c)=>w.face(s0,s1,y0,y1,d,c),panel=(s0,s1,y0,y1,d,D,c)=>w.slab(s0,s1,y0,y1,d,D,c),high=(s0,s1,y0,y1,d,c)=>w.slab(s0,s1,y0,y1,0,d,c,T)
 if(!t.detail){
  const v=(q,y)=>[q[0],y,q[1]]
  for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];if(i===3)continue;t.quad(v(a,t.ground(...a)-1.5),v(b,t.ground(...b)-1.5),v(b,T),v(a,T),i===1?red:i===0?dark:0x7a7c7e,1,i===1?.95:.85)}
  t.quad(v(c[0],T-.3),v(c[1],T-.3),v(c[2],T-.3),v(c[3],T-.3),0x55575a,2)
  // Grey cladding, and red skewed panels between the shops at the west end.
  t.quad(w.pt(40,w.g(40)+3.9,.06),w.pt(0,w.g(0)+3.9,.06),w.pt(0,T,.06),w.pt(40,T,.06),0x4d5056)
  const skew=(a0,a1,b0,b1,col)=>t.quad(w.pt(a1,w.g(a1)-.6,.1),w.pt(a0,w.g(a0)-.6,.1),w.pt(b0,T,.1),w.pt(b1,T,.1),col)
  skew(40,49.5,40,48.5,red);skew(54.5,58,54,57,red);skew(61.5,64,61,63.5,red);skew(66,LEN,65.3,LEN,red)
  high(-.1,LEN+.1,-.1,.12,.18,0x33302f)
  // Glass under the canopy, lit from inside.
  band(1,47,-.3,3.6,.07,0x34373a)
  for(const [a,b,c] of [[1.5,7.5,0x6d6f5a],[8,10,0x3f474a],[16.5,20,0x8d8860],[20.5,24,lit],[25,31,0x4a5152],[31.5,36,0x77775a],[37,40,0x3f474a],])band(a,b,.15,3.1,.09,c)
  band(42,46.5,.15,3.1,.115,0xa9a268)
  panel(-.4,49,3.45,4,.05,2.4,0x642a2d) // canopy
  // Pylon with four panels (13-14 s).
  panel(11,15,-.5,4,.1,.9,0x77797b);high(11,15,-2.9,2.5,.9,0x83868a)
  high(11.6,14.6,1.3,2.35,1.02,0xa85a3c);high(11.9,14.3,1.45,2.2,1.08,0x2e3b57);high(12,14.3,.05,1.2,1,0x3b2f2c);high(12,14.3,-1.1,-.1,1,0xdfe0dc);high(12,14.3,-1.95,-1.2,1,0x2c2a2a)
  panel(11.6,13.7,1.7,3.1,.9,.97,0xc9703a)
  // Shops: white panel and small boards, green-lit kebab, salmon panel, bright window, orange board.
  band(49.8,54,-.3,3.9,.12,0xcfd1cf);high(50,51.9,-1.2,-.35,.2,0x3f2b27);high(52,53.3,-1.9,-.7,.2,0xb54a33);high(53.5,54.9,-.95,-.4,.2,0xe3e3df)
  band(50,51.8,.6,3.6,.14,0x9ea7ab)
  band(55,58.8,-.2,3.6,.13,0x6f7f68);panel(54.8,59,2.9,3.7,.1,.35,0x35503c);panel(56.3,57.4,2.7,3.8,.35,.42,0xb4473d)
  panel(59.4,61.8,-.2,3.5,.1,.2,0xb3877e);high(59,62,-1.7,-.4,.22,0x2c2c30);high(60,60.9,-1.3,-.6,.27,0xa33a3c)
  band(63.2,66,.05,3.5,.13,0x989c86);high(63.4,64.2,-1.5,-.5,.22,0x4f8f8a);high(64.3,66,-1.4,-.6,.2,0xdcdcd8)
  panel(67.6,69.6,.5,2.3,.1,.2,0xb5763c)
 }else{
  for(let s=1.5;s<40;s+=1.9)if(s<10.5||s>15.5)w.slab(s-.03,s+.03,-2,-.15,.06,.1,0x35383c,T)
  for(let s=1.5;s<46.6;s+=1.55)if((s<10.6||s>16)&&(s<39.8||s>41.9))band(s,s+.1,0,3.2,.12,0x24272a)
  band(1.5,39.8,2.35,2.45,.12,0x24272a)
  for(const [a,b,n] of [[55,58.8,5],[63.2,66,4]])for(let i=0;i<=n;i++)band(a+(b-a)*i/n-.04,a+(b-a)*i/n+.04,0,2.9,.16,0x2c3032)
  for(const y of [1.3,2.2,2.9])band(50.1,51.7,y,y+.12,.17,0x7f4f48)
 }
}
// Slabs, kerbs, grass island and the small things before it.
const green=grass(0x6f7748,litter,.35)
function front(t){
 if(t.detail)return
 kerb(t,A,S(-1488),S(-1557),-3.5,{h:.19,w:.3,color:0xa09d94});kerb(t,A,S(-1488),S(-1592),-8.9,{h:.25}) // flush strip at the road, kerb behind the cars
 str(t,-1488,-1574,-12.1,-8.9,0x77756f,{h:.17,tag:.5})
 // Grass island at the end of the cars, then broad slabs with concrete stools.
 str(t,-1557,-1563,-8.9,-3.6,green,{h:.2});kerb(t,A,S(-1557),S(-1563),-3.62,{});str(t,-1563,-1579,-8.9,-3.6,0x7d7b75,{h:.2,tag:.5});kerb(t,A,S(-1563),S(-1579),-3.62,{})
 str(t,-1590,-1612,-8.5,-3.8,green,{h:.155})
 // Flower bed and lawn by the end wall.
 str(t,-1572,-1588,-22,-12,green,{h:.1})
}
function stool(t,o){
 if(!(t=own(t,'thing',o,{species:'bench',height:.5})))return
 if(t.detail)return
 for(const k of [-.5,.5])box(t,[o[0]+W[0]*k,o[1]+W[1]*k],W,.16,.42,0,.42,0xa3a098);box(t,o,W,1.5,.45,.42,.5,0x6a5a48)
}
function lampPost(t,o,h=6.5){ // thin grey car-park light
 if(!(t=own(t,'thing',o,{species:'pole',height:h})))return
 if(t.detail)return
 const y=t.ground(...o);tube(t,[o[0],y-.1,o[1]],[o[0],y+h,o[1]],.07,0x8f9596,6,.05);box(t,o,W,1,.16,h,h+.1,0x6f7576)
}
function bin(t,o,d=W){ // yellow grit tub with a sloping lid
 if(!(t=own(t,'thing',o,{species:'box',height:.95})))return
 if(t.detail)return
 const y=t.ground(...o)+.05,P=(a,b,h)=>[o[0]+d[0]*a-d[1]*b,y+h,o[1]+d[1]*a+d[0]*b],R=(a,b,h,g=h)=>[P(-a,-b,h),P(a,-b,h),P(a,b,g),P(-a,b,g)]
 const wrap=(A,B,c)=>{for(let i=0;i<4;i++)t.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],c,1,[.85,.95,.88,.78][i])}
 wrap(R(.42,.28,0),R(.58,.4,.6),0xcdc021);wrap(R(.64,.46,.58),R(.64,.46,.68),0xe0d32c);wrap(R(.64,.46,.68),R(.54,.34,.78,.94),0xe0d32c);t.quad(...R(.54,.34,.78,.94),0xe9de3c)
}
// ---------- drinks shop and cafe under one dark front, 26-28 s ----------
const SR=[-1609,-212],SL=[-1623.6,-205.5],back=6.3
function shop(t){
 const w=wall(t,SR,SL),B=[SL,SR].map(q=>[q[0]-w.n[0]*back,q[1]-w.n[1]*back]),G=max(...[SL,SR,...B].map(q=>t.ground(...q))),L=w.L,v=(q,h)=>[q[0],G+h,q[1]],F=(l,r,h,k,d,c,z)=>w.face(l,r,h,k,d,c,z,G),X=(l,r,h,k,d,D,c)=>w.slab(l,r,h,k,d,D,c,G)
 // u runs from the drinks shop (east, on the left from the road) to the cafe
 if(!t.detail){
  const low=-1.5
  for(const [a,b,k] of [[SL,SR,.95],[SR,B[1],.8],[B[1],B[0],.8],[B[0],SL,.85]])t.quad(v(a,low),v(b,low),v(b,3.45),v(a,3.45),0x40434d,1,k)
  t.quad(v(SL,3.5),v(SR,3.5),v(B[1],3.1),v(B[0],3.1),0x4b4d52,2);X(-.25,L+.25,3.38,3.62,-.1,.35,0x26282d);X(-.1,L+.1,low,.12,0,.9,0x8c8983)
  // West half: cafe with warm lamps behind glass; the gold mark stays a plain emblem.
  const a=L/2+.1
  for(const [l,r,c] of [[a+.5,a+1.9,0x5a5140],[a+2.1,a+3.6,0xa89a66],[a+3.75,a+5,0x3a3c3c],[a+5.15,a+6.6,0x5b5544]])F(l,r,.35,2.35,.05,c)
  F(a+2.9,a+4.6,2.72,3.05,.06,0xa89a3e);F(a+3.1,a+4.4,2.5,2.6,.06,0xa89a3e)
  // East half: white shutters with dark posters, white door between them.
  for(const [l,r] of [[.5,1.85],[2,3.3],[5.05,6.35]]){F(l,r,.35,2.55,.05,0xd9d9d6);F(l+.1,r-.1,.45,2.3,.07,0x574049);F(l+.3,r-.3,1.45,1.95,.08,0xc9b3ae);F(l+.35,r-.35,.55,1.3,.08,0x9a5a52)}
  X(3.5,4.9,.1,2.6,0,.12,0xe6e6e3);F(3.68,4.72,.25,2.1,.14,0x3b3f42);F(3.68,4.72,1.1,1.22,.15,0xe6e6e3);X(2.9,5.4,2.85,3.1,.02,.1,0xd5d6d6);X(2.9,5.4,2.72,2.77,.02,.1,0xd5d6d6)
  // Coloured posters on the east gable, seen from afar at 15-17 s.
  const e=wall(t,B[1],SR);for(let i=0;i<5;i++)e.face(.5+i*1.1,1.4+i*1.1,.7,2.5,.06,[0xa23f45,0x6f7fa5,0xb9a04a,0x8a5a8c,0xc0c3c6][i],1,G)
  // Air conditioner on the roof.
  const o=[SL[0]-w.u[0]*2-w.n[0]*1.2,SL[1]-w.u[1]*2-w.n[1]*1.2];box({...t,ground:()=>G},o,w.u,1.05,.4,3.5,4.3,0xe1e2e0);const m=[o[0]+w.n[0]*.22,o[1]+w.n[1]*.22];t.quad([m[0]-w.u[0]*.3,G+3.6,m[1]-w.u[1]*.3],[m[0]+w.u[0]*.3,G+3.6,m[1]+w.u[1]*.3],[m[0]+w.u[0]*.3,G+4.2,m[1]+w.u[1]*.3],[m[0]-w.u[0]*.3,G+4.2,m[1]-w.u[1]*.3],0x8b8f90)
 }else{
  const a=L/2+.1;for(const s of [a+1.2,a+2.9,a+5.8])F(s-.09,s+.09,1.75,2.05,.08,0xe2b75a)
  for(const s of [a+4.35])F(s-.03,s+.03,.35,2.35,.08,0x1d1f22);for(let k=.6;k<2.3;k+=.2)for(const [l,r] of [[.6,1.75],[2.1,3.2],[5.15,6.25]])F(l,r,k,k+.03,.09,0xb9a9a6)
 }
}
// Green board on one post, its face to the east (10-20 s), moved west like the shop.
function board(t,o){
 if(!(t=own(t,'thing',o,{species:'billboard',height:6.4})))return
 if(t.detail)return
 const b=(a,w,y,Y,c,k)=>box(t,[o[0]+N[0]*a+E[0]*k,o[1]+N[1]*a+E[1]*k],N,w,.12,y,Y,c)
 tube(t,[o[0],t.ground(...o)-.2,o[1]],[o[0],t.ground(...o)+3.2,o[1]],.17,0x6f7577,7)
 b(0,6.2,3.1,6.3,0x565a58,0);b(0,6,3.2,6.2,0x34463c,.06);b(.3,4.8,5.35,5.8,0xd5dcd5,.1);b(.2,2,3.5,5.1,0x27382e,.1);b(1.1,1.3,3.5,4.4,0x1f2d26,.12);b(-1.7,1.5,4.3,5,0x5d7d68,.1);b(2.1,1,3.5,3.9,0xa9a24d,.12);b(-2.5,.5,3.45,3.95,0xd5dcd5,.12)
}
// ---------- side road at x=-1720 and the square ----------
const mouth=track([[-1720.3,-144.5],[-1703,-105]])
function side(t){
 if(t.detail)return
 ribbon(t,mouth,3.5,17,s=>-2.6-max(0,7-s)*.75,s=>2.6+max(0,7-s)*.75,0x62615e,{h:.165,tag:.51,wide:2.4})
 for(const k of [-1,1]){const e=mouth.at(4,k*5.1),m=mouth.at(5.2,k*3.6),q=track([e,m,mouth.at(7.4,k*2.8),mouth.at(12,k*2.75)]);kerb(t,q,0,q.len,0,{paint:true})}
 // Trodden ground and leaves between the trees on both sides.
 for(let i=0;i<22;i++){const x=-1655-i*6,d=(i%2?-1:1)*(6+5*rnd(i));if(Math.abs(x+1720)<9&&d>0)continue;patch(t,off(x,d),1.5+1.4*rnd(i,2),i%3?0x6a6050:0x5f5748,{h:.125,dir:W,long:1.5})}
}
function zebra(t){ // 58 and 67 s
 if(t.detail)return
 for(let k=0;k<8;k++){const d=-3.3+k*.88,R=[[0,d],[-2,d],[-2,d+.45],[0,d+.45]];for(const e of [0,-2])t.quad(...R.map(([u,v])=>{const o=off(-1799+u+e,v);return [o[0],t.ground(...o)+.225,o[1]]}),0xd3d1c8)}
}
function backBoard(t){ // large board seen from behind on two blue posts, a small one beside it, 52 s
 const o=off(-1785.5,13);if(!(t=own(t,'thing',o,{species:'board',height:4.6})))return
 if(t.detail)return
 for(const k of [-.62,.62])box(t,[o[0]+N[0]*k,o[1]+N[1]*k],N,.09,.09,-.2,4.5,0x3a4f88)
 box(t,[o[0]+W[0]*.08,o[1]+W[1]*.08],N,1.9,.06,1.9,4.6,0x4a4f4e);for(const y of [2.6,3.4])box(t,o,N,1.8,.05,y,y+.06,0x343836)
 const q=[o[0]+N[0]*1.9+W[0]*1.5,o[1]+N[1]*1.9+W[1]*1.5];box(t,q,N,.75,.06,.1,1.75,0xc9cac6);box(t,[q[0]+E[0]*.04,q[1]+E[1]*.04],N,.5,.03,1.15,1.55,0x2f3437)
}
const lane=track([[-1784.8,-117],[-1790,-130.9],[-1804.7,-162.7]])
function yardLane(t){ // worn asphalt of the yard entrance, 60-67 s
 if(t.detail)return
 ribbon(t,lane,3.3,lane.len-1,s=>-3.1-max(0,7-s)*.9,s=>3.1+max(0,7-s)*.9,0x626160,{h:.16,tag:.51,wide:2.2})
 for(const s of [-1,1]){const q=track([lane.at(3.4,s*6.9),lane.at(4.6,s*5),lane.at(7.5,s*3.5),lane.at(8.4,s*3.3)]);kerb(t,q,0,q.len,0,{worn:.1})}
}
// Rusty notice pillar: a steel box full of torn paper on one post, under a small lid (61-66 s).
function pillar(t,o){
 if(!(t=own(t,'thing',o,{species:'notice board',height:2.85})))return
 const a=.58,y=t.ground(...o),D=[[E,N],[N,W],[W,Z],[Z,E]]
 if(!t.detail){
  tube(t,[o[0],y-.2,o[1]],[o[0],y+1.3,o[1]],.11,0x746a58,7);box(t,o,W,2*a,2*a,1.2,2.72,0xa5a39d);box(t,o,W,2*a+.3,2*a+.3,2.72,2.79,0x4d3a34)
 }
 D.forEach(([n,r],q)=>{
  const P=(u,h,d)=>[o[0]+n[0]*(a+d)+r[0]*u,y+h,o[1]+n[1]*(a+d)+r[1]*u],F=(u,h,w,H,d,c)=>t.quad(P(u,h,d),P(u+w,h,d),P(u+w,h+H,d),P(u,h+H,d),c)
  if(t.detail){for(let i=0;i<46;i++){const u=-a+(2*a-.14)*rnd(i,q),h=1.25+1.35*rnd(i,q+7),s=.05+.1*rnd(i,q+3);t.tri(P(u,h,.03),P(u+s,h+.03,.03),P(u+s*.4,h+s,.03),[0xd8d8d3,0x5a5c60,0xc9cac8,0x7c8ba0,0x8d8a86,0x5c4a40][i%6])}return}
  // Rust along the foot, whole sheets in pale, blue and yellow.
  for(const [u,w] of [[-.5,.42],[.05,.4]])F(u,1.2,w,.22,.01,0x54403a)
  for(const [u,h,w,H,c] of q%2?[[-.45,1.8,.28,.5,0xbec4c8],[.1,1.7,.24,.6,0x6f6a8a]]:[[-.45,2,.24,.34,0xa9bcc4],[-.02,1.68,.2,.55,0xbfa62c],[.12,1.72,.2,.46,0xb3abbd],[.33,1.74,.2,.44,0x8b93ad],[.05,2.35,.45,.12,0x8fa0be],[.12,1.5,.36,.16,0xdcdcd8]])F(u,h,w,H,.02,c)
 })
}
// Glazed shop on the near end of the yard block, canopy and rails, red-tiled porch further on (60-62 s).
const YA=[-1801,-139],YB=[-1861,-114]
function yard(t){
 const w=wall(t,YA,YB) // s from the near end
 const P=(s,h,d)=>w.pt(s,w.g(s)+h,d)
 if(!t.detail){
  w.slab(.4,6.4,-.8,3.3,.02,1.5,0x8d877b);w.slab(.2,6.6,3.2,3.45,0,1.8,0x55585b)
  w.face(.8,6,.35,3.1,1.53,0xe5e5e1)
  for(let i=0;i<4;i++){const a=.9+i*1.28;w.face(a,a+1.16,1.3,2.95,1.56,i%2?0x59655f:0x6a746c);w.face(a,a+1.16,.42,1.22,1.56,0x52423a)}
  // Entrance: dark door, folded grey canopy, ramp.
  w.face(7.7,9,.1,2.3,.09,0x33302f);w.slab(6.9,9.9,2.5,2.66,.05,1.7,0x777b7e);w.slab(6.9,9.9,2.66,3.2,1.5,1.7,0x8d9194)
  w.slab(7,10.5,-.8,.1,.05,1.9,0x9a978e)
  // Porch: two timber posts and a red-tiled pent roof.
  for(const s of [33,36.6])tube(t,P(s,-.3,2.2),P(s,2.6,2.2),.09,0x5a3b32,5)
  t.quad(P(32.5,2.6,2.7),P(37.1,2.6,2.7),P(37.1,3.7,.1),P(32.5,3.7,.1),0x573433,1,1);t.quad(P(32.5,2.45,2.7),P(37.1,2.45,2.7),P(37.1,2.6,2.7),P(32.5,2.6,2.7),0x54302e);for(const s of [32.5,37.1])t.tri(P(s,2.6,2.7),P(s,2.6,.1),P(s,3.7,.1),0x6b4740)
  return
 }
 for(let i=0;i<4;i++){const a=1.5+i*1.28;for(const d of [-.3,.25])w.face(a+d-.14,a+d+.14,.6,.95,1.58,d<0?0xb3a088:0xa08672);w.face(a-.25,a+.25,1.9,2.3,1.58,0xc6cdb8)}
 // Hand rails of the ramp.
 for(const h of [.5,.95]){tube(t,P(10.5,h,1.9),P(15,h-.5,1.9),.025,0x3c4143,4);tube(t,P(7.2,h,1.9),P(10.5,h,1.9),.025,0x3c4143,4)}
 for(const s of [7.2,8.9,10.5,12.7,15])tube(t,P(s,-.5,1.9),P(s,s>10.5?.95-(s-10.5)*.11:.95,1.9),.025,0x3c4143,4)
 for(let s=32.8;s<37;s+=.35)t.quad(P(s,2.64,2.68),P(s+.05,2.64,2.68),P(s+.05,3.72,.12),P(s,3.72,.12),0x4f2a29)
}
// ---------- planting: x, offset, height, radius ----------
const limes=[
 // South side in front of the long block: old pollards with sheaves of shoots, a second row by the path.
 [-1611,-9,11,2.8],[-1620,-6.8,10.5,2.6],[-1624,-11,11,2.8],[-1650.5,-11,10.5,3],[-1659,-8.4,11.5,3.2],[-1664.5,-11.3,10.5,2.8],[-1676.5,-8.2,12,3.3],[-1682.5,-11.3,11,3],[-1689,-8.3,11.5,3.3],[-1695.5,-11.2,11,2.9],[-1702,-8.4,11.5,3.2],[-1709.5,-11.2,10.5,2.8],[-1722,-11,10.5,2.8],[-1733,-7,11,3],[-1745,-11.2,10.5,2.8],[-1756,-7.2,11,3],[-1768,-11,10.5,2.8],
 // North side along the kerb.
 [-1652.5,7.5,10.5,2.8],[-1672,6.8,11,3],[-1679,8.8,11.5,3.1],[-1686,6.7,11,3],[-1693,8.6,11.5,3.1],[-1700,6.8,11,3],[-1732,6.6,11,2.9],[-1745.5,6.8,11,2.9]]
const olive=[0x4b513a,0x454b36,0x565941,0x434c39]
const cedars=[[-1660.5,11,10.5,2.2],[-1665,9.3,11.5,2.2],[-1669,11.3,11,2.3],[-1674.5,11,12,2.3],[-1681,11.4,11,2.2],[-1684.5,10.3,12.5,2.3],[-1689.5,11.3,11.5,2.3],[-1696.5,11.2,12,2.3],[-1703,10.6,11.5,2.3],[-1708.5,9.6,12,2.2],[-1712,11.6,11,2.1],[-1728,10,12,2.3],[-1732,11.5,11.5,2.3],[-1736,10,12.5,2.3],[-1740,8.9,11,2.1],[-1748.5,9.2,12,2.2],[-1758,8.6,11.5,2.2],[-1763,8.8,12,2.2],[-1773,8.6,12.5,2.3]]
const chunks=(list,draw,n=8)=>{const r=[];for(let i=0;i<list.length;i+=n){const part=list.slice(i,i+n),m=part[part.length>>1];r.push(at(off(m[0],m[1]),t=>part.forEach((q,j)=>draw(t,q,i+j))))}return r}
export default {
 id:'s24',route:[],pave:false,buildings:[],
 trees:[[...off(-1560,-6.4),5,1.5],[...off(-1569.5,-6.6),5.5,1.7],[...off(-1583,-15),8,2.4],[...off(-1589,-19),8.5,2.5],[...off(-1581,-20),8,2.3]],
 props:[
  at([-1540,-238],mall),at([-1540,-233],front),at([-1616,-211],shop),at(off(-1630,-9.6),t=>board(t,off(-1630,-9.6))),
  at([-1716,-134],side),at([-1799,-111],zebra),at([-1785,-104],backBoard),at([-1791,-133],yardLane),at([-1794.2,-124.6],t=>pillar(t,[-1794.2,-124.6])),at([-1815,-130],yard),
  at(off(-1565,-7),t=>{for(const x of [-1565,-1570.5,-1575.5])stool(t,off(x,-7.8));for(const x of [-1506,-1524,-1542,-1560])lampPost(t,off(x,-9.3))
   sign(t,off(-1561.5,-4.6),W,{h:2.5,size:.7,color:0xa9abaa})}),
  at(off(-1690,0),t=>{for(const [x,d] of [[-1597.5,-5],[-1682.5,5.1],[-1711.5,5.1]])bin(t,off(x,d))}),
  ...chunks(limes,(t,[x,d,h,r])=>lime(t,off(x,d),h,r),7),
  ...chunks(cedars,(t,[x,d,h,r],i)=>cedar(t,off(x,d),h,r,1.7+.8*rnd(i),olive[i%4],i%5===2?.6:.05)),
  // Dark spruces before the block, a small one at the red porch and one on the corner (30-36 s).
  at(off(-1655,-9),t=>{spruce(t,off(-1653,-12.3),8.5,2.1,0x32443a);spruce(t,off(-1671,-12),6,1.6,0x3b5548);spruce(t,off(-1642.8,8.8),4.2,1.2,0x46624a)
   for(const x of [-1662,-1668.5,-1679.5,-1692.5,-1698])shrub(t,off(x,-14.9),1.3,.9)})
 ]
}
