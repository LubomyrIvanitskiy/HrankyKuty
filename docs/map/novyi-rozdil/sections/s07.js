// Survey drive, seconds 524-614: past the white school of arts (drawn by music.js),
// the green two-storey school beside it, and the cottage street to the west.
// Camera positions at 582-602 s were fitted to the mapped house corners. The water
// tower was triangulated from four frames (582, 594, 598, 602): about 7.4 m across
// and 20 m high. Eave heights, roof pitches, yard depths and every elevation that
// faces away from the street are estimates.
import * as P0 from '../props.js?v=sv13'
const {box,tube,pole,wires,fence,spruce,thuja,hedge,sign,shade}=P0
const {hypot,min,max,cos,sin,PI,ceil,round}=Math
// Ground helpers shared with s08. Surface tags of the map shader: 2.25 grainy soil
// and grass, 1 plain paint.
//
export const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q)}
// Smooth grey asphalt takes tag 1.
// Strip between offsets l and r along f(s,o). rag makes the edges uneven, alt is a
// second colour scattered over it, h may slope from left to right.
export const lay=(t,f,a,b,l,r,h,c,{n=max(1,ceil(Math.abs(r-l)/2.5)),step=2.5,tag=2.25,rag=[0,0],alt,mix=.3,vary=.14}={})=>{
 if(t.detail)return
 const H=[].concat(h),h0=H[0],h1=H[1]??h0,m=max(1,ceil((b-a)/step))
 const q=(i,j)=>{const s=a+(b-a)*i/m,e=j===0?rag[0]:j===n?rag[1]:0,o=l+(r-l)*j/n+e*(rnd(s*.37+l,j)-.5)*2,[x,z]=f(s,o);return [x,t.ground(x,z)+h0+(h1-h0)*j/n,z]}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=rnd(a+i*3.7,j+l);t.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),alt!=null&&k<mix?alt:c,tag,1-vary/2+vary*rnd(i+a,j*5+r))}
}
// Irregular blot on the road: repair patch or puddle.
export const blot=(t,[x,z],[dx,dz],a,b,h,c,tag=1)=>{
 if(t.detail)return
 const l=hypot(dx,dz),q=i=>{const k=(.72+.5*rnd(x+i%9,z)),u=a*k*cos(i*2*PI/9),v=b*k*sin(i*2*PI/9),X=x+(dx*u-dz*v)/l,Z=z+(dz*u+dx*v)/l;return [X,t.ground(X,Z)+h,Z]}
 for(let i=0;i<9;i++)t.tri([x,t.ground(x,z)+h,z],q(i),q(i+1),c,tag)
}
export const puddle=(t,o,d,a,b,h)=>blot(t,o,d,a,b,h,0x8f9397,1)
// Planting models come from the shared file; older copies of it lack some of them.
export const shrub=P0.shrub||(()=>{}),verge=P0.verge||(()=>{}),birch=P0.birch||((t,o,h=12)=>{if(!t.detail)tube(t,[o[0],t.ground(...o),o[1]],[o[0],t.ground(...o)+h,o[1]],.17,0xc9c7bf,6,.05)})
export const way=p=>(s,off=0)=>{
 let i=1,L
 for(;;i++){L=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(s<=L||i===p.length-1)break;s-=L}
 const dx=(p[i][0]-p[i-1][0])/L,dz=(p[i][1]-p[i-1][1])/L
 return [p[i-1][0]+dx*s+dz*off,p[i-1][1]+dz*s-dx*off]
}
export const tone={grass:0x666c47,lawn:0x616c45,straw:0x857c5e,litter:0x6c6150,soil:0x4f443a,road:0x82817e,patch:0x706f6c,sand:0x8d8676}
// Street axes: point at s metres along, o metres to the given side.
const axis=([x,z],[u,v],side)=>{const l=hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
 return (s,o=0)=>[x+a*s-side*b*o,z+b*s+side*a*o]}
const W=axis([-2843,557.6],[-2994,602.4],-1)  // west from the crossing, o>0 is the north side
const E=axis([-2843,557.6],[-2770,531.2],1)   // east from the crossing, o>0 is the north side
const N=axis([-2884,425],[-2843,557.6],1)     // north to the crossing, o>0 is the west side
const white=0xe9e7df,pane=[0x46535b,0x56646b,0x3d4a52]

