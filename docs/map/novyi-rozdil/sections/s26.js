// Sixth drive, 78-112 s: the ring road north-west from (-880,153) to (-1073,269).
// Left: rows of old metal garages in many colours (83-97, 102-104 s), bushes and the five-storey
// block with yellow bays behind them (79-85 s). Right: hedge (78 s), solar panels and the brick
// workshop with grey wing (85-90 s), its row of brick garages (92-97 s), concrete wall, gates, the
// car wash cabin with its board and the long grey house with turquoise zigzags (97-101 s), railings
// with a banner and a birch (101 s), mesh gate and concrete slab wall (104-106 s), brick garage and
// small coloured garages (106-109 s).
// The even timing of the map marks runs 7-10 m ahead at 91-99 s: places were fitted to the corners
// of the workshop and the long house by their bearings in the frames.
// Estimated: heights (car wash 3.3 m, garages 2.2-3.4 m), depth of the garages, garages of the second row, yard sides,
// the shed at (-1002,299) and the cross wing at (-954,255), which the film does not show.
import {box,tube,tree,birch,shrub,fence,hedge,pole,wires,verge,grassTuft,shade,own} from '../props.js?v=sv24'
import {rnd,lay,blot,puddle,way} from './s07.js?v=sv24'
const {max,min,hypot,cos,sin,PI,round,abs,floor}=Math
// Street frame: s metres from the side street at (-918,176) to the north-west, d metres to the right.
const line=way([[-870.2,146.6],[-918.3,175.6],[-1049,258.6],[-1072.9,269.4],[-1103.9,280.3]])
const F=(s,d=0)=>line(s+56.17,d)
const ahead=s=>{const a=F(s-.5),b=F(s+.5);return [b[0]-a[0],b[1]-a[1]]}
const prop=(s,d,draw)=>({at:F(s,d),draw})
const LIFT=.3
const panes=[0x3f4b52,0x4c5960,0x566067,0x39444b]
const brick=0x877059,grime=0x8f8c84,metal=0xa9adb0
// Elevation from a (left) to b (right, seen from outside): along, up, outwards.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]],lit=.86+.1*abs(u[0])-.04*n[1]
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z*lit)
 const slab=(l,r,h,k,d,D,c,under=true)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);if(under)t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 const bar=(p,q,w,d,c)=>{const L=hypot(q[0]-p[0],q[1]-p[1]),x=-(q[1]-p[1])/L*w/2,z=(q[0]-p[0])/L*w/2;t.quad(pt(p[0]-x,p[1]-z,d),pt(q[0]-x,q[1]-z,d),pt(q[0]+x,q[1]+z,d),pt(p[0]+x,p[1]+z,d),c,1,lit)}
 return {W,u,n,pt,face,slab,bar}
}
function walls(t,p,y){
 const turn=p.reduce((m,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return m+a*d-b*c},0)
 return p.map((a,i)=>{const b=p[(i+1)%p.length];return turn>0?wall(t,a,b,y):wall(t,b,a,y)}).filter(w=>w.W>.1)
}
const level=(t,p)=>p.reduce((m,q)=>m+t.ground(...q)/p.length,0)
// ---------- metal garages ----------
// a, b: left and right foot of the gate side seen from the gate. roof: 'gable', 'arc' or 'flat'.
function garage(t,a,b,dep,h,{c=metal,side=c,roof='gable',rc=0x77756e,rise=.55,over=.15,gate=c,gable=c,share=.82,lean=.12,rust=.5}={}){
 const y=min(t.ground(...a),t.ground(...b)),w=wall(t,a,b,y),W=w.W,P=w.pt,m=W/2,k=rnd(a[0],a[1])
 if(t.detail){
  const l=m-W*share/2,r=m+W*share/2,H=h*.86
  w.face(m-.015,m+.015,.12,H,.05,shade(gate,.5));for(const s of [l,r])w.face(s-.02,s+.02,.12,H,.05,shade(gate,.6));w.face(l,r,H-.02,H+.02,.05,shade(gate,.55))
  for(const s of [l+.02,r-.14])for(const g of [.28,.78])w.face(s,s+.12,h*g,h*g+.16,.065,shade(gate,.62))
  w.slab(m-.16,m+.2,h*.42,h*.42+.07,.05,.11,0x3d3a36);if(k>.4)w.face(m+.03,m+.2,h*.5,h*.5+.18,.06,0x4d4a45)
  if(k>.55)for(const s of [l+.1,r-.32])w.face(s,s+.22,.22,.4,.06,shade(gate,.7))
  // Seams of the sheets and rust along the foot of the sides.
  for(const [s,q] of [[0,-.02],[W,.02]])for(let d=1.2;d<dep-.2;d+=1.25)t.quad(P(s+q,0,-d),P(s+q,0,-d-.05),P(s+q,h,-d-.05),P(s+q,h,-d),side,1,.52)
  for(const [s,q] of [[0,-.015],[W,.015]])for(let i=0;i<4;i++){const d=dep*(i+.5)/4,e=.2+.35*rnd(d+a[0],s);t.tri(P(s+q,0,-d-.5),P(s+q,0,-d+.5),P(s+q,e*1.5*rust,-d),0x5f4a3d,1,.8)}
  return
 }
 const top=roof==='flat'?h+rise:h
 w.face(0,W,-.5,top,0,c);w.face(m-W*share/2,m+W*share/2,.08,h*.86,.035,gate,.97)
 const f=(s,l)=>t.quad(P(s,-.5,0),P(s,-.5,-dep),P(s,h,-dep),P(s,top,0),side,1,l)
 f(0,.84);f(W,.78);t.quad(P(0,-.5,-dep),P(W,-.5,-dep),P(W,h,-dep),P(0,h,-dep),side,1,.8)
 const A=over+.1,B=-dep-over
 if(roof==='flat'){const e=.12;for(const q of [0,e])t.quad(P(-over,top+q,A+.3),P(W+over,top+q,A+.3),P(W+over,h+q,B),P(-over,h+q,B),rc,1,q?1:.5)
  t.quad(P(-over,top,A+.3),P(W+over,top,A+.3),P(W+over,top+e,A+.3),P(-over,top+e,A+.3),shade(rc,.7),1,.9);for(const s of [-over,W+over])t.quad(P(s,top,A+.3),P(s,h,B),P(s,h+e,B),P(s,top+e,A+.3),shade(rc,.7),1,.85);return}
 const pts=roof==='arc'?[[0,0],[.14,.55],[.35,.93],[.65,.93],[.86,.55],[1,0]]:[[0,0],[.5,1],[1,0]]
 for(let i=1;i<pts.length;i++){
  const [u,v]=pts[i-1],[g,q]=pts[i],X=z=>-over+(W+2*over)*z,o=-lean
  t.quad(P(X(u),h+rise*v+(v?0:o)+.05,A),P(X(g),h+rise*q+(q?0:o)+.05,A),P(X(g),h+rise*q+(q?0:o)+.05,B),P(X(u),h+rise*v+(v?0:o)+.05,B),rc,1,i*2<pts.length?1:.88)
  for(const d of [.01,-dep-.01])t.tri(P(m,h-.02,d),P(W*u,h+rise*v,d),P(W*g,h+rise*q,d),gable,1,.9)
  // Dark edge of the roof sheet.
  t.quad(P(X(u),h+rise*v+(v?0:o)-.05,A),P(X(g),h+rise*q+(q?0:o)-.05,A),P(X(g),h+rise*q+(q?0:o)+.06,A),P(X(u),h+rise*v+(v?0:o)+.06,A),shade(rc,.62),1,.9)
 }
}
// Left side: gate faces the road from d, width w from s.
const left=(t,s,w,dep,h,o={},d=-7.4)=>garage(t,F(s,d),F(s+w,d),dep,h,o)
const single=(s,w,dep,h,o={},d=-7.4)=>prop(s+w/2,d-dep/2,t=>{if(t=own(t,'thing',F(s+w/2,d-dep/2),{species:'garage',height:h}))left(t,s,w,dep,h,o,d)})
const slate=0x4b4a46,rusty=0x7c5f52,redRoof=0x6b4544,white=0xc9c9c6,pale=0xa9abab,blue=0x96aeae,brown=0x704a3f
const greenish=0x7c9385,beige=0xa39a86,steel=0x6b797c
// ---------- five-storey block ----------
function yellow(p,t,outer){
 const y=level(t,p),H=1+5*2.85+.5,grey=0xb2b1ab,ochre=0xa59878,north=[.536,.844]
 for(const w of walls(t,p,y)){
  const q=w.n[0]*north[0]+w.n[1]*north[1]
  if(abs(q)<.5&&!(w.n[0]*outer>0)&&w.W>9)continue
  if(!t.detail){w.face(0,w.W,-1,H,0,grey);w.face(0,w.W,-1,.9,.03,0x8b8880);w.slab(-.2,w.W+.2,H-.2,H,0,.45,0x6b5347)}
  if(w.W<9)continue
  if(abs(q)<.5){ // blank end with two pairs of yellow strips
   if(!t.detail)for(const s of [1,2.1,w.W-2.5,w.W-1.4])w.face(s,s+.5,1.2,H-.3,.04,ochre)
   else{for(let f=1;f<5;f++)w.face(0,w.W,1+f*2.85-.03,1+f*2.85+.03,.02,0x8d8b85);w.face(w.W/2-.03,w.W/2+.03,1,H-.3,.02,0x8d8b85)}
   continue
  }
  const n=max(1,round(w.W/14)),L=w.W/n,front=q>0
  for(let i=0;i<n;i++){
   const o=i*L,kx=L/14,X=v=>o+v*kx
   if(!t.detail){
    // Yellow bay with a small gable over the eaves.
    w.slab(X(3.6),X(6.2),0,H+.5,0,.7,ochre)
    for(const d of [.9,-1.5])t.tri(w.pt(X(3.1),H+.5,d),w.pt(X(6.7),H+.5,d),w.pt(X(4.9),H+1.5,d),ochre,1,.85)
    for(const [s,e] of [[2.9,4.9],[4.9,6.9]])t.quad(w.pt(X(s),H+(s<4?.45:1.6),1.1),w.pt(X(e),H+(e>6?.45:1.6),1.1),w.pt(X(e),H+(e>6?.45:1.6),-2.5),w.pt(X(s),H+(s<4?.45:1.6),-2.5),0x54504a,1,s<4?.95:.8)
    if(front){w.face(X(4.35),X(5.45),.1,2.3,.73,0x4b3d35);w.slab(X(3.9),X(5.9),2.5,2.66,.7,1.9,0x77736b)}
   }
   for(let f=0;f<5;f++){
    const h=1+f*2.85,r=rnd(o+w.W,f*3.3+q)
    const win=(l,e,d=0)=>{if(!t.detail){w.face(l-.06,e+.06,h+.75,h+2.3,d+.03,0xdcdbd6);w.face(l,e,h+.81,h+2.24,d+.05,panes[(r*89+l*7|0)%4])}else{w.face((l+e)/2-.03,(l+e)/2+.03,h+.8,h+2.25,d+.07,0xdcdbd6);w.slab(l-.1,e+.1,h+.66,h+.73,d,d+.16,0x9d9a92)}}
    if(f||!front)win(X(4.5),X(5.3),.7)
    win(X(7),X(8.3));win(X(12.3),X(13.5))
    // Loggias: a dark open one left of the bay, a wide white glazed one right of it.
    for(const [l,e,k] of [[.5,3,.45],[8.9,11.8,.85]]){
     const shut=rnd(f*7+l,o+w.W)<k,c=shut?[0xd9d8d3,0xcfcdc6,0xb4afa2][(r*31|0)%3]:0x96918a
     if(!t.detail){
      w.slab(X(l),X(e),h-.1,h+1,0,1,c);w.slab(X(l),X(e),h+2.55,h+2.7,0,1,0x9c9992)
      if(shut){w.face(X(l)+.05,X(e)-.05,h+1,h+2.55,.93,panes[(r*71+f|0)%4]);for(const s of [l,e])t.quad(w.pt(X(s),h+1,0),w.pt(X(s),h+1,.95),w.pt(X(s),h+2.55,.95),w.pt(X(s),h+2.55,0),c,1,.8)}
      else w.face(X(l)+.1,X(e)-.1,h+1,h+2.5,.05,0x2f3436)
     }else if(shut)for(let j=0;j<=4;j++){const s=X(l)+(X(e)-X(l))*j/4;w.face(s-.04,s+.04,h+1,h+2.55,1.01,0xe2e1dc)}
    }
   }
  }
 }
}
// Low hipped roof over both halves with a row of pale chimneys.
function yellowRoof(t){
 if(t.detail)return
 const a=[-1002.1,150.8],b=[-1048.7,179.1],c=[-1056.2,167.5],d=[-1009.7,139.2],y=t.ground(-1027,160)+15.75
 const P=([x,z],h)=>[x,y+h,z],mid=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],e=mid(mid(a,d,.5),mid(b,c,.5),.07),g=mid(mid(b,c,.5),mid(a,d,.5),.07)
 t.quad(P(a,0),P(b,0),P(g,2.1),P(e,2.1),0x57544f,1,.95);t.quad(P(c,0),P(d,0),P(e,2.1),P(g,2.1),0x57544f,1,.85)
 t.tri(P(d,0),P(a,0),P(e,2.1),0x57544f,1,.9);t.tri(P(b,0),P(c,0),P(g,2.1),0x57544f,1,.8)
 const u=[b[0]-a[0],b[1]-a[1]]
 for(let i=0;i<12;i++){const o=mid(mid(a,d,.3),mid(b,c,.3),(i+.7)/12.4);box({...t,ground:()=>y},o,u,1.5,.7,.9,2.7,0xb9b7b0,0x8a8780)}
}
// ---------- workshop of brick with its row of garages ----------
function workshop(p,t){
 const y=t.ground(...F(50,13))+.2,on={...t,ground:()=>y}
 const A=p[1],B=p[2],C=p[0] // corner by the road, far end of the row, far end of the grey wing
 const row=wall(t,B,A,y),wing=wall(t,A,C,y),L=row.W,G=3.6,K=4.75 // K height of the brick corner
 const f=s=>L-s // measured from the corner
 if(!t.detail){
  // Brick corner room, 9 m along the road.
  row.face(f(9),L,-1,K,0,brick);wing.face(0,7.6,-1,K,0,brick);wing.face(0,7.6,-1,.75,.04,0xa9a79f)
  t.quad(row.pt(f(9),-1,0),row.pt(f(9),-1,-7.5),row.pt(f(9),K,-7.5),row.pt(f(9),K,0),brick,1,.8)
  // Row of garages and the darker gallery.
  row.face(0,f(9),-1,G,0,brick);row.face(f(16),f(9),-.2,G,.02,0x806660)
  for(const [l,r,h,d] of [[0,f(9),G,-7.1]])t.quad(row.pt(l,-1,d),row.pt(r,-1,d),row.pt(r,h-.5,d),row.pt(l,h-.5,d),grime,1,.8)
  t.quad(row.pt(0,-1,0),row.pt(0,-1,-7.1),row.pt(0,G-.5,-7.1),row.pt(0,G,0),0x8b8981,1,.85)
  // Roofs.
  t.quad(row.pt(-.3,G+.02,.3),row.pt(f(9),G+.02,.3),row.pt(f(9),G-.5,-7.4),row.pt(-.3,G-.5,-7.4),0x4d4a46,1,.95)
  t.quad(row.pt(f(9.4),K-.35,.9),row.pt(L,K+.3,.9),row.pt(L,K+.1,-8),row.pt(f(9.4),K-.45,-8),0x494641,1,.95)
  t.quad(row.pt(f(9.4),K-.65,.9),row.pt(L+.5,K,.9),row.pt(L+.5,K+.3,.9),row.pt(f(9.4),K-.35,.9),0x34312e,1,.9)
  wing.slab(-.5,8,K-.05,K+.28,-.5,.55,0x36332f)
  // Grey rendered wing.
  wing.face(7.6,wing.W,-1,3.85,0,0xa19f98);wing.face(7.6,wing.W,-1,.4,.03,0x7f7d77);wing.slab(7.4,wing.W+.3,3.8,4.02,-7.4,.45,0x45423e)
  t.quad(wing.pt(wing.W,-1,0),wing.pt(wing.W,-1,-7),wing.pt(wing.W,3.8,-7),wing.pt(wing.W,3.8,0),0x9a988f,1,.8)
  t.quad(wing.pt(7.6,-1,-7),wing.pt(wing.W,-1,-7),wing.pt(wing.W,3.8,-7),wing.pt(7.6,3.8,-7),0x9a988f,1,.75)
  for(const [s,w,h,H] of [[3.1,2,1.3,3.25],[9.8,1.5,.4,2.85],[13.2,1.3,1,2.85],[16.3,1.3,1,2.85],[19.4,1.3,1,2.85],[22.4,1.3,1,2.85]])if(s+w<wing.W)wing.face(s,s+w,h,H,.05,0x2f3234)
  row.face(f(2.6),f(1.5),.1,2.4,.05,0x3b2f2a);row.face(f(5.6),f(4.5),.7,2.3,.05,0x34383a);row.face(f(7.9),f(6.9),.1,2.3,.05,0x6a3b31)
  tube(t,wing.pt(6.7,2.2,.25),wing.pt(6.7,6,.25),.07,0x3b3533,5);tube(t,wing.pt(9.2,3.9,-.8),wing.pt(9.2,4.9,-.8),.09,0x3f3936,5)
  for(let s=10;s<16;s+=1.9)row.face(f(s+1.1),f(s),.1,2.3,.05,s%3>1?0x3c3a38:0x7b4b43)
  row.slab(f(16),f(9),G-.55,G-.4,0,1.9,0x46403d)
  for(const s of [9.6,12.6,15.6])tube(t,row.pt(f(s),-.1,1.75),row.pt(f(s),G-.5,1.75),.05,0x3a3431,5)
 }
 // Pairs of steel gates under canopies of dark tile; the third from the far end stands free in higher brick.
 const from=.5,step=(f(16)-from)/8
 for(let i=0;i<8;i++){
  const a=from+i*step+.42,b=a+step-.84,high=i===2,H=high?3.2:2.9,c=[0x9fa2a3,0xa7aaab,0xc2c2bd,0xaeb0b0][i%4]
  if(!t.detail){
   row.face(a,b,.06,H,.06,c)
   if(high){row.slab(a-.42,b+.42,G-.1,G+.45,-.4,.1,0x836653);continue}
   const e=i===1?b+.42:i===3?a-.42:null,l=e&&i===3?a-.38:a-.42,r=b+.42,tile=i<2?0x4a403c:0x554440
   t.quad(row.pt(l,G+.22,0),row.pt(r,G+.22,0),row.pt(r,2.9,1.35),row.pt(l,2.9,1.35),tile,1,.95)
   t.quad(row.pt(l,G+.18,0),row.pt(r,G+.18,0),row.pt(r,2.86,1.33),row.pt(l,2.86,1.33),0x2f2a28,1,.6)
   row.face(l,r,2.78,2.92,1.36,shade(tile,.8))
   for(const s of i===0?[l]:i===1||i===7?[r]:i===3?[l]:[])t.tri(row.pt(s,G+.2,0),row.pt(s,2.88,1.33),row.pt(s,2.88,0),0x3d3532,1,.8)
  }else{
   const m=(a+b)/2;row.face(m-.02,m+.02,.1,H-.04,.075,0x5f6262);for(const s of [a,b])row.face(s-.03,s+.03,.06,H,.08,0x74787a);row.face(a,b,H-.03,H+.03,.08,0x74787a);row.slab(m-.14,m+.2,1.05,1.14,.06,.13,0x393836);row.face(m-.34,m-.28,.1,H,.07,shade(c,.86));row.face(m+.3,m+.36,.1,H,.07,shade(c,.86))
   row.face(b+.25,b+.52,.35,.62,.03,0xd2d0ca);if(!high)for(let j=1;j<5;j++){const q=j/5,hh=G+.24-(G+.22-2.9)*q;t.quad(row.pt(a-.4,hh,1.35*q),row.pt(b+.4,hh,1.35*q),row.pt(b+.4,hh+.04,1.35*q+.03),row.pt(a-.4,hh+.04,1.35*q+.03),0x3a302d,1,.9)}
  }
 }
 if(t.detail){
  // Courses of the brick, bars of the windows.
  for(let h=.9;h<K-.1;h+=.3){row.face(f(9),L,h,h+.02,.02,0xa08a78);wing.face(0,7.6,h,h+.02,.02,0xa08a78)}
  for(const [s,w] of [[3.1,2],[9.8,1.5],[13.2,1.3],[16.3,1.3],[19.4,1.3],[22.4,1.3]])if(s+w<wing.W)for(let q=0;q<=w;q+=w/8)wing.face(s+q-.015,s+q+.015,s===9.8?.45:s<4?1.35:1.05,s<4?3.2:2.8,.09,0x55504c)
  return
 }
 // Cranked pipe with cables over the far end of the row.
 tube(t,row.pt(1.2,G,-.6),row.pt(1.2,G+1.7,-.6),.05,0x56595a,5)
}
// Plain low wall box for parts that the film only hints at.
function shed(p,t,H,c,roof){
 if(t.detail)return
 const y=level(t,p);for(const w of walls(t,p,y)){w.face(0,w.W,-1,H,0,c);w.slab(-.15,w.W+.15,H-.1,H+.12,0,.3,roof)}
 t.fill(p,(a,b,e)=>t.tri([a[0],y+H+.05,a[1]],[b[0],y+H+.05,b[1]],[e[0],y+H+.05,e[1]],roof,1))
}
// ---------- long grey house with turquoise zigzags ----------
function longHouse(p,t){
 // p: far left, far back, near back, near front corner as the road sees them.
 const [A,Ab,Bb,B]=p,y=max(t.ground(...A),t.ground(...B))+.45,w=wall(t,A,B,y),e=wall(t,B,Bb,y),b=wall(t,Bb,Ab,y),f=wall(t,Ab,A,y)
 const H=3.4,mint=0x93b5ae,grey=0x85837f,W=w.W,n=7,step=W/n
 if(!t.detail){
  w.face(0,W,-2,H,0,grey);e.face(0,e.W,-2,3.75,0,mint);e.face(0,e.W,2.8,3.85,.02,0x40605c);b.face(0,b.W,-2,3.75,0,grey);f.face(0,f.W,-2,H,0,grey)
  t.quad(w.pt(-.4,H-.02,.55),w.pt(W+.4,H-.02,.55),b.pt(-.4,3.95,.4),b.pt(b.W+.4,3.95,.4),0x504e4b,1,.95)
  w.face(-.4,W+.4,H-.16,H,.56,0x3c3a38);e.slab(-.55,e.W+.4,3.75,3.95,0,.35,0x3d4f4c)
 }
 for(let i=0;i<n;i++){
  const o=i*step,d=o+step*.3,v=o+step*.72
  if(!t.detail){
   // Door under a small dark canopy, window, then a turquoise stripe broken around it.
   const wide=i===n-2
   w.face(d-(wide?.85:.5),d+(wide?.85:.5),.1,2.1,.04,wide?0xaaa7a3:0xd9dad6);if(!wide)w.face(d-.3,d+.3,1,1.95,.06,panes[i%4])
   t.quad(w.pt(d-.95,2.62,0),w.pt(d+.95,2.62,0),w.pt(d+.95,2.25,.95),w.pt(d-.95,2.25,.95),0x3a3a39,1,.9);w.slab(d-.8,d+.8,-1,.12,0,.8,0x8d8a83)
   w.face(v-.68,v+.68,.85,2,.05,0xdfe0dc);w.face(v-.6,v+.6,.92,1.94,.065,panes[(i+1)%4])
  }else{
   const c=0xa3c4bd
   w.bar([v+.72,2.05],[v+1.3,H-.15],.17,.05,c);w.bar([v-.85,2.08],[v+.8,2.08],.14,.045,c);w.bar([v-.78,.78],[v-.78,2.1],.14,.045,c);w.bar([v-1.35,0],[v-.78,.85],.17,.05,c)
   for(const q of [-.2,.2])w.face(v+q-.03,v+q+.03,.92,1.94,.08,0xdfe0dc);w.face(v-.6,v+.6,1.4,1.45,.08,0xdfe0dc)
  }
 }
}
// ---------- things along the road ----------
// Gate of steel tube with crossed braces, n leaves between two points.
function gate(t,a,b,{h=1.75,n=2,color=0x8b8d90,r=.045,mesh=false}={}){
 if(!(t=own(t,'thing',[(a[0]+b[0])/2,(a[1]+b[1])/2],{species:'gate',height:h})))return
 const at=(q,k)=>{const x=a[0]+(b[0]-a[0])*q,z=a[1]+(b[1]-a[1])*q;return [x,t.ground(x,z)+k,z]},T=(q,k,Q,K,w=r)=>tube(t,at(q,k),at(Q,K),w,color,4)
 if(t.detail){const m=mesh?34:n*8;for(let i=1;i<m;i++){const q=i/m;T(q,.25,q,h,.009);if(mesh&&i<m-3){T(q,.2,min(1,q+.14),h-.1,.008);T(min(1,q+.14),.2,q,h-.1,.008)}}return}
 for(let i=0;i<n;i++){
  const l=(i+.02)/n,e=(i+.98)/n,m=(l+e)/2
  for(const q of [l,e])T(q,.05,q,h);for(const k of [.2,h])T(l,k,e,k)
  T(m,.2,m,h,.03);T(l,.22,m,h,.03);T(m,h,e,.22,.03)
 }
 for(const q of [0,1])tube(t,at(q,-.3),at(q,h+.25),.075,color,5)
}
// Car wash cabin of pale render, its board on the road side and the flue, 98-100 s.
function cabin(t){
 const o=F(102.3,10.4);if(!(t=own(t,'thing',o,{species:'kiosk',height:3.3})))return
 const y=t.ground(...o),a=F(104.1,8.5),b=F(100.5,8.5),c=F(100.5,12.3),d=F(104.1,12.3),w=wall(t,a,b,y),e=wall(t,b,c,y),r=0xb9b3a3
 if(t.detail){e.face(1.75,1.8,1,2,.09,0xe7e6e0);w.face(.35,.6,.12,.3,.03,0x6d675c);for(const h of [1.95,1.8,1.5])e.face(.25,.55,h,h+.1,.03,h<1.6?0xc9a93a:0x8d4b3a);for(let i=0;i<7;i++)w.face(.2+i*.5,.45+i*.5,0,.1+.2*rnd(i,4),.03,0x8b8a76);return}
 w.face(0,w.W,-1,3.15,0,r);e.face(0,e.W,-1,2.85,0,r);t.quad(w.pt(0,-1,0),w.pt(0,-1,-3.8),w.pt(0,2.7,-3.8),w.pt(0,3.15,0),r,1,.78);t.quad(w.pt(0,-1,-3.8),w.pt(w.W,-1,-3.8),w.pt(w.W,2.7,-3.8),w.pt(0,2.7,-3.8),r,1,.8)
 t.quad(w.pt(-.4,3.28,.6),w.pt(w.W+.4,3.28,.6),w.pt(w.W+.4,2.72,-4.2),w.pt(-.4,2.72,-4.2),0x4d5250,1,.95);t.quad(w.pt(-.4,3.1,.58),w.pt(w.W+.4,3.1,.58),w.pt(w.W+.4,2.56,-4.2),w.pt(-.4,2.56,-4.2),0x3a403d,1,.6)
 w.face(-.4,w.W+.4,3.08,3.3,.61,0x3f5148);t.quad(w.pt(w.W+.4,3.08,.6),w.pt(w.W+.4,2.54,-4.2),w.pt(w.W+.4,2.74,-4.2),w.pt(w.W+.4,3.3,.6),0x44524b,1,.9)
 e.face(.85,1.95,.85,2.1,.03,0xe2e1db);e.face(.93,1.87,.95,2.02,.05,0x39444b);e.face(2.45,3.3,.1,2.15,.03,0xd6d5cf);e.face(2.55,3.2,.8,2.05,.05,0x5c6c5f)
 w.face(.9,2.9,.75,1.25,.03,0x4f5b50)
 // Board: turquoise with yellow strokes, hung past the left corner.
 w.slab(-.95,2.5,1.3,2.75,.1,.18,0x4c857c)
 for(const [l,q,h,H] of [[-.7,1.1,2.25,2.62],[.25,1.1,1.93,2.12],[-.1,2.3,1.43,1.82]])w.face(l,q,h,H,.2,0xb3ad58)
 tube(t,w.pt(3.05,2.3,.2),w.pt(3.05,4.9,.2),.07,0x3b3735,6);tube(t,w.pt(3.05,2.3,.2),w.pt(3.05,2.2,0),.07,0x3b3735,5);tube(t,w.pt(3.05,4.9,.2),w.pt(3.05,5,.2),.13,0x3b3735,6)
 // Heap of old roofing by the side door.
 const H=e.pt(1.2,.85,.5);for(const [p,q] of [[[-.2,0,1.3],[1.2,0,1.5]],[[1.2,0,1.5],[2.9,0,1]],[[2.9,0,1],[2.6,0,.1]],[[.1,0,.1],[-.2,0,1.3]]])t.tri(e.pt(...p),e.pt(...q),H,0x3d4044,1,.8)
}
// Tilted table of solar panels, lower edge towards the road, 85-88 s.
function panels(t){
 const o=F(25,20);if(!(t=own(t,'thing',o,{species:'solar',height:3.1})))return
 const g=t.ground(...o),P=(s,q,k=0)=>{const [x,z]=F(s,17.4+4.9*q);return [x,g+.55+2.5*q+k,z]},S0=13.5,S1=36.5,n=20
 if(t.detail){
  for(let i=0;i<=n;i++){const s=S0+(S1-S0)*i/n;t.quad(P(s-.025,0,.03),P(s+.025,0,.03),P(s+.025,1,.03),P(s-.025,1,.03),0xa3abb1,1)}
  for(let j=0;j<=4;j++)t.quad(P(S0,j/4-.005,.03),P(S1,j/4-.005,.03),P(S1,j/4+.005,.03),P(S0,j/4+.005,.03),0xa3abb1,1);return
 }
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){const a=S0+(S1-S0)*i/5,b=S0+(S1-S0)*(i+1)/5;t.quad(P(a,j/4),P(b,j/4),P(b,(j+1)/4),P(a,(j+1)/4),0x2f3843,1,.9+.15*rnd(i,j));t.quad(P(a,j/4,-.06),P(b,j/4,-.06),P(b,(j+1)/4,-.06),P(a,(j+1)/4,-.06),0x777b7d,1,.6)}
 for(let s=S0+1;s<S1;s+=4.4)for(const q of [.08,.92]){const p=P(s,q);tube(t,[p[0],g-.3,p[2]],p,.05,0x8b9094,4)}
}
const run=(a,b,d,n=12)=>{const o=[];for(let s=a;s<b;s+=n)o.push(F(s,d));return [...o,F(b,d)]}
const field=0x6a6c49,wild=0x746a4e,gravel=0x625f59,leafy=0x685c46
export default {id:'s26',route:[[-874,149],[-918.3,175.6],[-1049,258.6],[-1072.9,269.4]],pave:false,
 buildings:[
  {at:[-987,206],draw:(p,t)=>{ // nine garages of the long row, 92-97 s
   const list=[[60.3,3.1,6,2.9,{c:0xb9b9b4,roof:'gable',rc:slate,rise:1,over:.35,gable:0x8f856c}],[63.6,2.8,5.6,2.35,{c:0xa9aaa6,rc:0x77775f}],[66.6,2.7,5.5,2.2,{c:0x8f9190,rc:0x6d6c62}],[69.5,3.4,6,2.6,{c:0x9b9585,gate:0xa9a8a1,roof:'flat',rise:.3,rc:0x35322f,over:.35}],[73,2.3,5.4,2.25,{c:0x80674f,rc:0x6b5b48}],[75.5,2.5,5.5,2.25,{c:0x7b948a,rc:0x74786c}],[78.2,2.9,5.7,2.45,{c:pale,rc:0x8c8d89}],[81.2,2.7,5.5,2.3,{c:0xa4a9a8,rc:0x83847f}],[84.1,2.9,5.8,2.4,{c:white,rc:0x8b8c88}]]
   for(const [s,w,d,h,o] of list)left(t,s,w,d,h,o,-8.3)}},
  {at:[-1008.5,215.5],draw:(p,t)=>{ // 101-102 s
   left(t,96.2,3.2,6,2.5,{c:0x8d9093,rc:0x5b5b58},-8.2);left(t,100,3.4,6,2.3,{c:0x92948f,rc:0x6b685f},-13)}},
  {at:[-1022,229],draw:(p,t)=>{left(t,111.6,3.4,6,2.4,{c:0x8b8f93,rc:0x6e6f6c},-8.3);left(t,115.6,3.5,6.4,2.5,{c:greenish,rc:rusty,rise:.5},-8.3)}},
  {at:[-1036,235],draw:(p,t)=>{ // blue, long white-fronted, slate-roofed green and the yellow shed, 102-104 s
   left(t,120.4,4.1,6.4,2.85,{c:steel,rc:0x464848,rise:.85,over:.45},-8);left(t,125.3,3,5.8,2.3,{c:0xbdbfc1,side:0x6e6358,roof:'arc',rc:0x6a6864,rise:.45},-7.8)
   left(t,128.8,4.3,6.8,2.9,{c:0x53625a,roof:'gable',rc:slate,rise:1,over:.5},-8.3);left(t,134.2,2.7,4.6,2.1,{c:0xa99c80,side:0x7d6f5d,rc:0x83795c,rise:.45},-7.8)}},
  {at:[-955,213.5],draw:workshop},
  {at:[-954,255],draw:(p,t)=>shed(p,t,3.3,0xa19f98,0x4a4743)},
  {at:[-1009,261],draw:longHouse},
  {at:[-1015,279],draw:(p,t)=>shed(p,t,3.2,0x918e86,0x55524e)},
  {at:[-1018,153],draw:(p,t)=>{yellow(p,t,1);yellowRoof(t)}},
  {at:[-1040,168],draw:(p,t)=>yellow(p,t,-1)},
  // Grey brick blocks far behind, seen at 81-85 s: dark rows of loggias, some glazed in white.
  {at:[-1057,76],floors:5,storey:2.9,parapet:1.3,wall:0x9a9891,base:0x7b7872,trim:0xa8a59d,roofColor:0x66645f,front:'wgwswgwwgwswgw',back:'wgwwwgwwgwwwgw',end:'wggw',balcony:[0xd6d5cf,0x8f8c84,0x7c8a72,0xc4c2bb],face:[-1000,140]},
  {at:[-1120,95],floors:5,storey:2.9,parapet:1.3,wall:0x9a9891,base:0x7b7872,trim:0xa8a59d,roofColor:0x66645f,front:'wgwswgwwgwswgw',back:'wgwwwgwwgwwwgw',end:'wgwwgwswgwwgwwgw',balcony:[0xd6d5cf,0x8f8c84,0xc4c2bb],face:[-1180,140]},
 ],
 props:[
  // Concrete slab road: two strips of pale slabs with a dark seam, worn edges, puddles.
  prop(40,0,t=>{
   // It takes over from the asphalt of s25 at -23 and hands over to the slabs of s27 at 159.
   for(const [a,b,h] of [[-23,45,LIFT],[45,90,LIFT],[90,135,LIFT],[135,159,LIFT]]){
    for(const [l,r] of [[-3.3,0],[0,3.3]])lay(t,F,a,b,l,r,h,0x85837e,{n:1,step:3,tag:1,vary:.12,alt:0x7b7975,mix:.3})}
  }),
  prop(80,0,t=>{
   lay(t,F,-23,159,-.045,.045,LIFT+.012,0x5b5751,{n:1,step:6,tag:1})
   if(!t.detail)for(let s=-22;s<158;s+=6){const o=F(s,0),u=ahead(s);for(const e of [-1,1]){const v=F(s+e*.9*rnd(s),e*1.7),y=(x,z)=>t.ground(x,z)+LIFT+.012,A=F(s,e*.1),B=F(s,e*3.2),C=F(s+.07,e*3.2),D=F(s+.07,e*.1);t.quad(...[A,B,C,D].map(([x,z])=>[x,y(x,z),z]),0x5b5852,1)}}
   for(const [s,d,a,b] of [[2,-1.2,1.6,.5],[9,1.4,.9,.5],[22,2.2,1.5,.5],[46,-1.4,1.3,.45],[57,2,2,.6],[74,1.2,1.7,.5],[92,2.1,1.8,.6],[109,-2,1.4,.5],[123,1.8,1.7,.5],[140,-1.8,1.8,.6],[151,-1.2,2.4,.6]])blot(t,F(s,d),ahead(s),a*.7,b*.6,LIFT+.018,0x767775,1)
  }),
  // Gravel before the brick garages and the yard of the car wash, 92-101 s.
  prop(70,8,t=>{lay(t,F,46,95,3.3,12.3,[LIFT+.01,.16],gravel,{n:4,step:3,rag:[.15,0],alt:0x6b675f});lay(t,F,95,104,3.3,8.2,[LIFT+.01,.16],0x6a665f,{n:2,alt:gravel})}),
  prop(112,14,t=>lay(t,F,95,127,8.2,19.7,.16,gravel,{n:4,step:3,alt:0x6c675c})),
  // Grass strips: short and green before the garages, rough on the other side.
  prop(50,-6,t=>lay(t,F,6,88,-7.4,-3.35,[.14,LIFT+.02],field,{n:2,rag:[0,.25],alt:wild})),
  prop(120,-6,t=>lay(t,F,92,139,-7.8,-3.35,[.14,LIFT+.02],0x66703f,{n:2,rag:[0,.3],alt:field})),
  prop(22,8,t=>lay(t,F,6,45,3.35,12,[LIFT+.02,.14],field,{n:3,rag:[.3,0],alt:0x777152})),
  prop(140,6,t=>{lay(t,F,104,127,3.35,7.4,[LIFT+.02,.14],0x706b57,{n:2,rag:[.25,0],alt:field});lay(t,F,133,163,3.35,7.6,[LIFT+.02,.14],field,{n:3,rag:[.3,0],alt:0x69634a})}),
  prop(40,-7,t=>{verge(t,run(7,40,-6.6),{w:1.6,h:.26,color:0x757048,green:.6,step:.7});verge(t,run(45,88,-6.8),{w:1,h:.3,color:0x746c4c,green:.55,step:.7})}),
  prop(115,-7,t=>verge(t,run(92,139,-6.5),{w:2,h:.2,color:0x6d7044,green:.75,step:.8})),
  prop(25,8,t=>{verge(t,run(7,45,7.5),{w:5,h:.34,color:0x7b7350,green:.5,step:.35});verge(t,run(-24,-10,5.6),{w:3.6,h:.5,color:0x7b6f4c,green:.35,step:.35})}),
  prop(145,6,t=>{verge(t,run(133,152,6),{w:2,h:.35,color:0x6b6144,green:.3,step:.5});verge(t,run(152,164,6),{w:3,h:.4,color:0x83784e,green:.5,step:.5})}),
  // Garages of the left side from the side street to the long row, 83-92 s.
  single(12.5,4.2,8,2.75,{c:0x9b9da0,rc:0x62625f,rise:.75,over:.2},-6.9),
  single(17.3,2.4,6,2.35,{c:0xa3a5a6,rc:0x77776f}),
  single(20.1,3.6,6,2.25,{c:beige,gate:0xa9a69c,roof:'flat',rise:.3,rc:0x7f7a6b}),
  single(24.1,2.4,6,2.35,{c:0x62716f,rc:0x6b6c66}),
  single(26.9,3.3,6,2.45,{c:white,rc:0x8f8f8b,rise:.7}),
  single(30.6,3,6,2.45,{c:0x9cadab,rc:redRoof,rise:.6,over:.3}),
  single(34,2.5,6,2.3,{c:0x83827c,rc:0x5e5b55}),
  single(39.2,4.3,6.6,3.05,{c:blue,rc:redRoof,rise:1,over:.35}), // turquoise one with red tiles, 91 s
  single(45.6,2.7,6,2.45,{c:brown,rc:0x80594e,rise:.5}),
  single(49.1,2.5,5.6,2.4,{c:white,side:0x33302e,gate:0xcfcfcc,roof:'flat',rise:.15,rc:0x35322f,over:.25}),
  single(52.3,2.6,5,2.2,{c:0x624238,roof:'flat',rise:.35,rc:0x7c7258,over:.35}),
  single(55.8,3.7,7,2.5,{c:white,side:0xb5b5ae,rc:slate,rise:.75,over:.3}),
  // Second row behind them, 83-85 s.
  prop(8,-19,t=>{for(const [i,[s,d,w,o]] of [[13,-20,3.2,{c:0xb4b4af,rc:0x8d8c85}],[16.6,-20,3.2,{c:0xa7a9a8,rc:0x9a9993}],[20.2,-20,3.2,{c:0xb9bab6,rc:0x8b8a84}],[23.8,-20.5,3,{c:0x634a42,rc:0x6b5a52}],[27.2,-20,3.2,{c:0x9ea19f,rc:0x84837d}],[9.2,-20,3.2,{c:0xacacaa,rc:0x83827c}]].entries()){const k=own(t,'thing',F(s+w/2,d-2.8),{species:'garage',height:2.4});if(k)left(k,s,w,5.6,2.25,{...o,rise:.35},d)}}),
  // Right: solar panels, old rusty posts, steel gate, dark railings of the workshop, 85-90 s.
  prop(25,20,panels),
  prop(18,6.3,t=>{for(const s of [7,10.5,14,17.5,21,29.5,33]){const o=F(s,6.3),k=own(t,'thing',o,{species:'pole',height:2.3});if(k&&!k.detail){tube(k,[o[0],k.ground(...o)-.2,o[1]],[o[0],k.ground(...o)+2.3,o[1]],.055,0x6d3d2e,5);box(k,o,ahead(s),.16,.16,2.28,2.36,0x6d3d2e)}}
   if(t.detail)for(const h of [.7,1.3,1.9])for(let s=7;s<21;s+=3.5){const a=F(s,6.3),b=F(s+3.5,6.3);tube(t,[a[0],t.ground(...a)+h,a[1]],[b[0],t.ground(...b)+h,b[1]],.01,0x6b6763,3)}}),
  prop(25,6.3,t=>gate(t,F(22.6,6.3),F(28,6.3),{h:2.1,color:0xa4a8ab,r:.06})),
  prop(39,10,t=>{const c=0x35302c;fence(t,run(33,46,7.2),{type:'bars',h:1.9,color:c,post:3,postColor:0x4b2f27});fence(t,[F(39,7.2),F(39,24)],{type:'bars',h:1.45,color:c,post:2.8})}),
  // Long low shed of dark boards and the walnut in front of it, right of the road, 78-80 s.
  prop(-16,10,t=>{lay(t,F,-23,-9.5,3.35,13,[LIFT-.06,.14],field,{n:3,rag:[.3,.5],alt:0x6a5c45,mix:.5});const k=own(t,'thing',F(-15.5,10.2),{species:'shed',height:2.6});if(k)garage(k,F(-11,7.6),F(-20.5,7.6),4.6,2.2,{c:0x5d4f45,roof:'flat',rise:.35,rc:0x6b625a,share:.3,gate:0x4b4039,rust:0})}),
  prop(-23.5,7.6,t=>tree(t,F(-23.5,7.6),{h:6.4,r:3.3,form:'orchard',bark:0x5b534a})),
  prop(-9.6,8.5,t=>shrub(t,F(-9.8,8.5),2,1.5,0x4f443a)),
  // Broken concrete slabs in the grass, 85-86 s.
  prop(14,11.5,t=>{if(!t.detail)for(const [s,d,a,l,w,y] of [[12,10.5,.3,3,1.2,.1],[14.5,11.5,-.5,2.6,1.1,.35],[17,11,1,2.4,1,.1],[18.5,12.5,.2,2.8,1.2,.25]]){const [u,v]=ahead(s);box(t,F(s,d),[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)],l,w,y-.2,y+.22,0x77736a,0x817d73)};box(t,F(36.5,11),ahead(36),1.8,.5,0,.5,0xb9b6ad)}),
  // Concrete wall between the garages and the gates, its steel post, 95-99 s.
  prop(92.5,10,t=>{
   fence(t,[F(89.8,12.2),F(91.4,11.1),F(94.9,8.3)],{type:'concrete',h:2.25,color:0x88857c,post:9})
   const o=F(95.1,8.1),k=own(t,'thing',o,{species:'pole',height:3.3});if(k&&!k.detail)box(k,o,ahead(95),.14,.14,-.2,3.3,0xa4a7a8)
   // Open leaf pushed back along the cabin and the bundle of cables on bent pipes.
   gate(t,F(99.9,8.6),F(99.9,12.2),{h:1.7,n:1})
   if(t.detail)return
   const P=(s,d,h)=>{const [x,z]=F(s,d);return [x,t.ground(x,z)+h,z]}
   tube(t,P(99.7,12.6,0),P(99.7,12.6,4.5),.045,0x55595a,5);tube(t,P(99.7,12.6,4.5),P(89,13,5),.05,0x2f3032,5);tube(t,P(99.7,12.6,4.42),P(94,12.8,4.55),.035,0x2f3032,4);tube(t,P(94,12.8,4.55),P(89,13,4.9),.035,0x2f3032,4);tube(t,P(89,13,3),P(89,13,5),.045,0x55595a,5)
   tube(t,P(99.7,12.6,4.4),P(101,12,2.9),.03,0x2f3032,4)
  }),
  prop(102.3,10.4,cabin),
  prop(108,8.3,t=>gate(t,F(104.9,8.2),F(111.6,8.2),{h:1.75,color:0x86878b})),
  // Railings on a broken white kerb with the banner and the tyre-shop board, 101 s.
  prop(119,8.2,t=>{
   fence(t,run(111.8,126.6,8.2,15),{type:'bars',h:1.75,color:0x8f9090,post:2.9})
   if(!t.detail)for(let s=111.5;s<126;s+=1.6)box(t,F(s+.8,7.6),ahead(s),1.45,.28,-.1,.16+.14*rnd(s),0xaaa89f,0xb8b6ad)
   const a=F(117.3,8.05),b=F(113.2,8.05),y=t.ground(...F(115,8)),w=wall(t,a,b,y)
   if(!t.detail){w.slab(0,w.W,.45,1.6,0,.05,0xd2d2d0);w.face(.25,w.W-.25,1.12,1.38,.07,0x62666b);w.face(.25,w.W-.25,.62,1,.07,0x62666b)
    const q=wall(t,F(120.3,8.05),F(118.4,8.05),y);q.slab(0,1.9,.3,1.55,0,.05,0x2d5148);q.face(.3,1.7,1.25,1.42,.07,0xa5463c);q.face(.2,1.3,.98,1.14,.07,0xc9c9c2)}
  }),
  prop(122.5,10.3,t=>birch(t,F(122.5,10.3),10.5,2.5)),
  // Dark boarded yard fence and bushes past the grey house, 97 and 101-103 s.
  prop(127,14,t=>{fence(t,[F(126.9,9.5),F(126.9,19.6)],{type:'solid',h:1.9,color:0x3e3b37});for(const [s,d,h] of [[124.5,13,3.4],[125,17,4],[129,13,5],[132.5,11.5,5.5],[136,12,6]])shrub(t,F(s,d),h,h*.45,0x51463d)}),
  // Mesh gate and the wall of waffle slabs with cracks, 104-106 s.
  prop(130,8.2,t=>gate(t,F(127.2,8.2),F(133,8.2),{h:2.3,mesh:true,color:0x9ba1a6,r:.055})),
  prop(143,8.2,t=>waffle(t,133.2,151.2,8.3)),
  ...[[134,13,8.5,2.8],[137,12.2,9,3],[140,14,9.5,2.8],[143,12.3,8,2.8],[145.5,14.5,9.5,3],[149,12.5,9,3.2],[152,15.5,8,2.8]].map(([s,d,h,r])=>prop(s,d,t=>tree(t,F(s,d),{h,r,form:'upright'}))),
  prop(139,6.4,t=>{tree(t,F(145.3,7.1),{h:3.8,r:1.1});shrub(t,F(140,6.6),1,.6);shrub(t,F(136,6.5),.8,.5)}),
  prop(147,10.5,t=>pole(t,F(147,10.5),{h:8,color:0x4b4742})),
  // Brick garage with the steep dark roof and the small coloured ones, 104-109 s.
  prop(155,11.5,t=>{
   const o=F(155.5,11.5);if(!(t=own(t,'thing',o,{species:'garage',height:3.8})))return
   const y=t.ground(...F(155,8.4)),a=F(158.6,8.4),b=F(152.6,8.4),w=wall(t,a,b,y),W=w.W,P=w.pt,D=6.5,rc=0x3f3e3c
   if(t.detail){for(let h=.2;h<2.7;h+=.24)w.face(3.3,W,h,h+.02,.02,0x4f3c32);for(let h=2.75;h<3.3;h+=.12)t.quad(P(W+.02,h,0),P(W+.02,h,-D),P(W+.02,h+.02,-D),P(W+.02,h+.02,0),0x8b8982,1);w.face(1.5,1.53,.1,2.4,.06,0x5a7076);w.face(2.1,2.5,1.75,2.15,.06,0x4b5860);return}
   w.face(0,3.2,-.5,2.9,0,0xaaa79e);w.face(.35,2.65,.05,2.45,.04,0xa6b8bc);w.face(3.2,W,-.5,2.7,0,0x745145);w.face(3.2,W,2.7,3.25,.02,0xbab8b0);w.face(3.8,5.3,.05,1.7,.03,0x282524);w.face(5.55,W,-.3,2.2,.08,0xb4b5b3)
   for(const [s,c] of [[0,0x9b988f],[W,0x8b8a84]])t.quad(P(s,-.5,0),P(s,-.5,-D),P(s,s?3.45:3.1,-D),P(s,s?3.45:3.1,0),c,1,.8);t.quad(P(0,-.5,-D),P(W,-.5,-D),P(W,3.1,-D),P(0,3.1,-D),0x8b8a84,1,.8)
   t.quad(P(-.6,2.75,1),P(2.4,4.05,1),P(2.4,4.05,-D-.4),P(-.6,2.75,-D-.4),rc,1,.9);t.quad(P(2.4,4.05,1),P(W+.5,3.5,.5),P(W+.5,3.5,-D-.4),P(2.4,4.05,-D-.4),rc,1,1)
   t.tri(P(-.4,2.8,.9),P(3.3,2.8,.9),P(2.4,4,.9),0x5a3530,1,.9);t.tri(P(2.4,4,.02),P(W,3.25,.02),P(2.4,3.2,.02),0xb5b3ab,1,.9);t.quad(P(0,2.7,.02),P(W,2.7,.02),P(W,3.5,.02),P(0,3.3,.02),0xb5b3ab,1,.9)
  }),
  ...[[159.4,2.1,{c:0x988385,rc:0x6b6460}],[161.7,2.2,{c:0x8c9a8a,rc:0x6b6b62}],[164.1,2.4,{c:0xbfc2c1,rc:0x7b7a75}],[166.7,2.3,{c:0x7f5443,rc:0x664a40}],[169.2,2.3,{c:0x6f463b,rc:0x664a40}],[171.7,2.6,{c:0xa9abaa,side:0x8f9290,rc:0x4a4946,rise:.8}],[174.5,2.2,{c:0xc6c8c7,rc:0x85847f}],[176.9,2.2,{c:0x3b3a38,side:0xb9bab8,gate:0xc0c1bf,rc:0x77756f}]].map(([s,w,o],i)=>prop(s+w/2,10.5,t=>{
   const d=8.6;if(t=own(t,'thing',F(s+w/2,d+2.5),{species:'garage',height:2.4}))garage(t,F(s+w,d),F(s,d),5.4,2.1+.12*(i%3),{rise:.45,...o})})),
  // Left verge: bushes and fruit trees before the side street, 80-84 s (the lamp post stands in s25).
  ...[[-21.5,-8.6,5.4,2.7],[-17,-9.5,5.5,2.5],[-5.5,-8.2,5,2.1]].map(([s,d,h,r])=>prop(s,d,t=>tree(t,F(s,d),{h,r,form:'orchard'}))),
  prop(-14,-7,t=>{for(const [s,d,h,r] of [[-20,-6,1.3,1.2],[-22.5,-7,1.6,1.4],[-13,-6.8,1.7,1.4],[-11,-8,2.4,1.6],[-7,-7,2,1.5]])shrub(t,F(s,d),h,r,0x554439);verge(t,run(-24,-9.5,-5.6),{w:3.4,h:.5,color:0x7b6c4b,green:.35,step:.4})}),
  // Willow bushes and high weeds at the corner before the first garage, 82-85 s.
  prop(9,-9,t=>{lay(t,F,4.2,12.4,-20,-3.35,[.14,LIFT+.02],field,{n:6,rag:[.3,.3],alt:wild})
   for(const [s,d,h,r] of [[9.4,-9,4.6,2.6],[10.2,-11.5,3.6,2],[7,-13,3.8,2.1],[8.7,-16,3,1.8]])tree(t,F(s,d),{h,r,form:'orchard'})
   for(const [s,d,h,r] of [[8.4,-8.2,1.9,1.6],[10.5,-9.6,2.3,1.5],[9.5,-10.5,2.6,1.7],[7.6,-12,1.9,1.5],[6.8,-14,1.8,1.3],[8.6,-17,1.6,1.3]])shrub(t,F(s,d),h,r,0x4f443a);verge(t,[F(6.8,-6),F(6.8,-17)],{w:2.6,h:.6,color:0x83734c,green:.25,step:.25});verge(t,run(6,12.4,-6),{w:2,h:.45,color:0x7d7049,green:.4,step:.3})}),
  // Green slatted bench under the fruit trees, 80-81 s.
  prop(-23,-10.5,t=>{const o=F(-23,-10.8);if(!(t=own(t,'thing',o,{species:'bench',height:.9}))||t.detail)return;const u=ahead(-23),c=0x49604a
   for(const e of [-.25,0,.25])box(t,F(-23,-10.8+e),u,3.2,.14,.42,.47,c);for(const h of [.62,.8])box(t,F(-23,-11.15),u,3.2,.05,h,h+.1,c);for(const s of [-24.2,-21.8])box(t,F(s,-10.9),[-u[1],u[0]],.6,.08,-.1,.44,0x3c4a3d)}),
  // Tall trees behind the garages: one broad crown and the acacias that keep dry pods, 85-96 s.
  prop(50,-22,t=>tree(t,F(50,-22),{h:13.5,r:5.6,form:'broad',mistletoe:false})),
  ...[[60,-19,8.5,2.2],[67,-18.5,11,3.4],[72,-19,9.5,3],[79,-18.5,7,2.9]].map(([s,d,h,r],i)=>prop(s,d,t=>{tree(t,F(s,d),{h,r,mistletoe:false});if(i===1||i===2)pods(t,F(s,d),h,r)})),
  // Thin steel mast with the cable across the road to the pipes, 91-97 s.
  prop(76.5,-15,t=>{const a=F(76.5,-15.3),b=F(89,13),k=own(t,'thing',a,{species:'pole',height:7});if(!k||k.detail)return
   const p=[a[0],k.ground(...a)+6.9,a[1]],q=[b[0],k.ground(...b)+5,b[1]];tube(k,[a[0],p[1]-7.2,a[1]],p,.06,0x5b5552,5)
   const f=i=>p.map((v,j)=>v+(q[j]-v)*i-(j===1?3*i*(1-i):0));for(let i=0;i<8;i++)tube(k,f(i/8),f((i+1)/8),.016,0x383838,3)}),
  // Poles of the line to the houses, seen over the roofs at 86-88 and 102-103 s.
  prop(14,27,t=>pole(t,F(14,27),{h:8.5,color:0x5b5650})),
  prop(127,-22,t=>pole(t,F(127,-22),{h:8.5,color:0x55504a})),
  prop(135,0,t=>wires(t,[F(127,-22),F(147,10.5)],{h:7.8,count:3,gap:.25,sag:.6})),
  // Past the yellow shed: bushes on both sides of the side street, 103-109 s.
  prop(140,-9,t=>{for(const [s,d,h,r] of [[138.8,-8.6,2.6,1.6],[140.5,-11.5,3.2,1.9]])shrub(t,F(s,d),h,r,0x55483b)}),
  prop(170,-8,t=>{for(const [s,d,h,r] of [[165,-7.5,2.2,1.9],[168,-9,2.8,2.2],[172,-8,2.4,2],[176,-9,2.6,2.1]])shrub(t,F(s,d),h,r,0x57493b);for(const [s,d,h,r] of [[164.5,-10,2.6,2],[167,-6.9,1.7,1.7],[170,-7.3,2.2,1.9],[171,-10.5,3.1,2.2],[174,-7,1.8,1.8],[174.5,-11,3,2.1],[178.5,-7.4,2,1.8],[180,-10,2.8,2]])shrub(t,F(s,d),h,r,0x4b4036)
   lay(t,F,163,183,-15,-4.2,[.2,.3],0x5f573f,{n:5,rag:[.5,.4],alt:0x544a39});verge(t,run(163,183,-9.5),{w:7,h:.9,color:0x6d6048,green:.15,step:.3});verge(t,run(163,183,-5.6),{w:3,h:.6,color:0x7f7250,green:.35,step:.35})}),
  ...[[166,-12,6.5,2.5],[170.5,-10.5,7.5,2.6],[175,-9.5,6,2.8],[179,-9.3,5.5,2.6]].map(([s,d,h,r])=>prop(s,d,t=>tree(t,F(s,d),{h,r}))),
 ],trees:[]}
