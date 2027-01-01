// The reset button puts a car on the nearest lane, also on a street that only the town layer knows.
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
import '../docs/map/motor.js'
const roads=[[6,[[0,0],[100,0]]]],street={x:900,z:0,dx:100,dz:0,l2:10000,r:3}
const make=streets=>VillageMotor.create({roads,metadata:null,footprints:[],terrain:()=>0,roadHeight:()=>0,streets})
const near=make((x,z)=>Math.hypot(x-950,z)<250?[street]:[]),far=make()
assert.ok(near.spawn(950,20,0));assert.ok(Math.hypot(near.car.x-950,near.car.z)<3.5)
assert.ok(far.spawn(950,20,0));assert.ok(far.car.x<101)
assert.ok(near.spawn(50,10,0));assert.ok(Math.abs(near.car.x-50)<1)
console.log('PASS reset')
