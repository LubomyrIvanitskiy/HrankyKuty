// Write the whole village as flat rows for DuckDB, one JSON object per line:
//   id, parent, type, property, from, to, value, source
// node tools/world-rows.mjs OUTPUT.jsonl
// duckdb -c "select type,count(distinct id) from 'OUTPUT.jsonl' group by 1"
import {createWriteStream,readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import '../docs/map/world.js'
import {bothZones} from './zone-files.mjs'
const out=process.argv[2]
if(!out)throw Error('Usage: node tools/world-rows.mjs OUTPUT.jsonl')
const map=new URL('../docs/map/',import.meta.url),read=f=>readFileSync(new URL(f,map))
// Shapes of the present village are packed in the map's own bundles.
const packs=JSON.parse(read('map.js').toString().match(/^const resources=(\{.*?\})/m)[1])
function unpack(key){
 const [file,offset,length]=packs[key],raw=read(file)
 return (file.startsWith('village-')?inflateSync(raw):raw).subarray(offset,offset+length)
}
const village=JSON.parse(unpack('hranky.json')),crowns=unpack('yardcrowns.bin')
const world=TimeWorld.open(bothZones(),{
 'houses.today':i=>village.houses[i]&&{shape:village.houses[i][0]},
 'roads.today':i=>({width:village.roads[i][0],line:village.roads[i][1]}),
 'paths.today':i=>({kind:village.lanes[i][0],line:village.lanes[i][1]}),
 'trees.today':i=>i*6+4<crowns.length?{x:crowns.readInt16LE(i*6),z:crowns.readInt16LE(i*6+2),height:crowns.readInt16LE(i*6+4)}:{}
},[JSON.parse(read('history/b893.json'))])
const file=createWriteStream(out)
let n=0
for(const row of world.rows()){file.write(JSON.stringify(row)+'\n');n++}
file.end(()=>console.log(n+' rows'))
