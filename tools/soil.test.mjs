import assert from 'node:assert/strict'
import '../docs/map/soil.js'
const {make,open,valid,lift,stamp,pack}=VillageSoil
const s=make([100.4,-50.2]),base=(x,z)=>300+x*.1,ground=(x,z)=>base(x,z)+lift(s,x,z)
assert.equal(pack(s),null)
for(let i=0;i<=30;i++)assert.ok(stamp(s,'dig',100+i,-50,6,.4,ground))
assert.ok(lift(s,115,-50)<-2&&lift(s,115,-43)===0,'a trench with an edge')
assert.ok(Math.abs(lift(s,115,-50)-lift(s,116,-50))<.05,'even bottom')
stamp(s,'heap',60,-90,5,2,ground)
assert.ok(Math.abs(lift(s,60,-90)-2)<.02&&lift(s,115,-50)<-2,'growing keeps the old shape')
for(let i=0;i<60;i++)stamp(s,'level',115,-50,8,.3,ground,base(115,-50))
assert.ok(Math.abs(ground(117,-50)-base(115,-50))<.02&&Math.abs(ground(113,-51)-base(115,-50))<.02,'level')
const p=pack(s),q=JSON.parse(JSON.stringify(p))
assert.ok(valid(q)&&q.cells.every(Number.isInteger))
for(let x=50;x<140;x+=1.7)for(let z=-100;z<-40;z+=1.3)assert.ok(Math.abs(lift(q,x,z)-lift(s,x,z))<.011)
const o=open(q);stamp(o,'dig',60,-90,3,1,ground);assert.notEqual(lift(o,60,-90),lift(q,60,-90))
assert.equal(stamp(s,'dig',900,-50,6,1,ground),false,'too far away')
assert.ok(lift(s,900,0)===0)
console.log('Soil OK',p.size,p.cells.length)
