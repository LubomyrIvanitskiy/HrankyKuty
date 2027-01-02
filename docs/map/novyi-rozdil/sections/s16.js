// Third drive, 0-30 s and 105-124 s: the street east of school 5, the restaurant Imperator,
// the brick sheds behind it and the white brick blocks around.
// The Imperator is the outline at (-816,-198), next to the six-storey block: at 6-10 s it stands
// right behind that block, at 108-118 s its west gable shows over the brick hut at (-850,-173).
// Estimated: heights (from doors and brick courses), depth of garden beds, rear and far
// elevations of the blocks (plain continuation of the visible rhythm), tree positions (3 m),
// everything south of z -270 (never in frame, same series of blocks).
import {spruce,thuja,fence,pole,wires,box,tube,tree,birch,shrub,grassTuft,sign,shade} from '../props.js?v=sv25'
import {block} from '../block.js?v=sv25'
import {apartments} from './s25.js?v=sv25'
const {max,min,hypot,ceil,cos,sin,PI,abs,sqrt}=Math
const noise=(x,z)=>.5+.5*sin(x*.83+z*2.1)*cos(x*.37-z*1.3)
const mix=(a,b,k,l)=>[16,8,0].reduce((c,q)=>c|Math.round(((a>>q&255)*(1-k)+(b>>q&255)*k)*l)<<q,0)
const rand=s=>{let q=1+Math.floor(1e9*abs(sin(s*12.9898)));return ()=>(q=q*16807%2147483647)/2147483647}

// ---------- ground along polylines ----------
// Point s metres along a polyline and d metres to its right.
function along(pts,s,d=0){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,e]=pts[i],l=hypot(c-a,e-b)
  if(s<=l||i===pts.length-1){const x=(c-a)/l,z=(e-b)/l;return [a+x*s+z*d,b+z*s-x*d]}
  s-=l
 }
}
const length=pts=>pts.slice(1).reduce((s,p,i)=>s+hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0)
// Parallel line d metres to the right, cut to s0..s1 measured on the original.
function shift(pts,d,s0=0,s1=length(pts)){
 const out=[];let s=0
 const n=pts.slice(1).map((p,i)=>{const a=pts[i],l=hypot(p[0]-a[0],p[1]-a[1]);return [(p[1]-a[1])/l,-(p[0]-a[0])/l,l]})
 out.push(along(pts,s0,d))
 for(let i=1;i<pts.length-1;i++){
  s+=n[i-1][2];if(s<=s0+.3||s>=s1-.3)continue
  const c=max(.35,1+n[i-1][0]*n[i][0]+n[i-1][1]*n[i][1])
  out.push([pts[i][0]+d*(n[i-1][0]+n[i][0])/c,pts[i][1]+d*(n[i-1][1]+n[i][1])/c])
 }
 out.push(along(pts,s1,d))
 return out
}
// Strip between two lines with the same number of points.
function between(t,A,B,h,H,color,{tag=1,step=2.5,cuts=2}={}){
 if(t.detail)return
 const v=([x,z],k)=>[x,t.ground(x,z)+k,z],mix2=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],hi=p=>typeof H==='function'?H(t,p):H
 for(let i=1;i<A.length;i++){
  const n=max(1,ceil(max(hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]),hypot(B[i][0]-B[i-1][0],B[i][1]-B[i-1][1]))/step))
  for(let j=0;j<n;j++)for(let k=0;k<cuts;k++){
   const a=mix2(A[i-1],A[i],j/n),b=mix2(A[i-1],A[i],(j+1)/n),c=mix2(B[i-1],B[i],j/n),d=mix2(B[i-1],B[i],(j+1)/n),X=hi(c),Y=hi(d),f=k/cuts,g=(k+1)/cuts
   const p=mix2(a,c,f),c0=typeof color==='function'?color(...p):color
   t.quad(v(p,h+(X-h)*f),v(mix2(b,d,f),h+(Y-h)*f),v(mix2(b,d,g),h+(Y-h)*g),v(mix2(a,c,g),h+(X-h)*g),c0,tag,1)
  }
 }
}
const strip=(t,pts,d0,d1,h,H,c,o)=>between(t,shift(pts,d0),shift(pts,d1),h,H,c,o)
const lawn=(x,z)=>mix(0x59613a,0x67613f,noise(x*.9,z*.8),.95+.08*noise(x*2.3,z*3.1))
const soil=(x,z)=>shade(0x4b4037,.9+.25*noise(x*1.7,z*2.3))
const clay=(x,z)=>shade(0x8a8176,.94+.1*noise(x*2,z))
const asphalt=(x,z)=>shade(noise(x*.35,z*.4)>.72?0x565553:0x6c6a66,.95+.08*noise(x*1.9,z*2.4))
// Concrete kerb, worn and uneven: top 17 cm wide on the right of the line.
function kerb(t,pts,h=.37,low=.02){
 if(t.detail)return
 const B=shift(pts,.18),v=([x,z],k)=>[x,t.ground(x,z)+k,z]
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],c=B[i-1],d=B[i],n=max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/1.6))
  for(let j=0;j<n;j++){
   const f=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],p=f(a,b,j/n),q=f(a,b,(j+1)/n-.02/n),r=f(c,d,j/n),s=f(c,d,(j+1)/n)
   const col=noise(p[0]*3,p[1]*5)>.5?0x9b978c:0x8a867a,y=h-.04*noise(p[0]*5,p[1]*2)
   t.quad(v(p,low),v(q,low),v(q,y),v(p,y),col,1,.8);t.quad(v(p,y),v(q,y),v(s,y),v(r,y),col,1,1)
   t.quad(v(r,low),v(s,low),v(s,y),v(r,y),col,1,.72)
  }
 }
}
// Filled patch from a fan of outline points.
function patch(t,pts,h,c,tag=1){
 if(t.detail)return
 const v=([x,z])=>[x,t.ground(x,z)+h,z],m=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0])
 const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]
 const go=(a,b,d)=>{
  const e=[[a,b],[b,d],[d,a]].map(([p,q])=>hypot(p[0]-q[0],p[1]-q[1])),k=e.indexOf(max(...e))
  if(e[k]>3.5){const [x,y,w]=[[a,b,d],[b,d,a],[d,a,b]][k],o=mid(x,y);go(x,o,w);go(o,y,w);return}
  t.tri(v(a),v(b),v(d),c(...mid(mid(a,b),d)),tag,1)
 }
 pts.forEach((p,i)=>go(m,p,pts[(i+1)%pts.length]))
}

