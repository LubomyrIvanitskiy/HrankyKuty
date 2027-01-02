// Streets as data: checks a patch, or puts it into the file of its settlement.
// node tools/patch.mjs check PATCH.json [ZONE.json]        is every word and number right? With the zone: do the houses exist, does nothing stand on a road?
// node tools/patch.mjs add PATCH.json ZONE.json            the patch goes into the zone file, so that one file holds all
// node tools/patch.mjs words                               every word that a patch may use
// ZONE.json: a file of tools/make-zone.mjs --file, or the id of a zone of the site. Needs NODE_USE_ENV_PROXY=1 behind a proxy, for the outlines of houses.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {readPatch,readZone,sectionsOf,kinds} from '../docs/map/novyi-rozdil/patch.js?v=sv27'
import {makeStreets} from '../docs/map/novyi-rozdil/streets.js?v=sv27'
import {settle,grid,download} from '../docs/map/novyi-rozdil/data.js?v=sv27'
import {roadIndex} from '../docs/map/novyi-rozdil/clearance.js'
import {inflateSync} from 'node:zlib'
import {housesOf} from '../docs/map/novyi-rozdil/village.js?v=sv27'
import {inside} from '../docs/map/novyi-rozdil/mesh.js?v=sv27'
const [what,file,zoneFile]=process.argv.slice(2),read=f=>JSON.parse(readFileSync(f))
if(what==='words'){for(const [k,[where,rules]] of Object.entries(kinds))console.log(k+': "'+where+'", '+Object.entries(rules).map(([w,r])=>w+(r.words?' ('+r.words.join('|')+')':r.low!==undefined?' '+r.low+'…'+r.high:r.color?' #colour':'')).join(', '));process.exit(0)}
if(!['check','add'].includes(what)||!file)throw Error('Usage: patch.mjs check|add PATCH.json [ZONE.json]')
const site=new URL('../docs/map/zones/zones.json',import.meta.url)
const zone=!zoneFile?null:existsSync(zoneFile)?readZone(read(zoneFile)).zone:read(site).zones.find(z=>z.id===zoneFile)
if(zoneFile&&!zone)throw Error('No such zone: '+zoneFile)
let patch
try{patch=readPatch(read(file),zone)}catch(e){console.error(e.message);process.exit(1)}
if(!patch.date)console.log('no "date" of the film: a town shows the patch in all its years, the village from this year on')
console.log('words ok: '+patch.streets.length+' streets, '+patch.streets.reduce((n,s)=>n+s.buildings.length,0)+' houses, '+patch.streets.reduce((n,s)=>n+s.things.length,0)+' things')
if(what==='add'){
 const whole=read(zoneFile),given=read(file);whole.patches=[...(whole.patches||[]).filter(p=>p.name!==given.name),given];readZone(whole)
 writeFileSync(zoneFile,JSON.stringify(whole));console.log('added to '+zoneFile);process.exit(0)
}
if(!zone)process.exit(0)
// The ground truth: outlines and roads of the map data around the streets.
if(zone.frame)settle(zone.frame)
const all=patch.streets.flatMap(s=>[...s.route||[],...s.buildings.map(b=>b.at),...s.things.flatMap(o=>o.line||[o.at])]),[l,b,r,t]=[0,1].map(k=>Math.min(...all.map(p=>p[k]))-30).concat([0,1].map(k=>Math.max(...all.map(p=>p[k]))+30))
const cells=grid([l,b,r,t]),tiles=await Promise.all(cells.map(c=>download(c))),sections=sectionsOf([patch]),streets=makeStreets(sections),used=new Map(),notes=[]
const roads=tiles.map(rows=>roadIndex(rows)),houses=tiles.flatMap(rows=>rows.filter(q=>q[0]==='b').map(q=>q[4]))
// The houses of the village have outlines and numbers of their own. A patch gives them a new look.
const village=zone.id==='hranky'&&(()=>{
 const map=new URL('../docs/map/',import.meta.url),[pack,at,n]=JSON.parse(readFileSync(new URL('map.js',map),'utf8').match(/^const resources=(\{.*?\})/m)[1])['hranky.json'],raw=readFileSync(new URL(pack,map))
 return housesOf([patch],JSON.parse((pack.startsWith('village-')?inflateSync(raw):raw).subarray(at,at+n)).houses.map(([p])=>p?.length?p:null),()=>0,new Date().getFullYear())
})()
let triangles=0
tiles.forEach((rows,i)=>{
 streets.claim(rows,cells[i].box)
 for(const q of rows)if(String(q[5]).startsWith('section:~')){
  used.set(q[5],(used.get(q[5])||0)+1);const [,sid,key]=q[5].split(':'),s=sections.find(s=>s.id===sid)
  for(const detail of [false,true])(key[0]==='p'?s.props:s.buildings)[+key.slice(1)].draw(key[0]==='p'?{at:q[4][0],ground:()=>0,quad:()=>{triangles+=2},tri:()=>{triangles++},detail}:q[4],{ground:()=>0,quad:()=>{triangles+=2},tri:()=>{triangles++},fill:()=>{},detail})
 }
})
for(const s of sections){
 if(!village)s.buildings.forEach((h,i)=>{if(!used.has('section:'+s.id+':b'+i))notes.push(s.street.id+' house '+i+' at ['+h.at+']: no outline of the map data holds this point')})
 for(const [i,o] of s.street.things.entries())if(['tree','birch','willow','spruce','thuja','pole','kiosk','bins'].includes(o.kind)){
  if(roads.some(f=>f(...o.at,.3)))notes.push(s.street.id+' '+o.kind+' '+i+' at ['+o.at+'] stands on a road')
  if(houses.some(p=>inside(p,...o.at)))notes.push(s.street.id+' '+o.kind+' '+i+' at ['+o.at+'] stands in a house')
 }
}
if(village){
 for(const at of village.missed)notes.push('house at ['+at+']: no house of the village holds this point')
 console.log('houses changed: '+village.rows.map(r=>'№'+(r.id+1)).join(' '))
}
for(const n of notes.slice(0,40))console.log(n)
console.log(triangles+' triangles'+(triangles>patch.streets.length*90000?': too many for a phone, at most 90000 a street':''))
console.log(notes.length?notes.length+' problems':'PASS');process.exit(notes.length?1:0)
