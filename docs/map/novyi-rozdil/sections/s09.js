// Second survey drive, 0-47 s: out of the side street, left at the monument, then north-west along the avenue.
// Seen: verge with birches, poles and grit bin (0-8), square with monument, car park and nine-storey tower (8-13),
// grey-green block across the road (14-17, 24-29), thujas and crossing sign (17-23), shop at the end of the block (28-30),
// police sign (33-36), police station block (37-41), slogan wall behind a clipped thuja hedge (41-43), old limes (43-47).
// The white monument itself is drawn by landmarks.js. Estimated: tree positions within the rows, pole spacing, widths of paths
// and car park. Rear elevations and the south verge east of the side street were not filmed: plain continuation.
import {own,box,tube,spruce,shrub,pole,wires,sign,shade,tree,birch} from '../props.js?v=sv18'
import {block} from '../block.js?v=sv18'
import {track,ribbon,kerb,patch,grass,litter,mud} from './s02.js?v=sv18'
const {hypot,cos,sin,PI,max,min,floor,round,abs}=Math
const axis=[[-1648.9,-175.1],[-1784.8,-117],[-1949,-45.7],[-2061.5,7.4]],A=track(axis)
// Distance along the axis at a given x, and the point d metres to the right (north) of it.
const S=x=>{let i=1;while(i<3&&axis[i][0]>x)i++;return A.L[i-1]+(A.L[i]-A.L[i-1])*(x-axis[i-1][0])/(axis[i][0]-axis[i-1][0])}
const off=(x,d)=>A.at(S(x),d)
const W=[-.917,.398],E=[.917,-.398],N=[.398,.917],Z=[-.398,-.917]
const up=(t,q,h)=>[q[0],t.ground(...q)+h,q[1]]
const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)}
const at=(q,draw)=>({at:q,draw})
// --- lettering: polylines on a 1 x 1.5 grid ------------------------------------
const glyph={П:[[0,0,0,1.5,.9,1.5,.9,0]],О:[[.2,0,0,.3,0,1.2,.2,1.5,.7,1.5,.9,1.2,.9,.3,.7,0,.2,0]],Л:[[0,0,.25,.3,.3,1.5,.9,1.5,.9,0]],І:[[.45,0,.45,1.5]],
 Ц:[[0,1.5,0,0,1,0,1,-.25],[.8,0,.8,1.5]],Я:[[.9,0,.9,1.5,.2,1.5,0,1.25,0,.95,.2,.7,.9,.7],[.4,.7,0,0]],С:[[.9,1.2,.7,1.5,.2,1.5,0,1.2,0,.3,.2,0,.7,0,.9,.3]],
 А:[[0,0,.45,1.5,.9,0],[.18,.5,.72,.5]],В:[[0,0,0,1.5,.65,1.5,.8,1.15,.65,.8,0,.8],[.65,.8,.9,.4,.65,0,0,0]],У:[[0,1.5,.45,.6],[.9,1.5,.3,0,0,0]],К:[[0,0,0,1.5],[.9,1.5,0,.7,.9,0]],
 Р:[[0,0,0,1.5,.7,1.5,.9,1.2,.9,.9,.7,.6,0,.6]],Ї:[[.45,0,.45,1.1],[.2,1.35,.3,1.5],[.6,1.35,.7,1.5]],Н:[[0,0,0,1.5],[0,.75,.9,.75],[.9,0,.9,1.5]],Г:[[0,0,0,1.5,.8,1.5]],
 Е:[[.85,1.5,0,1.5,0,0,.85,0],[0,.8,.7,.8]],М:[[0,0,0,1.5,.5,.6,1,1.5,1,0]],'!':[[.4,1.5,.4,.5],[.4,.2,.4,0]],L:[[0,1.5,0,0,.8,0]]}
