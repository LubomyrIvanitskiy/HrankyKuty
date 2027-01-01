// Survey drive 2, 76-128 s: south-west from the town centre turn (-2162,65) past
// the shops, the plastered houses and the slab blocks to the white church and the
// junction at (-2371,-272).
// Estimated: storey heights, widths of verges and bays, tree positions within about
// 3 m, rear elevations (plain continuation of the visible pattern), church heights
// (from door and fence proportions, 117-122 s) and the depth of its rear parts.
import {own,spruce,thuja,fence,pole,wires,hedge,sign,box,tube,tree,birch,shrub,shade} from '../props.js?v=sv12'
import {block} from '../block.js?v=sv12'
const {max,min,hypot,ceil,cos,sin,PI,abs,sqrt,round}=Math
// Street frame: s metres from the turn, d metres to the right (north-west).
const A=[-.52705,-.84983],R=[-.84983,.52705]
const P=(s,d)=>[-2162+A[0]*s+R[0]*d,65+A[1]*s+R[1]*d]
const L=[-R[0],-R[1]],B=[-A[0],-A[1]]
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
const on=(t,y)=>({...t,ground:()=>y})
const lerp=(pts,s)=>{for(let i=1;i<pts.length;i++)if(s<=pts[i][0]||i===pts.length-1){const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*max(0,min(1,(s-a)/(c-a)))}}
// The carriageway wanders a little about the straight line.
const axis=s=>lerp([[0,.3],[67,-.4],[109,.3],[163,-.6],[259,1.7],[346,1.8],[396,.3]],s)
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
// Bare earth and leaves under the tall conifers, greener by the shops and the church.
const mix=(a,b,k)=>[16,8,0].reduce((c,q)=>c|round((a>>q&255)*(1-k)+(b>>q&255)*k)<<q,0)
const tone=(s,d)=>{
 const bare=s>70&&s<250?(d>0?.72:.5):s>250?.16:.12,n=.5+.3*sin(s*.21+d*.5)+.2*sin(s*.63-d*1.1+2)
 return shade(mix(0x5d6743,0x5c5145,max(0,min(1,bare+(n-.5)*.9))),.95+.1*noise(s*2.3,d*3.1))
}
const asphalt=0x6b6a69

// ---------- roofs and walls ----------
function hip(p,t,y,i,rise,color,o=.7){
 if(t.detail)return
 const S=p.reduce((s,[a,b],k)=>{const [c,d]=p[(k+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 const ring=m=>p.map((q,k)=>{
  const a=p[(k+p.length-1)%p.length],b=p[(k+1)%p.length]
  const f=([x,z],[u,v])=>{const l=hypot(u-x,v-z);return [-(v-z)/l*S,(u-x)/l*S]}
  const n=f(a,q),r=f(q,b),c=max(.3,1+n[0]*r[0]+n[1]*r[1])
  return [q[0]+m*(n[0]+r[0])/c,q[1]+m*(n[1]+r[1])/c]
 })
 const e=ring(-o),r=ring(i),up=([x,z],h)=>[x,y+h,z]
 p.forEach((q,k)=>{
  const j=(k+1)%p.length,dx=p[j][0]-q[0],dz=p[j][1]-q[1],l=hypot(dx,dz)
  t.quad(up(e[k],0),up(e[j],0),up(r[j],rise),up(r[k],rise),color,2,.84+.14*dx/l)
  t.quad(up(e[k],-.26),up(e[j],-.26),up(e[j],.02),up(e[k],.02),0xcbc2ad,1,.9)
  t.quad(up(q,-.26),up(p[j],-.26),up(e[j],-.26),up(e[k],-.26),0x9f9888,1,.7)
 })
 t.fill(r,(a,b,c)=>t.tri(up(a,rise),up(b,rise),up(c,rise),color,2))
}
// Facade frame on a wall: u along the wall, h height, d outwards. a is the left
// corner as seen from outside.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]]
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=.95)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 // Half-round head of a window or door.
 const arch=(c,h,r,d,col,ry=r)=>{for(let i=0;i<8;i++){const q=k=>pt(c+r*cos(k*PI/8),h+ry*sin(k*PI/8),d);t.tri(pt(c,h,d),q(i),q(i+1),col,1,.95)}}
 const ring=(c,h,r,w,d,D,col,ry=r,n=10)=>{for(let i=0;i<n;i++){const q=(k,o,e)=>pt(c+(r+o)*cos(k*PI/n),h+(ry+o)*sin(k*PI/n),e)
  t.quad(q(i,0,D),q(i+1,0,D),q(i+1,w,D),q(i,w,D),col,1,.97);t.quad(q(i,w,d),q(i+1,w,d),q(i+1,w,D),q(i,w,D),col,1,.84);t.quad(q(i,0,d),q(i+1,0,d),q(i+1,0,D),q(i,0,D),col,1,.66)}}
 return {W,pt,face,slab,arch,ring}
}
// Arched window with white glazing bars.
function archWindow(w,t,c,h,k,r,{frame=0xe4e2dc,glass=0x3e464a,hood}={}){
 if(!t.detail){w.face(c-r-.1,c+r+.1,h-.1,k,.05,frame);w.arch(c,k,r+.1,.05,frame);w.face(c-r,c+r,h,k,.07,glass);w.arch(c,k,r,.07,glass);if(hood)w.ring(c,k,r+.1,.35,0,.14,hood)}
 else {for(const q of [-.33,.33])w.face(c+r*q-.035,c+r*q+.035,h,k+r*.9,.09,frame);for(let y=h+.8;y<=k+.05;y+=.8)w.face(c-r,c+r,y-.035,y+.035,.09,frame)}
}
// Short signs read on the footage, strokes on a 3 x 3 grid: 012 top, 345, 678 bottom.
const glyph={М:['60428'],"'":['14'],Я:['820358','46'],С:['2068'],Н:['06','35','28'],А:['618','35'],К:['06','238'],И:['0628'],Ш:['0682','17'],Е:['2068','35'],' ':[],
 П:['6028'],Т:['02','17'],Ц:['0682'],О:['06820'],В:['602586','35'],Р:['60253'],І:['17'],Г:['602'],Д:['60286'],У:['04','246'],L:['068'],G:['206854'],R:['60253','48'],Z:['0268'],Ч:['035','28'],S:['203586'],ь:['0685','35']}
Object.assign(glyph,{A:glyph.А,K:glyph.К,O:glyph.О,I:glyph.І,E:glyph.Е,T:glyph.Т,P:glyph.Р,C:glyph.С,н:glyph.Н,о:glyph.О,е:glyph.Е,ч:glyph.Ч,к:glyph.К})
function text(t,w,str,l,r,h,H,d,c){
 const n=str.length,step=(r-l)/n,k=step*.72,b=(H-h)*.085
 ;[...str].forEach((ch,i)=>{for(const q of glyph[ch]||[])for(let j=1;j<q.length;j++){
  const at=m=>[l+i*step+(m%3)/2*k+step*.14,H-(m/3|0)/2*(H-h)],[x,y]=at(+q[j-1]),[u,v]=at(+q[j]),W=hypot(u-x,v-y)||1,a=(v-y)*b/W,e=(x-u)*b/W
  t.quad(w.pt(x+a,y+e,d),w.pt(x-a,y-e,d),w.pt(u-a,v-e,d),w.pt(u+a,v+e,d),c,1,1)
 }})
}
const chimney=(t,y,o,h=1.9)=>{box(on(t,y),o,A,1.1,.65,-.6,h,0xa59a86);box(on(t,y),o,A,1.3,.85,h,h+.15,0x7d756a)}
// House from the block patterns under a low tiled roof.
function house(spec,i,rise,color,extra){
 return {at:spec.at,draw(p,t){
  const y=top(t,p),e=block({roof:'hip',...spec},p,t.ground,t.quad,t.tri,t.fill,t.detail)
  hip(p,t,y+e,i,rise,color)
  if(!t.detail)for(const q of spec.chimneys||[])chimney(t,y+e+rise-.9,P(...q))
  extra?.(p,t,y,e)
 }}
}

// ---------- street surface ----------
const K=3.6 // half width between kerbs
// Blocks of verge between the side streets: from, to, corner radius at both ends,
// outer edge of the lawn, centre of the footpath and its half width.
const blocks={
 1:[[14,38.5,0,1.5,20.4,16,1.9],[61.5,105.6,1.5,4,19.8,14,1.1],[112.4,158.6,4,5,20,13.1,1.1],[168.2,203.6,6,3,18,12.6,1],[209.8,288,3,5,17.9,13.6,1.05],[297,389,5,6,17,15,0]],
 [-1]:[[14,21.5,0,2,13.5,15.4,0],[56.5,64.4,1.5,2,13.3,15,0],[70,159.6,4,4,22,13.7,1.2],[166.6,286.6,4,5,22,13.6,1.1],[296.4,318.5,5,3,13.2,9.3,.8],[323.8,343.7,3,2,13.2,9.3,.8],[349.7,389,2,6,14,9.3,.8]]
}
const inset=(r,e)=>e>=r?0:r-sqrt(max(0,r*r-(r-e)**2))
function verge(t,side,[a,b,ra,rb,out,walk,w]){
 if(t.detail)return
 const v=(s,e,h)=>{const q=P(s,side*(K+e)+axis(s)*max(0,1-e/9));return [q[0],t.ground(...q)+h,q[1]]}
 const deep=out-K,rows=[0,.5,1.1,1.9,2.9,4.2,6,8.5,11,14,17,20].filter(e=>e<deep-.5).concat(deep)
 for(let j=1;j<rows.length;j++){
  const e=rows[j-1],f=rows[j],A0=a+inset(ra,e),A1=a+inset(ra,f),B0=b-inset(rb,e),B1=b-inset(rb,f),n=ceil((b-a)/2.6)
  for(let k=0;k<n;k++){const q=(l,r,i)=>l+(r-l)*i/n;t.quad(v(q(A0,B0,k),e,.25),v(q(A0,B0,k+1),e,.25),v(q(A1,B1,k+1),f,.25),v(q(A1,B1,k),f,.25),tone(q(A0,B0,k),side*(K+e)),1,1)}
 }
 // Kerb with both corners; chipped and uneven, as on the footage.
 const line=[]
 for(let i=5;i>=0;i--)if(ra)line.push([a+inset(ra,ra*i/5),ra*i/5]);if(!ra)line.push([a,0])
 for(let s=ceil(a+ra+1);s<b-rb-1;s+=3)line.push([s,0])
 for(let i=0;i<=5;i++)if(rb)line.push([b-inset(rb,rb*i/5),rb*i/5]);if(!rb)line.push([b,0])
 for(let i=1;i<line.length;i++){
  const [s,e]=line[i-1],[u,f]=line[i],l=hypot(u-s,f-e)||1,x=(e-f)/l*.17,z=(u-s)/l*.17,c=noise(s*3,u)>.5?0x98948a:0x858178
  t.quad(v(s,e,.02),v(u,f,.02),v(u,f,.28),v(s,e,.28),c,1,.8);t.quad(v(s,e,.28),v(u,f,.28),v(u+x,f+z,.28),v(s+x,e+z,.28),c,1,1)
 }
 if(w)paint(t,a+.3,b-.3,side*(walk-w),side*(walk+w),.272,walk<10?0x8d8b87:0x87847e,2.6,.51)
}
// Ground-following rectangle in the street frame.
function paint(t,s0,s1,d0,d1,h,c,step=3,tag=1,bend=0){
 if(t.detail)return
 const v=(s,d)=>{const q=P(s,d+bend*axis(s));return [q[0],t.ground(...q)+h,q[1]]},n=ceil((s1-s0)/step-.01),m=ceil(abs(d1-d0)/step-.01)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,e=d0+(d1-d0)*j/m,f=d0+(d1-d0)*(j+1)/m;t.quad(v(a,e),v(b,e),v(b,f),v(a,f),c,tag,1)}
}
// Mouth of a side street between two verge blocks: the lane itself and the asphalt inside
// both rounded corners. a, b: ends of the blocks, p, q: their corner radii.
function mouth(t,side,a,b,p,q,far){
 if(t.detail)return
 paint(t,a,b,side*(K-.5)+axis((a+b)/2),side*far,.21,asphalt,1.6,.51)
 const v=(s,e)=>{const o=P(s,side*(K+e)+axis(s)*max(0,1-e/9));return [o[0],t.ground(...o)+.215,o[1]]}
 for(const [c,m,w] of [[a,p,-1],[b,q,1]])for(let i=0;i<5&&m;i++){const e=j=>v(c+w*inset(m,m*j/5),m*j/5);t.tri(v(c,0),e(i),e(i+1),asphalt,.51,1)}
}
// Painted white border of a drive.
const whiteKerb=(t,pts)=>{for(let i=1;i<pts.length;i++){const a=P(...pts[i-1]),b=P(...pts[i]),l=hypot(a[0]-b[0],a[1]-b[1]),n=ceil(l/.9);for(let k=0;k<n&&!t.detail;k++){const f=(k+.5)/n;box(t,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],[b[0]-a[0],b[1]-a[1]],l/n+.03,.2,0,.38,0xd9d8d3)}}}
// Yellow plastic grit bin with a sloping lid and spilled sand.
function grit(t,s,d,dir=A){
 if(t.detail)return
 const o=P(s,d),g=t.ground(...o)+.24,l=[-dir[1],dir[0]],p=(a,b,h)=>[o[0]+dir[0]*a+l[0]*b,g+h,o[1]+dir[1]*a+l[1]*b],c=0xd8cf2c
 for(const [a,b,e,f,k] of [[-1,-1,1,-1,.86],[1,-1,1,1,.95],[1,1,-1,1,.9],[-1,1,-1,-1,.8]]){t.quad(p(a*.42,b*.3,0),p(e*.42,f*.3,0),p(e*.56,f*.4,.62),p(a*.56,b*.4,.62),c,1,k);for(const h of [.2,.4])t.quad(p(a*(.43+h*.226),b*(.31+h*.16),h),p(e*(.43+h*.226),f*(.31+h*.16),h),p(e*(.44+h*.226),f*(.32+h*.16),h+.04),p(a*(.44+h*.226),b*(.32+h*.16),h+.04),0xaaa225,1,k)}
 t.quad(p(-.62,-.46,.62),p(.62,-.46,.62),p(.62,.46,.86),p(-.62,.46,.86),0xe2da35,1,1);t.quad(p(-.62,-.46,.54),p(.62,-.46,.54),p(.62,-.46,.64),p(-.62,-.46,.64),0xe2da35,1,.85)
 for(const q of [-.62,.62])t.tri(p(q,-.46,.6),p(q,.46,.6),p(q,.46,.86),0xd3cb2c,1,.8)
 for(let i=0;i<7;i++){const q=k=>p(1.1*cos(k*PI*2/7)*(.8+.3*noise(k,s)),.9*sin(k*PI*2/7),.02);t.tri(p(0,0,.02),q(i),q(i+1),0xb0a68d)}
}
function bench(t,o,dir,c=0xd9d8d2){
 if(t.detail)return
 const l=hypot(...dir),[a,b]=[dir[0]/l,dir[1]/l],q=k=>[o[0]-b*k,o[1]+a*k]
 for(const k of [-.7,.7])box(t,[o[0]+a*k,o[1]+b*k],[-b,a],.5,.07,0,.44,0x4c4d50)
 for(const k of [-.14,.08])box(t,q(k),dir,1.9,.16,.44,.5,c)
 for(const h of [.62,.82])box(t,q(.28),dir,1.9,.05,h,h+.14,c)
}
// Old arborvitae: a dense rounded crown above two bare trunks.
function arbor(t,o,h,r,color=0x3d4a37,bare=2){
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 if(!t.detail)for(const k of [-.28,.25])tube(t,[o[0]+k,t.ground(...o)-.1,o[1]+k*.6],[o[0]+k*2.4,t.ground(...o)+bare+1.2,o[1]+k*.8],.17,0x4d4238,6,.12)
 // Several uneven clumps give the ragged outline.
 const a=o[0]*3+o[1],c=(q,w,y,H,W,k)=>t.detail&&q>1&&q<4||t.detail&&q>4.5?0:thuja({...t,ground:(x,z)=>t.ground(...o)+bare+y},[o[0]+w*cos(a+q),o[1]+w*sin(a+q)],H,W,shade(color,k))
 if(r<1.8){c(0,0,0,h-bare,r,1);return}
 c(0,.1*r,0,h-bare,r*.72,1);c(.6,.52*r,-.3,(h-bare)*.66,r*.55,1.1);c(2.7,.55*r,.2,(h-bare)*.74,r*.52,.92);c(4.7,.5*r,-.1,(h-bare)*.57,r*.56,1.04)
}
const tall=(t,o,h,r,c,bare)=>spruce(t,o,h,r,c,bare)

