// What one sees of Hranky-Kuty from Novyi Rozdil: a copy of its edge for the file of the town's neighbour.
// The originals are zones/hranky.json and zones/rozdil.json. This makes zones/rozdil-edge.json and zones/rozdil-edge.bin.
// node tools/zone-edge.mjs            writes the files
// node tools/zone-edge.mjs --check    are they up to date?
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {inflateSync,deflateSync} from 'node:zlib'
import '../docs/map/zones.js'
import '../docs/map/world.js'
import {zoneList,zoneText as text} from './zone-files.mjs'
const map=new URL('../docs/map/',import.meta.url),read=f=>readFileSync(new URL(f,map))
const packs=JSON.parse(read('map.js').toString().match(/^const resources=(\{.*?\})/m)[1])
const part=key=>{const [f,from,size]=packs[key],raw=read(f);return (f.startsWith('village-')?inflateSync(raw):raw).subarray(from,from+size)},pack=key=>JSON.parse(part(key))
const list=zoneList()
const town=list.zones[1],near=(x,z)=>ZoneMap.side(town,x,z)>-town.edge,touches=line=>line.some(p=>Array.isArray(p[0])?touches(p):near(p[0],p[1]))
const yards=line=>line.some(p=>Array.isArray(p[0])?yards(p):ZoneMap.side(town,p[0],p[1])>-120)
const world=JSON.parse(read(list.zones[0].file)),own=JSON.parse(read(town.file))

// What the town shows of the village. What has no place (groups, old maps, the years of cars) holds everywhere, the streams run on beyond the border.
const points=o=>['at','shape','line'].flatMap(k=>{const v=o[k];return !v?[]:Array.isArray(v)&&v[0]?.from!==undefined?v.map(s=>s.v):[v]}).filter(Array.isArray).map(v=>Array.isArray(v[0])?v:[v])
const always=new Set(['stream.kuty','stream.river','bridge.4']),by=new Map(world.objects.map(o=>[o.id,o])),taken=new Set()
function take(o){
 if(!o||taken.has(o.id))return
 taken.add(o.id)
 for(const p of typeof o.parent==='string'?[o.parent]:(o.parent||[]).map(s=>s.v))take(by.get(p))
}
for(const o of world.objects)if(always.has(o.id)||points(o).some(touches)||!points(o).length&&by.get(o.parent)?.type!=='house')take(o)
const edgeObjects=world.objects.filter(o=>taken.has(o.id)&&o.type!=='world'),edgeSets=world.sets.filter(s=>!s.rows)
const village=pack('hranky.json'),land=pack('garden-land.json'),streets=pack('frontages.json'),courts=pack('approaches.json'),fields=pack('cultivation.json')
const stays=village.houses.map(([p])=>!!p[0]&&near(...p[0])),pick=o=>Object.fromEntries(Object.entries(o||{}).filter(([i])=>stays[i])),keep=a=>a.map((v,i)=>stays[i]?v:null)
// map.js takes these lines out by their coordinates, and the numbers of the later ones depend on that.
const known=([[x,z]])=>x===69.321&&z===-43.909||(x===100.427||x===102.895)&&z< -68&&z>-72,lines=a=>a.map(l=>touches(l)||known(l)?l:null)
const crowns=part('yardcrowns.bin'),wide=part('canopy-width.bin'),trees=[]
for(let i=0;i<crowns.length/6;i++){const [x,z,h]=[0,2,4].map(k=>crowns.readInt16LE(i*6+k));if(near(x,z))trees.push([i,x,z,h,wide[i]??0])}
const rushes=part('yardrushes.bin'),reeds=[]
for(let i=0;i+6<=rushes.length;i+=6){const r=[0,2,4].map(k=>rushes.readInt16LE(i+k));if(ZoneMap.side(town,r[0],r[1])>-150)reeds.push(r)}
const files={
 'yardrushes.bin':reeds,
 'yardcrowns.bin':{count:crowns.length/6,rows:trees},
 'hranky.json':{...village,houses:keep(village.houses),forms:keep(village.forms),roofRGB:keep(village.roofRGB),...Object.fromEntries(['pitches','wings','levels','sections','courtyards','localFloors'].map(k=>[k,pick(village[k])])),
  observations:{},yardLinks:village.yardLinks.filter(r=>yards(r[2]))},
 'garden-land.json':{...land,fences:lines(land.fences),fields:land.fields.filter(touches),margins:land.margins.filter(yards)},
 'frontages.json':{...streets,fronts:lines(streets.fronts),...Object.fromEntries(['gates','entries','extra','aprons'].map(k=>[k,streets[k].filter(yards)])),info:streets.info.filter(p=>near(p[0],p[1]))},
 'approaches.json':{...courts,...Object.fromEntries(['spaces','footways','checks','doors','offsets','mapped'].map(k=>[k,pick(courts[k])])),revised:courts.revised.filter(i=>stays[i]),pads:courts.pads.filter(p=>yards(p[2]))},
 'cultivation.json':[fields[0].filter(([x,z])=>near(x,z)),...fields.slice(1)]}
