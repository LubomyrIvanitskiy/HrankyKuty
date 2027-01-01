// Survey drive 262-344 s: past the front of school 2, left down the courtyard lane,
// right along the service lane behind the avenue houses, left to the avenue.
// Seconds used: 262-268 (houses by the school), 270-296 (school yard, fence, barrier),
// 296-314 (courtyard), 314-337 (service lane), 338-342 (kiosk, white wall).
// Estimated: storey 2.8 m, fence heights, the exact places of trees, poles and the
// brick hut (absent from the map). Elevations facing away from the route were not
// filmed and continue the visible pattern.
import {block} from '../block.js?v=sv12'
import * as P from '../props.js?v=sv12'
const {box,tube,fence,pole,wires,bins,thuja,sign,hedge,shade}=P
const {hypot,max,min,abs,ceil}=Math
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
// --- Shared by s04 and s05 -------------------------------------------------
// Ground seen by a building on a slope: the floor level sits k of the way up, so the
// downhill plinth stays as low as filmed and the uphill side is dug in.
export function level(t,p,k=.35){
 const g=p.map(q=>t.ground(...q)),lo=min(...g),y=lo+(max(...g)-lo)*k
 return {...t,ground:(x,z)=>min(t.ground(x,z),y)}
}
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5;return v-Math.floor(v)}
// Brickwork in the near pass: darker courses and odd pale and dark brick patches, h0..h1 above the floor level.
export function courses(t,p,h0,h1,color,step=.36){
 if(!t.detail)return
 const y=top(t,p),S=p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 p.forEach((a,i)=>{
  const b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<2)return
  const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[d[1]*S,-d[0]*S]
  const face=(u,U,h,H,o,c,k)=>{const q=(s,h)=>[a[0]+d[0]*s+n[0]*o,y+h,a[1]+d[1]*s+n[1]*o];t.quad(q(u,h),q(U,h),q(U,H),q(u,H),c,1,k)}
  for(let h=h0+.2,j=0;h<h1-.1;h+=step,j++)face(0,L,h,h+.022,.008,color,.9+.04*(j%3))
  for(let j=0;j<L*1.5;j++){const u=rnd(j*3+i*31)*(L-2),h=h0+rnd(j*3+1+i*17)*(h1-h0-.7),w=.5+1.3*rnd(j*3+2),r=rnd(j*7+i);face(u,u+w,h,h+.15+.35*rnd(j*5),.014,r<.5?P.shade(color,1.1):color,r<.5?1:.93)}
 })
}
// Damp streaks and patched render on a plastered house, near pass.
export function worn(t,p,h0,h1,color){
 if(!t.detail)return
 const y=top(t,p),S=p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 p.forEach((a,i)=>{
  const b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<3)return
  const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[d[1]*S,-d[0]*S]
  for(let j=0;j<L*1.3;j++){
   const r=rnd(j*5+i*23),u=rnd(j*3+i*31)*(L-1.5),w=r<.6?.06+.12*rnd(j):.6+1.2*rnd(j),H=r<.6?h1-.1:h0+1+rnd(j*9)*(h1-h0-1),h=r<.6?H-.5-1.8*rnd(j*2):H-.4-.7*rnd(j*2)
   const q=(s,k)=>[a[0]+d[0]*s+n[0]*.012,y+k,a[1]+d[1]*s+n[1]*.012];t.quad(q(u,h),q(u+w,h),q(u+w,H),q(u,H),color,1,r<.6?.86:r<.8?1.05:.9)
  }
 })
}
// Points every `step` metres along a polyline: [x,z,right x,right z,distance].
export function rail(pts,step=3){
 const out=[];let s=0
 const seg=pts.slice(1).map((b,i)=>{const a=pts[i],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l,l]})
 pts.forEach((a,i)=>{
  const u=seg[i-1]||seg[i],v=seg[i]||u,x=u[0]+v[0],z=u[1]+v[1],l=hypot(x,z)||1,c=max(.5,(x*v[0]+z*v[1])/l)
  out.push([a[0],a[1],x/l/c,z/l/c,s]);if(!seg[i])return
  const n=max(1,ceil(v[2]/step));for(let j=1;j<n;j++){const k=j/n;out.push([a[0]+(pts[i+1][0]-a[0])*k,a[1]+(pts[i+1][1]-a[1])*k,v[0],v[1],s+v[2]*k])}
  s+=v[2]
 })
 return out
}
// Surface draped over the ground between two offsets (right positive), far pass only. Layers sit
// LIFT above the nominal height: the coarse terrain mesh otherwise shows through on slopes.
const LIFT=.035
export function band(t,pts,l,r,h,color,tag=1,step=2.5){
 if(t.detail)return
 const q=rail(pts,step),f=(v,s)=>typeof v==='function'?v(s):v,n=max(1,ceil(abs(f(r,q[q.length>>1][4])-f(l,q[q.length>>1][4]))/2.2))
 const at=([x,z,u,v,s],j)=>{const a=f(l,s),o=a+(f(r,s)-a)*j/n,X=x+u*o,Z=z+v*o;return [X,t.ground(X,Z)+h+LIFT,Z]}
 for(let i=1;i<q.length;i++)for(let j=0;j<n;j++)t.quad(at(q[i-1],j),at(q[i],j),at(q[i],j+1),at(q[i-1],j+1),color,tag)
}
// Concrete kerb stones, weathered and slightly uneven. gaps: [from,to] in metres along the line.
export function kerb(t,pts,off,{gaps=[],color=0x8f8c84,h=.27}={}){
 if(t.detail)return
 const q=rail(pts,2),at=([x,z,u,v],o,k)=>{const X=x+u*o,Z=z+v*o;return [X,t.ground(X,Z)+k,Z]}
 for(let i=1;i<q.length;i++){
  const a=q[i-1],b=q[i],m=(a[4]+b[4])/2;if(gaps.some(([c,d])=>m>c&&m<d))continue
  const e=off+Math.sign(off)*.17,H=h+.035*rnd(i*7+off),k=.88+.2*rnd(i*3+off*5)
  t.quad(at(a,off,.08),at(b,off,.08),at(b,off,H),at(a,off,H),color,1,k*.84);t.quad(at(a,off,H),at(b,off,H),at(b,e,H),at(a,e,H),color,1,k);t.quad(at(a,e,.02),at(b,e,.02),at(b,e,H),at(a,e,H),color,1,k*.8)
 }
}
// Grass under everything else: 3 m cells where the colour function gives a colour, finer
// where fine(x,z) says so.
export function turf(t,[x0,z0,x1,z1],color,fine=()=>false,h=.18){
 if(t.detail)return
 const p=(x,z)=>[x,t.ground(x,z)+h,z],put=(x,z,s,c)=>t.quad(p(x,z),p(x+s,z),p(x+s,z+s),p(x,z+s),c,2.2)
 for(let x=x0;x<x1;x+=3)for(let z=z0;z<z1;z+=3){
  if(!fine(x+1.5,z+1.5)){const c=color(x+1.5,z+1.5);if(c)put(x,z,3,c);continue}
  for(const a of [0,1.5])for(const b of [0,1.5]){const c=color(x+a+.75,z+b+.75);if(c)put(x+a,z+b,1.5,c)}
 }
}
// Irregular flat patch: puddles (tag 1.5 mirrors the sky), mud, pale grit, bare soil.
export function blot(t,[x,z],[dx,dz],a,b,h,color,tag=1,n=11){
 if(t.detail)return
 const l=hypot(dx,dz)||1;dx/=l;dz/=l
 const q=i=>{i%=n;const c=i*2*Math.PI/n,k=.8+.34*rnd(i*3+x),u=a*k*Math.cos(c),v=b*k*Math.sin(c),X=x+dx*u-dz*v,Z=z+dz*u+dx*v;return [X,t.ground(X,Z)+h+LIFT,Z]}
 for(let i=0;i<n;i++)t.tri(q(i),q(i+1),[x,t.ground(x,z)+h+LIFT,z],color,tag)
}
export const puddle=(t,o,d,a=1.1,b=.5,h=.185)=>{blot(t,o,d,a*1.2,b*1.5,h-.006,0x77746f,1,15);blot(t,o,d,a*.9,b*.85,h+.004,0x868b8f,1,15)}
// Word painted on the asphalt, read by someone driving along d.
export function school(t,[x,z],[dx,dz],h=.19){
 if(t.detail)return
 const glyphs=[['0682','17'],['06','42','48'],['02860'],['618'],['618','35']],w=(u,v)=>{const X=x+dx*v+dz*u,Z=z+dz*v-dx*u;return [X,t.ground(X,Z)+h+LIFT,Z]}
 glyphs.forEach((lines,i)=>{const pt=n=>[(i-2)*.74+(n%3-1)*.24,(1-Math.floor(n/3))*.8]
  for(const line of lines)for(let j=1;j<line.length;j++){const [a,b]=pt(+line[j-1]),[c,d]=pt(+line[j]),L=hypot(a-c,b-d),u=(b-d)*.055/L,v=(c-a)*.055/L;t.quad(w(a+u,b+v),w(a-u,b-v),w(c-u,d-v),w(c+u,d+v),0xd8d7d2)}})
}
// Old asphalt: repairs, cracks and leaf litter swept to the kerbs. hw is half the width.
export function aged(t,pts,hw,h=.19,color=TAR){
 const q=rail(pts,1.5)
 q.forEach(([x,z,u,v],i)=>{
  const r=rnd(i*3+x),o=(rnd(i*5+z)-.5)*1.5*hw,d=[-v,u]
  if(!t.detail){if(r<.42)blot(t,[x+u*o,z+v*o],d,.7+1.8*rnd(i),.35+.7*rnd(i*2),h-.006,shade(color,.94+.1*rnd(i*7)),1,9);return}
  if(r>.45){let a=[x+u*o,z+v*o],w=rnd(i*9)*6.3;for(let k=0;k<5;k++){const b=[a[0]+.5*Math.cos(w),a[1]+.5*Math.sin(w)],n=[-.012*Math.sin(w),.012*Math.cos(w)],P=(p,s)=>[p[0]+n[0]*s,t.ground(...p)+h+LIFT+.004,p[1]+n[1]*s];t.quad(P(a,-1),P(b,-1),P(b,1),P(a,1),0x4e4d4b);a=b;w+=(rnd(i*11+k)-.5)*1.6}}
  for(const s of [-1,1])for(let k=0;k<3;k++){const m=s*(hw-.05-.3*rnd(i*13+k+s)**2),e=(rnd(i*17+k)-.5)*1.4,X=x+u*m-v*e,Z=z+v*m+u*e,y=t.ground(X,Z)+h+LIFT+.006,c=.02+.035*rnd(i+k);t.tri([X-c,y,Z],[X+c,y,Z+c],[X,y,Z-c*1.6],k?0x6b5a42:0x554b3c)}
 })
}
// Satellite dish on a wall: at height h above the floor level, n points away from the wall.
export function dish(t,y,[x,z],[nx,nz],h,r=.42){
 if(t.detail)return
 const c=[x+nx*.5,y+h,z+nz*.5],q=i=>{const a=i*Math.PI/4;return [c[0]-nz*r*Math.cos(a)+nx*.08,c[1]+r*Math.sin(a),c[2]+nx*r*Math.cos(a)+nz*.08]}
 P.tube(t,[x,y+h-.15,z],c,.025,0x77787a,3)
 for(let i=0;i<8;i++)t.tri(q(i),q(i+1),c,0xc3c4c2,1,.92)
}
// Leafless bush. Falls back to a short hedge with an older plant library.
export const bush=(t,o,h,r=h*.6,color=0x5f5147)=>P.shrub?P.shrub(t,o,h,r,color):P.hedge(t,[[o[0]-r*.5,o[1]],[o[0]+r*.5,o[1]]],{h:h*.8,w:r,color})
// Row of see-through bushes, for hedges nobody has clipped for years.
export function thicket(t,pts,{h=1.3,w=1,color=0x5c5048,step=.85}={}){
 const q=rail(pts,step);q.forEach(([x,z,u,v],i)=>{const o=(rnd(i*5+x)-.5)*w*.5;bush(t,[x+u*o,z+v*o],h*(.8+.35*rnd(i*3+z)),w*(.45+.25*rnd(i+x)),i%3?color:shade(color,.86))})
}
export const rough=(t,pts,o)=>P.verge?.(t,pts,o)
export const LAWN=0x67694a,DRY=0x736c50,MUD=0x746c5f,SOIL=0x564c40,TAR=0x828281
// ---------------------------------------------------------------------------
// Position along a leg of the route: s metres from its start, r metres to the right.
const leg=([a,b],[c,d])=>{
 const l=hypot(c-a,d-b),x=(c-a)/l,z=(d-b)/l
 const f=(s,r=0)=>[a+x*s+z*r,b+z*s-x*r]
 f.dir=[x,z];f.right=[z,-x];f.back=[-x,-z];f.left=[-z,x]
 return f
}
const route=[[-2121,190],[-2215,245],[-2265,183],[-2337,233],[-2361,201]]
const [A,C,D,E]=route.slice(1).map((p,i)=>leg(route[i],p))
const white=0xd3d4d0
// Hipped roof over a four-cornered outline, with eaves.
function hip(t,p,h,{rise=2.4,over=.7,color=0x55534f,inset=6,chimneys=0}={}){
 if(t.detail)return
 const y=top(t,p)+h,q=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])?p:[p[1],p[2],p[3],p[0]]
 const c=[0,1].map(k=>q.reduce((s,v)=>s+v[k]/4,0)),L=hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),W=hypot(q[2][0]-q[1][0],q[2][1]-q[1][1])
 const d=[(q[1][0]-q[0][0])/L,(q[1][1]-q[0][1])/L],n=[(q[2][0]-q[1][0])/W,(q[2][1]-q[1][1])/W]
 const at=(a,b,k)=>[c[0]+d[0]*a+n[0]*b,y+k,c[1]+d[1]*a+n[1]*b],l=L/2+over,w=W/2+over,r=L/2-inset
 t.quad(at(-l,-w,0),at(l,-w,0),at(r,0,rise),at(-r,0,rise),color,1,.95)
 t.quad(at(l,w,0),at(-l,w,0),at(-r,0,rise),at(r,0,rise),color,1,.85)
 t.tri(at(l,-w,0),at(l,w,0),at(r,0,rise),color,1,.78);t.tri(at(-l,w,0),at(-l,-w,0),at(-r,0,rise),color,1,.9)
 t.quad(at(-l,-w,-.02),at(l,-w,-.02),at(l,w,-.02),at(-l,w,-.02),0x3f3e3b,1,.7)
 for(let i=0;i<chimneys;i++){const o=at((i+.5)/chimneys*L*.8-L*.4,1.6,0);box({...t,ground:()=>y},[o[0],o[2]],n,2.6,.7,rise*.4,rise+1.4,0xa7a297)}
}
// Welded picket fence of the school: pairs of bars joined by a hoop under the top rail.
function pickets(t,pts,{h=1.7,color=0xb9bdc4}={}){
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/2.6)),d=[b[0]-a[0],b[1]-a[1]]
  const strip=(u,v,h0,h1,c=1)=>{const p=mix(a,b,u/L),q=mix(a,b,v/L),y=t.ground(...p),Y=t.ground(...q);t.quad([p[0],y+h0,p[1]],[q[0],Y+h0,q[1]],[q[0],Y+h1,q[1]],[p[0],y+h1,p[1]],color,1,c)}
  if(!t.detail){for(let j=0;j<=n;j++)box(t,mix(a,b,j/n),d,.08,.08,-.2,h+.06,color);for(let j=0;j<n;j++){strip(j*L/n,(j+1)*L/n,h-.06,h);strip(j*L/n,(j+1)*L/n,.12,.17)};continue}
  for(let j=0,m=Math.round(L/.32);j<m;j++){const u=(j+.5)*L/m;strip(u-.09,u-.06,.15,h-.25);strip(u+.06,u+.09,.15,h-.25);strip(u-.09,u+.09,h-.28,h-.25);strip(u-.015,u+.015,h-.25,h-.05)}
 }
}
// Plastered wall with pillars, caps and the inverted triangle relief.
function wall(t,pts,color,relief,cap){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/3.6)),d=[b[0]-a[0],b[1]-a[1]]
  for(let j=0;j<=n;j++){const o=mix(a,b,j/n);box(t,o,d,.5,.5,-.3,2,color);box(t,o,d,.62,.62,2,2.12,cap)}
  for(let j=0;j<n;j++){
   const o=mix(a,b,(j+.5)/n);box(t,o,d,L/n,.24,-.4,1.65,color);box(t,o,d,L/n,.36,1.65,1.75,cap)
   const y=t.ground(...o),u=[d[0]/L,d[1]/L]
   for(const s of [-.14,.14]){const q=(k,h)=>[o[0]+u[0]*k-u[1]*s,y+h,o[1]+u[1]*k+u[0]*s];t.tri(q(-.7,1.6),q(.7,1.6),q(0,1),relief,1,.9)}
  }
 }
}
// Panel lying on a wall of a building, from a to b in plan, h0..h1 above the building base.
function patch(t,p,a,b,h0,h1,color,out=.06){
 const y=top(t,p),l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*out,-(b[0]-a[0])/l*out],g=([x,z],h)=>[x+n[0],y+h,z+n[1]]
 t.quad(g(a,h0),g(b,h0),g(b,h1),g(a,h1),color,1,.92)
}
// Block on its slope, with brick courses or worn render and an optional hipped roof.
const house=(spec,roof,{k=.35,brick,dishes=[]}={})=>(p,w)=>{
 const t=level(w,p,k);block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail)
 const H=(spec.plinth??.8)+spec.floors*2.8,y=top(t,p);(brick?courses:worn)(t,p,spec.plinth??.8,H,brick||spec.wall)
 if(roof)hip(t,p,H+.2,roof)
 // dishes: [edge index, fraction along it, height]
 const S=p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 for(const [i,q,h] of dishes){const a=p[i],b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);dish(t,y,mix(a,b,q),[(b[1]-a[1])/l*S,-(b[0]-a[0])/l*S],h)}
}
const buildings=[
 // Ochre brick house with plaster patches opposite the school.
 {at:[-2166,201],draw(p,w){
  const t=level(w,p),s={floors:4,wall:0xaf9a7b,base:0x8d8a84,trim:0x817c74,frames:[0xf0f0ee],balcony:[white,0xbfc1c0,0x8c8a83,white,0x6d4a46],face:A(30),
   front:['wwswwwwwswwwwwsww','gwswgwgwswbwgwswg','gwswbwgwswgwbwswg','gwswgwbwswgwgwswb'],back:'wwwwwwwwwwwwwwwww',end:'.w.w.'}
  block(s,p,t.ground,t.quad,t.tri,t.fill,t.detail);courses(t,p,.8,12,0xa8906f)
  const e=p[2],f=p[3],n=p[1],y=top(t,p)
  for(const o of [-.05,.05]){
   if(t.detail){patch(t,p,mix(e,f,.38),mix(e,f,.44),5,5.5,0xe4e4e1,o*5);continue}
   patch(t,p,mix(e,f,.64),e,-.6,3.25,0xcfcbc8,o);patch(t,p,e,n,-.6,3.3,0xcbc8c5,o*.9)
   patch(t,p,e,f,3.25,3.38,0x6b645c,o*1.3)
  }
  if(t.detail)return
  // Two-storey enclosed bay at the eastern corner, its slate lid and a brick chimney row.
  const q={...t,ground:()=>y},m=mix(e,n,.045),d=[n[0]-e[0],n[1]-e[1]],at=k=>[m[0]+.52*k,m[1]+.85*k]
  box(q,at(.7),d,3.8,1.5,-.9,3.3,0xcac8c6);box(q,at(.8),d,4.1,1.7,3.3,6.1,0xb9bcbc);box(q,at(.9),d,4.4,2.1,6.1,6.22,0x4c4a48);box(q,at(.85),d,4.3,2,3.2,3.34,0x56534f)
  for(const [u,h,w] of [[-.9,1.3,.8],[.9,1.3,1.1],[-.5,4.2,1],[1.1,4.2,.9]]){const o=at(1.5);box(q,[o[0]+d[0]/54.8*u+.05,o[1]+d[1]/54.8*u+.1],d,w,.06,h,h+1.35,0xeeeeea);box(q,[o[0]+d[0]/54.8*u+.09,o[1]+d[1]/54.8*u+.16],d,w-.16,.06,h+.08,h+1.27,0x46525a)}
  for(const k of [.12,.34,.58,.82]){const o=mix(mix(p[0],p[3],.5),mix(n,e,.5),k);box(q,o,d,1.1,.7,12,13.6,0xa39a8c)}
 }},
 // Red-brown brick house at the corner of the courtyard lane.
 {at:[-2219,182],draw(p,w){
  const t=level(w,p),s={floors:4,wall:0xa08f79,base:0x918b83,trim:0x77706a,balcony:[0xbfc2c2,white,0xa9aaa5,white],face:[-2200,215],end:'.w..w.'}
  s.front=['wwswwwwwswwwwwsww','bwswgwbwswgwgwswg','gwswbwgwswgwbwswb','bwswgwbwswbwgwswg'];s.back=['wwwwwwwwwwwwwwwww','gwwwgwbwwwgwgwwwg']
  block(s,p,t.ground,t.quad,t.tri,t.fill,t.detail);courses(t,p,.8,12,0x97836c)
  const a=p[0],b=p[1]
  for(const o of t.detail?[]:[-.045,.045])patch(t,p,b,mix(b,a,.5),9.2,12,0xbfc3c5,o)
  // Grey metal lock-up against the end wall.
  const q={...t,ground:()=>top(t,p)},o=[a[0]*.86+b[0]*.14-.75,a[1]*.86+b[1]*.14+.48],d=[b[0]-a[0],b[1]-a[1]]
  if(!t.detail){box(q,o,d,2.6,1.6,-.9,2.9,0xa9acac);box(q,o,d,2.9,1.9,2.9,3,0x6b6c6b)}
  else box(q,[o[0]-.7,o[1]+.43],d,.9,.06,1.3,2.4,0x4a5357)
  if(!t.detail)for(const k of [.2,.5,.8]){const c=mix(mix(p[0],p[1],.5),mix(p[3],p[2],.5),k);box(q,c,[p[3][0]-a[0],p[3][1]-a[1]],1.1,.7,12,13.5,0x8d8983)}
 }},
 // Grey plastered house behind the picket fence, glazed balcony stack at the near corner.
 {at:[-2260,219],draw:house({floors:4,wall:0xa9a69a,base:0x9a978e,trim:0x77736c,roof:'hip',face:C(50),balcony:[0x8f9898,white,0x5f4247,0x7b8070,white,0x6b6f70],
  front:['wwswwwwwswww','gwswbwgbwswg','gwswgwbgwswb','gwswgwgbwswg'],back:'wwwwwwwwwwww',end:'.w.w.'},{rise:1.7,over:.9,chimneys:3},
  {dishes:[[2,.12,5.2],[2,.16,7.7],[2,.2,6.3],[2,.33,4.3],[2,.4,7.4],[2,.55,5],[0,.2,5.2]]})},
 // Long grey house closing the courtyard lane.
 {at:[-2277,168],draw:house({floors:4,wall:0xa5a294,base:0x94918a,trim:0x85817a,face:D(10),balcony:[white,0x86898a,0xb9bbb9,0x5f3a42,white,0x8095a3],frames:[0xeeeeea,0xeeeeea,0xeeeeea,0x6a4f3e],
  front:['wwswwwwwswwwwwsww','gwswbwbwswbwbwswg','bwswgwgwswbwgwswb','gwswgwbwswgwgwswg'],back:'wwwwwwwwwwwwwwwww',end:'.w..w.',door:0x6b7078},null,{k:.5,dishes:[[0,.3,4.6],[0,.72,7.2]]})},
 // Ochre brick house, end-on to the service lane, dishes on the end wall.
 {at:[-2293,245],draw:house({floors:4,wall:0xb39d7d,base:0x928d85,trim:0x7c756c,front:['.wwwwwwwwwww.','.gwwgwwgwwwg.','.gwwgwwbwwgg.','.gwwbwwgwwgg.'],back:'.wwwswwwswww.',end:['.w.w','.w.w'],balcony:[white,0xdfe0dc,0xcfd2d0],face:D(45,30),roof:'hip'},
  {chimneys:3,rise:2.6,over:.9},{brick:0xa98f6b,dishes:[[0,.3,4.7],[0,.45,7.9],[0,.66,5.2],[0,.7,7.4],[0,.3,7.2],[0,.62,10.2],[1,.1,5.1]]})},
 // White-grey render worn down to the brick under the eaves.
 {at:[-2325,272],draw(p,w){
  house({floors:4,plinth:.35,wall:0xb3b3aa,base:0xc2c2bb,trim:0x7a675a,roof:'hip',face:[-2300,255],front:'WwWWwWWwWWwW',back:'wgwswgwgwswg',end:'..n.',frames:[0xeeeeea,0xeeeeea,0x6f5b4d]},{rise:1.5,over:.35,color:0x5d5a56},{k:.25,dishes:[[0,.3,4.2],[0,.36,4.3],[0,.42,7],[0,.5,7.6]]})(p,w)
  const t=level(w,p,.25);if(t.detail)return
  const n=[[0,1,0,.55,10.9],[0,1,.55,.8,11.2],[0,1,.8,1,10.5],[0,1,.93,1,4.6],[1,2,0,.06,4.3],[3,0,.93,1,3.9]]
  for(const [i,j,a,b,h] of n)for(const o of [-.03,.03])patch(t,p,mix(p[i],p[j],a),mix(p[i],p[j],b),h,h>8?11.55:h+1.1,0xa08672,o)
 }},
 {at:[-2357,298],draw:house({floors:4,plinth:.5,wall:0x9c9b94,base:0x84827b,trim:0x77746d,face:[-2335,285],front:'wwwwwwwwwww',back:'gwswggwswg',end:'.w.w.',roof:'hip'},{rise:2.8,over:.8,chimneys:2},{k:.25,dishes:[[0,.5,5.3],[0,.52,8],[0,.44,6.4]]})}
]
// --- Two houses whose avenue fronts belong to section s06. Their lane sides are drawn
// here as skins a few centimetres in front of the walls.
const T=[[-2310.3,200.8],[-2319.1,190.7],[-2344.9,212.1],[-2336.2,222.1]],F=[[-2399.4,253.5],[-2391,264],[-2348.5,230.3],[-2357.2,220.2]]
// Wall frame: u runs from a (left, seen from outside) to b, o is the distance in front of the wall.
function plane(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[d[1],-d[0]]
 const at=(u,h,o)=>[a[0]+d[0]*u+n[0]*o,y+h,a[1]+d[1]*u+n[1]*o]
 const face=(u,U,h,H,o,c,k=.95)=>t.quad(at(u,h,o),at(U,h,o),at(U,H,o),at(u,H,o),c,1,k)
 const solid=(u,U,h,H,o,O,c)=>{face(u,U,h,H,O,c);for(const q of [u,U])t.quad(at(q,h,o),at(q,h,O),at(q,H,O),at(q,H,o),c,1,.76);t.quad(at(u,H,o),at(U,H,o),at(U,H,O),at(u,H,O),c);t.quad(at(u,h,o),at(U,h,o),at(U,h,O),at(u,h,O),c,1,.6)}
 const win=(m,w,h,H,parts=2,o=.16,frame=0xe6e5e0)=>{if(!t.detail){face(m-w/2,m+w/2,h,H,o+.02,0x4b5254);return}face(m-w/2,m+w/2,h,H,o+.04,frame);for(let i=0;i<parts;i++)face(m-w/2+i*w/parts+.06,m-w/2+(i+1)*w/parts-.05,h+.07,H-.07,o+.055,0x46525a)}
 return {L,at,face,solid,win}
}
// Trade building, 313-330 s: cream and taupe panels, small square windows under a deep dark eave.
function tradeSkin(t){
 const y=top(t,T),cream=0xcbc8b6,taupe=0x9a928d,H=6.47
 const end=plane(t,T[1],T[0],y),side=plane(t,T[0],T[3],y)
 if(!t.detail){
  for(const [w,c] of [[end,[taupe,cream,cream,taupe]],[side,[taupe,cream,cream,taupe,cream,cream,taupe,cream,taupe]]])c.forEach((v,i)=>{const a=w.L*i/c.length,b=w.L*(i+1)/c.length;w.face(a-(i?0:.16),b+(i<c.length-1?0:.16),-1.5,H,.16,v,w===end?.97:.93)})
  // Dark eave board and box gutter along the lane, downpipes.
  side.solid(-.7,side.L+.7,H-.05,H+.28,.16,1.15,0x3a3a3b);side.solid(-.7,side.L+.7,H+.1,H+.24,1.15,1.28,0x2b2b2d)
  for(const u of [.1,side.L*.45,side.L*.8])side.solid(u,u+.1,2.6,H,.17,.28,0xa4a7a8)
  t.quad(side.at(-.7,H+.26,1.1),side.at(side.L+.7,H+.26,1.1),side.at(side.L+.1,H+1.95,.1),side.at(-.1,H+1.95,.1),0x444446,2)
  // Lean-to clad in anthracite sheet with a pale crest.
  const u=.9,U=side.L*.66,q=side.at
  t.quad(q(u,-1.5,2.7),q(U,-1.5,2.7),q(U,2.5,2.7),q(u,2.5,2.7),0x35383d);t.quad(q(u,3.3,.16),q(U,3.3,.16),q(U,2.5,2.9),q(u,2.5,2.9),0x55585b,2)
  for(const k of [u,U])t.quad(q(k,-1.5,.16),q(k,-1.5,2.7),q(k,2.5,2.7),q(k,3.3,.16),0x3b3e43,1,.9)
  side.solid(u,U,2.42,2.56,2.7,2.95,0xb9bbba)
 }else for(let k=1.2;k<side.L*.66;k+=.5)side.face(k,k+.03,-1,2.42,2.715,0x2b2e32)
 for(let i=0;i<10;i++)side.win((i+.55)*side.L/10,i?.75:1.5,4.55,5.5,i?1:2)
 end.win(end.L*.1,1.2,1.2,2.3)
}
// Street house, 325-340 s: grey render over a whitewashed pink ground floor, garage-like doors,
// balcony stacks, ribbed panels and a patch of new insulation on the end wall.
function houseSkin(t){
 const s=.13,n=[.622,.784],m=[.784,-.622] // outward of the lane side and of the end wall
 const p=[[F[0][0]+m[0]*.4,F[0][1]+m[1]*.4],[F[1][0]+m[0]*.4+n[0]*s,F[1][1]+m[1]*.4+n[1]*s],[F[2][0]+m[0]*s+n[0]*s,F[2][1]+m[1]*s+n[1]*s],[F[3][0]+m[0]*s,F[3][1]+m[1]*s]]
 // The avenue side steps back inside the model of section s06.
 p[0]=[p[0][0]+n[0]*.4,p[0][1]+n[1]*.4];p[3]=[p[3][0]+n[0]*.4,p[3][1]+n[1]*.4]
 const y=top(t,F)
 block({floors:4,storey:2.9,plinth:.9,roof:'flat',parapet:.02,wall:0xa29f95,base:0xc6c0be,band:0xc8c2c0,trim:0x8a8780,roofColor:0x5f5b58,face:[-2340,260],door:0x4a3b3c,awning:0x7f7b76,
  balcony:[0xd6d7d4,0x4c4b4b,0xd6d7d4,0x7f96a8,white],frames:[0xeeeeea,0xeeeeea,0xeeeeea,0x5d4a40],
  front:['dwdwdwdwdwdwdwdw','gwbwsgwbwwgwsbwg'],back:'.',end:['.','...','...','...']},p,(x,z)=>z>258?y:min(y,t.ground(x,z)),t.quad,t.tri,()=>{},t.detail)
 const e=plane(t,F[3],F[2],y),o=s+.07
 if(!t.detail){
  e.face(0,e.L+.13,-1.5,3.75,o,0xcbc6c4,.97);e.solid(0,e.L+.13,3.72,3.82,o,o+.1,0x8f8b86)
  e.face(0,e.L*.33,3.82,7.2,o+.02,0xc9cbca)
  for(const u of [.55,.97])e.solid(e.L*u-.06,e.L*u+.06,-.5,11,o,o+.12,0x55524e)
  const f=plane(t,F[2],F[1],y);f.face(.2,3.2,-.6,2.2,s+.03,0xc4bf9b);for(const u of [4.6,18,31])f.solid(u,u+.12,-.3,12.3,s,s+.14,0x5b5a58)
 }else{
  for(const [a,b,h,H] of [[.36,.6,4.1,6.1],[.1,.5,7.6,9.2],[.1,.5,10.2,11.6]])for(let k=h;k<H;k+=.17)e.face(e.L*a,e.L*b,k,k+.07,o+.02,0x8e8b82)
  for(let i=-4;i<=4;i++){const c=e.L*.7;t.quad(e.at(c+i*.05-.012,1.2,o+.1),e.at(c+i*.05+.012,1.2,o+.1),e.at(c+i*.19+.012,2.4,o+.1),e.at(c+i*.19-.012,2.4,o+.1),0xd4d3cd)}
 }
 e.win(e.L*.7,1.7,1.2,2.4,2,o);e.win(e.L*.18,1,4.7,6.1,1,o+.02)
 for(const h of [4.6,7.5,10.4])e.win(e.L*.74,1.7,h,h+1.45,3,o,0x7a5a3c)
 for(const h of [7.5,10.4])e.win(e.L*.26,1.5,h,h+1.45,2,o)
}
const bare=(f,...l)=>l.map(([s,r,h=11,w=2.6])=>[...f(s,r).map(v=>+v.toFixed(1)),h,w])
// The school yard is planted densely, as at 267-283 s.
const trees=[
 ...bare(A,[24,9,7,2],[36,13,12],[47,16,14,3],[56,13,12],[62,22,13],[67,12.5,13,3],[74,20,12],[79,8,12],[30,26],[50,27,14],[14,20,14],[20,28,13],[112,7.5,11],
  [8,15,13],[4,24,14,3],[26,37,13],[56,36,13],[70,30,13,3],[48,52,14,3],[75,14,10,2.2]),
 ...bare(C,[9,7.5,12,3],[14,13,11],[21,6.6,12,3.2],[33,7.5,6,2],[39,8,5,1.7],[47,6.6,8,3],[56,6.3,5,1.5],[66,5.5,6,1.7],[65,-7,7,2.4],[57,-5.4,6,2.4],[69,-13,6,2]),
 ...bare(D,[16,8.5,7,2.6],[22,6.5,8,3],[32,9,7,2.6],[41,7.6,8,3.1],[49,12,6,2.2],[56,9,6,2.4],[63,11,7,2.6],[68,7.5,5,1.9],[76,9,5,2],[88,8.6,13,2.6],[97,14,15,2.4],[103,10,14,2.4],[112,8,14,2.8],[108,-7.2,10,2.6],[118,-6,11,2.8],[10,-7.5,7,2.2],[-10,5,6,2.2])
]
const prop=(at,draw)=>({at,draw}),inside=(p,x,z)=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))y=!y}return y}
const near=(x,z)=>{let d=1e9;for(let i=1;i<route.length;i++){const [a,b]=route[i-1],u=route[i][0]-a,v=route[i][1]-b,k=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=min(d,hypot(x-a-u*k,z-b-v*k))}return d}
const yard=[A(-4,8),A(-8,62),A(40,92),A(93,70),A(93,8)],avenue=[[-2301,142],[-2386,211],[-2350,256],[-2290,214]]
const green=(x,z)=>{
 const d=near(x,z);if(d<1.1||x>-2116)return 0
 if(inside(yard,x,z))return inside([A(20,8),A(20,60),A(74,60),A(74,8)],x,z)?0x66684a:LAWN
 if(d>40||x<-2352&&z<252||z<172-.62*(x+2276)*.9&&x<-2276&&z<190)return 0
 return LAWN
}
const grass=(at,b)=>prop(at,t=>turf(t,b,green,(x,z)=>near(x,z)<13))
const aEnd=A(108.9),lane=[D(5),D(20),D(40),D(60),D(87.7)]
const props=[
 // --- Ground: grass, asphalt, kerbs, footpaths, mud and puddles.
 grass([-2150,262],[-2223,183,-2100,333]),grass([-2250,200],[-2316,144,-2223,270]),grass([-2330,250],[-2406,183,-2316,309]),
 prop(A(50,0),t=>{
  // School lane: wet pale asphalt between worn kerbs, open to the parking bay and the school gate.
  band(t,[A(0),A(108)],-2,2,.165,TAR);aged(t,[A(1),A(107)],2);kerb(t,[A(1),A(110)],2.05,{gaps:[[13,31],[78,88],[103,112]]});kerb(t,[A(1),A(104)],-2.05,{gaps:[[88,93]]})
  school(t,A(4.5),A.dir)
  band(t,[A(0),A(13)],2.25,6,.2,LAWN,2.2);band(t,[A(31),A(77)],2.25,6,.2,LAWN,2.2);band(t,[A(1),A(103)],-6,-2.25,.2,LAWN,2.2);band(t,[A(90),A(103)],2.25,4.4,.2,LAWN,2.2)
  // Gravel parking bay beside the school-children sign, 265-271 s.
  band(t,[A(13),A(31)],2.05,8.2,.15,0x6d6962);blot(t,A(22,8),A.dir,10,2,.16,0x655f54);puddle(t,A(24,3.4),A.dir,1.3,.5)
  for(const [s,r,a,b] of [[36,6,3.4,1.2],[58,7,4,1.3],[70,-3.2,2.5,.5],[10,-4,2,.7]])blot(t,A(s,r),A.dir,a,b,.145,0x6a644f,2.2)
 }),
 prop(A(89,20),t=>{
  // Asphalt yard along the school front with a whitewashed border and low lattice fences, 280-286 s.
  band(t,[A(83,2),A(86,9),A(88.5,20),A(88.5,58)],-2.1,2.1,.16,0x7c7b7c)
  for(const r of [-2.2,2.2])kerb(t,[A(86,9),A(88.5,20),A(88.5,58)],r,{color:0xc9c9c4,h:.26})
  for(const [s,a,b] of [[92.2,24,50],[85.4,16,44]])fence(t,[A(s,a),A(s,b)],{type:'mesh',h:.55,color:0xc8cacb,post:1.6})
  hedge(t,[A(84.6,18),A(84.6,30)],{h:1,w:1.1,color:0x5f5047});hedge(t,[A(84.6,34),A(84.6,46)],{h:.9,w:1,color:0x5f5047})
  for(const r of [20,27,35])bush(t,A(82.5,r),1.1,.8,0x5f5047)
 }),
 // Back yard of the school: two flights of dark steps up to the hall, 289-292 s.
 prop([-2214,262],t=>{
  const u=[-.5,.866],v=[.866,.5]
  band(t,[[-2207,246],[-2212,256]],-1.3,1.3,.16,0x737272)
  // The yard steps up by about a metre here; the terrain model is flat, so the bank is a low mound.
  if(t.detail)return
  const o=[-2214.5,258.5],rise=(a,b)=>1.15*(a<3.6?max(0,a)/3.6:a<7?1:max(0,1-(a-7)/8))*min(1,max(0,(7-abs(b-1))/2.5)),P=(a,b,k=.16)=>{const x=o[0]+u[0]*a+v[0]*b,z=o[1]+u[1]*a+v[1]*b;return [x,t.ground(x,z)+rise(a,b)+k,z]}
  for(let a=-.4;a<15;a+=1.6)for(let b=-6;b<8;b+=2)t.quad(P(a,b),P(a+1.6,b),P(a+1.6,b+2),P(a,b+2),LAWN,2.2)
  for(const [m,w] of [[0,2.1]]){
   for(let i=0;i<9;i++){const a=i*.4,q=(a,b,h)=>{const r=P(a,b,0);r[1]=P(0,m,0)[1]+h;return r},h=.17*(i+1)
    t.quad(q(a,m-w,h-.17),q(a,m+w,h-.17),q(a,m+w,h),q(a,m-w,h),0x3f3d3b);t.quad(q(a,m-w,h),q(a,m+w,h),q(a+.42,m+w,h),q(a+.42,m-w,h),0x6b6964)
    for(const e of [-w,w])t.quad(q(a,m+e,-.1),q(a+.42,m+e,-.1),q(a+.42,m+e,h),q(a,m+e,h),0x7b7871)}
   for(const e of [-w-.1,w+.1])tube(t,P(0,m+e,1),P(3.6,m+e,1.1),.03,0x55564f,4)
  }
 }),
 prop(C(40,0),t=>{
  band(t,[C(-1),C(79.6)],-2.05,2.05,.17,TAR);aged(t,[C(1),C(79)],2.05);school(t,C(15),[-C.dir[0],-C.dir[1]],.2)
  kerb(t,[C(5),C(77)],2.1,{gaps:[[19,25]]});kerb(t,[C(2),C(36)],-2.1);kerb(t,[C(50),C(74)],-2.1)
  // Rounded kerbs where the cross lane joins, 303 s.
  kerb(t,[C(38),C(38.6,-3.2),C(38,-6)],0.01);kerb(t,[C(52,-2.1),C(49,-3.2),C(47.6,-5.5)],-.01)
  band(t,[C(42.7,-1),C(43.3,-20)],-2.3,2.3,.155,0x848384)
  band(t,[C(44,-18),[-2143.8,150.8]],-1.9,1.9,.17,0x7d7c7b);band(t,[C(26,2),[-2262,250.6],[-2317.1,296.9]],-1.9,1.9,.17,0x7d7c7b)
  // Trodden path across the corner lawn and worn soil under the shrubs.
  band(t,[C(51,-3),C(56,-8),C(64,-12),C(73,-14)],-.5,.5,.155,0x8b8474)
  blot(t,C(58,6),C.dir,11,3,.145,SOIL,2.2);blot(t,C(30,5),C.dir,5,1.6,.145,0x646049,2.2);blot(t,C(20,-5),C.dir,6,1.8,.145,DRY,2.2)
  band(t,[C(-1),[-2221.9,251.8],[-2225.3,256.4],[-2234,284],[-2197,349.2]],-2.1,2.1,.16,0x7f7e7c);puddle(t,[-2218,248],[-.7,.6],1.5,.5,.19);kerb(t,[[-2223.6,256],[-2231,279]],2.3)
  // Verges lie just under the kerb tops.
  band(t,[C(0),C(19)],2.25,6,.2,LAWN,2.2);band(t,[C(25),C(76)],2.25,5,.2,LAWN,2.2);band(t,[C(3),C(37)],-5.5,-2.25,.2,LAWN,2.2);band(t,[C(50),C(73)],-5,-2.25,.2,LAWN,2.2)
  puddle(t,C(41,-1.6),C.right,1.6,.5,.195)
 }),
 // Apron before the long house, then the rutted lane behind the avenue houses.
 prop(D(4,0),t=>{
  band(t,[D(-44),D(6)],-3.6,2.4,.16,0x7f7d7b);band(t,[D(13,-3),D(24,-3)],-5.5,1.2,.2,0x77726a)
  kerb(t,[D(-26),D(10)],-3.7,{gaps:[[11,17],[29,34]]})
  band(t,[D(5),D(14)],-2.6,2.3,.172,TAR)
 }),
 prop(D(50,0),t=>{
  band(t,lane,s=>-2.5-.3*Math.sin(s*.4),s=>2.3+.35*Math.sin(s*.3)+(s>24&&s<34?1.6:0),.165,0x857f76);aged(t,[D(12),D(92)],2.3,.185,0x837c72);aged(t,[D(12.7),D(92)],2,.187,0x746d63)
  // Wheel ruts come and go; stones and mud between them.
  for(let i=0;i<34;i++){const s=13+i*2.35,w=Math.sin(i*2.3);blot(t,D(s,(i%2?.95:-.9)+.25*w),D.dir,2+.5*w,.2,.178,i%3?0x79726a:0x736c63);if(i%3===0)blot(t,D(s,.1+.4*w),D.dir,1.5,.4,.179,0x8a847b)}
  // Trodden mud by the orange house, pale grit washed out of it, grass at the foot of the fence.
  band(t,[D(41),D(50)],2.3,7,.27,0x666447,2.2);band(t,[D(30),D(41)],2.3,7.5,.29,0x5f5748);blot(t,D(38.5,2.9),D.dir,1.7,.4,.33,0x99958c);blot(t,D(54,-1.9),D.dir,2.4,.5,.2,0x9d9a91);blot(t,D(33,2),D.dir,2,.6,.2,0x99958c)
  for(const [s,r,a,b] of [[9,.2,1.1,.45],[14,1,.7,.4],[39,1.6,1.5,.4],[49,-.8,.9,.3],[58,.9,1.1,.35],[72,-.7,1.5,.55],[75,.9,.9,.35],[84,-.6,1.4,.5],[86,1.2,.8,.4]])puddle(t,D(s,r),D.dir,a,b,.195)
  band(t,[D(40),D(81)],-3.4,-2.5,.17,0x686d47,2.2);band(t,[D(46),D(81)],2.5,4,.16,0x6a7146,2.2)
  for(const s of [47,55,63,71,78])blot(t,D(s,-2.7),D.dir,1.6,.4,.2,0x77704f,2.2)
  kerb(t,[D(23),D(38)],-3,{gaps:[[11,12]]});band(t,[D(23.5),D(40)],-9,-3.1,.15,0x696f47,2.2);kerb(t,[D(5),D(22)],2.5,{gaps:[[6,8],[13,14]]})
 }),
 prop(D(105,-3),t=>{
  band(t,[D(84),D(96),D(140)],s=>s<12?-2.6-s*.5:-8.4,2.4,.16,0x7f7b76);puddle(t,D(93,-2.4),D.dir,1.8,.6,.19);puddle(t,D(99,-4.5),D.dir,1.1,.4,.19)
  kerb(t,[D(90,4.5),D(91.5,2.6),D(100,2.5),D(132,2.5)],.01,{color:0x9a978f})
  if(!t.detail)box(t,D(94,4.4),D.dir,2.6,1.5,-.1,.28,0x9c9a92)
 }),
 // --- School yard planting: dense thujas in front of the classrooms.
 prop([-2180,262],t=>{
  for(const [s,r,h,w] of [[80,31,13,2.9],[78,36.5,12,2.6],[82,27,11,2.3],[80,45,12.5,2.8],[78,58,12,2.7],[80,70,12,2.6],[72,66,11,2.3]])thuja(t,A(s,r),h,w,0x3a4633)
 }),
 // Carpet-beating frame, pull-up bars and two stools on the lawn, 267-274 s.
 prop(A(40,20),t=>{
  if(t.detail)return
  for(const [s,r,l,h] of [[38,19,3.4,2],[62,16,7,2.2],[26,15,2.6,1.9]]){const a=A(s,r),b=A(s+l,r),y=t.ground(...a);for(const q of [a,b])tube(t,[q[0],y-.3,q[1]],[q[0],y+h,q[1]],.04,0x5d5a55,5);tube(t,[a[0],y+h,a[1]],[b[0],y+h,b[1]],.04,0x5d5a55,5)}
  for(const s of [27,28.4])box(t,A(s,10),A.dir,.5,.4,0,.5,0x45423d)
 }),
 prop(A(75,8),t=>{
  pickets(t,[A(6,17),A(30,17),A(52,15),A(70,11),A(79.5,5.2)],{h:1.7,color:0x6f6b65})
  // Gate leaf and the light grey fence up to the barrier.
  pickets(t,[A(80,5),A(84,5)],{h:1.9,color:0xaeb2ba});pickets(t,[A(88,4.6),A(100,4.6),A(109,7.2),A(113.5,8.6)],{h:1.75,color:0xaeb2ba})
 }),
 prop(A(113,4),t=>{
  // Red and white barrier across the yard drive.
  const a=A(117.5,1.6),b=A(114.5,8.2),y=t.ground(...a),P=(k,h)=>[a[0]+(b[0]-a[0])*k,y+h,a[1]+(b[1]-a[1])*k]
  if(t.detail)return
  for(let i=0;i<14;i++)tube(t,P(i/14,1.15),P((i+1)/14,1.15),.055,i%2?0xa93430:0xe6e4de,6)
  for(let i=0;i<5;i++)tube(t,P(i*.07,.1+i*.21),P((i+1)*.07,.1+(i+1)*.21),.045,i%2?0xa93430:0xe6e4de,5)
  for(const k of [0,1])box(t,mix(a,b,k),[1,0],.13,.13,-.2,1.2,0xb8453f)
 }),
 prop(A(46,3.6),t=>{
  pole(t,A(46,3.4),{h:9,color:0x6d675f,white:true});pole(t,A(77.5,3.3),{h:9,color:0x8b867c});pole(t,A(31,3.2),{h:7.5,color:0xa9aba9,arm:A.left})
  pole(t,A(8,3.6),{h:9,color:0x6d675f});wires(t,[A(8,3.6),A(46,3.4),A(77.5,3.3),C(36,-4.6)],{h:8.7,count:3})
  sign(t,A(11.5,3),A.back,{shape:'triangle',h:2.6,size:.9})
  for(const s of [44,53])for(let i=0;i<5;i++)if(!t.detail)box(t,A(s,2.9),A.dir,.16,.16,i*.2,i*.2+.2,i%2?0xb23a3c:0xe5e4e0)
 }),
 // Bare hedge under the windows of the ochre house and tall weeds before it, 262-268 s.
 prop(A(40,-4.2),t=>{
  thicket(t,[A(15,-4.2),A(34,-4.3)],{h:1.5,w:1.3,color:0x62554c});thicket(t,[A(36,-4.2),A(50,-4.2)],{h:1.3,w:1.2,color:0x564b42});thicket(t,[A(52,-4.3),A(74,-4.4)],{h:1.5,w:1.4,step:1.5,color:0x4d463c})
  thicket(t,[[-2136.9,191.6],[-2143.8,180.6]],{h:1.4,w:1.3,color:0x62554c})
  rough(t,[A(6,-3.4),A(40,-3)],{w:1.4,h:.45,color:0x8d8455,green:.6});rough(t,[A(34,3),A(78,3)],{w:1.2,h:.35,color:0x857a58})
  rough(t,[A(0,3.2),A(12,3)],{w:1.6,h:.6,color:0x8f8560});rough(t,[A(40,5),A(74,6)],{w:3,h:.3,color:0x7f7550,green:.5})
  for(const [s,r,h] of [[78,-6,2],[82,-9,2.4],[90,-7,1.6],[97,-10,2.2]])bush(t,A(s,r),h,h*.6)
 }),
 // Rusty picket fence along the right of the courtyard lane; open where a mapped drive crosses.
 prop(C(14,4),t=>{
  pickets(t,[C(4.5,3.9),C(13,3.9),C(18.8,3.9)],{h:1.7,color:0x6a645b});pickets(t,[C(4.5,3.9),C(4.2,12),C(2,20)],{h:1.5,color:0x6a645b})
  rough(t,[C(5,3),C(18,3)],{w:1.1,h:.4})
 }),
 // Overgrown front garden of the grey house: shrubs, brambles, two old fruit trees.
 prop(C(50,6),t=>{
  for(const [s,r,h,w] of [[31,5.5,1.8,1.1],[34.5,5,1.2,.8],[37,7,2,1.2],[41,5.2,1.5,1],[44,7.5,2.1,1.2],[49,5,1.1,.9],[51,7.5,1.9,1.1],[54,5,1.5,1],[59,7.3,2,1.2],[62,5,1.2,.9]])bush(t,C(s,r),h,w,s%2?0x5f5147:0x64524a)
  thicket(t,[C(64,4.5),C(75,4.7)],{h:1.5,w:2.2,step:.7,color:0x5f4f47});rough(t,[C(28,3.2),C(76,3.2)],{w:1.3,h:.4,color:0x857d57,green:.5})
  // Timber rail on posts at the end of the garden, 307 s.
  if(!t.detail){const a=C(72,7),b=C(76.5,3.4);for(const q of [a,b])box(t,q,C.dir,.14,.14,-.2,1.3,0x6b6252);tube(t,[a[0],t.ground(...a)+1.15,a[1]],[b[0],t.ground(...b)+1.15,b[1]],.07,0x77705f,5)}
 }),
 prop(C(40,-5),t=>{
  pole(t,C(36,-4.6),{h:9,color:0x4b443d});pole(t,C(85,0),{h:9,color:0x55504a});wires(t,[C(36,-4.6),C(85,0)],{h:8.7,count:4})
  sign(t,C(35,-3.4),C.dir,{shape:'triangle',h:2.6,size:.9})
  if(!t.detail){const o=C(35,-3.4),d=C.dir,r=C.right,y=t.ground(...o),P=(k,h)=>[o[0]+r[0]*k-d[0]*.03,y+h,o[1]+r[1]*k-d[1]*.03];t.tri(P(-.48,2.13),P(.48,2.13),P(0,3.08),0x565a5c)}
  rough(t,[C(20,-3.2),C(36,-3.4)],{w:1.6,h:.65,color:0x938a63});bush(t,C(34,-5.5),1.1,.9)
  // Painted tyres dug in along the parking bay of the long house.
  if(!t.detail)for(let i=0;i<13;i++){const o=C(72.5,-5.5-i*1.25),y=t.ground(...o),r=C.right;for(let j=0;j<5;j++){const q=k=>[o[0]+r[0]*.42*Math.cos(k*Math.PI/5),y+.02+.42*Math.sin(k*Math.PI/5),o[1]+r[1]*.42*Math.cos(k*Math.PI/5)];tube(t,q(j),q(j+1),.1,0x3b3a39,4)}}
  // Green frame in the yard and the low roof over a cellar entrance by the long house.
  if(!t.detail){for(const r of [-6,-7.8])tube(t,[C(58,r)[0],t.ground(...C(58,r)),C(58,r)[1]],[C(58,r)[0],t.ground(...C(58,r))+2.3,C(58,r)[1]],.05,0x5f8a6c,6)
   box(t,C(58,-6.9),C.right,1.9,.1,2.22,2.32,0x8a8a4c);box(t,D(13,-8),D.dir,4.5,1.6,-.2,.9,0x9d998f);box(t,D(13,-8),D.dir,5,2,.9,1,0x4d4a47)}
 }),
 // --- Service lane: plaster wall with pillars, corrugated fence, short grey wall at the turn.
 prop(D(50,-4),t=>{
  wall(t,[D(40.5,-10.5),D(40.5,-3.4),D(57,-3.4)],0xa2917e,0x67635b,0x8a8078)
  fence(t,[D(57.4,-3.4),D(62.5,-3.4)],{type:'solid',h:2.5,color:0x858a8e,base:.12,post:2.6});fence(t,[D(62.6,-3.4),D(69,-3.4),D(76,-3.4)],{type:'solid',h:2.25,color:0x92979a,base:.12,post:3})
  rough(t,[D(41,-2.9),D(76,-2.9)],{w:.7,h:.35,color:0x7f7a4c,green:.6});rough(t,[D(25,-6),D(39,-6)],{w:5,h:.35,color:0x7c7a4a,green:.7})
 }),
 prop(D(78,-4),t=>{
  wall(t,[D(76.4,-3.4),D(82.8,-3.4),E(6,-3.3)],0xb9bbbd,0x9fa1a4,0xc9cac6)
  fence(t,[E(6.5,-3.3),E(8,-3.3)],{h:2.1,color:0xb6bbc0,post:1.5});wall(t,[E(8.4,-3.3),E(28.6,-3.3)],0xb9bbbd,0x9fa1a4,0xc9cac6)
 }),
 // Right side: thicket, old fruit trees with limewashed trunks, woven brush edging, clipped shrubs.
 prop(D(30,5),t=>{
  for(let i=0;i<13;i++){const s=3+i*1.9;bush(t,D(s,4.3+1.1*Math.sin(i*2.1)),2+.6*Math.sin(i*3),1.25,i%3?0x62524a:0x554a42)}
  thicket(t,[D(48,5),D(60,5),D(79,5.2)],{h:.95,w:2.4,step:1.25,color:0x5a5146})
  for(const [s,r,h] of [[52,8,1.6],[59,7.4,1.8],[66,9.4,2],[72,7.6,1.5],[80,7.4,1.7]])bush(t,D(s,r),h,h*.7,0x65574b)
  rough(t,[D(45,3.3),D(81,3.3)],{w:1.3,h:.35,color:0x7d7c49,green:.7});rough(t,[D(4,3),D(22,3)],{w:.9,h:.5,color:0x8c7c58})
  // Low woven edging of cut branches along the yard, 321-325 s.
  if(!t.detail)for(let k=0;k<7;k++)for(let i=0;i<9;i++){const a=D(33+i*1.7,5.9+.12*(k%2)),b=D(34.9+i*1.7,5.9+.12*((k+1)%2));tube(t,[a[0],t.ground(...a)+.08+k*.09,a[1]],[b[0],t.ground(...b)+.1+k*.09,b[1]],.035,k%2?0x40372f:0x54493d,3)}
  for(const o of [[41,7.6],[22,6.5],[32,9]]){const q=D(...o),y=t.ground(...q);if(!t.detail)tube(t,[q[0],y-.1,q[1]],[q[0]+.02,y+1.15,q[1]+.02],.21,0xcfcfc9,7,.19)}
  pole(t,D(34,6),{h:9,color:0x5b554d});pole(t,D(66,5.5),{h:9,color:0x6a655d});pole(t,D(96,7.6),{h:9.5,color:0xb9b8b2})
  if(!t.detail){const o=D(94,9.2),e=D(96,7.6),y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[e[0],y+8,e[1]],.13,0xa5a39c,6)
   const c=D(95.8,7.3),Y=t.ground(...c);for(let i=0;i<8;i++){const q=k=>[c[0]+D.dir[0]*.34*Math.cos(k*.785),Y+7.2+.34*Math.sin(k*.785),c[1]+D.dir[1]*.34*Math.cos(k*.785)];tube(t,q(i),q(i+1),.045,0x2c2c2d,3)}}
  wires(t,[C(85,0),D(34,6),D(66,5.5),D(96,7.6),D(128,6)],{h:8.6,count:3})
 }),
 // Flower bed, bench and cellar door under the end wall of the ochre house, 324 s.
 prop(D(40,12),t=>{
  if(t.detail)return
  const a=mix([-2301.2,226],[-2310.3,233.8],.42),n=[-.651,-.759],o=[a[0]+n[0]*1.3,a[1]+n[1]*1.3],d=[-.759,.651],y=t.ground(...o)
  box(t,o,d,3.2,2.4,-.4,1.9,0x8f867b,0x5b554f);box(t,[o[0]+n[0]*1.22,o[1]+n[1]*1.22],d,1,.06,0,1.8,0x6d6a63)
  for(const k of [-3,2.6]){const q=[o[0]+d[0]*k+n[0]*3.2,o[1]+d[1]*k+n[1]*3.2];box(t,q,d,2.6,1.2,-.1,.32,0xa9a8a2,0x53503f)}
 }),
 // Brick transformer hut with lilac steel doors, not on the map.
 prop(D(83,17),t=>{
  const o=D(83,17),d=D.dir,r=D.right,at=(a,b)=>[o[0]+d[0]*a+r[0]*b,o[1]+d[1]*a+r[1]*b],y=t.ground(...o),P=(a,b,h)=>{const q=at(a,b);return [q[0],y+h,q[1]]}
  const ring=[at(-3.2,-2.7),at(-3.2,2.7),at(3.2,2.7),at(3.2,-2.7)];courses({...t,ground:()=>y},ring,0,3.4,0x917b63,.24)
  if(!t.detail){
   box(t,o,d,6.4,5.4,-.8,3.4,0xa28a72);box(t,o,d,6.6,5.6,2.9,3.1,0x94795f)
   for(const s of [-1,1]){t.quad(P(s*3.6,-3.1,3.3),P(s*3.6,3.1,3.3),P(0,3.1,4.5),P(0,-3.1,4.5),0x4c453f,1,.95);t.tri(P(-3.2,s*2.7,3.4),P(3.2,s*2.7,3.4),P(0,s*2.7,4.4),0xa28a72)}
   for(const b of [-1.1,1.1])box(t,at(b*.72,-2.72),d,1.5,.08,.1,2.6,0x9a8891)
  }else{for(const b of [-.8,.8])for(let i=0;i<9;i++)box(t,at(b,-2.78),d,1.1,.04,.4+i*.22,.46+i*.22,0x7f6f78);box(t,at(-3.22,-.6),r,.9,.06,1.7,2.6,0x5b4a3e)}
 }),
 prop(D(102,5),t=>{
  bins(t,D(103,4.6),D.dir,{n:4,color:0x3c5a48,roof:0x3a4540});if(!t.detail)box(t,D(98.6,4.6),D.right,2,.2,0,1.3,0xb9bbb8)
  for(const [s,r,h] of [[110,-6.5,2.8],[113,-6.2,2.6],[116,-7,2.4]])bush(t,D(s,r),h,1.7,0x67564c)
 }),
 // Last stretch to the avenue; its kerbs belong to section s06.
 prop(E(14),t=>{band(t,[E(0),E(38)],-2,1.9,.17,0x7e7b76);aged(t,[E(1),E(36)],1.85,.19,0x7e7b76);puddle(t,E(12,-.8),E.dir,1.2,.35,.2)}),
 // Lane sides of the two houses on the avenue.
 prop([-2314,210],tradeSkin),prop([-2356,233],houseSkin),
 // Grey kiosk with a blue eave and a balloon and flower shop poster towards the avenue.
 prop(E(25.5,6.3),t=>{
  const o=E(25.5,6.3),d=E.dir,r=E.right,at=(a,b)=>[o[0]+d[0]*a+r[0]*b,o[1]+d[1]*a+r[1]*b]
  if(!t.detail){
   box(t,o,d,4.6,5.2,-.5,2.7,0xb9bcc2);box(t,at(.2,-.2),d,5.4,6,2.7,3,0x56609c,0x5b5f7a)
   for(const a of [-2.3,2.3])for(const b of [-2.6,2.6])box(t,at(a,b),d,.16,.16,-.3,2.7,0x3d478a)
   box(t,at(1.1,-2.64),d,2,.06,.7,2.5,0x3c2f55)
   fence(t,[at(-2.9,1),at(-2.9,3.6)],{type:'solid',h:2,color:0xa7adb0})
   for(const a of [-4.5,-7])box(t,at(a,-1.6),d,.09,.09,-.1,1,0x8a9080)
  }else{
   for(let i=0;i<3;i++)box(t,at(1.1,-2.7),d,1.5,.05,.88+i*.52,1.24+i*.52,0xa8284f)
   for(const [b,h,c] of [[.25,1.1,0xd9b43c],[1.95,1.5,0xe3dfd2],[.25,2.2,0xc7cf68],[1.95,.9,0xd88a3a]])box(t,at(b,-2.71),d,.22,.05,h,h+.22,c)
   for(let i=1;i<4;i++)box(t,at(-2.3+i*1.15,-2.61),d,.03,.03,0,2.7,0x9da0a6)
  }
 })
]
export default {id:'s05',route,pave:false,buildings,props,trees}
