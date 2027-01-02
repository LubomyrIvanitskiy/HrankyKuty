// Fourth drive, 250-312 s: the ring road from (-1027,-692) north-east to (-757,-379).
// Seconds used: 260-269 (church fence, steps, spruces), 270-276 (stepped five-storey block),
// 276-284 (nine-storey tower, two-storey shop, lay-by with the bus shelter), 285-291 (long
// block, lamp posts, fruit trees), 287-304 (fences on the field side, stone and board fence).
// Landmarks of the film (church, side road, shop corner, house behind the board fence) were
// matched to the mapped outlines; props stand within about 3 m.
// Estimated: storey heights, garden depths, tree positions, every elevation facing the yards
// (plain continuation of the same series). The shed beside the church and the houses on
// the field side belong to the village layer and are not drawn here.
import {own,span,box,tube,tree,birch,shrub as bush,spruce,thuja,hedge,fence,pole,wires,sign,verge as weeds,grassTuft,shade} from '../props.js?v=sv25'
import {rnd,lay,blot,puddle} from './s07.js?v=sv25'
const {max,min,hypot,cos,sin,PI,sqrt,round,floor}=Math
// ---------- street frame ----------
// s metres along the centre line from the side road by the church, d metres to the left (north-west).
const C=[[-1027,-692],[-942,-646],[-907,-624],[-876,-600],[-862,-584],[-844,-561],[-834,-545],[-818,-515],[-757,-379]]
const segs=C.slice(1).map(([x,z],i)=>{const [a,b]=C[i],l=hypot(x-a,z-b);return {a,b,l,u:(x-a)/l,v:(z-b)/l}})
const turn=C.map((_,i)=>{const p=segs[max(0,i-1)],q=segs[min(segs.length-1,i)],l=hypot(p.u+q.u,p.v+q.v);return [(p.u+q.u)/l,(p.v+q.v)/l]})
function locate(s){let i=0;while(i<segs.length-1&&s>segs[i].l)s-=segs[i++].l;return [segs[i],s,i]}
const dir=s=>{const [g,q,i]=locate(s),k=max(0,min(1,q/g.l)),a=turn[i],b=turn[i+1],x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,l=hypot(x,z);return [x/l,z/l]}
const F=(s,d=0)=>{const [g,q]=locate(s),[u,v]=dir(s);return [g.a+g.u*q-v*d,g.b+g.v*q+u*d]}
const on=(t,y)=>({...t,ground:()=>y})
const near=(s,d,draw)=>({at:F(s,d),draw})
// Mouths of side streets: middle, half width, corner radius.
const gapsL=[{c:64.5,w:2.2,R:4},{c:178,w:3.1,R:5},{c:231,w:2.6,R:3}],gapsR=[{c:1,w:3,R:4},{c:98,w:3,R:5},{c:350.8,w:3.2,R:1.2}]
const E=3.5,LAY=[196,201,222,229]
const mouth=(g,d)=>{const q=max(0,E+g.R-d),o=g.R-sqrt(max(0,g.R**2-q*q));return [g.c-g.w-o,g.c+g.w+o]}
// The left edge starts where the kerb of the earlier section ends and eases out to its own line.
const START=30.5,edgeL=s=>E-1.13*max(0,min(1,(44-s)/(44-START)))
// Edge of the right carriageway: it widens into the bus lay-by, 277-280 s.
const edgeR=s=>E+3.3*max(0,min(1,(s-LAY[0])/(LAY[1]-LAY[0]),(LAY[3]-s)/(LAY[3]-LAY[2])))
const turf=[0x6f7549,0x747a4f,0x696f46,0x79794f],straw=[0x7b7c55,0x777952,0x7f7e58,0x757650],soil=[0x5b5142,0x635848,0x564c3e,0x62593f],leaf=[0x6a6d47,0x6f714a,0x666a45,0x71714b]
function strip(t,side,s0,s1,W,pal,hi=.33,lo=.12){
 if(t.detail)return
 const gaps=(side>0?gapsL:gapsR).filter(g=>g.c+12>s0&&g.c-12<s1),rows=[0,1.2,3,5.4,8.5,12,16].filter(r=>r<W-E-.4);rows.push(W-E)
 const edge=side>0?edgeL:edgeR
 const v=(s,r)=>{const d=edge(s)+.15+r*(W-edge(s))/(W-E),q=F(s,side*d);return [q[0],t.ground(...q)+hi+(lo-hi)*min(1,r/6),q[1]]}
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j],cut=[[s0,s0],...gaps.flatMap(g=>{const p=mouth(g,E+a),q=mouth(g,E+b);return [[p[0],q[0]],[p[1],q[1]]]}),[s1,s1]]
  for(let i=0;i<cut.length;i+=2){
   const [l,L]=cut[i],[r,Q]=cut[i+1];if(r<=l&&Q<=L)continue
   const n=max(1,round((r-l)/3)),c=(x,y,k)=>max(s0,min(s1,x+(y-x)*k/n))
   for(let k=0;k<n;k++){const p=pal(c(l,r,k),E+a);t.quad(v(c(l,r,k),a),v(c(l,r,k+1),a),v(c(L,Q,k+1),b),v(c(L,Q,k),b),p[floor(rnd(k+l,j)*3.99)],2.25,.93+.14*rnd(k+l,a+side))}
  }
 }
}
// Asphalt of a side street mouth between its rounded kerbs.
function apron(t,side,g,to=3){
 if(t.detail)return
 const ds=[E-.05,E+g.R*.12,E+g.R*.3,E+g.R*.6,E+g.R,E+g.R+to],v=(s,d)=>{const o=F(s,side*d);return [o[0],t.ground(...o)+(d>E+g.R?.27:.288),o[1]]}
 for(let j=1;j<ds.length;j++){const [a,b]=mouth(g,ds[j-1]),[c,d]=mouth(g,ds[j]),n=max(1,round((b-a)/3));for(let i=0;i<n;i++)t.quad(v(a+(b-a)*i/n,ds[j-1]),v(a+(b-a)*(i+1)/n,ds[j-1]),v(c+(d-c)*(i+1)/n,ds[j]),v(c+(d-c)*i/n,ds[j]),0x706e6a,.51,.98)}
}
// Grey concrete kerbstones along points [s,d] of the street frame; on: side of the stone away from the road.
function kerb(t,pts,side,h=.4){
 if(t.detail)return
 for(let q=1;q<pts.length;q++){
  const [a,b]=pts[q-1],[c,d]=pts[q],L=hypot(c-a,d-b),n=max(1,round(L/2.4));if(L<.05)continue
  const nx=(d-b)/L*-.19*side,nz=(c-a)/L*.19*side
  for(let k=0;k<n;k++){
   const e=m=>[a+(c-a)*m/n,b+(d-b)*m/n],p=e(k+.01),r=e(k+.99),col=rnd(p[0],3)>.5?0x8d897e:0x7d7a70,H=h+.04*(rnd(p[0],1)-.5)
   const g=([x,z],y,i=0)=>{const o=F(x+nx*i,z+nz*i);return [o[0],t.ground(...o)+y,o[1]]}
   t.quad(g(p,0),g(r,0),g(r,H),g(p,H),col,1,.8);t.quad(g(p,H),g(r,H),g(r,H,1),g(p,H,1),col,1,1)
  }
 }
}
function kerbs(t,side,s0,s1){
 const gaps=(side>0?gapsL:gapsR).filter(g=>g.c>s0-9&&g.c<s1+9),ds=g=>[0,.1,.28,.52,.78,1].map(q=>E+g.R*q),edge=side>0?edgeL:edgeR
 const bends=side>0?[44]:LAY
 const run=(pts)=>{const o=[];for(let i=0;i<pts.length;i++){if(i&&pts[i][0]-pts[i-1][0]>6)for(const b of bends)if(b>pts[i-1][0]&&b<pts[i][0])o.push([b,side*edge(b)]);o.push(pts[i])}return kerb(t,o,side)}
 let a=s0<0?[]:[[s0,side*edge(s0)]]
 for(const g of gaps){if(a.length&&a.at(-1)[0]<mouth(g,E)[0])run([...a,...ds(g).map(d=>[mouth(g,d)[0],side*d])]);a=ds(g).map(d=>[mouth(g,d)[1],side*d]).reverse()}
 run([...a,[s1,side*edge(s1)]])
}
// ---------- buildings ----------
const brick=0xaca799,brickDim=0x989386,white=0xdcdad3,glassy=[0x4b565c,0x5d696e,0x414c52,0x6d7677]
// Elevation frame: a and b are the left and right corner seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],k=.86+.1*Math.abs(u[0])
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,H,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,H,d),pt(l,H,d),c,1,z*k)
 const slab=(l,r,h,H,d,D,c)=>{face(l,r,h,H,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,H,D),pt(s,H,d),c,1,.76*k)
  t.quad(pt(l,H,d),pt(r,H,d),pt(r,H,D),pt(l,H,D),c,1,k);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.55)}
 return {L,u,n,pt,face,slab,a,b}
}
// Window with frame and sill. n panes.
function win(t,w,c,half,h,H,{n=3,d=0,seed=c,frame}={}){
 const g=glassy[floor(rnd(seed,h)*3.99)],f=frame??(rnd(seed,h+3)>.14?0xe6e4dd:0x5d4c40)
 if(t.lite){if(!t.detail){w.face(c-half-.07,c+half+.07,h-.07,H+.07,d+.03,f);for(const s of [-1,1])w.face(c+(s<0?-half:.04),c+(s<0?-.04:half),h,H,d+.06,g)}return}
 if(!t.detail){w.face(c-half,c+half,h,H,d+.05,g);return}
 for(let i=0;i<=n;i++){const x=c-half+2*half*i/n;w.face(x-.045,x+.045,h,H,d+.07,f)}
 w.face(c-half,c+half,H-.08,H+.02,d+.07,f);w.face(c-half,c+half,h-.02,h+.08,d+.07,f);w.face(c-half-.08,c+half+.08,h-.12,h-.03,d+.09,0xbdb9ae)
}
// Glazed or open balcony. kind: 'G' glazed, 'B' open; panel and back give the colours.
function balcony(t,w,l,r,h,{kind='G',panel=white,back=0xc3beb0,frame=white,D=1.15,roof=false,ends=true}={}){
 const P=h+1,T=h+2.5,dim=t.detail
 if(!dim){
  w.slab(l,r,h-.14,h+.02,0,D,0x858075);w.slab(l+.02,r-.02,h+.02,P,D-.1,D-.02,panel);for(const s of [l+.02,r-.02])t.quad(w.pt(s,h,0),w.pt(s,h,D-.02),w.pt(s,P,D-.02),w.pt(s,P,0),panel,1,.72)
  if(kind==='G'){w.face(l+.03,r-.03,P,T,D-.05,glassy[floor(rnd(l,h)*3.99)]);for(const s of [l+.03,r-.03])t.quad(w.pt(s,P,0),w.pt(s,P,D-.05),w.pt(s,T,D-.05),w.pt(s,T,0),0x56646a,1,.8);w.slab(l-.03,r+.03,T,T+.14,0,D,panel===white?white:0x9b968a)}
  else{w.face(l+.05,r-.05,h,T+.2,.03,back);w.face((l+r)/2-.75,(l+r)/2-.05,h+.1,h+2.15,.06,0x3f484c);w.face((l+r)/2+.05,(l+r)/2+.75,h+.85,h+2.15,.06,0x4a555a)}
  if(t.lite&&kind==='G')for(let i=1;i<3;i++){const x=l+.05+(r-l-.1)*i/3;w.face(x-.04,x+.04,P,T,D-.02,frame)}
  if(roof)w.slab(l-.15,r+.15,h+2.66,h+2.78,0,D+.25,0x3f3d3b)
  return
 }
 if(t.lite)return
 if(kind==='G'){const n=max(2,round((r-l)/.72));for(let i=0;i<=n;i++){const x=l+.05+(r-l-.1)*i/n;w.face(x-.04,x+.04,P,T,D-.03,frame)}
  for(const H of [P+.04,T-.45,T-.04])w.face(l,r,H-.035,H+.035,D-.03,frame)}
 else{
  // Cast diamonds on the concrete panel and the rail above it, 271 s.
  const n=max(2,round((r-l)/.8)),q=(r-l)/n;for(let i=0;i<n;i++){const c=l+q*(i+.5),m=h+.52;for(const [e,col] of [[.32,0x5f5b52],[.18,panel]])t.quad(w.pt(c-e,m,D-.01+(e<.3?.01:0)),w.pt(c,m-e,D-.01+(e<.3?.01:0)),w.pt(c+e,m,D-.01+(e<.3?.01:0)),w.pt(c,m+e,D-.01+(e<.3?.01:0)),col,1,.95)}
  w.face(l,r,P+.18,P+.23,D-.04,0x55524c);for(const s of [.02,.98])w.face(l+(r-l)*s-.02,l+(r-l)*s+.02,P,P+.23,D-.04,0x55524c)
 }
}
// Loggia closed flush with the wall: panel below, glazing above.
function loggia(t,w,l,r,h,{panel=brick,frame=white}={}){
 if(!t.detail){w.face(l,r,h+.02,h+1,.05,panel);w.face(l,r,h+1,h+2.4,.05,glassy[floor(rnd(l,h)*3.99)]);w.face(l,r,h-.12,h+.02,.06,0x8e897d);if(t.lite)for(let i=1;i<3;i++){const x=l+(r-l)*i/3;w.face(x-.045,x+.045,h+1,h+2.4,.07,frame)}return}
 if(t.lite)return
 const n=max(2,round((r-l)/.72));for(let i=0;i<=n;i++){const x=l+(r-l)*i/n;w.face(x-.045,x+.045,h+1,h+2.4,.08,frame)}
 for(const H of [h+1,h+1.95,h+2.4])w.face(l,r,H-.04,H+.04,.08,frame)
}
const dish=(t,w,s,h,rust=false,r=.42)=>{if(t.detail)return;const q=i=>w.pt(s+r*cos(i*PI/4),h+r*sin(i*PI/4),.55+.16*cos(i*PI/4)),c=w.pt(s,h,.42);for(let i=0;i<8;i++)t.tri(c,q(i),q(i+1),rust?0x6b4231:0xcfcdc6,1,.95);tube(t,w.pt(s,h-.3,0),c,.025,0x55524e,4)}
const cooler=(t,w,s,h)=>{if(!t.detail)w.slab(s-.42,s+.42,h,h+.6,0,.36,0xd4d2ca);else{w.face(s-.28,s+.16,h+.07,h+.53,.37,0xa9a8a2);w.face(s-.13,s+.02,h+.2,h+.4,.38,0x767672)}}
// Shell of a brick block: walls, plinth, attic, flat roof, courses. Returns the floor level.
function shell(p,t,{H,plinth=1.1,c=brick,base=0x8b8579,roof=0x6b6861}){
 const gs=p.map(q=>t.ground(...q)),top=max(...gs),y=top-min(1.5,.45*(top-min(...gs))),low=min(...gs)-y-1,ws=p.map((a,i)=>wall(t,p[(i+1)%p.length],a,y))
 for(const w of ws){if(w.L<.3)continue
  if(!t.detail){w.face(0,w.L,low,H,0,c);w.face(0,w.L,low,plinth,.03,base);w.slab(-.08,w.L+.08,H-.02,H+.1,-.3,.12,0x4f4c47)}
  else if(w.L>2.5)for(let h=plinth+.45;h<H;h+=t.lite?2.8:.56)w.face(.03,w.L-.03,h-.012,h+.012,.012,brickDim)
 }
 if(!t.detail)t.fill(p,(a,b,d)=>t.tri([a[0],y+H-.25,a[1]],[b[0],y+H-.25,b[1]],[d[0],y+H-.25,d[1]],roof,2))
 return {y,ws,low}
}
// Three dark vents in the attic, or a ribbed panel over the loggias.
const vents=(t,w,s,h)=>{if(!t.detail)for(const k of [-.5,0,.5])w.face(s+k-.07,s+k+.07,h,h+.55,.02,0x34322f)}
const ribs=(t,w,l,r,h,H)=>{if(t.detail&&!t.lite)for(let s=l;s<=r+.01;s+=.42)w.face(s-.035,s+.035,h,H,.03,0x858073)}
const seam=(t,w,s,h,H)=>{if(t.detail)w.face(s-.04,s+.04,h,H,.02,0x7f7a6e)}
// Elevation from a list of columns [kind, middle, width]: w window, n narrow, L loggia, B balcony, s stairs, d door.
function dress(t,w,cols,{floors,plinth,storey,H,seed=0,open=.3,tint=[white,0xc8c4b8,0xb6b1a3]}){
 const top=plinth+floors*storey
 for(const [k,c,W] of cols){
  if(k==='L')ribs(t,w,c-W/2,c+W/2,top+.35,H-.25);else if(k==='w'||k==='B')vents(t,w,c,top+.55)
  for(let f=0;f<floors;f++){
   const h=plinth+f*storey,r=rnd(c*1.7+seed,f*3.1)
   if(k==='w'||k==='n')win(t,w,c,W/2,h+.85,h+2.3,{n:k==='n'?1:W>1.6?3:2,seed:c+seed})
   else if(k==='L')loggia(t,w,c-W/2,c+W/2,h,{panel:r>.72?0xc9c7bf:r>.6?0xb9b5a8:brick,frame:r<.12?0x54504a:white})
   else if(k==='B')balcony(t,w,c-W/2,c+W/2,h,{kind:r<open&&f?'B':'G',panel:r<open?0x8f8b7f:tint[floor(r*97)%tint.length],frame:r>.85?0x4b4a47:white,roof:f===floors-1})
   else if(k==='s'){if(f)win(t,w,c,W/2,h-.6,h+.7,{n:2,seed:c});else if(!t.detail){w.face(c-.7,c+.7,.05,2.2,.06,0x4b4741);w.slab(c-1.2,c+1.2,2.4,2.55,0,1.3,0x8a867b)}}
  }
 }
}
// Yard side and other blocks of the same series.
function rhythm(L){
 if(L<2.6)return []
 if(L<8)return [['w',L/2,1.5]]
 if(L<15.5)return [['w',L*.3,1.5],['w',L*.72,1.5]]
 const n=max(1,round(L/20)),q=L/n,o=[];for(let i=0;i<n;i++)o.push(['w',q*(i+.07),1.5],['L',q*(i+.24),2.5],['L',q*(i+.37),2.5],['s',q*(i+.5),1.3],['B',q*(i+.64),3],['w',q*(i+.87),1.5]);return o
}
// Blocks seen only past the corner of others get a simpler close view.
const plain=(at,o={})=>({at,draw(p,t){if(t.detail)return;t={...t,lite:true};const k={floors:5,storey:2.8,plinth:1.1,H:17.4,...o},{ws}=shell(p,t,k);ws.forEach((w,i)=>dress(t,w,rhythm(w.L),{...k,seed:i*7}))}})
// The cream church above the road, 261-268 s: stepped gable towards the side road, tall arched windows in
// groups of three, a corner pier with a cross, dark hipped roof. Heights and the far sides are estimates.
function church(p,t){
 const cream=0xd6cba9,edge=0xe3dbc2,base=0x8f8b82,roof=0x54504c,gs=p.map(q=>t.ground(...q)),y=max(...gs)+.1,low=min(...gs)-y-1,H=6.2,R=2.3
 const ws=p.map((a,i)=>wall(t,p[(i+1)%p.length],a,y)),by=(u,v)=>ws.reduce((a,b)=>b.n[0]*u+b.n[1]*v>a.n[0]*u+a.n[1]*v?b:a)
 const front=by(-.855,-.518),road=by(-.518,.855),back=by(.855,.518),yard=by(.518,-.855)
 // Opening with a round head.
 const arch=(w,c,half,h,K,d,col)=>{w.face(c-half,c+half,h,K,d,col);const q=i=>w.pt(c-half*cos(i*PI/8),K+half*sin(i*PI/8),d),m=w.pt(c,K,d);for(let i=0;i<8;i++)t.tri(m,q(i),q(i+1),col,1,.95)}
 const window=(w,c,half,h,K)=>{if(!t.detail){arch(w,c,half+.14,h-.1,K,.05,edge);arch(w,c,half,h,K,.08,0x5b4a40);return}
  for(const s of [-1,1])arch(w,c+s*half*.47,half*.36,h+.12,K-.05,.1,0x4c565b);w.face(c-half*.9,c+half*.9,(h+K)/2-.04,(h+K)/2+.04,.11,0x5b4a40)}
 const cross=(w,c,h,d,k,col)=>{w.slab(c-.07*k,c+.07*k,h,h+1.5*k,d,d+.09,col);w.slab(c-.42*k,c+.42*k,h+.95*k,h+1.09*k,d,d+.09,col)}
 for(const w of [road,yard]){
  if(!t.detail){w.face(0,w.L,low,H,0,cream);w.face(0,w.L,low,.9,.05,base);w.slab(-.3,w.L+.3,H-.25,H,0,.45,edge)
   for(const s of [0,w.L-.9])w.slab(s,s+.9,.9,H-.25,0,.16,edge)}
  for(const c of [w.L*.3,w.L*.7])for(const k of [-1.35,0,1.35])window(w,c+k,.46,1.9,k?3.7:4)
  if(!t.detail)cross(w,w===road?w.L-.45:.45,3.9,.17,.8,0xf0ece0)
 }
 for(const w of [front,back]){
  const M=w.L/2
  if(!t.detail){
   w.face(0,w.L,low,H,0,cream);w.face(0,w.L,low,.9,.05,base)
   // Curved gable with two shoulders.
   const top=[[0,H+.5],[1.1,H+.5],[1.1,H+1.1],[2.3,H+1.5],[2.9,H+2.3],[M-.9,H+2.7],[M,H+3]],all=[...top,...top.slice(0,-1).reverse().map(([s,h])=>[w.L-s,h])]
   for(let i=1;i<all.length;i++){const [a,h]=all[i-1],[b,k]=all[i];if(b-a<.01)continue
    for(const [d,z] of [[.02,1],[-.3,.8]])t.quad(w.pt(a,H-.02,d),w.pt(b,H-.02,d),w.pt(b,k,d),w.pt(a,h,d),cream,1,z)
    t.quad(w.pt(a-.03,h,-.36),w.pt(b+.03,k,-.36),w.pt(b+.03,k,.1),w.pt(a-.03,h,.1),0x6a645b,1,1)
    t.quad(w.pt(a,h-.2,.06),w.pt(b,k-.2,.06),w.pt(b,k,.06),w.pt(a,h,.06),edge,1,1)}
   w.slab(-.1,w.L+.1,H-.1,H+.12,0,.2,edge);for(const s of [0,w.L-.8])w.slab(s,s+.8,.9,H-.1,0,.16,edge)
   if(w===front){arch(w,M,1.05,.1,2.5,.1,edge);arch(w,M,.85,.1,2.5,.13,0x5a4031);w.slab(M-1.6,M+1.6,-.5,.1,0,1.6,0x9b978c);cross(w,M,H+3,-.18,1,0xb89a4e)}
  }
  window(w,M,.55,H+.35,H+1.35)
  if(w===front)for(const s of [M-2.9,M+2.9])window(w,s,.42,2,3.9)
 }
 if(!t.detail){
  const r=w=>[w.pt(-.45,H+.02,.45),w.pt(w.L+.45,H+.02,.45)],[a,b]=r(road),[c,d]=r(yard),D=front.L/2,e=road.pt(0,H+R,-D),f=road.pt(road.L,H+R,-D)
  const near=(q,u,v)=>hypot(q[0]-u[0],q[2]-u[2])<hypot(q[0]-v[0],q[2]-v[2])?u:v
  t.quad(a,b,f,e,roof,2,.95);t.quad(c,d,near(d,e,f),near(c,e,f),roof,2,.8)
 }
}
const facing=(ws,[x,z])=>ws.reduce((a,b)=>{const d=w=>hypot(w.a[0]-x,w.a[1]-z);return d(b)<d(a)?b:a})
// Five storeys in three steps. Each step ends in a column of balconies by the blank side wall, 271-275 s.
function stepped(p,t){
 const k={floors:5,storey:2.8,plinth:1.25,H:17.9},{ws}=shell(p,t,k),front=[[-980.3,-640.2],[-952,-626.3],[-927.4,-614.6]].map(q=>facing(ws,q))
 const yard={...t,lite:true};ws.forEach((w,i)=>{if(front.includes(w))return;if(w.L>11)dress(yard,w,[['w',w.L*.3,1.5],['w',w.L*.7,1.5]],{...k,seed:i});else if(w.L>7)dress(yard,w,[['w',w.L*.25,1.5],['w',w.L*.75,1.5]],{...k,seed:i})
  else if(w.L>6&&!t.detail)w.face(3,3.35,16,16.3,.02,0x3b3936)})
 front.forEach((w,n)=>{const L=w.L,m=(L-18.6)/4,c=[['L',4.95,2.5],['L',7.55,2.5],['w',9+m*.5,1.6],['w',9+m*1.5,1.6],['w',9+m*2.5,1.6],['w',9+m*3.5,1.6],['L',L-7.5,2.5],['L',L-4.9,2.5]]
  dress(t,w,c,{...k,seed:n*11});for(const s of [3.55,8.9,L-8.85,L-3.5])seam(t,w,s,1.25,17.7)
  for(const [s,e] of [[.25,0],[L-3.45,1]])for(let f=0;f<5;f++){
   const h=1.25+f*2.8,last=n===2&&e,open=last?f===0||f===4:e?n===0&&f!==0||n===1&&f<2:false,y=last?f===4:false
   if(!e&&f===0){if(!t.detail)w.slab(s,s+3.2,.3,4,0,1.1,0xbab7ad);win(t,w,s+1.7,.95,h+.8,h+2.3,{d:1.1});continue}
   balcony(t,w,s,s+3.2,h,{kind:open?'B':'G',panel:open?0x8d897d:f===1&&!e?0xbfbd9c:last&&f===2?0xc5c2b8:white,back:y?0x7fb3a4:f===1?0xc2a873:0xc9c6ba,roof:f===4})}
  vents(t,w,1.9,16.4);vents(t,w,L-1.9,16.4)
  for(const [s,h,r] of [[.1,13.6,1],[.1,10.6,1],[8.9,5.4,0],[L-3.7,14.9,0],[L-3.7,12.1,0],[13.5,8.4,0]])if(rnd(s+n,h)>.25)dish(t,w,s,h,!!r)
  // White insulated patches round single flats.
  if(!t.detail)for(const [s,f] of [[9+m,2],[L-9.5-m,1]]){const h=1.25+f*2.8;for(const [l,r,a,b] of [[s-m+.1,s+m-.1,h,h+.8],[s-m+.1,s+m-.1,h+2.35,h+2.75]])w.face(l,r,a,b,.03,0xc3c1b9)}
 })
}
// Nine-storey tower of two square halves, 276-284 s. Below the third floor the shop hides it.
function tower(p,t){
 const k={floors:9,storey:2.95,plinth:1.2,H:29.9},{ws}=shell(p,t,k),W=q=>facing(ws,q),done=new Set(),h=f=>1.2+(f-1)*2.95
 const A=W([-901.6,-546.4]),K=W([-887.3,-555.4]),S=W([-882.5,-558.8]),S2=W([-870.6,-548]),S3=W([-863.8,-537.5]);for(const w of [A,K,S,S2,S3])done.add(w)
 const con=0x9c978a,yellow=0xa49f80,old=0x45474a
 // South-west face: two stacks of balconies, two columns of narrow windows.
 for(let f=1;f<10;f++){
  const r=rnd(f,5);balcony(t,A,.2,3.4,h(f),{kind:f===9||f===5?'B':'G',panel:f%3?con:0xbcb9b0,frame:f%2?white:old,roof:f===9})
  balcony(t,A,4.6,6.9,h(f)+.3,{kind:f%3===2||f===9?'B':'G',panel:r>.5?white:con,D:1,roof:f===9})
  win(t,A,9.9,.36,h(f)+.9,h(f)+2.25,{n:1});win(t,A,13.1,.36,h(f)+1.3,h(f)+2.5,{n:1})
 }
 for(const s of [9.9,13.1])if(!t.detail)A.face(s-.1,s+.1,28.2,28.8,.02,0x34322f)
 // Balconies wrapped round the south corner. Upper ones turn the corner, the third and fourth floor keep to one side.
 const kinds={9:['G',white,white],8:['G',con,old],7:['B',con],6:['B',con],5:['G',con,old],4:['G',0xbcb9b0,white],3:['G',con,white],2:['B',con],1:['G',white,white]}
 for(let f=1;f<10;f++){const [kind,panel,frame]=kinds[f],wide=f>4,o={kind,panel,frame,D:1.3,roof:false}
  balcony(t,K,.5,K.L-(wide?-1.28:.9),h(f),o);if(wide)balcony(t,S,0,3.7,h(f),o)}
 // South-east face: a double column in yellow and white, then one column of windows.
 const two={9:[['G',white],['B',0xc3beb0]],8:[['G',yellow,old],['G',white]],7:[['G',white],['G',white]],6:[['B',yellow],['B',yellow]],5:[['G',0x573a37,0x573a37],['G',yellow]],4:[['G',yellow],['G',yellow,old]],3:[['G',yellow,old],['G',yellow]],2:[['G',yellow],['G',yellow]],1:[['G',yellow],['G',0xb9ac94]]}
 const pair=(w,s,q)=>{for(let f=1;f<10;f++)two[q?(f+q)%9+1:f].forEach(([kind,panel,frame=white],i)=>balcony(t,w,s+i*2.75,s+2.72+i*2.75,h(f),{kind,panel,frame,roof:f===9&&i===0}))}
 pair(S,6.2,0);pair(S2,2.3,4);pair(S3,3.3,2)
 const cols=(w,l)=>dress(t,w,l,{...k,seed:w.L});cols(S,[['w',13.9,1.25]]);cols(S2,[['n',9.4,1],['w',11.2,1.2]]);cols(S3,[['w',1.6,1.2],['w',10.1,1.2]])
 for(const s of [1.8,7.5,10.3])vents(t,S,s,28.3)
 for(const [w,s,g] of [[S,5.4,7.2],[S,11.9,20.5],[A,7.6,22.4],[A,7.5,13.4],[A,11.2,10.5],[S,12.2,10.2],[S2,1.4,19.2]])dish(t,w,s,g,g<8||g>20&&w===S)
 if(!t.detail){const q=S.pt(7.9,22.3,1.5);for(let i=0;i<8;i++){const c=i=>{const o=S.pt(7.9+.4*cos(i*PI/4),22.3+.4*sin(i*PI/4),1.62);return o};t.tri(q,c(i),c(i+1),0xb59a2e,1,1)}}
 ws.forEach((w,i)=>{if(!done.has(w))dress({...t,lite:true},w,w.L>14?[['w',2,1.3],['B',5.4,3],['s',w.L/2,1.2],['w',w.L-5.4,1.3],['w',w.L-2,1.3]]:w.L>7?[['w',w.L*.25,1.3],['w',w.L*.65,1.3]]:[],{...k,seed:i*5,open:.4})})
}
// Two-storey shop at its foot: turquoise and yellow ground floor, plum tiled mansard, glazed terrace at the corner.
function shop(p,t){
 const H=3.15,T=6.1,plum=0x5f3a40,teal=0x93b0ad,yellow=0xb0ac86,q=[[-892.4,-572],[-882.5,-579.4],[-871.4,-564.6],[-881.7,-557.3]].map(([x,z])=>p.reduce((a,b)=>hypot(a[0]-x,a[1]-z)<hypot(b[0]-x,b[1]-z)?a:b))
 const gs=q.map(o=>t.ground(...o)),y=max(...gs)+.25,low=min(...gs)-y-1,[A,B,D,N]=q.map((a,i)=>wall(t,a,q[(i+1)%4],y))
 const slope=(w,l,r,z=1)=>{ // mansard between l and r
  if(!t.detail){t.quad(w.pt(l,H-.1,.4),w.pt(r,H-.1,.4),w.pt(r,T,-.55),w.pt(l,T,-.55),plum,1,.98*z);t.quad(w.pt(l,H-.1,0),w.pt(r,H-.1,0),w.pt(r,H-.1,.4),w.pt(l,H-.1,.4),0x8f8a80,1,.6);w.slab(l-.1,r+.1,T-.05,T+.1,-.7,-.4,0x3c3331)
  }else{const at=(s,h,o)=>w.pt(s,h,.4-.95*(h-H+.1)/(T-H+.1)+o)
   for(let h=H+.25;h<T;h+=.36)t.quad(at(l,h,.02),at(r,h,.02),at(r,h+.05,.05),at(l,h+.05,.05),0x45242a,1,.9);for(let s=l+.3;s<r;s+=.33)t.quad(at(s,H,.03),at(s+.04,H,.03),at(s+.04,T-.1,.03),at(s,T-.1,.03),0x57303a,1,.9)}
 }
 // Window set upright in the slope with yellow cheeks.
 const dorm=(w,c,half=.95)=>{const l=c-half,r=c+half+.25,h=H+.35,G=H+2.3
  if(!t.detail){w.face(l,r,h,G,.42,yellow);for(const s of [l,r])t.quad(w.pt(s,h,.42),w.pt(s,G,.42),w.pt(s,G,-.35),w.pt(s,h,.2),yellow,1,.8);t.quad(w.pt(l,G,.45),w.pt(r,G,.45),w.pt(r,G+.15,-.45),w.pt(l,G+.15,-.45),plum,1,.9)}
  win(t,w,c-.05,half-.12,h+.1,G-.1,{n:2,d:.42,frame:0xe9e7e0})}
 if(!t.detail){
  A.face(0,A.L,low,H,0,teal);A.face(0,A.L,low,-.15,.05,0x6e6a60)
  B.face(0,6.3,low,H,0,teal);B.face(6.3,B.L,low,H,0,yellow);B.face(0,B.L,low,-.1,.05,0x5f5b53)
  for(const w of [D,N]){w.face(0,w.L,low,H,0,0xb9b6a8);w.face(0,w.L,low,0,.04,0x6e6a60)}
  const v=([x,z],h)=>[x,y+h,z];t.quad(v(q[0],T),v(q[1],T),v(q[2],T),v(q[3],T),0x4d4643,2)
  for(const s of [2.2,3.5])A.face(s-.28,s+.28,.1,1.95,.03,s>3?0x3f4a4c:0x58696a)
  // Glazed terrace: yellow back wall, sheet roof, thin posts.
  A.face(4,A.L,H,T,-1.5,0xa9a274);A.slab(3.9,A.L,H-.05,H+.12,-1.5,.05,0xa2bfc0);A.face(4,4.05,H,T,-1.5,0x77726a)
  A.slab(3.6,A.L+.5,T-.02,T+.22,-2,.75,0x5a463f);A.face(6.9,9,H+.9,H+2.3,-1.46,0x59666b);A.face(9.7,10.6,H+.15,H+2.3,-1.46,0x4d5558)
  for(const s of [4,6.1,8.2,10.3,A.L-.06])A.slab(s-.05,s+.05,H,T,-.12,0,0x8f9290)
  t.quad(A.pt(A.L,H,-1.6),A.pt(A.L,H,0),A.pt(A.L,T,0),A.pt(A.L,T,-1.6),plum,1,.85)
  A.face(A.L-3.1,A.L-1.7,-.1,2.55,.03,0x4f6467)
  // Ground floor on the street: shutter, green door under a hood, white double door with a blank white board.
  B.slab(3.4,5.8,.95,1.05,0,.16,0xd8d6ce);B.face(3.5,5.7,1.05,2.75,.05,0xd3d1c8);B.face(3.5,5.7,1.05,1.75,.07,0x3c4143)
  B.face(10,11.3,-.1,2.2,.05,0x2f5f54);B.face(11.3,12,-.1,2.3,.04,0x857e70);B.slab(9.8,12,2.35,2.48,0,1,0xbfbcb3);B.face(10.3,10.9,1.3,2.05,.07,0x5d6d6b)
  B.slab(12.5,15.6,2.35,2.95,0,.3,0xe3e1da);B.face(13.5,15.1,-.1,2.3,.05,0xdedcd5);B.face(13.65,14.2,.9,2.1,.07,0x6a757a);B.face(14.4,14.95,.9,2.1,.07,0x6a757a)
  B.slab(9.7,15.5,-.9,-.12,0,1.2,0x77736a)
  for(const [s,h] of [[7.6,1.1],[16.6,.7],[17.3,1.2],[15.9,1.5]])B.face(s,s+.35,h,h+.3,.02,0x9c946a)
 }else{
  for(let s=3.56;s<5.7;s+=.14)B.face(s,s+.03,1.1,1.7,.09,0xa5a49c);for(let h=1.85;h<2.7;h+=.14)B.face(3.5,5.7,h,h+.02,.07,0xa9a79e)
  for(const h of [H+.5,H+1])A.face(4,A.L,h-.02,h+.02,.02,0x5f6462)
  B.slab(14.25,14.33,-.1,2.3,.05,.1,0xc4c2ba);for(let s=.3;s<3;s+=.28)B.face(s,s+.03,-.2,.8,.62,0x6b8d8e);B.face(.3,3,.75,.8,.62,0x6b8d8e)
 }
 for(const [s,h] of [[2.9,2.4],[7.3,1.95],[9.1,2.2]])cooler(t,B,s,h)
 slope(A,-.35,3.9);slope(B,-.1,B.L+.4);slope(D,-.35,D.L+.35,.9);slope(N,-.35,N.L+.35,.9)
 win(t,A,2.3,.75,H+1,H+1.9,{n:2,d:.42});for(const s of [7.3,10.6,13.5,16.1])dorm(B,s)
 for(const s of [3,7,11,15])dorm(N,s);dorm(D,6)
 if(!t.detail)tube(t,B.pt(.3,T-.2,-.3),B.pt(1.2,H+1.2,.9),.05,0xd6d4cc,6)
}
// Long five-storey block along the road, 285-291 s: windows on the end wall, white top floor, stepped attic.
const long=[[-841.5,-486],[-806.2,-408.8],[-793,-414.6],[-828.4,-491.8]]
function slabBlock(p,t){
 const k={floors:5,storey:2.8,plinth:1.3,H:17.6},{ws,y}=shell(p,t,k),E0=facing(ws,[-841.5,-486]),S=facing(ws,[-828.4,-491.8]),pale=0xc6c4bb
 for(const w of ws){if(w===E0||w===S)continue;dress({...t,lite:true},w,w.L<20?[['w',8.6,1.6]]:rhythm(w.L),{...k,seed:3})}
 dress(t,E0,[['w',8.9,1.75]],{...k,seed:9});for(let f=0;f<5;f++)balcony(t,E0,.3,3.5,1.3+f*2.8,{panel:f===1||f===3?white:0xb9b5a8,frame:f===3?0x54524d:white,D:1.1,roof:f===4})
 const q=S.L/4,cols=[];for(let i=0;i<4;i++)cols.push(['n',q*i+2.5,1],['L',q*i+6.1,2.5],['L',q*i+8.7,2.5],['n',q*i+11.9,1.1],['w',q*i+14.9,1.35],['w',q*i+18.3,1.35])
 dress(t,S,cols,{...k,seed:21})
 if(!t.detail){
  const h=1.3+4*2.8;E0.face(5.6,14.2,h-.1,h+.85,.03,pale);E0.face(5.6,8,h+.85,h+2.85,.03,pale);E0.face(9.8,14.2,h+.85,h+2.85,.03,pale);E0.face(5.6,14.2,h+2.35,h+2.85,.03,pale)
  for(const c of cols){const a=c[1]-c[2]/2,i=cols.indexOf(c),b=i<cols.length-1?cols[i+1][1]-cols[i+1][2]/2:S.L;S.face(c[1]+c[2]/2,b,h-.1,h+2.85,.03,pale);if(c[0]!=='L')S.face(a,c[1]+c[2]/2,h-.1,h+.8,.03,pale);S.face(a,c[1]+c[2]/2,h+2.42,h+2.85,.03,pale)}
  S.face(0,2,h-.1,h+2.85,.03,pale);S.slab(-.05,S.L+.05,h-.24,h-.1,0,.07,0x6f6b62);E0.slab(5.5,14.4,h-.24,h-.1,0,.07,0x6f6b62)
  // Raised attic over every stairwell.
  for(let i=0;i<4;i++){const l=q*i+(i?9.5:-.02),r=q*(i+1)-(i===3?0:2);S.slab(l,r,17.5,18.7,-3.2,.04,0xa39e90);S.slab(l-.06,r+.06,18.7,18.82,-3.3,.14,0x4d4a45)}
  // Grey risers on the corner and the low lean-to of the cellar.
  for(const s of [.5,.9,1.3])S.slab(s-.06,s+.06,1,16,0,.14,0x8b877d);S.slab(6,13,-.6,.7,0,1.4,0x35463a)
  for(const [w,s,g] of [[E0,10.5,14.6],[E0,4.2,7.6],[E0,2.6,16.6],[S,13.5,12.2],[S,30,9.4]])dish(t,w,s,g,g<8);E0.slab(6.9,7.7,12.9,13.5,0,.4,0x55534f)
 }
}
// ---------- planting and furniture ----------
const shrub=(t,o,h,r,c)=>t.detail?0:bush(t,o,h,r,c)
function pine(t,o,h){
 if(!(t=own(t,'tree',o,{species:'pine',height:h,width:h*.5}))||t.detail)return
 const y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[o[0]+.15,y+h*.93,o[1]],.02*h*.8,0x5f4a3c,7,.04)
 for(let i=0;i<19;i++){
  const k=.3+.66*i/19,a=i*2.4+h,l=h*.27*(1-.72*((k-.3)/.7)**1.5)*(.75+.4*rnd(i,h)),c=cos(a),z=sin(a)
  tube(t,[o[0],y+h*k-.2,o[1]],[o[0]+c*l,y+h*k+.12*l,o[1]+z*l],.05,0x53443a,3,.015)
  for(const m of [.4,.72,1])for(let j=0;j<15;j++){const q=i*31+j+m*9,x=rnd(q,1)-.5,w=rnd(q,2)-.35,v=rnd(q,3)-.5,p=[o[0]+c*l*m+x*1.1,y+h*k+.12*l*m-.1+.35*w,o[1]+z*l*m+v*1.1]
   t.tri([p[0]-v*.22,p[1]-.05,p[2]+x*.22],[p[0]+v*.22,p[1]+.03,p[2]-x*.22],[p[0]+x*.75,p[1]+.22+.4*w,p[2]+v*.75],rnd(q,5)>.4?0x48583f:0x3d4b38,1,.75+.4*rnd(q,4))}
 }
}
// Church fence: white brick piers with grey caps, dark wrought iron between them, 260-269 s.
function pierFence(t,s0,s1,d=-12){
 const n=max(1,round((s1-s0)/3.6)),P=i=>F(s0+(s1-s0)*i/n,d),pts=Array.from({length:n+1},(_,i)=>P(i))
 if(!(t=own(t,'fence',[(pts[0][0]+pts[n][0])/2,(pts[0][1]+pts[n][1])/2],{species:'bars',height:2.1,width:span(pts),line:pts})))return
 const iron=0x3c3a37
 for(let i=0;i<=n;i++){const o=pts[i],u=dir(s0+(s1-s0)*i/n)
  if(!t.detail){box(t,o,u,.48,.48,-.4,1.95,0xc9c5b8);box(t,o,u,.64,.64,1.95,2.08,0x86887a);box(t,o,u,.5,.5,2.08,2.18,0x7a7c6e)}
  else for(let h=.3;h<1.9;h+=.38)box(t,o,u,.495,.495,h-.012,h+.012,0x928e81)
  if(i===n)continue
  const e=pts[i+1],L=hypot(e[0]-o[0],e[1]-o[1]),at=(m,h)=>{const q=[o[0]+(e[0]-o[0])*m/L,o[1]+(e[1]-o[1])*m/L];return [q[0],t.ground(...q)+h,q[1]]}
  const bar=(l,r,h,H)=>t.quad(at(l,h),at(r,h),at(r,H),at(l,H),iron,1,.9)
  if(!t.detail){t.quad(at(.25,-.3),at(L-.25,-.3),at(L-.25,.14),at(.25,.14),0x8d897e,1,.85);for(const h of [.25,1.5])bar(.28,L-.28,h,h+.05);for(let m=.28+(L-.56)/6;m<L-.4;m+=(L-.56)/6)bar(m-.018,m+.018,.14,1.78)}
  else{const q=(L-.56)/6;for(let j=0;j<6;j++){const m=.28+q*(j+.5);bar(m-.011,m+.011,.25,1.68);if(j%2){bar(m-q*.34,m+q*.34,.55,.575);bar(m-q*.34,m+q*.34,1.2,1.225);for(const k of [-.34,.34])bar(m+q*k-.011,m+q*k+.011,.55,1.22)}}}
 }
}
// Steps to the church gate with rusty rails, the gate and a green notice board under a small roof, 267 s.
function churchSteps(t,s){
 const a=F(s,-3.9),b=F(s,-11.6),u=dir(s),L=hypot(b[0]-a[0],b[1]-a[1]),v=[(b[0]-a[0])/L,(b[1]-a[1])/L],at=(m,k)=>[a[0]+v[0]*m+u[0]*k,a[1]+v[1]*m+u[1]*k],rust=0x54352c
 if(t.detail){for(const k of [-1.35,1.35])for(let m=1;m<L;m+=.28){const p=at(m,k),y=t.ground(...p);tube(t,[p[0],y+.2,p[1]],[p[0],y+1.05,p[1]],.012,rust,3)}return}
 const n=16;for(let i=0;i<n;i++)box(t,at((i+.5)*L/n,0),u,2.6,L/n+.02,-.4,.4-.16*i/n+(i%2?.04:0),i%2?0x86827a:0x6b6761,i%2?0x938f85:0x7d7970)
 for(const k of [-1.5,1.5]){for(let i=0;i<4;i++)box(t,at((i+.5)*L/4,k),v,L/4,.28,-.4,.5-.03*i,0x67675d,0x777769)
  const q=(m,h)=>{const p=at(m,k*.9);return [p[0],t.ground(...p)+h,p[1]]};tube(t,q(.6,1.05),q(L-.2,1.05),.035,rust,5);for(const m of [.6,L*.37,L*.7,L-.2])tube(t,q(m,0),q(m,1.05),.03,rust,5)}
}
function churchGate(t,s){
 const o=F(s,-12),u=dir(s),p=k=>[o[0]+u[0]*k,o[1]+u[1]*k],rust=0x4e332b,y=t.ground(...o)
 const g=own(t,'fence',o,{species:'bars',height:2.1,width:2.2,line:[p(-1.1),p(1.1)]})
 if(g){if(!g.detail){for(const k of [-1.05,1.05])box(g,p(k),u,.1,.1,-.1,2,rust)
   // Both leaves stand open towards the church, so that people can walk in.
   const n=[u[1],-u[0]];for(const k of [-1.05,1.05]){const c=[p(k)[0]+n[0]*.5,p(k)[1]+n[1]*.5];box(g,c,n,.95,.04,.1,.6,rust);for(const h of [1.1,1.75])box(g,c,n,.95,.04,h,h+.06,rust)}
   for(const k of [-1,1])tube(g,[p(k)[0],y+2,p(k)[1]],[o[0],y+2.55,o[1]],.03,rust,4)}}
 const b=F(s+2.1,-11.4),q=own(t,'thing',b,{species:'sign',height:2.7});if(!q||q.detail)return
 for(const k of [-.55,.55])box(q,[b[0]+u[0]*k,b[1]+u[1]*k],u,.07,.07,-.1,2.5,0x3c3a37);box(q,b,u,1.5,.07,1.75,2.4,0x5f9a80);box(q,b,u,1.8,.55,2.5,2.62,0x4a4b4e)
}
// Bus shelter: glass walls on a steel frame under a flat sheet, 277-280 s.
function shelter(t,s,d){
 const o=F(s,d),u=dir(s),n=[-u[1],u[0]];if(!(t=own(t,'thing',o,{species:'shelter',height:2.6}))||t.detail)return
 const q=(a,b)=>[o[0]+u[0]*a+n[0]*b,o[1]+u[1]*a+n[1]*b],c=0x3f4344
 for(const a of [-1.9,0,1.9])for(const b of [-.75,.6])if(b<0||a)box(t,q(a,b),u,.07,.07,0,2.4,c)
 box(t,o,u,4.6,2.1,2.4,2.52,0x45484a);box(t,q(0,-.75),u,3.8,.03,.75,.81,c);box(t,q(0,-.45),u,3.2,.4,.42,.48,0x6f5a48);for(const a of [-1.3,1.3])box(t,q(a,-.45),u,.06,.35,0,.42,c)
 for(const a of [-.95,.95])box(t,q(a,-.76),u,1.75,.02,.85,2.2,0x8e9a9c)
 for(const a of [-1.9,1.9])box(t,q(a,-.1),n,1.2,.02,.7,2.2,0x8e9a9c)
}
// Lamp post with two bands of white paint and torn notices.
function lamp(t,s,d,{h=8.4,white=false,color=0x85817a}={}){const u=dir(s),o=F(s,d);pole(t,o,{h,color,arm:d>0?[u[1],-u[0]]:[-u[1],u[0]],white})}
// A-shaped wooden power pole.
function aPole(t,s,d,h=8.8){const o=F(s,d),u=dir(s);if(!(t=own(t,'thing',o,{species:'pole',height:h}))||t.detail)return;const y=t.ground(...o)
 for(const k of [-1.1,1.1])tube(t,[o[0]+u[0]*k,y-.2,o[1]+u[1]*k],[o[0]+u[0]*k*.08,y+h,o[1]+u[1]*k*.08],.13,0x5b544b,6,.09);tube(t,[o[0]-u[0]*.55,y+h*.5,o[1]-u[1]*.55],[o[0]+u[0]*.55,y+h*.5,o[1]+u[1]*.55],.05,0x5b544b,5)}
