import assert from 'node:assert/strict'
import {createTeam,wagonMesh} from '../docs/map/wagon.js'
import '../docs/map/motor.js'

const roads=[[4,[[0,-200],[0,200]]]]
function team(grade=0,wet=()=>false,footprints=[],sound){
 const terrain=(x,z)=>grade*z
 const {contact}=VillageMotor.create({roads,footprints,terrain,roadHeight:terrain})
 const m=createTeam({terrain,contact,roads,wet,sound})
 assert(m.place(0,0,0))
 return m
}
function run(m,gait,command,n=420){
 m.car.gait=gait
 for(let i=0;i<n;i++)m.advance(1/60,command)
 return m.car.speed
}
const gas={gas:true},flat=[0,1,2].map(g=>run(team(),g,gas))
assert(flat[2]>flat[1]&&flat[1]>flat[0])
assert(run(team(.12),1,gas)<flat[1]&&run(team(-.12),1,gas)>flat[1])
const stop=team(0,(_,z)=>z>15)
assert.equal(run(stop,2,gas),0)
assert(stop.car.z<11&&stop.car.blocked)
assert(run(stop,0,{stop:true},60)<0)
const wall=team(0,()=>false,[[[-4,11],[4,11],[4,15],[-4,15]]])
assert.equal(run(wall,1,gas),0)
assert(wall.car.z<7)
const beats=new Set()
const m=team(0,undefined,[],kind=>beats.add(kind))
run(m,1,{gas:true,right:true},156)
assert(m.car.a>0&&m.car.x>0)
assert(beats.has('hoof')&&beats.has('wood'))
assert.equal(run(m,1,{hand:true},90),0)
assert(m.canPlace(-456.188,-471.105,.282))
assert.notEqual(m.car.x,-456.188)
assert(m.place(-456.188,-471.105,.282,()=>false))
assert.deepEqual([m.car.x,m.car.z,m.car.a],[-456.188,-471.105,.282])
assert(!m.place(5000,5000,0))
assert.equal(m.car.x,-456.188)
assert(m.spawn(7,8,0))
assert.equal(m.car.x,0)
const build=wagonMesh(),mesh=build(m.car,true),initial=mesh.indices.slice(0,mesh.size)
for(const gait of [0,1,2]){
 run(m,gait,gas,48)
 for(const chase of [false,true]){
  const {data,count,indices,size}=build(m.car,chase)
  assert(data.subarray(0,count*9).every(Number.isFinite))
  assert.deepEqual(indices.subarray(0,size),initial.subarray(0,size))
  assert(indices.subarray(0,size).every(i=>i<count))
 }
}
console.log('Wagon motion, slopes, obstacles, sound events, placement and both camera meshes OK')
