// Survey drive two, 228-266 s: from the junction at (-1473,-917) north-east, up the
// hill to (-1003,-679). Seconds used: 228-231 and 234-239 (red-roofed block, villa with
// the glass tower, pylon), 240-243 (fenced yard, slab blocks), 244-248 (shop, gatehouse,
// shrine), 248-254 (blue and yellow wall), 252-258 (long block), 258-265 (private houses).
// The camera line was fitted to mapped corners; positions of props are good to about 2 m.
// Estimated: storey heights, roof pitches, depth of yards, tree positions, the villa's
// inner courtyard, and every elevation facing away from the street (plain continuation).
// The white house at s=402 and the arched hall behind the shop are absent from the map.
import {box,tube,tree,birch,shrub,spruce,thuja,hedge,fence,pole,wires,sign,verge as weeds,grassTuft,shade} from '../props.js?v=sv22'
import {block} from '../block.js?v=sv22'
import {rnd,lay,blot,puddle} from './s07.js?v=sv22'
const {max,min,hypot,ceil,cos,sin,PI,abs,sqrt,round}=Math
// Street frame: s metres from the junction, d metres to the left (north-west).
const A=[.8908,.4544],N=[-.4544,.8908]
const P=(s,d)=>[-1472.8+A[0]*s+N[0]*d,-917.4+A[1]*s+N[1]*d]
// The mapped carriageway drifts a little to the right of that line.
const bend=[[0,0],[222,0],[317,-1.4],[361,-1.1],[446,-1],[500,-2],[540,-2.3]]
const axis=s=>{for(let i=1;i<bend.length;i++)if(s<=bend[i][0]||i===bend.length-1){const [a,b]=bend[i-1],[c,d]=bend[i];return b+(d-b)*max(0,min(1,(s-a)/(c-a)))}}
const R=(s,d)=>P(s,d+axis(s))
const Lf=(s,o)=>R(s,o),Rt=(s,o)=>R(s,-o)
const neg=([a,b])=>[-a,-b]
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// Floor level part of the way up the slope, so the uphill side is dug in.
function level(t,p,k=.6){
 const g=p.map(q=>t.ground(...q)),lo=min(...g),y=lo+(max(...g)-lo)*k
 return {...t,ground:(x,z)=>min(t.ground(x,z),y)}
}
// Corner of an outline nearest to a given point; the ring may start anywhere.
const corner=(p,[x,z])=>p.reduce((a,b)=>hypot(a[0]-x,a[1]-z)<hypot(b[0]-x,b[1]-z)?a:b)
const on=(t,y)=>({...t,ground:()=>y})
// Elevation frame: a and b are the left and right corner seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],k=.87+.1*abs(u[0])
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,H,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,H,d),pt(l,H,d),c,1,z*k)
 const slab=(l,r,h,H,d,D,c)=>{face(l,r,h,H,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,H,D),pt(s,H,d),c,1,.76*k)
  t.quad(pt(l,H,d),pt(r,H,d),pt(r,H,D),pt(l,H,D),c,1,k);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 // Window with a frame; n panes side by side.
 const win=(c,w,h,H,{n=2,frame=0xeeece4,glass=0x4a565d,d=.05,sill}={})=>{
  if(!t.detail){face(c-w/2,c+w/2,h,H,d,glass);return}
  const f=.05
  for(let i=0;i<=n;i++){const x=c-w/2+w*i/n;face(x-f,x+f,h,H,d+.03,frame)}
  for(const y of [h,H])face(c-w/2-f,c+w/2+f,y-f,y+f,d+.03,frame)
  if(sill!=null)slab(c-w/2-.12,c+w/2+.12,h-.16,h-.04,0,.16,sill)
 }
 return {L,u,n,pt,face,slab,win}
}
const glass=[0x46535b,0x56646b,0x3d4a52,0x5f6668]
// --- Street surface --------------------------------------------------------
// Mouths of side streets: centre on the axis, drift per metre away from it, half width, corner radius.
const gapsL=[{c:92.2,k:-.3,w:2.8,R:7},{c:155,k:-.37,w:2.3,R:5},{c:207.9,k:-.41,w:1.9,R:3},{c:221.8,k:-.31,w:1.9,R:3},{c:323,k:-.22,w:3.1,R:7},{c:445.7,k:-.28,w:2.4,R:5}]
const gapsR=[{c:206,k:.05,w:3.4,R:4},{c:361.4,k:.14,w:2.4,R:5}]
function mouth(g,d){
 const q=max(0,3.5+g.R-d),o=g.R-sqrt(max(0,g.R**2-q*q)),c=g.c+g.k*d
 return [c-g.w-o,c+g.w+o]
}
const turf=[0x72774e,0x787c54,0x6c724a,0x807f5a],straw=[0x868061,0x7c7a57,0x8e8665,0x757650],soil=[0x696152,0x6d6555,0x635c4e,0x716b58],leaf=[0x6f614c,0x75664f,0x685b48,0x736b53],worn=[0x6c6a4a,0x6a634b,0x737050,0x655f48]
const tint=(pal,s,d)=>pal[(rnd(round(s*.7),round(d*1.3))*3.99)|0]
// East of the shop a second mapped road lies over the first: everything beside it sits a little higher.
const lift=s=>.1*max(0,min(1,(s-211)/4))
// Grass strip cut out at the mouths. W: width from the axis; pal(s,d) chooses the palette.
function strip(t,side,s0,s1,W,pal=()=>turf,hi=.2,lo=.1){
 if(t.detail)return
 const gaps=(side>0?gapsL:gapsR).filter(g=>g.c+15>s0&&g.c-15<s1),f=side>0?Lf:Rt
 const rows=[3.62,5,7.2,9.6,12.4,16,20].filter(d=>d<W-.5);rows.push(W)
 const v=(s,d)=>{const q=f(s,d);return [q[0],t.ground(...q)+(hi+lift(s))+(lo-hi-lift(s))*min(1,(d-3.6)/5),q[1]]}
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j]
  const cut=[[s0,s0],...gaps.flatMap(g=>{const p=mouth(g,a),q=mouth(g,b);return [[p[0],q[0]],[p[1],q[1]]]}),[s1,s1]]
  for(let i=0;i<cut.length;i+=2){
   const [l,L]=cut[i],[r,Q]=cut[i+1];if(r-l<.05&&Q-L<.05)continue
   const n=max(1,ceil((r-l)/3.2)),c=(x,y,k)=>max(s0,min(s1,x+(y-x)*k/n))
   for(let k=0;k<n;k++)t.quad(v(c(l,r,k),a),v(c(l,r,k+1),a),v(c(L,Q,k+1),b),v(c(L,Q,k),b),tint(pal(c(l,r,k),a),c(l,r,k),a*side),2.25,.93+.14*rnd(k+l,a))
  }
 }
}
const plain=i=>rnd(i,3)>.5?0x8e8a80:0x7e7b72
// Whitewashed stones with a brick-red one now and then.
const painted=i=>i%6===3?0x8c5448:rnd(i,7)>.3?0xc9c6ba:0xb5b1a4
const red=i=>rnd(i,5)>.2?0x99543f:0x874a3b
const leftKerb=(i,s)=>s>160&&s<319?painted(i):plain(i),rightKerb=(i,s)=>s>221&&s<300?painted(i):plain(i)
// Kerbstones along points in the street frame, kept to the ground stone by stone.
function kerb(t,pts,color=plain,h=.25,w=.2,from=0){
 if(t.detail)return
 let i=from
 for(let q=1;q<pts.length;q++){
  const [a,b]=pts[q-1],[c,d]=pts[q],L=hypot(c-a,d-b),n=max(1,round(L/(color===plain||L>30&&a>320?3.6:2))),nx=-(d-b)/L*w,nz=(c-a)/L*w
  for(let k=0;k<n;k++,i++){
   const e=m=>[a+(c-a)*m/n,b+(d-b)*m/n],[x,z]=e(k+.012),[u,v]=e(k+.988),col=color(i,x)
   const g=(s,d,h)=>{const o=R(s,d);return [o[0],t.ground(...o)+h,o[1]]},H=h+lift(x)+.03*(rnd(i,1)-.5)
   t.quad(g(x,z,-.05),g(u,v,-.05),g(u,v,H),g(x,z,H),col,1,.82)
   t.quad(g(x,z,H),g(u,v,H),g(u+nx,v+nz,H),g(x+nx,z+nz,H),col,1,1)
  }
 }
}
function kerbs(t,side,s0,s1,color){
 const gaps=(side>0?gapsL:gapsR).filter(g=>g.c>s0&&g.c<s1)
 let a=[[s0,side*3.55]]
 for(const g of gaps){
  const ds=[0,.12,.3,.55,.8,1.05].map(q=>3.55+g.R*q)
  kerb(t,[...a,...ds.map(d=>[mouth(g,d)[0],side*d])],color,.25,side*.2)
  a=ds.map(d=>[mouth(g,d)[1],side*d]).reverse()
 }
 kerb(t,[...a,[s1,side*3.55]],color,.25,side*.2)
}
// Flat patch in the street frame.
const patch=(t,a,b,l,r,h,c,o={})=>lay(t,R,a,b,l,r,h,c,{tag:1,vary:.1,...o})
function grit(t,s,d){
 if(t.detail)return
 const o=R(s,d),y=t.ground(...o)+.15,q=(a,b,h)=>[o[0]+A[0]*a+N[0]*b,y+h,o[1]+A[1]*a+N[1]*b]
 const ring=(a,b,h)=>[q(-a,-b,h),q(a,-b,h),q(a,b,h),q(-a,b,h)],lo=ring(.45,.32,0),hi=ring(.62,.45,.62),lid=ring(.66,.49,.66),cap=ring(.45,.16,.86)
 const c=0xcfca1e;for(const [p,r,k] of [[lo,hi,.85],[hi,lid,.8],[lid,cap,1]])for(let i=0;i<4;i++)t.quad(p[i],p[(i+1)%4],r[(i+1)%4],r[i],c,1,k*(.84+.08*i))
 t.quad(...cap,c,1,1.05)
}
// Lamp post. paint: blue and yellow lower part, 249-256 s.
function lamp(t,s,d,{h=8.6,paint=false,color=0x57534c,arm=d>0?neg(N):N}={}){
 const o=R(s,d);pole(t,o,{h,color,arm})
 if(t.detail)return
 const y=t.ground(...o);if(paint){tube(t,[o[0],y,o[1]],[o[0],y+1.6,o[1]],.155,0xbdb973,7);tube(t,[o[0],y+1.6,o[1]],[o[0],y+2.9,o[1]],.15,0x7f9fbd,7)}
 for(const k of [-.9,-1.5])box(on(t,y+h+k),o,A,.55,.05,0,.06,0x4a4741)
}
// Power pole with a crossbar and insulators, strut optional.
function power(t,o,{h=9,strut,bar=A}={}){
 if(t.detail)return
 const y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[o[0],y+h,o[1]],.15,0x6d675d,7,.1)
 if(strut)tube(t,[o[0]+strut[0],y-.2,o[1]+strut[1]],[o[0],y+h-1.6,o[1]],.13,0x4c463e,6,.1)
 box(on(t,y+h),o,bar,1.5,.1,-.35,-.25,0x55514a)
 for(const k of [-.68,0,.68])box(on(t,y+h),[o[0]+bar[0]*k,o[1]+bar[1]*k],bar,.07,.07,-.25,-.03,0xbdbab0)
}
// --- Buildings -------------------------------------------------------------
// Low hipped roof over an outline, eaves moved out by o, ridge plateau in by i.
function hip(p,t,y,i,rise,color,o=.6,fascia=0xcfcabc){
 if(t.detail)return
 const S=p.reduce((s,[a,b],k)=>{const [c,d]=p[(k+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 const ring=m=>p.map((q,k)=>{const a=p[(k+p.length-1)%p.length],b=p[(k+1)%p.length]
  const f=([x,z],[u,v])=>{const l=hypot(u-x,v-z);return [-(v-z)/l*S,(u-x)/l*S]},n=f(a,q),r=f(q,b),c=max(.3,1+n[0]*r[0]+n[1]*r[1])
  return [q[0]+m*(n[0]+r[0])/c,q[1]+m*(n[1]+r[1])/c]})
 const e=ring(-o),r=ring(i),up=([x,z],h)=>[x,y+h,z]
 p.forEach((q,k)=>{const j=(k+1)%p.length,dx=p[j][0]-q[0],l=hypot(dx,p[j][1]-q[1])
  t.quad(up(e[k],0),up(e[j],0),up(r[j],rise),up(r[k],rise),color,2,.88+.12*dx/l)
  t.quad(up(e[k],-.25),up(e[j],-.25),up(e[j],.02),up(e[k],.02),fascia,1,.9);t.quad(up(q,-.25),up(p[j],-.25),up(e[j],-.25),up(e[k],-.25),0x8f8a7e,1,.7)})
 t.fill(r,(a,b,c)=>t.tri(up(a,rise),up(b,rise),up(c,rise),color,2))
}
const slabWall=0xa8a69d,dark=0x4b4944
// Slits of the attic storey, k in a group, and a dark coping.
function attic(w,e,n,k,from=0,to=1,drop=1.15){
 for(let i=0;i<n;i++){const c=w.L*(from+(to-from)*(i+.5)/n);for(let j=0;j<k;j++)w.face(c+(j-(k-1)/2)*.55-.1,c+(j-(k-1)/2)*.55+.1,e-drop-.28,e-drop+.28,.03,0x25282a)}
}
function coping(p,t,y){
 if(t.detail)return
 p.forEach((q,i)=>{const w=wall(t,p[(i+1)%p.length],q,y);if(w.L>.3)w.slab(-.1,w.L+.1,-.06,.14,-.15,.14,0x55534d)})
}
// Small boxes of silicate brick slightly off the main tone: patched joints and damp.
function weather(t,w,e,seed){
 if(t.detail)return
 for(let i=0;i<w.L/3;i++){const c=w.L*rnd(i,seed),h=e*rnd(i,seed+1),b=.5+1.4*rnd(i,seed+2);if(c<b||c>w.L-b)continue;w.face(c-b,c+b,h,min(e-.3,h+.5+1.2*rnd(i,seed+3)),.012,rnd(i,seed+4)>.5?0xb1afa5:0x9f9d93)}
}
const dish=(t,w,c,h,r=.42)=>{if(t.detail)return;for(let j=0;j<8;j++){const z=i=>w.pt(c+r*cos(i*PI/4),h+r*sin(i*PI/4),.55);t.tri(w.pt(c,h,.42),z(j),z(j+1),0xcfcdc5,1,.96)}}
// Mostly empty block with a red metal roof, 228-231 and 234 s. The end at the street is lived in and plastered.
function shell(p,t0){
 p=[[-1361.9,-835.2],[-1370.6,-845.7],[-1444.6,-786.4],[-1435.8,-775.5]].map(q=>corner(p,q))
 const t=level(t0,p),y=top(t,p),n=34
 const spec={floors:5,storey:2.95,plinth:1,roof:'hip',wall:0xa9a598,base:0x807b70,trim:0xbab6aa,face:[-1450,-850],roofColor:0x8f4a3e,balcony:[0xd6d3ca,0x8d5647,0xbdb9ae],
  front:['.'.repeat(20)+'wwswwwwswwwwsw','.'.repeat(20)+'wwbwwbwwgwwbww'],back:['wwswwwwswwwwswwwwsww','wwwwwwwwwwwwwwwwwwww'],end:['.w..','.w..']}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),w=wall(t,p[2],p[1],y),E=wall(t,p[1],p[0],y)
 if(!t.detail){
  // Plastered part near the street with stone-faced foot, brick-red strips between the bays.
  w.face(w.L*.59,w.L,1.9,e-.15,.02,0xc3c1b8);w.face(w.L*.9,w.L,1.4,e-.15,.03,0xcfcec7);E.face(0,E.L,1.5,e-.15,.02,0xcfcec7)
  for(const k of [.64,.705,.765,.83,.885])w.face(w.L*k-.55,w.L*k+.55,1.1,e-.15,.035,0x7a564a)
  for(let i=0;i<20;i++)for(let k=0;k<5;k++){
   if(i%6===4){if(k===4)w.slab(w.L*(i+.5)/n-1.3,w.L*(i+.5)/n+1.3,e-1,e-.85,0,1,0x6b675f);continue}
   if(rnd(i,k)<.06)continue
   const c=w.L*(i+.5)/n,h=1+k*2.95+.85;w.face(c-.72,c+.72,h,h+1.45,.03,0x24272a)}
  for(const x of [.02,.3,.5,.66,.84]){const o=w.pt(w.L*x,0,-7);box(on(t,y+e),[o[0],o[2]],w.u,1.3,.7,1.8,3.9,0x8d5a4b,0x5d5650)}
  for(const q of [w.L-.4,w.L*.6])w.slab(q-.07,q+.07,.2,e-.2,.04,.18,0x8b8f90)
 }
 hip(p,t,y+e,6,3.1,0x8f5347,.7)
}
// Five-storey slab behind the fenced yard, 241-243 s.
function slabB(p,t0){
 p=[[-1315.4,-811.6],[-1324.1,-821.6],[-1381.8,-774.3],[-1373,-764.3]].map(q=>corner(p,q))
 const t=level(t0,p),y=top(t,p),unit='WwwW',spec={floors:5,storey:2.75,plinth:.9,parapet:2.1,wall:slabWall,base:0x8b877b,trim:0x8f8b7f,roofColor:0x66645e,face:[-1400,-840],
  front:unit.repeat(6),back:['wwswwwwswwwwsww','wwwwwwwwwwwwwww'],end:'....'}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),w=wall(t,p[2],p[1],y),E=wall(t,p[1],p[0],y),n=24
 coping(p,t,y+e)
 if(!t.detail){attic(w,e,n,1);weather(t,w,e-1,3);weather(t,E,e-1,8)
  // Ledges under the wide windows, most with half a balcony beside them.
  for(let i=0;i<n;i++)for(let k=1;k<5;k++)if(unit[i%4]==='W'){const c=w.L*(i+.5)/n,h=.9+k*2.75
   w.slab(c-1.25,c+1.25,h-.12,h+.02,0,.55,0x55524b);const s=(i%4?1:-1)*.72,q=rnd(i,k)
   if(q<.62)w.slab(c+s-.5,c+s+.5,h,h+.95,0,.62,q<.12?0x3f3b36:q<.2?0x85705a:0x9fa09a);if(q>.9)dish(t,w,c+s+1.3,h+1.1)}
  // Single-storey shop wrapped round the corner.
  const l=w.L-21;w.slab(l,w.L+.1,-1.5,3.25,0,1.5,0xb5b4b6);w.slab(l-.2,w.L+.3,3.25,3.42,0,1.8,0x6f6c66);w.slab(l,w.L+.1,-1.5,.7,1.5,1.56,0x96959a)
 }
 const l=w.L-21;for(let i=0;i<8;i++)w.win(l+1.5+i*2.45,1.35,1.15,2.55,{n:2,d:1.57,glass:glass[i%4]})
 if(t.detail)for(let i=0;i<n;i++)for(let k=1;k<5;k++)if(unit[i%4]==='W'){const c=w.L*(i+.5)/n+(i%4?1:-1)*.72,h=.9+k*2.75;for(let j=0;j<4;j++)w.face(c-.42+j*.28-.014,c-.42+j*.28+.014,h,h+.95,.64,0x5e5c56)}
}
// Nine storeys; open landings in the end wall, 242-243 s.
function high(p,t0){
 const t=level(t0,p),y=top(t,p),spec={floors:9,storey:2.85,plinth:1,parapet:2.2,wall:0xa8a69d,base:0x8b877b,trim:0x8f8b7f,roofColor:0x66645e,face:P(250,0),balcony:[0xc9c6bc,0x9fa09a,0xb9b3a4],
  front:['wgwsgwwgwsgww','wgwwgwwgwwgww'],back:'.w..s..w.',end:'.'}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),S=corner(p,[-1289.5,-792.2]),w=wall(t,corner(p,[-1293.5,-787.5]),S,y)
 coping(p,t,y+e)
 const l=.35,r=w.L-1.3
 if(!t.detail){w.face(l,r,.3,e-1.6,.03,0x35332f);weather(t,wall(t,S,corner(p,[-1268.9,-775.9]),y),e,5)}
 for(let k=0;k<9;k++){const h=1+k*2.85
  if(!t.detail){w.slab(l,r,h-.12,h+.06,0,.3,0x8d897d);w.face(l,l+1.1,h+.2,h+2.3,.05,k%3?0x5b574f:0x6a5040)}
  else{for(const q of [.45,.95])w.slab(l,r,h+q,h+q+.05,.26,.3,k%4===2?0x9a8a55:0x77746b)
   // Stair flight behind the landing.
   t.quad(w.pt(l+.4,h+.05,.05),w.pt(r-.6,h+2.5,.05),w.pt(r-.6,h+2.75,.05),w.pt(l+.4,h+.3,.05),0x6d6a62,1,.9)}}
}
// Column of loggias at a stepped corner: glazed and open by turns, lozenges on the panels, 256-258 s.
function stack(t,w,c,half,{h0=.9,st=2.85,n=5,seed=0,deep=1.05,pale=false}={}){
 for(let k=0;k<n;k++){
  const h=h0+k*st,q=rnd(k+seed,4),open=pale?k===n-1:k===n-1?q<.8:q<.3,col=!pale&&(open||q>.72)?0x8f908b:open?0x8d8a7e:0xd2d0c9
  if(!t.detail){w.slab(c-half,c+half,h-.1,h+1,0,deep,col);if(!open)w.slab(c-half,c+half,h+1,h+2.45,0,deep-.05,0xd3d1c8);else w.face(c-half+.2,c+half-.2,h+.2,h+2.3,.04,0x42494c);if(k===n-1)w.slab(c-half-.1,c+half+.1,h+2.6,h+2.75,0,deep+.15,0x4b4944)}
  else{
   if(!open)for(let i=0;i<4;i++){const b=half*2/4;w.face(c-half+i*b+.07,c-half+(i+1)*b-.07,h+1.1,h+2.35,deep-.03,glass[(i+k)%4])}
   if(col===0x8f908b){const z=(r,d,f)=>t.quad(w.pt(c,h+.45-r,d),w.pt(c+r,h+.45,d),w.pt(c,h+.45+r,d),w.pt(c-r,h+.45,d),f);z(.38,deep+.02,0x2f3233);z(.25,deep+.03,0xa9a9a2);z(.13,deep+.04,0x2f3233)
    w.face(c-half+.05,c+half-.05,h+.93,h+1,deep+.02,0x3b3d3c)}
  }
 }
}
// Long five-storey block along the side street, 249-257 s.
const LONG=[[-1238.3,-643.7],[-1172.3,-723.6],[-1171.1,-722.4],[-1162.7,-732.5],[-1175,-742.2],[-1249.4,-652.2]]
function long(p,t0){
 const t=level(t0,p,.45),y=top(t,p),spec={floors:5,storey:2.85,plinth:.9,parapet:2.3,wall:slabWall,base:0x6a4a40,trim:0x8f8b7f,roofColor:0x66645e,face:[-1230,-720],balcony:[0xcbc9c1,0xcfcdc6,0x9c9d97],
  front:['wWwwwwwwwwWwwwwwwwwWwwwwwwwwWww.','wWwwwwbggwWwwwwbggwWwwwwbggwWww.'],back:['wwswwwwswwwwswww','w.ww.ww.ww.ww.ww'],end:'....'}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),w=wall(t,p[5],p[4],y),E=wall(t,p[4],p[3],y),L=w.L
 coping(p,t,y+e)
 // The corner bay stands forward and a little higher.
 const l=L-9.6
 if(!t.detail){
  w.slab(l,L,-2,e+.45,0,.55,0xadaba2);w.slab(l-.1,L+.1,e+.45,e+.6,-.3,.7,0x55534d);w.face(l,L,-2,.5,.57,0x6a4a40)
  attic(w,e,15,3,.02,.9,.9);attic({...w,face:(a,b,h,H,d,c)=>w.face(a,b,h,H,.58,c)},e,1,3,(l+1)/L,(l+6)/L,.7)
  weather(t,w,e-1.5,11);weather(t,E,e-1,13)
  for(const [c,h] of [[.3,5],[.56,8],[.66,11.2],[.7,5.3],[.79,8.4],[.845,11],[.855,8.3],[.86,5.5]])dish(t,w,L*c,h,.5)
  for(let i=0;i<4;i++)w.slab(L*(.1+.23*i)-.9,L*(.1+.23*i)+.9,e-2.1,e-2,0,.12,0x4b4944)
 }
 const W2={...w,pt:(s,h,d)=>w.pt(s,h,d+.55)};for(const k of ['face','slab'])W2[k]=(...a)=>k==='face'?w.face(a[0],a[1],a[2],a[3],a[4]+.55,a[5]):w.slab(a[0],a[1],a[2],a[3],a[4]+.55,a[5]+.55,a[6])
 stack(t,W2,l+3.2,1.75,{seed:3,pale:true});
 // End wall: glazed column, then a recess with brick-red spandrels.
 stack(t,E,5.4,1.9,{seed:9,deep:1.2,pale:true})
 for(let k=0;k<5;k++){const h=.9+k*2.85
  if(!t.detail){E.face(9,13.6,h-.1,h+2.75,.03,0x9d998a);if(k&&k<3)E.face(9.3,13.3,h+.75,h+2.3,.045,0x78574a)}
  E.win(11.4,2.3,h+.85,h+2.2,{n:4,d:.06,glass:k===3?0x2e2b28:glass[k%4]})}
}
const STEPS=[[-1085.2,-683.6],[-1076.1,-676.3],[-1077.3,-675.1],[-1074.5,-672.8],[-1073.3,-674],[-1070.1,-671.6],[-1066.1,-676.3],[-1064.2,-674.3],[-1065.3,-673.2],[-1062.2,-670.5],[-1060.6,-672],[-1051.4,-664.6],[-1052.6,-663.5],[-1049,-660.8],[-1047.8,-662.3],[-1045.1,-660],[-1040.7,-664.6],[-1038.7,-662.7],[-1039.9,-661.2],[-1036.3,-658.5],[-1035.1,-660],[-1026,-653],[-1027.6,-651.5],[-1024.4,-648.8],[-1023.2,-650.3],[-1020,-648],[-1012.1,-657.7],[-1033.1,-674.7],[-1037.5,-669.7],[-1058.2,-686.4],[-1062.6,-681.3],[-1086.4,-700.3],[-1094.4,-690.6],[-1088.8,-686],[-1090,-684.8],[-1086.8,-682.1]]
// Stepped blocks along the street, 257-265 s. The ring starts on the south side.
function stepped(faces,seed){return (p,t0)=>{
 const t=level(t0,p,.55),y=top(t,p),spec={floors:5,storey:2.85,plinth:.9,parapet:2.2,wall:slabWall,base:0x85816f,trim:0x8f8b7f,roofColor:0x66645e,face:P(430,-20),balcony:[0xcbc9c1,0x9c9d97],
  front:'.',back:['wwswwwwsww','wwwwwwwwww'],end:'.'}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail)
 coping(p,t,y+e)
 faces.forEach(([a,b],i)=>{
  // Each step reads, from the left: loggias, two windows, entrance, two windows, loggias.
  const w=wall(t,a=corner(p,a),corner(p,b),y),L=w.L,u=L/9;stack(t,w,u*.9,1.55,{seed:seed+i*3});stack(t,w,L-u*.95,1.55,{seed:seed+i*3+1})
  if(!t.detail){attic(w,e,3,3,.05,.95,.85);weather(t,w,e-1,seed+i);weather(t,wall(t,w.pt(-.01,0,-8).filter((_,j)=>j-1),a,y),e-1,seed+9)
   w.slab(L/2-.9,L/2+.9,2.5,2.66,0,1.5,0x6b675f);w.face(L/2-.7,L/2+.7,0,2.3,.05,0x3f4a46);dish(t,w,u*2.5,7.4);dish(t,w,u*6.6,4.9)}
  for(let k=0;k<5;k++)for(const j of [2,3.1,4.5,5.9,7]){if(j===4.5&&!k)continue;const h=.9+k*2.85-(j===4.5?1.3:0);w.win(u*j,j===3.1||j===5.9?1.9:1.25,h+.85,h+2.2,{n:j===3.1||j===5.9?3:2,glass:glass[(j*3+k+seed|0)%4],frame:rnd(j,k)>.2?0xeeece4:0x7d6650,sill:0x9b978a})}
 })
}}
// Gabled house. c: four corners, front left first, seen from outside, then front right and round.
function gabled(t,c,{eave=3,ridge=6,over=.6,wallColor=0xcfccc2,roof=0x45433f,base=0x77736a,trim=0xd8d5cc,y=top(t,c),foot=.5}={}){
 const W=[0,1,2,3].map(i=>wall(t,c[i],c[(i+1)%4],y)),low=min(...c.map(q=>t.ground(...q)))-y-.6
 if(!t.detail){
  for(const w of W){w.face(0,w.L,low,eave,0,wallColor);w.face(0,w.L,low,foot,.03,base)}
  for(const i of [0,2]){const w=W[i],m=w.L/2;t.tri(w.pt(0,eave,0),w.pt(w.L,eave,0),w.pt(m,ridge,0),wallColor,1,.95)}
  const F=W[0],B=W[2],m=F.L/2,k=(ridge-eave)/m,lowE=eave-k*over,th=.22
  const f=(s,h)=>F.pt(s,h,over),b=(s,h)=>B.pt(F.L-s,h,over)
  for(const s of [-over,F.L+over]){
   t.quad(f(s,lowE+th),b(s,lowE+th),b(m,ridge+th),f(m,ridge+th),roof,2,s<0?.95:.85)
   t.quad(f(s,lowE),b(s,lowE),b(m,ridge),f(m,ridge),shade(trim,.6),1,.8)
   t.quad(f(s,lowE),b(s,lowE),b(s,lowE+th),f(s,lowE+th),trim,1,.95)
   for(const q of [f,b])t.quad(q(s,lowE-.06),q(s,lowE+th+.04),q(m,ridge+th+.04),q(m,ridge-.06),trim,1,.95)
  }
 }
 return W
}
// Background house of the private quarter: plain block under a gable along its long side.
const cottage=(at,{floors=1,wall:w=0xbeb9ab,roof=0x6a5148,face=P(300,0),rise=.42,front='wwdww',end='ww'}={})=>({at,draw(p,t){
 const spec={floors,storey:2.9,plinth:.5,roof:'hip',roofColor:roof,wall:w,trim:0xcfcabc,base:0x77736a,face,front,back:'w.w.w',end}
 const y=top(t,p),e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail);if(t.detail)return
 const i=p.reduce((m,q,k)=>{const r=p[(k+1)%p.length],l=hypot(r[0]-q[0],r[1]-q[1]);return l>m[0]?[l,k]:m},[0,0])[1],a=p[i],b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]]
 const S=p.map(q=>(q[0]-a[0])*u[0]+(q[1]-a[1])*u[1]),D=p.map(q=>(q[0]-a[0])*n[0]+(q[1]-a[1])*n[1]),[l,r,g,h]=[min(...S)-.5,max(...S)+.5,min(...D)-.5,max(...D)+.5],m=(g+h)/2,H=(h-g)*rise
 const q=(s,d,k)=>[a[0]+u[0]*s+n[0]*d,y+e+k,a[1]+u[1]*s+n[1]*d]
 for(const d of [g,h])t.quad(q(l,d,-.1),q(r,d,-.1),q(r,m,H),q(l,m,H),roof,2,d===g?.95:.84)
 for(const s of [l+.5,r-.5])t.tri(q(s,g+.5,0),q(s,h-.5,0),q(s,m,H-.15),w,1,.9)
 const c=q((l+r)/2+1.5,m+.6,0);box(on(t,c[1]),[c[0],c[2]],u,.7,.6,H-.8,H+.9,0x78574a)
}})
// --- Villa with the round glass tower, 229-239 s ---------------------------
// Walls run exactly along and across the street, so parts are boxes in the street frame.
function villa(p,t){
 const y=min(top(t,p),t.ground(...P(121,-50))+1),T=on(t,y),white=0xd3d1ca,blue=0x4f5d7c,low=-3
 const bx=(a,b,c,d,h,H,col=white,roof=col)=>{if(!t.detail)box(T,P((a+b)/2,(c+d)/2),A,b-a,abs(d-c),h,H,col,roof)}
 const West=(s,l,r)=>wall(t,P(s,l),P(s,r),y)        // elevation facing the junction, l is the street end
 const North=(d,l,r)=>wall(t,P(r,d),P(l,d),y)       // elevation facing the street
 const q=(s,d,h)=>{const o=P(s,d);return [o[0],y+h,o[1]]}
 // Barrel vault between s=a and b, running from d=c to e.
 const vault=(a,b,c,e,eave,rise,over=.5)=>{
  if(t.detail)return
  const n=8,w=(b-a)/2+over,m=(a+b)/2,pt=i=>{const k=PI*(1-i/n);return [m+w*cos(k),eave-.15+rise*sin(k)**.8]}
  for(let i=0;i<n;i++){const [s,h]=pt(i),[u,v]=pt(i+1)
   for(const o of [0,.16])t.quad(q(s,c+over,h+o),q(u,c+over,v+o),q(u,e-over,v+o),q(s,e-over,h+o),o?blue:0x6b6b6a,2,.8+.2*sin(PI*(i+.5)/n)+(i<4?.06:-.04))
   for(const d of [c,e])t.tri(q(m,d,eave-.2),q(m+(s-m)*(w-over)/w,d,h),q(m+(u-m)*(w-over)/w,d,v),white,1,d===c?.97:.85)
   for(const d of [c+over,e-over])t.quad(q(s,d,h),q(u,d,v),q(u,d,v+.16),q(s,d,h+.16),0x414b62,1,.9)}
 }
 const pitch=(a,b,c,e,eave,rise)=>{ // gable roof along the front, ridge across the street axis
  if(t.detail)return
  const o=.5,m=(a+b)/2
  t.quad(q(a-o,c+o,eave),q(a-o,e-o,eave),q(m,e-o,eave+rise),q(m,c+o,eave+rise),blue,2,1);t.quad(q(b+o,c+o,eave),q(b+o,e-o,eave),q(m,e-o,eave+rise),q(m,c+o,eave+rise),blue,2,.84)
  t.quad(q(a-o,c+o,eave-.16),q(a-o,e-o,eave-.16),q(a-o,e-o,eave),q(a-o,c+o,eave),0x3c455a,1,.95);t.quad(q(a-o,c+o,eave-.1),q(a-o,e-o,eave-.1),q(a,e,eave-.1),q(a,c,eave-.1),0x8a8a86,1,.7)
  for(const d of [c,e])t.tri(q(a,d,eave-.1),q(b,d,eave-.1),q(m,d,eave+rise-.15),white,1,.92)
 }
 // Rear range, seen only as roof.
 bx(133.1,142.9,-27.2,-77.6,low,4.5);pitch(133.1,142.9,-27.2,-70,4.7,1.7)
 // Tower: wall behind, half drum of glass towards the junction.
 bx(127.6,134,-25,-31.6,low,12.8)
 const o=[129.9,-26.6],r=3.3,n=14,ang=i=>PI*(1.5+.06-i/n*1.12),g=(i,h,k=r)=>q(o[0]-k*sin(ang(i)-PI/2)*-1,o[1]+k*cos(ang(i)-PI/2),h)
 if(!t.detail)for(let i=0;i<n;i++){
  const a=(i)/n*2*PI,b=(i+1)/n*2*PI,c=(u,h,k=r)=>q(o[0]+k*cos(u),o[1]+k*sin(u),h)
  const glassy=cos((a+b)/2)<.35&&sin((a+b)/2)>-.75
  t.quad(c(a,low),c(b,low),c(b,13.5),c(a,13.5),white,1,.92)
  if(glassy)t.quad(c(a,3.9,r+.04),c(b,3.9,r+.04),c(b,12.6,r+.04),c(a,12.6,r+.04),i%3?0x3b4650:0x55636c,1,.95)
 }else for(let i=0;i<=n;i++){
  const a=i/n*2*PI,c=(u,h,k=r+.07)=>q(o[0]+k*cos(u),o[1]+k*sin(u),h)
  if(cos(a)<.5&&sin(a)>-.85){t.quad(c(a-.013,3.9),c(a+.013,3.9),c(a+.013,12.6),c(a-.013,12.6),0xc3c6c4)
   if(i<n)for(const h of [3.95,5.2,6.6,8.2,8.8,10.3,12.5])if(cos(a+.22)<.35&&sin(a+.22)>-.75)t.quad(c(a,h),c(a+2*PI/n,h),c(a+2*PI/n,h+.09),c(a,h+.09),0xc3c6c4)}
 }
 // Swooping flat roof, high on the street side.
 if(!t.detail){
  const rim=[];for(let i=0;i<=8;i++){const a=PI*i/8;rim.push([130-3.9*cos(a),-26.6+3.9*sin(a)])}
  rim.push([134.4,-32.6],[127.2,-32.6]);const h=d=>12.75+(d+32.6)*.085,c=[130.6,-28]
  rim.forEach((a,i)=>{const b=rim[(i+1)%rim.length];for(const k of [0,.35])t.tri(q(...c,h(c[1])+k),q(...a,h(a[1])+k),q(...b,h(b[1])+k),k?0x5b6372:0x4c4f56,1,k?1:.7);t.quad(q(...a,h(a[1])),q(...b,h(b[1])),q(...b,h(b[1])+.35),q(...a,h(a[1])+.35),0x454b58,1,.95)})
 }
 // Glazed bay at the foot of the tower under a low curved roof.
 bx(123.9,128.5,-22.4,-28.6,low,4.2);if(!t.detail){const c=[126,-25.5];for(let i=0;i<5;i++){const d=i=>-21.7-(7.6*i/5),h=i=>4.25+.75*sin(PI*i/5);t.quad(q(123.2,d(i),h(i)-.15),q(123.2,d(i+1),h(i+1)-.15),q(128.6,d(i+1),h(i+1)+.35),q(128.6,d(i),h(i)+.35),blue,2,1)}}
 {const w=West(123.9,-22.4,-28.6);w.win(1,1.5,1.9,3.7,{n:2,glass:0x7f8c90});w.win(4.1,3.4,1.9,3.7,{n:2,glass:0x8f9a9b});const v=North(-22.4,123.9,128.5);v.win(2.3,3.4,1.9,3.7,{n:3,glass:0x6f7c82})}
 {const w=West(127.6,-25,-31.6);w.win(5.5,1,10.3,12.2,{n:2});w.win(5.5,1,7,8.4,{n:2});w.win(5.5,1,3.2,4.6,{n:2})}
 // Three storeys with a vault and a strip of stair windows.
 bx(127,134,-31.4,-38.9,low,9.8);vault(126.6,134.4,-31.4,-38.9,9.8,2.1)
 {const w=West(127,-31.4,-38.9);w.win(1.9,1.7,7.3,8.8,{n:2});w.win(1.9,1.7,4.3,5.8,{n:2});for(let k=0;k<3;k++)w.win(6.3,1.1,1.5+k*3,4.1+k*3,{n:2,glass:0x3f4a50});if(t.detail)for(let k=0;k<9;k++)w.face(5.75,6.85,1.9+k*.95,1.98+k*.95,.09,0xeeece4)}
 // Two storeys standing forward.
 bx(121.7,133.1,-38.6,-50.5,low,6.9);if(!t.detail){const a=121.2,b=133.6,c=-38,e=-51.1,m=(a+b)/2,k=3.4;for(const [f,g,x,z] of [[[a,c],[a,e],[m,e+k],[m,c-k]],[[b,c],[b,e],[m,e+k],[m,c-k]]])t.quad(q(...f,7),q(...g,7),q(...x,8.9),q(...z,8.9),blue,2,f[0]===a?1:.84);for(const [f,z] of [[c,c-k],[e,e+k]])t.tri(q(a,f,7),q(b,f,7),q(m,z,8.9),blue,2,.92);for(const [f,g] of [[[a,c],[a,e]],[[a,c],[b,c]],[[a,e],[b,e]]])t.quad(q(...f,6.82),q(...g,6.82),q(...g,7.02),q(...f,7.02),0x3c455a,1,.95)}
 {const w=West(121.7,-38.6,-50.5);for(const c of [2.2,6.3,10.2])w.win(c,c>9?1.7:2.1,4.1,5.7,{n:3,glass:0x8a9595,sill:0xb5b3ab});for(const c of [2.2,6.3,10.2])w.win(c,1.8,1,2.5,{n:2});const v=North(-38.6,121.7,127);v.win(2.6,1.5,4.1,5.6,{n:2})
  if(!t.detail)for(const c of [.15,11.75])w.slab(c-.06,c+.06,0,6.8,.03,.15,0x3a3c40)}
 // Courtyard behind a terrace with a wrought balustrade.
 bx(124.5,133.1,-50.5,-70,low,.75,0x8f8c84);bx(131,135,-60.5,-70,low,5.3);vault(130.6,135.4,-60.5,-70.2,5.2,1.9)
 {const w=West(133.1,-50.5,-60.5);w.win(7.6,1.5,.9,2.9,{n:2});w.win(3.4,1.6,1.7,3,{n:2});const v=West(131,-60.5,-70);v.win(2,.95,.85,2.9,{n:1,glass:0x5b5750});v.win(4.6,1.5,1.7,3.1,{n:2});v.win(8.4,.95,.85,2.9,{n:1,glass:0x5b5750})}
 {const w=West(124.5,-50.5,-70);if(!t.detail)for(const h of [.95,1.65])w.slab(0,w.L,h,h+.05,.0,.05,0x2f3130);else for(let i=0;i<48;i++){const c=.2+i*.4;w.face(c-.012,c+.012,.95,1.65,.03,0x2f3130);if(i%2)for(const s of [-1,1])t.quad(w.pt(c,1.3,.03),w.pt(c+s*.16,1.42,.03),w.pt(c+s*.16,1.47,.03),w.pt(c,1.35,.03),0x2f3130)}}
 if(!t.detail)box(T,P(137,-56),A,1.2,1.2,5,8,0x7d4a3f,0x5a4a44)
 // South wing with an arched gable towards the street.
 bx(121.3,133.1,-70,-77.6,low,8.3);vault(121.3,133.1,-70,-77.6,8.3,2.7,.7)
 {const v=North(-70,121.3,133.1),w=West(121.3,-70,-77.6);v.win(8.6,1.6,4.9,6.5,{n:2});v.win(8.6,1.6,1.7,3.2,{n:2});v.win(4.6,1,.8,2.9,{n:1,glass:0x5b5750});for(const h of [1.7,4.9])for(const c of [2.4,5.6])w.win(c,1.4,h,h+1.6,{n:2})
  if(!t.detail){v.face(7.6,9.8,6.7,8.2,.02,0xa9a69e);t.quad(v.pt(2,4.3,0),v.pt(11,4.3,0),v.pt(11.3,3.7,1.5),v.pt(1.7,3.7,1.5),blue,2,1);v.slab(1.7,11.3,3.6,3.7,0,1.5,0x8a8a86);for(const c of [2,11])v.slab(c-.06,c+.06,0,3.6,1.35,1.47,0xa9a8a2)}}
}
// Precast wall with scalloped tops and wrought arches over each dip, 229-239 s.
function scallop(t,a,b){
 const L=hypot(b[0]-a[0],b[1]-a[1]),n=round(L/2.5),at=k=>P(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n),q0=at(0),q1=at(n),dir=[q1[0]-q0[0],q1[1]-q0[1]]
 for(let k=0;k<=n;k++)if(!t.detail)box(t,at(k),dir,.17,.2,-.3,2.15,0xb1aea4)
 for(let k=0;k<n;k++){
  const w=wall(t,at(k),at(k+1),min(t.ground(...at(k)),t.ground(...at(k+1)))),l=w.L,dip=x=>2.02-.42*sin(PI*x/l)
  if(!t.detail)for(let j=0;j<6;j++){const x=l*j/6,z=l*(j+1)/6;t.quad(w.pt(x,-.3,0),w.pt(z,-.3,0),w.pt(z,dip(z),0),w.pt(x,dip(x),0),rnd(k,j)>.8?0x908d83:k%3?0xaaa79d:0xa09d92,1,.9+.08*rnd(k,2))}
  else{for(let j=1;j<7;j++)w.face(l*j/7-.02,l*j/7+.02,0,dip(l*j/7)-.12,.02,0x8b887e)
   for(let j=0;j<8;j++){const f=i=>2.02+.3*sin(PI*i/8),x=l*j/8,z=l*(j+1)/8;t.quad(w.pt(x,f(j),0),w.pt(z,f(j+1),0),w.pt(z,f(j+1)+.035,0),w.pt(x,f(j)+.035,0),0x3a3b39);if(j)w.face(x-.01,x+.01,dip(x),f(j),0,0x3a3b39)}}
 }
}
// Lattice mast of the power line. arm: direction of the crossarms.
function pylon(t,o,arm,h=33,fine=true){
 if(t.detail)return
 const y=t.ground(...o),c=0x54575a,l=hypot(...arm),a=arm.map(v=>v/l),b=[-a[1],a[0]],w=k=>k<.62?3.1-2.25*k/.62:.85-.35*(k-.62)/.38
 const v=(i,k)=>{const s=w(k);return [o[0]+(a[0]*[1,1,-1,-1][i%4]+b[0]*[1,-1,-1,1][i%4])*s,y-.2+h*k,o[1]+(a[1]*[1,1,-1,-1][i%4]+b[1]*[1,-1,-1,1][i%4])*s]}
 const ks=fine?[0,.15,.28,.39,.48,.555,.62,.68,.74,.8,.86,.91]:[0,.3,.62,.91],R=fine?.085:.14
 for(let i=0;i<4;i++){
  for(const [k,K] of [[0,.62],[.62,.91]])tube(t,v(i,k),v(i,K),R,c,4);tube(t,v(i,.91),[o[0],y+h,o[1]],R*.8,c,3)
  for(let j=1;j<ks.length;j++){tube(t,v(i,ks[j-1]),v(i+1,ks[j]),R*.55,c,3);tube(t,v(i+1,ks[j-1]),v(i,ks[j]),R*.55,c,3)
   if(j<7)tube(t,v(i,ks[j]),v(i+1,ks[j]),R*.5,c,3)}
 }
 for(const [k,r] of [[.64,3.9],[.735,5.7],[.84,3.4]])for(const s of [-1,1]){
  const e=[o[0]+a[0]*r*s,y+h*k+.1,o[1]+a[1]*r*s]
  for(const i of s>0?[0,1]:[2,3]){tube(t,v(i,k),e,R*.7,c,3);tube(t,v(i,k+.045),e,R*.6,c,3)}
  tube(t,e,[e[0],e[1]-1.4,e[2]],.06,0x6f5f55,4)
 }
}
// --- Shop yard, 244-248 s --------------------------------------------------
// Letters on a 3 x 3 grid: 0 1 2 top row, 3 4 5 middle, 6 7 8 bottom.
const glyph={К:['06','23','38'],О:['06820'],Н:['06','35','28'],Д:['6','601','1286','68'],И:['0628'],Ц:['0682'],І:['17'],Е:['2068','35'],Р:['60253']}
function text(t,w,str,l,r,h,H,d,c,bold=.13){
 const step=(r-l)/str.length,k=step*.66,b=(H-h)*bold/2
 ;[...str].forEach((ch,i)=>{for(const q of glyph[ch]||[])for(let j=1;j<q.length;j++){
  const at=m=>[l+i*step+(m%3)/2*k+step*.17,H-(m/3|0)/2*(H-h)],[x,y]=at(+q[j-1]),[u,v]=at(+q[j]),L=hypot(u-x,v-y)||1,a=(v-y)*b/L,e=(x-u)*b/L
  t.quad(w.pt(x+a,y+e,d),w.pt(x-a,y-e,d),w.pt(u-a,v-e,d),w.pt(u+a,v+e,d),c)
 }})
}
function shop(p,t){
 const y=t.ground(...P(188,-20))+.55,low=-2,e=4.5
 const ring=[P(198.1,-20.7),P(178.2,-20.7),P(178.2,-45.3),P(197.9,-45.3)],W=ring.map((q,i)=>wall(t,q,ring[(i+1)%4],y)),F=W[0],x=s=>198.1-s,brick=0xbcbbb4
 if(!t.detail){
  for(const w of W){w.face(0,w.L,low,e,0,brick);w.face(0,w.L,low,0,.05,0x9a978d);w.slab(-.2,w.L+.2,e-.03,e+.16,-.3,.25,0x45433f)}
  t.fill(ring,(a,b,c)=>t.tri([a[0],y+e,a[1]],[b[0],y+e,b[1]],[c[0],y+e,c[1]],0x5d5b56,2))
  F.face(x(197.9),x(193.7),3.25,4.35,.04,0xc6c6c1);F.face(x(193.4),x(190.5),3.75,4.2,.05,0x2d2a28);F.face(x(190.3),x(186.9),3.5,4.35,.04,0xbdbcb6)
  F.face(x(193.5),x(191.3),2.3,3.3,.04,0xcfcfca);F.face(x(192.7),x(191.2),.9,2.1,.04,0xd2d2ce);F.face(x(186),x(182.2),.1,4.1,.05,0xc5c6c6);F.face(x(183.6),x(182.6),1.9,2.9,.06,0xb58a8c)
  // Plates beside the door, lettering too small to read.
  ;[[2.75,3.1,0xb7a04c],[2.3,2.7,0x7c3a33],[1.85,2.25,0xb7a04c],[1.4,1.8,0x7c3a33]].forEach(([a,b,c])=>F.face(x(187.3),x(186.1),a,b,.06,c))
  F.slab(x(191.9),x(187.6),3.2,3.34,0,1.3,0x54524d)
  for(const s of [190.6,188.8]){F.face(x(s+.62),x(s-.62),.05,2.75,.05,0x4a658f);F.face(x(s+.42),x(s-.42),1.15,2.6,.07,0xb9ad3f)}
  F.slab(x(192.4),x(187.2),low,0,0,1.6,0xa9a69c);for(let i=0;i<3;i++)F.slab(x(191.4),x(188.2),low,-.17-i*.17,1.6,1.95+i*.33,0xb5b2a8)
  for(const s of [192,187.6])F.slab(x(s+.5),x(s-.5),low,.1,1.6,2.9,0xbcbab2)
 }
 text(t.detail?{...t,quad(){}}:t,F,'КОНДИЦІОНЕРИ',x(197.8),x(193.8),3.45,4.15,.07,0x3c4044,.24)
 F.win(x(195.4),1.5,.75,3.1,{n:1,frame:0x8b8880,glass:0x33383a,sill:0x8b8880});F.win(x(181.2),1.7,.6,3.1,{n:1,frame:0x8b8880,glass:0x33383a,sill:0x8b8880})
 // White brick courses.
 if(t.detail)for(let h=.3;h<e-.2;h+=.38){F.face(0,F.L,h,h+.02,.015,0x9d9a8f);W[1].face(0,W[1].L,h,h+.02,.015,0x9d9a8f)}
 if(!t.detail){const s=W[1];s.face(1,6,.8,3.1,.04,0xc3b7ad);s.face(1,6,.8,1.5,.05,0xa26a5c);for(const k of [7.4,7.8]){const a=s.pt(k,0,1.2),b=s.pt(k,e+1.1,.1);tube(t,a,b,.03,0x4c463e,4)}}
}
function gatehouse(t){
 const g=t.ground(...P(168,-20.5)),y=g+.1,cream=0xb3aa90
 const X=(a,b,c,d,h,H,col,roof=col)=>box(on(t,y),P((a+b)/2,(c+d)/2),A,b-a,abs(d-c),h,H,col,roof),F=wall(t,P(185,-20.5),P(128,-20.5),y),x=s=>185-s
 if(!t.detail){
  // Cream hut with a tilted corrugated roof.
  X(164.8,170.5,-20.5,-24.6,-1,2.75,cream);X(164.8,164.95,-20.5,-24.6,-1,2.7,0xbab5a5)
  const r=(s,d,h)=>{const o=P(s,d);return [o[0],y+h,o[1]]}
  t.quad(r(163.9,-19.7,3.15),r(171.5,-19.7,3.15),r(171.5,-25.2,2.85),r(163.9,-25.2,2.85),0x55524c,2);t.quad(r(163.9,-19.7,2.8),r(171.5,-19.7,2.8),r(171.5,-19.7,3.15),r(163.9,-19.7,3.15),0x6e6a62);t.quad(r(163.9,-19.7,2.8),r(163.9,-25.2,2.55),r(163.9,-25.2,2.85),r(163.9,-19.7,3.15),0x5d5952);t.quad(r(163.9,-19.7,2.8),r(171.5,-19.7,2.8),r(171.5,-25.2,2.55),r(163.9,-25.2,2.55),0x4a4741,1,.7)
  // Blue wicket under a tarpaulin, cream wall towards the shop.
  F.slab(x(173.2),x(170.6),0,2.45,-.1,0,0x4a5f7f);F.slab(x(173.4),x(170.4),2.35,2.7,-.2,.35,0x34435f);F.slab(x(178.2),x(173.2),-1,2.65,-.15,0,0xb9b3a0);F.face(x(178.2),x(173.2),2.5,2.66,.03,0xa09a88)
  // Yellow lookout with a tilted slab roof.
  X(173.6,177.8,-23.4,-27,-1,4.75,0xb0a75a);for(const [a,b] of [[178.4,172.9]])for(const k of [0,.28])t.quad(r(a,-22.5,4.85+k),r(b,-22.5,5.45+k),r(b,-27.8,5.45+k),r(a,-27.8,4.85+k),k?0x615e57:0x494640,k?2:1,.9);t.quad(r(178.4,-22.5,4.85),r(172.9,-22.5,5.45),r(172.9,-22.5,5.73),r(178.4,-22.5,5.13),0x6e6a62);t.quad(r(172.9,-22.5,5.45),r(172.9,-27.8,5.45),r(172.9,-27.8,5.73),r(172.9,-22.5,5.73),0x5d5952)
  // Blue sheet gates, then the stained concrete wall down to the villa.
  F.slab(x(164.8),x(158.2),.1,2.75,-.12,0,0x53647a);for(let s=158.2;s<165;s+=1.1)F.slab(x(s+.05),x(s-.05),.1,2.8,0,.06,0x48586d)
  for(let s=158;s>144.5;s-=3){const o=P(s-1.5,-20.6),b=t.ground(...o)-y;F.slab(x(s),x(s-2.95),b-.3,b+2.6,-.15,0,rnd(s)>.5?0x68645b:0x736f64);F.slab(x(s)-.02,x(s)+.18,b-.3,b+2.7,-.2,.06,0x5c584f)}
 }
 F.win(x(168.9),1,1.15,2.25,{n:1,frame:0x6b6f70,glass:0x3d4649});F.win(x(167),2.2,1.15,2.25,{n:1,frame:0x6b6f70,glass:0x525c60})
 const Y=wall(t,P(177.8,-23.4),P(173.6,-23.4),y);Y.win(1.1,1.1,3.2,4.35,{n:2,frame:0x8b8577,glass:0x33383a});Y.win(3.05,1.2,3.2,4.35,{n:2,frame:0x8b8577,glass:0x33383a})
 const S=wall(t,P(173.6,-23.4),P(173.6,-27),y);S.win(1.8,1.3,3.2,4.35,{n:2,frame:0x8b8577,glass:0x33383a})
}
// Yellow brick wayside shrine, 246-247 s. The figure inside stays a pale shape.
function shrine(t,o){
 const y=t.ground(...o)+.1,T=on(t,y)
 if(t.detail){for(let h=.95;h<2.7;h+=.14)for(const s of [-1,1])for(const [a,b] of [[A,N],[N,A]])box(T,[o[0]+b[0]*s*.755,o[1]+b[1]*s*.755],a,1.5,.012,h,h+.02,0x8a7d48);return}
 box(T,o,A,3.6,3.2,-.4,.12,0xa39f95);box(T,o,A,2.4,2.3,.12,.35,0xa08f7a);box(T,o,A,1.9,1.9,.35,.6,0xa08f7a);box(T,o,A,1.5,1.5,.6,1.35,0xaf9e55)
 for(const a of [-.58,.58])for(const b of [-.58,.58])box(T,[o[0]+A[0]*a+N[0]*b,o[1]+A[1]*a+N[1]*b],A,.34,.34,1.35,2.75,0xaf9e55)
 box(T,o,A,1.5,1.5,2.5,2.78,0xaf9e55);box(T,o,A,.35,.3,1.4,2.3,0xc8c8c4)
 const e=[[-1.1,-1.1],[1.1,-1.1],[1.1,1.1],[-1.1,1.1]].map(([a,b])=>[o[0]+A[0]*a+N[0]*b,y+2.75,o[1]+A[1]*a+N[1]*b]);e.forEach((q,i)=>t.tri(q,e[(i+1)%4],[o[0],y+4.15,o[1]],0xc9c27c,1,.86+.06*i));t.quad(...e,0x8a8452,1,.7)
 box(T,o,A,.05,.05,4.1,4.75,0xb9b6a8);box(T,o,A,.34,.05,4.45,4.5,0xb9b6a8)
}
function bollard(t,s,d){const o=R(s,d);if(t.detail)return;box(t,o,A,.16,.12,0,1,0xd0cfc9);box(t,o,A,.17,.13,.55,.78,0x2b2c2d)}
// Painted precast wall of the car yard. kind: diamonds near the gate, ribs further on.
const C={B:0x687d9a,Y:0xa39b57,C:0xa8a394}
function panel(t,a,b,code,{h=2.5,ribs=false}={}){
 const w=wall(t,a,b,min(t.ground(...a),t.ground(...b))-.1),L=w.L,up=code==='F'?C.B:C[code],dn=code==='F'?C.Y:C[code],m=h*.5
 if(!t.detail){
  w.face(0,L,-.5,m,0,dn);w.face(0,L,m,h,0,up);w.slab(0,L,h-.16,h,0,.14,up);w.slab(0,L,-.5,.42,0,.1,shade(dn,.8));for(const [l,r] of [[0,.18],[L-.18,L]])w.slab(l,r,-.5,h,0,.14,shade(up,.95))
  const k=wall(t,b,a,w.pt(0,0,0)[1]);k.face(0,L,-.5,h,.12,0x8b877c);w.slab(0,L,h,h+.03,-.12,.14,0x77746a)
  // Rust and peeling at the foot.
  for(let i=0;i<3;i++){const c=.4+(L-.9)*rnd(i,a[0]);w.face(c-.25,c+.3,.42,.42+.5*rnd(i,a[1]),.012,i?0x6e6a52:0x8a8674)}
  if(ribs)for(let i=1;i<5;i++)w.slab(L*i/5-.05,L*i/5+.05,.5,h-.35,0,.1,shade(dn,.94))
 }else if(!ribs){
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=.3+(L-.6)*(i+.5)/5,y=.62+(h-.95)*(j+.5)/4,rx=(L-.6)/11,ry=(h-.95)/9,c=y>m?up:dn,z=w.pt(x,y,.1),q=[w.pt(x-rx,y-ry,.01),w.pt(x+rx,y-ry,.01),w.pt(x+rx,y+ry,.01),w.pt(x-rx,y+ry,.01)];[.66,.95,1.16,.84].forEach((k,n)=>t.tri(q[n],q[(n+1)%4],z,c,1,k))}
 }else for(let i=0;i<5;i++)w.face(L*(i+.5)/5-.16,L*(i+.5)/5+.16,h-.62,h-.42,.02,shade(up,.8))
}
const wallEnd=276
function yardWall(t){
 const p=[[215,-8.2],[218,-7.3],[221,-6.9]];for(let s=224;s<=wallEnd;s+=2.9)p.push([s,-6.8+.5*(s-224)/50])
 const code='FBYBYBCBYBYBCBCBCBCC'
 for(let i=1;i<p.length;i++)panel(t,R(...p[i]),R(...p[i-1]),code[i-1]||'C',{h:i===3||i===4?2.85:2.5+.06*(i%3),ribs:i>7})
 // Return along the gate lane: half and half, blue, yellow.
 const q=[[215,-8.2],[215.5,-11.6],[216,-15],[216.4,-18.2]];for(let i=1;i<4;i++)panel(t,R(...q[i-1]),R(...q[i]),'FBY'[i-1])
 if(t.detail)return
 box(t,R(215,-8.15),N,.5,.5,-.3,1.25,C.Y);box(t,R(215,-8.15),N,.5,.5,1.25,2.52,C.B)
}
function yardGate(t){
 // Flag-coloured gate leaf, orange posts with a lamp, grit box, letter-box hut.
 const a=R(215.6,-20.2),b=R(210.6,-20.2),w=wall(t,a,b,t.ground(...b))
 if(t.detail)return
 w.slab(0,w.L,.1,1.5,-.06,0,C.Y);w.slab(0,w.L,1.5,2.9,-.06,0,C.B);for(let i=1;i<5;i++)w.slab(w.L*i/5-.04,w.L*i/5+.04,.1,2.9,0,.05,0x5f6a62)
 const red=0x9c5440;for(const s of [210.2,203])box(t,R(s,-20.2),A,.38,.38,-.2,s>205?3.1:1.3,red);box(t,R(203,-20.2),A,.5,.5,1.3,1.42,0x8d3f29)
 const l=R(210.2,-20.2);tube(t,[l[0],t.ground(...l)+3,l[1]],[l[0],t.ground(...l)+4.6,l[1]],.05,0x3a3b3b,5);box(t,R(209.9,-19.9),N,.7,.35,4.5,4.62,0x3a3b3b)
 const g=R(212.6,-12.9);box(t,g,N,1.9,1,-.1,.72,0x8f4630);box(t,g,N,2.1,1.2,.72,.86,0x8b8880)
 const h=R(213.6,-17.3),y=t.ground(...h);box(t,h,A,.9,.8,0,1.3,0x8c8d8a);const r=(s,d,k)=>[h[0]+A[0]*s+N[0]*d,y+k,h[1]+A[1]*s+N[1]*d];for(const s of [-1,1])t.quad(r(s*.65,-.6,1.2),r(s*.65,.6,1.2),r(0,.6,1.8),r(0,-.6,1.8),0x77787a,1,.9);t.tri(r(-.45,.41,1.3),r(.45,.41,1.3),r(0,.41,1.75),0x8c8d8a)
}
// Hall with an arched blue roof behind the shop, 246-247 s.
function hall(t){
 if(t.detail)return
 const y=t.ground(...P(206,-29)),a=200.5,b=211.5,m=206,n=9,q=(s,d,h)=>{const o=P(s,d);return [o[0],y+h,o[1]]},pt=i=>{const k=PI*(1-i/n);return [m+6*cos(k),2.5+2.3*sin(k)]}
 box(on(t,y),P(m,-36),A,11,14,-1,2.5,0xb3afa0);for(let i=0;i<n;i++){const [s,h]=pt(i),[u,v]=pt(i+1);t.quad(q(s,-28.4,h),q(u,-28.4,v),q(u,-43.5,v),q(s,-43.5,h),0x4a5878,2,.8+.2*sin(PI*i/n));t.tri(q(m,-29,2.5),q(s,-29,h-.1),q(u,-29,v-.1),0xa9a595)}
}
// --- Fenced yard by the red-roofed block, 240-243 s ------------------------
function yard(t){
 const a=103,b=150.5,pts=[];for(let s=a;s<=b;s+=2.64)pts.push(R(s,6.4))
 pts.forEach((o,i)=>{if(!t.detail)box(t,o,A,.09,.09,0,i%5===2?2.3:2.05,rnd(i,2)>.8?0x4b4640:0x8f3f31);if(!i)return
  const q=pts[i-1],m=[(o[0]+q[0])/2,(o[1]+q[1])/2]
  // Whitewash worn off a low footing; missing at the first bays.
  if(!t.detail&&i>2)box(t,m,A,2.55,.28,-.3,.42+.1*rnd(i,1),rnd(i,4)>.4?0xa3a095:0x8a877b)
  if(!t.detail&&i>2)box(t,[m[0]-N[0]*.15,m[1]-N[1]*.15],A,1.2+rnd(i),.02,.02,.3,0x6b6a55)})
 fence(t,[R(a,6.4),R(b,6.4)],{type:'mesh',h:1.9,color:0x7f817d,post:2.64,postColor:0x8f3f31})
 if(t.detail)return
 // Half-buried tyres.
 for(const s of [127,129,133.5]){const o=R(s,9),y=t.ground(...o);for(let i=0;i<7;i++){const f=(k,r)=>[o[0]+A[0]*r*cos(k*PI/7),y+r*sin(k*PI/7),o[1]+A[1]*r*cos(k*PI/7)];for(const z of [-.13,.13])t.quad(...[f(i,.42),f(i+1,.42),f(i+1,.72),f(i,.72)].map(v=>[v[0]+N[0]*z,v[1],v[2]+N[1]*z]),0x2d2d2d);t.quad(...[[f(i,.72),-.13],[f(i+1,.72),-.13],[f(i+1,.72),.13],[f(i,.72),.13]].map(([v,z])=>[v[0]+N[0]*z,v[1],v[2]+N[1]*z]),0x3a3a39)}}
 // Green containers at the corner of the slab block.
 for(let i=0;i<3;i++)box(t,P(150.5+i*1.5,13+i*.3),A,1.3,1,.1,1.3,0x35493d,0x27352d)
 box(t,P(146.8,12.4),A,2,.06,0,1.5,0x3c4a43)
}
// Pine with a bare reddish trunk. deck: the children's platform in it.
function pine(t,o,h,deck){
 const y=t.ground(...o)
 if(!t.detail){tube(t,[o[0],y-.2,o[1]],[o[0]+.2,y+h*.9,o[1]],.17,0x69503f,7,.05)
  for(let i=0;i<7;i++){const a=i*2.3,k=1.6+i*.5;tube(t,[o[0],y+k,o[1]],[o[0]+1.5*cos(a),y+k+.3,o[1]+1.5*sin(a)],.035,0x5a4638,3)}
  if(deck){box(t,o,A,2.1,1.7,3.5,3.62,0x5b4a3c);for(const s of [-.6,.5])box(t,[o[0]+N[0]*s,o[1]+N[1]*s],[.9,.3],2.5,.12,3.62,3.74,0x4c3e33)
   const r=(s,h)=>{const p=[o[0]+A[0]*(1.1+s)-N[0]*.9,o[1]+A[1]*(1.1+s)-N[1]*.9];return [p[0],y+h,p[1]]};for(const q of [0,.5])tube(t,[r(1.5,0)[0]+N[0]*q,y,r(1.5,0)[2]+N[1]*q],[r(0,2.6)[0]+N[0]*q,y+2.6,r(0,2.6)[2]+N[1]*q],.045,0x80705b,4)
   for(let i=1;i<6;i++){const a=r(1.5-i*.27,i*.45);tube(t,a,[a[0]+N[0]*.5,a[1],a[2]+N[1]*.5],.03,0x80705b,3)}}}
 // Needle tufts at the ends of the limbs, open enough to see the trunk through them.
 if(!t.detail)for(let i=0;i<15;i++){
  const k=.36+.6*i/15,a=i*2.4+h,l=h*.27*(1-.72*((k-.36)/.64)**1.6)*(.75+.4*rnd(i,h)),c=cos(a),z=sin(a),e=[o[0]+c*l,y+h*k+.12*l,o[1]+z*l]
  tube(t,[o[0],y+h*k-.2,o[1]],e,.05,0x5b483d,3,.015)
  for(const m of [.45,.75,1])for(let j=0;j<15;j++){const q=i*31+j+m*9,x=rnd(q,1)-.5,w=rnd(q,2)-.35,v=rnd(q,3)-.5,p=[o[0]+c*l*m+x*.9,y+h*k+.12*l*m-.1+.3*w,o[1]+z*l*m+v*.9]
   t.tri([p[0]-v*.3,p[1]-.06,p[2]+x*.3],[p[0]+v*.3,p[1]+.03,p[2]-x*.3],[p[0]+x*.9,p[1]+.25+.5*w,p[2]+v*.9],rnd(q,5)>.4?0x505d42:0x424d38,1,.75+.4*rnd(q,4))}
 }
}
// --- Private houses, 258-265 s ---------------------------------------------
// Single-storey clinic-like house: grey stone with brick-red fields, hooded gable to the street.
function stoneHouse(p,t){
 const a=[-1115.8,-764.3],b=[-1128.2,-771.6],u=[.531,-.847],D=24,c=[a,b,[b[0]+u[0]*D,b[1]+u[1]*D],[a[0]+u[0]*D,a[1]+u[1]*D]],y=t.ground(-1126,-776)+.45
 const W=gabled(t,c,{eave:3.1,ridge:6,wallColor:0x6b6b64,roof:0x5f4d47,trim:0xbfbcb3,y,over:.8,base:0x55554f}),[F,S]=W,frame=0xe2e0d8
 if(!t.detail){
  const m=F.L/2;F.face(m-2.9,m+2.9,.3,4.2,.03,0x67463f);t.tri(F.pt(m-2.9,4.2,.03),F.pt(m+2.9,4.2,.03),F.pt(m,5.7,.03),0x67463f)
  F.face(m-1.5,m-.5,3,3.9,.05,0x35322f);F.face(m+.5,m+1.5,3,3.9,.05,0x35322f)
  F.slab(F.L-1.9,F.L-1.1,1.5,2.3,0,.06,0x3a5f9f);F.face(F.L-1.7,F.L-1.3,2.5,2.95,.05,0xc9cfd6);S.slab(.5,1.1,1.5,2.3,0,.06,0xb9c3d3)
  for(const s of [7.5,13.2,18.7])S.face(s-.9,s+1,.3,3,.03,0x67463f)
  // Porch with a white door and a ramp rail.
  S.slab(8.8,12,2.9,3.1,0,1.5,0x6a5750);S.slab(9.7,10.8,.2,2.6,0,.05,0xd6d4cc);S.slab(8.9,12.2,-1,.15,0,1.6,0x9a968c);for(const s of [8.9,12])S.slab(s-.06,s+.06,0,2.95,1.35,1.45,0xcfccc4)
  const o=F.pt(F.L*.5,0,-4),z=F.pt(F.L*.5-1.1,0,-4.6);for(const q of [o,z]){tube(t,[q[0],y+5.2,q[2]],[q[0],y+7.1,q[2]],.24,0x4b4540,7)}
 }else for(const h of [.6,1]){S.slab(12.3,18,h,h+.05,1.5,1.55,0xb9bab6);S.slab(12.3,18,h,h+.05,2.6,2.65,0xb9bab6)}
 for(const s of [2.8,11.4])F.win(s,.95,1.2,2.1,{n:2,frame,sill:frame})
 F.win(6.2,.8,1.1,1.7,{n:1,frame,sill:frame});F.win(9.2,.9,1.2,2,{n:1,frame,sill:frame})
 for(const s of [6.6,13.6,16.2,19.3,22])S.win(s,1,.9,2.7,{n:1,frame,sill:frame,glass:0x6e7a80})
}
// White two-storey house with a dark tiled roof and a wall dormer, not on the map.
function whiteHouse(t){
 const c=[P(409.5,-22.4),P(396,-21),P(397.5,-34.4),P(411,-35.8)],y=t.ground(...P(403,-22))+.5
 const [F,S]=gabled(t,c,{eave:5.1,ridge:8.9,over:.8,wallColor:0xc9c6bb,roof:0x3f3c3b,trim:0x35302e,base:0x9a968b,y})
 const fr=0x40393a
 if(!t.detail){
  const l=5,r=9.6,m=(l+r)/2;S.slab(l,r,4.9,6.3,-2,.05,0xc9c6bb);t.tri(S.pt(l,6.3,.05),S.pt(r,6.3,.05),S.pt(m,7.9,.05),0xc9c6bb)
  for(const s of [l-.6,r+.6]){t.quad(S.pt(s,6.05,.7),S.pt(m,8.25,.7),S.pt(m,8.25,-4.3),S.pt(s,6.05,-4.3),0x3f3c3b,2,s<m?.95:.85);t.quad(S.pt(s,5.85,.7),S.pt(s,6.1,.7),S.pt(m,8.3,.7),S.pt(m,8,.7),0x35302e)}
  const o=S.pt(3.9,0,-4.6);box(on(t,y),[o[0],o[2]],S.u,1.3,.8,6.5,9.5,0x4b413c,0x35302e);box(on(t,y),[o[0],o[2]],S.u,1.6,1.1,9.5,9.62,0x35302e)
  F.slab(4.2,8.2,2.75,2.95,0,1.3,0x8f8b80);S.slab(.1,.22,.2,5,.03,.15,0x35302e)
  for(const h of [3.3,3.65,4])F.slab(4.2,8.2,h,h+.04,1.26,1.3,0x6a6a68)
 }else for(let i=0;i<9;i++)F.face(4.2+i*.5-.02,4.2+i*.5+.02,2.95,4.05,1.31,0x6a6a68)
 F.win(6.2,2,3,5,{n:2,frame:fr});F.win(6,1.6,.3,2.3,{n:2,frame:fr});F.win(10.6,1.2,1,2.3,{n:2,frame:fr});S.win(7.3,1.3,4.3,5.9,{n:2,frame:fr});S.win(7.3,1.2,1,2.3,{n:2,frame:fr})
}
// Two mapped houses further up: green metal roof, slate-grey roof with dormers.
function greenHouse(p,t){
 const c=[[-1044.7,-727.1],[-1055.8,-732.9],[-1049,-744.5],[-1037.9,-738.3]].map(q=>corner(p,q)),y=top(t,p)-.5,[F,S]=gabled(t,c,{eave:5.2,ridge:9.6,over:.7,wallColor:0xc3beac,roof:0x3c6a46,trim:0x35573d,y})
 if(!t.detail){const o=F.pt(F.L*.5,0,-5);box(on(t,y),[o[0],o[2]],F.u,1.2,.8,7.5,10.9,0x7d4a3f,0x4c4a46);F.slab(2,5.6,3,3.15,0,1.2,0x8f8b80);F.slab(2,5.6,3.15,4,1.15,1.2,0x6b5646)}
 for(const s of [3.8,8.9])for(const h of [1,3.9,6.5])if(h<6||s>0)F.win(h>6?F.L/2+(s<5?-1.3:1.3):s,1.3,h,h+1.4,{n:2});for(const s of [2.5,6.2,9.8])for(const h of [1,3.7])S.win(s,1.3,h,h+1.4,{n:2})
}
function slateHouse(p,t){
 const y=top(t,p)-.4,e=block({floors:2,storey:2.9,plinth:.6,roof:'hip',roofColor:0x54565b,wall:0xb9b5a8,trim:0xcfcabc,face:P(470,0),front:['w.dw','wwww'],back:'ww.w',end:'w.w'},p,(x,z)=>min(y,t.ground(x,z)),t.quad,t.tri,t.fill,t.detail)
 hip(p,t,y+e,4.3,4.2,0x54565b,.7,0x46484c)
 if(!t.detail)for(const k of [.35,.68]){const a=corner(p,[-1032.8,-736.8]),b=corner(p,[-1036.7,-721.6]);const q=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],m=p.reduce((s,v)=>[s[0]+v[0]/p.length,s[1]+v[1]/p.length],[0,0]),v=[q[0]+(m[0]-q[0])*.3,q[1]+(m[1]-q[1])*.3];box(on(t,y+e),v,A,1.7,2.2,.6,2.6,0xb9b5a8,0x46484c)}
}
// Rendered wall with capped piers, brown gate and wicket, 260-262 s.
function rendered(t){
 const d=-7.7,grey=0xb9b5a8,cap=0x3a3330,y=(s)=>t.ground(...R(s,d))
 const pier=(s,w=.5,h=3)=>{if(t.detail)return;const o=R(s,d);box(t,o,A,w,w,-.4,h,grey);box(t,o,A,w+.24,w+.24,h,h+.14,cap);box(t,o,A,w+.05,w+.05,-.4,.75,0x96928a)}
 const run=(a,b,n)=>{for(let i=0;i<n;i++){const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n,o=R((s+e)/2,d),L=e-s-.3;if(t.detail)continue
  box(t,o,A,L+.3,.24,-.4,2.65,grey);box(t,o,A,L+.3,.3,-.4,.72,0x918d84);box(t,o,A,L+.3,.46,2.65,2.75,cap);box(t,R((s+e)/2+.6*(rnd(s)-.5),d+.13),A,1.6,.01,.72,1.1+.5*rnd(s,2),0xa7a398)}
  for(let i=0;i<=n;i++)pier(a+(b-a)*i/n,.5,3)}
 run(386.2,398.3,4);run(407.2,424,5);pier(400.3,.5,3)
 if(t.detail)return
 const sheet=(a,b)=>{const o=R((a+b)/2,d);box(t,o,A,b-a,.08,.1,2.55,0x3f2f2d);for(let s=a+.3;s<b;s+=.4)box(t,R(s,d+.05),A,.03,.03,.1,2.55,0x34272a)}
 sheet(398.6,400);sheet(400.6,406.9);box(t,R(397.9,d+.2),A,.45,.2,1.4,1.9,0x77777a)
 // Blue sheet fence across the slope on a concrete base, then the green one.
 const f=(a,b,c,base)=>{const p=P(...a),q=P(...b),L=hypot(a[0]-b[0],a[1]-b[1]),n=round(L/2.5);for(let i=0;i<n;i++){const m=k=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n],o=m(i+.5);box(t,o,N,L/n,.06,base,base+1.75,c);box(t,m(i),N,.1,.14,-.2,base+1.8,shade(c,.8));for(const h of [.25,1.45])box(t,[o[0]-A[0]*.05,o[1]-A[1]*.05],N,L/n,.05,base+h,base+h+.07,shade(c,.85));if(base>.2)box(t,o,N,L/n,.2,-.5,base,0x77746a)}}
 f([386,-8.8],[387,-20],0x5f7991,.55);f([387,-20],[388,-25.5],0x35594e,.1)
}
// Brick-pier and stone fences, 263-265 s.
function brickFence(t){
 const d=-7.6,q=s=>R(s+4,d),brick=0x93553c
 const pier=(s,h=2)=>{if(t.detail){for(let k=.35;k<h;k+=.45)box(t,q(s),A,.57,.57,k,k+.03,0x6b4535);return}box(t,q(s),A,.55,.55,-.3,h,brick);box(t,q(s),A,.75,.75,h,h+.1,0x77746a);box(t,q(s),A,.45,.45,h+.1,h+.22,0x77746a)}
 if(!t.detail){
  // Rusty leaf gate with a mesh upper half.
  for(const [a,b] of [[424.7,427.8],[427.9,431]]){box(t,q((a+b)/2),A,b-a,.05,.15,.85,0x6e3f35);for(const s of [a+.05,b-.05])box(t,q(s),A,.07,.07,.1,2,0x6e3f35);for(const h of [1.9,2.05])box(t,q((a+b)/2),A,b-a,.04,h-.1,h-.05,0x6e3f35)}
  for(const s of [424.4])box(t,q(s),A,.16,.16,-.2,2.1,0x6e3f35)
  for(const [a,b] of [[432.9,436],[436,439.2],[439.2,442.3]]){box(t,q((a+b)/2),A,b-a-.5,.3,-.4,.5,0x77746a);box(t,q((a+b)/2),A,b-a-.5,.03,.5,1.6,0x77716a);box(t,q((a+b)/2),A,b-a-.5,.05,1.65,1.72,0xa9abab)}
  box(t,q(432.05),A,.9,.05,.2,1.9,0x6e3f35)
  // Field-stone wall and piers with globe lamps, black wrought gate.
  for(let s=449.3;s<462;s+=2.6)box(t,q(s+1.3),A,2.6,.4,-.4,1.75,rnd(s)>.5?0x7f7c74:0x757269,0x8f8c84)
  for(const s of [443,444.6,449,451.7,454.3,456.9,459.5,462]){box(t,q(s),A,.6,.6,-.3,s<450?2.3:2,0x7b776e);box(t,q(s),A,.7,.7,s<450?2.3:2,(s<450?2.3:2)+.1,0x8f8c84)}
  box(t,q(446.8),A,3.8,.06,.15,1.9,0x2f3131);box(t,q(443.8),A,1.1,.06,.15,1.9,0x2f3131)
  for(const s of [443,444.6,449]){const o=q(s),y=t.ground(...o)+2.68;for(let i=0;i<8;i++){const c=(j,r,h)=>[o[0]+r*cos(j*PI/4),y+h,o[1]+r*sin(j*PI/4)];t.quad(c(i,.2,-.1),c(i+1,.2,-.1),c(i+1,.2,.1),c(i,.2,.1),0xd9d9d2);for(const k of [-1,1])t.tri(c(i,.2,k*.1),c(i+1,.2,k*.1),[o[0],y+k*.25,o[1]],0xd9d9d2,1,k>0?1:.8)}}
  // White precast fence up to the side road; beyond it stand the white piers of s21.
  for(let s=464;s<530;s+=2.6){if(R(s+6.6,d)[0]>-1033)continue;box(t,R(s+4,d-.3),A,.16,.18,-.2,1.75,0xb9b6ab);box(t,R(s+5.3,d-.3),A,2.5,.08,-.2,1.55,0xaeab9f)}
 }else{
  for(let s=425;s<431;s+=.35)box(t,q(s),A,.02,.03,.85,1.85,0x6e3f35)
  for(let s=433.3;s<442;s+=.22){if([436,439.2].some(k=>abs(k-s)<.3))continue;box(t,R(s+4,d+.03),A,.025,.03,.55,1.85,0xb9bbbb)}
  // Joints between the field stones.
  for(let i=0;i<60;i++){const s=449.4+12.4*rnd(i,1),h=.1+1.45*rnd(i,2),o=R(s+4,d+.21),r=.13+.13*rnd(i,3);box(t,o,A,r*1.8,.02,h,h+r*1.3,rnd(i,4)>.5?0x8f8a80:0x5f5c55)}
  for(let s=464;s<530;s+=2.6)for(let j=1;j<6;j++)box(t,R(s+4+j*.44,d-.25),A,.05,.02,.3,1.4,0x8f8c80)
 }
 for(const s of [431.4,432.7,436,439.2,442.3])pier(s,s<433?2.25:1.95)
}
// Cheap planting for everything farther than the verge: same silhouettes, a quarter of the triangles.
function lite(t,o,h,r,{bark=0x4e4842,twigs=0x5a524b,white=false}={}){
 if(t.detail)return
 const y=t.ground(...o),q=(k,d,a)=>[o[0]+d*cos(a),y+h*k,o[1]+d*sin(a)],g=i=>rnd(i+o[0],o[1])
 tube(t,q(-.02,0,0),q(.42,.1,g(1)*6),h*.016,white?0xb9b6ad:bark,5,h*.011);tube(t,q(.42,.1,g(1)*6),q(.93,.2,g(2)*6),h*.011,white?0xa9a69e:bark,4,.02)
 const n=9
 for(let i=0;i<n;i++){
  const f=i/(n-1),a=i*2.4+g(3)*6,k=.3+.5*f,d=r*(1.02-.6*f)*(.8+.35*g(i+5)),top=Math.min(.99,k+(white?.16:.24)*(1.1-.4*f)),p=q(k,.1,a),m=q(k+(top-k)*.62,d*.5,a),e=q(top,d,a)
  for(const [u,v,w] of [[p,m,h*.0055],[m,e,h*.0028]])t.quad([u[0]-w*sin(a),u[1],u[2]+w*cos(a)],[u[0]+w*sin(a),u[1],u[2]-w*cos(a)],[v[0]+w*.5*sin(a),v[1],v[2]-w*.5*cos(a)],[v[0]-w*.5*sin(a),v[1],v[2]+w*.5*cos(a)],twigs,1,.9)
  t.quad([m[0],m[1]-h*.004,m[2]],[m[0],m[1]+h*.004,m[2]],[e[0],e[1]+.01,e[2]],[e[0],e[1]-.01,e[2]],twigs,1,.8)
  for(let j=0;j<11;j++){const c=.25+.75*(j+g(i*9+j))/11,b=a+(j%2?1:-1)*(.35+.8*g(i*7+j)),l=r*(.24+.3*g(i*5+j)),z=[p[0]+(e[0]-p[0])*c,c<.6?p[1]+(m[1]-p[1])*c/.6:m[1]+(e[1]-m[1])*(c-.6)/.4,p[2]+(e[2]-p[2])*c],w=.013+.0009*h
   t.tri([z[0]-w*sin(b),z[1]-w,z[2]+w*cos(b)],[z[0]+w*sin(b),z[1]+w,z[2]-w*cos(b)],[z[0]+l*cos(b),z[1]+l*(white?(j%3?-.55:.3):.3+.5*g(i+j)),z[2]+l*sin(b)],twigs,1,.75+.4*g(i*3+j))}
 }
}
function column(t,o,h,r,color=0x33472f,n=34){
 if(t.detail)return
 const y=t.ground(...o),K=[-.02,.1,.3,.55,.8],w=k=>k<.25?.7+1.2*k:sqrt(max(0,1-((k-.25)/.75)**1.7)),g=i=>rnd(i+o[0],o[1]),p=(k,i,m=.86)=>{const a=(i%6)*PI/3+k*3;return [o[0]+r*w(k)*m*cos(a),y+h*k,o[1]+r*w(k)*m*sin(a)]}
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)t.quad(p(K[j],i),p(K[j],i+1),p(K[j+1],i+1),p(K[j+1],i),color,1,.62+.25*g(i*3+j))
 for(let i=0;i<6;i++)t.tri(p(.8,i),p(.8,i+1),[o[0],y+h,o[1]],color,1,.7+.2*g(i))
 for(let i=0;i<n;i++){const k=.02+.86*(i+g(i))/n,a=i*2.4,d=r*w(k)*.9,c=cos(a),z=sin(a),b=.09+.06*r,x=[o[0]+d*c,y+h*k,o[1]+d*z];t.tri([x[0]-b*z,x[1],x[2]+b*c],[x[0]+b*z,x[1],x[2]-b*c],[x[0]+.16*r*c,x[1]+.1*h+.25,x[2]+.16*r*z],color,1,.65+.55*g(i*2))}
}
// Tangle of bushes: a dim core under upright twigs.
function tangle(t,pts,h,w,color){
 for(let q=1;q<pts.length;q++){
  const [a,b]=pts[q-1],[c,d]=pts[q],L=hypot(c-a,d-b),X=(c-a)/L,Z=(d-b)/L,n=ceil(L/1.6),g=(i,k)=>rnd(a+i,b+k),at=(s,o,k)=>{const u=a+X*s-Z*o,v=b+Z*s+X*o;return [u,t.ground(u,v)+k,v]}
  if(!t.detail)for(let i=0;i<n;i++){const S=L*i/n,E=L*(i+1)/n,H=j=>h*(.2+.18*g(j,1)),W=j=>w*(.24+.14*g(j,2));for(const m of [-1,1]){t.quad(at(S,W(i)*m,-.1),at(E,W(i+1)*m,-.1),at(E,W(i+1)*m*.5,H(i+1)),at(S,W(i)*m*.5,H(i)),color,1,.72+.16*g(i,3))}t.quad(at(S,-W(i)*.5,H(i)),at(E,-W(i+1)*.5,H(i+1)),at(E,W(i+1)*.5,H(i+1)),at(S,W(i)*.5,H(i)),color,1,.75)}
  for(let m=0;m<L*16;m++){const i=m+(t.detail?900:0),s0=L*g(i,4),o=w*(g(i,5)-.5),k=h*.3*g(i,6),l=h*(.35+.62*g(i,7)**1.5),e=(g(i,8)-.5)*.9*h,f=(g(i,9)-.5)*.7*h,p=at(s0,o,k),z=at(s0+e,o+f,Math.min(h*1.1,k+l)),u=t.detail?.01:.022;t.tri([p[0]-u*X,p[1],p[2]-u*Z],[p[0]+u*X,p[1],p[2]+u*Z],z,color,1,.8+.7*g(i,10))}
 }
}
// Planting tables: [s,d,height,radius].
const at=(s,d)=>P(s,d)
const bare=[
 // field at the junction and the oak by the villa
 [23,-15,4.5,1.6],[49,-37,7,2.4],[53,-43,7.5,2.6],[46,-60,6,2.4],[61,-13.5,6.5,1.5],[66,-82,6,2.3],
 // lawn on the left, 231-234 s
 [14,13,11,3.2],[44,7.5,13,3.6],
 // yard trees, 240-243 s
 [133,9.8,16,4.6],[138.6,9,15.5,4.2],[121,13,10,3],
 // behind the gatehouse and the car yard
 [188.4,-17.8,6.5,2.5],[163,-31,7,2.8],[150,-27,7,2.6],[214,-25,8,3.2],[222,-12,8,3.4],[230,-12.5,8.5,3.6],[240,-14,8,3.3],[252,-13,9,3.4],[262,-11.5,9.5,3.5],[272,-10.5,10,3.6],
 // left verge, 249-256 s
 [229,8.5,14,3.2],[232,7.6,14.5,3.4],[225,13,12,3.2],[238,14,12,3.4],[246,15,11,3],[256,16,8,2.6],[268,17,7,2.6],[280,15,6.5,2.4],[287,18,6.5,2.5],[297,13,4.5,1.6],
 // thicket and the two old trees on the right, 254-258 s
 [281,-9.5,8,3],[290,-10,7.5,3],[300,-10.5,7,2.9],[312,-10,7,2.8],[324,-10,7.5,3],[333,-11,8,3],[345,-10,9.8,5],[349.5,-11.3,10.8,5.6],
 // orchard trees before the long and stepped blocks
 [338,15,5,2.3],[344,12.5,5,2.2],[354,6.6,5.2,2.3],[366,9.5,6,2.6],[373,12.5,6.5,2.6],[378,7.5,6,2.5],[387,8.5,6.5,2.8],[395,7,7,2.9],[402,10,7.5,3],[411,9,10.5,3.6],[418,8.5,12.5,4],[422,11,13,4],[431,10,11,3.4],[452,10.5,6.5,2.6],[463,8,8,3],[472,9,9,3.2],[489,8,7,2.8],[360,11,5.5,2.5],[369.5,7.2,5.5,2.5],[375,10.5,6.5,2.8],[383.5,6.8,6,2.6],[390.5,9.5,7,2.9],[398,8.5,7.5,3],[406,7.2,7,2.8],[414.5,11.5,9,3.2],[427,7.4,7,2.8],[330.5,12.5,5,2.3],
 // gardens on the right, 260-265 s
 [379.5,-10.2,6.5,2.8],[388.7,-6.2,5.6,2.9],[372,-9.5,4.6,1.9],[413,-15,7,2.8],[430.5,-12.5,8,3.4],[437,-13.5,8,3.5],[419,-21,7,2.6]
]
const birches=[[19,22,13],[27,26,14],[36,20,15],[58,15,15],[66,19,16],[76,24,14],[106,11.5,14],[149.3,7.2,12.5],[150.6,7.6,11],[240,10,11]]
// Red-roofed block: u metres from its street corner, n metres out from the long wall.
const beside=(u,n)=>[-1370.6-.7806*u-.6255*n,-845.7+.6255*u-.7806*n]
const evergreens=[[6,9,15],[14,8,10],[20,11,13],[29,7,11],[34,8,9],[39,7,10.5],[56,9,12],[62,8,9],[74,9,14],[88,10,12]]
const nearby=(list,a,b)=>list.filter(([s])=>s>=a&&s<b)
// On foot the city layer ends at x=-1050: anchor everything short of that line.
const inside=([x,z])=>[min(x,-1052),z]
const near=(s,d,draw)=>({at:inside(P(s,d)),draw})
const placed=(at,outline,draw)=>({at:inside(at),draw(t){draw(outline,{...t,fill:fan})}})
// Roof fill for convex or nearly convex outlines drawn as props.
function fan(p,emit){for(let i=1;i<p.length-1;i++)emit(p[0],p[i],p[i+1])}
const route=[[-1472.8,-917.4],P(92,0),P(222,0),[-1189.4,-774.5],[-1184.2,-772],[-1150.4,-754.2],[-1075.3,-715.8],[-1026.8,-692.2],[-990,-672.3]]
// Seen but not driven: keeps the placeholder summer trees out of the field and the yards.
const field=[[-1360,-960],[-1420,-945]]
export default {id:'s13',pave:false,
route:[...field.reverse(),...route],
buildings:[
 {at:[-1403,-811],draw:shell},
 {at:[-1349,-793],draw:slabB},
 {at:[-1268,-766],draw:high},
 {at:[-1226,-670],outline:LONG,draw:long},
 {at:[-1150,-718],draw:stepped([[[-1158.8,-737.1],[-1138.1,-720.5]],[[-1134.1,-725.5],[-1112.6,-708.5]]],20)},
 {at:[-1066,-684],outline:STEPS,draw:stepped([[[-1086.4,-700.3],[-1062.6,-681.3]],[[-1058.2,-686.4],[-1037.5,-669.7]],[[-1033.1,-674.7],[-1012.1,-657.7]]],40)},
 {at:[-1336,-895],draw:villa},
 {at:[-1290,-861],draw:shop},
 // Long workshop behind the wall, its white brick top seen at 244 s.
 {at:[-1301,-906],floors:1,storey:3.7,plinth:.4,parapet:.5,wall:0xaaa798,base:0x807b70,trim:0x5d5a53,roofColor:0x5d5b56,face:P(150,-60),front:'.w.w.w.w.',back:'.w.w.w.w.',end:'.w.w.'},
 {at:[-1114,-776],draw:stoneHouse},
 // Service buildings between the slabs, glimpsed between trees at 243 s.
 {at:[-1342,-760],floors:1,storey:3.2,wall:0xa5a193,trim:0x7d796e,front:'w.dw',back:'w..w',end:'.w.'},
 {at:[-1316,-732],floors:2,storey:3.1,wall:0xa5a193,trim:0x7d796e,front:'wwdww',back:'wwwww',end:'w.w'},
 {at:[-1196,-645],floors:5,storey:2.85,parapet:1.6,wall:slabWall,trim:0x8f8b7f,base:0x85816f,roofColor:0x66645e,outline:[[-1204.1,-656.5],[-1212,-647.2],[-1187.8,-627.4],[-1179.8,-636.4]],face:P(330,0),front:'wgwwgw',back:'wwwwww',end:'.w.'},
 // Roofs of the private quarter on the skyline.
 cottage([-1100,-803],{roof:0x6b5a50}),cottage([-1051,-758],{floors:2,roof:0x7a4a3f,wall:0xc3beac}),cottage([-1063,-844],{roof:0x7a4a3f}),
 cottage([-1288,-1012],{floors:2,wall:0xb89f88,roof:0x5b4640,face:P(50,-20)}),cottage([-1272,-1025],{wall:0xc9c6bb,roof:0x5d5a55,face:P(50,-20)}),cottage([-1274,-991],{wall:0x8d6a58,roof:0x5b4640,face:P(50,-20)}),cottage([-1230,-1043],{floors:2,wall:0xb9a58e,roof:0x4f4642,face:P(50,-20)}),
 cottage([-1208,-960],{wall:0x8d6a58,roof:0x5b4640,face:P(100,-20)}),cottage([-1220,-928],{wall:0xb5ab98,roof:0x6d6a66,face:P(100,-20)}),
 cottage([-1449,-985],{wall:0x9a9588,roof:0x5f5a54,front:'d',end:'w',face:P(0,-20)})
],
hide:[[-1198,-703],[-1177,-728],[-1187,-632],[-1047,-736],[-1030,-728],[-1041,-852]],
props:[
 // Ground, kerbs and planting in chunks along the street.
 ...[[6,60],[60,112],[112,160],[160,216],[216,280],[280,345],[345,400],[400,455],[455,530]].map(([a,b])=>near((a+b)/2,0,t=>{
  const leafy=(s,d)=>s>222&&s<246&&d<11?leaf:s>246&&s<312&&d>9?soil:s>100&&s<152&&d>6?worn:s>355&&s<442&&d>6?worn:turf
  strip(t,1,a,b,b<=112?12:b<=160?15.5:b<=280?16:14,leafy)
  kerbs(t,1,a,b,leftKerb)
  for(const [s,d,h,r] of nearby(bare,a,b))if(!t.detail||abs(d)<10.6)d>-12.2&&d<10.6&&(h>10||s>378&&s<390)&&!(d<-8&&s<340)?tree(t,at(s,d),{h,r,mistletoe:h>12&&s>200}):lite(t,at(s,d),h,r)
  for(const [s,d,h] of nearby(birches,a,b))s>140&&s<200?birch(t,at(s,d),h,h*.17):lite(t,at(s,d),h,h*.17,{white:true,twigs:0x6f625a})
 })),
 ...[[17,65],[65,112]].map(([a,b])=>near((a+b)/2,-1,t=>{strip(t,-1,a,b,10,()=>turf);kerbs(t,-1,a,b,plain);weeds(t,[Rt(a,6.5),Rt(b,6.5)],{w:5,h:.3,color:0x827a55,green:.45,step:1})})),
 near(125,-2,t=>{strip(t,-1,112,144,20,(s,d)=>d<7?turf:straw);kerbs(t,-1,112,144,plain)}),
 near(203,-2,t=>{strip(t,-1,190.3,203,20,(s,d)=>d<15?worn:turf);strip(t,-1,203,222,20,()=>turf)
  // Whitewashed stones with red corners round the shrine plot and the yard gate.
  const l=[0,.15,.4,.7,1.05].map(q=>3.55+4*q),g=gapsR[0]
  kerb(t,[[190.6,-3.75],[197,-3.6]],i=>i?painted(i):red(i),.24,-.2);kerb(t,[[197,-3.6],...l.map(d=>[mouth(g,d)[0],-d]),[203,-19.5]],red,.26,-.2)
  kerb(t,[[222,-3.55],...l.map(d=>[mouth(g,d)[1],-d]),[210.4,-18.8]],red,.26,.2)
  kerb(t,[[190.5,-3.9],[190.2,-10.5],[189.6,-17]],i=>i<1?red(i):0xc4c1b5,.25,.24);kerb(t,[[189.6,-16.6],[176.5,-15.6]],()=>0xc0bdb1,.22,.22);kerb(t,[[174.4,-15],[146,-14.4]],i=>rnd(i,2)>.2?0xb9b6aa:0x8b887d,.2,.22)
 }),
 ...[[222,280],[280,356]].map(([a,b])=>near((a+b)/2,-2,t=>{strip(t,-1,a,b,a<280?6.6:13,a<280?()=>soil:(s,d)=>d<6?turf:worn);kerbs(t,-1,a,b,rightKerb)})),
 near(371,-2,t=>{strip(t,-1,356,386,20,()=>turf);kerbs(t,-1,356,386,plain)}),
 near(430,-2,t=>{strip(t,-1,386,500,7.6,(s,d)=>s>429&&s<435&&d>4?soil:turf);kerbs(t,-1,386,500,plain)
  // Paved driveways: brown gate, rusty gate, stone gate.
  patch(t,400.3,407.2,-3.4,-7.7,.33,0x97948b);patch(t,447,453.4,-3.4,-7.6,.33,0x7f7c74);patch(t,429.5,434.5,-3.6,-7.6,.315,0x77705f,{alt:0x8a8576,mix:.4})
  lay(t,R,424,447,-7.9,-24,.1,0x7a7654,{alt:0x7a7350,step:4});lay(t,R,386.5,424,-8.2,-21,.09,0x72774e,{step:4})}),
 // One worn surface over the two mapped layers east of s=215.
 ...[[214,310],[310,405],[405,500]].map(([a,b])=>near((a+b)/2,.2,t=>lay(t,R,a,b,-3.57,3.57,.27,0x6f706e,{tag:.51,n:3,step:3.5,vary:.05}))),
 // Carriageway: repairs, puddles and worn patches, 240-265 s.
 ...[[20,150],[150,290],[290,430],[430,500]].map(([a,b])=>near((a+b)/2,.5,t=>{
  for(let i=0;i<(b-a)/5.5;i++){const s=a+(b-a)*rnd(i,a),d=(rnd(i,a+1)-.5)*5.6,q=rnd(i,a+2);if(s>186&&s<197)continue;blot(t,R(s,d),A,.5+1.1*q,.2+.4*q,(s>213?.279:.158)+.0003*i,q<.25?0x7e8285:q<.6?0x656564:0x757470)}
 })),
 // Shop forecourt and zebra, 244-247 s.
 near(168,-9,t=>{
  patch(t,143.5,190.4,-3.3,-15.2,.142,0x6b6b68,{tag:.51,step:3});patch(t,203,210.4,-3.3,-21,.145,0x6e6e6b,{tag:.51,step:3,n:5});lay(t,R,146,190,-15,-21,.12,0x6f7049,{alt:0x6a634b,mix:.35,step:3})
  for(const [s,d,a] of [[150,-7,1.7],[158,-10,1.2],[166,-6.5,2],[173,-11,1.3],[181,-8,1.8],[207,-9,1.3]])puddle(t,R(s,d),A,a,a*.45,.155)
  for(let i=0;i<8;i++){const d=-3.1+i*.85;patch(t,191,194.6,d,d+.45,.172,0xb9b7ae,{n:1,step:1.8,vary:.3})}
  // Red and white humps of the gate lane.
  for(let i=0;i<7;i++)patch(t,203.2+i*.95,203.9+i*.95,-5.2,-7.6,.172,i%2?0xa9624f:0xb9b7ae,{n:1})
  if(!t.detail){box(t,R(183.5,-17.6),A,9,.5,-.1,.3,0x3f3b36);}
 }),
 near(171,-21,gatehouse),near(178.5,-29,t=>{lamp(t,178,-28,{h:10.8,color:0x4c4943,arm:[.9,.4]});lamp(t,203.5,-19,{h:9.5,color:0x57534c,arm:neg(A)})
  if(t.detail)return;const a=P(178,-28),b=R(203.5,-19),c=R(252,-9.5);wires(t,[a,b],{h:9,count:1});wires(t,[b,c],{h:8.6,count:1})}),
 near(203,-15,t=>{shrine(t,R(203.2,-15.4))
  for(const [s,d,h,r] of [[199.6,-17.6,4.3,2.1],[201.8,-19.2,4.8,2.2],[197.6,-19.2,4,1.9]])spruce(t,R(s,d),h,r,0x3f5238,.1)
  for(const [s,d,h,r] of [[193.3,-7.4,1.5,.95],[198.3,-10.6,1,.5],[199.7,-11.6,1.1,.55],[200.6,-9.4,1,.5],[201.5,-7.5,1,.6]])thuja(t,R(s,d),h,r,0x40573a)
  shrub(t,R(196.6,-16.2),3.4,2);shrub(t,R(195,-6.2),.9,1);shrub(t,R(191.8,-12),.8,1.2,0x4f4a36);shrub(t,R(195.3,-19),1.2,.7)
  for(const [s,d] of [[194.3,-5.6],[199.6,-5.4],[213,-9.5],[214,-6]])bollard(t,s,d)
  if(!t.detail){
   // Crossing sign and a wire arch by the plot corner.
   const o=R(196.8,-5.6),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+2.3,o[1]],.05,0xc3c3bd,6);const w=wall(t,[o[0]+N[0]*.45,o[1]+N[1]*.45],[o[0]-N[0]*.45,o[1]-N[1]*.45],y);w.slab(0,.9,2.2,3.1,.05,.13,0x39456a);t.tri(w.pt(.16,2.33,.14),w.pt(.74,2.33,.14),w.pt(.45,2.95,.14),0x8f8a66)
   const a=R(201.3,-5.8),z=t.ground(...a);for(let i=0;i<8;i++){const f=i=>{const k=PI*i/8;return [a[0]+A[0]*.55*cos(k),z+.9+1.5*sin(k),a[1]+A[1]*.55*cos(k)]};tube(t,f(i),f(i+1),.04,0x9a9c98,4)}
   for(const s of [-.55,.55])tube(t,[a[0]+A[0]*s,z,a[1]+A[1]*s],[a[0]+A[0]*s,z+.9,a[1]+A[1]*s],.04,0x9a9c98,4)
   const k=R(213.9,-11.2),h=t.ground(...k);tube(t,[k[0],h,k[1]],[k[0],h+2.9,k[1]],.04,0x35322f,5);box(t,k,A,.08,.5,2.3,2.9,0x3d3532)}
 }),
 near(206,-36,hall),near(245,-7,yardWall),near(211,-20,yardGate),
 near(128,7,yard),
 near(120,8,t=>{pine(t,R(111,8.2),12);pine(t,R(116.5,9.2),12.5);pine(t,R(121.5,8.3),12.5,true);power(t,R(143.2,5.3),{h:8.6});shrub(t,R(147.5,7.6),1.6,1.3);shrub(t,R(126,12),2.4,1.8);shrub(t,R(140,12),2.2,1.7)}),
 // Field: rough grass, spoil heap with brush, worn path, 229-239 s.
 near(60,-50,t=>{
  if(!t.detail){const v=(s,d)=>{const q=P(s,-d);return [q[0],t.ground(...q)+.09,q[1]]}
   for(let d=4;d<106;d+=5)for(let i=0;i<20;i++){const l=e=>e<9?17:5.5+.523*e,a=e=>l(e)+(111.5-l(e))*i/20,b=e=>l(e)+(111.5-l(e))*(i+1)/20,D=min(106,d+5);t.quad(v(a(d),d),v(b(d),d),v(b(D),D),v(a(D),D),tint(rnd(i,d)>.45?straw:turf,i*3,d),2.25,.94+.12*rnd(i,d+1))}
   for(let d=10;d<100;d+=4){const a=60+.28*d+2*sin(d*.1),b=60+.28*(d+4)+2*sin((d+4)*.1),v2=(s,e)=>{const q=P(s,-e);return [q[0],t.ground(...q)+.12,q[1]]};t.quad(v2(a-.5,d),v2(a+.5,d),v2(b+.5,d+4),v2(b-.5,d+4),0x62584a,2.25)}
   const o=P(27,-13.5);for(const [s,d,r,h] of [[0,0,2.2,.9],[1.9,-.8,1.5,.7],[-2,.7,1.4,.5]]){const c=[o[0]+A[0]*s+N[0]*d,o[1]+A[1]*s+N[1]*d],y=t.ground(...c);for(let i=0;i<9;i++){const q=k=>[c[0]+r*cos(k*PI/4.5)*(.8+.4*rnd(k%9,s)),y,c[1]+r*sin(k*PI/4.5)*(.8+.4*rnd(k%9,s))];t.tri(q(i),q(i+1),[c[0],y+h,c[1]],0x40382e,2.25,.8+.3*rnd(i,d))}}}
  if(!t.detail)for(const [s,d,h,r] of [[25,-12,1.4,1.5],[29.5,-14,1.6,1.7],[22,-11,1.2,1.1],[18.5,-8.5,1.1,1],[36,-26,1.3,1.4],[52,-56,2,2],[57,-61,1.8,1.9],[104,-97,2.6,3],[108,-90,2.4,2.6],[113,-97,2.8,3]])shrub(t,P(s,d),h,r)
  if(t.detail)for(let i=0;i<150;i++){const d=10+34*rnd(i,1)**1.5,s=12+.53*d+rnd(i,2)*(100-.53*d);grassTuft(t,P(s,-d),.3+.3*rnd(i,3),.3,rnd(i,4)>.4?0x8a8058:0x6b7042,5)}
 }),
 // Rounded corners of the junction, 229-232 s.
 near(12,-5,t=>{kerb(t,[[17,-3.55],[13.2,-3.95],[11,-5.3],[10.3,-7.6],[10.9,-11.2],[16,-21],[26.1,-40.4]],i=>plain(i),.25,-.2);kerb(t,[[6,3.55],[3.9,4.2],[2.4,5.6],[1,7.8]],i=>plain(i),.25,.2)
  if(t.detail)return
  const fill=(l,k)=>{const q=(a,o=0)=>{const g=R(a[0]+o,a[1]);return [g[0],t.ground(...g)+.137,g[1]]};for(let i=1;i<l.length;i++)for(let j=0;j<3;j++)t.quad(q(l[i-1],k*j),q(l[i],k*j),q(l[i],k*(j+1)),q(l[i-1],k*(j+1)),0x696968,.51,1)}
  fill([[17,-3.3],[13.2,-3.9],[11,-5.3],[10.3,-7.6],[10.9,-11.2],[16,-21],[26.1,-40.4]],-1.6);fill([[6,3.3],[3.9,4.1],[2.4,5.6],[1,7.8]],-.9)
  const v=(s,d)=>{const q=R(s,d);return [q[0],t.ground(...q)+.19,q[1]]},c=v(17,-9.5),e=[[17,-3.6],[13.2,-4],[11,-5.4],[10.4,-7.6],[10.7,-9.5]];for(let i=1;i<5;i++)t.tri(c,v(...e[i-1]),v(...e[i]),turf[i%4],2.25)
  lay(t,Lf,4,80,12,40,.08,0x72774e,{alt:0x807f5a,step:5,n:6})}),
 // Villa: scalloped wall, tall thuja screen, clipped row inside, 229-240 s.
 near(112,-45,t=>{scallop(t,[112.5,-20.5],[112.5,-106]);if(t.detail)return;const o=R(117.2,-13.9);box(t,o,N,.7,.5,0,1.6,0xa9a69c)}),
 near(117,-14,t=>{if(t.detail)return;patch(t,118,144,-3.4,-6.2,.15,0x8d8a82);for(let i=0;i<13;i++){const d=-7.6-i*1.02-(i>6?.9:0);column(t,P(116+.5*(i%2)+(i<3?1.5:0),d),(i<3?6.2:7.6)+1.5*rnd(i,1),.74,0x33472f,42)}
  for(let i=0;i<5;i++)column(t,P(122+i*2.4,-8-.2*i),7+1.4*rnd(i,3),.78,0x33472f,42)}),
 near(115,-46,t=>{for(let i=0;i<19;i++)column(t,P(115+.3*(i%3),-29.5-i*1.95),4.1+.9*rnd(i,5),.6,0x35482f,24);tree(t,P(103.5,-21.5),{h:11.5,r:4.6})
  // Brown leaves that the oak keeps through the winter.
  const o=P(103.5,-21.5),y=t.ground(...o);if(!t.detail)for(let i=0;i<170;i++){const k=i,a=6.28*rnd(k,1),r=4.2*sqrt(rnd(k,2)),h=2.1+2.7*rnd(k,3),c=[o[0]+r*cos(a),y+h,o[1]+r*sin(a)],q=(u,v,w)=>[c[0]+u*.22,c[1]+v*.22,c[2]+w*.22];t.tri(q(rnd(k,4)-.5,-.5,rnd(k,5)-.5),q(rnd(k,6)-.5,.5,rnd(k,7)-.5),q(rnd(k,8),0,rnd(k,9)-1),rnd(k,10)>.5?0x7a5335:0x694a33,1,.8+.3*rnd(k,11))}
  if(!t.detail)spruce(t,P(147,-52),11,2.3)}),
 near(109,-94,t=>{pylon(t,P(109,-94),[.39,.92])
  if(t.detail)return
  const a=P(109,-94),b=[a[0]+.92*420,a[1]-.39*420],y=t.ground(...a),z=t.ground(...b)
  for(const [k,r] of [[.64,3.9],[.735,5.7],[.84,3.4]])for(const s of [-1,1]){const p=(o,y)=>[o[0]+.39*r*s,y+33*k-1.3,o[1]+.92*r*s],A1=p(a,y),B1=p(b,z),f=q=>A1.map((v,j)=>v+(B1[j]-v)*q-(j===1?36*q*(1-q):0));for(let i=0;i<10;i++)tube(t,f(i/10),f((i+1)/10),.03,0x4a4d4e,3)}}),
 {at:[-946.6,-1115],draw(t){pylon(t,[-946.6,-1115],[.39,.92],33,false)}},
 // Conifers and birches in front of the red-roofed block, 228-234 s.
 {at:beside(45,10),draw(t){if(t.detail)return;for(const [u,n,h] of evergreens)u%4<2?spruce(t,beside(u,n),h,h*.19,0x38492f):column(t,beside(u,n),h*.8,1.8,0x3b4a33,60)
  for(const [u,n,h] of [[3,13,15],[24,14,16],[46,13,16],[66,15,15]])lite(t,beside(u,n),h,h*.18,{white:true,twigs:0x6f625a});lite(t,beside(11,15),14,3.4)
  for(const [u,n] of [[40,10],[50,8],[58,12],[70,10]])shrub(t,beside(u,n),2.4,2.2)}},
 // Lamp posts, painted blue and yellow on the left verge, and the overhead line.
 near(240,4,t=>{const l=[168,211,253,306];l.forEach((s,i)=>lamp(t,s,4.7,{paint:true}));wires(t,[R(143.2,5.3),...l.map(s=>R(s,4.7))],{h:8.1,count:3,gap:.28})
  for(const [s,d] of [[72,5.5],[180,5.3],[303.4,5.3],[425,5.6],[462,5.6]])grit(t,s,d)
  if(!t.detail){sign(t,R(296,9),neg(A),{h:2.2,size:.5,color:0xb9b7ae});const o=R(331,8.6);box(t,o,A,3.4,2.2,-.3,.5,0x6a675d,0x5f6a40)}}),
 near(400,5,t=>{const l=[455,488,520];for(const s of l)lamp(t,s,5.6,{h:7.6,color:0x8d897e});wires(t,l.map(s=>R(s,5.6)),{h:7.2,count:2})}),
 // Lamp poles behind the painted wall.
 near(262,-9,t=>{for(const s of [228,256,284])lamp(t,s,-9.2,{h:9.2,color:s<250?0x4f4b44:0x77736a});wires(t,[228,256,284].map(s=>R(s,-9.2)),{h:8.5,count:2});wires(t,[R(284,-9.2),R(382.4,-9.4)],{h:8.2,count:2,sag:1.4})}),
 // Undergrowth on the left, 249-257 s.
 near(262,13,t=>{const c=0x625a51
  tangle(t,[P(226,13),P(233,11),P(241,10),P(249,12)],2.5,4,0x665850);tangle(t,[P(247,16),P(268,16),P(286,16.5),P(308,16.5)],2.6,4.5,c)
  if(!t.detail)for(const [s,d,h,r] of [[236,8.4,1.5,1.4],[244,8.5,1.9,1.9],[258,13.4,1.5,1.5],[277,14,1.6,1.6],[297,14.3,1.4,1.5],[302,20,2.6,2.3]])shrub(t,P(s,d),h,r,c)
  weeds(t,[P(224,9),P(250,11)],{w:5,h:.5,color:0x8a7753,green:.1,step:1.2})}),
 // Worn footpath and hedges before the long and stepped blocks, 255-258 s.
 near(360,12,t=>{lay(t,Lf,326,442,9.8,11.2,.155,0x6a6254,{rag:[.5,.5],alt:0x7a7264})
  tangle(t,[P(327,14.5),P(336,15),P(346,16.2),P(353,15.4)],2.5,3,0x64544b);if(!t.detail)for(const [s,d,h,r] of [[331,13,2.6,1.9],[341,14,2.6,1.9],[350,14.2,2.2,1.7]])shrub(t,P(s,d),h,r,0x5a433a)
  tangle(t,[P(357,14.4),P(372,14.9)],1.6,1.4,0x655047);tangle(t,[P(390,14),P(412,15.5)],1.5,1.4,0x62564b)
  spruce(t,P(382,10.5),12.5,3,0x3f4a33,1.2);thuja(t,P(427.5,8.6),8,1.9,0x46503a);for(const s of [371,373])box(t,P(s,15.2),A,1.2,1,0,t.detail?0:1.2,0x35593f)
  lay(t,R,349.5,350.9,-3.8,-16,[.325,.16],0x77705f,{step:1.4,rag:[.3,.3]})}),
 // Thicket, 253-257 s, and the bank under the old trees, 258 s.
 near(312,-9,t=>{tangle(t,[R(278,-8.4),R(300,-9),R(322,-9.2),R(341,-10.5)],3.5,4.6,0x5f574e)
  if(!t.detail)for(let i=0;i<9;i++){const s=279+i*6.6;shrub(t,R(s,-7.6-2*rnd(i,1)),2.6+1.2*rnd(i,2),2,i%3?0x51473e:0x5f5140)}
  weeds(t,[R(277,-5.4),R(343,-5.4)],{w:2.2,h:.6,color:0x8a7c58,green:.25,step:.8});if(!t.detail)for(const [s,d] of [[340,-12],[344,-13.5],[352,-14.5],[356,-16]])shrub(t,R(s,d),2.3,2,0x564a40)}),
 // Green across the side road: clipped path edge, shrubs and railings of the stone house, 259 s.
 near(374,-18,t=>{
  fence(t,[P(371.2,-25),P(372.3,-48)],{h:1.2,color:0x3a3a38});fence(t,[P(371.2,-25),P(386.5,-24)],{h:1.2,color:0x3a3a38})
  for(const [s,d,h,r] of [[374,-24,1.3,1.3],[377.5,-23.4,1.5,1.5],[381,-23,1.4,1.5],[384.6,-22.3,1.5,1.5],[385.4,-19.5,1.3,1.1],[372,-29,1.2,1.1],[372.8,-35,1.2,1.1]])shrub(t,P(s,d),h,r,0x4a4a3c)
  kerb(t,[[366.5,-7.6],[368.7,-22],[371,-44]],()=>0x77746b,.22,.2)
  power(t,R(382.4,-9.4),{h:9,strut:[A[0]*-2.6,A[1]*-2.6]});const a=R(382.4,-9.4),b=P(367.3,-25.5);pole(t,b,{h:8.6,color:0x6b665c});wires(t,[a,b,P(372,-60)],{h:8.3,count:3,gap:.35})
  power(t,P(408,-60),{h:11});if(!t.detail)spruce(t,P(398,-62),11,2.6)}),
 placed([-1047,-736],[[-1044.7,-727.1],[-1037.9,-738.3],[-1049,-744.5],[-1055.8,-732.9]],greenHouse),
 placed([-1030,-728],[[-1026.8,-715.4],[-1020.8,-725.1],[-1026,-728.2],[-1024,-731.3],[-1032.8,-736.8],[-1039.1,-726.7],[-1035.1,-724.3],[-1036.7,-721.6]],slateHouse),
 placed([-1041,-852],[[-1030.8,-851.9],[-1042.3,-859.2],[-1048.2,-850.3],[-1036.7,-843]],(p,t)=>cottage([0,0],{roof:0x6d6a66}).draw(p,t)),
 near(402,-28,whiteHouse),near(405,-8,rendered),near(446,-8,brickFence),
 near(392,-24,t=>{for(let i=0;i<9;i++)column(t,P(390.6+.2*i,-19.5-i*1.35),3.3+.7*rnd(i,2),.55,0x35482f,24)}),
 // Power poles along the houses and the dark spruces behind the stone wall, 262-265 s.
 near(445,-7,t=>{const l=[382.4,410.5,436,463,497,526],q=l.map((s,i)=>R(s,i?-6.5:-9.4));q.slice(1).forEach(o=>power(t,o,{h:9,bar:N}));wires(t,q,{h:8.9,count:1});wires(t,q,{h:8.2,count:2,gap:.5})
  box(t,R(463,-6.25),A,.4,.2,1.6,2.3,t.detail?0x9a9c98:0xb9bbb6)
  weeds(t,[R(425,-6.2),R(412,-6.3)],{w:1,h:.3});weeds(t,[R(425.5,-5.4),R(426.5,-12)],{w:3.4,h:1.2,color:0x8a7656,green:.1,step:.14});for(const [s,d,h] of [[441,-9.4,2.9],[417,-10,1.8]])shrub(t,R(s,d),h,1.5,0x6b5040)}),
 near(470,-14,t=>{for(const [s,d,h] of [[454,-13.5,12.5],[463.5,-13,13.5],[486,-11,9.5],[494,-11.5,10],[503,-11,9.6],[512,-11.5,10],[521,-11,9]])if(!t.detail)spruce(t,P(s,d),h,h*(s<470?.27:.24),s<470?0x4c6460:0x34483a,.7)
  tangle(t,[P(433,-10.2),P(443,-10.6)],3.2,2,0x6b574a)
  for(const [s,d,h] of [[446,-15.5,5.5],[449,-16,5.8],[452.5,-17,6],[444,-18,7.5]])column(t,P(s,d),h,.8,0x33472f,44)})
],
trees:[]}
