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
  const named=list.find(z=>z.id===q.get('zone'))||list.find(z=>z.links?.some(l=>hash.startsWith(l)))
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
 const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r.json()}
 // First which zone it is, so that only its own ground is asked for. "packs" are the files of that ground.
 async function find(place){const {zones:list,version}=await get('zones/zones.json?v=5');return {list,version,zone:choose(list,place)}}
 const needs=({list,zone},pack)=>!zone||zone.packs.includes(pack)||!list.some(z=>z.packs.includes(pack))
 async function load({list,version,zone}){
  const of=(z,f)=>get(f+'?v='+(z.rev||version))
  if(!zone)return {list,zone,doc:join(await Promise.all(list.filter(z=>!z.frame).map(z=>of(z,z.file))))}
  const [doc,near]=await Promise.all([of(zone,zone.file),zone.near&&of(zone,zone.near)])
  return {list,zone,doc:withEdge(doc,near)}
 }
 return {side,at,choose,door,join,withEdge,file,find,needs,load}
})()
