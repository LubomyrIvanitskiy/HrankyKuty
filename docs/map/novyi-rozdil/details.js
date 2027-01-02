// Parts of walls, fences and ground with a pattern of their own, each a word of the patch format like the plants in species.js.
import {box,shade} from './props.js?v=sv28'
import {rnd} from './strips.js?v=sv28'
import {track} from './species.js?v=sv28'
import {num,h,color,colors,surface,tagOf} from './rules.js?v=sv28'
const {hypot,cos,sin,max,min,floor,round,ceil,abs,sqrt}=Math
const pair={pair:true},letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
const wave=(s,k=1)=>.5+.5*sin(s*.9*k+2*sin(s*.37*k))
// The plane of a wall from a to b, y its foot: u metres along it, h up, d out of it.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],k=.87+.1*abs(u[0])
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 return {L,u,n,k,pt}
}
export const details={
 // An area with any outline. Its ground is cut into squares of "step" metres. rows: a text for each row of squares to the east, the first row and the first
 // letter at "from": the colour in "inks". Without rows it has one colour.
 area:['line',{h:num(-1,3),color,surface,step:num(.5,20),inks:colors,rows:{lawn:true},from:pair},(t,{line,h=.15,color=0x7b766b,surface,step:g=3,inks,rows,from})=>{
 const tag=tagOf(surface),ink=rows?(x,z)=>inks[letters.indexOf(rows[round((x-from[0])/g)]?.[round((z-from[1])/g)]??'a')]:()=>color
 if(t.detail)return
 let p=line.slice();const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 if(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)<0)p.reverse()
 const tris=[];let guard=0
 while(p.length>2&&guard++<300)for(let i=0;i<p.length;i++){
  const a=p[(i+p.length-1)%p.length],b=p[i],e=p[(i+1)%p.length]
  if(X(a,b,e)<=0||p.some(q=>q!==a&&q!==b&&q!==e&&X(a,b,q)>=0&&X(b,e,q)>=0&&X(e,a,q)>=0))continue
  tris.push([a,b,e]);p.splice(i,1);break}
 const cut=(q,k,v,s)=>{const o=[];q.forEach((a,i)=>{const b=q[(i+1)%q.length],d=(a[k]-v)*s,e=(b[k]-v)*s
  if(d>=0)o.push(a);if(d*e<0){const w=d/(d-e);o.push([a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w])}});return o}
 for(const T of tris){const xs=T.map(q=>q[0]),zs=T.map(q=>q[1])
  for(let x=Math.floor(min(...xs)/g)*g;x<max(...xs);x+=g){const C=cut(cut(T,0,x,1),0,x+g,-1);if(C.length<3)continue
   for(let z=Math.floor(min(...zs)/g)*g;z<max(...zs);z+=g){const q=cut(cut(C,1,z,1),1,z+g,-1);if(q.length<3)continue
    const V=q.map(([a,b])=>[a,t.ground(a,b)+h,b]),col=ink(x,z);for(let i=2;i<V.length;i++)t.tri(V[0],V[i-1],V[i],col,tag,1)}}}
 }],
 // A wall faced with rough stones, from span[0] to span[1] along it and h[0] to h[1] up.
 rubble:['line',{span:pair,h:{heights:60},out:num(-1,3)},(t,{line:[a,b],span:[l,r]=[0,hypot(b[0]-a[0],b[1]-a[1])],h:[low,top]=[0,1],out:d=.06})=>{
 const w=wall(t,a,b,t.ground(...a)),face=(l,r,h,H,d,col,z=1)=>t.quad(w.pt(l,h,d),w.pt(r,h,d),w.pt(r,H,d),w.pt(l,H,d),col,1,z*w.k)
 if(r-l<.05||top-low<.05)return
 if(!t.detail){face(l,r,low,top,d,0x77756c);return}
 face(l,r,low,top,d+.006,0xa09c90,.72)
 const n=max(1,round((r-l)/.44)),m=max(1,ceil((top-low)/.32)),H=.32
 const v=(i,j)=>[min(r,max(l,l+(r-l)*(i+(j%2?.5:0)+.62*(rnd(i+l,j*3.1+w.u[0])-.5))/n)),min(top,max(low,top-H*(j+.55*(rnd(j+i*1.7,l+i)-.5)*(j?1:0))))]
 const tones=[0x6f7068,0x848174,0x7b766a,0x66685f,0x8b8778,0x757a70]
 for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
  const A=v(i,j),B=v(i+1,j),C=v(i+1,j+1),D=v(i,j+1),mx=(A[0]+B[0]+C[0]+D[0])/4,my=(A[1]+B[1]+C[1]+D[1])/4,q=([x,h])=>w.pt(mx+(x-mx)*.9,my+(h-my)*.87,d+.016)
  if(B[0]-A[0]<.06&&C[0]-D[0]<.06)continue
  t.quad(q(D),q(C),q(B),q(A),tones[floor(rnd(i*2.3+l,j*5.7)*5.99)%6],1,.84+.2*rnd(i,j+l))
 }
 }],
 // Courses and single bricks of a brick wall, seen from close by. much: how many single ones.
 brickwork:['line',{h:{heights:60},color,much:num(0,10)},(t,{line:[[x,z],b],h:[h0,H]=[0,3],color:wall=0xa8906f,much:amount=1})=>{
 const quad=t.quad,y=t.ground(x,z),l=hypot(b[0]-x,b[1]-z),dx=(b[0]-x)/l,dz=(b[1]-z)/l
 const at=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d],light=.85+.1*abs(dx)+.05*dz
 const face=(a,b,h,k,c,s)=>quad(at(a,h,.012),at(b,h,.012),at(b,k,.012),at(a,k,.012),c,1,s*light)
 for(let h=h0+.16;h<H;h+=.16)face(0,l,h-.009,h+.009,wall,.86)
 const n=min(460,round(l*(H-h0)*.7*amount)),q=i=>{const v=sin(i*12.9898+x)*43758.5;return v-Math.floor(v)}
 for(let i=0;i<n;i++){const u=.1+q(i)*(l-.8),r=Math.floor(q(i+.37)*(H-h0)/.08),w=q(i+.71)<.6?.25:.51,k=q(i+.53);face(u,u+w,h0+r*.08+.01,h0+r*.08+.07,wall,k<.62?.76+.2*k:1.06+.1*k)}
 }],
 // Diamond mesh between posts, one strand in four: n fields along the line, from h[0] to h[1].
 netting:['line',{n:num(1,200),h:{heights:true},color},(t,{line:[a,b],n=4,h:[lo,hi]=[.1,2],color=0x39423d})=>{
 if(!t.detail)return
 const g=(p,h)=>[p[0],t.ground(...p)+h,p[1]],at=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]
 for(let i=0;i<n;i++){
  const p=at(i),q=at(i+1),l=hypot(q[0]-p[0],q[1]-p[1]),m=5,w=l/m,S=hi-lo
  for(let k=-ceil(S/w);k<m;k++)for(const f of [0,1]){
   const A=max(0,k),B=min(m,k+S/w);if(B<=A)continue
   const pt=(x,d)=>{const r=(f?m-x:x)/m,o=[p[0]+(q[0]-p[0])*r,p[1]+(q[1]-p[1])*r];return g(o,lo+(x-k)*w+d)}
   t.quad(pt(A,-.006),pt(B,-.006),pt(B,.006),pt(A,.006),color,1)}
 }
 }],
 // A fence of old concrete panels with a diamond in the middle. foot: the height of its base.
 'panel-fence':['line',{foot:num(0,3)},(t,{line:[a,b],foot:h0=.42})=>{
 if(t.detail)return
 const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/2.35)),w=l/n,dir=[b[0]-a[0],b[1]-a[1]]
 for(let i=0;i<=n;i++)box(t,[a[0]+dir[0]*i/n,a[1]+dir[1]*i/n],dir,.17,.22,-.3,h0+1.72,0x85827c)
 for(let i=0;i<n;i++){
  const e=f=>[a[0]+dir[0]*f/n,a[1]+dir[1]*f/n],y=(t.ground(...e(i))+t.ground(...e(i+1)))/2,F=solid(t,e(i),e(i+1),y),c=w/2,tint=.97+.06*noise(i*3.1,a[0]),col=shade(0x75726d,tint),pale=shade(0x85827c,tint),rust=col
  F.slab(.05,w-.05,-.6,h0-.05,-.1,.06,0x55524c);F.slab(.08,w-.08,h0-.05,h0+.48,-.05,.05,pale);F.slab(.08,w-.08,h0+.48,h0+.54,-.05,.09,col)
  const N=11,lo=h0+.54,mid=h0+1.1,hi=h0+1.72,H=x=>{const k=abs(x-c);return k>.84?0:min(.36,(.84-k)*.9)-max(0,.09-k*.5)}
  for(let j=0;j<N;j++){const x=.08+(w-.16)*j/N,z=.08+(w-.16)*(j+1)/N,p=H(x),q=H(z),top=hi+.05*abs(sin(x*6)),T=hi+.05*abs(sin(z*6))
   for(const d of [.04,-.04]){t.quad(F.pt(x,lo,d),F.pt(z,lo,d),F.pt(z,mid-q,d),F.pt(x,mid-p,d),rust,1,d>0?.93:.8);t.quad(F.pt(x,mid+p,d),F.pt(z,mid+q,d),F.pt(z,T,d),F.pt(x,top,d),rust,1,d>0?.97:.8)}
   if(p||q){t.quad(F.pt(x,mid-p,-.04),F.pt(z,mid-q,-.04),F.pt(z,mid-q,.09),F.pt(x,mid-p,.09),pale,1,1);t.quad(F.pt(x,mid+p-.05,.08),F.pt(z,mid+q-.05,.08),F.pt(z,mid+q,.08),F.pt(x,mid+p,.08),pale)}
  }
  F.slab(.08,w-.08,mid-.035,mid+.035,-.04,.06,pale);F.slab(.05,w-.05,hi-.02,hi+.08,-.1,.1,0x6e6b66)
  for(let j=-4;j<=4;j++){const x=c+j*.18,k=H(x);if(k>.05)F.face(x-.045,x+.045,mid-k,mid+k,.01,pale,.9)}
 }
 }],
 // One side of a shore faced with concrete slabs. line: the whole shore, side: which of its sides, level: the water in metres above the sea.
 bank:['line',{side:num(0,2000),level:num(-500,9000)},(t,{line:ring,side:i=0,level:y=0})=>{
 if(t.detail)return
 const j=(i+1)%ring.length,lines=steps.map(d=>inset(ring,-d)).map(r=>[r[i],r[j]]),L=hypot(ring[j][0]-ring[i][0],ring[j][1]-ring[i][1]),n=max(1,Math.round(L/2))
 const P=(row,k,lift)=>{const [a,b]=lines[row],x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;return [x,max(t.ground(x,z)+.14,y-.07+.26*row)+lift,z]}
 const between=(p,q,k)=>p.map((v,m)=>v+(q[m]-v)*k)
 for(let k=0;k<n;k++)for(let r=0;r<3;r++){
  const h=(i*7+k*5+r*3)%11,sunk=h===4?-.05:0,a=k/n,b=(k+1-.03)/n,tone=.88+.17*((i*5+k*3+r*7)%6)/5
  const A=P(r,a,sunk),B=P(r,b,sunk),C=P(r+1,b,0),D=P(r+1,a,0),c=between(B,C,.97),d=between(A,D,.97)
  if(r){t.quad(A,B,c,d,shade(h===7?0x85857a:0x9a9a92,tone),1,1);continue}
  // Wet and green at the line of the water.
  const m=between(A,D,.62),o=between(B,C,.62);t.quad(A,B,o,m,shade(0x646955,tone),1,1);t.quad(m,o,c,d,shade(0x86877c,tone),1,1)
 }
 }],
 // A wood far behind the houses: a row of ragged crowns h high, aside metres to the side of the line.
 backdrop:['line',{h,aside:num(-200,200),color,span:pair},(t,{line,h=3,aside:d=0,color=0x6a5c4a,span})=>{
 const K=track(line),[a,b]=span||[0,K.len]
 if(t.detail)return
 const n=round((b-a)/2.8),p=(i,k)=>{const s=a+(b-a)*i/n,o=K.at(s,d+.8*wave(s*9));return [o[0]+.07*k,t.ground(...o)+k,o[1]+.07*k]}
 for(let i=0;i<n;i++){const c=k=>shade(color,.8+.34*wave(i*3+d+k));t.quad(p(i,-.5),p(i+1,-.5),p(i+1,h*.55),p(i,h*.55),c(0),1,.9)
  for(const k of [0,.33,.66])t.tri(p(i+k-.12,h*.35),p(i+k+.48,h*.35),p(i+k+.18,h*(.75+.5*wave(i*5+k*9+d))),c(k*5),1,1)}
 }]
}
// The same plane with faces and slabs.
function solid(t,a,b,y){
 const {L,u,n,pt}=wall(t,a,b,y),face=(l,r,h,k,d,c,z=.95)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {L,pt,face,slab}
}
// How far from the water the rows of slabs meet, in metres: the first row goes down under it.
const steps=[-1,.55,2.1,3.6]
// The ring moved inwards by d metres.
function inset(ring,d){
 const n=ring.length,s=Math.sign(ring.reduce((a,p,i)=>{const q=ring[(i+1)%n];return a+p[0]*q[1]-q[0]*p[1]},0))
 const side=(p,q)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);return [-s*(q[1]-p[1])/l,s*(q[0]-p[0])/l]}
 return ring.map((p,i)=>{
  const a=side(ring[(i+n-1)%n],p),b=side(p,ring[(i+1)%n]),k=d/max(.4,1+a[0]*b[0]+a[1]*b[1])
  return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]
 })
}
