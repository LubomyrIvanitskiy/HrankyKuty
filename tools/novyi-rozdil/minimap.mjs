// Bakes the town plan that the small corner map and the full map draw.
// node tools/novyi-rozdil/minimap.mjs [folder with cached <x>-<y>.pbf tiles]   (Node 22+)
import {readFile,writeFile} from 'node:fs/promises'
const dir=new URL('../../docs/dev/map/novyi-rozdil/',import.meta.url)
const [{grid,decode,reader,value,delta,point},{claim},{widths}]=await Promise.all(
 ['data.js','sections.js?v=sv1','clearance.js'].map(f=>import(dir.href+f)))
const cfg=JSON.parse(await readFile(new URL('city.json',dir)))
const text=new TextDecoder(),near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.02
const flat=p=>p.flatMap(a=>a.map(n=>Math.round(n*10)/10))
const roads=[],streams=[],water=[],green=[],buildings=[],names=new Map()
// Street names live in a tile layer of their own, as lines along the roads.
function streets(bytes,{x,y}){
 reader(bytes).fields((id,layer)=>{
  if(id!==3)return
  let name,extent=4096
  const features=[],keys=[],vals=[]
  reader(layer).fields((k,b)=>{
   if(k===1)name=text.decode(b);if(k===2)features.push(b);if(k===3)keys.push(text.decode(b));if(k===4)vals.push(value(b));if(k===5)extent=b
  })
  if(name!=='transportation_name')return
  for(const raw of features){
   let geom;const tags={}
   reader(raw).fields((k,b)=>{
    if(k===2){const r=reader(b);while(r.more())tags[keys[r.num()]]=vals[r.num()]}
    if(k===4)geom=b
   })
   const label=tags['name:uk']||tags.name
   if(!label||!geom)continue
   let u=0,v=0,path;const r=reader(geom)
   while(r.more()){
    const n=r.num(),cmd=n&7
    for(let i=0;i<(n>>>3)&&cmd<7;i++){
     u+=delta(r.num());v+=delta(r.num())
     if(cmd===1){path=[];if(!names.has(label))names.set(label,[]);names.get(label).push(path)}
     path.push(point(x+u/extent,y+v/extent))
    }
   }
  }
 })
}
for(const cell of grid(cfg.bounds)){
 const url='https://tiles.openfreemap.org/planet/latest/14/'+cell.x+'/'+cell.y+'.pbf'
 const bytes=new Uint8Array(process.argv[2]?await readFile(process.argv[2]+'/'+cell.key+'.pbf'):await (await fetch(url)).arrayBuffer())
 const rows=decode(bytes,cell);claim(rows,cell.box);streets(bytes,cell)
 let last
 for(const [kind,cls,,,p] of rows){
  if(kind==='r'||kind==='w'){
   // Segments of one line come in order; join them again.
   if(last&&last.kind===kind&&last.cls===cls&&near(last.p.at(-1),p[0])){last.p.push(p[1]);continue}
   last={kind,cls,p:p.slice()};(kind==='r'?roads:streams).push(last)
  }else if(kind==='b')buildings.push(flat(p).map(Math.round))
  else if(kind==='lake')water.push(flat(p))
  else if(['wood','forest','park','garden','grass','pitch','cemetery'].includes(kind))green.push([['wood','forest'].includes(kind)?1:0,flat(p)])
 }
}
const [l,b,r,t]=cfg.bounds
const out={
 bounds:cfg.bounds,source:cfg.source,
 roads:roads.map(({cls,p})=>[cls==='rail'?-1:widths[cls]||4,flat(p)]),
 streams:streams.map(o=>flat(o.p)),water,green,buildings,
 names:[...names].map(([n,list])=>[n,list.filter(p=>p.some(([x,z])=>x>l&&x<r&&z>b&&z<t)).map(flat)]).filter(o=>o[1].length).sort((a,b)=>a[0].localeCompare(b[0],'uk'))
}
const body=JSON.stringify(out)
await writeFile(new URL('minimap.json',dir),body)
console.log(body.length,'bytes',roads.length,'roads',buildings.length,'buildings',out.names.length,'names:',out.names.map(o=>o[0]).join(', '))