// ---------- restaurant Imperator ----------
// u from the south-west corner along the street front (east), v outwards to the street, h above the terrace.
const O=[-831.2,-201.5],LU=24.7,LV=17.9,U=[.9194,-.3933],V=[-.3933,-.9194]
const at=(u,v)=>[O[0]+U[0]*u+V[0]*v,O[1]+U[1]*u+V[1]*v]
const level=t=>t.ground(...at(LU,-LV))+.45   // terrace: level with the yard of the block next door
const yellow=0xbda055,pale=0xc6ae74,white=0xe6e3da,roofing=0x3b4945,dark=0x3b3433
// Facade frame: a left and b right corner as seen from outside.
function wall(t,a,b,y){
 const W=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[u[1],-u[0]],lit=.86+.1*abs(u[0])+.04*-n[1]
 const pt=(s,h,d=0)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z*lit)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.78)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {W,pt,face,slab}
}
// White-framed window with cornice, sill and mullions.
function pane(t,w,c,h,H,half,{parts=2,d=0,hood=true,panel=0}={}){
 if(!t.detail){
  w.slab(c-half-.2,c+half+.2,h-.12,H+.14,d,d+.07,white)
  w.face(c-half,c+half,h,H,d+.08,0xf1efe9)
  for(let i=0;i<parts;i++){const q=2*half/parts;w.face(c-half+i*q+.06,c-half+(i+1)*q-.06,h+.07,H-.07,d+.1,(i+Math.round(c*3))%3?0x5d6a70:0x8e9696)}
  if(hood)w.slab(c-half-.3,c+half+.3,H+.14,H+.3,d,d+.2,white)
 }else{
  w.slab(c-half-.28,c+half+.28,h-.22,h-.12,d,d+.2,white)
  if(panel){w.slab(c-half-.2,c+half+.2,H+.36,H+.36+panel,d,d+.06,white);w.face(c-half-.05,c+half+.05,H+.46,H+.26+panel,d+.07,pale)}
  for(const s of [-1,1])w.slab(c+s*(half+.3)-.06,c+s*(half+.3)+.06,h-.1,H+.14,d,d+.1,white)
 }
}
// Air conditioner.
const cooler=(t,w,s,h)=>{if(!t.detail)w.slab(s-.45,s+.45,h,h+.62,0,.38,0xdcdad2);else{w.face(s-.3,s+.2,h+.06,h+.56,.39,0xb9b8b2);w.face(s-.14,s+.04,h+.2,h+.42,.4,0x8f8f8b)}}
// Mansard profile: height of the roof v metres inside the wall plane.
const eave=4.75,kinkV=4.1,kinkH=8.2,ridge=11
const roofAt=i=>i<kinkV?eave+(kinkH-eave)*(i+.6)/(kinkV+.6):kinkH+(ridge-kinkH)*(i-kinkV)/(LV/2-kinkV)
const inside=h=>h<kinkH?(h-eave)/(kinkH-eave)*(kinkV+.6)-.6:kinkV+(h-kinkH)/(ridge-kinkH)*(LV/2-kinkV)
function imperator(p,t){
 const y=level(t),low=min(...p.map(q=>t.ground(...q)))-y-1,{detail}=t
 const S=wall(t,at(0,0),at(LU,0),y),N=wall(t,at(LU,-LV),at(0,-LV),y),E=wall(t,at(LU,0),at(LU,-LV),y),W=wall(t,at(0,-LV),at(0,0),y)
 const Q=(side,u,i,h)=>{const o=side>0?at(u,-i):at(u,i-LV);return [o[0],y+h,o[1]]}
 const mid=(LU-.0)/2
 // ---- walls ----
 if(!detail){
  for(const w of [S,N]){w.face(0,LU,low,eave+.3,0,yellow);w.face(0,LU,low,.05,.06,0x77736b);w.slab(0,LU,eave-.28,eave+.02,0,.3,white)}
  for(const w of [W,E]){
   const c=pale,m=LV/2,k=w.W
   w.face(0,k,low,eave,0,c);w.face(0,k,low,w===W?-1:.05,.06,0x6c675f)
   for(const s of [0,1]){const q=i=>s?k-i:i;t.quad(w.pt(q(0),eave),w.pt(q(kinkV),eave),w.pt(q(kinkV),kinkH-.12),w.pt(q(0),eave+.2),c,1,.92);t.quad(w.pt(q(kinkV),eave),w.pt(m,eave),w.pt(m,ridge-.12),w.pt(q(kinkV),kinkH-.12),c,1,.92)
    // Barge boards: white under a dark edge.
    for(const [a,b] of [[-.6,kinkV],[kinkV,m]])for(const [o,d,col] of [[0,.5,roofing],[.2,.3,0xd9d6cc]])t.quad(w.pt(q(a),roofAt(a)-o,d),w.pt(q(b),roofAt(b)-o,d),w.pt(q(b),roofAt(b)-o-.22,d),w.pt(q(a),roofAt(a)-o-.22,d),col,1,.9)
   }
   w.slab(0,k,3.55,3.75,0,.13,white);w.slab(0,k,3.28,3.4,0,.08,white)
   for(const s of [.4,k-.4])w.slab(s-.4,s+.4,low,eave,0,.09,white)
  }
 // ---- main roof ----
  for(const side of [1,-1])for(const [a,b,k] of [[-.6,kinkV,.86],[kinkV,LV/2,1]]){
   const n=6;for(let i=0;i<n;i++){const l=-.5+(LU+1)*i/n,r=-.5+(LU+1)*(i+1)/n;t.quad(Q(side,l,a,roofAt(a)),Q(side,r,a,roofAt(a)),Q(side,r,b,roofAt(b)),Q(side,l,b,roofAt(b)),roofing,2,k*(side>0?1:.95))}
   if(a<0)t.quad(Q(side,-.5,a,eave-.2),Q(side,LU+.5,a,eave-.2),Q(side,LU+.5,a,eave+.02),Q(side,-.5,a,eave+.02),0x2f3633,1,.9)
  }
  // Chimneys behind the front gable.
  for(const [u,i] of [[18.4,6.4],[6.5,11.5]]){const o=at(u,-i),on={...t,ground:()=>y+roofAt(min(i,LV-i))};box(on,o,U,1,.8,-1,1.3,0x4b4a49);box(on,o,U,1.3,1.1,1.3,1.42,0x3b3b3b);box(on,o,U,.9,.7,1.42,1.75,0x45423f);box(on,o,U,1.35,1.15,1.75,1.87,0x3b3b3b)}
 }else{
  // Standing seams and snow hooks.
  for(const side of [1,-1])for(let u=.3;u<LU;u+=.62){
   const f=side>0&&u>7.9&&u<16.9,q=(a,b)=>{const k=.02;t.quad(Q(side,u-k,a,roofAt(a)+.03),Q(side,u+k,a,roofAt(a)+.03),Q(side,u+k,b,roofAt(b)+.03),Q(side,u-k,b,roofAt(b)+.03),0x2e3a36,2,.9)}
   if(!f){q(-.55,kinkV);for(const i of [.9,2])if(Math.round(u/.62)%2)t.quad(Q(side,u+.1,i,roofAt(i)),Q(side,u+.4,i,roofAt(i)),Q(side,u+.4,i,roofAt(i)+.2),Q(side,u+.1,i,roofAt(i)+.2),0x232a28,1,.9)}
   q(kinkV,LV/2-.05)
  }
 }
 // ---- dormers: three on the yard side, two on the street side ----
 const dormer=(side,w,u)=>{
  const s=side>0?u:LU-u,h=.85,H=6.85,P=8.05,o=.28
  if(!detail){
   w.face(s-h,s+h,eave,H,.05,yellow);t.tri(w.pt(s-h,H,.05),w.pt(s+h,H,.05),w.pt(s,P-.1,.05),yellow,1,.95)
   for(const k of [-h,h])t.tri(w.pt(s+k,eave,.05),w.pt(s+k,H,.05),w.pt(s+k,H,-inside(H)),yellow,1,.78)
   for(const k of [-1,1]){
    t.quad(w.pt(s+k*(h+o),H-.3,.45),w.pt(s,P,.45),w.pt(s,P,-inside(P)),w.pt(s+k*(h+o),H-.3,-inside(H-.3)),roofing,2,k>0?1:.88)
    for(const [q,d,c] of [[0,.46,0x2f3a37],[.16,.3,white]])t.quad(w.pt(s+k*(h+o),H-.3-q,d),w.pt(s,P-q,d),w.pt(s,P-q-.2,d),w.pt(s+k*(h+o),H-.5-q,d),c,1,.92)
   }
   for(const k of [-.62,.62])w.slab(s+k-.1,s+k+.1,eave+.1,H-.1,.05,.16,white)
   w.slab(s-.85,s+.85,H-.22,H-.05,.05,.25,white)
  }
  pane(t,w,s,eave+.25,H-.3,.45,{d:.05,hood:false})
 }
 for(const u of [3,21.7])dormer(1,S,u)
 for(const u of [3,8,18.7])dormer(-1,N,u)
 // ---- street front: gable, balcony on columns ----
 const a=8.4,b=16.4,m=(a+b)/2,hw=(b-a)/2,top=6.5,peak=10.3
 if(!detail){
  S.face(a,b,eave-.4,top,.06,yellow);t.tri(S.pt(a,top,.06),S.pt(b,top,.06),S.pt(m,peak-.1,.06),yellow,1,.97)
  for(const k of [-1,1]){
   t.quad(S.pt(m+k*hw,eave-.3,.06),S.pt(m+k*hw,top,.06),S.pt(m+k*hw,top,-inside(top)),S.pt(m+k*hw,eave-.3,.05),yellow,1,.8)
   const e=m+k*(hw+.6),z=top-.72
   t.quad(S.pt(e,z,.75),S.pt(m,peak,.75),S.pt(m,peak,-inside(peak)),S.pt(e,z,-inside(z)),roofing,2,k>0?1:.86)
   for(const [q,d,c,f] of [[0,.77,0x2e3835,.24],[.2,.55,white,.3],[.5,.25,white,.2]])t.quad(S.pt(e,z-q,d),S.pt(m,peak-q,d),S.pt(m,peak-q-f,d),S.pt(e,z-q-f,d),c,1,.95)
   t.quad(S.pt(e,z-.2,.06),S.pt(m,peak-.2,.06),S.pt(m,peak-.2,.75),S.pt(e,z-.2,.75),0xb9b5ab,1,.6)
   S.slab(m+k*(hw-.24)-.24,m+k*(hw-.24)+.24,4.2,top,.06,.18,white)
  }
  S.slab(a,b,6.42,6.62,.06,.26,white)
  for(const [s,h] of [[m-1.05,7.5],[m+1.2,7.95],[m-1.05,7.2]]){const q=i=>S.pt(s+.11*cos(i*PI/3),h+.11*sin(i*PI/3),.1);for(let i=0;i<6;i++)t.tri(S.pt(s,h,.1),q(i),q(i+1),0x2d2b29)}
 }
 pane(t,S,m,7.5,8.5,.42,{d:.06});for(const s of [m-1.75,m+1.9])pane(t,S,s,4.25,6,.7,{d:.06,hood:true})
 const D=2.1,cols=[a+.15,m,b-.15]
 if(!detail){
  // Porch back wall in orange shade, window and dark double door.
  S.face(a,b,-.2,3.7,.05,0xa88752);S.slab(a-.35,b+.35,3.72,3.95,0,D+.35,0xdcd8cd);S.slab(a-.45,b+.45,3.95,4.2,0,D+.5,white)
  const w0=m-2,d0=m+2
  S.slab(w0-.95,w0+.95,.55,2.55,.05,.12,white);S.face(w0-.8,w0+.8,.65,2.45,.14,0xf0eee8);for(let i=0;i<3;i++)S.face(w0-.76+i*.52,w0-.28+i*.52,.72,2.38,.15,0x5f6b70)
  S.face(d0-.85,d0+.85,-.05,2.35,.1,dark);S.slab(d0-1.3,d0+1.3,2.45,2.6,.05,.2,white);S.slab(d0-.9,d0+.9,2.72,3.4,.05,.11,white);S.face(d0-.8,d0+.8,2.8,3.32,.12,0xc19a4e)
  for(let i=0;i<10;i++){const q=(k,r)=>S.pt(d0+r*.34*cos(k*PI/5),3.06+r*.2*sin(k*PI/5),.14);t.quad(q(i,1),q(i+1,1),q(i+1,.7),q(i,.7),white,1,1)}
  for(const c of cols){S.slab(c-.27,c+.27,-1,3.5,D-.45,D+.05,white);S.slab(c-.38,c+.38,3.5,3.72,D-.55,D+.15,white);S.slab(c-.36,c+.36,-1,.25,D-.52,D+.12,0xcfcbc0)
   S.slab(c-.2,c+.2,0,3.7,.05,.25,0xd8cfb4)
   // Short posts of the balustrade with caps.
   S.slab(c-.17,c+.17,4.2,c===cols[0]?5.9:6.25,D-.1,D+.24,white);S.slab(c-.27,c+.27,c===cols[0]?5.75:6.1,c===cols[0]?5.95:6.3,D-.2,D+.34,white)}
  // Arches between the columns.
  for(let i=1;i<3;i++){const l=cols[i-1]+.27,r=cols[i]-.27,c=(l+r)/2,R=(r-l)/2,n=12
   for(let j=0;j<n;j++){const q=k=>[c-R*cos(k*PI/n),2.55+.98*sin(k*PI/n)],[x,h]=q(j),[X,H]=q(j+1)
    t.quad(S.pt(x,h,D-.1),S.pt(X,H,D-.1),S.pt(X,3.72,D-.1),S.pt(x,3.72,D-.1),0xb3935a,1,.95)
    t.quad(S.pt(x,h,D-.06),S.pt(X,H,D-.06),S.pt(c-(R-.0)*1.0*cos((j+1)*PI/n),H+.2,D-.06),S.pt(x,h+.2,D-.06),white,1,1);t.quad(S.pt(x,h,D-.3),S.pt(X,H,D-.3),S.pt(X,H,D-.06),S.pt(x,h,D-.06),0xb5904b,1,.7)}}
  const rail=(f)=>{f(4.3,4.42);f(5.06,5.2)}
  rail((h,H)=>{S.slab(a-.3,b+.3,h,H,D,D+.22,white);for(const s of [a-.3,b+.1])S.slab(s,s+.2,h,H,0,D,white)})
  // Side wall of the porch towards the block.
  S.slab(b-.12,b+.02,-1,3.7,0,D-.4,0xb3935a)
 }else{
  const bal=(s,d)=>{for(const [h,H,r] of [[4.42,4.6,.05],[4.6,4.82,.1],[4.82,5.06,.05]])for(const e of [0,1])t.quad(S.pt(s-(e?0:r),h,d-(e?r:0)),S.pt(s+(e?0:r),h,d+(e?r:0)),S.pt(s+(e?0:r),H,d+(e?r:0)),S.pt(s-(e?0:r),H,d-(e?r:0)),e?0xcfccc2:white,1,.95)}
  for(let s=a+.15;s<b;s+=.3)bal(s,D+.11);for(let d=.3;d<D;d+=.32)for(const s of [a-.2,b+.2])bal(s,d)
  for(const c of cols)for(const k of [-.13,0,.13])S.face(c+k-.025,c+k+.025,.3,3.45,D+.055,0xbdb9ad)
  S.face(m+1.98,m+2.02,0,2.3,.11,0x1f1b1a);S.slab(m-3,m-1,2.75,3.35,.05,.1,white);S.face(m-2.9,m-1.1,2.83,3.27,.11,0xa88a50)
 }
 // ---- street front: wings ----
 if(!detail){
  for(const s of [.35,LU-.35])S.slab(s-.35,s+.35,-1.5,eave-.3,0,.1,white)
  S.slab(0,a,3.1,3.26,0,.12,white);S.slab(b,LU,3.95,4.08,0,.1,white)
  for(const s of [a-.45,b+.35])S.slab(s-.06,s+.06,-.5,eave-.2,.08,.2,0x3a3431)
 }
 for(const [c,w] of [[2.4,.85],[4.8,.6],[6.9,.65]])pane(t,S,c,.5,2.15,w,{parts:w>.8?3:2,hood:false,panel:.5})
 for(const c of [18,20.2,22.9])pane(t,S,c,.75,2.75,.5,{panel:.4})
 cooler(t,S,7.5,3.55)
 // ---- west gable over the bins ----
 for(const [c,h,H,w,n] of [[4.5,5.05,6.7,1.1,4],[8.9,4.6,6.1,.52,2],[9,7.2,8.7,.75,3],[12.9,4.9,6.5,.8,3]])pane(t,W,c,h,H,w,{parts:n})
 for(const c of [1.9,4.1,6.3])pane(t,W,c,2.15,2.75,.55,{parts:1,hood:false})
 for(const [s,h] of [[2.6,4.75],[11.3,5.1],[10.1,2.2],[15.9,2]])cooler(t,W,s,h)
 // East gable is hidden by the block: same windows, no fittings.
 for(const [c,h,H,w,n] of [[4.5,5.05,6.7,.8,3],[9,7.2,8.7,.75,3],[13,5.05,6.7,.8,3]])pane(t,E,c,h,H,w,{parts:n})
 // ---- yard side ----
 const g=t.ground(...at(18,-LV-.5))-y
 if(!detail){
  N.slab(0,LU,3.1,3.28,0,.12,white);for(const s of [.4,LU-.4])N.slab(s-.4,s+.4,low,eave-.25,0,.1,white)
  for(const [u,c] of [[18.2,0x3a3330],[14.8,0x2f2d2c]]){const s=LU-u;N.face(s-.65,s+.65,g,g+2.3,.05,c)}
  N.slab(LU-19,LU-17.4,g+2.35,g+2.5,0,1.1,0x2c2f30);N.slab(LU-20.2,LU-19.4,g+1.9,g+2.5,.1,.3,0xa8683a)
  N.slab(LU-9.15,LU-9.03,low,eave-.2,.05,.17,0x3a3431)
 }
 for(const u of [12.4,10.9,9.9])pane(t,N,LU-u,1.75,2.5,.35,{parts:1,hood:false})
 for(const u of [6.6,5.5,2.6])cooler(t,N,LU-u,3.6)
 // White balustrade of the terrace by the yard door.
 if(!detail)for(const [h,H] of [[.15,.3],[.95,1.1]])for(const [l,r] of [[8.6,16.6]])N.slab(LU-r,LU-l,g+h-.3,g+H-.15,2.2,2.4,white)
 else for(let u=8.7;u<16.6;u+=.3){N.face(LU-u-.07,LU-u+.07,g-.1,g+.85,2.3,0xdedbd1)}
}

