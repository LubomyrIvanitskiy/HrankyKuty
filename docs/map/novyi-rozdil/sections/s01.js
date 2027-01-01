// Survey drive 0-62 s: from the north-west past the tyre shop and the vehicle
// yard, along the two long 9-storey blocks, the ATB supermarket and the market
// fronts to the junction at the "Chinese wall" block.
// Camera line solved from block corners, good to about 5 m. Estimated: storey
// height 2.75 m, frieze 2.2 m, all market and shed heights, small offsets of
// kiosks. The long wall: bay positions measured from the frame at 50 s, good to
// about 3 m; roof level from 50 and 62 s. Never seen and continued plainly: courtyard sides of the blocks, rear
// sides of ATB, the market buildings and the long wall.
import {spruce,thuja,fence,pole,wires,sign,box,tube,shade} from '../props.js?v=sv16'
const {hypot,min,max,sin,cos,PI,round,abs,ceil}=Math
const GLASS=[0x4a5860,0x5b6a72,0x3e4a52,0x69706f]
const PANEL=0xa5a5a1,FRIEZE=0x96938b,BRICK=0x745245,OCHRE=0x685c4c,OLIVE=0x6c6b4b
const PALE=0xb0b0ab,RED=0x62483f
const PARAPET=[0x8f8d68,0xcfcec9,0xc4c3be,0xd4d3ce,0x8c8a70,0x74695c]
const WEIGHT={'.':1.4,w:2.6,n:1.5,R:3.6,O:3.6,S:2.2,G:2.7,L:4.2,H:4.8,T:3.1,C:3.6,c:3.6,B:4.2,V:4.6,p:4.4,r:2.6,K:7.4}
// 9-storey panel block. plans=[[x,z,'cells'],...]: cells left to right from outside
// for the outline edge whose middle is nearest to [x,z].
//   w window  n small window  R/O brick-red or ochre column  S stair strip
//   G projecting balcony  L loggia  H double balcony  T round shaft
//   B brick stair bay above the roof  V brick bay with white louvres
//   p pair of windows in a grey band, r recessed brick strip with a small window
//   C corner balcony on every floor, c only on the five upper floors
//   K bay of orange brick with dark joints at every floor and a window at its right edge
// gaps=[[x,z,a,b,h,B],...]: on the edge whose middle is [x,z] the wall is open from a to b (metres from its left end)
// up to h; its flats start above the ground floor from a to B, where shops stand.
function slab(p,{ground,quad,tri,fill,detail},{floors:n=9,plans,storey:S=2.75,wall=PANEL,frieze=FRIEZE,gaps=[]}){
 const ys=p.map(q=>ground(...q)),y=max(...ys),low=min(...ys)-y-1,base=1.2,top=base+n*S,eave=top+2.2
 if(!detail)fill(p,(a,b,c)=>tri([a[0],y+eave-.5,a[1]],[b[0],y+eave-.5,b[1]],[c[0],y+eave-.5,c[1]],0x74726c,2))
 p.forEach(([x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length],l=hypot(X-x,Z-z);if(l<.05)return
  const dx=(X-x)/l,dz=(Z-z)/l,lit=.84+.1*abs(dx)+.05*dz
  const at=(u,h,d)=>[x+dx*(l-u)-dz*d,y+h,z+dz*(l-u)+dx*d]
  const face=(a,b,h,H,d,c,k=1)=>quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),c,1,k*lit)
  const bx=(a,b,h,H,d,c,cap=3)=>{face(a,b,h,H,d,c);for(const u of [a,b])quad(at(u,h,0),at(u,H,0),at(u,H,d),at(u,h,d),c,1,.72*lit)
   if(cap&1)quad(at(a,H,0),at(b,H,0),at(b,H,d),at(a,H,d),c,1,lit);if(cap&2)quad(at(a,h,0),at(b,h,0),at(b,h,d),at(a,h,d),c,1,.55*lit)}
  const gap=gaps.find(q=>hypot(q[0]-(x+X)/2,q[1]-(z+Z)/2)<1.5),foot=wall===PALE?0x96948d:0x76645a
  if(!detail){if(gap){const [,,a,b,h]=gap;for(const [e,f] of [[0,a],[b,l]]){face(e,f,low,top,0,wall);face(e,f,low,base,.05,foot)}face(a,b,h,top,0,wall)}else{face(0,l,low,top,0,wall);face(0,l,low,base,.05,foot)}
   face(-.1,l+.1,top,eave,.12,frieze);face(-.14,l+.14,eave-.18,eave,.2,0x77756f)}
  let plan='',best=9
  for(const [a,b,s] of plans){const d=hypot(a-(x+X)/2,b-(z+Z)/2);if(d<best){best=d;plan=s}}
  if(!plan)plan=l>6?'w.Gw'.repeat(max(1,round(l/14))):l>3?'w':''
  const cells=[...plan],unit=l/cells.reduce((s,c)=>s+WEIGHT[c],0);let u=0
  cells.forEach((c,j)=>{
   const a=u,w=WEIGHT[c]*unit,b=u+=w,m=(a+b)/2
   if(c==='.')return
   if(c==='B'||c==='V'){
    // V wraps the corner: the concrete edge lies on the side of the neighbouring V.
    const V=c==='V',edge=j?b:a,A=V&&!j?a:a+.1,B=V&&j?b:b-.1,D=V?.25:.45,foot=base+.7
    if(!detail){bx(A,B,low,eave+1.6,D,RED,3);face(A,B,low,foot,D+.03,0xa3a19a)
     if(V){face(min(edge,edge+(j?-1:1)),max(edge,edge+(j?-1:1)),foot,eave+1.6,D+.05,0xb5b4af);face(m-.85,m+.85,foot+.7,eave-.9,D+.03,0xb9b8b2)}return}
    for(let k=V?1:0;k<n;k++){const h=base+k*S
     if(V){face(m-.85,m+.85,h+.25,h+2.35,D+.05,0x4c4a47);for(let e=0;e<8;e++)face(m-.83+e*.22,m-.71+e*.22,h+.25,h+2.35,D+.07,0xcfcec8)}
     else if(k){face(m-.5,m-.1,h-.45,h+.95,D+.02,k%3?0xd5d3cc:0x6e6a66);face(m-.43,m-.17,h-.38,h+.88,D+.04,GLASS[k%4])}}
    return
   }
   const shop=gap&&m>gap[2]&&m<gap[5]
   if(c==='r'&&!detail)face(a,b,shop?gap[4]:base+.7,top+1.2,.03,0x56413a)
   if(c==='K'&&!detail)face(a+.05,b-.05,base,eave-.2,.05,0x8c6855)
   if(c==='T'){
    if(detail)return
    const r=min(1.9,w*.5),q=i=>[m-r*cos(i*PI/7),r*sin(i*PI/7)]
    for(let i=0;i<7;i++){const [e,f]=q(i),[g,h]=q(i+1);quad(at(e,low,f),at(g,low,h),at(g,eave+1.3,h),at(e,eave+1.3,f),0x9a9890,1,(.74+.26*sin((i+.5)*PI/7)))
     tri(at(e,eave+1.3,f),at(g,eave+1.3,h),at(m,eave+1.3,0),0x6f6e69)}
    return
   }
   if(!detail&&'ROS'.includes(c))face(a+.1,b-.1,base,top,.04,c==='R'?BRICK:c==='O'?OCHRE:OLIVE)
   for(let k=0;k<n;k++){
    const h=base+k*S,r=(j*7+k*5+round(abs(x)))%13,g=GLASS[(r+k)%4]
    if(shop&&!k)continue
    const win=(A,B,lo=.85,hi=2.2,d=.06)=>{
     if(!detail){face(A,B,h+lo,h+hi,d,0x555d61);return}
     face(A,B,h+lo,h+hi,d+.01,r%6?0xe6e5e0:0x85705a);const q=B-A>1?2:1,s=(B-A)/q
     for(let t=0;t<q;t++)face(A+t*s+.06,A+(t+1)*s-.06,h+lo+.07,h+hi-.07,d+.025,g)
    }
    if(c==='p'){if(!detail)face(m-1.55,m+1.55,h+.72,h+2.33,.035,0x9c9b96);for(const q of [-.95,.95])win(m+q-.5,m+q+.5);continue}
    if(c==='r'){win(m-.4,m+.4,.8,2.1);continue}
    if(c==='K'){if(detail)face(a+.05,b-.05,h-.09,h+.09,.07,0x54463d);win(b-1.9,b-.8,.9,2.2,.08);win(a+.9,a+1.7,.9,2.2,.08);continue}
    if(c==='w'||c==='n'){
     // Flats insulated from outside by their owners show as pale patches.
     if(!detail&&(wall===PALE?k===n-1&&l>20&&j>4:(j*5+(k/2|0)*3+round(abs(z)))%7===0))face(a,b,h,h+S,.03,0xc9c8c3)
     win(m-(c==='w'?.72:.38),m+(c==='w'?.72:.38));continue
    }
    if('RO'.includes(c)){for(const s of [-1,1])win(m+s*w*.24-.27,m+s*w*.24+.27,.95,2);if(detail)face(a+.1,b-.1,h-.04,h+.04,.05,0xb5a89a);continue}
    if(c==='S'){win(m-.6,m+.6,.2,1.6);continue}
    if(c==='c'&&k<4)continue
    const C=c==='C'||c==='c',flat=c==='L',d=flat?.45:1.15,A=C?a-.02:a+.12,B=C?b+.02:b-.12
    const glazed=C?k<6&&k%4!==1:r%5!==0,col=C?[0x989663,0xcfcec9,0x7f7e5b][k%3]:PARAPET[(r+k)%6]
    if(k===0&&!flat){win(m-.8,m+.8);continue}
    if(!detail){
     if(!glazed)face(a+.1,b-.1,h,h+S-.1,.05,C?0x5f4038:0x4e4c48)
     bx(A,B,h-.1,h+1,d,col,(glazed?0:1)+(flat?0:2))
     if(glazed)bx(A,B,h+1,h+2.5,d-.06,0x66716f,flat?0:1)
     else if(k===n-1)bx(A,B,h+2.55,h+2.7,d+.1,0x55524d)
    }else if(glazed){
     const q=max(2,round(w/1.45)),s=(B-A)/q,f=r%4?0xe9e8e4:0x8a7159
     face(A,B,h+1,h+1.08,d,f);face(A,B,h+2.4,h+2.5,d,f);face(A,B,h+1.95,h+2,d,f)
     for(let t=0;t<=q;t++)face(max(A,A+t*s-.05),min(B,A+t*s+.05),h+1,h+2.5,d+.005,f)
    }else{win(m-.95,m-.1,.7,2.2);win(m+.15,m+.95,0,2.2)}
   }
  })
 })
 return eave
}
// Simple single-volume building over its outline. Heights above the highest corner.
function shell(p,{ground,quad,tri,fill,detail},{h=3.2,wall,roof=0x4b4d4d,base=0x8b867c,rim=.25,out=.3}){
 const ys=p.map(q=>ground(...q)),y=max(...ys),low=min(...ys)-.8
 const cx=p.reduce((s,q)=>s+q[0]/p.length,0),cz=p.reduce((s,q)=>s+q[1]/p.length,0)
 if(detail)return y
 fill(p,(a,b,c)=>tri([a[0],y+h,a[1]],[b[0],y+h,b[1]],[c[0],y+h,c[1]],roof,2))
 p.forEach((a,i)=>{
  const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return
  const nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,k=.82+.14*abs(nz),o=(q,d)=>[q[0]+nx*d,q[1]+nz*d]
  const f=(d,e,H,c,s=1)=>{const A=o(a,d),B=o(b,d);quad([A[0],e,A[1]],[B[0],e,B[1]],[B[0],H,B[1]],[A[0],H,A[1]],c,1,s*k)}
  f(0,low,y+h,wall);f(.04,low,y+.45,base);f(out,y+h-rim,y+h+.06,roof,.9)
  const A=o(a,out),B=o(b,out);quad([a[0],y+h+.06,a[1]],[b[0],y+h+.06,b[1]],[B[0],y+h+.06,B[1]],[A[0],y+h+.06,A[1]],roof,1,1)
  quad([a[0],y+h-rim,a[1]],[b[0],y+h-rim,b[1]],[B[0],y+h-rim,B[1]],[A[0],y+h-rim,A[1]],roof,1,.55)
 })
 return y
}
// Upright panel centred at o, seen from direction f, d metres in front of o.
const unit=([a,b])=>{const l=hypot(a,b)||1;return [a/l,b/l]}
function plate(t,o,f,u,w,y0,y1,d,c,k=1,y=t.ground(...o)){
 const [a,b]=unit(f),P=(s,h)=>[o[0]+a*d-b*s,y+h,o[1]+b*d+a*s]
 t.quad(P(u-w/2,y0),P(u+w/2,y0),P(u+w/2,y1),P(u-w/2,y1),c,1,k)
}
// Shop window or door with a light frame, drawn in the near pass.
function pane(t,o,f,u,w,y0,y1,frame=0xe8e7e2,glass=0x4c5a62,parts=2,d=.06,y){
 if(!t.detail){plate(t,o,f,u,w,y0,y1,d,frame,1,y);return}
 const s=w/parts;for(let i=0;i<parts;i++)plate(t,o,f,u-w/2+(i+.5)*s,s-.14,y0+.09,y1-.09,d+.03,glass,1,y)
}
// Stroke capitals for the large signs that are legible in the footage.
const G={А:'0021 2141 1131',Т:'0343 2023',Б:'0003 0333 0232 3230 0030',М:'0003 0321 2143 4340',Р:'0003 0333 3331 0131',К:'0003 0133 0230',Е:'0003 0333 0222 0030',Ш:'0003 2023 4043 0040',И:'0003 0033 3033',Н:'0003 3033 0232',О:'0003 0333 3330 0030',Ж:'2023 0043 0340',П:'0003 0333 3033',Д:'1013 1333 3330 0040',У:'0302 0222 2320 2000',Ї:'2022',Ю:'0003 0212 1113 1333 3330 1030 1011',Л:'0013 1333 3330',С:'0003 0333 0030','-':'0222',І:'1013',Ч:'0302 0232 3033',Ц:'0003 0030 3033',Щ:'0003 2023 4043 0040'}
G.А='0023 2340 1131'
function text(t,o,f,u,y0,h,str,c,d=.1,y=t.ground(...o)){
 if(!t.detail)return
 const [a,b]=unit(f),s=h/3,X=str.length>3?.62:.85,adv=s*(str.length>3?4.3:4.4)*X,w=s*.5;let q=u-adv*str.length/2+s*.3
 const P=(x,z)=>[o[0]+a*d-b*x,y+y0+z,o[1]+b*d+a*x]
 for(const ch of str){
  for(const g of (G[ch]||'').split(' ')){if(!g)continue
   const [x1,z1,x2,z2]=[...g].map((v,i)=>v*s*(i%2?1:X)),l=hypot(x2-x1,z2-z1),e=-(z2-z1)/l*w/2,r=(x2-x1)/l*w/2
   t.quad(P(q+x1+e,z1+r),P(q+x2+e,z2+r),P(q+x2-e,z2-r),P(q+x1-e,z1-r),c)
  }
  q+=adv
 }
}
// Strip of paving draped over the terrain along a polyline.
function strip(t,pts,w,h,c,side=0){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[e,f]=pts[i],l=hypot(e-a,f-b),n=max(1,ceil(l/4)),nx=(f-b)/l*w/2,nz=-(e-a)/l*w/2
  const P=(k,s,H)=>{const x=a+(e-a)*k/n+nx*s,z=b+(f-b)*k/n+nz*s;return [x,t.ground(x,z)+H+(H>0?UP:0),z]}
  for(let k=0;k<n;k++){
   t.quad(P(k,-1,h),P(k+1,-1,h),P(k+1,1,h),P(k,1,h),c,1,1)
   if(side)for(const s of [-1,1])t.quad(P(k,s,-.1),P(k+1,s,-.1),P(k+1,s,h),P(k,s,h),side,1,.85)
  }
 }
}
// Zebra: a to b is the walking line, stripes run with the traffic.
function zebra(t,a,b,len=3.2){
 if(t.detail)return
 const l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
 for(let s=.5;s<l;s+=1.05){const x=a[0]+d[0]*s,z=a[1]+d[1]*s;strip(t,[[x+d[1]*len/2,z-d[0]*len/2],[x-d[1]*len/2,z+d[0]*len/2]],.5,.25,(s*7|0)%4?0xb4b3ab:0xa09f97)}
}
const crossing=(t,o,f)=>{sign(t,o,f,{color:0x24508f,h:2.3,size:.8})
 const q=unit(f),y=t.ground(...o)
 if(!t.detail)t.tri([o[0]-q[1]*-.28+q[0]*.07,y+2.04,o[1]+q[0]*-.28+q[1]*.07],[o[0]-q[1]*.28+q[0]*.07,y+2.04,o[1]+q[0]*.28+q[1]*.07],[o[0]+q[0]*.07,y+2.6,o[1]+q[1]*.07],0xf1efe6)}
