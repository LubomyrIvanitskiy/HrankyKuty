// node tools/zones.test.mjs : each settlement has its own file, and the map knows which one is needed where.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import '../docs/map/zones.js'
import '../docs/map/world.js'
execFileSync(process.execPath,[fileURLToPath(new URL('zone-edge.mjs',import.meta.url)),'--check'])
const read=f=>JSON.parse(readFileSync(new URL('../docs/map/'+f,import.meta.url))),{zones}=read('zones/zones.json'),[village,town]=zones
const go=(hash,search='')=>ZoneMap.choose(zones,{hash,search})?.id
assert.equal(go(''),'hranky');assert.equal(go('#foot/-50/-40/90/0.02'),'hranky');assert.equal(go('#drive/-1806/-101/90'),'rozdil')
assert.equal(go('#camera/0/-1806/400/-101/90/-20/200'),'rozdil');assert.equal(go('#nr-palace'),'rozdil')
assert.equal(go('#drive/-1806/-101/90','?zone=hranky'),'hranky');assert.equal(go('','?rideCamera=1&city=1'),undefined)
// The border of the file is the ring road of map.js.
const ring=new Function('min','return '+/function ringRoad\(x,z\)\{\s*return ([^}]+)\}/.exec(readFileSync(new URL('../docs/map/map.js',import.meta.url),'utf8'))[1].replace(/^/,'(x,z)=>'))(Math.min)
for(let x=-1400;x<200;x+=90)for(let z=-1000;z<900;z+=90)assert.ok(Math.abs(ZoneMap.side(town,x,z)-Math.max(-1050-x,ring(x,z)))<1e-6)
// The button: none deep inside, the neighbour at the border and beyond it.
const door=(z,x,y)=>ZoneMap.door(zones,z,x,y,70)?.id
assert.equal(door(village,0,0),undefined);assert.equal(door(village,-690,70),'rozdil');assert.equal(door(village,-1500,0),'rozdil')
assert.equal(door(town,-1806,-101),undefined);assert.equal(door(town,-690,70),'hranky');assert.equal(door(town,0,0),'hranky')
// The number of a house and of a fence is its place in the list, in the cut edge too.
const own=read(village.file),doc=ZoneMap.withEdge(read(town.file),read(town.near)),cut=ZoneMap.file(doc,'hranky.json')
assert.equal(cut.houses.length,969);assert.equal(cut.forms.length,969);assert.ok(cut.houses.some(h=>!h[0].length)&&cut.houses.some(h=>h[0].length>2))
assert.ok(!own.sets.some(s=>s.id.endsWith('.rozdil'))&&!own.files);assert.ok(!doc.sets.some(s=>s.id==='trees.past'))
assert.equal(ZoneMap.file(own,'hranky.json'),undefined)
for(const year of [0,1939])assert.equal(TimeWorld.open(doc).on('travel.drive',year),TimeWorld.open(own).on('travel.drive',year))
console.log('zones OK')
// A settlement from open data has a frame of its own and asks for nothing of the village or the town.
for(const z of zones.filter(z=>z.frame)){
 assert.equal(go('','?zone='+z.id),z.id);assert.deepEqual(z.packs,[])
 for(const pack of ['terrain-heights.bin','terrain-land.bin','village-core.bin','terrain-region.bin'])assert.equal(ZoneMap.needs({list:zones,zone:z},pack),false)
 for(const q of zones)assert.ok(!q.packs.length||ZoneMap.needs({list:zones,zone:q},'terrain-heights.bin'))
 const d=read(z.file),w=TimeWorld.open(d);w.check()
 assert.ok(!/rozdil|village-core|hranky\.json/.test(JSON.stringify(d).replace('hranky.world','')))
 assert.ok(w.on(z.id,0)&&w.on('travel.drive',0));assert.ok(d.sets.find(s=>s.id==='houses.'+z.id).rows.length>10)
 assert.equal(ZoneMap.door(zones,z,0,0,70),null)
}
for(let x=-5000;x<2000;x+=500)for(let z=-2000;z<2400;z+=500)assert.ok(!ZoneMap.at(zones,x,z).frame&&!ZoneMap.door(zones,village,x,z,70)?.frame)
// The engine of a town names no filmed place: only filmed.js brings them.
for(const f of ['scene.js','mesh.js','hard.js','net.js','data.js'])assert.ok(!/from '\.\/(sections|landmarks|promenade|street-detail|between)/.test(readFileSync(new URL('../docs/map/novyi-rozdil/'+f,import.meta.url),'utf8')),f)
console.log('open data zones OK')
