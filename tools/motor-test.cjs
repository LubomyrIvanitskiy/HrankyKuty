const assert=require("node:assert/strict")
require('../docs/map/motor.js')
function drive(walls=[],hill=()=>0){
 const m=VillageMotor.create({roads:[[6,[[0,-200],[0,400]]]],footprints:walls,terrain:hill,roadHeight:hill})
 assert(m.spawn(0,0,0))
 return Object.assign(m,{run(n,input,weather=1){
  for(let i=0;i<n;i++)m.advance(1/60,{gas:false,stop:false,left:false,right:false,hand:false,...input},weather)
  return m.car
 }})
}
const a=drive(),b=drive(),ice=drive(),hill=drive([],(_,z)=>z*.15)
const speed=a.run(240,{gas:true}).speed
assert(speed>16)
assert(hill.run(240,{gas:true}).speed<speed)
assert(ice.run(240,{gas:true},.47).speed<speed)
assert(a.run(220,{stop:true}).speed<0)
b.run(240,{gas:true})
const drift=b.run(28,{right:true,hand:true})
assert(drift.a>.3&&Math.abs(drift.vx*Math.cos(drift.a)-drift.vz*Math.sin(drift.a))>3)
const w=drive([[[-5,20],[5,20],[5,23],[-5,23]]])
assert(w.run(400,{gas:true}).z<=17.73)
assert(w.run(90,{stop:true}).z<16)
console.log('acceleration, hill, ice, reverse, drift and wall OK')
