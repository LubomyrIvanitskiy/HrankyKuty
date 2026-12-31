// The rivers as a graph. A river is cut into reaches; each knows who runs into it, how much water it carries, how high and
// how fast. Nothing is counted while nothing changes: a reach is counted again only when the hash of what it depends on is
// another one. The amount of water goes down the river, the level goes up it, from a dam as far as the dam is felt.
globalThis.VillageRivers=(()=>{
 const {max,min,abs,hypot,sqrt,floor,ceil,round}=Math
 const LONG=30,ROUGH=.045,G=9.81,NEAR=45
 // Numbers and the hashes of others into one hash; every bit of each of them matters.
 const mix=(h,v)=>{h=Math.imul(h^v,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return h^h>>>13}
 const hashOf=(numbers,hashes)=>{let h=2166136261;for(const v of numbers)h=mix(h,round(v*1e6)|0);for(const v of hashes)h=mix(h,v|0);return h>>>0}
 // How deep the water runs in a bed of this width and slope, by Manning.
 const depth=(flow,width,slope)=>flow<=0?0:(ROUGH*flow/width/sqrt(max(4e-4,slope)))**.6
 // springs: {at,flow,into}, litres in a second. A stream that has known springs lives on them: its banks give as much again,
 // for not every spring is known, and "pond" is what a pond above lets out. The width then tells nothing about the flow.
 // streams: {id,width,flow,line:[[x,z,level]]}: the level is that of an ordinary day with the flow at the end of the stream.
 function make(streams,springs=[]){
  const list=streams.map(s=>{
   const a=s.line[0],b=s.line.at(-1),line=a[2]<b[2]?s.line.slice().reverse():s.line,way=[0]
   for(let i=1;i<line.length;i++)way.push(way[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
   return {...s,line,way,long:way.at(-1),into:null,reaches:[]}
  })
  const place=(s,d)=>{let i=1;while(i<s.way.length-1&&s.way[i]<d)i++;const t=min(1,max(0,(d-s.way[i-1])/(s.way[i]-s.way[i-1]||1)));return s.line[i-1].map((v,k)=>v+(s.line[i][k]-v)*t)}
  // Where one stream comes to another.
  const nearest=(s,[x,z])=>{let best=[1e9,0];for(let d=0;d<=s.long;d+=4){const p=place(s,d),l=hypot(p[0]-x,p[1]-z);if(l<best[0])best=[l,d]}return best}
  for(const s of list){
   const end=s.line.at(-1);let best=null
   for(const o of list){if(o===s||o.into?.s===s)continue;const [l,d]=nearest(o,end);if(l<NEAR&&d<o.long&&(!best||l<best.l))best={s:o,d,l}}
   s.into=best
  }
  const all=[]
  for(const s of list){
   const n=max(1,ceil(s.long/LONG))
   for(let i=0;i<n;i++){const a=place(s,s.long*i/n),b=place(s,s.long*(i+1)/n);const r={id:all.length,s,from:s.long*i/n,to:s.long*(i+1)/n,a,b,width:s.width,up:[],down:null,rise:0,own:0,flow:0,level:0,speed:0,normal:0,key:0,seat:0};all.push(r);s.reaches.push(r);if(i){r.up.push(all[r.id-1]);all[r.id-1].down=r}}
  }
  for(const s of list)if(s.into){const r=s.into.s.reaches.find(r=>r.to>=s.into.d)||s.into.s.reaches.at(-1),last=s.reaches.at(-1);last.down=r;r.up.push(last)}
  // A bed never goes up: small faults of the measured heights are taken away.
  for(const s of list){let top=1e9;for(const r of s.reaches){r.high=min(top,r.a[2]);r.low=min(r.high,r.b[2]);top=r.low;r.slope=max(3e-4,(r.high-r.low)/(r.to-r.from))}}
  // Who is upstream comes first.
  const order=[],seen=new Set(),visit=r=>{if(seen.has(r))return;seen.add(r);for(const u of r.up)visit(u);order.push(r)};all.forEach(visit)
  // The flow of a stream is that at its end: what its tributaries do not bring comes from its spring and from its banks.
  const brings=s=>list.filter(o=>o.into?.s===s).reduce((a,o)=>a+o.flow,0)
  const fed=new Map(),wet=new Set()
  for(const o of springs){const r=reachOf(o,150);if(r){fed.set(r.id,(fed.get(r.id)||0)+o.flow/1000);wet.add(r.s)}}
  for(const s of list){
   const m=s.reaches.length
   if(wet.has(s)){const banks=s.reaches.reduce((a,r)=>a+(fed.get(r.id)||0),0);s.reaches.forEach((r,i)=>r.own=(i?0:s.pond||0)+banks/m)}
   else{const own=max(.1*s.flow,s.flow-brings(s));s.reaches.forEach((r,i)=>r.own=own*((i?0:.6)+.4/m))}
  }
  const net={streams:list,reaches:all,order,counted:0,asked:0,settle,at,near,reachOf}
  for(const r of order){r.normal=r.own+(fed.get(r.id)||0)+r.up.reduce((a,u)=>a+u.normal,0)}
  // share: how much of an ordinary day's water the springs give now. land(x,z): how much people have heaped there, or dug.
  // extra: what springs that people have marked bring to a reach, by its number.
  function settle({share=1,land=null,extra=null}={}){
   net.counted=0;net.asked=0
   const heads=new Set()
   for(const r of order){
    net.asked++
    const own=r.own*share+(extra?.get(r.id)||0),flow=own+r.up.reduce((a,u)=>a+u.flow,0)
    let rise=0;if(land)for(let k=0;k<=20;k++){const p=place(r.s,r.from+(r.to-r.from)*k/20);rise=max(rise,land(p[0],p[1]))}
    const key=hashOf([own,rise,r.width],r.up.map(u=>u.key))
    if(key===r.key)continue
    r.key=key;r.flow=flow;r.rise=rise;r.dirty=true;net.counted++;heads.add(r)
   }
   // From below: the water stands at least as high as in the reach under it, and at a dam as high as is needed to go over it.
   for(let i=order.length-1;i>=0;i--){
    const r=order[i],under=r.down?r.down.level:-1e9
    // The same water and the same level below: nothing to do, and nobody above has to be told.
    if(!r.dirty&&r.seat===under)continue
    if(!r.dirty)net.counted++
    r.dirty=false;r.seat=under
    const deep=depth(r.flow,r.width,r.slope),bed=(r.high+r.low)/2-depth(r.normal,r.width,r.slope)
    let level=bed+deep
    if(r.rise>.3)level=max(level,bed+r.rise+(r.flow/(1.7*r.width*2))**(2/3))
    level=max(level,under>r.low+.02?under:-1e9)
    r.level=round(level*1000)/1000;r.deep=max(.01,r.level-bed);r.speed=r.flow/(r.width*1.6*r.deep);r.lift=r.level-(r.high+r.low)/2
   }
   return net
  }
  // The reach that is nearest to a place, not farther than most metres.
  function near(p,most){let best=null;for(const s of list){const [l,d]=nearest(s,p);if(l<=most&&(!best||l<best.l))best={l,r:s.reaches.find(r=>r.to>=d)||s.reaches.at(-1)}}return best?.r??null}
  // Where a spring comes to the rivers. One that fills a pond says itself which stream begins there: it comes to its head.
  function reachOf(o,most){return o.into?list.find(s=>s.id===o.into)?.reaches[0]??null:near(o.at,most)}
  // The flow, the change of the level and the speed at a place of a stream.
  function at(s,d){
   const m=s.reaches,k=min(m.length-1,max(0,d/(s.long/m.length)-.5)),i=floor(k),t=k-i,a=m[i],b=m[min(m.length-1,i+1)],f=n=>a[n]+(b[n]-a[n])*t
   return {flow:f('flow'),lift:f('lift'),speed:f('speed'),deep:f('deep')}
  }
  return net
 }
 return {make,depth}
})()
