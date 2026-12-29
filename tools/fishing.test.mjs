import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {runInNewContext} from 'node:vm'
import '../docs/map/fishing.js'
const {banks,target,cast,advance}=ShoreFishing
const source=readFileSync(new URL('../docs/map/map.js',import.meta.url),'utf8')
const [file,offset,size]=JSON.parse(source.match(/const resources=(.*)/)[1])['cultivation.json']
const bundle=inflateSync(readFileSync(new URL('../docs/map/'+file,import.meta.url)))
const water=JSON.parse(bundle.subarray(offset,offset+size))[1]
const mochylo=JSON.parse(source.match(/const mochylo=(.*),mochyloLevel/)[1])
const inside=runInNewContext('('+source.match(/function withinRing[^]*?\n}/)[0]+')')
test('casts from dry banks into each of nine actual water polygons',()=>{
 const list=banks(water,mochylo,300.34)
 assert.equal(list.length,9)
 for(const lake of list){
  const fit=lake.p.some(([x,z])=>{
   const shot=target([lake],x-2,z,0,inside)
   return shot&&inside(lake.p,shot.x+shot.d*Math.sin(shot.a),shot.z+shot.d*Math.cos(shot.a))
  })
  assert.ok(fit,lake.name)
 }
 assert.equal(target(list,-144,-152,0,inside),null)
})
test('waiting, a missed bite, a line break and a controlled catch',()=>{
 const c=cast(()=>.5)
 for(let i=0;i<75;i++)advance(c,.1,false)
 assert.equal(c.phase,'bite')
 const fight={...c,phase:'fight',time:0},snap={...fight}
 for(let i=0;i<150;i++){
  advance(c,.1,false);advance(snap,.1,true);advance(fight,.1,fight.tension<.66)
 }
 assert.equal(c.phase,'miss');assert.equal(snap.phase,'lost');assert.equal(fight.phase,'caught')
})
import '../docs/map/tackle.js'
test('the rod, bobber and catch draw at every stage of a cast',()=>{
 const spot={x:0,z:0,a:.3,y:280,eye:282,d:8}
 for(const phase of ['cast','wait','bite','fight','miss','lost','caught']){
  const vertices=ShoreFishing.geometry(spot,{...cast(),phase,time:.4},1)
  assert.ok(vertices.length>0&&vertices.length%21===0&&vertices.every(Number.isFinite))
 }
})
