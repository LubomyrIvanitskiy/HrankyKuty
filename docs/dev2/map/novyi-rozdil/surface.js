// Ground of a street: paths, kerbs, grass, puddles. Shared by the sections and by the patches (patch.js).
// Every helper takes t={ground,quad,tri,detail} first and world metres after it.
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
