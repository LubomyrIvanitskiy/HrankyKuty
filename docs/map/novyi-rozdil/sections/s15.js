// School 5 with its yard, from the third drive: 12-20 s (east side), 30-45 s (south-east
// corner, mosaic, passage), 45-53 s (yard seen through the passage), 56-62 s (south-west
// corner), 69-84 s (west side), 92-105 s (north side). The mapped outline is one solid block;
// the film shows four wings round a yard. East and west wings have four floors, the north
// wing three, and the south wing two floors on square columns over an open passage.
// Estimated: storey 3.33 m (from the window rhythm), depth of the south wing 12 m and of the
// north wing 22 m (apparent size of the windows at 48 s), roof pitch, chimneys behind the
// ridge, the yard sides of the east and west wings (same bays as outside), rear lawns.
import {box,tube,tree,birch,shrub,spruce,thuja,hedge,grassTuft} from '../props.js?v=sv19'
import {rnd} from './s07.js?v=sv19'
const {max,min,hypot,ceil,round,floor,abs,PI,cos,sin}=Math
// Plan frame: s metres north along the east front from its south corner, w metres west of it.
const S=[.4207,.9072],W=[-.9072,.4207]
const P=(s,w)=>[-898.79+S[0]*s+W[0]*w,-217.37+S[1]*s+W[1]*w]
const St=3.33
const c={pink:0xcabdb6,terra:0xad8b78,roof:0x4f4f49,eave:0x3f3e3b,soffit:0xbdbab1,beam:0x9d8c82,frame:0xeeede8,
 stone:0x77756c,joint:0xa09c90,pipe:0x9b9c99,slab:0xa5a195,door:0x49352f,dark:0x43423f}
