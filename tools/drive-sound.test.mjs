import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
import '../docs/map/motor.js'
import '../docs/map/drive-sound.js'
function run(kind,rate=60){
 const terrain=()=>0,field=kind==='field'
 const m=VillageMotor.create({roads:field?[]:[[6,[[0,-900],[0,900]]]],metadata:[['asphalt']],
  footprints:kind==='wall'?[[[-6,8],[6,8],[6,12],[-6,12]]]:[],terrain,roadHeight:terrain,soil:()=>1})
 assert.ok(m.place(0,0,0))
 const c=m.car,update=DriveSound.model(),events={hit:0,land:0,creak:0,knock:0}
 if(kind==='fall')c.y+=2
 if(kind==='wall')c.vz=9
 for(let i=0;i<rate*6;i++){
  if(field||kind==='road')c.vz=6
  m.advance(1/rate,{accel:0})
  const mix=update(c,1/rate,false)
  assert.ok(mix.road<mix.motor)
  for(const k of Object.keys(events))if(mix[k]>0)events[k]++
 }
 return events
}
test('quiet pavement and intermittent suspension sounds across frame rates',()=>{
 for(const hz of [30,60,120]){
  assert.deepEqual(run('road',hz),{hit:0,land:0,creak:0,knock:0})
  const f=run('field',hz)
  assert.ok(f.knock>0&&f.knock<45&&f.creak>0&&f.creak<10&&!f.hit&&!f.land,JSON.stringify(f))
 }
})
test('one impact per wall strike or hard landing',()=>{
 assert.equal(run('wall').hit,1)
 assert.equal(run('fall').land,1)
})
