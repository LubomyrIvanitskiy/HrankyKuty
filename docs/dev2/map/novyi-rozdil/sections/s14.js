// Survey drive 2, 47-76 s: the town centre, from the tree-lined end of the avenue
// (-1990,-26) to the turn at (-2162,65).
// Seen: cream slabs 47-51, avenue trees 47-53, house with the pharmacy 53-58, bus bay and
// billboard 57-63, shop parade 59-63 and 71, square, spruce and palace front 63-68,
// yellow corner house 69-76, kiosk and railings 69-73.
// Estimated: storey heights, places of trees and posts (about 3 m), heights of the palace
// front, kiosk size, depth of beds. Courtyard sides were not seen and repeat plain windows.
import {own} from '../props.js?v=sv26'
import * as P from '../props.js?v=sv26'
import {block} from '../block.js?v=sv26'
import {level,blot,puddle,LAWN} from './s05.js?v=sv26'
const {box,tube,pole,wires,fence,sign,shade,spruce,shrub,tree}=P
const {hypot,sin,cos,max,min,PI,abs,ceil,round,floor,sqrt}=Math
// Square frame shared with the palace model: u to the right along the avenue (south-east),
// v away from the palace, towards and across the avenue. The avenue axis is v=71.5.
const S0=sin(-.54),C0=cos(-.54)
const X=(u,v)=>[-2123+u*C0+v*S0,125+u*S0-v*C0]
const dir=(u,v)=>[u*C0+v*S0,u*S0-v*C0]
const rnd=i=>{const v=sin(i*127.1+11.7)*43758.5;return v-floor(v)}
const mix=(a,b,k)=>[16,8,0].reduce((v,i)=>v|round((a>>i&255)*(1-k)+(b>>i&255)*k)<<i,0)
const line=(u,T)=>{for(let i=1;i<T.length;i++)if(u<=T[i][0]||i===T.length-1){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(u-a)/(c-a)}}
const ax=u=>line(u,[[-120,72.3],[-48,71.3],[-3,71.9],[45,71.4],[113,69.3],[237,57]])
// --- ground --------------------------------------------------------------
// Draped sheet between u0..u1 and the lines va..vb (numbers or functions of u).
function area(t,u0,u1,va,vb,h,color,{step=3,tag=1}={}){
 if(t.detail)return
 const f=v=>typeof v==='function'?v:()=>v,a=f(va),b=f(vb),n=max(1,ceil((u1-u0)/step))
 let m=1;for(let i=0;i<=n;i++)m=max(m,ceil(abs(b(u0+(u1-u0)*i/n)-a(u0+(u1-u0)*i/n))/step))
 const p=(i,j)=>{const u=u0+(u1-u0)*i/n,o=X(u,a(u)+(b(u)-a(u))*j/m);return [o[0],t.ground(...o)+h,o[1]]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)t.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),typeof color==='function'?color(u0+(u1-u0)*(i+.5)/n,j/m):color,tag,1)
}
const noisy=(a,b,k=.5)=>(u,w)=>mix(a,b,k*rnd(floor(u/3)*7+floor(w*9)*3))
const grass=noisy(0x5e6445,0x66614c,.6),leafy=noisy(0x585143,0x61624a,.9),paved=noisy(0x85827f,0x7c7977,.9),road=noisy(0x6f6f70,0x767575,.9),tiles=noisy(0x8f8b88,0x847f7c,.9)
// Kerb stones along a line in the square frame. paint alternates yellow and dark.
function curb(t,pts,{h=.32,paint,w=.18,color=0x8f8c84}={}){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){
  const a=X(...pts[i-1]),b=X(...pts[i]),l=hypot(a[0]-b[0],a[1]-b[1]);if(l<.05)continue
  const n=max(1,round(l/(paint?1:2.4))),x=-(b[1]-a[1])/l*w/2,z=(b[0]-a[0])/l*w/2
  const Q=(q,k,g)=>{const u=a[0]+(b[0]-a[0])*q+x*k,v=a[1]+(b[1]-a[1])*q+z*k;return [u,t.ground(u,v)+g,v]}
  for(let k=0;k<n;k++){const e=k/n,f=(k+1)/n,c=paint?(k%2?0xc9b23c:0x55534f):shade(color,.88+.2*rnd(k*3+i+pts[0][0]));for(const m of [-1,1])t.quad(Q(e,m,.05),Q(f,m,.05),Q(f,m,h),Q(e,m,h),c,1,.82);t.quad(Q(e,-1,h),Q(f,-1,h),Q(f,1,h),Q(e,1,h),c,1,1)}
 }
}
const along=(u0,u1,f,step=6)=>{const n=max(1,ceil(abs(u1-u0)/step)),o=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;o.push([u,typeof f==='function'?f(u):f])}return o}
// --- walls ---------------------------------------------------------------
// Work plane on a wall from a to b (left to right seen from outside). s runs along it,
// h up from y, d outwards. Coordinates a, b in world metres.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,k=.84+.1*abs(dx)+.05*dz
 const at=(s,h,d)=>[a[0]+dx*s+dz*d,y+h,a[1]+dz*s-dx*d]
 const face=(s,e,h,H,d,c,q=1)=>t.quad(at(s,h,d),at(e,h,d),at(e,H,d),at(s,H,d),c,1,k*q)
 const solid=(s,e,h,H,d,D,c)=>{
  face(s,e,h,H,D,c)
  for(const q of [s,e])t.quad(at(q,h,d),at(q,h,D),at(q,H,D),at(q,H,d),c,1,.76*k)
  t.quad(at(s,H,d),at(e,H,d),at(e,H,D),at(s,H,D),c,1,1);t.quad(at(s,h,d),at(e,h,d),at(e,h,D),at(s,h,D),c,1,.6)
 }
 const win=(m,h,H,w=1.3,{parts=2,frame=0xe9e8e2,dark=0x49555c,far=0x59636a,grill=false,d=0}={})=>{
  if(!t.detail){face(m-w/2,m+w/2,h,H,d+.03,far);return}
  face(m-w/2,m+w/2,h,H,d+.045,frame)
  for(let i=0;i<parts;i++)face(m-w/2+i*w/parts+.06,m-w/2+(i+1)*w/parts-.05,h+.07,H-.07,d+.06,dark)
  face(m-w/2-.07,m+w/2+.07,h-.1,h-.01,d+.07,0xc4c0b6)
  if(grill)for(let i=0;i<7;i++)face(m-w/2+i*w/6-.012,m-w/2+i*w/6+.012,h,H,d+.1,0xd6d4cc)
 }
 // Balcony: o open railing, p solid parapet, g glazed above a parapet.
 const bal=(m,f,kind,c,w=3,D=1.05)=>{
  const l=m-w/2,r=m+w/2
  if(!t.detail){
   face(m-.9,m+.9,f+.1,f+2.3,.03,0x565c5e);solid(l,r,f-.14,f+.02,0,D,0x8d8880)
   if(kind!=='o')solid(l+.03,r-.03,f+.02,f+1,.02,D-.03,c)
   if(kind==='g'){solid(l+.05,r-.05,f+1,f+2.5,.02,D-.06,0xe2e1dc);for(const q of [0,1,2,3]){const s=(r-l-.2)/4;face(l+.1+q*s+.05,l+.1+(q+1)*s-.05,f+1.1,f+2.38,D-.04,0x6b767c)}}
   return
  }
  face(m-.85,m-.05,f+.1,f+2.2,.05,0xe6e4dd);face(m-.77,m-.13,f+.9,f+2.1,.065,0x49555c);face(m+.05,m+1,f+.85,f+2.2,.05,0xe6e4dd);face(m+.12,m+.93,f+.92,f+2.13,.065,0x49555c)
  if(kind==='o'){face(l,r,f+.95,f+1,D,c);for(let s=l;s<=r;s+=.14)face(s,s+.022,f,f+.97,D,c);for(const q of [l,r])for(let d=.1;d<D;d+=.16)t.quad(at(q,f,d),at(q,f,d+.022),at(q,f+.97,d+.022),at(q,f+.97,d),c,1,.8)}
  if(kind==='g')for(const q of [l+.04,r-.04])t.quad(at(q,f+1.1,.1),at(q,f+1.1,D-.15),at(q,f+2.38,D-.15),at(q,f+2.38,.1),0x6b767c,1,.8)
  if(kind==='p')for(let s=l+.5;s<r;s+=.5)face(s,s+.02,f+.05,f+.97,D-.02,shade(c,.85))
 }
 // Chipped render and damp patches, near pass.
 const age=(s,e,h,H,n,c)=>{if(t.detail)for(let i=0;i<n;i++){const q=s+rnd(i*3+L)*(e-s-1),g=h+rnd(i*5+L)*(H-h-.6),w=.15+1.4*rnd(i*7)*rnd(i*11);face(q,min(e,q+w),g,min(H,g+.2+1.1*rnd(i*13)),.012,c,rnd(i*17)<.5?.95:1.06)}}
 return {L,at,face,solid,win,bal,age}
}
// The same with the ends given in the square frame.
const wallUV=(t,a,b,y)=>wall(t,X(...a),X(...b),y)
// Letters as strokes on a 2 x 4 grid, pairs of digits x y.
const glyph={А:'001420 0121',Б:'240400202202',В:'000414231202 1221201000',Г:'000424',Д:'00012120 01142421',Е:'24040020 0222',Ж:'0024 0420 1014',З:'04142312212000',И:'04002420',Й:'04002420 0525',І:'1014',Ї:'1014 0525',К:'0004 240220',Л:'00142420',М:'0004122420',Н:'0004 2024 0222',О:'0004242000',П:'00042420',Р:'0004242202',С:'24040020',Т:'1014 0424',У:'0412 241000',Ч:'040222 2420',Ь:'0400202202',Ш:'04002024 1014',Ю:'0004 0212 1424201014',Я:'2024040222 1200','&':'20031424010021',L:'040020',N:'00042024',S:'240402222000',D:'00041423211000','2':'042422020020','3':'04242000 0222','7':'042410'}
Object.assign(glyph,{A:glyph.А,E:glyph.Е,C:glyph.С,O:glyph.О,M:glyph.М,I:glyph.І})
function text(w,str,m,y,H,c,d=.1,{fit,bold=.15}={}){
 const u=H/4,adv=H*.72;let n=str.length*adv-.22*H;const q=fit?min(1,fit/n):1;n*=q
 ;[...str].forEach((ch,i)=>{for(const l of (glyph[ch]||'').split(' '))for(let j=2;j<l.length;j+=2){
  const a=+l[j-2]*u*q,b=+l[j-1]*u,e=+l[j]*u*q,f=+l[j+1]*u,L=hypot(e-a,f-b)||1,k=H*bold/2,p=(e-a)/L*k,r=(f-b)/L*k,s=m-n/2+i*adv*q
  w.quad([[s+a-p+r,y+b-r-p],[s+e+p+r,y+f+r-p],[s+e+p-r,y+f+r+p],[s+a-p-r,y+b-r+p]],d,c)
 }})
}
// The outline corner nearest to a point of the square frame.
const snap=(p,o)=>{const q=X(...o);return p.reduce((a,b)=>hypot(a[0]-q[0],a[1]-q[1])<hypot(b[0]-q[0],b[1]-q[1])?a:b)}
const edge=(t,p,a,b,y)=>wall(t,snap(p,a),snap(p,b),y)
const withText=(t,w)=>Object.assign(w,{quad:(q,d,c)=>t.quad(...q.map(([s,h])=>w.at(s,h,d)),c,1,1)})
// Shell of a house: walls of every edge, dark eaves, flat or no roof.
function shell(p,t,y,H,{color,base,h0=.6,low=3,eaves=0x45423f,over=.55,roof=0x5d5a56}){
 if(t.detail)return
 const S=p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 if(roof)t.fill(p,(a,b,c)=>t.tri([a[0],y+H+.1,a[1]],[b[0],y+H+.1,b[1]],[c[0],y+H+.1,c[1]],roof,2))
 p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const w=S>0?wall(t,a,b,y):wall(t,b,a,y)
  w.face(0,w.L,-low,H,0,color);w.face(0,w.L,-low,h0,.04,base);if(eaves)w.solid(-.3,w.L+.3,H-.05,H+.2,-.2,over,eaves)
 })
}
// Plain windows on an unseen side.
const plain=(t,w,floors,f0,st,step=3.3)=>{
 const n=max(1,floor(w.L/step)),b=w.L/n
 for(let k=0;k<floors;k++)for(let i=0;i<n;i++){const m=(i+.5)*b,h=f0+k*st+.85;t.detail?w.face(m-.72,m+.72,h-.1,h+1.5,.022,0xdedcd4):(w.face(m-.62,m-.03,h,h+1.4,.045,0x59636a),w.face(m+.03,m+.62,h,h+1.4,.045,0x59636a))}
}
const topOf=(t,...q)=>max(...q.map(o=>t.ground(...X(...o))))
// --- House with the pharmacy, 53-59 s: five grey storeys, brick stacks, shops below.
const GREY=0x8c887b
function pharmacy(p,t){
 const y=topOf(t,[103,50.2],[74,50.2])+.1,f0=.55,st=2.85,H=f0+5*st+.35
 shell(p,t,y,H,{color:GREY,base:0x8b887f})
 const F=withText(t,edge(t,p,[45.6,50.1],[103.3,50.4],y)),s=u=>u-45.6,f=k=>f0+k*st,light=0xe4e3de
 // Balcony stacks from the right end of the front to the left one.
 const stacks=[[100,[,,['o',0x8b877a],['g',light],['o',0x7d9a4e]],3.1],[89.3,[,['g',light],['g',light],['g',light],['g',light]],3],
  [73,[,0,['g',0xe8e7e3],0,['g',0xbcb9ae]],2.9],[62.3,[,['p',light],['g',light],['p',light],['g',0xa9a499]],2.9],[54.4,[,0,['g',0xa59f94],['o',0x7b5a48],0],2.7],[47.6,[,0,['o',0xa9a395],['o',0x4a4540],['o',0x3f3a36]],2.5]]
 for(const [u,rows,w] of stacks)for(let k=1;k<5;k++){const q=rows[k];if(q)F.bal(s(u),f(k),q[0],q[1],w);else F.win(s(u),f(k)+.8,f(k)+2.3,1.7,{parts:3})}
 // Windows between them; some frames are old brown ones.
 const cols=[96.3,93.2,86,82.6,79.3,69.6,66.3,59,57.3,51.2]
 cols.forEach((u,i)=>{for(let k=1;k<5;k++)F.win(s(u),f(k)+.85,f(k)+2.25,i%3===2?.95:1.2,(i*5+k*3)%11===4?{frame:0x5b4638}:{})})
 // Ribbed panels below the windows, exposed brick under the eaves, downpipes.
 if(t.detail){for(const u of cols)for(let k=1;k<5;k++)for(let j=0;j<6;j++)F.face(s(u)-1,s(u)+1,f(k)-.5+j*.2,f(k)-.46+j*.2,.014,0x716e63)
  F.age(0,F.L,2.9,H-.3,70,0x7c786b)}
 else{for(const [a,b] of [[49.5,53],[56,61],[64,67.5]])F.face(s(a),s(b),f(4)+2.3,H-.05,.015,0x8a6452);for(const u of [102.6,91.3,76,64.3])F.solid(s(u),s(u)+.13,0,H,.03,.17,u>100?0xd5d4cf:0x85827b)
  // Brick stacks on the roof, set behind the front.
  for(const u of [94,76,58.5])box({...t,ground:()=>y},X(u,48.9),dir(1,0),3.6,1.4,H,H+2.5,0x7f6054,0x594842)
  for(let k=0;k<2;k++)F.face(0,F.L,H+.5+k*.4,H+.52+k*.4,-.1,0x6f6c68)}
 // Dishes.
 if(!t.detail)for(const [u,h] of [[98,11.9],[97.6,8.2],[84.4,12.6],[81,11.3],[79.8,12.7],[71,13.1],[67.7,9.9],[93.9,13.2],[49.6,6.2]])for(let i=0;i<8;i++){const q=j=>F.at(s(u)+.42*cos(j*PI/4),h+.42*sin(j*PI/4),.45+.1*sin(j*PI/4));t.tri(q(i),q(i+1),F.at(s(u),h,.3),0xd0cfca,1,.95)}
 // Ground floor, right to left: white and pink shop, grey bay, pharmacy, dark kiosk shop,
 // barred windows, yellow steps, dark shop at the far end.
 if(!t.detail){
  F.face(s(94.6),s(103.2),.1,2.9,.05,0xcbc7c2);F.solid(s(96.5),s(102.5),2.9,3.65,.05,.3,0x4a2f33);F.face(s(99.2),s(102.9),.2,2.8,.07,0xb59a9e);F.face(s(99),s(100.1),0,2.3,.09,0x6a5040);F.solid(s(98),s(101),2.5,2.66,.05,1.1,0x6b5a56)
  F.face(s(91.4),s(94.6),-.5,2.9,.05,0x9a9c9c);F.win(s(93),.6,2.2,1)
  F.face(s(83.9),s(91.2),-.3,2.95,.05,0xb9c6bd);F.solid(s(83.9),s(91.2),2.5,3.05,.05,.28,0x35704a)
  F.face(s(87.9),s(90.4),.35,2.35,.07,0xe3e6a6);F.face(s(84.2),s(86.6),.1,2.35,.07,0x93a69c);F.face(s(86.9),s(87.6),0,2.3,.08,0xdfe5b0)
  F.solid(s(86.3),s(88.1),2.3,2.75,0,1.2,0x2c4f58);for(const u of [84,87.7,90.8])F.solid(s(u)-.1,s(u)+.1,0,2.5,.05,.22,0x3c8a50)
  F.face(s(78),s(83.7),-.3,3.2,.06,0x55565a);F.solid(s(78),s(83.7),2.55,3.2,.06,.22,0x45464b)
  F.face(s(78.4),s(80),.3,2.1,.08,0x3a4250);F.face(s(80.5),s(81.7),0,2.2,.08,0xb9c0c0);F.face(s(82.4),s(83.5),.2,2.2,.1,0x3b2f2a);for(const u of [78.1,82.2])F.face(s(u),s(u)+.1,0,2.5,.12,0xd0433a)
  for(const u of [75.2,71.5,68.5])F.win(s(u),.6,2,1.3,{grill:true})
  F.solid(s(76.4),s(77.2),.6,2.9,.05,.18,0x3f6a66)
  F.face(s(45.8),s(53.6),.1,3.1,.05,0x4a4b4e);F.solid(s(45.8),s(53.6),2.6,3.3,.05,.3,0x35363a)
  for(const u of [47.3,49.2,51.1,52.7])F.face(s(u)-.75,s(u)+.75,.5,2.4,.07,0xaab5b4)
  F.face(s(58.5),s(60.5),.9,2.9,.06,0xb3b9b5)
  // Yellow steel landing with steps.
  const Y=0xcdbb2f;F.solid(s(58),s(61.5),.75,.87,0,1.5,Y);for(let i=0;i<5;i++)F.solid(s(57.4)-i*.35,s(57.8)-i*.35,.62-i*.16,.68-i*.16,.2,1.4,Y);for(const u of [58,59.7,61.4])for(const h of [1.45,1.85])F.solid(s(58),s(61.5),h,h+.05,1.45,1.5,Y);for(const u of [58.1,61.4])F.solid(s(u),s(u)+.07,-.6,1.85,1.43,1.5,Y)
  for(let i=0;i<4;i++)F.solid(s(46),s(50.5),-.8,.3-i*.2,0,1.2+i*.35,0xa8a49b)
  F.solid(s(55),s(57.5),2.3,2.9,.05,.12,0xc9bd3a)
  F.solid(s(91.5),s(92.4),2.3,2.9,.05,.4,0xd6d6d2);F.solid(s(70),s(70.9),3.1,3.7,.05,.4,0xd6d6d2)
 }else{
  for(const u of [88.6,89.5])F.face(s(u),s(u)+.06,.35,2.35,.09,0xf0f0ea)
  F.win(s(97.4),.7,2.3,1.5);F.win(s(95.4),.7,2.2,.9)
  text(F,'АПТЕКА',s(86),3.15,.62,0xd6512c,.3,{fit:3.5});text(F,'НАПОЇ & ТЮТЮН',s(81),2.7,.34,0xf2f2ee,.24,{fit:3.6})
  ;[...'ЛОМБАРД'].forEach((c,i)=>text(F,c,s(76.8),2.62-i*.28,.2,0xe9efec,.2))
  // Ornament of the dark red board.
  for(let i=0;i<9;i++){const u=s(97)+i*.62;F.face(u,u+.3,3.05+.25*rnd(i),3.3+.25*rnd(i),.32,i===4?0xe3ded5:0xb4574a)}
 }
 // Green cross.
 if(!t.detail){const q=s(83.9);F.solid(q-.45,q+.45,2.95,3.25,.3,.42,0x8fd06a);F.solid(q-.15,q+.15,2.65,3.55,.3,.43,0x8fd06a)}
 // End wall, 54 s: two columns of windows, white downpipes, clean panel joints.
 const E=edge(t,p,[103.3,50.4],[103.2,37.9],y)
 for(const q of [3.1,9.4])for(let k=0;k<5;k++)E.win(q,f(k)+.85,f(k)+2.25,1.75,{parts:3})
 if(!t.detail){for(const q of [.15,6.3])E.solid(q,q+.13,0,H,.03,.17,0xd8d7d2);E.face(5.5,8.5,2.9,3.6,.05,0xbdb8a9);E.solid(1,1.9,2,2.6,.05,.4,0xdad9d4)}
 else{E.age(0,E.L,3,H,22,0x7c786b);for(let k=1;k<5;k++)for(let j=0;j<7;j++)E.face(4.4,8,f(k)+.9+j*.2,f(k)+.94+j*.2,.014,0x76736a)}
 // Wing along the lane and the courtyard sides.
 for(const [a,b] of [[[46,-5.3],[45.6,50]],[[60,38],[60,-5]],[[103,38],[60,38]]]){const w=edge(t,p,a,b,y);if(w.L>5)plain(t,w,5,f0,st,3.2)}
}
// --- Shop parade, 59-63 and 71 s: two storeys, one long platform with a railing.
function parade(p,t){
 const y=topOf(t,[77,95],[24,95.6])+.55,H=8.3
 shell(p,t,y,H,{color:0x8f8a7f,base:0x55534f,h0:.15,over:.75,eaves:0x3c3a38})
 const F=withText(t,edge(t,p,[77.5,94.7],[21.5,95.7],y)),s=u=>77.5-u
 const B=0x7c5c4b
 if(!t.detail){
  // Brick piers between the windows east of the joint, grey blocks west of it.
  F.face(0,s(57),4.45,6.9,.02,B);F.face(s(57),F.L,4.45,6.9,.02,0x6f6b66);F.face(0,F.L,6.9,H,.03,0x8b8678)
  for(const u of [77.2,66.9,57,44.2,36,22])F.solid(s(u),s(u)+.13,0,H,.04,.18,0x55504b)
  // Ground floor by shop.
  F.face(0,s(72.8),-.5,4.3,.04,0x98948b);F.face(s(72.8),s(60.8),-.5,4.3,.05,0xc2c2c6);F.face(s(60.8),s(57.2),-.5,4.3,.05,0xcfcfcf)
  F.face(s(57.2),s(49.8),-.5,4.45,.04,0xc2b06a);F.face(s(49.8),s(38),-.5,4.6,.05,0x4b494b);F.face(s(38),s(34.3),-.5,4.3,.05,0x8d8f90);F.face(s(34.3),F.L,-.5,4.35,.05,0xa0a2aa)
  // Bank with lit windows.
  for(const u of [70.4,65.4]){F.face(s(u)-1.6,s(u)+1.6,.5,2.9,.07,0xdfe1b0);for(const q of [-.75,.7])F.face(s(u)+q-.45,s(u)+q+.45,.7,2.1,.085,0xa9bfae)}
  F.solid(s(68.9),s(65.9),3.05,3.45,.05,.18,0x3f7a52);F.face(s(62.9),s(62),0,2.5,.08,0xb9b36a);F.solid(s(63.9),s(63),.4,2.2,.05,.4,0x2e5d45)
  F.solid(s(76.6),s(74),2.4,3.1,.05,.2,0xd8d8d4)
  // Lombard, Konfisklad, Sim 23, dark shop, Podorozhnyk, Econom Class boards.
  F.solid(s(60.6),s(57.6),3.1,4.2,.05,.25,0xdedfe2);F.face(s(60.4),s(59.3),0,2.3,.08,0xe7e7e2);F.solid(s(60.5),s(57.4),2.35,2.95,.05,.16,0xcfbf3e)
  F.solid(s(57.2),s(49.9),2.95,4.1,.04,.3,0xd8ca45)
  F.face(s(56.7),s(50.3),.55,2.8,.07,0xd6d4a2)
  F.solid(s(49.8),s(38),2.75,3.75,.05,.45,0x3a3330);for(let i=0;i<5;i++)F.face(s(49.8),s(38),2.9+i*.17,2.95+i*.17,.46,0x8e7c2c);F.solid(s(49.8),s(38),2.62,2.75,.05,.5,0xe6ef3c)
  F.face(s(48),s(39.5),.55,2.55,.07,0xcfd3b0);F.face(s(39.6),s(38.3),0,2.5,.08,0xd9dcc0);F.solid(s(49.7),s(48.3),0,2.3,.05,.3,0x2f2e30)
  F.solid(s(37.8),s(34.6),2.7,3.5,.05,.3,0x2c2e31);F.face(s(37.4),s(35),0,2.5,.07,0xb9c6c6)
  F.solid(s(34.2),s(27.2),3,4.1,.05,.35,0x2d6a55);F.face(s(33.8),s(31),.4,2.7,.07,0xd9cd6c);F.solid(s(30.8),s(27.9),0,2.75,.05,.2,0x2d6a4c);F.face(s(30.3),s(28.3),0,2.3,.22,0xe5e2bb)
  F.solid(s(27.1),s(21.8),3,4.1,.05,.35,0xd9b92f);F.face(s(25.4),s(23.5),-.1,2.7,.07,0xe6e5df)
  // Platform with a dark wall, steps to the jeweller's door. Its front steps down to the street.
  const g={...t,ground:()=>y},rect=(u0,u1,v0,v1,h0,h1,c,top)=>box(g,X((u0+u1)/2,(v0+v1)/2),dir(1,0),abs(u1-u0),abs(v1-v0),h0,h1,c,top)
  rect(77.3,37.5,91.4,95,-2.5,-.03,0x4a4845,0x77746f)
  for(let i=0;i<5;i++)rect(61,55.5,89.4+i*.4,91.4,-2.5,-.95+i*.19,0x6b6864,0x85827c)
 }else{
  F.face(s(68.1),s(67.9),.5,2.9,.1,0xe9e9e4)
  for(let i=0;i<=6;i++){const u=56.7-i*6.4/6;F.face(s(u)-.04,s(u)+.04,.55,2.8,.1,0xefeee8)}
  // Posters with yellow and red figures, without faces.
  for(const u of [55.9,54.2,52.9,51.4]){F.face(s(u)-.16,s(u)+.16,.7,1.5,.09,0xd9b92f);F.face(s(u)-.2,s(u)+.2,1.5,2.2,.09,u>55||u<52?0xc4473c:0xe8e6df)}
  for(let i=0;i<9;i++)F.face(s(48)+i*1.06-.04,s(48)+i*1.06+.04,.55,2.55,.1,0xeceae4)
  text(F,'ПЕРШИЙ',s(59.1),3.7,.36,0x2b2d33,.27,{fit:2.1});text(F,'ЛОМБАРД',s(59.1),3.2,.36,0x2b2d33,.27,{fit:2.3})
  F.face(s(54.6),s(51.2),3.08,3.24,.32,0xb8493c);konf(t,F,s(53))
  text(F,'СІМ 23',s(47.6),3.05,.55,0xf4f4ee,.48,{fit:2.8});text(F,'ЗРУЧНИЙ МАРКЕТ',s(42.2),3.05,.34,0xf0f0e6,.48,{fit:4.2})
  text(F,'ПОДОРОЖНИК',s(29.7),3.35,.45,0xf3f5f0,.37,{fit:3.9});text(F,'ECONOM',s(25.9),3.3,.5,0x2c6a5c,.37,{fit:2.1});text(F,'C',s(24.5),3.15,.95,0xc24a35,.37,{bold:.2});text(F,'LASS',s(23.1),3.3,.5,0x2c6a5c,.37,{fit:1.4})
  for(let i=0;i<10;i++){const q=j=>F.at(s(32.5)+.45*cos(j*PI/5),3.55+.45*sin(j*PI/5),.37);t.tri(q(i),q(i+1),F.at(s(32.5),3.55,.37),0xdfe9e0)}
  F.face(s(32.55),s(32.45),3.2,3.9,.39,0x3f8a62);F.face(s(32.85),s(32.15),3.5,3.6,.39,0x3f8a62)
  for(const u of [25.35,24.45,23.55])F.face(s(u)-.04,s(u)+.04,0,2.6,.1,0xc9c8c2);for(const q of [-.75,.1])F.face(s(24.5)+q,s(24.5)+q+.65,.35,2,.09,0x57615f);F.face(s(25.3),s(23.6),2.1,2.6,.1,0xd6c94a)
  for(const q of [-.8,.1])F.face(s(29.3)+q,s(29.3)+q+.6,.3,2,.24,0xc9b848)
  F.age(0,F.L,4.5,8.1,46,0x655c52)
 }
 // Upper windows: pairs, tall, some lit.
 for(let i=0;i<17;i++){const u=75.9-i*3.24,lit=i>5&&i%4!==1;F.win(s(u),4.85,6.75,i>5&&i%2?2.1:1.7,{parts:i%2?3:2,d:.03,dark:lit?0x9ba6a4:0x5a666b,far:lit?0x8c9796:0x616b6e})}
 // Railing of the platform, open at the steps.
 const R=wallUV(t,[77.3,91.5],[37.5,91.5],y)
 for(const [a,b] of [[0,16.2],[21.9,39.8]]){if(!t.detail){for(const h of [.5,1])R.solid(a,b,h,h+.05,-.03,.03,0x35373a);for(let q=a;q<=b;q+=2)R.solid(q,q+.06,0,1,-.03,.03,0x35373a)}else for(let q=a;q<b;q+=.16)R.face(q,q+.025,.05,1,0,0x35373a)}
 // Side towards the turn, 71-72 s: plaster below, big white windows, pharmacy cross, ramp.
 const E=edge(t,p,[21.5,95.7],[21.5,137],y)
 if(!t.detail){E.face(0,3.4,-1,H-.1,.03,0xa0a2aa);E.face(3.4,E.L,-1,4,.03,0xa7a6a2);E.solid(3.5,3.65,0,H,.03,.16,0x4b4a48)
  for(const [h,H,w,d] of [[2.55,2.95,1.3,.0],[2.1,3.4,.42,.02]])E.solid(5.2-w/2,5.2+w/2,h+.6,H+.6,.3+d,.42+d,0x6fd68c)
  E.solid(3.9,8,2.4,3,.05,.2,0x3f78b5);E.face(4.2,7.6,.1,2.3,.05,0xcbb94a);for(const h of [.75,1.1])E.solid(3.8,16,h,h+.05,2,2.05,0xc9bb3f);for(let q=3.8;q<16.1;q+=2)E.solid(q,q+.06,-1,1.1,2,2.05,0xc9bb3f)
  E.solid(3.8,16,-1.5,0,0,2,0x8b8883)
 }else E.age(0,E.L,0,H,26,0x8a877f)
 for(let i=0;i<12;i++){const q=5+i*3;if(q>E.L-1)break;E.win(q,4.7,6.9,2.3,{parts:4});if(i>1)E.win(q,.9,2.9,2.3,{parts:4})}
 for(const [a,b] of [[[77.5,137],[77.5,95]],[[37,107],[61,107]]])plain(t,edge(t,p,a,b,y),2,.3,4,3.4)
}
// КОНФІСКЛАД needs a letter Ф that is a ring on a stem.
function konf(t,F,m){
 const k={...F},H=.5,a=.4;[...'КОН ІСКЛАД'].forEach((c,i)=>text(k,c,m-1.85+i*a+.25,3.42,H,0x2f2d28,.32))
 const q=m-1.85+3*a+.25-.18;for(const [s,e,h,g] of [[.15,.22,-.05,.57],[0,.36,.1,.17],[0,.36,.36,.43],[0,.07,.1,.43],[.3,.36,.1,.43]])F.face(q+s,q+e,3.42+h,3.42+g,.32,0x2f2d28)
}
// --- Yellow corner house, 69-76 s.
const YEL=0xc5bea3
function corner(p,t){
 const y=topOf(t,[-24,93],[-24,110])+.05,H=12.5
 shell(p,t,y,H,{color:YEL,base:0x9c8377,h0:.55,over:.7,roof:0})
 // Hipped roofs over both wings; they meet at the corner.
 if(!t.detail)for(const [a,b,c,d,z] of [[-79,-23.2,92.3,109.5,1],[-38.8,-23.2,92.3,129.8,0]]){
  const q=(u,v,h)=>{const o=X(u,v);return [o[0],y+h,o[1]]},e=H+.18,r=H+3,m=z?(c+d)/2:(a+b)/2,i=7
  const A=z?q(a+i,m,r):q(m,c+i,r),B=z?q(b-i,m,r):q(m,d-i,r),K=0x4d4b49
  if(z){t.quad(q(a,c,e),q(b,c,e),B,A,K,2,.9);t.quad(q(a,d,e),q(b,d,e),B,A,K,2,.9);t.tri(q(a,c,e),q(a,d,e),A,K,2,.85);t.tri(q(b,c,e),q(b,d,e),B,K,2,.95)}
  else{t.quad(q(a,c,e),q(a,d,e),B,A,K,2,.85);t.quad(q(b,c,e),q(b,d,e),B,A,K,2,.95);t.tri(q(a,c,e),q(b,c,e),A,K,2,.9);t.tri(q(a,d,e),q(b,d,e),B,K,2,.9)}
 }
 // Seen from the side street the corner is on the right.
 const F=withText(t,edge(t,p,[-24,129.2],[-23.6,93],y)),s=v=>129.2-v
 const fl=[3.55,6.6,9.6]
 ;[[95.6,1.55],[99.6,1.5],[103.7,1.6,1],[107.5,1.15,1],[111,1.1],[114,1],[118,1.2],[121.4,1.2],[124.6,1.2],[127.5,1.2]].forEach(([v,w,old],i)=>fl.forEach((h,k)=>F.win(s(v),h+.75,h+2.35,w,{parts:w>1.3?2:2,frame:old&&(k!==1||i===3)?0x58463a:0xe8e6df})))
 if(!t.detail){
  const G=0x86ad50
  F.face(0,F.L,.55,2.5,.03,0xcfc2b4);F.solid(0,F.L,3.15,3.3,0,.16,0xd8d3c2)
  F.solid(s(103),s(93.2),2.4,3.05,.03,.16,G);F.solid(s(108.6),s(103),2.4,3.05,.03,.14,G);F.solid(s(108),s(104),2.35,3.1,.05,.24,0x26262a)
  F.solid(s(117.2),s(110.4),2.3,2.95,.03,.9,0x7d3152);F.face(s(121),s(110.4),0,2.4,.05,0xb9aabb)
  F.solid(s(116.4),s(114),-1,2.3,0,1.8,0xb7b6b4);F.solid(s(113.4),s(109.2),2.3,2.55,0,1.3,0x6a3a42);F.face(s(110.4),s(109.2),0,2.3,.06,0x9a7a62)
  for(const [v,w] of [[106.7,1.6],[104.9,1.4],[101.4,1.6],[95.9,1.7]])F.face(s(v)-w/2,s(v)+w/2,.75,2.25,.06,0x4b4f4c)
  F.solid(s(100.3),s(97.2),1.1,2.3,.05,.12,0x8fb85e)
  for(const v of [102.3,116.2])F.solid(s(v),s(v)+.14,.3,H,.03,.18,v>110?0x6b6250:0xa9a79e)
  for(const [v,h] of [[108.5,8.9],[96,6.7]])for(let i=0;i<8;i++){const q=j=>F.at(s(v)+.5*cos(j*PI/4),h+.5*sin(j*PI/4),.55+.15*sin(j*PI/4));t.tri(q(i),q(i+1),F.at(s(v),h,.35),0xd0cfca)}
  for(const [v,u] of [[98,-31],[104,-29.5],[108,-32],[113.5,-31],[121,-30],[124,-32]])box({...t,ground:()=>y},X(u,v),dir(0,1),1.3,.8,H+1.2,H+3.9,0x8f877a,0x4b4641)
  box({...t,ground:()=>y},X(-27.6,105.6),dir(0,1),2.6,2.4,H+.6,H+2.3,0x4b4543,0x45423f)
  for(const [v,u] of [[102,-29],[109.5,-30],[117,-29]])tube(t,[X(u,v)[0],y+H+1.5,X(u,v)[1]],[X(u,v)[0],y+H+6,X(u,v)[1]],.03,0x77787a,3)
 }else{
  text(F,'ANDI',s(107.1),2.55,.38,0xf1f0ec,.26,{fit:1.1});text(F,'ОДЯГ & ВЗУТТЯ',s(105.1),2.6,.27,0xf1f0ec,.26,{fit:2})
  text(F,'ДОЗВОЛЬ СОБІ БІЛЬШЕ СТИЛЮ',s(97.8),2.58,.3,0x2f3a2a,.18,{fit:6.1});text(F,'ANDI',s(98.75),1.95,.26,0xf0efe8,.14)
  {const q=F.at(s(102),2.5,.18);t.tri(q,F.at(s(101.5),2.5,.18),F.at(s(101.75),2.95,.18),0xc8432f)}
  // Stone facing of the plinth, grilles, pink posters.
  for(let i=0;i<60;i++){const q=s(109)+rnd(i)*15.3,h=.02+.27*(i%2);F.face(q,q+.45,h,h+.24,.055,[0xab8b7d,0x8f7468,0xb79d90][i%3])}
  for(const v of [101.4,95.9])for(let i=0;i<9;i++)F.face(s(v)-.8+i*.2,s(v)-.77+i*.2,.75,2.25,.09,0x27282a)
  for(const [v,c] of [[112,0x9c6fae],[118.4,0xc06d9a],[120,0x93b85c]])F.face(s(v)-.6,s(v)+.6,.4,2.1,.08,c)
  F.age(0,F.L,3.4,H-.2,40,0xb5ac8d)
 }
 // Avenue side: window, balconies, then a gabled bay with a round vent.
 const E=withText(t,edge(t,p,[-23.6,93],[-78.6,93.3],y)),e=u=>-23.6-u
 for(const u of [-26.3,-33,-56,-59.5,-66,-69.5,-73,-76.5])fl.forEach(h=>E.win(e(u),h+.75,h+2.35,1.15))
 fl.forEach((h,k)=>{if(k)E.bal(e(-29.6),h,k===2?'g':'o',k===2?0x5b4a3f:0x3b3836,2.7,1.1);else E.win(e(-29.6),h+.75,h+2.35,1.2);if(k)E.bal(e(-62.7),h,k===2?'p':'g',0x8a7a66,2.6)})
 const D=.6
 if(!t.detail){
  E.solid(e(-54),e(-35),-2,H,0,D,YEL);const top=H+3.6,m=e(-44.5)
  t.tri(E.at(e(-54.3),H,D),E.at(e(-34.7),H,D),E.at(m,top,D),YEL,1,.94)
  for(const k of [-1,1]){const a=E.at(m+k*10.2,H-.15,D+.5),b=E.at(m,top+.15,D+.5),c=E.at(m,top+.15,-8),d=E.at(m+k*10.2,H-.15,-8);t.quad(a,b,c,d,0x4d4b49,2,k>0?.95:.85);t.quad(E.at(m+k*10.2,H-.45,D+.3),E.at(m,top-.2,D+.3),b,a,0xc9c1a4,1,.9)}
  for(let i=0;i<10;i++){const q=j=>E.at(m+.55*cos(j*PI/5),H+1.7+.55*sin(j*PI/5),D+.03);t.tri(q(i),q(i+1),E.at(m,H+1.7,D+.03),0x4f4a42)}
  E.solid(e(-54),e(-35),9.1,9.3,D,D+.14,0xddd5b8);for(const u of [-51,-47,-42,-38])E.solid(e(u)-2.2,e(u)-1.95,4,9.1,D,D+.1,0xd9d0b0)
  E.face(e(-34.9),e(-23.7),.55,2.4,.03,0xcfc2b4);E.solid(e(-26.5),e(-23.7),2.4,3.05,.03,.16,0x4a9a58);E.face(e(-26.3),e(-24.9),0,2.4,.06,0x3a3b40)
  E.solid(0,E.L,3.15,3.3,0,.16,0xd8d3c2);E.face(e(-54),E.L,0,3.1,.03,0xb9b3a5)
 }else{text(E,'ANDI',e(-25.1),2.55,.3,0xf1f0ec,.18);E.age(e(-34),e(-24),3.4,H-.2,16,0xa99d75)}
 for(const u of [-51,-47,-42,-38])fl.forEach((h,k)=>E.win(e(u),h+.75,h+2.35,1.1,{d:D}))
 for(const u of [-52,-46,-43,-37])E.win(e(u),.9,2.4,1.5,{d:D})
 for(const [a,b] of [[[-78,110],[-38,110]],[[-38,110],[-38,129]],[[-38,129.4],[-24,129.4]]])plain(t,edge(t,p,a,b,y),4,.5,3.02)
}
// --- Cream slabs, 47-51 s: grey stair shafts, maroon canopies above the entrances.
function slab(a,b,o={}){return (p,t)=>{
 const y=max(t.ground(...a),t.ground(...b))+.2,f0=.9,st=2.8,H=f0+5*st+.3
 shell(p,t,y,H,{color:0xc5c0aa,base:0x4d4a46,h0:.85,over:.7,eaves:0x45413d})
 // Left to right from the avenue: a is the south-east end.
 const F=withText(t,wall(t,a,b,y)),n=4,M=F.L/n,f=k=>f0+k*st
 for(let m=0;m<n;m++){
  const q=m*M+4.6
  for(let k=0;k<5;k++){
   for(const [d,w] of [[2.6,1.1],[5.3,1.8],[8.1,1.1],[10.6,1.8]])if(q+d<F.L-.9)F.win(q+d,f(k)+.85,f(k)+2.3,w,{parts:w>1.2?3:2,frame:(k*5+m*3+d|0)%7===2?0x6a5242:0xe9e7e0})
   if(k)F.bal(q-2,f(k),(k+m)%3?'g':'o',[0xd6d2c6,0x7c7a86,0x6a5046,0xbab4a2][(k*3+m)%4],2.6,.9)
  }
  if(!t.detail){
   F.solid(q-.3,q+.75,0,H+.9,.0,.35,0x8a8780)
   F.solid(q-4,q+1.8,2.95,3.15,0,1.7,0x553a36);t.quad(F.at(q-4,3.6,0),F.at(q+1.8,3.6,0),F.at(q+1.9,3.1,1.8),F.at(q-4.1,3.1,1.8),0x5d3c38,2,.95)
   F.face(q-1.6,q-.5,.1,2.3,.06,0x5b4a3f);F.face(q-3.8,q-1.8,.3,2.6,.05,0xb7ab97);F.solid(q-4,q+.6,-2,.05,0,1.5,0x8a867d)
   F.face(0,F.L,f(1)-.12,f(1)-.02,.02,0xa39b80)
   box({...t,ground:()=>y},[F.at(q+1,0,-5)[0],F.at(q+1,0,-5)[2]],[b[0]-a[0],b[1]-a[1]],2.6,1.1,H,H+1.9,0x8f6350,0x5c4a42)
  }
 }
 F.age(0,F.L,1,H-.2,40,0xb5ab8b)
 // Shop in the far end bay with yellow boards, 49-50 s.
 if(o.shop){const e=F.L;if(!t.detail){F.solid(e-7.5,e+1.5,-2,2.9,0,2.6,0xa98562);F.solid(e-8.2,e+2.2,2.9,3.15,0,3.5,0x4c3a38);F.solid(e-6.6,e-5.2,1.9,2.4,2.6,2.75,0xe3d135);for(const q of [-3.9,-1.9])F.face(e+q-.7,e+q+.7,.5,2.2,2.63,0x5a5a55)}else for(const q of [-3.9,-1.9])F.face(e+q-.03,e+q+.03,.5,2.2,2.66,0xd6cba8)}
 // Back and ends.
 const S=p.reduce((s,[c,d],i)=>{const [u,v]=p[(i+1)%p.length];return s+c*v-d*u},0)>0
 p.forEach((c,i)=>{const d=p[(i+1)%p.length],l=hypot(c[0]-d[0],c[1]-d[1]),near=q=>min(hypot(q[0]-a[0],q[1]-a[1]),hypot(q[0]-b[0],q[1]-b[1]))<2;if(l<20||near(c)&&near(d))return;plain(t,S?wall(t,c,d,y):wall(t,d,c,y),5,f0,st,3.3)})
}}
// --- Palace of culture as it stands today, laid over the front of the shared model:
// pale brick wings, brown flared fins, a dark canopy, mosaics, a tall glazed storey.
function palace(t){
 const y=t.ground(-2123,125),Q=(u,v,h)=>{const o=X(u,v);return [o[0],y+h,o[1]]}
 const bx=(u,U,v,V,h,H,c,top=c)=>{t.quad(Q(u,V,h),Q(U,V,h),Q(U,V,H),Q(u,V,H),c,1,.96);t.quad(Q(u,v,h),Q(U,v,h),Q(U,v,H),Q(u,v,H),c,1,.78);t.quad(Q(u,v,h),Q(u,V,h),Q(u,V,H),Q(u,v,H),c,1,.82);t.quad(Q(U,v,h),Q(U,V,h),Q(U,V,H),Q(U,v,H),c,1,.9);t.quad(Q(u,v,H),Q(U,v,H),Q(U,V,H),Q(u,V,H),top,1,1)}
 const F=wall(t,[Q(-20,0,0)[0],Q(-20,0,0)[2]],[Q(20,0,0)[0],Q(20,0,0)[2]],y),s=u=>u+20,pale=0xbdb39a
 if(!t.detail){
  bx(-18.85,-11.4,-16.7,.65,-2,13.35,pale,0x77736b);bx(11.4,18.85,-16.7,.65,-2,14.6,pale,0x77736b)
  for(const [a,b,H] of [[-18.95,-11.4,13.35],[11.4,18.95,14.6]])bx(a,b,-16.8,.75,H-.25,H+.05,0x9c937d)
  bx(-12.15,12.15,-13.3,1.68,12.9,18,0xaea489,0x6c6963);bx(-12.35,12.35,-13.5,1.85,17.75,18.05,0x8f866f)
  F.face(s(-11.4),s(11.4),1.08,12.6,1.62,0x917859)
  // Low dark wall before the entrance steps.
  bx(-10.5,17,7.3,7.7,-1.5,1.15,0x303134);bx(-10.5,17,7.2,7.85,1.15,1.25,0x3c3d40)
 }
 for(let i=-2;i<=2;i++){
  const c=s(i*4.55)
  if(!t.detail){
   F.face(c-1.95,c+1.95,1.15,4.15,1.66,0xe6e3da);F.face(c-1.95,c+1.95,5.75,8.35,1.66,0xe6e3da);F.face(c-2.05,c+2.05,13.45,17.45,1.72,0xe3e0d6)
   F.face(c-1.98,c+1.98,4.45,5.45,1.66,i%2?0x38332f:i?0xc9bfa6:0xb9a062)
   F.face(c-2.05,c+2.05,8.7,12.35,1.66,i?0x5f4b3c:0x8f9db0)
   for(const [n,h,H,d] of [[3,1.3,3.1,1.69],[3,3.2,4.05,1.69],[4,5.9,8.2,1.69],[4,13.6,17.3,1.75]])for(let j=0;j<n;j++){const w=(d>1.7?4.1:3.9)/n,l=c-w*n/2;F.face(l+j*w+.09,l+(j+1)*w-.09,h,H,d,h>5&&h<9&&(j+i)%3?0xa9b2b2:0x6d7c85)}
   if(i){ // Ochre and cream shapes of the mosaic.
    for(let j=0;j<7;j++){const q=c-1.8+rnd(i*9+j)*2.7,h=8.9+rnd(i*5+j*3)*2.3;F.face(q,q+.5+.6*rnd(j+i),h,h+.4+.8*rnd(j*7+i),1.69+j*.004,[0x8b7252,0xa48c64,0x6a4d3c,0xb09a70,0x50443a][(j+i+5)%5])}
    F.face(c-.9,c+.6,11.5,11.75,1.73,0xb9945c)
   }else{ // Painted coat of arms on a blue and yellow ground.
    F.face(c-2,c+2,8.75,10.1,1.68,0xb3a164);F.face(c-.75,c+.75,9.1,11.7,1.7,0xd9d6cf);F.face(c-.6,c+.6,9.4,11.55,1.72,0x45639a)
    for(const k of [-.38,0,.38])F.face(c+k-.07,c+k+.07,9.9,11.3,1.74,0xd9bf5a);F.face(c-.45,c+.45,9.75,9.9,1.74,0xd9bf5a);F.face(c-1.4,c+1.4,8.8,9.2,1.74,0xa8453c)
   }
  }else{
   for(const h of [14.85,16.1])F.face(c-2,c+2,h,h+.09,1.78,0xe3e0d6);F.face(c-1.9,c+1.9,7.4,7.48,1.71,0xe6e3da)
   if(i%2)for(let j=0;j<5;j++){const m=c-1.56+j*.78,d=(u,v)=>F.at(m+u,4.95+v,1.7);for(const r of [.34]){t.quad(d(-r,0),d(0,r),d(0,r-.13),d(-r+.13,0),0xd9d4c6);t.quad(d(r,0),d(0,r),d(0,r-.13),d(r-.13,0),0xd9d4c6);t.quad(d(-r,0),d(0,-r),d(0,-r+.13),d(-r+.13,0),0xd9d4c6);t.quad(d(r,0),d(0,-r),d(0,-r+.13),d(r-.13,0),0xd9d4c6)}}
  }
 }
 if(!t.detail){
  // Fins: orange brown at the foot, dark above, leaning out under the canopy.
  for(let i=0;i<6;i++){
   const u=(i-2.5)*4.55,w=.3,g=h=>h<6.5?4.5:4.5+(h-6.5)*.16,cols=[[-.5,1.3,0xa39a8e],[1.3,6.5,0x8a6a4c],[6.5,9.5,0x5f483a],[9.5,12.5,0x463a32]]
   for(const [h,H,c] of cols){const a=[u-w,u+w].map(k=>[Q(k,1.5,h),Q(k,g(h),h),Q(k,g(H),H),Q(k,1.5,H)]);for(const q of a)t.quad(...q,c,1,.84);t.quad(a[0][1],a[1][1],a[1][2],a[0][2],c,1,1)}
  }
  // Canopy tilts up towards the street.
  const A=[[-12.9,0],[12.9,0],[12.9,6.6],[-12.9,6.6]],hh=v=>v?13.15:12.95
  t.quad(...A.map(([u,v])=>Q(u,v,hh(v))),0x4b4744,2,1);t.quad(...A.map(([u,v])=>Q(u,v,hh(v)-.6)),0x4a3a30,1,.6)
  t.quad(Q(-12.9,6.6,12.6),Q(12.9,6.6,12.6),Q(12.9,6.6,13.15),Q(-12.9,6.6,13.15),0x2f2c2a,1,1)
  for(const u of [-12.9,12.9])t.quad(Q(u,0,12.35),Q(u,6.6,12.6),Q(u,6.6,13.15),Q(u,0,12.95),0x37332f,1,.85)
  // Lattice mast with aerials above the roof.
  const m=(a,b,h)=>Q(3.5+a,-9+b,h)
  for(const [a,b] of [[-.35,-.3],[.35,-.3],[0,.4]])tube(t,m(a,b,17.9),m(a*.7,b*.7,24.6),.05,0x8f9294,4)
  for(let h=18;h<24;h+=.8)for(const [a,b,c,d] of [[-.35,-.3,.35,-.3],[.35,-.3,0,.4],[0,.4,-.35,-.3]])tube(t,m(a,b,h),m(c,d,h+.8),.025,0x8f9294,3)
  for(let i=0;i<6;i++){const a=i*PI/3,o=m(.75*cos(a),.75*sin(a),0);box({...t,ground:()=>y},[o[0],o[2]],[cos(a),sin(a)],.3,.28,i%2?22.6:24.2,i%2?24:26.2,0xa9acad)}
  tube(t,m(0,0,24.6),m(0,0,26.6),.05,0x8f9294,4)
  for(const [u,v,h,H] of [[11.9,1.4,18,21],[-11.9,1.4,18,19.3]])tube(t,Q(u,v,h),Q(u,v,H),.03,0x66686a,3)
  // Steps at the left end and their rails.
  for(let k=0;k<5;k++)bx(-15.5,-10.6,6.5,7.6+k*.34,-1.5,1-k*.2,0x6b6966,0x85827d)
  for(const u of [-15.4,-13,-10.8]){tube(t,Q(u,6.8,1.9),Q(u,9.2,.9),.03,0xa9abac,4);for(const [v,h] of [[6.8,1.9],[8,1.4],[9.2,.9]])tube(t,Q(u,v,-.6),Q(u,v,h),.025,0xa9abac,4)}
 }else for(let h=1;h<13;h+=.6)for(const [a,b] of [[-18.85,-12.9],[12.9,18.85]])F.face(s(a),s(b),h,h+.02,.67,0xa79d85)
}
// Grey render seen from the square laid over the brick colour of the corner house claimed
// by s04, with its windows; balconies of that model stay and come through the sheet.
const flats=[[-2197.03,127.18],[-2174.38,163.61],[-2163.25,157.02],[-2193.06,108.19],[-2241.95,136.87],[-2234.4,148.88]]
function greyHouse(t){
 const q=level(t,flats),y=max(...flats.map(o=>q.ground(...o))),H=.9+4*2.8+.5
 for(const [a,b,row] of [[flats[3],flats[2],'gswgwgswgwgswgg'],[flats[4],flats[3],'.ww.gswgwswgwswg']]){
  const w=wall(t,a,b,y),n=row.length,st=w.L/n
  if(!t.detail){w.face(-.1,w.L+.1,-3,H,.1,0x938e82);w.face(0,w.L,-3,.8,.13,0xa19e96);w.solid(-.3,w.L+.3,H-.1,H+.1,-.1,.45,0x55524d)
   for(const k of [.27,.53,.8])w.solid(w.L*k,w.L*k+.13,0,H,.1,.24,0x5c5a55)}
  else w.age(.5,w.L-.5,1,H-.3,46,0x827e71)
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){const c=row[i],m=(i+.5)*st;if(c==='.')continue;if(c==='g'&&k)continue
   if(a===flats[3]&&!k&&(i<4||i===6))continue
   w.win(m,.9+k*2.8+.8,.9+k*2.8+2.25,c==='s'?1:1.3,{d:.11,far:a===flats[3]&&!k&&i===7?0xc9b267:0x59636a,dark:a===flats[3]&&!k&&i===7?0xc9b267:0x49555c})}
  if(a===flats[3]){ // White glazed front of the corner shop and two dark awnings, 64-66 s.
   const l=.6,r=4.05*st
   if(!t.detail){w.solid(l,r,-1.5,.9,0,2.6,0x6f6b66);w.solid(l,r,.9,3.1,0,2.6,0xe4e3de);w.solid(l-.1,r+.1,3.1,3.3,0,2.8,0xcfcdc6);for(let i=0;i<11;i++)w.face(l+.1+i*(r-l)/11,l-.1+(i+1)*(r-l)/11,1.25,2.9,2.63,0x9aa8ad)
    for(const [m,c] of [[4.7,0x2c2b2c],[9.3,0x3b3a38]]){w.face(m*st-.9,m*st+.9,.1,2.5,.14,0x35302d);w.solid(m*st-1.5,m*st+1.5,2.55,3.05,.1,1.3,c)}}
   else for(let i=0;i<=22;i++)w.face(l+i*(r-l)/22-.03,l+i*(r-l)/22+.03,.95,3.05,2.65,0xf0efea)
  }
 }
 if(!t.detail)for(const [u,v] of [[-57,42],[-57,28],[-57,10],[-57,-2],[-70,57],[-90,57]])box({...t,ground:()=>y},X(u,v),dir(0,1),2.2,1.2,H,H+1.3,0x77736b,0x4d4a46)
}
// --- street furniture -----------------------------------------------------
// Yellow grit bin: tapered ribbed body, overhanging lid that slopes to one side.
function grit(t,o,d=[1,0]){
 const p=X(...o),g=t.ground(...p)+.22,[a,b]=dir(...d),Q=(u,v,h)=>[p[0]+a*u-b*v,g+h,p[1]+b*u+a*v],c=0xd9cf2b
 const ring=(h,i)=>{const k=.72+.28*h/.68,e=i%4;return Q([-.55,.55,.55,-.55][e]*k,[-.4,-.4,.4,.4][e]*k,h)}
 if(t.detail){for(const h of [.17,.34,.51])for(let i=0;i<4;i++){const A=ring(h,i),B=ring(h,i+1),C=ring(h+.06,i+1),D=ring(h+.06,i),o=q=>[q[0]+(q[0]-p[0])*.05,q[1],q[2]+(q[2]-p[1])*.05];t.quad(o(A),o(B),o(C),o(D),0xb9b01f,1,.9)}return}
 for(let i=0;i<4;i++)t.quad(ring(0,i),ring(0,i+1),ring(.68,i+1),ring(.68,i),c,1,[.82,.94,.9,.78][i])
 const L=[[-.64,-.48],[.64,-.48],[.64,.48],[-.64,.48]],hi=v=>v<0?.74:.95
 t.quad(...L.map(([u,v])=>Q(u,v,hi(v))),0xe6dd38,1,1);for(let i=0;i<4;i++){const [u,v]=L[i],[U,V]=L[(i+1)%4];t.quad(Q(u,v,.66),Q(U,V,.66),Q(U,V,hi(V)),Q(u,v,hi(v)),0xdfd632,1,.88)}
}
// Slim grey lamp post with a curved arm.
function lamp(t,o,arms=[[0,1]],h=8,color=0x85898c){
 if(t.detail)return
 const [x,z]=X(...o),y=t.ground(x,z);tube(t,[x,y-.1,z],[x,y+h-.7,z],.085,color,6,.055)
 for(const a of arms){const [u,v]=dir(...a),p=(d,k)=>[x+u*d,y+h+k,z+v*d],c=[p(0,-.7),p(.12,-.3),p(.45,-.02),p(1,.1),p(1.5,.14)];for(let i=1;i<5;i++)tube(t,c[i-1],c[i],.05,color,5);box({...t,ground:()=>y+h+.08},[x+u*1.75,z+v*1.75],[u,v],.7,.24,0,.1,0x6b6f72)}
}
// Dark lantern post of the square with a broken-line head.
function post(t,o,a=[1,0]){
 if(t.detail)return
 const [x,z]=X(...o),y=t.ground(x,z),[u,v]=dir(...a),c=0x2b2d30,p=(d,h)=>[x+u*d,y+h,z+v*d]
 tube(t,p(0,0),p(0,4.1),.06,c,5);tube(t,p(0,4.1),p(-.35,4.8),.055,c,5);tube(t,p(-.35,4.8),p(.75,5.9),.06,c,5)
}
// Bus stop shelter: dark flat roof, glazed back, poster panel at one end, bench.
function shelter(t,o,front,panel){
 const p=X(...o),f=dir(...front),r=[-f[1],f[0]],at=(a,b)=>[p[0]+r[0]*a+f[0]*b,p[1]+r[1]*a+f[1]*b],g={...t,ground:()=>t.ground(...p)+.2},c=0x4c5052
 if(t.detail){for(const a of [-1.6,-.5,.6,1.7])box(g,at(a,-.66),r,.04,.03,.3,2.2,0x707577);return}
 for(const a of [-2,0,2])for(const b of [-.7,.6])if(a||b<0)box(g,at(a,b),r,.08,.08,-.3,2.4,c)
 box(g,at(0,-.05),r,4.8,2,2.4,2.55,0x3c3e40,0x55585a);box(g,at(0,.9),r,4.8,.08,2.5,2.66,0x55585a)
 box(g,at(.6,-.7),r,2.6,.03,.35,2.1,0xa9b0ae);box(g,at(2,-.05),f,1.1,.03,.35,2.1,0xa9b0ae)
 box(g,at(-1.95,0),f,1.25,.12,.15,2.15,0x54585a);for(const b of [-.07,.07])box(g,[at(-1.95,0)[0]+r[0]*b,at(-1.95,0)[1]+r[1]*b],f,1.05,.02,.35,2,panel)
 box(g,at(.3,-.35),r,2.8,.4,.42,.48,0x55585a);for(const a of [-.9,1.5])box(g,at(a,-.35),f,.35,.06,0,.42,c)
}
const bench=(t,o,d,c=0x3f3a38)=>{if(t.detail)return;const p=X(...o),a=dir(...d),b=[-a[1],a[0]],q=k=>[p[0]+b[0]*k,p[1]+b[1]*k],g={...t,ground:()=>t.ground(...p)+.25};box(g,p,a,1.8,.5,.4,.48,c);box(g,q(.28),a,1.8,.07,.55,.95,c);for(const k of [-.85,.85]){const e=[p[0]+a[0]*k,p[1]+a[1]*k];box(g,e,b,.55,.06,0,.68,0x2c2c2d)}}
const urn=(t,o,c=0x3c3a39)=>{if(!t.detail)box({...t,ground:(x,z)=>t.ground(x,z)+.2},X(...o),dir(1,0),.5,.5,0,.85,c)}
// Dry ornamental grass: a dense sheaf with loose plumes.
function sheaf(t,o,h=2.3,r=.6,solid=false){
 const p=X(...o),y=t.ground(...p),c=[0xb39b70,0xa88f63,0xbfa97f][abs(round(o[0]*3))%3]
 // Old planters of the shared model stand inside the densest ones: upright blades hide them.
 if(solid&&!t.detail)for(let i=0;i<30;i++){
  const ring=i<14?1.02:i<23?.8:.35,n=i<14?14:i<23?9:7,a=i*2*PI/n+rnd(i),H=(i<14?1.55:i<23?2.1:2.8)+.6*rnd(i*3+o[0]),l=.25*(rnd(i*7)-.3),w=i<14?.27:.2
  const q=(k,b,y1)=>[p[0]+k*cos(a)-b*sin(a),y+y1,p[1]+k*sin(a)+b*cos(a)]
  t.quad(q(ring,-w,.2),q(ring,w,.2),q(ring*.9+l,w*.9,H*.62),q(ring*.9+l,-w*.9,H*.62),shade(c,.62+.3*rnd(i*5)));t.tri(q(ring*.9+l,-w*.9,H*.62),q(ring*.9+l,w*.9,H*.62),q(ring*.8+2*l,0,H),shade(c,.75+.3*rnd(i*5)))
 }
 shrub(t,p,h,r,c)
}
// Stone-walled bed with dark soil and low dry plants.
function bed(t,u0,u1,v0,v1){
 const W=0x8d8980,m=(u0+u1)/2
 if(!t.detail){for(const [a,b] of [[[u0,v0],[u1,v0]],[[u0,v1],[u1,v1]],[[u0,v0],[u0,v1]],[[u1,v0],[u1,v1]]]){const l=hypot(a[0]-b[0],a[1]-b[1]),n=max(1,round(l/2.4));for(let i=0;i<n;i++)box(t,X(a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n),dir(b[0]-a[0],b[1]-a[1]),l/n-.03,.24,0,.85,shade(W,.86+.24*rnd(i*3+u0)),0xa19d94)}
  area(t,u0,u1,v0,v1,.72,noisy(0x4b4238,0x5d5240,1),{step:2})}
 const n=round((u1-u0)*(v1-v0)/4);for(let i=0;i<n;i++){const o=X(u0+.4+rnd(i*3+u0)*(u1-u0-.8),v0+.4+rnd(i*7+v0)*(v1-v0-.8));P.grassTuft({...t,ground:(x,z)=>t.ground(x,z)+.7},o,.55,.45,[0x8a7a52,0x6f6a45,0x6a4a3c][i%3],9);if(!t.detail&&i%2)shrub({...t,ground:(x,z)=>t.ground(x,z)+.7},o,.5,.4,0x75683f)}
}
// Old arborvitae on a bare trunk with a flaky brown-green crown.
function arbor(t,o,h,r,bare=2.4,c=0x46513a){
 if(!(t=own(t,'tree',X(...o),{species:'thuja',height:h,width:2*r})))return
 const p=X(...o),y=t.ground(...p)
 if(!t.detail)for(const k of r>1.6?[-.25,.25]:[0])tube(t,[p[0]+k,y-.1,p[1]-k*.5],[p[0]+k*1.8,y+bare+h*.3,p[1]-k],.17,0x54463a,5,.1)
 if(!t.detail||o[0]<60||o[0]>100&&o[1]>58&&o[1]<62)P.thuja({...t,ground:()=>y+bare},p,h-bare,r,c)
}
// Railing with the rectangular maze pattern, 70-73 s.
function maze(t,pts){
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],l=hypot(a[0]-b[0],a[1]-b[1]),n=max(1,round(l/2.2)),g=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],c=0x2d2f31
  for(let k=0;k<=n;k++)if(!t.detail)box(t,X(...g(k/n)),dir(1,0),.07,.07,0,1.18,c)
  for(let k=0;k<n;k++){
   const Q=(s,h)=>{const o=X(...g((k+s)/n));return [o[0],t.ground(...o)+h+.2,o[1]]},bar=(s,e,h,H)=>t.quad(Q(s,h),Q(e,h),Q(e,H),Q(s,H),c,1,1)
   if(!t.detail){bar(0,1,.86,.91);bar(0,1,.16,.21);continue}
   bar(0,.62,.5,.53);bar(.38,1,.33,.36);bar(.5,1,.68,.71);for(const [s,h,H] of [[.16,.18,.5],[.3,.5,.88],[.38,.18,.5],[.5,.53,.88],[.62,.36,.7],[.74,.18,.34],[.86,.36,.88],[.12,.5,.88]])bar(s-.006,s+.006,h,H)
  }
 }
}
function crossSign(t,o,face,c=0x3a3f9a,h=2.7){
 const p=X(...o),f=dir(...face);sign(t,p,f,{h,size:.85,color:c});if(t.detail)return
 const r=[f[1],-f[0]],y=t.ground(...p)+h,q=(a,b,d=.07)=>[p[0]+r[0]*a+f[0]*d,y+b,p[1]+r[1]*a+f[1]*d]
 t.tri(q(-.34,-.3),q(.34,-.3),q(0,.33),0xe9e8e2);t.quad(q(-.04,-.1,.08),q(.06,-.1,.08),q(.08,.13,.08),q(0,.13,.08),0x26272a);t.tri(q(-.13,-.26,.08),q(-.06,-.26,.08),q(.02,-.06,.08),0x26272a);t.tri(q(.1,-.26,.08),q(.17,-.26,.08),q(.02,-.06,.08),0x26272a)
}
// Billboard with the upper half white and the lower half dark, 57-63 s. Small print is bars only.
function billboard(t){
 const a=[57.6,65.3],b=[57.2,59.4],g=t.ground(...X(57.4,62)),F=withText(t,wallUV(t,a,b,g)),h=4.5,H=7.5,L=F.L
 const B=withText(t,wallUV(t,b,a,g))
 if(!t.detail){
  F.solid(0,L,h,H,-.15,.15,0x55595b);tube(t,[X(57.2,60.9)[0],g-.1,X(57.2,60.9)[1]],[X(57.2,60.9)[0],g+h+.4,X(57.2,60.9)[1]],.18,0x6b6f70,8)
  F.face(.08,L-.08,h+.08,H-.08,.17,0xdcdddd);F.face(.08,L-.08,h+.08,h+1.35,.18,0x3a474e);F.face(.08,L*.3,h+1.3,h+1.55,.18,0x3a474e)
  // Rounded logo ring.
  for(const [x,X0,q,Q] of [[.9,2.2,2.55,2.68],[.9,2.2,1.95,2.08],[.78,.93,2.05,2.58],[2.17,2.32,2.05,2.58]])F.face(x,X0,h+q-.2,h+Q-.2,.19,0x33414a)
  F.face(3.1,5.6,h+2.35,h+2.62,.19,0x33414a);F.face(3.3,5.4,h+1.95,h+2.1,.19,0x7d868a)
  B.face(.08,L-.08,h+.08,H-.08,.17,0x6f7477)
 }else for(const [x,e,q] of [[.5,2.4,.95],[.5,3,.65],[3.5,5.4,.95],[3.5,5.4,.6],[.5,4.8,.25]])F.face(x,e,h+q,h+q+.16,.2,0xc3c9ca)
}
const TREES=[
 // Left row of the avenue: limes cut back to forks, 47-51 s.
 [187,76,13,3],[181,74.3,14,3.2],[174,75,14,3],[167,76,14.5,3.4],[160,75.6,14,3],[146,76.5,14,3],[140.5,77.8,14.5,3.3],[133,78.6,15,3.5],[126,79,14,3.2],
 // Limes on the pavement in front of the shops, 59-61 s.
 [78,80,10,2.8],[71.5,80.3,10.5,2.7],[66,80,9.5,1.9],[60,80.3,12,3.4],
 // Lopped old limes by the parking and at the corner, 62-71 s.
 [31,87.5,9,2.6],[24.5,86.5,9.5,2.7],[13,84.5,12,4],
 // Right side before the junction, 50-53 s.
 [133,61,13,3.6],[127,58.7,14,3.8],
 // Small trees on the lawn of the bus stop and before the palace.
 [95,57.4,5.5,2.2],[72,55,5,1.5],[46,56,6,2],
 // Behind the square and beside the flats, 64-68 s.
 [-27,3,13,3.6],[-31,-3,14,3.6],[-24,-6,13,3.4]]
