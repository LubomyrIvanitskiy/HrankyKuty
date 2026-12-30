// Rain on the land of the village. A worker: the picture does not wait for the water.
// The slopes give their water to the hollows and channels below them, and only there, where it is wet, the water moves:
// it has a level and a speed in every square of 8 m. What stands in the way, a road, a bank or a heap, holds it.
globalThis.VillageFlood=(()=>{
 const {min,max,abs,ceil,floor}=Math
 const X0=-1300,Z0=-1400,D=8,W=325,H=375,CHUNK=16,CW=ceil(W/CHUNK),CH=ceil(H/CHUNK)
 const DT=1,G=9.81,ROUGH=.0036,DEEP=2.5,HILL=450,WEAK=8,SOAK=30
 // ground: heights in the squares. pond: levels of the ponds and lakes, NaN elsewhere. lines: the streams, water goes
 // under the roads along them.
 function make(ground,pond,lines=[]){
  const n=W*H,g=Float32Array.from(ground),d=new Float32Array(n),fx=new Float32Array(n),fz=new Float32Array(n),brim=new Float32Array(n).fill(-1e9)
  const at=(x,z)=>{const i=Math.round((x-X0)/D),j=Math.round((z-Z0)/D);return i<1||j<1||i>=W-1||j>=H-1?-1:j*W+i}
  // A bank holds a pond to its brim, only where a stream leaves it there is a way out.
  for(let k=W+1;k<n-W-1;k++)if(pond[k]!==pond[k])for(const q of [1,-1,W,-W,W+1,W-1,1-W,-1-W])if(pond[k+q]===pond[k+q]){brim[k]=pond[k+q];g[k]=max(g[k],pond[k+q]+.25)}
  for(const line of lines)carve(line)
  for(let k=0;k<n;k++)if(pond[k]===pond[k])d[k]=max(0,pond[k]-g[k])
  const feed=slopes()
  let list=new Int32Array(n),size=0,tick=0,store=0,rained=0,time=0
  const on=new Uint8Array(n),sent=new Float32Array(n).fill(NaN)
  const gone=[]
  gather()
  function carve(line){
   const ends=[line[0],line.at(-1)].map(p=>at(...p))
   if(ends[0]<0&&ends[1]<0)return
   const h=e=>e<0?NaN:g[e],path=h(ends[0])<h(ends[1])?line.slice().reverse():line
   let low=Infinity,last=-1
   const dig=k=>{if(pond[k]===pond[k]){low=pond[k];return}low=min(low,g[k]);g[k]=max(low,brim[k])}
   for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],m=max(1,ceil(Math.hypot(u-a,v-b)/2))
    for(let q=0;q<=m;q++){
     const k=at(a+(u-a)*q/m,b+(v-b)*q/m)
     if(k<0){last=-1;low=Infinity;continue}
     if(k===last)continue
     // Water does not pass through a corner.
     if(last>=0&&k%W!==last%W&&floor(k/W)!==floor(last/W))dig(floor(last/W)*W+k%W)
     dig(k);last=k
    }
   }
  }
  // Where the rain of every square comes to the water: the number of squares that each wet place collects.
  function slopes(){
   const full=new Float32Array(n).fill(Infinity),from=new Int32Array(n).fill(-1),order=new Int32Array(n)
   const heapK=new Int32Array(n+1),heapV=new Float32Array(n+1)
   let size=0,done=0
   const push=(k,v)=>{let i=size++;while(i){const p=(i-1)>>1;if(heapV[p]<=v)break;heapV[i]=heapV[p];heapK[i]=heapK[p];i=p}heapV[i]=v;heapK[i]=k}
   const pop=()=>{
    const r=heapK[0],v=heapV[--size],k=heapK[size]
    let i=0
    for(;;){let c=2*i+1;if(c>=size)break;if(c+1<size&&heapV[c+1]<heapV[c])c++;if(v<=heapV[c])break;heapV[i]=heapV[c];heapK[i]=heapK[c];i=c}
    heapV[i]=v;heapK[i]=k;return r
   }
   for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!i||!j||i===W-1||j===H-1){const k=j*W+i;full[k]=g[k];push(k,g[k])}
   while(size){
    const k=pop(),i=k%W;order[done++]=k
    for(const q of [i<W-1?k+1:-1,i?k-1:-1,k+W<n?k+W:-1,k-W])if(q>=0&&full[q]===Infinity){full[q]=max(full[k],g[q]);from[q]=k;push(q,full[q])}
   }
   const many=new Int32Array(n).fill(1),feed=new Float32Array(n),to=new Int32Array(n)
   for(let q=n-1;q>=0;q--){const k=order[q];if(from[k]>=0)many[from[k]]+=many[k]}
   for(let q=0;q<n;q++){const k=order[q];to[k]=many[k]>=HILL||full[k]-g[k]>.3||pond[k]===pond[k]||from[k]<0?k:to[from[k]];feed[to[k]]++}
   return feed
  }
  // The squares that are wet or beside the wet ones.
  function gather(){
   const next=[]
   const add=k=>{if(!on[k]){on[k]=1;next.push(k)}}
   for(let q=0;q<size;q++)on[list[q]]=0
   if(!tick)for(let k=0;k<n;k++){if(d[k]>0||feed[k]>1)add(k)}
   else for(let q=0;q<size;q++){const k=list[q];if(d[k]>.001||feed[k]>1)add(k);else{d[k]=0;fx[k]=fz[k]=0;if(sent[k]===sent[k])gone.push(k)}}
   for(const k of next.slice())if(d[k]>.001){const i=k%W;if(i<W-1)add(k+1);if(i)add(k-1);if(k+W<n)add(k+W);if(k>=W)add(k-W)}
   next.sort((a,b)=>a-b)
   size=next.length;list.set(next)
  }
  function flow(f,k,q){
   if(!on[q]){f[k]=0;return}
   const h=g[k]+d[k],p=g[q]+d[q],deep=min(DEEP,max(h,p)-max(g[k],g[q]))
   if(deep<=.001){f[k]=0;return}
   const v=f[k]/D,m=max(deep,.02)
   f[k]=(v+G*deep*DT*(h-p)/D)/(1+G*DT*ROUGH*abs(v)/(m*m*Math.cbrt(m)))*D
  }
  // rain: millimetres in an hour.
  function step(rain){
   if(tick++%16===0)gather()
   time+=DT;rained+=rain*DT/3600
   // The ground takes a weak rain whole. The slopes give the rest within some ten minutes.
   store+=max(0,rain-WEAK)*.8/3.6e6*DT
   const give=store*DT/600;store-=give
   const drink=SOAK/3.6e6*DT,area=D*D/DT
   for(let q=0;q<size;q++){const k=list[q];if(feed[k])d[k]+=give*feed[k];const rest=pond[k]===pond[k]?max(0,pond[k]-g[k]):0;if(d[k]>rest)d[k]=max(rest,d[k]-drink)}
   for(let q=0;q<size;q++){const k=list[q];if(k%W<W-1)flow(fx,k,k+1);if(k+W<n)flow(fz,k,k+W)}
   for(let q=0;q<size;q++){
    const k=list[q],l=k%W&&on[k-1]?fx[k-1]:0,u=k>=W&&on[k-W]?fz[k-W]:0
    const out=max(0,fx[k])+max(0,fz[k])+max(0,-l)+max(0,-u),have=d[k]*area
    if(out>have){const s=have/out;if(fx[k]>0)fx[k]*=s;if(fz[k]>0)fz[k]*=s;if(l<0)fx[k-1]*=s;if(u<0)fz[k-W]*=s}
   }
   for(let q=0;q<size;q++){
    const k=list[q],i=k%W
    d[k]=max(0,d[k]+((i&&on[k-1]?fx[k-1]:0)-fx[k]+(k>=W&&on[k-W]?fz[k-W]:0)-fz[k])/area)
    if(!i||i===W-1||k<W||k+W>=n)d[k]=0
   }
  }
  const seen=k=>pond[k]===pond[k]?(g[k]+d[k]>pond[k]+.03?g[k]+d[k]:NaN):d[k]>.06?g[k]+d[k]:NaN
  // The parts of the land where the level has changed since the last time: [number of the part, levels].
  function news(){
   const parts=new Set(),out=[]
   for(const k of gone.splice(0))parts.add(floor(k/W/CHUNK)*CW+floor(k%W/CHUNK))
   for(let q=0;q<size;q++){const k=list[q],a=seen(k),b=sent[k];if((a===a)!==(b===b)||abs(a-b)>.012)parts.add(floor(k/W/CHUNK)*CW+floor(k%W/CHUNK))}
   for(const p of parts){
    const v=new Float32Array(CHUNK*CHUNK).fill(NaN),i0=p%CW*CHUNK,j0=floor(p/CW)*CHUNK
    for(let j=0;j<CHUNK&&j0+j<H;j++)for(let i=0;i<CHUNK&&i0+i<W;i++){const k=(j0+j)*W+i0+i;v[j*CHUNK+i]=sent[k]=on[k]?seen(k):NaN}
    out.push([p,v])
   }
   return out
  }
  // The land has changed under the water: a dam, a ditch. The water that was there stays.
  function take(old){
   d.set(old.depth);sent.set(old.sent);time=old.time;rained=old.rained;store=old.store;tick=0;gather()
  }
  return {step,news,take,sent,at,depth:d,ground:g,feed,get time(){return time},get rained(){return rained},get wet(){return size},get store(){return store}}
 }
 // The drawn surface. levels: of all squares, NaN where it is dry. A square between wet ones shares their level, so
 // the water ends where the ground comes out of it.
 const wetAt=(levels,i,j)=>i>=0&&j>=0&&i<W&&j<H?levels[j*W+i]:NaN
 function node(levels,i,j){
  const v=wetAt(levels,i,j)
  if(v===v)return v
  let sum=0,n=0
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=wetAt(levels,i+a,j+b);if(q===q){sum+=q;n++}}
  return n?sum/n:NaN
 }
 // Triangles of one part: x, level, z.
 function skin(levels,part){
  const v=[],i0=part%CW*CHUNK,j0=floor(part/CW)*CHUNK
  for(let j=j0;j<j0+CHUNK&&j<H-1;j++)for(let i=i0;i<i0+CHUNK&&i<W-1;i++){
   const k=j*W+i,o=levels[k],q=levels[k+1],r=levels[k+W],t=levels[k+W+1]
   if(o!==o&&q!==q&&r!==r&&t!==t)continue
   const x=X0+i*D,z=Z0+j*D,a=o===o?o:node(levels,i,j),b=q===q?q:node(levels,i+1,j),c=r===r?r:node(levels,i,j+1),e=t===t?t:node(levels,i+1,j+1)
   v.push(x,a,z,x+D,b,z,x,c,z+D,x+D,b,z,x+D,e,z+D,x,c,z+D)
  }
  return v
 }
 // The level of that surface at a point, or null.
 function level(levels,x,z){
  const u=(x-X0)/D,w=(z-Z0)/D,i=floor(u),j=floor(w)
  if(i<0||j<0||i>=W-1||j>=H-1)return null
  if(![0,1,W,W+1].some(q=>{const a=levels[j*W+i+q];return a===a}))return null
  const s=u-i,t=w-j,b=node(levels,i+1,j),c=node(levels,i,j+1)
  return s+t<=1?node(levels,i,j)*(1-s-t)+b*s+c*t:node(levels,i+1,j+1)*(s+t-1)+b*(1-t)+c*(1-s)
 }
 // The rain by its strength of 0–100, in millimetres in an hour: from a drizzle to a downpour that happens once in years.
 const rain=power=>.6*Math.exp(.049*power)
 return {make,skin,level,rain,WEAK,X0,Z0,D,W,H,CHUNK,CW,CH,DT}
})()
if(typeof importScripts==='function'){
 let water=null
 onmessage=({data:m})=>{
  if(m.ground){const old=m.keep&&water;water=VillageFlood.make(m.ground,m.pond,m.lines);if(old)water.take(old);postMessage({ready:m.id});return}
  if(!water)return
  // So many seconds of the weather, or fewer when the phone is slow.
  const start=performance.now(),until=water.time+m.seconds
  while(water.time<until&&performance.now()-start<m.most)for(let i=0;i<4;i++)water.step(m.rain)
  postMessage({id:m.id,time:water.time,rained:water.rained,took:performance.now()-start,parts:water.news()})
 }
}