const glass=[0x7a8284,0x8d9494,0x636b6d,0xa0a5a3]
// Ground-floor level, tied to the street where the relief is undisturbed.
const level=t=>t.ground(...P(-26,30))+1.75
const on=(t,y)=>({...t,ground:()=>y})
// Elevation from a to b, left to right as seen from outside. h is counted from the ground floor.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],k=.87+.1*abs(u[0])
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,H,d,col,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,H,d),pt(l,H,d),col,1,z*k)
 const slab=(l,r,h,H,d,D,col)=>{face(l,r,h,H,D,col)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,H,D),pt(s,H,d),col,1,.76*k)
  t.quad(pt(l,H,d),pt(r,H,d),pt(r,H,D),pt(l,H,D),col,1,k);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),col,1,.6)}
 const low=(l,r)=>min(...[l,(l+r)/2,r].map(s=>{const q=pt(s,0,.3);return t.ground(q[0],q[2])}))-y-.3
 return {L,u,n,pt,face,slab,low}
}
// Window ribbon: frame, panes, pale reveal on the far side and a thin sill.
function win(t,w,l,r,h,H,n,i=0,gray=false,rows=1){
 const fr=gray?0xa9aca6:c.frame
 if(!t.detail){w.face(l,r,h,H,.045,fr);w.face(l+.07,r-.07,h+.07,H-.07,.06,glass[i%2],1.05);return}
 const q=(r-l)/n,v=(H-h)/rows
 for(let j=0;j<n;j++)for(let k=0;k<rows;k++)w.face(l+q*j+.06,l+q*(j+1)-.06,h+v*k+.07,h+v*(k+1)-.06,.09,glass[floor(rnd(i*3.1+j,h+k)*3.99)],1.06)
 for(let j=1;j<n;j++)w.slab(l+q*j-.05,l+q*j+.05,h,H,.06,.115,fr)
 for(let k=1;k<rows;k++)w.slab(l,r,h+v*k-.05,h+v*k+.05,.06,.115,fr)
 w.slab(l-.05,r+.05,h-.09,h-.01,0,.13,0xb5b2aa)
}
// Galvanised downpipe with a swan neck under the eave and a kicked foot.
function pipe(t,w,s,top,foot){
 if(t.detail)return
 const a=(h,d)=>w.pt(s,h,d)
 tube(t,a(top,.72),a(top-.75,.16),.055,c.pipe,5);tube(t,a(top-.75,.16),a(foot+.35,.16),.06,c.pipe,6);tube(t,a(foot+.35,.16),a(foot+.12,.5),.06,c.pipe,5)
}
// Rubble plinth: dark field in the far pass, irregular stones with pale joints near by.
function plinth(t,w,l,r,low,top,d=.06){
 if(r-l<.05||top-low<.05)return
 if(!t.detail){w.face(l,r,low,top,d,c.stone);return}
 w.face(l,r,low,top,d+.006,c.joint,.72)
 const n=max(1,round((r-l)/.44)),m=max(1,ceil((top-low)/.32)),H=.32
 const v=(i,j)=>[min(r,max(l,l+(r-l)*(i+(j%2?.5:0)+.62*(rnd(i+l,j*3.1+w.u[0])-.5))/n)),min(top,max(low,top-H*(j+.55*(rnd(j+i*1.7,l+i)-.5)*(j?1:0))))]
 const tones=[0x6f7068,0x848174,0x7b766a,0x66685f,0x8b8778,0x757a70]
 for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
  const A=v(i,j),B=v(i+1,j),C=v(i+1,j+1),D=v(i,j+1),mx=(A[0]+B[0]+C[0]+D[0])/4,my=(A[1]+B[1]+C[1]+D[1])/4,q=([x,h])=>w.pt(mx+(x-mx)*.9,my+(h-my)*.87,d+.016)
  if(B[0]-A[0]<.06&&C[0]-D[0]<.06)continue
  t.quad(q(D),q(C),q(B),q(A),tones[floor(rnd(i*2.3+l,j*5.7)*5.99)%6],1,.84+.2*rnd(i,j+l))
 }
}
// One elevation. bays: {k,w,p,s,...}; k: W window on every floor, . blank, T stair with a
// door below and windows on the landings, H tall grid over a blank wall over a window,
// G glass stair of the passage wing; p a downpipe on the right edge.
function front(t,a,b,y,{bays,floors=4,from=0,eave,skip,pipe0}){
 const w=wall(t,a,b,y),sum=bays.reduce((v,q)=>v+q.w,0),f=w.L/sum,low=w.low(0,w.L)
 const base=from?from*St-.45:0
 if(!t.detail)w.face(0,w.L,from?base:low,eave,0,c.pink)
 if(!from)plinth(t,w,0,w.L,low,0)
 if(!t.detail&&!from)w.slab(0,w.L,-.05,.02,0,.1,0x605b53)
 let x=0
 const row=(l,r,h)=>{if(!t.detail)w.face(l,r,h,h+1.78,.018,c.terra)}
 if(pipe0)pipe(t,w,.12,eave,from?-1.3:low+.2)
 bays.forEach((q,i)=>{
  const l=x*f,r=(x+q.w)*f,m=(l+r)/2;x+=q.w
  if(skip&&m>skip[0]&&m<skip[1])return
  const g=q.g??.38,foot=from?-1.3:low+.2
  if(q.k==='W')for(let k=from;k<floors;k++){
   if(q.no?.includes(k))continue
   const h=k*St+.85;if(q.band!==0)row(l,r,h);win(t,w,l+g,r-g,h,h+1.78,q.n||6,i*5+k)}
  if(q.k==='T'){
   if(!t.detail)w.face(l,r,low,eave,.012,c.terra)
   for(let k=1;k<floors;k++)win(t,w,l+(q.in??.45),r-(q.in??.45),k*St-.62,k*St+.78,q.n||3,i+k)
   // Recessed porch: steel leaves between plastered posts.
   if(q.door!==false){const z=q.door||1.25,o=m+(q.off||0);w.face(o-z-.14,o+z+.14,low,1.5,.03,0xd8d2c8);if(!t.detail)w.face(o-z,o+z,low,1.38,.05,c.dark)
    const e=q.leaf||2,lo=q.sill??-.85;for(let j=0;j<e;j++){const A=o-z+2*z*j/e+.05,B=o-z+2*z*(j+1)/e-.05;w.face(A,B,lo,1.3,.07,c.door);if(t.detail){w.face(A+.12,B-.12,lo+.25,1.1,.085,0x54403a);w.slab(B-.16,B-.1,lo+.95,lo+1.15,.08,.15,0xb9b6ad)}}}
  }
  if(q.k==='H'){win(t,w,l+.35,r-.35,.85,2.63,6,i);win(t,w,l+.35,r-.35,2*St-.1,2*St+2.63,5,i+2,false,3)}
  if(q.k==='G'){
   if(!t.detail)w.face(l,r,base,eave,.014,c.terra)
   win(t,w,l+.5,r-.5,from*St+.85,(floors-1)*St+2.63,4,i,true,6)}
  if(q.p)pipe(t,w,r,eave,foot)
 })
 if(!t.detail)for(const e of [[0,.34],[w.L-.34,w.L]])w.face(...e,from?base:.02,eave,.02,c.terra)
 return w
}
// Hipped roof over s0..s1, w0..w1 with a boxed eave; ridge runs along the longer side.
function roof(t,y,[s0,s1],[w0,w1],rise,{o=.85,ends=[1,1],hip=.8}={}){
 if(t.detail)return
 const a=[s0-o,s1+o],b=[w0-o,w1+o],q=(s,w,h)=>{const p=P(s,w);return [p[0],y+h,p[1]]}
 const A=q(a[0],b[0],.12),B=q(a[0],b[1],.12),C=q(a[1],b[1],.12),D=q(a[1],b[0],.12),long=a[1]-a[0]>b[1]-b[0]
 const i=(long?b[1]-b[0]:a[1]-a[0])/2*hip,m=long?(b[0]+b[1])/2:(a[0]+a[1])/2
 const e=long?[q(a[0]+i*ends[0],m,rise),q(a[1]-i*ends[1],m,rise)]:[q(m,b[0]+i*ends[0],rise),q(m,b[1]-i*ends[1],rise)]
 if(long){t.quad(A,e[0],e[1],D,c.roof,2,.95);t.quad(B,C,e[1],e[0],c.roof,2,.85);t.tri(A,B,e[0],c.roof,2,.9);t.tri(C,D,e[1],c.roof,2,.8)}
 else{t.quad(A,B,e[1],e[0],c.roof,2,.95);t.quad(D,e[0],e[1],C,c.roof,2,.82);t.tri(A,e[0],D,c.roof,2,.9);t.tri(B,C,e[1],c.roof,2,.85)}
 const d=p=>[p[0],p[1]-.24,p[2]];for(const [u,v,k] of [[A,B,1],[B,C,.85],[C,D,.8],[D,A,.95]])t.quad(d(u),d(v),v,u,c.eave,1,k)
 t.quad(d(A),d(B),d(C),d(D),0x8b867d,1,.72)
}
function chimney(t,y,s,w,h=2.1,l=1.5){
 if(t.detail)return
 const o=on(t,y);box(o,P(s,w),S,l,.75,-1.2,h,0xd6d3ca);box(o,P(s,w),S,l+.3,1.05,h,h+.14,0x6e6a62);box(o,P(s,w),S,l-.4,.5,h+.14,h+.3,0x57544e)
}
// Relief mosaic on the south ends, 34-37 s: an enamelled panel in stepped slabs, green and
// teal on the left, rust on the right, two pale figures. Colours only, no lettering.
const art=[0x66744f,0x55726a,0x4b6265,0x7f8753,0x7a5245,0x82594a,0x664539,0x9f9058,0xb4b6b0,0x76838f,0x655f72]
function mosaic(t,w,x){
 const parts=[[.35,2.3,8.2,10.4],[.15,3.1,6.2,8.9],[0,2.75,3.9,6.5],[.1,3.0,1.5,4.3],[.4,2.8,-.1,1.9]].map(([l,r,h,H])=>[x+l,x+r,h+1.6,H+1.6])
 if(!t.detail)for(const [i,[l,r,h,H]] of parts.entries()){w.slab(l,r,h,H,0,.1+.015*i,[0x74513f,0x696c4e,0x70503f,0x6c5344,0x556866][i]);w.slab(r-.5,r+.12,h+.35,H-.3,0,.2,0x74493b)}
 else for(const [i,[l,r,h,H]] of parts.entries()){
  // Ragged tesserae: a jittered grid, so that the picture reads as poured glass, not as pixels.
  const n=round((r-l)/.17),m=round((H-h)/.21),d=.116+.015*i
  const v=(j,k)=>[l+(r-l)*(j+(j&&j<n?.7*(rnd(j+i*9,k)-.5):0))/n,h+(H-h)*(k+(k&&k<m?.7*(rnd(k,j+i*5)-.5):0))/m]
  for(let j=0;j<n;j++)for(let k=0;k<m;k++){
   const u=(j+.5)/n,y=h+(H-h)*(k+.5)/m,z=rnd(j+i*9,k*3.3),edge=.56+.16*sin(y*1.9)+.1*sin(y*4.7+i)
   const fig=abs(u-.4-.13*sin(y*2.6))<.13&&sin(y*1.35+1)>-.1
   const col=fig&&z>.25?art[z>.6?8:z>.4?9:10]:u>edge?art[4+floor(z*2.99)]:i===4?art[2-floor(z*1.99)]:z>.9?art[7]:art[floor((.5+.5*sin(y*.9+u*3))*2.2+z*1.7)]
   const q=([a,b])=>w.pt(a,b,d);t.quad(q(v(j,k)),q(v(j+1,k)),q(v(j+1,k+1)),q(v(j,k+1)),col,1,.84+.2*rnd(k,j+i))
  }
 }
}
const W6=(p,n=6)=>({k:'W',w:6,p,n})
const sideBays=[{k:'T',w:3.7,n:3,off:-.2},W6(1),W6(),W6(1),W6(),W6(1),W6(),{k:'W',w:3.2,n:3,p:1},{k:'W',w:2.1,n:2},{k:'T',w:5.6,n:5,leaf:3,door:1.9,in:.35},{k:'W',w:2.1,n:2,p:1},{k:'W',w:5.6,n:5},{k:'.',w:.5}]
// Mirror the order; a pipe on the right edge becomes one on the left, so move it over.
const mirror=b=>{const r=b.slice().reverse().map(q=>({...q,p:0,off:-(q.off||0)}));b.forEach((q,i)=>{if(q.p&&i<b.length-1)r[b.length-2-i].p=1});return r}
const yardBays=[{k:'T',w:4.1,n:3},...[1,0,1,0,1,0].map(p=>W6(p)),{k:'.',w:22}]
const EAVE=3*St+3.85,MID=2*St+3.75
function school(p,t){

 const y=level(t),E=EAVE,M=MID
 // East and west wings.
 front(t,P(0,0),P(62.4,0),y,{bays:sideBays,eave:E,pipe0:1})
 front(t,P(60.2,59.3),P(-2.6,59.3),y,{bays:mirror(sideBays),eave:E,pipe0:1})
 front(t,P(62.4,10.35),P(0,10.35),y,{bays:mirror(yardBays),eave:E,skip:[0,18]})
 front(t,P(-2.6,49.5),P(60.2,49.5),y,{bays:yardBays,eave:E,skip:[46,70]})
 const plain=(a,b,eave)=>{const w=wall(t,a,b,y),low=w.low(0,w.L);if(!t.detail){w.face(0,w.L,low,eave,0,c.pink);for(const e of [[0,.34],[w.L-.34,w.L]])w.face(...e,0,eave,.02,c.terra)}plinth(t,w,0,w.L,low,0);return w}
 // South ends with the mosaics; the strip beside the passage wing is terracotta with windows.
 for(const [a,b,left] of [[P(0,10.35),P(0,0),1],[P(-2.6,59.3),P(-2.6,49.5),0]]){
  const w=plain(a,b,E),l=left?0:w.L-2.5
  if(!t.detail)w.face(l,l+2.5,0,E,.022,c.terra)
  for(let k=1;k<3;k++)win(t,w,l+.55,l+1.95,k*St+.5,k*St+2.28,2,k)
  mosaic(t,w,left?3.4:w.L-6.6)
 }
 plain(P(62.4,0),P(62.4,10.4),E);plain(P(60.2,49.4),P(60.2,59.3),E)
 // North wing: three floors, the tall grids light the halls.
 const north=[{k:'W',w:5.4,n:4,p:1},{k:'H',w:6,p:1},{k:'W',w:5.4,n:5},{k:'W',w:5.4,n:5,p:1},{k:'W',w:5.4,n:5,p:1},{k:'H',w:6,p:1},{k:'W',w:5.4,n:5,no:[0]}]
 front(t,P(65.6,10.4),P(65.6,49.3),y,{bays:north,floors:3,eave:M})
 plain(P(65.6,49.3),P(60,49.3),M);plain(P(62.3,10.4),P(65.6,10.4),M)
 const yard=[{k:'W',w:5.6,n:5},{k:'W',w:4,n:4,p:1},{k:'W',w:5.6,n:5},{k:'W',w:8,n:6,g:1.2,no:[0]},{k:'W',w:5.6,n:5,p:1},{k:'W',w:4.6,n:4},{k:'W',w:5.6,n:5}]
 front(t,P(44.5,49.5),P(44.5,10.4),y,{bays:yard,floors:3,eave:M})
 entry(t,y)
 // South wing: two floors over the passage.
 const s0=-8,s1=4,wing=[{k:'W',w:4.6,n:4},{k:'W',w:6.1,n:5,p:1},{k:'W',w:5.4,n:5,p:1},{k:'G',w:6.6,p:1},{k:'W',w:5.4,n:5,p:1},{k:'W',w:5,n:4},{k:'W',w:6.1,n:5}]
 const o={from:1,floors:3,eave:M}
 front(t,P(s0,49.5),P(s0,10.35),y,{...o,bays:wing,pipe0:1})
 front(t,P(s1,10.35),P(s1,49.5),y,{...o,bays:mirror(wing)})
 const B=St-.45
 if(!t.detail)for(const [a,b] of [[P(s0,10.35),P(0,10.35)],[P(-2.6,49.5),P(s0,49.5)]]){const w=wall(t,a,b,y);w.face(0,w.L,B,M,0,c.pink);const q=a[0]===P(s0,10.35)[0]?0:w.L-.4;w.face(q,q+.4,B,M,.02,c.terra)}
 passage(t,y,s0,s1,B)
 if(t.detail)return
 roof(t,y+E,[0,62.4],[0,10.35],2.5);roof(t,y+E,[-2.6,60.2],[49.5,59.3],2.4)
 roof(t,y+M,[s0,s1],[10.4,49.4],2.3,{hip:.55});roof(t,y+M,[44.5,65.6],[10.4,49.4],2.9,{hip:.5})
 for(const s of [3.5,9,24,40,55])chimney(t,y+E+2,s,5.6,1.7)
 for(const s of [8,30,46])chimney(t,y+E+2,s,54.2,1.5)
 chimney(t,y+M+2,-1,24,1.3);chimney(t,y+M+2,56,38,1.3)
}
const colW=[10.9,16,21.1,26.6,33.2,38.7,44.6,49]
// Columns with a rubble foot, beams and a coffered white ceiling with lamp strips.
function passage(t,y,s0,s1,B){
 const q=(s,w,h)=>{const p=P(s,w);return [p[0],y+h,p[1]]}
 if(!t.detail)for(let i=0;i<20;i++){const a=10.35+39.15*i/20,b=a+39.15/20;t.quad(q(s0,a,B),q(s1,a,B),q(s1,b,B),q(s0,b,B),c.soffit,1,i%2?.93:.98)}
 const o=on(t,y)
 for(const s of [s0+.3,-2.2,s1-.3])for(const [i,w] of colW.entries()){
  if(s>-1&&(i===0||i===7))continue
  const p=P(s,w),g=t.ground(...p)-y
  if(!t.detail){box(o,p,S,.44,.44,g-.3,B,s<-6?0xcbb8af:0xa8968c);box(o,p,S,.56,.56,g-.3,g+1.4,c.stone)}
  else for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){ // stone courses on the four sides
   const n=[S[0]*dx+W[0]*dz,S[1]*dx+W[1]*dz],u=[-n[1],n[0]],a=[p[0]+n[0]*.28+u[0]*.28,p[1]+n[1]*.28+u[1]*.28],b=[p[0]+n[0]*.28-u[0]*.28,p[1]+n[1]*.28-u[1]*.28]
   plinth(t,wall(t,b,a,y),0,.56,g,g+1.4,.004)
  }
 }
 if(t.detail){
  for(let i=1;i<20;i++){const w=10.35+39.15*i/20;box(on(t,y),P((s0+s1)/2,w),S,s1-s0-.4,.05,B-.02,B-.005,0x77746c)}
  for(const w of [18.5,29.9,41.6])for(const s of [-5,1])box(on(t,y),P(s,w),W,1.3,.14,B-.11,B-.03,0xe9e8e2);return
 }
 for(const s of [s0+.3,-2.2,s1-.3])box(o,P(s,29.9),W,39,.34,B-.28,B,c.beam)
 for(const w of colW)box(o,P((s0+s1)/2,w),S,s1-s0-.3,.3,B-.24,B-.002,0xa59a91)
}
// Main entrance across the yard, 48-52 s: steps with yellow nosings, a grey ramp on the
// right, brown doors under a hipped canopy of green metal tiles.
function entry(t,y){
 const w0=27.4,w1=34.2,s=44.5,d=4,o=on(t,y),mid=(w0+w1)/2,g=t.ground(...P(s-d-1.5,mid))-y
 const q=(s,w,h)=>{const p=P(s,w);return [p[0],y+h,p[1]]}
 if(!t.detail){
  const w=wall(t,P(s,w1),P(s,w0),y)
  w.face(0,6.8,-.1,2.75,.02,0x8d6a5c);w.face(1,2.6,0,2.35,.05,c.door);w.face(4.3,5.9,0,2.35,.05,c.door);w.face(3,3.75,1.3,2,.05,0xcfcdc4)
  box(o,P(s-d/2,mid),W,w1-w0,d,g-.3,0,0x9d9a90)
  const n=max(2,round(-g/.16));for(let i=1;i<n;i++)box(o,P(s-d-.17+.34*(i-n/2)*-1-.17*n,mid+.9),W,w1-w0-1.9,.36,g-.2,g*i/n,0xbcb695,i%2?0xc9c19a:0xb8b294)
  for(const i of [0,n-1])box(o,P(s-d-.34*i-.02,mid+.9),W,w1-w0-1.9,.07,g*(i+1)/n,g*(i+1)/n+.17,0xcfc04a)
  const z=s-d-.34*n-.3;t.quad(q(s-d,w0,.01),q(s-d,w0+1.7,.01),q(z,w0+1.7,g+.08),q(z,w0,g+.08),0x8f979c,1,1)
  for(const a of [w0+.25,w1-.25]){box(o,P(s-d+.3,a),W,.4,.4,g,2.75,0xd9cac2)}
  box(o,P(s-d/2,mid),W,w1-w0+.7,d+.5,2.75,3.1,0xe4e1d8)
  const A=q(s-d-.65,w0-.65,3.1),B=q(s-d-.65,w1+.65,3.1),C=q(s,w1+.65,3.1),D=q(s,w0-.65,3.1),e=q(s-1.2,w0+2,4.35),f=q(s-1.2,w1-2,4.35)
  t.quad(A,B,f,e,0x3e6650,1,1);t.tri(B,C,f,0x3e6650,1,.86);t.tri(D,A,e,0x3e6650,1,.86);t.quad(C,D,e,f,0x3e6650,1,.8)
  return
 }
 for(let i=1;i<12;i++){const k=i/12,a=w0-.65+(w1-w0+1.3)*k,x=min(1,k*3.2,(1-k)*3.2);t.quad(q(s-d-.65,a-.03,3.13),q(s-d-.65,a+.03,3.13),q(s-d-.65+4.1*x,a+.03,3.13+1.25*x),q(s-d-.65+4.1*x,a-.03,3.13+1.25*x),0x31533f)}
 const a=q(s-d,w0+.05,1),b=q(s-d-2.2,w0+.05,g+1);tube(t,a,b,.025,0xb9bbb8,5);tube(t,q(s-d-2.2,w0+.05,g),b,.025,0xb9bbb8,5);tube(t,q(s-d,w0+.05,0),a,.025,0xb9bbb8,5)
}
// --- Ground ---------------------------------------------------------------
const turf=[0x6f7a49,0x788250,0x69734a,0x80825a,0x737d4b],worn=[0x7d7860,0x86806a,0x747058,0x6f7450]
const ring=(f,[s0,s1],[w0,w1],ds,dw)=>{const n=max(1,ceil((s1-s0)/ds)),m=max(1,ceil((w1-w0)/dw));for(let i=0;i<n;i++)for(let j=0;j<m;j++)f(s0+(s1-s0)*i/n,s0+(s1-s0)*(i+1)/n,w0+(w1-w0)*j/m,w0+(w1-w0)*(j+1)/m,i,j)}
// The lanes run a little askew to the school. Edges of the plot snap to them.
const south=w=>-13.9-.0325*(w+6),north=w=>70.35-.016*w,west=s=>62.9-.0088*(s+12),east=s=>-4.45+.0297*(s+15.5)
const snap=(s,w)=>[s<=-15?south(w):s>=70?north(w):s,w>=62.4?west(s):w<=-3.4?east(s):w]
const gp=(t,s,w,h)=>{const p=P(...snap(s,w));return [p[0],t.ground(...p)+h,p[1]]}
function lawn(t,S0,W0,{h=.1,pal=turf,tag=2.25,step=2.2}={}){
 if(t.detail)return
 ring((a,b,l,r,i,j)=>t.quad(gp(t,a,l,h),gp(t,a,r,h),gp(t,b,r,h),gp(t,b,l,h),pal[floor(rnd(a+1,l)*pal.length*.999)],tag,.92+.14*rnd(l,a)),S0,W0,step,step)
}
// Concrete paving: big slabs laid in rows, weathered unevenly, open joints near by.
function paving(t,S0,W0,h=.13,ds=1.5,dw=3){
 const tones=[0xa6a296,0x9d998c,0xaeaa9d,0x979386]
 ring((a,b,l,r,i,j)=>{
  if(!t.detail)t.quad(gp(t,a,l,h),gp(t,a,r,h),gp(t,b,r,h),gp(t,b,l,h),tones[floor(rnd(i+S0[0],j*3+W0[0])*3.99)],1,.93+.12*rnd(j,i))
  else for(const [x,y,z,v] of [[a-.02,a+.03,l,r],[a,b,l-.02,l+.025]])t.quad(gp(t,x,z,h+.02),gp(t,x,v,h+.02),gp(t,y,v,h+.02),gp(t,y,z,h+.02),rnd(i,j)>.8?0x6d7050:0x6b675c,1,1)
 },S0,W0,ds,dw)
}
function kerb(t,pts,h=.24,wd=.17){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[e,f]=pts[i],L=hypot(e-a,f-b),n=max(1,round(L/1.9))
  for(let j=0;j<n;j++){const k=(j+.5)/n,p=P(a+(e-a)*k,b+(f-b)*k),q=P(e,f),o=P(a,b);box(t,p,[q[0]-o[0],q[1]-o[1]],L/n-.03,wd,-.2,h+.03*(rnd(j,a)-.5),rnd(j+a,b)>.5?0xa19d92:0x928e83)}}
}
const prop=(s,w,draw)=>({at:P(s,w),draw})
// Overgrown hedge: a thin dark core inside a row of leafless bushes.
const bush=(s0,w0,s1,w1,o)=>prop((s0+s1)/2,(w0+w1)/2,t=>{
 hedge(t,[P(s0,w0),P(s1,w1)],{...o,h:o.h*.56,w:.5})
 const n=round(hypot(s1-s0,w1-w0)/.75);for(let i=0;i<=n;i++)shrub(t,P(s0+(s1-s0)*i/n+.5*(rnd(i,w0)-.5),w0+(w1-w0)*i/n),o.h*(.95+.2*rnd(i,s0)),o.w*.62,i%3?o.color:0x6e5c4b)})