// Leafless shrub or small tree with several stems.
function shrub(t,o,h=3.5,n=7,c=0x4d4238){
 if(t.detail)return
 n=ceil(n*.65);for(let i=0;i<n;i++){const a=i*2.4+o[0],r=h*(.22+.16*sin(i*5+o[1])),y=t.ground(...o)
  const m=[o[0]+cos(a)*r*.5,y+h*.45,o[1]+sin(a)*r*.5]
  tube(t,[o[0],y-.1,o[1]],m,.05,c,3,.035)
  for(const s of [-.5,.5])tube(t,m,[o[0]+cos(a+s)*r*1.3,y+h*(.8+.2*sin(i*3+s)),o[1]+sin(a+s)*r*1.3],.03,c,3,.012)
 }
}
// --- The long nine- to ten-storey wall -------------------------------------
// s runs along the street front from the corner block's edge at (-1183,-227).
const CORNER=[[-1188.9,-247.5],[-1196.4,-239.1],[-1183,-226.7],[-1146,-241.4],[-1150.4,-252.2],[-1180.2,-240.2]]
const FRONT=[[-1183,-226.7],[-1199.3,-241.8],[-1220,-258.8],[-1242.2,-270.5],[-1280,-288.7],[-1324.1,-299.9],[-1354.3,-304.2]]
const BACK=[[-1180.2,-240.2],[-1191.8,-250.3],[-1213.2,-267.4],[-1236.3,-279.8],[-1277.6,-298.8],[-1322.5,-309.6],[-1353.1,-314.3]]
const HEAD=[[-1353.1,-314.3],[-1354.3,-304.2],[-1354.7,-300.3],[-1360.3,-301.1],[-1358.7,-316.6],[-1352.7,-316.2]]
const WALL=[[-1188.9,-247.5],[-1196.4,-239.1],...FRONT.slice(1),[-1354.7,-300.3],[-1360.3,-301.1],[-1358.7,-316.6],[-1352.7,-316.2],...BACK.slice(1).reverse()]
// Passage for cars through the corner block, filmed on the fourth drive at 372-375 s. u runs along the street front from
// its east end, d towards the street.
const PASS=[14.5,23.2],ahead=(u,d=0)=>[-1146-.9285*u+.3713*d,-241.4+.3713*u+.9285*d]
function passage(p,t){
 if(t.detail)return
 const y=max(...p.map(q=>t.ground(...q))),[A,B]=PASS,D=-11.7,P=(u,d,h)=>{const q=ahead(u,d);return [q[0],y+h,q[1]]}
 const wall=(u,d,v,e,h,H,c,k=1)=>t.quad(P(u,d,h),P(v,e,h),P(v,e,H),P(u,d,H),c,1,k)
 wall(A,0,A,D,-2,3.3,0x6a635b,.75);wall(B,0,B,D,-2,3.3,0x6a635b,.7)
 t.quad(P(A,0,3.3),P(B,0,3.3),P(B,D,3.3),P(A,D,3.3),0x5a5650,1,.6)
 for(const d of [-.3,-4,-8,-11.3])box({...t,ground:()=>y},ahead(17,d),[.93,-.37],.6,.6,-2,3.3,0x98948b)
 // Brown lintel, a flat insulated in white above it.
 box({...t,ground:()=>y},ahead((A+B)/2,.15),[.93,-.37],B-A+.4,.5,3.2,4.1,0x8b6f58)
 wall(17.4,.12,22.9,.12,4.15,6.85,0xc9c8c3)
 for(const [u,w] of [[18.7,.8],[21.6,.55]]){wall(u-w,.14,u+w,.14,4.85,6.2,0xe6e5e0);for(const s of [-.5,.5])wall(u+s*w-w*.42,.16,u+s*w+w*.42,.16,4.93,6.12,0x4a5860)}
}
const RUN=FRONT.reduce((a,q,i)=>[...a,i?a[i-1]+hypot(q[0]-FRONT[i-1][0],q[1]-FRONT[i-1][1]):0],[])
// Point on the front at s, d metres out, and the matching point on the rear line.
function onFront(s,d=0){let i=1;while(i<RUN.length-1&&s>RUN[i])i++
 const l=RUN[i]-RUN[i-1],[a,b]=FRONT[i-1],x=(FRONT[i][0]-a)/l,z=(FRONT[i][1]-b)/l,u=s-RUN[i-1];return [a+x*u+z*d,b+z*u-x*d]}
function onBack(s){let i=1;while(i<RUN.length-1&&s>RUN[i])i++
 const q=(s-RUN[i-1])/(RUN[i]-RUN[i-1]),[a,b]=BACK[i-1],[e,f]=BACK[i];return [a+(e-a)*q,b+(f-b)*q]}
// [from, to, roof step, cells]: w window, p pair, B brick stair bay, r recess, G ribbon of stair glazing.
const PARTS=[[18.2,24,0,'B'],[24,27,0,'r'],[27,42,-.3,'wpw'],[42,48.6,-.3,'B'],[48.6,51,-.3,'r'],[51,58,.1,'p'],[58,65,-.5,'p'],[65,70,-.5,'B'],[70,72,-.9,'r'],
 [72,88,-.9,'wpw'],[88,93,-.9,'B'],[93,95,-1.3,'r'],[95,114,-1.3,'pp'],[114,121,-1.3,'B'],[121,125,-1.8,'r'],[125,137,-1.8,'pw'],[137,157,-2.2,'G'],[157,168,-2.6,'pw'],
 [168,173,-2.6,'B'],[173,175,-3.1,'r'],[175,RUN[6],-3.1,'pww']]
