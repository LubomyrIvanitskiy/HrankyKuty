// Water is a level over the land and nothing more: whatever is hollow and lower than the level is water.
// The level and the land each have their own history, so here is only what follows from them.
globalThis.VillageWater=(()=>{
 const {floor,min,max,round}=Math
 const S=.5,MOST=250000
 const key=(i,j,k)=>((i+32768)*65536+k+32768)*8192+j+2048
 function heap(){
  const a=[]
  return {
   get size(){return a.length},
   push(q){let i=a.push(q)-1;while(i){const p=i-1>>1;if(a[p][3]<=q[3])break;a[i]=a[p];i=p}a[i]=q},
   pop(){
    const first=a[0],q=a.pop()
    if(a.length){let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][3]<a[c][3])c++;if(a[c][3]>=q[3])break;a[i]=a[c];i=c}a[i]=q}
    return first
   }
  }
 }
 // Water of a basin goes into the tunnels that open under its level, and stands in them as high as in the pond.
 // f: field of the tunnels, ground(x,z): the land. A tunnel that comes out lower lets the water away down to its
 // highest step. Gives {level,wet,tops}: the level that stays, the wet knots, and the columns [x,z] with a surface.
 function seep(f,ground,basin,level){
  const from=new Map(basin.cells.map(([x,z,need])=>[x+','+z,need])),queue=heap(),seen=new Set(),wet=new Map()
  const hollow=(x,y,z)=>f.near(x,z)&&f.at(x,y,z)<0
  const add=(i,j,k,need)=>{
   const id=key(i,j,k)
   if(seen.has(id))return
   const x=i*S,y=j*S,z=k*S,air=y>ground(x,z)
   if(!air&&!hollow(x,y,z))return
   seen.add(id);queue.push([i,j,k,max(need,y-S/2),air])
  }
  for(const [x,z,need] of basin.cells){
   if(need>level)break
   if(!f.near(x,z))continue
   for(let i=2*x-1;i<=2*x+1;i++)for(let k=2*z-1;k<=2*z+1;k++){
    const g=ground(i*S,k*S)
    if(g>level)continue
    for(let j=floor(g/S);j>=floor((g-1)/S);j--)if(hollow(i*S,j*S,k*S)){add(i,j,k,max(need,g));break}
   }
  }
  let spill=Infinity
  while(queue.size&&seen.size<MOST){
   const [i,j,k,need,air]=queue.pop()
   if(need>=level)break
   if(air){
    // Back in the same pond is no way out.
    const u=round(i*S),w=round(k*S)
    let own=false
    for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++)own||=from.get((u+p)+','+(w+q))<=level
    if(!own){spill=need;break}
    continue
   }
   wet.set(key(i,j,k),[i,j,k,need])
   add(i+1,j,k,need);add(i-1,j,k,need);add(i,j+1,k,need);add(i,j-1,k,need);add(i,j,k+1,need);add(i,j,k-1,need)
  }
  const stay=min(level,spill),knots=new Set(),tops=new Map()
  for(const [id,[i,j,k,need]] of wet){
   if(need>=stay)continue
   knots.add(id)
   if(j*S>stay-.8)tops.set(i+','+k,[i*S,k*S])
  }
  return {level:stay,wet:knots,tops:[...tops.values()]}
 }
 // Is a point of a tunnel in this water? The walls are rough, so the neighbours of a knot count too.
 function holds({level,wet},x,y,z){
  if(!wet?.size||y>=level)return false
  const i=round(x/S),j=round(y/S),k=round(z/S)
  for(const [a,b,c] of [[0,0,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0],[0,1,0]])if(wet.has(key(i+a,j+b,k+c)))return true
  return false
 }
 // The bed of a lake with this outline, as ground taken away: cells in centimetres, like dug earth.
 // It goes down from the shore with a slope, evenly rounded, to the depth `most`.
 function bed(ring,slope,most){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),X=floor(min(...xs))-1,Z=floor(min(...zs))-1,w=Math.ceil(max(...xs))-X+2,h=Math.ceil(max(...zs))-Z+2,cells=new Float32Array(w*h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=X+i,z=Z+j
   let d=Infinity,inside=false
   for(let n=0,m=ring.length-1;n<ring.length;m=n++){
    const [a,b]=ring[m],[c,e]=ring[n],u=c-a,v=e-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    d=min(d,(x-a-t*u)**2+(z-b-t*v)**2)
    if((b>z)!==(e>z)&&x<a+(z-b)*u/v)inside=!inside
   }
   if(inside)cells[j*w+i]=-100*most*Math.tanh(max(0,Math.sqrt(d)-1)*slope/most)
  }
  return {corner:[X,Z],size:[w,h],cells}
 }
 return {seep,holds,bed}
})()
