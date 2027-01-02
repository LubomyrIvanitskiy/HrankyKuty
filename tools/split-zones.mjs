// Cuts history/world.json and the present village into one file for each settlement: docs/map/zones/<id>.json.
// node tools/split-zones.mjs            writes the files
// node tools/split-zones.mjs --check    are they up to date?
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import '../docs/map/zones.js'
import '../docs/map/world.js'
const map=new URL('../docs/map/',import.meta.url),read=f=>readFileSync(new URL(f,map))
const packs=JSON.parse(read('map.js').toString().match(/^const resources=(\{.*?\})/m)[1])
const pack=key=>{const [f,from,size]=packs[key],raw=read(f);return JSON.parse((f.startsWith('village-')?inflateSync(raw):raw).subarray(from,from+size))}
// The ring road of the town and the land west of x = -1050, as ringRoad() in map.js.
const ring=[[-.4655,.8851,143.3],[-.5692,.8222,5.3],[-.7731,.6343,-285.8],[-.8894,.4571,-483.4],[-.9135,.4069,-527.3],[-1,0,-674],[-.9867,-.1624,-684.9],[-.8671,-.4981,-605.4],[-.749,-.6626,-513.7],[-.5401,-.8416,-336.1]]
// edge: how many metres of the village are seen from the town. Yards, gates and paved ground stay nearer than that.
const list={format:'hranky.zones',version:1,zones:[
 {id:'hranky',name:'Гранки-Кути',file:'zones/hranky.json',keys:['b','t','f','r','l','s','w','tree.']},
 {id:'rozdil',name:'Новий Розділ',file:'zones/rozdil.json',links:['#nr-','#novyi-rozdil'],keys:['nr','nt','nf','no','nd','nl','nw'],border:[[[-1,0,-1050]],ring],edge:450}]}
const town=list.zones[1],near=(x,z)=>ZoneMap.side(town,x,z)>-town.edge,touches=line=>line.some(p=>Array.isArray(p[0])?touches(p):near(p[0],p[1]))
const yards=line=>line.some(p=>Array.isArray(p[0])?yards(p):ZoneMap.side(town,p[0],p[1])>-120)
const world=JSON.parse(read('history/world.json')),ofTown=o=>o.parent==='rozdil'||o.id==='rozdil'||/\.rozdil$/.test(o.id)
const sources=docs=>{const used=JSON.stringify(docs);return Object.fromEntries(Object.entries(world.sources).filter(([k])=>used.includes('"src":"'+k+'"')))}
const base={format:world.format,version:world.version,id:world.id}
const file=(zone,part)=>({...base,zone,sources:sources(part),...part})
const hranky=file('hranky',{objects:world.objects.filter(o=>!ofTown(o)),sets:world.sets.filter(s=>!ofTown(s))})

// What the town shows of the village. What has no place (groups, old maps, the years of cars) holds everywhere, the streams run on beyond the border.
const points=o=>['at','shape','line'].flatMap(k=>{const v=o[k];return !v?[]:Array.isArray(v)&&v[0]?.from!==undefined?v.map(s=>s.v):[v]}).filter(Array.isArray).map(v=>Array.isArray(v[0])?v:[v])
const always=new Set(['stream.kuty','stream.river','bridge.4']),by=new Map(world.objects.map(o=>[o.id,o])),taken=new Set()
function take(o){
 if(!o||taken.has(o.id)||ofTown(o))return
 taken.add(o.id)
 for(const p of typeof o.parent==='string'?[o.parent]:(o.parent||[]).map(s=>s.v))take(by.get(p))
}
for(const o of world.objects)if(always.has(o.id)||points(o).some(touches)||!points(o).length&&by.get(o.parent)?.type!=='house')take(o)
const edgeObjects=world.objects.filter(o=>taken.has(o.id)&&o.type!=='world'),edgeSets=world.sets.filter(s=>!ofTown(s)&&!s.rows)
const village=pack('hranky.json'),land=pack('garden-land.json'),streets=pack('frontages.json'),courts=pack('approaches.json'),fields=pack('cultivation.json')
const stays=village.houses.map(([p])=>!!p[0]&&near(...p[0])),pick=o=>Object.fromEntries(Object.entries(o||{}).filter(([i])=>stays[i])),keep=a=>a.map((v,i)=>stays[i]?v:null)
// map.js takes these lines out by their coordinates, and the numbers of the later ones depend on that.
const known=([[x,z]])=>x===69.321&&z===-43.909||(x===100.427||x===102.895)&&z< -68&&z>-72,lines=a=>a.map(l=>touches(l)||known(l)?l:null)
const files={
 'hranky.json':{...village,houses:keep(village.houses),forms:keep(village.forms),roofRGB:keep(village.roofRGB),...Object.fromEntries(['pitches','wings','levels','sections','courtyards','localFloors'].map(k=>[k,pick(village[k])])),
  observations:{},yardLinks:village.yardLinks.filter(r=>yards(r[2]))},
 'garden-land.json':{...land,fences:lines(land.fences),fields:land.fields.filter(touches),margins:land.margins.filter(yards)},
 'frontages.json':{...streets,fronts:lines(streets.fronts),...Object.fromEntries(['gates','entries','extra','aprons'].map(k=>[k,streets[k].filter(yards)])),info:streets.info.filter(p=>near(p[0],p[1]))},
 'approaches.json':{...courts,...Object.fromEntries(['spaces','footways','checks','doors','offsets','mapped'].map(k=>[k,pick(courts[k])])),revised:courts.revised.filter(i=>stays[i]),pads:courts.pads.filter(p=>yards(p[2]))},
 'cultivation.json':[fields[0].filter(([x,z])=>near(x,z)),...fields.slice(1)]}
const townPart=[...world.objects.filter(o=>ofTown(o)||o.type==='world'),...edgeObjects],rozdil={...file('rozdil',{objects:townPart,sets:[...world.sets.filter(ofTown),...edgeSets]}),
 edge:{of:'hranky',objects:edgeObjects.map(o=>o.id),sets:edgeSets.map(s=>s.id)},files}
for(const d of [hranky,rozdil])TimeWorld.open(d).check()
// One line for each object and each set, so that a change is easy to read.
const text=d=>'{\n'+Object.entries(d).map(([k,v])=>JSON.stringify(k)+':'+(['objects','sets'].includes(k)?'[\n'+v.map(o=>JSON.stringify(o)).join(',\n')+'\n]':k==='files'?'{\n'+Object.entries(v).map(([n,o])=>JSON.stringify(n)+':'+JSON.stringify(o)).join(',\n')+'\n}':JSON.stringify(v))).join(',\n')+'\n}\n'
const out={'zones/zones.json':JSON.stringify(list,null,1)+'\n','zones/hranky.json':text(hranky),'zones/rozdil.json':text(rozdil)}
mkdirSync(new URL('zones/',map),{recursive:true})
for(const [f,s] of Object.entries(out)){
 JSON.parse(s)
 if(process.argv.includes('--check')){if(!existsSync(new URL(f,map))||read(f).toString()!==s)throw Error(f+' is out of date: node tools/split-zones.mjs')}
 else writeFileSync(new URL(f,map),s)
 console.log(f,Math.round(s.length/1000)+' K')
}
const joined=ZoneMap.join([hranky,rozdil]),ids=a=>a.map(o=>o.id).sort().join()
if(ids(joined.objects)!==ids(world.objects)||ids(joined.sets)!==ids(world.sets))throw Error('Something was lost on the way')
console.log(stays.filter(Boolean).length+' houses at the edge, '+edgeObjects.length+' objects')
