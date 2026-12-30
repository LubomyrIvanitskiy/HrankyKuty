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
  const {X,Z,w,h,far,inside}=shore(ring,1),cells=new Float32Array(w*h)
  for(let k=0;k<cells.length;k++)if(inside[k])cells[k]=-100*most*Math.tanh(max(0,far[k]-1)*slope/most)
  return {corner:[X,Z],size:[w,h],cells}
 }
 // A pond of an old map: only its outline is known. The land of today lies aslant under it, so the water gets one
 // level, the bed goes down from the shore, and the banks come to the water: cut where the land is higher, heaped up
 // like a dam where it is lower. ground(x,z): the land as it is. Gives the change of the land and the rows of water.
 function pond(ring,ground,{slope=.4,most=2.8,reach=18,at=null}={}){
  const {X,Z,w,h,far,inside}=shore(ring,reach+2),cells=new Float32Array(w*h),strips=[]
  const rim=ring.map(([x,z])=>ground(x,z)).sort((a,b)=>a-b),level=at??round(rim[floor(rim.length*.4)]*100)/100
  for(let j=0;j<h;j++){
   let from=null
   for(let i=0;i<=w;i++){
    const k=j*w+i,wet=i<w&&inside[k]
    if(wet&&from===null)from=X+i
    if(!wet&&from!==null){strips.push([Z+j,from,X+i-1]);from=null}
    if(i===w||!wet&&far[k]>=reach)continue
    const d=far[k],t=max(0,min(1,(reach-d)/(reach-1.5))),weight=wet?1:t*t*(3-2*t)
    const aim=wet?level-most*Math.tanh(d*slope/most):level+min(.4,.25*d)
    cells[k]=100*(aim-ground(X+i,Z+j))*weight
   }
  }
  return {level,bottom:level-most,strips,bed:{corner:[X,Z],size:[w,h],cells}}
 }
 // How far every metre of a rectangle around a ring is from it, and which lie inside.
 function shore(ring,room){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),X=floor(min(...xs))-room,Z=floor(min(...zs))-room,w=Math.ceil(max(...xs))-X+1+room,h=Math.ceil(max(...zs))-Z+1+room,inside=new Uint8Array(w*h)
  // The nearest point of the shore goes from cell to cell, so a big lake costs no more than its area.
  const px=new Float32Array(w*h),pz=new Float32Array(w*h),far=new Float32Array(w*h).fill(Infinity)
  const offer=(k,i,j,a,b)=>{const d=(X+i-a)**2+(Z+j-b)**2;if(d<far[k]){far[k]=d;px[k]=a;pz[k]=b}}
  for(let n=0,m=ring.length-1;n<ring.length;m=n++){
   const [a,b]=ring[m],[c,e]=ring[n],u=c-a,v=e-b,l=u*u+v*v||1,steps=Math.ceil(Math.sqrt(l)/.7)
   for(let q=0;q<=steps;q++){
    const ci=round(a+u*q/steps-X),cj=round(b+v*q/steps-Z)
    for(let j=max(0,cj-1);j<=min(h-1,cj+1);j++)for(let i=max(0,ci-1);i<=min(w-1,ci+1);i++){
     const t=max(0,min(1,((X+i-a)*u+(Z+j-b)*v)/l))
     offer(j*w+i,i,j,a+t*u,b+t*v)
    }
   }
  }
  const take=(i,j,di,dj)=>{
   const a=i+di,b=j+dj
   if(a>=0&&b>=0&&a<w&&b<h&&far[b*w+a]<Infinity)offer(j*w+i,i,j,px[b*w+a],pz[b*w+a])
  }
  for(let j=0;j<h;j++){
   for(let i=0;i<w;i++){take(i,j,-1,0);take(i,j,0,-1);take(i,j,-1,-1);take(i,j,1,-1)}
   for(let i=w-1;i>=0;i--)take(i,j,1,0)
  }
  for(let j=h-1;j>=0;j--){
   for(let i=w-1;i>=0;i--){take(i,j,1,0);take(i,j,0,1);take(i,j,1,1);take(i,j,-1,1)}
   for(let i=0;i<w;i++)take(i,j,-1,0)
  }
  for(let j=0;j<h;j++){
   const z=Z+j,cross=[]
   for(let n=0,m=ring.length-1;n<ring.length;m=n++){
    const [a,b]=ring[m],[c,e]=ring[n]
    if((b>z)!==(e>z))cross.push(a+(z-b)*(c-a)/(e-b))
   }
   cross.sort((a,b)=>a-b)
   for(let q=0;q+1<cross.length;q+=2)for(let i=max(0,Math.ceil(cross[q]-X));i<w&&X+i<cross[q+1];i++)inside[j*w+i]=1
  }
  for(let k=0;k<far.length;k++)far[k]=Math.sqrt(far[k])
  return {X,Z,w,h,far,inside}
 }
 // A line that would cross the water goes along the nearer shore instead, `room` metres away from it.
 function detour(line,ring,room=5){
  const n=ring.length,inn=(x,z)=>{let k=false;for(let i=0,j=n-1;i<n;j=i++){const [a,b]=ring[i],[u,v]=ring[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)k=!k}return k}
  const fine=[]
  line.forEach((p,i)=>{
   const q=line[i-1],l=q?Math.hypot(p[0]-q[0],p[1]-q[1]):0,m=Math.ceil(l/2)
   for(let k=1;k<m;k++)fine.push([q[0]+(p[0]-q[0])*k/m,q[1]+(p[1]-q[1])*k/m,0])
   fine.push([p[0],p[1],1])
  })
  const wet=fine.map(([x,z])=>inn(x,z))
  if(!wet.includes(true))return line
  const near=p=>{let b=0,d=Infinity;ring.forEach((q,i)=>{const e=(q[0]-p[0])**2+(q[1]-p[1])**2;if(e<d){d=e;b=i}});return b}
  const step=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]),wide=max(1,min(6,round(4/max(.5,step))))
  const outer=i=>{
   const p=ring[i],a=ring[(i-wide+n)%n],b=ring[(i+wide)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[1]-a[1])/l,v=-(b[0]-a[0])/l
   const s=inn(p[0]+u*1.5,p[1]+v*1.5)?-1:1
   return [p[0]+s*u*room,p[1]+s*v*room]
  }
  const out=[]
  for(let i=0;i<fine.length;i++){
   if(!wet[i]){if(fine[i][2]||wet[i-1]||wet[i+1])out.push(fine[i].slice(0,2));continue}
   let j=i
   while(j+1<fine.length&&wet[j+1])j++
   const a=near(fine[i]),b=near(fine[j]),walk=s=>{const r=[a];let k=a,l=0;while(k!==b){const q=(k+s+n)%n;l+=Math.hypot(ring[q][0]-ring[k][0],ring[q][1]-ring[k][1]);k=q;r.push(k)}return [l,r]}
   const [one,two]=[walk(1),walk(-1)]
   for(const k of (one[0]<two[0]?one:two)[1]){const p=outer(k),q=out.at(-1);if(!inn(...p)&&(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>3))out.push(p)}
   i=j
  }
  return out.length>1?out:line
 }
 // Tunnels that have more than one way out: {a,b: the places at the mouths, sill: the highest floor between them, length,
 // area, high, path of [x,floor,z]}. boxes: where to look.
 function pipes(f,ground,boxes,vessel=false){
  const seen=new Set(),out=[]
  const hollow=(i,j,k)=>{const x=i*S,y=j*S,z=k*S;return y<ground(x,z)-.1&&f.near(x,z)&&f.at(x,y,z)<0}
  const ways=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
  for(const b of boxes)for(let i=floor(b[0]/S);i<=b[2]/S+1;i+=2)for(let k=floor(b[1]/S);k<=b[3]/S+1;k+=2){
   const top=floor((ground(i*S,k*S)-.15)/S)
   if(seen.has(key(i,top,k))||!hollow(i,top,k))continue
   // All of this tunnel, and the places where it comes out.
   const all=new Map([[key(i,top,k),[i,top,k]]]),row=[[i,top,k]],doors=[]
   for(let q=0;q<row.length&&row.length<MOST;q++){
    const [u,v,w]=row[q];let out=false
    for(const [a,c,e] of ways){
     const id=key(u+a,v+c,w+e)
     if(all.has(id))continue
     if((v+c)*S>=ground((u+a)*S,(w+e)*S)-.1){out=true;continue}
     if(hollow(u+a,v+c,w+e)){all.set(id,[u+a,v+c,w+e]);row.push([u+a,v+c,w+e])}
    }
    if(out)doors.push([u,v,w])
   }
   for(const id of all.keys())seen.add(id)
   const mouths=[]
   for(const p of doors){
    const near=mouths.find(m=>m.some(q=>Math.hypot(q[0]-p[0],q[2]-p[2])*S<1.6))
    if(near)near.push(p);else mouths.push([p])
   }
   // Pieces of one mouth that met later.
   for(let a=0;a<mouths.length;a++)for(let c=mouths.length-1;c>a;c--)if(mouths[a].some(p=>mouths[c].some(q=>Math.hypot(q[0]-p[0],q[2]-p[2])*S<1.6))){mouths[a].push(...mouths.splice(c,1)[0]);c=mouths.length}
   // Or all of it is one vessel: how much goes in up to each half a metre of its height, and for each mouth the height
   // that the water has to pass there, on the way to the lowest place or in the mouth itself.
   if(vessel){
    if(!mouths.length)continue
    const cells=[...all.values()];let deep=cells[0];for(const p of cells)if(p[1]<deep[1])deep=p
    let high=deep[1];for(const p of cells)high=max(high,p[1])
    const room=new Array(high-deep[1]+1).fill(0);for(const p of cells)room[p[1]-deep[1]]+=S*S*S
    for(let q=1;q<room.length;q++)room[q]+=room[q-1]
    const from=new Map([[key(...deep),[null,deep[1]*S]]]),queue=heap();queue.push([...deep,deep[1]*S])
    while(queue.size){
     const [u,v,w,need]=queue.pop(),id=key(u,v,w)
     for(const [a,c,e] of ways){const to=key(u+a,v+c,w+e);if(all.has(to)&&!from.has(to)){const n=max(need,(v+c)*S)+1e-5;from.set(to,[id,n]);queue.push([u+a,v+c,w+e,n])}}
    }
    // The floor itself under a knot, not the knot.
    const floorAt=([u,v,w])=>{while(all.has(key(u,v-1,w)))v--;let y=v*S;while(y>v*S-S&&f.at(u*S,y-.05,w*S)<0)y-=.05;return y}
    // A tunnel close under the land can be open along its way: such a mouth is some, one for each four metres.
    const doors=mouths.flatMap(m=>{const by=new Map();for(const p of m){const id=floor(p[0]*S/4)+','+floor(p[2]*S/4);if(by.has(id))by.get(id).push(p);else by.set(id,[p])}return m.length<40?[m]:[...by.values()].filter(q=>q.length>2)}).sort((a,b)=>b.length-a.length).slice(0,24).map(m=>{
     // The lip of a mouth: the lowest place where the water of the cave can step out on the land.
     let low=m[0],lip=Infinity
     for(const p of m){
      const bottom=floorAt(p)
      if(bottom<lip)for(const [a,c,e] of ways){const h=ground((p[0]+a)*S,(p[2]+e)*S);if((p[1]+c)*S>=h-.1&&max(bottom,h)<lip){lip=max(bottom,h);low=p}}
     }
     if(lip===Infinity)lip=floorAt(low)
     const path=[];for(let id=key(...low);id!==null;id=from.get(id)[0])path.push(all.get(id))
     const line=path.filter((_,q)=>q%4===0||q===path.length-1).map(p=>[p[0]*S,floorAt(p),p[2]*S])
     // The narrowest place on the way in: the hollow cut across.
     let tight=max(.4,m.length*S*S*.6)
     for(let q=4;q<path.length-4;q+=4){
      const [a,b]=[path[q-4],path[q+4]],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,way=b.map((v,e)=>(v-a[e])/l),c=path[q],cut=[c],met=new Set([key(...c)])
      for(let e=0;e<cut.length&&cut.length*S*S<tight;e++)for(const [x,y,z] of ways){
       const p=[cut[e][0]+x,cut[e][1]+y,cut[e][2]+z],id=key(...p)
       if(!met.has(id)&&all.has(id)&&Math.abs((p[0]-c[0])*way[0]+(p[1]-c[1])*way[1]+(p[2]-c[2])*way[2])<=.75){met.add(id);cut.push(p)}
      }
      tight=min(tight,max(.25,cut.length*S*S))
     }
     const e=path[min(6,path.length-1)],far=Math.hypot(low[0]-e[0],low[2]-e[2])||1
     return {way:[(low[0]-e[0])/far,(low[2]-e[2])/far],at:[low[0]*S,low[2]*S],sill:path.reduce((h,p)=>max(h,floorAt(p)),lip),area:min(6,tight),path:line}
    })
    out.push({room,base:deep[1]*S-S/2,doors,cells,all});continue
   }
   for(let m=1;m<mouths.length&&m<5;m++){
    const queue=heap(),from=new Map(),goal=new Set(mouths[m].map(p=>key(...p)));let end=null
    for(const p of mouths[0]){const id=key(...p);if(!from.has(id)){from.set(id,null);queue.push([...p,p[1]*S])}}
    while(queue.size){
     const [u,v,w,need]=queue.pop(),id=key(u,v,w)
     if(goal.has(id)){end={id,need};break}
     for(const [a,c,e] of ways){const to=key(u+a,v+c,w+e);if(all.has(to)&&!from.has(to)){from.set(to,id);queue.push([u+a,v+c,w+e,Math.max(need,(v+c)*S)+1e-5])}}
    }
    if(!end)continue
    const path=[];for(let id=end.id;id!==null&&id!==undefined;id=from.get(id))path.unshift(all.get(id))
    const line=path.filter((_,q)=>q%4===0||q===path.length-1).map(([u,v,w])=>{while(all.has(key(u,v-1,w)))v--;return [u*S,v*S-S/2,w*S]})
    let length=1;for(let q=1;q<line.length;q++)length+=Math.hypot(...line[q].map((v,e)=>v-line[q-1][e]))
    const area=Math.min(6,Math.max(.4,all.size*S*S*S/length))
    // The mouth is in the bank: its water is in the lowest place before it.
    const place=([x,,z])=>{let best=[x,z],low=ground(x,z);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const h=ground(x+a,z+c);if(h<low){low=h;best=[x+a,z+c]}}return best}
    out.push({a:place(line[0]),b:place(line.at(-1)),sill:Math.max(...line.map(p=>p[1])),length,area,high:Math.sqrt(area),path:line})
   }
  }
  return out
 }
 const inside=(all,x,y,z)=>all.has(key(round(x/S),round(y/S),round(z/S)))
 return {inside,seep,holds,bed,pond,detour,pipes}
})()
