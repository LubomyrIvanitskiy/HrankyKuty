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
 // sources: springs [x,z,cubic metres in a second]. soak: how much faster than usual the ground of each square drinks.
 // thin: a layer of water thinner than this is not shown.
 // ways: streams that are blocked or dug into {id,line,from,width,flow,end}: points by a metre or so, the water comes at the
 // first of them, from is the number of the first dug one, at the last it goes on by itself if end is true.
 function make({base,lift,pond,fine=[],fineBase=[],fineLift=[],finePond=[],levels=[],falls=[],lines=[],pipes=[],ways=[],sources=[],soak=null,thin=.06,side=4}){
  // side: how many small squares lie along a big one. 4 of 2 m, or 8 of 1 m where water is all there is.
  const S=side,Q=S*S,C=D/S,E=C/2,HALF=(D-C)/2,SH=S===8?6:4,LAST=S-1
  const m=n+fine.length*Q,g=new Float32Array(m),up=new Float32Array(m),id=new Int16Array(m).fill(-1),d=new Float32Array(m),brim=new Float32Array(m).fill(-1e9)
  const start=new Int32Array(n).fill(-1);fine.forEach((k,b)=>start[k]=n+b*Q)
  g.set(base);if(lift)up.set(lift);if(pond)id.set(pond)
  if(fine.length){g.set(fineBase,n);up.set(fineLift,n);id.set(finePond,n)}
  const cut=k=>k<n&&start[k]>=0,area=k=>k<n?D*D:C*C
  const placeOf=k=>{if(k<n)return [X0+k%W*D,Z0+floor(k/W)*D];const c=fine[(k-n)>>SH],q=(k-n)&(Q-1);return [X0+c%W*D-HALF+C*(q&LAST),Z0+floor(c/W)*D-HALF+C*floor(q/S)]}
  const at=(x,z)=>{
   const i=round((x-X0)/D),j=round((z-Z0)/D)
   if(i<1||j<1||i>=W-1||j>=H-1)return -1
   const k=j*W+i,s=start[k]
   return s<0?k:s+min(LAST,max(0,floor((z-Z0-j*D+4)/C)))*S+min(LAST,max(0,floor((x-X0-i*D+4)/C)))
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
   if(w.end){const [x,z]=w.line.at(-1);for(const q of [-6,0,6])for(const o of [-6,0,6]){const k=at(x+q,z+o);if(k>=0)drain.push(k)}}
   return cells
  })
  const deepSprings=[]
  for(const [x,z,flow,cave] of sources){if(cave>=0){deepSprings.push([pipes[cave],flow]);continue}const c=around(x,z);for(const k of c)springs.push([k,flow/c.length])}
  // Water poured by hand.
  let tap=[]
  let into=null
  function pour(t){
   into=t&&t[3]>=0?[pipes[t[3]],t[2]]:null
   tap=t&&!into?around(t[0],t[1]).map((k,_,c)=>[k,t[2]/c.length]):[]
   if(tap.some(([k])=>!on[k]))gather()
  }
  // The water that was in the bed when it was blocked.
  function begin(known=[]){ways.forEach((w,i)=>{if(!known.includes(w.id))runs[i].forEach((k,q)=>{if(k>=0)d[k]=max(d[k],q<w.from?.2:.1)})});tick=0;gather()}
  // Neighbours of the small squares: to the right and below. joints: between a small and a big one.
  const R=new Int32Array(m-n).fill(-1),B=new Int32Array(m-n).fill(-1),joints=[]
  for(let b=0;b<fine.length;b++){
   const c=fine[b],s=n+b*Q
   for(let q=0;q<Q;q++){
    const u=q&LAST,w=floor(q/S)
    if(u<LAST)R[s-n+q]=s+q+1;else if(start[c+1]>=0)R[s-n+q]=start[c+1]+w*S;else joints.push([s+q,c+1])
    if(w<LAST)B[s-n+q]=s+q+S;else if(start[c+W]>=0)B[s-n+q]=start[c+W]+u;else joints.push([s+q,c+W])
    if(!u&&start[c-1]<0)joints.push([s+q,c-1])
    if(!w&&start[c-W]<0)joints.push([s+q,c-W])
   }
  }
  const jf=new Float32Array(joints.length)
  function around(x,z){const k=at(x,z);return k<0?[]:k<n?[k]:[...new Set([-C,0,C].flatMap(b=>[-C,0,C].map(a=>at(x+a,z+b))))].filter(q=>q>=n)}
  // The squares round a mouth, those as low as itself.
  function round9([x,z],k){return k<n?[k]:[...new Set([-2,0,2].flatMap(b=>[-2,0,2].map(a=>at(x+a,z+b))))].filter(q=>q>=n&&g[q]<g[k]+.7)}
  // A cave can be a vessel under the ground (room: how much it holds by each half a metre, doors: its mouths). Water runs in
  // at the mouths, thin as it is, stands in it, and runs out where a mouth is lower than its level.
  const MOUTH=Array.from({length:8/C},(_,i)=>-HALF+i*C)
  const mouth=([x,z],floor)=>[...new Set(MOUTH.flatMap(b=>MOUTH.map(a=>at(x+a,z+b))))].filter(q=>q>=0&&g[q]<floor+.6)
  const tanks=pipes.filter(p=>p.room)
  for(const t of tanks){t.has=0;t.level=t.base;for(const o of t.doors){o.near=mouth(o.at,o.sill);
   // In a steep bank the low ground before the mouth is some steps away.
   for(let r=4;r<10&&!o.near.length;r+=2)o.near=[...new Set(Array.from({length:16},(_,i)=>at(o.at[0]+r*Math.cos(i*Math.PI/8),o.at[1]+r*Math.sin(i*Math.PI/8))))].filter(q=>q>=0&&g[q]<o.sill+.3)
   o.wide=o.near.reduce((s,k)=>s+area(k),0);o.flow=0;o.way||=[0,0]}}
  function settle(t){
   let q=0;while(q<t.room.length-1&&t.room[q]<t.has)q++
   const under=q?t.room[q-1]:0
   t.level=t.base+(q+min(1,(t.has-under)/max(.01,t.room[q]-under)))*.5
  }
  function tank(t,dt){
   for(const o of t.doors){
    let h=-1e9,have=0
    for(const k of o.near)if(d[k]>0){have+=d[k]*area(k);if(d[k]>.01)h=max(h,g[k]+d[k])}
    const top=max(h,t.level),over=top-max(o.sill,min(h,t.level));o.flow=0
    if(over<=.01||!o.wide)continue
    const v=o.area*min(1,over/1.5)*.6*sqrt(2*G*over)*dt
    if(h>t.level){const f=min(v,have*.4,t.room.at(-1)-t.has);if(f<=0)continue;for(const k of o.near)d[k]-=f*d[k]/have;t.has+=f;o.flow=f/dt}
    else{const f=min(v,over*o.wide*.2,t.has*.2);for(const k of o.near)d[k]+=f/o.wide;t.has-=f;o.flow=-f/dt
     // It leaves the mouth with its speed, the way the tunnel looks.
     const s=min(6,f/dt/max(.2,o.area*min(1,over/1.5)))
     for(const k of o.near)if(k>=n){const x=C*d[k]*s*o.way[0],z=C*d[k]*s*o.way[1];if(abs(x)>abs(fx[k]))fx[k]=x;if(abs(z)>abs(fz[k]))fz[k]=z}
    }
    settle(t)
   }
  }
  for(const p of pipes)if(!p.room){p.p=at(p.a[0],p.a[1]);p.q=at(p.b[0],p.b[1]);p.pp=round9(p.a,p.p);p.qq=round9(p.b,p.q);p.v=0;p.fill=0}
  const tubes=pipes.filter(p=>!p.room&&p.p>=0&&p.q>=0&&p.p!==p.q)
  const fx=new Float32Array(m),fz=new Float32Array(m)
  let list=new Int32Array(n),size=0,small=new Int32Array(m-n),many=0,tick=0,store=0,rained=0,time=0
  const on=new Uint8Array(m),sent=new Float32Array(m).fill(NaN),gone=[]
  const open=soak?new Uint8Array(m):null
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
   for(const c of fine)if(feed[c]){let k=start[c];for(let q=1;q<Q;q++)if(g[start[c]+q]<g[k])k=start[c]+q;feed[k]=feed[c];feed[c]=0}
   return feed
  }
  // The squares that are wet or beside the wet ones.
  function gather(){
   const next=[],little=[]
   const add=k=>{if(k>=0&&!on[k]&&!cut(k)){on[k]=1;(k<n?next:little).push(k)}}
   for(let q=0;q<size;q++)on[list[q]]=0
   for(let q=0;q<many;q++)on[small[q]]=0
   const look=k=>{if(d[k]>.001||feed[k]>1)add(k);else{if(!soak)d[k]=0;fx[k]=fz[k]=0;if(wetness(sent[k]))gone.push(k)}}
   if(!tick)for(let k=0;k<m;k++){if((d[k]>0||feed[k]>1)&&!cut(k))add(k)}
   else{for(let q=0;q<size;q++)look(list[q]);for(let q=0;q<many;q++)look(small[q])}
   const wet=next.slice(),damp=little.slice()
   for(const k of wet)if(d[k]>.001){const i=k%W;if(i<W-1)add(k+1);if(i)add(k-1);if(k+W<n)add(k+W);if(k>=W)add(k-W)}
   for(let k=n;k<m&&damp.length;k++){const r=R[k-n],b=B[k-n];if(r>=0){if(d[k]>.001)add(r);if(d[r]>.001)add(k)}if(b>=0){if(d[k]>.001)add(b);if(d[b]>.001)add(k)}}
   for(const [a,b] of joints){if(d[a]>.001)add(b);if(d[b]>.001)add(a)}
   for(const [k] of springs)add(k)
   for(const [k] of tap)add(k)
   for(const p of tubes){if(d[p.p]>.001)p.qq.forEach(add);if(d[p.q]>.001)p.pp.forEach(add)}
   for(const t of tanks)if(t.has>0)for(const o of t.doors)if(t.level>o.sill)o.near.forEach(add)
   next.sort((a,b)=>a-b);little.sort((a,b)=>a-b)
   size=next.length;list.set(next);many=little.length;small.set(little)
   if(open)for(const k of little)open[k]=0
  }
  // The flow over the edge of two squares, by the metre of the edge: far is the way between their middles.
  function push(v,k,q,far,dt){
   const h=g[k]+d[k],p=g[q]+d[q],deep=min(DEEP,max(h,p)-max(g[k],g[q]))
   if(deep<=.001)return 0
   const e=max(deep,.02)
   return (v*(1-CALM*dt)+G*deep*dt*(h-p)/far)/(1+G*dt*ROUGH*abs(v)/(e*e*cbrt(e)))
  }
  function broad(dt){
   for(let q=0;q<size;q++){
    const k=list[q]
    fx[k]=k%W<W-1&&on[k+1]?push(fx[k]/D,k,k+1,D,dt)*D:0
    fz[k]=k+W<n&&on[k+W]?push(fz[k]/D,k,k+W,D,dt)*D:0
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
  // Living water keeps its run: what comes fast out of a narrow place goes on as a jet. ux, uz: speed over the right and
  // the lower edge of a small square. The speed that the water brings along is taken from where it comes.
  const live=!!soak,ux=live?new Float32Array(m):null,uz=live?new Float32Array(m):null,FULL=3
  const left=live?new Int32Array(m-n).fill(-1):null,over=live?new Int32Array(m-n).fill(-1):null
  if(live)for(let k=n;k<m;k++){const r=R[k-n],b=B[k-n];if(r>=0)left[r-n]=k;if(b>=0)over[b-n]=k}
  let swift=0
  // side: the flow over this edge, u: its speed. back, next: the squares before and after along it. cross: the other flow,
  // up, down: the edges beside this one.
  // The rub of the ground by the depth, in steps of 2 mm.
  const rub=live?Float32Array.from({length:FULL*500+2},(_,i)=>{const e=max(.02,i/500);return G*ROUGH/(e*e*cbrt(e))}):null
  function rush(f,u,k,q,back,next,cross,c1,c2,up,down,dt){
   const x=d[k],y=d[q]
   if(x<=.001&&y<=.001){u[k]=0;return 0}
   const i=g[k],j=g[q],h=i+x,p=j+y;let deep=(h>p?h:p)-(i>j?i:j)
   if(deep<=.001){u[k]=0;return 0}
   if(deep>FULL)deep=FULL
   const v=f[k]/C,e=deep>.02?deep:.02,b=back>=0?(f[back]+f[k])/(2*C):v/2,a=next?(f[k]+f[q])/(2*C):v/2
   // How much comes over from each side, and with what speed.
   const w1=((c1>=0?cross[c1]:0)+(c2>=0?cross[c2]:0))/(2*C),w2=(cross[k]+cross[q])/(2*C)
   let sum=0,with_=0
   if(b>0){sum+=b;with_+=b*(back>=0?u[back]:0)}
   if(a<0){sum-=a;with_-=a*(next?u[q]:0)}
   if(w1>0){sum+=w1;with_+=w1*(up>=0?u[up]:0)}
   if(w2<0){sum-=w2;with_-=w2*(down>=0?u[down]:0)}
   const s=dt/(C*e),r=(v+G*deep*dt*(h-p)/C+s*with_*deep)/(1+s*sum+dt*rub[deep*500|0]*(v<0?-v:v))
   // No faster than a fall of some metres gives.
   const most=deep*9,o=r>most?most:r<-most?-most:r
   u[k]=o/deep;const z=u[k],fast=(z<0?-z:z)+sqrt(G*deep);if(fast>swift)swift=fast
   return o*C
  }
  const nx=live?new Float32Array(m):null,nz=live?new Float32Array(m):null
  function living(dt){
   for(let q=0;q<many;q++){
    const k=small[q],i=k-n,r=R[i],b=B[i],l=left[i],o=over[i]
    nx[k]=r>=0&&on[r]?rush(fx,ux,k,r,l,R[r-n]>=0,fz,o,over[r-n],o,b,dt):0
    nz[k]=b>=0&&on[b]?rush(fz,uz,k,b,o,B[b-n]>=0,fx,l,left[b-n],l,r,dt):0
   }
   for(let q=0;q<many;q++){const k=small[q];fx[k]=nx[k];fz[k]=nz[k]}
  }
  function fineStep(dt){
   if(live)living(dt)
   else for(let q=0;q<many;q++){
    const k=small[q],r=R[k-n],b=B[k-n]
    fx[k]=r>=0&&on[r]?push(fx[k]/C,k,r,C,dt)*C:0
    fz[k]=b>=0&&on[b]?push(fz[k]/C,k,b,C,dt)*C:0
   }
   for(let q=0;q<jf.length;q++){const [a,b]=joints[q];jf[q]=on[a]&&on[b]?push(jf[q]/C,a,b,4+E,dt)*C:0}
   for(let q=0;q<many;q++){
    const k=small[q],x=fx[k],z=fz[k]
    if(x>0)out[k]+=x;else if(x<0)out[R[k-n]]-=x
    if(z>0)out[k]+=z;else if(z<0)out[B[k-n]]-=z
   }
   for(let q=0;q<jf.length;q++){const f=jf[q];if(f>0)out[joints[q][0]]+=f;else if(f<0)out[joints[q][1]]-=f}
   // No square gives more than it has.
   const part=k=>{const have=d[k]*area(k)/dt;return out[k]>have?have/out[k]:1}
   for(let q=0;q<many;q++){
    const k=small[q],x=fx[k],z=fz[k]
    if(x)fx[k]=x*part(x>0?k:R[k-n]);if(z)fz[k]=z*part(z>0?k:B[k-n])
   }
   for(let q=0;q<jf.length;q++)if(jf[q])jf[q]*=part(joints[q][jf[q]>0?0:1])
   for(let q=0;q<many;q++){const k=small[q],x=fx[k],z=fz[k];if(x){sum[k]-=x;sum[R[k-n]]+=x}if(z){sum[k]-=z;sum[B[k-n]]+=z}}
   for(let q=0;q<jf.length;q++){const [a,b]=joints[q];sum[a]-=jf[q];sum[b]+=jf[q];out[a]=out[b]=0}
   for(let q=0;q<many;q++){const k=small[q];d[k]=max(0,d[k]+sum[k]*dt/(C*C));sum[k]=out[k]=0}
   // The front opens the next squares as soon as it is there. Else it would wait for them and stand up like a wall.
   if(live)for(let q=0,was=many;q<was;q++){
    const k=small[q],i=k-n
    if(open[k]||d[k]<=.001)continue
    open[k]=1
    for(const o of [R[i],B[i],left[i],over[i]])if(o>=0&&!on[o]){on[o]=1;small[many++]=o}
   }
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
   if(tick++%(fine.length?size>4000?8:2:16)===0)gather()
   time+=DT;rained+=rain*DT/3600
   // The ground takes a weak rain whole. The slopes give the rest within some ten minutes.
   store+=max(0,rain-WEAK)*.8/3.6e6*DT
   const give=store*DT/600;store-=give
   const drink=SOAK/3.6e6*DT
   const pour=k=>{if(feed[k])d[k]+=give*feed[k]*D*D/area(k);const rest=id[k]>=0?levels[id[k]]-g[k]:0;if(d[k]>rest)d[k]=max(rest,0,d[k]-(soak?drink*soak[k]:drink))}
   for(let q=0;q<size;q++)pour(list[q])
   for(let q=0;q<many;q++)pour(small[q])
   for(const [k,flow] of springs)d[k]+=flow*DT/area(k)
   for(const [k,flow] of tap)d[k]+=flow*DT/area(k)
   for(const [t,flow] of deepSprings){t.has=min(t.room.at(-1),t.has+flow*DT);settle(t)}
   if(into?.[0]?.room){const t=into[0];t.has=min(t.room.at(-1),t.has+into[1]*DT);settle(t)}
   // Beside the small squares the big ones go in half steps, or a pond would begin to shake.
   if(!many&&!tubes.length&&!tanks.length)broad(DT)
   else{
    // As many small steps as the fastest water needs: two for a thin sheet, more for a deep or a rushing one.
    const steps=live?2*min(S===8?12:5,max(1,ceil(swift*.84/C*DT))):SUB;swift=0
    for(let q=0;q<steps;q++){if(q%(steps/2)===0)broad(DT/2);if(many)fineStep(DT/steps);for(const p of tubes)pipe(p,DT/steps);for(const t of tanks)tank(t,DT/steps)}
   }
   for(const k of drain)d[k]=id[k]<0?0:min(d[k],max(0,levels[id[k]]-g[k]))
   for(const k of kept)d[k]=max(d[k],levels[id[k]]-g[k])
  }
  function seen(k){
   const o=id[k],l=g[k]+d[k]
   // Down a steep wall the water is thin and fast, and still it is seen.
   if(live&&k>=n&&d[k]<=thin&&d[k]>.002){const i=k-n,q=max(abs(fx[k]),abs(fz[k]),left[i]>=0?abs(fx[left[i]]):0,over[i]>=0?abs(fz[over[i]]):0);if(q>C*.012)return g[k]+thin+.01}
   return o>=0&&!low[o]?l>levels[o]+.03?l:NaN:d[k]>(quiet[k]?.5:thin)?l:NaN
  }
  // What has changed since the last time: parts of the land [number, levels], small squares [their big one, 16 levels],
  // the ponds that are not full any more, the tunnels that run.
  // The speed of the water in a small square: along x and z.
  const slow=live?new Float32Array((m-n)*2):null
  function speed(k){
   const l=left[k-n],o=over[k-n],e=max(d[k],.03)
   return [((l>=0?fx[l]:0)+fx[k])/2/C/e,((o>=0?fz[o]:0)+fz[k])/2/C/e].map(v=>max(-6,min(6,v)))
  }
  function news(){
   deepest.forEach((k,o)=>{if(k>=0&&!edge.has(o)){const l=g[k]+d[k];low[o]=low[o]?l<levels[o]-.015:l<levels[o]-.05}})
   const parts=new Set(),blocks=new Set(),out=[],little=[]
   const mark=k=>{if(k>=n){blocks.add((k-n)>>SH);k=fine[(k-n)>>SH]}parts.add(floor(k/W/CHUNK)*CW+floor(k%W/CHUNK))}
   for(const k of gone.splice(0))mark(k)
   const compare=k=>{const a=seen(k),b=sent[k];if(wetness(a)!==wetness(b)||abs(a-b)>.012)mark(k)}
   for(let q=0;q<size;q++)compare(list[q])
   for(let q=0;q<many;q++){const k=small[q];compare(k);if(live&&d[k]>thin){const [x,z]=speed(k),i=(k-n)*2;if(abs(x-slow[i])+abs(z-slow[i+1])>.2+.15*(abs(x)+abs(z)))mark(k)}}
   for(const b of blocks){
    const v=new Float32Array(live?3*Q:Q);let l=0,c=0
    for(let q=0;q<Q;q++){const k=n+b*Q+q;v[q]=sent[k]=on[k]?seen(k):NaN;if(wetness(v[q])){l+=v[q];c++}}
    if(live)for(let q=0;q<Q;q++){const k=n+b*Q+q,[x,z]=on[k]&&d[k]>thin?speed(k):[0,0];v[Q+q]=slow[k*2-n*2]=x;v[2*Q+q]=slow[k*2-n*2+1]=z}
    sent[fine[b]]=c?l/c:NaN;little.push([fine[b],v])
   }
   for(const p of parts){
    const v=new Float32Array(CHUNK*CHUNK).fill(NaN),i0=p%CW*CHUNK,j0=floor(p/CW)*CHUNK
    for(let j=0;j<CHUNK&&j0+j<H;j++)for(let i=0;i<CHUNK&&i0+i<W;i++){const k=(j0+j)*W+i0+i;v[j*CHUNK+i]=cut(k)?sent[k]:sent[k]=on[k]?seen(k):NaN}
    out.push([p,v])
   }
   return {parts:out,blocks:little,low:low.slice(),pipes:pipes.map(p=>p.room?[p.has>.05?p.level:-1e9,0,p.doors.map(o=>o.flow)]:[p.fill,p.v]),ways:runs.map(w=>Uint8Array.from(w,k=>k<0||d[k]>.06?1:0))}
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
    else{let s=0;for(let q=0;q<Q;q++)s+=old.depth[o-((o-n)&(Q-1))+q];d[k]=s/Q}
    // A full pond stays full when its squares are cut anew.
    if((o<n)!==(k<n)&&id[k]>=0&&id[k]<old.low.length&&!old.low[id[k]])d[k]=max(d[k],levels[id[k]]-g[k])
   }
   for(const o of old.pipes)if(o.has>0){const t=tanks.find(t=>t.doors.some(a=>o.doors.some(b=>hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])<4)));if(t){t.has=min(t.has+o.has,t.room.at(-1));settle(t)}}
   old.low.forEach((v,o)=>{if(o<low.length)low[o]=v})
   time=old.time;rained=old.rained;store=old.store;tick=0;gather()
  }
  return {step,news,take,fall,begin,pour,ids:ways.map(w=>w.id),sent,at,low,pipes,depth:d,ground:g,feed,cut,get time(){return time},get rained(){return rained},get wet(){return size+many},get store(){return store}}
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
 // blocks.side: how many of them lie along a big one, 4 when it is not said.
 const raw=(levels,blocks,a,b)=>{const S=blocks.side||4,i=floor(a/S),j=floor(b/S),v=blocks.get(j*W+i);return v?v[(b-j*S)*S+a-i*S]:wetAt(levels,i,j)}
 // soft: the front of the water lies on the ground before it, where the picture lets it fade.
 function knot(levels,blocks,a,b,ground,tiny,soft){
  const v=raw(levels,blocks,a,b)
  if(wetness(v))return v
  let sum=0,c=0
  for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const o=raw(levels,blocks,a+p,b+q);if(wetness(o)){sum+=o;c++}}
  if(!c)return NaN
  const S=blocks.side||4,i=floor(a/S),j=floor(b/S),k=j*W+i,g=tiny?.get(k)
  return min(sum/c,g?g[(b-j*S)*S+a-i*S]+(soft?.03:-.04):ground?ground[k]-.06:1e9)
 }
 const flat=(levels,x,z,ground)=>{
  const u=(x-X0)/D,w=(z-Z0)/D,i=min(W-2,max(0,floor(u))),j=min(H-2,max(0,floor(w))),s=u-i,t=w-j
  const mix=(a,b,k)=>k<=0?a:k>=1?b:wetness(a)?wetness(b)?a+(b-a)*k:a:b
  return mix(mix(node(levels,i,j,ground),node(levels,i+1,j,ground),s),mix(node(levels,i,j+1,ground),node(levels,i+1,j+1,ground),s),t)
 }
 // The level and whether it is wet right here, at a point of the net of small squares.
 function spot(levels,blocks,x,z,ground,tiny,soft){
  const i=round((x-X0)/D),j=round((z-Z0)/D)
  if(!blocks.has(j*W+i))return [flat(levels,x,z,ground),wetness(wetAt(levels,i,j))]
  const C=D/(blocks.side||4),u=(x-X0+4)/C-.5,w=(z-Z0+4)/C-.5;let sum=0,c=0,wet=false
  for(const b of w%1?[floor(w),ceil(w)]:[w])for(const a of u%1?[floor(u),ceil(u)]:[u]){const v=knot(levels,blocks,a,b,ground,tiny,soft);if(wetness(v)){sum+=v;c++}wet||=soft&&wetness(v)||wetness(raw(levels,blocks,a,b))}
  return [c?sum/c:NaN,wet]
 }
 // The net of the squares of 1 m has its knots where the drawn land has them, so that no lip comes through a fall.
 const CUTS={4:[0,1,3,5,7,8],8:[0,1,2,3,4,5,6,7,8]},cutsOf=blocks=>CUTS[blocks.side||4]
 const fineBy=(blocks,k)=>blocks.size&&(blocks.has(k)||blocks.has(k+1)||blocks.has(k+W)||blocks.has(k+W+1))
 // The speed of the water at a point, from the small squares around it: [along x, along z], or null where they are big.
 function flow(blocks,x,z){
  if(!blocks.has(round((z-Z0)/D)*W+round((x-X0)/D)))return null
  const S=blocks.side||4,Q=S*S,C=D/S,u=(x-X0+4)/C-.5,w=(z-Z0+4)/C-.5,i=floor(u),j=floor(w);let a=0,b=0,c=0
  for(let q=0;q<4;q++){
   const p=i+(q&1),r=j+(q>>1),v=blocks.get(floor(r/S)*W+floor(p/S)),s=(r%S)*S+p%S
   if(!v||v.length<3*Q||!wetness(v[s]))continue
   const t=(q&1?u-i:1-u+i)*(q>>1?w-j:1-w+j)+.001;a+=v[Q+s]*t;b+=v[2*Q+s]*t;c+=t
  }
  return c?[a/c,b/c]:[0,0]
 }
 // Triangles of one part: x, level, z.
 function skin(levels,part,blocks=new Map(),ground,tiny,soft=false){
  const CUTS=cutsOf(blocks),last=CUTS.length-1,v=[],i0=part%CW*CHUNK,j0=floor(part/CW)*CHUNK
  for(let j=j0;j<j0+CHUNK&&j<H-1;j++)for(let i=i0;i<i0+CHUNK&&i<W-1;i++){
   const k=j*W+i,o=levels[k],q=levels[k+1],r=levels[k+W],t=levels[k+W+1]
   if(o!==o&&q!==q&&r!==r&&t!==t)continue
   const x=X0+i*D,z=Z0+j*D
   if(fineBy(blocks,k)){
    const net=CUTS.map(b=>CUTS.map(a=>spot(levels,blocks,x+a,z+b,ground,tiny,soft)))
    for(let b=0;b<last;b++)for(let a=0;a<last;a++){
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
   const CUTS=cutsOf(blocks),last=CUTS.length-2,a=CUTS.findLastIndex(c=>c<=(u-i)*D),b=CUTS.findLastIndex(c=>c<=(w-j)*D),p=min(a,last),q=min(b,last),x0=X0+i*D,z0=Z0+j*D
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
 return {make,skin,flow,level,rain,WEAK,X0,Z0,D,W,H,CHUNK,CW,CH,DT}
})()
if(typeof importScripts==='function'){
 let water=null
 onmessage=({data:m})=>{
  if(m.base){const old=m.keep&&water;water=VillageFlood.make(m);if(old)water.take(old);water.begin(old?old.ids:[]);water.fall(m.falls||[]);postMessage({ready:m.id});return}
  if(!water)return
  // So many seconds of the weather, or fewer when the phone is slow.
  water.pour(m.tap)
  const start=performance.now(),until=water.time+m.seconds
  while(water.time<until&&performance.now()-start<m.most)for(let i=0;i<2&&water.time<until;i++)water.step(m.rain)
  postMessage({id:m.id,time:water.time,rained:water.rained,took:performance.now()-start,...water.news()})
 }
}
