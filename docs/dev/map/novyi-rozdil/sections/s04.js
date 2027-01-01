// Survey drive 212-264 s: lane from the silicate-brick flats past the dormitory and
// the derelict kindergarten, round the back of the palace of culture, to the turn
// at the brick flats. Seen: flats B 212-223, dormitory 212-229, kindergarten 221-228,
// palace rear 229-248, its north-west side 257-261, bins 248-253, flats C and D 249-264.
// Estimated: storey heights (2.8-2.9 m), palace rear eaves 12.6 m and ridge 16.4 m,
// kindergarten wall 3.1 m with a 3.5 m roof structure, tree heights and positions (+-3 m).
// Sides not seen from the car (courtyard sides, far ends) repeat the visible pattern.
import {block} from '../block.js?v=sv1'
import {box,tube,pole,wires,fence,spruce,hedge,bins,sign,shade} from '../props.js?v=sv1'
const {hypot,sin,cos,max,min,PI}=Math
const run=(spec,p,t)=>block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail,null)
const top=(t,p)=>max(...p.map(([x,z])=>t.ground(x,z)))
// Work plane on a wall from a to b (left to right seen from outside), y = height base.
// u runs along it, h up, d outwards. map(h,u) fits heights to sloping ground.
function wall(t,a,b,y,map=h=>h){
 const L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L
 const at=(u,h,d)=>[a[0]+dx*u+dz*d,y+map(h,u),a[1]+dz*u-dx*d]
 const face=(u,U,h,H,d,c,k=.92)=>t.quad(at(u,h,d),at(U,h,d),at(U,H,d),at(u,H,d),c,1,k)
 const solid=(u,U,h,H,d,D,c)=>{
  face(u,U,h,H,D,c)
  for(const q of [u,U])t.quad(at(q,h,d),at(q,h,D),at(q,H,D),at(q,H,d),c,1,.76)
  t.quad(at(u,H,d),at(U,H,d),at(U,H,D),at(u,H,D),c,1,1)
  t.quad(at(u,h,d),at(U,h,d),at(U,h,D),at(u,h,D),c,1,.6)
 }
 const win=(m,h,H,w=1.3,{grill=false,parts=2,frame=0xe9e8e2,dark=0x46525a}={})=>{
  if(!t.detail){face(m-w/2,m+w/2,h,H,.03,0x4b5254);return}
  face(m-w/2,m+w/2,h,H,.045,frame)
  for(let i=0;i<parts;i++)face(m-w/2+i*w/parts+.06,m-w/2+(i+1)*w/parts-.05,h+.07,H-.07,.06,dark)
  solid(m-w/2-.07,m+w/2+.07,h-.08,h-.01,0,.14,0xc9c3b4)
  if(grill)for(let i=-3;i<=3;i++){const q=m+i*w/7;t.quad(at(m+i*.05-.012,h,.1),at(m+i*.05+.012,h,.1),at(q+.012,H,.1),at(q-.012,H,.1),0xdedcd4,1,1)}
 }
 return {L,at,face,solid,win}
}
// Low gable roof over a plain rectangular footprint, ridge along its long side.
function gable(t,p,y,rise,color,over=.5){
 if(t.detail)return
 const long=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),q=long?p:[p[1],p[2],p[3],p[0]]
 const cx=q.reduce((s,a)=>s+a[0],0)/4,cz=q.reduce((s,a)=>s+a[1],0)/4
 const e=q.map(([x,z])=>{const l=hypot(x-cx,z-cz);return [x+(x-cx)/l*over,y,z+(z-cz)/l*over]})
 const r=[[1,2],[3,0]].map(([i,j])=>[(e[i][0]+e[j][0])/2,y+rise,(e[i][2]+e[j][2])/2])
 t.quad(e[0],e[1],r[0],r[1],color,2,.95);t.quad(e[2],e[3],r[1],r[0],color,2,.8)
 t.tri(e[1],e[2],r[0],0x8d6a48,1,.9);t.tri(e[3],e[0],r[1],0x8d6a48,1,.9)
}
// Dry brush, brambles and dumped branches: a flat litter patch with stems standing out of it.
function scrub(t,pts,{h=.9,w=2,color=0x47443c}={}){
 pts.forEach(([x,z,k=1],n)=>{
  const H=h*k,R=w*k,Y=(a,b)=>t.ground(a,b)
  if(!t.detail)for(let i=0;i<7;i++){
   const q=j=>{const a=j*2*PI/7+n,r=R*(.75+.3*sin(j%7*5+n*3)),X=x+r*cos(a),Z=z+r*sin(a);return [X,Y(X,Z)+.03,Z]}
   t.tri(q(i),q(i+1),[x,Y(x,z)+H*.3,z],color,1,.75+.3*((i*3+n)%5)/5)
  }
  else for(let i=0;i<34;i++){
   const a=i*2.4+n,r=R*Math.sqrt(i/34),X=x+r*cos(a),Z=z+r*sin(a),y=Y(X,Z),b=i*1.7+n,l=.6+.5*sin(i*3+n),c=.07*cos(b+1),d=.07*sin(b+1)
   t.tri([X-c,y,Z-d],[X+c,y,Z+d],[X+l*cos(b),y+H*(.65+.45*sin(i*5+n)),Z+l*sin(b)],color,1,.75+.5*((i*7+n)%6)/6)
  }
 })
}
function pave(t,a,b,left,right,h,color){
 if(t.detail)return
 const L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,n=Math.ceil(L/4)
 const P=(s,d)=>{const x=a[0]+dx*s+dz*d,z=a[1]+dz*s-dx*d;return [x,t.ground(x,z)+h,z]}
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  const c=left+(right-left)*j/2,d=left+(right-left)*(j+1)/2
  t.quad(P(i*L/n,c),P((i+1)*L/n,c),P((i+1)*L/n,d),P(i*L/n,d),color,.51)
 }
}
// Separate welded panels, each with its own pair of posts as seen at 226 s.
function panels(pts,step){
 const out=[]
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=Math.round(L/step),P=q=>[a+(c-a)*q,b+(d-b)*q]
  for(let j=0;j<n;j++)out.push([P((j+.06)/n),P((j+.94)/n)])
 }
 return out
}
const birches=[[-1983.6,202.8,15],[-1988.6,199.5,16],[-1992.4,197.6,14],[-2001,191.3,15],[-2041,191,16]]
const flatsB={floors:5,storey:2.75,plinth:.9,wall:0xaeab9d,base:0x8a877e,trim:0xa8a498,roofColor:0x6b6964,seams:false,
 balcony:[0x3d4445,0x8e979a,0x6a5a4c],frames:[0xf0eee6,0xf0eee6,0xd8d3c4],face:[-1900,200]}
