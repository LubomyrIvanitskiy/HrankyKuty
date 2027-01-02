// Sixth drive (39534), seconds 108-175: the concrete slab road behind the garages from (-1073,269) west past the
// great church to (-1449,242) and then south-east to (-1383,140). Nothing stands along it but meadow, scrub, a fenced lot
// with piles and sheds (123-130), great old trees (133-140), the church drive and orchard (153-159), the grey chapel in
// its belt of spruces (155-161) and the spruce alley (169-175).
// The car's points are good to some metres. The pole at 122, the two great trees at 133-140, the church drive at 155 and
// the chapel were matched to their frames; sizes, tree positions and the depth of the lot are estimates. The church
// itself is a landmark of churches.js. The garages on the north side at 108-112 belong to section s26, the road south of
// (-1352,109) to s01. Sides never filmed (rear of the chapel, of the sheds) are plain.
import {own,box,tube,tree as fullTree,birch as fullBirch,spruce as fullSpruce,pole,wires,verge,shade} from '../props.js?v=sv22'
import {rnd,lay,blot,puddle,way} from './s07.js?v=sv22'
const {max,min,hypot,cos,sin,PI,abs,round}=Math
// Fine twigs only on plants that stand close to the car; the others are drawn once, in the far pass.
const off=([x,z])=>{let m=1e9;for(const P of [A,B])for(let i=1;i<P.length;i++){const a=P[i-1],u=P[i][0]-a[0],v=P[i][1]-a[1],k=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));m=min(m,hypot(x-a[0]-u*k,z-a[1]-v*k))}return m}
const tree=(t,o,q)=>{const d=off(o);if(d>14&&q.h<10)slim(t,o,q);else if(!t.detail||d<7.6&&q.h>6.4)fullTree(t,o,q)}
const birch=(t,o,h,r)=>{if(!t.detail||off(o)<12)fullBirch(t,o,h,r)}
const spruce=(t,o,h,r,c,l)=>{if(!t.detail||off(o)<9&&h>11)fullSpruce(t,o,h,r,c,l)}
// Leafless tree for the background: trunk, curved limbs and one size of twigs, a quarter of the shared one.
function slim(t,o,{h,r,form,bark=0x4b4640,twigs=0x564f49}){
 if(t.detail||!(t=own(t,'tree',o,{species:'',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),up=form==='upright',n=12
 tube(t,[x,y-.1,z],[x+.2*sin(x),y+h*.62,z+.2*cos(z)],h*.018,bark,5,h*.006)
 const blade=(a,b,w,c,k)=>{const e=rnd(b[0],b[2])*PI,u=w*cos(e),v=w*sin(e);t.tri([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],b,c,1,k)}
 for(let i=0;i<n;i++){
  const k=i/(n-1),a=i*2.4+x,f=h*(.24+.36*k),R=r*(1-.75*k*k)*(.8+.3*rnd(i,x)),H=h*((up?.62:.5)+(up?.36:.46)*k)*(.95+.1*rnd(i,z)),c=cos(a),s=sin(a)
  const P=q=>[x+c*R*q,y+f+(H-f)*(up?q:q**.8),z+s*R*q],m=P(.5);blade(P(0),m,h*.007,bark,.9);blade(P(.35),P(1),h*.006,bark,.95)
  for(let j=0;j<8;j++){const g=P(.35+.08*j),L=r*(.5-.03*j)*(.7+.5*rnd(j,a)),e=a+(j%2?1:-1)*(.5+.5*rnd(a,j));blade(g,[g[0]+L*cos(e),min(y+h,g[1]+L*(.35+.7*rnd(j,i))),g[2]+L*sin(e)],.022,twigs,.8+.35*rnd(i,j))}
 }
}
// Light leafless bush: a fan of stems with side shoots, a third of the shared one.
function shrub(t,[x,z],h=1.5,r=h*.7,color=0x564d45){
 if(t.detail||!(t=own(t,'tree',[x,z],{species:'bush',height:h,width:2*r})))return
 const y=t.ground(x,z),n=min(38,18+round(h*7))
 for(let i=0;i<n;i++){const a=i*2.4+x,d=r*(.25+.75*rnd(i,x)),H=h*(.55+.5*rnd(i,z))*(1-.3*(d/r)**2),k=i%3?0:.4,w=.014+.004*h,u=x+d*k*cos(a),v=z+d*k*sin(a),e=a+1.6*(rnd(i,7)-.5)
  t.tri([u-w*sin(a*1.7),y-.05+H*k,v+w*cos(a*1.7)],[u+w*sin(a*1.7),y-.05+H*k,v-w*cos(a*1.7)],[u+d*(1-k)*cos(e),y+H,v+d*(1-k)*sin(e)],color,1,.72+.45*rnd(i,5))}
}
// Corners cut twice, so that wide strips do not fold.
const soft=(p,n=2)=>{for(;n--;)p=[p[0],...p.slice(1).flatMap((q,i)=>{const a=p[i];return [[a[0]*.75+q[0]*.25,a[1]*.75+q[1]*.25],[a[0]*.25+q[0]*.75,a[1]*.25+q[1]*.75]]}),p.at(-1)];return p}
const long=p=>p.slice(1).reduce((e,q,i)=>e+hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
const ROAD=[[-1049,258.6],[-1072.9,269.4],[-1103.9,280.3],[-1155.2,290],[-1189.4,295.6],[-1218.8,300.4],[-1249.4,303.1],[-1294.3,302.7],[-1324.1,299.3],[-1386.7,270.4],[-1449.3,241.5]]
const DOWN=[[-1446.5,238],[-1410,172.1],[-1383.3,140],[-1370,127.5]],DRIVE=[[-1392.1,268.3],[-1420,286.3],[-1447.7,304.3],[-1450.9,310.5],[-1451.3,317.9],[-1445.8,334]]
// Metres along, then metres to the right of the car: north on the road, south-west on the way down.
const A=soft(ROAD),B=soft(DOWN),R=way(A),D=way(B),G=way(soft(DRIVE)),LA=long(A),LB=long(B)
// Distance along the road of a place at x.
const S=x=>{let e=0;for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(x>=b[0])return e+l*(x-a[0])/(b[0]-a[0]);e+=l}return e}
const at=(x,d)=>R(S(x),d)
const straw=0x857c5c,pale=0x91865f,turf=0x6b6e48,litter=0x665b49,green=0x62703f
// ---------- ground ----------
// Two lanes of slabs of different age with a grassy seam, cross joints and a broken edge, 108-145 s.
function slabs(t,f,a,b,{left=0x868681,right=0x797770,h=.19}={}){
 lay(t,f,a,b,-3,-.04,h,left,{tag:1,step:3,vary:.07,n:1,rag:[.12,0]})
 lay(t,f,a,b,.04,3.1,h,right,{tag:1,step:3,vary:.1,n:1,rag:[0,.18]})
 lay(t,f,a,b,-.05,.05,h+.005,0x5d5b50,{tag:1,step:4,n:1,vary:.2})
 if(t.detail)for(let s=a+2;s<b;s+=6)for(const [l,r,e] of [[-2.95,-.1,0],[.1,3,2.3]]){const q=(m,o)=>{const p=f(min(b,max(a,s+e+m)),o);return [p[0],t.ground(...p)+h+.015,p[1]]};t.quad(q(-.035,l),q(.035,l),q(.035+.1*(rnd(s,l)-.5),r),q(-.035+.1*(rnd(s,l)-.5),r),0x4f4d45,1)}
}
// Band of meadow w metres wide beside the road.
const meadow=(t,f,a,b,l,r,c,alt,h=.07)=>lay(t,f,a,b,l,r,h,c,{alt,mix:.4,step:5,n:max(1,round(abs(r-l)/6)),vary:.2,rag:[.3,.3]})
// Dead grass and reeds: bent blades in bunches, half of them in each pass. d grows from d0 outwards.
function reeds(t,f,a,b,d0,d1,n,{h=1.1,pal=[0x8d8260,0x7c7152,0x998d68,0x6c6349],gaps=()=>false,near=1}={}){
 for(let i=0;i<n;i++){
  if(t.detail!==(i%2===1))continue
  const q=rnd(i,a+d0),s=a+(b-a)*rnd(i*1.3,d1+a),d=d0+(d1-d0)*q**(1+near*.5),[x,z]=f(s,d)
  if(gaps(x,z,s,d)||sin(s*.21+d0)+.7*sin(s*.53+d*.4)<-1.15)continue
  const y=t.ground(x,z),H=h*(.55+.75*rnd(i,3)),c=pal[i%4],w=t.detail?.018:.04
  for(let k=0;k<2;k++){const e=i*2.4+k*2.1,u=.14*cos(e*1.7),v=.14*sin(e*1.3),m=H*(.8+.25*sin(i+k))
   t.tri([x+u-w*cos(e),y-.03,z+v-w*sin(e)],[x+u+w*cos(e),y-.03,z+v+w*sin(e)],[x+u+m*.38*sin(e),y+m,z+v+m*.3*cos(e)],c,1,.8+.3*rnd(i,k))}
 }
}
// Limewash round the foot of a trunk, as on the trees by the church drive, 155-159 s.
const washed=(t,o,h,r,form)=>{tree(t,o,{h,r,form,bark:0x5c5548,twigs:0x5f574c});if(!t.detail&&!t.thing?.('tree',o,{species:'',height:h,width:2*r})){const y=t.ground(...o);tube(t,[o[0],y-.05,o[1]],[o[0],y+1.25,o[1]],h*.0205+.035,0xd9d7cf,8,h*.0185+.03)}}
// Several stems from one root, 133-139 s and 154-156 s.
const cluster=(t,o,n,h,r,o2={})=>{for(let i=0;i<n;i++){const a=i*2.4+o[0],k=i?.9:0;tree(t,[round((o[0]+k*cos(a))*10)/10,round((o[1]+k*sin(a))*10)/10],{h:h*(1-.09*i),r:r*(1-.06*i),form:'upright',mistletoe:false,...o2})}}
// Thicket along an offset line.
const scrub=(t,f,a,b,d,step,h,{w=2.5,c=0x564b41}={})=>{for(let s=a,i=0;s<b;s+=step*(.7+.6*rnd(i,d)),i++){const H=h*(.65+.6*rnd(i,s)),p=f(s,d+(d>0?1:-1)*w*rnd(s,i));shrub(t,p.map(v=>round(v*10)/10),H,H*.65,i%3?c:shade(c,1.15))}}
// Wooden pole with a cross-arm and insulators, 118-124 s.
function timber(t,o,dir,h=9){
 if(!(t=own(t,'thing',o,{species:'pole',height:h}))||t.detail)return
 const y=t.ground(...o),l=hypot(...dir),[u,v]=[dir[0]/l,dir[1]/l]
 tube(t,[o[0],y-.3,o[1]],[o[0],y+h,o[1]],.15,0x4a443d,7,.1)
 for(const [e,k] of [[.85,h-.75],[.45,h-.3]]){box({...t,ground:()=>y},o,[-v,u],e*2,.09,k,k+.1,0x433e39);for(const s of [-e+.06,e-.06])box({...t,ground:()=>y},[o[0]-v*s,o[1]+u*s],dir,.09,.09,k+.1,k+.3,0xb9bab4)}
}
// Thin dark post of the lot and of the old plots, 118-130 s.
function post(t,o,h){if(!(t=own(t,'thing',o,{species:'pole',height:h}))||t.detail)return;const y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[o[0],y+h,o[1]],.05,0x4b4a46,4)}
// Heap of gravel or sand with an uneven foot, 127 s.
function heap(t,[x,z],r,h,c){
 if(!(t=own(t,'thing',[x,z],{species:'heap',height:h,width:2*r}))||t.detail)return
 const y=t.ground(x,z),K=[[1,-.1],[.72,.3],[.38,.74],[.1,1]],p=(j,i)=>{i%=12;const a=i*PI/6,w=r*K[j][0]*(.85+.3*rnd(i+x,j)),H=h*K[j][1]*(.93+.14*rnd(i,z+j));return [x+w*cos(a)+.3*K[j][1],y+H,z+w*sin(a)]}
 for(let j=0;j<3;j++)for(let i=0;i<12;i++)t.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,2.25,.78+.28*rnd(i*3+j,x))
 for(let i=0;i<12;i++)t.tri(p(3,i),p(3,i+1),[x+.3,y+h*1.03,z],c,2.25,1)
}
// Plank or tin shed with a slanted roof.
function shed(t,o,dir,w,d,h,wall,roof){
 if(!(t=own(t,'thing',o,{species:'shed',height:h,width:w})))return
 const l=hypot(...dir),u=dir[0]/l,v=dir[1]/l,y=t.ground(...o),P=(a,b,k)=>[o[0]+u*a-v*b,y+k,o[1]+v*a+u*b]
 if(!t.detail){
  box({...t,ground:()=>y},o,dir,w,d,-.4,h-.35,wall)
  const a=w/2+.25,b=d/2+.3;t.quad(P(-a,-b,h),P(a,-b,h),P(a,b,h-.35),P(-a,b,h-.35),roof,1,1)
  for(const [p,q,k,m] of [[[-a,-b],[a,-b],h,h],[[a,-b],[a,b],h,h-.35],[[a,b],[-a,b],h-.35,h-.35],[[-a,b],[-a,-b],h-.35,h]])t.quad(P(...p,k-.45),P(...q,m-.45),P(...q,m),P(...p,k),shade(roof,.75),1,.9)
 }else for(let s=-w/2+.4;s<w/2;s+=.4)for(const e of [-1,1])t.quad(P(s,e*(d/2+.015),0),P(s+.03,e*(d/2+.015),0),P(s+.03,e*(d/2+.015),h-.5),P(s,e*(d/2+.015),h-.5),shade(wall,.7),1)
}
// Half-buried painted tyre of the flower beds, 157-159 s.
function tyre(t,[x,z],c){
 if(!(t=own(t,'thing',[x,z],{species:'tyre',height:.35}))||t.detail)return
 const y=t.ground(x,z),p=(i,r,h)=>[x+r*cos(i*PI/6),y+h,z+r*sin(i*PI/6)]
 for(let i=0;i<12;i++){t.quad(p(i,.5,-.05),p(i+1,.5,-.05),p(i+1,.48,.28),p(i,.48,.28),0x35373a,1,.9);t.quad(p(i,.48,.28),p(i+1,.48,.28),p(i+1,.3,.3),p(i,.3,.3),c,1,1);t.tri(p(i,.3,.24),p(i+1,.3,.24),[x,y+.24,z],0x4d4031,1)}
}
// ---------- buildings ----------
// Grey chapel: long body under a low tin roof, arched portal, square tower with an eight-sided lantern and dome, 155-161 s.
function chapel(p,t){
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),l=min(...xs),r=max(...xs),b=min(...zs),f=max(...zs),y=max(...p.map(q=>t.ground(...q)))+.1,T={...t,ground:()=>y}
 const wall=0xaeb0b0,edge=0xcfd0cd,tin=0x989fa4,dark=0x4b5257,cx=(l+r)/2,zc=f-5
 const V=(x,h,z)=>[x,y+h,z]
 // Arch in a plane facing east at x.
 const arch=(x,z,w,lo,K,c,k=1)=>{t.quad(V(x,lo,z-w),V(x,lo,z+w),V(x,K,z+w),V(x,K,z-w),c,1,k);for(let i=0;i<8;i++)t.tri(V(x,K,z),V(x,K+w*sin(i*PI/8),z+w*cos(i*PI/8)),V(x,K+w*sin((i+1)*PI/8),z+w*cos((i+1)*PI/8)),c,1,k)}
 if(!t.detail){
  box(T,[cx,(b+f)/2],[0,1],f-b,r-l,-1.5,3.6,wall);box(T,[cx,(b+f)/2],[0,1],f-b+.5,r-l+.5,3.6,3.8,edge)
  // Roof in four facets, so that it reads as rounded.
  const K=[[-1.06,3.8],[-.6,5.3],[0,5.9],[.6,5.3],[1.06,3.8]],w=(r-l)/2
  for(let i=1;i<5;i++){const [a,h]=K[i-1],[c,H]=K[i];t.quad(V(cx+a*w,h,b-.3),V(cx+a*w,h,f+.3),V(cx+c*w,H,f+.3),V(cx+c*w,H,b-.3),tin,1,i<3?.85:1);for(const z of [b,f])t.tri(V(cx,3.7,z),V(cx+a*w,h,z),V(cx+c*w,H,z),wall,1,.85)}
  // Portal under a round gable on the east side.
  box(T,[r+.5,zc],[0,1],5.4,1.4,-1.2,3.6,wall);arch(r+1.22,zc,2.7,3.4,3.6,edge);arch(r+1.26,zc,2.2,-.2,3.55,wall);arch(r+1.3,zc,1.5,-.2,2.9,edge);arch(r+1.34,zc,1.15,-.2,2.7,dark)
  for(let i=0;i<8;i++){const q=(j,x)=>V(x,3.6+2.75*sin(j*PI/8),zc+2.75*cos(j*PI/8));t.quad(q(i,r+1.3),q(i+1,r+1.3),q(i+1,cx),q(i,cx),tin,1,.8+.2*sin((i+.5)*PI/8))}
  // Tower.
  box(T,[cx+.6,zc],[0,1],4.8,4.8,3.6,7.6,wall);box(T,[cx+.6,zc],[0,1],5.5,5.5,7.6,7.85,edge,tin)
  const o=[cx+.6,zc],q=(i,R,h)=>V(o[0]+R*cos((i+.5)*PI/4),h,o[1]+R*sin((i+.5)*PI/4))
  for(let i=0;i<8;i++){
   t.tri(q(i,2.6,7.85),q(i+1,2.6,7.85),V(o[0],8.9,o[1]),tin,1,.9);t.quad(q(i,1.55,7.8),q(i+1,1.55,7.8),q(i+1,1.55,10.9),q(i,1.55,10.9),wall,1,.8+.2*cos((i+1)*PI/4))
   const m=(k,h)=>{const A=q(i,1.58,h),C=q(i+1,1.58,h);return A.map((v,j)=>v+(C[j]-v)*k)};t.quad(m(.27,8.7),m(.73,8.7),m(.73,10.2),m(.27,10.2),dark,1,.9);t.tri(m(.27,10.2),m(.73,10.2),m(.5,10.55),dark,1,.9)
   const D=[[1.95,10.9],[1.9,11.3],[1.55,12.1],[.9,12.8],[.15,13.2]];for(let j=1;j<5;j++)t.quad(q(i,...D[j-1]),q(i+1,...D[j-1]),q(i+1,...D[j]),q(i,...D[j]),0xa9aeb1,1,.8+.2*cos((i+1)*PI/4))
   t.quad(q(i,1.55,10.9),q(i+1,1.55,10.9),q(i+1,1.95,10.9),q(i,1.95,10.9),edge,1,.7)
  }
  tube(t,V(o[0],13.1,o[1]),V(o[0],14.6,o[1]),.05,0x77736a,5);tube(t,V(o[0],14.1,o[1]-.4),V(o[0],14.1,o[1]+.4),.04,0x77736a,5)
 }
 for(const z of [b+1.8,b+4.2,b+6.6]){if(!t.detail)arch(r+.04,z,.55,1.1,2.4,edge);else arch(r+.08,z,.42,1.25,2.35,dark)}
}
// Low brick shed among the spruces by the lower drive, 157-159 s. Only its upper half was seen.
function brickShed(p,t){
 if(t.detail)return
 const y=max(...p.map(q=>t.ground(...q))),n=p.length,c=p.reduce((e,q)=>[e[0]+q[0]/n,e[1]+q[1]/n],[0,0])
 p.forEach((a,i)=>{const b=p[(i+1)%n];t.quad([a[0],y-1.2,a[1]],[b[0],y-1.2,b[1]],[b[0],y+2.7,b[1]],[a[0],y+2.7,a[1]],0x5b4038,1,.8+.15*(i%2))})
 const g=p.map(q=>[c[0]+(q[0]-c[0])*1.07,c[1]+(q[1]-c[1])*1.07]);g.forEach((a,i)=>{const b=g[(i+1)%n];t.quad([a[0],y+2.65,a[1]],[b[0],y+2.65,b[1]],[b[0],y+2.85,b[1]],[a[0],y+2.85,a[1]],0x54504c,1,.9)})
 t.quad(...g.map(a=>[a[0],y+2.85,a[1]]),0x6b6660,1)
}
// Open steel belfry beside the church, 155 and 159 s.
function belfry(t,o){
 if(!(t=own(t,'thing',o,{species:'belfry',height:8}))||t.detail)return
 const y=t.ground(...o),P=(a,b,h)=>[o[0]+a,y+h,o[1]+b],c=0x8b9090
 for(const a of [-1.5,1.5])for(const b of [-1.5,1.5])tube(t,P(a,b,-.2),P(a,b,7.2),.09,c,5)
 for(const h of [2.6,4.9,7.1])for(const [a,b,d,e] of [[-1.5,-1.5,1.5,-1.5],[1.5,-1.5,1.5,1.5],[1.5,1.5,-1.5,1.5],[-1.5,1.5,-1.5,-1.5]])tube(t,P(a,b,h),P(d,e,h),.06,c,4)
 for(const [a,b] of [[-1.9,-1.9],[1.9,-1.9],[1.9,1.9],[-1.9,1.9]].map((q,i,l)=>[q,l[(i+1)%4]]))t.tri(P(...a,7.2),P(...b,7.2),P(0,0,8.3),0xa4aaac,1,.92)
 for(const [a,r] of [[-.7,.34],[.5,.46]])tube(t,P(a,0,5.7),P(a,0,6.5),r,0x6d5b3a,8,r*.55)
}
// ---------- places ----------
const road=S(-1120)
// Gaps of the tall grass: roads, the lot, the church mound with its drive.
const open=(x,z)=>{for(let s=0;s<84;s+=3){const q=G(s);if(hypot(q[0]-x,q[1]-z)<3.2)return true}return x<-1175&&x>-1240&&z>309&&z<352||x<-1455&&x>-1513&&z>325}
const prop=(x,z,draw)=>({at:[x,z],draw})
const LOT=[[-1182,312],[-1200,316],[-1222,317.5],[-1240,317.5],[-1242,334],[-1240,352],[-1210,352],[-1186,348]]
const line=[[-1128,258],[-1178,299.6],[-1200,346],[-1228,396]]
export default {id:'s27',pave:false,route:[...A.filter((_,i)=>!(i%2)),[-1447,239],[-1428,204.5],[-1410,172],[-1383,140]],
 buildings:[{at:[-1529,332],draw:chapel},{at:[-1485,253],draw:brickShed}],
 props:[
  // Road surface.
  prop(-1085,275,t=>slabs(t,R,4,road,{h:.3})),
  prop(-1170,293,t=>{slabs(t,R,road,S(-1194),{h:.3});slabs(t,R,S(-1194),S(-1255));for(const [x,d,a] of [[-1124,2,1.3],[-1136,1.8,1],[-1150,-1.5,.9],[-1190,1.2,1.1],[-1236,-1.9,1]])puddle(t,at(x,d),[1,-.1],a,.45,x>-1194?.32:.21)
   // Broken apron on the north side with grass in the cracks, 115-121 s.
   lay(t,R,S(-1108),S(-1150),3,5.6,[.3,.1],0x74726a,{tag:1,step:3,rag:[.1,.6],alt:0x6b6a5b,vary:.2});verge(t,[at(-1112,3.3),at(-1128,3.5),at(-1146,3.3)],{w:.5,h:.16,color:0x6d7447,green:.7})}),
  prop(-1290,302,t=>{slabs(t,R,S(-1255),S(-1330),{left:0x85847f,right:0x83827c});lay(t,R,S(-1262),S(-1300),-4.9,-3,[.08,.19],0x5d564a,{rag:[.5,.1],step:3});lay(t,R,S(-1262),S(-1300),3.1,5,[.19,.08],0x554d41,{rag:[.1,.6],step:3})
   for(const [x,d,a] of [[-1268,-2.6,1.7],[-1279,-2.9,1.4],[-1287,1.9,1.2],[-1300,2.1,1]])puddle(t,at(x,d),[1,0],a,.5,.21)}),
  prop(-1390,269,t=>slabs(t,R,S(-1330),LA-3)),
  prop(-1415,190,t=>{slabs(t,D,3,LB);for(const [s,d,a] of [[14,1.6,1.8],[24,1.1,1.2],[47,-1.5,1.2],[70,1.7,1.3]])puddle(t,D(s,d),[.5,-.86],a,.6,.21)}),
  prop(-1447,240,t=>{ // Wide mouth of the lower drive, gravelled, 169-171 s.
   if(t.detail)return
   const o=[-1447.2,239.8],y=p=>[p[0],t.ground(...p)+.185,p[1]],rim=[[-1441.5,248.3],[-1436.5,244.2],[-1434,239.5],[-1434.5,232.5],[-1438.5,224.5],[-1444,227],[-1450,233],[-1456,240.3],[-1466,245.2],[-1471.5,250],[-1469.5,254.3],[-1459,249.6],[-1451,246]]
   rim.forEach((a,i)=>{const b=rim[(i+1)%rim.length];t.tri(y(o),y(a),y(b),0x7f7d77,1,.95+.06*(i%2))});for(const [x,z,a] of [[-1444,243,1.5],[-1441,234,1.8],[-1453,241.5,1.2]])blot(t,[x,z],[1,.4],a,.7,.2,0x8d8a82)}),
  // Drive up to the church, 153-156 s.
  prop(-1420,287,t=>{lay(t,G,2,70,-2.1,2.1,.17,0x807e79,{tag:1,step:3,vary:.06,rag:[.25,.25]});lay(t,G,0,4,-3.8,3.8,.175,0x807e79,{tag:1,step:2,rag:[.4,.4]})
   for(const [s,d] of [[17,-.6],[25,.8],[36,-.3]])blot(t,G(s,d),[-.84,.54],1.2,.5,.18,0x94928d);lay(t,G,4,62,2.1,4.5,.1,turf,{alt:green,rag:[.1,.4]});lay(t,G,4,62,-4.5,-2.1,.1,turf,{alt:green,rag:[.4,.1]})}),
  // Meadows: short green verge, then dead grass out to the scrub.
  prop(-1100,270,t=>{meadow(t,R,6,road,-5,-2.9,turf,green,.12);meadow(t,R,6,road,-22,-5,litter,straw)}),
  prop(-1150,305,t=>{meadow(t,R,road,S(-1190),2.9,6,turf,green,.11);meadow(t,R,road,S(-1190),6,62,straw,0x77734f);meadow(t,R,road,S(-1190),-4.6,-2.9,turf,green,.11);meadow(t,R,road,S(-1190),-24,-4.6,litter,straw)}),
  prop(-1215,320,t=>{meadow(t,R,S(-1190),S(-1255),2.9,7,turf,litter,.11);meadow(t,R,S(-1190),S(-1255),7,48,0x807656,0x6d674c);meadow(t,R,S(-1190),S(-1255),-26,-2.9,straw,turf)}),
  prop(-1290,315,t=>{meadow(t,R,S(-1255),S(-1335),4.6,62,straw,0x7b7650);meadow(t,R,S(-1255),S(-1335),-7.5,-4.6,turf,green,.11);meadow(t,R,S(-1255),S(-1335),-27,-7.5,pale,straw)}),
  prop(-1365,300,t=>{meadow(t,R,S(-1335),S(-1388),2.9,5,turf,green,.11);meadow(t,R,S(-1335),S(-1388),5,42,0x7f7455,straw);meadow(t,R,S(-1335),S(-1388),-24,-2.9,straw,turf)}),
  prop(-1420,275,t=>{ // Mown ground of the orchard in two steps towards the chapel, 157-161 s.
   meadow(t,R,S(-1397),LA-7,2.9,7,turf,litter,.11);meadow(t,R,S(-1397),LA-7,7,14,litter,0x5b5040);meadow(t,R,S(-1402),LA-2,14,24,0x7d7d50,green);meadow(t,R,S(-1412),LA-2,24,27,0x5f5944,litter);meadow(t,R,S(-1422),LA-2,27,48,0x77774e,turf);meadow(t,R,S(-1388),LA-16,-24,-2.9,straw,turf)}),
  prop(-1422,188,t=>{meadow(t,D,12,LB,3,5.6,turf,litter,.11);meadow(t,D,12,LB,5.6,24,straw,litter);meadow(t,D,16,LB,-5,-3,turf,green,.11);meadow(t,D,16,LB,-20,-5,pale,straw)}),
  // Tall grass.
  prop(-1150,302,t=>{reeds(t,R,S(-1119),S(-1190),5,22,1500,{h:1.25,gaps:open});reeds(t,R,S(-1119),S(-1190),3.6,7,260,{h:.6,pal:[0x77804c,0x8d8a5a,0x6d7547,0x857c5c]})}),
  prop(-1215,305,t=>{reeds(t,R,S(-1190),S(-1260),6,26,900,{h:.85,gaps:open});reeds(t,R,S(-1190),S(-1260),-12,-4,500,{h:1})}),
  prop(-1292,310,t=>{reeds(t,R,S(-1260),S(-1335),5.2,24,1350,{h:1.25});reeds(t,R,S(-1260),S(-1335),-18,-7,700,{h:.95})}),
  prop(-1362,298,t=>{reeds(t,R,S(-1335),S(-1389),3.8,30,1550,{h:1.3,gaps:open});reeds(t,R,S(-1335),S(-1389),-14,-4,500,{h:1})}),
  prop(-1420,262,t=>{reeds(t,R,S(-1396),LA-14,-15,-3.8,700,{h:1.15});reeds(t,R,S(-1400),LA-10,3,14,260,{h:.4,pal:[turf,0x7d7450,green,0x6b5c45]})}),
  prop(-1425,205,t=>{reeds(t,D,16,62,5.2,17,1300,{h:1.3});reeds(t,D,18,62,-14,-4.2,900,{h:1.15})}),
  prop(-1392,150,t=>{reeds(t,D,62,LB,5.2,17,900,{h:1.3});reeds(t,D,62,LB,-13,-4.4,500,{h:1.1})}),
  // South side beyond the garages: brambles and a thicket with old fruit trees, 108-118 s.
  prop(-1090,268,t=>{scrub(t,R,26,S(-1125),-5.4,2.1,1.6,{w:3.5,c:0x5d4d41});scrub(t,R,26,S(-1125),-9.5,3.4,3,{w:4});for(const [x,d,h,r,f] of [[-1077,-12,8,2.6],[-1084,-10.5,9,2.1,'upright'],[-1090,-9,7.5,3.2,'broad'],[-1097,-10,8,3.6,'broad'],[-1111,-8.5,9.5,5,'broad']])tree(t,at(x,d),{h,r,form:f,mistletoe:false});birch(t,at(-1072,-13),11,2.2)}),
  prop(-1150,280,t=>{scrub(t,R,S(-1125),S(-1182),-6.2,3.4,2,{w:4,c:0x5d4d41});for(const [x,d,h,r] of [[-1133,-9,7,3.2],[-1149,-10,8,3.6],[-1160,-8.5,10,5],[-1172,-11,7.5,3.3]])tree(t,at(x,d),{h,r,form:'broad',mistletoe:false})}),
  // Pole line across the road with a second row along the meadow, 118-127 s.
  prop(-1166,300,t=>{line.forEach(o=>timber(t,o,[-.55,.83]));wires(t,line,{h:8.6,count:2,gap:.45,sag:.7});for(const o of [[-1262,352],[-1300,366]])timber(t,o,[-.8,.6],8.5)}),
  // Single trees and bushes of the north meadow.
  prop(-1150,312,t=>{for(const [x,d,h,r,f] of [[-1142,17,8,2.8],[-1150,26,6,1.6,'upright'],[-1136,24,8.5,3.6,'broad'],[-1168,13,5,2],[-1160,33,7,3,'broad'],[-1176,20,5.5,2.4],[-1128,31,9,2,'upright']])tree(t,at(x,d),{h,r,form:f,mistletoe:false})
   scrub(t,R,S(-1121),S(-1162),8,6,1.3,{w:8,c:0x54483f});for(let i=0;i<9;i++)post(t,at(-1126-i*6.2,10.5+i*.25),2.6+.4*(i%3))}),
  // Steel frame in the grass, 121-122 s.
  prop(-1157,309,t=>{if(!(t=own(t,'thing',[-1157,309],{species:'frame',height:4.2}))||t.detail)return;const y=t.ground(-1157,309),P=(a,h)=>[-1157+a*.9,y+h,309+a*.44];for(const a of [-1.5,1.5])tube(t,P(a,-.2),P(a,4.2),.08,0x3f3e3b,5);for(const h of [2.9,4.15])tube(t,P(-1.5,h),P(1.5,h),.05,0x3f3e3b,4)}),
  // Lot with thin posts, low concrete footings, two heaps and sheds, 124-130 s.
  prop(-1210,330,t=>{
   for(let k=0;k<LOT.length;k++){if(k===1)continue;const a=LOT[k],b=LOT[(k+1)%LOT.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/4.6));for(let e=0;e<n;e++)post(t,[round((a[0]+(b[0]-a[0])*e/n)*10)/10,round((a[1]+(b[1]-a[1])*e/n)*10)/10],2.9)}
   if(!t.detail){lay(t,(s,d)=>[-1184-s,d],3,54,318,349,.09,0x6a6450,{alt:0x7b735a,step:6,n:5});for(const [a,b] of [[[-1207,324],[-1238,322]],[[-1207,324],[-1206,346]],[[-1216,336],[-1238,335]]]){const o=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=own(t,'fence',o,{species:'concrete',height:.6,width:hypot(b[0]-a[0],b[1]-a[1]),line:[a,b]});if(q)box(q,o,[b[0]-a[0],b[1]-a[1]],hypot(b[0]-a[0],b[1]-a[1]),.3,-.3,.6,0xa5a49d)}}
   heap(t,[-1201,311],4.2,2.4,0x57534c);heap(t,[-1210,312.5],3.1,1.6,0xa9a48c);heap(t,[-1228,312],2.6,1,0x66604a)
   shed(t,[-1189,312],[1,.15],5,4,3.9,0x5f6468,0x4b4f52);shed(t,[-1231,328],[1,0],4.5,3,2.3,0x8d8b84,0x5b5550);shed(t,[-1222,341],[1,.1],6,3.2,2.2,0x54524e,0x454443)
   for(const o of [[-1214,345],[-1226,346],[-1234,342]])pole(t,o,{h:5.2,color:0x56554f})
  }),
  // Great willow over the road and the clump opposite, 131-140 s.
  prop(-1283,308,t=>{tree(t,at(-1283,6.9),{h:13.5,r:6.6,mistletoe:true,form:'broad',bark:0x3a342f,twigs:0x4a4038});for(const [x,d,h] of [[-1278,11,3],[-1291,10,2.6],[-1270,9,1.8],[-1256,8,2.4]])shrub(t,at(x,d),h,h*.7)
   for(const [x,d,h,r,f] of [[-1302,13,7.5,2.4,'upright'],[-1262,17,5.5,2.4,'broad'],[-1309,11,10,2.8,'birch'],[-1313,17,9,2.4,'birch'],[-1318,10,8.5,2.2,'upright']])tree(t,at(x,d),{h,r,form:f,mistletoe:false,twigs:0x655950})}),
  prop(-1283,290,t=>{cluster(t,at(-1272,-8),4,14,4);cluster(t,at(-1281,-9.5),2,11,3.6);tree(t,at(-1290,-7.2),{h:12,r:5.4,form:'broad',bark:0x3f3933});tree(t,at(-1262,-11),{h:10,r:4.4,form:'broad'});tree(t,at(-1252,-13),{h:9,r:3.5});scrub(t,R,S(-1244),S(-1298),-12,6,2,{w:5})}),
  // Dark thicket between the meadow and the church, 139-149 s.
  prop(-1350,322,t=>{for(const [x,z,h,r,f] of [[-1347,318,8,4.2,'broad'],[-1353,324,7.5,3.8,'broad'],[-1342,326,8.5,2.8,'upright'],[-1368,321,13,5.2,'broad'],[-1373,325,13,4.6,'upright'],[-1364,328,11,4,'broad'],[-1381,322,7,3],[-1338,317,7,2.3,'birch']])tree(t,[x,z],{h,r,form:f,mistletoe:false,bark:0x443d36})
   for(let i=0;i<42;i++)shrub(t,[round((-1341-i*1.7)*10)/10,round((322+6*sin(i*2.1)+i*.35)*10)/10],3.6+2*rnd(i,4),2.8,0x3f3731);for(let i=0;i<12;i++)shrub(t,[round((-1400-i*3.6)*10)/10,round((i>11?330:337+4*sin(i*1.7)-i*.4)*10)/10],2.4+1.5*rnd(i,8),2,0x4f463e)}),
  // Young trees right at the road, 147-154 s.
  prop(-1364,292,t=>{for(const [x,d,h,r,f] of [[-1349,8,5.5,1.9,'orchard'],[-1356,5.6,4.6,2,'orchard'],[-1363,7.5,6.5,2],[-1370,6,4.2,1.9,'orchard'],[-1377,7.4,8.5,2.1,'upright'],[-1381,9,9,1.6,'upright'],[-1374,14,5,2.2]])tree(t,at(x,d),{h,r,form:f,mistletoe:false,twigs:0x6a5f55});scrub(t,R,S(-1368),S(-1386),11,4,2,{w:9})
   scrub(t,R,S(-1306),S(-1385),-9,8,2.2,{w:6});for(const [x,d,h] of [[-1322,-12,8],[-1345,-14,9],[-1366,-11,7.5],[-1384,-13,9]])tree(t,at(x,d),{h,r:h*.34,mistletoe:false})}),
  // Scrub on the slope in front of the church.
  prop(-1432,318,t=>{for(const [x,z,h] of [[-1414,292,2.2],[-1419,297,2.8],[-1425,301,2.4],[-1432,305,2.6],[-1439,310,2.2],[-1442,317,2.6],[-1438,325,2.4],[-1428,313,2],[-1408,297,2.6],[-1400,290,2.2]])shrub(t,[x,z],h,h*.75,0x62564b);for(const [x,z,h] of [[-1441,305.5,6],[-1434,311,7],[-1421,306,6.5],[-1409,302,7]])tree(t,[x,z],{h,r:h*.3,form:'upright',mistletoe:false,twigs:0x6a5f55})
   // Dark waste container beside the drive, 155 s.
   const b=own(t,'thing',[-1440.5,302.8],{species:'bins',height:1.3});if(b&&!b.detail)box(b,[-1440.5,302.8],[-.84,.54],2.4,1.2,.1,1.3,0x2f3a35)}),
  // The many-stemmed tree at the mouth of the drive and the orchard behind it, 153-159 s.
  prop(-1408,277,t=>{cluster(t,[-1406,270.3],4,10,4,{twigs:0x62574b,form:'broad'});for(let i=0;i<9;i++)shrub(t,[round((-1406+2.2*cos(i*.7))*10)/10,round((270.3+1.9*sin(i*.7))*10)/10],2.1,1.5,0x4a3c35)
   for(const [x,z,h] of [[-1416,278.5,5],[-1421,281.5,5.5],[-1426.5,284,5],[-1421,275,5],[-1427,278,5.4],[-1433,283,4.8],[-1434,289,5.2],[-1440,292.5,5]])washed(t,[x,z],h,h*.42,'orchard')
   washed(t,[-1455.5,303.5],9.5,4.3,'broad');washed(t,at(-1411,6),7.5,3.9,'broad');washed(t,at(-1419,6.4),7,3.5,'broad');washed(t,at(-1428,8),6.5,3,'orchard');for(const [x,d] of [[-1414,10],[-1422,11],[-1408,11]])shrub(t,at(x,d),1.1,.7)
   pole(t,[-1441,287],{h:8.5,color:0x4a443d});for(const [x,d,c] of [[-1413,4.6,0xc9c9c4],[-1417,4.9,0x5d7f8e],[-1421.5,4.7,0xc9c9c4],[-1426,5,0x5d7f8e]])tyre(t,at(x,d),c)}),
  // Spruce belt round the chapel, 155-162 s.
  prop(-1515,285,t=>{for(const [x,z,h] of [[-1497,259,9],[-1502,264.5,10],[-1499,271,7.5],[-1505,275,10],[-1511,280,9],[-1493,246,9],[-1500,249,10],[-1478,242.5,7],[-1517,286,10.5],[-1524,284,10],[-1507,287,7]])spruce(t,[x,z],h*1.2,h*.27,0x35483a);birch(t,[-1503,281],11,2.2);birch(t,[-1496,265],10,2);for(const [x,z,h] of [[-1489,270,4],[-1494,276,3.6]])tree(t,[x,z],{h,r:1.7,twigs:0x7a4a33,mistletoe:false})}),
  prop(-1522,340,t=>{for(const [x,z,h] of [[-1523,305,9],[-1525.5,312,10],[-1537,322,11],[-1538,330,12],[-1537,339,11],[-1531,346,12],[-1525,349,11],[-1519,351,13],[-1516,345.5,10],[-1514,357,12]])spruce(t,[x,z],h*1.2,h*.24,0x31443a);for(const [x,z,h] of [[-1520.5,318.5,2.6],[-1520.8,327,2.2],[-1508,318,2.4]])shrub(t,[x,z],h,h*.6);belfry(t,[-1489,322.5])}),
  // Mouth of the lower drive: young trees on the far side, a yellow container, 167-170 s.
  prop(-1452,226,t=>{for(const [x,z,h,r,f] of [[-1455,233,6.5,2.5],[-1459.5,229,6,2.2],[-1467,233,7.5,2.8],[-1463,221,8,2.6,'upright'],[-1470,226,7,2.6],[-1456,217,9,2.4,'upright'],[-1476,229,6,2.4]])tree(t,[x,z],{h,r,form:f,mistletoe:false});birch(t,[-1449.5,222.5],10,1.9)
   const o=[-1460.3,237.4],b=own(t,'thing',o,{species:'bins',height:1.2});if(b&&!b.detail){box(b,o,[1,.35],1.5,.9,.08,1.05,0xa99f33);box(b,o,[1,.35],1.6,1,1.05,1.2,0xc2b63d)}}),
  // Spruce alley on the south-west side, 169-175 s.
  prop(-1438,202,t=>{for(const [s,d,h,r] of [[13.5,7.4,13,3.3],[19,6.6,14,3.4],[24,7.6,13,3],[28.5,6.4,14,3.3],[33.5,7,13,2.9],[38.5,6.6,12.5,2.8],[44,7.2,13,2.8],[50,6.5,11.5,2.5],[57,7.4,7.5,1.8]])spruce(t,D(s,d),h,r,0x35503a,h*.2);for(const [s,d,h,r] of [[22,13,8,2.4],[31,14,9,2.6],[41,12.5,8,2.4],[54,10,6,2.6],[16,15,9,2.6]])tree(t,D(s,d),{h,r,mistletoe:false});scrub(t,D,14,62,10.5,4.5,2,{w:5})}),
  prop(-1396,148,t=>{for(const [s,d,h] of [[64,6.8,9.5],[71,7.4,8],[79,6.6,7],[86,7.2,9],[93,6.8,7.5],[101,7.2,8]])if(s<LB-2)spruce(t,D(s,d),h,h*.23,0x35503a);tree(t,D(67.5,8.4),{h:7,r:3.2,form:'broad',mistletoe:false});scrub(t,D,62,LB-3,11,5,2,{w:5})}),
  // Poles with lamps and scrub on the inner side, 172-175 s.
  prop(-1415,195,t=>{const q=[D(31,-6.2),D(62,-5.8),D(92,-5.8)];q.forEach((o,i)=>pole(t,o,{h:9,color:i?0x8b8981:0x6d675c,arm:[-.8,-.4]}));wires(t,q,{h:8.4,count:2,gap:.4});scrub(t,D,22,LB-4,-9.5,4,2.3,{w:5});for(const [s,d,h] of [[27,-12,7],[40,-11,6.5],[54,-13,8],[72,-10,7]])tree(t,D(s,d),{h,r:h*.34,mistletoe:false})})
 ],trees:[]}