// Gabled, half-hipped or hipped house over a four-sided outline. Local axes:
// u to the right as seen from the street, v towards the street, h above ground.
function house(p,t,s){
 const near=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],O=near(near(p[0],p[2]),near(p[1],p[3]))
 const sides=p.map((a,i)=>{const b=p[(i+1)%4],m=near(a,b),l=hypot(m[0]-O[0],m[1]-O[1]);return {n:[(m[0]-O[0])/l,(m[1]-O[1])/l],l}})
 const best=sides.reduce((a,b)=>a.n[0]*s.face[0]+a.n[1]*s.face[1]>b.n[0]*s.face[0]+b.n[1]*s.face[1]?a:b)
 const n=best.n,r=[-n[1],n[0]],V=best.l,U=sides.reduce((a,b)=>Math.abs(a.n[0]*n[0]+a.n[1]*n[1])<Math.abs(b.n[0]*n[0]+b.n[1]*n[1])?a:b).l
 const ys=[...p,...s.probe||[]].map(q=>t.ground(...q)),Y=max(...ys),low=min(...ys)-Y-.8
 const P=(u,v,h)=>[O[0]+r[0]*u+n[0]*v,Y+h,O[1]+r[1]*u+n[1]*v]
 // f: front, r: right end, b: back, l: left end. x runs left to right from the middle.
 const at=(k,x,h,d=0)=>k==='f'?P(x,V+d,h):k==='r'?P(U+d,-x,h):k==='b'?P(-x,-V-d,h):P(-U-d,x,h)
 const light={f:.9,r:.97,b:.82,l:.86}
 const wear=k=>Math.abs((k==='f'||k==='b'?r:n)[0])>.7?1.2:1.35
 const rect=(k,a,b,h,H,d,c,z=1)=>t.quad(at(k,a,h,d),at(k,b,h,d),at(k,b,H,d),at(k,a,H,d),c,!t.detail&&H-h>1.5&&s.worn?.includes(k)?wear(k):1,light[k]*z)
 const win=(k,x,h,w=1.2,H=1.4,parts=2,frame=white)=>{
  if(!t.detail){rect(k,x-w/2,x+w/2,h,h+H,.04,0x4b575d);return}
  rect(k,x-w/2-.1,x+w/2+.1,h-.1,h+H+.1,.05,frame)
  for(let i=0;i<parts;i++)rect(k,x-w/2+i*w/parts+.04,x-w/2+(i+1)*w/parts-.04,h+.05,h+H-.05,.07,pane[(i+round(x*3+h)+300)%3])
  rect(k,x-w/2-.15,x+w/2+.15,h-.16,h-.09,.12,frame,.9)
 }
 // Ridge along u by default, along v when s.turn is set.
 const L=s.turn?V:U,B=s.turn?U:V,Q=(a,b,h)=>s.turn?P(b,a,h):P(a,b,h)
 const {eave:e,ridge:R,half=R,cut=(R-half)*.9,over=.45}=s,slope=(R-e)/B
 const ends=s.turn?['f','b']:['r','l'],long=s.turn?['r','l']:['f','b']
 if(!t.detail){
  for(const k of long){const l=k==='f'||k==='b'?U:V;rect(k,-l,l,low,e,0,s.walls?.[k]??s.wall);rect(k,-l,l,low,s.plinth??.5,.05,s.base)}
  const vh=B*(R-half)/(R-e)
  for(const k of ends){
   const c=s.walls?.[k]??s.wall
   rect(k,-B,B,low,e,0,c);rect(k,-B,B,low,s.plinth??.5,.05,s.base)
   if(half>e)t.quad(at(k,-B,e),at(k,B,e),at(k,vh,half),at(k,-vh,half),c,1,light[k])
   if(half===R)t.tri(at(k,-B,e),at(k,B,e),at(k,0,R),c,1,light[k])
  }
  const A=L+over,C=A-cut,b=B+over,h=e-slope*over,hh=half<=e?b:vh,hy=half<=e?h:half
  for(const g of [1,-1]){
   const z=g>0?1:.84,c=s.roof
   t.quad(Q(-A,g*b,h),Q(A,g*b,h),Q(A,g*hh,hy),Q(-A,g*hh,hy),c,2,z)
   t.quad(Q(-A,g*hh,hy),Q(A,g*hh,hy),Q(C,0,R),Q(-C,0,R),c,2,z)
   t.tri(Q(g*A,hh,hy),Q(g*A,-hh,hy),Q(g*C,0,R),c,2,.92)
   const trim=s.trim??white,board=(i,j)=>t.quad(i,j,[j[0],j[1]-.18,j[2]],[i[0],i[1]-.18,i[2]],trim,1,.9)
   board(Q(-A,g*b,h),Q(A,g*b,h))
   for(const q of [A,-A])if(half>e){board(Q(q,g*b,h),Q(q,g*hh,hy))}
  }
  for(const [u,v,H=R+.7,w=.5,c=0x6d5448] of s.chimneys||[]){
   const o=P(u,v,0),o2=[o[0],o[2]];box({...t,ground:()=>Y},o2,r,w,w,e,H,c);box({...t,ground:()=>Y},o2,r,w+.14,w+.14,H,H+.1,0x4a4846)
  }
 }
 // Smaller gable facing the street: dormer, or porch when out>0 and foot=ground.
 const cross=({u,w,out=0,foot=e,eave:E2,ridge:R2,wall=s.wall,roof=s.roof,window:q})=>{
  const a=u-w/2,b=u+w/2,v=V+out,back=h=>h<=e?V:V*(R-h)/(R-e)
  if(!t.detail){
   rect('f',a,b,foot,E2,out,wall);t.tri(at('f',a,E2,out),at('f',b,E2,out),at('f',u,R2,out),wall,1,.9)
   for(const k of [a,b])t.quad(P(k,v,foot),P(k,v,E2),P(k,back(E2)-.05,E2),P(k,back(max(foot,e)),foot),wall,1,.8)
   for(const g of [-1,1]){const k=u+g*(w/2+.3),y=E2-.3*(R2-E2)/(w/2)
    t.quad(P(k,v+.35,y),P(u,v+.35,R2+.05),P(u,back(R2)-.1,R2+.05),P(k,back(y)-.1,y),roof,2,g>0?1:.86)
    t.quad(P(k,v+.36,y),P(u,v+.36,R2+.05),P(u,v+.36,R2-.15),P(k,v+.36,y-.2),s.trim??white,1,.9)}
  }
  if(q){const [h,ww,H]=q,o=(d,x,y)=>at('f',x,y,out+d)
   const r2=(x0,x1,y0,y1,d,c)=>t.quad(o(d,x0,y0),o(d,x1,y0),o(d,x1,y1),o(d,x0,y1),c,1,.95)
   if(t.detail){r2(u-ww/2-.1,u+ww/2+.1,h-.1,h+H+.1,.05,white);r2(u-ww/2,u-.04,h,h+H,.07,pane[0]);r2(u+.04,u+ww/2,h,h+H,.07,pane[1])}
   else r2(u-ww/2,u+ww/2,h,h+H,.04,0x4b575d)}
 }
 for(const q of s.windows||[])win(...q)
 for(const c of s.cross||[])cross(c)
 const local=(u,v)=>{const q=P(u,v,0);return [q[0],q[2]]}
 s.extra?.({P,at,rect,win,local,r,n,U,V,Y,low,flat:{...t,ground:()=>Y}},t)
}
const H=(at,s,extra={})=>({at,...extra,draw:(p,t)=>house(p,t,s)})
const south=[-.29,-.95]

