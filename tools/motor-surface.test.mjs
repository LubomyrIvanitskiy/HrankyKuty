import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
import '../docs/map/motor.js'

function vehicle(kind,heading=0,grade=0){
 const roads=['field','grass'].includes(kind)?[]:[[6,[[0,-900],[0,900]]]]
 const ground=(x,z)=>z*grade
 const m=VillageMotor.create({roads,metadata:[[kind==='dirt'?'dirt':'asphalt']],footprints:[],
  terrain:ground,roadHeight:ground,soil:()=>kind==='field'?1:0})
 assert.ok(m.place(kind==='shoulder'?2.6:0,0,heading))
 return m
}
function run(kind,kmh,heading=0,grade=0){
 const m=vehicle(kind,heading,grade),c=m.car
 let pitch=0,roll=0,bounce=0,air=0,travel=0
 for(let i=0;i<1200;i++){
  if(kmh){
   c.vx=Math.sin(heading)*kmh/3.6
   c.vz=Math.cos(heading)*kmh/3.6
  }
  m.advance(1/120,kmh?{accel:0}:{gas:true})
  assert.ok(Number.isFinite(c.y)&&c.U[1]>.9)
  if(i<240)continue
  pitch+=c.pitchRate**2
  roll+=c.rollRate**2
  bounce+=c.vy**2
  travel+=Math.abs(c.travel[0]-c.travel[2])
  if(!c.contacts)air++
 }
 return {pitch,roll,bounce,travel,air,speed:c.speed}
}
test('smooth pavement, uneven shoulders, grass and furrows',()=>{
 const paved=run('paved',25),shoulder=run('shoulder',25),dirt=run('dirt',25)
 const grass=run('grass',25),field=run('field',25)
 for(const k of ['pitch','roll','bounce']){
  assert.ok(paved[k]<1e-8&&dirt[k]>paved[k]&&grass[k]>dirt[k]&&field[k]>grass[k],k)
 }
 assert.ok(shoulder.travel>1&&shoulder.roll>paved.roll)
 assert.ok(field.bounce>run('field',5).bounce)
 assert.ok(run('field',25,Math.PI/2).air<10)
 assert.deepEqual(field,run('field',25))
})
test('rolling resistance and climbing slow the car down',()=>{
 const speed=(k,g)=>run(k,0,0,g).speed
 assert.ok(speed('paved')>speed('dirt')&&speed('dirt')>speed('grass'))
 assert.ok(speed('grass')>speed('field')&&speed('field')>speed('field',.1))
})
test('the car settles when parked, independent of render rate',()=>{
 const a=vehicle('field'),b=vehicle('field')
 for(const [m,fps] of [[a,30],[b,60]]){
  for(let i=0;i<fps*3;i++)m.advance(1/fps,{gas:true})
  for(let i=0;i<fps*5;i++)m.advance(1/fps,{hold:true})
  const c=m.car
  assert.ok(Math.abs(c.vy)+Math.abs(c.pitchRate)+Math.abs(c.rollRate)<1e-6)
 }
 assert.ok(Math.abs(a.car.z-b.car.z)<1e-6)
})
test('ground-mask sampler reads mapped soil and paths at map coordinates',()=>{
 const pixels=new Uint8Array(2048*2048*4)
 for(let j=850;j<852;j++)for(let i=1024;i<1026;i++){
  pixels[4*(j*2048+i)]=255
  pixels[4*(j*2048+i+2)+3]=255
 }
 const soil=VillageMotor.soilMap(pixels)
 assert.equal(soil(1.5,1.5),1)
 assert.equal(soil(4.5,1.5),-1)
 assert.equal(soil(3,1.5),0)
 assert.equal(soil(-1900,0),0)
})
test('soft ground is quick on the flat, spins the wheels uphill and holds worse in rain and snow',()=>{
 const go=(kind,grade,weather)=>{
  const {car,advance}=vehicle(kind,0,grade)
  let slip=0
  for(let i=0;i<600;i++){advance(1/60,{gas:true},weather);if(i>60)slip=Math.max(slip,car.slip)}
  return {kmh:car.speed*3.6,slip}
 }
 assert.ok(go('field',0).kmh>45&&go('grass',0).kmh>60)
 assert.ok(go('grass',.3).slip>.4&&go('paved',.1).slip<.05)
 const dry=go('grass',.1),rain=go('grass',.1,[.7,.58,.52])
 assert.ok(rain.slip>dry.slip&&rain.kmh<dry.kmh)
})
test('asphalt laid in a garden is a road for the car',()=>{
 const flat=()=>0,m=VillageMotor.create({roads:[],footprints:[],terrain:flat,roadHeight:flat,soil:()=>1,paved:()=>true})
 m.place(0,0,0)
 for(let i=0;i<600;i++)m.advance(1/60,{gas:true})
 assert.ok(m.car.speed*3.6>95&&m.car.track==='paved')
})
