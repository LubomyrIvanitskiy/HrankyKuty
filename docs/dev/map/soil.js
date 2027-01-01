// Ground changed by hand: a pit, a mound, a levelled place, another surface.
// {corner:[x,z],size:[w,h],cells,skin} in village metres, one cell for each metre, cells in centimetres.
// skin: what lies on top of each cell, 0 = as it was, then the numbers of `skins`. A record without it is bare relief.
// A place that changed has a track of world.js in cells and skin: one shape for each year in which it was drawn,
// all in one frame. Between two of them the ground moves evenly, the surface changes in its year.
// The surveyed relief stays as it is: this is only what was added to it or taken away.
globalThis.VillageSoil=(()=>{
 const {floor,ceil,min,max,abs,round,hypot,sin,cos}=Math
 const skins=['','grass','earth','clay','sand','stone','asphalt']
 const LIMIT=480,DEEP=3000
 const isTrack=v=>Array.isArray(v)&&v[0]?.from!==undefined
 const make=([x,z])=>({corner:[floor(x)-8,floor(z)-8],size:[17,17],cells:new Float32Array(289),skin:new Uint8Array(289)})
 // A copy for painting. The saved one stays untouched until it is kept.
 const open=s=>({corner:[...s.corner],size:[...s.size],cells:Float32Array.from(s.cells),skin:Uint8Array.from(s.skin||new Uint8Array(s.cells.length))})
 const valid=s=>Array.isArray(s?.corner)&&s.corner.every(Number.isInteger)&&Array.isArray(s.size)&&s.size.every(n=>Number.isInteger(n)&&n>1&&n<=LIMIT)&&[s.cells,s.skin].every((q,i)=>(isTrack(q)?q.flatMap(t=>[t.v,t.till||t.v]):i&&!q?[]:[q]).every(v=>v?.length===s.size[0]*s.size[1]))
 function lift({corner,size,cells},x,z){
  const a=x-corner[0],b=z-corner[1],i=floor(a),j=floor(b),w=size[0]
  if(i<0||j<0||i>=w-1||j>=size[1]-1)return 0
  const u=a-i,v=b-j,k=j*w+i
  return ((cells[k]*(1-u)+cells[k+1]*u)*(1-v)+(cells[k+w]*(1-u)+cells[k+w+1]*u)*v)/100
 }
 const top=({corner,size,skin},x,z)=>{
  const i=round(x)-corner[0],j=round(z)-corner[1]
  return !skin||i<0||j<0||i>=size[0]||j>=size[1]?0:+skin[j*size[0]+i]
 }
 // A brush is a radius or {width,length,turn}: a strip with round ends, turn 0 = along the north.
 function brush(b){
  if(typeof b==='number')b={width:2*b,length:2*b,turn:0}
  const t=(b.turn||0)*Math.PI/180,c=cos(t),s=sin(t),A=b.width/2,B=b.length/2,r=min(A,B)
  if(b.sharp)return {
   reach:[abs(c)*A+abs(s)*B,abs(s)*A+abs(c)*B],
   at:(x,z)=>abs(x*c-z*s)<=A&&abs(x*s+z*c)<=B?1:0,
   rim(n){
    return Array.from({length:n},(_,i)=>{
     const q=4*i/n,k=q%1*2-1,[u,v]=[[k*A,B],[A,-k*B],[-k*A,-B],[-A,k*B]][q|0]
     return [u*c+v*s,v*c-u*s]
    })
   }
  }
  return {
   reach:[abs(c)*(A-r)+abs(s)*(B-r)+r,abs(s)*(A-r)+abs(c)*(B-r)+r],
   // 1 in the middle, 0 at the edge and beyond.
   at(x,z){const u=max(0,abs(x*c-z*s)-A+r),v=max(0,abs(x*s+z*c)-B+r);return max(0,1-(u*u+v*v)/(r*r))},
   // The outline as n points around the middle.
   rim(n){
    return Array.from({length:n},(_,i)=>{
     const a=(i+.5)*2*Math.PI/n,u=cos(a)*r+(cos(a)<0?r-A:A-r),v=sin(a)*r+(sin(a)<0?r-B:B-r)
     return [u*c+v*s,v*c-u*s]
    })
   }
  }
 }
 // An even slope: it starts on the ground at one end of the brush and goes along its turn, down or up.
 // way: -1 down, 1 up. middle: the height is taken in the middle of the brush instead of its end.
 function incline({length,turn=0,slope},x,z,ground,way,middle){
  const t=turn*Math.PI/180,s=sin(t),c=cos(t),half=middle?0:length/2,from=ground(x-s*half,z-c*half),rise=way*Math.tan(slope*Math.PI/180)
  return (a,b)=>from+rise*((a-x)*s+(b-z)*c+half)
 }
 // Room for a brush. false = the place would grow too large.
 function grow(s,x,z,[r,q]){
  const [a,b]=s.corner,[w,h]=s.size,x0=floor(x-r)-1,z0=floor(z-q)-1,x1=ceil(x+r)+1,z1=ceil(z+q)+1
  if(x0>=a&&z0>=b&&x1<a+w&&z1<b+h)return true
  const A=min(a,x0<a?x0-16:a),B=min(b,z0<b?z0-16:b),W=max(a+w,x1>=a+w?x1+17:0)-A,H=max(b+h,z1>=b+h?z1+17:0)-B
  if(W>LIMIT||H>LIMIT)return false
  for(const [key,next] of [['cells',new Float32Array(W*H)],['skin',new Uint8Array(W*H)]]){
   for(let j=0;j<h;j++)next.set(s[key].subarray(j*w,j*w+w),(j+b-B)*W+a-A)
   s[key]=next
  }
  s.corner=[A,B];s.size=[W,H]
  return true
 }
 // tool: dig, heap, level or skin. amount: metres at the middle of the brush; for level a share 0..1.
 // ground(x,z) is the present height there. goal: the height to level to, or the number of the skin.
 // A goal may be a function of the place. Dig and heap then work only until they reach it: a slope.
 // A pyramid: four straight sides over a square, up or down. The brush that makes it is the square itself.
 function pyramid({width,length,turn=0,slope},x,z,ground,way){
  const t=turn*Math.PI/180,s=sin(t),c=cos(t),A=width/2,B=length/2,from=ground(x,z),steep=Math.tan((slope||45)*Math.PI/180)*min(A,B)
  const at=(a,b)=>{const u=a-x,v=b-z;return min(1-abs(u*c-v*s)/A,1-abs(u*s+v*c)/B)}
  return (a,b)=>{const k=at(a,b);return k<=0?ground(a,b):from+way*steep*k}
 }
 function stamp(s,tool,x,z,form,amount,ground,goal){
  const shape=brush(form),[r,t]=shape.reach
  if(!grow(s,x,z,shape.reach))return false
  const w=s.size[0],[a,b]=s.corner
  for(let j=ceil(z-t);j<=z+t;j++)for(let i=ceil(x-r);i<=x+r;i++){
   const q=shape.at(i-x,j-z)
   if(q<=0)continue
   const k=(j-b)*w+i-a,f=q*q
   if(tool==='skin'){s.skin[k]=goal;continue}
   const to=typeof goal==='function'?goal(i,j):goal
   if(tool==='level')s.cells[k]+=(to-ground(i,j))*100*min(1,amount*min(1,f*1.6))
   else if(to!==goal){
    const left=(ground(i,j)-to)*(tool==='dig'?1:-1)
    if(left>0)s.cells[k]+=(tool==='dig'?-100:100)*min(left,amount*min(1,f*1.6))
   }
   else s.cells[k]+=(tool==='dig'?-100:100)*amount*f
   s.cells[k]=max(-DEEP,min(DEEP,s.cells[k]))
  }
  return true
 }
 // The smallest record that keeps the shape, or null when nothing is left of it.
 function pack(s){
  const [w,h]=s.size
  let x0=w,x1=-1,z0=h,z1=-1,top=0,dressed=false
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const v=round(s.cells[j*w+i])
   if(s.skin?.[j*w+i])dressed=true
   if(v||s.skin?.[j*w+i]){x0=min(x0,i);x1=max(x1,i);z0=min(z0,j);z1=max(z1,j);top=max(top,abs(v))}
  }
  if(x1<0||top<3&&!dressed)return null
  x0--;z0--;x1++;z1++
  const W=x1-x0+1,H=z1-z0+1,cells=[],skin=[]
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const k=i<0||j<0||i>=w||j>=h?-1:j*w+i
   cells.push(k<0?0:round(s.cells[k])||0);skin.push(k<0?0:s.skin?.[k]||0)
  }
  const corner=[s.corner[0]+x0,s.corner[1]+z0]
  return {corner,size:[W,H],cells,...dressed&&{skin},at:[corner[0]+(W-1)/2,corner[1]+(H-1)/2],height:max(.01,top/100),width:max(W,H)-1}
 }
 // Where water would stand around a point: {at,bottom,spill,cells}. Water runs down to the lowest place
 // near by and rises from there. cells: [x,z,need] in the order they get wet, need = the level that reaches them.
 // spill: the level at which it finds a way out. null = it runs away at once.
 function basin(ground,x,z,far=120){
  x=round(x);z=round(z)
  const X=x,Z=z
  for(let low=ground(x,z);;){
   let to=null
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const h=ground(x+a,z+b);if(h<low){low=h;to=[x+a,z+b]}}
   if(!to)break
   [x,z]=to
   if(hypot(x-X,z-Z)>32)return null
  }
  const W=2*far+1,seen=new Uint8Array(W*W),heap=[],cells=[],bottom=ground(x,z)
  const push=q=>{let i=heap.push(q)-1;while(i){const p=i-1>>1;if(heap[p][2]<=q[2])break;heap[i]=heap[p];i=p}heap[i]=q}
  const pop=()=>{
   const first=heap[0],q=heap.pop()
   if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][2]<heap[c][2])c++;if(heap[c][2]>=q[2])break;heap[i]=heap[c];i=c}heap[i]=q}
   return first
  }
  let need=bottom
  push([x,z,bottom]);seen[far*W+far]=1
  while(heap.length){
   const [a,b,h]=pop();need=max(need,h)
   if(abs(a-x)>=far||abs(b-z)>=far)break
   cells.push([a,b,need])
   for(const [c,d] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
    const k=(d-z+far)*W+c-x+far
    if(!seen[k]){seen[k]=1;push([c,d,ground(c,d)])}
   }
  }
  return {at:[x,z],bottom,spill:need,cells}
 }
 // The wet part of a basin at a level, as strips [z,x from,x to].
 function flood(b,level){
  const rows=new Map()
  for(const [x,z,need] of b.cells){if(need>level)break;if(!rows.has(z))rows.set(z,[]);rows.get(z).push(x)}
  const strips=[]
  for(const [z,xs] of rows){
   xs.sort((p,q)=>p-q)
   let from=xs[0],to=from
   for(const x of xs.slice(1)){if(x>to+1){strips.push([z,from,to]);from=x}to=x}
   strips.push([z,from,to])
  }
  return strips
 }
 // [[year,value],…] as steps of world.js. smooth: the value goes evenly to the next one.
 const AGO=-9000
 function steps(list,smooth,src='local'){
  if(list.length<2)return list[0]?.[1]
  return [{from:AGO,to:list[0][0],v:list[0][1],src},...list.map(([from,v],i)=>{
   const next=list[i+1]
   return {from,to:next?next[0]:null,v,...smooth&&next&&{till:next[1]},src}
  })]
 }
 // The years in which a value was set. A plain value has the year `drawn`, or none.
 const marks=(track,drawn)=>isTrack(track)?track.filter(t=>t.from>AGO).map(t=>[t.from,t.v]):[[drawn,track]]
 const stages=o=>{
  const skins=isTrack(o.skin)?new Map(marks(o.skin)):null
  return marks(o.cells,o.drawn).map(([year,cells])=>({year,corner:o.corner,size:o.size,cells,skin:skins?skins.get(year):o.skin}))
 }
 // Shapes of several years as one record in one frame, or null when nothing is left of any.
 function join(list){
  list=list.map(s=>({year:s.year,p:pack(s)})).sort((a,b)=>a.year-b.year)
  const real=list.filter(s=>s.p)
  if(!real.length)return null
  if(list.length===1)return {...real[0].p,drawn:real[0].year}
  const A=min(...real.map(s=>s.p.corner[0])),B=min(...real.map(s=>s.p.corner[1]))
  const W=max(...real.map(s=>s.p.corner[0]+s.p.size[0]))-A,H=max(...real.map(s=>s.p.corner[1]+s.p.size[1]))-B
  if(W>LIMIT||H>LIMIT)return null
  const fit=(p,key)=>{
   const out=Array(W*H).fill(0)
   if(p?.[key])for(let j=0;j<p.size[1];j++)for(let i=0;i<p.size[0];i++)out[(j+p.corner[1]-B)*W+i+p.corner[0]-A]=p[key][j*p.size[0]+i]
   return out
  }
  const dressed=real.some(s=>s.p.skin)
  return {corner:[A,B],size:[W,H],cells:steps(list.map(s=>[s.year,fit(s.p,'cells')]),true),...dressed&&{skin:steps(list.map(s=>[s.year,fit(s.p,'skin')]))},
   at:[A+(W-1)/2,B+(H-1)/2],height:max(...real.map(s=>s.p.height)),width:max(W,H)-1}
 }
 // A plot: ground of one kind inside of an outline, outline = [x1,z1,x2,z2,...] in centimetres of the village.
 // soft: the corners are rounded when it is drawn, the points stay as they were set.
 const plot=(()=>{
  const points=o=>Array.from({length:o.outline.length>>1},(_,i)=>[o.outline[2*i]/100,o.outline[2*i+1]/100])
  const edge=o=>{
   let p=points(o)
   if(o.soft&&p.length>2)for(let n=0;n<4;n++)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return [[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]})
   return p
  }
  const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const area=p=>p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0)/2
  const bounds=p=>[min(...p.map(q=>q[0])),min(...p.map(q=>q[1])),max(...p.map(q=>q[0])),max(...p.map(q=>q[1]))]
  // Do two lines of it cross? closed: with the line from the last point to the first.
  const crosses=(p,closed=true)=>{
   const n=p.length,m=closed?n:n-1
   for(let i=0;i<m;i++)for(let j=i+2;j<m;j++){
    if(closed&&i===0&&j===n-1)continue
    const a=p[i],b=p[i+1],c=p[j],d=p[(j+1)%n]
    if(side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0)return true
   }
   return false
  }
  const inside=(p,x,z)=>{let odd=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd}return odd}
  const valid=o=>Array.isArray(o?.outline)&&o.outline.length>5&&o.outline.length<=160&&o.outline.length%2===0&&o.outline.every(Number.isFinite)&&o.skin>0&&o.skin<skins.length&&(b=>b[2]-b[0]<=LIMIT&&b[3]-b[1]<=LIMIT)(bounds(points(o)))
  // Ears are cut off one after another.
  function triangles(p){
   const q=area(p)<0?[...p].reverse():[...p],out=[]
   while(q.length>3){
    let ear=-1
    for(let i=0;i<q.length&&ear<0;i++){
     const a=q[(i+q.length-1)%q.length],b=q[i],c=q[(i+1)%q.length]
     if(side(a,b,c)<=1e-9)continue
     if(q.every(v=>v===a||v===b||v===c||side(a,b,v)<0||side(b,c,v)<0||side(c,a,v)<0))ear=i
    }
    if(ear<0){ear=q.findIndex((b,i)=>side(q[(i+q.length-1)%q.length],b,q[(i+1)%q.length])<=1e-9);if(ear<0)break;q.splice(ear,1);continue}
    out.push([q[(ear+q.length-1)%q.length],q[ear],q[(ear+1)%q.length]]);q.splice(ear,1)
   }
   if(q.length===3)out.push(q)
   return out
  }
  const cut=(p,k,v,sign)=>{
   const out=[]
   p.forEach((a,i)=>{
    const b=p[(i+1)%p.length],u=sign*(a[k]-v),w=sign*(b[k]-v)
    if(u>=0)out.push(a)
    if(u>0&&w<0||u<0&&w>0){const t=u/(u-w);out.push(k?[a[0]+(b[0]-a[0])*t,v]:[v,a[1]+(b[1]-a[1])*t])}
   })
   return out
  }
  // The whole plot in small convex pieces, one step of the net each, so that it lies on uneven land.
  function pieces(p,step=1){
   const out=[]
   for(const t of triangles(p)){
    const [,z0,,z1]=bounds(t)
    for(let j=floor(z0/step);j*step<z1;j++){
     const row=cut(cut(t,1,j*step,1),1,(j+1)*step,-1)
     if(row.length<3)continue
     const [x0,,x1]=bounds(row)
     for(let i=floor(x0/step);i*step<x1;i++){const q=cut(cut(row,0,i*step,1),0,(i+1)*step,-1);if(q.length>2)out.push(q)}
    }
   }
   return out
  }
  return {points,edge,area,bounds,crosses,inside,valid,triangles,pieces}
 })()
 const box=s=>[...s.corner,s.corner[0]+s.size[0],s.corner[1]+s.size[1]]
 return {plot,skins,make,open,valid,lift,top,brush,incline,pyramid,stamp,pack,box,basin,flood,steps,marks,stages,join}
})()
