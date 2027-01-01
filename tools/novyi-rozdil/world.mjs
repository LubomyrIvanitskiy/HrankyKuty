// Gives every building of Novyi Rozdil its own object in docs/map/history/world.json: the filmed ones, the landmarks and
// those that only the map data knows. So does every road and path. Filmed trees, fences, poles, signs, kiosks and bin shelters get theirs too. Ids stay: a building that has a row keeps it, a new one is added at the end.
// node tools/novyi-rozdil/world.mjs [folder with cached 14-<x>-<y>.pbf tiles]    write missing rows
// node tools/novyi-rozdil/world.mjs --check                                     are the filmed ones there?
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js?v=sv12'
import {drawSection} from '../../docs/map/novyi-rozdil/sections.js?v=sv12'
import {tree,thingKey} from '../../docs/map/novyi-rozdil/props.js?v=sv12'
import {partOf} from '../../docs/map/novyi-rozdil/parts.js'
const file=new URL('../../docs/map/history/world.json',import.meta.url),text=readFileSync(file,'utf8')
const old=JSON.parse(text).sets.find(s=>s.id==='houses.rozdil')
const set=old||{id:'houses.rozdil',type:'house',key:'nr',parent:'rozdil',columns:['n','x','z','part'],rows:[],over:{}}
const known=new Set(set.rows.map(r=>r[3])),check=process.argv.includes('--check')
let n=Math.max(0,...set.rows.map(r=>r[0])),added=0
const add=(part,[x,z])=>{if(!known.has(part)){known.add(part);set.rows.push([++n,Math.round(x*10)/10,Math.round(z*10)/10,part]);added++}}
for(const s of sections)for(const [i,b] of (s.buildings||[]).entries())add('section:'+s.id+':b'+i,b.at)
const pieces=[]
if(!check){
 const [{grid,decode,download},{identify}]=await Promise.all(['data.js','landmarks.js?v=sv12'].map(f=>import('../../docs/map/novyi-rozdil/'+f)))
 const dir=process.argv[2]
 // The same squares as in scene.js.
 const bounds=JSON.parse(readFileSync(new URL('../../docs/map/novyi-rozdil/city.json',import.meta.url))).bounds
 for(const cell of grid(bounds)){
  const tile=dir&&dir+'/14-'+cell.x+'-'+cell.y+'.pbf'
  const rows=tile&&existsSync(tile)?decode(new Uint8Array(readFileSync(tile)),cell):await download(cell)
  for(const row of rows)if(row[0]==='r'&&row[1]!=='rail')pieces.push([row[1],row[4]])
  identify(rows,cell)
  for(const row of rows)if(row[0]==='b'){const [part,at]=partOf(row);add(part,at)}
 }
}
// The drawing itself tells which things there are: see own() in props.js.
const kinds={tree:['trees.rozdil','nt',['n','x','z','species','height','width','part']],fence:['fences.rozdil','nf',['n','x','z','species','height','width','line','part']],thing:['things.rozdil','no',['n','x','z','species','height','part']]}
const r1=v=>Math.round(v*10)/10,lists={}
let things=0
for(const [type,[id,key,columns]] of Object.entries(kinds)){
 const set=JSON.parse(text).sets.find(s=>s.id===id)||{id,type,key,parent:'rozdil',columns,rows:[],over:{}}
 lists[type]={set,known:new Set(set.rows.map(r=>thingKey(type,[r[1],r[2]]))),n:Math.max(0,...set.rows.map(r=>r[0]))}
}
function note(part){
 return (type,at,about)=>{
  const list=lists[type],name=thingKey(type,at)
  if(!list.known.has(name)){
   list.known.add(name);things++
   const o={...about,part,n:++list.n,x:r1(at[0]),z:r1(at[1])}
   if(o.line)o.line=o.line.map(p=>p.map(r1))
   for(const k of ['height','width'])if(o[k])o[k]=r1(o[k])
   list.set.rows.push(list.set.columns.map(c=>o[c]??''))
  }
  return true
 }
}
const none=()=>{},flat=()=>0
for(const s of sections){
 for(const [i,o] of (s.props||[]).entries())for(const detail of [false,true])drawSection('section:'+s.id+':p'+i,[o.at],flat,none,none,none,detail,undefined,note('section:'+s.id+':p'+i))
 for(const [x,z,h=10,r=2.4] of s.trees||[])tree({ground:flat,tri:none,detail:false,thing:note('')},[x,z],{h,r})
}
// Roads and paths: pieces that no known line covers are joined to new lines.
for(const [type,id,key,walk] of [['road','roads.rozdil','nd',false],['trail','paths.rozdil','nl',true]]){
 const columns=['n','x','z','class','width','name','line'],set=JSON.parse(text).sets.find(s=>s.id===id)||{id,type,key,parent:'rozdil',columns,rows:[],over:{}}
 lists[type]={set};if(check)continue
 const [{waysIndex,strokes,middle},{widths},{walking}]=await Promise.all(['ways.js','clearance.js','promenade.js?v=sv12'].map(f=>import('../../docs/map/novyi-rozdil/'+f)))
 const known=waysIndex(set.rows.map(r=>({id:r[0],line:r[6],walk}))),names=JSON.parse(readFileSync(new URL('../../docs/map/novyi-rozdil/minimap.json',import.meta.url))).names
 const named=waysIndex(names.flatMap(([name,list])=>list.map(p=>({id:name,walk,line:p.flatMap((v,i)=>i%2?[]:[[v,p[i+1]]])}))))
 let n=Math.max(0,...set.rows.map(r=>r[0]))
 for(const {cls,line} of strokes(pieces.filter(([c,p])=>walking(c)===walk&&!known(c,p)))){
  const votes=new Map(),[x,z]=middle(line).map(r1)
  for(let i=1;i<line.length;i++){const name=named(cls,[line[i-1],line[i]]);if(name)votes.set(name,(votes.get(name)||0)+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))}
  set.rows.push([++n,x,z,cls,widths[cls]||4,[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0]||'',line.map(p=>p.map(r1))]);things++
 }
}
const size=Object.values(lists).map(l=>l.set.rows.length+' '+l.set.id).join(', ')
if(check){if(added||things)throw Error(added+' buildings and '+things+' things have no object in world.json');console.log(set.rows.length+' buildings, '+size+' in world.json')}
else if(added||things){
 let lines=text.replace(/\s*$/,'').split('\n')
 for(const q of [set,...Object.values(lists).map(l=>l.set)]){
  const at=lines.findIndex(l=>l.startsWith('{"id":"'+q.id+'"')),line=JSON.stringify(q)
  if(at>=0)lines[at]=line+(lines[at].endsWith(',')?',':'')
  else{const end=lines.findLastIndex(l=>l.startsWith(']}'));lines[end-1]+=',';lines.splice(end,0,line)}
 }
 writeFileSync(file,lines.join('\n')+'\n')
 console.log(added+' buildings, '+things+' things added')
}
