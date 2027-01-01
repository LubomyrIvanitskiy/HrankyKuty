// Gives every filmed building of Novyi Rozdil its own object in docs/map/history/world.json.
// Ids stay: a building that has a row keeps it, a new one is added at the end.
// node tools/novyi-rozdil/world.mjs          write missing rows
// node tools/novyi-rozdil/world.mjs --check  only say whether something is missing
import {readFileSync,writeFileSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js?v=sv6'
const file=new URL('../../docs/map/history/world.json',import.meta.url),text=readFileSync(file,'utf8')
const old=JSON.parse(text).sets.find(s=>s.id==='houses.rozdil')
const set=old||{id:'houses.rozdil',type:'house',key:'nr',parent:'rozdil',columns:['n','x','z','part'],rows:[],over:{}}
const known=new Set(set.rows.map(r=>r[3]))
let n=Math.max(0,...set.rows.map(r=>r[0])),added=0
for(const s of sections)for(const [i,b] of (s.buildings||[]).entries()){
 const part='section:'+s.id+':b'+i
 if(known.has(part))continue
 set.rows.push([++n,Math.round(b.at[0]*10)/10,Math.round(b.at[1]*10)/10,part]);added++
}
if(process.argv.includes('--check')){if(added)throw Error(added+' buildings have no object in world.json');console.log(set.rows.length+' buildings in world.json')}
else if(added){
 const line=JSON.stringify(set)
 writeFileSync(file,old?text.split('\n').map(l=>l.startsWith('{"id":"houses.rozdil"')?line+(l.endsWith(',')?',':''):l).join('\n'):text.replace(/\n\]\}\s*$/,',\n'+line+'\n]}'))
 console.log(added+' added')
}