// --- Dormitory: seven floors, blank end to the lane with a stack of corridor balconies.
function dormitory(p,t){
 run({floors:7,storey:2.9,plinth:.6,parapet:1.1,wall:0x989080,base:0xb39f8b,trim:0x77736b,roofColor:0x66645f,
  front:'wwwwwwwwwwwwwwwwwwww',back:'wwwwwwwwwwwwwwwwwwww',end:'.',face:[-1990,120]},p,t)
 const w=wall(t,[-2013.78,152.37],[-2031.67,162.83],top(t,p)),m=w.L*.58
 if(!t.detail){
  w.face(0,w.L,-2,4.6,.06,0xb9a792);w.face(0,w.L,4.6,9.2,.07,0xc9c8c4)
  for(let k=0;k<4;k++){w.solid(m-1.6,m+1.6,9.2+k*2.9,9.34+k*2.9,0,1.1,0x77736c);w.solid(m-1.55,m+1.55,9.34+k*2.9,10.2+k*2.9,1.02,1.08,0x3b3a37)}
  w.solid(m-1.6,m+1.3,20.7,20.85,0,1.1,0x45433f)
  w.solid(w.L*.22,w.L*.22+.28,8,23.2,.05,.3,0xa9a59b)
  return
 }
 for(let k=0;k<4;k++){const h=9.4+k*2.9;w.win(m-.5,h,h+2.2,.8,{parts:1});w.win(m+.45,h+.8,h+2.2,.9)}
 for(const u of [3.6,6.6,m]){w.face(u-.5,u+.5,6.2,7.5,.1,0xe9e8e2);w.face(u-.42,u+.42,6.28,7.42,.115,0x3e474c)}
 w.face(w.L*.42,w.L*.42+1.1,1.8,3.1,.1,0x2f3130)
}
function shed(p,t){
 run({floors:1,storey:3.3,plinth:.3,parapet:.25,wall:0x8b7a66,base:0x6f6558,trim:0x4b4741,roofColor:0x4e4c48},p,t)
 const w=wall(t,[-2004.64,160.12],[-2011.4,164],top(t,p))
 if(!t.detail)for(const u of [1.6,5.4])w.solid(u-.8,u+.8,-.3,2.4,0,.06,0x9b2b2b)
 else w.face(5.1,5.7,1.6,2,.08,0xd9d5cc)
}
// --- Derelict kindergarten: low wall with small openings and a butterfly roof structure.
const K=[-2036.84,210.12],kE=[.5035,.864],kN=[-.864,.5035]
function kindergarten(p,t){
 run({floors:1,storey:2.5,plinth:.3,parapet:.3,wall:0xa8927f,base:0x8d8071,trim:0x7e5744,roofColor:0x6c655c,
  front:'.nn.nn.nn.nn.nn.nn.',back:'.nn.nn.nn.nn.nn.nn.',end:'.',frames:[0x5b4d42],face:[-2070,200]},p,t)
 const y=top(t,p),P=(a,b,h)=>[K[0]+kE[0]*a+kN[0]*b,y+h,K[1]+kE[1]*a+kN[1]*b]
 const w=wall(t,[K[0],K[1]],[-2010.21,255.85],y)
 if(!t.detail){
  const H=2.8
  const wedge=(a,A,b,B,h,g,c)=>{
   t.quad(P(a,b,H),P(A,b,H),P(A,b,g),P(a,b,h),c,1,.95);t.quad(P(a,B,H),P(A,B,H),P(A,B,g),P(a,B,h),c,1,.8)
   t.quad(P(a,b,H),P(a,B,H),P(a,B,h),P(a,b,h),c,1,.86);t.quad(P(A,b,H),P(A,B,H),P(A,B,g),P(A,b,g),c,1,.86)
   const s=(g-h)/(A-a),q=(u,v,k)=>P(u,v,h+s*(u-a)+k)
   for(const k of [.02,.2])t.quad(q(a-.4,b-.5,k),q(A,b-.5,k),q(A,B+.5,k),q(a-.4,B+.5,k),0x4a4744,2,.9)
   t.quad(q(a-.4,b-.5,.02),q(A,b-.5,.02),q(A,b-.5,.2),q(a-.4,b-.5,.2),0x39312c)
  }
  wedge(2.5,13,4.2,13,6.4,4.9,0xa9bcd0);wedge(13,20.4,2.4,12,4.9,6.4,0xc9c28f)
  t.quad(P(16,2.36,3.6),P(18.2,2.36,3.6),P(18.2,2.36,5),P(16,2.36,5),0x2c2724)
  for(const h of [4,5.5])t.quad(P(20.4,3,h),P(23,3,h),P(23,6.5,h),P(20.4,6.5,h),0x48443f)
  for(const u of [2.6,4.7,6.8,34.5])w.face(u-.45,u+.45,1.5,2.05,.03,0x2a2522)
  w.face(48,49,.1,2.1,.03,0x3b342f)
  return
 }
 for(const u of [9.6,13.2,16.6]){w.face(u-.95,u+.95,1.45,2.1,.04,0xe6e4de);for(const s of [-.45,.45])w.face(u+s-.38,u+s+.38,1.53,2.02,.06,0x2f3236)}
 w.face(18.9,19.8,1.5,2,.04,0xd8d4ca)
 w.face(0,21,2.45,2.95,.14,0x8a5a43)
 // Plaster lost down to darker render.
 for(const [u,U,h,H] of [[21.5,24,1.6,2.6],[29,32,.2,1],[38,41,1.9,2.6],[43,47,.1,.7],[7.6,8.4,.3,1.3]])w.face(u,U,h,H,.02,0x8b7768)
}
// --- Rear of the palace of culture. The front model in landmarks.js stops 8.4 m short of the
// mapped back wall. This prop fills that gap with the stage end and dresses the two plain sides.
const a0=-.54,S=sin(a0),C=cos(a0),O=[-2123,125]
const uv=(u,v)=>[O[0]+u*C+v*S,O[1]+u*S-v*C]
function palaceRear(t){
 const y=t.ground(...O),back=-68.4,front=-60.27,col=0xaaa18c,stain=0x87806f
 const p3=(u,v,h)=>{const q=uv(u,v);return [q[0],y+h,q[1]]}
 const end=wall(t,uv(15,back),uv(-15,back),y),
  // The terrain at the rear is 2.2 m above the plaza on the south-east side and 1.6 m below it on the
  // north-west one. Floors are fitted between that ground and the eaves of the front model.
  foot=wall(t,uv(15,back),uv(-15,back),y,(h,u)=>2.3-.143*u+h*.83),
  se=wall(t,uv(15,-16.6),uv(15,back),y,h=>2.2+h*.833),nw=wall(t,uv(-15,back),uv(-15,-16.6),y,h=>h*1.135-1.6)
 const V=v=>-16.6-v,N=v=>v-back
 if(!t.detail){
  // Stage end: gable profile along the back wall.
  const prof=[[15,12.6],[9.6,13.3],[9.6,13.7],[0,16.4],[-12,13.9],[-12,13],[-15,12.5]]
  for(let i=1;i<prof.length;i++){
   const [u,h]=prof[i-1],[U,H]=prof[i]
   if(u!==U){t.quad(p3(u,back,-3),p3(U,back,-3),p3(U,back,H),p3(u,back,h),col,1,.86);t.quad(p3(u,front,12.1),p3(U,front,12.1),p3(U,front,H),p3(u,front,h),col,1,.8)}
   t.quad(p3(u,back-.35,h+.05),p3(U,back-.35,H+.05),p3(U,front,H+.05),p3(u,front,h+.05),0x5d5650,2,.9)
   t.quad(p3(u,back-.35,h-.12),p3(U,back-.35,H-.12),p3(U,back-.35,H+.05),p3(u,back-.35,h+.05),0x4a443f)
  }
  for(const u of [15,-15])t.quad(p3(u,back,-3),p3(u,front,-3),p3(u,front,12.5),p3(u,back,12.5),col,1,.95)
  end.solid(-.1,end.L+.1,5.62,5.77,0,.22,0x7d7668)
  se.face(0,V(front),-2,12,.03,col,.95);nw.face(N(front),nw.L,-2,12,.03,0xb5ac98,.9)
  se.solid(V(-61),V(back)+.1,4.1,4.28,.04,.24,0x7d7668)
  nw.solid(0,nw.L,4,4.15,.04,.16,0x8d8676);nw.face(0,nw.L,-2,1,.05,0x8a5a4a)
  se.face(0,se.L,-2,.5,.05,0x8f8878);foot.face(0,foot.L,-3,.6,.04,0x8f8878)
  // Scenery door, its concrete ledge and the patched wall below.
  se.solid(V(-63.2),V(-66),4.9,10.2,.04,.12,0x4c3e33);se.solid(V(-61.9),V(-66.9),4.3,4.5,0,1.25,0x5f594f)
  se.face(V(-62.9),V(-67),.5,4.1,.05,0x968a72)
  // Chimney and roof mast behind it.
  const c=uv(12.3,-56),q={...t,ground:()=>y}
  box(q,c,[C,S],1.7,1.1,12.4,15.8,0x6f6a60);box(q,c,[C,S],1.9,1.3,15.8,16,0x55514b)
  const m=uv(4,-30);for(const [i,j] of [[-.3,-.3],[.3,-.3],[0,.35]])tube(t,[m[0]+i,y+12.3,m[1]+j],[m[0]+i*.6,y+20,m[1]+j*.6],.05,0xa7a9a6,4)
  for(const k of [0,1,2])box(q,[m[0]+.55*cos(k*2.1),m[1]+.55*sin(k*2.1)],[1,k],.35,.2,18,20.3,0xc8c9c5)
  // Balconies and entrance doors at mid length.
  se.solid(V(-43.4),V(-46.4),7.7,7.85,0,1.1,0x6b655b);nw.solid(N(-49.2),N(-45.8),7.7,7.85,0,1.2,0x6b655b)
  se.face(V(-44.3),V(-45.5),4.3,6.8,.06,0x453d37);nw.face(N(-48.2),N(-46.8),2.6,5.9,.06,0x4a3836)
  for(let k=0;k<9;k++)nw.solid(N(-49.3)+.01*k,N(-45.7)-.01*k,-1.2,2.5-k*.28,0,1.3+k*.32,0x8f897e)
  // Cafe lean-to on the side street.
  const k=uv(19.3,-25);box(q,k,[S,-C],14,6.6,-2,4.9,0x34333a);box(q,k,[S,-C],14.6,7.2,4.9,5.15,0x24242a)
  const g=wall(t,uv(22.6,-18),uv(22.6,-32),y+2);g.face(.6,10.5,1,2.2,.03,0xb9c4c8);g.solid(12.3,13.6,1.7,2.4,0,.1,0xe2b21f)
  return
 }
 // South-east side, three storeys.
 for(const v of [-57.6,-54.6,-51.6,-48.6,-41.2,-38.2,-35.2,-32.2,-29.2,-26.2,-23.2,-20.2]){se.win(V(v),8.4,10.3,1.25);if(v<-33||v>-27)se.win(V(v),5,6.8,1.25)}
 se.win(V(-45),8,10.4,1.3);se.win(V(-61.9),1.5,3.3,1.3,{grill:true});se.face(V(-56),V(-57.6),.4,2.7,.06,0x3d3936);se.win(V(-50),1.7,2.7,1.5)
 for(const u of [V(-43.4),V(-46.4)])se.solid(Math.min(u,u+.04),u+.04,7.85,8.8,.1,1.08,0x3f3d3a)
 const rail=(w,u,U,h,d)=>{w.solid(u,U,h+.95,h+1,d-.04,d,0x3f3d3a);for(let q=u;q<U;q+=.17)w.face(q,q+.025,h,h+.95,d-.02,0x3f3d3a)}
 rail(se,V(-43.4),V(-46.4),7.85,1.08);rail(nw,N(-49.2),N(-45.8),7.85,1.18)
 // Scenery door panels, seams of the rendered blocks, ladder and downpipes.
 for(const s of [0,1])for(let k=0;k<3;k++)se.face(V(-63.35)+s*1.38,V(-63.35)+s*1.38+1.15,5.1+k*1.7,6.6+k*1.7,.14,0x655344)
 for(const u of [V(-66.6),V(-67.15)])se.solid(u,u+.05,4.6,13.6,.32,.37,0x2f2b28)
 for(let h=4.9;h<13.4;h+=.38)se.face(V(-66.6),V(-67.15),h,h+.035,.35,0x2f2b28)
 for(const v of [-60.2,-42.6])se.solid(V(v),V(v)+.12,.3,12,.03,.16,v<-50?0x6c6a63:0xc5c8c8)
 for(const h of [6.9,9.6]){end.face(0,end.L,h,h+.025,.015,stain);se.face(V(front),V(back),h,h+.025,.035,stain)}
 // Damp streaks under the eaves and above the plinth course.
 for(const [u,U,h,H] of [[1.2,1.9,4.4,8.6],[7,7.6,9,12.4],[12,13,4.4,5.4],[20,21.4,4.4,6.2],[24.5,25,8,12],[0,3.6,.6,1.3],[15,19,.6,1.1]])end.face(u,U,h,H,.02,0x968d79)
 // End wall, ground floor.
 foot.win(2.2,1.4,3.4,1.3,{grill:true});foot.face(4.9,5.9,.9,3.1,.05,0x3a3330);foot.win(7.6,1.7,3.5,1.2,{grill:true})
 foot.solid(8.9,9.9,1,2.6,.02,.5,0x40302f)
 for(const u of [11.6,13.8,16.6,18.6])foot.win(u,1.8,3.4,1,{frame:0x8b8375})
 foot.solid(20.2,21,2.9,3.5,0,.35,0xd5d5cf);foot.face(21.4,22.3,1.8,3.1,.05,0xd8b52f);foot.face(22.5,23.4,1.8,3.1,.05,0x3567a8);foot.face(24,25.2,1,3.2,.05,0x9e2d28)
 foot.solid(23.5,26,3.4,3.5,0,1.1,0x8a8d8c)
 for(let k=0;k<4;k++)foot.solid(4.6+.01*k,6.4+k*.34,-1.2,.85-k*.22,0,1.3-.01*k,0x86816f)
 rail(foot,4.6,7.6,.85,1.3)
 // North-west side: barred basement row, main floor, upper floor, stairs up to the entrance.
 for(const v of [-65,-62,-57.6,-54.4,-51.2,-43,-39.8,-36.6,-33.4,-30.2,-27]){nw.win(N(v),8.4,10.3,1.25);nw.win(N(v),5,6.8,1.25,{grill:v===-54.4});nw.win(N(v),v<-40?1.3:1.9,v<-50?3.2:2.9,1.3,{grill:true})}
 for(const v of [-23.5,-19.6])for(const h of [5,8.4])nw.win(N(v),h,h+1.9,2.6,{parts:4})
 nw.win(N(-47.5),8,10.4,1.3);nw.face(N(-48.1),N(-46.9),5,5.8,.08,0x59646a);nw.solid(N(-49.9),N(-49.8),.3,12,.03,.14,0x8b8d8a)
}
// --- Brown-brick flats, four floors, low slate roof, flats patched with white render.
const flatsC={floors:4,storey:2.8,plinth:1,wall:0x8d7659,base:0xb9b4aa,trim:0x6d655b,roofColor:0x6e6c68,parapet:.1,
 front:['.WsWWwWsWWwWsWwW','.gswggwsggwgsgwg','ggswggwsgxwgsgwg','ggswgxwsggwgsgwg'],back:'wWwwWwWwwWwWwwWw',end:['.w..','.ww.'],
 balcony:[0xe2e2de,0xd5d6d3,0xdcdcd8,0x5f4746,0x8f9698],frames:[0xf3f2ee],face:[-2155,225]}
