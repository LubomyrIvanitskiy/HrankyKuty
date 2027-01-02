// Fourth drive, 102-192 s: from the junction by the cream chapel south past the red shopping
// centre, its playground and car park, then along the avenue of trees to the training buildings.
// A is the first street (126-144 s), B the avenue (145-192 s); s runs along the drive, o to its right.
// The shopping centre is newer than the map. Its front was fitted from bearings and heights at
// 107, 112, 128 and 134 s: a line parallel to the mapped store, about 32-39 m from street A and
// 83 m long. Its depth, rear and roof, and the exact place of swings and slides, are estimates.
// The clock of the marks is off at 150-158 s; the car stood before the crossing then (fitted to the
// white kiosk and the tall block). Tree positions are good to some 3 m. Sides never filmed
// continue the visible pattern. Adverts are plain panels in their colours.
import {own,box,tube,tree,birch,spruce,thuja,willow,shrub,hedge,fence,pole,wires,sign,verge,grassTuft,shade} from '../props.js?v=sv28'
import {track,ribbon,kerb,patch,grass} from './s02.js?v=sv28'
const {hypot,min,max,cos,sin,PI,abs,round,ceil}=Math
const lineA=[[-1461,-258],[-1467,-271],[-1498,-327],[-1522,-365]],lineB=[[-1522,-365],[-1480,-414],[-1466.5,-431],[-1412,-498],[-1310,-618]]
// Straight frames for placing things, and tracks for strips along the kerbs.
const A=(s,o=0)=>[-1461-.474*s-.88*o,-258-.88*s+.474*o]
const TB=track(lineB),TA=track(lineA),B=(s,o=0)=>TB.at(s,o),dirB=s=>TB.dir(s)
const red=0x50292b,black=0x3a3b3e,white=0xdcdad2
const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q)}

// ---------- walls ----------
// a left and b right corner as seen from outside, heights above y.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]],lit=.85+.1*abs(u[0])-.04*n[1]
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z*lit)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {W,pt,face,slab}
}
const glass=[0x47535b,0x56646b,0x3d4a52,0x6a7272]
// Window: dark patch for the distance, frame, panes and sill near by.
function win(t,w,s,h,H,half,{parts=2,frame=0xe2e0d8,bars=false}={}){
 if(!t.detail){w.face(s-half,s+half,h,H,.05,frame);w.face(s-half+.08,s+half-.08,h+.08,H-.08,.06,0x4b565c);return}
 const q=(2*half-.08)/parts
 for(let i=0;i<parts;i++)w.face(s-half+.08+i*q,s-half+(i+1)*q,h+.08,H-.08,.075,glass[(i+round(s*3+h))%4])
 for(let i=1;i<parts;i++)w.face(s-half+i*q,s-half+i*q+.08,h,H,.085,frame)
 if(parts>1)w.face(s-half+.04,s+half-.04,H-(H-h)*.3,H-(H-h)*.3+.07,.085,frame)
 w.slab(s-half-.08,s+half+.08,h-.09,h-.01,0,.13,0xb9b6ac)
 if(bars)for(let g=s-half+.15;g<s+half;g+=.2)w.face(g,g+.025,h,H,.1,0xd8d6ce)
}
const levels=(p,t)=>{const g=p.map(q=>t.ground(...q)),y=max(...g);return [y,min(...g)-y-.8]}
// Walls of a ring; the left end of edge i from outside is the next corner.
const ring=(p,t,y)=>p.map((q,i)=>wall(t,p[(i+1)%p.length],q,y))
const flat=(p,t,y,h,c,tag=2)=>t.detail||t.fill(p,(a,b,d)=>t.tri([a[0],y+h,a[1]],[b[0],y+h,b[1]],[d[0],y+h,d[1]],c,tag))
const towards=(ws,x,z)=>ws.reduce((m,w)=>{const a=w.pt(w.W/2,0,0),b=w.pt(w.W/2,0,1),k=(b[0]-a[0])*x+(b[2]-a[2])*z+(w.W>5?0:-9);return k>m[1]?[w,k]:m},[null,-99])[0]
// Hipped roof over four corners.
function hip(t,p,y,h,top,over,c,gable=false,turn){
 if(t.detail)return
 const m=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/4,0)),e=p.map(q=>{const l=hypot(q[0]-m[0],q[1]-m[1]);return [q[0]+(q[0]-m[0])/l*over,q[1]+(q[1]-m[1])/l*over]})
 const L=i=>hypot(e[(i+1)%4][0]-e[i][0],e[(i+1)%4][1]-e[i][1]),s=turn??(L(0)<L(1)?0:1),g=i=>e[(i+s)%4],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 const k=gable?0:min(.42,L(s)/L(s+1)*.5),M=mid(g(0),g(1)),N=mid(g(2),g(3)),r=q=>[M[0]+(N[0]-M[0])*q,y+top,M[1]+(N[1]-M[1])*q],v=q=>[q[0],y+h,q[1]],P=r(k),Q=r(1-k)
 t.quad(v(g(1)),v(g(2)),Q,P,c,2,.95);t.quad(v(g(3)),v(g(0)),P,Q,c,2,.84)
 const end=gable||c;t.tri(v(g(0)),v(g(1)),P,end,gable?1:2,.9);t.tri(v(g(2)),v(g(3)),Q,end,gable?1:2,.88)
 for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];t.quad([a[0],y+h-.2,a[1]],[b[0],y+h-.2,b[1]],v(b),v(a),shade(c,.75),1,.9)}
}

