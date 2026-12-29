import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/sled.js'
const run=SchoolSled.course((x,z)=>280-.095*(.64*(x+144)+.77*(z+152)))
function ride(hz,steer=0,brake=false){
 const c=run.spawn()
 let air=0,shake=0
 for(let i=0;i<40*hz&&!c.done;i++){
  run.advance(c,1/hz,{steer:c.s>36?steer:0,brake})
  air=Math.max(air,c.air);shake=Math.max(shake,c.shake)
 }
 return {...c,air,shake}
}
test('centre line accelerates, bounces and stops before the junction',()=>{
 const c=ride(60)
 assert.equal(c.done,'Фініш')
 assert.ok(c.peak>8&&c.s>94&&c.s<107&&c.air>0&&c.shake>0)
 assert.ok(Math.abs(c.s-ride(24).s)<.01)
})
test('a single runner hitting the snow bank can roll the sled',()=>{
 const c=ride(60,.25)
 assert.equal(c.done,'Перекинулися')
 assert.equal(Math.abs(c.bank),Math.PI)
 assert.ok(c.air>.15)
})
test('braking stops the sled near the start',()=>{
 const c=ride(60,0,true)
 assert.equal(c.done,'Зупинка')
 assert.ok(c.s<2)
})
