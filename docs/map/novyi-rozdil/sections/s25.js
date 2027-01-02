// Sixth drive, 0-82 s: the ring road from (-709,-272) north and then north-west to (-880,155).
// Left: brick blocks of five floors (drawn by s16 with apartments() below), a small football
// pitch inside a ring of half-buried tyres (33-36 s), a big willow (37 s), reeds and puddles
// (41-49 s), birches (51-55 s), the nine-storey blocks with yellow balconies (53-72 s), bins (70 s).
// Right: gardens with a white shed and a picket fence (12 s), a hut under a tarpaulin (21 s), a blue
// corrugated hut (28 s), garages (45, 51, 62, 66 s), limewashed fruit trees and a dark fence (74-76 s).
// The camera was fitted to the corners of the blocks at 24, 26, 54 and 60 s: metres along the road
// are about 20 at 9 s, 58 at 15 s, 122 at 24 s, 139 at 26 s, 265 at 39 s, 337 at 51 s, 366 at 54 s, 406 at 60 s.
// Estimated: storey heights, sides of the blocks turned away from the road (same rhythm), depth of
// the sheds and garages, tree positions (3 m), the far half of the pitch.
import {box,tube,tree,birch,willow,shrub,fence,pole,wires,bins,grassTuft,shade,own} from '../props.js?v=sv24'
import {rnd,lay,blot,way} from './s07.js?v=sv24'
const {max,min,hypot,ceil,cos,sin,PI,round,abs}=Math
const line=[[-714.9,-284.6],[-706.4,-265.43],[-698.45,-242.17],[-690.1,-211.17],[-686.92,-185.2],[-686.12,-142.95],[-686.92,-120.09],[-704.01,-13.89],[-731.44,33.39],[-776.75,84.55],[-793.85,97.73],[-809.35,106.25],[-870.17,146.56],[-918.27,175.62]]
// s metres along the road, o metres to its right.
const R=way(line)
const dir=s=>{const a=R(s-.5),b=R(s+.5);return [b[0]-a[0],b[1]-a[1]]}
const grass=0x66703f,dry=0x77704f,leaf=0x63573f,mud=0x554b40,soil=0x463b32

// ---------- brick blocks of flats ----------
const white=0xe6e4dd,panes=[0x47545c,0x56646c,0x3d4a52,0x66737a]
// Side from a (left, as seen from outside) to b.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]],lit=.86+.1*abs(u[0])-.04*n[1]
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z*lit)
 const slab=(l,r,h,k,d,D,c,caps=true)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  if(caps){t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}}
 return {W,u,n,pt,face,slab}
}
// Bays: w window, W wide window, n narrow window, L long glazed loggia flush with the wall, b balcony,
// D double balcony, P pier rising over the roof, S stair windows over a door, . blank brick.
const wide={w:2.9,W:3.3,n:1.7,L:5.2,b:3.5,D:6.2,P:1.7,S:2.8,'.':1.5}
function bays(t,w,plan,o,seed){
 const {N,H0,ST,brick}=o,k=w.W/[...plan].reduce((a,c)=>a+wide[c],0),e=H0+N*ST;let s=0
 for(const [i,c] of [...plan].entries()){
  const B=wide[c]*k,m=s+B/2;s+=B
  if(c==='.')continue
  if(c==='P'){if(!t.detail){w.slab(m-.8,m+.8,0,e+3.4,-.8,.75,shade(brick,.95));w.slab(m-.86,m+.86,e+3.4,e+3.5,-.86,.82,0x55534e);w.face(m+.8,m+1.05,0,e+1.3,.03,0x45464a)}continue}
  for(let f=0;f<N;f++){
   const r=rnd(seed+i*3.3,f*7.9),q=rnd(f*2.7,seed+i),h=H0+f*ST,g=panes[(r*97|0)%4],top=f===N-1
   if(c==='L'||c==='b'&&f||c==='D'&&f){
    const L=c==='L'?B/2-.2:c==='b'?1.5:2.9,d=c==='L'?.3:1.15,skin=o.skin(r,q),parts=c==='D'?[[-L,0],[0,L]]:[[-L,L]]
    for(const [j,[l,x]] of parts.entries()){
     const z=rnd(seed+i+j*5,f*3.1),open=top&&o.canopy&&c!=='L'||z<(c==='L'?.06:.13),dark=z>.66&&z<.82,fr=dark?0x4b4a48:white,col=j?o.skin(z,q):skin,n=c==='L'?6:4,v=(x-l)/n
     if(!t.detail){
      w.slab(m+l,m+x,h-.14,h,0,d+.06,0x7e7a70);w.slab(m+l,m+x,h,h+.95,0,d,col,false)
      if(open){w.face(m+l+.1,m+x-.1,h+.95,h+2.4,.04,0x3b3d3e);w.face(m+l+.5,m+l+1.2,h+.95,h+2.15,.05,0x59656b)}
      else{w.slab(m+l,m+x,h+.95,h+2.5,0,d-.02,fr,false);for(let a=0;a<n;a++)w.face(m+l+a*v+.06,m+l+(a+1)*v-.06,h+1.03,h+2.42,d,(z*53+a*.7|0)%3?panes[(a+f+(z*9|0))%4]:0x98a0a2)
       if(c!=='L')for(const a of [l-.01,x+.01])t.quad(w.pt(m+a,h+1.05,.15),w.pt(m+a,h+1.05,d-.15),w.pt(m+a,h+2.4,d-.15),w.pt(m+a,h+2.4,.15),g,1,.85)}
      if(top&&o.canopy)w.slab(m+l-.25,m+x+.25,h+2.6,h+2.75,0,d+.45,0x4d4a46)
     }else{
      // Panels of the balcony: frames and, on the old yellow ones, their star pattern.
      for(let a=0;a<=n;a++)w.face(m+l+a*v-.025,m+l+a*v+.025,h,h+.93,d+.015,0x77754f,.9)
      w.face(m+l,m+x,h+.9,h+.97,d+.03,0x66645a);w.face(m+l,m+x,h-.02,h+.05,d+.03,0x66645a)
      if(col===yellow)for(let a=0;a<n;a++){const u=m+l+(a+.5)*v,y=h+.47;t.tri(w.pt(u-.25,y,d+.02),w.pt(u+.25,y+.03,d+.02),w.pt(u,y-.04,d+.02),0x6f7148);t.tri(w.pt(u,y-.3,d+.02),w.pt(u+.03,y+.3,d+.02),w.pt(u-.04,y,d+.02),0x6f7148)}
      if(!open)w.face(m+l,m+x,h+2,h+2.05,d+.02,fr)
      // Washing-line brackets.
      if(q<.3)tube(t,w.pt(m+l+.3,h+.9,d),w.pt(m+l+.2,h+1.15,d+1),.014,0x4a4947,3)
     }
    }
    continue
   }
   if(c==='S'){
    if(!f){if(!t.detail){w.face(m-.75,m+.75,-.9,1.3,.05,0x57483d);w.slab(m-1.4,m+1.4,1.6,1.78,0,1.4,0x77736a)}continue}
    if(!t.detail){w.face(m-.6,m+.6,h-.5,h+.9,.04,white);w.face(m-.52,m+.52,h-.42,h+.82,.055,g)}continue
   }
   const half=c==='n'?.36:c==='W'?1.02:.72,F=r<.07?0x8a5c42:white,lo=c==='b'||c==='D'?.85:.8
   if(!t.detail){w.face(m-half,m+half,h+lo,h+2.3,.04,F);w.face(m-half+.07,m+half-.07,h+lo+.07,h+2.23,.055,g);w.face(m-half-.08,m+half+.08,h+lo-.1,h+lo,.07,0x8c887e)}
   else if(c!=='n')w.face(m-.03+(r-.5)*.5,m+.03+(r-.5)*.5,h+lo,h+2.27,.07,F)
  }
 }
}
const yellow=0xa6a582
// plans: one string for every side of the outline, in its order on the map turned counter-clockwise.
// render: [side, from, to, floor, floor] pale insulation, from and to as shares of the side.
export function apartments(at,plans,o){
 o={N:9,H0:1.7,ST:2.85,brick:0xaaa69b,base:0x8a8176,attic:1.9,skin:()=>0xbcb8ac,render:[],...o}
 return {at,draw(p,t){
  if(p.reduce((m,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return m+a*d-b*c},0)<0)p=p.slice().reverse()
  const g=p.map(q=>t.ground(...q)),y=max(...g)-(max(...g)-min(...g))*(o.sink||0),low=min(...g)-y-1,e=o.H0+o.N*o.ST+o.attic
  if(!t.detail)t.fill(p,(a,b,c)=>t.tri([a[0],y+e-.4,a[1]],[b[0],y+e-.4,b[1]],[c[0],y+e-.4,c[1]],0x64625d,2))
  p.forEach((a,i)=>{
   const w=wall(t,a,p[(i+1)%p.length],y);if(w.W<.3)return
   if(!t.detail){
    w.face(0,w.W,low,e,0,o.brick);w.face(0,w.W,low,o.H0-.25,.05,o.base);if(o.foot!=null)w.face(0,w.W,low,o.H0-1.35,.06,o.foot);w.slab(-.06,w.W+.06,e-.06,e+.06,-.35,.14,0x4f4d49)
    // Worn render on the plinth and uneven brick.
    for(let j=0;j<w.W/2.5;j++){const s=rnd(j,a[0])*(w.W-1.2);if(w.W>3)w.face(s,s+.5+.7*rnd(j,3),low+1.2+.4*rnd(j,5),o.H0-.5-.5*rnd(j,4),.065,j%3?shade(o.base,1.16):shade(o.base,.8))}
   }else if(w.W>3)for(let h=o.H0;h<e;h+=o.fine===false?1.14:.57)w.face(0,w.W,h-.014,h+.014,.008,shade(o.brick,.82))
   for(const [k,l,r,f,g,c=0xc7c6c0] of o.render)if(k===i&&!t.detail)w.face(w.W*l,w.W*r,o.H0+f*o.ST-.12,o.H0+g*o.ST-.12,.02,c)
   if(w.W>4&&!t.detail){
    if(o.teeth){ // stepped brick attic: small corbels on the edge, slits below
     for(let s=.3,j=0;s<w.W-.2;s+=.95,j++){w.slab(s-.13,s+.2,e-.22,e+.22,0,.3,0x6b675f);if(j%2)w.face(s-.05,s+.09,e-1.35,e-.8,.03,0x6d685f);else w.slab(s-.14,s+.14,e-1.5,e-1.38,0,.12,0x6b675f)}
    }else for(let s=w.W%2.4/2+.8,j=0;s<w.W-.6;s+=2.4,j++){ // loft slits with brick hoods
     w.slab(s-.17,s-.09,e-1.35,e-.45,0,.07,0x8b877d);w.slab(s+.09,s+.17,e-1.35,e-.45,0,.07,0x8b877d);w.face(s-.09,s+.09,e-1.15,e-.6,.03,0x3d3c3a)
    }
   }
   if(w.W>3.9&&(o.fine!==false||!t.detail))bays(t,w,plans[i]||'.',o,i*7+round(at[0]))
  })
  o.extra?.(t,p,y,e,wall)
 }}
}
// Panels of the nine-storey blocks: most keep the yellow sheets, some are sheathed anew.
const skins=(r,q)=>q<.16?0xd6d5cf:q<.24?0x9c9d98:q<.255?0x47604f:q<.27?0x94744a:yellow
const greys=(r,q)=>q<.25?0xcfcdc6:q<.33?yellow:q<.4?0x6f6a60:0x9b978c
const tower=(at,plans,o)=>apartments(at,plans,{skin:skins,canopy:true,base:0x80766c,...o})
const nine=[
 // Corner at (-822,80): 53-60 s.
 tower([-845,85],['.','b.w','wDn','LwbnL','','.','..nDw','','..nbwPwb.','wnw','ww.wwS.ww',''],{render:[[6,0,1,1,2.2],[6,.75,1,2,2.6],[8,0,.17,2,6,0xbdbbb4],[8,.17,1,0,1]]}),
 // The long one further on: 57-80 s, its road side repeats twice.
 tower([-905,135],['.w','.','nb','..nbwPwb.','','..nbwPwb.','wnw','ww.S.ww','','ww.S.ww','.'],{skin:greys,fine:false,render:[[3,0,.2,0,5,0xbab8b1],[5,0,.3,0,2]]}),
 // Seen only between the others: windows and balconies all round.
 tower([-890,92],Array.from({length:14},(_,i)=>i%2?'w.w':'w..w'),{skin:greys,fine:false})
]