// Dry bunches of pods in the crown.
function pods(t,[x,z],h,r){
 if(t.detail)return
 const y=t.ground(x,z)
 for(let i=0;i<170;i++){const a=rnd(i,1)*2*PI,k=.42+.52*rnd(i,2),d=r*.95*Math.sqrt(rnd(i,3))*(1.25-k*.75),s=.13+.14*rnd(i,4),X=x+d*cos(a),Z=z+d*sin(a),Y=y+h*k
  t.tri([X-s*cos(i),Y,Z-s*sin(i)],[X+s*cos(i),Y+.05,Z+s*sin(i)],[X+.08,Y-s*1.9,Z],0x3b3128,1,.8+.4*rnd(i,5))}
}
// Wall of concrete panels with a grid of raised diamonds, s from a to b at d; one panel leans out of line.
function waffle(t,a,b,d){
 const o=F((a+b)/2,d);if(!(t=own(t,'fence',o,{species:'concrete',height:2.35,width:b-a,line:run(a,b,d,99)})))return
 const n=6,L=(b-a)/n,c=0x8b8a7f
 for(let i=0;i<n;i++){
  const off=i===3?.16:0,A=F(a+(i+1)*L-.05,d+off),B=F(a+i*L+.05,d+off),w=wall(t,A,B,t.ground(...F(a+(i+.5)*L,d))),H=2.4-.08*(i%3)
  if(!t.detail){
   w.face(0,w.W,-.4,H,0,c,.95+.08*rnd(i));t.quad(w.pt(0,-.4,-.14),w.pt(w.W,-.4,-.14),w.pt(w.W,H,-.14),w.pt(0,H,-.14),c,1,.8);w.slab(-.03,w.W+.03,H,H+.1,-.18,.06,0x6a675d)
   for(const s of [0,w.W])t.quad(w.pt(s,-.4,-.14),w.pt(s,-.4,0),w.pt(s,H,0),w.pt(s,H,-.14),0x6c6a61,1,.75)
   w.face(-.12,0,-.3,H+.05,-.05,0x45423c)
  }else{
   for(let j=0;j<5;j++)for(let q=0;q<8;q++){const x=w.W*(q+.5)/8,y=.3+j*.4+.18,s=.19,m=w.pt(x,y,.035),e=[[x-s,y],[x,y-s],[x+s,y],[x,y+s]].map(([u,v])=>w.pt(u,v,.006));for(let k=0;k<4;k++)t.tri(e[k],e[(k+1)%4],m,c,1,[.84,.88,1.02,1.06][k])}
   if(i===3||i===1){let p=[w.W*.1,H];for(let j=0;j<6;j++){const q=[p[0]+.25*rnd(i,j)-.05,p[1]-.36];w.bar(p,q,.06,.02,0x35322c);p=q}}
   for(let q=0;q<5;q++){const x=w.W*rnd(q,i),s=.15+.2*rnd(i,q);t.tri(w.pt(x-s,H,.012),w.pt(x+s,H,.012),w.pt(x,H-.5-rnd(q,i+4),.012),0x64645a,1,.9)}
  }
 }
}
