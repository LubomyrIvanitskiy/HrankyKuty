import assert from 'node:assert/strict'
import '../docs/map/yard-forms.js'
import '../docs/map/period-land.js'
import '../docs/map/physics.js'
import '../docs/map/motor.js'
const {kinds,order,build,lift}=YardForms,ground=()=>100
assert.deepEqual([...order].sort(),Object.keys(kinds).sort())
for(const species of order)for(const leafless of [false,true]){
 const k=kinds[species],o={...k,species,at:[10,-5],turn:k.turn===undefined?undefined:30}
 const v=build([],o,{ground,timber:PeriodLand.timber,seed:.3,leafless})
 assert.ok(v.length>0&&v.length%21===0&&v.every(Number.isFinite),species)
 let top=0,out=0
 for(let i=0;i<v.length;i+=7){
  const r=v[i+6]<-10?-10-v[i+6]:0
  if(r&&leafless)assert.fail(species+' has leaves in winter')
  top=Math.max(top,v[i+1]+r-100);out=Math.max(out,Math.hypot(v[i]-10,v[i+2]+5))
 }
 assert.ok(top<k.height*1.3+.15,species+' top '+top)
 assert.ok(out<k.width/2+2.2,species+' width '+out)
 console.log(species,leafless?'winter':'summer','tri',v.length/21,'top',top.toFixed(2))
}
const ramp={...kinds.ramp,species:'ramp',at:[0,40],turn:0}
assert.ok(Math.abs(lift(ramp,0,40+ramp.width/2)-ramp.height)<1e-6)
assert.equal(lift(ramp,0,30),0);assert.equal(lift(ramp,3,41),0)
assert.ok(Math.abs(lift({...ramp,turn:90,at:[0,0]},ramp.width/2,0)-ramp.height)<1e-6,'turned east')
// The car really jumps, and a wheel that misses the ramp tips it.
function run(x,h,extra={}){
 const o={...ramp,...extra,height:h},up=(a,b)=>lift(o,a,b)
 const m=VillageMotor.create({roads:[[8,[[0,-200],[0,400]]]],footprints:[],terrain:up,roadHeight:up})
 assert.ok(m.spawn(0,0,0));m.car.x=x
 let air=0,roll=0,over=false
 for(let i=0;i<420;i++){const c=m.advance(1/60,{gas:c0(m)<60,stop:false,left:false,right:false,hand:false},1)||m.car
  air=Math.max(air,m.car.airTime);roll=Math.max(roll,Math.abs(m.car.roll||0));over||=m.car.overturned
  assert.ok(Number.isFinite(m.car.y??0)&&Number.isFinite(m.car.z))}
 return {x,h,air:+air.toFixed(2),roll:+roll.toFixed(2),over}
}
const c0=m=>m.car.z
const flat=run(0,.0001),jump=run(0,1),big=run(0,2),edge=run(1.7,1.6),edge2=run(1.7,2.5)
console.log(flat,jump,big,edge,edge2)
assert.ok(flat.air<.05&&jump.air>.3&&big.air>jump.air)
assert.ok(edge.over||edge2.over,'one wheel up overturns the car')
console.log('Yard forms OK')