for(const [a,b] of ['PР','OО','IІ','CС','EЕ'])glyph[a]=glyph[b]
// Text centred on o, readable from direction f. slant leans the letters.
function text(t,o,f,s,y,size,color,{w=.11,gap=1.3,slant=0}={}){
 const l=hypot(...f),F=[f[0]/l,f[1]/l],r=[-F[1],F[0]],g=t.ground(...o),p=(a,b)=>[o[0]+r[0]*(a+b*slant),g+y+b,o[1]+r[1]*(a+b*slant)]
 ;[...s].forEach((c,i)=>{const X=(i*gap-(s.length*gap-.4)/2)*size
  for(const q of glyph[c]||[])for(let k=2;k<q.length;k+=2){
   const a=q[k-2]*size,b=q[k-1]*size,u=q[k]*size,v=q[k+1]*size,L=hypot(u-a,v-b),e=-(v-b)/L*w*size,h=(u-a)/L*w*size,x=(u-a)/L*w*size*.8,z=(v-b)/L*w*size*.8
   t.quad(p(X+a-e-x,b-h-z),p(X+u-e+x,v-h+z),p(X+u+e+x,v+h+z),p(X+a+e-x,b+h-z),color)
  }})
}
// --- facades -------------------------------------------------------------------
// Elevations of p that look towards the avenue, with u running left to right as seen from outside.
function fronts(p,t,n=Z,len=12){
 const y=max(...p.map(q=>t.ground(...q)))
 return p.flatMap(([x,z],i)=>{
  const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l
  if(l<len||-dz*n[0]+dx*n[1]<.8)return []
  const P=(u,h,d)=>[a-dx*u-dz*d,y+h,b-dz*u+dx*d]
  const face=(u,v,h,H,d,c,k=1)=>t.quad(P(u,h,d),P(v,h,d),P(v,H,d),P(u,H,d),c,1,k)
  const block=(u,v,h,H,d,D,c,top=c)=>{face(u,v,h,H,D,c,.95);for(const s of [u,v])t.quad(P(s,h,d),P(s,H,d),P(s,H,D),P(s,h,D),c,1,.74);t.quad(P(u,H,d),P(v,H,d),P(v,H,D),P(u,H,D),top,1,1);t.quad(P(u,h,d),P(v,h,d),P(v,h,D),P(u,h,D),c,1,.6)}
  return [{l,P,face,box:block,y}]
 })
}
// Long block on a slope: equal parts, each on its own ground level; draw(part, index) from left to right.
function steps(p,t,n,count,draw){
 const f=fronts(p,t,n,30)[0],ds=p.map(([x,z])=>{const o=f.P(0,0,0);return (x-o[0])*n[0]+(z-o[2])*n[1]}),D=min(...ds),q=(u,d)=>{const o=f.P(u,0,d);return [o[0],o[2]]}
 for(let i=0;i<count;i++){const a=f.l*i/count,b=f.l*(i+1)/count;draw([q(b,0),q(a,0),q(a,D),q(b,D)],i)}
}
// Window with a light frame and n panes.
const pane=(f,u,v,h,H,d=.06,n=2,frame=0xe9e8e2,glass=0x515c60)=>{f.face(u,v,h,H,d,frame);const w=(v-u-.06)/n;for(let i=0;i<n;i++)f.face(u+.06+i*w,u+i*w+w,h+.07,H-.07,d+.015,i%2?shade(glass,1.15):glass)}
// Five-storey brick block of the avenue: dark strip of glass brick over every entrance, dark eave.
const strips=(spec,plans)=>(p0,t)=>steps(p0,t,N,plans.length,(p,part)=>{const plan=plans[part]
 const s={floors:5,storey:2.8,plinth:1.1,wall:0xa4a590,base:0x8b8a80,trim:0x4b4540,roofColor:0x58544f,parapet:.3,frames:[0xefeee9,0xefeee9,0xefeee9,0x6b4a38],door:0x3d3a38,awning:0x77797a,balcony:[0xd9d9d3,0xb9c48e,0xcfd0ca,0xa9aaa4],face:off(p[0][0],0),back:t.detail?'.':'wwgww',end:'.',...spec,front:[plan,plan.replace(/s/g,'.')]}
 const h=block(s,p,t.ground,t.quad,t.tri,t.fill,t.detail)
 for(const f of fronts(p,t,N)){
  const b=f.l/plan.length
  ;[...plan].forEach((c,i)=>{if(c!=='s')return
   const u=(i+.5)*b
   if(!t.detail){f.face(u-.85,u+.85,2.9,h-.35,.06,0x4e4f4c);f.box(u-1.5,u+1.5,2.55,2.72,0,1.5,0x8d9091);return}
   for(let k=3.1;k<h-.5;k+=.42)f.face(u-.8,u+.8,k,k+.05,.075,0x75756d)
   for(const k of [-.4,0,.4])f.face(u+k-.02,u+k+.02,2.9,h-.35,.08,0x696a64)
  })
  if(t.detail)for(let k=.9;k<h-.5;k+=.7)f.face(0,f.l,k,k+.025,.012,shade(s.wall,.88))
  else for(const i of [.28,.74])box({...t,ground:()=>f.y+h},[f.P(f.l*i,0,-4)[0],f.P(f.l*i,0,-4)[2]],W,1.1,.7,-.3,1,0x7f7870)
  if(part===plans.length-1)s.extra?.(f,t,h)
 }
})
// Shop in the west end of the block: ochre tiles under a maroon roof, 28-30 s.
function corner(f,t){
 const a=f.l-15.5,b=f.l
 if(!t.detail){
  f.box(a,b,-1,3.1,0,1.6,0x96805f);f.box(a+9,b,-1,3.1,1.5,2.6,0x96805f)
  t.quad(f.P(a-.3,3.05,2.1),f.P(a+9,3.05,2.1),f.P(a+9,4,0),f.P(a-.3,4,0),0x5d3a37);t.quad(f.P(a+8.8,3.05,3.1),f.P(b+.3,3.05,3.1),f.P(b+.3,4,0),f.P(a+8.8,4,0),0x64403c)
  f.box(a+4.5,a+8.5,-1,.35,1.6,2.9,0x8f8a80);return
 }
 for(const k of [.5,1,1.5,2,2.5])f.face(a,b-6.5,k,k+.03,1.615,0x7a6a50),f.face(a+9,b,k,k+.03,2.615,0x7a6a50)
 pane(f,a+1,a+2.6,.9,2.5,1.63,1);pane(f,a+5.2,a+6.5,.35,2.6,1.63,1,0xe3e2dc);f.face(a+10.2,a+12.8,.8,2.6,2.63,0xdad8d0);f.face(a+11.48,a+11.52,.8,2.6,2.64,0x9a978e)
 for(const k of [4.6,8.4]){tube(t,f.P(a+k,1.3,1.7),f.P(a+k,1.2,2.8),.025,0x565b63,4);for(const d of [1.7,2.8])tube(t,f.P(a+k,.3,d),f.P(a+k,1.25,d),.025,0x565b63,4)}
}
// Nine-storey tower of two shifted halves: blank brick end wall, loggias with beige parapets, white balconies at the corner.
function tower(p,t){
 const st=2.95,pl=1.5,h=block({floors:9,storey:st,plinth:pl,wall:0xb2a894,base:0xb9b8b2,trim:0x8d8677,roofColor:0x5b5852,face:off(-1845,0),front:'.',back:t.detail?'.':'w.g.w.w.g.w.w.g.w',end:'.',balcony:[0xa8a08d,0xc9c6bb]},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 const F=fronts(p,t)
 F.forEach((f,q)=>{
  const n=6,b=f.l/n,low=f===F.find(g=>g.P(0,0,0)[0]>-1850)||f.P(f.l,0,0)[0]>-1835
  if(!t.detail){f.face(0,f.l,-1.5,pl+.5,.05,0xb5b5b1);f.face(0,f.l,pl+.5,pl+st-.1,.04,0xa59a80)}
  for(let k=1;k<9;k++){
   const y=pl+k*st
   if(!t.detail)f.face(0,f.l,y+.95,y+st-.25,.05,0x3c4142),f.box(0,f.l,y-.2,y+1,0,.3,k%4===3?0xb7b0a0:0xa69f8f,0xb6b0a2)
   for(let i=0;i<n;i++){
    const u=i*b,v=u+b,r=rnd(i+q*7,k),out=low&&i===n-1
    if(out){ // projecting corner balconies, one in three glazed
     if(!t.detail){f.box(u+.2,v-.1,y-.2,y+1,.3,1.5,k%3?0xd0cfc8:0xbcb5a4);if(r<.35)f.box(u+.3,v-.2,y+1,y+2.5,.3,1.4,0xdcdcd6)}
     else if(r<.35)pane(f,u+.35,v-.25,y+1.05,y+2.45,1.42,4)
     continue
    }
    if(r<.68){if(!t.detail)f.face(u+.15,v-.15,y+1,y+st-.3,.2,r<.5?0x8f9797:0x6b7475);else pane(f,u+.15,v-.15,y+1,y+st-.3,.21,4,r<.1?0x8a6f52:0xe4e3dd)}
    else if(t.detail)pane(f,u+.9,v-.9,y+1,y+2.4,.07,2,0xa9a79f,0x2f3637)
   }
  }
  if(!t.detail)for(let i=0;i<=n;i++)f.box(max(0,i*b-.12),min(f.l,i*b+.12),pl+st-.3,h-.3,0,.42,0xb4ad9c)
  // Ground floor: windows over a pale base, entrance with a dark fascia and ramp (20-23 s).
  for(let i=0;i<n;i++){const u=i*b+.7,v=u+b-1.4
   if(low&&i===1){if(t.detail)continue;f.box(u-1.2,v+1.2,2.95,3.75,.3,1.7,0x26282b);f.face(u,v,.35,2.9,.07,0x2e3436);f.box(u-.9,v+.9,-1,.35,0,2.4,0xa9a8a2);tube(t,f.P(u-.9,.3,1.9),f.P(u-.9,3,1.9),.3,0x2b2c2e,8);continue}
   if(t.detail)pane(f,u,v,pl+.75,pl+2.2,.06,3,0xe6e5df,0x4d6464);else f.face(u,v,pl+.75,pl+2.2,.055,0x4f6163)}
  if(low&&t.detail){for(const d of [2.5,3.7])for(let i=0;i<5;i++){tube(t,f.P(b*2+i*1.5,-.3,d),f.P(b*2+i*1.5,1.25-i*.17,d),.025,0x8a8f91,4);if(i)tube(t,f.P(b*2+i*1.5-1.5,1.42-i*.17,d),f.P(b*2+i*1.5,1.25-i*.17,d),.03,0x8a8f91,4)}}
 })
 const c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),y=max(...p.map(q=>t.ground(...q)))+h-.4,g={...t,ground:()=>y}
 if(!t.detail)for(const s of [-11,11]){const o=[c[0]+E[0]*s+N[0]*(s<0?4.5:-3),c[1]+E[1]*s+N[1]*(s<0?4.5:-3)];box(g,o,E,7,5,0,2.6,0xa59b87);box(g,o,E,8.4,6.4,2.6,2.85,0x45443f)}
 // Courses of the brick end wall.
 if(t.detail)for(const f of fronts(p,t,E,10)){for(let k=1.5;k<h-.5;k+=.55)f.face(0,f.l,k,k+.03,.015,rnd(k)>.4?0x9a8f7b:0xb7ad99)}
}
// Parapet slits and satellite dishes of the northern blocks.
const dish=(t,f,u,h,d=.3)=>{const c=f.P(u,h,d+.35),r=.42;tube(t,f.P(u,h-.3,d-.3),c,.03,0x8b8d8c,4);for(let i=0;i<8;i++){const q=k=>{const a=k*PI/4,o=f.P(u+r*cos(a),h+r*sin(a),d+.5);return o};t.tri(q(i),q(i+1),c,0xd9d9d4,1,.85+.12*(i%3)/2)}}
const attic=(f,t,h,n,dishes)=>{if(!t.detail){for(const [u,k] of dishes)dish(t,f,u,k<0?h+.3:k);return}for(let i=0;i<n;i++)f.face((i+.5)*f.l/n-.14,(i+.5)*f.l/n+.14,h-1.05,h-.5,.02,0x2f302e)}
const north={floors:5,storey:2.8,parapet:1.4,plinth:1,wall:0xb0a88f,base:0x99958a,trim:0x6c6a62,roofColor:0x5f5c56,frames:[0xefeee9,0xefeee9,0xefeee9,0x7c5640],back:'w.ww.ww.ww.ww.w',end:'.'}
function square(p,t){ // behind the monument, 8-12 s: green panels between the windows
 const plan='wwwwwwwwwww',h=block({...north,back:t.detail?'.':'wwgwwgww',wall:0xaba58e,plinth:.9,face:off(-1794,0),front:plan,balcony:[0xa9aca9,0xdcdcd8,0xdcdcd8,0xc3c3bd,0xb5bb9c,0xdcdcd8,0x3f4784]},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 for(const f of fronts(p,t,Z,30)){const b=f.l/11
  if(!t.detail)for(let k=0;k<5;k++)for(const [i,j] of [[0,1],[1,2],[6,7],[7,8],[8,9],[9,10]])f.face((i+.5)*b+.7,(j+.5)*b-.7,.9+k*2.8+.8,.9+k*2.8+2.25,.03,0x87957f)
  // Four bays of balconies side by side: open grey, open, white glazed, open with one glazed top (56-58 s of 39523).
  for(let k=1;k<5;k++)for(let i=0;i<4;i++){const u=(3+i)*b,v=u+b,y=.9+k*2.8,c=[[0xb9bcc0,0xc6c9cc,0xe2e3e4,0xaeb39a],[0xb4b7bb,0x34407e,0xe2e3e4,0xb0b2b2],[0x9fae90,0xe0e1e2,0xe2e3e4,0xa5a69c],[0xdcdddd,0xa9aaa6,0xe2e3e4,0xdcdddd]][4-k][i],g=i===2||k===4&&i!==1||k===2&&i===1||k===1&&(i===0||i===3),D=i===3?1:1.35
   if(!t.detail){f.box(u+.04,v-.04,y-.15,y+1,0,D,c);if(g)f.box(u+.06,v-.06,y+1,y+2.5,0,D-.05,0xd9dadb)}
   else if(g)pane(f,u+.15,v-.15,y+1.05,y+2.4,D,4,0xe6e6e4,0x59666b)
   if(!t.detail&&k===4)f.box(u,v,y+2.5,y+2.62,0,D+.1,0x4a4640)}
  attic(f,t,h,14,[[6,-1],[7.5,-1],[9.5,-1],[14,-1],[16,12.5],[19,-1],[25,9.8],[30,-1],[31.5,10]])
 }
}
const shops=(p0,t)=>steps(p0,t,Z,3,(p,part)=>{ // seen between the trees at 0-8 s: glazed ground floor, taller than its neighbour
 const h=block({...north,back:t.detail?'.':'wwgwwgww',plinth:1.7,parapet:2.3,wall:0xb9b4a2,face:off(-1747,0),front:['.','gwwgwwgg','wwgwwgww'].map((q,i)=>i?[q,'gwwgwwgg','ggwwgwwg'][part===0?1:part===1?2:0]:q),balcony:[0xd9d9d4,0xa9aaa6,0xc8c6bb]},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 for(const f of fronts(p,t,Z)){
  const n=7,b=f.l/n
  if(!t.detail){f.face(0,f.l,-2,.75,.06,0xb9a396);f.face(0,f.l,3.75,4.25,.1,0x3d4664)}
  for(let i=0;i<n;i++){const d=i===3;if(t.detail)pane(f,i*b+.15,i*b+b-.15,d?.1:.75,3.7,.07,d?2:3,0xe9e9e6,0x59676a);else f.face(i*b+.15,i*b+b-.15,d?.1:.75,3.7,.055,0x5a686b);if(d&&!t.detail)f.box(i*b-.3,i*b+b+.3,-2,.1,0,2,0xaaa89f)}
  attic(f,t,h,8,part===1?[[6,8],[20,-1]]:[[12,-1]])
 }
})
// Police station in the ground floor of a long block, 37-41 s.
const police=(p0,t)=>steps(p0,t,Z,3,(p,part)=>{
 const plan=[['.........','wWwwwggWw','wgwwwgggw'],['wwww.wwww','wwwgwwwwg','wwwgwwwwg'],['.wwww.www','ggwwwwgww','ggwwwwgww']][part],h=block({...north,back:t.detail?'.':'wwgwwgww',plinth:1.3,parapet:2.4,storey:2.85,band:0xcfcec6,base:0xbdbbb2,face:off(-1914,0),front:plan,balcony:[0xe1e1de,0xe1e1de,0xa3b18d,0xa7adb3]},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 for(const f of fronts(p,t,Z)){
  attic(f,t,h,8,[[[3,10],[12.5,7.7],[14,10.5]],[[6,8],[12,10.6],[20,-1]],[[9,-1]]][part])
  const m=part?-99:14.2
  if(t.detail){ // ribbed cladding, doors, board and letters
   for(let u=.5;u<f.l;u+=.6)if(abs(u-m)>5.5)f.face(u,u+.03,1.3,4,.03,0xaeada6)
   if(part)continue
   for(const [u,w,c] of [[m-3.2,1.1,0x25282b],[m-.9,1.3,0x3a4143],[m+.9,1.4,0x454c4d],[m+3.4,1.3,0xcbcac4]])f.face(u-w/2,u+w/2,1.2,3.6,.09,c)
   for(let u=m-5.6;u<m+5.6;u+=.85)f.face(u,u+.3,1.2,3.9,.1,0xa9aaa5)
   const q=f.P(m,0,3.68);text({...t,ground:()=>f.y},[q[0],q[2]],Z,'ПОЛІЦІЯ',4.52,.5,0x2c2f86,{w:.14,gap:2.05})
   for(const u of [m-5,m+5])for(let i=0;i<8;i++){const c=k=>f.P(u+.32*cos(k*PI/4),4.9+.32*sin(k*PI/4),3.68);t.tri(c(i),c(i+1),f.P(u,4.9,3.7),0xe6e7e8)}
   for(let u=m-5.9;u<m+6;u+=.3)f.face(u,u+.02,4.2,5.5,3.64,0x8f9497)
   for(const s of [-1,1])for(let i=0;i<5;i++){const a=m+s*(6.2+i*.9),b=a+s*.9;tube(t,f.P(a,-.3,4.2),f.P(a,2.2-i*.3,4.2),.025,0x6c7073,4);tube(t,f.P(a,2.2-i*.3,4.2),f.P(b,1.9-i*.3,4.2),.03,0x6c7073,4)}
   continue
  }
  f.face(0,f.l,4.1,4.4,.35,0x4f3a36);f.box(0,f.l,4.05,4.12,0,.34,0x5a4440)
  if(part)continue
  f.face(m-6,m+6,1.1,4,.06,0x62676a);f.box(m-6.1,m+6.1,4.15,5.55,0,3.6,0xa9adb0,0x8c9093)
  for(const s of [-1,1]){ // slanted wings on struts
   const q=(u,v,d)=>f.P(m+s*u,v,d);t.quad(q(6.1,4.7,3.6),q(9.8,5.5,2.6),q(9.8,5.5,0),q(6.1,4.7,0),0x83888b,1,.9);t.quad(q(6.1,4.5,3.6),q(9.8,5.3,2.6),q(9.8,5.55,2.6),q(6.1,4.75,3.6),0x9fa4a7)
   tube(t,q(9.3,5.3,2.6),q(5.6,2.4,3.3),.05,0x4a4e50,4);for(const u of [4.9,5.5])tube(t,q(u,0,3.3),q(5.2,4.2,3.3),.07,0x4a4e50,4)
   const g=q(5.9,5.5,3.5),T=[g[0]+W[0]*.5,g[1]+1.3,g[2]+W[1]*.5];tube(t,g,T,.02,0xb9b9b4,4)
   for(const [a,c] of [[1,0x3358a4],[.72,0xd9c431]]){const k=v=>g.map((x,i)=>x+(T[i]-x)*v),A0=k(a),B=k(a-.28);t.quad(A0,B,[B[0]+.5,B[1]-.3,B[2]-.1],[A0[0]+.5,A0[1]-.3,A0[2]-.1],c)}
  }
  for(let i=0;i<13;i++)f.box(m-5.6,m+5.6,-2.2,1.15-i*.19,3.3+i*.3,3.6+i*.3,i%2?0xa9a7a0:0xbab8b1);f.box(m-5.6,m+5.6,-1.5,1.15,0,3.3,0xaaa8a1)
 }
})
const annex=(p,t)=>{const h=block({...north,back:t.detail?'.':'wwgwwgww',plinth:1,wall:0xaea78f,face:off(-1961,0),front:['wwwwwwwwwWw','wwwgggwwwWw'],balcony:[0xd9dad6,0xb4bd86,0xc9cac5,0xbfc39a]},p,t.ground,t.quad,t.tri,t.fill,t.detail)
 for(const f of fronts(p,t,Z,30))attic(f,t,h,10,[[24,7],[26,9.5],[28,7.2],[30,-1],[32,-1],[33.5,-1]])}
// Lamp with two white globes.
function globes(t,o){if(t.detail)return;tube(t,up(t,o,-.1),up(t,o,3.5),.06,0x5f6567,5);for(const s of [-.35,.35]){const c=up(t,o,3.6);c[0]+=s;tube(t,[c[0],c[1]-.2,c[2]],[c[0],c[1],c[2]],.08,0xe9e9e6,7,.24);tube(t,c,[c[0],c[1]+.22,c[2]],.24,0xf0f0ee,7,.06)}}
export function grit(t,o,d=W){ // tapered tub with a sloping lid
 if(t.detail)return
 const y=t.ground(...o)+.02,P=(a,b,h)=>[o[0]+d[0]*a-d[1]*b,y+h,o[1]+d[1]*a+d[0]*b],R=(a,b,h,g=h)=>[P(-a,-b,h),P(a,-b,h),P(a,b,g),P(-a,b,g)]
 const wrap=(A,B,c)=>{for(let i=0;i<4;i++)t.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],c,1,[.85,.95,.88,.78][i])}
 wrap(R(.4,.28,0),R(.56,.4,.62),0xd3c624);wrap(R(.62,.45,.6),R(.62,.45,.68),0xe0d32c);wrap(R(.62,.45,.68),R(.52,.34,.78,.94),0xe0d32c);t.quad(...R(.52,.34,.78,.94),0xe9de3c)
}
// --- ground --------------------------------------------------------------------
const walk=track([[-1714.9,-130.6],[-2054.3,18.7]]),far=track([[-1714,-163.4],[-1954.6,-59.2],[-2088,-.7]]),side=track([[-1804.7,-162.7],[-1790,-130.9],[-1784.8,-117]]),drive=track([[-1949,-45.7],[-1940.2,-22.4]]),court=track([[-1968.9,-88.3],[-1954.6,-59.2],[-1949,-45.7]]),tarn=track([[-1887.8,-72.4],[-1867.5,-31.3]])
const on=(T,x)=>{const [a]=T.at(0),[b]=T.at(T.len);return T.len*(x-a)/(b-a)}
const green=grass(0x6f7748,litter,.45),leafy=grass(0x6a6a4a,0x655b49,.9),soil=grass(0x635e4b,0x5f5646,.9),lawn=grass(0x6c744e,0x6c6b4c,.6)
const str=(t,x0,x1,a,b,c,o)=>ribbon(t,A,S(x0),S(x1),a,b,c,{step:4,wide:3.6,...o}),ston=(t,x0,x1,d,o)=>kerb(t,A,S(x0),S(x1),d,o)
const pave={h:.19,tag:.5}
// Tapers the corner of a verge: 0 at the end of the run, full depth r metres in.
const END=-1990
function northGround(t){
 str(t,-1704,-1789,3.5,21,leafy,{h:.09});str(t,-1812,-1830,15.5,25,soil,{h:.09});str(t,-1829.5,-1883.5,3.5,22,lawn,{h:.09});str(t,-1891.5,-1944.5,3.5,21,leafy,{h:.09});str(t,-1953,END,3.5,22,green,{h:.09})
 str(t,-1740,-1790,18.5,30,lawn,{h:.095});ston(t,-1704,-1715.5,3.62,{paint:true});ston(t,-1725.5,-1789,3.62,{paint:true});ston(t,-1829,-1883,3.62,{worn:.06});ston(t,-1892,-1944,3.62,{worn:.1,color:0xa29d92});ston(t,-1954,END,3.62,{worn:.08,color:0xa29d92})
 // Square and car park: pale worn slabs beyond a strip of asphalt.
 str(t,-1789.5,-1829,3.4,9.5,0x6f6e6a,{h:.15,tag:.51});str(t,-1789.5,-1829,9.5,15.5,(s,d)=>shade(0x7f7d76,.94+.1*rnd(floor(s/3),floor(d/2))),{h:.16,tag:.5});str(t,-1786,-1812,15.5,42,(s,d)=>shade(0x8d8a82,.94+.1*rnd(floor(s/3),floor(d/2))),{h:.13,tag:.5})
 for(const [x,a,b] of [[-1789.4,3.7,17],[-1829,3.7,15]])for(let d=a;d<b;d+=2)box(t,off(x,d),N,1.95,.16,0,.27,0xaaa79e)
 ribbon(t,walk,0,walk.len-50,-1.3,1.3,0x64625f,{h:.2,tag:.5,wide:1.3});for(const s of [-1.4,1.4])kerb(t,walk,on(walk,-1953),on(walk,END),s,{h:.22,color:0x9a968c,w:.1})
 {const q=track([[-1794.4,-95.7],[-1807.5,-124]]);ribbon(t,q,0,10,-1.7,1.7,0x7c7a74,{h:.21,tag:.5});ribbon(t,q,10,21,-1.7,1.7,0x6c6c6a,{h:.215,tag:.51})}
 // Driveways to the tower and the police yard.
 for(const [T,w,a,b] of [[tarn,2.9,3.6,34],[drive,5,3.4,18]]){ribbon(t,T,a,b,s=>-w-max(0,6-s),s=>w+max(0,6-s),0x5f5f5d,{h:.165,tag:.51,wide:2.6});for(const s of [-1,1])kerb(t,T,6.5,T===drive?13:b,s*(w+.1),{color:0xb5b1a6})}
 str(t,-1936,-1958,21,34,0x5d5d5b,{h:.17,tag:.51});for(let x=-1938;x>-1957;x-=2.7)box(t,off(x,31),N,3.6,.1,.17,.185,0xc9c8c1)
 // Slab path through the hedge to the slogan wall, 42 s.
 const q=track([[-1965.3,-20.3],[-1960.5,-9]]);ribbon(t,q,0,q.len,-.9,.9,(s)=>shade(0x6a6966,rnd(floor(s/1.1))*.2+.85),{h:.15,tag:.5,step:1.1})
 // Link from the kerb to the path by the crossing sign, 20-22 s.
 const k=track([off(-1856,3.7),off(-1858,16)]);ribbon(t,k,0,k.len,-.9,.9,0x6d6a63,{h:.14,tag:.5});for(const s of [-1,1])kerb(t,k,0,k.len,s,{h:.2,w:.1})
 for(let i=0;i<17;i++){const x=-1895-i*5.5;if(x<-1944&&x>-1954)continue;patch(t,off(x,6.5+7*rnd(i)),1.6+1.3*rnd(i,2),i%3?0x67604a:mud,{h:.11,dir:W,long:1.5})}
}
function southGround(t){
 str(t,-1774,-1799,-24,-3.5,leafy,{h:.088})
 str(t,-1704,-1780,-21,-3.5,leafy,{h:.09});str(t,-1795,-1946,-20,-3.5,(s,d)=>(s>S(-1868)?green:leafy)(s,d),{h:.09});str(t,-1953,END,-20,-5.3,leafy,{h:.09});str(t,-1953,END,-5.3,-3.3,0x625c54,{h:.15,tag:.51})
 str(t,-1704,END,-.14,.14,0x6a6a68,{h:.185,tag:.51,step:4}) // no centre line on the footage
 ston(t,-1704,-1778.5,-3.62,{paint:true});ston(t,-1796,-1945.5,-3.62,{worn:.12});ston(t,-1954,END,-5.3,{worn:.12})
 ribbon(t,far,0,on(far,END),-1.25,1.25,0x67655f,{h:.2,tag:.5,wide:1.3});ribbon(t,far,on(far,-1803),on(far,-1928),-12,-1.3,soil,{h:.085,wide:3})
 for(const s of [-1,1]){kerb(t,side,8,side.len-7,s*3.3,{worn:.15});ribbon(t,side,2,side.len-3.9,s>0?3.4:-11,s>0?11:-3.4,leafy,{h:.095})}
 {const q=track([off(-1803,-3.8),[-1807.5,-124]]);ribbon(t,q,0,q.len,-1.4,1.4,0x67655f,{h:.205,tag:.5})}
 for(const s of [-1,1])kerb(t,court,4,court.len-7,s*3.1,{worn:.2})
 for(let i=0;i<16;i++){const x=-1799-i*9;if(x<-1942&&x>-1957)continue;patch(t,off(x,-7-5*rnd(i,5)),1.5+1.5*rnd(i,9),i%2?0x625a47:mud,{h:.11,dir:W,long:1.4})}
 for(let i=0;i<9;i++)patch(t,off(-1812-i*19,-1.5-1.6*rnd(i)),.9+.8*rnd(i,4),0x565654,{h:.19,tag:.51,dir:W,long:2.4})
}
// --- planting ------------------------------------------------------------------
const olive=[0x585a40,0x51553c,0x605d44,0x4a503a]
// North side: thujas on bare trunks. x, offset, height, radius.
const thujas=[]
for(let i=0;i<8;i++)thujas.push([-1768+i*5.2,11.2+2.6*rnd(i,1),11.5+3*rnd(i),2.6]);thujas.push([-1784,10.5,12.5,2.7],[-1779.5,12,13,2.8],[-1775,10.8,11.5,2.6],[-1787,17,10.5,2.5],[-1770.5,12,12.5,2.7],[-1760,11,12,2.6],[-1755.5,13,11.5,2.5],[-1751,11.5,12,2.6],[-1744,11.5,11.5,2.5])
for(const [x,d,h,r] of [[-1822.5,18,14,2.6],[-1826.5,17,15.5,2.9],[-1830,19,13,2.5],[-1835,17.5,15,2.8],[-1838.5,19.5,11,2.5],[-1843,13,12.5,2.6],[-1847,18.5,12,2.6]])thujas.push([x,d,h,r])
for(const [x,d,h,r] of [[-1837,7.5,11,2.3],[-1844.5,11,8.5,2.7],[-1852,8.5,12,2],[-1859,12,10.5,2.4],[-1863,8,12.5,2.3],[-1867,13,9.5,2.3],[-1872,9,10.5,2.4],[-1877,13,11,2.3],[-1880.5,8.5,11.5,2.2],[-1895,9,11.5,2.3],[-1899.5,13,10.5,2.4],[-1904,8.5,12,2.3],[-1909,12.5,10.5,2.3],[-1914,9.5,11.5,2.4],[-1919,13,10.5,2.3],[-1924,10,11,2.4],[-1928.5,13.5,10,2.3],[-1937.5,13.5,10,2.2],[-1975,8.5,12,2.3],[-1978.5,11.5,11.5,2],[-1981.5,10,12,2.4],[-1986,7.5,11,2.2],[-1987,13,11,2.4]])thujas.push([x,d,h,r])
// Old street lime, cut back more than once: short trunk, a few steep heavy limbs, sheaves of long shoots. One pass.
export function lime(t,[x,z],h,r){
 if(!(t=own(t,'tree',[x,z],{species:'linden',height:h,width:2*r})))return
 if(t.detail)return
 const y=t.ground(x,z),s=x+z*7,R=(i,j)=>rnd(i+s,j),bark=[0x4f4840,0x554e44,0x4a453f][floor(R(1,1)*3)],twig=0x4e4842
 const thin=(a,b,w,c,k)=>{const d=[b[0]-a[0],b[2]-a[2]],q=R(a[0],b[1])*6.28,u=w*cos(q),v=w*sin(q);t.tri([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],b,c,1,k)}
 const F=[x+.25*(R(2,1)-.5),y+h*(.2+.08*R(3,1)),z+.25*(R(4,1)-.5)],n=3+floor(R(5,1)*2.6)
 tube(t,[x,y-.15,z],F,h*.028,bark,7,h*.018)
 for(let i=0;i<n;i++){
  const a=i*2*PI/n+R(i,6),c=cos(a),v=sin(a),d=r*(.38+.3*R(i,7)),e=h*(.52+.16*R(i,8)),M=[F[0]+c*d*.62,F[1]+(y+e-F[1])*.42,F[2]+v*d*.62],E=[F[0]+c*d,y+e,F[2]+v*d]
  tube(t,F,M,h*.0135,bark,5,h*.0105);tube(t,M,E,h*.0105,bark,5,h*.0085);tube(t,E,[E[0],E[1]+.22,E[2]],h*.012,bark,5,.03)
  for(let j=0;j<2;j++){const q=a+(j?-1:1)*(.7+.5*R(i,j+20)),o=[M[0]+r*.42*cos(q),M[1]+h*(.14+.12*R(i,j+22)),M[2]+r*.42*sin(q)];tube(t,M,o,h*.0065,bark,4,h*.005);sheaf(o,7,q,h*.26)}
  sheaf(E,13,a,h*.35);sheaf(M,3,a,h*.25)
 }
 function sheaf(o,m,a,l){for(let i=0;i<m;i++){
  const q=a+(R(i+o[0],31)-.5)*4.4,k=l*(.6+.5*R(i,o[1])),b=k*(.16+.55*R(i+o[2],33)),g=[o[0]+b*cos(q),min(y+h,o[1]+k),o[2]+b*sin(q)],w=.8+.4*R(i,35)
  thin(o,g,.032,twig,w)
  for(let u=i%2;u<1+i%2;u++){const f=.35+.3*u,p=o.map((v,j)=>v+(g[j]-v)*f),e=q+(u?-1:1)*(.6+R(i,u+40)),L=k*.34;thin(p,[p[0]+L*.6*cos(e),p[1]+L*.75,p[2]+L*.6*sin(e)],.02,twig,w)}
 }}
}
// Old thuja: bare stems under a ragged crown of several leaning tops. One pass, so it looks the same from any distance.
export function cedar(t,o,h,r,lift,color,dry=0){
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 if(t.detail)return
 const [x,z]=o,y=t.ground(x,z),s=(x*3+z)%97,tops=r>1.8?[[0,0,1,1],[.42,1.9+s,.84,.74]]:[[0,0,1,1]]
 for(const [d,a,k] of tops)tube(t,[x+d*.8*cos(a),y-.1,z+d*.8*sin(a)],[x+r*d*cos(a),y+lift+h*.2*k,z+r*d*sin(a)],.17,0x574a3e,5,.1)
 const H=h-lift,wide=k=>k<.3?.62+1.25*k:max(0,1-((k-.3)/.72)**1.7)
 tops.forEach(([d,a0,k0,q0],m)=>{
  const cx=x+r*d*cos(a0),cz=z+r*d*sin(a0),top=H*k0,R=r*q0,K=[-.03,.14,.34,.56,.78,1],n=7
  const p=(j,i)=>{i%=n;const a=(i+j*.5)*2*PI/n,w=R*.8*wide(max(0,K[j]))*(.62+.62*rnd(s+i*3.1+m,j));return [cx+w*cos(a),y+lift+top*K[j]+(j<1?.5*rnd(i+s,m):0),cz+w*sin(a)]}
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const b=.6+.06*j+.16*rnd(i+s,j+m);t.tri(p(j,i),p(j,i+1),p(j+1,i),color,1,b);if(j<4)t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),color,1,b*.88)}
  // Sprays: upright fans standing out of the body, lighter at the top.
  const N0=round((m?62:118)*(.6+h/24))
  for(let i=0;i<N0;i++){
   const k=.02+.95*(i+rnd(i,s))/N0,a=i*2.4+rnd(i,m+3),w=R*wide(k)*(.66+.5*rnd(i+s,5)),c=cos(a),v=sin(a),l=(.6+.65*rnd(i,s+2))*(1-.3*k),g=.13+.16*rnd(i,s+8),out=.1+.38*rnd(i,7)
   const b=[cx+w*c,y+lift+top*k-.25,cz+w*v],e=.5*(rnd(i,11)-.5),col=rnd(i,s+4)<dry*(c*cos(s)+v*sin(s)>0?1:.25)?0x6f5b46:rnd(i,13)<.3?shade(color,1.15):color
   t.tri([b[0]-v*g,b[1],b[2]+c*g],[b[0]+v*g,b[1]+.1,b[2]-c*g],[b[0]+c*l*out-v*e,min(b[1]+l,y+h),b[2]+v*l*out+c*e],col,1,.66+.22*k+.24*rnd(i,17))
  }
 })
}
// A few are turning brown.
function oak(t,o,h,r){ // young oak that keeps its dry brown leaves, 40-42 s
 if(t.detail)return
 tree(t,o,{h,r,form:'broad',twigs:0x5d4a3c,mistletoe:false});const y=t.ground(...o),n=200
 for(let i=0;i<n;i++){const a=rnd(i,o[0])*6.28,k=rnd(i,4),d=r*.95*Math.sqrt(rnd(i,8))*(1-.45*k),p=[o[0]+d*cos(a),y+h*(.36+.6*k),o[1]+d*sin(a)],s=.16
  const v=j=>[p[0]+s*(rnd(i,j)-.5)*2,p[1]+s*(rnd(i,j+1)-.5)*1.6,p[2]+s*(rnd(i,j+2)-.5)*2];t.tri(v(11),v(21),v(31),[0x69513f,0x745c47,0x5b4636][i%3],1,.85+.3*rnd(i,2))}
}
function larch(t,[x,z],h){ // leafless larch: one straight stem, level boughs with hanging twigs
 if(t.detail)return
 const y=t.ground(x,z);tube(t,[x,y-.1,z],[x,y+h,z],.17,0x54483e,6,.02)
 for(let i=0;i<34;i++){const k=.16+.8*i/34,a=i*2.4,l=h*.21*(1-k)+.35,c=cos(a),v=sin(a),o=[x,y+h*k,z],e=[x+l*c,o[1]-.15*l,z+l*v]
  t.tri([o[0],o[1]-.04,o[2]],[o[0],o[1]+.04,o[2]],e,0x5b4c40)
  for(let j=1;j<4;j++){const p=o.map((q,n)=>q+(e[n]-q)*j/3.2);t.tri(p,[p[0]-v*.03,p[1],p[2]+c*.03],[p[0]+.35*(rnd(i,j)-.5),p[1]-.25-.3*rnd(i,j+5),p[2]+.35*(rnd(i,j+9)-.5)],0x6b5745)}}
}
// Clipped evergreen ball, one pass.
function ball(t,[x,z],h,r,c=0x464f39){
 if(t.detail)return
 const y=t.ground(x,z),p=(j,i)=>{i%=8;const a=i*PI/4,w=r*[.6,1,.95,.55,0][j]*(.9+.2*rnd(i+x,j));return [x+w*cos(a),y+h*[0,.3,.65,.92,1][j],z+w*sin(a)]}
 for(let j=0;j<4;j++)for(let i=0;i<8;i++)t.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,1,.6+.13*j+.2*rnd(i,j+x))
 for(let i=0;i<40;i++){const a=i*2.4,k=rnd(i,x),w=r*(1-.5*k*k),q=[x+w*cos(a),y+h*(.1+.8*k),z+w*sin(a)];t.tri([q[0]-.07,q[1],q[2]],[q[0]+.07,q[1],q[2]+.07],[q[0]+.1*cos(a),q[1]+.24,q[2]+.1*sin(a)],c,1,.8+.4*rnd(i,3))}
}
// Clipped thuja hedge: a dense rounded mass on bare stems.
function clipped(t,pts,h=1.85){
 if(t.detail)return
 const T=track(pts),n=round(T.len/.9),c=0x464730,prof=[[-.5,.42],[-.95,.7],[-.95,1.45],[-.55,1.85],[.55,1.85],[.95,1.45],[.95,.7],[.5,.42]]
 const p=(i,j)=>{const e=i===0||i===n,[a,b]=prof[j%8],k=(.82+.34*rnd(i,j%8+pts[0][0]))*(e?.6:1),o=T.at(T.len*i/n,a*k);return [o[0],t.ground(...o)+(b-1.2)*(e?.7:.94+.14*rnd(i,j%8))+1.2*h/1.85,o[1]]}
 for(let i=0;i<n;i++)for(let j=0;j<8;j++)t.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c,1,(j===3?1:j===7?.45:j%4===0?.66:.82)*(.9+.2*rnd(i,j+3)))
 for(const i of [0,n])for(let j=1;j<7;j++)t.tri(p(i,0),p(i,j),p(i,j+1),c,1,.75)
 for(let i=0;i<T.len*26;i++){const u=rnd(i,1)*T.len,k=floor(rnd(i,2)*5)+1,f=rnd(i,3),a=prof[k],b=prof[k+1],o=T.at(u,a[0]+(b[0]-a[0])*f),y=t.ground(...o)+a[1]+(b[1]-a[1])*f
  t.tri([o[0]-.13,y-.12,o[1]-.06],[o[0]+.13,y-.1,o[1]+.06],[o[0]+.3*(rnd(i,5)-.5),y+.22,o[1]+.3*(rnd(i,6)-.5)],i%5?c:0x595a3e,1,.75+.4*rnd(i,4))}
 for(let u=.3;u<T.len;u+=.7){const o=T.at(u);tube(t,up(t,o,-.05),up(t,o,.8),.04,0x463b31,3)}
}
// Blue and yellow slogan wall, 41-43 s.
function slogan(t){
 const o=[-1961.5,-6.5],P=(a,d=0)=>[o[0]+E[0]*a+Z[0]*d,o[1]+E[1]*a+Z[1]*d],g={...t,ground:()=>t.ground(...o)},Y=0xb9b273
 if(t.detail){
  text(g,P(-4.2,.28),Z,'СЛАВА УКРАЇНІ',1.95,.36,0xdfe3ea,{w:.15,gap:1.2,slant:.25});text(g,P(4.3,.28),Z,'ГЕРОЯМ СЛАВА!',1.95,.36,0xdfe3ea,{w:.15,gap:1.2,slant:.25})
  // Town arms: light shield outline with a crown band.
  const c=P(0,.28);box(g,c,E,1.1,.02,1.5,2.5,0xd5d3bd);box(g,P(0,.3),E,.9,.02,1.6,2.4,0x3b62a6);box(g,c,E,1.2,.03,2.58,2.75,0xc9b877);tube(g,[c[0]+Z[0]*.05,g.ground()+1.7,c[1]+Z[1]*.05],[c[0]+Z[0]*.05,g.ground()+2.2,c[1]+Z[1]*.05],.3,0xe2e4e4,3,.02);return
 }
 for(const [a,w] of [[-4.2,7],[0,1.5],[4.3,7]]){box(g,P(a,.1),E,w,.2,.75,1.85,0xa9aab4);box(g,P(a,.1),E,w,.22,1.75,2.85,0x3a5ba0)}
 box(g,P(0,.12),E,16.2,.4,2.85,3.05,Y,0x7d7f52);box(g,P(0,.1),E,16,.3,.6,.76,Y);for(const a of [-7.9,-.8,.8,7.9])box(g,P(a,.12),E,.26,.4,-.3,2.9,Y)
}
function policeSign(t){
 const o=off(-1933,5.3),f=E;if(!t.detail){tube(t,up(t,o,-.1),up(t,o,2.4),.045,0x9a9d9b,6);box(t,o,N,1.05,.05,2.05,3.55,0xe3e4e2);box(t,[o[0]+f[0]*.03,o[1]+f[1]*.03],N,.97,.05,2.1,3.5,0x2b4c9b);box(t,[o[0]+f[0]*.05,o[1]+f[1]*.05],N,.8,.05,2.65,3.4,0xe6e7e4);return}
 const p=[o[0]+f[0]*.085,o[1]+f[1]*.085];text(t,p,f,'ПОЛІЦІЯ',3.08,.085,0x25282c,{w:.12});text(t,p,f,'POLICE',2.8,.095,0x25282c,{w:.12})
}
export const walker=(t,o,f)=>{o=[...o];const r=[-f[1],f[0]],y=t.ground(...o),p=(a,b)=>[o[0]+f[0]*.24+r[0]*a,y+b,o[1]+f[1]*.24+r[1]*a],q=(a,b)=>[o[0]+f[0]*.26+r[0]*a,y+b,o[1]+f[1]*.26+r[1]*a]
 const s=(c,a,b,u,v,w=.035)=>{const L=hypot(u-a,v-b),e=(v-b)/L*w,h=(u-a)/L*w;t.quad(q(a-e,b+h),q(u-e,v+h),q(u+e,v-h),q(a+e,b-h),c)}
 t.quad(p(-.38,2.52),p(.38,2.52),p(.38,3.28),p(-.38,3.28),0xe2e3e0);t.quad(q(-.35,2.55),q(.35,2.55),q(.35,3.25),q(-.35,3.25),0x2b4fa4);for(const k of [0,1])o[k]+=f[k]*.02;t.tri(q(-.3,2.62),q(.3,2.62),q(0,3.18),0xe6e7e4)
 const o2=[o[0]+f[0]*.02,o[1]+f[1]*.02];for(const l of [[0,2.95,-.02,2.8],[-.02,2.8,-.12,2.66],[-.02,2.8,.09,2.66],[.01,2.9,.1,2.82],[0,2.9,-.09,2.83]]){const [a,b,u,v]=l;const L=hypot(u-a,v-b),e=(v-b)/L*.022,h=(u-a)/L*.022,z=(a,b)=>[o2[0]+f[0]*.26+r[0]*a,y+b,o2[1]+f[1]*.26+r[1]*a];t.quad(z(a-e,b+h),z(u-e,v+h),z(u+e,v-h),z(a+e,b-h),0x23262b)}}