// ---------- shopping centre, 102-134 s ----------
const M0=[-1535,-329],mu=[.39,.921],mi=[-.921,.39] // south end of the front, along it, into the building
const M=(s,i)=>[M0[0]+mu[0]*s+mi[0]*i,M0[1]+mu[1]*s+mi[1]*i]
const ML=83,MD=34
function mall(t){
 const c=[M(0,0),M(ML,0),M(ML,MD),M(0,MD)],[y,low]=levels([...c,M(ML/2,0)],t),H=6.6,f=wall(t,c[0],c[1],y),n=wall(t,c[1],c[2],y),b=wall(t,c[2],c[3],y),e=wall(t,c[3],c[0],y)
 const v=(p,h)=>[p[0],y+h,p[1]]
 if(!t.detail){
  for(let i=0;i<6;i++)t.quad(v(M(ML*i/6,0),H-.35),v(M(ML*(i+1)/6,0),H-.35),v(M(ML*(i+1)/6,MD),H-.35),v(M(ML*i/6,MD),H-.35),0x55575a,2)
  f.face(0,71,low,H,0,red);f.face(71,ML,low,H,0,black);f.slab(-.1,ML+.1,H-.12,H+.03,-.1,.1,0x2f2c2e)
  n.face(0,n.W,low,H,0,black);b.face(0,b.W,low,H,0,0x75777a);e.face(0,e.W,low,H,0,0x85898c)
  // Shop fronts under the red band: glass, white screens, dark porches.
  f.face(12.5,68.5,low,3.5,.03,0x35363a)
  for(const [l,r,c] of [[13,33,0x3d474c],[34,40,0xcfd2d0],[42.5,47.5,0xcfd2d0],[48,52,0x4a4a46],[53,57.5,0x30333c],[58.5,61.5,0x26282b],[63.5,68.3,0x5a564b]])f.face(l,r,.15,3.2,.06,c)
  // The grey pylon wall with a bright mark and the advert panels, no lettering.
  f.slab(0,7,low,H+.1,0,.25,0x84878a);f.face(1,2.3,3.9,5.3,.27,0xb5503f);f.face(2.6,6,4.3,5.2,.27,0xe3e3df)
  f.slab(14.5,18.3,3.6,6.1,.02,.16,0x2f3033);f.face(16.3,17.7,4.7,5.8,.18,0xbd5a48)
  f.slab(48,51.6,3.5,6.2,.02,.14,0xc99a97)
  f.slab(53.3,58,3.15,3.85,.05,.3,0x3c4f86);f.face(53.6,56.3,3.3,3.75,.32,0xdfe8e4);f.slab(52.1,52.8,3.2,3.9,.05,.2,0x3aa061)
  f.slab(63.4,68.4,3.2,3.8,.05,.25,0x7f8385);f.slab(63.2,68.4,2.5,3.1,.05,.9,0x2b2c2e)
  // Red canopy on posts before the supermarket with its lit glass front.
  f.slab(67.5,ML+.3,3.75,4.15,0,3.3,0x7a2f31);f.slab(68.5,ML,4.15,4.25,0,3,0xb0aaa4)
  for(const s of [67.9,72.6,77.4,82.6])tube(t,f.pt(s,low,3),f.pt(s,3.8,3),.09,0x4a4547,5)
  f.face(72.2,ML-.5,.05,3.3,.04,0x4c4f4a)
  for(const [l,r,c] of [[72.5,74.2,0xa99a5f],[74.4,76.2,0x777a66],[76.5,78,0xa8825d],[78.2,79.8,0x9c9a7c],[80,81.3,0xa5553f],[81.6,82.4,0x8f8c62]])f.face(l,r,.25,2.7,.07,c)
  // Sign board on the roof: dark blue oval in a red rim; a grey plant room behind it.
  const o=(m,k,d,c)=>{const q=[[-3.2,-.9],[-2.7,-1.15],[2.6,-.85],[3.2,-.3],[3.1,.7],[1.2,1.05],[-.6,.95],[-1.5,1.4],[-2.6,1.2],[-3.3,.5]].map(([a,b])=>f.pt(74+a*m-.05,H+1.75+b*k,d));for(let i=0;i<10;i++)t.tri(f.pt(74,H+1.75,d),q[i],q[(i+1)%10],c)}
  o(1,1,-.05,0xa9523f);o(.9,.78,0,0x2e3b63)
  for(const s of [72,76])tube(t,f.pt(s,H-.3,-.1),f.pt(s,H+1.2,-.1),.05,0x555555,4)
  box({...t,ground:()=>y+H-.35},M(76,9),mu,14,8,0,2,0x6c747b)
 }else{
  for(let s=3;s<ML;s+=4.05)if(s<12||s>19)f.face(s,s+.03,3.5,H-.15,.012,0x4a2225)
  for(let s=14;s<33;s+=2.1)f.face(s,s+.12,.15,3.2,.08,0x6a6e70)
  for(const [l,r] of [[34,40],[42.5,47.5]])for(let s=l+1;s<r;s+=1)f.face(s,s+.05,.15,3.2,.08,0x6f7577)
  for(const s of [49.3,50.7,55.2,60,64.6,66])f.face(s,s+.08,.1,2.5,.09,0x1f2022)
  for(const s of [72.4,74.3,76.35,78.1,79.9,81.45])f.face(s,s+.12,.05,3.2,.09,0x25272a)
  f.face(65,65.9,.3,2.3,.1,0xb7a26b)
 }
}

