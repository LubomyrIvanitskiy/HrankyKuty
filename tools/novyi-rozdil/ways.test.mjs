// node tools/novyi-rozdil/ways.test.mjs : pieces of the map data find the road of world.json that they lie on.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {waysIndex,strokes,middle} from '../../docs/map/novyi-rozdil/ways.js'
import {walking} from '../../docs/map/novyi-rozdil/promenade.js?v=sv13'
import '../../docs/map/world.js'
// A street runs straight through a crossing, a side street and a path are their own.
const made=strokes([['minor',[[0,0],[10,0]]],['minor',[[10,.3],[20,0]]],['minor',[[10,0],[10,9]]],['path',[[20,0],[30,0]]],['minor',[[0,0],[10,0]]]])
assert.deepEqual(made.map(o=>[o.cls,o.line.length]).sort(),[['minor',2],['minor',3],['path',2]])
assert.deepEqual(middle([[0,0],[10,0],[10,10]]),[10,0])
const world=TimeWorld.open(JSON.parse(readFileSync(new URL('../../docs/map/history/world.json',import.meta.url)))),list=[]
for(const [type,set] of [['road','roads.rozdil'],['trail','paths.rozdil']])for(const o of world.all(type,set)){
 assert.ok(o.line.length>1&&o.width>0&&walking(o.class)===(type==='trail'),o.id);list.push({id:o.id,line:o.line,walk:type==='trail',cls:o.class})
}
const find=waysIndex(list);let own=0,all=0
for(const o of list)for(let i=1;i<o.line.length;i++){all++;const id=find(o.cls,[o.line[i-1],o.line[i]]);assert.ok(id,o.id+' is lost');own+=id===o.id}
assert.ok(own/all>.98,own+' of '+all);assert.equal(find('minor',[[9000,9000],[9010,9000]]),undefined)
// No town, no road. One that went in 2015 is there in 2012.
const later=world.set('nd1',{life:false},{from:2015,src:'film'})
assert.ok(later.on('nd1',2012)&&!later.on('nd1',2016)&&later.gone('roads.rozdil',2016).has(0)&&!world.on('nd1',1962))
console.log('ways ok · '+list.length+' roads, '+own+' of '+all+' pieces find their own')
