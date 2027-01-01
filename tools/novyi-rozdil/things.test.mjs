// Filmed trees, fences, poles and signs are objects: each has a row, and a missing one is neither drawn nor solid.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js?v=sv11'
import {drawSection} from '../../docs/map/novyi-rozdil/sections.js?v=sv11'
import {thingKey} from '../../docs/map/novyi-rozdil/props.js?v=sv11'
import '../../docs/map/world.js'
const doc=JSON.parse(readFileSync(new URL('../../docs/map/history/world.json',import.meta.url))),world=TimeWorld.open(doc)
const names=new Map(),sets={tree:'trees.rozdil',fence:'fences.rozdil',thing:'things.rozdil'}
for(const [type,set] of Object.entries(sets))for(const o of world.all(type,set)){const k=thingKey(type,[o.x,o.z]);assert.ok(!names.has(k),'two rows for '+k);names.set(k,o.id)}
function count(id,at,missing){
 let n=0;const tri=()=>{n++}
 drawSection(id,[at],()=>0,tri,tri,tri,false,undefined,missing&&((kind,at)=>{const id=names.get(thingKey(kind,at));assert.ok(id,kind+' without a row at '+at);return missing(id)}))
 return n
}
let all=0,left=0
for(const s of sections)for(const [i,o] of (s.props||[]).entries()){
 const id='section:'+s.id+':p'+i,plain=count(id,o.at)
 assert.equal(count(id,o.at,()=>false),plain,id+' changed by asking')
 all+=plain;left+=count(id,o.at,()=>true)
}
assert.ok(left<all*.6,'things do not make way: '+left+' of '+all)
// A fence taken down in 2015 stands in 2012, is gone in 2016, and no thing of the town stands before the town.
const later=world.set('nf1',{life:false},{from:2015,src:'film'})
assert.ok(later.on('nf1',2012)&&!later.on('nf1',2016)&&later.gone('fences.rozdil',2016).has(0)&&!world.on('nf1',1962))
console.log('things ok · '+names.size)