// Yellow grit box.
function grit(t,s,d){const o=F(s,d),u=dir(s);if(!(t=own(t,'thing',o,{species:'box',height:.8}))||t.detail)return;box(t,o,u,1.05,.7,.15,.75,0xc8c02a,0xd6ce3a);box(t,o,u,1.2,.82,.72,.84,0xd2ca30)}
// Rubble plinth and piers with brown boards: gaps between level planks, one upright panel a bay, 298-303 s.
function boards(t,s0,s1,d,d1=d){
 const n=max(1,round((s1-s0)/3.3)),pts=Array.from({length:n+1},(_,i)=>F(s0+(s1-s0)*i/n,d+(d1-d)*i/n))
 if(!(t=own(t,'fence',[(pts[0][0]+pts[n][0])/2,(pts[0][1]+pts[n][1])/2],{species:'solid',height:2.3,width:span(pts),line:pts})))return
 const stone=0x969081,wood=[0x4f433b,0x463b35,0x584a40,0x403833]
 for(let i=0;i<=n;i++){
  const o=pts[i],e=pts[min(n,i+1)],b=pts[max(0,i-1)],u=[e[0]-b[0],e[1]-b[1]];if(!t.detail)box(t,o,u,.42,.45,-.4,2.25,0x7b7568);if(i===n)continue
  const L=hypot(e[0]-o[0],e[1]-o[1]),at=m=>[o[0]+(e[0]-o[0])*m/L,o[1]+(e[1]-o[1])*m/L],mid=at(L/2)
  if(!t.detail){
   box(t,mid,u,L-.3,.38,-.4,.72,stone,0x7c776b);for(let j=0;j<6;j++)box(t,mid,u,L-.4,.05,.82+j*.24,.97+j*.24,wood[floor(rnd(i,j)*3.99)])
   const c=at(L*(.38+.2*rnd(i,8)));box(t,c,u,1.05,.1,.76,2.35+.12*rnd(i,4),wood[floor(rnd(i,2)*3.99)])
  }else{
   // Pale joints of the rubble.
   const N=[(e[1]-o[1])/L,-(e[0]-o[0])/L];for(const q of [-1,1])for(let k=0;k<3;k++){let m=.24;for(let j=0;m<L-.3;j++){const W=.3+.34*rnd(j+k*9,i),l=m+.03,R=min(m+W,L-.24)-.03,h=.02+k*.235,v=(x,y)=>{const c=at(x);return [c[0]+N[0]*.2*q,t.ground(...c)+y,c[1]+N[1]*.2*q]},z=(a)=>.07*(rnd(j+a,k+i)-.5);t.quad(v(l+z(1),h+z(2)),v(R+z(3),h+z(4)),v(R+z(5),h+.2+z(6)),v(l+z(7),h+.2+z(8)),[0x5b564d,0x6a6357,0x4f4b45,0x746c5e][floor(rnd(j,k+i)*3.99)],1,.95);m+=W}}
  }
 }
}
// Tall dry grass, each blade leaning.
const reeds=(t,s0,s1,d,w,h=1.1,n=6)=>{
 if(t.detail)return
 for(let i=0;i<(s1-s0)*n;i++){const s=s0+(s1-s0)*rnd(i,s0),q=F(s,d+w*(rnd(i,s0+1)-.5)),y=t.ground(...q)+.05,a=6.28*rnd(i,3),H=h*(.55+.6*rnd(i,4)),c=.055*cos(a),z=.055*sin(a),l=.5*(rnd(i,5)-.5),m=.5*(rnd(i,6)-.5)
  t.tri([q[0]-c,y,q[1]-z],[q[0]+c,y,q[1]+z],[q[0]+l,y+H,q[1]+m],[0x8c805c,0x7e7452,0x988b66,0x6c6a46][floor(rnd(i,7)*3.99)],1,.8+.3*rnd(i,8))}
}
const fruit=(t,s,d,h,r=h*.42)=>t.detail&&Math.abs(d)>8.7?0:tree(t,F(s,d),{h,r,form:'orchard',bark:0x3f3932,mistletoe:false})
const gritty=(t,s,d,a,b,c,h=.3)=>blot(t,F(s,d),dir(s),a,b,h,c)
// The white piers begin at the side road.
const CHURCH=11
const props=[
 // Carriageway: one worn surface with patches, 260-305 s.
 ...[[0,80],[80,160],[160,240],[240,330],[330,418]].map(([a,b])=>near((a+b)/2,0,t=>{
  lay(t,(s,d)=>F(s,d>0?d*(s<START?2.37+.033*(START-s):edgeL(s))/E:d),a,b,-E-.02,E+.02,.29,0x706f6c,{tag:.51,n:3,step:3.5,vary:.06})
  for(let i=0;i<(b-a)/5;i++){const q=rnd(i,a+2);gritty(t,a+(b-a)*rnd(i,a),(rnd(i,a+1)-.5)*5.4,.6+1.5*q,.25+.5*q,q<.2?0x7c7e80:q<.6?0x666564:0x757370,.3+.0004*i)}
  // Broken surface in the middle of the climb, 289 s.
  if(a===240)for(let i=0;i<16;i++)gritty(t,262+i*2.1,-.6+1.8*(rnd(i,3)-.5),.7+.8*rnd(i,1),.16+.16*rnd(i,2),i%3?0x777570:0x62615f,.311+.0003*i)
 })),
 // ---- right side: bank below the church ----
 near(45,-8,t=>{strip(t,-1,5,112,12.4,()=>turf);kerbs(t,-1,8,112);apron(t,-1,gapsR[0],1.5);apron(t,-1,gapsR[1],1)
  weeds(t,[F(12,-8),F(66,-8)],{w:6,h:.16,color:0x70744a,green:.7,step:1.1})}),
 near((CHURCH+68.5)/2,-12,t=>pierFence(t,CHURCH,68.5)),near(84,-12,t=>pierFence(t,71.5,91)),
 near(70,-9,t=>{churchSteps(t,70);churchGate(t,70)}),
 // Spruces behind the fence, little thujas under them, pines beyond the gate.
 near(30,-15,t=>{for(const [s,d,h] of [[13,-15,10],[18,-14.6,12.5],[23,-15.4,11],[28,-14.4,13.5],[33.5,-15.2,12],[39,-14.6,14.5]])if(!t.detail)spruce(t,F(s,d),h,h*.25,0x36493a,1.4)}),
 near(54,-15,t=>{for(const [s,d,h] of [[45,-15,13.5],[51,-14.5,15.5],[57.5,-15,13],[64,-14.6,12]])if(!t.detail)spruce(t,F(s,d),h,h*.27,s===64?0x465a52:0x3a4f38,2)
  if(!t.detail)for(let i=0;i<10;i++)thuja(t,F(42+i*2.6,-13.3),1.5+.6*rnd(i,2),.34,0x3b4a30)}),
 near(81,-15,t=>{for(const [s,d,h] of [[75.5,-14.3,12],[80,-15.2,13.5],[85.5,-14.5,14]])pine(t,F(s,d),h);if(!t.detail)spruce(t,F(77.8,-14.4),10,2.3,0x465a52,1.5)}),
 // ---- right side: lawn, dug bed and lay-by, 277 s ----
 near(150,-7,t=>{strip(t,-1,112,196,14,(s,d)=>d>7.5&&d<10&&s>160?soil:turf);kerbs(t,-1,112,196)
  weeds(t,[F(112,-11),F(155,-12),F(192,-12)],{w:5,h:.5,green:.4,step:1.3})
  for(const [s,d,h] of [[121,-15,4.5],[139,-16,5],[176,-15,4]])fruit(t,s,d,h)}),
 near(212,-6,t=>{strip(t,-1,196,246,13,(s,d)=>s>200&&s<224&&d<5?[0x79766e,0x807d75,0x76736b,0x7c7971]:s>230?straw:turf);kerbs(t,-1,196,236)
  for(let i=0;i<9;i++){const a=196+i*3.66,b=a+3.66;if(!t.detail){const v=(s,d)=>{const o=F(s,d);return [o[0],t.ground(...o)+.289,o[1]]};t.quad(v(a,-E+.05),v(b,-E+.05),v(b,-edgeR(b)-.02),v(a,-edgeR(a)-.02),0x7c7b77,.51,.97)}}
  lay(t,F,203,221,-7,-10.6,[.33,.24],0x7d7a73,{tag:1})}),
 near(212,-9,t=>{shelter(t,213,-9);sign(t,F(219.5,-7.6),[-dir(219)[0],-dir(219)[1]],{color:0x2c4f9a,h:2.5,size:.75})
  const o=F(219.5,-7.6),u=dir(219);if(!t.detail)box(t,[o[0]-u[0]*.07,o[1]-u[1]*.07],[-u[1],u[0]],.5,.02,2.42,2.62,0xd8dadb)}),
 near(203,-13,t=>{
  // Overgrown trees beside the shelter with old garden posts.
  if(!t.detail)for(const [s,d,h,r] of [[203,-12,7.6,2.7],[207.5,-13.4,6.6,2.9],[201,-16,6,2.7],[227,-12,5,2.1]])tree(t,F(s,d),{h,r,form:'broad',bark:0x3d3833,mistletoe:false})
  for(const [s,d,h] of [[200,-10.6,2],[205,-10.9,2.2],[208,-11.4,1.8],[222,-11,1.5],[225,-12.5,1.9]])shrub(t,F(s,d),h,h*.9,0x4f463d)
  reeds(t,222,246,-10,4,.9)
  if(!t.detail)for(let i=0;i<7;i++){const o=F(188+i*1.9,-8.6-.3*i),y=t.ground(...o);tube(t,[o[0],y-.1,o[1]],[o[0]+.3*(rnd(i,1)-.5),y+.8+.3*rnd(i,2),o[1]+.3*(rnd(i,3)-.5)],.05,0x574c40,5)}}),
 // ---- right side: field edge, 285-297 s ----
 near(290,-7,t=>{strip(t,-1,246,345,10.5,(s,d)=>d<5?leaf:straw);}),
 near(268,-8,t=>{reeds(t,246,290,-8,5.5,1);shrub(t,F(271,-7.5),1.3,1)}),
 near(312,-7.5,t=>{reeds(t,290,338,-7.4,5,1.15,16);for(const [s,d] of [[296,-8],[309,-7.2]])grassTuft(t,F(s,d),1.9,.5,0x6e6047,9)}),
 near(300,-18,t=>{fence(t,[F(276,-17),F(287,-21),F(299,-24)],{type:'solid',h:1.8,color:0x2e3033,post:2.5})
  if(!t.detail)for(const [s,d,h,r] of [[270,-18,4.6,2],[275,-20,5.2,2.2],[281,-22,5,2.1],[262,-19,4.2,1.8]])tree(t,F(s,d),{h,r,form:'orchard',bark:0x413b35})}),
 near(296,-10,t=>{
  // Old stakes with brush between them, 292 s.
  const l=[F(284,-8.6),F(292,-9),F(300,-10.2)],g=own(t,'fence',[(l[0][0]+l[2][0])/2,(l[0][1]+l[2][1])/2],{species:'bars',height:1,width:span(l),line:l})
  if(g&&!g.detail)for(let i=0;i<=20;i++){const o=F(284+i*.8,-8.6-.08*i),y=g.ground(...o),h=.75+.4*rnd(i,1);tube(g,[o[0],y-.1,o[1]],[o[0]+.16*(rnd(i,2)-.5),y+h,o[1]+.16*(rnd(i,3)-.5)],.045,0x473d33,4);if(i<20){const e=F(284.8+i*.8,-8.68-.08*i);tube(g,[o[0],y+.6,o[1]],[e[0],g.ground(...e)+.55+.1*rnd(i,4),e[1]],.03,0x54483c,3)}}
  tree(t,F(316,-8.2),{h:5.4,r:2.1,form:'broad',bark:0x3e3832});tree(t,F(291,-11.5),{h:5,r:2,form:'orchard',bark:0x3e3832})}),
 near(322,-10.5,t=>fence(t,[F(302,-10.6),F(320,-10.8),F(339,-11)],{type:'concrete',h:1.65,color:0x8c897f,post:2.1,postColor:0x7c796f})),
 // Stone and board fences on both sides of the yard entrance, 298-303 s.
 near(343,-11,t=>boards(t,339.6,346.4,-11)),near(370,-10,t=>boards(t,355,388,-10.4)),
 near(366,-6,t=>{strip(t,-1,345,420,10,()=>turf);kerbs(t,-1,345,418)
  if(!t.detail){lay(t,F,347.5,354.1,-3.4,-16,[.29,.2],0x7b7466,{tag:1,alt:0x827b6d,step:2.2,vary:.08});}
  const o=F(354.9,-10.4),q=own(t,'fence',F(354.4,-12),{species:'solid',height:2,width:2.4,line:[F(354.6,-10.9),F(354.3,-13.2)]});if(q){const a=F(354.6,-10.9),b=F(354.3,-13.2);if(!q.detail)for(let j=0;j<7;j++)box(q,[(a[0]+b[0])/2,(a[1]+b[1])/2],[b[0]-a[0],b[1]-a[1]],2.3,.06,.25+j*.25,.42+j*.25,0x463a31)}
  reeds(t,392,418,-7.4,4.5,.8)}),
 // Poles and wires on the field side.
 near(310,-9,t=>{aPole(t,286,-7.6);pole(t,F(318,-7.4),{h:8,color:0x59534a});pole(t,F(323.5,-12.6),{h:8.2,color:0x6a655c});aPole(t,393,-15.5,7.5);pole(t,F(377,-16),{h:7.4,color:0x4f4a43});pole(t,F(411,-9.5),{h:7.6,color:0xa5a299})
  wires(t,[F(286,-7.6),F(323.5,-12.6),F(377,-16),F(393,-15.5),F(411,-9.5)],{h:7.5,count:1});wires(t,[F(286,-7.6),F(292,5.6)],{h:8.1,count:1})
  // Coil of spare cable on the pole behind the wall, 295-297 s.
  if(!t.detail){const o=F(323.5,-12.6),u=dir(323),y=t.ground(...o)+7.4,q=i=>[o[0]-u[1]*-.16+u[0]*.34*cos(i*PI/5),y+.38*sin(i*PI/5),o[1]-u[0]*.16+u[1]*.34*cos(i*PI/5)];for(let i=0;i<10;i++)tube(t,q(i),q(i+1),.05,0x2f2e2c,4)}
  // Curved lamp at the end of the board fence, 303 s.
  const o=F(390.5,-12.5),g=own(t,'thing',o,{species:'pole',height:7});if(g&&!g.detail){const y=g.ground(...o),u=dir(390),p=[[0,0],[0,5],[.25,6],[.9,6.7],[1.5,6.9]].map(([a,h])=>[o[0]+u[0]*a,y+h,o[1]+u[1]*a]);for(let i=1;i<5;i++)tube(g,p[i-1],p[i],.05,0x6f7372,6);box(on(g,y+6.7),[p[4][0],p[4][2]],u,.6,.24,0,.16,0x54585a)}}),
 // ---- left side: verge, footpath, gardens of the stepped block, 270-276 s ----
 near(70,7,t=>{strip(t,1,START,104,14,(s,d)=>d>9?leaf:turf);kerbs(t,1,START,104);apron(t,1,gapsL[0],2)
  lay(t,F,72,104,7.4,8.9,.3,0x85827a,{tag:1,rag:[.15,.15]});for(const [s,d,h] of [[40,11,6],[56,11,6.5],[76,12,4.6],[84,15,5]])fruit(t,s,d,h)}),
 near(140,8,t=>{strip(t,1,104,186,16.5,(s,d)=>d>=8.5?(s<165?soil:straw):s>150?leaf:turf);kerbs(t,1,104,186)
  lay(t,F,104,168,7.4,8.9,.3,0x85827a,{tag:1,rag:[.15,.15]});lay(t,F,168,174,7.5,9,.3,0x85827a,{tag:1});apron(t,1,gapsL[1],4)
  weeds(t,[F(104,5.6),F(170,5.6)],{w:2.6,h:.26,green:.6,step:1.1});weeds(t,[F(146,12),F(170,11.5)],{w:5,h:.75,color:0x7f6f52,green:.2,step:.9})}),
 near(134,11,t=>{
  // Garden plots: grey pickets, posts, beds and pruned fruit trees.
  const P=[[F(108,10),F(122,9.8)],[F(128,9.8),F(146,9.8)],[F(146,9.8),F(147,15)]]
  P.forEach((l,i)=>fence(t,l,{h:1.15,color:i===1?0x4f483f:0x5f574b,post:2.1,type:'bars'}))
  if(!t.detail)for(let i=0;i<26;i++){const a=F(128.3+i*.68,9.86),y=t.ground(...a);box(on(t,y),a,dir(135),.1,.03,.15,1.05+.18*rnd(i,1),shade(0x574f45,.8+.4*rnd(i,2)))}
  for(const [s,d,h] of [[106,15.5,4.6],[113,14,4],[127.5,15,5],[138,13.5,3.8],[158,15,4.4],[162,11.5,3.6]])fruit(t,s,d,h)
  for(const [s,d,h] of [[110,12,1.5],[116,11.5,1.3],[124,12,1.5],[133,14.5,1.2],[152,12.5,1.3]])shrub(t,F(s,d),h,h)
  if(!t.detail){for(const s of [131,139]){box(t,F(s,12.6),dir(s),3,1.4,-.1,.28,0x4a3f34);}
   // Long white pipe on low stands at the corner of the side street, 275-278 s.
   const a=F(158,12),b=F(170,11),y=t.ground(...a),z=t.ground(...b);tube(t,[a[0],y+.75,a[1]],[b[0],z+.75,b[1]],.14,0xc9c7c0,7);for(const k of [.03,.35,.68,.97])box(t,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],[1,0],.14,.14,-.1,.65,0x8b877d)}}),
 // ---- left side: shop front, 278-284 s ----
 near(206,7,t=>{strip(t,1,186,246,17.4,(s,d)=>s>238&&d>8?leaf:turf);kerbs(t,1,186,246)
  lay(t,F,186,226,10,11.6,.3,0x7f7d77,{tag:1,rag:[.1,.15]});lay(t,F,226,246,10,11.6,.3,0x7f7d77,{tag:1,rag:[.1,.15]});apron(t,1,gapsL[2],3.6)
  lay(t,F,196,206,11.6,17.5,.27,0x7d7a72,{tag:1,step:2.5})
  weeds(t,[F(188,7.2),F(226,7.2)],{w:4,h:.2,color:0x70744a,green:.7,step:1.3})
  if(!t.detail){for(let i=0;i<17;i++){if(i>4&&i<7)continue;const s=190+i*2.9,o=F(s,12.2);box(t,o,dir(s),.1,.1,-.1,.75+.08*rnd(i,1),0x6b3b35)}box(t,F(226.6,11.9),dir(226),.8,.7,-.05,.6,0x8f8c84)}
  hedge(t,[F(203.4,6),F(207.2,6)],{h:1.35,w:1.1,color:0x4e3a36});grit(t,213.5,5.2);fruit(t,217.5,8.6,4.8);fruit(t,189,8.8,3.4)
  // Brown burdock and bare trees at the foot of the tower.
  weeds(t,[F(211,15),F(224,16)],{w:4,h:.9,color:0x856c4e,green:.1,step:.7})}),
 near(228,18,t=>{if(!t.detail)for(const [s,d,h,r] of [[222,19,7.5,2.6],[226,21.5,8,2.8],[230,18.5,7,2.6],[236,20,7.5,2.7]])tree(t,F(s,d),{h,r,form:'orchard',bark:0x3a3530,mistletoe:false});for(const [s,d,h] of [[219,21,1.4],[224,17.5,1.2],[233,22,1.5]])shrub(t,F(s,d),h)}),
 // ---- left side: thicket and the long block, 285-291 s ----
 near(290,8,t=>{strip(t,1,246,330,16,(s,d)=>d>6&&s>255?leaf:turf);kerbs(t,1,246,330);lay(t,F,246,330,10.6,12,.25,0x7c776b,{tag:1,rag:[.25,.3]})
  lay(t,F,281.3,283,3.7,11,[.32,.26],0x88837a,{tag:1,rag:[.2,.2],step:1});grit(t,275,5)
  weeds(t,[F(248,7),F(280,7)],{w:4.5,h:.35,green:.45,step:1.1});weeds(t,[F(286,7),F(328,7)],{w:4.5,h:.3,green:.5,step:1.2})}),
 near(262,11,t=>{for(const [s,d,h,r] of [[243,8,5.6,2.3],[249,9,6.2,2.6],[254,14.5,8.5,3],[260,8.4,6.4,2.6],[266,14,8,2.9],[272,9,5.6,2.4]])if(!t.detail)tree(t,F(s,d),{h,r,form:h>7?'broad':'orchard',bark:0x3b3631,mistletoe:false});for(const [s,d,h] of [[246,14,2],[257,13.5,2.3],[263,9.5,1.9],[269,13.5,2.2],[275,14,2]])shrub(t,F(s,d),h,h,0x50463e)}),
 near(300,13,t=>{hedge(t,[F(284,13.6),F(296,13.4)],{h:1.5,w:1.3,color:0x6a4a36})
  for(const [s,d,h] of [[289,8.6,3.6],[297,14.5,4.2],[302,9,4.6],[312,8.6,5],[318,14,5.2]])fruit(t,s,d,h);birch(t,F(313,13.8),12.5,2.6)
  for(const [s,d,h] of [[291,15,2],[300,14.8,2],[305,15,1.8],[310,14.5,2.1],[322,14.6,2]])shrub(t,F(s,d),h,h*.9,0x564a41)}),
 near(372,8,t=>{strip(t,1,330,418,15,(s,d)=>d>6?leaf:turf);kerbs(t,1,330,418);lay(t,F,330,416,10.6,12,.25,0x7c776b,{tag:1,rag:[.25,.3]});weeds(t,[F(330,7),F(416,7)],{w:4.5,h:.28,green:.5,step:1})}),
 near(356,12,t=>{for(const [s,d,h] of [[333,14,5],[339,8.7,4.8],[353,8.8,5],[360,14,5],[376,13.8,5],[385,9,5.4],[406,8.5,5.5]])fruit(t,s,d,h);for(const [s,d] of [[336,14.6],[343,14.8],[350,14.4],[357,14.8],[372,14.3]])shrub(t,F(s,d),2,1.8,0x564a41)}),
 // Lamp posts along the left kerb and their single wire.
 near(200,5,t=>{const l=[[102,5.2],[136,5.6],[171,5.6],[207.6,7],[225.4,6.6],[258,5.6],[292,5.6]];l.forEach(([s,d])=>lamp(t,s,d,{white:s>225&&s<226}));wires(t,l.map(q=>F(...q)),{h:8.1,count:1,sag:.9})}),
 near(340,5,t=>{const l=[[292,5.6],[327,5.6],[362,5.6],[397,5.6]];l.slice(1).forEach(([s,d])=>lamp(t,s,d));wires(t,l.map(q=>F(...q)),{h:8.1,count:1,sag:.9})}),
]
export default {id:'s21',route:[F(0),F(60),F(97),F(138),F(177),F(198),F(228),F(247),F(281),F(418)],pave:false,
hide:[[-804,-421]],
buildings:[{at:[-945,-612],draw:stepped},{at:[-890,-550],draw:tower},{at:[-882,-568],draw:shop},{at:[-822,-460],outline:long,draw:slabBlock},{at:[-949,-690],draw:church},
 plain([-959,-525]),plain([-880,-470]),plain([-1000,-585]),plain([-1003,-490])],props,trees:[]}
