// Experimental local catchment. All coordinates and elevations are in metres.
// One step represents 60 s of forcing. Diffusion is accelerated for play, not calibrated.
globalThis.Catchment=class Catchment{
 constructor(x,z,n=161,s=2){
  this.n=n;this.s=s;this.x=Math.round(x)-(n>>1)*s;this.z=Math.round(z)-(n>>1)*s
  for(const name of ['bed','depth','delta','speed','soil','snow','dam','base','initial','weight'])this[name]=new Float32Array(n*n)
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
 }
 // Blend runoff into the original lake at the edge of the moving simulation.
 height(i){return this.initial[i]+(this.depth[i]-this.initial[i])*this.weight[i]}
 margin(i){
  const d=this.height(i)
  return d-(this.initial[i]>0?.002:.045)
 }
 level(x,z){
  const i=this.index(x,z)
  if(i<0||!this.weight[i])return undefined
  return this.margin(i)>0?this.bed[i]+this.height(i):null
 }
 // Clip each triangle at the wet/dry isoline. Subdivide only within reach of a bore.
 surface(out,water,ice){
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
    if((u[3]>0)!==(v[3]>0))poly.push(mid(u,v,u[3]/(u[3]-v[3])))
    if(v[3]>0)poly.push(v)
    u=v
   }
   for(let j=2;j<poly.length;j++){add(poly[0]);add(poly[j-1]);add(poly[j])}
  }
  for(let i=0;i<bed.length-n;i++){
   if(i%n===n-1||!this.weight[i]&&!this.weight[i+1]&&!this.weight[i+n]&&!this.weight[i+n+1])continue
   if(this.margin(i)<=0&&this.margin(i+1)<=0&&this.margin(i+n)<=0&&this.margin(i+n+1)<=0)continue
   const a=point(i),b=point(i+1),c=point(i+n+1),d=point(i+n)
   const near=cold&&holes.some(h=>Math.hypot(a[0]+s/2-h.x,a[2]+s/2-h.z)<1.7+s)
   emit(a,b,c,near);emit(a,c,d,near)
  }
 }
 frozen(x,z){return this.ice>=.08&&!this.holes.some(h=>h.until>this.elapsed&&Math.hypot(x-h.x,z-h.z)<1.7)}
 step(temp,mm,weather){
  const {n,s,depth:d,bed:b,delta:a,snow,speed}=this,area=s*s
  const rain=weather===3?mm/60000:0,flurry=weather===4?mm/60000:0
  const thaw=Math.max(temp,0)*.000006,evap=Math.max(0,temp-4)*.00000085
  this.elapsed++
  this.ice=Math.min(.6,Math.max(0,this.ice-temp*.00013))
  this.holes=this.holes.filter(h=>h.until>this.elapsed&&this.ice>.01)
  a.fill(0);speed.fill(0)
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
  // Each of four faces exports at most 20% of donor depth (no negative cells).
  const face=(i,j)=>{
   const h=b[i]+d[i]-b[j]-d[j],from=h>0?i:j
   const q=Math.min(Math.abs(h)*.17,d[from]*.2)*(h>0?1:-1)*(this.ice>=.08?.24:1)
   a[i]-=q;a[j]+=q;speed[from]+=Math.abs(q)
  }
  // More transport than forcing steps keeps slopes free of stagnant rain films.
  for(let pass=0;pass<3;pass++){
  if(pass)a.fill(0)
  for(let i=0;i<d.length;i++){
   if(i%n)face(i,i-1)
   if(i>=n)face(i,i-n)
  }
  for(let i=0;i<d.length;i++){
   d[i]+=a[i]
   if(pass===2&&(i<n||i>=d.length-n||i%n===0||i%n===n-1)){
    const q=d[i]*.32;d[i]-=q;this.out+=q*area
   }
  }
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
