const assert=require('node:assert/strict')
require('../docs/map/physics.js')
require('../docs/map/motor.js')
require('../docs/map/drive-sound.js')
const motor=VillageMotor.create({roads:[[5,[[0,-400],[0,800]]]],terrain:()=>0,roadHeight:()=>0,footprints:[]})
motor.place(0,0,0)
const update=DriveSound.model(),car=motor.car
function drive(input,frames=1){
 let m
 for(let i=0;i<frames;i++){
  motor.advance(1/60,input)
  m=update(car,1/60,true)
  assert.ok(Object.values(m).every(Number.isFinite))
 }
 return m
}
const idle=drive({})
assert.equal(idle.rpm,850)
assert.equal(idle.road+idle.brake+idle.air,0)
let gears=[],prior=idle
for(let i=0;i<465;i++){
 const m=drive({gas:true})
 if(gears.at(-1)!==m.gear){
  if(gears.length)assert.ok(m.rpm<prior.rpm)
  gears.push(m.gear)
 }
 prior=m
}
assert.deepEqual(gears,[1,2,3,4])
assert.ok(prior.air>0&&prior.road>0&&prior.motor>idle.motor)
const sample=(props={},outside=true)=>update({...car,...props},1/60,outside)
assert.ok(sample({},false).cutoff<prior.cutoff)
assert.ok(sample({track:'dirt'}).road>prior.road)
assert.ok(sample({vx:6}).brake>0)
const airborne=sample({contacts:0,brake:true,vx:6})
assert.equal(airborne.brake+airborne.road,0)
assert.ok(drive({stop:true},5).brake>0)
const parked=drive({hand:true},360)
assert.equal(parked.brake+parked.road,0)
assert.equal(drive({stop:true},90).gear,-1)
drive({hand:true},120)
assert.ok(drive({accel:3},90).load>.5)
assert.ok(drive({accel:-3},2).brake>0)
console.log('Engine load, shifts, cabin, traction, braking, reverse and autopilot OK')