function longWall(p,t){
 const {ground,quad,tri,fill,detail}=t,S=2.8,T0=max(...CORNER.map(q=>ground(...q)))+1.2+9*S
 const face=(a,b,h,H,d,c,k=1)=>{ // split at the bends of the front
  const cut=[a,...RUN.filter(r=>r>a+.01&&r<b-.01),b]
  for(let i=1;i<cut.length;i++){const P=onFront(cut[i-1]+1e-4,d),Q=onFront(cut[i]-1e-4,d);quad([P[0],h,P[1]],[Q[0],h,Q[1]],[Q[0],H,Q[1]],[P[0],H,P[1]],c,1,.92*k)}}
 const cheek=(s,d,D,h,H,c)=>{const P=onFront(s,d),Q=onFront(s,D);quad([P[0],h,P[1]],[Q[0],h,Q[1]],[Q[0],H,Q[1]],[P[0],H,P[1]],c,1,.78)}
 const win=(F,A,B,h,H,d,r)=>{if(!detail){F(A,B,h,H,d,0x555d61);return}
  F(A,B,h,H,d+.01,r%7?0xe6e5e0:0x85705a);const q=B-A>1.1?2:1,s=(B-A)/q;for(let i=0;i<q;i++)F(A+i*s+.06,A+(i+1)*s-.06,h+.07,H-.07,d+.025,GLASS[r%4])}
 const low=s=>{const q=onFront(s,1);return ground(...q)}
 PARTS.forEach(([a,b,o,plan],i)=>{
  const top=T0+o,eave=top+2.2,g=min(low(a),low(b)),m=(a+b)/2,hi=max(low(a),low(b)),rows=[]
  for(let h=top-S;h>hi+2.5;h-=S)rows.push(h)
  const foot=rows[rows.length-1]-.45
  if(!detail){ // body, roof, rear wall, steps in the roof line
   const P=onFront(a),Q=onFront(b),U=onBack(a),V=onBack(b),cut=[a,...RUN.filter(r=>r>a+.01&&r<b-.01),b]
   for(let j=1;j<cut.length;j++){const q=[onFront(cut[j-1]),onFront(cut[j]),onBack(cut[j]),onBack(cut[j-1])];quad(...q.map(e=>[e[0],eave-.4,e[1]]),0x72716d,2)
    const [e,f]=[q[3],q[2]],y=min(ground(...e),ground(...f))-1;quad([e[0],y,e[1]],[f[0],y,f[1]],[f[0],eave,f[1]],[e[0],eave,e[1]],PALE,1,.72)}
   const L=PARTS[i-1]?T0+PARTS[i-1][2]+2.2:eave,y=min(L,eave)-.5,Y=max(L,eave);if(Y-y>.55)quad([P[0],y,P[1]],[U[0],y,U[1]],[U[0],Y,U[1]],[P[0],Y,P[1]],0xa9a9a5,1,.85)
  }
  // Rear windows, plain continuation.
  {const P=onBack(a),Q=onBack(b),l=hypot(Q[0]-P[0],Q[1]-P[1]),n=max(1,round(l/3.4)),x=(Q[0]-P[0])/l,z=(Q[1]-P[1])/l
   const F=(A,B,h,H,d,c)=>quad([P[0]+x*A-z*d,h,P[1]+z*A+x*d],[P[0]+x*B-z*d,h,P[1]+z*B+x*d],[P[0]+x*B-z*d,H,P[1]+z*B+x*d],[P[0]+x*A-z*d,H,P[1]+z*A+x*d],c,1,.8)
   if(l>4)for(let j=0;j<n;j++)rows.forEach((h,k)=>win(F,(j+.5)*l/n-.7,(j+.5)*l/n+.7,h+.85,h+2.2,.05,j*5+k*3+i))}
  if(plan==='B'){
   if(!detail){
    const d=.45,H=eave+1.6,R=onFront(a,d),Q=onFront(b,d),U=onFront(a,-5.5),V=onFront(b,-5.5)
    face(a,b,g-1,foot,.2,0xa3a19a);face(a,b,foot,H,d,RED);cheek(a,d,-2,foot,H,RED);cheek(b,d,-2,foot,H,RED)
    for(const [e,f] of [[R,U],[Q,V],[U,V]])quad([e[0],eave-1,e[1]],[f[0],eave-1,f[1]],[f[0],H,f[1]],[e[0],H,e[1]],RED,1,.75)
    quad(...[R,Q,V,U].map(e=>[e[0],H,e[1]]),0x5b5552,2);quad(...[R,Q,onFront(b),onFront(a)].map(e=>[e[0],foot,e[1]]),0x4a443f,1,.6)
    if(a===114)disc(t,onFront(a+1,-2),unit([.45,.9]),H-.2,2.6,2.6,1,0x75665e)
   }else rows.forEach((h,k)=>{const c=a+(b-a)*.42;face(c-.2,c+.2,h-.4,h+1,.47,k%3?0xd5d3cc:0x5f4a42);face(c-.13,c+.13,h-.33,h+.93,.49,GLASS[k%4])})
   return
  }
  if(plan==='r'){
   if(!detail){face(a,b,g-1,foot,-.1,0xa3a19a);face(a,b,foot,eave,-2.4,0x56413a);cheek(b,0,-2.4,foot,eave,0x9a9994);cheek(a,0,-2.4,foot,eave,RED)
    const q=[onFront(a),onFront(b),onFront(b,-2.4),onFront(a,-2.4)];quad(...q.map(e=>[e[0],foot,e[1]]),0x4a443f)}
   rows.forEach((h,k)=>{const e=min(.45,(b-a)/2-.25);if(!detail&&k%3===1)face(a,b,h+.3,h+S-.5,-2.38,0x9f9e99);win(face,m-e,m+e,h+.8,h+2.1,-2.35,k+i)});return
  }
  if(!detail){face(a,b,g-1,foot,0,0xa8a69f);face(a,b,foot,top,0,PALE);face(a,b,top,eave,.06,0xa9a9a5);face(a-.05,b+.05,eave-.16,eave,.14,0x77756f)
   // Loft vents under the roof.
   for(let e=a+1.5;e<b-1;e+=2.3)face(e-.11,e+.11,top+.55,top+1.25,.08,0x55534f)}
  if(plan==='G'){
   const c=a+5.6
   rows.forEach((h,k)=>{for(const e of [1.5,3.6])win(face,a+e-.45,a+e+.45,h+1.1,h+1.7,.05,k)
    if(!detail){face(c,b-1,h+.75,h+2.25,.08,0x5a443c);return}
    for(let e=c+.3,j=0;e<b-2;e+=1.2,j++)win(face,e,e+.95,h+.95,h+2.1,.1,(j*3+k)%5?4:7*(j+k)+2)});return
  }
  const cells=[...plan],W=c=>c==='p'?4.4:2.8,unitW=(b-a)/cells.reduce((e,c)=>e+W(c),0);let u=a
  cells.forEach((c,j)=>{const w=W(c)*unitW,e=u+w/2;u+=w
   rows.forEach((h,k)=>{
    // Flats insulated by their owners show as white patches, seen at 46-54 s.
    if(!detail&&(a===51&&k===1||a===157&&k===0||a===95&&k===5&&j))face(u-w,u,h,h+S,.05,0xcdcdc9)
    if(c==='p'){if(!detail)face(e-1.6,e+1.6,h+.72,h+2.33,.035,0x9c9b96);for(const q of [-.98,.98])win(face,e+q-.52,e+q+.52,h+.85,h+2.2,.06,j*7+k*3+i+(q>0))}
    else win(face,e-.66,e+.66,h+.85,h+2.2,.06,j*5+k*3+i)})})
 })
 // Head of the wall with corner balconies behind round openings, 60-72 s.
 const top=T0-3,eave=top+2.3,y=min(...HEAD.map(q=>ground(...q)))-1
 if(!detail)fill(HEAD,(a,b,c)=>tri([a[0],eave-.3,a[1]],[b[0],eave-.3,b[1]],[c[0],eave-.3,c[1]],0x72716d,2))
 HEAD.forEach((a,i)=>{if(!i)return
  const b=HEAD[(i+1)%HEAD.length],l=hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
  const F=(A,B,h,H,d,c)=>quad([a[0]+x*A-z*d,h,a[1]+z*A+x*d],[a[0]+x*B-z*d,h,a[1]+z*B+x*d],[a[0]+x*B-z*d,H,a[1]+z*B+x*d],[a[0]+x*A-z*d,H,a[1]+z*A+x*d],c,1,i===2?.84:i===3?.76:.95)
  if(!detail){F(0,l,y,eave,0,PALE);F(-.05,l+.05,eave-.2,eave,.1,0x77756f)}
  for(let k=0;k<10;k++){const h=top-(k+1)*S;if(i===1)win(F,l/2-.6,l/2+.6,h+.9,h+2.1,.05,k%3?1:k);if(i===3)for(const e of [5,8.5,12])win(F,e-.7,e+.7,h+.85,h+2.2,.05,k+e*2|0)}})
 const o=[-1360.3,-301.1],n=unit([-.1,1]),w=[-.995,-.1],P=(a,b,h)=>[o[0]+w[0]*a+n[0]*b,h,o[1]+w[1]*a+n[1]*b]
 for(let k=0;k<5&&!detail;k++){
  const h=top-2.7-k*2*S,H=h+2.9,c=0x75473b,c2=0x6c5b53
  const q=P(1,1.3,0);disc(t,[q[0],q[2]],n,h,2.8,2.9,1.02,c2)
  const r=P(2.4,0,0);disc(t,[r[0],r[2]],w,h,2.6,2.9,1.02,c2)
  quad(P(-.4,0,h),P(-.4,1.3,h),P(-.4,1.3,H),P(-.4,0,H),c,1,.95)
  for(const e of [h,H])quad(P(-.4,1.3,e),P(2.4,1.3,e),P(2.4,-1.3,e),P(-.4,-1.3,e),e===h?0x4b3b35:0x7a6960)
 }
}
// Square plate with a round opening. o is the middle of its foot, f the way it faces.
function disc(t,o,f,y,w,h,r,c){
 const P=(a,b,d)=>[o[0]-f[1]*a+f[0]*d,y+h/2+b,o[1]+f[0]*a+f[1]*d]
 for(let i=0;i<16;i++){
  const e=j=>{const a=(j+.5)*PI/8,x=cos(a),z=sin(a),m=min(w/2/abs(x),h/2/abs(z));return [[x*r,z*r],[x*m,z*m]]},[a,b]=e(i),[g,k]=e(i+1)
  for(const d of [0,-.3])t.quad(P(...a,d),P(...g,d),P(...k,d),P(...b,d),c,1,d?.8:1)
  t.quad(P(...a,0),P(...g,0),P(...g,-.3),P(...a,-.3),c,1,.6)
 }
}
// Single-storey shops along the foot of the wall, 48-72 s.
// [from, to, depth, height, wall, roof, kind of roof, fascia]
const SHOPS=[[31.5,57,6.5,3.2,0xa89a80,0x5f3830,'hip',0],[60,71,5,3,0x9c978b,0x3c3b39,'lean',0x3f6b46],[72,86,6,3.2,0xb2a98f,0x45403c,'lean',0],[88,104,5.5,3.1,0x8c8a84,0x4a3430,'hip',0x6d4a2e],
 [107,122,5.5,3.2,0xa59f90,0x3b3b3a,'lean',0x3f6b46],[125,138,6,3.3,0x97928a,0x53382f,'hip',0],[141,158,5,3.1,0xa8a294,0x3f3e3c,'lean',0x56585c],[160,176,6,3.3,0x9b958a,0x53382f,'hip',0x5c2f2c],[178,196,8,4,0xab7248,0x54382f,'lean',0x6a3b31]]
