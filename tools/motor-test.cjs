const assert=require("node:assert/strict")
require('../docs/map/physics.js')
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

// A smooth crest at two entry speeds. The airborne driver cannot steer,
// brake or accelerate the centre of mass before touching down.
const crest=(x,z)=>3*Math.exp(-(((z-28)/9)**2))
function cross(h,speed){
 const m=drive([],h),c=m.car
 c.vz=speed
 let air=0,clearance=0,up=1
 for(let i=0;i<600;i++){
  const flying=c.airTime>.12,vy=c.vy,vz=c.vz
  m.advance(1/120,flying&&c.airTime<.28?{stop:true,right:true}:{})
  if(flying&&c.airTime>0){
   assert(Math.abs(c.vy-vy+9.81/120)<1e-8)
   assert.equal(c.vz,vz)
  }
  air=Math.max(air,c.airTime)
  clearance=Math.max(clearance,c.y-m.ground(c.x,c.z))
  up=Math.min(up,c.U[1])
  for(const axis of [c.R,c.U,c.F])assert(Math.abs(Math.hypot(...axis)-1)<1e-8)
 }
 return {m,c,air,clearance,up}
}
assert.equal(cross(crest,15).air,0)
const jump=cross(crest,22)
assert(jump.air>.4&&jump.clearance>.5)
assert(jump.c.contacts===4&&jump.c.U[1]>.99&&Math.abs(jump.c.vy)<.05)
// Place the ramp under the right wheels of the new lane (centre x = 1.5).
const ramp=(x,z)=>Math.max(0,Math.min(1,x-1))*Math.max(0,Math.min(z-14,20-z))
assert(cross((x,z)=>.4*ramp(x,z),24).up<-.85)
const bank=(x,z)=>.6*ramp(x,z)
const flip=cross(bank,24)
assert(flip.up<-.85&&flip.c.overturned)
assert(flip.m.spawn(flip.c.x,flip.c.z,flip.c.a))
assert(!flip.c.overturned&&flip.c.U[1]>.99&&flip.c.airTime===0)
assert.equal(flip.c.rollRate,0)
assert.equal(flip.c.pitchRate,0)
const flat=drive()
flat.run(240,{gas:true})
flat.run(120,{gas:true,right:true})
assert(flat.car.U[1]>.95)
console.log('crest, ballistic flight, landing, rollover, recovery and flat turn OK')

// Collision envelope: a wall just outside the side panel clears the car.
const wall=drive([[[.825,5],[2,5],[2,15],[.825,15]]])
assert(!wall.hit(-.001,10,0))
assert(wall.hit(.001,10,0))
for(const width of [2.6,3,4.6,6]){
 const m=VillageMotor.create({roads:[[width,[[0,-200],[0,400]]]],footprints:[],terrain:()=>0,roadHeight:()=>0})
 assert(m.spawn(0,0,0))
 const x=m.car.x
 assert(x>0&&x+.825<=width/2-(width>=4.6?.325:.35)+1e-8)
 assert(m.spawn(0,0,Math.PI))
 assert(Math.abs(m.car.x+x)<1e-8)
 if(width>=4.6)assert(x-m.car.x>1.65)
}
for(const slope of [.1,.15])for(let v=10;v<=30;v+=2)for(const right of [true,false]){
 const h=x=>slope*x
 const m=VillageMotor.create({roads:[[4.6,[[0,-200],[0,400]]]],footprints:[],terrain:h,roadHeight:h})
 assert(m.spawn(0,0,0))
 m.car.vz=v
 for(let i=0;i<360;i++){
  m.advance(1/120,{gas:true,right,left:!right})
  assert(m.car.U[1]>.9)
 }
}
console.log('body width, right-hand lanes and 44 cross-slope turns OK')
{
 const m=drive(),c=m.car
 m.run(50,{gas:true})
 assert(m.place(23.125,-15.5,1.23))
 assert.deepEqual([c.x,c.z,c.a,c.speed,c.vx,c.vz],[23.125,-15.5,1.23,0,0,0])
 const parked=JSON.stringify(c)
 assert(!m.place(0,0,2,()=>true))
 assert.equal(JSON.stringify(c),parked)
 assert(m.place(0,0,-.65,(x,z)=>Math.hypot(x,z)<.6))
 assert.equal(c.a,-.65)
 assert(Math.hypot(c.x,c.z)<=6&&Math.hypot(c.x,c.z)>=.6)
}