// Bare street trees. South: old limes with steep shoots; north: single ones among the thujas.
const south=[[-1797,-6.5,11,3],[-1803,-7.5,11.5,3],[-1808.5,-6.5,11,2.8],[-1815,-8,12,3.2],[-1821,-6.5,11,2.9],[-1827,-8.5,10.5,2.8],[-1833,-6.6,12,3.2],[-1840,-8,11,2.9],[-1846.5,-6.8,11.5,3],[-1853,-8.5,11,2.9],[-1860,-6.8,11.5,3],[-1876,-7.5,12,4],[-1882,-12,8,2.8],[-1890,-6,13.5,4.2],[-1897,-10.5,11,3],[-1901,-7,12,3.3],[-1905.5,-12,10,2.8],[-1909,-7.2,11.5,3],[-1917,-11,11,3],[-1931,-12,10.5,2.8],[-1944,-9,10.5,2.6],[-1960,-7.5,12,3.3],[-1966,-9,13,3.4],[-1971,-7.2,13,3.2],[-1977,-9,13.5,3.5],[-1983,-7.3,13,3.2],[-1988,-9.5,12.5,3.3],
 [-1716,-9,10.5,3],[-1727,-8,11,3.2],[-1739,-9,10.5,3],[-1750,-8,11,3.2],[-1762,-9,11,3.2],[-1773,-8,10.5,3]]
