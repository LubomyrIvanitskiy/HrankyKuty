// The graph of the rivers: water adds up, a second look counts nothing, a dam is felt only as far as it reaches.
import assert from 'node:assert/strict'
import fs from 'node:fs'
(0,eval)(fs.readFileSync(new URL('../docs/map/rivers.js',import.meta.url),'utf8'))
const V=globalThis.VillageRivers,line=(a,b,n=40)=>Array.from({length:n+1},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/n))
const net=V.make([{id:'main',width:2.4,flow:.8,line:line([0,0,110],[0,3000,100])},{id:'side',width:1.2,flow:.2,line:line([900,1510,125],[6,1500,105.05])}])
const [main,side]=net.streams,n=net.reaches.length
net.settle();assert.equal(net.counted,n);assert.equal(side.into.s,main)
const end=main.reaches.at(-1);assert.ok(Math.abs(end.flow-.8)<1e-6,'all the water comes to the end '+end.flow)
const before=main.reaches.find(r=>r.to>1400),after=main.reaches.find(r=>r.from>1530);assert.ok(after.flow-before.flow>.19,'the tributary is added')
for(const r of net.reaches){assert.ok(r.speed>.1&&r.speed<2.5,'speed '+r.speed);assert.ok(Math.abs(r.lift)<.02,'an ordinary day is as drawn '+r.lift)}
net.settle();assert.equal(net.counted,0,'nothing has changed, nothing is counted')
// A dam: the level goes up the river until it is not felt, below it nothing is another one.
const was=net.reaches.map(r=>r.level)
const wide=(x,z)=>Math.abs(z-2000)<9&&Math.abs(x)<5?1.5:0
net.settle({land:wide})
const changed=net.reaches.filter((r,i)=>Math.abs(r.level-was[i])>.002)
assert.ok(changed.length>5&&changed.length<25,'felt by '+changed.length)
assert.ok(changed.every(r=>r.s===main&&r.from<2030&&r.from>1300),'only above the dam')
assert.ok(net.counted<n*.75,'counted '+net.counted+' of '+n)
net.settle();net.reaches.forEach((r,i)=>assert.ok(Math.abs(r.level-was[i])<.0011,'without the dam all is as it was'))
// A dry summer: less water, lower and slower.
net.settle({share:.4});assert.equal(net.counted,n);for(const r of net.reaches)assert.ok(Math.abs(r.flow-.4*r.normal)<1e-6,'everywhere less');assert.ok(end.flow<.33&&end.lift<-.05&&end.speed>0)
net.settle();
// A spring marked on the tributary: only what lies below it is counted.
const spring=net.near([450,1500],60);assert.equal(spring.s,side)
net.settle({extra:new Map([[spring.id,.05]])})
assert.ok(Math.abs(end.flow-.85)<1e-6&&Math.abs(side.reaches[0].flow-side.reaches[0].normal)<1e-9);assert.ok(net.counted<n*.75,'counted '+net.counted)
// Known springs: 20 litres and as much again from the banks, the width of the bed tells nothing.
{const n=VillageRivers.make([{id:'a',width:2,flow:.5,line:[[0,0,10],[600,0,7]]}],[{at:[300,20],flow:15},{at:[2000,0],flow:5,into:'a'},{at:[2000,0],flow:99}]),e=n.reaches.at(-1)
 assert.ok(Math.abs(e.normal-.04)<1e-9,String(e.normal));n.settle({share:0,extra:new Map([[n.reachOf({at:[300,20]},150).id,.015]])});assert.ok(Math.abs(e.flow-.015)<1e-9&&n.reaches[0].flow===0)}
console.log('rivers ok')