// 552-568 s. Two storeys, lime stripes through the window bays, a raised middle
// with an attic light, a deep porch on two dark columns, bare plaster on the ends.
const green=0x93b48b,lime=0xbdc796,plaster=0xb6b3ab
// The yard climbs towards the porch, so the floor level is taken from there too.
const school={probe:[[-2803,517.8],[-2797.3,520],[-2805.5,523.8]],face:[.4,.91],eave:7.9,ridge:11,half:7.9,cut:7.6,plinth:.7,base:0xaaa79d,worn:'lr',wall:green,walls:{r:plaster,l:plaster},roof:0x4d4b4d,trim:0x6a6765,over:.55,
 chimneys:[-15,-11,-6.5,6,9,14,17].map((u,i)=>[u,i%2?-1.8:-2.6,11.4+i%3*.3,i%3?.7:1.1,0x77594d]),
 windows:[...[-2,-1,0,1,2].flatMap(i=>[-14.1,14.1].flatMap(c=>[1.5,4.9].map(h=>['f',c+i*3.45,h,1.85,1.75,3]))),
  ...[-2.35,0,2.35].map((x,i)=>['f',x,5,i===1?1.8:1,1.75,i===1?3:2]),
  ...['l','r'].flatMap(k=>[1.5,4.9].map(h=>[k,-1,h,1.1,1.6,2])),
  ...Array.from({length:12},(_,i)=>i-5.5).flatMap(i=>[1.5,4.9].map(h=>['b',i*3.6,h,1.7,1.7,3]))],
 extra({P,rect,at,flat,local,r,V},t){
  const o=.28
  if(!t.detail){
   for(const c of [-14.1,14.1])for(let i=-2;i<3;i++)rect('f',c+i*3.45-1,c+i*3.45+1,.7,7.72,.018,lime)
   // Middle bay rises through the eave as a gable.
   const q=(a,b,h,H,d,c)=>rect('f',a,b,h,H,d,c)
   q(-3.9,3.9,.7,8.7,o,green)
   t.tri(at('f',-3.9,8.7,o),at('f',3.9,8.7,o),at('f',0,10.4,o),green,1,.9)
   for(const u of [-3.9,3.9])t.quad(P(u,V+o,.7),P(u,V+o,8.7),P(u,V-3,8.7),P(u,V-3,.7),green,1,.78)
   for(const g of [-1,1])t.quad(P(g*4.1,V+o+.15,8.62),P(0,V+o+.15,10.5),P(0,V-4.5,10.5),P(g*4.1,V-4.5,8.62),0x565355,2,.9)
   for(const u of [-2.35,0,2.35])q(u-.75-(u?0:.3),u+.75+(u?0:.3),6.9,8.5,o+.02,lime)
   const b=(u,v,w,d,h,k,c)=>box(flat,local(u,v),r,w,d,h,k,c)
   b(0,V+2.1,10.6,4.2,3.75,4.15,0x5a3f38);b(0,V+2.1,11,4.5,4.15,4.24,0x403836)
   for(const g of [-1,1]){const c=P(g*4.5,V+3.5,0),y=[c[0],c[1]+.6,c[2]];tube(t,y,[c[0],c[1]+3.8,c[2]],.24,0x3f2e2c,8)
    b(g*4.9,V+2.1,1.9,4.2,-.9,.62,0xd8d6ce)}
   b(0,V+1.6,8,3.2,-.9,.6,0xb9b09b)
   for(let i=1;i<4;i++)b(0,V+3.2+i*.17,8,i*.34,-.9,.6-i*.15,i%2?0xc4bba6:0xa9a08c)
   rect('f',-4.4,-3,.62,3.75,o+.03,0x6fb891);rect('f',3,4.4,.62,3.75,o+.03,0x6fb891)
   rect('f',-3,3,.62,3.75,o+.02,lime);rect('f',-1.5,1.5,.62,3.4,o+.06,0x35302f)
   for(const u of [-2.25,2.25])rect('f',u-.5,u+.5,.7,3.35,o+.06,0x2b2728)
  }else{
   // Middle windows sit on the raised bay, so repeat them in front of it.
   for(const [u,w,m] of [[-2.35,1,2],[0,1.8,3],[2.35,1,2]]){
    rect('f',u-w/2-.1,u+w/2+.1,4.9,6.85,o+.05,white)
    for(let i=0;i<m;i++)rect('f',u-w/2+i*w/m+.04,u-w/2+(i+1)*w/m-.04,5.05,6.7,o+.07,pane[i%3])
   }
   t.tri(at('f',-1.3,8.85,o+.06),at('f',1.3,8.85,o+.06),at('f',0,9.5,o+.06),white);t.tri(at('f',-.9,8.93,o+.09),at('f',.9,8.93,o+.09),at('f',0,9.38,o+.09),pane[0])
   rect('f',-.03,.03,.7,3.3,o+.08,0x1f1c1c)
   for(const u of [-2.25,2.25])for(let i=0;i<8;i++)t.quad(at('f',u,.85+i*.28,o+.09),at('f',u+.17,.97+i*.28,o+.09),at('f',u,1.09+i*.28,o+.09),at('f',u-.17,.97+i*.28,o+.09),0xd2d0c8)
  }
 }}

