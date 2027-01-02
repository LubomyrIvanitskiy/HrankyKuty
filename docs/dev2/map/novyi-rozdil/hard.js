// What stops a body and what carries a foot in the town, read from the drawn triangles themselves,
// so that every wall, fence, step and porch is solid just where it is seen.
const {floor,min,max,abs,hypot}=Math,CELL=4,REACH=1
// Trees, lawns, roads and water are passed through as before.
const firm=row=>['b','prop','site'].includes(row[0])||typeof row[5]==='string'&&row[5]!==''
// Asphalt, slabs and concrete are grey. Grass, leaves and bare earth have a colour, or the mark 2.25 of soft ground.
const laid=(a,i)=>{const t=a[i+6],r=a[i+3],g=a[i+4],b=a[i+5],m=max(r,g,b);return t>=.485&&t<.52||t!==2.25&&m-min(r,g,b)<.2*m}
// a: seven numbers per point. spans: [first number, end, row]. Yields from time to time.
export function* hardSteps(a,spans,ground){
 const data=[],grid=new Map(),tops=[],high=new Map()
 const put=(l,b,r,t,n,grid)=>{
  for(let i=floor((l-REACH)/CELL);i<=floor((r+REACH)/CELL);i++)for(let j=floor((b-REACH)/CELL);j<=floor((t+REACH)/CELL);j++){
   const k=i*65536+j,list=grid.get(k)
   if(list)list.push(n);else grid.set(k,[n])
  }
 }
 let count=0,last=null
 for(const [from,end,row] of spans){
  if(!firm(row))continue
  const roof=max(...row[4].map(([x,z])=>ground(x,z)))+6
  for(let i=from;i<end;i+=21){
   if(++count%3000===0)yield
   const ay=a[i+1],by=a[i+8],cy=a[i+15],lo=min(ay,by,cy)
   const ax=a[i],az=a[i+2],bx=a[i+7],bz=a[i+9],cx=a[i+14],cz=a[i+16],hi=max(ay,by,cy)
   const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),n=hypot(nx,ny,nz)
   if(n<1e-4)continue
   const flat=()=>[min(ax,bx,cx),min(az,bz,cz),max(ax,bx,cx),max(az,bz,cz)]
   // Whatever lies open to the sky high over the earth may carry a person: roofs, canopies, the tops of chimneys.
   if(abs(ny)>.15*n&&n>.3&&hi>roof-4){tops.push([1,ax,ay,az,bx,by,bz,cx,cy,cz]);put(...flat(),tops.length-1,high)}
   if(lo>roof)continue
   if(abs(ny)>.75*n){
    if(n<.12)continue
    data.push([1,ax,ay,az,bx,by,bz,cx,cy,cz,laid(a,i)]);put(...flat(),data.length-1,grid)
    continue
   }
   if(abs(ny)>.06*n||hi-lo<.05)continue
   // A wall stands on a vertical edge. Twigs and blades of grass have none.
   const edge=(x,y,z,u,v,w)=>abs(y-v)>.05&&hypot(x-u,z-w)<.02*abs(y-v)+.001
   if(!edge(ax,ay,az,bx,by,bz)&&!edge(bx,by,bz,cx,cy,cz)&&!edge(cx,cy,cz,ax,ay,az))continue
   let p=[ax,az,bx,bz],d=hypot(ax-bx,az-bz)
   for(const q of [[bx,bz,cx,cz],[cx,cz,ax,az]]){const e=hypot(q[0]-q[2],q[1]-q[3]);if(e>d){d=e;p=q}}
   // The second half of the same rectangle.
   const key=min(p[0],p[2]).toFixed(2)+max(p[0],p[2]).toFixed(2)+min(p[1],p[3]).toFixed(2)+max(p[1],p[3]).toFixed(2)+lo.toFixed(2)+hi.toFixed(2)
   if(key===last)continue
   last=key
   // The last number: how high the top is over the ground at its foot. A kerb on a slope stays a kerb.
   data.push([0,...p,lo,hi,hi-ground((p[0]+p[2])/2,(p[1]+p[3])/2)]);put(min(p[0],p[2]),min(p[1],p[3]),max(p[0],p[2]),max(p[1],p[3]),data.length-1,grid)
  }
 }
 return grid.size||high.size?{data,grid,tops:{data:tops,grid:high}}:null
}
// The nearest wall within r that reaches into the heights lo to hi and is taller than tall: [distance, x, z away from it].
export function wallIn(o,x,z,r,lo,hi,tall=-1e9){
 const list=o.grid.get(floor(x/CELL)*65536+floor(z/CELL))
 let best=r*r,out=null
 if(list)for(const n of list){
  const q=o.data[n]
  if(q[0]||q[7]<tall)continue
  const dx=q[3]-q[1],dz=q[4]-q[2],t=max(0,min(1,((x-q[1])*dx+(z-q[2])*dz)/(dx*dx+dz*dz||1)))
  const u=x-q[1]-t*dx,v=z-q[2]-t*dz,d=u*u+v*v
  if(d>=best||q[6]<=lo||q[5]>=hi)continue
  best=d;const l=Math.sqrt(d)||1
  out=[Math.sqrt(d),u/l,v/l]
 }
 return out
}
// The highest floor over a place that is not above top, or null. found.laid: it is a hard one, good for wheels.
export function floorIn(o,x,z,top,found){
 const list=o.grid.get(floor(x/CELL)*65536+floor(z/CELL))
 let best=null
 if(list)for(const n of list){
  const q=o.data[n]
  if(!q[0])continue
  const [,ax,ay,az,bx,by,bz,cx,cy,cz]=q,D=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
  const u=((x-ax)*(cz-az)-(z-az)*(cx-ax))/D,v=((bx-ax)*(z-az)-(bz-az)*(x-ax))/D
  if(u<-1e-3||v<-1e-3||u+v>1.002)continue
  const y=ay+u*(by-ay)+v*(cy-ay)
  if(y<=top&&(best===null||y>best)){best=y;if(found)found.laid=q[10]}
 }
 return best
}