const bare=[[-1786.2,7.5,11,2.8],[-1777.8,8,10,3],[-1765,9,11,4],[-1755,7.5,10,3],[-1738,8,10.5,3.2],[-1725,8.5,11,3.2],[-1713,8,10.5,3],[-1840.3,9.5,11,2.8],[-1869.5,6.8,10.5,2.8],[-1907,6.3,10.5,2.8],[-1922,6.5,11,3],[-1936,8.3,12,3.8],[-1939,6.2,11,2.6],[-1961.5,6.6,12.5,3],[-1970.5,6.4,12,3.2],[-1975,12,10.5,2.8],[-1984,6.3,12,3.2],[-1808,35,8,3],[-1813,44,9,3]]
const lampsN=[-1717,-1759,-1779.6,-1832,-1852.5,-1893,-1934.5,-1964,-1985],lampsS=[-1710,-1745,-1775,-1810,-1845,-1896.5,-1930,-1957,-1984]
export default {
 id:'s09',pave:false,
 // Starts on the avenue, where s02 stops: the shared code then leaves kerbs and markings there to this file.
 route:[[-1649,-172.6],[-1784,-115.5],[-1794.2,-139.9],[-1788.4,-127],[-1788.5,-119],[-1794,-111.5],[-1844,-90],[-1904.6,-63.6],[-1965,-36.6],[-1990,-24.9]],
 trees:bare.slice(0,3).map(([x,d,h,r])=>[...off(x,d),h,r]),
 buildings:[
  {at:[-1834,-133],draw:strips({},['wWWnswW','gnswWgn','swWgnsw','WgWwwWw'])},
  {at:[-1895,-108],draw:strips({wall:0xa6a584,extra:corner},['swWgnsw','WgnswWg','nswWwww','WwwsnWw'])},
  {at:[-1845,-59],draw:tower},{at:[-1794,-51],draw:square},{at:[-1747,-83],draw:shops},{at:[-1914,-13],draw:police},{at:[-1961,20],draw:annex},
  // Behind the front row, glimpsed through the trees at 29 s: plain continuation.
  {at:[-1975,-118],draw:(p,t)=>t.detail||block({...north,parapet:.4,wall:0xa9a58f,front:'wgwwwgwwgwwwgw',back:t.detail?'.':'wgwwwgwwgwwwgw',face:[-1960,-80]},p,t.ground,t.quad,t.tri,t.fill,t.detail)}
 ],
 props:[
  ...[[-1700,-1800],[-1800,-1850],[-1850,-1900],[-1900,-1950],[-1950,-1992]].map(([b,a])=>at(off((a+b)/2,-8),t=>south.concat(bare.slice(3)).forEach(([x,d,h,r])=>{if(x<=b&&x>a)lime(t,off(x,d),h,r)}))),
  at([-1850,-80],northGround),at([-1850,-105],southGround),at([-1961.5,-6.5],slogan),at([-1933,-46],policeSign),
  at([-1810,-80],t=>{for(const o of [[-1790,-92],[-1791,-76],[-1811,-82],[-1814,-70]])globes(t,o)
   if(t.detail)return
   // Blue post with a white sail banner, litter urn (8-9 s).
   const o=off(-1788,7.5);box(t,o,W,.16,.16,-.2,4.6,0x2f4d8d);t.quad(up(t,o,1.9),up(t,[o[0]-.62,o[1]+.2],2.3),up(t,[o[0]-.5,o[1]+.15],4.5),up(t,o,4.9),0xc9cccd)
   const u=off(-1789.3,12);tube(t,up(t,u,0),up(t,u,.85),.3,0x8d7468,8,.36)}),
  at([-1770,-110],t=>{if(!t.detail){birch(t,off(-1782.4,7),11.5,2);birch(t,off(-1781,7.6),12,2.1)}
   for(const [x,d] of [[-1779,4.9]]){const o=off(x,d);if(t.detail){walker(t,o,E);continue} // crossing over a hump warning, 51-54 s of 39523
    sign(t,o,E,{shape:'triangle',h:2.05,size:.9});const c=[o[0]+E[0]*.2,o[1]+E[1]*.2];box(t,c,N,.76,.04,2.52,3.28,0xa9aba9);box(t,[o[0]+E[0]*.1,o[1]+E[1]*.1],N,.34,.02,1.8,1.9,0x2a2c2d)}}),
  at([-1784,-113],t=>{for(const [x,d] of [[-1775,5.4],[-1838,5.3],[-1958,5.2]])grit(t,off(x,d));grit(t,off(-1986,5.1))}),
  at([-1852,-82],t=>{if(t.detail)walker(t,off(-1852.5,4.7),E);else{const o=off(-1852.5,4.7);box(t,[o[0]+E[0]*.2,o[1]+E[1]*.2],N,.76,.04,2.52,3.28,0xa9aba9)}}),
  // Poles on both sides, lamps on the south wires and on some northern ones.
  at([-1840,-90],t=>{const n=lampsN.map(x=>off(x,4.7)),s=lampsS.map(x=>off(x,-4.7));n.forEach((o,i)=>pole(t,o,{h:8.6,color:0xb3b0a6,arm:i===2||i===3?undefined:Z}));s.forEach(o=>pole(t,o,{h:8.4,color:0x716b62,arm:N}));wires(t,n,{h:8.2,count:1});wires(t,s,{h:8,count:2})}),
  ...[[-1700,-1800],[-1800,-1860],[-1860,-1912],[-1912,-1992]].map(([b,a])=>at(off((a+b)/2,10),t=>thujas.forEach(([x,d,h,r],i)=>{if(x<=b&&x>a)cedar(t,off(x,d),h*1.06,r,1.5+.9*rnd(i),olive[i%4],i%4===1?.75:.06)}))),
  at([-1950,-38],t=>{ // dark columns by the police drive; the eastern one has a brown side
   cedar(t,off(-1942.3,6.9),13.5,1.75,1.3,0x5a5a40,.5);cedar(t,off(-1942,10),12,1.6,1.3,0x50553d)
   for(const q of [[-1945.5,-18],[-1940,-25]])oak(t,q[0]>-1941?off(-1957,10.8):[-1953,-11.5],q[0]>-1941?5.5:6.5,1.9)
   larch(t,[-1976,-9],12);larch(t,[-1980,-5],12.5);spruce(t,[-1973,-3],6,1.6,0x3f5a4a)
  }),
  at([-1821,-47],t=>{cedar(t,[-1821,-46],10.5,2.2,1,0x50553e);cedar(t,[-1824.5,-41],9,2,1,0x555740);for(const [x,z] of [[-1829,-38],[-1832,-36],[-1827,-34]])shrub(t,[x,z],3.2,1.8)}),
  // South side conifers: broad dark one at the block, columns and young pines by the yard (24-35 s).
  at([-1910,-75],t=>{cedar(t,off(-1868,-10),8,2.3,.3,0x414a3c);cedar(t,off(-1913.5,-7.4),11,1.35,.3,0x454d39);cedar(t,off(-1938,-7.6),13,1.5,.3,0x424a37)
   for(const [x,d,h] of [[-1922,-7.5,9.5],[-1926.5,-9,10.5],[-1930.5,-7,9]])spruce(t,off(x,d),h,1.9,0x42594a,1.2)}),
  at([-1966,-17],t=>{const w=(a,b,d)=>[walk.at(on(walk,a),d),walk.at(on(walk,b),d)]
   clipped(t,w(-1949.5,-1962,3));clipped(t,w(-1966.5,-1985,3))
   for(const [x,z,r] of [[-1942,-27,1],[-1938.5,-29,.9],[-1934,-31,1]])ball(t,[x,z],1.9,r)
  }),
  at([-1830,-75],t=>{ // clipped balls and topiary in front of the tower, 19-23 s
   for(const q of [[-1856,-62,.8,1],[-1853.5,-63.5,.7,.8],[-1851.5,-64.5,1.7,.7]])ball(t,q.slice(0,2),q[2],q[3])
   for(let i=0;i<6;i++){const o=[-1826-i*1.9,-82.3+i*.85];if(!t.detail)tube(t,up(t,o,0),up(t,o,1),.04,0x4b4035,4);ball({...t,ground:(x,z)=>t.ground(x,z)+.75},o,1.2,.6)}
   for(const [x,z] of [[-1872,-45],[-1876,-43],[-1880,-41]])shrub(t,[x,z],1.6)
  }),
  // Courtyard by the shop: low fence and a parasol, 29 s; bushes along the block.
  at([-1938,-82],t=>{const o=[-1938,-84];if(!t.detail){tube(t,up(t,o,0),up(t,o,2.3),.04,0x8b8b85,4);tube(t,up(t,o,2.1),up(t,o,2.7),1.5,0xa9776a,8,.05)}
   for(let i=0;i<9;i++){const q=far.at(on(far,-1931-i*1.9),-2.2);if(!t.detail){tube(t,up(t,q,0),up(t,q,.8),.03,0x777a76,4);if(i){const b=far.at(on(far,-1931-i*1.9+1.9),-2.2);for(const h of [.4,.78])tube(t,up(t,b,h),up(t,q,h),.022,0x777a76,4)}}}
   if(!t.detail)for(let i=0;i<14;i++)shrub(t,far.at(on(far,-1812-i*6.5),-9.5-1.5*rnd(i)),1.5+rnd(i,3))})
 ]
}
