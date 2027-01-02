// Fourth drive, 305-360 s: the street west from (-757,-379) to (-1050,-256), its south side.
// Three nine-storey blocks stand end-on to the street with brick lattice on the ends and shops
// at their feet, 325-346 s; canopies on posts run between the shops, 328-342 s; the shop with
// the hipped roof 346-350 s; the long nine-storey block behind junipers 347-360 s; kerb, lawn,
// walk, bays, poles with limewashed feet, zebras and trees all along.
// The map marks at 327-347 s lag 15-28 m behind the car: fitted to the corners of the blocks.
// Estimated: storey heights, west flanks and south sides (plain continuation), depth of the
// canopies, tree positions (3 m), and the six-storey curved blocks, of which only tops show.
import {box,tube,tree,birch,shrub,spruce,fence,hedge,pole,sign,wires,grassTuft,shade,own} from '../props.js?v=sv24'
import {block} from '../block.js?v=sv24'
import {rnd,lay,blot,way} from './s07.js?v=sv24'
const {max,min,hypot,ceil,cos,sin,PI,round,abs}=Math
// Street frame: s metres west of the junction, o metres to the south of the centreline.
const line=way([[-756.88,-378.99],[-819.29,-354.18],[-887.26,-325.89],[-1026.78,-266.2],[-1102.71,-232.87]])
const R=(s,o=0)=>line(s,-o)
const dirs=(s,o=0)=>{const a=R(s-.5,o),b=R(s+.5,o);return [b[0]-a[0],b[1]-a[1]]}
const grass=0x65703f,leaf=0x6b5f45,pale=0x77784f,stone=0x99958a,asphalt=0x706f6b,paving=0x85827a
const brickwork=0xb9b7ae,darkRoof=0x34322f
// ---------- walls ----------
// Facade between a (left) and b (right as seen from outside): s along it, h up, d outwards.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]],lit=.86+.1*abs(u[0])+.04*-n[1]
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z*lit)
 const slab=(l,r,h,k,d,D,c,under=true)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);if(under)t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {W,u,n,pt,face,slab}
}
// Walls of an outline, each from its left to its right end, whatever way the ring turns.
function walls(t,p,y){
 const turn=p.reduce((m,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return m+a*d-b*c},0)
 return p.map((a,i)=>{const b=p[(i+1)%p.length];return turn>0?wall(t,a,b,y):wall(t,b,a,y)}).filter(w=>w.W>.1)
}
// ---------- nine-storey blocks ----------
const H0=1,ST=2.85,panes=[0x47545c,0x53616a,0x3d4a52,0x5d676b],white=0xe7e5de
const wide={w:3,n:2,g:3.5,b:3.5,L:4.3,S:2.4,'.':1}
// w window, n narrow window, g glazed balcony, b balcony open or glazed by turns,
// L loggia glazed from wall to wall, S stairwell: dark strip of glass over an entrance.
function front(t,w,plan,N,seed,{door=true}={}){
 const sum=[...plan].reduce((a,c)=>a+wide[c],0),k=w.W/sum;let s=0
 for(const [i,c] of [...plan].entries()){
  const B=wide[c]*k,m=s+B/2;s+=B
  if(c==='.')continue
  if(c==='S'){
   if(!t.detail){
    w.slab(m-1.05,m-.75,H0+ST,H0+N*ST+1,0,.3,shade(brickwork,.93));w.slab(m+.75,m+1.05,H0+ST,H0+N*ST+1,0,.3,shade(brickwork,.93))
    for(let f=1;f<N;f++)w.face(m-.42,m+.42,H0+f*ST-.2,H0+f*ST+2.2,.05,0x3b4349)
    if(door){w.face(m-.75,m+.75,.1,2.35,.06,0x51463d);w.slab(m-1.6,m+1.6,2.55,2.75,0,1.7,0x6f6b64);w.slab(m-1.5,m+1.5,-1,.12,0,1.6,0x95918a)
     for(const e of [-1.45,1.3])w.slab(m+e,m+e+.15,.1,2.55,1.4,1.55,0xa98a84)}
   }else for(let f=1;f<N;f++){w.face(m-.42,m+.42,H0+f*ST+.95,H0+f*ST+1.03,.07,0x8a8a84);w.face(m-.03,m+.03,H0+f*ST-.2,H0+f*ST+2.2,.07,0x77787a)}
   continue
  }
  for(let f=0;f<N;f++){
   const r=rnd(seed+i*3.1,f*7.7),h=H0+f*ST,g=panes[(r*97|0)%4],frame=r<.14?0x85705c:white
   const half=c==='n'?.42:c==='L'?B/2-.3:c==='w'?.78:.72
   if(c==='L'){ // long glazed loggia with a pale sill band
    if(!t.detail){
     if(r<.12){w.face(m-half,m+half,h+.95,h+2.45,.04,0x34383a);w.face(m-half,m+half,h+.1,h+.95,.05,shade(brickwork,.9));continue}
     w.face(m-half,m+half,h+.95,h+2.5,.05,r<.3?0xa9a397:white)
     const q=5,z=2*half/q;for(let j=0;j<q;j++)w.face(m-half+j*z+.07,m-half+(j+1)*z-.07,h+1.05,h+2.4,.07,panes[(j+f)%4])
     w.slab(m-half-.08,m+half+.08,h+.78,h+.92,0,.16,0x807b71,false)
    }else w.face(m-half,m+half,h+1.98,h+2.03,.08,white)
    continue
   }
   const bal=(c==='g'||c==='b')&&f>0,glazed=bal&&(c==='g'?r<.86:r<.4)
   if(!t.detail){
    if(!glazed){w.face(m-half,m+half,h+.8,h+2.3,.04,frame);w.face(m-half+.08,m+half-.08,h+.88,h+2.22,.055,g)}
    if(bal){
     const l=m-1.45,e=m+1.45,col=[0xc9c8c1,0xb2ada0,0xd7d5cd,0xa39c8c,0xbfc1bf][(r*53|0)%5]
     w.slab(l-.06,e+.06,h-.12,h+.03,0,1.12,0x8b867b);w.slab(l,e,h+.03,h+1,0,1.06,col,false)
     if(glazed){const F=r<.1?0x74604f:white;w.slab(l,e,h+1,h+2.45,0,1.04,F,false);for(let j=0;j<4;j++)w.face(l+j*.725+.05,l+j*.725+.675,h+1.08,h+2.32,1.055,panes[(j+f)%4]);for(const [x,d] of [[l-.01,0],[e+.01,0]])t.quad(w.pt(x,h+1.08,.1),w.pt(x,h+1.08,.96),w.pt(x,h+2.32,.96),w.pt(x,h+2.32,.1),g,1,.85)}
     if(f===N-1)w.slab(l-.15,e+.15,h+2.55,h+2.7,0,1.25,0x6d685f)
    }
   }else if(!glazed){
    w.face(m-.03,m+.03,h+.85,h+2.25,.07,frame);w.face(m-half-.06,m+half+.06,h+.72,h+.8,.1,0x8d887c)
   }else w.face(m-1.45,m+1.45,h+.5,h+.53,1.075,0x8d8a82)
  }
 }
}
// Lattice brick panel: rows of dark hollows between pale bricks.
function lattice(t,w,l,r,h,H){
 if(t.detail)return
 w.face(l,r,h,H,.03,0xaca799)
 const n=round((r-l)/.52),m=round((H-h)/.44),a=(r-l)/n,b=(H-h)/m
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const s=l+(i+(j%2?.5:0))*a,e=min(r,s+a*.9),y=h+j*b
  t.tri(w.pt(s,y+b*.55,.045),w.pt(e,y+b*.55,.045),w.pt((s+e)/2,y+b*.08,.045),0x726d60,1,.95)
  if(!(j%2)&&i%2)t.tri(w.pt(s,y+b*.95,.045),w.pt(e,y+b*.95,.045),w.pt((s+e)/2,y+b*.6,.045),0xc8c4b5,1,.95)
 }
}
function shell(p,t,ws,y,N){
 const e=H0+N*ST+1.35,low=min(...p.map(q=>t.ground(...q)))-y-1
 if(!t.detail)t.fill(p,(a,b,c)=>t.tri([a[0],y+e-.5,a[1]],[b[0],y+e-.5,b[1]],[c[0],y+e-.5,c[1]],0x66645e,2))
 for(const w of ws){
  if(!t.detail){
   w.face(0,w.W,low,e,0,brickwork);w.face(0,w.W,low,H0-.1,.04,0x86796b);w.slab(-.05,w.W+.05,e-.1,e,-.3,.1,0x77736a)
   if(w.W<9)continue
   // Attic stepped over every second bay, with slits for the loft.
   const n=w.W<15?1:round(w.W/6.5),z=w.W/n
   for(let j=0;j<n;j++){
    if(n>1&&j%2===0){w.slab(j*z+.1,j*z+z-.1,e,e+.62,-.35,.06,shade(brickwork,.97));w.slab(j*z,j*z+z,e+.62,e+.72,-.4,.12,0x6f6b63)}
    if(n>1)for(let q=-2;q<3;q++)w.face(j*z+z/2+q*.34-.07,j*z+z/2+q*.34+.07,e-.85,e-.3,.02,0x3f3f3d)
   }
   // Uneven brick and repairs.
   for(let i=0;i<w.W/3;i++){const c=1+(w.W-2)*rnd(i,w.W),h=2+(e-5)*rnd(i,w.W+1),q=min(.4+rnd(i,2),c,w.W-c);w.face(c-q,c+q,h,h+.3+.8*rnd(i,4),.008,shade(brickwork,.94+.1*rnd(i,5)))}
  }else if(w.W>9)for(let f=1;f<=N;f++)w.face(0,w.W,H0+f*ST-.02,H0+f*ST+.02,.01,0x9c9788)
 }
 return e
}
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// Side facing one way: the walls whose outward normal points along d.
const facing=(ws,d,least=9)=>ws.filter(w=>w.W>least&&w.n[0]*d[0]+w.n[1]*d[1]>.8)
const east=[.915,-.403],north=[.403,.915],neg=v=>v.map(q=>-q)
// Pale render over whole flats, seen on the lower floors of every flank.
const patch=(t,w,l,r,f,c,d=.02)=>{if(!t.detail)w.face(l,r,H0+f*ST-.1,H0+(f+1)*ST-.1,d,c)}
// Block standing end-on: shop() draws the ground floor of its street end.
const endOn=(at,shop,o={})=>({at,draw(p,t){
 const y=top(t,p),ws=walls(t,p,y),N=9;shell(p,t,ws,y,N)
 const along=(d)=>facing(ws,d,15).sort((a,b)=>b.pt(b.W/2,0)[2]-a.pt(a.W/2,0)[2])
 along(east).forEach((w,i)=>{front(t,w,i?'Lg.nnw.L':'w.nn.gL',N,at[0]+i)
  patch(t,w,w.W*.42,w.W*.72,1,0xc9c8c0);patch(t,w,w.W*.1,w.W*.3,2+i,0xc4c0a8)})
 along(neg(east)).forEach((w,i)=>front(t,w,'wbwSwgww',N,at[0]+7+i))
 const end=facing(ws,north)[0],W=end.W
 o.render?.(t,end)
 for(const [h,H] of o.lattice||[[H0+ST+.3,H0+N*ST+.6]])lattice(t,end,W*.34,W*.75,h,H)
 for(let f=1;f<N;f++){const m=W*.88,h=H0+f*ST
  if(!t.detail){end.face(m-.62,m+.62,h+.8,h+2.3,.06,white);end.face(m-.54,m+.54,h+.88,h+2.22,.075,panes[f%4])}else{end.face(m-.03,m+.03,h+.88,h+2.22,.09,white);end.face(m-.7,m+.7,h+.7,h+.78,.12,0x8d887c)}}
 for(const w of facing(ws,neg(north)))lattice(t,w,w.W*.34,w.W*.7,H0+ST,H0+N*ST+.4)
 shop(t,end,y)
}})
// Ribbed dark fascia shared by the shop canopies.
function fascia(t,w,l,r,h,d,D){
 if(!t.detail){w.slab(l,r,h,h+.62,d,D,darkRoof);for(let k=0;k<3;k++)w.slab(l-.05,r+.05,h+.06+k*.2,h+.14+k*.2,D,D+.07,0x5f5a54,false)}
}
function rail(t,w,l,r,d,h0,h1=h0,c=0x8d9193){
 if(t.detail)return
 const n=max(1,round((r-l)/1.3)),q=(k,h)=>w.pt(l+(r-l)*k/n,h0+(h1-h0)*k/n+h,d)
 for(let i=0;i<=n;i++)tube(t,q(i,0),q(i,.9),.025,c,4)
 for(const h of [.5,.9])tube(t,q(0,h),q(n,h),.022,c,4)
}
const opening=(t,w,l,r,h,H,d,frame,c,n=2)=>{if(!t.detail){w.slab(l,r,h,H,d-.02,d+.05,frame,false);for(let i=0;i<n;i++){const z=(r-l)/n;w.face(l+i*z+.06,l+(i+1)*z-.06,h+.07,H-.07,d+.065,c)}}}
const low=-1
// First shop, 325-328 s: yellow-green render, closed mauve shutters, tiled porch at its corner.
function shopA(t,w){
 const c=0xc5c6a6,W=w.W
 if(t.detail)return
 w.slab(-2.9,W+.1,low,3.2,-.02,2.3,c);w.slab(-2.9,-.02,low,3.2,-6.5,2.3,c)
 w.slab(-3,W+.2,low,.3,2.2,2.38,0x3f3e3c);fascia(t,w,-3.6,W+.9,3.2,-.1,3.3)
 t.quad(w.pt(-3.6,3.82,3.3),w.pt(W+.9,3.82,3.3),w.pt(W+.9,4.5,0),w.pt(-3.6,4.5,0),darkRoof,2,1)
 for(const [l,r] of [[.5,2.6],[5,7.2],[10,11.4]])w.slab(l,r,1,2.6,2.28,2.36,0x8b8692)
 w.face(W*.72,W+.1,2.75,3.12,2.4,0x2f2d2d)
 // Porch over the door on the yard side.
 const q=(s,h,d)=>w.pt(s,h,d)
 t.quad(q(-6.1,2.65,2.9),q(-6.1,2.65,-5.6),q(-2.9,3.9,-4.9),q(-2.9,3.9,2.3),0x33312f,2,.95)
 t.quad(q(-6.1,2.5,2.9),q(-6.1,2.5,-5.6),q(-6.1,2.68,-5.6),q(-6.1,2.68,2.9),0x55504b,1,.9)
 t.tri(q(-6.1,2.65,2.9),q(-2.9,2.65,2.3),q(-2.9,3.9,2.3),0x4a4643,1,.9)
 for(const d of [2.7,-1.4,-5.4])tube(t,q(-5.9,-.5,d),q(-5.9,2.7,d),.045,0xb9b7ae,5)
 t.quad(q(-2.95,0,-2.6),q(-2.95,0,-1.4),q(-2.95,2.1,-1.4),q(-2.95,2.1,-2.6),0x8d8a92,1,.9)
 t.quad(q(-2.95,.9,-.2),q(-2.95,.9,1),q(-2.95,2.2,1),q(-2.95,2.2,-.2),0x8b8692,1,.9)
}
// Second shop, 332-336 s: brick-pink with brown bands on the left, lilac on the right.
function shopB(t,w){
 const W=w.W,m=W*.5,D=1.7
 if(t.detail)return
 w.slab(0,m,low,3.2,-.02,D,0xa98a82);w.slab(m,W,low,3.2,-.02,D,0xa5a3b3)
 for(const h of [.35,1.45,2.55])w.slab(0,m,h,h+.28,D-.05,D+.06,0x5b4038,false)
 w.face(.2,m-.1,2.72,3.1,D+.08,0x2c2b2c);fascia(t,w,-1.2,W+1.2,3.2,-.1,3.1)
 opening(t,w,.5,1.6,.15,2.4,D+.06,0xe2e0da,0x59656b,1);opening(t,w,3,5,.95,2.35,D+.06,white,0x4e4b63)
 opening(t,w,W-1.9,W-.8,.5,2.55,D,0xdedcd6,0xcfcdc7,1);w.slab(W-4.2,W-3.2,1,2.5,D,D+.05,0x2f2e33)
 w.slab(W-2.3,W-.5,2.72,2.98,D,D+.12,0x232326);w.slab(m-.9,m-.2,2.5,3,D,D+.3,0xd8d6cf)
 // Platform with steps and handrails.
 w.slab(0,W,low,.12,D,D+1.5,0x8f8c85)
 for(let i=0;i<4;i++)w.slab(W-2.4,W-.4,low,.48-i*.12,D+i*.32,D+.34+i*.32,0x8b8f94)
 rail(t,w,W-4.6,W-2.5,D+1.2,.1,.48);rail(t,w,.1,2.6,D+1.3,.1)
}
// Third shop, 342-346 s: dark grey with violet boards by the door, yellow on the right.
function shopC(t,w){
 const W=w.W,m=W*.62,D=1.7
 if(t.detail)return
 w.slab(0,m,low,3.2,-.02,D,0x6f6e78);w.slab(m,W,low,3.2,-.02,D,0xc9ad4c);w.slab(-.05,W+.05,low,.35,D-.1,D+.07,0x54545a)
 fascia(t,w,-1.2,W+.5,3.2,-.1,2.9)
 for(const l of [.25,2.55])w.slab(l,l+.75,.35,3,D,D+.06,0x473b66);opening(t,w,1.1,2.45,.35,2.6,D+.02,0xd9d8d4,0xb7bcc2)
 w.face(.25,3.3,2.7,3.1,D+.08,0x50456d)
 opening(t,w,4.6,6.3,1,2.35,D+.02,white,0x515d64);w.slab(m+.4,W-.9,2.55,3.1,D,D+.05,0x4b3a30);w.slab(W-1.4,W-.6,2.4,2.95,D,D+.34,0xdbd9d2)
 w.slab(0,W*.8,low,.2,D,D+1.9,0x6b6a6c);for(let i=0;i<2;i++)w.slab(0,3.6,low,.13-i*.1,D+1.9+i*.33,D+2.25+i*.33,0x605f61)
 rail(t,w,3.8,W*.8,D+1.8,.2)
}
// ---------- canopies between the shops ----------
// Flat ribbed roof on paired concrete posts from s=a to b, o from l to r. Posts keep off the lanes.
function canopy(t,a,b,l,r,h,posts,y0){
 if(t.detail)return
 const y=y0??t.ground(...R((a+b)/2,(l+r)/2)),p=(s,o,k)=>{const q=R(s,o);return [q[0],y+k,q[1]]}
 const f=(s,o,S,O,k,K,c,z)=>t.quad(p(s,o,k),p(S,O,k),p(S,O,K),p(s,o,K),c,1,z)
 const ring=(e,k,K,c)=>{f(a-e,l-e,b+e,l-e,k,K,c,.95);f(b+e,l-e,b+e,r+e,k,K,c,.8);f(b+e,r+e,a-e,r+e,k,K,c,.82);f(a-e,r+e,a-e,l-e,k,K,c,.86)}
 ring(0,h,h+.75,0x4a453f);for(let i=0;i<4;i++)ring(.09,h+.06+i*.19,h+.14+i*.19,i%2?0x7a746b:0x69635b)
 t.quad(p(a-.1,l-.1,h+.76),p(b+.1,l-.1,h+.76),p(b+.1,r+.1,h+.76),p(a-.1,r+.1,h+.76),0x45423e,2,1)
 t.quad(p(a,l,h),p(b,l,h),p(b,r,h),p(a,r,h),0x8a857a,1,.55)
 for(const s of posts)for(const o of [l+.5,r-.6]){const q=R(s,o);box({...t,ground:()=>y},q,dirs(s),.34,.34,-.6,h,rnd(s,o)<.4?0x8a9078:0x98948a)}
}
const slabWall=(t,s,o,S,O,h,c,w=.3)=>{if(t.detail)return;const a=R(s,o),b=R(S,O);box(t,[(a[0]+b[0])/2,(a[1]+b[1])/2],[b[0]-a[0],b[1]-a[1]],hypot(b[0]-a[0],b[1]-a[1]),w,-.5,h,c,shade(c,.8))}
function arcadeA(t){
 canopy(t,155.5,181,21.6,26.6,3,[158.5,161.8,170.2,174.4,179])
 // Plastered brick screen and the mossy concrete niche beside it, 329-332 s.
 slabWall(t,181.5,21.5,184.6,21.5,3.3,0x8f6c59);slabWall(t,181.5,21.5,181.5,26.8,3.3,0x82654f)
 slabWall(t,186.2,22.5,189.3,22.5,3,0x818a7d);slabWall(t,189.3,22.5,189.3,27,3,0x747c70)
 canopy(t,184.6,189.8,22.3,26.8,2.9,[])
}
// The two pavilions are mapped: open sheds with a dark back wall, 331-334 and 339-342 s.
const pavilion=(at,a,b,y)=>({at,draw(p,t){
 const g=t.ground(...R((a+b)/2,26))
 canopy(t,a,b,23,29.6,3.25,a<220?[a+.6,a+5,a+9.3]:[a+.6,a+6.2,b-1.2],g)
 slabWall(t,b-.3,23.6,b-.3,29.2,3.2,y?0xbda452:0x57504a);if(y)slabWall(t,b-3.4,29.2,b-.3,29.2,3.2,0xc0a856);else slabWall(t,b-3.6,29.2,b-.3,29.2,3.2,0x57504a)
}})
function arcadeB(t){
 canopy(t,217.6,240,21.2,26.2,3,[219,222.3,231.6,235.5,239.3])
 slabWall(t,240.3,21.1,242.6,21.1,3.2,0x9a8a58);slabWall(t,240.3,21.1,240.3,26.4,3.2,0x8f7c4b)
}
// White sheet-metal stall between the yellow screen and the pavilion, 339-341 s.
const stall={at:[-993.2,-306.3],draw(p,t){
 const y=top(t,p),ws=walls(t,p,y)
 if(!t.detail){for(const w of ws){w.face(0,w.W,low,2.45,0,0xd9d8d2);w.slab(-.1,w.W+.1,2.45,2.6,-.1,.1,0xb9b8b2);for(const h of [.7,1.3,1.9])w.face(0,w.W,h,h+.04,.01,0xb5b4ae)}
  t.fill(p,(a,b,c)=>t.tri([a[0],y+2.6,a[1]],[b[0],y+2.6,b[1]],[c[0],y+2.6,c[1]],0xa5a49e,2))
  slabWall(t,250.2,22.4,250.2,27,3.3,0x7d8770,.4);slabWall(t,243.2,21,243.2,21.4,3.3,0x7d8770,.5)}
}}
// ---------- shop with the hipped roof, 346-350 s ----------
const hipShop={at:[-1050,-288],draw(p,t){
 const y=top(t,p)+.35,ws=walls(t,p,y),c=0xc2c7cf,H=3.25,N=facing(ws,north)[0],E=facing(ws,east)[0]
 if(t.detail){for(const w of ws)for(let s=.5;s<w.W;s+=.9)w.face(s,s+.012,.3,H-.3,.01,0xabb0b8);return}
 for(const w of ws){w.face(0,w.W,low-.5,H,0,c);w.face(0,w.W,low-.5,.25,.05,0x85878a);w.slab(-.6,w.W+.6,H-.05,H+.13,-.1,.6,0x80868b)}
 // Roof: north wall is N.W wide, the ridge runs away from the street.
 const W=N.W,L=E.W,o=.6,q=(s,d,h)=>N.pt(s,h,-d),rise=3.4,rf=0x8f959a,a=q(-o,-o,H+.1),b=q(W+o,-o,H+.1),e=q(W+o,L+o,H+.1),f=q(-o,L+o,H+.1),m=q(W/2,W/2-1,H+rise),k=q(W/2,L-W/2+1,H+rise)
 t.tri(a,b,m,rf,2,1);t.tri(e,f,k,rf,2,.88);t.quad(b,e,k,m,rf,2,.95);t.quad(f,a,m,k,rf,2,.97)
 for(let i=1;i<9;i++){const z=-o+(W+2*o)*i/9,d=(W/2-abs(z-W/2)+o)/(W/2+o)*(W/2-1+o)-o,h=H+.1+rise*(d+o)/(W/2-1+o)*.985;t.quad(q(z-.03,-o,H+.14),q(z+.03,-o,H+.14),q(z+.03,d,h+.05),q(z-.03,d,h+.05),0xa9aeb2,1)}
 for(const [s,d,h] of [[W*.3,5,1.2],[W*.55,L-6.5,1]]){const r=N.pt(s,0,-d);box({...t,ground:()=>y+H+rise*.6},[r[0],r[2]],N.u,.95,.75,-.6,h+.9,0x77584b,0x5f4a42)}
 // Blank pale panel on the lane side, food posters in the two windows, recessed door.
 E.slab(E.W*.45,E.W*.85,.9,2.3,0,.05,0xd3d6dc)
 for(const s of [1.5,4.2]){opening(t,N,s,s+1.9,.85,2.4,.02,0xe3e4e4,0x4f5a60,1);N.face(s+.1,s+1.8,.92,1.5,.1,s<2?0xb58f58:0x9a5546);N.face(s+.2,s+1.1,1.5,1.95,.1,s<2?0xcbb478:0xbf9a60)}
 opening(t,N,7,8.3,.05,2.4,.02,0x6b7075,0x464f54)
 // Gabled porch at the corner with a green and yellow board.
 const l=9,r=13.9,D=2.2
 N.slab(l,r,low-.5,3.2,0,D,0xd6d8db);t.tri(N.pt(l,3.2,D),N.pt(r,3.2,D),N.pt((l+r)/2,5,D),0xdcdde0,1,.95)
 for(const s of [-1,1]){const g=s<0?l-.4:r+.4;t.quad(N.pt(g,3,D+.35),N.pt((l+r)/2,5.2,D+.35),N.pt((l+r)/2,5.2,-3.4),N.pt(g,3,-3.4),rf,2,s<0?.94:1)}
 N.slab(l+1.5,r-.5,.7,3,D,D+.05,0xe2e3d6);N.face(l+1.6,r-.6,.8,1.55,D+.07,0x9fae78);N.face(l+2,r-1.5,1.05,1.7,D+.08,0xcfc07c);N.face(l+1.8,r-.9,2.2,2.5,D+.07,0xa4625a);N.face(l+.25,l+1.2,.1,2.2,D+.03,0x6b7378)
 // Terrace edge, steps and a low railing of crosses.
 N.slab(-.4,8.6,low-.6,.02,0,2.2,0x777672);for(let i=0;i<3;i++)N.slab(5.6,8.6,low-.6,-.1-i*.14,2.2+i*.34,2.56+i*.34,0x85837d)
 for(let i=0;i<4;i++){const z=-.3+i*1.45;for(const [u,v] of [[0,.75],[.75,0]])tube(t,N.pt(z,u,2.1),N.pt(z+1.45,v,2.1),.02,0x83888a,3);tube(t,N.pt(z,0,2.1),N.pt(z,.8,2.1),.025,0x83888a,4)}
 tube(t,N.pt(-.3,.78,2.1),N.pt(5.5,.78,2.1),.025,0x83888a,4)
}}
// Blue and white market stalls beside it, 345-347 s.
function stalls(t){
 if(t.detail)return
 const s0=(s,o,w,d,h,c,r)=>box(t,R(s,o),dirs(s),w,d,-.3,h,c,r)
 s0(283.6,29.5,4.6,2.6,2.3,0x6d9bbd,0x8b6f5f);s0(283.6,29.5,5,3,2.42,0x7b6154);s0(283.2,33,3.8,2.5,2.4,0x86aecb,0x77797a)
 s0(296,31.5,2,4.4,2.35,0xd2d5d8,0xa2a5a8)
 for(const q of [-1.4,0,1.4])box(t,R(283.6+q,28.17),dirs(283),.05,.06,0,2.2,0x527a9a)
}
// ---------- long block, 347-360 s ----------
const longBlock={at:[-1096,-276],draw(p,t){
 const y=top(t,p),ws=walls(t,p,y);shell(p,t,ws,y,9)
 for(const w of facing(ws,north,20)){front(t,w,'wgwSwgwwwbwSwgwwwgwSwbww',9,3)
  patch(t,w,w.W*.27,w.W*.33,7,0xa9aaa8);patch(t,w,w.W*.55,w.W*.63,6,0xa9aaa8);patch(t,w,w.W*.02,w.W*.12,1,0xc9c19a);patch(t,w,w.W*.4,w.W*.48,0,0xc7c8bd)}
 for(const w of facing(ws,neg(north),9))front(t,w,w.W>40?'wLwwLwwLwwLwwLw':'wLw',9,5)
 for(const w of facing(ws,east,8))lattice(t,w,w.W*.36,w.W*.74,H0+2.6*ST,H0+9*ST-.2)
 for(const w of facing(ws,neg(east),8))lattice(t,w,w.W*.3,w.W*.68,H0+2.6*ST,H0+9*ST-.2)
}}
// ---------- blocks behind: six storeys, only upper floors show ----------
const back={floors:6,storey:2.8,plinth:.9,parapet:1.3,wall:0xaca99f,base:0x85817a,trim:0x8d897f,roofColor:0x66645e,balcony:[0xc2c0b7,0x9a9b95,0xb0aa9c],front:['W.s.W.s.W.s.W','Wg..W..gW..gW'],back:'.W..W..W.W..W.',end:'.W.'}
// Only the far pass: nobody in the film comes near them.
const far=(at,o)=>({at,outline:o.outline,draw(p,t){if(!t.detail)block({...back,...o},p,t.ground,t.quad,t.tri,t.fill,false)}})
const arcW=[[-1106.68,-380.54],[-1095.95,-372.01],[-1046.55,-430.93],[-1044.27,-433.64],[-1045.07,-434.03],[-1042.68,-434.8],[-1045.47,-444.88],[-1055.4,-442.17],[-1064.7,-430.93]]
const arcM=[[-927.81,-420.85],[-932.18,-420.46],[-973.24,-430.93],[-1037.12,-447.21],[-1045.47,-444.88],[-1042.68,-434.8],[-1040.3,-435.58],[-1040.3,-434.41],[-1026.61,-430.93],[-935.36,-407.67],[-927.01,-408.83]]
const arcE=[[-927.01,-408.83],[-918.66,-409.61],[-890.44,-422.01],[-895.61,-433.64],[-923.83,-421.24],[-927.81,-420.85]]
// ---------- street ----------
const south=4.7,bay=7.3
// Lanes into the yards and bays at the kerb, along s.
const mouths=[[126.5,133.6],[162.7,169.4],[217.5,230],[289,296.2]],bays=[[25,46],[58,86],[306,346]],END=318
const cut=(list,a,b)=>{const out=[];let s=a;for(const [l,r] of [...list].sort((p,q)=>p[0]-q[0])){if(r<=a||l>=b)continue;if(l>s)out.push([s,l]);s=max(s,r)}if(s<b)out.push([s,b]);return out}
const from=8,to=345.5
function kerb(t,f,a,b,o,side=1){
 if(t.detail||b-a<.3)return
 const n=max(1,round((b-a)/2)),p=(s,d,k)=>{const q=f(s,d);return [q[0],t.ground(...q)+k,q[1]]}
 for(let i=0;i<n;i++){const s=a+(b-a)*(i+.01)/n,e=a+(b-a)*(i+.985)/n,H=.38-.05*rnd(i,a),w=.2*side,c=shade(rnd(i,o)<.25?0xb9b6ab:stone,.88+.18*rnd(i,o+1))
  t.quad(p(s,o,-.05),p(e,o,-.05),p(e,o,H),p(s,o,H),c,1,.84);t.quad(p(s,o,H),p(e,o,H),p(e,o+w,H),p(s,o+w,H),c,1);t.quad(p(s,o+w,0),p(e,o+w,0),p(e,o+w,H),p(s,o+w,H),c,1,.75)}
}
const svc=s=>{const a={130:[[-876.93,-329.77],[-894.81,-372.4]],166:[[-909.12,-316.59],[-948.08,-401.86]],227:[[-966.36,-292.17],[-1000.15,-360]],292:[[-1026.78,-266.2],[-1056.2,-336.35]]}[s];return way(a)}
function road(t){
 if(t.detail)return
 const o={tag:.51,vary:.08}
 lay(t,R,from,to,-3.5,south,.28,asphalt,{...o,n:3,step:3});lay(t,R,from,to,-3.9,-3.5,[.05,.28],asphalt,{...o,n:1,step:3})
 for(const [a,b] of bays)lay(t,R,a,min(b,to),south,bay,.27,shade(asphalt,.93),{...o,n:1,step:3})
 for(let i=0;i<46;i++)blot(t,R(from+4+(to-from-8)*rnd(i,1),-2.6+6.4*rnd(i,2)),[1,.4*rnd(i,3)],.4+1*rnd(i,4),.25+.4*rnd(i,5),.292+.004*(i%4),[0x5d5d5c,0x6a6864,0x646260,0x706e6a][i%4],1)
 // Zebras: red and white at 342 s, worn white ones at 348 and 352 s.
 for(const [s,w,red] of [[239,3.6,1],[285.5,3,0],[303,3,0]])for(let k=-3.1,i=0;k<4.3;k+=.55,i++)lay(t,R,s-w/2,s+w/2,k,k+.5,.315,red?(i%2?0xb59287:0xcfccc2):i%2?0x74726d:0xb5b3ab,{...o,n:1,step:1.3,vary:.16})
 // Lanes into the yards with puddles.
 for(const [k,w,L] of [[130,3.3,44],[166,3.1,62],[227,3.6,62],[292,3.3,62]]){const f=svc(k);lay(t,f,3.5,L,-w,w,.25,shade(asphalt,.96),{...o,n:2,step:2.6,rag:[.3,.3]})
  for(let i=0;i<5;i++)blot(t,f(6+(L-8)*rnd(i,k),w*.8*(2*rnd(i,k+1)-1)),[1,1],.5+rnd(i,2),.3+.5*rnd(i,3),.265,[0x7d8083,0x5e5d5b][i%2],1)}
}
function verge(t){
 const inner=s=>s<126?15.8:18.2
 for(const [a,b] of cut(mouths,from,to)){
  // Kerb steps back round the bays.
  for(const [l,r] of cut(bays,a,b)){if(a!==from||l>12)kerb(t,R,l,r,south);else kerb(t,R,l,r,south)
   lay(t,R,l,r,south+.2,8,[.32,.2],grass,{alt:pale,mix:.3,n:2,step:2.6})}
  for(const [l,r] of bays)if(l<b&&r>a){kerb(t,R,max(l,a),min(r,b),bay);lay(t,R,max(l,a),min(r,b),bay+.2,8,[.32,.2],grass,{n:1})
   for(const s of [l,r])if(s>a&&s<b){const f=(u,d)=>R(s+d,south+u);kerb(t,f,0,bay-south,0,s===l?-1:1)}}
  const z=a<126?[[8,15.8]]:a<285?[[8,17.2]]:[[8,15.2]]
  for(const [l,r] of z)lay(t,R,a,b,l,r,[.2,.12],grass,{alt:leaf,mix:.3,n:4,step:2.8,rag:[.2,.3]})
 }
 if(t.detail){for(let i=0;i<520;i++){const s=from+(to-from)*rnd(i,11),o=5.1+10*rnd(i,12);if(mouths.some(([a,b])=>s>a-.5&&s<b+.5)||bays.some(([a,b])=>s>a-.5&&s<b+.5)&&o<8)continue;grassTuft(t,R(s,o),.13+.14*rnd(i,13),.24,[0x66703f,0x74784c,0x7c7051,0x5d6a3a][i%4],6)}return}
 for(let i=0;i<150;i++){const s=from+3+(to-from-6)*rnd(i,21),o=9+5.5*rnd(i,22);if(mouths.some(([a,b])=>s>a-2&&s<b+2))continue;const k=.3+.8*rnd(i,23);blot(t,R(s,o),[1,rnd(i,24)],k*1.5,k*.7,.2+.01*(i%4),[leaf,0x57503c,0x5c5340,0x6d7546][i%4],2.25)}
 // Walk of concrete slabs: narrow past the first block, a wide apron by the shops.
 lay(t,R,12,126.5,16.2,18.2,.17,paving,{tag:.51,n:1,step:2,rag:[.15,.15],vary:.14})
 for(const [a,b] of cut(mouths,133.6,289))lay(t,R,a,b,17,21.3,.17,paving,{tag:.51,n:2,step:2.4,rag:[.3,.2],vary:.14,alt:0x77756d})
 lay(t,R,170,216,21.3,30,.08,0x7c7a72,{tag:.51,n:3,step:2.6,vary:.12});lay(t,R,230,265,21.3,31,.08,0x7c7a72,{tag:.51,n:3,step:2.6,vary:.12});lay(t,R,155,163,21.3,30,.08,0x7c7a72,{tag:.51,n:3,step:2.6,vary:.12})
 lay(t,R,296.2,316,10.5,17.8,.16,paving,{tag:.51,n:3,step:2.4,rag:[.3,.3],vary:.12});lay(t,R,316,to,15.4,17.4,.14,paving,{tag:.51,n:1,step:2.2,vary:.14})
 // Cross walks from the kerb to the shops and the block.
 for(const [s,w,o] of [[239,2,17.2],[207,1.6,17.2],[275,1.6,17.2],[303,2.4,10.6],[333,1.6,15.6]])lay(t,(u,d)=>R(s+d,u),s===333?bay+.2:south+.2,o,-w/2,w/2,.34,paving,{tag:.51,n:1,step:2})
}
function furniture(t){
 // Lamp posts with limewashed feet just inside the kerb.
 const ps=[[11,8],[36,8.6],[62,9],[90,7],[118,7],[149,7],[177,7],[206.5,7],[246,7],[272,7.2],[300,7.2],[329,8.4]]
 ps.forEach(([s,o],i)=>{const d=dirs(s);pole(t,R(s,o),{h:8.8,white:i===0||i%2===1,color:0x7b766c,arm:[-d[1]*-1,-d[0]].map((v,j)=>j?-d[0]:d[1])})})
 wires(t,ps.map(([s,o])=>R(s,o)),{h:8.5,count:2,gap:.45,sag:.6})
 const w=dirs(240),e=[-w[0],-w[1]]
 sign(t,R(236,6),e,{color:0x4a6c9c,size:.7,h:2.5});sign(t,R(242.2,6),w,{color:0x4a6c9c,size:.7,h:2.5})
 sign(t,R(287.8,6),e,{color:0x4a6c9c,size:.7,h:2.5});sign(t,R(297.8,9.4),w,{shape:'triangle',size:.85,h:2.7});sign(t,R(322,8.3),e,{shape:'triangle',size:.85,h:2.7})
 // Bench, 315 s, and tyres dug in by the lawn, 323 s.
 bench(t,50,14.6);bench(t,322,18.6);bench(t,337,18.6)
 if(!t.detail)for(const [s,o,a] of [[99,8.6,.3],[103.5,9.6,-.4]]){const [x,z]=R(s,o),y=t.ground(x,z),d=dirs(s),c=cos(a),q=sin(a),u=[d[0]*c-d[1]*q,d[1]*c+d[0]*q],v=[-u[1],u[0]],p=(r,k,m)=>[x+u[0]*r*cos(k)+v[0]*m,y+.1+r*sin(k),z+u[1]*r*cos(k)+v[1]*m]
  for(let i=0;i<9;i++){const k=PI*i/9,l=PI*(i+1)/9;t.quad(p(.62,k,-.15),p(.62,l,-.15),p(.62,l,.15),p(.62,k,.15),0x2b2b2a,1,.9);t.quad(p(.34,k,-.15),p(.34,l,-.15),p(.34,l,.15),p(.34,k,.15),0x1c1c1b);for(const m of [-.15,.15])t.quad(p(.34,k,m),p(.62,k,m),p(.62,l,m),p(.34,l,m),0x383837)}}
 // Clipped hedges: before the first block, beside the canopy, in front of the long block.
 hedge(t,[R(9,19.5),R(27.5,19.5)],{h:1,w:.9,color:0x4a4036});hedge(t,[R(183,19.3),R(202,19.3)],{h:.75,w:.8,color:0x4a4136});hedge(t,[R(136,15.4),R(150,15.4)],{h:.35,w:.5,color:0x4c5237})
 fence(t,[R(318,20.5),R(329.5,20.5)],{type:'bars',h:.75,color:0x3c6149,post:2.2});fence(t,[R(336.5,20.5),R(345,20.5)],{type:'bars',h:.75,color:0x3c6149,post:2.2})
}
function bench(t,s,o){
 const at=R(s,o);if(!(t=own(t,'thing',at,{species:'bench',height:.9}))||t.detail)return
 const d=dirs(s);for(const k of [-.9,.9])box(t,R(s+k,o),d,.1,.45,-.1,.42,0x55564f)
 box(t,at,d,2.3,.42,.42,.48,0x38493c);box(t,R(s,o+.26),d,2.3,.06,.62,.88,0x38493c)
}
// ---------- planting ----------
const bark=0x4e4942,twigs=0x5d564f
function treesEast(t){
 const T=(s,o,h,r,form)=>tree(t,R(s,o),{h,r,form,bark,twigs})
 T(17,11,11,4.6,'broad');T(21.5,15,8,2.6,'orchard');T(28,12.5,13,3.6,'upright');T(36.5,13,16,4,'upright');T(38.3,13.6,14,3.2,'upright')
 T(47,13.6,7,2.6,'orchard');T(54,11.4,16,4.2,'upright');T(56,12.2,15,3.6,'upright');T(60.5,14.6,7,2.5,'orchard');T(75,12.4,16,4.8,'broad');T(88,13.4,6.4,2.8,'orchard')
 T(95,10.4,14,4,'broad');T(103,11.4,13,3.4,'pollard');T(110.5,9.6,15,4.2,'upright');T(121.5,11.5,14.5,5,'broad')
 shrub(t,R(94,22),1.3);shrub(t,R(108,22.5),1.2)
}
function treesMid(t){
 const T=(s,o,h,r,form)=>tree(t,R(s,o),{h,r,form,bark,twigs})
 // Bushy twins before the first shop, then tall ones around the canopy.
 T(138.5,12.8,8.5,3.2,'upright');T(141.3,13.6,8.5,3,'upright');T(151.5,13,13,3.4,'upright');T(157.5,12.6,9.5,2.8,'broad')
 T(171,12,18,5,'broad');birch(t,R(174.5,14.2),17,3);T(179.5,11.4,14,3,'upright');T(184.5,13,8,4.4,'orchard');T(189.5,15,7,3,'orchard');spruce(t,R(187,33),9,2.2)
 birch(t,R(195.5,12),18,3.6);birch(t,R(205,14.4),16.5,3.4);
 T(233.5,14.5,7.5,3.6,'orchard');T(236.3,17.9,7,2.8,'orchard');T(244,13.6,8.2,4,'orchard');T(252.5,12,7.6,3.7,'orchard');T(258,13.8,7,3,'orchard');T(264.5,15.6,6,2.6,'orchard')
 // Yard trees seen under the canopies.
 T(176,35,8,3,'orchard');T(238,36,8,3.2,'orchard');
}
// Old juniper or thuja gone shaggy: a lumpy dark heart under ragged sprays, several tops.
function juniper(t,q,h,r,c){
 if(!(t=own(t,'tree',q,{species:'thuja',height:h,width:2*r})))return
 const [x,z]=q,y=t.ground(x,z),n=8,K=[.1,.2,.38,.58,.78,.97],W=[.62,.88,.94,.78,.5,.05],Z=(i,k)=>rnd(x+i%n*1.7,z+k*2.3)
 const lean=k=>[.5*k*sin(x),.5*k*cos(z)],lump=(a,k)=>1+.16*sin(3*a+x+5*k)+.12*sin(5*a+z-9*k)
 if(!t.detail){
  tube(t,[x,y-.2,z],[x,y+h*.16,z],.17,0x4a4037,6,.14)
  const p=(j,i)=>{const a=(i%n+j*.5)*2*PI/n,w=r*W[j]*lump(a,K[j])*(.84+.2*Z(i,j)),l=lean(K[j]);return [x+l[0]+w*cos(a),y+h*K[j]+.3*(Z(i,j+7)-.5),z+l[1]+w*sin(a)]}
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const k=.5+.16*Z(i,j+20);t.tri(p(j,i),p(j,i+1),p(j+1,i),c,1,k);t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),c,1,k*.9)}
  for(let i=0;i<n;i++)t.tri(p(0,i),p(0,i+1),[x,y+h*.14,z],c,1,.4)
 }
 const N=t.detail?300:330,o=t.detail?500:0
 for(let i=o;i<o+N;i++){
  const k=.1+.87*((i-o+rnd(i,x))/N)**1.15,a=i*2.4+rnd(i,z),g=K.findIndex(v=>v>=k),f=(k-K[max(0,g-1)])/(K[max(1,g)]-K[max(0,g-1)]),w=r*(W[max(0,g-1)]+(W[max(1,g)]-W[max(0,g-1)])*f)*lump(a,k)*(.72+.34*rnd(i,3)),l=lean(k)
  const L=(t.detail?.5:.85)*(.6+.7*rnd(i,4)),v=(t.detail?.07:.15)*(.7+.7*rnd(i,5)),e=.25+.6*rnd(i,6),m=(rnd(i,7)-.5)*1.3,C=cos(a),S=sin(a),b=[x+l[0]+w*C,y+h*k,z+l[1]+w*S],d=1.6*(rnd(i,8)-.5),u=[-S*cos(d)-C*sin(d),.5*(rnd(i,9)-.5),C*cos(d)-S*sin(d)]
  t.tri([b[0]-u[0]*v,b[1]-u[1]*v,b[2]-u[2]*v],[b[0]+u[0]*v,b[1]+u[1]*v,b[2]+u[2]*v],[b[0]+(C*e-S*m)*L,b[1]+L*(.25+.75*rnd(i,10)),b[2]+(S*e+C*m)*L],rnd(i,11)<.07?shade(0x6d6246,.95):c,1,.62+.62*rnd(i,12))
 }
}
function treesWest(t){
 const T=(s,o,h,r,form)=>tree(t,R(s,o),{h,r,form,bark,twigs})
 const J=(s,o,h,r,c=0x62654c)=>juniper(t,R(s,o),h,r,c)
 J(271.5,13.4,10.5,2.7);J(278.6,11.8,12.5,3.3);J(281.8,14.2,11.5,2.7)
 T(280.5,20,11,3,'upright');T(283,24,9,3,'broad');T(313.6,19.6,6.5,2.8,'orchard')
 J(318,13,11.5,2.5,0x4d5f46);T(321.5,12.8,7.5,3,'orchard');J(325,13.4,11,2.8,0x5d634b);spruce(t,R(328.5,13),12,3.2,0x465a3f);J(331,14.3,10,2.3)
 T(336,13.2,10,3.4,'broad');T(338.5,18.9,10,3,'upright');J(341.5,13,12,2.5,0x656b4c);J(344.5,13.8,11,2.4)
}
const prop=(s,o,draw)=>({at:R(s,o),draw})
export default {
 id:'s22',route:[],pave:false,
 buildings:[
  endOn([-912,-367],shopA),
  endOn([-968,-343],shopB,{render(t,w){patch(t,w,0,w.W,1,0xd3d2cd);if(!t.detail){w.slab(-.02,w.W+.02,H0+4*ST-.3,H0+5*ST-.2,0,.1,0xd5d4cf);w.face(0,w.W*.2,H0+2*ST,H0+4*ST,.015,0xc6c3b9)}},lattice:[[H0+2*ST,H0+4*ST-.3],[H0+5*ST-.2,H0+9*ST+.6]]}),
  endOn([-1025,-318],shopC),
  pavilion([-949,-328],190.2,203.2,false),pavilion([-1005,-302],252.4,265.2,true),stall,hipShop,longBlock,
  far([-1117,-349],{floors:9,storey:2.85,face:[-1090,-300],front:['w.s.w..w.s.w','wg.nwW.wg.nw'],back:'w.Ww.wW.w',end:'.w.'}),
  far([-1007,-384],{face:[-990,-340],front:['wwswwwswwwswwwsww','wgwwxwwgwwxwwgwwx']}),
  far([-1078,-404],{outline:arcW,face:[-1040,-380]}),far([-954,-420],{outline:arcM,face:[-960,-380]}),far([-912,-421],{outline:arcE,face:[-890,-380],front:['W.s.W','Wg.gW'],back:'.W..W.'})
 ],
 hide:[[-1049,-438],[-1029,-439],[-897.3,-431.8]],
 props:[prop(178,0,road),prop(178,10,verge),prop(168,24,arcadeA),prop(229,24,arcadeB),prop(284,30,stalls),prop(180,8,furniture),prop(65,12,treesEast),prop(200,13,treesMid),prop(310,13,treesWest)],
 trees:[]
}
