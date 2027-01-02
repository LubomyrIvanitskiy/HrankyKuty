// The car covers the same way in equal time, whatever the rate of the screen, and nothing is left for the next frame.
import assert from 'node:assert/strict'
globalThis.window=globalThis
import '../docs/map/physics.js'
await import('../docs/map/motor.js')
import {createBike} from '../docs/map/bike.js'
import {near} from '../docs/map/novyi-rozdil/sections.js?v=sv26'
import {mesh,meshSteps} from '../docs/map/novyi-rozdil/mesh.js'
import '../docs/map/novyi-rozdil/filmed.js?v=sv26'
const flat={roads:[],footprints:[],terrain:()=>0,roadHeight:()=>0,paved:()=>true}
let seed=5
const random=()=>(seed=seed*16807%2147483647)/2147483647
for(const hz of [30,60,90,120,144]){
 const m=VillageMotor.create(flat);m.place(0,-1400,0)
 const b=createBike({terrain:()=>0,contact:()=>{},roads:[],water:()=>null,soft:()=>0,rough:()=>0,grip:()=>1});b.place(0,0,0)
 for(let i=0;i<hz*6;i++){m.advance(1/hz,{gas:true});b.advance(1/hz,{gas:true})}
 for(const [name,o] of [['car',m],['bike',b]])for(let i=0;i<200;i++){
  const dt=1/hz+(random()-.5)*.002,z=o.car.z;o.advance(dt,{gas:true})
  const k=(o.car.z-z)/dt/o.car.speed
  assert(k>.93&&k<1.07,name+' '+hz+' Hz '+k)
 }
}
{const m=VillageMotor.create(flat);m.place(0,-1400,0);for(let i=0;i<1200;i++)m.advance(1/60,{gas:true});assert(m.car.speed*3.6>125&&m.car.speed*3.6<150)}
assert.equal(near(5000,5000,170),false)
// In steps the same mesh comes out as at once.
const rows=[['forest','',0,0,[[0,0],[0,90],[90,90],[90,0]]],['r','minor',0,0,[[0,-20],[90,-20]]],['b','',9,0,[[0,-60],[0,-40],[30,-40],[30,-60]]]]
const it=meshSteps(rows,()=>300,false);let r,n=0;while(!(r=it.next()).done)n++
assert(n>5);assert.deepEqual(r.value,mesh(rows,()=>300,false))
console.log('Even motion at 30–144 Hz, top speed, mesh in steps OK')
