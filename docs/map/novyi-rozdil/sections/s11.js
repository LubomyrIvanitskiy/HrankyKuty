// Survey drive 2, 128-173 s: from the junction (-2370,-273) south-east along the
// industrial area to (-2030,-515).
// Everything is set out in a road frame: s metres from the junction along the road,
// d metres to the right of it (south-west, factory side), negative d to the left.
// Car position by landmarks: 133 s at s=53, 137 s at 89, 150 s at 208, 160 s at 302, 170 s at 397.
// Estimated: storey heights, depth of the grey shed and the filling station (neither
// is mapped), tree positions within about 3 m, trees at s 325-370 and the south-east
// wing (barely in view, plain continuation). Rear sides were never seen.
import {spruce,thuja,willow,birch,shrub,hedge,verge,fence,pole,sign,box,tube} from '../props.js?v=sv28'
import {block} from '../block.js?v=sv28'
const {max,min,hypot,ceil,cos,sin,PI,sqrt}=Math
const A=[.8142,-.5807],N=[-.5807,-.8142],M=[.5807,.8142]
const P=(s,d)=>[-2370+A[0]*s+N[0]*d,-273+A[1]*s+N[1]*d]
const rect=(s0,s1,d0,d1)=>[P(s0,d0),P(s1,d0),P(s1,d1),P(s0,d1)]
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
const on=(t,y)=>({...t,ground:()=>y})
const near=(s,d,draw)=>({at:P(s,d),draw})
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
// Facade frame: u along the wall, h height, out towards the viewer. a is the left corner seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]]
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=.95)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {L,pt,face,slab}
}
// Letters read on the footage, as strokes on a 3 x 3 grid: 0 1 2 top, 3 4 5 middle, 6 7 8 bottom.
const glyph={К:['06','238'],А:['618','35'],Р:['60253'],П:['6028'],Т:['02','17'],И:['06','62','28'],Й:['06','62','28'],Д:['6','3068','78'],О:['06820'],С:['2068'],
 Л:['6028'],І:['17'],Н:['06','35','28'],М:['06','042','28'],Е:['2068','35'],Х:['08','26'],Ч:['035','28'],З:['028','45','86'],В:['602860','35'],
 K:['06','238'],R:['60253','48'],P:['60253'],Y:['04','246'],'2':['025368'],'3':['0286','35'],'·':['44'],' ':[]}
