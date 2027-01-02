// Every settlement is a zone with a file of its own, as in a game. zones/zones.json lists them: the name, the file and
// the border. Only the file of the place where the person is gets loaded. What is seen of the neighbour from there, its
// "edge", lies in a file beside it (near) that tools/zone-edge.mjs makes.
// A border is a list of shapes, a shape is a list of half-planes [a,b,c]: inside is where a*x+b*z+c > 0 for all of them.
globalThis.ZoneMap=(()=>{
 // Metres beyond the border into the zone, negative outside.
 const side=(zone,x,z)=>zone.border?Math.max(...zone.border.map(s=>Math.min(...s.map(([a,b,c])=>a*x+b*z+c)))):-Infinity
 // The zone without a border is the land between all others.
 const at=(list,x,z)=>list.find(q=>side(q,x,z)>0)||list.find(q=>!q.border&&!q.frame)
 // ?zone= names it. Without that the place in the address decides. A filmed ride through several keeps them all: null.
 function choose(list,{search='',hash=''}){
  const q=new URLSearchParams(search)
  if(q.get('rideCamera')==='1'||q.get('nr')==='1980')return null
  const named=list.find(z=>z.id===q.get('zone'))||q.get('zone')?.startsWith('my-')&&list[0]||list.find(z=>z.links?.some(l=>hash.startsWith(l)))
  if(named)return named
  const foot=/^#(?:foot|drive|bike|wagon)\/(?:\d{4}\/)?(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)\/-?\d/.exec(hash),sky=/^#camera\/\d+\/(-?[\d.]+)\/-?[\d.]+\/(-?[\d.]+)\//.exec(hash),m=foot||sky
  return at(list,m?+m[1]:0,m?+m[2]:0)
 }
 // The neighbour that is offered at this place, or null.
 function door(list,zone,x,z,reach){
  if(!zone||zone.frame)return null
  if(zone.border&&side(zone,x,z)<reach){const q=at(list,x,z);return q===zone?list.find(o=>!o.border&&!o.frame):q}
  return list.find(q=>q!==zone&&side(q,x,z)>-reach)||null
 }
 // Several zones as one world. The edges are not needed then: each has the whole neighbour.
 function join(docs){
  const objects=new Map(),sets=new Map()
  for(const d of docs){
   const own=new Set(d.edge?.objects),kept=new Set(d.edge?.sets)
   for(const o of d.objects)if(!own.has(o.id)&&!objects.has(o.id))objects.set(o.id,o)
   for(const s of d.sets)if(!kept.has(s.id)&&!sets.has(s.id))sets.set(s.id,s)
  }
  const {files,edge,zone,...first}=docs[0]
  return {...first,sources:Object.assign({},...docs.map(d=>d.sources)),objects:[...objects.values()],sets:[...sets.values()]}
 }
 // A zone together with what is seen of its neighbour from there.
 const withEdge=(doc,near)=>!near?doc:{...doc,sources:{...near.sources,...doc.sources},objects:[...doc.objects,...near.objects],sets:[...doc.sets,...near.sets],edge:near.edge,files:near.files}
 // In the cut lists of an edge null keeps the number of what is left out. Here it gets an empty shape again.
 const blanks={houses:()=>[[],0],forms:()=>[0,[],[]],roofRGB:()=>[120,120,120],fences:()=>[[0,0]],fronts:()=>[[0,0]]}
 function file(doc,key){
  const o=doc.files?.[key]
  if(!o)return
  const out=structuredClone(o)
  if(!Array.isArray(out))for(const k in blanks)if(Array.isArray(out[k]))out[k]=out[k].map(v=>v===null?blanks[k]():v)
  return out
 }
 // What a person has put into this browser from files: whole settlements and patches with streets.
 const mine=(()=>{
  let base
  const open=()=>base||=new Promise((yes,no)=>{
   const q=indexedDB.open(((globalThis.sand||'')+'dev2.')+'hranky.zones',1)
   q.onupgradeneeded=()=>{for(const s of ['zones','packs','patches'])q.result.createObjectStore(s,{keyPath:'id'})}
   q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error);q.onblocked=()=>no(Error('blocked'))
  }).catch(e=>{base=null;throw e})
  const ask=async(store,mode,work)=>{const db=await open();return new Promise((yes,no)=>{const t=db.transaction(store,mode),q=work(t.objectStore(store));t.oncomplete=()=>yes(q.result);t.onerror=t.onabort=()=>no(t.error)})}
  return {
   zones:()=>ask('zones','readonly',s=>s.getAll()),pack:id=>ask('packs','readonly',s=>s.get(id)),
   patches:()=>ask('patches','readonly',s=>s.getAll()),
   put:(store,o)=>{try{localStorage.setItem(mark,'1')}catch{}return ask(store,'readwrite',s=>s.put(o))},
   // A patch that is given again takes the place of the older one and keeps its numbers.
   async addPatch(zone,doc){
    const all=await this.patches(),old=all.find(p=>p.zone===zone&&p.name===doc.name),slot=old?.slot||1+Math.max(500,...all.filter(p=>!p.packed).map(p=>p.slot))
    await this.put('patches',{id:old?.id||zone+'.'+slot,zone,name:doc.name,on:true,slot,doc})
   },
   async addZone({zone,world,plan,patches}){
    const id='my-'+zone.id,{data,...relief}=zone.relief
    for(const p of await this.patches())if(p.zone===id&&p.packed)await ask('patches','readwrite',s=>s.delete(p.id))
    await this.put('packs',{id,world,plan,heights:data});await this.put('zones',{id,zone:{...zone,relief}})
    for(const [i,doc] of patches.entries())await this.put('patches',{id:id+'.in'+i,zone:id,name:doc.name,on:true,packed:true,slot:400+i,doc})
    return id
   },
   dropPatch:id=>ask('patches','readwrite',s=>s.delete(id)),
   async dropZone(id){
    for(const p of await this.patches())if(p.zone===id)await this.dropPatch(p.id)
    await ask('zones','readwrite',s=>s.delete(id));await ask('packs','readwrite',s=>s.delete(id))
   }
  }
 })()
 // Most visitors have added nothing: this mark spares them the question. A private window may refuse the storage.
 const mark=((globalThis.sand||'')+'dev2.')+'hranky.zones.mine',any=()=>{try{return localStorage.getItem(mark)==='1'}catch{return false}}
 const kept=what=>!any()?Promise.resolve([]):Promise.race([mine[what](),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),20000))]).catch(e=>(console.warn('Zones',e?.message),[]))
 const url=(z,f)=>z.own?f:f+'?v='+z.rev
 const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r.json()}
 // First which zone it is, so that only its own ground is asked for. "packs" are the files of that ground.
 async function find(place){const {zones:list,version}=await get('zones/zones.json?v=5');const all=[...list,...(await kept('zones')).map(o=>({...o.zone,id:o.id,town:o.zone.id,own:true,packs:[],keys:[]}))];return {list:all,version,zone:choose(all,place)}}
 const needs=({list,zone},pack)=>!zone||zone.packs.includes(pack)||!list.some(z=>z.packs.includes(pack))
 // A settlement from a file of this person: its plan and heights get addresses as if the site had them.
 async function home(zone){
  const o=await mine.pack(zone.id),address=(v,type)=>URL.createObjectURL(new Blob([v],{type}))
  zone.plan=address(JSON.stringify(o.plan),'application/json')
  zone.relief={...zone.relief,file:address(Uint8Array.from(atob(o.heights),c=>c.charCodeAt(0)),'application/octet-stream')}
  return o.world
 }
 // The trees, fences and poles of the patches become rows of the world: the pencil takes them like all others.
 // A patch changes the world from the year of its film on: before that year its things are not there.
 async function settle(doc,patches,town){
  const {rowsOf,sinceOf}=await import('./novyi-rozdil/patch.js?v=sv26'),now=new Date().getFullYear()
  const since=patches.map(p=>sinceOf(p.doc)),life=from=>[{from,to:null,v:true,src:'patch'}]
  doc.sources={...doc.sources,patch:{name:'Зйомка вулиці',certainty:'documented'}}
  // The village has no town layer of its own: its filmed things get one, the object "film".
  if(town==='hranky'){
   town='film'
   patches.forEach((p,i)=>{since[i]??=now})
   doc.objects=[...doc.objects,{id:'film',parent:'village',type:'group',name:'Зняті вулиці',life:life(Math.min(...since))}]
   const about=['n','x','z','species','height','width','part']
   doc.sets=[...doc.sets,...[['trees','tree','nt',about],['fences','fence','nf',[...about,'line']],['things','thing','no',about]].map(([k,type,key,columns])=>({id:k+'.film',type,key,parent:'film',columns,rows:[]}))]
  }
  const sets=Object.fromEntries(['trees','fences','things'].map(k=>[k,doc.sets.find(s=>s.id===k+'.'+town)]))
  if(Object.values(sets).some(s=>!s))return
  const rows=rowsOf(patches.map(p=>({...p.doc,slot:p.slot})),Object.fromEntries(Object.entries(sets).map(([k,s])=>[k,s.columns])))
  for(const k in rows){
   const s=sets[k];s.rows=[...s.rows,...rows[k]]
   const dated=rows[k].map(r=>[r[0],since[patches.findIndex(p=>p.slot===Math.floor(r[0]/100000))]]).filter(([,y])=>y)
   if(dated.length)s.over={...s.over,...Object.fromEntries(dated.map(([n,y])=>[s.key+n,{life:life(y)}]))}
  }
 }
 async function load({list,version,zone}){
  const of=(z,f)=>get(f+'?v='+(z.rev||version))
  if(!zone)return {list,zone,doc:join(await Promise.all(list.filter(z=>!z.frame).map(z=>of(z,z.file))))}
  const [doc,near,all]=await Promise.all([zone.own?home(zone):of(zone,zone.file),zone.near&&of(zone,zone.near),kept('patches')]),whole=withEdge(doc,near)
  // First the patches that the site has for everybody ("patches" of zones.json), then those of this person.
  const given=await Promise.all((zone.patches||[]).map((f,i)=>of(zone,f).then(async o=>({slot:i+1+(zone.id==='hranky'?200:0),doc:(await import('./novyi-rozdil/patch.js?v=sv26')).readPatch(o,{id:zone.id,bounds:zone.bounds})})).catch(e=>(console.warn('Patch',f,e?.message),null))))
  const patches=[...given.filter(Boolean),...all.filter(p=>p.zone===zone.id&&p.on).sort((a,b)=>a.slot-b.slot)]
  if(patches.length)await settle(whole,patches,zone.town||zone.id)
  return {list,zone,doc:whole,patches}
 }
 return {side,at,choose,door,join,withEdge,file,mine,url,find,needs,load}
})()
