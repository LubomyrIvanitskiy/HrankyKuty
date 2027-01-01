// Gives every building of Novyi Rozdil its own object in docs/map/history/world.json: the filmed ones, the landmarks and
// those that only the map data knows. Ids stay: a building that has a row keeps it, a new one is added at the end.
// node tools/novyi-rozdil/world.mjs [folder with cached 14-<x>-<y>.pbf tiles]    write missing rows
// node tools/novyi-rozdil/world.mjs --check                                     are the filmed ones there?
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js?v=sv6'
import {partOf} from '../../docs/map/novyi-rozdil/parts.js'
const file=new URL('../../docs/map/history/world.json',import.meta.url),text=readFileSync(file,'utf8')
const old=JSON.parse(text).sets.find(s=>s.id==='houses.rozdil')
const set=old||{id:'houses.rozdil',type:'house',key:'nr',parent:'rozdil',columns:['n','x','z','part'],rows:[],over:{}}
const known=new Set(set.rows.map(r=>r[3])),check=process.argv.includes('--check')
let n=Math.max(0,...set.rows.map(r=>r[0])),added=0
const add=(part,[x,z])=>{if(!known.has(part)){known.add(part);set.rows.push([++n,Math.round(x*10)/10,Math.round(z*10)/10,part]);added++}}
for(const s of sections)for(const [i,b] of (s.buildings||[]).entries())add('section:'+s.id+':b'+i,b.at)
if(!check){
 const [{grid,decode,download},{identify}]=await Promise.all(['data.js','landmarks.js?v=sv6'].map(f=>import('../../docs/map/novyi-rozdil/'+f)))
 const dir=process.argv[2]
 // The same squares as in scene.js.
 const bounds=JSON.parse(readFileSync(new URL('../../docs/map/novyi-rozdil/city.json',import.meta.url))).bounds
 for(const cell of grid(bounds)){
  const tile=dir&&dir+'/14-'+cell.x+'-'+cell.y+'.pbf'
  const rows=tile&&existsSync(tile)?decode(new Uint8Array(readFileSync(tile)),cell):await download(cell)
  identify(rows,cell)
  for(const row of rows)if(row[0]==='b'){const [part,at]=partOf(row);add(part,at)}
 }
}
if(check){if(added)throw Error(added+' buildings have no object in world.json');console.log(set.rows.length+' buildings in world.json')}
else if(added){
 const line=JSON.stringify(set)
 writeFileSync(file,old?text.split('\n').map(l=>l.startsWith('{"id":"houses.rozdil"')?line+(l.endsWith(',')?',':''):l).join('\n'):text.replace(/\n\]\}\s*$/,',\n'+line+'\n]}'))
 console.log(added+' added')
}