// ---------- terrace in front of the Imperator ----------
const stone=(t,pts,top,foot=.4,cap=true)=>{
 // Rubble wall with a concrete coping; joints and pale mortar in the near pass.
 const R=rand(pts[0][0]),v=(p,h)=>[p[0],h,p[1]]
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,ceil(l/1.5)),f=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],N=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
  const o=(p,d)=>[p[0]+N[0]*d,p[1]+N[1]*d]
  for(let j=0;j<n;j++){const p=f(j/n),q=f((j+1)/n)
   if(!t.detail){t.quad(v(p,t.ground(...p)-foot),v(q,t.ground(...q)-foot),v(q,top),v(p,top),0x817a71,1,.88+.08*noise(p[0]*3,p[1]))
    if(cap)for(const [u,w,c,k] of [[[p,.1,top],[q,.1,top+.14],0x7d7970,.9]])t.quad(v(o(p,.1),top),v(o(q,.1),top),v(o(q,.1),top+.14),v(o(p,.1),top+.14),c,1,k)
    if(cap)t.quad(v(o(p,.1),top+.14),v(o(q,.1),top+.14),v(o(q,-.35),top+.14),v(o(p,-.35),top+.14),0x8c887e,1,1)
   }
  }
  if(t.detail){const m=ceil(l/.42),X=(b[0]-a[0])/l,Z=(b[1]-a[1])/l
   for(let j=0;j<m;j++){const g=t.ground(...f(j/m)),k0=ceil((top-g)/.33)
    for(let k=0;k<k0;k++){const c=o(f((j+.5+.3*(R()-.5)+(k%2)*.3)/m),.02),h=top-.17-k*.33+.07*(R()-.5),r=.2+.05*R(),z=R()*6
     const P=[0,1,2,3,4].map(i=>{const w=z+i*2*PI/5,e=r*(.8+.35*R());return [c[0]+X*e*cos(w),h+.82*e*sin(w),c[1]+Z*e*cos(w)]})
     for(let i=1;i<4;i++)t.tri(P[0],P[i],P[i+1],[0x524d49,0x645d57,0x5a524f,0x494644][(j*3+k)%4],1,.95)}}
  }
 }
}
const wallLine=[[24.4,3.7],[16,3.8],[10,3.8],[8.8,3.5],[7.9,2.7],[7.5,1.6]].map(p=>at(...p))
const westLine=[[3.9,3.3],[1,3.2],[-1.6,3]].map(p=>at(...p))
function terrace(t){
 const y=level(t)-.08,lowTop=t.ground(...at(1,1.5))+.95
 const line=wallLine.slice().reverse(),low=westLine.slice().reverse()
 if(!t.detail){
  // Paved floor behind the wall and the lower shelf with dry reeds west of the steps.
  const H=(p,h)=>[p[0],h,p[1]],q=[[7.5,1.6],[7.9,2.7],[8.8,3.5],[10,3.8],[16,3.8],[24.4,3.7]]
  for(let i=1;i<q.length;i++)t.quad(H(at(...q[i-1]),y),H(at(...q[i]),y),H(at(q[i][0],0),y),H(at(q[i-1][0],0),y),0x8d877c,1,1)
  t.quad(H(at(7.5,1.6),y),H(at(7.5,0),y),H(at(-.1,0),y),H(at(-.1,1.6),y),0x857d6c,1,1)
  t.quad(H(at(-1.6,3),lowTop),H(at(3.9,3.3),lowTop),H(at(3.9,1.6),lowTop),H(at(-1.6,1.6),lowTop),0x7f7655,1,1)
  t.quad(H(at(-.1,1.6),lowTop-1.2),H(at(7.5,1.6),lowTop-1.2),H(at(7.5,1.6),y),H(at(-.1,1.6),y),0x6a655f,1,.86)
  // Concrete steps from the street up to the terrace.
  const g=t.ground(...at(5.7,5.2)),n=9,rise=(y-g)/n,on={...t,ground:()=>g}
  for(let i=0;i<n;i++){const o=at(5.7,5-i*.38);box(on,o,U,3.3,.42,-.5,rise*(i+1),i%2?0x77726a:0x6d6861,0x86817a)}
  for(const [u,v] of [[7.1,5.1],[8.2,4.7]])tube(t,[at(u,v)[0],t.ground(...at(u,v))-.1,at(u,v)[1]],[at(u,v)[0],t.ground(...at(u,v))+.5,at(u,v)[1]],.38,0x5b5751,8,.42)
 }
 stone(t,line,y+.05);stone(t,low,lowTop)
 // Dark welded mesh fence on the coping.
 const on=h=>({...t,ground:()=>h})
 mesh(on(y+.18),line,1.45);mesh(on(lowTop+.14),low,1.45)
 for(let i=0;i<46;i++){const o=at(-1.4+i*.115,2.1+.9*noise(i,i*3));grassTuft(on(lowTop),o,1,.28,0xa08c5c,7)}
 if(!t.detail)for(let i=0;i<16;i++){const o=at(-1.3+i*.33,2.5+.5*noise(i*2,i)),P=k=>[o[0]+.3*cos(k*2.1+i),lowTop-.05,o[1]+.3*sin(k*2.1+i)];t.tri(P(0),P(1),[o[0],lowTop+.9,o[1]],0x9a8759,1,.9);t.tri(P(1),P(2),[o[0]+.1,lowTop+1,o[1]],0x8e7c52,1,.85)}
}
// Welded wire panels: dark posts, thin upright and level wires.
function mesh(t,pts,h,color=0x2d3030){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],l=hypot(c-a,d-b),n=max(1,Math.round(l/2.5)),P=q=>[a+(c-a)*q,b+(d-b)*q],v=(q,k)=>{const p=P(q);return [p[0],t.ground(...p)+k,p[1]]}
  if(!t.detail){for(let j=i>1?1:0;j<=n;j++)box(t,P(j/n),[c-a,d-b],.08,.08,-.3,h+.25,color);for(const k of [.1,h-.05])t.quad(v(0,k),v(1,k),v(1,k+.04),v(0,k+.04),color,1,.9);continue}
  for(let q=.16;q<l;q+=.16)t.quad(v((q-.007)/l,.1),v((q+.007)/l,.1),v((q+.007)/l,h),v((q-.007)/l,h),color,1,1)
  for(const k of [.4,.75,1.1])if(k<h)t.quad(v(0,k),v(1,k),v(1,k+.015),v(0,k+.015),color,1,1)
 }
}

