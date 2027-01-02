// Ground of a street: paths, kerbs, grass, puddles. Shared by the sections and by the patches (patch.js).
// Every helper takes t={ground,quad,tri,detail} first and world metres after it.
import {shade} from './props.js?v=sv28'
const {hypot,max,min,abs,ceil}=Math
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5;return v-Math.floor(v)}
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
export const LIFT=.035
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
// ---- Age and neglect
// Old asphalt: repairs, cracks and leaf litter swept to the kerbs. hw is half the width.
export function aged(t,pts,hw,h=.19,color=0x828281){
 const q=rail(pts,1.5)
 q.forEach(([x,z,u,v],i)=>{
  const r=rnd(i*3+x),o=(rnd(i*5+z)-.5)*1.5*hw,d=[-v,u]
  if(!t.detail){if(r<.42)blot(t,[x+u*o,z+v*o],d,.7+1.8*rnd(i),.35+.7*rnd(i*2),h-.006,shade(color,.94+.1*rnd(i*7)),1,9);return}
  if(r>.45){let a=[x+u*o,z+v*o],w=rnd(i*9)*6.3;for(let k=0;k<5;k++){const b=[a[0]+.5*Math.cos(w),a[1]+.5*Math.sin(w)],n=[-.012*Math.sin(w),.012*Math.cos(w)],P=(p,s)=>[p[0]+n[0]*s,t.ground(...p)+h+LIFT+.004,p[1]+n[1]*s];t.quad(P(a,-1),P(b,-1),P(b,1),P(a,1),0x4e4d4b);a=b;w+=(rnd(i*11+k)-.5)*1.6}}
  for(const s of [-1,1])for(let k=0;k<3;k++){const m=s*(hw-.05-.3*rnd(i*13+k+s)**2),e=(rnd(i*17+k)-.5)*1.4,X=x+u*m-v*e,Z=z+v*m+u*e,y=t.ground(X,Z)+h+LIFT+.006,c=.02+.035*rnd(i+k);t.tri([X-c,y,Z],[X+c,y,Z+c],[X,y,Z-c*1.6],k?0x6b5a42:0x554b3c)}
 })
}
// Dry brush, brambles and dumped branches: a flat litter patch with stems standing out of it.
export function brushwood(t,pts,{h=.9,w=2,color=0x47443c}={}){
 pts.forEach(([x,z,k=1],n)=>{
  const H=h*k,R=w*k,Y=(a,b)=>t.ground(a,b)
  if(!t.detail)for(let i=0;i<7;i++){
   const q=j=>{const a=j*2*Math.PI/7+n,r=R*(.75+.3*Math.sin(j%7*5+n*3)),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);return [X,Y(X,Z)+.03,Z]}
   t.tri(q(i),q(i+1),[x,Y(x,z)+H*.3,z],color,1,.75+.3*((i*3+n)%5)/5)
  }
  else for(let i=0;i<34;i++){
   const a=i*2.4+n,r=R*Math.sqrt(i/34),X=x+r*Math.cos(a),Z=z+r*Math.sin(a),y=Y(X,Z),b=i*1.7+n,l=.6+.5*Math.sin(i*3+n),c=.07*Math.cos(b+1),d=.07*Math.sin(b+1)
   t.tri([X-c,y,Z-d],[X+c,y,Z+d],[X+l*Math.cos(b),y+H*(.65+.45*Math.sin(i*5+n)),Z+l*Math.sin(b)],color,1,.75+.5*((i*7+n)%6)/6)
  }
 })
}
// Brickwork in the near pass: darker courses and odd pale and dark brick patches, h0..h1 above the floor level.
export function courses(t,p,h0,h1,color,step=.36){
 if(!t.detail)return
 const y=max(...p.map(q=>t.ground(...q))),S=p.reduce((s,[a,b],i)=>{const [c,d]=p[(i+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 p.forEach((a,i)=>{
  const b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<2)return
  const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[d[1]*S,-d[0]*S]
  const face=(u,U,h,H,o,c,k)=>{const q=(s,h)=>[a[0]+d[0]*s+n[0]*o,y+h,a[1]+d[1]*s+n[1]*o];t.quad(q(u,h),q(U,h),q(U,H),q(u,H),c,1,k)}
  for(let h=h0+.2,j=0;h<h1-.1;h+=step,j++)face(0,L,h,h+.022,.008,color,.9+.04*(j%3))
  for(let j=0;j<L*1.5;j++){const u=rnd(j*3+i*31)*(L-2),h=h0+rnd(j*3+1+i*17)*(h1-h0-.7),w=.5+1.3*rnd(j*3+2),r=rnd(j*7+i);face(u,u+w,h,h+.15+.35*rnd(j*5),.014,r<.5?shade(color,1.1):color,r<.5?1:.93)}
 })
}