// 582-612 s. Brick shaft with concrete courses, slightly tapering, under a wide flat cap.
const T=[-2947.5,638.3]
function tower(p,t){
 const y=t.ground(...T),M=14
 const ring=(h,r)=>Array.from({length:M+1},(_,i)=>[T[0]+r*cos(i*2*PI/M),y+h,T[1]+r*sin(i*2*PI/M)])
 const band=(h,H,r,R,c)=>{const a=ring(h,r),b=ring(H,R);for(let i=0;i<M;i++)t.quad(a[i],a[i+1],b[i+1],b[i],c,1,.84+.16*sin(i*2*PI/M+2))}
 const rad=h=>3.9-h*.026
 if(!t.detail){
  let h=-1
  for(const [k,c] of [[1.2,0x9d978c],[6.8,0x836859],[7.2,0xaaa59a],[11.2,0x8a6e5d],[11.6,0xaaa59a],[15,0x826756],[15.35,0xaaa59a],[18.6,0x876b5b]]){band(h,k,rad(h),rad(k),c);h=k}
  band(18.6,19.1,rad(18.6),5,0x77736c);band(19.1,19.55,5,5,0x5b5955)
  const a=ring(19.55,5);for(let i=0;i<M;i++)t.tri(a[i],a[i+1],[T[0],y+19.8,T[1]],0x54524f,2)
 }else for(const [a,h] of [[-1.7,9],[-1.7,16.4],[-2.6,8.4],[-2.6,16.4],[-.6,16.4],[-3.4,16.4]]){
  const e=[cos(a),sin(a)],o=[T[0]+e[0]*(rad(h)-.02),T[1]+e[1]*(rad(h)-.02)]
  box({...t,ground:()=>y},o,[-e[1],e[0]],.8,.12,h,h+1.5,0x33363a)
 }
}
// White limewash on the lower trunks of fruit trees, 598-612 s.
const limed=[[101,9.5,9,3.4],[106.5,10.5,8.5,3.2],[97.5,6.9,4,1.3],[119,6.3,5,1.6],[124,6.3,6,1.9],[129,6.2,5.5,1.7],[135,6.3,6.5,2],[129,-5,7,2.2],[135,-5,6,2],[141,-5,6.5,2]].map(([s,o,h,r])=>[...W(s,o),h,r]).concat(P0.tree?[]:[[-2984.3,614.5,9,3.6]])
const walnut=[-2984.3,614.5,9.5,3.8]
const lower=(t,list)=>{if(!t.detail)for(const [x,z,h=7] of list){const y=t.ground(x,z),q=h*.0205+.03;tube(t,[x,y-.05,z],[x,y+1.35,z],q,0xe6e4dc,7,q*.93)}}
// Paved or asphalt strip between two polylines' offsets, laid just over the grass.
const strip=(t,A,s0,s1,o0,o1,c,y=.09)=>{if(t.detail)return
 const n=ceil((s1-s0)/2),q=(s,o)=>{const [x,z]=A(s,o);return [x,t.ground(x,z)+y,z]}
 for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n;t.quad(q(a,o0),q(b,o0),q(b,o1),q(a,o1),c,1,i%2?1:.97)}}
const line=(A,o,...s)=>s.map(k=>A(k,o))
const kerb=(t,A,s0,s1,o,gaps=[],H=.2,c=0xa6a198)=>{if(!t.detail)return
 const q=(s,o,h)=>{const [x,z]=A(s,o);return [x,t.ground(x,z)+h,z]},g=Math.sign(o)
 for(let s=s0;s<s1;s+=1.5){if(gaps.some(([a,b])=>s+1.5>a&&s<b))continue
  // Old blocks lean and sink, some are missing.
  const e=s+1.38+.1*rnd(s,o),w=rnd(s,7);if(w>.93)continue
  const K=H-.07*rnd(s,3),O=o+.1*(rnd(s,5)-.5),k=.88+.2*w
  t.quad(q(s,O,-.05),q(e,O,-.05),q(e,O,K),q(s,O,K),c,1,.82*k);t.quad(q(s,O,K),q(e,O,K),q(e,O+g*.2,K),q(s,O+g*.2,K),c,1,k)
  t.quad(q(s,O+g*.2,K),q(e,O+g*.2,K),q(e,O+g*.2,0),q(s,O+g*.2,0),c,1,.78*k)}}
const prop=(at,draw)=>({at,draw})
const F=(u,v)=>[-2803.03+.913*u+.407*v,517.82-.407*u+.913*v]  // u east along the green facade, v out from it

