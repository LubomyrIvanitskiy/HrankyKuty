// Survey drive 0-62 s: from the north-west past the tyre shop and the vehicle
// yard, along the two long 9-storey blocks, the ATB supermarket and the market
// fronts to the junction at the "Chinese wall" block.
// Camera line solved from block corners, good to about 5 m. Estimated: storey
// height 2.75 m, frieze 2.2 m, all market and shed heights, small offsets of
// kiosks. Never seen and continued plainly: courtyard sides of the blocks, rear
// sides of ATB and the market buildings.
import {spruce,thuja,fence,pole,wires,sign,box,tube,shade} from '../props.js?v=sv1'
const {hypot,min,max,sin,cos,PI,round,abs,ceil}=Math
const GLASS=[0x4a5860,0x5b6a72,0x3e4a52,0x69706f]
const PANEL=0xa9a69e,FRIEZE=0x96938b,BRICK=0x7d4f40,OCHRE=0x685844,OLIVE=0x6c6b4b
const PARAPET=[0x989663,0xcfcec9,0x7f7e5b,0xd4d3ce,0x9f9c6c,0x74695c]
const WEIGHT={'.':1.4,w:2.6,n:1.5,R:3.6,O:3.6,S:2.2,G:2.7,L:4.2,H:4.8,T:3.1,C:3.6,c:3.6,B:4.2,V:3.4}
// 9-storey panel block. plans=[[x,z,'cells'],...]: cells left to right from outside
// for the outline edge whose middle is nearest to [x,z].
//   w window  n small window  R/O brick-red or ochre column  S stair strip
//   G projecting balcony  L loggia  H double balcony  T round shaft
//   B brick stair bay above the roof  V brick bay with white louvres
//   C corner balcony on every floor, c only on the five upper floors
function slab(p,{ground,quad,tri,fill,detail},{floors:n=9,plans,storey:S=2.75,wall=PANEL,frieze=FRIEZE}){
 const ys=p.map(q=>ground(...q)),y=max(...ys),low=min(...ys)-y-1,base=1.2,top=base+n*S,eave=top+2.2
 if(!detail)fill(p,(a,b,c)=>tri([a[0],y+eave-.5,a[1]],[b[0],y+eave-.5,b[1]],[c[0],y+eave-.5,c[1]],0x74726c,2))
 p.forEach(([x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length],l=hypot(X-x,Z-z);if(l<.05)return
  const dx=(X-x)/l,dz=(Z-z)/l,lit=.84+.1*abs(dx)+.05*dz
  const at=(u,h,d)=>[x+dx*(l-u)-dz*d,y+h,z+dz*(l-u)+dx*d]
  const face=(a,b,h,H,d,c,k=1)=>quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),c,1,k*lit)
  const bx=(a,b,h,H,d,c,cap=3)=>{face(a,b,h,H,d,c);for(const u of [a,b])quad(at(u,h,0),at(u,H,0),at(u,H,d),at(u,h,d),c,1,.72*lit)
   if(cap&1)quad(at(a,H,0),at(b,H,0),at(b,H,d),at(a,H,d),c,1,lit);if(cap&2)quad(at(a,h,0),at(b,h,0),at(b,h,d),at(a,h,d),c,1,.55*lit)}
  if(!detail){face(0,l,low,top,0,wall);face(0,l,low,base,.05,0x77584a);face(-.1,l+.1,top,eave,.12,frieze);face(-.14,l+.14,eave-.18,eave,.2,0x77756f)}
  let plan='',best=9
  for(const [a,b,s] of plans){const d=hypot(a-(x+X)/2,b-(z+Z)/2);if(d<best){best=d;plan=s}}
  if(!plan)plan=l>6?'w.Gw'.repeat(max(1,round(l/14))):l>3?'w':''
  const cells=[...plan],unit=l/cells.reduce((s,c)=>s+WEIGHT[c],0);let u=0
  cells.forEach((c,j)=>{
   const a=u,w=WEIGHT[c]*unit,b=u+=w,m=(a+b)/2
   if(c==='.')return
   if(c==='B'||c==='V'){
    const A=a+.15,B=b-.15
    if(!detail){bx(A,B,low,eave+1.6,.7,0x743c31,1);if(c==='V')for(const s of [-1,1])face(m+s*.62-.3,m+s*.62+.3,base+2*S,eave-1,.73,0xb9b2a6);return}
    for(let k=c==='V'?2:1;k<n;k++){const h=base+k*S
     if(c==='V')for(let q=-1;q<2;q+=2)for(let e=0;e<3;e++)face(m+q*.62-.2+e*.17,m+q*.62-.14+e*.17,h+.3,h+2.3,.76,0x6a4038)
     else for(const q of [-.8,.8]){face(m+q-.3,m+q+.3,h+.9,h+2,.73,0xdcd9d1);face(m+q-.23,m+q+.23,h+.97,h+1.93,.75,GLASS[k%4])}}
    return
   }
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
    const win=(A,B,lo=.85,hi=2.2,d=.06)=>{
     if(!detail){face(A,B,h+lo,h+hi,d,0x555d61);return}
     face(A,B,h+lo,h+hi,d+.01,r%6?0xe6e5e0:0x85705a);const q=B-A>1?2:1,s=(B-A)/q
     for(let t=0;t<q;t++)face(A+t*s+.06,A+(t+1)*s-.06,h+lo+.07,h+hi-.07,d+.025,g)
    }
    if(c==='w'||c==='n'){
     // Flats insulated from outside by their owners show as pale patches.
     if(!detail&&wall===PANEL&&(j*5+(k/2|0)*3+round(abs(z)))%7===0)face(a,b,h,h+S,.03,0xc9c8c3)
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
  const P=(k,s,H)=>{const x=a+(e-a)*k/n+nx*s,z=b+(f-b)*k/n+nz*s;return [x,t.ground(x,z)+H,z]}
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
 for(let s=.5;s<l;s+=1.05){const x=a[0]+d[0]*s,z=a[1]+d[1]*s;strip(t,[[x+d[1]*len/2,z-d[0]*len/2],[x-d[1]*len/2,z+d[0]*len/2]],.5,.2,0xd2d1ca)}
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
const prop=(x,z,draw)=>({at:[x,z],draw})
// Verge line on the right of the lane from the yard to the ATB entrance.
const walk=[[-1188.3,-25.5],[-1177.5,-40],[-1161.7,-64.4],[-1156.2,-78.4],[-1154.8,-86]]
const walk2=[[-1155.4,-100],[-1157.3,-118.1],[-1160.2,-131.5]]
const walk3=[[-1163,-146],[-1173.9,-175.8]]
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
   [-1128.3,-162.7,'LwRwGL'],[-1136.3,-184.4,'LGwRC'],[-1133,-198.2,'Cw.']]})},
  // Lower end block beside it, 23-31 s. Six storeys by comparison.
  {at:[-1093,-84],draw:(p,t)=>slab(p,t,{floors:6,plans:[[-1107.7,-85,'wLLw'],[-1094,-76.6,'GwLwGwLwG']]})},
  // Corner block that continues the long wall to the east, 33-52 s. The wall
  // itself is a separate landmark and starts at (-1199,-242).
  {at:[-1186,-236],outline:[[-1191.8,-250.3],[-1199.3,-241.8],[-1183,-226.7],[-1146,-241.4],[-1150.4,-252.2],[-1180.2,-240.2]],
   draw:(p,t)=>slab(p,t,{wall:0xb3b1aa,frieze:0xa5a39c,storey:2.8,plans:[[-1164.5,-234,'CwBwwwwwV'],[-1191.1,-234.2,'Vwwwww'],[-1148.2,-246.8,'wwC'],[-1165.3,-246.2,'w.GSw.Gw']]})},
  // ATB supermarket: graphite box with a sign over a canopy on posts, 31-37 s.
  {at:[-1181,-85],outline:[[-1167.5,-89.5],[-1177.4,-105],[-1186.2,-99.2],[-1179,-87.9],[-1204.5,-72],[-1203.7,-70.5],[-1220,-60],[-1218,-56.9],[-1211.2,-61.6],[-1209.2,-58.5]],draw:atb},
  // Two-storey market house with a green gable roof and its white annexe, 43-46 s.
  {at:[-1189,-156],outline:[[-1188.8,-147.6],[-1189.4,-164.7],[-1211.6,-163.5],[-1211.2,-155.3],[-1204.1,-155.7],[-1203.7,-146.8]],draw:green},
  {at:[-1187,-144],outline:[[-1183.4,-141.8],[-1183.8,-147.6],[-1195.3,-147.2],[-1194.5,-137.1],[-1188.6,-137.5],[-1189,-141.4]],draw(p,t){shell(p,t,{h:3.2,wall:0xd9d9d6,roof:0x3c5147})}},
  // Blue sweets shop and white grocery behind one front, 56-58 s.
  {at:[-1219,-182],draw:grocery},
  // Fruit stalls under lean-to roofs, 58-60 s.
  {at:[-1235,-186],draw:stalls},
  {at:[-1247,-192],draw(p,t){const y=shell(p,t,{h:3.1,wall:0xd8d8d4,roof:0x6c7072}),o=[-1242.6,-200.4],f=[.44,-.9]
   if(!t.detail)plate(t,o,f,0,6.2,3.1,3.9,.1,0xe3e2dd,1,y);else for(const u of [-2,0,2])pane(t,o,f,u,1.6,.8,2.5,0xf0efea,0x56646b,2,.06,y);if(!t.detail)plate(t,o,f,0,1.5,3.5,4.2,.16,0xb53a33,1,y)}},
  {at:[-1261,-187],draw(p,t){shell(p,t,{h:2.9,wall:0x5a5b58,roof:0x3f4141})}},
  // Telephone exchange behind the stalls: beige piers and a rusty tin parapet, 54-62 s.
  {at:[-1294,-189],draw:exchange},
  // Dark workshops behind the vehicle yard, 26-30 s.
  {at:[-1236.4,-37],draw(p,t){shell(p,t,{h:3.4,wall:0x3f4442,roof:0x303433,base:0x3a3d3b})}},
  {at:[-1208,-51],draw(p,t){shell(p,t,{h:3.6,wall:0x45494a,roof:0x313536})}},
  {at:[-1219.5,-41],draw(p,t){shell(p,t,{h:3.2,wall:0x3d4243,roof:0x313536})}}
 ],
 hide:[[-1193,-242.5],[-1206,-68],[-1200,-158],[-1192,-142]],
 props:[
  // Country half: poles and wires on the left, spruces and dry reeds on the right, 0-16 s.
  prop(-1286,65,t=>{left.forEach(o=>pole(t,o,{h:8.5,arm:[-.6,-.8]}));wires(t,left,{h:8.2,count:2,gap:.45})}),
  prop(-1310,68,t=>{
   for(const [x,z,h] of [[-1327,80.5,11],[-1331.5,84,12],[-1335.5,86.5,12],[-1313.5,69.5,11],[-1306,64.5,6.5],[-1278.5,42.5,5.5],[-1272,38,6.5],[-1264,32,6]])spruce(t,[x,z],h,h*.26)
   for(const [x,z,h] of [[-1297,57.5,7.5],[-1292.5,54,6.5],[-1291,52.5,6],[-1255,25.5,5],[-1318,71,5]])shrub(t,[x,z],h,8)
   for(const [x,z,h] of [[-1310,93,4],[-1305,88,3.5],[-1300,84,3.6],[-1293,79,3],[-1270,61,3.6],[-1262,55,3.2],[-1244,42,3.4],[-1238,37.5,3.8],[-1233,33,3.5]])shrub(t,[x,z],h,9)
   sandbin(t,[-1307.5,67.5],[.8,-.6])
  }),
  prop(-1290,50,t=>{
   for(let i=0;i<560;i++){if(t.detail===(i%6===0))continue;const s=i/560*108,d=6.3+((i*7.31)%1*7+i%5)*.9,x=-1340+.795*s-.606*d,z=97+-.606*s-.795*d,y=t.ground(x,z),h=.8+.8*((i*.618)%1),a=i*2.4
    t.tri([x-.13*cos(a),y-.05,z-.13*sin(a)],[x+.13*cos(a),y-.05,z+.13*sin(a)],[x+.25*sin(a),y+h,z+.2],[0xa8946a,0x94835d,0xb09d74,0x857550][i%4],1,.9)}}),
  prop(-1231,5,tyres),
  prop(-1203,-20,yard),
  // Path, kerb and the wire fence on concrete posts up to the ATB entrance, 28-37 s.
  prop(-1170,-55,t=>{
   if(!t.detail)for(const w of [walk,walk2,walk3])strip(t,w,1.9,.14,0x85837d,0xa09d95)
   fence(t,[[-1194,-27],[-1182,-45],[-1167,-68],[-1162,-80]],{type:'mesh',h:1.7,color:0x868a87,post:3,postColor:0xa19d92})
   shrub(t,[-1189.5,-33],7.5,16,0x4a4034);shrub(t,[-1171,-58],4.5,8);shrub(t,[-1164,-71],3.5,10);shrub(t,[-1163,-75],3,9)
   pole(t,[-1186,-35.5],{h:7.5,arm:[.8,.6],color:0x77797a});pole(t,[-1162.2,-69],{h:7.5,arm:[.9,.4],color:0x8d8c87})
   pole(t,[-1163.5,-79.5],{h:9,color:0x8e8f8c})
  }),
  prop(-1161,-83,pylon),
  // Planted island with columnar thujas beside the ATB car park, 37-44 s.
  prop(-1162,-120,t=>{
   for(const [x,z,h] of [[-1160,-106,3],[-1161.5,-113,3.6],[-1163.5,-121,3.4],[-1165,-125,3.8],[-1166.5,-129.5,4.2]])thuja(t,[x,z],h,.6,0x26382d)
   if(!t.detail)strip(t,[[-1160.5,-103],[-1163,-117],[-1167,-131]],3,.1,0x4d463a,0x8a877f)
   crossing(t,[-1158,-89],[.3,1]);crossing(t,[-1158.3,-101.5],[.3,1]);sign(t,[-1159.3,-103.5],[.3,1],{color:0x24508f,h:2.8,size:.7})
   crossing(t,[-1142.7,-104],[.1,1]);crossing(t,[-1164.5,-134],[.35,1])
   zebra(t,[-1158.5,-87],[-1158.5,-99]);zebra(t,[-1154.5,-109.5],[-1146.5,-108]);zebra(t,[-1164.3,-132.5],[-1166.3,-139.5])
   pole(t,[-1160.8,-109.5],{h:9,arm:[1,-.1],color:0x8b8d8c})
  }),
  prop(-1162,-79,t=>sign(t,[-1172.5,-52],[.3,1],{color:0x24508f,h:2.9,size:.75})),
  prop(-1175,-147,tile),
  prop(-1180,-160,t=>{ // dark open pavilion beside it, 46-47 s
   if(t.detail)return
   const o=[-1180,-160],d=[-.35,-.94];box(t,o,d,6.5,4.2,2.75,2.95,0x35332f);box(t,[-1182,-159.2],d,6,.15,0,2.75,0x4d4a44)
   for(const s of [-2.8,2.8])for(const q of [-1.8,1.8])box(t,[o[0]+d[0]*s-d[1]*q,o[1]+d[1]*s+d[0]*q],d,.12,.12,0,2.75,0x3b3a37)
   for(const s of [-3,0,3])box(t,[-1174.6+d[0]*s,-162+d[1]*s],d,1.5,.8,0,.5,0x55483a)
   pole(t,[-1172.5,-153],{h:7,arm:[.9,-.3],color:0x6f7070})
  }),
  prop(-1196,-172,pink),
  prop(-1231,-195,gate),
  prop(-1270,-209,t=>{
   for(const [x,z,h] of [[-1270,-208,13],[-1277,-211,14],[-1284,-213,14],[-1290,-216,12],[-1266,-222,12]])spruce(t,[x,z],h,h*.22,0x28392d)
   for(const o of [[-1214,-195.5],[-1229,-201],[-1222,-198.5]])shrub(t,o,7.5,9,0x6a6258)
   // Worn grey concrete seats at the kerb.
   box(t,[-1209,-201.5],[.85,.5],2.2,.9,0,.8,0x55554f)
   crossing(t,[-1196.5,-193.5],[.9,.4]);zebra(t,[-1194,-198.5],[-1187,-208.5])
   if(!t.detail)strip(t,[[-1207,-199.5],[-1228,-211],[-1258,-229]],2,.13,0x8a8882,0xa4a199)
  }),
  // Shrubs between the road and the two blocks, 24-45 s.
  prop(-1150,-40,t=>{for(const [x,z,h] of [[-1196,8,3.5],[-1190,3,4],[-1184,-2,3.6],[-1178,-8,4.4],[-1172,-14,4],[-1167,-20,4.2],[-1162,-27,4.6],[-1157,-34,4],[-1153,-41,4.5],[-1149,-49,4.3],[-1146,-57,4]])shrub(t,[x,z],h,9)}),
  prop(-1138,-130,t=>{for(const [x,z,h] of [[-1139,-84,4.5],[-1138,-91,4.8],[-1138.5,-98,4.5],[-1139,-106,5],[-1139.5,-115,4.6],[-1141,-124,5.2],[-1143,-133,4.8],[-1145.5,-142,5],[-1148,-151,4.6],[-1151,-160,4.6]])shrub(t,[x,z],h,10)
   sandbin(t,[-1142,-82],[0,1])}),
  prop(-1190,-230,wallShops)
 ],
 trees:[[-1166.5,-62.5,10,2.6],[-1188,-216,7,2.6]]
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
  for(let i=1;i<K.length;i++){const [a,b]=K[i-1],[e,h]=K[i],l=hypot(e-a,h-b);for(let s=.5;s<l;s++){if(i===1)continue;box(t,[a+(e-a)*s/l,b+(h-b)*s/l],[e-a,h-b],1,.25,-.1,.22,n++%2?0xb5392f:0xe4e2dc)}}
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
function atb(p,t){
 const y=shell(p,t,{h:5,wall:0x3a3c3f,roof:0x2b2d30,base:0x55575a,rim:.5,out:.15}),f=unit([.55,.84]),o=[-1178,-82.6]
 // The front with the sign faces the lane, 31-37 s.
 if(!t.detail){
  for(const u of [-7,-2.5,2,6.5])plate(t,o,f,u,.35,0,3.4,.9,0x2b2d30,1,y)
  plate(t,o,f,0,19,3.3,5.7,1.2,0x2e3033,1,y);plate(t,o,f,-6.3,3.6,3.7,5.3,1.28,0xeceae5,1,y)
 }
 for(const u of [-4.8,-.2,4.4])pane(t,o,f,u,3.6,.4,2.9,0x5d6063,0x66757c,4,.1,y)
 text(t,o,f,-6.3,4.0,1,'АТБ',0xb02a35,1.34,y);text(t,o,f,1.5,4.05,.9,'МАРКЕТ',0xe7e5e0,1.28,y)
 // South end towards the car park: plain glazing, mostly hidden in the footage.
 const e=[-1172.4,-97.2],g=unit([.84,-.54]);pane(t,e,g,0,9,.4,2.9,0x5d6063,0x66757c,6,.08,y)
}
function pylon(t){
 const o=[-1161.3,-83.5],f=unit([.45,.9]),d=[.9,-.45]
 if(!t.detail){box(t,o,d,1.1,.35,0,3.1,0xdddcd7);box(t,o,d,2.1,.4,3.1,3.5,0x37393c);box(t,o,d,1.8,.42,3.6,4.2,0xdddcd7);box(t,o,d,2.7,.5,4.5,6.4,0xe9e8e3);box(t,o,d,.5,.3,4.2,4.5,0x37393c);box(t,o,d,2.72,.54,4.5,5.15,0x303236);return}
 for(const g of [f,[-f[0],-f[1]]]){text(t,o,g,0,5.33,.72,'АТБ',0xb02a35,.3);text(t,o,g,0,4.65,.36,'МАРКЕТ',0xe9e8e3,.3);plate(t,o,g,0,1.3,3.7,4.1,.24,0xc04438)}
}
function green(p,t){
 const y=shell(p,t,{h:5.4,wall:0x56645b,roof:0x3b5044,rim:.3,out:.5}),f=[1,.03],o=[-1189,-156],n=[0,1],q=[-1196,-147.1]
 if(!t.detail){
  // Gable over the road half, white pediment, dark green lower floor.
  const R=(x,z,h)=>[x,y+h,z]
  t.quad(R(-1188,-165.3,5.4),R(-1204.5,-164.5,5.4),R(-1204.5,-156,8),R(-1188,-156,8),0x3b5044,1,.85)
  t.quad(R(-1188,-146.6,5.4),R(-1204.5,-146,5.4),R(-1204.5,-156,8),R(-1188,-156,8),0x3b5044,1,1)
  t.tri(R(-1188.6,-165,5.4),R(-1188.6,-147,5.4),R(-1188.6,-156,7.9),0xdcdbd6,1,.95);t.tri(R(-1204.4,-165,5.4),R(-1204.4,-147,5.4),R(-1204.4,-156,7.9),0xdcdbd6,1,.8)
  plate(t,o,f,0,16.8,0,2.9,.06,0x46554c,1,y);plate(t,q,n,0,14.6,0,2.9,.08,0x46554c,1,y)
  plate(t,o,f,0,16,2.9,3.1,1,0x39443e,1,y)
 }
 for(const u of [-6,-2,2,6]){pane(t,o,f,u,1.7,3.5,4.8,0xefeee9,0x59676e,2,.06,y);pane(t,o,f,u,2.2,.5,2.4,0xdad9d2,0x56646b,2,.1,y)}
 for(const u of [-5,0,5])pane(t,q,n,u,1.6,3.5,4.8,0xefeee9,0x59676e,2,.06,y)
}
// Flower kiosk: pale walls with a purple banner under a hipped orange tile roof, 42-46 s.
function tile(t){
 const o=[-1172,-146],d=unit([-.3,-.95]),f=[.95,-.3],n=[.3,.95]
 if(!t.detail){
  box(t,o,d,6,5,-.4,3,0xcfc9bd)
  const y=t.ground(...o),P=(a,b,h)=>[o[0]+d[0]*a+f[0]*b,y+h,o[1]+d[1]*a+f[1]*b],c=[[-3.6,-3.1],[3.6,-3.1],[3.6,3.1],[-3.6,3.1]]
  c.forEach((a,i)=>{const b=c[(i+1)%4];t.tri(P(...a,2.95),P(...b,2.95),P(0,0,5.2),0xa9593d,1,.82+.06*i)})
  t.quad(...c.map(a=>P(...a,2.92)),0x7c6a58,1,.6)
  for(const g of [f,n])plate(t,o,g,0,4.7,.75,2.6,g===f?2.57:3.07,0x9c6d8f)
 }else for(const [g,e] of [[f,2.6],[n,3.1]])for(let i=0;i<5;i++){
  plate(t,o,g,-1.8+i*.9,.55,1.2+(i%2)*.35,1.7+(i%2)*.35,e,[0xe3cfdd,0xc79fbd,0xefe4ea][i%3]);plate(t,o,g,-1.8+i*.9,.2,1.37+(i%2)*.35,1.53+(i%2)*.35,e+.02,0x4a2c46)}
}
function grocery(p,t){
 const y=shell(p,t,{h:4.3,wall:0xd6d8da,roof:0x44474c,base:0x77766f}),s=[-1216.2,-189.2],f=unit([.44,-.9]),o=[-1214.4,-180],g=unit([.91,.41])
 // Street end: blue mural on the left, pale wall with faded lettering on the right.
 if(!t.detail){plate(t,s,f,-3.2,4.3,0,3.5,.08,0x23718a,1,y);plate(t,s,f,-4.5,.9,1.1,2,.1,0xe0d9a8,1,y)}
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
 const o=[-1197,-170.5],f=unit([.5,-.87]),d=[.87,.5]
 if(!t.detail){
  box(t,o,d,9,4.6,-.4,3.4,0xa58a80,0x3d3f41);plate(t,o,f,-2.4,3.6,1.5,2.8,2.35,0x3a3f42)
  plate(t,o,f,-2.4,3.8,2.9,3.6,2.9,0x7b6a93);plate(t,o,f,-3.4,1.3,.3,1.4,2.36,0x34569a);plate(t,o,f,-1.7,1.7,.3,1.4,2.36,0x8f2f2b);plate(t,o,f,1.7,1.5,0,2.3,2.36,0x37302d)
  plate(t,o,f,-1.5,6,3.9,6.4,.6,0xd9dfd8);plate(t,o,f,-1.5,6,3.9,6.4,.5,0x77797a);plate(t,o,f,-.2,2.6,3.9,4.5,.63,0x8b7fb2)
  for(const u of [-4,1])plate(t,o,f,u,.14,3.3,3.95,.55,0x606263)
  strip(t,[[-1190,-184],[-1196,-188.5]],1,.45,0x8c897e,0x9b978b)
 }else text(t,o,f,-2.2,5.3,.34,'ІНТЕРНЕТ',0x5d6568,.64)
 spruce(t,[-1201,-178.5],6.5,1.5,0x2e4536)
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
  // Brown-red roofed shop porch further along.
  const q=P(33,2.7),y=t.ground(...q),R=(s,e,h)=>{const a=P(s,e);return [a[0],y+h,a[1]]}
  box(t,q,d,15,4.4,-.4,3,0xb7ab94);t.quad(R(24.6,6.4,2.9),R(41.4,6.4,2.9),R(39,1,4.6),R(27,1,4.6),0x6b3b32);t.tri(R(24.6,6.4,2.9),R(27,1,4.6),R(24.6,.6,2.9),0x6b3b32,1,.8);t.tri(R(41.4,6.4,2.9),R(39,1,4.6),R(41.4,.6,2.9),0x6b3b32,1,.8)
 }
 for(const [u,w] of [[-4.6,3.6],[0,2.2],[4.4,3.8]])pane(t,o,f,u,w,.4,2.6,0xded9d4,0x6d5a66,4,D)
 text(t,P(1,7.6),f,0,3.15,.4,'НАПОЇ-ТЮТЮН',0xcfe3a0,.56)
 const q=P(33,2.7);for(const u of [-5.5,-2,2,5.5])pane(t,q,f,u,1.8,.7,2.3,0xe6e3da,0x7c6d58,2,2.26)
}
