// Changes of houses, world by world. A world keeps three kinds of them:
// drafts   {houses:{key:draft},items:[added things]}  the look of today and the plans of old cottages
// versions [{id,year,source,plan}]                    a house as it stood in some year
// actions  [{id,year,scope,rows,summary}]             one correction that touched several years
// MAIN is the first world of this browser. Its changes lie where they lay before there were worlds.
globalThis.WorldHouses=(()=>{
 const MAIN='*',none=()=>({houses:{},items:[]})
 const shelf=()=>({drafts:new Map(),versions:[],actions:[]})
 const of=(list,world)=>world===null?[]:list.filter(r=>(r.branch||MAIN)===world)
 // What the map shows in a world. null = the common village, where nobody changed anything.
 const view=(all,world)=>({drafts:world!==null&&all.drafts.get(world)||none(),versions:of(all.versions,world),actions:of(all.actions,world)})
 const empty=v=>!Object.keys(v.drafts.houses).length&&!v.drafts.items.length&&!v.versions.length&&!v.actions.length
 // Rows of other worlds have their own shelf in the journal, so that an older page does not mix them up.
 const kind=(what,world)=>(world===MAIN?'building-':'world-')+what
 const address=(world,id,year)=>(world===MAIN?'':world+'/')+'building:'+id+':'+year
 // Puts other changes in the place of those that a world has.
 function lay(all,world,next){
  const own=r=>(r.branch||MAIN)!==world,mark=r=>world===MAIN?{...r}:{...r,branch:world}
  all.versions=all.versions.filter(own);all.actions=all.actions.filter(own);all.drafts.delete(world)
  if(!next)return
  all.drafts.set(world,next.drafts)
  all.versions.push(...next.versions.map(r=>({...mark(r),key:address(world,r.id,r.year),house:kind('versions',world)})))
  all.actions.push(...next.actions.map(r=>({...mark(r),house:kind('actions',world)})))
 }
 // On the way to the cloud and back. Quotes and angle brackets never pass, so that no word of a stranger becomes a page.
 const words=s=>s.slice(0,400).replace(/</g,'‹').replace(/>/g,'›').replace(/"/g,'”')
 function copy(v,deep=0){
  if(v===null||typeof v==='boolean')return v
  if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Число');return v}
  if(typeof v==='string')return words(v)
  if(typeof v!=='object'||deep>12)throw Error('Незрозуміла хата')
  if(Array.isArray(v))return v.map(q=>copy(q,deep+1))
  const out={}
  for(const k of Object.keys(v)){
   if(v[k]===undefined)continue
   if(!/^[\w-]{1,40}$/.test(k)||k==='__proto__')throw Error('Незрозуміла хата')
   out[k]=copy(v[k],deep+1)
  }
  return out
 }
 const KEY=/^(\d{1,6}|past--?\d{1,6}-[\w.-]{1,80})$/,fail=()=>{throw Error('Незрозуміла хата')},check=ok=>{if(!ok)fail()}
 const rgb=c=>Array.isArray(c)&&c.length===3&&c.every(n=>Number.isFinite(n)&&n>=0&&n<=255)
 const year=y=>Number.isInteger(y)&&y>=1739&&y<=new Date().getFullYear()
 const house=id=>Number.isInteger(id)&&id>=0&&id<1e6
 function plan(p,key){
  p=copy(p);HouseGeometry.validate(p);if(key!==undefined)HouseTime.read(key,p);return p
 }
 function draft(d,key){
  check(d&&typeof d==='object'&&KEY.test(key))
  if(d.plan){const p=plan(d.plan,key);return /^\d/.test(key)?PlanBridge.legacy(p):{plan:p}}
  // Colours, roof, floors and the door, chosen before there was the editor of plans.
  const o=copy(d)
  check((!o.color||rgb(o.color))&&(!o.wall||rgb(o.wall))&&(!o.shape||/^\w{1,20}$/.test(o.shape))&&(!o.floors||Number.isInteger(o.floors)&&o.floors>0&&o.floors<11)&&(!o.door||o.door.length===2&&Number.isInteger(o.door[0])&&o.door[0]>=0&&o.door[0]<1000&&o.door[1]>=0&&o.door[1]<=1))
  return o
 }
 function item(o){
  o=copy(o);check(/^\w{1,20}$/.test(o.kind)&&[o.x,o.z].every(n=>Math.abs(n)<1e4)&&Number.isFinite(o.angle)&&o.size>0&&o.size<100&&rgb(o.color));return o
 }
 function version(r){
  check(house(r.id)&&year(r.year)&&typeof r.source==='string'&&r.source.trim())
  return {id:r.id,year:r.year,source:words(r.source),plan:plan(r.plan)}
 }
 function action(a){
  check(house(a.id)&&(!a.year||year(a.year))&&['correct','rebuild'].includes(a.scope)&&Array.isArray(a.rows)&&a.rows.length&&a.rows.length<200)
  const rows=a.rows.map(r=>{
   check(r.id===a.id&&(!r.year||year(r.year))&&(r.until==null||Number.isInteger(r.until)&&r.until>r.year))
   return {id:r.id,year:r.year||0,source:words(String(r.source||'')),...r.until!=null&&{until:r.until},plan:plan(r.plan),revision:true}
  })
  return {id:a.id,year:a.year||0,scope:a.scope,rows,summary:words(String(a.summary||''))}
 }
 // Snapshots of one house repeat most of their parts. Each part travels once.
 function pack(all,world){
  const v=view(all,world),parts=[],seen=new Map()
  if(empty(v))return
  // Whatever cannot travel stops the upload: a house must not vanish in silence.
  const named=(key,make)=>{try{return make()}catch{throw Error('Хату '+(/^\d+$/.test(key)?'№'+(+key+1):key)+' не вдалося підготувати для хмари.')}}
  const dry=p=>!p?.parts?p:{...p,parts:p.parts.map(q=>{
   const text=JSON.stringify(q);if(!seen.has(text))seen.set(text,parts.push(q)-1);return seen.get(text)
  })}
  return {
   houses:Object.entries(v.drafts.houses).map(([k,d])=>named(k,()=>{const o=draft(d,k);return [k,o.plan?{plan:dry(o.plan)}:o]})),
   items:v.drafts.items.map(item),
   versions:v.versions.map(r=>named(r.id,()=>{const o=version(r);return {...o,plan:dry(o.plan)}})),
   actions:v.actions.map(a=>named(a.id,()=>{const o=action(a);return {...o,rows:o.rows.map(r=>({...r,plan:dry(r.plan)}))}})),parts
  }
 }
 // What cannot be read is left out, the rest of the world opens.
 function unpack(doc){
  const out={drafts:none(),versions:[],actions:[]}
  if(!doc||typeof doc!=='object')return out
  const list=q=>Array.isArray(q)?q.slice(0,3000):[],parts=Array.isArray(doc.parts)?doc.parts:[]
  const wet=p=>!p?.parts?p:{...p,parts:p.parts.map(i=>parts[i]??fail())}
  const each=(q,take)=>{for(const o of list(q))try{take(o)}catch{}}
  each(doc.houses,([k,d])=>{out.drafts.houses[k]=draft(d.plan?{plan:wet(d.plan)}:d,k)})
  each(doc.items,o=>out.drafts.items.push(item(o)))
  each(doc.versions,r=>out.versions.push(version({...r,plan:wet(r.plan)})))
  each(doc.actions,a=>out.actions.push(action({...a,rows:a.rows.map(r=>({...r,plan:wet(r.plan)}))})))
  return out
 }
 return {MAIN,none,shelf,view,empty,kind,address,lay,pack,unpack}
})()
