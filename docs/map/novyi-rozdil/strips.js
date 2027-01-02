// Strips and blots on the ground along a line. Surface tags of the map shader: 2.25 grainy soil and grass, 1 plain paint.
const {hypot,max,cos,sin,PI,ceil}=Math
export const rnd=(a,b=0)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q)}
// Metres along a line, then metres to the left of it: gives [x, z].
export const way=p=>(s,off=0)=>{
 let i=1,L
 for(;;i++){L=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(s<=L||i===p.length-1)break;s-=L}
 L=L||1
 const dx=(p[i][0]-p[i-1][0])/L,dz=(p[i][1]-p[i-1][1])/L
 return [p[i-1][0]+dx*s+dz*off,p[i-1][1]+dz*s-dx*off]
}
// Strip between offsets l and r along f(s,o). rag makes the edges uneven, alt is a
// second colour scattered over it, h may slope from left to right. Smooth grey asphalt takes tag 1.
export const lay=(t,f,a,b,l,r,h,c,{n=max(1,ceil(Math.abs(r-l)/2.5)),step=2.5,tag=2.25,rag=[0,0],alt,mix=.3,vary=.14}={})=>{
 if(t.detail)return
 const H=[].concat(h),h0=H[0],h1=H[1]??h0,m=max(1,ceil((b-a)/step))
 const q=(i,j)=>{const s=a+(b-a)*i/m,e=j===0?rag[0]:j===n?rag[1]:0,o=l+(r-l)*j/n+e*(rnd(s*.37+l,j)-.5)*2,[x,z]=f(s,o);return [x,t.ground(x,z)+h0+(h1-h0)*j/n,z]}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=rnd(a+i*3.7,j+l);t.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),alt!=null&&k<mix?alt:c,tag,1-vary/2+vary*rnd(i+a,j*5+r))}
}
// Irregular blot on the road: repair patch or puddle.
export const blot=(t,[x,z],[dx,dz],a,b,h,c,tag=1)=>{
 if(t.detail)return
 const l=hypot(dx,dz),q=i=>{const k=(.72+.5*rnd(x+i%9,z)),u=a*k*cos(i*2*PI/9),v=b*k*sin(i*2*PI/9),X=x+(dx*u-dz*v)/l,Z=z+(dz*u+dx*v)/l;return [X,t.ground(X,Z)+h,Z]}
 for(let i=0;i<9;i++)t.tri([x,t.ground(x,z)+h,z],q(i),q(i+1),c,tag)
}
export const puddle=(t,o,d,a,b,h)=>blot(t,o,d,a,b,h,0x8f9397,1)