function brickC(p,t){
 run(flatsC,p,t)
 const y=top(t,p);gable(t,p,y+12.5,1.9,0x67655f,.7)
 const f=wall(t,[-2139.4,192.68],[-2186.3,220.97],y),e=wall(t,[-2146.55,181.44],[-2139.4,192.68],y)
 if(!t.detail){
  f.solid(.25,4,-1,3.6,0,1.25,0xcfcac4);f.solid(.25,4,3.72,6.5,0,1.3,0xd3d5d4)
  f.solid(.1,4.15,3.58,3.72,0,1.45,0x4b4744);f.solid(.1,4.15,6.5,6.62,0,1.5,0x4b4744)
  e.face(5.9,e.L,-1,3.75,.06,0xcdc7c1);e.face(0,e.L,3.75,3.87,.07,0x55504b)
  for(const u of [9,22,35,48]){const q=f.at(u,0,-5);box({...t,ground:()=>y},[q[0],q[2]],[1,.6],1,.7,12.5,14.9,0x85796c)}
  return
 }
 const g=wall(t,f.at(.25,0,1.3).filter((_,i)=>i!==1),f.at(4,0,1.3).filter((_,i)=>i!==1),y)
 g.win(1,1.7,3.1,.9);g.win(2.8,1.7,3.1,1);g.win(1.7,4.5,5.9,1.6,{parts:3})
 e.win(8.3,1.85,3.3,1.5,{parts:3});e.solid(6,6.7,5,5.55,.02,.34,0xe3e4e0)
 f.solid(.02,.14,-.5,12.4,.02,.14,0x6c6a66);f.solid(4.4,4.52,-.5,12.4,.02,.14,0x6c6a66)
 for(const [u,U,h,H] of [[1,1.9,9,10],[3.5,4.4,6.8,7.3],[10,11.4,10.8,11.6],[.4,1,4.2,5.1]])e.face(u,U,h,H,.02,0xa08e74)
}
const poles=[[-1949.8,225.8],[-1975.3,208.8],[-1999.8,192.2],[-2021,183.3],[-2048,174]]
const prop=(at,draw)=>({at,draw})
export default {
 id:'s04',
 route:[[-1938,228],[-1963,211.3],[-1983,198],[-2007.8,181.4],[-2013,178.7],[-2019.8,178.3],[-2037.2,182.2],[-2046.4,181],[-2051.2,178.7],[-2053.9,174.9],[-2085,193.2],[-2108.4,207],[-2121.1,188.8]],
 buildings:[
  
  
  {at:[-2040,135],draw:dormitory},
  {at:[-2009.5,159],draw:shed},
  {at:[-2050,225],draw:kindergarten},
  // White-rendered end seen past the kindergarten at 226 s. Its long sides were not seen.
  {at:[-1990,258],floors:1,storey:3.2,plinth:.3,wall:0xc4c6c4,base:0x8f918d,trim:0x77736b,roofColor:0x6c6a66,front:'.w.w.w.w.w.',back:'.w.w.w.w.w.',end:'.'},
  
  // Red-brown brick, end wall with two window columns at 255 s, white balconies on the street side.
  {at:[-2180,148],floors:4,storey:2.8,plinth:1.1,wall:0x6c5549,base:0x6b5a50,trim:0x4b3a33,roofColor:0x62605c,parapet:.5,
   front:'.ww.gswgwswgwswg',back:'wwwwwwwwwwwwwwww',end:['WwsWwWwsWwWwsWwW','gwswgwgswgwgswgg'],balcony:[0xe2e2de,0xd9dad6,0xb4b6b2],frames:[0xf3f2ee],face:[-2150,200]}
 ],
 props:[
  prop([-2092,172],palaceRear),
  prop([-1990,203],t=>{
   for(const [a,b] of panels([[-1971.5,212.5],[-2010.5,186.6],[-2022,186.2],[-2038,188.4],[-2050,193],[-2062,200]],2.9))fence(t,[a,b],{type:'bars',h:1.7,color:0x46443c,post:9,postColor:0x3b3a34})
   // White bark over the trunks drawn by the shared bare-tree helper (same axis, 2 cm thicker).
   for(const [x,z,h] of birches){
    const e=x*7+z*11,k=.24+.07*sin(e),r=2.4,y=t.ground(x,z),at=(d,q)=>[x+r*d*cos(e)+.28*q*sin(e),y+h*q,z+r*d*sin(e)+.34*q*cos(e)]
    const A=at(0,-.01),B=at(.055,k),D=at(.14,.74),m=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
    if(!t.detail){tube(t,A,B,h*.021+.03,0xb4b3ab,8,h*.014+.03);tube(t,B,m(B,D,.8),h*.014+.03,0xa9a8a0,6,.1);continue}
    for(let i=0;i<14;i++){const c=m(A,B,.08+i*.065),R=h*.021+.04-i*.006,a=i*2.3;t.quad(...[[-.5,-.09],[.5,-.05],[.45,.07],[-.5,.05]].map(([p,q])=>[c[0]+R*1.06*cos(a+p),c[1]+q,c[2]+R*1.06*sin(a+p)]),0x35322e,1,.9)}
   }
  }),
  prop([-1985,206],t=>poles.forEach((o,i)=>pole(t,o,{h:8.6,white:i===1,arm:i===2?[.55,-.83]:i===4?[-.9,.4]:undefined}))),
  prop([-2000,191],t=>{wires(t,poles,{h:8.3,count:3});wires(t,[poles[4],uv(15.6,-60.5)],{h:8.2,count:2,sag:.3})}),
  // Dumped branches by the gravel turning, then brambles behind the fence.
  prop([-1965,217],t=>{
   scrub(t,[[-1957,224,1.1],[-1961,222,1.3],[-1965.5,217.8,1],[-1970,217,1.2]],{h:1.2,w:1.9,color:0x4b4237})
   const q=[];for(let i=0;i<36;i++){const s=i%12*4.4+2,d=8+Math.floor(i/12)*4.6+1.5*sin(i*5);q.push([-1969-s*.83-d*.556,210-s*.556+d*.831,.8+.35*sin(i*3)])}
   scrub(t,q.filter(([x,z])=>x>-2034||z<205),{h:1.6,w:2.9})
  }),
  prop([-1995,216],t=>{spruce(t,[-1995,216],13);spruce(t,[-1991,230],13,2)}),
  prop([-2047,196],t=>{spruce(t,[-2046.5,195],16,3.4);spruce(t,[-2052,198.5],14,3);scrub(t,[[-2043,193],[-2056,201],[-2061,203],[-2068,206],[-2075,209]],{h:1,w:1.8})}),
  // Gravel turning at the kindergarten gate, parking strip opposite the palace rear, street to the south-west.
  prop([-1963,217],t=>pave(t,[-1966,212.5],[-1972,222],-3.5,3.5,.1,0x7c766c)),
  prop([-2083,199],t=>pave(t,[-2066,182],[-2103,203.9],-8.6,-3.2,.12,0x74726d)),
  prop([-2068,172],t=>pave(t,[-2061,177],[-2071,160.2],-2,10.5,.16,0x6b6a67)),
  prop([-2109,210],t=>pave(t,[-2105.5,207.5],[-2115,217.5],-2.2,3.2,.2,0x6b6a67)),
  // The terrain mesh cuts through the lane at the bend. A raised skin keeps the asphalt whole.
  prop([-2062,180],t=>pave(t,[-2054.5,175.2],[-2075,187.3],-1.75,1.75,.27,0x696968)),
  prop([-2133,168],t=>pave(t,[-2121.5,188.5],[-2150,141],-2.8,2.8,.15,0x666665)),
  prop([-2116,211],t=>{bins(t,[-2114.3,208.8],[.5,.86],{n:2,roof:0x3c3a33});bins(t,[-2113.5,215.5],[.5,.86],{n:2,roof:0x3c3a33})}),
  prop([-2108,217],t=>{pole(t,[-2107.5,217.5],{h:7});pole(t,[-2119.3,199.2],{h:8.5,color:0x4c443c});wires(t,[[-2107.5,217.5],[-2119.3,199.2]],{h:6.9})}),
  // Golden weeping willow behind the parked cars, 244-250 s.
  prop([-2087,213],t=>{
   if(t.detail)return
   const x=-2087,z=213,y=t.ground(x,z);tube(t,[x,y-.1,z],[x,y+5.5,z],.24,0x5d5140,6,.12)
   for(let i=0;i<170;i++){const a=i*2.4,r=3.6*Math.sqrt((i+1)/170),h=8.6-r*.75+.5*sin(i*7),l=min(h-.5,3+2*sin(i*3)**2),X=x+r*cos(a),Z=z+r*sin(a),w=.14
    t.tri([X-w*sin(a),y+h,Z+w*cos(a)],[X+w*sin(a),y+h,Z-w*cos(a)],[X+.3*cos(a),y+h-l,Z+.3*sin(a)],0x8b7a3c,1,.75+.3*(i%5)/5)}
  }),
  prop([-2100,216],t=>scrub(t,[[-2078,208,1],[-2083,211],[-2091,214],[-2096,217,1.2],[-2101,219,1.1],[-2106,222,1],[-2113,221]],{h:1.1,w:2.2})),
  prop([-2160,209],t=>{hedge(t,[[-2144.6,180],[-2136.6,192.6],[-2138.4,194.7]],{h:1.1});hedge(t,[[-2143,197.4],[-2184,222.2]],{h:1})}),
  prop([-2131,200],t=>sign(t,[-2130.5,200.3],[.86,-.5],{shape:'triangle',h:2.9,size:1})),
  prop([-2147,153],t=>{const o=[-2148.5,153];pole(t,o,{h:8.5,color:0x4f5350,arm:[.86,-.5]});pole(t,[o[0]-.02,o[1]],{h:8.5,color:0x4f5350,arm:[-.86,.5]})})
 ],
 trees:[...birches.map(([x,z,h])=>[x,z,h,2.4]),
  [-1960,205.5,7,2],[-2019,167.5,4.6,2],[-2031,172.5,15,3],
  [-2119,203.5,11,3],[-2120.5,209,11,3],[-2096,223,12,4],[-2104,226,13,4],[-2112,228,12,4],[-2123,223,12,3.5],[-2131,215,12,3.5],[-2070,213,11,3],
  [-2110,190,11,2.5],[-2123,176.5,12,4],[-2128,168,13,4],[-2133,159.5,12,4],[-2138.5,150.5,12,4],
  [-2151,164,8,2.4],[-2147,170,7,2]]
}