// ---------- brick sheds ----------
const brick=0xb5b0a4
// Brick courses suggested by thin darker lines in the near pass.
const courses=(w,h,H,d=.012,c=0x918d83)=>{for(let y=h+.34;y<H;y+=.34)w.face(.05,w.W-.05,y-.012,y+.012,d,c)}
function hut(p,t,H,{roof=0x4f4b47,c=brick,over=.2,base=0x77726a}={}){
 const y=max(...p.map(q=>t.ground(...q))),low=min(...p.map(q=>t.ground(...q)))-y-.8,n=p.length,ws=p.map((q,i)=>wall(t,p[(i+1)%n],q,y))
 if(!t.detail){
  for(const w of ws){w.face(0,w.W,low,H,0,c);w.face(0,w.W,low,.15,.03,base);w.slab(-over,w.W+over,H-.02,H+.16,0,over,roof)}
  t.fill(p,(a,b,d)=>t.tri([a[0],y+H+.15,a[1]],[b[0],y+H+.15,b[1]],[d[0],y+H+.15,d[1]],roof,2))
 }else for(const w of ws)courses(w,0,H)
 return {y,ws,low}
}
// The large shed: garages to the street side, an old barn roof behind and a brick wing.
function sheds(p,t){
 const A=[-849.5,-185.6],B=[-836.8,-191],C=[-842.7,-204.2],D=[-856.2,-199.2]
 const on=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],m=on(A,B,.42),n=on(D,C,.42)
 // Clockwise rings as on the map.
 const g=hut([n,m,B,C],t,2.9,{roof:0x3a3938,over:.45}),S=wall(t,n,C,g.y),E=wall(t,C,B,g.y)
 if(!t.detail){
  for(const s of [1.5,4.5]){S.slab(s-1.25,s+1.25,g.low,2.45,0,.06,0x77797a);S.face(s-1.15,s-.03,g.low+.1,2.35,.08,0x8b8d8d);S.face(s+.03,s+1.15,g.low+.1,2.35,.08,0x83868a)}
  for(let s=.5;s<S.W;s+=.8)S.slab(s-.05,s+.05,2.72,2.88,0,.42,0x4b4642)
 }
 // Barn: white gables, steep dark roof running away from the lane.
 const y=g.y,P=(q,h)=>[q[0],y+h,q[1]],r0=on(A,m,.5),r1=on(D,n,.5),N=wall(t,m,A,y),W=wall(t,A,D,y),low=g.low
 if(!t.detail){
  N.face(0,N.W,low,1.6,0,0xc2bfb6);W.face(0,W.W,low,1.6,0,0x9d978b);wall(t,D,n,y).face(0,N.W,low,1.6,0,0xb5b0a4)
  for(const [l,r,k] of [[A,m,r0],[D,n,r1]])t.tri(P(l,1.6),P(r,1.6),P(k,5.1),0xc2bfb6,1,.92)
  const o=(q,w,d)=>[q[0]+(w[0]-q[0])*-d,q[1]+(w[1]-q[1])*-d]
  for(const [l,r] of [[A,D],[m,n]]){const k=l===A?.1:0,a=o(l,r0,k*1.6),b=o(r,r1,k*1.6);t.quad(P(a,1.35),P(b,1.35),P(r1,5.2),P(r0,5.2),0x3c3835,2,l===A?.95:.85)}
  N.face(.8,2.4,low,2,.05,0xaaa79e)
  W.slab(1,W.W-2.5,.7,1.35,0,.06,0x8b7f6c)
 }else for(let s=.6;s<W.W;s+=.5)W.face(s,s+.03,0,1.5,.07,0x77705f)
 // Wing with two white shutters facing the school.
 const wing=[[-851.9,-199.9],[-852.3,-200.7],[-857.9,-198.4],[-859.8,-202.2],[-863.8,-200.3],[-860.6,-193.3],[-854.7,-196.1]]
 const h=hut([[-857.9,-198.4],[-859.8,-202.2],[-863.8,-200.3],[-860.6,-193.3],[-854.7,-196.1],[-855.9,-199.2]],t,3.5,{roof:0x595651,over:.12,c:0xaaa69b}),w=wall(t,[-860.6,-193.3],[-863.8,-200.3],h.y)
 if(!t.detail)for(const s of [1.9,4.5]){w.slab(s-.85,s+.85,1,2.3,0,.07,0x8e8a80);w.face(s-.75,s+.75,1.08,2.22,.09,0xd8d6cf)}
 // Lower open bay with a dark roof between wing and garages, and the bench shelter in front.
 if(!t.detail){const o=[-853.6,-202.8];box(t,o,U,2.4,.9,0,.9,0x4a4039);for(const k of [-1.3,1.3])box(t,[o[0]+U[0]*k,o[1]+U[1]*k],U,.12,.12,0,2.2,0x6a645b);box(t,o,U,3.1,1.5,2.2,2.36,0x57534d)}
}
// Brick hut by the school lane with faded paint on its long wall, 102-110 s.
function painted(p,t){
 const {y,ws}=hut(p,t,3,{roof:0x46423e,c:0xada89c,over:.1}),w=ws.reduce((a,b)=>b.pt(b.W/2,0)[2]>a.pt(a.W/2,0)[2]?b:a),R=rand(7)
 if(!t.detail){w.face(0,w.W,2.5,3,.02,0x77716a);for(let i=0;i<9;i++){const s=R()*(w.W-.9);w.face(s,s+.5+.5*R(),1.9+.5*R(),2.6,.015,0x8b857c)}}
 else for(let i=0;i<12;i++){const s=w.W*.3+R()*w.W*.45,h=1+R()*.9;w.face(s,s+.16+.3*R(),h,h+.1+.25*R(),.02,[0x56607a,0x8a7f92,0xa9794e,0x6d7480][i%4])}
}
// Transformer hut: pale brick, dark louvres, lean-to roof on rafters, 99-102 and 122 s.
function transformer(p,t){
 const y=max(...p.map(q=>t.ground(...q))),low=min(...p.map(q=>t.ground(...q)))-y-.8,c=0xc4bfae,n=p.length,H=3.9
 const ws=p.map((q,i)=>wall(t,p[(i+1)%n],q,y)),front=ws.reduce((a,b)=>b.pt(b.W/2,0)[2]<a.pt(a.W/2,0)[2]?b:a)
 const west=ws.reduce((a,b)=>b.pt(b.W/2,0)[0]<a.pt(a.W/2,0)[0]?b:a)
 if(!t.detail){
  for(const w of ws){w.face(0,w.W,low,H,0,c);w.face(0,w.W,low,.2,.04,0x8b867a);w.slab(-.5,w.W+.5,H-.05,H+.12,0,.5,0x4d4843)}
  t.fill(p,(a,b,d)=>t.tri([a[0],y+H+.12,a[1]],[b[0],y+H+.12,b[1]],[d[0],y+H+.12,d[1]],0x4d4843,2))
  for(const w of [front,west]){const q=w.W;w.face(q*.1,q*.1+1.05,0,2.1,.05,0x3d3a38);for(const h of [.5,2.3])w.slab(q*.45,q*.45+1.9,h,h+.95,0,.06,0x35312f);w.face(q*.1,q*.1+1.05,2.15,2.25,.05,0x77726a)}
 }else for(const w of ws){courses(w,0,H,.012,0xa39e8e);for(let s=.3;s<w.W;s+=.7)w.slab(s-.05,s+.05,H-.2,H-.05,0,.45,0x5d4f43)
  if(w===front||w===west)for(const h of [.5,2.3])for(let k=.1;k<.95;k+=.14)w.face(w.W*.45+.05,w.W*.45+1.85,h+k,h+k+.03,.07,0x544e49)}
}

