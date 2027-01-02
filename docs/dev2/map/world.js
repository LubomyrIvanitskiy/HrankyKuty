// The whole village as objects in time. zones/hranky.json is the original, one format for
// a house, a tree, a pond, a bridge and a road:
//   {"id","parent","type","life":[{from,to,v,src}], ...properties}
// A step may also change smoothly: "till" is the value at its end, "along" is a line walked from
// its start to its end. Years may be fractions, so 1787.5 is the middle of 1787.
// A property is a constant or steps by year. from is inclusive, to is exclusive, null = still valid.
// No step = unknown, v false in "life" = known absence. "parent" alone says what a thing belongs to.
// Nothing outlives its parent, and an object without "life" lives as long as its parent.
// "sets" hold many alike objects as rows, for example 13 thousand trees. Every row is an object
// with its own id. "over" changes single rows. A set with "file" takes shapes from that file.
// "branch" is whose story a record tells. None = the common world. A branch keeps only what it tells
// differently: a record with the same id takes the place of the common one, and "life" with v false
// says that the thing never was. The branch is chosen once, on opening, so nothing else has to ask.
globalThis.TimeWorld=(()=>{
 // The records seen in one branch: the common ones with those of the branch laid over them.
 function pick(list,branch){
  const out=new Map()
  for(const o of list)if(!o.branch){if(out.has(o.id))throw Error('Повторний id '+o.id);out.set(o.id,o)}
  if(branch)for(const o of list)if(o.branch===branch)out.set(o.id,{...out.get(o.id),...o})
  return [...out.values()]
 }
 const fixed=new Set(['id','type','name','note','link','src'])
 const end=s=>s.to??Infinity
 const isTrack=v=>Array.isArray(v)&&v.length>0&&v[0]?.from!==undefined
 const step=(track,year)=>{for(const s of track)if(s.from<=year&&year<end(s))return s}
 const mix=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],u)):a+(b-a)*u
 function pointAlong(line,u){
  const marks=[0]
  for(let i=1;i<line.length;i++)marks.push(marks[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const d=Math.max(0,Math.min(1,u))*marks.at(-1)
  let i=1
  while(i<line.length-1&&marks[i]<d)i++
  return mix(line[i-1],line[i],(d-marks[i-1])/(marks[i]-marks[i-1]||1))
 }
 // The value of a step in this moment.
 function read(s,year){
  if(s.along)return pointAlong(s.along,(year-s.from)/(s.to-s.from))
  return s.till===undefined?s.v:mix(s.v,s.till,(year-s.from)/(s.to-s.from))
 }
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)
 // The map calls the present day "year 0".
 const when=year=>year||9999
 function tracks(o,visit){for(const key in o)if(isTrack(o[key]))visit(key,o[key])}

 function rowReader(set){
  const col=new Map(set.columns.map((c,i)=>[c,i])),rest=set.columns.filter(c=>!['n','parent','life','kind'].includes(c))
  const n=col.get('n'),p=col.get('parent'),l=col.get('life'),k=col.get('kind')
  return row=>{
   const o={id:set.key+row[n],type:set.type,parent:p===undefined?set.parent:set.parents[row[p]],life:l===undefined?set.life:set.lives[row[l]]}
   if(k!==undefined)o.kind=row[k]
   for(const c of rest)o[c]=row[col.get(c)]
   return o
  }
 }
 function open(doc,files={},guests=[]){
  if(doc.format!=='hranky.world'||doc.version!==1)throw Error('Файл зони: невідомий формат')
  const whole=doc
  if(doc.objects.some(o=>o.branch))doc={...doc,objects:pick(doc.objects.filter(o=>o.id),doc.branch)}
  const single=new Map(),lists=new Map(),cache=new Map()
  for(const o of doc.objects){
   if(!o.id||single.has(o.id))throw Error('Повторний або порожній id '+o.id)
   single.set(o.id,o)
  }
  const sets=doc.sets.map(set=>{
   const over=set.over||{},read=set.rows&&rowReader(set)
   const index=set.rows&&new Map(set.rows.map((r,i)=>[r[0],i]))
   const count=set.rows?set.rows.length:set.count
   function make(i){
    const base=read?read(set.rows[i]):{id:set.key+(i+1),type:set.type,parent:set.parent,life:set.life,...files[set.id]?.(i)}
    const change=over[base.id]
    return change?{...base,...change}:base
   }
   // Where a row stands in its list. Its number may be another one: the rows of a patch have high numbers.
   return {set,count,make,place:id=>{const n=+id.slice(set.key.length);return index?index.get(n):n-1},find(id){
    if(!id.startsWith(set.key))return
    const n=+id.slice(set.key.length)
    if(!Number.isInteger(n)||n<1)return
    const i=index?index.get(n):n<=count?n-1:undefined
    return i===undefined?undefined:make(i)
   }}
  })
  // A house with its own file, such as b893.json, joins the same tree with all its parts.
  const guest=new Map()
  for(const g of guests)for(const o of g.objects)guest.set(o.id,o.parent===undefined?{parent:'village',...o}:o)
  function get(id){
   if(typeof id!=='string')return
   const own=single.get(id)
   if(own)return own
   let row
   for(const s of sets)if(row=s.find(id))break
   const g=guest.get(id)
   return row&&g?{...row,...g,life:row.life}:g||row
  }
  const parentAt=(o,year)=>isTrack(o.parent)?step(o.parent,year)?.v:o.parent
  const alive=new Map()
  // true = stands, false = known absence, undefined = unknown
  function lives(o,year){
   if(o.parent!==undefined){
    const p=parentAt(o,year),key=p+'@'+year
    let up=alive.get(key)
    if(!alive.has(key)){
     const q=get(p)
     up=q&&lives(q,year)
     if(alive.size>4000)alive.clear()
     alive.set(key,up)
    }
    if(!up)return up
   }
   if(!o.life)return true
   const s=step(o.life,year)
   return s?s.v!==false:undefined
  }
  const on=(id,year)=>{const o=get(id);return !!o&&lives(o,when(year))===true}
  function value(o,year){
   const out={...o}
   if(o.life){const s=step(o.life,year);if(s?.carried)out.carried=true}
   tracks(o,(key,track)=>{if(key==='life')delete out.life;else{const s=step(track,year);if(s)out[key]=read(s,year);else delete out[key]}})
   return out
  }
  function* all(type,from){
   if(!from)for(const o of single.values())if(!type||o.type===type)yield o
   for(const s of sets)if(from?s.set.id===from:!type||s.set.type===type)for(let i=0;i<s.count;i++){const o=s.make(i);yield guest.has(o.id)?get(o.id):o}
   if(!from)for(const [id,o] of guest)if((!type||o.type===type)&&!sets.some(s=>s.find(id)))yield o
  }
  // Types with something that moves inside a step cannot share one answer between two borders.
  const moving=new Set()
  function note(o){tracks(o,(_,t)=>{if(t.some(s=>s.along||s.till!==undefined))moving.add(o.type)})}
  for(const o of single.values())note(o)
  for(const g of guests)g.objects.forEach(note)
  // Where any object is in this moment: a house, a tree, a pond or a walking person.
  function where(id,year){
   const o=get(id)
   if(!o)return
   const v=value(o,when(year))
   if(v.at)return v.at
   if(v.x!==undefined)return [v.x,v.z]
   const line=v.shape||v.line
   if(line)return [0,1].map(k=>(Math.min(...line.map(p=>p[k]))+Math.max(...line.map(p=>p[k])))/2)
  }
  // Everything of one type that stands in this year, with the values of this year.
  // from: the id of one set, when only its rows are needed.
  function at(year,type,from){
   const key=(moving.has(type)?when(year):slot(year))+':'+type+':'+from
   if(!cache.has(key)){
    const y=when(year),list=[]
    for(const o of all(type,from))if(lives(o,y)===true)list.push(value(o,y))
    if(cache.size>60)cache.clear()
    cache.set(key,list)
   }
   return cache.get(key)
  }
  // One object with everything under it.
  function tree(id,year){
   const y=when(year),kids=new Map(),out=[]
   for(const o of all()){const p=parentAt(o,y);if(!kids.has(p))kids.set(p,[]);kids.get(p).push(o)}
   const visit=o=>{if(!o||lives(o,y)!==true)return;out.push(value(o,y));for(const k of kids.get(o.id)||[])visit(k)}
   visit(get(id))
   return out
  }
  // Row numbers of a file set that do not stand in this year.
  function gone(setId,year){
   const s=sets.find(s=>s.set.id===setId),y=when(year),list=new Set()
   const usual=lives({parent:s.set.parent,life:s.set.life},y)===true
   if(!usual)for(let i=0;i<s.count;i++)list.add(i)
   for(const id in s.set.over||{}){
    const i=s.place(id)
    if(i===undefined)continue
    if(lives(s.make(i),y)===true)list.delete(i);else list.add(i)
   }
   return list
  }
  // Row numbers of a set that never stand, such as a false outline on the plan.
  function never(setId){
   const s=sets.find(s=>s.set.id===setId),list=new Set()
   for(const id in s.set.over||{}){
    const i=s.place(id)
    if(i!==undefined&&!s.make(i).life.some(t=>t.v!==false))list.add(i)
   }
   return list
  }
  // Change one object only for from <= year < to. Returns a new world, the old one stays as it was.
  function set(id,values,{from,to=null,src}){
   const old=get(id)
   if(!old)throw Error('Немає об’єкта '+id)
   if(!Number.isFinite(from)||to!==null&&(!Number.isFinite(to)||to<=from)||!doc.sources[src])throw Error(id+': перевірте роки й джерело')
   const next={}
   for(const [key,v] of Object.entries(values)){
    if(fixed.has(key))throw Error(id+': '+key+' не залежить від року')
    let life=old
    while(!life.life)life=get(parentAt(life,from))
    const track=isTrack(old[key])?old[key]:key==='life'?life.life:old[key]===undefined?[]:life.life.filter(s=>s.v!==false).map(s=>({...s,v:old[key]}))
    const list=[]
    for(const s of track){
     if(end(s)<=from||s.from>=(to??Infinity)){list.push(s);continue}
     if(s.from<from)list.push({...s,to:from})
     if(end(s)>(to??Infinity))list.push({...s,from:to})
    }
    list.push({from,to,v,src})
    next[key]=list.sort((a,b)=>a.from-b.from)
   }
   if(single.has(id))return open({...doc,objects:doc.objects.map(o=>o.id===id?{...o,...next}:o)},files,guests)
   const at=sets.findIndex(s=>s.find(id))
   if(at<0)throw Error(id+' має власний файл')
   const s=doc.sets[at]
   return open({...doc,sets:doc.sets.with(at,{...s,over:{...s.over,[id]:{...s.over?.[id],...next}}})},files,guests)
  }
  // The object with the values of this year, or undefined when it does not stand.
  function now(id,year){
   const o=get(id),y=when(year)
   return o&&lives(o,y)===true?value(o,y):undefined
  }
  // Lay a list of whole objects over this world: new ones join it, known ones change. This is how
  // edits of one browser are added. The world itself stays as it was.
  function amend(list,source={name:'Правка в цьому браузері',certainty:'probable'}){
   const own=new Map(doc.objects.map(o=>[o.id,o])),next=doc.sets.map(s=>({...s,over:{...s.over}}))
   // The list was picked for one branch already, so here it is simply how the world is.
   for(const {branch,...o} of list){
    const at=own.has(o.id)?-1:sets.findIndex(s=>s.find(o.id))
    if(at>=0){const {id,type,parent,...rest}=o;next[at].over[id]={...next[at].over[id],...rest}}
    else own.set(o.id,{...own.get(o.id),...o})
   }
   return open({...doc,sources:{...doc.sources,local:source},objects:[...own.values()],sets:next},files,guests)
  }
  // What became different in from <= year <= to.
  function changed(from,to){
   const list=[]
   for(const o of all())tracks(o,(key,track)=>{
    for(const year of new Set(track.flatMap(s=>[s.from,s.to]))){
     if(year===null||year<from||year>to)continue
     const a=step(track,year-1),b=step(track,year)
     if(a&&b&&same(a.v,b.v))continue
     list.push({year,id:o.id,key,before:a?.v,after:b?.v,src:(b||a).src})
    }
   })
   return list.sort((a,b)=>a.year-b.year)
  }
  // Flat rows id, parent, type, property, from, to, value, source for DuckDB or Parquet.
  function* rows(){
   for(const o of all())for(const key in o){
    if(['id','parent','type'].includes(key)&&!isTrack(o[key]))continue
    const head={id:o.id,parent:isTrack(o.parent)?null:o.parent??null,type:o.type,property:key}
    if(isTrack(o[key]))for(const s of o[key])yield {...head,from:s.from,to:s.to,value:s.v,source:s.src}
    else yield {...head,from:null,to:null,value:o[key],source:null}
   }
  }
  // The same moment for every object: a year between two borders shows the same world.
  let borders
  function slot(year){
   if(!borders){
    const list=new Set(),take=(_,t)=>{for(const s of t){list.add(s.from);if(s.to!==null)list.add(s.to)}}
    for(const o of single.values())tracks(o,take)
    for(const {set} of sets){
     for(const l of [set.life,...set.lives||[]])if(l)take('',l)
     for(const o of Object.values(set.over||{}))tracks(o,take)
    }
    for(const o of guest.values())tracks(o,take)
    borders=[...list].sort((a,b)=>a-b)
   }
   let lo=0,hi=borders.length,y=when(year)
   while(lo<hi){const mid=(lo+hi)>>>1;if(borders[mid]>y)hi=mid;else lo=mid+1}
   return lo-1
  }
  function check(){
   for(const o of all()){
    const fail=why=>{throw Error(o.id+': '+why)}
    if(o.id!==doc.id&&o.parent===undefined)fail('немає parent')
    for(const p of isTrack(o.parent)?o.parent.map(s=>s.v):o.parent===undefined?[]:[o.parent])if(!get(p))fail('немає parent '+p)
    const seen=new Set()
    for(let q=o;q&&!isTrack(q.parent);q=get(q.parent)){if(seen.has(q.id))fail('parent замкнено в коло');seen.add(q.id)}
    if(guest.has(o.id))continue
    tracks(o,(key,track)=>{
     let last=-Infinity
     for(const s of track){
      if(!Number.isFinite(s.from)||s.to!==null&&!Number.isFinite(s.to)||s.from>=end(s)||s.to===null&&(s.along||s.till!==undefined))fail(key+': перевірте роки')
      if(s.from<last)fail(key+': проміжки перекриваються')
      if(!doc.sources[s.src])fail(key+': немає джерела '+s.src)
      last=end(s)
     }
    })
   }
   return api
  }
  const api={doc,branch:name=>open({...whole,branch:name||undefined},files,guests),all,on,at,where,get,tree,gone,never,now,amend,set,changed,rows,slot,check,
   file:(id,read)=>{files={...files,[id]:read};cache.clear()},
   mount:house=>{house.objects.forEach(note);for(const o of house.objects)guest.set(o.id,o.parent===undefined?{parent:'village',...o}:o);guests=[...guests,house];cache.clear();alive.clear();borders=null}}
  return api
 }
 return {open,pick}
})()
