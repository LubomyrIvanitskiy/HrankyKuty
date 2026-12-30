// Experimental local catchment. All coordinates and elevations are in metres.
// One step represents 60 s of forcing. Diffusion is accelerated for play, not calibrated.
globalThis.Catchment=class Catchment{
 constructor(x,z,n=161,s=2){
  this.n=n;this.s=s;this.x=Math.round(x)-(n>>1)*s;this.z=Math.round(z)-(n>>1)*s
  for(const name of ['bed','speed','soil','snow','dam','base','initial','weight'])this[name]=new Float32Array(n*n)
  this.depth=new Float64Array(n*n)
  const radius=(n>>1)*s,fade=Math.min(radius*.4,42)
  for(let i=0;i<n*n;i++){
   const r=Math.hypot(i%n-(n>>1),Math.floor(i/n)-(n>>1))*s
   const t=Math.max(0,Math.min(1,(radius*.86-r)/fade))
   this.weight[i]=t*t*(3-2*t)
  }
  this.objects=[];this.elapsed=0;this.out=0;this.input=0;this.retained=0;this.vapor=0;this.ice=0;this.holes=[];this.drains=[]
 }
 index(x,z){
  const i=Math.round((x-this.x)/this.s),j=Math.round((z-this.z)/this.s)
  return i>=0&&j>=0&&i<this.n&&j<this.n?i+j*this.n:-1
 }
 point(k){return [this.x+(k%this.n)*this.s,this.z+Math.floor(k/this.n)*this.s]}
 sample(ground,water,start=0,end=this.depth.length,keep=false){
  for(let k=start;k<end;k++){
   const [x,z]=this.point(k),b=ground(x,z)
   this.base[k]=this.bed[k]=b
   if(!keep)this.initial[k]=this.depth[k]=Math.max(0,(water(x,z)??b)-b)
  }
 }
 rebuild(objects){
  this.objects=objects;this.bed.set(this.base);this.dam.fill(0);this.sources=[];this.mills=[]
  for(const o of objects){
   const k=this.index(o.x,o.z)
   if(o.kind==='spring'&&k>=0)this.sources.push([k,o.value])
   if(o.kind==='mill'&&k>=0)this.mills.push([k,o])
   if(o.kind!=='dam'&&o.kind!=='cut')continue
   const dx=o.u-o.x,dz=o.v-o.z,den=dx*dx+dz*dz||1
   for(let i=0;i<this.bed.length;i++){
    const [x,z]=this.point(i),a=x-o.x,b=z-o.z,t=Math.min(1,Math.max(0,(a*dx+b*dz)/den)),r=Math.hypot(a-dx*t,b-dz*t)
    const dh=o.value*Math.max(0,Math.min(1,(3.6-r)/1.8))
    if(o.kind==='dam')this.dam[i]=Math.max(this.dam[i],dh)
    else this.bed[i]-=dh
   }
  }
  for(let i=0;i<this.bed.length;i++)this.bed[i]+=this.dam[i]
  // Order the downhill edges once per terrain edit. A parcel may cross many
  // cells in one simulated minute, but cannot cross a higher dry saddle.
  const b=this.bed,n=this.n
  const order=Uint32Array.from(b,(_,i)=>i).sort((i,j)=>b[j]-b[i])
  const edges=new Uint32Array(4*n*(n-1))
  let k=0
  for(const i of order){
   const x=i%n
   if(x&&b[i]>b[i-1]){edges[k++]=i;edges[k++]=i-1}
   if(x<n-1&&b[i]>=b[i+1]){edges[k++]=i;edges[k++]=i+1}
   if(i>=n&&b[i]>b[i-n]){edges[k++]=i;edges[k++]=i-n}
   if(i<b.length-n&&b[i]>=b[i+n]){edges[k++]=i;edges[k++]=i+n}
  }
  this.edges=edges
  this.order=order
  this.down=order.slice()
  for(let k=0;k<edges.length;k+=2){
   const i=edges[k],j=edges[k+1]
   if(b[j]<b[this.down[i]])this.down[i]=j
  }
 }
 // Blend runoff into the original lake at the edge of the moving simulation.
 height(i){
  const d=this.initial[i]+(this.depth[i]-this.initial[i])*this.weight[i]
  return this.reach?Math.max(d,this.reach.pool[i]-this.bed[i]):d
 }
 margin(i){
  const d=this.height(i)
  return d-(this.initial[i]>0?.002:.018)
 }
 level(x,z){
  const i=this.index(x,z)
  if(i<0||!this.weight[i])return undefined
  return this.margin(i)>0?this.bed[i]+this.height(i):null
 }
 // Clip each triangle at the wet/dry isoline. Subdivide only within reach of a bore.
 surface(out,water,ice,poolOnly=false){
  const {n,s,bed,holes}=this,cold=this.ice>=.08
  const mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t)
  const point=i=>[this.x+i%n*s,bed[i]+this.height(i),this.z+Math.floor(i/n)*s,this.margin(i)]
  const emit=(a,b,c,near,depth=0)=>{
   if(a[3]<=0&&b[3]<=0&&c[3]<=0)return
   if(near&&depth<3){
    const p=mid(a,b),q=mid(b,c),r=mid(c,a)
    emit(a,p,r,true,depth+1);emit(p,b,q,true,depth+1);emit(q,c,r,true,depth+1);emit(p,q,r,true,depth+1)
    return
   }
   const solid=cold&&(!near||this.frozen((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3))
   const color=solid?ice:water
   const add=p=>out.push(p[0],p[1]+(solid?.055:0),p[2],color[0],color[1],color[2],solid?3.4:3.25)
   if(a[3]>0&&b[3]>0&&c[3]>0){add(a);add(b);add(c);return}
   const poly=[]
   let u=c
   for(const v of [a,b,c]){
    if((u[3]>0)!==(v[3]>0)){
     // Intersect the wet free surface with the bank, never stretch it up a dry wall.
     const wet=u[3]>0?u:v,dry=wet===u?v:u
     const bank=Math.max(-dry[3],dry[1]-wet[1])
     const shore=mid(wet,dry,wet[3]/(wet[3]+bank))
     shore[1]=Math.min(shore[1],wet[1])
     poly.push(shore)
    }
    if(v[3]>0)poly.push(v)
    u=v
   }
   for(let j=2;j<poly.length;j++){add(poly[0]);add(poly[j-1]);add(poly[j])}
  }
  for(let i=0;i<bed.length-n;i++){
   if(poolOnly){
    const p=this.reach.pool
    if(!p[i]&&!p[i+1]&&!p[i+n]&&!p[i+n+1])continue
   }
   if(i%n===n-1||!this.weight[i]&&!this.weight[i+1]&&!this.weight[i+n]&&!this.weight[i+n+1])continue
   if(this.margin(i)<=0&&this.margin(i+1)<=0&&this.margin(i+n)<=0&&this.margin(i+n+1)<=0)continue
   const a=point(i),b=point(i+1),c=point(i+n+1),d=point(i+n)
   const near=cold&&holes.some(h=>Math.hypot(a[0]+s/2-h.x,a[2]+s/2-h.z)<1.7+s)
   emit(a,b,d,near);emit(b,c,d,near)
  }
 }
 frozen(x,z){return this.ice>=.08&&!this.holes.some(h=>h.until>this.elapsed&&Math.hypot(x-h.x,z-h.z)<1.7)}
 step(temp,mm,weather){
  const {n,s,depth:d,bed:b,snow,speed}=this,area=s*s
  if(this.reach)for(const k of this.reach.seeds){
   d[k]=Math.max(0,d[k]-this.initial[k]);b[k]+=this.initial[k]
  }
  const rain=weather===3?mm/60000:0,flurry=weather===4?mm/60000:0
  const thaw=Math.max(temp,0)*.000006,evap=Math.max(0,temp-4)*.00000085
  this.elapsed++
  this.ice=Math.min(.6,Math.max(0,this.ice-temp*.00013))
  this.holes=this.holes.filter(h=>h.until>this.elapsed&&this.ice>.01)
  speed.fill(0)
  for(const [k,rate] of this.sources){const v=rate*.06;d[k]+=v/area;this.input+=v}
  this.input+=(rain+flurry)*area*d.length
  for(let i=0;i<d.length;i++){
   snow[i]+=flurry
   const melt=Math.min(snow[i],thaw);snow[i]-=melt
   // Soil fills initially, then drains slowly. Only new runoff can infiltrate.
   const runoff=rain+melt
   const intake=temp<=0?0:Math.min(runoff,.00018+Math.max(0,.037-this.soil[i])*.055)
   this.soil[i]=Math.max(0,Math.min(.037,this.soil[i]+intake)-.00006-evap)
   this.retained+=intake*area
   d[i]+=runoff-intake
   const loss=Math.min(d[i],evap);d[i]-=loss;this.vapor+=loss*area
  }
  // Route sheet flow down the steepest open face, stopping at standing
  // water. Never send more than the receiving column can hold below the sill.
  for(let k=0;k<this.order.length;k++){
   const i=this.order[k],j=this.down[i]
   if(i===j||!d[i])continue
   const room=b[i]-b[j]-d[j]
   if(room<=0)continue
   const q=Math.min(d[i],room)*(this.ice>=.08?.15:1)
   d[i]-=q;d[j]+=q;speed[i]+=q
  }
  // Equalise neighbouring free surfaces in place. Reverse sweeps spread
  // backwater upstream only once a depression fills to its spill height.
  const edges=this.edges,factor=this.ice>=.08?.12:.5
  for(let pass=0;pass<4;pass++){
   const dir=pass%2?-2:2
   for(let k=dir<0?edges.length-2:0;k>=0&&k<edges.length;k+=dir){
    const i=edges[k],j=edges[k+1]
    const diff=(b[i]-b[j])+(d[i]-d[j])
    const from=diff>0?i:j,to=diff>0?j:i
    if(!d[from])continue
    const q=Math.min(Math.abs(diff)*factor,d[from])
    d[from]-=q;d[to]+=q;speed[from]+=q
   }
  }
  for(let i=0;i<d.length;i++){
   if(i<n||i>=d.length-n||i%n===0||i%n===n-1){
    const q=d[i]*.32;d[i]-=q;this.out+=q*area
   }
  }
  if(this.reach){
   for(const k of this.reach.seeds)b[k]-=this.initial[k]
   for(const k of this.reach.seeds)d[k]+=this.initial[k]
   this.reach.step(weather===3?mm:0)
  }
  for(const [k,sill,to] of this.drains){
   const q=Math.min(d[k],Math.max(0,b[k]+d[k]-Math.max(sill,to>=0?b[to]+d[to]:-Infinity))*.35)
   d[k]-=q;if(to>=0)d[to]+=q;else this.out+=q*area
  }
 }
 stats(){
  let wet=0,volume=0,max=0,snow=0
  for(let i=0;i<this.depth.length;i++){
   const h=this.depth[i];if(h>.022)wet++;volume+=h;snow+=this.snow[i];max=Math.max(max,h)
  }
  const a=this.s**2
  return {area:wet*a,volume:volume*a,max,snow:snow*a}
 }
}