const edge={edge:{of:'hranky',objects:edgeObjects.map(o=>o.id),sets:edgeSets.map(s=>s.id)},sources:{},objects:edgeObjects,sets:edgeSets,files}
{const used=JSON.stringify([edgeObjects,edgeSets]);for(const [k,v] of Object.entries(world.sources))if(used.includes('"src":"'+k+'"'))edge.sources[k]=v}
for(const d of [world,own,ZoneMap.withEdge(own,edge)])TimeWorld.open(d).check()
// The colours of the neighbour's fields and ditches, four times coarser each way: a picture for the eye from afar.
const coarse=(key,n)=>{const from=inflateSync(part(key)),m=n/4,to=Buffer.alloc(m*m*4);for(let j=0;j<m;j++)for(let i=0;i<m;i++)for(let c=0;c<4;c++){let sum=0;for(let v=0;v<4;v++)for(let u=0;u<4;u++)sum+=from[((j*4+v)*n+i*4+u)*4+c];to[(j*m+i)*4+c]=Math.round(sum/16)}return to}
// Ditches and stream beds of every metre that go on into the town: squares of 32 m, only those with something in them.
// First which square is where (-1: nothing there), then the squares.
const pieces=(key,w,h,ox,oz)=>{const from=inflateSync(part(key)),m=Math.ceil(w/32),table=new Int16Array(m*Math.ceil(h/32)).fill(-1),squares=[]
 for(let j=0;j<h;j+=32)for(let i=0;i<w;i+=32){if(ZoneMap.side(town,i-ox+16,j-oz+16)<-150)continue
  const q=Buffer.alloc(1024);for(let y=0;y<32&&j+y<h;y++)for(let x=0;x<32&&i+x<w;x++)q[y*32+x]=from[(j+y)*w+i+x]
  if(q.some(Boolean)){table[j/32*m+i/32]=squares.length;squares.push(q)}}
 return [Buffer.from(Int32Array.of(squares.length).buffer),Buffer.from(table.buffer),...squares]}
const ground=Buffer.concat([...pieces('gatecuts.bin',3072,3072,1536,1256),...pieces('pond-bed.bin',2400,3000,1200,1450),coarse('land-fit.bin',2048),coarse('ecology.bin',1024)]),groundFile=new URL('zones/rozdil-edge.bin',map)
if(process.argv.includes('--check')){if(!existsSync(groundFile)||!inflateSync(readFileSync(groundFile)).equals(ground))throw Error('zones/rozdil-edge.bin is out of date: node tools/zone-edge.mjs')}
else{mkdirSync(new URL('zones/',map),{recursive:true});writeFileSync(groundFile,deflateSync(ground,{level:9}))}
console.log('zones/rozdil-edge.bin',Math.round(readFileSync(groundFile).length/1000)+' K')
const out={'zones/rozdil-edge.json':text(edge)}
for(const [f,s] of Object.entries(out)){
 JSON.parse(s)
 if(process.argv.includes('--check')){if(!existsSync(new URL(f,map))||read(f).toString()!==s)throw Error(f+' is out of date: node tools/zone-edge.mjs')}
 else writeFileSync(new URL(f,map),s)
 console.log(f,Math.round(s.length/1000)+' K')
}
console.log(stays.filter(Boolean).length+' houses at the edge, '+edgeObjects.length+' objects')