// ---------- apartment blocks ----------
// White silicate brick with grey joints, brown plinth, raised parapets over the stairwells.
const flats=(at,spec,caps=[])=>({at,draw(p,t){
 const y=max(...p.map(q=>t.ground(...q))),sill=spec.trim??0x6e6b66,lean=spec.extra||!t.detail?t.quad:(a,b,c,d,col,...k)=>col===sill||col===0x97928a?0:t.quad(a,b,c,d,col,...k),e=block({floors:6,storey:2.85,plinth:1.25,wall:0xb9b5aa,base:0x80746a,trim:0x6e6b66,parapet:.55,frames:[0xeceae3,0xeceae3,0xeceae3,0x6a4c3a],balcony:[0xb3afa5,0xc9c6bd,0x9c988f],door:0x5b4d44,...spec},p,t.ground,lean,t.tri,t.fill,t.detail)
 // Raised brickwork along every long wall, with the three dark vents on blank ends.
 p.forEach((q,i)=>{
  const a=p[(i+1)%p.length],l=hypot(a[0]-q[0],a[1]-q[1]);if(l<9.5)return
  const w=wall(t,a,q,y),n=max(1,Math.round(l/14))
  if(t.detail){
   if(l>11)for(let j=0;j<=n*2;j++){const s=min(l-.25,max(.25,l*j/(n*2)));w.face(s-.03,s+.03,spec.plinth??1.25,e-.3,.02,0x8f8b82)}
   return
  }
  if(l<15){w.slab(l*.1,l*.9,e,e+.75,-.3,.02,0xb1ada2);w.slab(l*.1-.06,l*.9+.06,e+.75,e+.83,-.36,.1,0x63605b);for(const k of [-1,0,1])w.face(l/2+k*.75-.22,l/2+k*.75+.22,e-.9,e-.4,.03,0x4d4b48);return}
  for(let j=0;j<n;j++){const s=l*(j+.5)/n;w.slab(s-1.7,s+1.7,e,e+.9,-.3,.03,0xb1ada2);w.slab(s-1.76,s+1.76,e+.9,e+.98,-.36,.1,0x63605b);for(const k of [-1.75,1.75])w.slab(s+k-.12,s+k+.12,spec.plinth??1.25,e+.2,0,.28,0xa9a59b)}
 })
 spec.extra?.(t,y,e,wall)
}})
// Six-storey block by the Imperator, 0-8 s. Its street front repeats: small window, double
// loggia glazed flush with the wall, two windows.
const main=flats([-782,-219],{face:[-786,-240],front:['wWWwwWWw.wWWwwWWw','wWWwwWWwwwWWwwWWw'],back:['wswwwswwwswwwsww','wxwwgxwgwgwxwwgw'],end:['.'],plinth:1.35,base:0x69564d,frames:[0xeceae3,0xeceae3,0xe2e0da,0xeceae3,0x5c4030],extra(t,y,e,wall){
 const w=wall(t,[-809.8,-213.9],[-759.7,-234.8],y),R=rand(3)
 if(!t.detail){
  // Broken render of the plinth, a walled-up bay with loose bricks, grilles.
  for(let i=0;i<14;i++){const s=1+R()*(w.W-4);w.face(s,s+1+1.6*R(),-.9+.3*R(),.1+.7*R(),.06,i%3?0xa39d90:0x8d7a69)}
  w.face(4.3,8,-.8,.95,.07,0x3d3834);for(const s of [2.1,11,16.5,24,33,41])w.face(s,s+.9,.25,.85,.08,0x352f2c)
  for(let i=0;i<22;i++){const s=5+2.2*R(),h=-.7+1.3*R()*(1-abs(s-6)/2.2);w.slab(s,s+.3,h,h+.16,.06,.25,0xc2beb4)}
  for(const s of [9,20.6,26.5,38])w.slab(s-.13,s+.13,1.35,e-.3,0,.22,0xaaa69b)
  // Ventilation slots and a raised corner.
  for(const [s,h] of [[2,.8],[2,1.5]])w.face(s-.12,s+.12,e-.6-h*.5,e-.35-h*.5,.04,0x45423f)
 }
 for(const [s,f] of [[9.1,3],[9.3,2],[17.4,4],[27.2,1],[35.2,3]])cooler(t,w,s,1.5+f*2.85)
 // Dishes and washing lines.
 if(!t.detail)for(const [s,h] of [[3.1,5.2],[10.2,11.9],[19.1,9.2],[30.3,6.1],[10.4,15.1]]){const q=k=>w.pt(s+.42*cos(k*PI/4),h+.42*sin(k*PI/4),.5+.12*cos(k*PI/4));for(let i=0;i<8;i++)t.tri(w.pt(s,h,.42),q(i),q(i+1),0xd6d4cd,1,.95);tube(t,w.pt(s,h-.2,0),w.pt(s,h,.42),.025,0x55524e,4)}
 else for(let f=1;f<6;f++)for(const s of [3.6,7.2,23,30])for(const k of [0,.5])tube(t,w.pt(s+k,f*2.85+.9,.05),w.pt(s+k,f*2.85+1.05,.95),.012,0x4a4745,3)
}})
const tall={floors:9,storey:2.9,plinth:1.5,wall:0xb4b0a5,base:0x8d877b,balcony:[0xa8953f,0xa9a59b,0xbdbab1,0x9c883c]}
const low5={N:5,H0:1.8,ST:2.8,attic:2.1,teeth:true,brick:0xb4b0a5,base:0x75625a,foot:0x74706a,sink:.5,skin:(r,q)=>q<.3?0xcfcdc6:0xaba79c}
const blocks=[main,
 // West front seen across the lawn at 21-27 s and the end wall at 0-5 s.
 flats([-833,-250],{face:[-860,-245],front:['wwwwwwwwww','wgwwbgwwbw'],back:['wWwsswWw','gWwwxwWg'],end:['w.w','WnW']}),
 flats([-791,-252],{face:[-770,-250],front:['wwsww','wgwxw'],back:['wwwww','gwwxw'],end:['w.w','w.w']}),
 // Long block at the ring road, sixth drive 0-26 s: five floors on a brick-red plinth, long glazed
 // loggias flush with the wall, corbels along the attic. Yard side: the former estimate.
 apartments([-725,-180],['.wSwbwSbw.','.','wwSwbwSww','.','wwbSwbw','.','w','wwbwbw','w','.','wLnwnW','.','.nwLwnw','.','.wLwnw','.','','','wL.','.','.','..wwSbwwSwbww','w.w','wwbwSwwbwSww','',''],low5),
 flats([-773,-175],{face:[-785,-200],front:['wwwwwwwwwwwwww','gwWwwgwwgwwWwg'],back:['wswwwswwwsww','wwxwwwxwwwxw'],end:['.','.']}),
 flats([-781,-136],{...tall,face:[-800,-130],front:['wswwwswwwsww','nwbnnbwnnbwn'],back:['wwwwwwwwwwww','wbwwbwwbwwbw'],end:'.'}),
 apartments([-749,-84],['wbwSwbwbSw','wn.w','nbwnPwbwn','','nbwnPwbwn','w.nw','wbwSwbwbSw',''],{canopy:true,skin:(r,q)=>q<.35?0xd6d5cf:q<.6?0x57504c:0x9f9b91,render:[[4,.1,.4,4,8]]}),
 // Its gable looks at the road at 24-28 s: lit windows, a double loggia, pale insulated flats.
 apartments([-720,-104],['wLwwLw','w.Ww','wLW','.','nnnW','w','','wLw','wLw','wLw'],{...low5,render:[[2,.72,1,4,5],[2,.72,1,1,2],[2,.5,.72,1,2],[4,.22,1,3,4],[4,.72,1,1,5],[4,0,1,0,1]]}),
 flats([-814,-303],{face:[-825,-285],front:['wwswwwsw','wxwwxwwg'],back:'wwwwwwww',end:'ww'}),
 flats([-786,-336],{face:[-785,-320],front:['wwsww','wgwxw'],back:'wwwww',end:'w.w'}),
 flats([-751,-280],{face:[-775,-290],front:['wswwwswwwsww','wgwwwwwgwwww'],back:'wwwwwwwwwwww',end:'w.w'}),
 flats([-835,-384],{...tall,face:[-830,-370],front:['wswwwswwwsww','nwbnnwwnnbwn'],back:'wwwwwwwwwwww',end:'.'}),
]