export default {
 // The detours into the school yard (driven), towards the tower and up the last
 // side street (both seen only)
 // keep placeholder woodland out of the surveyed views.
 id:'s07',route:[N(38),W(0),E(46),F(2,16),F(-3,16),E(24),W(0),W(104),[-2940,628],W(106),W(151),[-2984,638]],pave:false,
 buildings:[
  H([-2800,510],school,{outline:[[-2823.9,527.12],[-2782.16,508.52],[-2788.52,494.96],[-2830.26,513.17]]}),
  // Cream cottage with an incised plaster pattern, 548 and 572-578 s.
  H([-2823,569],{face:south,eave:3.5,ridge:7.7,half:6.3,plinth:.7,base:0xb5b1a5,wall:0xbab5a8,roof:0x4a423e,trim:0x5d5049,
   chimneys:[[-2,-.8,8.3,.45,0x4b4240],[1,-1.2,8.5,.25,0x4b4240]],
   windows:[['f',-3.3,1.35],['f',-.8,1.35],['f',2.9,1.35,1.5],['r',.1,1.35],['r',3.3,1.35],['r',.3,4.5,1,1.2],['l',-2,1.35],['l',.2,4.5,1,1.2]],
   extra({rect,V,U},t){if(!t.detail){rect('f',-U,U,2.95,3.02,.03,0xe6e1d2);rect('r',-V,V,3.3,3.38,.03,0xe6e1d2);return}
    for(let i=-5;i<6;i++)if(i%3)rect('f',i*1.05-.16,i*1.05+.16,1.2,2.8,.012,0xdbd5c2)}},
   {outline:[[-2825.88,576.72],[-2814.75,573.24],[-2817.93,563.16],[-2829.46,566.65]]}),
  // Whitewashed outbuilding with green doors, 548 and 574 s.
  H([-2801,570],{face:south,eave:2.8,ridge:5.6,plinth:.4,base:0xa9a598,wall:0xc4c4ba,roof:0x46403c,trim:0x4d4a46,
   windows:[['f',-3,1.1,.8,.9,2,0x5f8068],['f',3.3,1.1,.8,.9,2,0x5f8068]],
   extra({rect},t){if(!t.detail)for(const u of [-.9,1])rect('f',u-.75,u+.75,.15,2.2,.04,0x648b71)}}),
  // White cottage with a street dormer, 548-556 s.
  H([-2784,559],{face:south,eave:3.5,ridge:8,half:6.7,plinth:.7,base:0xa5a299,wall:0xcbc9c1,roof:0x423f3a,trim:0x6a655e,chimneys:[[-1,-.9,8.7]],
   windows:[['f',-2.8,1.4,1],['f',2.8,1.4,1],['l',-2,1.3,1],['l',1,1.3,1],['l',0,4.5,1.1,1.5],['r',0,1.4],['r',0,4.5,1,1.2]],
   cross:[{u:.6,w:2.5,eave:5.5,ridge:7,window:[4.3,1,1.1]}]}),
  // White house on the crossing, 570-584 s.
  H([-2856,582],{face:south,eave:4,ridge:8.6,half:7,plinth:.9,base:0xa8a194,wall:0xd6d6d2,roof:0x403e39,trim:0xb9b6ae,chimneys:[[2,-1.5,9.1]],
   windows:[['f',-3.2,1.6,1.1,1.5],['f',1.6,1.6,1.4,1.5],['r',-2.6,1.6],['r',1.2,1.6],['r',0,5,1.1,1.3],['l',-2,1.6],['l',0,5,1.1,1.3]]}),
  // Grey house: mint street wall, white-brick glazed balcony, 582-592 s.
  H([-2895,592],{face:south,eave:3.7,ridge:7.5,half:6,plinth:.5,base:0x8f8c84,wall:0xaaa9a1,walls:{f:0xa9bba9},roof:0x484640,trim:0xaeb5aa,
   windows:[['r',-.3,4.1,1.1,1.4],['r',2.4,1.2,.7,.7,1],['f',3.6,1.4,1.1,1.3],['l',0,4.1,1.1,1.3]],
   cross:[{u:-1.9,w:3.6,eave:5.6,ridge:7.1,wall:0xa5bda9,window:[4.3,.9,1]}],
   extra({local,r,V,rect,flat,P},t){
    const b=(u,v,w,d,h,k,c,top)=>box(flat,local(u,v),r,w,d,h,k,c,top)
    if(!t.detail){
     b(-3.2,V+1.4,3.9,2.8,-1,2.1,0x978377);b(-3.2,V+1.45,4.1,3,2.1,3.75,0xd6d5cf)
     b(-3.2,V+1.45,3.9,2.8,3.75,5.1,0x4d5b62)
     b(-3.2,V+1.45,4.5,3.4,5.1,5.25,0x48423f)
     const y=5.25;for(const g of [-1,1])t.quad(P(-3.2+g*2.25,V+3.2,y),P(-3.2,V+3.2,y+.65),P(-3.2,V-.8,y+.65),P(-3.2+g*2.25,V-.8,y),0x59544f,2,.9)
     t.tri(P(-5.45,V+3.15,y),P(-.95,V+3.15,y),P(-3.2,V+3.15,y+.65),0x4a423e)
    }else{
     for(let i=0;i<5;i++)b(-5.15+i*.975,V+2.9,.1,.1,3.75,5.1,0x453a36)
     for(const u of [-5.17,-1.23])for(let i=0;i<4;i++)b(u,V+.1+i*.93,.1,.1,3.75,5.1,0x453a36)
     for(let h=2.3;h<3.7;h+=.25)b(-3.2,V+1.45,4.12,3.02,h,h+.02,0xb5b3ab)
     b(-3.2,V+1.45,4.05,2.95,4.65,4.72,0x453a36)
    }
   }}),
  // Pink cottage with a red tiled roof and a gabled bay, 594-596 s.
  H([-2914,595],{face:south,eave:3.3,ridge:6.1,plinth:.8,base:0x86706a,wall:0xcdbfb7,roof:0x6f4e48,trim:0xe3ddd4,chimneys:[[-.6,-.5,6.8,.6,0x8d5b4c]],
   windows:[['f',1.1,1.3,1.1,1.5],['f',4.2,1.3,1.1,1.5],['r',0,1.3],['l',.4,1.3]],
   cross:[{u:-4,w:3.3,out:1.1,foot:-.6,eave:3.3,ridge:5.1,wall:0xe3dbd3,window:[1.3,1.1,1.5]}],
   extra({rect,U},t){if(!t.detail)for(const u of [-2.1,U-.25])rect('f',u-.2,u+.2,.8,3.2,.03,0xe9e6df)}}),
  // Low yellow cottage, street name plate left blank, 598-600 s.
  H([-2933,602],{face:south,eave:3.1,ridge:5.9,plinth:.55,base:0xcfcdc4,wall:0xbfbaa0,roof:0x3d3b36,trim:0xb5b3aa,chimneys:[[-3,-.5,6.3,.3,0xb9b6ae]],
   windows:[['f',-4,1.15,.9,1.35],['f',-.9,1.15,1,1.35],['f',3,1.15,1,1.35],['l',-1.5,1.15,.9,1.3],['r',0,1.15]]}),
  // Yellow house with an attic storey under dark sheet tiles, 600-606 s.
  H([-2962,612],{face:south,eave:3.9,ridge:9.2,half:7.6,plinth:.4,base:0xa9a598,wall:0xc4c1a6,roof:0x3b3e42,trim:0x35373b,
   windows:[['f',-3,1.3,1.3,1.5],['f',1.5,.5,1.5,2.3],['r',-1.8,4.6,1.5,1.5],['r',2.2,4.6,1.2,1.4],['r',.5,.5,1.7,2.2],['l',0,1.3],['l',0,4.6,1.4,1.5]],
   extra({at},t){if(t.detail)return;const c=at('f',-.7,3,.35);for(let i=0;i<8;i++)t.tri(c,at('f',-.7+.4*cos(i*PI/4),3+.4*sin(i*PI/4),.28),at('f',-.7+.4*cos((i+1)*PI/4),3+.4*sin((i+1)*PI/4),.28),0xd8d8d3)}}),
  // Small yellow house in front of the tower, 602 s.
  H([-2947,626],{face:south,turn:true,eave:3.4,ridge:6,plinth:.5,base:0xaba79b,wall:0xc2bea5,roof:0x45413c,
   windows:[['f',-.2,1.3,1.2,1.3],['f',0,4.2,.6,.6,1],['r',0,1.3],['l',0,1.3]]}),
  // Unplastered brick house with a glazed gable, 602 and 612 s.
  H([-2960,651],{face:south,turn:true,eave:4.3,ridge:10.8,plinth:.5,base:0x9d988c,wall:0x8b7564,roof:0x3e3d3f,trim:0x4a4745,
   windows:[...[-2.1,0,2.1].map(x=>['f',x,4.4,x?1.1:1.8,1.5,x?1:2]),...[-1.2,0,1.2].map(x=>['f',x,7,.75,1.6,1]),['f',0,1.2,2.2,1.6,3],['l',-3,1.3],['l',3,1.3],['r',-3,1.3],['r',3,1.3]]}),
  {at:[-2944.5,637.4],draw:tower}
 ],
 hide:[[-2816.7,571.5],[-2822,518]],
 trees:[...limed,...[[5,-9,9,2.8],[8,15,6,2]].map(([s,o,h,r])=>[...E(s,o),h,r]),
  [...E(32,15),5.5,2],[...F(-9.8,8),5.5,2.2],[...F(-17,5),6,2.3],[...F(10.5,8.5),6,2],
  [...N(50,-10),13,4],[...N(36,-9),13,4],[...W(93,8.2),3.5,1.2],[...E(24,9.2),7.5,3],[...W(56,-11),10,4]],
 props:[
  // Street past the white school, 526-546 s.
  prop(N(75,6),t=>{
   for(const u of [47,60.5,90,120])pole(t,N(u,4.3),{h:9,arm:u>80?[1,-.3]:undefined,white:u===47})
   wires(t,[47,60.5,90,120].map(u=>N(u,4.3)),{h:8.8})
   hedge(t,line(N,5.2,79,98.5),{h:1.25,w:1.1,color:0x6a5240});hedge(t,line(N,5.2,109,128),{h:1.25,w:1.1,color:0x6a5240})
   for(const [u,o,h,r] of [[71,13,7,1.7],[74,18,8.5,2],[73,24,8,1.9],[77,28,5.5,1.4],[79,12.5,6,1.3],[77,-9,7.5,2],[101,-8,9,2.3]])spruce(t,N(u,o),h,r,0x33493a)
   for(const [u,h] of [[84,4.5],[87.5,5.6],[91.5,5],[95.5,5.8],[113,4.6],[118,4.2]])spruce(t,N(u,7),h,1.5,0x4c5a38)
   strip(t,N,67,100,8.7,9.9,0x86766a);strip(t,N,67,100,8.5,8.7,0xb9b4aa,.11);strip(t,N,67,100,9.9,10.1,0xb9b4aa,.11)
   fence(t,[N(65,30),N(64.5,16.5)],{type:'concrete',h:2,color:0x918d85,post:2.7})
   box(t,N(64.5,16),[1,.3],.5,.5,-.2,1.8,0x92654f)
   fence(t,[N(64.5,15.6),N(66,9.5)],{type:'mesh',h:1.7,color:0x5f8588,post:3})
   sign(t,N(70,-4.4),[-.3,-1],{shape:'triangle',h:2.5,size:.8})
   kerb(t,N,79,128,3.5,[[98,109]])
   // Painted road word, worn white.
   if(t.detail){const g={Ш:[[0,0,0,1],[.5,0,.5,1],[1,0,1,1],[0,0,1,0]],К:[[0,0,0,1],[0,.5,1,1],[0,.5,1,0]],О:[[0,0,0,1],[1,0,1,1],[0,0,1,0],[0,1,1,1]],Л:[[0,0,.3,1],[.3,1,1,1],[1,0,1,1]],А:[[0,0,.5,1],[.5,1,1,0],[.2,.4,.8,.4]]}
    ;[...'ШКОЛА'].forEach((c,i)=>{for(const [a,b,A,B] of g[c]){const p=(x,y)=>N(84+y*1.7,1.9-i*.85-x*.6),[x,z]=p(a,b),[u,v]=p(A,B),l=hypot(u-x,v-z),n=[-(v-z)/l*.06,(u-x)/l*.06],q=(X,Z)=>[X,t.ground(X,Z)+.1,Z]
     t.quad(q(x+n[0],z+n[1]),q(u+n[0],v+n[1]),q(u-n[0],v-n[1]),q(x-n[0],z-n[1]),0xc9c6bc)}})}
  }),
  // Green school, 552-569 s: worn asphalt court open to the street, a lane behind grass
  // islands on both sides, low copper-leaved hedges and two old spruces.
  prop(F(0,8),t=>{
   const C=(v,u)=>F(u,v),U=(u,v)=>F(u,v),hv=.26
   lay(t,C,4.3,12.5,-8.3,8.3,[.16,.16],0x6f6e6b,{tag:1,vary:.03,step:2});lay(t,C,12.5,21.3,-8.6,8.6,.25,0x73726f,{tag:1,vary:.03,step:2})
   for(const l of [way([F(-8,16.3),F(-16,16),F(-23,17.4),E(22.5,-1.5)]),way([F(8,16.3),F(18,16.6),F(31,17.6)])])lay(t,l,0,27,-1.7,1.7,hv,0x6f6e6b,{tag:1,vary:.03,step:2,rag:[.25,.25]})
   // Lawn in front of the walls and the two islands.
   for(const g of [-1,1]){const a=g<0?-29:8.3,b=g<0?-8.3:30
    lay(t,U,a,b,.3,13.9,[.1,.16],tone.lawn,{alt:0x6a6a4b,step:4,n:4});lay(t,U,a+(g<0?8:1.5),b-(g<0?1.5:2),18.3,20.9,.29,tone.straw,{alt:tone.grass,mix:.45,rag:[.3,.3]})
    hedge(t,[F(g*8.9,6),F(g*9.2,13.2),F(g*15,13.6),F(g*(g<0?27:29),13.9)],{h:.95,w:1,color:0x62544a})
   }
   fence(t,[F(-10,14.5),F(-26,14.7)],{type:'bars',h:.9,color:0x4a453f,post:2})
   if(t.detail){const q=F(-7.6,3.1);for(let i=0;i<7;i++)box(t,[q[0]+.16*cos(i*.9),q[1]+.16*sin(i*.9)],[cos(i*.9),sin(i*.9)],.03,.15,.15,.85,0x3f6f63)}
   spruce(t,F(14.5,12.4),17,3.3,0x38473a,3.2);spruce(t,F(20,12),15.5,3,0x38473a,3);spruce(t,F(24,8.5),10,2.2,0x3a4838);spruce(t,F(27.5,10),8.5,2,0x3a4838);spruce(t,F(30,7.5),9,2,0x3a4838)
   for(const [u,v,h] of [[12,19.3,2.2],[14.5,20,2.8],[17,19.2,3],[19.5,20,2.4],[-12,19.6,.9],[23,19.3,2.2]])shrub(t,F(u,v),h,h*.62,0x6a5a4b)
   birch(t,F(21.5,19.8),12,2.9);birch(t,F(26.5,19.6),13,3)
   for(let i=0;i<7;i++)blot(t,F(-7+i*2.3,7+rnd(i)*11),[1,rnd(i,2)],1.2+rnd(i,4),.4,.285-(i%3?0:.0),0x62615d)
  }),
  // The street itself, 549-580 s: no pavement, a verge between kerb and fence on the
  // north side, tall dry grass and a clipped hedge on the south side.
  prop(E(25,7),t=>{
   lay(t,E,-6,78,-2.8,2.8,.17,tone.road,{tag:1,vary:.03,step:3})
   lay(t,E,-5.5,5.5,-4.6,4.6,.25,tone.road,{tag:1,vary:.03,n:4})
   lay(t,E,4.6,62,2.8,5.3,.25,tone.grass,{alt:0x74714f,step:2});lay(t,E,4.6,62,5.3,8.6,[.25,.06],tone.lawn,{alt:0x6c6a4a})
   lay(t,E,4.6,23,-5.3,-2.8,.25,tone.straw,{alt:tone.grass,step:2,rag:[0,.18]});lay(t,E,4.6,27,-9,-5.3,[.06,.25],tone.grass,{alt:tone.litter})
   verge(t,line(E,-3.7,5,14,23),{w:1.5,h:.6,color:0x8d8262,green:.2});verge(t,line(E,3.4,5,30,60),{w:.7,h:.25,color:0x75724f,green:.6,step:.5})
   lay(t,E,6,62,8.5,24,.07,0x616a48,{alt:0x6a6a4b,n:4,step:4})
   kerb(t,E,5,62,2.7,[],.31,0xb0ada5)
   hedge(t,line(E,-5.5,4,14,24),{h:1.05,w:1.2,color:0x4f4a43})
   fence(t,line(E,6.4,5,24,48,64),{type:'mesh',h:1.25,color:0x6c6a64,post:2.6,postColor:0x4b443e})
   const P=[2,33,62].map(s=>E(s,5.9));P.forEach((p,i)=>pole(t,p,{h:8.5,color:0x5d564e,white:true,arm:i?undefined:[-.3,-1]}))
   wires(t,[W(34,4.6),...P],{h:8.2,count:3})
   const A=[-2836.5,584],q=(d,h)=>[A[0]+d,t.ground(...A)+h,A[1]];if(!t.detail){tube(t,q(-.9,0),q(0,8.5),.13,0x6b655d);tube(t,q(.9,0),q(0,8.5),.13,0x6b655d)}
   // Lean-to of dark boards behind the cream cottage.
   box(t,E(37,20),[.94,-.34],6,5,-.3,2.3,0x4e433b,0x433a36)
   lower(t,[E(24,9.2)]);shrub(t,E(21,8.6),1,.8,0x6a6148);shrub(t,E(31,7.6),.9,.9,0x75694e)
   // Verge at the crossing, over the pavement stubs of the mapped side streets.
   for(const [a,b] of [[100,124],[126.5,133]])lay(t,N,a,b,-5.4,-2.75,.25,tone.grass,{alt:tone.straw,step:2,rag:[.1,.1]})
  }),
 // White house fence, hedge and poles, 580-590 s.
  prop(W(35,6),t=>{
   fence(t,line(W,8.2,9,24,36.5),{type:'mesh',h:1.4,color:0x6e7670,post:3,postColor:0x4f6355})
   fence(t,line(W,8.2,36.7,40),{type:'solid',h:1.6,color:0x553c3a})
   hedge(t,line(W,8,40.3,50),{h:1,w:1.1,color:0x4b4b41})
   const P=[34,56,88,115,141].map(s=>W(s,4.4));P.forEach((p,i)=>pole(t,p,{h:8.5,color:0x6b645b,white:i<2||i>2,arm:i===1?[-.3,-1]:undefined}))
   wires(t,P,{h:8.3,count:3})
   if(!t.detail){const a=W(49.5,7.2),b=W(50.7,7.2);tube(t,[a[0],t.ground(...a),a[1]],[b[0],t.ground(...b)+8.3,b[1]],.14,0x5c554d)}
   const in3=[[36,42],[65,74],[84,93]]
   kerb(t,W,6,142,3.25,in3,.2,0x99958b);kerb(t,W,8,142,-3.25,[[13,17]],.24,0x9d998f)
   // Worn lane with pale, patched asphalt and mud along its edges.
   lay(t,W,3,149,-2.8,2.8,.17,tone.road,{tag:1,vary:.03,step:3});lay(t,W,46,104,2.7,3.5,.18,tone.sand,{rag:[.35,.1]})
   for(const [a,b] of in3)lay(t,W,a,b,2.6,7,.17,a===36?0x8d8a83:tone.sand,{tag:a===36?1:2.25,rag:[.2,0]})
   lay(t,W,6,146,7.8,24,.07,0x616a48,{alt:0x6a6a4b,n:4,step:4});lay(t,W,52,146,-16,-7.5,.07,0x616a48,{alt:0x6a6a4b,n:2,step:4})
   let at=5.5;for(const [a,b] of [...in3,[148,148]]){lay(t,W,at,a,3.3,7.9,.13,tone.grass,{alt:0x716f4c,n:2});at=b}
   for(const [s,o,a,b] of [[27,1.5,1,.3],[29,-.4,1.2,.28],[33,1.9,.8,.35],[44,.6,1,.3],[52,1.7,.9,.3],[58,-1,.8,.25]])puddle(t,W(s,o),[-.96,.285],a,b,.19)
   for(let i=0;i<26;i++)blot(t,W(8+i*5.3,(rnd(i,3)-.5)*4),[-.96,.285],.7+1.3*rnd(i,1),.3+.5*rnd(i,2),.18,i%3?tone.patch:0x8f8d88)
   for(const [s,o,h,r] of [[42.5,10.5,3.2,1.7],[46,9.4,2.6,1.5],[49,9.2,3.4,1.5],[44.5,8.6,1.6,1.3]])shrub(t,W(s,o),h,r,0x5d4f45)
   verge(t,line(W,3.9,6,35),{w:1,h:.22,color:0x6f6d4b,green:.7,step:.5});verge(t,line(W,4,43,64),{w:1,h:.22,color:0x77704f,green:.5,step:.5})
  }),
  // South side: railings beside the school, thujas and two old spruces, 584-588 s.
  prop(W(40,-6),t=>{
   fence(t,line(W,-7.3,14,50),{type:'bars',h:1.5,color:0x8f9695,post:3})
   for(const [s,h] of [[32,4.2],[39,4.6],[41.5,5.2],[44,5],[46.5,4.4]])thuja(t,W(s,-5.3),h,.62,0x2c4234)
   lay(t,W,5.5,148,-7.6,-3.3,.13,tone.lawn,{alt:0x6f7049,n:2})
   // Paved way from the school gate, warning sign and young conifers, 581 s.
   const p=way([W(15,-3),W(17.5,-6),W(25,-9.5)]);lay(t,p,0,11,-1,1,.19,0x98948a,{step:1.5});for(const o of [-1.1,1])lay(t,p,0,11,o,o+.12,.22,0xbdb9b0,{step:3})
   sign(t,W(12.5,-5.4),[.96,-.28],{shape:'triangle',h:2.5,size:.9})
   spruce(t,W(20,-5.6),5.2,1.5,0x37483c,.3);spruce(t,W(26.5,-6.2),3.2,1,0x37483c,.2);spruce(t,W(29,-6),2.8,.9,0x37483c,.2);shrub(t,W(14,-7),1.6,.9,0x4d5a44)
   verge(t,line(W,-4,20,60),{w:1,h:.2,color:0x6a6f48,green:.8,step:.5})
   spruce(t,W(53,-5.2),14,3.2);spruce(t,W(58.5,-5.8),13,2.9);spruce(t,W(47,-12),6,1.5)
  }),
  // Dark red fence on stone posts, 586-594 s.
  prop(W(60,7),t=>{
   const o=7,S=[51,54.6,58.2,61.8,64.4,65.8,69]
   for(let i=0;i<S.length;i++){
    if(!t.detail){box(t,W(S[i],o),[1,0],.5,.5,-.3,2.15,0x938a70);box(t,W(S[i],o),[1,0],.62,.62,2.15,2.27,0x77705c)}
    else for(let h=.3;h<2.1;h+=.3)box(t,W(S[i],o),[1,0],.52,.52,h,h+.03,0x7d7357)
    if(i)fence(t,[W(S[i-1]+.3,o),W(S[i]-.3,o)],{type:'solid',h:1.95,color:0x553a3e,base:i<5?.4:.08,post:9})
   }
   spruce(t,W(65.5,10.2),6.5,2,0x35463f)
   for(const [s,d,h,r] of [[70.9,8.6,6.3,1.05],[70.6,10.4,5.6,1],[71,12.2,5.2,1],[70.5,14,4.8,1]])thuja(t,W(s,d),h,r,0x324a30)
  }),
  // Gardens of the pink and yellow cottages, 594-602 s.
  prop(W(95,7),t=>{
   fence(t,line(W,7,72.5,84),{type:'mesh',h:1.4,color:0x9fa3a0,base:.15,post:2.4,postColor:0x8a4a38})
   fence(t,line(W,7,84.2,87.6),{type:'bars',h:1.5,color:0xd8d3c4,post:1.7,postColor:0x9a5a42})
   fence(t,line(W,7,87.8,92),{type:'solid',h:1.8,color:0x36433f,post:2.1})
   fence(t,line(W,7.6,92,112),{type:'mesh',h:1.4,color:0x5d625e,post:3,postColor:0x3f4b46})
   if(!t.detail)for(let s=93;s<112;s+=2)box(t,W(s+1,5.9),[-.96,.285],2.02,.22,-.1,.25,0xd0cdc3)
   for(let i=0;i<7;i++)thuja(t,W(86,11+i*1.4),4.3+.5*(i%2),.95,0x33492f)
   fence(t,[W(112,24),W(112.5,7.7),W(145,7.7)],{type:'solid',h:1.9,color:0x35302f,base:.25,post:2.6})
   lower(t,limed.slice(0,7))
  }),
  // Corner at the next crossing, 604-612 s.
  prop(W(135,2),t=>{
   // Whitewashed kerb turning into the last side street, 607-611 s.
   const r=7,c=W(141,3.2+r),[ax,az]=[-.9588,.2845],[bx,bz]=[.2845,.9588];let last
   if(t.detail)for(let i=0;i<=8;i++){const a=i*PI/16,q=[c[0]-bx*r*cos(a)+ax*r*sin(a),c[1]-bz*r*cos(a)+az*r*sin(a)];if(last)box(t,[(q[0]+last[0])/2,(q[1]+last[1])/2],[q[0]-last[0],q[1]-last[1]],1.36,.2,-.05,.24,0xc9c7bf);last=q}
   for(const [s,o] of [[137.5,4.7],[146,11]])box(t,W(s,o),[1,0],.16,.16,-.1,1,0xd9d7cf)
   shrub(t,W(113,5.2),1.3,1,0x5a4b40);shrub(t,W(118,5),1.2,1,0x5a4b40);shrub(t,W(104,5.4),.9,.8,0x5a4b40)
   fence(t,[W(145,7.7),W(143.5,38)],{type:'solid',h:1.9,color:0x35302f,base:.25,post:2.6})
   lower(t,limed.slice(7));if(P0.tree){lower(t,[walnut]);P0.tree(t,walnut,{h:9.5,r:3.8,form:'broad',mistletoe:false})}pole(t,W(124,-4.8),{h:8.5,white:true,color:0x8f8b83})
  })
 ]
}
