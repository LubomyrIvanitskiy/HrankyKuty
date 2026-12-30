// Under the ground: passages, shafts and rooms. The relief keeps one height for each place, so a hole that
// has a roof cannot live in it. It is an object of its own, "tunnel": bores = [[r,x,y,z,x,y,z,…],…] in whole
// centimetres of the village. Each one is the way of a drill of radius r, with a flat floor. A negative r
// puts the earth back. They count in the order in which they were made.
// A box has flat walls: [0,x,y,z,width,length,thickness,degrees,pitch], x y z is its middle. Its thickness goes along
// the direction (degrees, pitch): pitch 90 is up, 0 is level. A negative width puts earth back. A spade that levels
// makes them in pairs: one takes what sticks out, one fills the hollows. The first boxes had no pitch: they lie
// flat and x y z is the middle of the floor.
// The relief itself does not know about them: they only take out of it what lies inside.
globalThis.VillageTunnel=(()=>{
 const {floor,ceil,min,max,abs,round,hypot,sin,cos,exp}=Math
 const FLOOR=.72,CELL=8,STEP=.5,SIDE=12,FAR=99
 const size=SIDE*STEP
 // The floor is this much below the way of the drill.
 const drop=r=>r*FLOOR
 const room=s=>(s.length===8||(s.length===9||s.length===10&&s[9]===1)&&abs(s[8])<=90)&&s.every(Number.isInteger)&&[abs(s[4]),s[5],s[6]].every(v=>v>=30&&v<=6000)&&s.slice(1,4).every(v=>abs(v)<300000)&&abs(s[7])<=360
 const valid=b=>Array.isArray(b)&&b.length>0&&b.length<2000&&b.every(s=>Array.isArray(s)&&(s[0]===0?room(s):s.length>3&&s.length<2000&&s.length%3===1&&s.every(Number.isInteger)&&abs(s[0])>=60&&abs(s[0])<=1200&&s.every((v,i)=>!i||abs(v)<300000)))
 // Across, along and through a flat piece.
 const frame=(deg,pitch)=>{
  const t=deg*Math.PI/180,u=sin(t),v=cos(t),q=pitch*Math.PI/180,p=abs(pitch)===90?0:cos(q),n=sin(q)
  return [[v,0,-u],[-n*u,p,-n*v],[p*u,n,p*v]]
 }
 const parts=stroke=>{
  if(stroke[0]===0){
   const [x,y,z,w,l,h]=stroke.slice(1,7).map((v,i)=>(i===3?abs(v):v)/100),e=frame(stroke[7],stroke[8]??90)
   const c=[x,stroke.length===8?y+h/2:y,z],k=max(0,l-w)/2
   return [{box:[w/2,l/2,h/2],...stroke[9]&&{round:w/2},c,e,r:hypot(w,l)/2,fill:stroke[4]<0,a:c.map((v,i)=>v-e[1][i]*k),b:c.map((v,i)=>v+e[1][i]*k)}]
  }
  const r=stroke[0]/100,out=[],n=(stroke.length-1)/3,p=i=>[1,2,3].map(k=>stroke[i*3+k]/100)
  if(n===1)return [{r:abs(r),fill:r<0,a:p(0),b:p(0)}]
  for(let i=1;i<n;i++)out.push({r:abs(r),fill:r<0,a:p(i-1),b:p(i)})
  return out
 }
 const boxOf=({r,a,b,box,c,e},m=0)=>box?[-1,1].flatMap(g=>c.map((v,i)=>v+g*(abs(e[0][i])*box[0]+abs(e[1][i])*box[1]+abs(e[2][i])*box[2]+m))):[min(a[0],b[0])-r-m,min(a[1],b[1])-r-m,min(a[2],b[2])-r-m,max(a[0],b[0])+r+m,max(a[1],b[1])+r+m,max(a[2],b[2])+r+m]
 // How far a place is outside of each of the three pairs of walls of a room.
 const inside=(s,x,y,z)=>{const a=x-s.c[0],b=y-s.c[1],c=z-s.c[2];return s.e.map(q=>a*q[0]+b*q[1]+c*q[2])}
 const faces=(s,x,y,z)=>inside(s,x,y,z).map((v,i)=>abs(v)-s.box[i])
 function away(s,x,y,z){
  if(s.round){
   // A bite of the spade: a round layer, lying as the ground lies. In a wall it does not go under the floor.
   const [a,b,c]=inside(s,x,y,z),e=hypot(a,b)-s.round,f=abs(c)-s.box[2],n=abs(s.e[2][1])<.4?s.c[1]-s.round*FLOOR-y:-FAR,most=max(e,f,n)
   return most>0?hypot(max(0,e),max(0,f),max(0,n)):most
  }
  if(s.box){
   const q=faces(s,x,y,z),most=max(...q)
   return most>0?hypot(...q.map(v=>max(0,v))):most
  }
  const {a,b,r}=s,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=dx*dx+dy*dy+dz*dz
  const t=l?max(0,min(1,((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/l)):0
  const cy=a[1]+dy*t,d=hypot(x-a[0]-dx*t,y-cy,z-a[2]-dz*t)-r
  if(s.fill)return d
  // The floor meets the wall in a small curve.
  const e=cy-r*FLOOR-y,k=max(0,.35-abs(d-e))
  return max(d,e)+k*k*.7
 }
 // All that is open at one moment, of several tunnels. at() is below zero inside, about metres.
 function field(lists){
  const cells=new Map(),all=[]
  let count=0
  function put(s,who){
   const [x0,,z0,x1,,z1]=boxOf(s,1),row={...s,who,n:count++,edge:boxOf(s)}
   all.push(row)
   for(let i=floor(x0/CELL);i<=floor(x1/CELL);i++)for(let j=floor(z0/CELL);j<=floor(z1/CELL);j++){
    const k=i+j*4096
    if(!cells.has(k))cells.set(k,[])
    // One tunnel after another, each in its own order: earth put back closes only its own tunnel.
    const list=cells.get(k);let at=list.length
    while(at&&list[at-1].who>who)at--
    list.splice(at,0,row)
   }
  }
  lists.forEach((bores,who)=>{for(const s of bores)for(const p of parts(s))put(p,who)})
  const near=(x,z)=>cells.has(floor(x/CELL)+floor(z/CELL)*4096)
  function at(x,y,z){
   const list=cells.get(floor(x/CELL)+floor(z/CELL)*4096)
   if(!list)return FAR
   let best=FAR,d=FAR,who=list[0].who,even=false
   let flat=false
   for(const s of list){
    if(s.who!==who){if(d<best){best=d;flat=even}d=FAR;even=false;who=s.who}
    // Most pieces are too far away to change anything here.
    const e=s.edge,far=max(e[0]-x,x-e[3],e[1]-y,y-e[4],e[2]-z,z-e[5])
    if(s.fill?far>=(d<0?-d:0):far>=d||far>1.7)continue
    const q=away(s,x,y,z)
    if(s.fill){if(-q>d){d=-q;even=!!s.box&&!s.round}}else if(q<d){d=q;even=!!s.box&&!s.round}
   }
   if(d<best){best=d;flat=even}
   // Spades leave no smooth pipe. The floor is trodden, so it stays even.
   return flat||best>1.5||best<-1.5?best:best+.055*sin(x*2.3+y*1.1)*sin(z*2.1-y*1.7)
  }
  // Corners of a room are sharp: a knot of the net close to an edge goes to the edge.
  function snap(p,cell){
   for(const s of cells.get(floor(p[0]/CELL)+floor(p[2]/CELL)*4096)||[]){
    if(!s.box||s.round)continue
    const q=faces(s,...p)
    if(max(...q)>.52||!q.some(v=>abs(v)<.52))continue
    const go=inside(s,...p).map((v,i)=>abs(q[i])<.52?(v<0?-1:1)*s.box[i]:v)
    const w=s.c.map((v,i)=>v+go[0]*s.e[0][i]+go[1]*s.e[1][i]+go[2]*s.e[2][i])
    if(w.every((v,i)=>v>cell[i]-.04&&v<cell[i]+STEP+.04)&&abs(at(...w))<.02)return w
   }
   return p
  }
  return {put,near,at,all,snap}
 }
 // The land is z = ground(x,z). Air is above it, or inside of a tunnel.
 const open=(f,ground,x,y,z)=>y>ground(x,z)||f.near(x,z)&&f.at(x,y,z)<0
 // The floor under somebody whose feet are at y. up: how high a step may be. null = no room there.
 function footing(f,ground,x,y,z,up=.6,deep=60){
  let a=y+up
  if(!open(f,ground,x,a,z))return null
  const land=ground(x,z)
  let b=a
  for(;;){
   // Over the land there is nothing until the land itself.
   b=b>land+.2?land+.1:b-.12
   if(!open(f,ground,x,b,z))break
   if(b<y-deep)return b
   a=b
  }
  for(let i=0;i<7;i++){const m=(a+b)/2;if(open(f,ground,x,m,z))a=m;else b=m}
  return a
 }
 // How much room there is over a floor, up to `most`.
 function headroom(f,ground,x,y,z,most=2.2){
  for(let h=.3;h<most;h+=.12)if(!open(f,ground,x,y+h,z))return h-.12
  return most
 }
 const gap=(f,ground,x,y,z)=>max(y-ground(x,z),f.near(x,z)?-f.at(x,y,z):-FAR)
 // Along a line from p: the way to the first solid earth, or null.
 function ray(f,ground,p,d,most){
  const is=t=>open(f,ground,p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t)
  let a=0
  if(!is(0))return 0
  for(let t=.12;t<=most;t+=t<8?.12:.12*t/8){
   if(!is(t)){let b=t;for(let i=0;i<7;i++){const m=(a+b)/2;if(is(m))a=m;else b=m}return b}
   a=t
  }
  return null
 }
 // One more step of the drill. The way stays short: a straight run is two points.
 // stroke is changed in place. Returns the new pieces, to be put into a field.
 function drill(stroke,p){
  const q=p.map(v=>round(v*100)),n=stroke.length
  if(n===1){stroke.push(...q);return parts(stroke)}
  const last=stroke.slice(n-3)
  if(hypot(...q.map((v,i)=>v-last[i]))<4)return []
  const piece=parts([stroke[0],...last,...q])
  if(n>=7){
   const from=stroke.slice(n-6,n-3),v=q.map((c,i)=>c-from[i]),w=last.map((c,i)=>c-from[i]),l=hypot(...v)||1,t=(v[0]*w[0]+v[1]*w[1]+v[2]*w[2])/l
   if(t>0&&t<l&&hypot(...w.map((c,i)=>c-v[i]*t/l))<3)stroke.length=n-3
  }
  stroke.push(...q)
  return piece
 }
 // Light comes in from outside and fades with every metre walked from there.
 function daylight(f,ground){
  const air=new Map(),key=(i,j,k)=>(i+4096)+(j+1024)*8192+(k+4096)*16777216
  const queue=[]
  for(const s of f.all){
   if(s.fill)continue
   const b=boxOf(s)
   for(let i=floor(b[0]);i<=b[3];i++)for(let k=floor(b[2]);k<=b[5];k++){
    const land=ground(i+.5,k+.5)
    for(let j=floor(b[1]);j<=b[4];j++){
     const id=key(i,j,k)
     if(air.has(id)||j>land+1||f.at(i+.5,j+.5,k+.5)>.3)continue
     if(j+1.1>land){air.set(id,0);queue.push([i,j,k,0])}else air.set(id,FAR)
    }
   }
  }
  for(let n=0;n<queue.length;n++){
   const [i,j,k,d]=queue[n]
   for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    const id=key(i+a,j+b,k+c),old=air.get(id)
    if(old!==undefined&&old>d+1){air.set(id,d+1);queue.push([i+a,j+b,k+c,d+1])}
   }
  }
  // 1 at the mouth, almost nothing in the depth.
  return (x,y,z)=>{
   let sum=0,n=0
   const i=floor(x-.5),j=floor(y-.5),k=floor(z-.5),u=x-.5-i,v=y-.5-j,w=z-.5-k
   for(let q=0;q<8;q++){
    const a=q&1,b=q>>1&1,c=q>>2,d=air.get(key(i+a,j+b,k+c))
    if(d===undefined)continue
    const m=(a?u:1-u)*(b?v:1-v)*(c?w:1-w)+.02
    sum+=m*exp(-d/3.4);n+=m
   }
   return n?sum/n:0
  }
 }
 // The walls of one block of the net (surface nets), as triangles [x,y,z,…] in village metres.
 function walls(f,I,J,K){
  const N=SIDE+3,g=new Float32Array(N*N*N),ox=I*size,oy=J*size,oz=K*size,at=(i,j,k)=>i+1+(j+1)*N+(k+1)*N*N
  let some=0
  for(let k=-1;k<=SIDE+1;k++)for(let j=-1;j<=SIDE+1;j++)for(let i=-1;i<=SIDE+1;i++){
   const d=f.at(ox+i*STEP,oy+j*STEP,oz+k*STEP)
   g[at(i,j,k)]=d;some|=d<0?1:2
  }
  if(some!==3)return []
  const made=new Map(),out=[]
  const corner=(i,j,k)=>{
   const id=at(i,j,k)
   let p=made.get(id)
   if(p)return p
   let x=0,y=0,z=0,n=0
   const e=(a,b,c,d,h,l)=>{
    const u=g[at(i+a,j+b,k+c)],v=g[at(i+d,j+h,k+l)]
    if(u<0===v<0)return
    const t=u/(u-v);x+=a+(d-a)*t;y+=b+(h-b)*t;z+=c+(l-c)*t;n++
   }
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){e(0,a,b,1,a,b);e(a,0,b,a,1,b);e(a,b,0,a,b,1)}
   p=[ox+(i+x/n)*STEP,oy+(j+y/n)*STEP,oz+(k+z/n)*STEP]
   // The net alone makes little steps on a slope: every knot goes to the wall itself.
   for(let q=0;q<2;q++){
    const [X,Y,Z]=p,h=.06,d=f.at(X,Y,Z),u=(f.at(X+h,Y,Z)-d)/h,v=(f.at(X,Y+h,Z)-d)/h,w=(f.at(X,Y,Z+h)-d)/h,l=u*u+v*v+w*w
    if(l<.3||abs(d)>.4)break
    p=[X-u*d/l,Y-v*d/l,Z-w*d/l]
   }
   p=f.snap(p,[ox+i*STEP,oy+j*STEP,oz+k*STEP])
   made.set(id,p);return p
  }
  for(let k=0;k<SIDE;k++)for(let j=0;j<SIDE;j++)for(let i=0;i<SIDE;i++){
   const d=g[at(i,j,k)]<0
   const quad=(a,b,c,e)=>out.push(a,b,c,a,c,e)
   if(d!==g[at(i+1,j,k)]<0)quad(corner(i,j-1,k-1),corner(i,j,k-1),corner(i,j,k),corner(i,j-1,k))
   if(d!==g[at(i,j+1,k)]<0)quad(corner(i-1,j,k-1),corner(i,j,k-1),corner(i,j,k),corner(i-1,j,k))
   if(d!==g[at(i,j,k+1)]<0)quad(corner(i-1,j-1,k),corner(i,j-1,k),corner(i,j,k),corner(i-1,j,k))
  }
  return out
 }
 // Keeps the part of a triangle where keep(vertex) is above zero. A vertex is an array of numbers, the first
 // three are its place. Large ones are cut into small ones first, so that a round edge stays round.
 function clip(out,A,B,C,keep,fine=.7,depth=9){
  const long=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2,mid=(p,q,t=.5)=>p.map((v,i)=>v+(q[i]-v)*t)
  const rest=(a,b,c,n)=>{
   const x=long(a,b),y=long(b,c),z=long(c,a),m=max(x,y,z)
   if(n&&m>fine*fine){
    if(m===x){const q=mid(a,b);rest(a,q,c,n-1);rest(q,b,c,n-1)}
    else if(m===y){const q=mid(b,c);rest(a,b,q,n-1);rest(a,q,c,n-1)}
    else{const q=mid(c,a);rest(a,b,q,n-1);rest(q,b,c,n-1)}
    return
   }
   const p=[a,b,c],k=p.map(keep),poly=[]
   if(k.every(v=>v<=0))return
   for(let i=0;i<3;i++){
    const j=(i+1)%3
    if(k[i]>0)poly.push(p[i])
    if(k[i]>0!==k[j]>0)poly.push(mid(p[i],p[j],k[i]/(k[i]-k[j])))
   }
   for(let i=2;i<poly.length;i++)out.push(...poly[0],...poly[i-1],...poly[i])
  }
  rest(A,B,C,depth)
 }
 // What the list of objects needs to know about a tunnel, or null when nothing was dug.
 function pack(bores){
  bores=bores.filter(s=>s.length>3)
  const dug=bores.filter(s=>s[0]>0||s[0]===0&&s[4]>0)
  if(!dug.length)return null
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]
  for(const s of dug)for(const p of parts(s))boxOf(p).forEach((v,i)=>{b[i]=i<3?min(b[i],v):max(b[i],v)})
  const [r,x,y,z]=dug[0]
  return {bores,at:[x/100,z/100],level:round(y-r*FLOOR)/100,height:round(10*(b[4]-b[1]))/10,width:round(10*max(b[3]-b[0],b[5]-b[2]))/10}
 }
 return {size,frame,drop,valid,parts,boxOf,field,open,footing,headroom,gap,ray,drill,daylight,walls,clip,pack}
})()
