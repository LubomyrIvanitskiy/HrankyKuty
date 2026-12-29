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
 assert.ok(c.peak>8&&c.s>127&&c.s<148&&c.air>0&&c.shake>0)
 assert.ok(Math.abs(c.s-ride(24).s)<.01)
})
test('a single runner hitting the snow bank can roll the sled',()=>{
 const c=ride(60,.25)
 assert.equal(c.done,'Перекинулися')
 assert.equal(Math.abs(c.bank),Math.PI/2)
 assert.ok(c.slide>.42&&!c.v&&!c.side&&!c.spin)
 assert.ok(c.air>.15)
})
test('braking stops the sled near the start',()=>{
 const c=ride(60,0,true)
 assert.equal(c.done,'Зупинка')
 assert.ok(c.s<2)
})

import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../docs/map/map.js',import.meta.url),'utf8')
test('late building refresh preserves walking and riding, changing year still exits',()=>{
 const code=source.slice(source.indexOf('function applyBuildingYear('),source.indexOf('function rebuildVersionStops('))
 const scene={
  versions:{scene:()=>new Map()},earlierView:()=>null,datedHouses:new Map(),
  displayYear:0,strolling:true,walk:null,streetWalls:{},modernVersions:new Map(),
  leaveStreet(){scene.strolling=false},localOffset:null,footWalls:()=>['updated'],
  syncToday(){},invalidateHistory(){}
 }
 runInNewContext(code,scene)
 scene.applyBuildingYear(0,0,true)
 assert.equal(scene.strolling,true)
 assert.deepEqual(scene.streetWalls.walls,['updated'])
 scene.applyBuildingYear(1995,1995)
 assert.equal(scene.strolling,false)
})

test('paired kicks accelerate on snow and braking wins',()=>{
 const free=run.spawn(),pushed=run.spawn(),braked=run.spawn(),feet=new Set()
 for(let i=0;i<90;i++){
  run.advance(free,1/60)
  run.advance(pushed,1/60,{push:true})
  run.advance(braked,1/60,{push:true,brake:true})
  pushed.kicks.forEach((phase,i)=>{if(phase)feet.add(i)})
 }
 assert.equal(feet.size,2)
 assert.ok(pushed.v>free.v+1)
 assert.equal(braked.done,'Зупинка')
 const flying=run.spawn()
 flying.y+=2;flying.air=.1
 run.advance(flying,.1,{push:true})
 assert.equal(flying.kick,0)
})
test('turns lower the inside foot and braking lowers both',()=>{
 for(const steer of [-1,1]){
  const c=run.spawn()
  for(let i=0;i<30;i++)run.advance(c,1/60,{steer})
  const inside=SchoolSled.leg(c,steer).ankle
  assert.ok(inside[0]*steer>.46&&inside[1]<.1)
  assert.ok(SchoolSled.leg(c,-steer).ankle[1]>.2)
  for(let i=0;i<18;i++)run.advance(c,1/60,{brake:true})
  for(const side of [-1,1])assert.ok(SchoolSled.leg(c,side).ankle[1]<.1)
 }
})
test('speed and steering duration distinguish a correction, a skid and a spin',()=>{
 function turn(v,duration,steer=1,hz=60){
  const c=run.spawn();c.v=v
  let slip=0
  for(let i=0;i<3.5*hz;i++){
   run.advance(c,1/hz,{steer:i/hz<duration?steer:0})
   slip=Math.max(slip,Math.abs(c.slip))
  }
  return {...c,slip}
 }
 assert.ok(Math.abs(turn(3,1.6).yaw)<.1)
 const skid=turn(9,.65)
 assert.ok(skid.slip>4&&Math.abs(skid.yaw)<.1)
 assert.ok(turn(9,.22).slip<skid.slip)
 for(const k of [-1,1])for(const hz of [30,60,120]){
  const back=turn(9,1.6,k,hz)
  assert.ok(k*back.yaw>3&&Math.cos(back.yaw)<-.9&&back.v>2&&!back.done)
 }
})
test('independent kicks steer in opposite directions and paired kicks accelerate straight',()=>{
 const flat=SchoolSled.course(()=>280)
 function launch(left,right,n,speed=2.65){
  const c=flat.spawn();c.v=speed
  for(let i=0;i<24;i++)flat.advance(c,1/60,{leftFoot:left&&i<n,rightFoot:right&&i<n})
  return c
 }
 const left=launch(true,false,22),right=launch(false,true,22),both=launch(true,true,22)
 assert.ok(left.yaw>.05&&right.yaw<-.05)
 assert.ok(Math.abs(both.yaw)<.01&&both.v>left.v)
 assert.ok(launch(true,false,2).yaw<left.yaw)
 assert.ok(launch(true,false,22,6).yaw<left.yaw)
})