const at=(u,v,draw)=>({at:X(u,v),draw})
const thujasLeft=[[107,79.6,14,1.5],[104.5,80.6,15,1.8],[101.5,79.4,15,1.7],[98.5,80.8,14.5,1.8],[96,79.6,14,1.5],[150,81.5,9,2],[130,83.5,8,2.1],[163,81,10,2.2]]
const thujasRight=[[188,55,13,1.9],[183,57.4,14,1.7],[178,54,14,2.1],[172,57,15,1.8],[167,59.6,15,1.6],[158,59.7,14.5,1.7],[149,60.5,15,1.7],[146,55,13,2.2],[139,54.5,13,2.3],[135,56.6,12,2.3],[130.5,53,11,2.3],[123.5,55.5,10.5,2.4],[119.5,52,10,2.3]]
const kerbL=u=>u>112?ax(u)+6.6:u>58?77:77.3,kerbR=u=>ax(u)-4.5
export default {
 id:'s14',pave:false,
 route:[[-1990,-26],[-2024.8,-9.9],[-2061.5,7.4],[-2083.8,19.8],[-2121.5,40.8],[-2139,51.5],[-2162,65]],
 buildings:[
  {at:[-2000,-58],draw:slab([-1966.88,-64.66],[-2028.1,-38.7])},
  {at:[-2062,-32],draw:slab([-2028.1,-38.7],[-2089.31,-12.73],{shop:true})},
  // Nine-storey tower, only its upper floors show above the trees at 51 s.
  {at:[-2003,10],floors:10,storey:3.1,plinth:.9,wall:0xb9b19b,base:0x77736b,trim:0x6d6962,roofColor:0x5c5955,parapet:.8,front:['.','.','.','.','wbwwbw'],back:'.',end:['.','.','.','.','wwbww'],balcony:[0xc9c5b8,0xaaa595,0x8a7a66]},
  {at:[-2100,55],draw:pharmacy},
  {at:[-2143,13],draw:parade},
  {at:[-2200,57],draw:corner}
 ],
 props:[
  at(0,0,palace),at(-52,20,greyHouse),
  // --- carriageway with its worn joints, bus bays and crossings
  ...[[128,191],[66,128],[0,66],[-58,0]].map(([a,b])=>at((a+b)/2,71,t=>{
   area(t,a,b,u=>kerbR(u)-.1,u=>u>112?ax(u)+4.2:kerbL(u)+.1,.215,road)
   if(a>=128||a===66)area(t,max(a,112),b,u=>ax(u)+4.2,u=>kerbL(u)+.1,.212,noisy(0x5f5b55,0x6a6661,1))
   const d=dir(1,0);for(let i=0;i<(b-a)/5;i++){const u=a+5*(i+rnd(i+a)),v=ax(u)+6*(rnd(i*3+a)-.5);if(u<b)blot(t,X(u,v),d,1+2*rnd(i*7+a),.4+.6*rnd(i*5),.19,rnd(i*9)<.5?0x67676a:0x7c7a79)}
   if(!t.detail){const Q=(u,v)=>{const o=X(u,v);return [o[0],t.ground(...o)+.24,o[1]]};for(let u=a;u<b;u+=4)for(const k of [2.4,-1.1]){const w=.025+.015*rnd(u);t.quad(Q(u,ax(u)+k-w),Q(u+4,ax(u+4)+k-w),Q(u+4,ax(u+4)+k+w),Q(u,ax(u)+k+w),0x616161)}}
   for(const [u,v,l] of [[182,67.4,1.8],[166,61,2.2],[139,69.5,1.4],[104,67,1.6],[75,68.4,2.4],[58,69,2],[20,74.5,1.6]])if(u>=a&&u<b)puddle(t,X(u,v),d,l,.4,.2)
  })),
  at(44,71,t=>{
   if(t.detail)return
   const Q=(u,v)=>{const o=X(u,v);return [o[0],t.ground(...o)+.245,o[1]]},bar=(a,b,c,d,k,h=.245)=>t.quad(...[[a,c],[b,c],[b,d],[a,d]].map(q=>{const p=Q(...q);p[1]+=h-.245;return p}),k)
   for(let i=0;i<10;i++){bar(41.5,45.5,67.3+i,67.3+i+.5,0xc9c6c0);bar(41.5,45.5,67.8+i,67.8+i+.5,0x8b716b)}
   for(let i=0;i<9;i++)bar(28.6+i*1.35,29.2+i*1.35,57.6,61.6,0xc9c7c1,i<3?.37:.245)
   for(let i=0;i<8;i++){bar(-6.4+i,-5.9+i,79,82.5,0xbfbdb7)}
   area(t,-7.2,1.3,76.4,87,.217,road)
  }),
  // --- right side: avenue verge and path, 47-53 s
  at(154,58,t=>{
   area(t,118.5,191,u=>ax(u)-23,kerbR,.2,leafy);area(t,112,191,u=>line(u,[[112,55],[240,43]]),u=>line(u,[[112,57.2],[240,45.2]]),.26,paved)
   curb(t,along(119,191,kerbR),{h:.34});curb(t,[[119,kerbR(119)],[117.9,64.2],[117.3,62],[117,50]])
   P.verge(t,along(122,188,u=>ax(u)-6).map(o=>X(...o)),{w:2,h:.2,color:0x7a6a48,green:.6,step:.7})
  }),
  at(170,57,t=>thujasRight.slice(0,8).forEach(([u,v,h,r],i)=>arbor(t,[u,v],h,r,2.6+i%2,[0x48533b,0x424d38,0x525a3e][i%3]))),
  at(133,57,t=>{thujasRight.slice(8).forEach(([u,v,h,r],i)=>arbor(t,[u,v],h,r,1.9+i%2,[0x48533b,0x424d38,0x545a3c][i%3]))
   for(const [u,v,h] of [[121,49.5,2],[126,49,1.8],[131,48.5,2],[136,48.5,1.9]])P.shrub(t,X(u,v),h,1.5,0x40372f)
   P.hedge(t,[X(118.5,48),X(128,47.2)],{h:1.7,w:1.3,color:0x3d3b2c})}),
  // Concrete posts with lamps and the grit bin at the junction, 50-52 s.
  at(122,63,t=>{for(const [o,a] of [[[119.8,63.6],[0,1]],[[157,59.3],[0,1]],[[186,56.3],[0,1]]])pole(t,X(...o),{h:9,arm:dir(...a),color:0x8b8882})
   wires(t,[[186,56.3],[157,59.3],[119.8,63.6]].map(o=>X(...o)),{h:8.6,count:2});grit(t,[118.9,62.6])}),
  // Side lane by the house, with the mouth onto the avenue.
  at(113,48,t=>{area(t,107.5,117.3,28,u=>kerbR(u)+.1,.21,road);curb(t,[[107.3,30],[107.3,62],[106.5,65],[104.5,66.6]]);puddle(t,X(112,56),dir(0,1),1.6,.5,.2)}),
  // --- house front: pavement, lawns, hedge by the steps, 54-59 s
  at(80,57,t=>{
   area(t,41.4,107.3,50,u=>u>95?67:u>92?62+(u-92)*5/3:u>68?62:u>65?62+(68-u)*5/3:67,.24,paved)
   area(t,89.5,68.5,61.8,67.3,.216,noisy(0x6a6968,0x767473,1));area(t,92.5,89.5,62,67.3,.214,0x706f6e)
   area(t,92.5,105,55.5,u=>min(66.5,62+(u-92)*1.5),.29,grass);area(t,79,92.5,55.5,57.6,.29,grass)
   area(t,43.5,64,52.8,66.6,.29,grass);area(t,64,67,52.8,u=>66.6-(u-64)*1.4,.29,grass)
   curb(t,[[104.5,66.6],[96,66.9],[93.8,65.5],[91.5,62.4],[89.5,61.9],[69,61.9],[67,63],[64.5,66.7],[46,67],[43.6,66],[42,63.5],[41.5,58],[41.4,20]])
   for(let i=0;i<8;i++)P.grassTuft(t,X(80+i*3,56.5),.25,.3,0x66703f)
   for(const [u,v,h] of [[101.5,51.8,1.3],[99.5,52,1.5],[97.5,51.9,1.2],[95.8,52,1],[92.6,51.6,1.2],[90,51.3,.6],[88.6,51.4,1],[86.5,51.3,.6],[83.5,51.3,.5]])P.shrub(t,X(u,v),h,h*.65,[0x584434,0x4a4a36][u%2|0])
   P.hedge(t,[X(104.6,50),X(104.6,40)],{h:1.5,w:1.2,color:0x5a4636});urn(t,[84,54.5],0x6a5b50)
   area(t,76.5,91,51,54.6,.262,noisy(0x8d8a86,0x7f7c79,1))
  }),
  at(84,61,t=>{
   shelter(t,[84,59.9],[0,1],0xa27c45);urn(t,[80.6,60.6]);grit(t,[92.9,62.4],[.6,.8]);grit(t,[50,65.2])
   lamp(t,[89.5,61.3]);lamp(t,[69,61.3]);lamp(t,[48.5,65.6])
   // Bus stop plate and the hump sign next to it, 55-57 s.
   {const p=X(98,65.6),f=dir(1,0),r=[f[1],-f[0]],y=t.ground(...p);if(!t.detail){tube(t,[p[0],y,p[1]],[p[0],y+3.1,p[1]],.035,0xa9abac,5);const q=(a,b,d)=>[p[0]+r[0]*a+f[0]*d,y+b,p[1]+r[1]*a+f[1]*d],R=(a,b,c,e,d,k)=>t.quad(q(a,c,d),q(b,c,d),q(b,e,d),q(a,e,d),k);R(-.36,.36,2.05,3.1,.05,0x2c3b94);R(-.28,.28,2.4,2.92,.06,0xe8e8e4);R(-.22,.22,2.55,2.78,.07,0x25282c);R(-.17,.17,2.66,2.74,.08,0xd9dbd8);R(-.16,-.07,2.5,2.57,.08,0x25282c);R(.07,.16,2.5,2.57,.08,0x25282c)}}
   sign(t,X(97.2,65.1),dir(1,0),{shape:'triangle',h:1.9,size:.9});crossSign(t,[47.6,66],[1,0]);billboard(t)
  }),
  // --- lane past the palace and the lawn strip
  at(34,40,t=>{area(t,27.6,31.4,6,62.2,.34,road);area(t,20.8,27.7,u=>67.2-(u-20.8)*.8,67.3,.27,road);area(t,27.6,41.5,12,u=>kerbR(u)+.1,.21,road);grit(t,[43,54],[0,1])}),
  // --- the square: paving, beds, spruce, lanterns, benches, 63-68 s
  at(-5,35,t=>{
   area(t,-38.5,27.5,6,62.6,.33,tiles,{step:2.75});area(t,-38.5,27.5,62.5,u=>u>20?67-(u-20)*.65:kerbR(u)-.1,.3,paved)
   // Dark bands in the paving.
   if(!t.detail)for(const v of [16,27,38,49])area(t,-38,27,v,v+.9,.345,0x716d6b,{step:3.3});for(const u of [-24,-8,8])area(t,u,u+.9,8,62,.35,0x716d6b)
   curb(t,[[27.7,14],[27.7,58],[26.6,62],[24.5,65.2],[21,67],...along(18,-58,kerbR)],{h:.38})
  }),
  at(-5,58,t=>{bed(t,-33,6.2,54.3,59.6);for(const u of [5,-5,-10,-15,-20,-25])sheaf(t,[u,56],2.9+.6*rnd(u+40),.7,true);for(const [u,v] of [[2,57.8],[-2,56.6],[-7.5,58]])sheaf(t,[u,v],2.9,.55)
   if(!t.detail)box(t,X(10,56),dir(1,0),2.1,2.1,0,1.15,0x4c4a48,0x4b4238);sheaf(t,[10,56],2.1,.6,true)}),
  at(22,50,t=>{bed(t,13.8,26.6,54.3,58);bed(t,24.2,26.6,38,54.3);for(const u of [15,20,25])sheaf(t,[u,56],2.9+.4*rnd(u),.7,true);for(const v of [51,46,40])sheaf(t,[25.5,v],2.2+.5*rnd(v))
   for(const v of [49,44])bench(t,[22.9,v],[0,1]);urn(t,[12.8,57.8])}),
  at(-14,32,t=>{
   const o=X(-14,32),y=t.ground(...o)+.3,h=16,r=4.4;spruce(t,o,h,r,0x2b3c2f,.5)
   if(!t.detail){for(let i=0;i<12;i++){const q=(j,h)=>[o[0]+2.3*cos(j*PI/6),y+h,o[1]+2.3*sin(j*PI/6)];t.quad(q(i,0),q(i+1,0),q(i+1,.75),q(i,.75),i%2?0x8c4a40:0x7d5347)}}
   // Baubles, then red garlands with hanging bows.
   const on=(a,k,s=.9)=>{const R=r*s*(1-k)**.86;return [o[0]+R*cos(a),y+.5+(h-.8)*k,o[1]+R*sin(a)]}
   for(let i=0;i<70;i++){if(t.detail!==i%3>0)continue;const c=on(i*2.4,.03+.9*(i/70)**1.3,.98),s=.11,k=[0xc2402f,0xc2402f,0xd8c98a,0xd06a35][i%4];for(const v of [-1,1])for(let j=0;j<4;j++)t.tri([c[0]+s*cos(j*PI/2),c[1],c[2]+s*sin(j*PI/2)],[c[0]+s*cos((j+1)*PI/2),c[1],c[2]+s*sin((j+1)*PI/2)],[c[0],c[1]+v*s,c[2]],k,1,v>0?1:.75)}
   if(!t.detail)for(const [k,n] of [[.2,8],[.45,7],[.7,4]])for(let i=0;i<n;i++){
    const A=i*2*PI/n+k*9,B=(i+1)*2*PI/n+k*9;for(let j=0;j<4;j++){const g=q=>{const c=on(A+(B-A)*q,k,1);c[1]-=.9*4*q*(1-q)*.5;return c},a=g(j/4),b=g((j+1)/4);t.quad(a,b,[b[0],b[1]-.13,b[2]],[a[0],a[1]-.13,a[2]],0x7a2a2b)}
    const c=on(A,k,1.03),e=-sin(A)*.2,f=cos(A)*.2;t.quad([c[0]-e,c[1],c[2]-f],[c[0]+e,c[1],c[2]+f],[c[0]+e*.6,c[1]-.9,c[2]+f*.6],[c[0]-e*.6,c[1]-.9,c[2]-f*.6],0x7a2a2b)
   }
  }),
  at(-15,30,t=>{
   for(const [u,v,a] of [[-20,44,1],[-27,30,1],[-22,18,1],[19,46,-1],[18,30,-1],[9,16,-1],[-9,14,1]])post(t,[u,v],[a*.8,.6])
   for(let i=0;i<9;i++){const v=46-i*5.2;bench(t,[-36.3,v],[0,1]);if(i%2)urn(t,[-36.3,v-2.4]);if(i%3===1)sheaf(t,[-37.2,v+2.6],1.3,.5)}
   for(const [u,v] of [[7.4,58.3],[16,53]])bench(t,[u,v],u<10?[0,1]:[1,0]);urn(t,[8.4,60])
   // Three flag poles at the left end of the palace.
   if(!t.detail)for(const u of [-21,-23.2,-25.4]){const [x,z]=X(u,6.5),y=t.ground(x,z);tube(t,[x,y,z],[x,y+11,z],.06,0xd6d6d3,6,.035)}
   spruce(t,X(-31,12),11,2.4,0x2f4132);spruce(t,X(-34,20),7,1.7,0x2f4132)
  }),
  // --- left side of the avenue: bare verge, path, slab front, 47-51 s
  at(150,82,t=>{
   area(t,112,191,kerbL,u=>line(u,[[112,98],[191,87]]),.2,noisy(0x595040,0x67643f,1));area(t,98,112,77,98,.2,noisy(0x595040,0x67643f,1))
   area(t,92,191,u=>line(u,[[92,89.2],[240,70.6]]),u=>line(u,[[92,91.4],[240,72.8]]),.27,paved)
   curb(t,along(112,191,kerbL),{h:.36});P.verge(t,along(120,188,u=>kerbL(u)+4).map(o=>X(...o)),{w:5,h:.2,color:0x6f6044,green:.5,step:.8})
   for(const [u,d] of [[150,.5],[135,.3],[128,.6],[172,.4]])blot(t,X(u,kerbL(u)+2.5),dir(1,0),1.6,.8,.19,0x4b4338)
   // Concrete posts in the verge.
   for(const u of [176,138,101])pole(t,X(u,kerbL(u)+1.5),{h:9,color:0x8a8780,arm:dir(0,-1)});wires(t,[176,138,101].map(u=>X(u,kerbL(u)+1.5)),{h:8.6,count:2})
  }),
  at(130,80,t=>thujasLeft.forEach(([u,v,h,r],i)=>arbor(t,[u,v],h,r,i<5?1.8:1.6,[0x48523a,0x434c36,0x515739][i%3]))),
  // Stalls under blue canopies and a green booth between the slab and the shops, 49-50 s.
  at(90,86,t=>{
   if(t.detail)return
   for(const [u,v] of [[95.5,85.5],[91.8,85.8],[88.2,86.2]]){const q=(a,b,h)=>{const o=X(u+a,v+b);return [o[0],t.ground(...X(u,v))+h,o[1]]};for(const [a,b,c,d] of [[-1.7,-1.5,1.7,-1.5],[1.7,-1.5,1.7,1.5],[1.7,1.5,-1.7,1.5],[-1.7,1.5,-1.7,-1.5]]){t.tri(q(a,b,2.3),q(c,d,2.3),q(0,0,3.1),0x4f7fae,1,.9);tube(t,q(a,b,0),q(a,b,2.35),.03,0xa9abac,4)}box(t,X(u,v+.5),dir(1,0),2.6,.9,.2,.95,0x6b665e)}
   const g={...t,ground:()=>t.ground(...X(84,86))};P.kiosk(g,X(84,87),dir(0,-1),{w:3,d:2.6,h:2.8,wall:0x3d7a4d,roof:0x54595b});box(g,X(97.5,91),dir(1,0),6,3.5,-.5,3.2,0x4b4d50,0x35373a);box(g,X(97.5,89.2),dir(1,0),5.4,.1,.9,2.5,0x8f9a9c)
  }),
  // --- pavement before the shops, 59-63 s
  at(66,84,t=>{
   area(t,56.5,98,77,u=>u>77.5?95:91.6,.25,paved);area(t,37.3,56.5,85,91.6,.25,paved);area(t,10.6,37.5,86,96,.25,paved)
   curb(t,[...along(112,57,77),[55,77.4],[41,77.6],[39.6,79],[39.3,84.5],[24.3,84.5],[23.8,79],[22,77.5],[6,77.5],[2.6,79],[1.2,82],[1,86]]);
   for(const u of [78,71.5,66,60])if(!t.detail)area(t,u-.7,u+.7,79.5,81,.275,0x4f463b)
   shelter(t,[75.5,82.2],[0,-1],0x6a6152);urn(t,[62.6,81.5],0x5a463c);grit(t,[58.5,78.6])
   // Back of a road sign, 61 s.
   {const p=X(61.5,78.3),y=t.ground(...p);if(!t.detail){tube(t,[p[0],y,p[1]],[p[0],y+3,p[1]],.04,0x8b8e90,5);box(t,p,dir(0,1),.75,.04,2,3.05,0x878b90)}}
  }),
  at(48,82,t=>{
   area(t,41,56.5,77.5,85,.28,grass);area(t,23.8,39.4,77,86,.212,road)
   fence(t,[[56.4,79],[55.2,78.4],[42,78.4],[40.6,79.8],[40.4,84.6]].map(o=>X(...o)),{h:.95,color:0x33342f,post:2})
   for(const [u,v,h,r] of [[49.5,83.3,12.5,1.7],[47,82.4,13,1.5],[44.2,84.4,12,1.6],[41.9,83.2,11,1.5]])arbor(t,[u,v],h,r,2,0x414c38)
   tree(t,X(47.6,79.9),{h:13,r:4,form:'upright',mistletoe:false});tree(t,X(43,79.3),{h:12,r:3.4,form:'upright',mistletoe:false})
   // Parking bays and the sign on a green concrete foot.
   if(!t.detail){for(let u=25;u<40;u+=2.7)area(t,u,u+.1,79,84.2,.225,0xa5a39d);const o=X(40.2,77.9);box(t,o,dir(1,0),.95,.95,0,.55,0x3f6b57);box(t,o,dir(1,0),.5,.5,.55,.95,0x3f6b57)}
   sign(t,X(40.2,77.9),dir(-1,0),{shape:'triangle',h:2.9,size:.8});for(const u of [45,51])bench(t,[u,88],[1,0])
  }),
  // --- corner at the turn: lawn, maze railing, old lime, concrete post, kiosk, 69-73 s
  at(12,83,t=>{
   area(t,1.2,24,77.6,86,.24,grass);area(t,10.6,24,82.5,86.1,.26,paved);area(t,1.2,6,83,90,.262,paved)
   maze(t,[[23.5,85.5],[22.6,78.3],[4.6,78.3],[2.2,80.6],[2,86.3]])
   pole(t,X(11,82.2),{h:10,color:0x6f6b64});pole(t,X(-38,80.4),{h:9.5,color:0x77736b});wires(t,[[48,86],[11,82.2],[-38,80.4]].map(o=>X(...o)),{h:9.4,count:2,gap:1.6})
   lamp(t,[1.2,98],[[1,.3],[-1,.3]],8.6)
   // Kiosk: cream panels, big panes with wares behind them, maroon tiled hip.
   const o=X(8.5,89.3),y=t.ground(...o)+.25,g={...t,ground:()=>y},W=wallUV(t,[10.6,87.8],[6.4,87.8],y),Y=wallUV(t,[6.4,87.8],[6.4,90.8],y),V=wallUV(t,[10.6,90.8],[10.6,87.8],y)
   if(!t.detail){
    box(g,o,dir(1,0),4.2,3,-.5,2.6,0xb9b093)
    const q=(a,b,h)=>{const c=X(8.5+a,89.3+b);return [c[0],y+h,c[1]]},R=0x58333a,e=[[-2.6,-2],[2.6,-2],[2.6,2],[-2.6,2]],i=[[-1.7,-1.1],[1.7,-1.1],[1.7,1.1],[-1.7,1.1]]
    for(let k=0;k<4;k++){const a=e[k],b=e[(k+1)%4],c=i[(k+1)%4],d=i[k];t.quad(q(...a,2.55),q(...b,2.55),q(...c,3.55),q(...d,3.55),R,2,[.95,.85,.8,.9][k]);t.quad(q(...a,2.35),q(...b,2.35),q(...b,2.57),q(...a,2.57),0xb5ac97)}
    t.quad(...i.map(a=>q(...a,3.55)),0x4b2b31,2,1)
    W.face(.25,1.75,.75,2.25,.03,0x707a7b);W.face(2.45,3.95,.75,2.25,.03,0x707a7b);W.face(1.85,2.35,1.15,1.8,.03,0x35332f);for(const w of [Y,V])w.face(.3,2.7,.75,2.25,.03,0x6b7577)
   }else{
    for(const [a,b] of [[.25,1.75],[2.45,3.95]]){for(const s of [a,(a+b)/2,b])W.face(s-.03,s+.03,.72,2.28,.05,0xe3e0d4);for(let i=0;i<14;i++){const s=a+.08+rnd(i+a)*1.2,h=.85+.45*(i%3);W.face(s,s+.14,h,h+.28,.045,[0xb9b2a4,0x8a6a58,0xd0c8b8,0x6a7a6a][i%4])}}
    W.face(1.8,2.4,1.82,2.3,.05,0xcfcbbc);
   }
   urn(t,[11.4,88],0x4b4140);for(const u of [14.5,17])bench(t,[u,87.5],[1,0])
  }),
  // --- west corner: railing, painted kerb, kiosk shop with ivy posts, spruces, 69-75 s
  at(-30,84,t=>{
   area(t,-58,-7.5,76.6,92.9,.24,noisy(0x62653f,0x5d5240,.9));area(t,-36,-7.5,79.5,92.9,.262,paved);area(t,-58,-36,86,89,.262,paved)
   curb(t,[...along(-58,-14,76.5)]);curb(t,[[-14,76.5],[-10.5,77.3],[-8.2,79.3],[-7.3,82],[-7.2,86]],{paint:true,h:.36})
   maze(t,[[-34,78.2],[-13,78.2],[-10.2,79.4],[-9,82],[-9,85.5]]);urn(t,[-21.5,91.5],0x6a5248)
   const y=t.ground(...X(-31,89))+.25,q=(u,v,h)=>{const c=X(u,v);return [c[0],y+h,c[1]]},g={...t,ground:()=>y}
   // Front faces the avenue, so it is read with the viewer on the small v side.
   const A=wallUV(t,[-27,85.4],[-35.4,85.4],y),B=wallUV(t,[-27,91.6],[-27,85.4],y)
   if(!t.detail){
    box(g,X(-31.2,88.5),dir(1,0),8.4,6.2,-.8,.2,0x8b867c);box(g,X(-31.2,88.5),dir(1,0),7.9,5.7,.2,2.9,0xb5b8a8)
    for(const w of [A,B]){for(let s=.5;s<w.L-1;s+=1.9)w.face(s,s+1.7,.45,2.6,-.15,0xc3cba6);}
    const e=[[-36.2,84.5],[-26.2,84.5],[-26.2,92.3],[-36.2,92.3]],i=[[-35,86],[-27.4,86],[-27.4,90.8],[-35,90.8]],R=0x7d4038
    for(let k=0;k<4;k++){const a=e[k],b=e[(k+1)%4],c=i[(k+1)%4],d=i[k];t.quad(q(...a,2.75),q(...b,2.75),q(...c,3.9),q(...d,3.9),R,2,[1,.9,.8,.85][k])}
    t.quad(...i.map(a=>q(...a,3.9)),0x5c4f4a,2,1);t.quad(...e.map(a=>q(...a,2.74)),0xa9a69b,1,.7)
   }else for(const w of [A,B])for(let s=.5;s<w.L-1;s+=1.9)for(const k of [0,.85,1.7])w.face(s+k-.03,s+k+.03,.45,2.6,-.1,0xe9e9e2)
   // Posts wrapped in green garlands.
   for(const o of [[-26.5,84.9],[-28.9,84.9],[-31.3,84.9],[-33.7,84.9],[-26.5,88]])P.thuja({...t,ground:()=>y-.2},X(...o),3.1,.42,0x2c3d2b)
   if(!t.detail)for(const o of [[-26.5,84.9],[-28.9,84.9],[-31.3,84.9],[-33.7,84.9],[-26.5,88]])tube(t,q(...o,-.6),q(...o,2.75),.2,0x2f3d2c,6)
   for(const [u,v,h,r] of [[-38,81.5,19,3.1],[-42,85,16,3.2],[-45.5,80.8,20,3.2],[-50.5,84,18,3.2],[-55,80.8,19,3]])(u>-41||!t.detail)&&spruce(t,X(u,v),h,r,0x2c3b2d,2)
  }),
  // Dense alley that closes the view to the north-west, 58-69 s.
 at(-88,72,t=>{if(t.detail)return;for(let i=0;i<5;i++){const u=-61-i*9.5;if(i%4!==2)spruce(t,X(u,81+2*rnd(i)),16+4*rnd(i*3),3.1,0x2c3b2d,2);else tree(t,X(u,81.5),{h:13,r:3.2});if(i%3!==1)spruce(t,X(u-2,61.5-2*rnd(i*5)),15+4*rnd(i*7),3.1,0x2c3b2d,2);else tree(t,X(u-2,61),{h:12,r:3.2})}}),
  at(-50,60,t=>{area(t,-58,-38.6,52,66.6,.24,noisy(0x62653f,0x6a6246,.9));spruce(t,X(-56,61.5),19,3.6,0x2c3b2d,1.5);for(const [u,v] of [[-41,64],[-43.5,62.5],[-46,64.5],[-41.5,60]])P.shrub(t,X(u,v),2,1.2,0x8a5f43)
   // Low maroon roof of a booth at the edge of the square, 62-67 s.
   const o=X(-49,62),y=t.ground(...o),q=(a,b,h)=>{const c=X(-49+a,62+b);return [c[0],y+h,c[1]]};if(!t.detail){box(t,o,dir(1,0),5,3.5,-.3,2.5,0xa99f8c);t.quad(q(-3,-2.3,2.45),q(3,-2.3,2.45),q(2,0,3.6),q(-2,0,3.6),0x7a3f3d,2,.85);t.quad(q(-3,2.3,2.45),q(3,2.3,2.45),q(2,0,3.6),q(-2,0,3.6),0x7a3f3d,2,1);for(const k of [-1,1])t.tri(q(k*3,-2.3,2.45),q(k*3,2.3,2.45),q(k*2,0,3.6),0x7a3f3d,2,.92)}})
 ],
 trees:TREES.map(([u,v,h,r])=>[...X(u,v).map(q=>round(q*10)/10),h,r])
}