// ---------- streets ----------
// The beds climb to just under the floor of the block, the grass bank to the terrace wall.
const bank=(t,[x,z])=>max(.3,min(1.5,t.ground(-754.5,-223.2)-.25-t.ground(x,z)))
const bankT=(t,[x,z])=>max(.3,min(.9,level(t)-.7-t.ground(x,z)))
const M=[[-706,-265],[-761,-243],[-812,-219.9],[-838,-208]],L=[[-833,-196.5],[-838,-208],[-841,-214],[-853,-253],[-871,-288]]
const X=[[-853,-253],[-880,-242]],N=[[-880,-146.8],[-865,-153],[-822,-172],[-815,-174.5],[-799,-191],[-751,-212],[-743,-213]]
const F=[[-761,-243],[-772,-270]],G=[[-815,-174.5],[-777,-95]]
const tree3=(x,z,h,r,o={})=>t=>tree(t,[x,z],{h,r,...o})
// Dry dark seed pods that stay on the locust trees all winter (110-118 s).
function pods(t,[x,z],h,r,n=750){
 if(t.detail)return
 const y=t.ground(x,z),R=rand(x+z)
 for(let i=0;i<n;i++){
  const a=R()*2*PI,v=2*R()-1,k=.62+.42*R(),d=sqrt(1-v*v)*r*k,p=[x+d*cos(a),y+h*.66+v*h*.34*k,z+d*sin(a)],s=.13+.13*R(),w=.22*(R()-.5)
  t.tri(p,[p[0]+w,p[1]-s*1.7,p[2]+w*(R()-.5)],[p[0]+w+.35*s*(R()<.5?-1:1),p[1]-s*.9,p[2]+.35*s*(R()-.5)],[0x3b2e28,0x4a3a30,0x2f2724][i%3],1,.8+.4*R())
 }
}
const near=(x,z,draw)=>({at:[x,z],draw:t=>draw(t)})
const props=[
 // ---- street of 0-18 s ----
 near(-790,-230,t=>{
  strip(t,M,-3.1,2.7,.26,.26,asphalt,{tag:.51,cuts:3})
  const n=shift(M,2.7,61,138),s0=shift(M,-3.1,63,128)
  kerb(t,n,.4)
  kerb(t,shift(M,-3.1,4,55).reverse());kerb(t,s0.slice().reverse())
  // Footpath along the kerb on the block's side, then garden beds up to the wall.
  between(t,shift(M,2.88,61,112),shift(M,4.2,61,112),.32,.32,0x7f7c76)
  between(t,shift(M,4.2,62,112),shift(M,4.4,62,112),.35,.38,0x97938a)
  between(t,[along(M,61,4.4),along(M,112,4.4)],[along(M,61,8.1),along(M,112.5,6.35)],.29,bank,(x,z)=>noise(x*.7,z*.6)>.8?lawn(x,z):soil(x,z),{step:1.5,cuts:3})
  // Trodden path between two lines of bricks, then the grass bank below the terrace.
  between(t,shift(M,2.88,112,115),shift(M,6.3,112.5,116),.26,(t,p)=>(bank(t,p)+bankT(t,p))/2,(x,z)=>shade(0x5a5148,.9+.2*noise(x*2,z*2)),{step:1,cuts:3})
  between(t,shift(M,2.88,115,131),shift(M,5.6,116,131),.28,bankT,(x,z)=>noise(x*.9,z*.7)>.8?soil(x,z):lawn(x,z),{step:1.2,cuts:2})
  if(!t.detail)for(let i=0;i<11;i++){const f=i/10,o=along(M,111.9+1.3*sin(f*4)*.45+f*.5,3+f*3.3);const h=.28+(bank(t,along(M,112.5,6.3))-.28)*f;box(t,o,[.2+.5*cos(f*4),1],.34,.2,h-.15,h+.13,i%2?0xc6c0ab:0xb5af9b)}
  // South side: overgrown verge.
  between(t,shift(M,-3.28,4,55),shift(M,-5.6,4,55),.31,.1,lawn);between(t,shift(M,-3.28,63,128),shift(M,-5.8,63,128),.31,.1,lawn)
  for(let i=0;i<26;i++){const o=along(M,66+i*1.9,-4.5-1.3*noise(i,2));if(o[0]>-826||o[0]<-846)grassTuft(t,o,.7,.35,0x8a7c58,9)}
  for(let i=0;i<22;i++){const o=along(M,64+i*1.75,4.9+1.4*noise(i*3,1));grassTuft(t,o,.45,.35,i%3?0xa39668:0x5d7035,10)}
  // Dead iris clump and the white flower stems by the block.
  for(const s of [88,89,90,90.8])grassTuft(t,along(M,s,4.9),.6,.6,0xb3a374,16)
 }),
 near(-786,-226,t=>{ // fruit trees in the beds
  tree(t,along(M,67,5.4),{h:8.5,r:3.6,form:'orchard',bark:0x3f3a35})
  tree(t,along(M,104,5.2),{h:4,r:2,form:'orchard',bark:0x35302c})
  for(const [s,d,h,r] of [[118.5,4.6,3.5,1.4],[124.5,4.2,3.7,1.7],[129,4.2,2.2,.7]])tree(t,along(M,s,d),{h,r,form:'orchard',bark:0x37322d})
  for(const [s,d,h] of [[74,5.8,1.2],[79,5.9,1],[92,6,1.3],[114,6.1,1.1]])shrub(t,along(M,s,d),h)
 }),
 near(-812,-204,terrace),
 near(-806,-231,t=>{ // south side of the street
  for(const [s,d,h,r] of [[74,-7.5,9,3.6],[97,-7,7.5,3]])tree(t,along(M,s,d),{h,r,bark:0x443e38})
  for(const [s,d,h] of [[84,-5.4,1.9],[92,-5.3,1.6],[112,-4.7,1.5],[119,-5.2,1.9],[121.5,-6,1.2]])shrub(t,along(M,s,d),h)
  pole(t,along(M,92,-4.2),{h:8.5,arm:[.41,.91],color:0x77736b});pole(t,along(M,64,-4.4),{h:8.5,color:0x77736b})
  wires(t,[along(M,40,-4.4),along(M,64,-4.4),along(M,92,-4.2),[-836.5,-224]],{h:8.2,count:1})
  // Flower bed with tyres at the corner, 13-15 s.
  const c=[-831.3,-219]
  patch(t,[[-824,-219.5],[-833.5,-215],[-837.3,-216.8],[-838,-222],[-833,-224]],.31,lawn)
  if(!t.detail)for(const [x,z] of [[-833.5,-217.5],[-831.6,-218.4],[-829.8,-219.2]])for(let i=0;i<8;i++){const q=(k,r,h)=>[x+r*cos(k*PI/4),t.ground(x,z)+h,z+r*sin(k*PI/4)];t.quad(q(i,.42,.22),q(i+1,.42,.22),q(i+1,.38,.46),q(i,.38,.46),0x35393b,1,.9);t.quad(q(i,.38,.46),q(i+1,.38,.46),q(i+1,.2,.44),q(i,.2,.44),0x46525a,1,1)}
  for(let i=0;i<9;i++)grassTuft(t,[c[0]+(i%3-1)*1.5-1,c[1]+(i/3|0)-2],.55,.5,0xa89a66,13)
 }),
 // ---- corner and lane of 18-30 s ----
 near(-845,-228,t=>{
  strip(t,L,-2.7,2.7,.245,.245,asphalt,{tag:.51,cuts:3})
  patch(t,[[-826,-210.9],[-836,-202.5],[-841.6,-206.5],[-844.5,-213],[-840,-219],[-829.5,-214]],.265,asphalt,.51)
  const k=shift(L,2.7,24,57.5);kerb(t,k);kerb(t,shift(L,-2.7,27,58).reverse())
  between(t,shift(L,2.88,24,57.5),shift(L,5.5,24,57.5),.31,.1,lawn);between(t,shift(L,-2.88,27,58),shift(L,-4.6,27,58),.31,.1,lawn)
  // Trodden clay and the footpath to the school door with its old concrete edge, 18-20 s.
  patch(t,[[-842.5,-208],[-845.5,-205.5],[-851,-209.5],[-852,-214],[-846.5,-216.8],[-844,-214.5]],.1,clay)
  const q=[[-849,-211.5],[-862,-213.5],[-880,-216]];strip(t,q,-.75,.75,.11,.11,clay,{step:1.6})
  if(!t.detail)for(let i=0;i<4;i++)box(t,[-853.4-i*1.7,-214.4-i*.35],[-1,-.2],1.6,.22,0,.34-.03*i,0x7c776e)
  for(const [x,z] of [[-846.5,-203.6],[-847.6,-203],[-848.8,-202.5],[-850,-203.2]]){if(!t.detail)box(t,[x,z],U,.75,.6,0,.2,0x35322f);thuja(t,[x,z],.9,.24,0x33432f)}
 }),
 near(-858,-225,t=>{ // park between the lane and the school
  const S=(x,z,h,r,f='broad')=>tree(t,[x,z],{h,r,form:f,bark:0x4a4741})
  // Many-stemmed maple beside the clay path, 20 s.
  for(const [a,b] of [[0,0],[.7,.3]])tree(t,[-848.5+a,-219+b],{h:9.5,r:3.4,form:'broad',bark:0x46423b})
  shrub(t,[-849.6,-218.2],2.1,1.3)
  S(-852.5,-208.5,10.5,4.6);S(-864,-209.5,4.6,2.2,'orchard');
  S(-855,-224,11,3.6);S(-851.6,-231,12,3.7);S(-854.2,-238,12,4);S(-860.5,-238.5,11,3.6)
  
  birch(t,[-863.5,-244.6],13,3.3);shrub(t,[-853.5,-217.5],2,1.6)
 }),
 near(-866,-250,t=>{ // 27-35 s
  strip(t,X,-2.8,2.8,.255,.255,asphalt,{tag:.51,cuts:3})
  kerb(t,shift(X,2.8,3.2,29));kerb(t,shift(X,-2.8,3.2,29).reverse())
  between(t,shift(X,2.98,3.2,29),shift(X,6,3.2,29),.31,.1,lawn);between(t,shift(X,-2.98,3.2,29),shift(X,-6,3.2,29),.31,.1,lawn)
  pole(t,[-856.8,-256.4],{h:8.5,arm:[-.4,.9],color:0x6f6b64});pole(t,[-846.8,-240.6],{h:8,color:0x77736b})
  for(const [x,z,h,r] of [[-862,-256,9,3]])tree(t,[x,z],{h,r});shrub(t,[-858.5,-258.5],1.4)
 }),
 // ---- road past the stadium, 100-124 s ----
 near(-845,-162,t=>{
  strip(t,N,-2.8,2.8,.255,.255,asphalt,{tag:.51,cuts:3})
  strip(t,[[-841.5,-163],[-843.4,-171.5],[-838.6,-184]],-2.1,2.1,.235,.235,asphalt,{tag:.51})
  patch(t,[[-848.8,-161.3],[-844.5,-162],[-843,-171],[-845.2,-171],[-845.4,-167],[-846.4,-164.6]],.238,asphalt,.51)
  patch(t,[[-868.5,-160.5],[-865.8,-160.4],[-864.7,-158.2],[-862.4,-157.3],[-858.7,-158.4],[-858,-156],[-865,-153]],.245,asphalt,.51)
  // North kerb with the grass bank, clay paths up to the football field.
  kerb(t,shift(N,-2.8,0,66).reverse());between(t,shift(N,-2.98,0,66),shift(N,-7,0,66),.31,.1,lawn)
  strip(t,[[-837.5,-161.4],[-841,-155],[-850,-147],[-857,-136]],-.7,.7,.33,.33,clay,{step:1.5})
  strip(t,[[-866,-149.6],[-856,-148.5],[-846,-150.2],[-838,-151]],-.45,.45,.34,.3,clay,{step:1.5})
  // Lawn of the painted hut with its rounded kerb.
  const a=[[-858.9,-158.3],[-848.6,-162.8],[-846.3,-164.6],[-845.3,-167],[-845,-169.5]]
  kerb(t,a);const e=[[-874.3,-180.3],[-868.8,-167.5],[-865.7,-160.4],[-864.6,-158.2],[-862.4,-157.3],[-858.9,-158.4]];kerb(t,e);patch(t,[...e,...a.slice(1),[-845.1,-177],[-851,-184],[-861,-192.5],[-872.5,-187]],.3,lawn)
  // Locust corner in front of the restaurant, rounded kerb 110-118 s.
  const c=[[-840.9,-170.5],[-840.2,-167.6],[-838.6,-166.4],[-828.6,-170.9],[-827.3,-172.5]]
  kerb(t,c);patch(t,[...c,[-828.6,-178],[-835,-181.5],[-839.4,-178]],.31,lawn)
  strip(t,[[-829.3,-172.6],[-833.4,-182],[-841,-199.5]],-1.9,1.9,.24,.24,(x,z)=>shade(0x8b867d,.95+.1*noise(x,z)),{tag:.51})
 }),
 near(-834,-176,t=>{
  const T=[[-837,-174.2,9.6,4.3],[-832.4,-173.4,7.4,3]]
  for(const [x,z,h,r] of T){tree(t,[x,z],{h,r,form:'broad',bark:0x4a4038});pods(t,[x,z],h,r)}
  // Old timber posts with sagging wire netting.
  const P=[[-828.9,-173.3],[-833.4,-171.5],[-838.4,-169.6],[-840,-173.5]]
  for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],n=Math.round(hypot(c-a,d-b)/2.3);if(!t.detail)for(let j=0;j<=n;j++)box(t,[a+(c-a)*j/n,b+(d-b)*j/n],[c-a,d-b],.17,.14,-.1,1.35+.25*noise(j*3,i),j%3?0x56463b:0x6b3f30)}
  fence(t,P,{type:'mesh',h:1.15,color:0x6a6560,post:2.3,postColor:0x5b4b40})
  // Five green containers under a low sheet roof.
  const o=[-836.4,-179.2],d=[-.36,-.93],q=(a,b)=>[o[0]+d[0]*a-d[1]*b,o[1]+d[1]*a+d[0]*b]
  if(!t.detail){
   for(let i=0;i<5;i++){const c=q((i-2)*1.45,0);box(t,c,d,1.3,1,.22,1.3,0x33483c,0x2a3a31);box(t,c,d,1.34,1.06,1.18,1.26,0x3f5a4a);for(const k of [-.5,.5])box(t,q((i-2)*1.45+k,-.42),d,.14,.1,.05,.24,0x23272a)}
   for(const a of [-3.8,0,3.8])for(const b of [-.95,.95])box(t,q(a,b),d,.07,.07,0,b>0?2.05:1.85,0x3c4543)
   const y=t.ground(...o),v=(a,b,h)=>{const p=q(a,b);return [p[0],y+h,p[1]]};for(const h of [0,.06])t.quad(v(-4.1,-1.2,1.85+h),v(4.1,-1.2,1.85+h),v(4.1,1.2,2.1+h),v(-4.1,1.2,2.1+h),h?0x4a6a60:0x37413e,2,1)
   t.quad(v(-4.1,-1.2,1.78),v(4.1,-1.2,1.78),v(4.1,-1.2,1.92),v(-4.1,-1.2,1.92),0x35504a,1,.9)
   // Red bench and an orange cupboard left by the bins.
   const b=[-831.8,-177.4];for(const [h,H,e] of [[.35,.45,0],[.45,1,.25]])box(t,[b[0]-d[1]*0+e*d[0],b[1]+e*d[1]],[-d[1],d[0]],1.5,e?.07:.5,h,H,0xa33a3c)
   box(t,[-833.5,-177.2],d,.7,.6,0,1.15,0xa05f38);box(t,[-838.8,-176.6],d,.7,.5,0,.4,0xc9c7c0)
  }
 }),
 near(-825,-184,t=>{ // evergreens at the north-west corner of the restaurant, 114-117 s
  for(const [u,v,h,r] of [[1.2,-LV-1.1,4.3,.75],[2.8,-LV-1.3,4.5,.8],[4.5,-LV-1.2,4.4,.75],[-.9,-LV-.2,2.6,.6]])thuja(t,at(u,v),h,r,0x48582f)
  thuja(t,at(-1,-LV+3.6),3.1,.42,0x2f4636);thuja(t,at(-1,-LV+5),2.1,.4,0x34503c);thuja(t,at(-1,-LV+13),2.4,1.15,0x2f4a30)
  for(const k of [1.6,7.5,9.5])shrub(t,at(-1,-LV+k),.9,.6,0x5a5640)
  if(!t.detail){const a=at(8,-LV-2.1);box(t,a,U,.9,.12,1.3,2.2,0x2a2b2c);for(const k of [-.35,.35])box(t,[a[0]+U[0]*k,a[1]+U[1]*k],U,.06,.06,-.2,1.4,0x2a2b2c);const s=0x8a857a;box(t,at(12.6,-LV-2.3),U,8.2,.24,-.6,.12,s)}
 }),
 near(-860,-166,t=>{ // outdoor gym and lone tree before the sheds, 106 s
  tree(t,[-861.5,-180],{h:6,r:2.9,form:'orchard'});shrub(t,[-855.5,-180],1.1);shrub(t,[-853,-181],.9)
  strip(t,[[-865,-153],[-871,-166.8],[-876.5,-179.5]],-1.9,1.9,.25,.25,asphalt,{tag:.51})
  if(!t.detail)for(const [i,[x,z]] of [[-863,-186],[-861.4,-187.2],[-859.8,-184.6],[-865.3,-188.5]].entries()){
   const c=i===3?0x3d4f7c:0xc9a832,y=t.ground(x,z),v=(a,h,b=0)=>[x+a,y+h,z+b];tube(t,v(0,-.1),v(0,1.5),.06,c,6);for(const k of [-.55,.55]){tube(t,v(0,1.2),v(k,.9,.2),.035,c,5);tube(t,v(k,.9,.2),v(k*1.2,.35,.3),.035,c,5);box(t,[x+k*1.2,z+.3],[1,0],.35,.3,.3,.38,0x33363a)}
  }
  pole(t,[-868.2,-190.5],{h:8,arm:[-.5,.8],color:0x4b443d})
 }),
 near(-858,-148,t=>{ // north side: poles, birch, bushes, 99-120 s
  pole(t,[-845.5,-157.8],{h:8.5,arm:[-.4,-.9],color:0x5d5750});pole(t,[-826,-164.5],{h:8,color:0x625c55})
  wires(t,[[-884,-141],[-845.5,-157.8],[-826,-164.5],[-800,-186.5]],{h:8.2,count:1,sag:.8})
  birch(t,[-850.5,-152],12.5,3.2);birch(t,[-867,-143.2],12,3)
  for(const [x,z,h,r] of [[-828,-155,8,3.3],[-811,-151,8.5,3],[-806,-141,8,2.9]])tree(t,[x,z],{h,r});for(const [x,z] of [[-808,-166.5],[-805.5,-164.5],[-801,-171]])shrub(t,[x,z],2)
 }),
 near(-795,-191,t=>{ // yard north of the block
  kerb(t,shift(N,-2.8,80,140).reverse(),.25)
  between(t,shift(N,-2.98,80,140),shift(N,-6,80,140),.23,.1,lawn)
  strip(t,N.slice(3,6),2.8,4.3,.2,.2,0x85817a)
  for(const [x,z,h,r] of [[-794,-181.5,7.5,2.8],[-783,-187,7,2.7],[-772,-191.5,8,2.9]])tree(t,[x,z],{h,r})
  strip(t,G,-2.6,2.6,.235,.235,asphalt,{tag:.51});between(t,shift(G,2.6,8,85),shift(G,4.6,8,85),.2,.1,lawn);between(t,shift(G,-2.6,14,85),shift(G,-4.6,14,85),.2,.1,lawn)
  strip(t,F,-2.6,2.6,.235,.235,asphalt,{tag:.51})
 }),
]
// Trees around the yards; positions estimated.
const trees=[[-852.5,-276,9,2.8],[-847.5,-282,9,2.8],[-812,-249,8,2.7],[-748,-192,8,2.7],[-796,-118,8.5,2.8],[-760,-122,8,2.7]]
export default {id:'s16',route:[[-766,-241],[-838,-208]],pave:false,buildings:[
 {at:[-816,-198],draw:imperator},{at:[-845,-195],draw:sheds},{at:[-850,-173],draw:painted},
 {at:[-852.6,-165.2],draw(p,t){const {ws}=hut(p,t,2.6,{roof:0x55504b,c:0xa9a499,over:.15});if(!t.detail)ws[0].face(.9,2,0,2,.04,0x5d5a55)}},
 {at:[-818,-161],draw:transformer},...blocks],props,trees}