// ---------- one-off buildings ----------
// Two-storey shops with a glazed gallery, 86-88 s. Ring order: see the wall calls.
function gallery(p,t){
 const y=top(t,p),H=7.6,low=min(...p.map(q=>t.ground(...q)))-y-1,S=p.length
 for(let i=0;i<S&&!t.detail;i++){const w=wall(t,p[(i+1)%S],p[i],y);w.face(0,w.W,low,H,0,0xb5ad9d);w.face(0,w.W,low,.25,.04,0x77736b);w.slab(-.2,w.W+.2,H-.15,H+.08,0,.35,0x55524e)}
 if(!t.detail)t.fill(p,(a,b,c)=>t.tri([a[0],y+H,a[1]],[b[0],y+H,b[1]],[c[0],y+H,c[1]],0x6c6964,2))
 const F=wall(t,P(79.1,-25.7),P(123.9,-24.9),y),W=F.W,n=13,b=(W-5.5)/n
 // Concrete end bay with a small shop, then the white upper band of windows.
 const E=wall(t,P(79.1,-38.3),P(79.2,-25.7),y)
 if(!t.detail){
  for(const h of [2.5,5])for(const w of [E])w.face(0,w.W,h,h+.05,.02,0x8b8577)
  F.slab(5.4,W,3.85,7.45,0,.12,0xdad9d4);F.slab(5.4,W,3.5,3.85,0,.5,0xcfccc4)
  F.face(5.5,W-9,.2,3.5,.03,0xc0967c);F.face(W-9,W,.2,3.5,.03,0xcfc9bf);F.slab(5.3,5.6,.1,3.8,0,.3,0xb0a796)
  F.slab(.6,4.6,2.75,2.95,0,1.2,0x55706a);F.face(1.7,3.2,.1,2.5,.06,0xe3e1da);F.face(3.6,4.9,1,2.4,.06,0xd9d6cd);F.slab(3.8,5,3,3.5,.05,.15,0xc3cfd0)
  for(const [s,e] of [[13,20],[26,31]]){F.face(s,e,.2,3.3,.05,0x5e5650);F.slab(s-.3,e+.3,3.15,3.35,0,1.5,s>20?0x7e3c40:0x6d7d76);for(const q of [s,(s+e)/2,e])F.slab(q-.12,q+.12,.1,3.2,1.1,1.35,0xa87f6e)}
  F.slab(24.6,26.2,1.6,2.9,.05,.14,0xe8e5dd)
 }
 for(let k=0;k<n;k++){
  const l=5.5+k*b+.12,r=5.5+(k+1)*b-.12
  if(!t.detail){F.face(l,r,4.75,6.9,.14,0x5a666b);F.face(l,r,3.95,4.65,.14,0xe9e8e3)}
  else {for(let j=0;j<=4;j++)F.face(l+(r-l)*j/4-.045,l+(r-l)*j/4+.045,4.75,6.9,.17,0xefeee9);F.face(l,r,5.45,5.54,.17,0xefeee9);if(k%3===1)F.face(l+.1,r-.1,4.8,6,.16,0xa9aca6)}
  const s=(l+r)/2;if(s>12&&s<21||s>25&&s<32)continue
  if(!t.detail){F.face(l+.3,r-.3,.9,2.9,.06,k%2?0x56605f:0x5c4a44)}else for(const q of [.3,1.5])F.face(l+q,l+q+.07,.9,2.9,.09,0xe9e7e0)
 }
 if(!t.detail)for(let k=0;k<4;k++){const w=.5;E.face(2+k*2.6,3.4+k*2.6,4.7,6.3,.05,k%2?0x56605f:0xb0a999,w+.4)}
}
// Side-street front of the shop parade, 82-86 s: a windowless grey panel, then five bays
// of wide windows over the pharmacy, baby shop, stationery, toy shop and parcel shop.
// Section s14 owns the building and its avenue front; this sheet stands half a metre
// before its wall, on the same floor level.
function shops(t){
 const y=max(t.ground(...P(24.1,-27)),t.ground(...P(23.3,-80)))+.55,w=wall(t,P(23.9,-24.45),P(61.95,-24.8),y),W=w.W,D=.5,a=8.4,b=(W-a)/5,x=k=>a+k*b
 const on5=(l,r,h,H,d,c)=>w.slab(l,r,h,H,D,D+d,c),f=(l,r,h,H,d,c)=>w.face(l,r,h,H,D+d,c)
 if(!t.detail){
  w.slab(-.1,a,-3,8.2,0,D,0x85888d);w.slab(a,W+.1,-3,8.2,0,D,0x8e8b80);w.slab(-.3,W+.35,8.15,8.4,-.3,D+.35,0x3f3d3b)
  f(3.1,3.2,-2,8.1,.02,0x5f6266);f(a,W,0,4.35,.02,0xa9abae);f(x(0),x(1),0,4.3,.04,0xc9a336);f(x(4)+.1,W+.1,-.1,4.6,.06,0x34363d)
  for(let k=0;k<=5;k++)on5(x(k)-.26,x(k)+.26,-1,8.1,k?.12:.06,k===5?0x7c796f:0x858278)
  f(x(0),W,-3,.02,.05,0x66625b)
  for(let k=0;k<5;k++){f(x(k)+.3,x(k+1)-.3,4.7,7.05,.05,0xe9e8e3);const n=6,q=(b-.8)/n;for(let j=0;j<n;j++)for(const [h,H] of [[4.8,6.05],[6.13,6.95]])f(x(k)+.4+j*q+.04,x(k)+.4+(j+1)*q-.04,h,H,.07,k===0?0x6a5a66:k===1?(h>6?0xd5d6d8:0x40464c):k===2&&j<3?0xb9bcc2:(j+k)%2?0x3f6a5c:0x35483f)}
  // Pharmacy: lit door and blue display, cross sign.
  f(x(0)+.9,x(0)+2.5,0,2.9,.06,0xe6e4cf);f(x(0)+2.9,x(1)-.4,.5,2.95,.06,0x7fb4d6);on5(x(0)+.3,x(1)-.3,3.1,3.9,.14,0xd0a62c);on5(x(0)-.5,x(0)-.35,2.6,3.9,.5,0x86d79f);on5(x(0)-.65,x(0)-.2,3,3.45,.52,0x86d79f)
  for(const h of [1.9,2.9,3.9])on5(x(1)-.35,x(1)+.25,h,h+.6,.35,0xd3d3cf);on5(x(1)-.3,x(1)+.3,4.7,5.2,.35,0xd3d3cf)
  // Shop windows of the next bays and their boards.
  for(const [k,c] of [[1,0xaeb4a4],[2,0x9aa09a],[3,0xa7b0b4]]){f(x(k)+.35,x(k+1)-.35,.55,2.85,.05,0xe9e8e3);for(let j=0;j<7;j++)f(x(k)+.45+j*(b-.9)/7,x(k)+.38+(j+1)*(b-.9)/7,.62,2.78,.07,shade(c,.75+.25*((j*3+k)%4)/3))}
  f(x(1)+1.9,x(1)+3.6,0,2.8,.08,0xdcdcd6);f(x(3)+.5,x(3)+2.3,0,2.8,.08,0xdedfdb);f(x(3)+1.5,x(3)+2.2,.3,2.5,.1,0x4e5456)
  on5(x(1)+1.2,x(1)+3.8,3.15,3.85,.16,0xe8eaee);f(x(1)+.5,x(1)+1.1,3.2,3.8,.05,0xd9c23a);on5(x(3)+.4,x(3)+3.5,3.4,3.75,.1,0x777b80)
  ;[0xd85a4a,0xd9b93c,0x58a05a,0x4b7fc0,0xd88a3a,0xb05aa0].forEach((c,i)=>f(x(3)+.55+i*.48,x(3)+.9+i*.48,3.45,3.72,.12,c))
  // Dark parcel shop with a green shop sign above it.
  f(x(4)+.9,x(4)+1.9,0,2.5,.08,0xb6bdb9);f(x(4)+2.3,W-.5,.5,2.7,.08,0xe6e6e1);for(let j=0;j<4;j++)f(x(4)+2.4+j*.77,x(4)+3.1+j*.77,.6,2.6,.1,[0xb9c23e,0x3f4f52,0x8fa03c,0x3f6fa0][j])
  on5(x(4)-.6,x(4)+1.9,7.25,7.95,.16,0x1f2622)
  // Platform with a stone face, railings and steps.
  w.slab(a,W+2.5,-3.2,-.02,D,2.9,0x77736b);for(let i=0;i<7;i++)w.slab(x(3)+.6,x(3)+3.6,-3.2,-.2-i*.24,2.9,3.2+i*.32,0x8d8a83)
  for(const [l,e] of [[x(0)+3.4,x(3)+.5],[x(3)+3.7,W+2.4]]){for(const h of [.55,1.02])w.slab(l,e,h,h+.05,2.8,2.86,0x303236);for(let q=l;q<=e;q+=1.9)w.slab(q,q+.05,0,1.05,2.8,2.85,0x303236)}
  w.slab(W+.6,W+2.3,-.1,.75,2.86,2.9,0xd9d9d4)
  // Yellow feather flag by the ramp.
  w.slab(a-1.6,a-1.55,-1.4,2.3,2.4,2.45,0x8a8b87);w.face(a-1.6,a-.95,.1,2.2,2.43,0xd6cb35)
 }else{
  for(let k=0;k<5;k++)for(let j=0;j<=6;j+=3)f(x(k)+.4+j*(b-.8)/6-.05,x(k)+.4+j*(b-.8)/6+.05,4.7,7.05,.09,0xf0efea)
  const z=(str,l,e,h,H,d,c)=>text(t,w,str,l,e,h,H,D+d,c)
  z('АПТЕКА',x(0)+.45,x(0)+2.5,3.25,3.72,.16,0x4d6fd0);z('АНС',x(0)+3.7,x(0)+5.1,3.25,3.72,.16,0x4d6fd0)
  for(let i=0;i<9;i++){const q=j=>w.pt(x(0)+3.05+.42*cos(j*PI*2/9),3.5+.42*sin(j*PI*2/9),D+.17);t.tri(w.pt(x(0)+3.05,3.5,D+.17),q(i),q(i+1),0x4d8fd8)}
  z('LOGIKA',x(1)+.5,x(2)-.4,6.2,6.9,.09,0x565f78);z('Сонечко',x(1)+1.4,x(1)+3.7,3.3,3.66,.18,0x3f5f9a)
  z('КАНЦТОВАРИ',x(2)+.4,x(2)+3.4,3.75,4.15,.05,0x2f3a66);z('ІГРАШКИ',x(2)+3.7,x(3)-.3,3.8,4.18,.05,0xb0483f);z('ПОДАРУНКИ',x(2)+.4,x(2)+3.3,3.15,3.55,.05,0xc4703c);z('ПОСУД',x(2)+3.9,x(3)-.6,3.2,3.58,.05,0x3f6f62)
  z('ROZETKA',x(4)+.8,W-.6,3.45,4.05,.09,0xe9e9e6);z('TERRA',x(4)-.4,x(4)+1.7,7.5,7.85,.18,0x5fae55)
  for(let q=x(0)+3.4;q<W+2.4;q+=.28)if(q<x(3)+.5||q>x(3)+3.7)w.slab(q,q+.02,.05,.55,2.8,2.82,0x303236)
 }
}
// Cosmetics shop in the yellow corner house, 79-81 s, same arrangement with s14.
function cosmetics(t){
 const y=max(t.ground(...P(21.8,20.9)),t.ground(...P(38.8,21)))+.05,w=wall(t,P(58.2,20.6),P(21.8,20.7),y),u=s=>58.2-s
 if(t.detail){text(t,w,'PROSTOR',u(51.2),u(46.4),2.55,3.02,1.18,0xf0e6ea);for(const q of [48.9,48,47.1])w.face(u(q)-.05,u(q)+.05,0,2.25,.14,0xf0efea);return}
 w.slab(u(54.2),u(38.9),2.35,3.2,0,1.15,0x9c2c5c);w.face(u(54.2),u(38.9),-.5,2.35,.08,0xc9c3c0);w.face(u(53.6),u(51.8),.3,2.2,.1,0x9dbb5c);w.face(u(51.4),u(50),.5,2.2,.1,0xb9bfae);w.face(u(49),u(47),0,2.3,.12,0x8e9a98);w.slab(u(49.3),u(46.7),2.25,2.35,0,1.5,0xd9d6d2)
 w.face(u(46),u(41.6),.1,2.3,.1,0xb891a8);w.face(u(44),u(42.3),.5,2.1,.11,0x9a58a0);w.face(u(45.9),u(44.6),.4,2.2,.11,0xc9a592)
}
// Corner house with the butcher's shop, 95-98 s: a gabled three-storey head on the
// side street and a lower wing along it.
function butcher(p,t){
 const y=top(t,p),q=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)],face=P(150,30)
 const main=q(176,18.6,195.4,31.8),wing=q(176.5,31.8,189,54.3)
 const base={roof:'hip',base:0x8b8880,trim:0xd6c6a2,frames:[0xe9e7e0,0xe9e7e0,0x705c4c],balcony:[0xd8d5cd,0xb9b2a5],ground:0}
 const e=block({...base,floors:3,storey:3.05,plinth:1.25,wall:0xc8b692,face,front:['.','w..w.w','w..w.w'],back:'wwww',end:'.'},main,t.ground,t.quad,t.tri,t.fill,t.detail)
 // block() takes the long side as the front; the gable wall is drawn below.
 const g=block({...base,floors:2,storey:3.05,plinth:1.25,wall:0xb99f80,face,front:['wwwswwwsw','wbwwwwwbw'],back:'wwwwwwwww',end:'...'},wing,t.ground,t.quad,t.tri,t.fill,t.detail)
 const G=wall(t,P(176,18.6),P(176,31.8),y),S=wall(t,P(195.4,18.6),P(176,18.6),y),W=G.W
 // Roofs: ridge of the head runs along the avenue, ridge of the wing along the side street.
 const Q=(s,d,h)=>{const o=P(s,d);return [o[0],y+h,o[1]]},tile=0x57555a
 if(!t.detail){
  const m=25.2,r=e+3.5
  t.quad(Q(175.2,17.8,e-.2),Q(196,17.8,e-.2),Q(192,m,r),Q(175.2,m,r),tile,2,.95);t.quad(Q(175.2,32.6,e-.2),Q(196,32.6,e-.2),Q(192,m,r),Q(175.2,m,r),tile,2,.86);t.tri(Q(196,17.8,e-.2),Q(196,32.6,e-.2),Q(192,m,r),tile,2,.8)
  t.tri(G.pt(0,e-.15,0),G.pt(W,e-.15,0),G.pt(W/2,r-.25,0),0xcabb9a,1,.95)
  for(const k of [-1,1])for(const [o,d,c] of [[0,.5,0xdacfb5],[.28,.28,0xb9ad95]]){const a=(k,h)=>G.pt(W/2+k,h,d);t.quad(a(k*(W/2+.8),e-.35-o),a(0,r-.05-o),a(0,r-.35-o),a(k*(W/2+.8),e-.65-o),c,1,.95)}
  const M=182.75,z=g+2.9
  t.quad(Q(175.8,31.8,g-.2),Q(175.8,55,g-.2),Q(M,51,z),Q(M,31.8,z),tile,2,.95);t.quad(Q(189.7,31.8,g-.2),Q(189.7,55,g-.2),Q(M,51,z),Q(M,31.8,z),tile,2,.84);t.tri(Q(175.8,55,g-.2),Q(189.7,55,g-.2),Q(M,51,z),tile,2,.8)
  for(const d of [37,47.5]){const a=(u,h,s)=>Q(s,d+u,h);t.tri(a(-1.3,g+.7,177.6),a(1.3,g+.7,177.6),a(0,g+1.9,177.6),0xb9ad93,1,.95);for(const k of [-1,1])t.quad(a(k*1.5,g+.6,177.3),a(0,g+2,177.3),a(0,g+2,181),a(k*1.5,g+.6,178.4),tile,2,k>0?.9:.8)}
  chimney(t,y+e+2.2,P(190,21.6),1.8);chimney(t,y+g+1.8,P(184.5,41),1.7);chimney(t,y+g+1.8,P(184.5,50),1.7)
  // Grey shop front round the corner.
  const c=0x6d7079
  G.face(0,W,1,4.15,.05,c);G.slab(0,W,4.15,4.3,0,.14,0x8a8c92);S.face(S.W-9,S.W,1,4.15,.05,c)
  G.face(0,W,-1,1.05,.09,0x8d8778);S.face(0,S.W,-1,1.05,.09,0x8d8778)
  G.slab(3,7.4,3.3,4,.05,.25,0x232529);G.slab(8.9,12.9,3.3,4,.05,.25,0x232529);G.slab(7.75,8.55,2.9,4.1,.05,.2,0xb8737b)
  text(t,G,"М'ЯСНА КИШЕНЯ",3.2,7.2,3.48,3.84,.27,0xe9e8e4);text(t,G,"М'ЯСНА КИШЕНЯ",9.1,12.7,3.48,3.84,.27,0xe9e8e4)
  G.face(7.7,8.6,.9,2.9,.08,0xdfddd6)
  for(let i=0;i<5;i++)G.slab(5.6,11.4,-.6,.95-i*.19,0,.9+i*.34,0xa09b90)
  // White bay window with an open balcony and its canopy.
  const a=W/2,o=[[a-1.9,0],[a-1.1,1.1],[a+1.1,1.1],[a+1.9,0]]
  for(let i=1;i<4;i++){const [l,d]=o[i-1],[r,f]=o[i],v=(h,k)=>k?G.pt(r,h,f):G.pt(l,h,d),z=(f,h,d=.03)=>{const u=l+(r-l)*f,w=o[i-1][1]+(o[i][1]-o[i-1][1])*f;return G.pt(u,h,w+d)}
   t.quad(v(4.3,0),v(4.3,1),v(7.55,1),v(7.55,0),0xdbd6cb,1,i===2?.97:.82)
   for(const [m,n] of i===2?[[.1,.4],[.6,.9]]:[[.3,.7]]){t.quad(z(m-.04,5.2),z(n+.04,5.2),z(n+.04,6.9),z(m-.04,6.9),0xf0eee8);t.quad(z(m,5.28,.05),z(n,5.28,.05),z(n,6.82,.05),z(m,6.82,.05),0x4a5459)}
   t.quad(G.pt(a,7.55,0),v(7.55,0),v(7.55,1),G.pt(a,7.55,0),0xbdb7aa)
   t.quad(G.pt(a,4.3,0),v(4.3,0),v(4.3,1),G.pt(a,4.3,0),0x9a958a,1,.6)
   t.quad(v(8.5,0),v(8.5,1),v(8.57,1),v(8.57,0),0x3a3634)
   for(let k=0;k<(i===2?15:8);k++){const f=k/(i===2?15:8);t.quad(z(f,7.55),z(f+.02,7.55),z(f+.02,8.5),z(f,8.5),0x3a3634)}
  }
  G.face(a-.95,a+.95,7.6,9.7,.05,0x584d46);G.slab(a-2.1,a+2.1,9.75,9.9,0,1.5,0x3d3836);for(const k of [-1.05,1.05])G.slab(a+k-.05,a+k+.05,7.55,9.75,1,1.1,0x3d3836)
  for(let i=0;i<12;i++){const q=k=>G.pt(a+.28*cos(k*PI/6),e+1.9+.28*sin(k*PI/6),.04);t.tri(G.pt(a,e+1.9,.04),q(i),q(i+1),0x4b4a4a)}
  for(const c of [1.9,11.3])G.slab(c-.8,c+.8,5,5.3,.05,.4,0x5b4b41)
 }else for(const c of [1.9,11.3])for(const f of [0,1]){const h=5.35+f*3.05;G.face(c-.68,c+.68,h,h+1.5,.05,0xefede6);for(const k of [-.6,.04])G.face(c+k,c+k+.56,h+.07,h+1.43,.07,0x465258);G.slab(c-.8,c+.8,h-.12,h-.04,0,.16,0xb08a62)}
 if(!t.detail)for(const c of [1.9,11.3])for(const f of [0,1])G.face(c-.62,c+.62,5.4+f*3.05,6.8+f*3.05,.04,0x4b5458)
 // Arched shop windows on both streets, grilles of the avenue side.
 for(const c of [5.2,10.9])archWindow(G,t,c,1.15,2.35,.62,{glass:c<6?0x6b5550:0x59666b})
 for(const c of [S.W-2.2,S.W-6])archWindow(S,t,c,1.15,2.35,.62,{hood:0x7f828a})
 if(!t.detail)G.face(1.6,2.2,1.4,2.9,.07,0xd9d7d0)
}
// White church of the Ukrainian baroque type, 112-122 s. u across the front (to the
// viewer's right, along the street), v depth from the front wall, h height.
const churchAt=[347.9,-32.6]
function church(p,t){
 // The yard is level on the footage: the floor follows the ground at the front wall.
 const y=(t.ground(...P(341,-32.6))+t.ground(...P(355,-32.6)))/2,Q=(u,v,h)=>{const o=P(churchAt[0]+u,churchAt[1]-v);return [o[0],y+h,o[1]]}
 const white=0xd3d1cd,shade1=0xbdbbb8,grey=0x9d9a97,metal=0xa9adb6,lead=0x737985,dark=0x45454b
 const quad=(a,b,c,d,col,k=1,tag=1)=>t.quad(Q(...a),Q(...b),Q(...c),Q(...d),col,tag,k),tri=(a,b,c,col,k=1,tag=1)=>t.tri(Q(...a),Q(...b),Q(...c),col,tag,k)
 const bx=(u,U,v,V,h,H,c,roof=c)=>{quad([u,v,h],[U,v,h],[U,v,H],[u,v,H],c,.97);quad([u,V,h],[U,V,h],[U,V,H],[u,V,H],c,.78);quad([u,v,h],[u,V,h],[u,V,H],[u,v,H],c,.84);quad([U,v,h],[U,V,h],[U,V,H],[U,v,H],c,.9);quad([u,v,H],[U,v,H],[U,V,H],[u,V,H],roof,1)}
 const at=(u,v)=>P(churchAt[0]+u,churchAt[1]-v)
 // Front wall between the corners, seen from the street; sides are seen from each flank.
 const F=wall(t,at(-7.1,0),at(7.1,0),y),c=7.1
 if(!t.detail){
  // Top line of the front: a raised central arch between quarter arches.
  const line=u=>{const a=abs(u);return a<3.3?max(13.3,12.9+2.3*sqrt(max(0,1-(a/3)**2))):11.1+1.9*sqrt(max(0,1-((a-3.3)/3.5)**2))}
  const N=44,us=Array.from({length:N+1},(_,i)=>-7.1+14.2*i/N)
  for(let i=0;i<N;i++){
   const a=us[i],b=us[i+1],m=(a+b)/2,h=line(a),H=line(b),in3=abs(m)<2.75
   quad([a,0,in3?9.35:-1.5],[b,0,in3?9.35:-1.5],[b,0,H],[a,0,h],white,.97)
   // Lead covering runs back as a vault.
   const s=.8+.2*cos(m/3)
   quad([a,-.35,h],[b,-.35,H],[b,6,H],[a,6,h],lead,s,2)
   quad([a,-.35,h-.28],[b,-.35,H-.28],[b,-.35,H],[a,-.35,h],0xb9b8b6,.95);quad([a,-.35,h-.28],[b,-.35,H-.28],[b,0,H-.28],[a,0,h-.28],grey,.62)
  }
  // Raised mouldings of the arches and pilasters.
  F.ring(c,12.75,2.45,.32,0,.28,0xdddbd7,2.0,16)
  for(const k of [-1,1]){
   F.slab(c+k*3-.38,c+k*3+.38,-1,13.15,0,.45,0xc9c7c3);F.slab(c+k*3-.55,c+k*3+.55,13.15,13.4,0,.6,0xaaa9a8)
   F.slab(c+k*6.75-.36,c+k*6.75+.36,-1,11,0,.4,0xc2c0bc);F.slab(c+k*6.75-.5,c+k*6.75+.5,10.95,11.2,0,.55,0xaaa9a8)
   // Inner quarter arch.
   for(let i=0;i<7;i++){const q=(j,o,d)=>F.pt(c+k*(3.4+(2.95+o)*sin(j*PI/14)),10.2+(1.95+o)*cos(j*PI/14),d);t.quad(q(i,0,.22),q(i+1,0,.22),q(i+1,.3,.22),q(i,.3,.22),0xdddbd7,1,.95);t.quad(q(i,0,0),q(i+1,0,0),q(i+1,0,.22),q(i,0,.22),shade1,1,.7)}
   // Dark water stains below the cornice.
   F.face(c+k*6.72-.2,c+k*6.72+.16,4,10.9,.42,0x8f8b86)
  }
  for(let i=0;i<14;i++){const q=(j,r,d)=>F.pt(c+r*cos(j*PI/7),11.9+r*sin(j*PI/7),d);t.tri(F.pt(c,11.9,.05),q(i,.5,.05),q(i+1,.5,.05),0x3b3236);t.quad(q(i,.5,.07),q(i+1,.5,.07),q(i+1,.62,.07),q(i,.62,.07),0xe0ded9)}
  F.face(c-.06,c+.08,9.4,11.3,.03,0xa5a19d)
  // Recessed portal on two levels: double doors, balcony, flat canopy.
  const b=1.7
  quad([-2.75,b,-1.5],[2.75,b,-1.5],[2.75,b,9.4],[-2.75,b,9.4],0xc6c3bf,.9)
  for(const k of [-2.75,2.75])quad([k,0,-1.5],[k,b,-1.5],[k,b,9.4],[k,0,9.4],0xb4b1ad,.8)
  quad([-2.75,0,9.35],[2.75,0,9.35],[2.75,b,9.35],[-2.75,b,9.35],0x8d8a87,.6)
  F.slab(c-3.3,c+3.3,9.35,9.55,0,1,0x4a4746)
  quad([-2.75,-.55,4.95],[2.75,-.55,4.95],[2.75,b,4.95],[-2.75,b,4.95],0x9c9893,1);quad([-2.75,-.55,4.7],[2.75,-.55,4.7],[2.75,b,4.7],[-2.75,b,4.7],0x8b8783,.6);quad([-2.75,-.55,4.7],[2.75,-.55,4.7],[2.75,-.55,4.97],[-2.75,-.55,4.97],0xd5d3ce,.95)
  const D=wall(t,at(-7.1,b),at(7.1,b),y)
  for(const [h,H,rise] of [[0,4.05,0],[5,7.55,1.15]]){
   D.face(c-1.25,c+1.25,h,H,.05,0x3b2a1e);if(rise)D.arch(c,H,1.25,.05,0x33251d,rise+.1);else D.face(c-1.35,c+1.35,H,H+.15,.06,0x3a302b)
   for(const k of [-1,1]){D.face(c+(k<0?-1.15:.06),c+(k<0?-.06:1.15),h+.05,H-.06,.08,0x674426);for(let i=0;i<3;i++)D.face(c+(k<0?-1:.2),c+(k<0?-.2:1),h+.3+i*(H-h-.5)/3,h+.15+(i+1)*(H-h-.5)/3,.1,i%2?0x7a5530:0x553620)}
  }
  D.face(c+1.9,c+2.2,7.1,7.4,.15,0x3f4044)
  for(const h of [5.95,5.12])F.face(c-2.75,c+2.75,h,h+.06,.53,0x49484a)
  for(let i=0;i<4;i++)F.slab(c-4.5,c+4.5,-1.4,-.03-i*.17,-.2,1.4+i*.36,i%2?0x777371:0x86827f)
 }else for(let i=0;i<=34;i++)F.face(c-2.75+i*.1618,c-2.73+i*.1618,5.1,5.95,.53,0x49484a)
 // Stained glass with white bars, two per side; the figures are left as colour fields.
 for(const k of [-1,1])for(const [h,H,a] of [[2.35,4.7,0],[6.15,8.45,1]]){
  const u=c+k*4.75,r=.66
  if(!t.detail){F.face(u-r-.09,u+r+.09,h-.09,H+.09*(1-a),.05,0xeeece7);F.face(u-r,u+r,h,H,.07,0x6a7480);if(a){F.arch(u,H,r+.09,.05,0xeeece7);F.arch(u,H,r,.07,0x6a7480)}
   F.face(u-.36,u+.36,h+.4,H-.05,.085,a?0x9a8d68:0x938b6c);F.face(u-.17,u+.17,h+.5,H-.5,.1,k<0?(a?0x65484a:0x735a6c):(a?0x52563f:0x6f4d4c));F.face(u-.1,u+.1,H-.5,H-.24,.1,0xb18f70)}
  else {for(const q of [-.42,.42])F.face(u+q-.03,u+q+.03,h,H+(a?.45:0),.12,0xeeece7);for(const q of [h+.35,H])F.face(u-r,u+r,q-.03,q+.03,.12,0xeeece7)}
 }
 // ---- body behind the front ----
 if(!t.detail){
  bx(-7.1,7.1,1.72,6,-3,10.9,white);for(const k of [-7.1,7.1])quad([k,0,-3],[k,1.8,-3],[k,1.8,11.1],[k,0,11.1],white,k<0?.84:.9)
  // Nave with a pitched lead roof and the broad transept.
  bx(-7,7,6,27,-1.5,12.4,white,lead)
  quad([-7.5,5,12.2],[-7.5,27.4,12.2],[0,27.4,15.6],[0,5,15.6],lead,.86,2);quad([7.5,5,12.2],[7.5,27.4,12.2],[0,27.4,15.6],[0,5,15.6],lead,.95,2);tri([-7.5,27.4,12.2],[7.5,27.4,12.2],[0,27.4,15.6],white,.75);tri([-7.2,5,12.2],[7.2,5,12.2],[0,5,15.6],white,.9)
  // Apse, lower and seven-sided.
  {const a=j=>[-5.6*cos(j*PI/6),27+4*sin(j*PI/6)];for(let j=0;j<6;j++){const [u,v]=a(j),[U,V]=a(j+1);quad([u,v,-1.5],[U,V,-1.5],[U,V,9.5],[u,v,9.5],white,.8);tri([u*1.06,v+.2,9.4],[U*1.06,V+.2,9.4],[0,26.8,12.3],lead,.85,2)}}
  for(const k of [-1,1]){
   // Low aisle with a lean-to metal roof between front and transept.
   bx(min(k*7,k*9.1),max(k*7,k*9.1),3.4,11.5,-1.5,8.6,white)
   quad([k*9.45,3,8.55],[k*9.45,11.5,8.55],[k*7,11.5,10.4],[k*7,3,10.4],metal,k<0?.88:.98,2);for(const v of [3,3.4])tri([k*9.45,v,8.5],[k*7,v,8.5],[k*7,v,10.4],v>3?white:0xa9a8a6,.93)
   quad([k*9.5,3,8.25],[k*9.5,11.5,8.25],[k*9.5,11.5,8.6],[k*9.5,3,8.6],0xa5a3a1,.9);quad([k*9.3,3.2,7.9],[k*9.3,11.5,7.9],[k*9.3,11.5,8.25],[k*9.3,3.2,8.25],0xc8c6c2,.9);quad([k*9.5,3,8.25],[k*9.5,11.5,8.25],[k*9.05,11.5,7.9],[k*9.05,3,7.9],grey,.6)
   // Round-headed gable with a round window above the aisle.
   const w=k<0?wall(t,at(-7.15,11.3),at(-7.15,4.3),y):wall(t,at(7.15,4.3),at(7.15,11.3),y)
   w.face(.4,6.6,9,12.2,.03,white,.88);w.arch(3.5,12.2,3.1,.03,white,2.5);w.ring(3.5,12.1,2.5,.45,0,.4,0xc9c7c3,2.1);w.ring(3.5,12,1.55,.25,0,.2,0xdddbd7,1.35)
   for(let i=0;i<12;i++){const q=j=>w.pt(3.5+.5*cos(j*PI/6),11.6+.5*sin(j*PI/6),.06);t.tri(w.pt(3.5,11.6,.06),q(i),q(i+1),0x3b3236)}
   for(let i=0;i<8;i++){const q=(j,d)=>w.pt(3.5+3.1*cos(j*PI/8),12.2+2.55*sin(j*PI/8),d);t.quad(q(i,.1),q(i+1,.1),q(i+1,-4),q(i,-4),lead,2,.8+.03*i)}
   // Transept: two tall bays between piers on the flank.
   bx(min(k*6.9,k*11.2),max(k*6.9,k*11.2),11.5,24.5,-1.5,11.2,white,lead)
   const T=k<0?wall(t,at(-11.2,24.5),at(-11.2,11.5),y):wall(t,at(11.2,11.5),at(11.2,24.5),y),n=T.W
   for(const m of [n*.25,n*.75]){
    T.face(m-2.6,m+2.6,11,11.5,.02,white,.88);T.arch(m,11.4,2.6,.02,white,1.9);T.ring(m,11.3,2.05,.5,0,.5,0xc4c2be,1.55);T.ring(m,11,1.3,.22,0,.25,0xd9d7d3,1)
    for(let i=0;i<8;i++){const q=(j,d)=>T.pt(m+2.75*cos(j*PI/8),11.35+2.1*sin(j*PI/8),d);t.quad(q(i,.6),q(i+1,.6),q(i+1,-4),q(i,-4),lead,2,.78+.03*i)}
    for(const s of [-1,1]){T.slab(m+s*2.35-.4,m+s*2.35+.4,-1.4,11.2,0,.5,0xcbc9c5);T.slab(m+s*1.4-.2,m+s*1.4+.2,-1.2,10.9,0,.25,0xc4c2be)}
    T.slab(m-1.2,m+1.2,6.6,7.1,0,.35,0xb0aeab);T.face(m-.38,m+.38,.9,6.5,.06,0x4c5256);T.face(m-.38,m+.38,7.4,10.4,.06,0x4c5256);T.arch(m,10.4,.38,.06,0x4c5256)
   }
   T.face(0,n,-1.5,.35,.55,0x8f8c89)
   // Front-facing shoulder of the transept and its eaves.
   const f=k<0?wall(t,at(-11.2,11.5),at(-7,11.5),y):wall(t,at(7,11.5),at(11.2,11.5),y);f.slab(-.1,f.W+.1,11,11.4,0,.5,dark);f.slab(k<0?0:f.W-.8,k<0?.8:f.W,-1.4,11,0,.3,0xb5b2af)
   quad([k*11.7,11,11.4],[k*11.7,25,11.4],[k*6.5,25,13],[k*6.5,11,13],lead,.9,2);tri([k*11.7,11,11.4],[k*6.5,11,11.4],[k*6.5,11,13],shade1,.9)
   // Small stepped shoulder behind the front arch, a brick pier on each.
   bx(k*6.4-.35,k*6.4+.35,.6,1.3,11.4,13.5,0xa3a19f)
   for(const v of [3,11.45,24.5])tube(t,Q(k*(v<5?9.25:11.4),v+.15,-.8),Q(k*(v<5?9.25:11.4),v+.15,v<5?8:11),.07,0x6f7280,5)
  }
 }
 // ---- towers: octagonal drums, sheet-metal domes, lantern, onion and cross ----
 const cap=(u,v,r,h,H,wallc,win)=>{
  const o=at(u,v),g=(j,q,k)=>{const a=(j+.5)*PI/4;return [o[0]+q*(A[0]*cos(a)+R[0]*sin(a)),y+k,o[1]+q*(A[1]*cos(a)+R[1]*sin(a))]}
  const band=(q,k,e,m,c,tag=1)=>{for(let j=0;j<8;j++)t.quad(g(j,q,k),g(j+1,q,k),g(j+1,e,m),g(j,e,m),c,tag,.8+.2*cos((j+4.2)*PI/4))}
  if(t.detail){
   for(let j=0;j<8;j++){const a=g(j,r+.03,H),b=g(j+1,r+.03,H),m=f=>k=>[a[0]+(b[0]-a[0])*f,y+k,a[2]+(b[2]-a[2])*f],l=m(.5-.05/r),q=m(.5+.05/r);for(const k of [-.35,-.28])t.quad(m(.1)(H+k-.02),m(.9)(H+k-.02),m(.9)(H+k),m(.1)(H+k),0x8a8885);t.quad(l(H-1-win),q(H-1-win),q(H-.8),l(H-.8),0xb9b7b3)}
   // Raised seams on the sheet metal.
   for(let j=0;j<8;j++)for(const f of [0,.5]){const w=.03,e=(q,k)=>{const a=g(j,q,k),b=g(j+1,q,k);return d=>[a[0]+(b[0]-a[0])*(f+d),a[1],a[2]+(b[2]-a[2])*(f+d)]},x=e(r*1.06,H+.55),z=e(r*.84,H+r*.72);t.quad(x(-w),x(w),z(w),z(-w),0x8f939b)}
   return
  }
  band(r,h,r,H,wallc);band(r*1.04,H-.35,r*1.1,H,0xb7b5b2)
  for(let j=0;j<8;j++){
   // Corner pilasters and the round-headed opening of each face.
   const a=g(j,r+.04,0),b=g(j+1,r+.04,0),q=(f,k)=>[a[0]+(b[0]-a[0])*f,y+k,a[2]+(b[2]-a[2])*f]
   for(const f of [0,.86])t.quad(q(f,h),q(f+.14,h),q(f+.14,H-.3),q(f,H-.3),shade(wallc,.9))
   const w=.15,K=H-.95
   t.quad(q(.5-w,K-win),q(.5+w,K-win),q(.5+w,K),q(.5-w,K),0x34363a);for(let i=0;i<5;i++)t.tri(q(.5,K),q(.5+w*cos(i*PI/5),K+.3*sin(i*PI/5)),q(.5+w*cos((i+1)*PI/5),K+.3*sin((i+1)*PI/5)),0x34363a)
  }
  const k=r,dome=[[1.13,-.05],[1.1,.06],[1.03,.28],[.97,.5],[.82,.82],[.6,1.08],[.34,1.26],[.25,1.33]]
  for(let i=1;i<dome.length;i++)band(k*dome[i-1][0],H+k*dome[i-1][1],k*dome[i][0],H+k*dome[i][1],i<2?0x777b84:0xb4b7bd,2)
  const z=H+k*1.33,l=.36+r*.06,M=.75+r*.13
  band(l,z,l,z+M,0x9da0a7);for(let j=0;j<8;j++){const a=g(j,l+.02,z+.12),b=g(j+1,l+.02,z+.12),q=(f,e)=>[a[0]+(b[0]-a[0])*f,a[1]+e,a[2]+(b[2]-a[2])*f];t.quad(q(.28,0),q(.72,0),q(.72,M-.25),q(.28,M-.25),0x4b4e55)}
  const n=[[1.25,0],[1.3,.06],[1.75,.5],[1.8,.75],[1.5,1.1],[.8,1.45],[.25,1.75],[.1,2.2]]
  for(let i=1;i<n.length;i++)band(l*n[i-1][0],z+M+l*n[i-1][1],l*n[i][0],z+M+l*n[i][1],0x8d9098,2)
  const Z=z+M+l*2.1,C=1.25+r*.12,s={...t,ground:()=>y+Z}
  box(s,o,A,.07,.07,0,C,0xa8966a);box(s,o,A,.72,.06,C*.62,C*.62+.08,0xa8966a);box(s,o,A,.4,.06,C*.82,C*.82+.07,0xa8966a);box(s,o,A,.16,.16,.1,.26,0xa8966a)
 }
 for(const k of [-1,1]){cap(k*5.1,5.2,2.3,11.5,17.3,0xbcbab6,1.45);cap(k*5.6,20.5,2,11,16,0xb5b3b0,1.2)}
 cap(0,13.5,3.1,13,21,grey,2.2)
}
// Vaulted chapel with a ball dome left of the church, 116-122 s.
function chapel(p,t){
 if(!p.length)return
 const y=top(t,p),Q=(u,v,h)=>{const o=P(320.6+u,-66.4-v);return [o[0],y+h,o[1]]}
 const f=wall(t,P(315.9,-66.4),P(325.3,-66.4),y),c=f.W/2,wallc=0xb7ad9b
 if(t.detail){for(const u of [1.5,f.W-1.5])for(const k of [-.2,.2])f.face(u+k-.03,u+k+.03,1,2.8,.09,0xe6e4de);return}
 f.face(0,f.W,-1,2.9,0,wallc);f.arch(c,2.9,c,0,0xcfcbc2,3.3);f.ring(c,2.9,c-.5,.6,-.2,.7,0xd6d4cf,2.8);f.ring(c,2.9,c-1.7,.3,0,.2,0xd6d4cf,1.7)
 f.face(c-1,c+1,0,2.5,.06,0x4e3d33);f.arch(c,2.5,1,.06,0x4e3d33)
 for(const u of [1.5,f.W-1.5]){f.face(u-.5,u+.5,1,2.5,.06,0x5d666a);f.arch(u,2.5,.5,.06,0x5d666a)}
 for(let i=0;i<12;i++){const q=(j,v)=>Q(-(c+.3)*cos(j*PI/12),v,2.8+3.5*sin(j*PI/12));t.quad(q(i,-.3),q(i+1,-.3),q(i+1,20),q(i,20),0x4f5258,2,.8+.2*sin((i+.5)*PI/12))}
 for(const k of [-1,1]){t.quad(Q(k*c,0,-1),Q(k*c,20,-1),Q(k*c,20,2.9),Q(k*c,0,2.9),wallc,1,.85);for(let j=0;j<6;j++)t.quad(Q(k*(c+.05),2+j*3,1),Q(k*(c+.05),3+j*3,1),Q(k*(c+.05),3+j*3,2.5),Q(k*(c+.05),2+j*3,2.5),0x5d666a)}
 for(let i=0;i<8;i++){const q=j=>Q(c*cos(j*PI/8),20+3*sin(j*PI/8),-1),r=j=>Q(c*cos(j*PI/8),20+3*sin(j*PI/8),2.9);t.quad(q(i),q(i+1),r(i+1),r(i),wallc,1,.8);t.tri(r(i),r(i+1),Q(0,20,6.2),0x4f5258,2,.8)}
 ball(t,P(320.6,-69),y+6.1,1.15,0x8b8e97)
}
// Ball dome on a short drum with a cross.
function ball(t,o,y,r,color){
 const q=(j,e,h)=>[o[0]+e*cos(j*PI/5),y+h,o[1]+e*sin(j*PI/5)],n=[[.72,-.3],[.72,.5],[.95,.75],[1.05,1.2],[.95,1.65],[.6,2.05],[.18,2.25],[.06,2.6]]
 for(let i=1;i<n.length;i++)for(let j=0;j<10;j++)t.quad(q(j,r*n[i-1][0],r*n[i-1][1]),q(j+1,r*n[i-1][0],r*n[i-1][1]),q(j+1,r*n[i][0],r*n[i][1]),q(j,r*n[i][0],r*n[i][1]),color,2,.8+.2*sin(j*PI/5))
 const s={...t,ground:()=>y+r*2.5};box(s,o,A,.07,.07,0,r*1.05,0xa8966a);box(s,o,A,r*.55,.06,r*.62,r*.62+.07,0xa8966a)
}
// Precast fence panel with an oval opening crossed by pickets, 113-122 s.
function panels(t,a,b,h0=.42){
 if(t.detail)return
 const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/2.35)),w=l/n,dir=[b[0]-a[0],b[1]-a[1]]
 for(let i=0;i<=n;i++)box(t,[a[0]+dir[0]*i/n,a[1]+dir[1]*i/n],dir,.17,.22,-.3,h0+1.72,0x85827c)
 for(let i=0;i<n;i++){
  const e=f=>[a[0]+dir[0]*f/n,a[1]+dir[1]*f/n],y=(t.ground(...e(i))+t.ground(...e(i+1)))/2,F=wall(t,e(i),e(i+1),y),c=w/2,tint=.97+.06*noise(i*3.1,a[0]),col=shade(0x75726d,tint),pale=shade(0x85827c,tint),rust=col
  F.slab(.05,w-.05,-.6,h0-.05,-.1,.06,0x55524c);F.slab(.08,w-.08,h0-.05,h0+.48,-.05,.05,pale);F.slab(.08,w-.08,h0+.48,h0+.54,-.05,.09,col)
  const N=11,lo=h0+.54,mid=h0+1.1,hi=h0+1.72,H=x=>{const k=abs(x-c);return k>.84?0:min(.36,(.84-k)*.9)-max(0,.09-k*.5)}
  for(let j=0;j<N;j++){const x=.08+(w-.16)*j/N,z=.08+(w-.16)*(j+1)/N,p=H(x),q=H(z),top=hi+.05*abs(sin(x*6)),T=hi+.05*abs(sin(z*6))
   for(const d of [.04,-.04]){t.quad(F.pt(x,lo,d),F.pt(z,lo,d),F.pt(z,mid-q,d),F.pt(x,mid-p,d),rust,1,d>0?.93:.8);t.quad(F.pt(x,mid+p,d),F.pt(z,mid+q,d),F.pt(z,T,d),F.pt(x,top,d),rust,1,d>0?.97:.8)}
   if(p||q){t.quad(F.pt(x,mid-p,-.04),F.pt(z,mid-q,-.04),F.pt(z,mid-q,.09),F.pt(x,mid-p,.09),pale,1,1);t.quad(F.pt(x,mid+p-.05,.08),F.pt(z,mid+q-.05,.08),F.pt(z,mid+q,.08),F.pt(x,mid+p,.08),pale)}
  }
  F.slab(.08,w-.08,mid-.035,mid+.035,-.04,.06,pale);F.slab(.05,w-.05,hi-.02,hi+.08,-.1,.1,0x6e6b66)
  for(let j=-4;j<=4;j++){const x=c+j*.18,k=H(x);if(k>.05)F.face(x-.045,x+.045,mid-k,mid+k,.01,pale,.9)}
 }
}
const pier=(t,o,h=2.35)=>{if(t.detail){for(let i=0;i<9;i++)box(t,o,A,.57,.57,.4+i*.22,.415+i*.22,0x6c6a66);return}box(t,o,A,.55,.55,-.4,.35,0xd7d6d1);box(t,o,A,.55,.55,.35,h,0x86847f);box(t,o,A,.72,.72,h,h+.12,0x5d5b58)}
// Wrought-iron gate leaf: hanging curve on top, scrolls below.
function leaf(t,a,b,flip){
 const w=wall(t,a,b,(t.ground(...a)+t.ground(...b))/2),c=0x2c2d30,n=14,H=x=>{const k=x/w.W,f=flip?1-k:k;return 1.6+.75*(.5-.5*cos(f*PI))}
 const bar=(x,y,u,v,e=.022)=>{const l=hypot(u-x,v-y)||1,p=(v-y)/l*e,q=(x-u)/l*e;t.quad(w.pt(x+p,y+q,0),w.pt(x-p,y-q,0),w.pt(u-p,v-q,0),w.pt(u+p,v+q,0),c)}
 if(!t.detail){
  for(const x of [.04,w.W-.04])bar(x,.05,x,H(x),.035);for(const h of [.15,.75,1.15])bar(0,h,w.W,h,.028)
  for(let i=0;i<n;i++)for(const o of [0,-.22]){const x=w.W*i/n,z=w.W*(i+1)/n;bar(x,H(x)+o,z,H(z)+o,.026)}
 }else{
  for(let i=1;i<9;i++)bar(w.W*i/9,.75,w.W*i/9,1.15);for(let i=0;i<4;i++){const m=w.W*(i+.5)/4,r=w.W/9;for(let j=0;j<10;j++)bar(m+r*cos(j*PI/5),.45+.27*sin(j*PI/5),m+r*cos((j+1)*PI/5),.45+.27*sin((j+1)*PI/5),.016)}
  for(let i=0;i<3;i++){const m=w.W*(i+.5)/3;for(let j=0;j<8;j++)bar(m+.2*cos(j*PI/4),1.37+.14*sin(j*PI/4),m+.2*cos((j+1)*PI/4),1.37+.14*sin((j+1)*PI/4),.014)}
 }
}

