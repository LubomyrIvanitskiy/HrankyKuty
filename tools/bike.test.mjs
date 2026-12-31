import test from 'node:test'
import assert from 'node:assert/strict'
import {createBike,limbs,radius} from '../docs/map/bike.js'
const make=(grade=0,more={})=>{const b=createBike({terrain:(x,z)=>grade*z,contact:()=>null,...more});assert(b.place(0,0,0));return b}
const run=(b,s,input={})=>{for(let i=0;i<s*60;i++)b.advance(1/60,input);return b.car.speed}
const gas={gas:true}
test('cruises at a village pace, slower in a garden',()=>{
 const v=run(make(),60,gas)*3.6,soft=run(make(0,{soft:()=>1}),60,gas)*3.6
 assert(v>17&&v<30,v);assert(soft<v*.75&&soft>3,soft)
})
test('rolls down by itself, pedals stand still; a steep climb is walked',()=>{
 const b=make(-.06);run(b,2,gas);const crank=b.car.crank,v=run(b,10)
 assert(v>5);assert.equal(b.car.crank,crank)
 const up=make(.25),w=run(up,20,gas);assert(up.car.walking);assert(abs(w-1.1)<.1,w)
})
const {abs}=Math
test('back-pedalling stops, then it is walked back; stands on a slope',()=>{
 const b=make();run(b,20,gas);const z=b.car.z;run(b,4,{hand:true})
 assert.equal(b.car.speed,0);assert(b.car.z-z<8)
 assert(run(b,2,{stop:true})<0)
 const s=make(.1);assert.equal(run(s,3),0)
})
test('right turns right and leans right, bounded at speed',()=>{
 const b=make();run(b,20,gas);run(b,1,{gas:true,right:true})
 assert(b.car.a>0&&b.car.x>0);assert(b.car.U[0]*cos(b.car.a)-b.car.U[2]*sin(b.car.a)>0);assert(abs(b.car.lean)<.61)
 for(const v of [b.car.R,b.car.U,b.car.F])assert(abs(Math.hypot(...v)-1)<1e-9)
})
const {cos,sin}=Math
test('water and walls stop it, wheels follow the way',()=>{
 const b=make(0,{wet:(x,z)=>z>20});run(b,20,gas);assert(b.car.blocked&&b.car.z<20)
 assert(abs(b.car.spin*radius-b.car.travel)<1e-6)
 assert(!createBike({terrain:()=>0,contact:()=>[1,0]}).place(0,0,0))
})
test('the same ride at 20 and 120 frames a second',()=>{
 const a=make(),b=make();for(let i=0;i<200;i++)a.advance(.05,gas);for(let i=0;i<1200;i++)b.advance(1/120,gas)
 assert(abs(a.car.z-b.car.z)<.3)
})
test('feet stay on the pedals and hands on the bars',()=>{
 const b=make();run(b,6.3,{gas:true,left:true});const {pedal,grip}=limbs(b.car)
 for(const k of [-1,1]){const [x,y,z]=pedal(k);assert(x*k>0);assert(abs(Math.hypot(y-.355,z+.096)-.181)<1e-9)}
 assert(grip(-1)[2]<grip(1)[2]) // to the left: the left grip comes back
})
test('at a wall it can be turned round and ridden away',()=>{
 const b=make(0,{contact:(x,z)=>z>12?[0,-1]:null});run(b,12,gas);assert(b.car.blocked)
 run(b,1.8,{gas:true,right:true});const x=b.car.x;run(b,5,gas);assert(b.car.speed>1&&Math.hypot(b.car.x-x)>3,JSON.stringify([b.car.x,b.car.speed]))
})
test('over the top of a steep hill it picks up speed again',()=>{
 const b=createBike({terrain:(x,z)=>.25*Math.min(z,15),contact:()=>null});b.place(0,0,0)
 run(b,8,gas);assert(b.car.walking);run(b,25,gas);assert(!b.car.walking&&b.car.speed>4,b.car.speed)
})
