// Validates street sections against the mapped city.
// node tools/novyi-rozdil/check.mjs [cached-city.json]   (cache: {"9290-5593":{box,rows}})
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
const dir=new URL('../../docs/'+(process.env.MAP||'dev/map')+'/novyi-rozdil/',import.meta.url).href
const [sections,{claim,drawSection},{mesh,inside},{roadIndex},{grid,download}]=await Promise.all(
 ['sections/index.js?v=sv5','sections.js?v=sv5','mesh.js','clearance.js','data.js'].map(f=>import(dir+f).then(m=>f.includes('index')?m.default:m)))
// The dev map still has the film inside its engine.
await import(dir+'filmed.js?v=sv28').catch(e=>{if(e.code!=='ERR_MODULE_NOT_FOUND')throw e})
let city={}
if(process.argv[2])city=JSON.parse(await readFile(process.argv[2]))
else for(const c of grid([-4900,-2100,1850,2400]))city[c.key]={box:c.box,rows:await download(c)}
let bad=0
const fail=m=>{bad++;console.log('FAIL',m)}
const used=new Map(),seen=new Set(),all=Object.values(city).flatMap(c=>c.rows)
const road=roadIndex(all.filter(r=>!['path','footway','steps','cycleway'].includes(r[1])))
for(const s of sections){
 if(seen.has(s.id))fail('duplicate id '+s.id);seen.add(s.id)
 for(const [x,z] of s.trees||[]){
  if(road(x,z,.3))fail(s.id+' tree on a road '+[x,z])
  if(all.some(r=>r[0]==='b'&&inside(r[4],x,z)))fail(s.id+' tree in a building '+[x,z])
 }
}
for(const k in city){
 const {box,rows}=city[k];claim(rows,box)
 for(const r of rows)if(String(r[5]).startsWith('section:')){
  used.set(r[5],(used.get(r[5])||0)+1)
  for(const detail of [false,true]){
   const t=performance.now(),out=mesh([r],()=>242,detail,()=>false),ms=performance.now()-t
   if(!out.every(Number.isFinite))fail(r[5]+' has non-finite vertices')
   if(out.length/21>60000)fail(r[5]+' has '+out.length/21+' triangles')
   if(!detail&&!out.length)fail(r[5]+' draws nothing in the far pass')
  }
 }
}
for(const s of sections){
 s.buildings?.forEach((b,i)=>{
  const id='section:'+s.id+':b'+i,n=used.get(id)||0
  if(n!==1)fail(id+' at '+b.at+' claims '+n+' outlines'+(n?' (split by a tile edge: use outline and hide)':' (point is outside every free outline, or another section has it)'))
 })
 s.props?.forEach((p,i)=>{if(!used.get('section:'+s.id+':p'+i))fail(s.id+' prop '+i+' is outside the city')})
}
console.log(bad?bad+' problems':'PASS '+sections.length+' sections, '+used.size+' objects')
process.exit(bad?1:0)