const extra={a:[.24,0],b:[.84,0],c:[.84,.9],d:[-.06,.9],e:[1.06,.9],f:[-.06,1.1],g:[1.06,1.1],h:[.34,0],i:[.1,.9]}
glyph.Д=['iabc','de','df','eg'];glyph.Л=['6h28'];glyph.Б=['20','06','3586'];glyph['5']=['2035','586'];glyph['0']=glyph.О;glyph.У=glyph.Y;glyph.м=glyph.М;glyph.A=glyph.А;glyph.O=glyph.О;glyph.T=glyph.Т
function text(t,w,str,l,r,h,H,d,c,bold=.16,fill=.66){
 const n=str.length,step=(r-l)/n,k=step*fill,b=(H-h)*bold/2
 ;[...str].forEach((ch,i)=>{
  const x0=l+i*step+(step-k)/2,at=m=>extra[m]?[x0+b+extra[m][0]*(k-2*b),H-b-extra[m][1]*(H-h-2*b)]:[x0+b+(m%3)/2*(k-2*b),H-b-(m/3|0)/2*(H-h-2*b)]
  if(ch==='·'){t.quad(w.pt(x0+k*.25,(h+H)/2-b*1.1,d),w.pt(x0+k*.75,(h+H)/2-b*1.1,d),w.pt(x0+k*.75,(h+H)/2+b*1.1,d),w.pt(x0+k*.25,(h+H)/2+b*1.1,d),c,1,1);return}
  for(const q of glyph[ch]||[])for(let j=1;j<q.length;j++){
   const [x,y]=at(q[j-1]),[u,v]=at(q[j]),L=hypot(u-x,v-y)||1,e=(u-x)*b/L,f=(v-y)*b/L
   t.quad(w.pt(x-e+f,y-f-e,d),w.pt(u+e+f,v+f-e,d),w.pt(u+e-f,v+f+e,d),w.pt(x-e-f,y-f+e,d),c,1,1)
  }
  if(ch==='Й')t.quad(w.pt(x0+k*.3,H+.06,d),w.pt(x0+k*.7,H+.06,d),w.pt(x0+k*.7,H+.16,d),w.pt(x0+k*.3,H+.16,d),c,1,1)
 })
}
// ---------- ground ----------
const line=(pts,s)=>{for(let i=1;i<pts.length;i++)if(s<=pts[i][0]||i===pts.length-1){const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*max(0,min(1,(s-a)/(c-a)))}}
const at=(t,s,d,h)=>{const q=P(s,d);return [q[0],t.ground(...q)+h,q[1]]}
const tint=(c,k)=>[16,8,0].reduce((v,b)=>v|min(255,Math.round((c>>b&255)*k))<<b,0)
const grass=[0x6c6d48,0x757350,0x656946,0x7c7656],leaf=[0x74664f,0x6b5f4b,0x77704f,0x6f6750],lush=[0x5f7440,0x667a42,0x5b6e3e,0x6a7848]
// Neighbouring cells stay close in tone, so the lawn does not read as a chequer.
const soft=(a,b,k)=>[16,8,0].reduce((v,q)=>v|Math.round((a>>q&255)*(1-k)+(b>>q&255)*k)<<q,0)
const pick=(list,s,d)=>{const k=noise(s*.31,d*.43)*2.99,i=k|0;return tint(soft(list[i],list[i+1],k-i),.95+.09*noise(s*2.3,d*3.1))}
// Ground between two curves d0(s), d1(s), n rows deep.
function sheet(t,s0,s1,d0,d1,h,col,step=3,tag=1){
 if(t.detail)return
 const f=v=>typeof v==='function'?v:()=>v,a=f(d0),b=f(d1),g=f(h),n=ceil((s1-s0)/step)
 for(let i=0;i<n;i++){
  const s=s0+(s1-s0)*i/n,e=s0+(s1-s0)*(i+1)/n,m=max(1,ceil(Math.max(b(s)-a(s),b(e)-a(e))/step))
  for(let j=0;j<m;j++){const d=(q,k)=>a(q)+(b(q)-a(q))*k/m
   if(d(s,j+1)-d(s,j)<.02&&d(e,j+1)-d(e,j)<.02)continue
   t.quad(at(t,s,d(s,j),g(d(s,j))),at(t,e,d(e,j),g(d(e,j))),at(t,e,d(e,j+1),g(d(e,j+1))),at(t,s,d(s,j+1),g(d(s,j+1))),typeof col==='function'?col(s,d(s,j)):Array.isArray(col)?pick(col,s,d(s,j)):col,tag,1)}
 }
}
function fan(t,pts,h,c,tag=1){ // convex patch
 if(t.detail)return
 const m=pts.reduce((a,q)=>[a[0]+q[0]/pts.length,a[1]+q[1]/pts.length],[0,0])
 pts.forEach((q,i)=>{const r=pts[(i+1)%pts.length],e=([s,d],k=h)=>at(t,s,d,k)
  const a=[(q[0]+m[0])/2,(q[1]+m[1])/2],b=[(r[0]+m[0])/2,(r[1]+m[1])/2]
  t.quad(e(q),e(r),e(b),e(a),c,tag,1);t.tri(e(a),e(b),e(m),c,tag)})
}
function kerb(t,pts,h=.28,w=.18,c=0x9c9990){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[e,f]=pts[i],L=hypot(e-a,f-b),n=max(1,Math.round(L/1.6)),x=-(f-b)/L*w/2,z=(e-a)/L*w/2
  for(let k=0;k<n;k++){const q=(k,o,h)=>at(t,a+(e-a)*k/n+x*o,b+(f-b)*k/n+z*o,h),l=tint(c,.9+.15*noise(k*3+i,a))
   for(const o of [-1,1])t.quad(q(k,o,0),q(k+1,o,0),q(k+1,o,h),q(k,o,h),l,1,.82);t.quad(q(k,-1,h),q(k+1,-1,h),q(k+1,1,h),q(k,1,h),l,1,1)}}
}
const asphalt=0x74757a,mud=[0x625c53,0x696258,0x5a544c,0x6d665b],gravel=[0x85807a,0x7d7770,0x8a847b,0x78716a]
// Right edge of the worn asphalt: broad puddled apron at the junction, 131-136 s.
const edge=s=>line([[8,6],[28,18],[45,17],[58,13],[68,9.8],[80,7.4],[95,6],[110,5.3],[470,5.2]],s)
const rise=d=>d<7?.19:d<12?.22:.16
function ground(a,b){return near((a+b)/2,12,t=>{
 // Cuts through the verge: junction lanes, rutted opening, factory lay-by.
 const cuts=[[110,139],[142.5,152],[213,225],[281,326]].filter(c=>c[1]>a&&c[0]<b)
 const ends=[a,...cuts.flat().map(v=>max(a,min(b,v))),b]
 for(let i=0;i<ends.length;i+=2)if(ends[i+1]-ends[i]>.2){
  const l=ends[i],r=ends[i+1]
  sheet(t,l,r,s=>edge(s)-1.5,s=>edge(s)-.35,.2,0x6b6b6b,1.7,.51)
  sheet(t,l,r,s=>edge(s)-.4,s=>edge(s)+.25+.55*noise(s*.7,1),.205,mud,1.3)
  sheet(t,l,r,s=>edge(s)+.2,18.9,rise,(s,d)=>soft(pick(grass,s,d),pick(leaf,s,d),s>236?min(.9,max(0,d-7)/5):.35*noise(s*.4,d*.3)),1.8)
 }
})}
// ---------- buildings ----------
// Front of the mechanical works, 149-161 s. Centre bay s 282.9-315 stands 6 m
// forward on columns; heights scaled from the mapped 32 m front at 160 s.
const white=0xd9d9d5,blue=0x3d4fa4
function factory(p,t){
 const y=top(t,p),low=-1.5,{quad,tri,fill,detail}=t
 const spec={floors:3,storey:3.3,plinth:.6,parapet:.5,wall:0xd6d5d0,base:0xb9b8b3,trim:0xc9c8c3,roofColor:0x6e6d69,frames:[0xf0f0ee]}
 const wing=(s0,s1,front)=>block({...spec,face:P((s0+s1)/2,0),front,back:'WWWWWWWWWWWW',end:['.....','...w.','...w.']},rect(s0,s1,43.1,59.6),()=>y,quad,tri,fill,detail)
 wing(239.8,282.9,['WWWWWWWWWWdW','WWWWWWWWWWWW']);wing(315,363.8,'WWWWWWWWWWWWW')
 const F=wall(t,P(315,36.9),P(282.9,36.9),y),L=F.L,B=wall(t,P(315,42.6),P(282.9,42.6),y),H=13.5,bay=L/5
 if(!detail){
  // Volume above the recess, sides and back.
  F.face(0,L,5.4,H,0,white)
  for(const [a,b] of [[P(282.9,36.9),P(282.9,59.6)],[P(315,59.6),P(315,36.9)]]){const w=wall(t,a,b,y);w.face(0,w.L,3.4,H,0,0xd2d2cd,.88);w.slab(0,w.L,H-.15,H,0,.1,0x8f8e88)}
  wall(t,P(282.9,59.6),P(315,59.6),y).face(0,L,low,H,.02,0xcfcec8)
  quad(...[[282.9,36.9],[315,36.9],[315,59.6],[282.9,59.6]].map(([s,d])=>{const q=P(s,d);return [q[0],y+H-.1,q[1]]}),0x6e6d69,2,1)
  F.slab(-.1,L+.1,H-.16,H+.04,-.2,.14,0x8f8e88)
  // Overhanging fascia with the long name.
  F.slab(-.7,L+.7,3.45,5.5,-.2,1.05,0xe1e1de);F.slab(-.75,L+.75,5.5,5.58,-.1,1.1,0xb9b8b2)
  quad(F.pt(-.7,3.45,1.05),F.pt(L+.7,3.45,1.05),B.pt(L+.7,3.45,0),B.pt(-.7,3.45,0),0xc3c3bf,1,.72)
  // Recessed entrance wall and its floor.
  B.face(0,L,low,3.5,0,0xcfd0ce,.86)
  for(const [a,b] of [[P(282.9,39.5),P(282.9,42.7)],[P(315,42.7),P(315,39.5)]])wall(t,a,b,y).face(0,3.2,low,3.5,0,0xcfcfcb,.85)
  for(let k=0;k<=5;k++){const c=k*bay;F.slab(c-.36,c+.36,low,.35,-.25,.95,0xb5b5b1);F.slab(c-.34,c+.34,.35,3.5,-.2,.9,0xe6e6e3)}
  for(let k=0;k<5;k++){
   const l=k*bay+.55,r=(k+1)*bay-.5
   F.face(l,r,5.6,9.75,.03,0x77828a)
   // Panes reflect the sky or the spruces.
   for(let i=0;i<6;i++)for(let j=0;j<3;j++){const c=noise(k*5+i*1.7,j*2+k)>.52?0x9aa3a8:0x4b5559;F.face(l+(r-l)*i/6,l+(r-l)*(i+1)/6,5.6+j*1.383,5.6+(j+1)*1.383,.04,c)}
  }
  for(let k=0;k<=5;k++){const c=k*bay;F.slab(max(0,c-.5),min(L,c+.5),5.58,9.8,0,.12,blue)}
  // Names exactly as on the facade.
  text(t,F,'КАРПАТИ',7.6,22.4,10.35,11.6,.09,blue,.2,.5)
  text(t,F,'ДОСЛІДНО·МЕХАНІЧНИЙ ЗАВОД',3.7,29.9,3.95,4.97,1.09,blue,.2,.6)
  // Cogwheel open at the lower left, round the last letter.
  const C=[21.2,11.35],q=(r,a,d=.14)=>F.pt(C[0]+r*cos(a),C[1]+r*sin(a),d),dark=0x33353f
  for(let i=0;i<14;i++){const a=3.05-i*.295,b=a-.295;quad(q(1.12,a),q(1.12,b),q(1.42,b),q(1.42,a),dark,1,1);if(i%2===0)quad(q(1.38,a-.02),q(1.38,b+.02),q(1.68,b+.05),q(1.68,a-.05),dark,1,1)}
  // Entrance halls: dark glass with white frames (fourth bay), door in the first.
  B.face(3*bay+.45,3*bay+5.6,.1,3.2,.04,0xe7e7e3);for(const [l,r] of [[.6,2],[2.15,2.9],[3,3.75],[3.9,5.45]])B.face(3*bay+l,3*bay+r,.25,2.1,.06,0x4b565b);B.face(3*bay+.6,3*bay+5.45,2.3,3.05,.06,0x58646a)
  B.face(4.1,5.6,.05,3.1,.04,0xe7e7e3);B.face(4.2,4.8,.9,2.1,.06,0x48545a);B.face(4.95,5.5,.9,2.1,.06,0x48545a);B.face(4.2,5.5,2.35,3,.06,0x5d6b72)
  for(const [l,r] of [[8.1,10],[10.5,11.9],[4*bay+1.6,4*bay+4]]){B.face(l,r,.95,2.6,.04,0xeeeeea);for(let i=0;i<3;i++)B.face(l+(r-l)*i/3+.05,l+(r-l)*(i+1)/3-.05,1.02,2.53,.06,0x515d63)}
  B.face(16.7,17.3,1.7,2.15,.05,0x6e5d4c)
  // Ventilation drum on the roof.
  {const c=P(306.5,43),o=(a,r,h)=>[c[0]+r*cos(a),y+h,c[1]+r*sin(a)]
   for(let i=0;i<12;i++){const a=i*PI/6,b=a+PI/6;quad(o(a,1,H),o(b,1,H),o(b,1,H+2),o(a,1,H+2),0x4d5b63,1,.75+.2*cos(a));tri(o(a,1,H+2),o(b,1,H+2),[c[0],y+H+2,c[1]],0x59666d)}}
  for(const s of [305.5,304.2,303])box(on(t,y+H),P(s-14,46),A,.5,.5,0,.7,0x77756f)
 }else{
  for(let k=0;k<5;k++){const l=k*bay+.55,r=(k+1)*bay-.5
   for(let i=0;i<=6;i++){const c=l+(r-l)*i/6;F.face(c-.045,c+.045,5.6,9.75,.07,0xf1f1ef)}
   for(let j=0;j<=3;j++)F.face(l,r,5.56+j*1.383,5.65+j*1.383,.07,0xf1f1ef)}
  for(let k=0;k<=5;k++)for(let j=1;j<3;j++)F.face(max(0,k*bay-.5),min(L,k*bay+.5),5.57+j*1.383,5.61+j*1.383,.14,0x2c3a80)
  // Two small stars inside the cog and the riveted star outlines on the tiles.
  const star=(x,h,r,c,d=.07)=>{const v=i=>[x+r*sin(i*4*PI/5),h+r*cos(i*4*PI/5)];for(let i=0;i<5;i++){const [a,b]=v(i),[e,f]=v(i+1),l=hypot(e-a,f-b),w=.018*(1+r),m=(f-b)/l*w,n=(a-e)/l*w;t.quad(F.pt(a+m,b+n,d),F.pt(a-m,b-n,d),F.pt(e-m,f-n,d),F.pt(e+m,f+n,d),c,1,1)}}
  for(const x of [21,21.5])star(x,11.85,.16,blue,.1)
  for(const [x,h] of [[1.6,11],[5.3,11.3],[10.8,12.7],[18,12.5],[23.2,12],[27.2,12.6],[30.3,11.5]])star(x,h,.42,0x8d8273)
  for(let u=1;u<L;u+=1)F.face(u-.01,u+.01,9.8,H-.2,.015,0xbdbdb6);for(const h of [10.9,12.2])F.face(0,L,h,h+.02,.015,0xbdbdb6)
  for(let k=1;k<5;k++)F.face(k*bay-.06,k*bay+.06,2.45,2.65,.92,0x4a5a9c)
  for(const u of [4.9,3*bay+1.6]){B.slab(u-.5,u+.5,3.3,3.4,.9,1.2,0xfff6da)}
 }
}
// Grey panel shed with a brown band, 129-138 s: s 75.6-122.5, d 36-65, eaves 6 m, ridge 9 m.
function shed(p,t){
 const y=top(t,p),a=75.6,b=122.5,D=36,E=65,m=(D+E)/2,brown=0x4d3736,grey=0x94969a,light=0xabacaa
 const side=wall(t,P(b,D),P(a,D),y),g=wall(t,P(a,D),P(a,E),y),far=wall(t,P(b,E),P(b,D),y),back=wall(t,P(a,E),P(b,E),y),L=side.L,G=g.L
 const q=(s,d,h)=>{const o=P(s,d);return [o[0],y+h,o[1]]}
 if(!t.detail){
  for(const w of [side,back]){w.face(0,L,-1.5,4.75,0,grey);w.face(0,L,4.75,6.1,.02,brown);w.face(0,L,-1.5,.25,.03,0x85878a)}
  for(const w of [g,far]){w.face(0,G,-1.5,4.75,0,w===g?light:grey);w.face(0,G,4.75,6.1,.02,brown);w.face(0,G,-1.5,.3,.03,0xbdbab2)
   t.tri(w.pt(0,6.1,.02),w.pt(G,6.1,.02),w.pt(G/2,9.1,.02),brown,1,.92)}
  for(const s of [-1,1]){const e=s<0?D-.4:E+.4
   t.quad(q(a-.35,e,6.05),q(b+.35,e,6.05),q(b+.35,m,9.2),q(a-.35,m,9.2),0x9a9da0,2,s<0?1:.86)
   t.quad(q(a-.35,e,5.9),q(b+.35,e,5.9),q(b+.35,e,6.15),q(a-.35,e,6.15),0xc3c6c6,1,1)}
  // Strip windows, blank towards the junction. Car position gives s of each.
  for(let k=0;k<6;k++){const r=L-7.2-k*6.7,l=r-5.2;side.slab(l-.1,r+.1,3.2,3.3,0,.12,0xd3d4d2);side.face(l,r,3.3,4.6,.05,0xe9eae8)
   for(let i=0;i<6;i++)side.face(l+.08+(r-l)*i/6,l+(r-l)*(i+1)/6-.05,3.38,4.52,.08,i%3===k%3?0x6a777c:0x3b4448)}
  for(const u of [L-16.5,L-4.2,10])side.slab(u-.06,u+.06,.2,6,.02,.14,0x6d6e70)
  // Gable: window, door under a lean-to roof, gate under a second one.
  g.face(1.2,2.9,1,3,.05,0xf0f0ee);g.face(1.3,2,1.1,2.9,.07,0x5a676c);g.face(2.1,2.8,1.1,2.9,.07,0x66747a)
  g.face(5.3,6.7,.1,2.5,.05,0xf0f0ee);g.face(5.45,6.55,1.2,2.35,.07,0x77838a)
  g.face(20.2,23.2,.05,3.4,.05,0x56585b);g.slab(20.1,23.3,-.1,.05,0,1.2,0xaaa79e)
  for(const [l,r,h] of [[4.2,8.4,3],[19.6,23.8,3.6]]){
   t.quad(g.pt(l,h,1.7),g.pt(r,h,1.7),g.pt(r,h+1.1,0),g.pt(l,h+1.1,0),0x6b3d3a,2,1);g.slab(l,r,h-.1,h,1.55,1.7,0x56302e)
   for(const s of [l,r])t.tri(g.pt(s,h,1.7),g.pt(s,h+1.1,0),g.pt(s,h,0),0x5c3735,1,.85)}
  g.slab(5,7,-.1,.12,0,1.4,0xa7a49b)
  side.face(L-3.2,L-.4,3.15,3.42,.06,0xa64742) // red direction plate, text not legible
  // Dark hall attached to the far end, 137-138 s.
  const c=rect(b+.05,127.2,D+6,62)
  for(let i=0;i<4;i++)wall(t,c[(i+1)%4],c[i],y).face(0,hypot(c[i][0]-c[(i+1)%4][0],c[i][1]-c[(i+1)%4][1]),-1.5,6.4,0,0x4d5157,.9)
  t.quad(...c.map(o=>[o[0],y+6.4,o[1]]),0x44474b,2,1)
  const e=wall(t,c[1],c[0],y);e.slab(.6,4.2,3.2,3.4,0,1.5,0x3c3f44);e.face(.9,2,.1,2.5,.05,0x2d3135);e.face(2.5,4,1,3,.05,0x6e8087)
 }else{
  for(let u=1.2;u<L;u+=1.2)side.face(u-.012,u+.012,.25,3.2,.02,0x77797c)
  for(let u=1.2;u<G;u+=1.2)g.face(u-.012,u+.012,.3,4.7,.02,0x8d8e8c)
  side.slab(10.4,11.3,2.3,2.9,0,.35,0xd9dad8);side.slab(4,4.9,4,4.6,0,.35,0xd9dad8)
 }
}
// Brick water tower behind the shed, 129-136 s, about 28 m.
function tower(p,t){
 const c=P(97.9,75),y=t.ground(...c),o=(i,r,h,n=14)=>[c[0]+r*cos(i*2*PI/n),y+h,c[1]+r*sin(i*2*PI/n)]
 const ring=(r,R,h,H,col)=>{for(let i=0;i<14;i++)t.quad(o(i,r,h),o(i+1,r,h),o(i+1,R,H),o(i,R,H),typeof col==='function'?col(i):col,1,.8+.17*sin(i*2*PI/14))}
 if(!t.detail){
  ring(2.3,2.2,-1,9,0x5f4a44);ring(2.2,2.15,9,14,i=>i%4<2?0xbfc4c8:0x5f4a44);ring(2.15,2.1,14,18.6,0xa9b4bf);ring(2.1,2.1,18.6,20.6,0x624a43)
  ring(2.15,3.4,20.6,22.6,0x66707c);ring(3.5,3.5,22.6,28.3,i=>noise(i,2)>.5?0x8795a5:0x7c8998);ring(3.6,3.6,22.6,22.9,0x5f6872);ring(3.6,3.6,28.1,28.4,0x5f6872)
  for(let i=0;i<14;i++)t.tri(o(i,3.6,28.4),o(i+1,3.6,28.4),[c[0],y+29.1,c[1]],0x6d7884,2)
 }else{
  for(let i=0;i<14;i++){const a=o(i,3.55,28.4),b=o(i,3.55,29.4);tube(t,a,b,.025,0x555b61,3);tube(t,b,o(i+1,3.55,29.4),.02,0x555b61,3)}
  for(const e of [-.25,.25]){const a=[c[0]+2.45*M[0]+A[0]*e,y+1,c[1]+2.45*M[1]+A[1]*e];tube(t,a,[a[0]+M[0]*1.2,y+28.4,a[2]+M[1]*1.2],.03,0x50565b,3)}
  for(let h=9.5;h<16;h+=3)for(let i=0;i<14;i+=7)t.quad(o(i+.3,2.2,h),o(i+.7,2.2,h),o(i+.7,2.2,h+1.2),o(i+.3,2.2,h+1.2),0x3a4045,1,.9)
 }
}
// Long industrial hall: panel walls, glazing strip, roof lights.
function hall({H=9,glass=[5,7.6],wallColor=0xa5a39d,lights=0}){return (p,t)=>{
 const y=top(t,p);if(t.detail)return
 const S=p.reduce((s,[a,b],k)=>{const [c,d]=p[(k+1)%p.length];return s+a*d-b*c},0)>0
 p.forEach((a,i)=>{const b=p[(i+1)%p.length],w=S?wall(t,a,b,y):wall(t,b,a,y)
  w.face(0,w.L,-2,H,0,wallColor);w.slab(-.1,w.L+.1,H-.3,H,0,.15,0x8a8882);w.face(0,w.L,-2,.8,.03,0x85827b)
  if(w.L<12)return
  const n=Math.round(w.L/6),b6=w.L/n
  for(let k=0;k<n;k++)w.face(k*b6+.35,(k+1)*b6-.35,glass[0],glass[1],.05,noise(k,i)>.6?0x9fa9ab:0x77838a)})
 t.fill(p,(a,b,c)=>t.tri([a[0],y+H-.1,a[1]],[b[0],y+H-.1,b[1]],[c[0],y+H-.1,c[1]],0x6f6e6a,2))
 if(lights)for(let s=165;s<425;s+=24)box(on(t,y+H),P(s,150),N,82,5,-.2,1.5,0x8f979a,0x77787a)
}}
// Low yard house with a red-brown hipped roof behind the shed, 130-131 s.
function low(roof,wallColor,h=3.2){return (p,t)=>{
 const y=top(t,p);if(t.detail)return
 const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]),up=(q,k,e)=>[c[0]+(q[0]-c[0])*e,y+k,c[1]+(q[1]-c[1])*e]
 const l=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),L=hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),k=l>L?0:1,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 const r0=mid(p[(k+3)%4],p[k]),r1=mid(p[(k+1)%4],p[(k+2)%4]),f=.55,R=q=>[c[0]+(q[0]-c[0])*f,y+h+2.2,c[1]+(q[1]-c[1])*f]
 for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];t.quad([a[0],y-1.5,a[1]],[b[0],y-1.5,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],wallColor,1,.8+.05*i)}
 const q=i=>up(p[(k+i)%4],h,1.07)
 t.quad(q(0),q(1),R(r1),R(r0),roof,2,1);t.quad(q(2),q(3),R(r0),R(r1),roof,2,.85);t.tri(q(1),q(2),R(r1),roof,2);t.tri(q(3),q(0),R(r0),roof,2)
}}
// ---------- planting ----------
// Cheap conifer for the wood behind the car park; spruce() is kept for the near ones.
function fir(t,o,h,r,c){
 if(t.detail)return
 const y=t.ground(...o),n=7
 tube(t,[o[0],y-.2,o[1]],[o[0],y+h*.3,o[1]],.17,0x4a4037,4)
 for(let j=0;j<6;j++){const k=j/6,b=y+h*(.13+.8*k),R=r*(1-k*.9),H=h*.3*(1-k*.45)
  for(let i=0;i<n;i++){const a=(i+j*.43)*2*PI/n+o[0],e=.38,w=R*(.75+.45*noise(i*3+j,o[1])),g=q=>[o[0]+w*.55*cos(q),b+.2*H,o[1]+w*.55*sin(q)]
   const T=[o[0],b+H,o[1]],E=[o[0]+w*cos(a),b-.12*H,o[1]+w*sin(a)],s=.62+.4*noise(i+j*2,o[0]);t.tri(g(a-e),E,T,c,1,s);t.tri(E,g(a+e),T,c,1,s*.82)}}
}
const wood=[]
for(let s=139,i=0;s<224;s+=3.1,i++)for(const d of i%2?[36.5,44,53]:[40,48.5,58.5]){
 const e=d+2*noise(s,d),u=s+1.6*noise(d,s);if(u<157&&u>143&&e<44||u>216&&e<50)continue
 wood.push([u,e,13+6.5*noise(u*3,e),2.6+1*noise(e,u)])
}
// Verge trees from matching rays in successive frames.
const trees=[]
const add=(h,r,...q)=>q.forEach(([s,d],i)=>trees.push([...P(s,d),h+1.4*sin(i*2.3+s),r+.35*sin(i+d)]))
add(13,4.6,[72,18],[91,15.7],[106.6,15.4]);add(11,3.6,[112,13]);add(9,2.8,[102.7,22],[110.7,23.5]);add(11.5,2.5,[74,26],[70,28.5]);add(15,3.6,[63.5,32.5],[58.5,34],[49,35]);add(5,1,[98,16.5])
add(16,4.4,[140,14.5],[141.5,19]);add(15,3.6,[137.2,20])
add(12.5,3.4,[160,14],[168.5,11.6],[177,15],[193,13.5],[203.5,15.5]);add(9,2.6,[164,18.2],[185,17.4],[198,18.3],[210,17.5],[172,19])
add(12.5,3.3,[234,16.7],[240,15.5],[246,13.4],[254,12.4],[262,15],[270.5,17],[275,12.5]);add(14,4,[252,18.3],[279,17.6]);add(13,2.6,[279.5,18.3]);add(7,1.7,[246,22.6],[257,23],[269,26],[274,28])
// South-east row, 164-172 s.
add(13,4,[332,14],[341,11.5],[350,14.5],[359,12],[368,14],[384,15],[389,12],[395,15.4],[401,12.5],[408,15],[416,14.5],[424,15.2],[430,14.4],[437,15],[442.5,13],[452,15])
add(10.5,2.2,[345,25],[356,28],[388,24],[398,27],[406,24],[412,28],[427,25],[434,28],[444,26])
// Left side: scattered trees in the scrub.
add(9.5,3,[336,-19],[341,-26],[347,-17],[369,-26],[379,-28],[392,-33],[398,-44],[407,-49]);add(9,2.7,[226,31],[231,35],[227,38.5],[237,35.5]);add(9,2.6,[36,-17],[66,-20],[98,-18],[150,-19],[182,-17],[232,-19],[262,-16],[352,-22],[361,-19],[374,-23]);add(10,2.8,[421,-47],[433,-44],[446,-42])
const thujas=[[233,27,10.5],[235.3,29,12],[237.8,26.8,12.5],[240.4,28.7,12],[242.8,27.2,11.5],[245,29,10.5],[256,27.5,9.5],[258.3,29,10],[261,27.5,10.3],[263.6,29,9.5],[248,25.5,8]]
const spruces=[[302.5,23,16],[291,23,16.5],[313,23,16],[281,26.5,14],[318.5,19,15],[317,28,14],[325,24,14],[266,24,10],[417,24,11],[339,21.5,13]]
// Dark soil beds with pale kerbs round the spruces of the forecourt.
function bed(t,s,d,w=2.45){
 const q=[[s-w,d-1.2],[s-w*.6,d-2.6],[s+w*.6,d-2.6],[s+w,d-1.2],[s+w*.7,d+1.7],[s-w*.7,d+1.7]]
 kerb(t,[...q,q[0]],.38,.2,0xb9b5aa)
 if(!t.detail)q.forEach((a,i)=>{const b=q[(i+1)%6];t.tri(at(t,...a,.33),at(t,...b,.33),at(t,s,d,.62),0x4b4139)})
}
// Thicket: a ragged dark mass with thin stems standing out of it.
function scrub(t,s0,s1,d,h,w=2.6,c=0x5a4e44){
 if(t.detail)return
 const H=s=>h*(.45+.75*noise(s*.9,h)),D=s=>d(s)+.9*Math.sin(s*1.3);if(typeof d!=='function'){const q=d;d=()=>q}
 for(let s=s0;s<s1;s+=1.1){const e=s+1.1,k=.66+.25*noise(s*2,h)
  for(const o of [-1,1])t.quad(at(t,s,D(s)+o*w*.4,-.05),at(t,e,D(e)+o*w*.4,-.05),at(t,e,D(e),H(e)*.42),at(t,s,D(s),H(s)*.42),c,1,k)
  const n=14+Math.round(h)
  for(let i=0;i<n;i++){const u=s+1.1*noise(i*3.1,s),v=D(u)+w*(noise(s*3,i*1.7)-.5)*1.1,g=H(u)*(.55+.75*noise(i*2.3,s*1.9)),l=(noise(i,s*5)-.5)*(1.2+h*.2),b=i%3?.035+.009*h:.16,y=i%3?.2*g*noise(s,i):0,K=i%3?1:.62
   t.tri(at(t,u-b,v,y),at(t,u+b,v,y),at(t,u+l,v+l*.5,g*K),[0x655850,0x75675b,0x5c5048,0x7a6a58][i%4],1,.72+.32*noise(i,u))}
 }
}
const juniper=(t,o,h,r,c=0x6f7a45)=>thuja(t,o,h,r,c)
const walls=(t,o,dir,w,h0,h1,c)=>box(t,o,dir,w,.12,h0,h1,c)
export default {id:'s11',
route:[P(0,-.2),P(133,2.1),P(270,1.1),P(414,.3)],pave:false,trees,
hide:[[-2444,-448]],
buildings:[
 {at:P(300,50),draw:factory},
 {at:P(123,58),outline:rect(75.6,122.5,36,65),draw:shed},
 {at:P(98,75),draw:tower},
 {at:P(290,150),draw:hall({H:8.6,glass:[4.8,7.4],wallColor:0x8f9498,lights:1})},
 {at:P(49,84),draw:low(0x6e4a42,0x8b8178)},
 {at:P(84.5,92),draw:low(0x66463f,0x9a958c,3.6)},
 {at:[-2406,-374],draw:low(0x6a4740,0x85796f,2.9)},
 {at:[-1967,-452],draw:hall({H:5,glass:[2.2,3.6],wallColor:0x9a958c})},
 {at:P(382,-50),draw:low(0x77736f,0x9b948a,3)},
 // Long hall across the side street, on the skyline at 130-131 s; mapped in two halves.
 {at:[-2420,-418],outline:[[-2404.53,-413.87],[-2420.43,-401.86],[-2466.14,-460],[-2450.24,-471.62]],draw:hall({H:8,glass:[4.4,7]})}
],
props:[
 ground(8,110),ground(110,225),ground(225,330),ground(330,462),
 // Junction apron, puddles, block by the big tree, blank banner, shed fence, 131-136 s.
 near(50,10,t=>{
  sheet(t,8,110,4.3,s=>edge(s)-.5,.185,(s,d)=>noise(s*.7,d)>.72?0x7c776e:asphalt,3.2,.51)
  for(const [s,d,a,b] of [[33,11,3.6,1.3],[46,12.5,4.2,1.1],[56,9.3,3,1],[64,7.2,2.6,.7],[24,8,2.2,.9],[41,7,2,.7],[74,6.3,2.4,.5]])
   if(!t.detail)for(let i=0;i<10;i++){const e=k=>at(t,s+a*cos(k*PI/5)*(.8+.3*noise(k%10,s)),d+b*sin(k*PI/5)*(.8+.3*noise(k%10,d)),.2);t.tri(e(i),e(i+1),at(t,s,d,.2),0x7d8388,1,1)}
  sheet(t,40,71,19,34,.15,grass,4);sheet(t,71,110,18.8,36,.15,grass,4);sheet(t,110,119,18.8,36,.14,grass,3)
  if(!t.detail){box(t,P(67.8,16),A,2.6,1.3,-.2,1.05,0x3b3a39,0x45433f)
   // Canvas banner on fence posts, pale outlined letters.
   const Y=t.ground(...P(59.5,29)),w=wall(t,P(63,28.2),P(56.2,29.8),Y);for(const e of [0,2.3,4.7,w.L])w.slab(e-.06,e+.06,-.3,2.5,-.2,-.08,0x6d675e)
   w.face(0,w.L,.45,2.3,0,0xd9d6d3);w.face(0,w.L,.45,2.3,-.03,0xb5b2ad)
   text(t,w,'БУДМАТЕРІАЛИ',.15,6.85,1.3,2.15,.03,0xaba7ab,.24,.86);w.face(.2,5.1,.75,1.02,.03,0xc0b6bb);t.tri(w.pt(5.1,.6,.03),w.pt(5.1,1.17,.03),w.pt(5.7,.88,.03),0xc0b6bb);text(t,w,'50 м',5.75,6.85,.7,1.1,.03,0xaba7ab,.24,.8)}
  fence(t,[P(125,33.2),P(73,33.2),P(55,36.5)],{type:'mesh',h:2,color:0x6a6c6b,postColor:0x53423d,post:2.8})
  verge(t,[P(60,15.5),P(68,12.5),P(82,10),P(100,9)],{w:5,h:.45,color:0x8a8159,green:.4,step:.2})
  shrub(t,P(64,17),1.1,1.2,0x7a7158)
 }),
 // Lane mouth with a kerbed island, signs and lamp, 138-142 s.
 near(124,12,t=>{
  sheet(t,109.5,139.5,4.4,s=>line([[109.5,5.2],[113,7.2],[116,10.5],[119,16],[124,24],[128,32],[134.5,32],[135.2,14],[137,8],[139.5,5.3]],s),.2,0x7b7d82,2.2,.51)
  fan(t,[[116.2,6.3],[129,6.3],[127,11.5],[124.4,13.4],[120.6,11.6]],.34,0x6f7448)
  kerb(t,[[116.2,6.3],[129,6.3],[127,11.5],[124.4,13.4],[120.6,11.6],[116.2,6.3]],.3)
  kerb(t,[[110.5,5.7],[113,7.6],[115.6,11],[118.4,16.5],[123.3,24.5]]);kerb(t,[[139.3,6],[137,8.4],[135.7,14],[135.1,24]])
  sheet(t,110,123,s=>line([[110,6],[113,7.6],[115.6,11],[118.4,16.5],[123.3,24.5]],s),19,.17,grass,2)
  const r=P(120.6,9.9),y=t.ground(...r)
  if(!t.detail){const o=P(122.3,10.4),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+7.2,o[1]],.07,0xb9bcbd,7);tube(t,[o[0]-N[0]*.5,y+6.9,o[1]-N[1]*.5],[o[0]+N[0]*2,y+7.7,o[1]+N[1]*2],.045,0xa9acad,5);box(on(t,y+7.65),[o[0]+N[0]*2.1,o[1]+N[1]*2.1],N,.7,.25,0,.1,0x6d7071)}
  if(!t.detail){ // round arrow sign over a red and white chevron plate
   const w=wall(t,P(120.6,9.55),P(120.6,10.25),y),disc=(R,d,c)=>{for(let i=0;i<14;i++){const e=k=>w.pt(.35+R*cos(k*PI/7),3.1+R*sin(k*PI/7),d);t.tri(w.pt(.35,3.1,d),e(i),e(i+1),c,1,1)}}
   tube(t,[r[0],y,r[1]],[r[0],y+3.3,r[1]],.035,0x9ea1a2,5);disc(.42,.05,0xe6e8ea);disc(.38,.06,0x2b56a6)
   for(const e of [-1,1]){t.quad(w.pt(.35+e*.02,3.2,.07),w.pt(.35+e*.1,3.28,.07),w.pt(.35+e*.27,3.02,.07),w.pt(.35+e*.19,2.95,.07),0xf1f2f2,1,1);t.tri(w.pt(.35+e*.31,2.87,.07),w.pt(.35+e*.3,3.12,.07),w.pt(.35+e*.1,2.94,.07),0xf1f2f2)}
   w.face(.08,.62,1.7,2.62,.05,0xe6e3de)
   for(let i=0;i<3;i++){const h=1.72+i*.3;for(const e of [-1,1])t.quad(w.pt(.35,h+.2,.06),w.pt(.35,h+.36-.02,.06),w.pt(.35+e*.27,h+.15,.06),w.pt(.35+e*.27,h,.06),0xc23b34,1,1)}
   // Give-way sign of the lane, its back to the car, and the blue one-way sign beyond.
   const o=P(114,11.7),Y=t.ground(...o),v=wall(t,P(114,11.25),P(114,12.15),Y);tube(t,[o[0],Y,o[1]],[o[0],Y+2.2,o[1]],.06,0x8c857a,6)
   t.tri(v.pt(0,2.55,.06),v.pt(.9,2.55,.06),v.pt(.45,1.75,.06),0xa79f93,1,1);t.tri(v.pt(.16,2.45,.07),v.pt(.74,2.45,.07),v.pt(.45,1.95,.07),0x7b756d,1,1)
   const k=P(135.9,9.2),K=t.ground(...k);tube(t,[k[0],K,k[1]],[k[0],K+2.9,k[1]],.035,0xa9abac,5)
   for(const e of [.05]){const x=wall(t,P(135.9,8.9),P(135.9,9.5),K);t.tri(x.pt(-.05,2.95,e),x.pt(.65,2.95,e),x.pt(.3,2.35,e),0xb8463c,1,1);t.tri(x.pt(.08,2.88,e+.01),x.pt(.52,2.88,e+.01),x.pt(.3,2.5,e+.01),0xecebe6,1,1);x.face(.05,.55,1.7,2.2,e,0x2b56a6)}
   // White street plate with an arrow, lettering not legible.
   const n=P(138.6,10.6),Q=t.ground(...n),z=wall(t,P(138.6,10.1),P(138.6,11.1),Q);tube(t,[n[0],Q,n[1]],[n[0],Q+2.9,n[1]],.04,0xa9abac,5);z.face(0,1,2.45,2.9,.06,0xeceeed);z.face(.15,.72,2.53,2.58,.07,0x3a3c40);t.tri(z.pt(.7,2.63,.07),z.pt(.7,2.48,.07),z.pt(.86,2.555,.07),0x3a3c40)
  }
  sign(t,P(129,31.5),[-A[0],-A[1]],{h:3});sign(t,P(134.9,32.6),[-A[0],-A[1]],{h:3})
  // Overgrown soil mound with the twin-trunked trees.
  if(!t.detail)for(let i=0;i<14;i++){const e=(k,r,h)=>at(t,141+r*3.3*cos(k*PI/7),14+r*5*sin(k*PI/7),h),c=pick(leaf,i*2,3);t.quad(e(i,1,.1),e(i+1,1,.1),e(i+1,.5,1),e(i,.5,1),c,1,.95);t.tri(e(i,.5,1),e(i+1,.5,1),e(0,0,1.25),c,1)}
  verge(t,[P(141,8),P(141,20)],{w:5,h:.7,color:0x85775c,green:.15,step:.3})
 }),
 // Rutted opening, unpaved car park, mesh fence, wood with a willow, 142-148 s.
 near(180,34,t=>{
  sheet(t,142.5,152,4.5,23,.215,(s,d)=>soft(0x716a62,0x7e7b77,.5+.5*sin(s*.9+.25*sin(d*.5))),1.2)
  sheet(t,136,217,21.5,31.5,.2,(s,d)=>pick([0x7b706a,0x746862,0x82766e,0x6e645d],s,d),3.5)
  sheet(t,135.5,142.5,19,23,.16,grass,3);sheet(t,152,213,18.8,22,.16,(s,d)=>pick(grass,s,d),3)
  sheet(t,137,230,31,66,.1,(s,d)=>pick([0x5d5444,0x574f40,0x655a47,0x5f5a43],s,d),7)
  fence(t,[P(137,34),P(214,34)],{type:'mesh',h:2,color:0x46564c,post:3})
  for(const [s,d,h,r] of wood)fir(t,P(s,d),h,r,[0x39423a,0x414639,0x333a35][(s*3|0)%3])
  willow(t,P(149.5,38.5),11.5,4.2,0x8e8146)
  for(const [s,d] of [[155,20.5],[175,20.5],[192,20]])shrub(t,P(s,d),2.6,1.8,0x6f5a50)
  for(const o of [[154,19.5],[181,32.3]])if(!t.detail){box(t,P(...o),N,.08,.08,0,1.2,0xa9aba9);walls(t,P(...o),N,.8,1.1,1.6,0xe3e4e1)}
  // Notice board seen at 144 s.
  if(!t.detail){box(t,P(171,32.5),A,1.5,.14,.7,2.2,0xdcdbd5);box(t,P(171,32.5),A,1.7,.3,2.2,2.35,0x8f8b83)}
 }),
 near(196,10,t=>{ // crossing sign, rusty square warning sign from behind, 146-149 s
  crossing(t,190,9)
  if(!t.detail){const o=P(206.5,10.7),y=t.ground(...o),w=wall(t,P(206.5,10.25),P(206.5,11.15),y);tube(t,[o[0],y,o[1]],[o[0],y+2.3,o[1]],.07,0xd1cfc8,6);w.face(0,.9,2,2.9,.09,0x6e5140);t.tri(w.pt(.1,2.12,.1),w.pt(.8,2.12,.1),w.pt(.45,2.75,.1),0x9c7552,1,1);t.tri(w.pt(.24,2.2,.11),w.pt(.66,2.2,.11),w.pt(.45,2.58,.11),0x6a5647,1,1)}
  verge(t,[P(153,6.4),P(212,6.4)],{w:1.8,h:.4,color:0x8a8159,green:.4,step:.25})
  verge(t,[P(154,9),P(212,9)],{w:6,h:.3,color:0x8a8159,green:.45,step:.4})
 }),
 // Second lane, KARPATY billboard, thickets and lawn of the north-west wing, 149-154 s.
 near(240,20,t=>{
  sheet(t,212.5,225.5,4.4,s=>line([[212.5,5.3],[216,10],[217,24],[221.3,24],[222,11],[225.5,5.3]],s),.2,0x7c7d80,2,.51)
  for(const [l,r] of [[222,282]])sheet(t,l,r,21.1,43,.12,(s,d)=>d>34?pick(lush,s,d):soft(pick(grass,s,d),pick(leaf,s,d),.5),3.6)
  sheet(t,222,282,18.9,21.1,.19,0x8b8982,3,.51)
  const o=P(228,17),y=t.ground(...o),w=wall(t,P(228,15.95),P(228,18.05),y),b=wall(t,P(228.35,18.05),P(228.35,15.95),y)
  if(!t.detail){
   tube(t,[o[0],y,o[1]],[o[0],y+2.5,o[1]],.13,0x5577b8,8);box(on(t,y),P(228.18,17),N,2.2,.3,2.4,6.7,0xaeb2b5)
   for(const q of [w,b]){const c=[0x35527c,0x4b6e9c,0x86a5c0,0x5d8a4a,0x38682f];[[5.5,6.6],[4.6,5.5],[3.9,4.6],[3.3,3.9],[2.5,3.3]].forEach(([l,h],i)=>q.face(.08,2.02,l,h,.06,c[i]))
    text(t,q,'KARPATY',.25,1.85,6.1,6.35,.08,0xf2f4f5,.2,.8)
    // White and dark machine over the field, pale code square.
    t.tri(q.pt(.5,3.5,.08),q.pt(1,3.5,.08),q.pt(.8,4.5,.08),0x2b302e);t.tri(q.pt(.75,3.5,.085),q.pt(1.5,3.5,.085),q.pt(1,4.4,.085),0xe9ebe9);t.tri(q.pt(1.3,3.5,.08),q.pt(1.75,3.5,.08),q.pt(1.35,4.2,.08),0x2b302e);q.face(.2,.62,2.65,3.07,.08,0xe1e4e2)}
  }
  for(const [s,d,h] of thujas)thuja(t,P(s,d),h,2+.03*h,0x3d4b3a)
  for(const [s,d,h,r] of [[229.5,14.5,3.2,2.2],[231,19.5,3.6,2.4],[238,22.8,4.6,3],[248.5,29.5,2.6,2]])shrub(t,P(s,d),h,r,0x75594f)
  for(const [s,d] of [[247,33],[249.5,34.5],[264,37]])juniper(t,P(s,d),2.4,1.9,0x3b4636)
  hedge(t,[P(228,39),P(262,39)],{h:.7,w:1,color:0x5d5246})
  crossing(t,264,9);verge(t,[P(226,6.4),P(280,6.4)],{w:1.8,h:.36,color:0x8a8159,green:.35,step:.25});verge(t,[P(226,9),P(280,9)],{w:6,h:.26,color:0x8a8159,green:.3,step:.4})
 }),
 // Forecourt of the works: worn lay-by with drain, paving, spruce beds, 155-161 s.
 near(302,24,t=>{
  sheet(t,280,327,4.4,s=>line([[280,5.3],[284.5,13.8],[321,13.8],[327,5.3]],s),.2,(s,d)=>noise(s*.6,d)>.78?0x6c6e71:0x7b7c7f,2.8,.51)
  kerb(t,[[284,14],[321.5,14]],.3,.22,0x9f9b91)
  sheet(t,284,321.5,14.1,15.3,.26,(s,d)=>noise(s*2,1)>.45?0x8b8980:pick(grass,s,d),1.6)
  sheet(t,279,325,15.3,20.5,.25,(s,d)=>noise(s*.5,d)>.5?0x8f8e8b:0x878683,3,.51)
  sheet(t,282,318,20.5,43,.25,(s,d)=>noise(s*.5,d)>.5?0x939290:0x8b8a87,3.4,.51)
  if(!t.detail)for(let s=293;s<306;s+=.5)box(t,P(s,13.4),N,.55,.16,.1,.215,0x3c3b39) // drain grate at the kerb
  for(const s of [291,302.5,313.5])bed(t,s,23);bed(t,281,26.5,2)
  for(const [s,d,h] of spruces)spruce(t,P(s,d),h,h*.185,0x485346,2.9+.8*noise(s,d))
  // Clipped bare beds in front of the columns and rounded gold-green junipers.
  hedge(t,[P(302,31.5),P(293.5,31.5)],{h:.6,w:1.5,color:0x5d4a42});hedge(t,[P(317,31.5),P(308,31.5)],{h:.65,w:1.4,color:0x5d4a42});hedge(t,[P(290,30),P(282.5,27.5)],{h:.7,w:1.6,color:0x5d4a42})
  for(const [s,d,h] of [[311,28.6,1.6],[313.8,29.4,1.9],[316,29,2.1],[318.6,28.4,2],[281.8,30.5,1.8],[279.5,29.8,2],[277.6,31,2.1]])juniper(t,P(s,d),h,1.25)
  thuja(t,P(315,33.5),4.6,.9,0x46573c)
  if(!t.detail){ // blue post with a white plate; white arrow board
   const o=P(279,10.5),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+3,o[1]],.055,0x4b68ad,6);box(t,o,N,.75,.06,2.95,3.45,0xdddedb)
   const e=P(280.3,24.6),w=wall(t,P(280.8,24.6),P(279.6,24.6),t.ground(...e));box(t,e,A,.08,.08,0,1.3,0xd9dad6);w.face(.2,1.2,1.15,1.55,.08,0xe9eae7);t.tri(w.pt(.2,1.1,.08),w.pt(.2,1.6,.08),w.pt(-.1,1.35,.08),0xe9eae7)}
  sheet(t,318,370,21.1,43,.12,(s,d)=>pick(d>34?lush:grass,s,d),4)
 }),
 // South-east verge: footpath, muddy turn-off, puddles along the edge, 163-172 s.
 near(395,15,t=>{
  sheet(t,325,462,18.9,21.1,.19,0x86837b,3.5,.51);sheet(t,370,457,21.1,40,.1,(s,d)=>pick([0x867d5b,0x8d8462,0x7b7553,0x837857],s,d),4.5)
  fan(t,[[371,5],[381,5],[378.4,12],[377.6,18.9],[374.6,18.9],[374,11]],.245,0x6a5f52)
  for(const [s,d,a,b] of [[352,5,2.6,.4],[366,5.3,3,.45],[389,5.2,3.4,.4],[405,5.3,3.8,.6],[412,5.1,2.2,.4],[428,5.2,3,.4]])
   if(!t.detail)for(let i=0;i<8;i++){const e=k=>at(t,s+a*cos(k*PI/4)*(.8+.3*noise(k%8,s)),d-.5+b*.7*sin(k*PI/4),.215);t.tri(e(i),e(i+1),at(t,s,d-.5,.215),0x787e83,1,1)}
  verge(t,[P(383,6.4),P(458,6.4)],{w:1.8,h:.4,color:0x8d8259,green:.35,step:.25})
  verge(t,[P(328,8.5),P(370,8.5)],{w:5,h:.35,color:0x8a8159,green:.35,step:.7});verge(t,[P(382,8.5),P(458,8.5)],{w:7,h:.32,color:0x8d8259,green:.3,step:.35})
 }),
 // Left side: brown scrub down to the junction, 138-142 and 163-166 s.
 ...[[14,120],[120,230],[230,330]].map(([a,b])=>near((a+b)/2,-11,t=>{
  sheet(t,a,b,-7.5,-3.4,.19,(s,d)=>pick(d<-5?grass:mud,s,d),3);sheet(t,a,b,-16,-7.5,.13,leaf,4)
  scrub(t,a,min(b,302),s=>-10.5-1.5*noise(s*.2,1),4,3.4);scrub(t,a,min(b,302),-16,5.5,4);if(b>310)scrub(t,311,b,s=>-11-1.5*noise(s*.2,1),3.2)
 })),
 // Gravel shoulder, reeds and birch before the filling station, 163-167 s.
 near(362,-10,t=>{
  sheet(t,330,401,s=>line([[330,-5],[340,-10.5],[390,-11],[401,-9.5]],s),-3.2,.19,gravel,3)
  sheet(t,330,392,-19,s=>line([[330,-5],[340,-10.5],[392,-11]],s),.13,leaf,4)
  scrub(t,330,392,-14,2.7);scrub(t,330,392,-31,6.5,3.5)
  verge(t,[P(344,-11.5),P(392,-12)],{w:1.8,h:1.5,color:0x9c8a66,green:0,step:.4})
  birch(t,P(384,-18),17,3.4)
 }),
 near(420,-20,okko),
 near(430,-10,pylon)
]}
function crossing(t,s,d){
 if(t.detail)return
 const o=P(s,d),y=t.ground(...o),w=wall(t,P(s,d-.42),P(s,d+.42),y);tube(t,[o[0],y,o[1]],[o[0],y+2.9,o[1]],.04,0xc9cbca,6)
 for(const q of [w,wall(t,P(s+.1,d+.42),P(s+.1,d-.42),y)]){q.face(0,.84,2.15,2.99,.05,0xe8eaec);q.face(.04,.8,2.19,2.95,.06,0x2b56a6);t.tri(q.pt(.12,2.28,.07),q.pt(.72,2.28,.07),q.pt(.42,2.86,.07),0xf1f2f2)
  // Walking figure of the standard sign.
  t.quad(q.pt(.38,2.48,.08),q.pt(.46,2.48,.08),q.pt(.47,2.66,.08),q.pt(.4,2.66,.08),0x23262b,1,1);t.tri(q.pt(.38,2.5,.08),q.pt(.43,2.5,.08),q.pt(.3,2.31,.08),0x23262b);t.tri(q.pt(.42,2.5,.08),q.pt(.47,2.5,.08),q.pt(.55,2.31,.08),0x23262b);q.face(.4,.46,2.68,2.74,.08,0x23262b)}
}
// Filling station, 163-170 s: canopy s 417-424, d -17..-31 over two pump islands, dark shop behind.
function okko(t){
 const g=0x7dbb3f,Y=t.ground(...P(420,-20)),u=on(t,Y)
 sheet(t,398,450,-31.5,-18,.17,0x75777a,4,.51);sheet(t,392,402,-22,s=>s<396?-11:-17,.18,0x75777a,3,.51)
 // Bright lawn island between the road and the pumps.
 sheet(t,397.5,446,s=>line([[397.5,-9.5],[403,-17],[440,-17.5],[446,-9]],s),s=>line([[397.5,-9],[401,-6],[442,-5.5],[446,-8.5]],s),.24,[0x66793f,0x6c7f43,0x617440,0x6e7f48],2.6)
 const C=P(420.5,-24)
 for(const s of [405.6,429])pole(t,P(s,-12.5),{h:8.2,color:0xa9acad,arm:[-A[0],-A[1]]})
 pole(t,P(447,-26),{h:8,color:0xa9acad,arm:M})
 if(!t.detail){
  // Shop: dark box with a light portal.
  box(u,P(411.3,-37.2),A,16,8,-.6,4.1,0x3f4247,0x4b4d50);box(u,P(411.3,-33.05),A,16.3,.3,3.6,4.3,0x33363a)
  const F=wall(t,P(403.3,-33),P(419.3,-33),Y);F.face(3,13,.15,2.9,.25,0x5b676c);F.slab(7.3,10,.1,3.3,.1,.5,0xe3e5e2);F.face(7.7,9.6,.1,2.7,.55,0x45525a);F.face(12,14.8,2.9,3.6,.35,g)
  const E=wall(t,P(403.3,-41.2),P(403.3,-33.2),Y);E.slab(4.5,5.8,0,2.3,0,.6,0xdfe2df);E.face(4.6,5.7,1.5,2.2,.65,g)
  // Canopy.
  box(u,C,N,14.2,7,4.2,5,0xe9ebe8,0xb9bbb8)
  for(const d of [-20.5,-27.5]){
   box(u,P(420.5,d),A,6.2,1.1,0,.2,0xc9c9c4)
   for(const s of [418.6,422.4])box(u,P(s,d),A,.45,.45,0,4.2,0xe4e6e3)
   box(u,P(420.5,d),A,1,.6,.2,2.1,0x3f4448);box(u,P(420.5,d),A,1.02,.62,1.5,2.1,g)
  }
  box(u,P(421.5,-29.6),A,3.4,1.6,0,3.4,0xe3e5e2)
  // Green fascias with the name towards both directions of travel, slanted green ends.
  for(const [a,b] of [[P(417,-31.1),P(417,-16.9)],[P(424,-16.9),P(424,-31.1)]]){const w=wall(t,a,b,Y)
   w.face(0,w.L,4.15,5.05,.03,0xeff0ed);w.face(0,w.L,4.15,4.3,.05,g)
   const l=w.L*.37,r=w.L*.63
   t.quad(w.pt(l-.5,4.15,.06),w.pt(w.L,4.15,.06),w.pt(w.L,4.75,.06),w.pt(l,5.05,.06),g,1,1);t.quad(w.pt(r+.4,4.55,.07),w.pt(w.L,4.35,.07),w.pt(w.L,5.05,.07),w.pt(r+.2,5.05,.07),0xeff0ed,1,1)
   text(t,w,'OKKO',l+.15,r+.05,4.32,4.9,.1,0xffffff,.28,.82)}
  for(const [a,b] of [[P(417,-17),P(424,-17)],[P(424,-31),P(417,-31)]]){const w=wall(t,b,a,Y);w.face(0,7,4.1,5.08,.1,g);w.face(0,7,4.9,5.1,.13,0xeff0ed)}
  // No-entry sign and white board with a green arrow, 168-169 s.
  const o=P(399.6,-9),y=t.ground(...o),w=wall(t,P(399.6,-9.4),P(399.6,-8.6),y)
  tube(t,[o[0],y,o[1]],[o[0],y+2.3,o[1]],.04,0xb5b7b6,5);for(let i=0;i<14;i++){const e=k=>w.pt(.4+.4*cos(k*PI/7),2.1+.4*sin(k*PI/7),.05);t.tri(w.pt(.4,2.1,.05),e(i),e(i+1),0xb93433,1,1)};w.face(.13,.67,2.03,2.18,.07,0xf3f1ee)
  for(const [s,d] of [[401.4,-8.6],[446,-10.4]]){const Q=t.ground(...P(s,d)),v=wall(t,P(s-.16,d-.6),P(s-.16,d+.6),Q);box(t,P(s,d),N,1.2,.3,0,2.2,0xe5e7e3)
   const e=(x,h)=>v.pt(x,h,.05);t.quad(e(.3,1.95),e(.55,1.95),e(.95,1.3),e(.7,1.3),g,1,1);t.quad(e(.7,1.3),e(.95,1.3),e(.55,.65),e(.3,.65),g,1,1)}
 }
  // Bare belt of trees closing the view behind the station.
 scrub(t,392,470,-46,7.5,4);scrub(t,432,462,-31,4,2.5)
 for(const [s,d] of [[400,-26],[401,-30]])shrub(t,P(s,d),2.6,1.7,0x655649)
}
// Price pylon, 164-170 s. The green digits were not readable and stay as lit bars.
function pylon(t){
 const s=430,d=-10.4,Y=t.ground(...P(s,d)),u=on(t,Y);if(t.detail)return
 box(u,P(s,d),N,2.3,.55,-.3,8.5,0xe7e9e6);box(u,P(s,d),N,2.5,.7,8.35,8.55,0xdfe1de)
 for(const w of [wall(t,P(s-.28,d-1.15),P(s-.28,d+1.15),Y),wall(t,P(s+.28,d+1.15),P(s+.28,d-1.15),Y)]){
  w.face(.14,2.16,5.9,8.2,.02,0x5f9c38);text(t,w,'OKKO',.35,1.95,6.02,6.45,.04,0xf5f7f3,.2,.78)
  // Winged lion emblem reduced to its silhouette.
  const e=(x,h)=>w.pt(x,h,.04),c=0xf5f7f3
  t.tri(e(.75,6.6),e(1,6.6),e(1.05,7.3),c);t.tri(e(1.35,6.6),e(1.6,6.6),e(1.3,7.25),c);t.quad(e(.95,7),e(1.45,6.95),e(1.5,7.35),e(1,7.55),c,1,1);t.tri(e(.95,7.4),e(1.2,7.5),e(.8,7.95),c);t.tri(e(1.2,7.3),e(1.75,7.2),e(1.7,8.05),c);t.tri(e(1.2,7.3),e(1.5,7.3),e(1.35,7.95),c)
  w.face(.14,2.16,2.45,5.75,.02,0x23282b)
  for(let i=0;i<5;i++){const h=5.15-i*.62;w.face(1.15,2.05,h,h+.48,.04,0x6dff86,1.25);w.face(.28,.9,h+.16,h+.28,.04,0xc9cfcc)}
  w.face(.14,2.16,.35,2.35,.02,0x1f3a56);w.face(.3,1.9,1.9,2.05,.04,0x58a7c8);text(t,w,'32',.85,2,.6,1.65,.04,0x8fd0e6,.2,.8)
 }
}