function foot(t){
 const {quad,tri}=t
 for(const [a,b,D,h,wall,roof,kind,band] of SHOPS){
  const mid=onFront((a+b)/2,D),y=max(t.ground(...onFront(a+1,D)),t.ground(...onFront(b-1,D)))+.25
  const P=(s,d,H)=>{const q=onFront(s,d);return [q[0],y+H,q[1]]},F=(s,S,H,K,d,c,k=.95)=>quad(P(s,d,H),P(S,d,H),P(S,d,K),P(s,d,K),c,1,k)
  const n=max(2,round((b-a)/3.2)),w=(b-a)/n
  if(!t.detail){
   F(a,b,-3,h,D,wall);F(a,b,-3,.5,D+.05,0x77736b)
   for(const s of [a,b])quad(P(s,0,-3),P(s,D,-3),P(s,D,h),P(s,0,h),wall,1,.78)
   if(kind==='hip'){const e=.6,i=2.4;quad(P(a-e,D+e,h-.1),P(b+e,D+e,h-.1),P(b-i,.1,h+2),P(a+i,.1,h+2),roof);tri(P(a-e,D+e,h-.1),P(a+i,.1,h+2),P(a-e,.1,h-.1),roof,1,.82);tri(P(b+e,D+e,h-.1),P(b-i,.1,h+2),P(b+e,.1,h-.1),roof,1,.82)}
   else{quad(P(a-.3,D+.7,h),P(b+.3,D+.7,h),P(b+.3,0,h+1.1),P(a-.3,0,h+1.1),roof);F(a-.3,b+.3,h-.22,h,D+.7,0x5b5854);for(const s of [a,b])tri(P(s,D,h),P(s,0,h),P(s,0,h+1),wall,1,.78)}
   if(band)F(a+.3,b-.3,h-.75,h-.15,D+.08,band)
   if(b-a>10)for(let i=0;i<3;i++)F(a+w*n/2-1.4,a+w*n/2+1.4,-1.5,.12*(i+1)-.25,D+1.3-i*.4,0x8b8881) // steps
  }
  for(let i=0;i<n;i++){const s=a+i*w,door=i===(n>>1),e=s+.45,f=s+w-.45,lo=door?.05:.8,H=door?2.3:2.45
   if(!t.detail)F(e,f,lo,H,D+.08,(i*3+a|0)%4?0xd6d5cf:0x59514c)
   else for(let j=0,q=w>2.6?3:2;j<q;j++)F(e+j*(f-e)/q+.06,e+(j+1)*(f-e)/q-.06,lo+.08,H-.08,D+.1,(i+j+a|0)%5?0x56626a:0xa3a58e)}
 }
 // Entrance passage under a stained concrete canopy beside the corner shop, 50-54 s.
 const y=t.ground(...onFront(25,4))+.2,P=(s,d,h)=>{const q=onFront(s,d);return [q[0],y+h,q[1]]}
 if(!t.detail){
  for(const h of [3.3,3.9])quad(P(17,0,h),P(31,0,h),P(31,2.6,h),P(17,2.6,h),0x8d8a83,1,h>3.5?1:.55)
  quad(P(17,2.6,3.3),P(31,2.6,3.3),P(31,2.6,3.9),P(17,2.6,3.9),0xa29f96)
  for(const s of [17.3,21.5,26,30.7])box(t,onFront(s,2.3),[1,0],.35,.35,-.4,3.5,0x98958d)
  for(const [s,w,c] of [[19.4,3,0x5d4a3f],[23.8,3.2,0x66503f],[28.3,2.4,0x4c4039]])quad(P(s-w/2,.5,-.3),P(s+w/2,.5,-.3),P(s+w/2,.5,2.7),P(s-w/2,.5,2.7),c)
  box(t,onFront(23.5,4),[.77,.64],11,2.4,-.5,.25,0x93908a)
  for(const h of [.75,1.1])for(const d of [3.2,5.4]){const a=P(26,d,h),b=P(31.5,d,h-.35);tube(t,a,b,.045,0xbfae3a,4)}
 }
}
// --- Surfaces. Layers over the terrain, all lifted by UP: soil and grass .16, asphalt .2-.22,
// markings .25, pavements .33, kerbs .38.
const ROUTE=[[-1352,109],[-1340,98],[-1239,21],[-1218,6],[-1197,-10],[-1184,-22],[-1173,-37],[-1157,-62],[-1151,-77],[-1149,-91],[-1150,-107],[-1152,-117],[-1158,-145],[-1169,-174],[-1177,-188],[-1199,-205],[-1226,-220],[-1243,-229.3]]
const WAY=ROUTE.reduce((a,q,i)=>[...a,i?a[i-1]+hypot(q[0]-ROUTE[i-1][0],q[1]-ROUTE[i-1][1]):0],[])
// Point s metres along the drive, d metres to its right. Directions are blended, so offsets stay smooth.
function side(s,d=0){
 const P=s=>{let i=1;while(i<WAY.length-1&&s>WAY[i])i++;const q=(s-WAY[i-1])/(WAY[i]-WAY[i-1]),[a,b]=ROUTE[i-1],[e,f]=ROUTE[i];return [a+(e-a)*q,b+(f-b)*q]}
 const a=P(max(0,s-6)),b=P(min(WAY.at(-1),s+6)),[x,z]=unit([b[0]-a[0],b[1]-a[1]]),p=P(s);return [p[0]+z*d,p[1]-x*d]
}
// Band between two offsets; each is a number or a function of s.
function band(t,s0,s1,l,r,h,c,tag=1,step=2.5){
 if(t.detail)return
 const n=ceil((s1-s0)/step),f=(v,s)=>typeof v==='number'?v:v(s)
 const wide=max(...[0,.5,1].map(q=>abs(f(r,s0+(s1-s0)*q)-f(l,s0+(s1-s0)*q)))),m=max(1,ceil(wide/2.8))
 const P=(i,j)=>{const s=s0+(s1-s0)*i/n,a=f(l,s),[x,z]=side(s,a+(f(r,s)-a)*j/m);return [x,t.ground(x,z)+h+UP,z]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)t.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),typeof c==='number'?c:c(i,j),tag,1)
}
function curb(t,s0,s1,d,c=0x98958c,h=.38){
 if(t.detail)return
 const n=ceil((s1-s0)/2.5),f=typeof d==='number'?()=>d:d
 for(let i=0;i<n;i++){const P=(k,e,H)=>{const s=s0+(s1-s0)*k/n,[x,z]=side(s,f(s)+e);return [x,t.ground(x,z)+H+UP,z]}
  t.quad(P(i,-.1,h),P(i+1,-.1,h),P(i+1,.1,h),P(i,.1,h),c,1,1);for(const e of [-.1,.1])t.quad(P(i,e,0),P(i+1,e,0),P(i+1,e,h),P(i,e,h),c,1,.78)}
}
// Any outline laid over the terrain in 3 m tiles.
function area(t,poly,h,c,tag=1,g=3){
 if(t.detail)return
 let p=poly.slice();const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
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
    const V=q.map(([a,b])=>[a,t.ground(a,b)+h+UP,b]),col=typeof c==='number'?c:c(x,z);for(let i=2;i<V.length;i++)t.tri(V[0],V[i-1],V[i],col,tag,1)}}}
}
const UP=.07,LANE=0x84827c,LAWN=0x596a3c,DRY=0x857b58,MUD=0x736b5e,PAVE=0x94918a,SOIL=0x574d40
// South kerb of the junction and the main street, painted black and white.
const SOUTH=[[-1104,-238.5],[-1120,-230.5],[-1150,-215.8],[-1170,-206],[-1180,-204],[-1189,-206.3],[-1202,-213.5],[-1222,-225],[-1243,-236.5]]
function lanes(t){ // the lane itself, 0-52 s, with worn concrete slabs in its northern half
 const L=s=>-(s<185?4.6:s<215?4.6+(s-185)*.13:s<345?8.5:8.5+(s-345)*.12),R=s=>s<148?3.7:s<158?3.7+(s-148)*.35:s<166?7.2-(s-158)*.35:4.4
 const worn=(i,j)=>shade(LANE,.96+.05*abs(sin(i*2.7+j*5.1)))
 band(t,0,382,L,R,.2,worn,1)
 // Joints between the slabs and darker repairs seen at 0-46 s.
 if(t.detail){for(let s=3;s<150;s+=6)bandNear(t,s,s+.05,-3.6,3.3)
  for(let i=0;i<46;i++){let s=4+i*8.3,d=-5+(i*3.7)%8;if(s<185)d=max(-4,d)
   for(let j=0;j<5;j++){const a=side(s,d),S=s+.9+sin(i+j*2)*.5,D=d+sin(i*3+j*5)*.8,b=side(S,D),l=hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[1]-a[1])/l*.025,z=(a[0]-b[0])/l*.025,y=q=>t.ground(...q)+.225+UP
    t.quad([a[0]-x,y(a),a[1]-z],[b[0]-x,y(b),b[1]-z],[b[0]+x,y(b),b[1]+z],[a[0]+x,y(a),a[1]+z],0x55534e);s=S;d=D}}
  return}
 for(const [s,e,a,b] of [[20,31,-4,-.5],[62,75,-3.5,0],[104,111,-4.4,-1],[171,183,-3,1.5],[226,241,-1.5,3],[262,270,-6,-1],[300,309,-5,2],[352,361,-3,3]])band(t,s,e,a,b,.215,0x7a7873,1)
}
function bandNear(t,s,e,l,r){const P=(a,b)=>{const [x,z]=side(a,b);return [x,t.ground(x,z)+.22+UP,z]},n=3
 for(let i=0;i<n;i++){const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n;t.quad(P(s,a),P(e,a),P(e,b),P(s,b),0x5f5d57,1,1)}}