// The lower Kuty ponds and their common outlet. Minute-scale storage routing,
// not surveyed discharge. The upstream catchment supplies 0.45 m³/s in dry weather.
globalThis.KutyReach=class KutyReach{
 static downhill(line){
  return line[0][2]>=line[line.length-1][2]?line:line.slice().reverse()
 }
 static crossing(line,objects){
  const dams=objects.filter(o=>o.kind==='dam')
  let best=null
  if(!dams.length)return null
  for(let j=0;j<line.length-1;j++){
   const [x,z,h]=line[j],[u,v,next]=line[j+1],dx=u-x,dz=v-z
   for(const o of dams){
    const a=o.u-o.x,b=o.v-o.z,det=dx*b-dz*a
    if(Math.abs(det)<1e-6)continue
    const s=((o.x-x)*b-(o.z-z)*a)/det,t=((o.x-x)*dz-(o.z-z)*dx)/det
    if(s<0||s>1||t<0||t>1)continue
    const span=Math.min(t,1-t)*Math.abs(det)/Math.hypot(dx,dz)
    if(span<1.1)continue
    const bed=h+(next-h)*s,crest=bed-.65+o.value
    if(!best||crest>best.crest)best={crest,cut:j+s,barrier:o,span,normal:bed,x:x+s*dx,z:z+s*dz}
   }
  }
  return best
 }
 static outlet(line){
  line=this.downhill(line)
  const [x,z]=line[16],[a,b]=line[17],k=10/Math.hypot(x-a,z-b)
  return [[x+(b-z)*k,z-(a-x)*k],[x-(b-z)*k,z+(a-x)*k]]
 }
 constructor(g,line,state={}){
  line=KutyReach.downhill(line)
  this.g=g;this.line=line;this.state=state
  this.bounds=[Math.min(...line.map(p=>p[0]))-4,Math.min(...line.map(p=>p[1]))-4,
   Math.max(...line.map(p=>p[0]))+4,Math.max(...line.map(p=>p[1]))+4]
  this.volume=state.volume||0;this.flow=state.flow??.45
  this.base=272;this.cut=-1;this.crest=0
  this.pool=new Float32Array(g.depth.length)
  this.seeds=[];this.channel=new Int16Array(g.depth.length).fill(-1)
  this.delay=state.delay?.length===96?Float32Array.from(state.delay):new Float32Array(96).fill(this.flow);this.clock=state.clock||0
  for(let i=0;i<g.initial.length;i++){
   if(!g.initial[i])continue
   const [x,z]=g.point(i),h=g.base[i]+g.initial[i]
   if(x>780&&x<940&&z> -565&&z< -390&&Math.abs(h-272)<.25)this.seeds.push(i)
  }
  const hit=KutyReach.crossing(line,g.objects)
  if(hit){
   Object.assign(this,hit)
   if(this.cut>65){
    this.base=hit.normal
    this.seeds.length=0
   }
  }
  for(let j=0;j<line.length;j++){
   const k=g.index(...line[j])
   if(k>=0)this.channel[k]=j
  }
  this.stage=this.base;this.area=Math.max(4,this.seeds.length*4)
  this.reachLimit=this.cut<0?this.base:Math.max(this.base,this.crest)
  this.survey()
  this.mark()
  this.profile()
 }
 // Bucketed priority flood, in centimetres. Each cell opens at its lowest
 // accessible saddle. Integrate the inundated area to get monotone storage.
 survey(){
  const {g,channel}=this,n=g.n,bins=Array.from({length:1801},()=>[])
  const seen=new Uint8Array(g.depth.length),order=this.order=[],cost=this.cost=[]
  const enqueue=(i,level)=>{
   if(seen[i]||!g.weight[i])return
   seen[i]=1
   const h=Math.max(level,Math.ceil((g.bed[i]-this.base)*100))
   if(h>=bins.length)return
   if(channel[i]>=0&&channel[i]>this.cut+2){
    if(this.cut>=0)this.reachLimit=Math.min(this.reachLimit,this.base+h/100)
    return
   }
   bins[h].push(i)
  }
  for(const i of this.seeds)enqueue(i,0)
  for(let j=Math.ceil(this.cut)-1;j>=0;j--){
   const k=g.index(...this.line[j])
   if(k<0||!g.weight[k])break
   if(this.cut>65&&this.line[j][2]>this.base+.05)break
   enqueue(k,0)
  }
  let vol=0,last=0
  for(let h=0;h<bins.length;h++){
   const bin=bins[h]
   if(!bin.length)continue
   vol+=order.length*g.s*g.s*(h-last)/100;last=h
   for(let j=0;j<bin.length;j++){
    const i=bin[j]
    order.push(i);cost.push(vol)
    enqueue(i-1,h);enqueue(i+1,h);enqueue(i-n,h);enqueue(i+n,h)
   }
  }
  this.levels=new Float32Array(g.depth.length)
  for(let h=0;h<bins.length;h++)for(const i of bins[h])this.levels[i]=this.base+h/100
 }
 mark(){
  const {order,cost,volume,g,pool}=this
  let n=0
  while(n<order.length&&cost[n]<=volume)n++
  this.area=Math.max(4,n*g.s*g.s)
  this.stage=n?this.levels[order[n-1]]+(volume-cost[n-1])/this.area:this.base
  pool.fill(0)
  if(this.cut<0&&volume===0)return
  for(let j=0;j<n;j++)pool[order[j]]=this.stage
 }
 step(rain){
  const {g}=this
  let runoff=0
  for(const k of this.seeds){
   runoff+=Math.max(0,g.depth[k]-g.initial[k])*4;g.depth[k]=g.initial[k]
  }
  // A calibrated catchment would require measurements; rain here represents
  // additional upstream runoff from outside this grid only.
  const supply=.45+rain*.006+runoff/60
  const limit=Math.max(0,this.reachLimit-this.base)
  const over=Math.max(0,this.stage-this.base-limit)
  const discharge=Math.min(supply+this.volume/60,(limit===0?.45:0)+3.4*over**1.5)
  this.volume=Math.max(0,this.volume+60*(supply-discharge))
  this.flow+=(discharge-this.flow)*.30
  if(discharge===0&&this.flow<.002)this.flow=0
  this.mark()
  this.delay[++this.clock%96]=this.flow
  this.profile()
  Object.assign(this.state,{volume:this.volume,flow:this.flow,clock:this.clock,delay:Array.from(this.delay)})
 }
 profile(){
  this.rows=this.line.map(([x,z,h],i)=>{
   const up=i<this.cut
   const delay=Math.max(0,Math.floor((i-Math.max(0,this.cut))/5))
   const scale=Math.min(1.45,(this.delay[(this.clock+96-delay)%96]/.45)**.45)
   const y=up?Math.max(h,this.stage):h+.52*(scale-1)
   return [x,z,y,up?1.16:1.16*Math.sqrt(scale)]
  })
 }
 level(x,z){
  if(x<this.bounds[0]||x>this.bounds[2]||z<this.bounds[1]||z>this.bounds[3])return null
  let nearest=Infinity,h=null
  for(let i=1;i<this.rows.length;i++){
   const [a,b,c,w]=this.rows[i-1],[u,v,y,r]=this.rows[i]
   if(!w||!r||i>=this.cut&&i-1<this.cut)continue
   if(Math.abs(a-x)>6||Math.abs(b-z)>6)continue
   const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const d=Math.hypot(x-a-dx*t,z-b-dz*t)
   if(d<nearest&&d<=w+t*(r-w)){nearest=d;h=c+t*(y-c)}
  }
  return h
 }
 draw(out){
  let last
  for(let i=0;i<this.rows.length;i++){
   const [x,z,h,w]=this.rows[i],a=this.rows[Math.max(0,i-1)],b=this.rows[Math.min(this.rows.length-1,i+1)]
   if(i>=this.cut&&i-1<this.cut)last=null
   if(!w){last=null;continue}
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1
   const cold=this.g.frozen(x,z)
   const row=[-w,w].map(r=>[x+r*dz/len,h+(cold?.055:0),z-r*dx/len,.09,.29,.31,cold?3.4:3.25])
   if(last)for(const p of [last[0],last[1],row[0],row[0],last[1],row[1]])out.push(...p)
   last=row
  }
 }
}