// ---------- playground between the street and the shopping centre, 126-134 s ----------
const yellow=0xb9a226,green=0x2f6b58,roofing=0x69747a
function tower(t,o,turn,h=1.5){
 if(!(t=own(t,'thing',o,{species:'playground',height:h+2.6})))return
 if(t.detail)return
 const u=[cos(turn),sin(turn)],w=[-u[1],u[0]],y=t.ground(...o),P=(a,b,k)=>[o[0]+u[0]*a+w[0]*b,y+k,o[1]+u[1]*a+w[1]*b]
 for(const a of [-.75,.75])for(const b of [-.75,.75])tube(t,P(a,b,-.1),P(a,b,h+1.5),.07,0x4b5356,5)
 box(t,o,u,1.6,1.6,h-.1,h,0x8a7350)
 for(const s of [-.78,.78])box(t,[o[0]+w[0]*s,o[1]+w[1]*s],u,1.5,.05,h+.05,h+.75,s>0?yellow:green)
 // Gabled roof with a yellow arch on both ends.
 for(const s of [-1,1])t.quad(P(-.95,s*1.05,h+1.35),P(.95,s*1.05,h+1.35),P(.95,0,h+2.35),P(-.95,0,h+2.35),roofing,1,s>0?1:.85)
 for(const a of [-.98,.98])for(const s of [-1,1]){tube(t,P(a,s*.95,h+1.2),P(a,s*.55,h+2.05),.08,yellow,5);tube(t,P(a,s*.55,h+2.05),P(a,0,h+2.55),.08,yellow,5)}
}
function playground(t){
 const mid=A(62,21.5),f={species:'playground',height:3}
 if(!t.detail){
  // Rubber floor and the worn lawn around.
  const T=track([A(33,21.5),A(94,21.5)]);ribbon(t,T,0,61,-6,6,(s,d)=>rnd(Math.floor(s/6),Math.floor(d/5))>.62?0x8a5f4a:0x6b6f4a,{h:.11})
 }
 const towers=[[57,20,.3,1.5],[61,22,.3,1.9],[67,21,.5,1.3],[76,20,.4,1.6],[80,23,.2,1.9],[87,21,.3,1.3]]
 for(const [s,o,a,h] of towers)tower(t,A(s,o),1.08+a,h)
 const slide=(a,b,h,c,r=0)=>{const q=own(t,'thing',b,{species:'slide',height:h+.3});if(!q||q.detail)return
  const g=q.ground(...a),e=q.ground(...b),v=(p,k,y)=>[p[0],y+k,p[1]],n=7,at=i=>{const k=i/n,w=r*sin(k*PI*2);const d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d);return [a[0]+d[0]*k-d[1]/l*w,(g+h)*(1-k)+(e+.3)*k+.25*sin(k*PI),a[1]+d[1]*k+d[0]/l*w]}
  for(let i=0;i<n;i++)if(r)tube(q,at(i),at(i+1),.42,c,7);else{const p=at(i),m=at(i+1),d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d),x=-d[1]/l*.28,z=d[0]/l*.28,S=(u,k,y)=>[u[0]+x*k,u[1]+y,u[2]+z*k]
   q.quad(S(p,-1,0),S(p,1,0),S(m,1,0),S(m,-1,0),c);for(const k of [-1,1])q.quad(S(p,k,0),S(m,k,0),S(m,k,.22),S(p,k,.22),c,1,.8)}}
 slide(A(63.2,20.6),A(67,17.4),1.9,0xb9814c,.6);slide(A(59,21.5),A(56.4,24.6),1.5,green);slide(A(78,19.6),A(75.5,16.9),1.6,yellow);slide(A(88,21.5),A(90.5,24),1.3,green);slide(A(48,22),A(50.5,18.6),1.5,0x8f9a98)
 // Arched climbing ladders.
 const arc=(a,b,h)=>{const q=own(t,'thing',[(a[0]+b[0])/2,(a[1]+b[1])/2],{species:'climber',height:h});if(!q||q.detail)return
  const d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d),g=q.ground(...a),P=(k,s)=>[a[0]+d[0]*(.5-.5*cos(k*PI))-d[1]/l*s,g+h*sin(k*PI)-.05,a[1]+d[1]*(.5-.5*cos(k*PI))+d[0]/l*s]
  for(let i=0;i<8;i++){for(const s of [-.4,.4])tube(q,P(i/8,s),P((i+1)/8,s),.05,yellow,4);tube(q,P((i+.5)/8,-.4),P((i+.5)/8,.4),.035,yellow,4)}}
 arc(A(52,18.5),A(56.2,20.5),2.2);arc(A(69,23),A(73,20),2.3);arc(A(45.5,23.5),A(49,25),2)
 // Swings: dark bent frames under a yellow beam.
 const swing=(o,turn,w=4)=>{const q=own(t,'thing',o,{species:'swing',height:2.5});if(!q||q.detail)return
  const u=[cos(turn),sin(turn)],y=q.ground(...o),P=(a,b,h)=>[o[0]+u[0]*a-u[1]*b,y+h,o[1]+u[1]*a+u[0]*b]
  tube(q,P(-w/2,0,2.35),P(w/2,0,2.35),.09,yellow,6)
  for(const s of [-1,1])for(const k of [-.7,.7])tube(q,P(s*w/2*1.06,k,0),P(s*w/2,k*.2,2.4),.05,0x3c4244,5)
  for(const a of [-.9,.9]){for(const k of [-.2,.2])tube(q,P(a+k,0,2.3),P(a+k,0,.5),.015,0x3c4244,3);box(q,[o[0]+u[0]*a,o[1]+u[1]*a],u,.45,.3,.46,.52,0x8a4a3c)}}
 swing(A(38,23),1.05);swing(A(92,18),1.1,3.4);swing(A(72,25.3),1.05)
 // Yellow sweep net of thujas all round, open at the gate by the chapel side.
 const row=(a,b)=>{const n=round(hypot(b[0]-a[0],b[1]-a[1])/1.25);for(let i=0;i<=n;i++){const k=i/n,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,off=abs((x+1498)*9+(z+327)*-85)/85.5;if(off<1.5)continue // the mapped path runs through
   const h=1.7+.7*rnd(x,z),r=.62+.14*rnd(z,x);bushy(t,[x,z],h,r)}}
 row(A(32,14.5),A(41,14.5));row(A(46,14.5),A(95,14.5));row(A(95,16),A(95,27));row(A(31,17),A(31,27))
 if(!t.detail)for(const s of [42.3,45])box(t,A(s,14.5),[.88,-.474],.9,.12,.25,1.3,0xa5622f)
}
// Small clipped thuja: a few slanted faces, since the hedge has about eighty of them.
function bushy(t,o,h,r){
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),p=(k,i,w)=>{const a=i*PI/3+k,q=r*w*(.85+.3*rnd(i%6+x,k));return [x+q*cos(a),y+h*k,z+q*sin(a)]}
 if(!t.detail){for(let i=0;i<6;i++){const c=shade(0x3b4a36,.72+.4*rnd(i,x));t.quad(p(-.03,i,.8),p(-.03,i+1,.8),p(.4,i+1,1),p(.4,i,1),c,1,.8);t.tri(p(.4,i,1),p(.4,i+1,1),[x,y+h,z],c)}return}
 for(let i=0;i<26;i++){const a=i*2.4,k=.08+.8*rnd(i,x),w=r*(k<.4?1:1-.9*(k-.4)),q=[x+w*cos(a),y+h*k,z+w*sin(a)],e=.09;t.tri([q[0]-e*sin(a),q[1],q[2]+e*cos(a)],[q[0]+e*sin(a),q[1],q[2]-e*cos(a)],[q[0]+.12*cos(a),q[1]+.34,q[2]+.12*sin(a)],shade(0x46573b,.7+.5*rnd(i,z)))}
}
// Slender lamp with two flat heads.
function twin(t,o,turn=1.05,h=7){
 if(!(t=own(t,'thing',o,{species:'pole',height:h})))return
 if(t.detail)return
 const y=t.ground(...o),u=[cos(turn),sin(turn)];tube(t,[o[0],y-.1,o[1]],[o[0],y+h,o[1]],.06,0xa9aaa6,6,.045)
 box(t,o,u,1.6,.06,h-.05,h+.02,0x7b7e7e);for(const s of [-.8,.8])box(t,[o[0]+u[0]*s,o[1]+u[1]*s],u,.5,.28,h-.06,h+.06,0x4c5051)
}
// Chapel of section s02: what stands on and around it, 108-127 s.
function chapel(t){
 const c=[-1482.3,-278],y=max(...[[-1477.95,-276.67],[-1481.53,-282.48],[-1486.7,-279.38],[-1483.12,-273.57]].map(q=>t.ground(...q)))
 if(!t.detail){
  // White drum, gilt onion and cross over the ridge.
  const R=[[3.95,.3],[4.5,.3],[4.52,.48],[4.7,.55],[4.95,.42],[5.2,.14],[5.4,.03]]
  for(let i=1;i<R.length;i++)tube(t,[c[0],y+R[i-1][0],c[1]],[c[0],y+R[i][0],c[1]],R[i-1][1],i===1?0xd6d3c8:0xb99a2e,9,R[i][1])
  tube(t,[c[0],y+5.35,c[1]],[c[0],y+6,c[1]],.02,0xb99a2e,4)
  const e=wall(t,[-1481.53,-282.48],[-1477.95,-276.67],y)
  // Door and a dark relief cross on the wall towards the street.
  e.slab(4.9,5.9,-.05,2.15,0,.07,0x7b6a5a);e.face(5.05,5.75,.1,2,.08,0x54493f)
 }
 for(const [x,z,h] of [[-1478.2,-279.3,3.4],[-1480.2,-282.6,3.6]])thuja(t,[x,z],h,.55,0x3d4c36)
 for(const [x,z,w] of [[-1482.6,-286,1.7],[-1484.6,-287.3,1.5],[-1480.8,-285.2,1.1]])juniper(t,[x,z],w)
}
function juniper(t,o,r){ // low spreading juniper
 if(!(t=own(t,'tree',o,{species:'bush',height:1.3,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),n=t.detail?170:150
 for(let i=0;i<n;i++){const a=i*2.4,d=r*Math.sqrt(rnd(i,x)),p=[x+d*.6*cos(a),y-.05+.5*rnd(i,z)*(1-d/r),z+d*.6*sin(a)],w=t.detail?.06:.17;t.tri([p[0]-w*sin(a),p[1],p[2]+w*cos(a)],[p[0]+w*sin(a),p[1],p[2]-w*cos(a)],[p[0]+.5*cos(a)+.3*(rnd(i,7)-.5),p[1]+.12+.3*rnd(i,3),p[2]+.5*sin(a)+.3*(rnd(i,8)-.5)],shade(0x46523d,.65+.5*rnd(i,5)))}
}

// ---------- street A ----------
const turf=grass(0x69724a,0x6a6050,.45),leafy=grass(0x666a45,0x645946,.9),paving=(s,d)=>shade(0x8b8579,.93+.12*rnd(round(s),round(d*2))),cobble=(s,d)=>shade(0x77736d,.92+.14*rnd(round(s*2),round(d))),sand=(s,d)=>shade(0xa29c8a,.9+.15*rnd(round(s),round(d*3)))
const tarmac=(s,d)=>shade(0x686765,.95+.08*rnd(round(s/3),round(d)))
const flatTag={h:.16,tag:.51}
function streetA(t){
 // Carriageway out to the kerbs, then from the film: broad paved corner up to the first cars,
 // parking bays behind a flush concrete strip, lawn before the hedge.
 for(const k of [-1,1])ribbon(t,TA,7,119,k<0?-3.5:2.6,k<0?-2.6:3.5,tarmac,{h:.135,tag:.51})
 ribbon(t,TA,15.5,38,3.5,8.6,paving,{h:.2,tag:.5});kerb(t,TA,15.5,38,3.5)
 ribbon(t,TA,38,117,3.4,3.9,0x918d84,{h:.18,tag:.5});ribbon(t,TA,38,117,3.9,9.6,cobble,flatTag)
 kerb(t,TA,38.5,96,9.7);ribbon(t,TA,38,96,9.8,13.8,turf);ribbon(t,TA,97,117,9.6,24,cobble,flatTag)
 kerb(t,TA,97,117,24.1);ribbon(t,TA,15.5,38,8.6,13.8,turf)
 // Side of the gate: footpath from the street to the shops.
 const g=track([A(40,8.5),A(43.6,14),A(43.6,30)]);ribbon(t,g,0,g.len,-1.1,1.1,paving,{h:.17,tag:.5})
 // Brick apron before the shopping centre and the lawn path by the chapel.
 const f=track([M(8,-2.6),M(82,-2.6)]);ribbon(t,f,0,f.len,-2.4,2.4,(s,d)=>shade(0x7e6a60,.93+.12*rnd(round(s),round(d))),{h:.17,tag:.5})
 const w=track([A(20,12),A(24,24),A(19,36)]);ribbon(t,w,0,w.len,-.9,.9,paving,{h:.15,tag:.5})
 // Far side: kerb, grass, leaves.
 kerb(t,TA,16,46,-3.5,{worn:.1});kerb(t,TA,50,112,-3.5,{worn:.15});ribbon(t,TA,16,112,-9,-3.6,leafy)
 // Zebra across the mouth of the street, 111-126 s.
 if(!t.detail)for(let i=0;i<7;i++){const p=(a,o)=>{const q=TA.at(a,o);return [q[0],t.ground(...q)+.215,q[1]]},o=-2.9+i*.9;t.quad(p(9.5,o),p(13,o),p(13,o+.45),p(9.5,o+.45),0xd6d4ca)}
}
function furnitureA(t){
 // Concrete posts with a light over the road.
 const P=[A(47.5,9.9),[-1491.5,-280.5],A(80,11),TA.at(114,5.2)],arm=[.88,-.474]
 P.forEach((o,i)=>pole(t,o,{h:8.6,color:0x6d6a62,arm:i===1?[.4,.9]:arm}))
 wires(t,[P[1],P[0],P[2],P[3],B(18,5.5)],{h:8.2,count:2,sag:.8})
 for(const [s,o] of [[39,29],[72,28],[90,27]])twin(t,A(s,o));twin(t,A(20,31));twin(t,A(112,25))
 sign(t,TA.at(113.2,4.9),[.45,.9],{shape:'triangle',h:2.5,size:.95})
 sign(t,A(112,24.8),[.88,-.474],{h:2.6,size:.65,color:0x2f5fae})
 sign(t,[-1472.2,-260.3],[.95,.3],{h:2.7,size:.8,color:0x5f8fae})
 // Big blue-grey spruce between the bays and the hedge, 113-132 s.
 spruce(t,A(60,11.8),13.5,4.3,0x4a5d55,1.5)
 for(const [s,o,h] of [[108,38,13],[104,29,15],[108,32,12],[112,29,14.5],[116,32,13],[119,28,15],[124,31,12],[104,41,14]])spruce(t,A(s,o),h,h*.19,0x33463a)
 // Litter urn by the corner.
 box(t,[-1475.2,-259.4],[.5,.9],.5,.5,0,.85,0x6b6258)
}
const yellowBin=(t,o,d)=>{if(!(t=own(t,'thing',o,{species:'bins',height:1})))return;if(t.detail)return;box(t,o,d,.9,.6,.1,.4,0xb8ac28);box(t,o,d,1.05,.74,.4,.7,0xc9bc2e);box(t,o,d,1.2,.86,.7,1,0xd6c936,0xdccf44)}

// ---------- avenue B ----------
const side=65 // the side street crosses here
function streetB(t){
 for(const k of [-1,1])ribbon(t,TB,6,330,k<0?-3.5:2.6,k<0?-2.6:3.5,tarmac,{h:.135,tag:.51})
 // Right: worn kerb, lawn with leaves, park path; the sandy island before the crossing.
 kerb(t,TB,9,57,3.5,{worn:.25});ribbon(t,TB,10,44,3.6,15,leafy);ribbon(t,TB,44,57,3.6,11.5,s=>sand(s,1),{h:.15})
 const c=track([B(57.3,3.5),B(59,5),B(60,8),B(60,12)]);kerb(t,c,0,c.len,0)
 // Yard by the kiosk.
 const e=track([B(69.5,16),B(70,8),B(71.5,4.6),B(74,3.5)]);kerb(t,e,0,e.len,0)
 ribbon(t,TB,70,78,3.6,8,paving,{h:.17,tag:.5});ribbon(t,TB,71,104,8,15,(s,d)=>shade(0x6a665f,.9+.16*rnd(round(s),round(d))),flatTag)
 ribbon(t,TB,79,104,3.5,8,(s,d)=>shade(0x68625a,.9+.16*rnd(round(s),round(d))),{h:.145,tag:.51})
 for(const [s,o,r] of [[78,7,2.4],[87,7.4,2.3],[92,8.2,2.1],[72.5,14,1.5]])patch(t,B(s,o),r,0x5f573f,{h:.19})
 kerb(t,TB,105,136,3.5,{worn:.2});ribbon(t,TB,105,136,3.6,14,leafy)
 kerb(t,TB,146,329,3.5,{worn:.3});ribbon(t,TB,146,329,3.6,10.5,leafy);ribbon(t,TB,150,329,10.5,12.7,(s,d)=>shade(0x79756c,.93+.1*rnd(round(s),round(d*2))),{h:.16,tag:.5})
 ribbon(t,TB,196,217,12.7,20,turf);ribbon(t,TB,218,262,12.7,22,leafy)
 // Forecourt and walk to the entrance of the yellow building.
 const w=track([B(239,12),B(239,25)]);ribbon(t,w,0,w.len,-3.5,3.5,paving,{h:.17,tag:.5})
 // Left: lawn to the mapped footpath, a paved lay-by with benches at 162 s.
 kerb(t,TB,9,58,-3.5,{worn:.2});ribbon(t,TB,10,58,-9,-3.6,leafy)
 kerb(t,TB,71,169,-3.5,{worn:.12});ribbon(t,TB,71,144,-17.4,-3.6,turf);ribbon(t,TB,144,157,-9.5,-3.7,tarmac,{h:.17,tag:.51});ribbon(t,TB,144,157,-17.4,-9.5,turf);ribbon(t,TB,157,169,-17.4,-3.6,turf)
 {const q=track([B(165,-3.7),B(160,-12),B(154,-18)]);ribbon(t,q,0,q.len,-1,1,paving,{h:.18,tag:.5})}
 kerb(t,TB,176,328,-3.5,{worn:.4});ribbon(t,TB,176,328,-17.4,-3.6,leafy)
 if(!t.detail)for(let i=0;i<7;i++){const p=(a,o)=>{const q=TB.at(a,o);return [q[0],t.ground(...q)+.215,q[1]]},o=-2.9+i*.9;t.quad(p(162,o),p(165.5,o),p(165.5,o+.45),p(162,o+.45),0xcfcdc3)}
}
// White kiosk with a green tiled roof: glazed side to the road, blank gable to the crossing.
function kiosk(p,t){
 const [y,low]=levels(p,t),H=2.7,ws=ring(p,t,y)
 if(!t.detail)for(const w of ws){w.face(0,w.W,low,H,0,0xd9d9d6);w.face(0,w.W,low,.12,.03,0x6d6b66);for(const s of [0,w.W])w.face(s?s-.13:0,s||.13,.1,H,.04,0x2f4a40)}
 const g=towards(ws,.77,.63),i=ws.indexOf(g)
 hip(t,p,y,H-.05,4,.45,0x3f5d49,0xd9d9d6,(i+1)%2)
 if(!t.detail){g.face(.5,g.W-.5,.35,2.35,.05,0x2f4a40);for(const [l,r] of [[.65,1.9],[g.W-1.9,g.W-.65]])g.face(l,r,.65,2.2,.07,0x6d7a76);g.face(2.1,g.W-2.1,.1,2.2,.07,0xbfc2be)}
 else{for(const [l,r] of [[.65,1.9],[g.W-1.9,g.W-.65]])for(let s=l+.3;s<r;s+=.3)g.face(s,s+.03,.65,2.2,.08,0xd0d2ce);g.face(2.25,g.W-2.25,.9,2,.09,0x5c6866)}
 for(const w of ws)if(t.detail&&w!==g&&w.W>3)w.face(w.W-.9,w.W-.66,2.2,2.44,.03,0x3a3d3d)
}
function leanTo(t){ // grey metal cabinet at the kiosk's far end
 const o=B(84.8,16.3);if(!(t=own(t,'thing',o,{species:'kiosk',height:2})))return
 if(!t.detail)box(t,o,dirB(85),1.3,1.6,-.2,1.9,0x8f9497,0x7b7f82)
}
// Grey sheet-metal building, 150-158 s.
function metal(p,t){
 const [y,low]=levels(p,t),H=5.6,ws=ring(p,t,y),f=towards(ws,-.64,.77),e=towards(ws,.77,.64)
 if(!t.detail){for(const w of ws){w.face(0,w.W,low,H,0,0x666a73);w.face(0,w.W,low,.5,.04,0x77746e)}
  for(const s of [7,8.6])f.slab(s-.5,s+.5,3.6,4.3,0,.4,0xc4c5c2)
  e.slab(1,5,.3,3.6,0,.1,0x8c9090);for(const s of [1.6,3,4.4])e.face(s-.55,s+.55,1,3.2,.12,0x4c565c)
  e.slab(.6,5.4,-.5,.3,0,1.6,0x7b7872);e.slab(.5,5.5,3.7,3.9,0,1.8,0x595d64)}
 else for(const w of ws){for(let s=.8;s<w.W;s+=.8)w.face(s,s+.03,.5,H-.2,.015,0x555962)}
 hip(t,p,y,H,8.2,.4,0x565b62,0x6d717a)
}
// Ten-storey brick block: strips of windows over brown panels between white brick piers, 150-157 s.
function tall(p,t){
 const [y,low]=levels(p,t),H=31.6,brick=0xb4afa3
 for(const w of ring(p,t,y)){
  if(!t.detail){w.face(0,w.W,low,H,0,w.W<8?0xa9a498:brick);w.face(0,w.W,low,1.2,.05,0x8b867b);w.slab(-.05,w.W+.05,H-.2,H+.05,-.1,.12,0x77736b)}
  if(w.W<17){if(!t.detail&&w.W>12)for(let k=0;k<10;k++)w.face(w.W/2-.5,w.W/2+.5,2+k*3,3.5+k*3,.05,0x59636a);continue}
  const n=round(w.W/3.25)
  for(let j=0;j<n;j++){const s=w.W*(j+.5)/n
   if(!t.detail)w.face(s-.72,s+.72,1.6,H-.8,.02,0x855847)
   for(let k=0;k<10;k++)win(t,w,s,2+k*3,3.5+k*3,.7)}
  if(t.detail)for(let h=1.5;h<H;h+=1.5)w.face(0,w.W,h,h+.03,.01,0x9c978b)
 }
 flat(p,t,y,H-.1,0x6a6966)
}
// Five and a half storeys of pale brick on the left behind the trees, 159-161 s.
function pale(p,t){
 const [y,low]=levels(p,t),n=6,h=2.85,H=1.5+n*h+.5
 for(const w of ring(p,t,y)){
  if(!t.detail){w.face(0,w.W,low,H,0,0xb3afa3);w.face(0,w.W,low,1.4,.05,0x827d73);w.slab(-.05,w.W+.05,H-.15,H+.08,-.1,.15,0x716d66)}
  else for(let k=0;k<=n;k++)w.face(0,w.W,1.5+k*h-.02,1.5+k*h+.02,.012,0x96918a)
  const long=w.W>30,m=long?round(w.W/3.1):w.W>11?4:0
  for(let j=0;j<m;j++)for(let k=0;k<n;k++){
   const s=w.W*(j+.5)/m,b=1.5+k*h+.75,balcony=long&&k&&(j%8===2||j%8===3)
   win(t,w,s,b,b+1.45,j%3===1?.62:.95,{parts:j%3===1?2:3})
   if(balcony){const c=[0xa9a79f,0xc6c4bb,0x8d8378][(j+k*2)%3],g=(j*3+k)%3
    if(!t.detail){w.slab(s-1.35,s+1.35,b-.85,b+.3,0,1,c);if(g)w.slab(s-1.35,s+1.35,b+.3,b+1.65,0,.97,0x67727a)}
    else if(g)for(let q=0;q<5;q++)w.face(s-1.3+q*.63,s-1.22+q*.63,b+.3,b+1.65,.99,0xe4e2da)}
  }
 }
 flat(p,t,y,H-.1,0x6a6966)
}
// Two-storey shop with the striped awning, 162-168 s. Corners: c main, d low wing before it.
function shop(p,t){
 const [y,low]=levels(p,t),c=[p[2],p[3],p[4],p[5]],d=[p[0],p[1],p[2],p[5],p[6],p[7]],H=6.7,grey=0xa8a69d
 const C=ring(c,t,y),front=wall(t,p[5],p[4],y),lane=wall(t,p[4],p[3],y),low1=wall(t,p[7],p[6],y)
 if(!t.detail){
  for(const w of C)w.face(0,w.W,low,H,0,grey)
  for(const w of ring(d,t,y))w.face(0,w.W,low,3.6,0,0x8f8d86)
  {const w=wall(t,p[6],p[5],y);w.face(.1,w.W,.7,3.1,.04,0x3f4a49)}
  const q=(a,h)=>[a[0],y+h,a[1]];t.quad(q(p[7],3.5),q(p[6],3.5),q(p[2],5),q(p[0],5),0x66756b,2);t.quad(q(p[0],3.5),q(p[0],5),q(p[2],5),q(p[1],3.5),0x8f8d86)
  t.quad(q(p[6],3.5),q(p[5],3.5),q(p[5],5),q(p[2],5),0x66756b,2,.9)
  front.slab(-.4,front.W+.7,3.45,3.8,0,.9,0x77746d);lane.slab(0,lane.W,3.45,3.7,0,.3,0x77746d)
  front.face(.3,8.2,.9,3.1,.05,0x3b4a48);for(const [l,r,k] of [[.6,2.6,0x66706a],[2.9,4.9,0x8d7a4a],[5.1,6.4,0x8f8f6d],[6.7,8,0x77806c]])front.face(l,r,1,2.9,.07,k)
  front.slab(1,3,2.95,3.4,.05,.2,0xb3a23a);front.slab(3.5,6,2.95,3.4,.05,.2,0xb3a23a);front.slab(9.4,11.4,2.75,3.3,.05,.5,0xb79a35)
  front.face(9.5,10.7,.1,2.5,.06,0x2b5b55);front.slab(11.2,12.2,1,2.5,.03,.1,0x9fb2c4);front.slab(8.6,12.8,-.6,.1,0,1.4,0x6d6862)
  low1.face(.2,low1.W-.2,.7,3,.05,0x46514f);low1.face(.2,low1.W-.2,low,.7,.06,0xa29f95)
  // Chimney at the north-west gable.
  const k=[(p[2][0]+p[5][0])/2,(p[2][1]+p[5][1])/2];box({...t,ground:()=>y},k,[1,0],.9,.9,H,H+2.6,0xb5b2a8)
  lane.slab(3,4.2,-.3,2.2,0,.08,0x4d5653)
 }else front.slab(8.6,12.8,-.05,.08,1.4,1.75,0x77726a)
 for(const s of [2.2,9.6])win(t,front,s,4.5,6,.85,{parts:2})
 for(const s of [2,6.5,11,15.5])win(t,lane,s,4.5,5.9,.8,{parts:2})
 for(const s of [8,12.5,17])win(t,lane,s,1,2.6,.8,{parts:2})
 hip(t,c,y,H,7.9,.5,0x6a706e)
 // Green and white stripes of the awning on thin green posts.
 const stripes=(w,l,r,D)=>{const n=round((r-l)/.42);for(let i=0;i<n;i++){const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n,k=i%2?0x35604f:0xd3d4cb
   if(!t.detail){t.quad(w.pt(a,3.75,.9),w.pt(b,3.75,.9),w.pt(b,3.25,D),w.pt(a,3.25,D),k,1,.95);t.quad(w.pt(a,2.6,D+.02),w.pt(b,2.6,D+.02),w.pt(b,3.25,D),w.pt(a,3.25,D),k,1,.9)}}
  if(!t.detail)for(let s=l+.1;s<=r;s+=(r-l-.2)/3)tube(t,w.pt(s,low,D),w.pt(s,3.3,D),.045,0x2f5548,5)
  if(!t.detail)t.quad(w.pt(l,3.75,0),w.pt(r,3.75,0),w.pt(r,3.75,.95),w.pt(l,3.75,.95),0x66756b,2)}
 stripes(front,.1,8.4,2.6);stripes(low1,0,low1.W,2.2)
}
// Pale green pavilion with a grey hipped roof, 169-172 s.
function mint(p,t){
 const [y,low]=levels(p,t),H=4.3,ws=ring(p,t,y)
 for(const w of ws){
  if(!t.detail){w.face(0,w.W,low,H,0,0xa4b8a4);w.face(0,w.W,low,.9,.05,0x77787a);w.slab(0,w.W,H-.3,H,0,.35,0x5f615f)}
  const n=round(w.W/3.6),f=w===towards(ws,.76,.65)
  for(let j=0;j<n;j++){const s=w.W*(j+.5)/n;if(f&&j===1){if(!t.detail){w.face(s-.55,s+.55,-.1,2.3,.07,0xc9ccc8);w.slab(s-1,s+1,2.6,3.1,0,.3,0x39413f);w.slab(s-1.2,s+1.2,-.6,-.05,0,1.5,0x8a867d)}continue}win(t,w,s,1.25,3.1,.95,{parts:3})}
 }
 hip(t,p,y,H,7.2,.6,0x7d8284)
}
const cream=0xb1a78a,stain=0x85806e
// Single-storey hall at the north end of the yellow building: mural wall to the road, tall windows round the corner.
function hall(p,t){
 const [y,low]=levels(p,t),ws=ring(p,t,y),e=towards(ws,.76,.65),n=towards(ws,-.64,.77),H=5.2
 if(!t.detail){
  for(const w of ws){w.face(0,w.W,low,H,0,cream);w.face(0,w.W,low,.5,.04,0x8f8a79);w.slab(-.05,w.W+.05,H-.1,H+.12,-.1,.2,0x66614f)}
  // Higher block at the road corner with a mosaic of green and grey waves.
  e.slab(0,e.W,H,6.3,-5,.02,0xb2a580);e.slab(-.1,e.W+.1,6.3,6.45,-5,.15,0x5f5b4c)
  for(let i=0;i<22;i++){const s=1+i*.38,h=4+.45*sin(i*.55)+.1*rnd(i);e.face(s,s+.42,h,h+.75+.2*rnd(i,2),.04,[0x59706a,0xc0c2b2,0x77884d,0x3f5350,0xa9aa9b][i*3%5])}
  // Iron stair and door on the north side.
  n.face(5.5,6.6,2.6,4.7,.05,0x55493f);n.slab(5,7.2,2.4,2.55,0,1.1,0x5f4a40)
  for(let i=0;i<9;i++)n.slab(7.2+i*.42,7.6+i*.42,2.2-i*.27,2.28-i*.27,.1,1,0x6b5346)
  n.face(5.3,6.6,-.2,2.1,.05,0x4b3a35)
 }else{for(const h of [1.1,1.9,2.7])e.face(2,7.5,h,h+.04,.02,0xcfc9b2);for(let i=0;i<8;i++)n.face(5+i*.27,5.03+i*.27,2.55,3.5,1.1,0x4f4038)}
 for(let j=0;j<4;j++)win(t,n,9.6+j*2.6,1,3.9,.7,{parts:2})
 flat(p,t,y,H-.05,0x5f5f5c)
}
// Four storeys of cream render, 169-177 s: windows in pairs, entrance with a dark canopy.
function college(p,t){
 const [y,low]=levels(p,t),ws=ring(p,t,y),e=towards(ws,.76,.65),n=towards(ws,-.64,.77),H=14.9
 for(const w of ws){
  if(!t.detail){w.face(0,w.W,low,H,0,w===n?0xaba084:cream);w.face(0,w.W,low,.9,.05,0x918b78);w.slab(-.05,w.W+.05,H-.1,H+.15,-.1,.18,0x6a6555)
   w.face(0,w.W,H-1.1,H-.1,.01,w===n?stain:0xa59a79)}
  const long=w.W>30,m=long?14:1
  for(let j=0;j<m;j++)for(let k=0;k<4;k++){const s=w.W*(j+.5+(long?(j%2?-.12:.12):0))/m,b=1.3+k*3.4
   if(w===n&&k<2)continue
   if(w===e&&k===0&&(j===6||j===7||j===8))continue
   win(t,w,s,b,b+1.9,long?.95:.7,{parts:long?3:2,bars:!k&&long})}
 }
 if(!t.detail){
  const s=e.W*7.5/14
  e.slab(s-4.2,s+4.2,3.3,3.65,0,2.4,0x3a3c3e);e.face(s-3.8,s+3.8,.5,3.2,.05,0x4a5a63);for(let i=0;i<=6;i++)e.face(s-3.8+i*1.25,s-3.7+i*1.25,.5,3.2,.08,0xd5d4cc)
  e.face(s-.7,s+.7,.5,2.7,.09,0x4c6c93)
  for(let i=0;i<4;i++)e.slab(s-4.6,s+4.6,low,.45-i*.17,0,3.4+i*.38,0x7f7c74)
  for(const k of [-4.1,4.1])tube(t,e.pt(s+k,0,2.2),e.pt(s+k,3.3,2.2),.07,0x45484a,5)
  // Side door with a small concrete canopy.
  e.slab(9.2,11.4,3,3.2,0,1.2,0x8b8676);e.face(9.8,10.9,.3,2.6,.1,0x5a4238)
  // Ladder up the north wall and an aerial.
  for(const k of [-.25,.25])tube(t,n.pt(2+k,5,.25),n.pt(2+k,H+1,.25),.035,0x5f5a50,4)
  tube(t,n.pt(9,H,-1),n.pt(9,H+2,-1),.03,0x55544f,4)
 }else for(let h=5.2;h<H+.9;h+=.4)n.face(1.75,2.25,h,h+.04,.25,0x5f5a50)
 flat(p,t,y,H-.05,0x626260)
}
function lowWing(p,t){
 const [y,low]=levels(p,t),H=5
 for(const w of ring(p,t,y)){if(!t.detail){w.face(0,w.W,low,H,0,cream);w.face(0,w.W,low,.6,.04,0x8f8a79);w.slab(-.05,w.W+.05,H-.1,H+.12,-.1,.2,0x66614f)}
  const m=round(w.W/3.4);for(let j=0;j<m;j++)win(t,w,w.W*(j+.5)/m,1.2,3.4,.9,{parts:3})}
 flat(p,t,y,H-.05,0x5f5f5c)
}
// Grey pavilion with white glazing beside the tall block, 151 s.
function florist(t){
 const o=B(62,31)
 if(!(t=own(t,'thing',o,{species:'kiosk',height:3.2})))return
 const d=dirB(62),r=[d[1],-d[0]],y=t.ground(...o),c=(a,b)=>[o[0]+d[0]*a+r[0]*b,o[1]+d[1]*a+r[1]*b]
 if(!t.detail){box(t,o,d,8,5,-.5,3,0x767a80);box(t,o,d,8.5,5.5,3,3.25,0x54585c)}
 const w=wall(t,c(4,-2.5),c(-4,-2.5),y)
 for(let i=0;i<4;i++)win(t,w,3.4+i*1.15,.5,2.6,.5,{parts:2})
}
// Low wall of patterned concrete slabs before the yellow building, 174 s.
function slabs(t){
 const pts=[197,217].map(s=>B(s,14.2));fence(t,pts,{type:'concrete',h:.85,color:0x9a978a,post:2.4,postColor:0x8b887c})
}
const bench=(t,o,d)=>{if(!(t=own(t,'thing',o,{species:'bench',height:.5})))return;if(t.detail)return;box(t,o,d,2.2,.45,.4,.5,0x77695a);for(const a of [-.8,.8])box(t,[o[0]+d[0]*a,o[1]+d[1]*a],d,.14,.4,0,.4,0x8e8b84)}
function furnitureB(t){
 yellowBin(t,B(13,9),dirB(13));yellowBin(t,B(178,-16),dirB(178));yellowBin(t,B(12,-6),dirB(12))
 sign(t,B(10,8),[.7,.7],{h:2.9,size:.7,color:0xb9bdc0});sign(t,B(10,8),[.7,.7],{shape:'triangle',h:2.1,size:.7})
 // Tall concrete post with a wound cable and a lamp, 150-152 s; then the line along the avenue.
 const P=[B(18,5.5),B(69.5,8.8),B(112,5.2),B(150,5.2),B(190,5.2),B(232,5.2),B(274,5.2),B(316,5.2)]
 P.forEach((o,i)=>pole(t,o,{h:i===1?9.5:8.4,color:i===1?0x77736a:0x82807a,arm:TB.at(0,-1).map((v,k)=>v-TB.at(0,0)[k])}))
 wires(t,P,{h:8,count:2})
 if(!t.detail){const o=P[1],y=t.ground(...o);for(let i=0;i<9;i++)tube(t,[o[0],y+2.6+i*.55,o[1]],[o[0],y+2.75+i*.55,o[1]],.2,0x4b4842,7)
  box(t,B(67.6,11.8),[1,0],.5,.5,0,.8,0x6a4a3e)}
 // Crossing signs seen from behind, 164-167 s, and the round weight limit, 175 s.
 sign(t,B(160.5,-4.3),dirB(160).map(q=>-q),{h:2.9,size:.75,color:0x9fa3a6})
 const o=B(213,4.6),q=own(t,'thing',o,{species:'sign',height:3});if(q&&!q.detail){const d=dirB(213),y=q.ground(...o),c=(r,k,e)=>{for(let i=0;i<12;i++){const p=j=>[o[0]+d[1]*r*cos(j*PI/6)-d[0]*e,y+2.75+r*sin(j*PI/6),o[1]-d[0]*r*cos(j*PI/6)-d[1]*e];q.tri([o[0]-d[0]*e,y+2.75,o[1]-d[1]*e],p(i),p(i+1),k)}};tube(q,[o[0],y-.1,o[1]],[o[0],y+3,o[1]],.035,0xa9aba3,5);c(.38,0xa8423a,.05);c(.29,0xe2e0d8,.065);box(q,[o[0]-d[0]*.08,o[1]-d[1]*.08],[d[1],-d[0]],.34,.02,2.7,2.76,0x2c2c2c)}
 sign(t,C(15,4.9),[.57,.82],{h:2.9,size:.75,color:0x2f56a0})
 bench(t,B(146,-10.5),dirB(146));bench(t,B(151,-10.5),dirB(151));bench(t,B(182,-20.6),dirB(182))
 // Low mesh fence before the grey school, 178-183 s.
 for(const [a,b] of [[206,219],[224,243],[247,268]])fence(t,[B(a,-22.5),B(b,-22.5)],{type:'mesh',h:1.1,color:0x5b5d58})
}
// Shrubs on bare stems and low leafless hedges in the verge, 178-184 s.
function shrubs(t){
 for(const s of [207,211,216,221,229,236,244,252,259,267])shrub(t,B(s,-6.2-1.3*rnd(s)),1.1+.4*rnd(s,2),.8,0x54433f)
 for(let s=198;s<252;s+=2.3)if(s<214||s>233)shrub(t,B(s,-4.9-.5*rnd(s,4)),.75+.35*rnd(s,5),.7,0x54463a)
 hedge(t,[B(98,-25.5),B(122,-25.5)],{h:1,w:1.2,color:0x5a4a3f})
 for(const s of [200,224,229,256])shrub(t,B(s,13.4),1.2,.9,0x5a4a40)
 for(let i=0;i<46;i++)grassTuft(t,B(92+i*.9,9.5+3*rnd(i)),.5,.3,0x8d8058,8)
}
// Tree with many mistletoe balls, nearly green from afar, 150-154 s.
function laden(t,o,h){
 tree(t,o,{h,r:2,form:'upright',mistletoe:false})
 const q=own(t,'tree',[o[0]+.1,o[1]],{species:'mistletoe',height:h});if(!q)return
 const y=q.ground(...o)
 for(let i=0;i<11;i++){const a=i*2.4,k=.3+.065*i,d=.9*(1-.05*i)*(i%3?1:.3),R=.75-.03*i,c=[o[0]+d*cos(a),y+h*k,o[1]+d*sin(a)]
  for(let j=0;j<(q.detail?30:36);j++){const b=j*2.4+i+(q.detail?.7:0),v=1-2*(j+.5)/36,u=Math.sqrt(1-v*v),e=q.detail?.05:.2,P=(k,a,z)=>[c[0]+(u*k*cos(b)-a*sin(b))*R,c[1]+(v*k+z)*R*.9,c[2]+(u*k*sin(b)+a*cos(b))*R];q.tri(P(.7,-e*2,-.1),P(.7,e*2,0),P(1,0,.25),shade(0x4c5335,.7+.45*rnd(i,j)))}}
}
function evergreens(t){
 // Corner by the junction: willows, a great spruce by the kerb, dark spruces and a clipped thuja, 144-149 s.
 willow(t,B(19,7.5),11,5,0x7d7a45);willow(t,B(27,8.5),10,4.6,0x7d7a45)
 spruce(t,B(40,6.2),17,3.9,0x33463a,2.6);spruce(t,B(14,24),13,2.6,0x2e4034);spruce(t,B(10,28),14,2.8,0x2e4034);spruce(t,B(7,23),12,2.5,0x2e4034)
 thuja(t,B(33,12),4.6,1.1,0x3d4a35);thuja(t,B(25,19),4.2,1,0x3d4a35)
 thuja(t,B(96,25),6.2,2,0x35442f);spruce(t,B(104,33),9,2,0x2e4034)
 laden(t,B(73,14.6),10.5)
 // Spruces left of the road that goes on from the junction, 142-144 s.
 for(const [s,o,h] of [[9,-20,14],[11,-15,15],[16,-14,14],[21,-22.5,15],[29,-14,13],[35,-18,14],[42,-14,13],[50,-15,14]])spruce(t,C(s,o),h,h*.19,0x33443a)
 // Left lawn before the pale block and the lay-by, 159-163 s.
 for(const [s,o,h] of [[112,-15.5,13],[121,-13,14],[128,-15.5,14],[137,-15,15],[141,-12,13],[145.5,-15.5,12]])spruce(t,B(s,o),h,h*.17,0x3a4a38,h*.22)
 birch(t,B(166,-14.5),14,3.2);birch(t,B(184,-22),15,2.8);birch(t,B(189,-25),14,2.6);birch(t,B(194,-21.5),15,2.7);birch(t,B(249,-8),15,2.8);birch(t,B(263,-15.5),14,2.6);birch(t,B(303,7.5),12,2)
 // Dark evergreens round the yellow building, 169-176 s.
 spruce(t,B(178,15.5),15,2.7,0x394a3a,4);spruce(t,B(187,15),14,2.6,0x394a3a,3.5);spruce(t,B(222,17),14,3,0x33443a,1.4);spruce(t,B(251,18),15,3.2,0x37493f,1.2);spruce(t,B(266,17),13,2.8,0x33443a)
 thuja(t,B(228,20),9,1.5,0x3b4a33);thuja(t,B(256,20.5),9,1.6,0x3b4a33)
}
// Bare trees: [s along B, o, height, radius]. Mossy old limes and maples by the kerb, pollards by the hall.
const bare=[[22,13,9,2.6],[30,5.6,7,2],[48,16,8,2.2],[77.5,6.8,10.5,4],[79,8.3,10,3.2],[87,6.6,15,3.4],[92,8.4,15,4.2],[90,18,7,2.8],[84,27,12,2.4],[72,24,13,2.2],[76,30,13,2.4],[66,20,12,2.2],
 [110,7,13,3.6],[119,9,13,3.4],[129,7.5,12,3.2],
 [76,-8,13,3.2],[84,-10.5,14,3.4],[92,-7.6,13,3.4],[100,-11,14,3.6],[108,-8.5,14,4],[117,-7.5,15,4.2],[126,-9,14,4],[134,-7.8,13,3.8],[160,-7,9,2.6],
 [154,8,12,2.8],[162,7.6,11,3],[171,8.5,11,2.6],[176,7.4,11,2.6],[184,8.3,12,2.6],[193,15.5,9,2.2],[200,16.5,8,2.1],[204,17.5,8.5,1.9],[209,16.5,8.5,1.9],[213,17,8.5,2],[219,13.9,8,3],[233,15,8,2.7],[245,15.5,8,2.7],[226,7.5,13,3.4],[241,7.2,13,3.4],[258,8,13,3.2],[272,7.2,13,3.2],[284,8,13,3.2],[296,7.4,12,3.4],[309,7.6,12,3.2],
 [180,-9,14,3.2],[188,-12.5,14,3],[197,-10.5,15,3.2],[205,-14,15,3],[214,-10,15,3.4],[222,-14.5,14,3],[228,-15,15,3.4],[237,-12,15,3.4],[246,-14.5,15,3],[256,-11.5,15,3.2],[265,-9,14,3.2],[273,-13.5,14,3],[282,-10,14,3.4],[291,-13,14,3.2],[300,-9.5,13,3.2],[311,-13,13,3]]
// The road that goes on to the south-west from the junction, 141-144 s: C(s along it, o to its right).
const C=(s,o)=>[-1522-.572*s-.82*o,-365-.82*s+.572*o]
const moreTrees=[...[[9,-8,20,4],[17,-7.5,17,3.4],[26,-8,18,3.6],[36,-7.5,16,3.2],[46,-8,16,3.2],[58,-7.5,15,3.2],[30,8,11,3],[41,7.5,12,3.2],[52,8,12,3.2],[64,7.5,12,3]].map(([s,o,h,r])=>[...C(s,o),h,r]),
 ...[[34,-11,10,3],[62,-10,11,3],[78,-12,13,3],[90,-9.5,16,3.2],[101,-11,17,3.4]].map(([s,o,h,r])=>[...A(s,o),h,r]),
 ...[[68.5,-13,12,3],[79.5,-14.5,13,3],[88,-15.5,13,3.2],[96,-15,13,3],[104,-15.5,13,3],[112,-11,13,3],[121,-5.8,12,2.6],[185,-5.6,12,2.8],[209,-5.8,13,2.8],[233,-6.2,13,2.8],[261,-6,13,2.8]].map(([s,o,h,r])=>[...B(s,o),h,r])]
const at=(q,draw)=>({at:q,draw})
export default {
 id:'s19',pave:false,route:[...lineA,...lineB.slice(1)],
 hide:[[-1405,-439]],
 trees:[...bare.map(([s,o,h,r])=>[...B(s,o),h,r]),...moreTrees].map(([x,z,h,r])=>[round(x*10)/10,round(z*10)/10,h,r]),
 buildings:[
  {at:[-1484,-437],draw:kiosk},
  {at:[-1461,-482],draw:metal},
  {at:[-1492,-478],draw:tall},
  {at:[-1422,-419],outline:[[-1437.8,-411.16],[-1427.07,-402.63],[-1392.49,-443.72],[-1403.22,-452.24]],draw:pale},
  {at:[-1395,-459],draw:shop},
  {at:[-1436,-529],draw:mint},
  {at:[-1414,-552],draw:hall},
  {at:[-1397,-573],draw:college},
  {at:[-1378,-593],draw:lowWing}, // never in full view: same render, guessed windows
 ],
 props:[
  at(M(40,10),mall),at(A(60,20),playground),at([-1480,-284],chapel),
  at(A(50,5),streetA),at(A(70,11),furnitureA),
  at(B(110,5),streetB),at(B(100,6),furnitureB),at(B(62,31),florist),at(B(84.8,16.3),leanTo),at(B(207,14),slabs),at(B(215,-6),shrubs),at(B(90,10),evergreens),
 ]
}