// ---------- road ----------
const strip=(t,a,b,l,r,h,c,o)=>lay(t,R,a,b,l,r,h,c,o)
function road(t){
 if(t.detail)return
 // Older concrete slabs on the right half, asphalt on the left, a broken seam between them.
 const o={tag:1,step:3.6,vary:.1}
 strip(t,10,262,-3.1,.1,.265,0x686764,{...o,n:2,rag:[.35,.2]});strip(t,10,262,0,3,.275,0x85837e,{...o,n:2,rag:[.15,.3],vary:.17})
 strip(t,262,545,-3.1,3,.265,0x6d6c69,{...o,n:3,rag:[.5,.3],vary:.14})
 for(let s=13,j=0;s<262;s+=6,j++){strip(t,s,s+.05,.05,2.95,.283,0x53514c,{n:1,step:1,tag:1});if(rnd(j,4)<.55){const a=1+rnd(j,5),f=(u,v)=>R(s+u,a+v+.25*sin(u*2.1+j));lay(t,f,.1,5.9,-.012,.018,.285,0x595751,{n:1,step:.9,tag:1})}}
 lay(t,(s,o)=>R(s,.14*sin(s*.5)+.06*sin(s*1.7)+o*(.6+.8*rnd(round(s*2)))),11,262,-.03,.05,.286,0x4a4842,{n:1,step:1.5,tag:1});lay(t,(s,o)=>R(s,-.1+.12*sin(s*.6)+o*(.6+.8*rnd(round(s*2)))),432,545,-.02,.04,.286,0x504e48,{n:1,step:2,tag:1})
 for(let i=0;i<46;i++)blot(t,R(20+500*rnd(i,1),-2.4+4.6*rnd(i,2)),dir(20+500*rnd(i,1)),.6+1.6*rnd(i,3),.25+.5*rnd(i,4),.288+.002*(i%4),[0x5a5955,0x7b7974,0x62605c][i%3])
 // Muddy edges, the verge behind them and fallen leaves.
 for(const [l,r,d] of [[-4.5,-3,1],[2.9,4.1,-1]]){const mouths=d>0?[[17,26],[142,150],[416,427],[505,519]]:[[268,286],[434,444]];let a=10
  for(const [m,e] of [...mouths,[545,545]]){if(m>a){strip(t,a,m,l,r,.2,mud,{rag:[.5,.3],alt:0x6b604f,mix:.35});strip(t,a,m,d>0?-7.5:4,d>0?-4.4:7.5,.17,grass,{n:2,rag:d>0?[.8,.3]:[.3,.8],alt:dry,mix:.4})}a=e}}
 // Standing water, mostly on the left from 41 to 50 s.
 const wet=[[288,-3.2,2.4,.7],[296,-3.5,4,1],[305,-3.6,5,1.2],[313,-3.3,3.4,1],[322,-2.6,4.6,1.2],[331,-3.2,2.6,.8],[338,-1.3,3,.6],[345,-1.6,2.4,.5],[352,.3,1.8,.4],[402,-2.6,2,.7],[409,-3.2,2.6,.8],[413,-1.2,1.4,.5],[272,4.6,1.4,.5],[180,-.9,2,.35],[238,2,1.6,.3],[462,-1,1.6,.3],[499,.6,1.8,.3]]
 for(const [s,q,a,b] of wet){blot(t,R(s,q),dir(s),a*1.06,b*1.12,.297,0x5b5750);blot(t,R(s,q),dir(s),a,b,.303,0x7c8285)}
 // Asphalt apron of the yard lane and gravel at the side road.
 const M=way([R(21,-1),[-715,-261.9],[-724,-258.2]]);lay(t,M,0,17,-3.9,3.9,.26,0x62605c,{tag:1,n:3,rag:[.6,.6]})
 lay(t,way([R(146,-1),[-697,-140.3],[-714,-136.2]]),0,26,-3,3,.26,0x75736e,{tag:1,n:2,rag:[.5,.5]})
 lay(t,way([R(277,1),[-690,-12.8],[-679,-11.6]]),0,24,-3.4,3.4,.257,0x706e69,{tag:1,n:2,rag:[.6,.6]})
 for(const [u,v] of [[[266,3.4],[278,5.6]],[[274,4],[284,7]]])for(let i=0;i<9;i++)blot(t,R(u[0]+(v[0]-u[0])*i/8,u[1]+(v[1]-u[1])*i/8),[1,rnd(i)],.9,.3,.28+.002*(i%3),0x85817a)
}
const tufts=(t,a,b,l,r,n,h,colors,skip=()=>false)=>{for(let i=0;i<n;i++){const s=a+(b-a)*rnd(i,a+l),o=l+(r-l)*rnd(i,b+r);if(!skip(s,o))grassTuft(t,R(s,o),h*(.6+.7*rnd(i,3)),.28,colors[i%colors.length],6)}}
const greens=[0x66763a,0x77784b,0x85795a,0x5b6d34]
function verges(t){
 const left=s=>s>16&&s<27||s>141&&s<151||s>415&&s<428||s>504&&s<520,right=s=>s>266&&s<288||s>433&&s<446
 tufts(t,10,545,-7.4,-4.3,150,.3,greens,left);tufts(t,10,545,4,7.4,150,.34,greens,right)
}

