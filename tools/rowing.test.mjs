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
test('together, reverse, coast, and stop at the shore',()=>{
 const a=spawn(0),b=row([0,0,1]),back=row([0,0,0,1])
 assert.equal(a.a,b.a)
 assert.ok(b.z>a.z+5&&back.z<a.z-5)
 const limit=row([0,0,1],(x,z)=>z<a.z+2)
 assert.ok(limit.z<a.z+2&&limit.z>a.z+1.9)
 const v=b.v
 for(let i=0;i<200;i++)advance(b,.05,[],()=>true)
 assert.ok(b.v<v/5)
 assert.ok(Math.abs(row([0,0,1],undefined,30).z-row([0,0,1],undefined,90).z)<.1)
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
