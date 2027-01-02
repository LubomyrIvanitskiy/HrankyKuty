// The originals of the two settlements are docs/map/zones/hranky.json and docs/map/zones/rozdil.json, each on its own.
// Tools and tests that look at both at once take them from here as one world.
import {readFileSync} from 'node:fs'
import '../docs/map/zones.js'
const map=new URL('../docs/map/',import.meta.url),read=f=>JSON.parse(readFileSync(new URL(f,map)))
export const zoneList=()=>read('zones/zones.json')
export const bothZones=()=>ZoneMap.join(zoneList().zones.filter(z=>!z.frame).map(z=>read(z.file)))
// One line for each object and each set, so that a change is easy to read.
export const zoneText=d=>'{\n'+Object.entries(d).map(([k,v])=>JSON.stringify(k)+':'+(['objects','sets'].includes(k)?'[\n'+v.map(o=>JSON.stringify(o)).join(',\n')+'\n]':k==='files'?'{\n'+Object.entries(v).map(([n,o])=>JSON.stringify(n)+':'+JSON.stringify(o)).join(',\n')+'\n}':JSON.stringify(v))).join(',\n')+'\n}\n'