// ---------- plants ----------
// Light tree for rows and thickets: fewer limbs than the shared one.
function slim(t,o,h=7,r=h*.36,{bark=0x443d37,lime=false,twigs=0x514942,stems=1}={}){
 if(!(t=own(t,'tree',o,{species:'',height:h,width:2*r}))||t.detail)return
 const [x,z]=o,y=t.ground(x,z)
 for(let m=0;m<stems;m++){
  const A=m*2.3+rnd(x,z)*6,lean=stems>1?r*.45:.25,fork=h*(.22+.1*rnd(x+m,z)),c=[x+lean*.4*cos(A),y+fork,z+lean*.4*sin(A)],w=.02*h/(stems>1?1.5:1)
  tube(t,[x+(stems>1?.15*cos(A):0),y-.1,z+(stems>1?.15*sin(A):0)],c,w,bark,5,w*.75)
  tube(t,c,[c[0],c[1]+h*.27,c[2]],w*.72,bark,4,w*.3)
  if(lime)tube(t,[x,y,z],[x+(c[0]-x)*1.1/fork,y+1.1,z+(c[2]-z)*1.1/fork],w*1.1,0xc9c6bc,6,w*1.06)
  const n=stems>1?5:9
  for(let i=0;i<n;i++){
   const a=A+i*2.4,k=i/(n-1),d=r*(1-.55*k)*(.8+.35*rnd(x+i,z+m)),E=[x+lean*cos(A)*k+d*cos(a),y+h*(.52+.46*k),z+lean*sin(A)*k+d*sin(a)],S=c.map((v,j)=>v+(j===1?h*.25*k:0)),mid=S.map((v,j)=>v+(E[j]-v)*.5+(j===1?h*.03:0)),b=w*(.55-.25*k)
   tube(t,S,mid,b,bark,3,b*.65);for(const [p,q] of [[1,0],[0,1]])t.tri([mid[0]-b*.6*p,mid[1],mid[2]-b*.6*q],[mid[0]+b*.6*p,mid[1],mid[2]+b*.6*q],E,bark,1,.85+.1*p)
   for(let q=0;q<5;q++){const g=.3+.16*q,P=g<.5?S.map((v,j)=>v+(mid[j]-v)*g*2):mid.map((v,j)=>v+(E[j]-v)*(g-.5)*2),L=r*(.5-.03*q),B=a+(q%2?1:-1)*(.5+.8*rnd(q,i+x)),C=.02+.01*rnd(q,i)
    t.tri([P[0]-C*sin(B),P[1],P[2]+C*cos(B)],[P[0]+C*sin(B),P[1]+C*.5,P[2]-C*cos(B)],[P[0]+L*cos(B),P[1]+L*(.25+.7*rnd(i,q+z)),P[2]+L*sin(B)],twigs,1,.8+.35*rnd(q,i))}
  }
 }
}
// Cheap bush: one sheaf of stems, no near pass.
function bush(t,o,h=1.6,r=h*.62,color=0x51473e){
 if(!(t=own(t,'tree',o,{species:'bush',height:h,width:2*r}))||t.detail)return
 const [x,z]=o,y=t.ground(x,z),n=24+round(h*9)
 for(let i=0;i<n;i++){const a=i*2.4+rnd(i,x),d=r*Math.sqrt(rnd(i,z)),H=h*(.55+.45*rnd(i,x+z)),b=.25*rnd(i,3),w=.012+.006*h,c=cos(a),s=sin(a),m=i%3?a+1.2:a-.9;t.tri([x+b*c-w*s,y-.05+(i%2)*H*.3,z+b*s+w*c],[x+b*c+w*s,y-.05+(i%2)*H*.3,z+b*s-w*c],[x+d*(i%2?cos(m):c),y+H,z+d*(i%2?sin(m):s)],color,1,.72+.45*rnd(i,5))}
}
// A stretch of scrub: shrubs and thin trees between two offsets.
function scrub(t,a,b,l,r,n,h,seed,{trees=.25,color=0x51473e}={}){
 for(let i=0;i<n;i++){const s=a+(b-a)*(i+rnd(i,seed))/n,o=l+(r-l)*rnd(i,seed+1),H=h*(.65+.6*rnd(i,seed+2))
  rnd(i,seed+3)<trees?slim(t,R(s,o),H*1.75,H*.75,{stems:1+(i%2)}):bush(t,R(s,o),H,H*.66,color)}
}
// Reed bed: thin leaning blades with feathery heads.
function reeds(t,a,b,l,r,n,seed){
 for(let i=0;i<n;i++){
  if(t.detail?i%3===0:i%3)continue
  const [x,z]=R(a+(b-a)*rnd(i,seed),l+(r-l)*rnd(i,seed+1)),y=t.ground(x,z),k=i*2.4,c=cos(k),s=sin(k),h=1.5+.9*rnd(i,seed+2),w=t.detail?.022:.05,e=.25+.35*rnd(i,seed+3),col=[0xa38d5c,0xb39c69,0x8f7b50,0x9c8a5f][i%4]
  for(let j=0;j<(t.detail?2:3);j++){const q=(j-1)*.26,H=h*(1-.13*j);t.tri([x+q*c-w*s,y-.05,z+q*s+w*c],[x+q*c+w*s,y-.05,z+q*s-w*c],[x+(q+e)*c,y+H,z+(q+e)*s],col,1,.8+.3*rnd(i,j))
   if(!j)t.tri([x+e*.8*c-.03*s,y+H*.84,z+e*.8*s+.03*c],[x+e*.8*c+.03*s,y+H*.84,z+e*.8*s-.03*c],[x+(e*1.25)*c,y+H*1.1,z+(e*1.25)*s],0x7f6c50,1,.95)}
 }
}