// ---------- planting ----------
// Limes and maples of the left verge in two rows; the lists follow the trunks seen
// at 87-103 s.
const trees=[]
const add=(h,r,...q)=>q.forEach(([s,d],i)=>trees.push([...P(s,d),h+1.4*sin(i*2.3+s),r+.3*sin(i+d)]))
add(15.5,3,[76.5,-10.2],[85,-7.9],[96,-7.9],[104.5,-9],[119,-8.2],[73.5,-7.6],[81,-5.8],[88,-10.4],[93,-5.7],[99,-10.5],[102.5,-5.8],[115,-5.7],[122,-10.6],[133,-5.9],[139,-10.4],[149,-5.8],[156,-10.3])
add(13.8,2.8,[113.5,-9.9],[127.5,-6.4],[144,-9.6],[172,-10],[177.5,-5.9],[181,-8.2],[184,-9.8],[193.5,-8],[200,-7.6],[190,-5.7],[197,-10.2],[203,-5.8],[210,-10],[217,-5.8],[213.5,-7.8],[221,-8.2],[225.5,-9.8],[229,-7.4],[233,-5.7],[237,-8],[245.5,-8],[241,-10],[250,-5.8],[264.5,-9.9],[268,-5.8],[278,-9.8])
add(11,2.5,[126,8.2],[139.5,7.6],[147,10],[239,8],[252.5,8.7],[211.5,6.8],[284.5,8.6])
add(9,2.3,[22.5,8.2],[29.5,12.4])
// Wood on both sides of the last stretch and by the side street at the fence.
add(13,2.9,[299,-20.5],[301.5,-28],[298.5,-34],[302.5,-40],[298.7,-47],[304,-17.5])
add(11,2.7,[304,10],[313,13.5],[322,9.5],[333,13],[344,9.8],[356,13.4],[367,10],[378,13])
add(8,1.7,[353.5,-19],[360.5,-18],[365,-21])
add(13,3.6,[369.5,-11.6])
const at=(s,d,draw)=>({at:P(s,d),draw})
const plain={floors:2,storey:3,plinth:.7,base:0x8d877b,trim:0xd2c6a6,frames:[0xeceae3,0xeceae3,0x6f5a47],balcony:[0xd8d5cd,0x9a9c93]}
const yellow={...plain,floors:3,storey:2.95,wall:0xc6bc98}
const slab={floors:5,storey:2.75,plinth:.9,seams:true,wall:0xbdb9af,base:0x86837c,trim:0xa9a59b,roofColor:0x5c5955,parapet:.5,frames:[0xeceae3,0xeceae3,0x7a5c49],balcony:[0xd2d0ca,0x8a5a4c,0x9aa1a3,0xb4a78f]}
// Blocks far from the street keep only the coarse pass.
const far=s=>({at:s.at,draw(p,t){if(!t.detail)block(s,p,t.ground,t.quad,t.tri,t.fill,false)}})
export default {id:'s10',
route:[[-2162,65],[-2197,8],[-2220,-27],[-2248,-74],[-2300,-154],[-2346,-228],[-2371,-272]],pave:false,
trees,
buildings:[
 {at:[-2189,-38],draw:gallery},
 // 1 lower wing behind the shops, 88 s
 {...slab,at:[-2189,-72],floors:2,storey:3.2,seams:false,wall:0xc6c3bb,front:['wwdww','wwwww'],back:'wwwww',end:'wwwww',face:P(130,0)},
 // 2 yellow house with a grey shop in the far end of the ground floor, 89-91 s
 house({...yellow,at:[-2230,7],plinth:1.7,storey:2.85,base:0x9a968d,face:P(85,0),chimneys:[[75,27],[88,27],[98,27]],
  front:['..wwnwWwWw','wwwwbwwwbw','wbwwwwwwbw'],back:'wwswwwwsww',end:['.ww.','.ww.','.ww.']},5,2.3,0x5d5a5a,(p,t,y)=>{
   const w=wall(t,P(103.7,20.9),P(66.2,20.3),y)
   if(t.detail){for(const q of [1.9,2.9,5.1,6.1])w.face(q-.03,q+.03,.5,3.1,.12,0xe2e0da);return}
   w.face(0,7.6,-1,3.75,.07,0x6f747e);w.slab(0,7.6,3.7,3.85,0,.16,0x8c8f96);w.face(1.2,3.6,.3,3.1,.09,0x4d585d);w.face(4.6,6.9,.9,3,.09,0xc9cfca);w.slab(.8,4,-.5,.25,0,1.6,0x8f8b84)
   const e=wall(t,P(103.8,33.9),P(103.7,20.9),y);e.face(8,13,-1,3.75,.07,0x6f747e);for(const q of [7.7,20,37.2])w.slab(q-.07,q+.07,0,10.1,.02,.16,0x8e8c87)
  }),
 // 3 yellow house before the side street, 91-96 s
 house({...yellow,at:[-2255,-32],plinth:1.25,face:P(130,0),chimneys:[[120,28],[133,28],[145,28]],wall:0xc9bf9a,base:0x9b988f,
  front:['Wwwwnwwwww','WwbwwwwbwW','Wwbwwwwbww'],back:'wwswwwwsww',end:['.ww.','.ww.','.ww.']},5,2.3,0x5d5a5a),
 {at:[-2290,-75],draw:butcher},
 // 5 ochre house with bay windows, 102-105 s
 house({...yellow,at:[-2305,-118],wall:0xa98e69,storey:3.15,plinth:.95,base:0x6e6a67,trim:0xa98a60,face:P(230,0),chimneys:[[221,25],[233,25],[243,25]],frames:[0xe7e4db,0xe7e4db,0x53443a],
  front:['www..ww..www','wwb..ww..bww','www..ww..www'],back:'wwswwwwsww',end:['w.ww','wwww','wwww']},5,2.5,0x58534f,(p,t,y,e)=>{
   const w=wall(t,P(247.7,18.1),P(213.6,18.2),y),W=w.W
   if(!t.detail){w.slab(-.05,W+.05,4.05,4.25,0,.16,0xa98f6c);w.face(0,W*.3,.95,4.05,.02,0xbba982);w.face(W*.72,W,1,9.9,.015,0xa3825e)}
   for(const c of [W*.333,W*.667]){
    const o=[[c-2.2,0],[c-1.25,1],[c+1.25,1],[c+2.2,0]]
    for(let i=1;i<4;i++){const [l,d]=o[i-1],[r,f]=o[i],z=(q,h,x=0)=>w.pt(l+(r-l)*q,h,d+(f-d)*q+x),k=i===2?.96:.8
     if(!t.detail){t.quad(z(0,-.6),z(1,-.6),z(1,.95),z(0,.95),0x6e6a67,1,k);t.quad(z(0,.95),z(1,.95),z(1,e-.3),z(0,e-.3),0x9a7853,1,k)
      for(const h of [4.1,7.2])t.quad(z(-.02,h,.12),z(1.02,h,.12),z(1.02,h+.2,.12),z(-.02,h+.2,.12),0x86694c,1,k)}
     for(let fl=0;fl<3;fl++)for(const [m,n] of i===2?[[.08,.4],[.6,.92]]:[[.22,.78]]){const h=1.75+fl*3.15
      if(!t.detail)t.quad(z(m,h,.05),z(n,h,.05),z(n,h+1.55,.05),z(m,h+1.55,.05),fl?0x48545a:0x4d433f,1,1)
      else{for(const q of [m-.02,n-.02,(m+n)/2-.015])t.quad(z(q,h,.07),z(q+.035,h,.07),z(q+.035,h+1.55,.07),z(q,h+1.55,.07),0xe4e1d8);t.quad(z(m-.06,h-.14,.14),z(n+.06,h-.14,.14),z(n+.06,h-.02,.14),z(m-.06,h-.02,.14),0xb29a78)}}
    }
   }
  }),
 // 6 peach house with a white ground floor, balconies and an arched window, 105-111 s
 house({...yellow,at:[-2338,-149],wall:0xc2a288,storey:3.15,plinth:1.1,base:0x8b8f99,band:0xd3cfc8,trim:0xb3a08a,face:P(273,0),chimneys:[[272,28],[271,45]],
  front:'.',back:['wwwwwwwwww','wbwwwwwwbw','wbwwwwwwbw'],end:'.'},5,2.6,0x55545a,(p,t,y,e)=>{
   const F=wall(t,P(282.7,21.6),P(264.1,22.4),y),N=wall(t,P(264.1,22.4),P(265.2,35.3),y),S=wall(t,P(283.5,34.7),P(282.7,21.6),y)
   const win=(w,c,h,k=1.6,r=.68)=>{if(!t.detail){w.face(c-r,c+r,h,h+k,.04,h<4?0x4a4240:0x536067);w.slab(c-r-.15,c+r+.15,h-.2,h-.05,0,.18,h<4?0xb59a8c:0xd9d3c8)}else{w.face(c-r,c+r,h+k-.08,h+k,.07,0xeceae3);for(const q of [-r,-.04,r-.08])w.face(c+q,c+q+.08,h,h+k,.07,h<4?0x6b5348:0xeceae3);w.face(c-r,c+r,h,h+.08,.07,0xeceae3)}}
   const bal=(w,c,h)=>{if(!t.detail){w.slab(c-1.35,c+1.35,h-.15,h+.03,0,1.1,0x8c8580);for(const k of [-1.35,1.23])w.slab(c+k,c+k+.12,h,h+.95,.98,1.1,0xd8d6d0);w.slab(c-1.35,c+1.35,h+.85,h+.95,.96,1.12,0xd8d6d0);w.slab(c-1.35,c-1.27,h,h+.9,0,1,0xbdb9b2);w.slab(c+1.27,c+1.35,h,h+.9,0,1,0xbdb9b2);w.face(c-.5,c+.5,h,h+2.3,.04,0x6a5d55)
     for(const k of [-1.2,1])t.quad(w.pt(c+k,h-.9,0),w.pt(c+k+.16,h-.9,0),w.pt(c+k+.16,h-.15,1),w.pt(c+k,h-.15,1),0x8c8580,1,.7)}else for(let i=1;i<14;i++)w.face(c-1.35+i*.193-.035,c-1.35+i*.193+.035,h,h+.87,1.04,0xd8d6d0)}
   // Avenue side: arch at the left end, loggia stack before the near corner.
   for(let f=0;f<3;f++){const h=2+f*3.15;for(const c of f?[6.2,9]:[6.2,8.9,11.6])win(F,c,h);win(F,17.2,h);if(f)for(const c of [14.3])bal(F,c,1.1+f*3.15);else win(F,14.4,h)
    for(const c of [2.5,6.2])win(N,c,h);if(f)bal(N,10.3,1.1+f*3.15);else win(N,11.8,h);for(const c of f?[2.4,6.4]:[2.4])win(S,c,h)}
   if(!t.detail){
    F.face(1.5,4.7,1.1,3.2,.06,0xe3e1dd);F.arch(3.1,3.2,1.6,.06,0xe3e1dd);F.face(2.1,4.1,1.15,3.2,.1,0x3a2a24);F.arch(3.1,3.2,1,.1,0x3a2a24);F.ring(3.1,3.2,1.1,.3,0,.2,0xd6d4d0)
    for(const k of [-.06,.9,-1])F.face(3.1+k,3.16+k,1.15,4.15-abs(k)*.9,.12,0x7b5a3c);F.face(2.1,4.1,2.6,2.68,.12,0x7b5a3c)
    F.slab(.25,.75,2.6,6.1,.05,.3,0xd9d8d5);F.face(0,F.W*.42,4.2,4.5,.02,0xcfcbc4)
    N.face(8.6,9.7,.3,2.9,.05,0x43403f);N.slab(8,10.4,3.15,3.3,0,1.3,0x4e4844);N.slab(8.1,10.1,-.5,.3,0,1.4,0x8f8c88);for(const h of [7.6])N.slab(8.9,11.7,e-.9,e-.75,0,1.3,0x6f6259)
    for(const c of [14.3])F.slab(c-1.5,c+1.5,e-.9,e-.75,0,1.3,0x6f6259)
    // Bay with a balcony on the side street and the dormer of the avenue roof.
    S.slab(7.5,10.5,4.3,7.2,0,1.2,0xccb49c);S.face(8,10,5.2,6.8,1.23,0x59666b);S.slab(7.4,10.6,7.2,7.4,0,1.35,0xb98d6c);for(const k of [7.5,8.5,9.5,10.4])S.slab(k,k+.1,7.4,8.3,1.1,1.2,0xa68468);S.slab(7.5,10.5,8.3,8.4,1.1,1.25,0xa68468)
    const q=(a,h,b)=>{const o=P(267.5+b,28+a);return [o[0],y+e+h,o[1]]};t.tri(q(-1.5,.9,-1.4),q(1.5,.9,-1.4),q(0,2.4,-1.4),0x6c6669);for(const k of [-1,1])t.quad(q(k*1.8,.8,-1.7),q(0,2.6,-1.7),q(0,2.6,3),q(k*1.8,.8,1.6),0x55545a,2,.9)
   }
  }),
 // 7-12 five-storey slab blocks on the left, 99-103 s
 {...slab,at:[-2215,-115],wall:0xbdb59d,face:P(165,-50),front:['wgsgwwgsgwwgsg','wgwgwwgwgwwgwg','wxwxwwxwxwwxwx'],back:['wwwbwwwbwwww','wwwbwwwbwwww'],end:['.ww.'],band:0xb2a8a0},
 far({...slab,at:[-2168,-143],face:P(165,-100),front:['wgsgwwgsgwwgsg','wxwxwwxwxwwxwx'],back:'wwwbwwwbwwww',end:'w..w'}),
 {...slab,at:[-2239,-157],wall:0xc5c4bf,trim:0x6d6863,face:P(200,-50),front:['gwswgwwgwswgww','bwwwxwwxwwwxww','xwwwgwwxwwwxww'],back:'wwwbwwwbwwwb',end:['w.ww','w.ww','w.w.']},
 {...slab,at:[-2263,-194],wall:0xbcb9b0,face:P(250,-50),front:['gwswgwwgwswgww','xwwwgwwxwwwxww'],back:'wwwbwwwbwwwb',end:['.w.w','.w.w']},
 far({...slab,at:[-2214,-217],face:P(250,-100),front:['gwswgwwgwswgww','xwwwgwwxwwwxww'],back:'wwwbwwwbwwwb',end:'.w.w'}),
 // 12-15 houses in the yards behind, seen only in part: same series, plain
 house({...yellow,at:[-2305,-12],wall:0xc6a57a,face:P(165,80),front:'wwwbwwwwwwbwww',back:'wwwswwwwwwswww',end:'.ww.'},5,2.3,0x5d5a5a),
 house({...plain,at:[-2330,-46],wall:0xc4b48a,face:P(160,85),front:'wwwdwwbw',back:'wwwwwww',end:'.ww.'},5,2.3,0x5f5b58),
 house({...plain,at:[-2384,-125],wall:0xc2ab86,face:P(292,90),front:'wwwdwwbw',back:'wwwwwww',end:'.ww.'},4.5,2.2,0x5f5b58),
 {at:[-2288,18],floors:1,storey:3,plinth:.2,wall:0x9b8f7e,roofColor:0x6a6763,front:'.dd.',back:'.',end:'.',face:P(104,45)},
 {at:[-2158,-51],floors:1,storey:3,plinth:.2,wall:0xaba394,roofColor:0x6a6763,front:'d.',back:'.',end:'.',face:P(96,-45)},
 {at:[-2299,-259],draw:church},
 {at:[-2265,-248],draw:chapel}
],
props:[
 // Carriageway over the whole width between the kerbs, then the mouths of the side streets.
 ...[[4,100],[100,200],[200,300],[300,392]].map(([a,b])=>at((a+b)/2,0,t=>{
  paint(t,a,b,-K,K,.2,asphalt,1.8,.51,1)
  for(const k of [-1,1])for(const q of blocks[k])if(q[0]>=a-20&&q[0]<b&&(q[0]+q[1])/2>=a&&(q[0]+q[1])/2<b)verge(t,k,q)
 })),
 at(90,1,t=>{
  paint(t,38,62,K-.2,13.4,.21,asphalt,1.6,.51);mouth(t,1,105.6,112.4,4,4,22);mouth(t,-1,64.4,70,2,4,24);paint(t,20.5,57.5,-K+.2,-17.6,.21,asphalt,1.6,.51)
  paint(t,38.5,61.5,13.4,20.4,.23,0x8b8782,3,.51);paint(t,56.5,64.4,-13.3,-22,.2,0x84817b,3,.51)
 }),
 at(165,1,t=>{mouth(t,1,158.6,168.2,5,6,20);mouth(t,-1,159.6,166.6,4,4,22);mouth(t,1,203.6,209.8,3,3,19);paint(t,168,176,18,34,.19,0x827f79,3,.51)}),
 at(300,1,t=>{paint(t,258.3,260,K+1.9,21,.275,0x85827c,3,.51);paint(t,263.5,284,17.9,21.5,.24,0x5f6746,3);paint(t,275,288,8.5,11.5,.28,0x5c5c5e,3,.51);mouth(t,1,288,297,5,5,20);mouth(t,-1,286.6,296.4,5,5,20);paint(t,386,394,-11,12,.21,asphalt,1.6,.51)}),
 // Parking by the corner shops: a blue bay, white lines, bench and planter, 76-81 s.
 at(50,12,t=>{
  paint(t,39,42.1,4.4,12.8,.245,0x474c6c,3,1);for(const s of [42.1,45.4,48.2,51,53.8,56.6,59.4])paint(t,s-.06,s+.06,5,12.8,.255,0xc9c8c3,2);
  paint(t,38.8,38.95,4.4,12.8,.255,0xc9c8c3,2)
  if(!t.detail)for(let s=40;s<61;s+=2.5)box(t,P(s+1.25,13.5),A,2.48,.22,0,.42,0x8d8a83)
  bench(t,P(47.5,15.2),A,0x6a5645);bench(t,P(31,15.6),A,0x6a5645)
  for(const s of [42.6,54.6])arbor(t,P(s,17.3),s<50?12.5:13,s<50?2.5:2.9,0x55614b,2.2)
  spruce(t,P(66,15.5),14,2.7,0x3d4c39);spruce(t,P(69.5,11.5),12,2.4,0x3d4c39)
  cosmetics(t);grit(t,24,5.4);if(!t.detail)box(t,P(36.5,17.5),A,.5,.5,0,.75,0x6d6f70)
  sign(t,P(15.5,4.8),B,{h:2.5,color:0x3a68a8});fence(t,[P(14.5,4.4),P(20,4.4)],{h:.9,color:0x35373a})
 }),
 // Car park on the left with a planted strip, railings, lamp and the cream booth, 82-87 s.
 at(42,-14,t=>{
  for(let s=25;s<56;s+=2.9)paint(t,s-.05,s+.05,-12.6,-17.4,.205,0xa9a8a3,5)
  paint(t,24,58,-17.6,-24,.2,0x5f6449,3)
  shops(t)
  for(const s of [33,40.5,47.5,55.5])tree(t,P(s,-18.9),{h:5.6+.5*sin(s),r:1.5,form:'upright'})
  pole(t,P(41.8,-17.4),{h:8,arm:R,color:0x77797a})
  const o=P(61.3,-16),y=t.ground(...o)
  if(t.detail)return
  box(t,o,A,4.2,3.6,-.3,.25,0x8b8780);box(t,o,A,3.7,3.1,.25,2.75,0xc9bf98);box(t,o,A,4.3,3.8,2.75,2.95,0x6b665f);box(t,P(60.4,-16.4),A,.8,.6,2.95,3.6,0x55585a)
  const F=wall(t,P(59.45,-14.45),P(63.15,-14.45),y);F.face(1.9,2.95,.3,2.35,.04,0x2f2d2d);for(let i=0;i<9;i++)for(const c of [.85,1.75]){const q=k=>F.pt(2.42+.3*cos(k*PI*2/9),c+.3*sin(k*PI*2/9),.05);t.tri(F.pt(2.42,c,.05),q(i),q(i+1),0x4b4746)}
  const E=wall(t,P(59.45,-17.55),P(59.45,-14.45),y);E.face(.4,2.3,.9,2.4,.04,0xd5d3cb)
  box(t,P(65,-19),A,.9,.9,0,.5,0x6a6158)
 }),
 // Left verge before the slab blocks: lamps, notice boards, grit bin, terrace, 87-103 s.
 at(115,-8,t=>{
  for(const s of [78,109.5,141])pole(t,P(s,-4.5),{h:8.6,arm:R,color:0x827c71});wires(t,[P(78,-4.5),P(109.5,-4.5),P(141,-4.5),P(168.5,-5)],{h:8.3,count:2})
  if(!t.detail){for(let s=84;s<113;s+=3)box(t,P(s+1.5,-17.6),A,2.98,.35,-.4,.5,0x5f5b55,0x8b867d)
   for(const [s,c] of [[117.8,0xd6d5d0],[118.2,0xc98f93]]){const k=c===0xd6d5d0;box(t,P(s,-7.4),R,2,.08,k?2.35:1.25,k?3.2:2.25,c);if(k)box(t,P(s-.06,-7.9),R,.8,.05,2.4,3.15,0x3d3f43)}
   for(const d of [-8.4,-6.4])tube(t,[P(118,d)[0],t.ground(...P(118,d)),P(118,d)[1]],[P(118,d)[0],t.ground(...P(118,d))+3.2,P(118,d)[1]],.05,0x55575a,5)}
  fence(t,[P(88,-17.6),P(104,-17.6)],{h:1.3,base:.5,color:0x3a3c3e})
  box(t,P(123,-16),A,t.detail?.01:3.2,2.4,0,t.detail?.01:2.3,0x8f8c86,0x5f5c58)
 }),
 at(205,-8,t=>{
  for(const s of [168.5,206,244,281])pole(t,P(s,-5),{h:8.6,arm:s===168.5?undefined:R,color:0x827c71});wires(t,[P(168.5,-5),P(206,-5),P(244,-5),P(281,-5)],{h:8.3,count:2})
  for(const s of [206,281])wires(t,[P(s,-5),P(s+6,16)],{h:8,count:1})
  grit(t,173.2,-5.5);grit(t,247,-5.2);hedge(t,[P(219,-24),P(219,-44)],{h:1,w:1.1,color:0x665248});hedge(t,[P(171.5,-26),P(171.5,-50)],{h:.9,color:0x665248})
  paint(t,213,221,-46,-22,.2,0x82807a,3,.51);if(!t.detail){box(t,P(220.9,-26.5),R,2.6,1.5,2.3,2.42,0x4e4b49);box(t,P(221.3,-28.6),R,.8,.8,0,1.5,0xb9b7b0)}
  // Yellow stripe of the lit stairwell on the further block, 102 s.
  shrub(t,P(209,-14.5),1.4,1.7,0x6a5148)
 }),
 // Right verge with birches, arborvitae and spruces before the yellow houses, 88-96 s.
 at(85,9,t=>{
  birch(t,P(85.8,7),14,2.3,0xaeaba1);birch(t,P(97.5,6.5),15,2.7,0xaeaba1)
  spruce(t,P(75.3,11.5),16,3,0x414f3c,4.4);spruce(t,P(86.2,12),16,3.3,0x3d4d3a,2.2)
  arbor(t,P(89,11.4),15,1.5,0x35432f,1.2);arbor(t,P(80,10.8),13,2.5,0x575f42,3.2);arbor(t,P(72.5,8.5),11,2.5,0x55614a,2.3);arbor(t,P(102,11.2),10,2.3,0x525e46,1.7)
 }),
 at(135,9,t=>{
  birch(t,P(134,6.2),15.5,2.8,0xaeaba1);birch(t,P(119,6.4),14,2.4,0xaeaba1)
  for(const [s,d,h,r] of [[115.5,9.6,10.5,2.5],[121.5,10.6,11.5,2.8],[127,11.3,12,2.7],[131.5,10,13,2.5],[137.5,11,12.5,3],[144,8.6,11.5,2.9],[151.5,10.3,11,2.6]])arbor(t,P(s,d),h,r,[0x55614a,0x5b6550,0x4f5b45][s%3|0],2.5)
  grit(t,148.5,5.9)
  // Low railing round the corner of the side street, 96-98 s.
  const q=[[148,13.5],[151,12],[154,10.3],[156.4,8.6],[157.8,10.5],[158.3,13.3],[158.5,16.2],[158.6,19]]
  if(!t.detail)q.forEach(([s,d],i)=>{const a=P(s,d),y=t.ground(...a)+.25;tube(t,[a[0],y-.3,a[1]],[a[0],y+1.02,a[1]],.035,0x343230,5);if(i)for(const h of [.5,.95]){const b=P(...q[i-1]);tube(t,[b[0],t.ground(...b)+.25+h,b[1]],[a[0],y+h,a[1]],.022,0x343230,4)}})
 }),
 // Spruce rows before the ochre and peach houses, garden wall between them, 98-110 s.
 at(195,9,t=>{
  for(const [s,d,h,c] of [[171.5,9.8,16,0],[176,8,17,1],[180.5,11,17.5,0],[185.5,7.6,16.5,2],[190,10.8,18,1],[194.5,8,17,0],[199.5,10.6,16,2]])tall(t,P(s,d),h,h*.165,[0x44543f,0x4b5841,0x3f503e][c],3+(s%3)*.7)
  hedge(t,[P(174.5,37),P(174.5,53)],{h:1.5,w:1,color:0x64513f});paint(t,168,176,35,54,.19,0x5d6743,3)
  if(!t.detail)box(t,P(160.5,17),A,.5,.5,0,.85,0x55504a)
 }),
 at(235,10,t=>{
  for(const [s,d,h,c] of [[213.5,10.6,18,1],[217,8.6,18.5,0],[220.3,11.2,17.5,2],[224,9.4,18,0],[227.6,11.4,17,1],[232,9.5,17.5,2],[241.5,10.8,16,0],[262.5,10.6,13,1]])tall(t,P(s,d),h,h*.16,[0x42523d,0x49563f,0x3d4e3c][c],s>260?1.8:3.6+(s%3)*.7)
  arbor(t,P(235.5,9.4),10,2.1,0x626b4f,2);arbor(t,P(266.5,13.4),11.5,2.5,0x5e674c,2.4);arbor(t,P(279.5,15.6),9,1.7,0x5b644a,1.8);birch(t,P(248.5,7.6),13,2.6,0x8e887c)
  // White slatted fence on a low concrete wall, dark gate section by the peach house.
  const a=P(249,27),b=P(257.5,27),c=P(263.5,27)
  for(const [u,v,k] of [[a,b,0xc7c6c0],[b,c,0x3b3c40]]){
   const l=hypot(u[0]-v[0],u[1]-v[1]),n=round(l/2.1);if(t.detail)continue
   for(let i=0;i<=n;i++)box(t,[u[0]+(v[0]-u[0])*i/n,u[1]+(v[1]-u[1])*i/n],A,.35,.35,-.3,1.95,0xaba9a3)
   for(let i=0;i<n;i++){const o=[u[0]+(v[0]-u[0])*(i+.5)/n,u[1]+(v[1]-u[1])*(i+.5)/n];box(t,o,A,l/n-.3,.25,-.3,.75,0x98958e);for(let h=.85;h<1.8;h+=.24)box(t,o,A,l/n-.35,.05,h,h+.15,k)}
  }
  for(const s of [271,276.5])if(!t.detail){box(t,P(s,20.2),A,1.7,.35,.4,.48,0xc7bd6c);for(const k of [-.7,.7])box(t,P(s+k,20.2),R,.3,.08,0,.4,0x7b7770)}
  shrub(t,P(273.7,20.6),1.3,.7,0x66503f)
 }),
 // Corner by the crossing: signs, lamps, young spruces and pines behind the fence, 111-116 s.
 at(300,-12,t=>{
  pole(t,P(288,6.5),{h:8.4,white:true,arm:L});pole(t,P(311,-17.5),{h:7.5,color:0xb9b8b2,arm:L});wires(t,[P(281,-5),P(311,-17.5)],{h:7.4,count:1})
  sign(t,P(298.5,-6.6),B,{h:2.6,size:.8,color:0x3b55a0});if(!t.detail){const w=wall(t,P(298.4,-7),P(298.4,-6.2),t.ground(...P(298.5,-6.6)));t.tri(w.pt(.1,2.3,.02),w.pt(.7,2.3,.02),w.pt(.4,2.9,.02),0xe6e6e2)}
  {const o=P(296.9,-6.9),y=t.ground(...o);if(!t.detail){tube(t,[o[0],y,o[1]],[o[0],y+2.1,o[1]],.03,0xb5b6b4,5);const w=wall(t,P(296.8,-7.2),P(296.8,-6.6),y);for(let i=0;i<12;i++){const q=k=>w.pt(.3+.3*cos(k*PI/6),1.75+.3*sin(k*PI/6),.03);t.tri(w.pt(.3,1.75,.03),q(i),q(i+1),0x35519c)}w.face(.25,.35,1.55,1.95,.05,0xe3e3df)}}
  for(const [s,d,h,r] of [[303.8,-17.5,11.5,3.1],[303.5,-22.5,13,3],[304,-31,14,3.2],[306.5,-26,9,2.3],[309.5,-20.5,5.5,1.3],[310,-28,8,1.9],[312.3,-21,7.5,1.7],[303.5,-38,13,3]])spruce(t,P(s,d),h,r,0x2f4236,.5)
  // Scots pines with a loose crown.
  for(const [s,d,h] of [[316,-27.5,8.5],[304.5,-27,13.5]]){tree(t,P(s,d),{h,r:h*.24,form:'broad',bark:0x5b4a3c,twigs:0x3d4b38,mistletoe:false});spruce(t,P(s+.3,d),h*.97,h*.26,0x3b4c3a,h*.24)}
  // Shrubbery below the trees on the side street.
  for(const [s,d] of [[299.5,-24],[300,-36],[299.2,-43]])shrub(t,P(s,d),2.6,2.2,0x4d443b)
 }),
 // Patterned concrete fence with its two gates, 113-122 s.
 at(330,-13,t=>{
  const D=-13.6,seg=(...q)=>{for(let i=1;i<q.length;i++)panels(t,P(...q[i-1]),P(...q[i]))}
  seg([300.6,-44],[300.6,D]);seg([300.6,D],[318.2,D]);seg([324.1,D],[343.8,D]);seg([350,D],[374,D]);seg([374,D],[374,-42])
  for(const s of [318.5,323.8,344.1,349.7])pier(t,P(s,D))
  // Main gate closed, side gate standing open into the yard.
  leaf(t,P(344.45,D),P(346.9,D),false);leaf(t,P(346.9,D),P(349.35,D),true);leaf(t,P(323.5,D),P(323.8,D-2.6),true);leaf(t,P(318.5,D-2.6),P(318.8,D),false)
  // Slabbed drive and the reddish forecourt of the main gate, white kerbs.
  paint(t,314.2,327.2,-K+1.6,-8,.2,0x807f7d,2.2,1);paint(t,342,351.8,-K+1.6,-8,.2,0x77696a,2.4,1);paint(t,318.8,323.5,-K+1.7,-21,.27,0x8c8b8a,2.2,1);paint(t,310,346,-21,-29,.2,0x8c8b8a,3,1);paint(t,318.8,323.5,-29,-64,.2,0x8c8b8a,3,1);paint(t,344.3,349.5,-K+1.7,-13.6,.27,0x7a6866,2.6,1);paint(t,342,352,-13.6,-31,.2,0x807a77,3,1)
  if(!t.detail){for(let d=-3.4;d>-21;d-=1.1)paint(t,318.8,323.5,d,d-.05,.29,0x65635f,7);for(const s of [320.3,321.9])paint(t,s-.03,s+.03,-K+1.7,-21,.29,0x65635f,3)}
  whiteKerb(t,[[315.6,-2.6],[318.6,-7],[318.6,-13]]);whiteKerb(t,[[326.8,-2.6],[323.7,-6.6],[323.7,-13]]);whiteKerb(t,[[341.9,-2.6],[344.1,-6.5],[344.1,-8.2]]);whiteKerb(t,[[351.9,-2.6],[349.7,-6.5],[349.7,-8.2]]);whiteKerb(t,[[344.1,-10.6],[344.1,-13.2]]);whiteKerb(t,[[349.7,-10.6],[349.7,-13.2]])
  whiteKerb(t,[[326,-21],[326,-30]])
 }),
 // Lopped limes at the fence, columnar thujas and the church yard, 115-122 s.
 at(330,-20,t=>{
  for(const [s,d,h,r] of [[307.8,-8.2,12.5,3.6],[308.6,-7.7,12,3.4],[315.6,-12.4,9.5,2.7],[316.8,-9.9,10.5,3.1],[324.7,-12.3,9.8,2.7],[325.3,-12.1,9.4,2.5],[334.3,-12.3,10,2.8],[335.3,-12,10.5,3.2]])tree(t,P(s,d),{h,r,form:'broad',bark:0x4a423b,twigs:0x50483f,mistletoe:false})
  for(const [s,d,h] of [[327.5,-18,3.2],[327.8,-20.5,3.6],[327.6,-23.5,4.2],[328,-27,4.6],[331.5,-28,5],[334.5,-29,5.6],[337.8,-29.5,4],[340.6,-29.6,3.5],[342.6,-29,3.2],[343.3,-26.5,3],[352.8,-28.5,3.2],[354.5,-29.5,5.2],[358.5,-31,6],[362,-24,4.5],[366,-34,5.5],[370.5,-33,6.5]])thuja(t,P(s,d),h,.34+h*.055,0x283a2f)
  for(const [s,d] of [[326.8,-16.2],[327,-25],[329.5,-22],[330.5,-25],[325.6,-15],[343.4,-12.7],[350.4,-12.7]])thuja(t,P(s,d),1,.5,s>343?0x7d7646:0x33452f)
  for(const [s,d] of [[354,-24],[356.5,-24.5],[341,-22]])bench(t,P(s,d),A)
  bench(t,P(342.6,-24.5),A,0xc9c43a)
  // Gilded well canopy on four dark posts, with its own small dome.
  const o=P(326,-52),y=t.ground(...o),q=(a,b)=>P(326+a,-52+b)
  if(!t.detail){box(t,o,A,4,4,-.2,.3,0x8d8a85);for(const a of [-1.3,1.3])for(const b of [-1.3,1.3]){box(t,q(a,b),A,.4,.4,.3,3.6,0x3b3433);box(t,q(a,b),A,.5,.5,3.3,3.6,0xa88b3e)}
   box(t,o,A,3.3,3.3,3.6,3.95,0xa88b3e);for(let i=0;i<4;i++){const c=k=>{const [a,b]=[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]][k%4],z=q(a,b);return [z[0],y+3.95,z[1]]};t.tri(c(i),c(i+1),[o[0],y+5,o[1]],0x3f4a4c,2,.8+.05*i)};ball(t,o,y+5,.4,0xb5943c)
   for(const s of [325.9,343.2])for(const d of [-17,-26]){const z=P(s,d),g=t.ground(...z);tube(t,[z[0],g,z[1]],[z[0],g+1.5,z[1]],.04,0x46484b,5);box(t,z,A,.28,.28,1.5,1.78,0xe2e1dc)}}
 }),
 // Lawn of the church yard and its back hedge of thujas.
 at(345,-40,t=>{
  const v=(s,d)=>{const q=P(s,d);return [q[0],t.ground(...q)+.13,q[1]]}
  for(let s=301;s<374&&!t.detail;s+=3)for(let d=-14;d>-62;d-=3.2)t.quad(v(s,d),v(s+3,d),v(s+3,d-3.2),v(s,d-3.2),tone(s+60,d),1,1)
 }),
 // Bushes on the right and the junction: leaning pole with the give-way sign, 123-128 s.
 at(360,10,t=>{
  for(let i=0;i<13;i++)shrub(t,P(302+i*6.6,12.5+2.5*sin(i*2.1)),2.4+.8*sin(i*1.3),2.6,[0x5a4b40,0x4f463c,0x665344][i%3])
  hedge(t,[P(379,11.5),P(387,15),P(389,30)],{h:2.3,w:2.4,color:0x584a3f});hedge(t,[P(362,-20),P(372,-21)],{h:1.1,w:1,color:0x5a4b40})
  // Thicket at the right corner and the scrub on the far side of the main road.
  for(const [s,d,h,q] of [[383,10.5,4,2.8],[386.5,11.5,4.4,3],[389,15,4.2,3],[384,16,4.6,3.2],[389.5,20.5,4.4,3.2],[388.5,27,4,3]])shrub(t,P(s,d),h,q,0x51473d)
  tree(t,P(385.5,13),{h:8.5,r:2.8,form:'broad',mistletoe:false});tree(t,P(388.5,23),{h:7.5,r:2.6,form:'broad',mistletoe:false})
  const o=P(387,7.4),y=t.ground(...o);if(!t.detail){tube(t,[o[0],y-.2,o[1]],[o[0]-.9,y+8.6,o[1]+.9],.14,0x6e675d,7,.1)
   const c=[o[0]-.3,y+3,o[1]+.3],e=(a,h,f)=>[c[0]+R[0]*a-A[0]*f,c[1]+h,c[2]+R[1]*a-A[1]*f];t.tri(e(-.45,.4,.16),e(.45,.4,.16),e(0,-.4,.16),0xa83a34);t.tri(e(-.3,.31,.18),e(.3,.31,.18),e(0,-.24,.18),0xdedcd6)
   for(const h of [7.7,8.2])box(t,[o[0]-.85,o[1]+.85],R,1.5,.08,h,h+.1,0x625a50)}
  grit(t,383.5,-6.4);{const q=P(384.8,-5.4),g=t.ground(...q);if(!t.detail){tube(t,[q[0],g,q[1]],[q[0],g+2.3,q[1]],.03,0x8c8d8b,5);const w=wall(t,P(385,-5.05),P(385,-5.75),g);for(let i=0;i<12;i++){const e=k=>w.pt(.35+.34*cos(k*PI/6),2.2+.34*sin(k*PI/6),-.05);t.tri(w.pt(.35,2.2,-.05),e(i),e(i+1),0x55575a)}}}
 }),
 at(406,35,t=>{
  for(let i=0;i<17;i++){const d=7+i*4.3;shrub(t,P(403.5-d*.045+1.3*noise(i*3,1)*2,d),2.6+1.3*noise(i*5,2)+.02*d,2.7,[0x5a4a3c,0x4f4438,0x645242][i%3])}
  for(const [d,h] of [[3.5,5],[22,6.5],[38,7.5],[55,7]])tree(t,P(405.5,d),{h,r:h*.3,form:'broad',mistletoe:false})
  pole(t,P(402.2,16),{h:7.5,color:0x5d5850,arm:B});wires(t,[P(402.2,16),P(387.8,7.8)],{h:7.3,count:2});wires(t,[P(402.2,16),P(400.6,46)],{h:7.3,count:2});pole(t,P(400.6,46),{h:7.5,color:0x5d5850,arm:B})
 })
]}
