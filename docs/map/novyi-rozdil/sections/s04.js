// Survey drive 212-264 s: lane from the silicate-brick flats past the dormitory and
// the derelict kindergarten, round the back of the palace of culture, to the turn
// at the brick flats. Seen: flats B 212-223, dormitory 212-229, kindergarten 221-228,
// palace rear 229-248, its north-west side 257-261, bins 248-253, flats C and D 249-264.
// Estimated: storey heights (2.8-2.9 m), palace rear eaves 12.6 m and ridge 16.4 m,
// kindergarten wall 3.1 m with a 3.5 m roof structure, tree heights and positions (+-3 m).
// Sides not seen from the car (courtyard sides, far ends) repeat the visible pattern.
import {block} from '../block.js?v=sv12'
import * as P from '../props.js?v=sv12'
import {level,aged,courses,band,kerb,turf,blot,puddle,bush,thicket,rough,LAWN,SOIL,TAR} from './s05.js?v=sv12'
const {box,tube,pole,wires,fence,spruce,hedge,bins,sign,thuja}=P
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
// --- Dormitory: seven floors, blank end to the lane with a stack of corridor balconies.
function dormitory(p,o){
 const t=level(o,p,.1)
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
function kindergarten(p,o){
 const t=o
 run({floors:1,storey:2.5,plinth:.3,parapet:.3,wall:0xb4a394,base:0x958a7d,trim:0x7a6454,roofColor:0x6c655c,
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
 w.face(0,21,2.55,2.95,.14,0x7c6455)
 // Plaster lost down to darker render.
 for(const [u,U,h,H] of [[21.5,24,1.6,2.6],[29,32,.2,1],[38,41,1.9,2.6],[43,47,.1,.7],[7.6,8.4,.3,1.3]])w.face(u,U,h,H,.02,0x8b7768)
}
// --- Rear of the palace of culture. The front model in landmarks.js stops 8.4 m short of the
// mapped back wall. This prop fills that gap with the stage end and dresses the two plain sides.
const a0=-.54,S=sin(a0),C=cos(a0),O=[-2123,125]
const uv=(u,v)=>[O[0]+u*C+v*S,O[1]+u*S-v*C]
function palaceRear(t){
 const y=t.ground(...O),back=-68.4,front=-60.27,col=0x9d998d,stain=0x827e73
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
  end.solid(-.1,end.L+.1,5.62,5.77,0,.22,0x6f6b62);end.face(0,end.L,5.1,5.62,.02,0x8a8579);end.face(0,end.L,.6,1.3,.045,0x8b887c)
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
 for(let i=0;i<46;i++){const r=k=>{const q=sin(i*12.9+k*78.2)*4375.8;return q-Math.floor(q)},w=i%2?end:se,u=i%2?r(1)*29:V(front)+r(1)*7.5,top=r(2)<.5?12-r(3):5.5,l=.6+2.4*r(4)
  w.face(u,u+.1+.35*r(5),top>6?top-l:top-l*.6,top,.04,i%3?0x8f8b80:0x87837a)}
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
const poles=[[-1949.8,225.8],[-1975.3,208.8],[-1999.8,192.2],[-2021,183.3],[-2048,174]]
const prop=(at,draw)=>({at,draw})
const lane=[[-1932,232],[-1963,211.3],[-1983,198],[-2007.8,181.4],[-2013,178.7],[-2019.8,178.3],[-2037.2,182.2],[-2046.4,181],[-2051.2,178.7],[-2054,175.6]]
// Ground colour away from the asphalt: brown thicket behind the kindergarten fence, lawn elsewhere.
function green(x,z){
 const s=(-1938-x)*.83+(228-z)*.556
 // Leave out the cells that lie wholly under the lane.
 for(const q of [lane,[[-2054,175.6],[-2108.4,207]]])for(let i=1;i<q.length;i++){const [a,b]=q[i-1],u=q[i][0]-a,v=q[i][1]-b,k=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(hypot(x-a-u*k,z-b-v*k)<1.1)return 0}
 if(x>-2066&&z>186+max(0,(x+2010)*.667)+1.8*sin(x*.9)+1.2*sin(x*.37+z)&&!(x>-1975&&z<218))return 0x5a5340
 if(x<-2119&&z>203-(x+2119)*-.58)return 0
 return s>-4?LAWN:0
}
export default {
 id:'s04',
 pave:false,
 route:[[-1938,228],[-1963,211.3],[-1983,198],[-2007.8,181.4],[-2013,178.7],[-2019.8,178.3],[-2037.2,182.2],[-2046.4,181],[-2051.2,178.7],[-2053.9,174.9],[-2085,193.2],[-2108.4,207],[-2121.1,188.8]],
 buildings:[
  
  
  {at:[-2040,135],draw:dormitory},
  {at:[-2009.5,159],draw:shed},
  {at:[-2050,225],draw:kindergarten},
  // White-rendered end seen past the kindergarten at 226 s. Its long sides were not seen.
  {at:[-1990,258],floors:1,storey:3.2,plinth:.3,wall:0xc4c6c4,base:0x8f918d,trim:0x77736b,roofColor:0x6c6a66,front:'.w.w.w.w.w.',back:'.w.w.w.w.w.',end:'.'},
  
  // Red-brown brick, end wall with two window columns at 255 s, white balconies on the street side.
  {at:[-2180,148],draw(p,o){const t=level(o,p);run({floors:4,storey:2.8,plinth:.9,wall:0x78635a,base:0x776a62,trim:0x54443d,roofColor:0x62605c,parapet:.5,
   front:'.ww.gswgwswgwswg',back:'wwwwwwwwwwwwwwww',end:['WwsWwWwsWwWwsWwW','gwswgwgswgwgswgg'],balcony:[0xe2e2de,0xd9dad6,0xb4b6b2],frames:[0xf3f2ee],face:[-2150,200]},p,t);courses(t,p,.9,12,0x6b574e)}}
 ],
 props:[
  prop([-2092,172],palaceRear),
  prop([-1990,203],t=>{
   for(const [a,b] of panels([[-1971.5,212.5],[-2010.5,186.6],[-2022,186.2],[-2038,188.4],[-2050,193],[-2062,200]],2.9))fence(t,[a,b],{type:'bars',h:1.7,color:0x46443c,post:9,postColor:0x3b3a34})
   if(P.birch){for(const [x,z,h] of birches)P.birch(t,[x,z],h,2.7);return}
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
  // --- Ground: grass everywhere, brambles and leaf litter round the kindergarten, pale wet
  // asphalt with worn kerbs. No pavements on the lane, 212-238 s.
  ...[[-1985,230,-2035,161,-1936,287],[-2085,225,-2116,161,-2035,287],[-2070,160,-2116,125,-2035,161],[-2135,165,-2176,135,-2116,183]].map(([x,z,...b])=>prop([x,z],t=>turf(t,b,green,(x,z)=>lane.some(q=>hypot(q[0]-x,q[1]-z)<16)))),
  prop([-1985,198],t=>{
   band(t,lane,-2.15,2.15,.17,TAR);aged(t,lane,2.1)
   kerb(t,lane,2.2,{gaps:[[24,38],[96,101],[131,170]]});kerb(t,lane,-2.2,{gaps:[[31,40],[84,97],[147,151]]})
   // Side drive to the silicate-brick flats, 215 s, the dormitory drive, the gravel turning by the gate.
   band(t,[[-1966,207],[-1972,199]],-3,3,.15,0x787672);band(t,[[-2013,178],[-2001.5,156.5],[-1999,142]],-2.1,2.1,.15,0x7b7a79)
   band(t,[[-1966,212.5],[-1972,222]],-3.5,3.5,.14,0x736d63)
   // Washed-out soil and leaves along the kerbs.
   for(const [x,z,a,b,c] of [[-1950,222.6,4,.8,0x5b5242],[-1979,202.6,5,.7,0x5f5743],[-1957,210,3,.6,0x5a5140],[-1996,185.6,4,.7,0x5f5743],[-2002,188.5,5,1,0x564d3d],[-2034,185.5,5,1.3,0x5b5140],[-2044,184.8,4,1,0x544b3b]])blot(t,[x,z],[-.83,-.556],a,b,.15,c)
   puddle(t,[-1961,211.5],[-.83,-.556],1.5,.4,.19);puddle(t,[-2030,181.6],[-.97,-.2],1.3,.35,.19);puddle(t,[-2055.5,177.3],[-.8,.5],1.2,.3,.2)
  }),
  prop([-2083,188],t=>{
   // Palace rear: asphalt right up to the wall with a low kerb, parking strip opposite, 239-252 s.
   const q=[[-2054.5,175.2],[-2108.4,207]]
   band(t,q,-2.15,2.15,.27,TAR);aged(t,q,2.1,.29);band(t,[[-2061,179],[-2110,207.9]],-9.3,-2.3,.2,0x7c7b7b);kerb(t,[[-2061,179],[-2106,205.5]],-2.25,{h:.38})
   band(t,[[-2074,186.6],[-2110,207.9]],2.3,8.4,.19,0x777572);band(t,[[-2074,186.6],[-2110,207.9]],2.15,2.6,.3,0x9a978f);blot(t,[-2054,179.4],[-.86,.5],6,1.9,.242,TAR);kerb(t,[[-2046.8,183.2],[-2050,182.9],[-2053.5,182.2],[-2056.5,181.5],[-2058.9,180.6]],.01,{h:.34});kerb(t,[[-2060,178.4],[-2073,186]],2.3,{h:.36})
   band(t,[[-2061,177],[-2071,160.2],[-2091,126]],-2.3,10,.16,0x757474)
   for(const k of [14,31,44])puddle(t,[-2054.5-k*.861,175.2+k*.508-1.2],[-.861,.508],1.4,.4,.3)
   // Soil heap with cut grass behind the parked cars.
   blot(t,[-2068,189],[-.86,.5],5,1.6,.15,SOIL);for(const [x,z] of [[-2066,188.5],[-2070,190.5],[-2073,193]])bush(t,[x,z],.8,1,0x5b4b40)
  }),
  prop([-2133,168],t=>{
   // Corner at the bins and the street past the palace side, 251-262 s.
   band(t,[[-2105.5,207.5],[-2115,217.5]],-2.2,3.2,.2,0x6f6e6c);band(t,[[-2108.4,207],[-2121.3,188.6]],-2.5,2.4,.19,TAR);band(t,[[-2121.1,189.4],[-2150,141]],-2.8,2.8,.18,0x828281);aged(t,[[-2123,186.2],[-2149,142.6]],2.7,.2)
   kerb(t,[[-2112,206.5],[-2119,196.3]],2.3);kerb(t,[[-2110.3,201.5],[-2120,187]],-2.5,{h:.3})
   kerb(t,[[-2121.5,188.6],[-2150,141]],-2.9);kerb(t,[[-2124.5,183.6],[-2150,141]],2.9)
   // Path along the palace side and the strip of soil under the limes.
   band(t,[[-2112,190],[-2137,148]],-1,1,.15,0x8a877f);blot(t,[-2126,173],[-.5,-.86],13,1.6,.145,0x5d5643,2.2);puddle(t,[-2127,178.5],[-.5,-.86],1.8,.4,.2)
   rough(t,[[-2126,188],[-2142,161]],{w:1.4,h:.3,color:0x857b56,green:.6})
  }),
  prop([-1960,216],t=>{
   rough(t,[[-1940,229.6],[-1958,217.6]],{w:1.8,h:.4,color:0x84795a});rough(t,[[-1944,219],[-1962,207]],{w:2,h:.4,color:0x867d58,green:.5});rough(t,[[-1975,207],[-2005,187]],{w:2,h:.4,color:0x7f7550});rough(t,[[-2016,182.5],[-2034,186]],{w:2,h:.35,color:0x6f6549,green:.15})
   for(const [x,z,h] of [[-1948,214,1.6],[-1952,211.5,1.3],[-1945,216,1.8],[-1976,199,1],[-2017,169,1.2]])bush(t,[x,z],h,h*.8,0x62544a)
   thicket(t,[[-1950.5,213.4],[-1956,209.7]],{h:1.2,w:1.1})
  }),
  prop([-2116,211],t=>{bins(t,[-2114.3,208.8],[.5,.86],{n:2,roof:0x3c3a33});bins(t,[-2113.5,215.5],[.5,.86],{n:2,roof:0x3c3a33})}),
  prop([-2108,217],t=>{pole(t,[-2107.5,217.5],{h:7});pole(t,[-2119.3,199.2],{h:8.5,color:0x4c443c});wires(t,[[-2107.5,217.5],[-2119.3,199.2]],{h:6.9})}),
  // Golden weeping willow behind the parked cars, 244-250 s.
  prop([-2087,213],t=>{
   if(P.willow){P.willow(t,[-2087,213],9,4.2,0x8f7f45);return}
   if(t.detail)return
   const x=-2087,z=213,y=t.ground(x,z);tube(t,[x,y-.1,z],[x,y+5.5,z],.24,0x5d5140,6,.12)
   for(let i=0;i<170;i++){const a=i*2.4,r=3.6*Math.sqrt((i+1)/170),h=8.6-r*.75+.5*sin(i*7),l=min(h-.5,3+2*sin(i*3)**2),X=x+r*cos(a),Z=z+r*sin(a),w=.14
    t.tri([X-w*sin(a),y+h,Z+w*cos(a)],[X+w*sin(a),y+h,Z-w*cos(a)],[X+.3*cos(a),y+h-l,Z+.3*sin(a)],0x8b7a3c,1,.75+.3*(i%5)/5)}
  }),
  prop([-2100,216],t=>scrub(t,[[-2078,208,1],[-2083,211],[-2091,214],[-2096,217,1.2],[-2101,219,1.1],[-2106,222,1],[-2113,221]],{h:1.1,w:2.2})),
  prop([-2147,153],t=>{const o=[-2148.5,153];pole(t,o,{h:8.5,color:0x4f5350,arm:[.86,-.5]});pole(t,[o[0]-.02,o[1]],{h:8.5,color:0x4f5350,arm:[-.86,.5]})})
 ],
 trees:[...(P.birch?[]:birches).map(([x,z,h])=>[x,z,h,2.4]),
  [-1960,205.5,7,2],[-2019,167.5,4.6,2],[-2031,172.5,15,3],
  [-2119,203.5,11,3],[-2120.5,209,11,3],[-2096,223,12,4],[-2104,226,13,4],[-2112,228,12,4],[-2123,223,12,3.5],[-2131,215,12,3.5],[-2070,213,11,3],
  [-2110,190,11,2.5],[-2123,176.5,12,4],[-2128,168,13,4],[-2133,159.5,12,4],[-2138.5,150.5,12,4],
  [-2151,164,8,2.4],[-2147,170,7,2]]
}
