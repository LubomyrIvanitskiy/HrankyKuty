// Houses of the worlds: they do not mix, and they come back from the cloud whole.
import assert from 'node:assert/strict'
import '../docs/house-editor/model.js'
import '../docs/house-editor/geometry.js'
import '../docs/map/house-time.js'
import '../docs/map/plan-bridge.js'
import '../docs/map/world-houses.js'
import {pack,unpack} from '../docs/map/worlds.js'
const W=WorldHouses,plan=c=>({...HouseModel.create(),color:c}),exact=c=>{
 const p=HouseGeometry.surface('Хата'),put=HouseGeometry.builder(p);put([[0,0,0],[5,0,0],[5,0,3]],c)
 return {...plan(c),version:2,exact:true,parts:[p]}
}
const all=W.shelf()
all.drafts.set(W.MAIN,{houses:{5:PlanBridge.legacy(plan('#112233')),'past-1861-a.b':{plan:plan('#445566')},7:{color:[1,2,3],wall:[4,5,6],shape:'auto',floors:2,door:[1,.5]}},items:[{x:1,z:2,kind:'tree',angle:0,size:7,color:[1,2,3]}]})
all.versions.push({key:'building:892:1985',house:'building-versions',id:892,year:1985,source:'Фото "діда" <1985>',plan:exact('#aabbcc')})
all.versions.push({key:'b1/building:892:1985',house:'world-versions',branch:'b1',id:892,year:1985,source:'інше',plan:plan('#000000')})
all.actions.push({key:3,house:'building-actions',id:892,year:0,scope:'correct',summary:'Сьогодні',rows:[{id:892,year:1980,source:'фото',plan:exact('#aabbcc'),revision:true},{id:892,year:0,source:'правка',plan:exact('#aabbcc'),revision:true}]})
assert.ok(W.empty(W.view(all,null)),'nobody changed the common village')
assert.equal(W.view(all,W.MAIN).versions.length,1);assert.equal(W.view(all,'b1').versions[0].source,'інше');assert.equal(W.view(all,'b1').actions.length,0)
assert.equal(W.pack(all,'b2'),undefined)
const sent=W.pack(all,W.MAIN);assert.equal(sent.parts.length,1,'the same part travels once')
const back=await unpack(await pack('Мій',[],null,sent)),got=W.unpack(back.houses),seen=W.view(all,W.MAIN)
assert.deepEqual(got.drafts,seen.drafts)
assert.deepEqual(got.versions.map(r=>[r.id,r.year,r.source]),[[892,1985,'Фото ”діда” ‹1985›']]);assert.deepEqual(got.versions[0].plan,seen.versions[0].plan)
assert.deepEqual(got.actions[0].rows.map(r=>r.plan),seen.actions[0].rows.map(r=>r.plan))
const there=W.shelf();W.lay(there,'w:x',got)
assert.equal(there.versions[0].key,'w:x/building:892:1985');assert.equal(there.versions[0].branch,'w:x');assert.ok(W.empty(W.view(there,W.MAIN)))
W.lay(there,'w:x',null);assert.ok(W.empty(W.view(there,'w:x')))
// A world without houses says nothing about them.
assert.equal((await unpack(await pack('Мій',[]))).houses,undefined)
// What a stranger may not bring in.
const bad={houses:[['5',{plan:{...plan('#112233'),color:'red'}}],['__proto__',{plan:plan('#112233')}],['x',{color:[1,2,3]}],['6',{color:[1,2,'<b>']}],['8',{plan:{...exact('#112233'),parts:[9]}}],null],items:[{kind:'<img>'}],versions:[{id:1,year:3000,source:'a',plan:plan('#112233')}],actions:[{id:1,rows:[]}],parts:[]}
assert.ok(W.empty(W.unpack(bad)));assert.ok(W.empty(W.unpack('x')));assert.ok(W.empty(W.unpack({houses:5,parts:{}})))
all.drafts.set('b3',{houses:{5:{plan:{}}},items:[]});assert.throws(()=>W.pack(all,'b3'),/№6/)
console.log('World houses OK')
