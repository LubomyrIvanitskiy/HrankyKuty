// Local details for the historical surveys. No new building or road locations.
// All coordinates are metres east/north of the same origin as the 3D settlement.
globalThis.PeriodLand=(()=>{
 const {floor,min,max,abs,hypot,sin,cos}=Math
 const clamp=x=>max(0,min(1,x))
 const key=(x,z)=>floor(x/16)+floor(z/16)*4096
 const size=512,span=96,ppm=size/span
 function network(paths){
  const grid=new Map(),segments=[],decks=[]
  function add(a,b,path=false){
   const x=a[0],z=a[1],u=b[0]-x,v=b[1]-z,d=u*u+v*v
   if(d<.001)return
   const s={x,z,u,v,d,path}
   segments.push(s)
   // Insert only the cells touched by the line and its shoulders.
   const steps=Math.ceil(Math.sqrt(d)/8),seen=new Set()
   for(let j=0;j<=steps;j++){
    const cx=x+u*j/steps,cz=z+v*j/steps
    for(let i=floor((cx-9)/16);i<=floor((cx+9)/16);i++)
    for(let k=floor((cz-9)/16);k<=floor((cz+9)/16);k++){
     const id=i+k*4096
     if(seen.has(id))continue
     seen.add(id)
     if(!grid.has(id))grid.set(id,[])
     grid.get(id).push(s)
    }
   }
  }
  for(const line of paths)for(let i=1;i<line.length;i++)add(line[i-1],line[i])
  function distance(x,z,path=false){
   let best=25
   const list=grid.get(key(x,z))
   if(list)for(const s of list){
    if(s.path!==path)continue
    const a=x-s.x,b=z-s.z,t=clamp((a*s.u+b*s.v)/s.d)
    best=min(best,(a-t*s.u)**2+(b-t*s.v)**2)
   }
   return Math.sqrt(best)
  }
  // R and G encode distance to the surveyed way and to inferred footpaths.
  // Draw at texel centres. Clip the long segments before rasterisation.
  function mask(cx,cz,bytes){
   bytes.fill(0)
   const S=size/2-.5
   for(const {x,z,u,v,d,path} of segments){
    const r=path?1.35:3.5
    const X=(x-cx)*ppm+S,Z=(z-cz)*ppm+S,U=u*ppm,V=v*ppm,R=r*ppm
    if(min(X,X+U)>size+R||max(X,X+U)<-R||min(Z,Z+V)>size+R||max(Z,Z+V)<-R)continue
    const n=Math.ceil(Math.sqrt(d)/3.5)
    for(let i=0;i<n;i++){
     const x0=X+U*i/n,z0=Z+V*i/n,x1=x0+U/n,z1=z0+V/n
     const left=max(0,floor(min(x0,x1)-R)),right=min(size-1,max(x0,x1)+R)
     const top=max(0,floor(min(z0,z1)-R)),bottom=min(size-1,max(z0,z1)+R)
     if(left>right||top>bottom)continue
     for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++){
      const a=k-X,b=j-Z,t=clamp((a*U+b*V)/(d*ppm*ppm))
      const q=1-Math.sqrt((a-t*U)**2+(b-t*V)**2)/R
      const at=4*(k+size*j)+(path?1:0)
      if(q*255>bytes[at])bytes[at]=Math.round(q*255)
     }
    }
   }
  }
  function bridge(x,z){
   for(const b of decks){
    const dx=x-b.x,dz=z-b.z
    if(abs(dx*b.s-dz*b.c)>1.85)continue
    const t=abs(dx*b.c+dz*b.s)
    if(t<=6.25)return [b,clamp((6.25-t)/2)]
   }
  }
  function surface(x,z,h){
   const deck=bridge(x,z)
   if(deck)return h+max(0,deck[0].top-h)*deck[1]
   const d=distance(x,z)
   if(d>1.8)return h
   const cut=clamp(1-abs(d-.855)/.23)
   return h+(.022-.055*cut*cut)*clamp((1.8-d)*2)
  }
  return {add,distance,mask,segments,decks,bridge,surface}
 }
 // Compacted ground starts at the porch. Stop before any obstruction or stream.
 function approach(net,door,heading,obstructed){
  const [x,z]=door,[s,c]=heading
  let best=55,goal
  for(const e of net.segments){
   if(e.path)continue
   const t=clamp(((x-e.x)*e.u+(z-e.z)*e.v)/e.d),a=e.x+t*e.u,b=e.z+t*e.v
   const d=hypot(x-a,z-b)
   if(d<best&&(a-x)*s+(b-z)*c>.45*d){best=d;goal=[a,b]}
  }
  if(!goal)return []
  const n=Math.ceil(best/.65),line=[door]
  for(let i=1;i<=n;i++){
   const t=i/n,u=x+(goal[0]-x)*t,v=z+(goal[1]-z)*t
   if(obstructed(u,v))return []
   if(i===n||i%5===0)line.push([u,v])
  }
  for(let i=1;i<line.length;i++)net.add(line[i-1],line[i],true)
  return line
 }
 // Narrow, solid rails aligned to the existing traced enclosure lines.
 function timber(v,a,b,width,depth,rgb){
  const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,d=hypot(dx,dz)
  const u=d?dz*width/d:width,w=d?-dx*width/d:0
  function corner(p,i,j){return [p[0]+u*i,p[1]+(d?depth*j:0),p[2]+w*i+(d?0:depth*j)]}
  const points=[[1,1],[-1,1],[-1,-1],[1,-1]]
  const ends=[a,b].map(p=>points.map(([i,j])=>corner(p,i,j)))
  function face(a,b,c,d,k){for(const p of [a,b,c,a,c,d])v.push(...p,rgb[0]*k,rgb[1]*k,rgb[2]*k,1)}
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   face(ends[0][i],ends[0][j],ends[1][j],ends[1][i],[1.1,.81,.55,.92][i])
  }
  if(!d)face(...ends[1],1.21)
 }
 // Close ground cover. Seed every patch from world coordinates, never frame time.
 function patch(x0,z0,net,ground,rand,wet,inside){
  const v=[]
  for(let i=0;i<152;i++){
   const id=(x0*4099+z0)*181+i,x=x0+16*rand(id,321),z=z0+16*rand(id,651)
   const d=net.distance(x,z)
   if(d<1.48&&d>.34||net.distance(x,z,true)<.62||net.bridge(x,z)||wet(x,z))continue
   const bank=wet(x+2,z)||wet(x-2,z)||wet(x,z-2)||wet(x,z+2)
   const median=d<=.34,verge=d<3.7
   if(!bank&&!verge&&rand(id,4)>.19||inside(x,z))continue
   const y=ground(x,z)-.033
   const tone=rand(id,53),h=(.54+.8*rand(id,10))*(bank?.83:median?.11:verge?.37:.25)
   const n=bank?12:median?5:8
   for(let k=0;k<n;k++){
    const a=2.4*k+tone*5,dx=cos(a),dz=sin(a),r=rand(id,k+40)*(median?.105:.26)
    const X=x+dx*r,Z=z+dz*r,b=.018+.037*rand(id,k),H=h*(.6+.55*rand(id,k+17))
    const f=.67+.4*rand(id,k+88)
    v.push(X-b*dz,y,Z+b*dx,.098,.142,.055,1,X+b*dz,y,Z-b*dx,.19,.22,.08,1,
     X+dx*H*.36,y+H,Z+dz*H*.36,(.32+tone*.32)*f,(.493+tone*.12)*f,.139*f,1)
    if(bank&&k%4===0)v.push(X+dx*H*.36-.023,y+H,Z+dz*H*.36,.26,.17,.06,1,
     X+dx*H*.36+.023,y+H,Z+dz*H*.36,.36,.225,.08,1,X+dx*H*.39,y+H+.155,Z+dz*H*.39,.49,.33,.12,1)
   }
  }
  return v
 }
 return {network,approach,timber,patch,size,span}
})()
