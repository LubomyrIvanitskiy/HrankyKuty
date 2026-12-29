// node tools/worlds.test.mjs : name and key, private contents, what strangers may bring in.
import assert from 'node:assert/strict'
import {newKey,spaced,digits,secrets,pack,unpack,clean} from '../docs/map/worlds.js'
const key=newKey()
assert.match(key,/^\d{16}$/);assert.equal(digits(spaced(key)),key)
const a=await secrets('Світ  Любчика ',key),b=await secrets('світ любчика',spaced(key)),c=await secrets('світ любчика',newKey())
assert.equal(a.id,b.id);assert.equal(a.lock,b.lock);assert.notEqual(a.id,c.id);assert.notEqual(a.lock,c.lock)
const life=[{from:-9000,to:null,v:true,src:'local'}]
const hay={id:'tree.own.1',type:'thing',parent:'woods',species:'hay',at:[1,2],height:3,width:3,life}
const hidden=await pack('Мій',[{...hay,branch:'me'}],a.box)
assert.deepEqual(await unpack(hidden,b.box),{name:'Мій',records:[hay]})
await assert.rejects(unpack(hidden,c.box));await assert.rejects(unpack(hidden))
assert.deepEqual((await unpack(await pack('Мій',[hay]))).records,[hay])
const bad=[{...hay,species:'<img src=x>'},{...hay,at:[1,1e300]},{...hay,life:[{from:1,x:'a'}]},{at:[1,2]},null]
assert.deepEqual(clean(bad),[])
assert.deepEqual(clean([{...hay,onclick:'a'}]),[hay])
console.log('Worlds OK')