function verges(t){ // grass, reeds and mud beside the country half, 0-30 s
 const mix=(a,b)=>(i,j)=>(i*7+j*13)%5<2?a:b
 band(t,0,146,3.7,5.6,.16,0x6d7045,2.2);band(t,0,146,5.6,34,.15,mix(DRY,0x7c744f),2.2)
 band(t,0,205,s=>s<185?-4.6:-4.6-(s-185)*.13,-7.5,.16,LAWN,2.2);band(t,0,205,-7.5,-32,.15,mix(0x706c48,0x66663f),2.2)
 band(t,34,62,-13,-26,.18,0x4d4337,2.2) // ploughed plots at 8-14 s
 band(t,205,378,s=>-7.2-max(0,s-345)*.12,-13,.16,LAWN,2.2);band(t,205,372,-13,-27,.15,0x6a6547,2.2)
 curb(t,212,345,-8.6)
}
function rightSide(t){ // right edge from the workshop to the market kiosk, 20-48 s
 area(t,[[-1236,18.5],[-1229,13],[-1212,-3],[-1215,-9],[-1240,8]],.19,0x7f7c75,1)
 band(t,172,206,4.5,10.5,.17,LAWN,2.2)
 area(t,[[-1197,-16],[-1191,-21],[-1188,-27],[-1196,-34],[-1206,-44],[-1212,-62],[-1228,-52],[-1246,-36],[-1228,-20],[-1216,-12]],.15,(x,z)=>(x*3+z)%7<2?0x6d6a62:0x7b766b,2.2)
 for(const q of [[-1195,-24],[-1203,-33],[-1215,-42]])area(t,[0,1,2,3,4,5].map(i=>[q[0]+2.1*cos(i*1.05),q[1]+1.1*sin(i*1.05)]),.17,0x4f5353)
 band(t,216,290,4.5,9.5,.17,(i,j)=>j?LAWN:0x70704a,2.2);band(t,216,290,9.5,26,.16,0x777150,2.2)
 curb(t,216,276,4.4);band(t,230,289,4.9,6.3,.2,0x827c70,1)
 // Planted island and the asphalt pavement in front of it.
 band(t,302,336,4.5,7.1,.33,PAVE,1);curb(t,302,336,4.4,0x8b8981);curb(t,302,336,7.2,0xa3a099,.42)
 band(t,303,335,7.3,12.6,.3,SOIL,2.2);for(const [s,e] of [[301.4,302],[336,336.6]])band(t,s,e,4.5,12.6,.36,0x98958c)
 band(t,349,384,4.5,7.4,.33,PAVE,1);curb(t,349,384,4.4,0x8b8981);band(t,350,378,7.4,11.5,.2,0x7d745c,2.2)
 // Car park and the market yard.
 area(t,[side(289,4.4),[-1166,-88],[-1182,-114],[-1190,-113],[-1186,-119],[-1180,-124],[-1174,-133],side(349,11),side(349,4.4),side(336.6,4.4),side(336.6,12.5),side(301.4,12.5),side(301.4,4.4)],.18,0x716f6a,1)
 area(t,[[-1194,-136],[-1190,-131],[-1183,-122],[-1174,-133],side(349,11),[-1176,-163],[-1180,-176],[-1188,-184],[-1204,-189],[-1213,-168],[-1204,-145]],.17,(x,z)=>(x+z*2)%5<1?0x77705f:0x807b70,2.2)
 for(let i=0;i<7;i++){const a=side(304+i*4.6,13),b=side(304+i*4.6,17.6);strip(t,[a,b],.12,.2,0xc9c8c1)}
}
function junction(t){ // wide asphalt at the meeting of the lanes, 46-60 s
 const J=[side(345,-8.5),side(362,-10.5),[-1150,-180],[-1146,-196],[-1128,-211],[-1102,-224],...SOUTH,[-1240,-220.5],[-1222,-211],[-1207,-202.5],[-1199,-196],[-1189,-187.5],[-1178.5,-180],side(384,4.4),side(345,4.4)]
 area(t,J,.19,(x,z)=>shade(0x7b7a76,(x<-1205?max(.62,1-(-1205-x)*.01):1)*(.97+.05*abs(sin(x+z*3)))),1)
 // Kerbs, painted on the south side.
 if(!t.detail)for(let i=1,k=0;i<SOUTH.length;i++){const [a,b]=SOUTH[i-1],[e,f]=SOUTH[i],l=hypot(e-a,f-b),n=round(l/1.3)
  for(let j=0;j<n;j++){const q=(j+.5)/n;if(abs(a+(e-a)*q+1155.4)<3.4)continue;box(t,[a+(e-a)*q,b+(f-b)*q],[e-a,f-b],l/n+.02,.2,-.1,.4,k++%2?0x4d4c49:0xcfcdc5)}}
 const P=[[-1178.5,-180],[-1189,-187.5],[-1199,-196],[-1207,-202.5],[-1222,-211],[-1243,-222]]
 strip(t,P.slice(2).map(([x,z])=>[x-.9,z+1.6]),3,.33,PAVE,0x8b8981)
 area(t,[side(345,4.3),side(384,4.3),[-1189,-187],[-1207,-202],[-1243,-221.5],[-1262,-228],[-1262,-199],[-1205,-180],[-1184,-150]].map(([x,z])=>[x+.6,z-1]),.175,0x77726a)
 // Market forecourt: trodden soil between the pavement and the stalls.
 area(t,[[-1180,-178],[-1189,-186],[-1199,-193.5],[-1207,-200],[-1222,-208.5],[-1243,-219.5],[-1262,-226],[-1262,-206],[-1246,-201],[-1226,-192],[-1207,-187],[-1190,-179]],.2,(x,z)=>(x*5+z*3)%11<4?0x6c675a:0x76705f,2.2)
 // Raised beds with stone edges before the sweets shop, 55-58 s.
 for(const [a,b] of [[[-1196,-191.5],[-1206,-197.5]]]){const d=[b[0]-a[0],b[1]-a[1]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];box(t,m,d,hypot(...d),2.4,-.3,.5,0x8c897e,0x716a50)}
 if(!t.detail)for(const [x,z] of [[-1212,-197],[-1228,-206]])tube(t,[x,t.ground(x,z),z],[x,t.ground(x,z)+.45,z],.8,0x77756c,9,.75)
 // Tyre stack at the kerb, 58 s.
 if(!t.detail)for(const [u,h] of [[-.8,0],[0,0],[.8,0],[-.5,.42],[.5,.42],[.6,.84]])box(t,[-1216.5+u*.85,-206.5-u*.5],[.5,-.85],.75,.7,.2+h,.6+h,0x3b3b39,0x4a4a47)
 // East arm and its northern verge.
 area(t,[side(362,-10.8),[-1139,-165],[-1143,-194],[-1138,-198],[-1101,-214],[-1102,-223.5],[-1128,-210.5],[-1146,-195.5],[-1149.5,-180]],.16,LAWN,2.2)
}
const BEDS=[[-1241,-238],[-1262,-246.5],[-1286,-257.5],[-1318,-267.5],[-1350,-274]]
const WALKWAY=[[-1112,-246],[-1139,-234.8],[-1176,-219],[-1186,-218.5],[-1196,-226.5],[-1216,-243.5],[-1240,-257],[-1279,-275.5],[-1323,-287.5],[-1358,-292]]
function wallGround(t){ // lawn and paths between the street and the wall, 46-72 s
 area(t,[...SOUTH,...BEDS,[-1360,-275],[-1363,-301],[-1354,-304],[-1324,-300],[-1280,-289],[-1242,-270.6],[-1220,-259],[-1199,-242],[-1183,-227],[-1146,-241.6],[-1110,-256]],.15,(x,z)=>(x*3+z*7)%13<3?0x6a6c42:0x5b6a3b,2.2,3.5)
 const c=0x8a877f;strip(t,WALKWAY.slice(0,4),2.6,.24,c);strip(t,WALKWAY.slice(3),4.6,.24,c)
 // Trodden and paved links from the kerb to the shops.
 for(const q of [[[-1188,-207],[-1192,-221]],[[-1214,-221],[-1211,-238]],[[-1243,-238],[-1237,-254]],[[-1284,-258],[-1281,-274]]])strip(t,q,2,.23,0x817b6e)
 for(const q of [[-1166,-209.5],[-1197,-213],[-1229,-231]])sandbin(t,q,[.87,.5])
 // Street lamps on concrete posts.
 for(const [q,a] of [[[-1160,-213],[.3,1]],[[-1191,-210],[-.3,1]],[[-1217,-224.5],[-.5,.87]]])pole(t,q,{h:9,arm:a,color:0x77756f})
 for(const [q,f] of [[[-1178,-206],[.4,1]],[[-1226,-229],[.87,.5]]])crossing(t,q,f)
}
// Front of the supermarket: u metres from the road corner along the glass, d metres into the building.
const AT=(u,d)=>[-1167.5-.538*u-.843*d,-89.5-.843*u+.538*d]
const prop=(x,z,draw)=>({at:[x,z],draw})
const left=[[-1318,90],[-1286,65.5],[-1254,41.5],[-1226,20.5]]
const north=unit([.7,.9])
export default {
 id:'s01',pave:false,
 route:[[-1352,109],[-1340,98],[-1239,21],[-1218,6],[-1197,-10],[-1184,-22],[-1173,-37],[-1157,-62],[-1151,-77],[-1149,-91],[-1150,-107],[-1152,-117],[-1158,-145],[-1169,-174],[-1177,-188],[-1199,-205],[-1226,-220]],
 buildings:[
  // Near block: north-west arm with the yellow corner balconies, 5-25 s.
  {at:[-1172,26],draw:(p,t)=>slab(p,t,{plans:[
   [-1167.5,49.5,'wGTSwGw'],[-1178.6,30.5,'wHwc'],[-1172.6,14.4,'CwGLwT'],[-1157.8,1,'LwG'],[-1154.7,56,'w.w']]})},
  {at:[-1133,-27],draw:(p,t)=>slab(p,t,{plans:[
   [-1149.2,-10.6,'RGLwT'],[-1139.4,-29,'LwRGLwRC'],[-1132.3,-39.2,'Cw'],[-1106.9,-31.3,'w.GSw.Gw']]})},
  // Second block, 22-43 s.
  {at:[-1111,-105],draw:(p,t)=>slab(p,t,{plans:[
   [-1111.6,-92.2,'w.wC'],[-1117.6,-103.6,'CwRGLw'],[-1115.8,-118.3,'TL'],[-1119,-133,'LwOGLw'],[-1121.6,-148,'TL'],
   [-1128.3,-162.7,'LwRwGL'],[-1136.3,-184.4,'LGwRC'],[-1133,-198.2,'CwGK'],[-1122,-197.2,'w.Gn']]})},
  // Lower end block beside it, 23-31 s. Six storeys by comparison.
  {at:[-1093,-84],draw:(p,t)=>slab(p,t,{floors:6,plans:[[-1107.7,-85,'wLLw'],[-1094,-76.6,'GwLwGwLwG']]})},
  // Corner block that continues the long wall to the east, 33-52 s. The wall
  // itself is a separate landmark and starts at (-1199,-242).
  {at:[-1186,-236],outline:CORNER,
   draw:(p,t)=>{slab(p,t,{wall:PALE,frieze:0xa9a9a5,storey:2.8,gaps:[[-1164.5,-234,PASS[0],PASS[1],3.3,31],[-1165.3,-246.2,32.2-PASS[1],32.2-PASS[0],3.3,32.2-PASS[0]]],
    plans:[[-1164.5,-234,'CwrBrww.ww.wV'],[-1189.7,-232.9,'Vwpp'],[-1148.2,-246.8,'wwC'],[-1165.3,-246.2,'w.GSw.Gw']]});passage(p,t)}},
  // The long wall itself, 39-72 s.
  {at:[-1300,-299],outline:WALL,draw:longWall},
  // ATB supermarket: graphite box with a sign over a canopy on posts, 31-37 s.
  {at:[-1181,-85],outline:[[-1167.5,-89.5],AT(24,0),AT(24,5),AT(31,5),AT(31,14),AT(21,14),AT(21,10.7),[-1179,-87.9],[-1204.5,-72],[-1203.7,-70.5],[-1220,-60],[-1218,-56.9],[-1211.2,-61.6],[-1209.2,-58.5]],draw:atb},
  // Two-storey market house with a green gable roof and its white annexe, 43-46 s.
  {at:[-1189,-156],outline:[[-1188.8,-147.6],[-1189.4,-164.7],[-1211.6,-163.5],[-1211.2,-155.3],[-1204.1,-155.7],[-1203.7,-146.8]],draw:green},
  {at:[-1187,-144],outline:[[-1183.4,-141.8],[-1183.8,-147.6],[-1195.3,-147.2],[-1194.5,-137.1],[-1188.6,-137.5],[-1189,-141.4]],draw:barrel},
  // Blue sweets shop and white grocery behind one front, 56-58 s.
  {at:[-1219,-182],draw:grocery},
  // Fruit stalls under lean-to roofs, 58-60 s.
  {at:[-1235,-186],draw:stalls},
  {at:[-1247,-192],draw(p,t){const y=shell(p,t,{h:3.1,wall:0xbbbbb7,roof:0x6c7072}),o=[-1242.6,-200.4],f=[.44,-.9]
   if(!t.detail)plate(t,o,f,0,6.2,3.1,3.9,.1,0xe3e2dd,1,y);else for(const u of [-2,0,2])pane(t,o,f,u,1.6,.8,2.5,0xf0efea,0x56646b,2,.06,y);if(!t.detail)plate(t,o,f,0,1.5,3.5,4.2,.16,0xb53a33,1,y)}},
  {at:[-1261,-187],draw(p,t){shell(p,t,{h:2.9,wall:0x5a5b58,roof:0x3f4141})}},
  // Telephone exchange behind the stalls: beige piers and a rusty tin parapet, 54-62 s.
  {at:[-1294,-189],draw:exchange},
  // Dark workshops behind the vehicle yard, 26-30 s.
  {at:[-1236.4,-37],draw(p,t){shell(p,t,{h:3.4,wall:0x3f4442,roof:0x303433,base:0x3a3d3b})}},
  {at:[-1208,-51],draw(p,t){shell(p,t,{h:3.6,wall:0x45494a,roof:0x313536})}},
  {at:[-1219.5,-41],draw(p,t){shell(p,t,{h:3.2,wall:0x3d4243,roof:0x313536})}}
 ],
 hide:[[-1191.5,-243],[-1206,-68],[-1200,-158],[-1192,-142]],
 props:[
  prop(-1230,10,lanes),prop(-1260,45,verges),prop(-1185,-60,rightSide),prop(-1175,-195,junction),prop(-1200,-225,wallGround),prop(-1290,-285,foot),
  // Country half: poles and wires on the left, spruces and dry reeds on the right, 0-16 s.
  prop(-1286,65,t=>{left.forEach(o=>pole(t,o,{h:8.5,arm:[-.6,-.8]}));wires(t,left,{h:8.2,count:2,gap:.45})}),
  prop(-1310,68,t=>{
   for(const [x,z,h] of [[-1327,80.5,11],[-1331.5,84,12],[-1335.5,86.5,12],[-1313.5,69.5,11],[-1306,64.5,6.5],[-1278.5,42.5,5.5],[-1272,38,6.5],[-1264,32,6]])spruce(t,[x,z],h,h*.26)
   for(const [x,z,h] of [[-1297,57.5,7.5],[-1292.5,54,6.5],[-1291,52.5,6],[-1255,25.5,5],[-1318,71,5]])shrub(t,[x,z],h,8)
   for(const [x,z,h] of [[-1310,93,4],[-1305,88,3.5],[-1300,84,3.6],[-1293,79,3],[-1270,61,3.6],[-1262,55,3.2],[-1244,42,3.4],[-1238,37.5,3.8],[-1233,33,3.5]])shrub(t,[x,z],h,9)
   sandbin(t,[-1307.5,67.5],[.8,-.6])
  }),
  prop(-1290,50,t=>{
   // Dry reeds on both sides, 0-18 s, thinning towards the workshop.
   const rnd=(i,k)=>{const v=sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
   for(let i=0;i<2600;i++){if(t.detail===(i%3===0))continue
    const right=rnd(i,1)<.58,s=2+(right?142:120)*rnd(i,2);if(sin(s*.19+(right?0:2))+.5*sin(s*.47)<-.75)continue
    const d=(right?5.2:-6)+(right?1:-1)*rnd(i,3)**1.5*9,[x,z]=side(s,d),y=t.ground(x,z),h=.8+1.1*rnd(i,4),a=i*2.4,w=t.detail?.05:.09
    t.tri([x-w*cos(a),y,z-w*sin(a)],[x+w*cos(a),y,z+w*sin(a)],[x+.35*sin(a),y+h+.2,z+.25*cos(i)],[0x807459,0x73694f,0x8b7e62,0x665d45][i%4],1,.95)}}),
  // Bare thickets of the left verge, 0-20 s.
  prop(-1275,62,t=>{for(const [s,d,h] of [[14,-9,4],[26,-8,3.4],[40,-7.5,4.2],[49,-9.5,4.6],[58,-7.6,3.5],[72,-8.5,3.8],[84,-7.8,3.2],[96,-8.4,3.6],[107,-7.6,4.2],[118,-8.8,3.6],[129,-7.8,4],[141,-8.6,4.4],[150,-8,3.8],[162,-9,4.2],[30,9.5,5],[66,10,6.5],[92,8.5,4],[112,9.5,5.5]])shrub(t,side(s,d),h,11,0x54473c)}),
  // Unbroken thicket between the lane and the two blocks, 28-46 s.
  prop(-1143,-80,t=>{for(let i=0;i<30;i++)shrub(t,side(222+i*4.6,-11.2-(i*1.7)%2.6),2.6+(i*.7)%1.9,9,i%3?0x51463b:0x5e4f44)}),
  prop(-1172,-176,t=>{if(t.detail)return // give-way sign at the junction, 48 s
   const [x,z]=side(377,6.9),y=t.ground(x,z),f=unit([.4,.95]),P=(a,h,d)=>[x-f[1]*a+f[0]*d,y+h,z+f[0]*a+f[1]*d]
   tube(t,[x,y,z],[x,y+2.9,z],.03,0xb9bab5,5);t.tri(P(-.5,3.3,.06),P(.5,3.3,.06),P(0,2.45,.06),0x9c3a34);t.tri(P(-.3,3.2,.08),P(.3,3.2,.08),P(0,2.68,.08),0xe6e4dc)}),
  prop(-1231,5,tyres),
  prop(-1203,-20,yard),
  // Path, kerb and the wire fence on concrete posts up to the ATB entrance, 28-37 s.
  prop(-1170,-55,t=>{
   fence(t,[[-1194,-27],[-1182,-45],[-1167,-68],[-1163.5,-76]],{type:'mesh',h:1.7,color:0x868a87,post:3,postColor:0xa19d92})
   shrub(t,[-1189.5,-33],7.5,16,0x4a4034);shrub(t,[-1171,-58],4.5,8);shrub(t,[-1164,-71],3.5,10);shrub(t,[-1163,-75],3,9)
   pole(t,[-1186,-35.5],{h:7.5,arm:[.8,.6],color:0x77797a});pole(t,[-1162.2,-69],{h:7.5,arm:[.9,.4],color:0x8d8c87})
   pole(t,[-1163.5,-79.5],{h:9,color:0x8e8f8c})
  }),
  prop(-1161,-83,pylon),
  // Planted island with columnar thujas beside the ATB car park, 37-44 s.
  prop(-1162,-120,t=>{
   for(const [x,z,h] of [[-1160,-106,3],[-1161.5,-113,3.6],[-1163.5,-121,3.4],[-1165,-125,3.8],[-1166.5,-129.5,4.2]])thuja(t,[x,z],h,.6,0x26382d)
   crossing(t,[-1158,-89],[.3,1]);crossing(t,[-1158.3,-101.5],[.3,1]);sign(t,[-1159.3,-103.5],[.3,1],{color:0x24508f,h:2.8,size:.7})
   crossing(t,[-1142.7,-104],[.1,1]);crossing(t,[-1164.5,-134],[.35,1])
   zebra(t,[-1158.5,-87],[-1158.5,-99]);zebra(t,[-1154.5,-109.5],[-1146.5,-108]);zebra(t,[-1164.3,-132.5],[-1166.3,-139.5])
   pole(t,[-1160.8,-109.5],{h:9,arm:[1,-.1],color:0x8b8d8c})
  }),
  prop(-1162,-79,t=>sign(t,[-1172.5,-52],[.3,1],{color:0x24508f,h:2.9,size:.75})),
  prop(-1175,-147,tile),
  // Grey shop behind a porch on posts beside the black one, 22 and 384 s of the fourth drive (stood as an open pavilion before).
  prop(-1180,-160,t=>{
   pole(t,[-1170.5,-149.5],{h:7,arm:[.9,-.3],color:0x6f7070})
   const o=[-1185,-168.6],d=unit([.5,.87]),f=[.87,-.5],y=t.ground(...o)
   if(t.detail){for(const u of [-2.6,2.7])pane(t,o,f,u,1.7,.9,2.3,0xe4e4de,0x56646b,2,1.68,y);return}
   box(t,o,d,9,3.3,-.5,3,0x8f918e);box(t,[o[0]+f[0]*1,o[1]+f[1]*1],d,9.6,5.6,3,3.5,0xa5a7a2,0x55575a);plate(t,o,f,0,1.1,0,2.2,1.7,0xd8d8d2)
   for(const u of [-4.4,-1.5,1.5,4.4])box(t,[o[0]+d[0]*u+f[0]*3.3,o[1]+d[1]*u+f[1]*3.3],d,.3,.3,-.5,3,0xb9bab5)
  }),
  prop(-1196,-172,pink),
  prop(-1231,-195,gate),
  prop(-1270,-209,t=>{
   for(const [x,z,h] of [[-1270,-208,13],[-1277,-211,14],[-1284,-213,14],[-1290,-216,12],[-1266,-222,12]])spruce(t,[x,z],h,h*.22,0x28392d)
   
   // Worn grey concrete seats at the kerb.
   box(t,[-1209,-201.5],[.85,.5],2.2,.9,0,.8,0x55554f)
   crossing(t,[-1196.5,-193.5],[.9,.4]);zebra(t,[-1194,-198.5],[-1187,-208.5])
  }),
  // Shrubs between the road and the two blocks, 24-45 s.
  prop(-1150,-40,t=>{for(const [x,z,h] of [[-1196,8,3.5],[-1190,3,4],[-1184,-2,3.6],[-1178,-8,4.4],[-1172,-14,4],[-1167,-20,4.2],[-1162,-27,4.6],[-1157,-34,4],[-1153,-41,4.5],[-1149,-49,4.3],[-1146,-57,4]])shrub(t,[x,z],h,9)}),
  prop(-1138,-130,t=>{for(const [x,z,h] of [[-1139,-84,4.5],[-1138,-91,4.8],[-1138.5,-98,4.5],[-1139,-106,5],[-1139.5,-115,4.6],[-1141,-124,5.2],[-1143,-133,4.8],[-1145.5,-142,5],[-1148,-151,4.6],[-1151,-160,4.6]])shrub(t,[x,z],h,10)
   sandbin(t,[-1142,-82],[0,1])}),
  prop(-1190,-230,wallShops),
  prop(-1184,-72,market)
 ],
 trees:[[-1166.5,-62.5,10,2.6],[-1168,-214.5,7,3.2],
  // Before the long wall and along the two blocks.
  [-1205,-233,8,2.4],[-1213,-236,9,2.2],[-1219,-240,8.5,2.3],[-1227,-242,10,2.6],[-1234,-247,9,2.4],[-1243,-250,10,2.5],[-1251,-252,9,2.4],[-1261,-256,10.5,2.6],[-1270,-261,9.5,2.5],[-1281,-265,9,2.4],[-1292,-269,10,2.6],[-1305,-273,9,2.5],[-1317,-276,8,2.3],[-1330,-279,8.5,2.4],
  [-1137,-76,6,2.5],[-1136,-87,6.5,2.6],[-1136.5,-97,6,2.5],[-1137,-110,6.5,2.7],[-1139,-122,6,2.5],[-1142,-136,6.5,2.6],[-1146,-150,6,2.5],[-1150.5,-201.5,6,2.4],[-1152,-52,6,2.5],[-1143,-62,6.5,2.5],
  // Birches and maples at the market front.
  [-1213.5,-193.8,9.5,2.4],[-1222.5,-200.2,11,3],[-1230.5,-204.5,9,2.4]]
}
function sandbin(t,o,d){if(!t.detail){box(t,o,d,1.5,.9,0,.65,0xd8d23a);box(t,o,d,1.3,.7,.65,.8,0xe3de58)}}
// Corrugated tyre workshop with its banner, post sign, painted kerb and the giant tyre, 18-25 s.
function tyres(t){
 const d=[.8,-.6],f=[.6,.8],P=(s,q=0)=>[-1238.2+d[0]*s+f[0]*q,4.4+d[1]*s+f[1]*q],g=0x858a8d
 if(!t.detail){
  box(t,P(4,-2.5),d,7,5,-.3,3.4,0x6d7275,0x3b3e40)
  box(t,P(-1.5,-1.4),d,4,3.6,-.3,3.1,0x42598c,0x35383a)
  box(t,P(-11,-3),d,15,.2,-.3,2.9,0x3d4542)
  // Metal gate wall and the roof on posts behind it.
  box(t,P(14,0),d,13,.12,-.3,2.2,g);box(t,P(13.5,-3.5),d,14,5,3.3,3.5,0x2f3030);box(t,P(13.5,-5.9),d,13.5,.15,0,3.3,0x3a3a38)
  for(const s of [8,14,20])box(t,P(s,-1.2),d,.14,.14,0,3.3,0x3c5687)
  plate(t,P(4,.05),f,0,1.9,.4,3.1,.05,0xe6dfd4);plate(t,P(4,.05),f,0,1.9,2.55,3.1,.07,0xc2492e)
  plate(t,P(-8,-2.9),f,0,3,1,1.9,.08,0xe2e2de);plate(t,P(19.2,.1),f,0,1.9,.6,2.1,.06,0xe5e4de);plate(t,P(19.2,.1),f,0,1.9,1.65,2.1,.08,0xb02f2c)
  const o=P(7,1.6);tube(t,[o[0],t.ground(...o)-.1,o[1]],[o[0],t.ground(...o)+2.2,o[1]],.09,0x42598c,6)
  plate(t,o,[-.35,.94],0,2.8,1.9,3.5,.1,0xb22f41);plate(t,o,[-.35,.94],0,2.8,1.9,3.5,-.02,0x888888)
  const T=P(24.5,1.6),y=t.ground(...T)+.62,a=unit([-.5,.87])
  for(let i=0;i<14;i++){const r=(k,R,w)=>[T[0]-a[1]*R*cos(k*PI/7)+a[0]*w,y+R*sin(k*PI/7),T[1]+a[0]*R*cos(k*PI/7)+a[1]*w]
   t.quad(r(i,.72,-.2),r(i+1,.72,-.2),r(i+1,.72,.2),r(i,.72,.2),0xa3342a,1,.8)
   for(const w of [-.2,.2]){t.quad(r(i,.34,w),r(i+1,.34,w),r(i+1,.72,w),r(i,.72,w),0xb23c30);t.tri(r(i,.34,w),r(i+1,.34,w),r(0,0,w),i%2?0xc9c9c6:0x8a8b8a)}}
  // Red and white kerb stones towards the yard gate.
  const K=[[-1220.8,2.3],[-1213.6,-3.2],[-1196,-17]];let n=0
  for(let i=1;i<K.length;i++){const [a,b]=K[i-1],[e,h]=K[i],l=hypot(e-a,h-b);for(let s=.5;s<l;s++){if(i===1)continue;box(t,[a+(e-a)*s/l,b+(h-b)*s/l],[e-a,h-b],1,.26,0,.5,n++%2?0x854b40:0xc6c4bd)}}
  for(const q of [[-12,-5],[25,-4]])pole(t,P(...q),{h:7.5,arm:[-.6,.8],color:0x6b6e70})
  return
 }
 for(let s=7.7;s<20.5;s+=.35)plate(t,P(s,.07),f,0,.05,0,2.2,0,0x6d7275)
 for(let s=.7;s<7.5;s+=.35)if(abs(s-4)>1)plate(t,P(s,.01),f,0,.05,0,3.3,.02,0x565b5e)
 for(let i=0;i<14;i++)plate(t,P(4,.05),f,(i%3-1)*.55,.3,.55+(i/3|0)*.4,.8+(i/3|0)*.4,.08,[0x3c3f42,0xa03b32,0x7a8a4c,0x8d6aa0][i%4])
 const o=P(7,1.6);text(t,o,[-.35,.94],0,2.95,.33,'ШИНОМОНТАЖ',0xf2efe8,.13);text(t,o,[-.35,.94],.35,2.45,.26,'РЕМОНТ',0xf2efe8,.13);text(t,o,[-.35,.94],.35,2.05,.26,'СКУТЕРІВ',0xf2efe8,.13)
 text(t,P(-8,-2.9),f,0,1.25,.34,'ШИНОМОНТАЖ',0x34363a,.11);text(t,P(19.2,.1),f,0,1.74,.25,'КОСАРОЧКА',0xf0ede6,.1)
}
// Two-level white guard hut, mesh fence, rising barrier, 24-29 s.
function yard(t){
 const o=[-1204.5,-22],d=unit([.8,-.6]),f=[-.6,-.8],F=[.6,.8]
 if(!t.detail){
  box(t,o,d,4.6,3.6,-.4,4.9,0xd9dad8)
  const y=t.ground(...o),P=(s,q,h)=>[o[0]+d[0]*s+F[0]*q,y+h,o[1]+d[1]*s+F[1]*q]
  // Single pitch rising towards the tyre shop.
  t.quad(P(-2.9,-2.3,5.9),P(2.9,-2.3,5),P(2.9,2.3,5),P(-2.9,2.3,5.9),0x4e5051);t.quad(P(-2.9,-2.3,5.75),P(2.9,-2.3,4.85),P(2.9,2.3,4.85),P(-2.9,2.3,5.75),0xc9c9c5,1,.7)
  for(const q of [-1.8,1.8])t.quad(P(-2.3,q,4.9),P(2.3,q,4.9),P(2.3,q,5),P(-2.3,q,5.7),0xd9dad8,1,.9)
  t.quad(P(-2.3,-1.8,4.9),P(-2.3,1.8,4.9),P(-2.3,1.8,5.7),P(-2.3,-1.8,5.7),0xd9dad8,1,.8)
  plate(t,o,[-d[0],-d[1]],.3,1,.1,2.3,2.33,0x3f3a36)
 }else{plate(t,o,F,0,4.6,2.55,2.62,1.83,0x9a9b99);plate(t,o,[-d[0],-d[1]],0,3.6,2.55,2.62,2.33,0x9a9b99)}
 pane(t,o,[-d[0],-d[1]],-.5,1.2,3.1,4.4,0xc5c4be,0x59656b,1,2.33);pane(t,o,F,.8,.6,3,4.3,0xc5c4be,0x59656b,1,1.83)
 fence(t,[[-1221,-9],[-1212,-15.5],[-1201.5,-23]],{type:'mesh',h:1.7,color:0x868a87,post:3,postColor:0xa19d92})
 const q=[-1199,-22.5],y=t.ground(...q)
 if(!t.detail){box(t,q,d,.3,.3,0,1.1,0x5c3733);tube(t,[q[0],y+1,q[1]],[q[0]-1.4,y+6.2,q[1]+.7],.06,0xb9b5ab,5);tube(t,[-1210.5,t.ground(-1210.5,-12.5),-12.5],[-1210.5,t.ground(-1210.5,-12.5)+8,-12.5],.08,0xa8a294,6)}
 const b=[-1192.5,-31.5];plate(t,b,[.8,.6],0,1.8,.5,1.8,.1,0xdedcd6);text(t,b,[.8,.6],0,1.35,.24,'ПАМЯТНИКИ',0xb04038,.12)
}
// The supermarket as it stands on the fourth drive, 399-452 s: a graphite box with a panelled fascia, one glazed front
// to the car park, a loading bay set back at its south end and a canopy on posts over the entrance at the road corner.
function atb(p,t){
 const y=max(...p.map(q=>t.ground(...q))),low=min(...p.map(q=>t.ground(...q)))-y-.8,H=5.9,G={...t,ground:()=>y},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 if(!t.detail){
  t.fill(p,(a,b,c)=>t.tri([a[0],y+H-.3,a[1]],[b[0],y+H-.3,b[1]],[c[0],y+H-.3,c[1]],0x45474a,2))
  p.forEach((a,i)=>{const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),f=[-(b[1]-a[1])/l,(b[0]-a[0])/l],o=mid(a,b),k=.9+.1*f[1]
   plate(t,o,f,0,l,low,H,0,0x3a3c40,k,y);plate(t,o,f,0,l,low,.35,.05,0x77756f,k,y)
   if(l>3){plate(t,o,f,0,l+.5,i===0||i>7?4.15:5.2,H+.1,.28,i===0||i>7?0x62666c:0x3f4145,k,y);if(i===0||i>7)plate(t,o,f,0,l+.5,4.1,4.16,.14,0x2a2b2d,1,y)}})
 }
 const f=[.843,-.538],n=[.535,.845],at=(u,d=0)=>AT(u,-d),o=at(8.2),front=(u,w,h,K,d,c)=>plate(t,at(u),f,0,w,h,K,d,c,1,y)
 if(!t.detail){
  front(8.4,16.4,.3,3.25,.06,0x3a4147)
  for(let i=0;i<=11;i++)front(.3+i*1.48,.09,.3,3.3,.12,0x25272a)
  front(8.4,16.4,2.4,2.48,.11,0x25272a);front(8.4,16.5,3.3,4.1,.1,0x2d2f33);for(const u of [.2,5.6,11,16.5])front(u,.25,3.3,4.15,.16,0x6b6f74)
  // Canopy and its two posts, the sign on a white plate.
  const c=AT(-1.3,1.4);box(G,AT(-.9,3.2),[.843,-.538],9.6,5.2,3.5,5.1,0x5d6167,0x4b4e52)
  for(const q of [[-3.1,-1.1],[-3.1,2.9]])box(G,AT(...q),[1,0],.26,.26,-1,3.5,0x34363a)
  plate(t,AT(-.9,-1.6),f,0,3.3,3.65,4.95,.05,0xe6e4de,1,y)
  // Second glazed side on the lane, then the side door under its own canopy.
  const s=AT(0,5.4);plate(t,s,n,0,8.6,.3,3.3,.06,0x3a4147,1,y);for(let i=0;i<=5;i++)plate(t,s,n,-4.3+i*1.72,.09,.3,3.3,.12,0x25272a,1,y)
  const q=AT(0,12.2);plate(t,q,n,0,1.1,.05,2.4,.08,0x74787c,1,y);box(G,AT(-.8,12.2),[n[1],-n[0]],3.2,1.6,2.9,3.2,0x45484c)
  // Loading bay with its door, tin canopy and the iron stairs beside it.
  const b=AT(27.6,5);plate(t,b,f,.1,3.1,-.4,3.1,.06,0xc9c8c3,1,y);plate(t,b,f,.1,2.8,-.4,2.95,.1,0x2b2d30,1,y);plate(t,b,f,2.4,.8,2.2,2.9,.1,0xb9b36e,1,y)
  box(G,AT(27.6,4.2),[.535,.845],5.4,1.9,3.35,3.5,0x9a9c9c,0xb0b2b2)
  for(let i=0;i<8;i++)box(G,AT(32,6+i*.55),[.535,.845],1.1,.5,.35+i*.4,.42+i*.4,0x35373a)
  for(const d of [6,10])for(const u of [31.5,32.5])box(G,AT(u,d),[1,0],.06,.06,-1,d>7?5:1.6,0x35373a)
  // Flag at the corner and bright lamps of the hall behind the glass.
  tube(t,[AT(-3.2,-1.7)[0],y+3.4,AT(-3.2,-1.7)[1]],[AT(-3.9,-2.2)[0],y+5.2,AT(-3.9,-2.2)[1]],.03,0xc9c9c4,4)
  const F=(a,h)=>{const q=AT(-3.3-a*.15,-1.8-a*.1);return [q[0]+a*.8,y+h-a*.55,q[1]-a*.2]};t.quad(F(0,4),F(1,4.1),F(1,4.7),F(0,4.6),0x4d84b4);t.quad(F(0,3.4),F(1,3.5),F(1,4.1),F(0,4),0xd2bd45)
  return
 }
 for(let i=0;i<11;i++){front(1.04+i*1.48,1.34,.4,2.38,.09,[0x56646b,0x4b585f,0x63706f][i%3]);front(1.04+i*1.48,1.34,2.5,3.22,.09,0x6b7a80)
  for(const h of [1.5,2,2.75])front(1.04+i*1.48+.2*sin(i*3+h),.5+.5*abs(sin(i*5+h)),h,h+.05,.115,0xc8c26a)}
 for(let i=0;i<4;i++)front(3+i*1.25,1,1,2.2,.14,i%2?0x6f8f8d:0x8a9a6a)
 for(let i=0;i<5;i++)plate(t,AT(0,5.4),n,-3.44+i*1.72,1.58,.4,3.2,.09,i%2?0x56646b:0x62717a,1,y)
 // Joints of the fascia panels.
 for(let u=2;u<24;u+=2.4)front(u,.03,4.15,6,.3,0x3d4044);for(const h of [4.75,5.35])front(12,24,h,h+.03,.3,0x3d4044)
 text(t,AT(-.9,-1.6),f,0,3.85,.9,'АТБ',0xb02a35,.1,y)
}
// Wet asphalt, kerb stones and low yellow domes round the supermarket; the lot behind it ends at rusty sheets, 441-460 s.
function market(t){
 if(t.detail)return
 area(t,[AT(0,0),AT(-2.4,-2.4),AT(-9.5,-1.5),[-1162.6,-77.5],[-1167.6,-67],[-1182.6,-44],[-1190,-36],[-1196,-49.5],[-1200,-61.5],[-1204,-62]],.235,(x,z)=>shade(0x74736f,.96+.06*abs(sin(x*2+z))),1)
 strip(t,[AT(0,-.9),AT(20,-.9)],1.8,.34,0x8c8982,0x98958c);strip(t,[AT(-1.9,-2.2),AT(-1.9,11)],3.4,.34,0x8c8982,0x98958c)
 for(const q of [[1,-1.4],[4,-1.4],[7,-1.4],[19,-1.4],[22,-1.3],[-3.3,-1.8],[-3.3,1],[-3.3,4.4],[-3.3,8]]){const o=AT(...q),y=t.ground(...o)+.38
  for(let i=0;i<8;i++){const P=(k,r,h)=>[o[0]+r*cos(k*PI/4),y+h,o[1]+r*sin(k*PI/4)];t.quad(P(i,.34,0),P(i+1,.34,0),P(i+1,.25,.2),P(i,.25,.2),0xc9b93a,1,.9);t.tri(P(i,.25,.2),P(i+1,.25,.2),P(0,0,.29),0xd6c646)}}
 // Trolley rails, the parcel machine and white lane marks.
 for(let i=0;i<4;i++){const a=AT(1+i*1.1,-1.2),y=t.ground(...a)+.35;for(const e of [0,.9]){const b=AT(1+i*1.1+e,-1.2);tube(t,[b[0],y,b[1]],[b[0],y+.9,b[1]],.025,0xaeb0b0,4)}const b=AT(1.9+i*1.1,-1.2);tube(t,[a[0],y+.9,a[1]],[b[0],y+.9,b[1]],.025,0xaeb0b0,4)}
 box(t,AT(18,-.5),[.538,.843],2.6,.7,0,2.1,0x26282a)
 for(let i=0;i<7;i++)strip(t,[AT(-6.3,3+i*5),AT(-6.3,5.4+i*5)],.13,.27,0xb9b8b1)
}
function pylon(t){
 const o=[-1161.3,-83.5],f=unit([.45,.9]),d=[.9,-.45]
 if(!t.detail){box(t,o,d,1.1,.35,0,3.1,0xdddcd7);box(t,o,d,2.1,.4,3.1,3.5,0x37393c);box(t,o,d,1.8,.42,3.6,4.2,0xdddcd7);box(t,o,d,2.7,.5,4.5,6.4,0xe9e8e3);box(t,o,d,.5,.3,4.2,4.5,0x37393c);box(t,o,d,2.72,.54,4.5,5.15,0x303236);return}
 for(const g of [f,[-f[0],-f[1]]]){text(t,o,g,0,5.33,.72,'АТБ',0xb02a35,.3);text(t,o,g,0,4.65,.36,'МАРКЕТ',0xe9e8e3,.3);plate(t,o,g,0,1.3,3.7,4.1,.24,0xc04438)}
}
function barrel(p,t){
 const y=shell(p,t,{h:2.9,wall:0xcfcfcb,roof:0x3c5147}),W=3.05,P=(a,h,d)=>[-1191.6+a,y+h,-137.2-d],q=i=>[-W*1.08*cos(i*PI/8),2.55+1.75*sin(i*PI/8)],o=[-1191.6,-137.3],f=[.07,1]
 if(!t.detail){
  for(let i=0;i<8;i++){const [a,h]=q(i),[b,H]=q(i+1);t.quad(P(a,h,-.5),P(b,H,-.5),P(b,H,7),P(a,h,7),0x46594b,1,.78+.24*sin((i+.5)*PI/8));t.tri(P(a*.97,h,-.3),P(b*.97,H,-.3),P(0,2.5,-.3),0x45302f);t.tri(P(a*.97,h,7),P(b*.97,H,7),P(0,2.5,7),0xc4c4c0);t.quad(P(a,h,-.5),P(b,H,-.5),P(b*.93,H-.15,-.5),P(a*.93,h-.1,-.5),0x3a2826)}
  plate(t,o,f,0,5.9,-.3,2.6,.1,0x45302f,1,y);box(t,[-1191.6,-136],[1,0],6.4,2.2,-.1,.2,0x8f8d87);plate(t,[-1191.6,-136.9],f,.2,2.6,3.05,3.5,.15,0xaeb46a,1,y)
  box({...t,ground:()=>y},[-1188.3,-139.4],[0,1],.9,.4,1.7,2.3,0xdadad6)
  plate(t,[-1183.6,-144.7],[1,-.07],0,1.4,1,2.1,.06,0x8f8f88,1,y)
 }
 pane(t,o,f,-1.9,1.7,.8,2.3,0xe9e9e4,0x5c686b,2,.13,y);pane(t,o,f,0,1.1,.1,2.3,0xe9e9e4,0x6a7574,1,.13,y);pane(t,o,f,1.9,1.7,.8,2.3,0xe9e9e4,0x5c686b,2,.13,y)
 if(t.detail)for(let i=0;i<14;i++)plate(t,[-1183.6,-144.7],[1,-.07],-2.8+i*.43,.03,.3,2.7,.03,0xb5b5b0,1,y)
}
function green(p,t){
 const y=shell(p,t,{h:5.4,wall:0x4c5550,roof:0x374a40,rim:.3,out:.5}),f=[1,.03],o=[-1189,-156],n=[0,1],q=[-1196,-147.1]
 if(!t.detail){
  // Gable over the road half, white pediment, dark green lower floor.
  const R=(x,z,h)=>[x,y+h,z]
  t.quad(R(-1188,-165.3,5.4),R(-1204.5,-164.5,5.4),R(-1204.5,-156,8),R(-1188,-156,8),0x3b5044,1,.85)
  t.quad(R(-1188,-146.6,5.4),R(-1204.5,-146,5.4),R(-1204.5,-156,8),R(-1188,-156,8),0x3b5044,1,1)
  t.tri(R(-1188.6,-165,5.4),R(-1188.6,-147,5.4),R(-1188.6,-156,7.9),0xdcdbd6,1,.95);t.tri(R(-1204.4,-165,5.4),R(-1204.4,-147,5.4),R(-1204.4,-156,7.9),0xdcdbd6,1,.8)
  plate(t,o,f,0,16.8,0,2.9,.06,0x3e4743,1,y);plate(t,q,n,0,14.6,0,2.9,.08,0x3e4743,1,y)
  plate(t,o,f,0,16,2.9,3.1,1,0x39443e,1,y)
 }
 for(const u of [-6,-2,2,6]){pane(t,o,f,u,1.7,3.5,4.8,0xefeee9,0x59676e,2,.06,y);pane(t,o,f,u,2.2,.5,2.4,0xdad9d2,0x56646b,2,.1,y)}
 for(const u of [-5,0,5])pane(t,q,n,u,1.6,3.5,4.8,0xefeee9,0x59676e,2,.06,y)
}
// Flower kiosk: pale walls with a purple banner under a hipped orange tile roof, 42-46 s.
function tile(t){
 const o=[-1174.6,-155.6],d=unit([-.3,-.95]),f=[.95,-.3],n=[.3,.95]
 if(!t.detail){
  box(t,o,d,6,5,-.4,3,0xcfc9bd)
  const y=t.ground(...o),P=(a,b,h)=>[o[0]+d[0]*a+f[0]*b,y+h,o[1]+d[1]*a+f[1]*b],c=[[-3.6,-3.1],[3.6,-3.1],[3.6,3.1],[-3.6,3.1]]
  c.forEach((a,i)=>{const b=c[(i+1)%4];t.tri(P(...a,2.95),P(...b,2.95),P(0,0,5.2),0x7f5b4b,1,.82+.06*i)})
  t.quad(...c.map(a=>P(...a,2.92)),0x7c6a58,1,.6)
  for(const g of [f,n])plate(t,o,g,0,4.7,.75,2.6,g===f?2.57:3.07,0x7d7078)
 }else for(const [g,e] of [[f,2.6],[n,3.1]])for(let i=0;i<5;i++){
  plate(t,o,g,-1.8+i*.9,.55,1.2+(i%2)*.35,1.7+(i%2)*.35,e,[0xc9bcc6,0xa892a2,0xd4ccd0][i%3]);plate(t,o,g,-1.8+i*.9,.2,1.37+(i%2)*.35,1.53+(i%2)*.35,e+.02,0x4a2c46)}
}
function grocery(p,t){
 const y=shell(p,t,{h:4.3,wall:0xbcbebf,roof:0x44474c,base:0x77766f}),s=[-1216.2,-189.2],f=unit([.44,-.9]),o=[-1214.4,-180],g=unit([.91,.41])
 // Street end: blue mural on the left, pale wall with faded lettering on the right.
 if(!t.detail){plate(t,s,f,-3.2,4.3,0,3.5,.08,0x3a6778,1,y);plate(t,s,f,-4.5,.9,1.1,2,.1,0xe0d9a8,1,y)}
 text(t,s,f,-2.7,2.3,.42,'СОЛОДОЩІ',0xd9dc5a,.12,y);text(t,s,f,2.2,2.95,.42,'ПРОДУКТИ',0xa9abae,.08,y)
 pane(t,s,f,3.6,1.7,1.2,2.7,0x2f4a8d,0x56646b,2,.08,y)
 // Side along the market alley with its entrance.
 pane(t,o,g,-5.2,2,1.1,2.7,0x2f4a8d,0x56646b,2,.08,y);pane(t,o,g,-1.3,1,.1,2.4,0xe9e9e6,0x6a7880,1,.08,y);pane(t,o,g,2.5,2,1.1,2.7,0x2f4a8d,0x56646b,2,.08,y)
 if(!t.detail)plate(t,o,g,-3.2,1.4,.7,3,.08,0x5f5638,1,y)
}
function stalls(p,t){
 const y=shell(p,t,{h:3.2,wall:0x4a4b49,roof:0x353838}),o=[-1231.1,-195.7],f=unit([.41,-.91]),r=[-f[1],f[0]]
 const P=(u,d,h)=>[o[0]+r[0]*u+f[0]*d,y+h,o[1]+r[1]*u+f[1]*d]
 if(!t.detail){
  plate(t,o,f,0,11.2,3.1,4,.1,0x3b3b3b,1,y);plate(t,o,f,-2.5,2.3,3.5,4.2,.3,0xb63a35,1,y)
  t.quad(P(-5.5,0,3),P(5.5,0,3),P(5.5,3,2.5),P(-5.5,3,2.5),0x4a4d4d);t.quad(P(-5.5,3,2.35),P(5.5,3,2.35),P(5.5,3,2.5),P(-5.5,3,2.5),0xb9bab6)
  for(const u of [-5.3,-1.8,1.8,5.3]){const a=P(u,2.9,0);box(t,[a[0],a[2]],r,.08,.08,0,2.45,0x5b5c5a)}
  for(const d of [1.3,2.3]){const a=P(-.3,d,0);box(t,[a[0],a[2]],r,8.6,.9,0,d<2?.8:.5,0x2e3a5c,0xb3905c)}
  return
 }
 text(t,o,f,-2.5,3.64,.38,'ТІКІ-СТОК',0xf1efe9,.34,y)
 for(let i=0;i<34;i++){const a=P(-4.4+(i%17)*.5,i<17?1.3:2.3,0);box(t,[a[0],a[2]],r,.42,.7,i<17?.8:.5,i<17?.95:.65,[0xc77a2e,0xa33a2c,0xc4b24a,0x6f7d3d,0xb0602f][i*7%5])}
}
function gate(t){ // Arched market entrance and the grey wall left of the sweets shop.
 const o=[-1225.3,-194.6],f=unit([.44,-.9]),r=[-f[1],f[0]],y=t.ground(...o),P=(u,d,h)=>[o[0]+r[0]*u+f[0]*d,y+h,o[1]+r[1]*u+f[1]*d]
 if(t.detail){for(let u=-1.3;u<1.4;u+=.2)if(abs(u)>.5)plate(t,o,f,u,.03,.1,2.3,-.6,0x2f3232);return}
 for(const u of [-1.6,1.6]){const a=P(u,.9,0);box(t,[a[0],a[2]],r,.1,.1,0,2.7,0xb9bab8)}
 for(let i=0;i<8;i++){const q=k=>[-1.8*cos(k*PI/8),2.7+1.1*sin(k*PI/8)],[a,b]=q(i),[c,e]=q(i+1)
  t.quad(P(a,1.2,b),P(c,1.2,e),P(c,-5,e),P(a,-5,b),0x6e6a62,1,.8+.2*sin((i+.5)*PI/8));t.tri(P(a,-.2,b),P(c,-.2,e),P(0,-.2,2.7),0x4f6f8a,1,.9)}
}
function pink(t){ // Pinkish kiosk with a violet awning, soft-drink posters and a billboard above, 55-56 s.
 const o=[-1204.3,-180.2],f=unit([.5,-.87]),d=[.87,.5]
 if(!t.detail){
  box(t,o,d,9,4.6,-.4,3.4,0xa58a80,0x3d3f41);plate(t,o,f,-2.4,3.6,1.5,2.8,2.35,0x3a3f42)
  plate(t,o,f,-2.4,3.8,2.9,3.6,2.9,0x7b6a93);plate(t,o,f,-3.4,1.3,.3,1.4,2.36,0x465a80);plate(t,o,f,-1.7,1.7,.3,1.4,2.36,0x773d37);plate(t,o,f,1.7,1.5,0,2.3,2.36,0x37302d)
  plate(t,o,f,-1.5,6,3.9,6.4,.6,0xd9dfd8);plate(t,o,f,-1.5,6,3.9,6.4,.5,0x77797a);plate(t,o,f,-.2,2.6,3.9,4.5,.63,0x8b7fb2)
  for(const u of [-4,1])plate(t,o,f,u,.14,3.3,3.95,.55,0x606263)
 }else text(t,o,f,-2.2,5.3,.34,'ІНТЕРНЕТ',0x5d6568,.64)
 spruce(t,[-1210.2,-185.5],6.5,1.5,0x2e4536)
}
function exchange(p,t){
 const H=11.5,y=shell(p,t,{h:H,wall:0xb9b2a2,roof:0x6d6a64,base:0x8b8577,rim:.15,out:.1})
 p.forEach((a,i)=>{
  const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],o=[(a[0]+b[0])/2,(a[1]+b[1])/2],N=10,w=l/N
  for(let j=0;j<=N;j++)if(!t.detail)plate(t,o,n,-l/2+j*w+(j?j===N?-.3:0:.3),.6,0,H-.1,.22,0xc6bfae,1,y)
  for(let j=0;j<N;j++){const u=-l/2+(j+.5)*w
   if(!t.detail&&j%4!==1)plate(t,o,n,u,w-.5,H-1.1,H-.15,.16,0x8b5a45,1,y)
   for(const k of [1,4.4,7.6])if(k<7||j%3)for(const s of [-.5,.5])pane(t,o,n,u+s,.75,k,k+1.5,0x8f8a7e,0x3f4a50,1,.08,y)}
 })
 if(t.detail)return
 const m=(x,z,h)=>{const a=[x,z];tube(t,[x,y+H-.2,z],[x,y+H+h,z],.13,0x6f7173,5);for(let i=0;i<3;i++)box({...t,ground:()=>y+H+h-2},[x+.35*cos(i*2.1),z+.35*sin(i*2.1)],[1,0],.25,.25,0,1.8,0xc5c7c6)}
 m(-1284,-180,7);m(-1288,-176,11)
}
// Shops standing against the foot of the long wall block, 43-54 s.
function wallShops(t){
 const d=unit([-.69,-.72]),f=[-.72,.69],P=(s,q)=>[-1184+d[0]*s+f[0]*q,-226.5+d[1]*s+f[1]*q],o=P(1,4.6),D=2.8
 if(!t.detail){
  box(t,o,d,15,5.4,-.4,3.5,0x4b4e50,0x40584b);box(t,P(1,7.6),d,15.6,1,3.1,3.6,0x2f3132)
  plate(t,P(8.6,4.6),f,0,1.8,2.2,3.4,2.9,0x8fa6c8)
 }
 for(const [u,w] of [[-4.6,3.6],[0,2.2],[4.4,3.8]])pane(t,o,f,u,w,.4,2.6,0xded9d4,0x6d5a66,4,D)
 if(!t.detail){ // bank and a small white kiosk on the north side, 46-50 s
  const e=[.929,-.369],g=[.369,.929],Q=(s,q)=>[-1183+e[0]*s+g[0]*q,-226.7+e[1]*s+g[1]*q]
  // Violet shop flush with the wall and its grey annexe, as filmed at 372-375 s of the fourth drive.
  box(t,Q(12.4,.12),e,7.4,.3,-.6,3.2,0x8d8c96);box(t,Q(12.4,.2),e,7.6,.5,3.1,4,0x37336b);plate(t,Q(12.4,.45),g,0,7.5,3.12,3.22,.02,0xc2b043)
  plate(t,Q(12.4,.27),g,-.3,1.7,.1,2.6,.04,0xe4e4df);plate(t,Q(12.4,.27),g,-2.5,1.8,.5,2.7,.04,0x433e7c);plate(t,Q(12.4,.27),g,2.3,2.2,.5,2.7,.04,0x433e7c)
  box(t,Q(12.7,1),e,2.6,1.3,-.5,.1,0x8f8c85)
  box(t,Q(5.4,1.7),e,5.8,3.4,-.6,3.4,0x62636d,0x57554f);box(t,Q(5.4,1.7),e,6.2,3.8,3.3,3.5,0x55524f);plate(t,Q(5.4,3.4),g,-1.2,2.1,.7,3,.05,0x3b3772);plate(t,Q(5.4,3.4),g,-1.2,1.7,1.9,2.6,.08,0xd0b641);plate(t,Q(5.4,3.4),g,1.8,1.1,.8,2.6,.05,0xd9d8d3)
  const k=Q(28.7,4.3),y=t.ground(...k),R=(a,b,h)=>[k[0]+e[0]*a+g[0]*b,y+h,k[1]+e[1]*a+g[1]*b];box(t,k,e,4.6,3.4,-.5,2.5,0xc0ab7c)
  for(const q of [-1,1])t.quad(R(-2.6,q*2,2.4),R(2.6,q*2,2.4),R(2.6,0,3.6),R(-2.6,0,3.6),0x6f3038,1,q>0?1:.8);for(const a of [-2.3,2.3])t.tri(R(a,-1.7,2.5),R(a,1.7,2.5),R(a,0,3.5),0xc9c6be,1,.9)
  plate(t,k,g,.4,2.4,.8,2.1,1.75,0x59656b)
 }
 text(t,P(1,7.6),f,0,3.15,.4,'НАПОЇ-ТЮТЮН',0xcfe3a0,.56)
}
export {area,strip,zebra,shell,crossing}