const ground=[
 // Front: paved forecourt between two hedged lawns, through the passage to the entrance.
 prop(-10,30,t=>{paving(t,[-15,-8.3],[19.5,42.5]);kerb(t,[[south(-3),-3],[south(19.4),19.4],[-8.6,19.4]]);kerb(t,[[-8.6,42.6],[south(42.6),42.6],[south(60),60],[-13.4,62.4]]);if(!t.detail)for(let i=0;i<12;i++)box(t,P(south(20.3+i*1.9),20.3+i*1.9),W,1.85,.2,-.2,.16,0x989489)}),
 prop(-2,30,t=>paving(t,[-8.3,5],[10.6,49.3])),
 prop(-11,13,t=>{lawn(t,[-15,-8.4],[-3.4,19.3]);lawn(t,[-8.4,-1],[-3.4,10.2]);if(!t.detail){const a=gp;ring((l,r,u,v)=>t.quad(a(t,l,u,.12),a(t,l,v,.12),a(t,r,v,.12),a(t,r,u,.12),0x8f8a78),[-14,-8.6],[5.6,6.4],1.2,1)}}),
 prop(-11,50,t=>{lawn(t,[-15,-8.4],[42.7,62.4]);lawn(t,[-8.4,-3],[49.8,62.4])}),
 // Yard: paved middle, lawns along the side wings.
 prop(20,30,t=>paving(t,[5,39],[20,41],.12,1.5,3)),
 prop(20,15,t=>{lawn(t,[5,44],[11.4,19.9]);kerb(t,[[5.2,20],[39,20]],.2)}),
 prop(20,45,t=>{lawn(t,[5,44],[41.1,48.6]);kerb(t,[[5.2,41],[39,41]],.2)}),
 prop(42,37,t=>{lawn(t,[39,44.2],[35,41]);lawn(t,[39,44.2],[20,26.6]);paving(t,[38.8,41],[26.7,34.9],.12)}),
 // East side: lawn up to the lane, concrete apron under the wall, porch at the south door.
 prop(30,-2,t=>{lawn(t,[-1,62],[-3.4,-.8]);paving(t,[0,62.3],[-.85,-.02],.15,2.2,.9)}),
 // West side: the same apron, lawn and kerb; worn earth near the north door.
 prop(20,61,t=>{lawn(t,[-3,43],[60.2,62.4]);lawn(t,[43,62],[60.2,62.4],{pal:worn});paving(t,[-2.6,60.2],[59.35,60.2],.15,2.2,.9);kerb(t,[[-13.4,62.4],[-11,west(-11)],[45.9,west(45)]]);kerb(t,[[51.5,west(51)],[63,west(63)]])
  for(let i=0;i<60;i++)grassTuft(t,P(64*rnd(i)-2,i%2?61.9:60.5),.22,.16,i%3?0x6f7448:0x837c5c,6)}),
 // North side.
 prop(69,30,t=>{lawn(t,[65.7,70],[12.6,49],{h:.11});kerb(t,[[north(-1),-1],[north(48),48],[69.2,49.4]])}),
 prop(67,55,t=>lawn(t,[60.4,70],[49.6,62.4],{pal:worn,h:.09}))
]
// Steps or a slab in front of a door. dir: outward in the plan frame.
function porch(t,y,s,w,out,width,depth,top,col=0x8f8d86){
 if(t.detail)return
 const o=on(t,y),g=t.ground(...P(s,w+out*(depth+1)))-y,n=max(1,round((top-g)/.17))
 box(o,P(s,w+out*depth/2),S,width,depth,g-.5,top,col)
 for(let i=1;i<n;i++)box(o,P(s,w+out*(depth+.16+.32*(i-1)+0)),S,width,.33,g-.5,top-(top-g)*i/n,i%2?0x9b988f:0x8a877e)
}
const objects=[
 prop(1.6,-1,t=>porch(t,level(t),1.9,-.05,-1,4,1.5,-.85)),
 prop(-.8,61,t=>porch(t,level(t),-.7,59.35,1,3.6,1,-.75)),
 // Grey ramp with a yellow edge at the north-west door, 78-82 s.
 prop(48.6,61,t=>{if(t.detail)return
  const y=level(t)-.72,a=46.1,b=51.3,q=(s,w,h)=>{const p=P(s,w);return [p[0],h,p[1]]},g=s=>t.ground(...P(s,62.6))+.14
  t.quad(q(a,59.36,y),q(a,62.6,g(a)),q(b,62.6,g(b)),q(b,59.36,y),0x8b8c8b,1,1)
  for(const s of [a,b]){t.quad(q(s,59.36,y-1),q(s,62.6,g(s)-1),q(s,62.6,g(s)),q(s,59.36,y),0x85837c,1,.8);t.quad(q(s-.06,59.36,y+.015),q(s-.06,62.6,g(s)+.015),q(s+.06,62.6,g(s)+.015),q(s+.06,59.36,y+.015),0xd2c64a,1,1)}}),
 // Two downpipes by that door end in long pipes across the grass.
 prop(43,61,t=>{if(t.detail)return;for(const s of [43.6,54.2]){const a=P(s,59.5),b=P(s-1.1,61.9);tube(t,[a[0],t.ground(...a)+.75,a[1]],[b[0],t.ground(...b)+.2,b[1]],.09,c.pipe,7)}}),
 // Rubble terraces with concrete copings at both north corners, 92-95 and 101-106 s.
 terrace(61.9,68.3,-1.7,10.9,1),terrace(60.4,68.3,49,62,-1),
 // Sacks, boards and loose stone heaped along the north plinth.
 prop(67.4,30,t=>{if(t.detail)return;for(let i=0;i<44;i++)rubble(t,P(65.85+.7*rnd(i,8),13.3+34*rnd(i,4)),i)})
]
function rubble(t,o,i){
 const k=.16+.3*rnd(i,2),y=t.ground(...o)+.05,R=.25+.3*rnd(i,6),col=[0xb9b7ad,0x6c685e,0x8b8678,0x57554f,0xa5a195][i%5]
 const q=(a,h,m)=>{const e=R*m*(.75+.5*rnd(a%5,i));return [o[0]+e*cos(a*1.257),y+h,o[1]+e*sin(a*1.257)]}
 for(let a=0;a<5;a++){t.quad(q(a,-.1,1),q(a+1,-.1,1),q(a+1,k*.8,.7),q(a,k*.8,.7),col,1,.72+.07*a);t.tri(q(a,k*.8,.7),q(a+1,k*.8,.7),[o[0],y+k,o[1]],col,1,1)}
}
function terrace(s0,s1,w0,w1,side){
 return prop(s1-1,(w0+w1)/2,t=>{
  const y=level(t),T=-.28,o=on(t,y),edge=[[P(s1,w0),P(s1,w1)],[P(s0,w0),P(s1,w0)],[P(s1,w1),P(s0,w1)]]
  for(const [a,b] of edge){const w=wall(t,a,b,y),low=w.low(0,w.L);plinth(t,w,0,w.L,low,T-.14,.02);if(!t.detail)w.slab(-.1,w.L+.1,T-.14,T,-.5,.14,0x7f7c74)}
  if(t.detail)return
  const q=(s,w)=>{const p=P(s,w);return [p[0],y+T-.02,p[1]]};t.quad(q(s0,w0),q(s0,w1),q(s1,w1),q(s1,w0),0x8c897f,1,1)
  // Steps climb to the terrace along the north wall.
  const e=side>0?w1:w0,g=t.ground(...P(s1-.9,e+side*2.4))-y,n=max(3,round((T-g)/.17))
  for(let i=1;i<=n;i++)box(o,P(s1-1,e+side*(.17+.34*(i-1))),S,1.4,.36,g-.3,T-(T-g)*i/(n+1),i%2?0x8b887e:0x7c796f)
 })
}
const plants=[
 bush(-12.6,8.5,-12.6,19,{h:1.7,w:1.6,color:0x5f4f42}),bush(-11.3,10,-11.3,18.6,{h:1.55,w:1.4,color:0x655446}),
 bush(-12.3,43,-12.3,57,{h:1.3,w:1.3,color:0x64523f}),
 prop(-7.5,54.5,t=>{thuja(t,P(-7.2,54),9.5,2.5,0x3c5138);thuja(t,P(-6.4,57.6),8.3,2,0x3a4f38)}),
 prop(-11,60.5,t=>spruce(t,P(-9.8,60),11.5,2.5)),
 prop(-10,12,t=>tree(t,P(-9.9,15.4),{h:7.2,r:2.9,form:'orchard'})),
 prop(39,45,t=>{spruce(t,P(38,45.2),7.4,1.9,0x2f4a35);shrub(t,P(30,44.6),1.2)}),
 prop(18,15,t=>{shrub(t,P(12,15),1.3);shrub(t,P(27,14.5),1.1);tree(t,P(34,15.5),{h:5.5,r:1.8})}),
 // Birch and the crooked tree at the fork of the lane, 33-36 s.
 prop(-13,-11,t=>{birch(t,P(-11,-11),13.5,3.4);tree(t,P(-8.8,-9.2),{h:5.2,r:2.3,form:'orchard'})})
]
export default {
 id:'s15',route:[],pave:false,
 // The contour leaves the passage and the yard open, so that one can walk through.
 buildings:[{at:[-912,-175],outline:[[62.4,0],[0,0],[0,10.35],[44.5,10.4],[44.5,49.5],[-2.6,49.5],[-2.6,59.3],[60.2,59.3],[60.2,49.4],[65.6,49.3],[65.6,10.4],[62.4,10.4]].map(q=>P(...q)),draw:school}],
 props:[...ground,...objects,...plants],trees:[]
}
