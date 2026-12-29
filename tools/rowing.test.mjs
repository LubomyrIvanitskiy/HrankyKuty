import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/rowing.js'
import '../docs/map/craft.js'
const {spawn,advance}=globalThis.Rowing
function row(keys,limit=()=>true,hz=60){
 const c=spawn(0)
 for(let i=0;i<5*hz;i++)advance(c,1/hz,keys,limit)
 return c
}
test('together, coast, and stop at the shore',()=>{
 const a=spawn(0),b=row([1,1])
 assert.equal(a.a,b.a)
 assert.ok(b.z>a.z+5)
 const limit=row([1,1],(x,z)=>z<a.z+2)
 assert.ok(limit.z<a.z+2&&limit.z>a.z+1.9)
 const v=b.v
 for(let i=0;i<200;i++)advance(b,.05,[],()=>true)
 assert.ok(b.v<v/5)
 assert.ok(Math.abs(row([1,1],undefined,30).z-row([1,1],undefined,90).z)<.1)
})
test('rowing on one side turns away from that oar',()=>{
 assert.ok(row([1]).a>spawn(0).a)
 assert.ok(row([0,1]).a<spawn(0).a)
})
test('Blender meshes have finite triangles and alternative paint',()=>{
 for(const mesh of Object.values(Craft)){
  const a=[],b=[]
  Rowing.emit(a,mesh,(...p)=>p)
  Rowing.emit(b,mesh,(...p)=>p,true)
  assert.equal(a.length,mesh[1].length*21)
  assert.ok(a.every(Number.isFinite)&&b.every(Number.isFinite))
  if(mesh===Craft.boat)assert.notDeepEqual(a,b)
 }
})
test('a short oar pull turns less than a full stroke',()=>{
 function turn(hold){
  const c=spawn(0)
  for(let i=0;i<100;i++)advance(c,1/60,[false,i<hold],()=>true)
  return spawn(0).a-c.a
 }
 assert.ok(turn(3)>0&&turn(3)<turn(17)&&turn(17)<turn(39))
})

import '../docs/map/riders.js'
import '../docs/map/rider-rig.js'
test('both rider skins render in first and third person with finite vertices',()=>{
 for(const name of ['kid','fisherman']){
  const pose={lean:.1,bend:.2,look:.3,boot:k=>[k*.16,.19,.32],wrist:k=>[k*.18,.63,.2],sweep:[.1,.2]}
  const draw=eyes=>RiderRig.render([], (x,y,z)=>[x,y,z],name,pose,eyes)
  const full=draw(false)
  assert.equal(full.length,8400*21)
  assert.ok(full.every(Number.isFinite))
  const eyes=draw(true)
  assert.ok(eyes.length>0&&eyes.length<full.length&&eyes.every(Number.isFinite))
  assert.equal(eyes.buffer,full.buffer)
 }
})

test('every panel under the planks joins the hull above water during roll and heave',()=>{
 const [vertices,faces]=Craft.boat
 const points=face=>face.slice(0,3).map(i=>vertices[i])
 const panels=faces.filter(f=>f[3]===0xb76632).map(points).filter(p=>
  p.every(([,y])=>y<200)&&p.some(([x])=>x<0)&&p.some(([x])=>x>0))
 assert.equal(panels.length,16)
 const seams=new Set(faces.filter(f=>f[3]===0x167678).flatMap(points).map(p=>p.join()))
 for(const p of new Set(panels.flat())){
  assert.ok(seams.has(p.join()),'unsealed side at '+p)
  const [x,y,z]=p.map(v=>v/1000)
  for(const spin of [-2,0,2]){
   for(let i=0;i<1200;i++){
    const d=y+Rowing.lift({spin,time:i/30},x,z)
    assert.ok(d>.02,'lake reaches the sole at '+p)
   }
  }
 }
})