// ---------- sheds and garages ----------
// Garage with its gate towards face. roof: gable along its depth, arch, or flat; c side colour.
function garage(t,o,face,{w=3.4,l=6,h=2.2,roof='gable',rise=.9,c=0xb9bbb9,gate=0xcfd0cc,top=0x85857f,ribs=false}={}){
 if(!(t=own(t,'thing',o,{species:'garage',height:h+rise})))return
 const L=hypot(...face)||1,f=[face[0]/L,face[1]/L],r=[-f[1],f[0]],ys=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>t.ground(o[0]+r[0]*a*w/2+f[0]*b*l/2,o[1]+r[1]*a*w/2+f[1]*b*l/2)),y=max(...ys)+.02,low=min(...ys)-y-.3
 const P=(a,h,b)=>[o[0]+r[0]*a+f[0]*b,y+h,o[1]+r[1]*a+f[1]*b],q=(a,h,b,A,H,B,c,k=1)=>t.quad(P(a,h,b),P(A,h,B),P(A,H,B),P(a,H,b),c,1,k),W=w/2,D=l/2
 const prof=roof==='gable'?[[-W,0],[0,rise],[W,0]]:roof==='arch'?[0,1,2,3,4,5,6].map(i=>[-W*cos(i*PI/6),rise*sin(i*PI/6)]):[[-W,rise*.6],[W,rise]]
 if(!t.detail){
  q(-W,low,-D,-W,h+(roof==='flat'?rise*.6:0),D,c,.8);q(W,low,-D,W,h+(roof==='flat'?rise:0),D,c,.9)
  for(const b of [-D,D]){q(-W,low,b,W,h,b,b>0?gate:c,b>0?.96:.78);for(let i=1;i<prof.length;i++)t.quad(P(prof[i-1][0],h,b),P(prof[i][0],h,b),P(prof[i][0],h+prof[i][1],b),P(prof[i-1][0],h+prof[i-1][1],b),b>0?gate:c,1,b>0?.93:.78)}
  const k=1+.25/W
  for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i],g=(p,z,d=.05)=>P(p[0]*k,h+p[1]+d-(roof==='gable'&&p[1]===0?.12:0),z)
   t.quad(g(a,-D-.2),g(b,-D-.2),g(b,D+.35),g(a,D+.35),top,1,i===1?.86:1);t.quad(g(a,D+.35,-.07),g(b,D+.35,-.07),g(b,D+.35),g(a,D+.35),shade(top,.7),1)}
 }else{
  q(-.02,.05,D+.02,.02,h-.05,D+.02,0x5b5f60);q(-W+.1,h-.06,D+.02,W-.1,h-.01,D+.02,0x777b7b);q(-.28,h*.48,D+.03,-.1,h*.48+.14,D+.03,0x3c3e3f);q(.08,h*.55,D+.03,.2,h*.55+.1,D+.03,0x3c3e3f)
  for(const a of [-W+.06,W-.1])q(a,.05,D+.02,a+.04,h,D+.02,0x777b7b)
  if(ribs)for(const a of [-W-.01,W+.01])for(let b=-D+.2;b<D;b+=.5)q(a,0,b,a,h,b+.12,shade(c,.8),.9)
  if(roof==='gable'&&ribs)for(const e of [-1,1])for(let b=-D;b<D+.3;b+=.6)t.quad(P(0,h+rise+.065,b),P(0,h+rise+.065,b+.1),P(e*W*1.1,h-.05,b+.1),P(e*W*1.1,h-.05,b),shade(top,.72),1)
 }
}
const back=s=>dir(s).map(v=>-v)
const turned=(d,a)=>{a*=PI/180;return [d[0]*cos(a)+d[1]*sin(a),d[1]*cos(a)-d[0]*sin(a)]}
function garages(t){
 // Arched pair at the road, 45 s.
 garage(t,R(317.5,7.6),turned(back(317),22),{w:3.2,l:4.6,h:2.5,roof:'arch',rise:.8,top:0x3f4143,c:0xb5b8b6,gate:0xc3c7c1})
 garage(t,R(322,7.9),turned(back(322),26),{w:2.7,l:4,h:2,roof:'arch',rise:.6,top:0x4b4d4f,c:0x5e6366,gate:0xd6d8d8})
 if(!t.detail){box(t,R(319.8,5.9),dir(319),.4,.45,-.1,.75,0x6d7434);lay(t,R,315,321,3.2,6.2,.15,0x85807a,{tag:1,n:2,rag:[.3,.3]})}
 // Row behind the vegetable plot, 47-51 s, gates to the south.
 garage(t,R(358.5,9.6),turned(back(357),72),{w:3.9,l:7,h:2.3,rise:1.3,c:0x999da3,gate:0xcfd1cf,top:0x8a8a80,ribs:true})
 garage(t,R(359.5,6.2),turned(back(359),72),{w:2.6,l:4.6,h:2,rise:.5,c:0x74787b,gate:0xd0d2d0,top:0x8d8d7c})
 garage(t,R(364.3,5.9),turned(back(364),72),{w:3,l:5,h:2.5,roof:'flat',rise:.4,c:0x85898a,gate:0xc2c5c4,top:0x5f5c56})
 // Three on the grass rise before the lane, 62 s.
 garage(t,R(420.5,11.5),turned(back(421),62),{w:3.6,l:5.6,h:2.6,rise:1,c:0xb3b6b9,gate:0xc4c6c8,top:0x7c7b77})
 garage(t,R(424.8,12.2),turned(back(425),62),{w:3.4,l:5,h:2.4,roof:'flat',rise:.3,c:0x3c3e42,gate:0xc8cacc,top:0x45423f})
 garage(t,R(428.4,13),turned(back(428),62),{w:2.8,l:5,h:2,rise:.7,c:0x484a4d,gate:0x74777a,top:0x3e3d3b})
 for(const [s,o] of [[425.5,14],[430,14.5]])if(!t.detail){const a=R(s,o),y=t.ground(...a);tube(t,[a[0],y,a[1]],[a[0],y+5.4,a[1]],.045,0x4c4e50,5)}
 // Past the lane: pale van body, the garage under grey slate and two low ones, 62-66 s.
 garage(t,R(447.5,17),turned(back(447),75),{w:5,l:2.6,h:2.3,roof:'flat',rise:.2,c:0xc4c8cd,gate:0xc4c8cd,top:0x9da0a2})
 garage(t,R(454.5,11),turned(back(455),80),{w:4,l:6.4,h:2,rise:1.5,c:0xbcbdbb,gate:0xc1c3c2,top:0x85877c,ribs:true})
 garage(t,R(459.5,10.5),turned(back(459),40),{w:2.6,l:4.6,h:1.9,roof:'flat',rise:.35,c:0x45484a,gate:0x3d4043,top:0x8d8c86})
 garage(t,R(462.8,10),turned(back(462),40),{w:2.4,l:4.4,h:2,roof:'flat',rise:.3,c:0x77797a,gate:0xa9abaa,top:0x716f6a})
 garage(t,R(470.5,10.5),turned(back(470),20),{w:2.4,l:3,h:1.8,roof:'flat',rise:.3,c:0x6b5b4c,gate:0x969a9b,top:0x4c4742})
 if(!t.detail){
  // Concrete edge and the red posts of the plot in front.
  for(const [a,b] of [[[446,4.4],[449.5,4.1]],[[449.5,4.1],[455,4.6]]]){const A=R(...a),B=R(...b);box(t,[(A[0]+B[0])/2,(A[1]+B[1])/2],[B[0]-A[0],B[1]-A[1]],hypot(B[0]-A[0],B[1]-A[1]),.3,-.1,.27,0x8f8b81)}
  lay(t,R,446,456,4.5,7.5,.17,0x6a6048,{n:2,rag:[.2,.5],alt:0x59643a})
  for(const [s,o,h] of [[446.5,8.6,1],[449.5,8.2,1],[452,7.6,1],[455,7.1,1.1],[446.3,5.2,1.15]])box(t,R(s,o),[1,0],.07,.07,0,h,0x9c3a34)
  for(const [s,o] of [[448,6.6],[450.5,6.2]]){const [x,z]=R(s,o),y=t.ground(x,z);for(const k of [-.28,.28]){tube(t,[x+k,y,z],[x,y+.75,z],.03,0xa63d35,4);tube(t,[x,y,z+k],[x,y+.75,z],.03,0xa63d35,4)}}
 }
}
function plank(t,o,d,len,wid,h,c,top,tilt=.3){ // small hut with a lean-to roof
 if(!(t=own(t,'thing',o,{species:'garage',height:h+tilt}))||t.detail)return
 const l=hypot(...d),u=[d[0]/l,d[1]/l],v=[-u[1],u[0]],y=t.ground(...o),P=(a,b,k)=>[o[0]+u[0]*a+v[0]*b,y+k,o[1]+u[1]*a+v[1]*b],A=len/2,B=wid/2,Q=(a,b,e,f,k)=>{const H=b>0?h+tilt:h,G=f>0?h+tilt:h;t.quad(P(a,b,-.4),P(e,f,-.4),P(e,f,G),P(a,b,H),c,1,k)}
 Q(-A,-B,A,-B,.95);Q(A,-B,A,B,.85);Q(A,B,-A,B,.8);Q(-A,B,-A,-B,.9)
 t.quad(P(-A-.3,-B-.35,h-.02),P(A+.3,-B-.35,h-.02),P(A+.3,B+.3,h+tilt+.08),P(-A-.3,B+.3,h+tilt+.08),top,1,1);t.quad(P(-A-.3,-B-.35,h-.14),P(A+.3,-B-.35,h-.14),P(A+.3,-B-.35,h-.02),P(-A-.3,-B-.35,h-.02),shade(top,.7),1)
}
// Picket fence with uneven, slightly leaning boards.
function pickets(t,pts,{h=1,color=0xdad7cd,gap=.3,w=.09}={}){
 const a=pts[0],b=pts.at(-1)
 if(!(t=own(t,'fence',[(a[0]+b[0])/2,(a[1]+b[1])/2],{species:'solid',height:h,width:hypot(b[0]-a[0],b[1]-a[1]),line:pts})))return
 for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],L=hypot(q[0]-p[0],q[1]-p[1]),n=round(L/gap),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],at=(s,k)=>{const x=p[0]+u[0]*s,z=p[1]+u[1]*s;return [x,t.ground(x,z)+k,z]}
  if(t.detail)continue
  for(const k of [.3,h*.75])t.quad(at(0,k),at(L,k),at(L,k+.07),at(0,k+.07),shade(color,.85),1,.9)
  for(let j=0;j<=n;j++){const s=min(L-w,max(w,j*L/n)),e=.12*(rnd(j,p[0])-.5),H=h*(.88+.2*rnd(j,p[1]));t.quad(at(s-w,.02),at(s+w,.02),at(s+w+e,H),at(s-w+e,H),color,1,.82+.25*rnd(j,2))}
 }
}
function gardens(t){ // right side, 0-30 s
 // White shed, darker one behind it and the white picket fence, 0-12 s.
 plank(t,R(66.5,13),[1,.12],6,3.4,2.3,0xdddcd6,0x45433f,.25);plank(t,R(71,8.8),[1,.1],2.6,2.6,1.9,0x3d3a37,0x35332f,.2)
 pickets(t,[R(54.5,9.6),R(57,8.2),R(62,7.9),R(68,7.6)]);pickets(t,[R(54.5,9.6),R(54.8,12.6)],{h:.95})
 if(!t.detail)lay(t,R,30,55,8.2,24,.18,soil,{n:5,step:4,alt:0x544a3c,rag:[.4,.8]})
 // Shed behind the rusty bush, short white gate, 15 s.
 plank(t,R(79,11.3),dir(79),3.6,3,1.9,0x40362e,0x36322e);pickets(t,[R(83,7.8),R(86,7.7)],{h:1.1});shrub(t,R(77.5,7.4),1.9,1.6,0x6f4638);shrub(t,R(75.8,7.8),1.7,1.5,0x74493a)
 // Hut under a tarpaulin with a leaning post, 21 s.
 const d=dir(112);plank(t,R(112,8.3),d,6.4,2.6,1.7,0x4b4d40,0x3b3a33,.25);plank(t,R(106.8,8.6),d,2.6,2.8,2,0x6d5a50,0x4b443e,.2)
 if(!t.detail){for(let i=0;i<7;i++){const a=R(109+i*.95,6.93),b=R(109.5+i*.95,6.9),y=t.ground(...a);t.quad([a[0],y+.3,a[1]],[b[0],y+.2+.3*rnd(i),b[1]],[b[0],y+1.55-.3*rnd(i,2),b[1]],[a[0],y+1.65,a[1]],[0x55584a,0x3f4237,0x5d5f50][i%3],1,.95)}
  const a=R(108.3,6.5),y=t.ground(...a);tube(t,[a[0],y,a[1]],[a[0]-.2,y+2.3,a[1]+.45],.08,0x8c887e,5);box(t,R(112,6.6),d,6,.2,0,.16,0x8b877c)}
 // Blue corrugated hut behind a plank fence, 28-30 s.
 const e=dir(172);plank(t,R(172.5,11.5),e,7,3.2,2.3,0x6a85a3,0x4d5357,.2)
 if(!t.detail)for(let i=0;i<22;i++)box(t,R(169.2+i*.3,9.84),e,.1,.06,.1,2.25,0x587491)
 const F=[160,163,166,169,172,175,178].map(s=>R(s,7.4+.25*sin(s)));if(!t.detail)for(let i=1;i<F.length;i++)for(const k of [.35,.72,1.05]){const a=F[i-1],b=F[i];box(t,[(a[0]+b[0])/2,(a[1]+b[1])/2],[b[0]-a[0],b[1]-a[1]],3,.05,k-.06+.05*rnd(i,k),k+.06+.05*rnd(i,k),[0x5d5043,0x4a4037,0x6d6152][i%3])}
 if(!t.detail)F.forEach((p,i)=>box(t,p,e,.12,.12,-.1,1.35,i%2?0xc4c2b8:0x5b5046))
 // White stakes along the sloping meadow, 30 s.
 if(!t.detail)for(const [i,s] of [190,193.5,198,202,207,212,218,224].entries())box(t,R(s,7.3+.4*(i%3)),dir(s),.11,.11,-.1,i%3?1.05:1.45,0xd2d0c8)
}
function gardenTrees(t){ // right side, 0-35 s
 for(const [s,o,h] of [[26,8,6.5],[31,7.5,5],[22,10,6],[41,13,5]])slim(t,R(s,o),h,h*.5,{stems:2})
 scrub(t,12,45,6.6,11,13,1.9,3,{trees:.1})
 pickets(t,[R(14,8.4),R(26,8.2),R(40,8.6)],{h:1.35,color:0x5f5449,gap:.36})
 for(const [s,o,h] of [[62,19,5],[70,17,6],[56,24,5.5],[48,27,5],[78,16,5],[86,14,6],[94,13,5.5],[100,11,6.5]])slim(t,R(s,o),h,h*.48)
 scrub(t,87,104,6.4,10.5,12,2.5,7,{trees:.3});scrub(t,116,159,6.4,11,24,2.3,9,{trees:.3})
 slim(t,R(111,9.9),7,4.2,{bark:0x3e3732});slim(t,R(119,8.8),6.5,3.6,{bark:0x3e3732})
 tree(t,R(166,8.6),{h:6.5,r:4,form:'orchard',bark:0x3b342f});slim(t,R(171.5,8.5),6.8,4,{bark:0x3b342f})
 slim(t,R(187,9),8,3.6,{bark:0x443d36})
 for(const [s,o,h] of [[198,12,4.6],[204,15,4.8],[209,11,4.5],[216,14,5],[222,11,4.6],[229,13,5],[236,17,5]])slim(t,R(s,o),h,h*.46,{lime:true})
 scrub(t,226,262,7.5,16,11,2,15,{trees:.35})
}
function leftSouth(t){ // beds under the long block, 0-24 s
 const bed=(x,z)=>noise(x,z)>.62?0x5a5a38:soil
 if(!t.detail){lay(t,R,27.5,44,-11,-4.2,.22,soil,{n:3,rag:[.8,.5],alt:0x574b3c});lay(t,R,44,88,-14,-6.5,.19,dry,{n:3,rag:[.8,.5],alt:leaf,mix:.5});lay(t,R,88,141,-17,-6.5,.19,grass,{n:4,rag:[.8,.5],alt:leaf,mix:.4})
  const k=way([R(30,-9.5),R(28.3,-6.5),R(29.5,-4.4),R(36,-4.2)]);for(let s=0;s<11;s+=1.1)box(t,k(s+.5),[k(s+1)[0]-k(s)[0],k(s+1)[1]-k(s)[1]],1,.18,-.05,.3,0x8d897e)
  // Heap under a pale blue sheet and a white block by the tree, 3-9 s.
  const c=R(30.5,-10.5),y=t.ground(...c),q=i=>[c[0]+1.5*cos(i*PI/4),y+.05,c[1]+1.1*sin(i*PI/4)];for(let i=0;i<8;i++)t.tri(q(i),q(i+1),[c[0]+.2,y+.75,c[1]],[0xc8ccd2,0x8fa3c4,0xd6d3c6][i%3],1,.85+.1*(i%3));box(t,R(37,-5.6),dir(37),.7,.35,0,.55,0xb9bba9)}
 // The big twin-trunk tree before the lane.
 tree(t,R(12.5,-8),{h:11,r:5.5,form:'broad',bark:0x57524a});slim(t,R(13.3,-9),10.5,4.8,{bark:0x57524a})
 scrub(t,10,16,-7.5,-4.6,5,1.7,21,{trees:0,color:0x6a5140})
 tree(t,R(35,-7.6),{h:8,r:4.2,form:'orchard',bark:0x38312c})
 for(const [s,o,h] of [[31,-11.5,5],[34,-13,5.2],[39,-10.5,5.4],[43,-9.5,5],[47,-11,5.5],[51,-8.5,5]])slim(t,R(s,o),h,h*.4,{stems:2})
 scrub(t,38,64,-12,-6,13,2.2,23,{trees:.3});slim(t,R(50,-7.4),8.5,3.4,{bark:0x6b655d})
 // Grey board fence, 12-15 s, and the tall leaning tree after it.
 fence(t,[R(61,-6.6),R(65,-6.4),R(69.5,-6.5)],{type:'solid',h:1.35,color:0x6d675f,base:.15,post:2.2,postColor:0x534d46})
 tree(t,R(75,-7),{h:11,r:5.2,form:'broad',bark:0x6c665c});shrub(t,R(77.5,-5.6),1.1,1,0x6f4436)
 for(const [s,o,h] of [[71,-11,5.5],[79,-10.5,6],[84,-9,5.5],[88,-7.6,6],[92,-11,5.6],[96,-8.4,6.2],[100,-11.5,5.5],[103.5,-7.4,6]])slim(t,R(s,o),h,h*.5,{stems:1+(s%2),bark:0x38312c})
 slim(t,R(90,-8.5),6.5,4,{bark:0x352e29});scrub(t,70,106,-13,-6.5,14,1.5,27,{trees:0})
 // Garden at the north end: low trees, flower stalks, a few white pegs, 21-24 s.
 slim(t,R(128,-12.5),5,2.6,{bark:0x3b342e});slim(t,R(134.5,-13.5),5.4,3,{bark:0x3b342e})
 for(const [s,o] of [[120,-10],[125,-15],[131,-10.5]])shrub(t,R(s,o),.9)
 if(t.detail)for(let i=0;i<70;i++)grassTuft(t,R(124+14*rnd(i,1),-10.5+5*rnd(i,2)),.4,.3,i%2?0xbdb8a4:0x7a8055,7)
 else for(let i=0;i<60;i++){const [x,z]=R(126+12*rnd(i,1),-9.5+4*rnd(i,2)),y=t.ground(x,z);t.tri([x-.03,y,z],[x+.03,y,z+.02],[x+.12*(rnd(i,3)-.5),y+.35+.3*rnd(i,4),z+.1*(rnd(i,5)-.5)],i%2?0x8f896f:0x6f7550,1,.9)}
}
const noise=(x,z)=>.5+.5*sin(x*.83+z*2.1)*cos(x*.37-z*1.3)
function leftNorth(t){ // 26-40 s
 // Brown sheet-metal garage before the next block, grey ones in the yard.
 const u=[.41,.91];plank(t,[-711.6,-128.4],u,7.4,2.7,2.45,0x5a322d,0x45332e,.15);if(!t.detail)for(let i=0;i<20;i++)box(t,[-711.6+u[0]*(i-9.5)*.36+.91*1.37,-128.4+u[1]*(i-9.5)*.36-.41*1.37],u,.07,.05,0,2.4,0x6b3d36)
 if(!t.detail)lay(t,R,152,194,-11.5,-6.5,.20,grass,{n:3,rag:[.8,.5],alt:dry,mix:.45})
 tree(t,R(172,-9),{h:8.5,r:4.4,form:'broad',bark:0x4e483f});slim(t,R(170.5,-9.8),8,3.2,{stems:3});slim(t,R(176.5,-8),9,3.8,{bark:0x5d564c})
 for(const s of [162,166])slim(t,R(s,-13.5),4,1.5)
 scrub(t,154,200,-13,-6.8,34,2.5,31,{trees:.3})
 // Dark hut with a pale gable inside the thicket, 30 s.
 plank(t,R(186,-11.5),dir(186),4.4,3,1.9,0x746f6b,0x3b3733)
 slim(t,R(203,-10),9,4,{bark:0x4e473f})
 willow(t,R(236.3,-7.8),11,5.6,0x54473a)
 for(const [s,o,h] of [[244,-11,5],[248,-9.5,5.6],[252,-13,5],[257,-10,5.4],[262,-14,5]])slim(t,R(s,o),h,h*.42,{stems:3})
 scrub(t,242,277,-18,-7,16,2.2,35,{trees:.2})
}
// ---------- pitch with tyres, 33-36 s ----------
function pitch(t){
 const a=[-710,-67],b=[-723.5,-56],L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],v=[u[1],-u[0]],P=(s,o)=>[a[0]+u[0]*s+v[0]*o,a[1]+u[1]*s+v[1]*o]
 if(!t.detail)lay(t,P,-1,L+1.5,-6.5,6.5,.1,0x5f743c,{n:5,step:3,alt:0x6b7443,mix:.3})
 for(const s of [0,L]){const G=P(s,0);let g=own(t,'thing',G,{species:'goal',height:2.3});if(g&&!g.detail){const y=g.ground(...G),q=(o,h)=>{const p=P(s,o);return [p[0],y+h,p[1]]}
  for(const o of [-2.4,2.4])tube(g,q(o,-.1),q(o,2.25),.06,0xe9e8e2,6);tube(g,q(-2.4,2.25),q(2.4,2.25),.06,0xe9e8e2,6)}}
 // Half-buried tyres, blue and black, closing the pitch.
 const ring=[];for(let o=-7;o<=7;o+=.95)ring.push([-3,o,v],[L+3,o,v]);for(let s=-2;s<L+2.6;s+=.95)ring.push([s,-7.3,u],[s,7.3,u])
 if(!t.detail)ring.forEach(([s,o,d],i)=>{const [x,z]=P(s,o),y=t.ground(x,z),c=i%5?0x2b2d31:0x2f3d5c,n=[-d[1],d[0]],q=(r,k,m)=>[x+d[0]*r*cos(k)+n[0]*m,y+.02+r*sin(k),z+d[1]*r*cos(k)+n[1]*m]
  for(let j=0;j<5;j++){const k=PI*j/5,l=PI*(j+1)/5;t.quad(q(.5,k,-.11),q(.5,l,-.11),q(.5,l,.11),q(.5,k,.11),c,1,.95);for(const m of [-.11,.11])t.quad(q(.28,k,m),q(.5,k,m),q(.5,l,m),q(.28,l,m),shade(c,1.25),1,.85)}})
 // Flagpoles and the painted summer-house at the yard end.
 for(const [s,o,f] of [[5.5,-9,1],[L+5,7.5,0]]){const q=P(s,o),y=t.ground(...q);if(!t.detail){tube(t,[q[0],y,q[1]],[q[0],y+4.4,q[1]],.045,0xe3e2dc,5);if(f)for(const [h,c] of [[3.5,0xb6ab45],[3.95,0x4f7397]])t.quad([q[0],y+h,q[1]],[q[0]+.16,y+h-.3,q[1]+.1],[q[0]+.16,y+h+.1,q[1]+.1],[q[0],y+h+.45,q[1]],c,1)}}
 const o=[-719,-75];let g=own(t,'thing',o,{species:'shed',height:2.9})
 if(g&&!g.detail){const c=(x,z)=>[o[0]+u[0]*x+v[0]*z,o[1]+u[1]*x+v[1]*z]
  for(const x of [-1.5,1.5])for(const z of [-1.5,1.5])box(g,c(x,z),u,.1,.1,-.1,2.3,0x6b6155)
  box(g,c(0,1.5),u,3,.06,.05,.95,0xa8788a);box(g,c(-1.5,0),v,3,.06,.05,.95,0xb0808f);box(g,c(1.5,.7),v,1.4,.06,.05,.95,0x4a6aa0)
  const y=g.ground(...o),p=(x,z,h)=>{const q=c(x,z);return [q[0],y+h,q[1]]};for(const e of [-1,1]){g.quad(p(-2,e*2,2.2),p(2,e*2,2.2),p(2,0,2.9),p(-2,0,2.9),0x4c4a49,1,e>0?1:.85)};for(const x of [-2,2])g.tri(p(x,-2,2.2),p(x,2,2.2),p(x,0,2.9),0x5d5854,1,.9);box(g,c(0,0),u,1.6,.7,.65,.72,0x5b4c40)}
 for(const [s,f,h] of [[L+9,-4,5],[L+12,3,6],[L+7,-10,4.5]])slim(t,P(s,f),h,h*.42)
}
// ---------- reeds, birches, gardens of 41-56 s ----------
function marsh(t){reeds(t,279,333,-17,-5,1350,41);reeds(t,323.5,328,9,12.5,110,43);reeds(t,262,269,9,15,70,45)}
function rightMid(t){
 // Thicket north of the side road and tall trees over the bank, 39-43 s.
 scrub(t,288,313,6,14,22,2.6,51,{trees:.4});for(const [s,o,h] of [[289,7.5,9],[293,12,10],[298,11,9.5],[301,7,9],[305,13,9],[308,8,8.5]])slim(t,R(s,o),h,h*.36,{stems:2,bark:0x3c352f})
 for(const [s,o,h,r] of [[296,8,11,4.8]])tree(t,R(s,o),{h,r,form:'broad',bark:0x3c352f})
 slim(t,R(311.5,6.6),7.5,3.8,{bark:0x3a332d});slim(t,[-683,-3.5],9,3,{bark:0x5a5047});slim(t,R(327,11.5),8,3.6,{bark:0x4a433c})
 // Dug-over vegetable plot, then the row of trees behind the garages.
 if(!t.detail){lay(t,R,328,353,5.2,20,.19,soil,{n:5,step:2.5,rag:[.5,.9],alt:0x54483a,mix:.4});lay(t,R,337,350,10,10.8,.21,0x9a8d6b,{n:1,rag:[.3,.3]})}
 for(const [s,o,h] of [[338,24,8.5],[344,22,9],[349,25,9.5],[354,20,9],[359,18,9.5],[365,17,9],[371,16,8.5],[376,19,8]])slim(t,R(s,o),h,h*.4)
 slim(t,R(352,18),10,4.6,{bark:0x3f3832});slim(t,R(383,16),8,3.6,{bark:0x443d36})
 scrub(t,332,384,21,28,17,3.4,57,{trees:.5})
 birch(t,R(376.5,6.6),12,3.8);slim(t,R(378.5,8.2),9,3,{bark:0x5b544c})
 if(!t.detail)lay(t,R,385,432,7,16,.20,grass,{n:4,rag:[.6,.9],alt:0x75794d,mix:.35});
 for(const [s,o,h] of [[392,17,6],[400,19,6.5],[409,20,6]])slim(t,R(s,o),h,h*.42);scrub(t,386,412,11,18,9,1.9,53,{trees:.1})
}
function leftMid(t){ // wild orchard and birches before the nine-storey block, 47-57 s
 birch(t,R(376.3,-7.2),15,4.6,0xb9b6ab);birch(t,R(378,-6.4),14.5,4,0xb9b6ab);birch(t,R(371.5,-7),12.5,2.8,0xb9b6ab)
 for(const [s,o,h] of [[341,-9,6],[345,-13,6.8],[349,-10,6.4],[352.5,-17,7],[357,-12,7.2],[361,-16,7],[364,-10,6.2],[366,-20,7.5],[371,-14,6.6],[358,-22,7]])slim(t,R(s,o),h,h*.42,{stems:1+(s%2),bark:0x3d3630})
 slim(t,R(362,-18.5),9,4,{bark:0x3d3630});slim(t,R(369,-10.5),6.5,3.2,{bark:0x3d3630})
 scrub(t,336,372,-22,-7,24,1.8,61,{trees:.1,color:0x66574a})
 if(!t.detail){lay(t,R,337,412,-13,-6.5,.19,dry,{n:3,rag:[.9,.5],alt:grass,mix:.5});lay(t,R,374,392,-14,-9,.22,soil,{n:2,rag:[.6,.6]})}
 tufts(t,336,410,-13,-5,70,.5,[0x9a8a5f,0x85795a,0x6f7545])
 // Lawn below the block with its limewashed kerb, 54-58 s.
 const k=[[-810.5,77],[-816.3,67.8],[-820,62]];if(!t.detail){const f=way(k);for(let s=0;s<17;s+=1.25)box(t,f(s+.6),[-.55,-.83],1.2,.2,-.05,.3,rnd(s)<.3?0x97938a:0xc9c7bf);const g=way([[-813.2,80.3],[-824.3,87.7],[-831,92.2]]);for(let s=0;s<17;s+=1.25)box(t,g(s+.6),[g(s+1)[0]-g(s)[0],g(s+1)[1]-g(s)[1]],1.2,.2,-.05,.3,rnd(s)<.3?0x97938a:0xc9c7bf)
  lay(t,way([[-811,78.5],[-821,62.5]]),0,18,-7,-.8,.19,grass,{n:3,rag:[.5,.3],alt:0x75794d})}
 tree(t,[-813.5,80.5],{h:12.5,r:5,form:'broad',bark:0x433c35});shrub(t,[-818.5,76],3,2.2);shrub(t,[-829,88.8],2.6,1.8);slim(t,[-821,71],6,2.2,{stems:3});slim(t,[-829,63],5.5,2.2)
}
function leftWest(t){ // grass and trees along the blocks, 64-80 s
 if(!t.detail)lay(t,R,429,472,-13,-6.5,.20,grass,{n:3,rag:[.9,.5],alt:dry,mix:.4})
 slim(t,R(438,-8.5),9.5,4.6,{bark:0x3f3831});slim(t,R(446,-10),8,3.8,{bark:0x3f3831})
 for(const [s,o,h] of [[451,-8,6.5],[455,-11,7],[459.5,-8.5,6.4],[464,-10.5,7],[468,-8,6]])slim(t,R(s,o),h,h*.45,{bark:0x3f3831})
 shrub(t,R(466,-7),1.5)
 bins(t,R(478.5,-7.4),dir(478),{n:5,color:0x35503f,roof:0x39453f});if(!t.detail)lay(t,R,473,485,-9,-4,.15,0x7d7a74,{tag:1,n:2,rag:[.4,.4]})
 scrub(t,521,541,-10.5,-6.2,10,2.5,73,{trees:.3,color:0x493f37});scrub(t,487,502,-10.5,-6.2,10,2.6,71,{trees:.3,color:0x493f37});slim(t,R(531,-7.6),9,4,{bark:0x6a6258})
 for(const [s,o,h] of [[499,-14,6],[526,-14,6]])slim(t,R(s,o),h,h*.42)
}
function rightWest(t){ // walnut by the garages, fruit trees and plots, 64-80 s
 tree(t,R(467.5,8.6),{h:9,r:4.8,form:'broad',bark:0x554e45});slim(t,R(450,22),8,4.4,{bark:0x554e45});slim(t,R(461,17),5.5,2.6);slim(t,R(455,20),5,2.2)
 scrub(t,474,492,6.2,11,12,2.7,81,{trees:.5})
 for(const [s,o,h,r] of [[499.5,8,6.2,4],[505,7.8,6.4,4.2]]){tree(t,R(s,o),{h,r,form:'orchard',bark:0x453d36});lime(t,R(s,o),h)}
 for(const [s,o,h] of [[494,8.4,5.4],[510,10.5,4.8],[514,14,4.6]])slim(t,R(s,o),h,h*.5,{lime:true})
 for(const [s,o,h] of [[486,20,7.5],[496,22,7],[520,18,5],[525,22,5.5],[531,17,5],[537,21,5.6],[541,14,5]])slim(t,R(s,o),h,h*.42)
 if(!t.detail){lay(t,R,508,524,7.2,20,.19,soil,{n:4,rag:[.5,.9],alt:0x4f4538,mix:.4});lay(t,R,486,508,7.2,20,.19,dry,{n:4,rag:[.5,.9],alt:leaf,mix:.45})}
 scrub(t,508,541,8.5,17,15,1.3,83,{trees:0,color:0x5d5044});tufts(t,486,541,6,16,80,.5,[0x85795a,0x6c6a46,0x6f7545])
 // Tall dark fence of the house on the rise, 74-76 s.
 fence(t,[[-826,167],[-838,163.8],[-852,170],[-866,177.5]],{type:'solid',h:1.9,color:0x45423f,base:.2,post:2.6})
 // Pole of the village line at the plots.
 pole(t,R(497,14),{h:8,color:0x6c665d});pole(t,R(528,17),{h:8,color:0x6c665d});wires(t,[R(470,13),R(497,14),R(528,17)],{h:7.8,count:1,sag:.7})
}
// Limewash on the foot of a shared tree: follows its trunk axis.
function lime(t,[x,z],h){
 if(t.detail)return
 const y=t.ground(x,z),k=1.2/h,w=h*.0225;tube(t,[x,y,z],[x+.28*k*sin(x*7+z*11),y+1.2,z+.34*k*cos(x*7+z*11)],w+.02,0xc9c6bb,7,w)
}
// Street lamps with two arms on dark poles, from 53 s on.
function lamp(t,o,d,h=8.6){
 if(!(t=own(t,'thing',o,{species:'pole',height:h}))||t.detail)return
 const y=t.ground(...o),l=hypot(...d),u=[d[0]/l,d[1]/l];tube(t,[o[0],y-.2,o[1]],[o[0],y+h,o[1]],.16,0x4c453e,7,.1)
 for(const e of [-1,1]){const q=[o[0]+u[0]*e*1.5,y+h+.6,o[1]+u[1]*e*1.5];tube(t,[o[0],y+h-.1,o[1]],q,.035,0x55524d,4);box({...t,ground:()=>y+h+.55},q.filter((_,i)=>i!==1),u,.75,.26,0,.13,0xb7b8b3)}
}
function lamps(t){
 const L=[[388,-6],[411,-6.3],[440,-5.4],[491,-5.4],[523,-5.2],[541,-5.2]].map(a=>R(...a)),across=s=>{const d=dir(s);return [d[1],-d[0]]}
 L.forEach((o,i)=>i===2?pole(t,o,{h:8.4,color:0x4c453e}):lamp(t,o,turned(across(388+i*30),25)))
 wires(t,L,{h:8.3,count:2,gap:.35,sag:.6});wires(t,[L[1],R(425.5,14)],{h:5.6,count:1,sag:.4});wires(t,[L[3],R(497,14)],{h:7.8,count:1})
}
const prop=(s,o,draw)=>({at:R(s,o),draw})
export default {
 id:'s25',route:line.slice(0,-1),pave:false,
 // The transformer hut in the yard behind the corner block never shows: plain brick.
 buildings:[...nine,{at:[-865,63],floors:1,storey:2.6,plinth:.3,wall:0xa9a599,base:0x807b71,roofColor:0x5f5c56,front:'.',back:'.',end:'.'}],
 props:[prop(280,0,t=>{road(t);verges(t)}),prop(70,8,gardens),prop(90,8,gardenTrees),prop(60,-8,leftSouth),prop(170,-9,leftNorth),prop(225,-14,pitch),prop(300,-9,marsh),prop(340,10,rightMid),prop(360,-9,leftMid),prop(400,9,garages),prop(460,-8,leftWest),prop(500,9,rightWest),prop(440,-5,lamps)],
 trees:[]
}
