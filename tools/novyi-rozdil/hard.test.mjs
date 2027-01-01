// Walls, steps and porches of the town as they are felt under the feet, and the years of the town.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hardSteps,wallIn,floorIn} from '../../docs/map/novyi-rozdil/hard.js'
const a=[],spans=[]
const tri=(...p)=>{for(const q of p)a.push(...q,0,0,0,0)}
const quad=(p,q,r,s)=>{tri(p,q,r);tri(p,r,s)}
const row=(kind,draw,id)=>{const from=a.length;draw();spans.push([from,a.length,[kind,'',0,0,[[0,0]],id]])}
// A fence along z=0, a porch of two steps behind it, and a tree that is no obstacle.
row('prop',()=>quad([0,100,0],[4,100,0],[4,101.6,0],[0,101.6,0]))
row('b',()=>{
 quad([0,100,5],[4,100,5],[4,100.2,5],[0,100.2,5]);quad([0,100.2,5],[4,100.2,5],[4,100.2,6],[0,100.2,6])
 quad([0,100.2,6],[4,100.2,6],[4,100.4,6],[0,100.4,6]);quad([0,100.4,6],[4,100.4,6],[4,100.4,8],[0,100.4,8])
})
row('avenue',()=>quad([10,100,0],[14,100,0],[14,103,0],[10,103,0]))
const it=hardSteps(a,spans,()=>100);let r
while(!(r=it.next()).done);
const o=r.value
const near=wallIn(o,2,.2,.28,100.47,101.65)
assert.ok(near&&Math.abs(near[0]-.2)<1e-9&&near[2]===1,'the fence stops a body and pushes it back')
assert.equal(wallIn(o,2,.4,.28,100.47,101.65),null)
assert.equal(wallIn(o,2,5,.28,100.47,101.65),null,'a step is not a wall')
assert.equal(wallIn(o,12,0,.28,100.47,101.65),null,'a tree lets through')
assert.ok(wallIn(o,2,.2,.28,100.1,101,.45));assert.equal(wallIn(o,2,5,.28,100.1,101,.45),null,'a car drives over a kerb')
assert.ok(Math.abs(floorIn(o,2,5.5,100.47)-100.2)<1e-9)
assert.ok(Math.abs(floorIn(o,2,7,100.67)-100.4)<1e-9)
assert.equal(floorIn(o,2,7,100.3),null,'a porch overhead does not lift')
assert.equal(floorIn(o,2,3,101),null)
// Wheels ask what a floor is made of: asphalt and slabs are hard, grass and bare earth are not.
const b=[],paint=(x,c,tag)=>{for(const q of [[x,100,0],[x+3,100,0],[x+3,100,3],[x,100,0],[x+3,100,3],[x,100,3]])b.push(...q,...c,tag)}
paint(0,[.42,.42,.41],.51);paint(4,[.5,.5,.48],1);paint(8,[.4,.42,.28],2.25);paint(12,[.3,.42,.2],1)
const run=hardSteps(b,[[0,b.length,['prop','',0,0,[[0,0]]]]],()=>100);let t;while(!(t=run.next()).done);
assert.deepEqual([1,5,9,13].map(x=>{const f={};floorIn(t.value,x,1,101,f);return f.laid}),[true,true,false,false])
globalThis.window??=globalThis
const code=readFileSync(new URL('../../docs/map/world.js',import.meta.url),'utf8')
const data=JSON.parse(readFileSync(new URL('../../docs/map/history/world.json',import.meta.url)))
const town=data.objects.find(o=>o.id==='rozdil'),set=data.sets.find(s=>s.id==='houses.rozdil')
assert.equal(town.life[0].from,2009);assert.equal(town.life[0].src,'film');assert.ok(data.sources.film)
assert.equal(set.parent,'rozdil')
assert.equal(new Set(set.rows.map(r=>r[0])).size,set.rows.length);assert.equal(new Set(set.rows.map(r=>r[3])).size,set.rows.length)
console.log('PASS walls, steps and '+set.rows.length+' buildings')
