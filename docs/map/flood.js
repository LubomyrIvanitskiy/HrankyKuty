// Water on the land of the village. A worker: the picture does not wait for the water.
// It has a level and a flow between every two squares: the higher it stands, the harder it pushes, and once it runs, it
// keeps running. Squares are of 8 m, and of 2 m where people dug, so that a ditch is a ditch and a thin dam holds.
// The slopes give their rain to the hollows and channels below them, and only where it is wet the water is counted.
globalThis.VillageFlood=(()=>{
 const {min,max,abs,ceil,floor,round,sign,sqrt,hypot,cbrt}=Math
 const X0=-1300,Z0=-1400,D=8,W=325,H=375,CHUNK=16,CW=ceil(W/CHUNK),CH=ceil(H/CHUNK),n=W*H
 const DT=1,SUB=6,G=9.81,ROUGH=.0036,CALM=.05,DEEP=1.6,HILL=450,WEAK=8,SOAK=30
 const wetness=v=>v===v
 // base: heights in the squares before people dug. lift: what they changed. pond: number of a pond in a square, −1 for none.
 // fine: the squares of 8 m that are cut in 16, with fineBase, fineLift and finePond, 16 values each.
 // levels: of the ponds. lines: the streams, water goes under the roads along them. pipes: tunnels {a,b,sill,length,area,high}.
 // ways: streams that are blocked or dug into {id,line,from,width,flow,end}: points by a metre or so, the water comes at the
 // first of them, from is the number of the first dug one, at the last it goes on by itself if end is true.
 // banks: [2·square, height] of the ground between a square and that on its right, 2·square+1 for that below it.
 // fed: [number of a point, flow] of the streams that come in on the way.
 function make({base,lift,pond,fine=[],fineBase=[],fineLift=[],finePond=[],levels=[],falls=[],lines=[],pipes=[],ways=[],banks=[]}){
  const m=n+fine.length*16,g=new Float32Array(m),up=new Float32Array(m),id=new Int16Array(m).fill(-1),d=new Float32Array(m),brim=new Float32Array(m).fill(-1e9)
  const start=new Int32Array(n).fill(-1);fine.forEach((k,b)=>start[k]=n+b*16)
  g.set(base);if(lift)up.set(lift);if(pond)id.set(pond)
  if(fine.length){g.set(fineBase,n);up.set(fineLift,n);id.set(finePond,n)}
  const cut=k=>k<n&&start[k]>=0,area=k=>k<n?D*D:4
  const placeOf=k=>{if(k<n)return [X0+k%W*D,Z0+floor(k/W)*D];const c=fine[(k-n)>>4],q=(k-n)&15;return [X0+c%W*D-3+2*(q&3),Z0+floor(c/W)*D-3+2*(q>>2)]}
  const at=(x,z)=>{
   const i=round((x-X0)/D),j=round((z-Z0)/D)
   if(i<1||j<1||i>=W-1||j>=H-1)return -1
   const k=j*W+i,s=start[k]
   return s<0?k:s+min(3,max(0,floor((z-Z0-j*D+4)/2)))*4+min(3,max(0,floor((x-X0-i*D+4)/2)))
  }
  // A bank holds a pond to its brim, only where a stream leaves it, or a ditch is dug, there is a way out.
  const raw=g.slice()
  for(let k=0;k<m;k++){
   if(id[k]>=0||cut(k))continue
   const i=k<n?k%W:1,j=k<n?floor(k/W):1
   if(!i||!j||i===W-1||j===H-1)continue
   const [x,z]=placeOf(k),near=k>=n?[-2,0,2]:fine.length?[-5.2,-3,-1,1,3,5.2]:[-5.2,0,5.2]
   for(const b of near)for(const a of near){const o=at(x+a,z+b);if(o>=0&&id[o]>=0)brim[k]=max(brim[k],levels[id[o]])}
   if(brim[k]>-1e8)g[k]=max(g[k],brim[k]+.12)
  }
  for(const line of lines)carve(line)
  for(let k=0;k<m;k++){g[k]=up[k]<-.05?min(g[k],raw[k])+up[k]:g[k]+up[k];if(id[k]>=0&&!cut(k))d[k]=max(0,levels[id[k]]-g[k])}
  // In a pond the squares of its deepest place tell whether it still is full.
  const deepest=levels.map(()=>-1)
  for(let k=0;k<m;k++)if(id[k]>=0&&!cut(k)&&(deepest[id[k]]<0||d[k]>d[deepest[id[k]]]))deepest[id[k]]=k
  const low=levels.map(()=>false)
  // A lake that goes over the edge of the counted land gets its water from there: it does not run out.
  const edge=new Set();for(let k=0;k<n;k++)if(id[k]>=0){const i=k%W,j=floor(k/W);if(i<3||j<3||i>W-4||j>H-4)edge.add(id[k])}
  const kept=[];if(edge.size)for(let k=0;k<m;k++)if(edge.has(id[k])&&!cut(k))kept.push(k)
  const feed=slopes()
  // The usual stream is drawn by itself: here only what stands higher is shown, and whether the bed is wet.
  const quiet=new Uint8Array(m),springs=[],drain=[],runs=ways.map(w=>{
   const cells=w.line.map(([x,z],i)=>{
    const k=at(x,z),[a,b]=w.line[max(0,i-1)],[c,e]=w.line[min(w.line.length-1,i+1)],l=hypot(c-a,e-b)||1
    if(k>=0)quiet[k]=1
    for(let o=-w.width;o<=w.width;o+=w.width/2){const q=at(x+(e-b)/l*o,z-(c-a)/l*o);if(q>=n)quiet[q]=1}
    return k
   })
   const first=cells.find(k=>k>=0)
   if(first!==undefined)springs.push([first,w.flow])
   for(const [i,flow] of w.fed||[])if(cells[i]>=0)springs.push([cells[i],flow])
   if(w.end){const [x,z]=w.line.at(-1);for(const q of [-6,0,6])for(const o of [-6,0,6]){const k=at(x+q,z+o);if(k>=0)drain.push(k)}}
   return cells
  })
  // Wet is a bed through which water runs, or where it stands deep; what is left in the hollows of a flat bed is mud.
  // 0 dry, 1 a trickle, 2 a stream.
  const least=ways.map(w=>min(w.flow,...(w.fed||[]).map(f=>f[1])))
  function through(k){
   if(k<n)return (abs(fx[k])+abs(fz[k])+(k%W?abs(fx[k-1]):0)+(k>=W?abs(fz[k-W]):0))/2
   let s=0;for(const [,f,i] of around().get(k)||[])s+=abs(f[i]);return s
  }
  const wetBed=(k,i)=>{if(k<0)return 2;if(d[k]<.008)return 0;const f=through(k);return f>.35*least[i]?2:f>min(.02,.12*least[i])||d[k]>.3?1:0}
  // The water that was in the bed when it was blocked.
  function begin(known=[]){ways.forEach((w,i)=>{if(!known.includes(w.id))runs[i].forEach((k,q)=>{if(k>=0)d[k]=max(d[k],q<w.from?.2:.1)})});tick=0;gather()}
  // Neighbours of the small squares: to the right and below. joints: between a small and a big one.
  const R=new Int32Array(m-n).fill(-1),B=new Int32Array(m-n).fill(-1),joints=[]
  for(let b=0;b<fine.length;b++){
   const c=fine[b],s=n+b*16
   for(let q=0;q<16;q++){
    const u=q&3,w=q>>2
    if(u<3)R[s-n+q]=s+q+1;else if(start[c+1]>=0)R[s-n+q]=start[c+1]+w*4;else joints.push([s+q,c+1])
    if(w<3)B[s-n+q]=s+q+4;else if(start[c+W]>=0)B[s-n+q]=start[c+W]+u;else joints.push([s+q,c+W])
    if(!u&&start[c-1]<0)joints.push([s+q,c-1])
    if(!w&&start[c-W]<0)joints.push([s+q,c-W])
   }
  }
  const jf=new Float32Array(joints.length)
  const sill=new Float32Array(2*n).fill(-1e9);for(const [e,h] of banks)sill[e]=h
  const js=Float32Array.from(joints,([a,e])=>{const c=fine[(a-n)>>4],l=min(c,e);return sill[2*l+(abs(c-e)>1?1:0)]})
  // The squares round a mouth, those as low as itself.
  function round9([x,z],k){return k<n?[k]:[...new Set([-2,0,2].flatMap(b=>[-2,0,2].map(a=>at(x+a,z+b))))].filter(q=>q>=n&&g[q]<g[k]+.7)}
  for(const p of pipes){p.p=at(p.a[0],p.a[1]);p.q=at(p.b[0],p.b[1]);p.pp=round9(p.a,p.p);p.qq=round9(p.b,p.q);p.v=0;p.fill=0}
  const tubes=pipes.filter(p=>p.p>=0&&p.q>=0&&p.p!==p.q)
  const fx=new Float32Array(m),fz=new Float32Array(m)
  let list=new Int32Array(n),size=0,small=new Int32Array(m-n),many=0,tick=0,store=0,rained=0,time=0
  const on=new Uint8Array(m),sent=new Float32Array(m).fill(NaN),gone=[]
  gather()
  function carve(line){
   const ends=[line[0],line.at(-1)].map(p=>at(...p))
   if(ends[0]<0&&ends[1]<0)return
   const h=e=>e<0?NaN:g[e],path=h(ends[0])<h(ends[1])?line.slice().reverse():line
   let bottom=Infinity,last=null
   const dig=(x,z)=>{const k=at(x,z);if(k<0)return;if(id[k]>=0){bottom=levels[id[k]];return}bottom=min(bottom,g[k]);g[k]=max(bottom,brim[k])}
   for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],steps=max(1,ceil(hypot(u-a,v-b)/(fine.length?.7:2)))
    for(let q=0;q<=steps;q++){
     const x=a+(u-a)*q/steps,z=b+(v-b)*q/steps,k=at(x,z)
     if(k<0){last=null;bottom=Infinity;continue}
     if(last&&last[2]===k)continue
     // Water does not pass through a corner.
     if(last){const p=placeOf(k);if(abs(p[0]-last[0])>.5&&abs(p[1]-last[1])>.5)dig(p[0],last[1])}
     dig(x,z);last=[...placeOf(k),k]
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
   const many=new Int32Array(n).fill(1),feed=new Float32Array(m),to=new Int32Array(n)
   for(let q=n-1;q>=0;q--){const k=order[q];if(from[k]>=0)many[from[k]]+=many[k]}
   for(let q=0;q<n;q++){const k=order[q];to[k]=many[k]>=HILL||full[k]-g[k]>.3||id[k]>=0||from[k]<0?k:to[from[k]];feed[to[k]]++}
   for(const c of fine)if(feed[c]){let k=start[c];for(let q=1;q<16;q++)if(g[start[c]+q]<g[k])k=start[c]+q;feed[k]=feed[c];feed[c]=0}
   return feed
  }
  // The squares that are wet or beside the wet ones.
  function gather(){
   const next=[],little=[]
   const add=k=>{if(k>=0&&!on[k]&&!cut(k)){on[k]=1;(k<n?next:little).push(k)}}
   for(let q=0;q<size;q++)on[list[q]]=0
   for(let q=0;q<many;q++)on[small[q]]=0
   const look=k=>{if(d[k]>.001||feed[k]>1)add(k);else{d[k]=0;fx[k]=fz[k]=0;if(wetness(sent[k]))gone.push(k)}}
   if(!tick)for(let k=0;k<m;k++){if((d[k]>0||feed[k]>1)&&!cut(k))add(k)}
   else{for(let q=0;q<size;q++)look(list[q]);for(let q=0;q<many;q++)look(small[q])}
   const wet=next.slice(),damp=little.slice()
   for(const k of wet)if(d[k]>.001){const i=k%W;if(i<W-1)add(k+1);if(i)add(k-1);if(k+W<n)add(k+W);if(k>=W)add(k-W)}
   for(let k=n;k<m&&damp.length;k++){const r=R[k-n],b=B[k-n];if(r>=0){if(d[k]>.001)add(r);if(d[r]>.001)add(k)}if(b>=0){if(d[k]>.001)add(b);if(d[b]>.001)add(k)}}
   for(const [a,b] of joints){if(d[a]>.001)add(b);if(d[b]>.001)add(a)}
   for(const [k] of springs)add(k)
   for(const p of tubes){if(d[p.p]>.001)p.qq.forEach(add);if(d[p.q]>.001)p.pp.forEach(add)}
   next.sort((a,b)=>a-b);little.sort((a,b)=>a-b)
   size=next.length;list.set(next);many=little.length;small.set(little)
  }
  // The flow over the edge of two squares, by the metre of the edge: far is the way between their middles.
  function push(v,k,q,far,dt,bank=-1e9){
   const h=g[k]+d[k],p=g[q]+d[q],deep=min(DEEP,max(h,p)-max(g[k],g[q],bank))
   if(deep<=.001)return 0
   const e=max(deep,.02)
   return (v*(1-CALM*dt)+G*deep*dt*(h-p)/far)/(1+G*dt*ROUGH*abs(v)/(e*e*cbrt(e)))
  }
  function broad(dt){
   for(let q=0;q<size;q++){
    const k=list[q]
    fx[k]=k%W<W-1&&on[k+1]?push(fx[k]/D,k,k+1,D,dt,sill[2*k])*D:0
    fz[k]=k+W<n&&on[k+W]?push(fz[k]/D,k,k+W,D,dt,sill[2*k+1])*D:0
   }
   for(let q=0;q<size;q++){
    const k=list[q],l=k%W&&on[k-1]?fx[k-1]:0,u=k>=W&&on[k-W]?fz[k-W]:0
    const out=max(0,fx[k])+max(0,fz[k])+max(0,-l)+max(0,-u),have=d[k]*D*D/dt
    if(out>have){const s=have/out;if(fx[k]>0)fx[k]*=s;if(fz[k]>0)fz[k]*=s;if(l<0)fx[k-1]*=s;if(u<0)fz[k-W]*=s}
   }
   for(let q=0;q<size;q++){
    const k=list[q],i=k%W
    d[k]=max(0,d[k]+((i&&on[k-1]?fx[k-1]:0)-fx[k]+(k>=W&&on[k-W]?fz[k-W]:0)-fz[k])*dt/(D*D))
    if(!i||i===W-1||k<W||k+W>=n)d[k]=0
   }
  }
  const sum=new Float32Array(m),out=new Float32Array(m)
  function fineStep(dt){
   for(let q=0;q<many;q++){
    const k=small[q],r=R[k-n],b=B[k-n]
    fx[k]=r>=0&&on[r]?push(fx[k]/2,k,r,2,dt)*2:0
    fz[k]=b>=0&&on[b]?push(fz[k]/2,k,b,2,dt)*2:0
   }
   for(let q=0;q<jf.length;q++){const [a,b]=joints[q];jf[q]=on[a]&&on[b]?push(jf[q]/2,a,b,5,dt,js[q])*2:0}
   const give=(k,f)=>{if(f>0)out[k]+=f}
   for(let q=0;q<many;q++){const k=small[q],r=R[k-n],b=B[k-n];give(k,fx[k]);give(k,fz[k]);if(r>=0)give(r,-fx[k]);if(b>=0)give(b,-fz[k])}
   for(let q=0;q<jf.length;q++){give(joints[q][0],jf[q]);give(joints[q][1],-jf[q])}
   // No square gives more than it has.
   const part=k=>{const have=d[k]*area(k)/dt;return out[k]>have?have/out[k]:1}
   for(let q=0;q<many;q++){
    const k=small[q],r=R[k-n],b=B[k-n]
    if(fx[k])fx[k]*=part(fx[k]>0?k:r);if(fz[k])fz[k]*=part(fz[k]>0?k:b)
   }
   for(let q=0;q<jf.length;q++)if(jf[q])jf[q]*=part(joints[q][jf[q]>0?0:1])
   for(let q=0;q<many;q++){const k=small[q],r=R[k-n],b=B[k-n];sum[k]-=fx[k]+fz[k];if(r>=0)sum[r]+=fx[k];if(b>=0)sum[b]+=fz[k]}
   for(let q=0;q<jf.length;q++){const [a,b]=joints[q];sum[a]-=jf[q];sum[b]+=jf[q];out[a]=out[b]=0}
   for(let q=0;q<many;q++){const k=small[q];d[k]=max(0,d[k]+sum[k]*dt/4);sum[k]=out[k]=0}
   for(let q=0;q<jf.length;q++){const b=joints[q][1];if(sum[b]){d[b]=max(0,d[b]+sum[b]*dt/(D*D));sum[b]=0}}
  }
  // A tunnel: a pipe with a highest place inside. The water over that place, or over the other end, drives it.
  function pipe(p,dt){
   const h=d[p.p]>.02?g[p.p]+d[p.p]:-1e9,e=d[p.q]>.02?g[p.q]+d[p.q]:-1e9,from=h>=e?p.p:p.q,top=max(h,e)
   const over=top-p.sill
   if(over<=.02){p.v=0;p.fill=0;return}
   const way=h>=e?1:-1,head=top-max(p.sill,min(h,e)),fill=min(1,over/p.high)
   p.fill=fill
   if(p.v*way<0)p.v=0
   const v=abs(p.v)
   // The mouth takes half of the head of the speed, the walls take more in a long one.
   p.v=way*(v+G*head*dt/p.length)/(1+dt*v*(.75+.012*p.length/sqrt(p.area))/p.length)
   // It takes from the squares round the mouth and gives to those round the other one.
   const inn=from===p.p?p.pp:p.qq,out=from===p.p?p.qq:p.pp
   let have=0,room=0;for(const k of inn)have+=d[k]*area(k)
   const flow=min(abs(p.v)*p.area*fill*dt,have*.4)
   p.flow=flow/dt
   if(have>0)for(const k of inn)d[k]-=flow*d[k]/have
   for(const k of out)room+=area(k)
   for(const k of out)d[k]+=flow/room
  }
  // rain: millimetres in an hour.
  function step(rain){
   if(tick++%16===0)gather()
   time+=DT;rained+=rain*DT/3600
   // The ground takes a weak rain whole. The slopes give the rest within some ten minutes.
   store+=max(0,rain-WEAK)*.8/3.6e6*DT
   const give=store*DT/600;store-=give
   const drink=SOAK/3.6e6*DT
   const pour=k=>{if(feed[k])d[k]+=give*feed[k]*D*D/area(k);const rest=id[k]>=0?levels[id[k]]-g[k]:0;if(d[k]>rest)d[k]=max(rest,0,d[k]-(quiet[k]&&k<n&&through(k)>.004?drink*.1:drink))}
   for(let q=0;q<size;q++)pour(list[q])
   for(let q=0;q<many;q++)pour(small[q])
   for(const [k,flow] of springs)d[k]+=flow*DT/area(k)
   // Beside the small squares the big ones go in half steps, or a pond would begin to shake.
   if(!many&&!tubes.length)broad(DT)
   else for(let q=0;q<SUB;q++){if(q%(SUB/2)===0)broad(DT/2);if(many)fineStep(DT/SUB);for(const p of tubes)pipe(p,DT/SUB)}
   for(const k of drain)d[k]=id[k]<0?0:min(d[k],max(0,levels[id[k]]-g[k]))
   for(const k of kept)d[k]=max(d[k],levels[id[k]]-g[k])
  }
  function seen(k){
   const o=id[k],l=g[k]+d[k]
   return o>=0&&!low[o]?l>levels[o]+.03?l:NaN:d[k]>(quiet[k]?.5:.06)?l:NaN
  }
  // The way by which water comes back to a dry bed: a film too thin to be drawn over a square. From where the bed is wet
  // again, up against the strongest flow, to the water above the dam. [[x,z,flow,1 where it is drawn anyway],…]
  let sides=null
  function around(){
   if(!sides){
    sides=new Map();const add=(a,b,f,i,s)=>{if(!sides.has(a))sides.set(a,[]);sides.get(a).push([b,f,i,s])},both=(a,b,f,i)=>{add(a,b,f,i,-1);add(b,a,f,i,1)}
    for(let c=n;c<m;c++){if(R[c-n]>=0)both(c,R[c-n],fx,c);if(B[c-n]>=0)both(c,B[c-n],fz,c)}
    joints.forEach(([a,b],i)=>both(a,b,jf,i))
   }
   return sides
  }
  function flowsInto(k,used){
   let best=-1,most=.0015
   const see=(q,f)=>{if(f>most&&!used.has(q)){most=f;best=q}}
   for(const [q,f,i,s] of around().get(k)||[])see(q,f[i]*s)
   if(k<n){if(k%W){see(k-1,fx[k-1])}see(k+1,-fx[k]);if(k>=W)see(k-W,fz[k-W]);if(k+W<n)see(k+W,-fz[k])}
   return [best,most]
  }
  function links(){
   const out=[]
   runs.forEach((cells,i)=>{
    const w=ways[i],above=new Set(cells.slice(0,w.from)),below=new Set(cells.slice(w.from)),wet=k=>wetBed(k,i)>0
    for(let q=w.from+1;q<cells.length&&out.length<6;q++){
     if(!wet(cells[q])||wet(cells[q-1]))continue
     // The strongest flows from outside that come in along this wet piece, not two of them side by side.
     const all=[],met=new Set();let e=q
     for(;e<cells.length&&wet(cells[e]);e++){const c=cells[e];if(c<0||met.has(c))continue;met.add(c);const [o,f]=flowsInto(c,below);if(o>=0&&f>.002)all.push([f,c,o,e])}
     q=e;all.sort((x,y)=>y[0]-x[0])
     const picked=[];for(const f of all)if(picked.length<3&&f[0]>all[0][0]*.25&&picked.every(p=>abs(p[3]-f[3])>30))picked.push(f)
     for(const [most,start,from] of picked){
     const used=new Set([...below,start]),path=[[...placeOf(start),most,0]];let k=from,f=most,home=false
     for(let step=0;k>=0&&step<500;step++){
      used.add(k);path.push([...placeOf(k),f,wetness(seen(k))?1:0])
      if(above.has(k)){home=true;break}
      const [o,v]=flowsInto(k,used);k=o;f=v
     }
     // In the pond above the dam the flow is lost among many: it has come from there if the last of it is drawn water.
     if(home||path.at(-1)[3])out.push(path.reverse())
     }
    }
   })
   return out
  }
  // What has changed since the last time: parts of the land [number, levels], small squares [their big one, 16 levels],
  // the ponds that are not full any more, the tunnels that run.
  function news(){
   deepest.forEach((k,o)=>{if(k>=0&&!edge.has(o)){const l=g[k]+d[k];low[o]=low[o]?l<levels[o]-.015:l<levels[o]-.05}})
   const parts=new Set(),blocks=new Set(),out=[],little=[]
   const mark=k=>{if(k>=n){blocks.add((k-n)>>4);k=fine[(k-n)>>4]}parts.add(floor(k/W/CHUNK)*CW+floor(k%W/CHUNK))}
   for(const k of gone.splice(0))mark(k)
   const compare=k=>{const a=seen(k),b=sent[k];if(wetness(a)!==wetness(b)||abs(a-b)>.012)mark(k)}
   for(let q=0;q<size;q++)compare(list[q])
   for(let q=0;q<many;q++)compare(small[q])
   for(const b of blocks){
    const v=new Float32Array(16);let l=0,c=0
    for(let q=0;q<16;q++){const k=n+b*16+q;v[q]=sent[k]=on[k]?seen(k):NaN;if(wetness(v[q])){l+=v[q];c++}}
    sent[fine[b]]=c?l/c:NaN;little.push([fine[b],v])
   }
   for(const p of parts){
    const v=new Float32Array(CHUNK*CHUNK).fill(NaN),i0=p%CW*CHUNK,j0=floor(p/CW)*CHUNK
    for(let j=0;j<CHUNK&&j0+j<H;j++)for(let i=0;i<CHUNK&&i0+i<W;i++){const k=(j0+j)*W+i0+i;v[j*CHUNK+i]=cut(k)?sent[k]:sent[k]=on[k]?seen(k):NaN}
    out.push([p,v])
   }
   return {links:ways.length?links():[],parts:out,blocks:little,low:low.slice(),pipes:pipes.map(p=>[p.fill,p.v]),ways:runs.map((w,i)=>Uint8Array.from(w,k=>wetBed(k,i)))}
  }
  const fall=list=>{for(const [x,z,level] of list){const k=at(x,z);if(k>=0)d[k]=max(d[k],level-g[k])}tick=0;gather()}
  // The land has changed under the water: a dam, a ditch. The water that was there stays.
  function take(old){
   for(let k=0;k<m;k++){
    if(cut(k))continue
    const [x,z]=placeOf(k),o=old.at(x,z)
    if(o<0)continue
    // What is heaped into the water pushes it out, it does not lift it.
    if((o<n)===(k<n))d[k]=g[k]>old.ground[o]+.001?max(0,min(old.depth[o],old.ground[o]+old.depth[o]-g[k])):old.depth[o]
    else if(k>=n)d[k]=old.depth[o]>.001?max(0,old.ground[o]+old.depth[o]-g[k]):0
    else{let s=0;for(let q=0;q<16;q++)s+=old.depth[o-((o-n)&15)+q];d[k]=s/16}
    // A full pond stays full when its squares are cut anew.
    if((o<n)!==(k<n)&&id[k]>=0&&id[k]<old.low.length&&!old.low[id[k]])d[k]=max(d[k],levels[id[k]]-g[k])
   }
   old.low.forEach((v,o)=>{if(o<low.length)low[o]=v})
   time=old.time;rained=old.rained;store=old.store;tick=0;gather()
  }
  return {step,news,take,fall,begin,ids:ways.map(w=>w.id),sent,at,low,pipes,depth:d,ground:g,feed,cut,get time(){return time},get rained(){return rained},get wet(){return size+many},get store(){return store}}
 }
 // The drawn surface. levels: of all squares, NaN where it is dry. blocks: of the small ones, by their big square.
 // A dry square beside a wet one shares its level, so the water ends where the ground comes out of it. Where the water
 // has not come yet, it goes down into the ground there. ground: heights of the squares, tiny: of the small ones.
 const wetAt=(levels,i,j)=>i>=0&&j>=0&&i<W&&j<H?levels[j*W+i]:NaN
 function node(levels,i,j,ground){
  const v=wetAt(levels,i,j)
  if(wetness(v))return v
  let sum=0,c=0
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=wetAt(levels,i+a,j+b);if(wetness(q)){sum+=q;c++}}
  return c?min(sum/c,ground&&i>=0&&j>=0&&i<W&&j<H?ground[j*W+i]-.06:1e9):NaN
 }
 // Small squares in one row over all the land: a, b count them.
 const raw=(levels,blocks,a,b)=>{const i=a>>2,j=b>>2,v=blocks.get(j*W+i);return v?v[(b&3)*4+(a&3)]:wetAt(levels,i,j)}
 function knot(levels,blocks,a,b,ground,tiny){
  const v=raw(levels,blocks,a,b)
  if(wetness(v))return v
  let sum=0,c=0
  for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const o=raw(levels,blocks,a+p,b+q);if(wetness(o)){sum+=o;c++}}
  if(!c)return NaN
  const k=(b>>2)*W+(a>>2),g=tiny?.get(k)
  return min(sum/c,g?g[(b&3)*4+(a&3)]-.04:ground?ground[k]-.06:1e9)
 }
 const flat=(levels,x,z,ground)=>{
  const u=(x-X0)/D,w=(z-Z0)/D,i=min(W-2,max(0,floor(u))),j=min(H-2,max(0,floor(w))),s=u-i,t=w-j
  const mix=(a,b,k)=>k<=0?a:k>=1?b:wetness(a)?wetness(b)?a+(b-a)*k:a:b
  return mix(mix(node(levels,i,j,ground),node(levels,i+1,j,ground),s),mix(node(levels,i,j+1,ground),node(levels,i+1,j+1,ground),s),t)
 }
 // The level and whether it is wet right here, at a point of the net of small squares.
 function spot(levels,blocks,x,z,ground,tiny){
  const i=round((x-X0)/D),j=round((z-Z0)/D)
  if(!blocks.has(j*W+i))return [flat(levels,x,z,ground),wetness(wetAt(levels,i,j))]
  const u=(x-X0+3)/2,w=(z-Z0+3)/2;let sum=0,c=0,wet=false
  for(const b of w%1?[floor(w),ceil(w)]:[w])for(const a of u%1?[floor(u),ceil(u)]:[u]){const v=knot(levels,blocks,a,b,ground,tiny);if(wetness(v)){sum+=v;c++}wet||=wetness(raw(levels,blocks,a,b))}
  return [c?sum/c:NaN,wet]
 }
 const CUTS=[0,1,3,5,7,8]
 const fineBy=(blocks,k)=>blocks.size&&(blocks.has(k)||blocks.has(k+1)||blocks.has(k+W)||blocks.has(k+W+1))
 // Triangles of one part: x, level, z.
 function skin(levels,part,blocks=new Map(),ground,tiny){
  const v=[],i0=part%CW*CHUNK,j0=floor(part/CW)*CHUNK
  for(let j=j0;j<j0+CHUNK&&j<H-1;j++)for(let i=i0;i<i0+CHUNK&&i<W-1;i++){
   const k=j*W+i,o=levels[k],q=levels[k+1],r=levels[k+W],t=levels[k+W+1]
   if(o!==o&&q!==q&&r!==r&&t!==t)continue
   const x=X0+i*D,z=Z0+j*D
   if(fineBy(blocks,k)){
    const net=CUTS.map(b=>CUTS.map(a=>spot(levels,blocks,x+a,z+b,ground,tiny)))
    for(let b=0;b<5;b++)for(let a=0;a<5;a++){
     const s=[net[b][a],net[b][a+1],net[b+1][a],net[b+1][a+1]]
     if(!s.some(e=>e[1])||s.some(e=>!wetness(e[0])))continue
     const x1=x+CUTS[a],x2=x+CUTS[a+1],z1=z+CUTS[b],z2=z+CUTS[b+1],[c,e,f,h]=s.map(e=>e[0])
     v.push(x1,c,z1,x2,e,z1,x1,f,z2,x2,e,z1,x2,h,z2,x1,f,z2)
    }
    continue
   }
   const a=o===o?o:node(levels,i,j,ground),b=q===q?q:node(levels,i+1,j,ground),c=r===r?r:node(levels,i,j+1,ground),e=t===t?t:node(levels,i+1,j+1,ground)
   v.push(x,a,z,x+D,b,z,x,c,z+D,x+D,b,z,x+D,e,z+D,x,c,z+D)
  }
  return v
 }
 // The level of that surface at a point, or null.
 function level(levels,x,z,blocks=new Map(),ground,tiny){
  const u=(x-X0)/D,w=(z-Z0)/D,i=floor(u),j=floor(w)
  if(i<0||j<0||i>=W-1||j>=H-1)return null
  const k=j*W+i
  if(![0,1,W,W+1].some(q=>wetness(levels[k+q])))return null
  if(fineBy(blocks,k)){
   const a=CUTS.findLastIndex(c=>c<=(u-i)*D),b=CUTS.findLastIndex(c=>c<=(w-j)*D),p=min(a,4),q=min(b,4),x0=X0+i*D,z0=Z0+j*D
   const s=[[0,0],[1,0],[0,1],[1,1]].map(([e,f])=>spot(levels,blocks,x0+CUTS[p+e],z0+CUTS[q+f],ground,tiny))
   if(!s.some(e=>e[1])||s.some(e=>!wetness(e[0])))return null
   const e=((u-i)*D-CUTS[p])/(CUTS[p+1]-CUTS[p]),f=((w-j)*D-CUTS[q])/(CUTS[q+1]-CUTS[q])
   return e+f<=1?s[0][0]*(1-e-f)+s[1][0]*e+s[2][0]*f:s[3][0]*(e+f-1)+s[1][0]*(1-f)+s[2][0]*(1-e)
  }
  const s=u-i,t=w-j,b=node(levels,i+1,j,ground),c=node(levels,i,j+1,ground)
  return s+t<=1?node(levels,i,j,ground)*(1-s-t)+b*s+c*t:node(levels,i+1,j+1,ground)*(s+t-1)+b*(1-t)+c*(1-s)
 }
 // The rain by its strength of 0–100, in millimetres in an hour: from a drizzle to a downpour that happens once in years.
 const rain=power=>.6*Math.exp(.049*power)
 return {make,skin,level,rain,WEAK,X0,Z0,D,W,H,CHUNK,CW,CH,DT}
})()
if(typeof importScripts==='function'){
 let water=null
 onmessage=({data:m})=>{
  if(m.base){const old=m.keep&&water;water=VillageFlood.make(m);if(old)water.take(old);water.begin(old?old.ids:[]);water.fall(m.falls||[]);postMessage({ready:m.id});return}
  if(!water)return
  // So many seconds of the weather, or fewer when the phone is slow.
  const start=performance.now(),until=water.time+m.seconds
  while(water.time<until&&performance.now()-start<m.most)for(let i=0;i<2&&water.time<until;i++)water.step(m.rain)
  postMessage({id:m.id,time:water.time,rained:water.rained,took:performance.now()-start,...water.news()})
 }
}
