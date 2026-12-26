const test=require('node:test')
const assert=require('node:assert/strict')
require('./model.js')
const M=globalThis.HouseModel
test('concave slab matches the footprint, with either winding and roof axis',()=>{
 for(const points of [[[0,0],[10,0],[10,3],[4,3],[4,7],[0,7]],[[0,0],[5,0],[10,0],[10,8],[0,8]]]){
  for(const axis of [0,1]){
   const m=M.create(points.reverse());m.axis=axis;M.validate(m)
   const mesh=M.mesh(m)
   const roof=mesh.filter(t=>t.roof)
   assert.ok(Math.abs(roof.reduce((a,t)=>a+Math.abs(M.area(t.points)),0)-Math.abs(M.area(points)))<1e-7)
   assert.ok(mesh.every(t=>t.points.flat().every(Number.isFinite)))
  }
 }
})
test('independent storeys and cutaway',()=>{
 const m=M.create(undefined,2)
 m.floors[0].points[0][1]=1
 assert.equal(m.floors[1].points[0][1],0)
 assert.ok(!M.mesh(m,1).some(t=>t.roof))
 assert.equal(Math.max(...M.mesh(m).flatMap(t=>t.points.map(p=>p[2]))),8)
})
test('openings must stay on the wall, below the ceiling and apart',()=>{
 const m=M.create(),w=m.floors[0].walls[0]
 const h={kind:'window',sill:1,height:1,width:2,t:.5,color:'#554433'}
 w.holes.push(h);M.validate(m)
 assert.ok(M.mesh(m).some(t=>t.color===h.color))
 for(const change of [{t:.95},{height:2.5}]){
  w.holes=[{...h,...change}];assert.throws(()=>M.validate(m))
 }
 w.holes=[h,{...h,t:.58}];assert.throws(()=>M.validate(m))
})
test('self-intersecting footprint cannot be saved',()=>{
 assert.throws(()=>M.validate(M.create([[0,0],[9,5],[8,0],[0,7]])))
})
test('balcony faces outwards with either polygon winding and follows the wall',()=>{
 for(const points of [[[0,0],[10,0],[10,7],[0,7]],[[10,0],[0,0],[0,7],[10,7]]]){
  const m=M.create(points),f=m.floors[0],e=M.edges(f)[0]
  const b=e.w.balcony={width:3,depth:1.3,rail:'metal',height:1,t:.5,color:'#333333'}
  M.validate(m)
  const p=M.deck(f,e)
  assert.ok(p[2][1]<0)
  assert.equal(M.length(p[2],p[3]),3)
  const rails=M.mesh(m).length
  b.rail='none'
  assert.ok(M.mesh(m).length<rails)
  b.width=12;assert.throws(()=>M.validate(m))
 }
})
test('material geometry is finite, keeps the plan intact and cuts away the roof',()=>{
 const m=M.create(),f=m.floors[0]
 const plain=M.mesh(m).length
 m.cover='tile';f.cover='plank';m.finish='brick'
 const before=JSON.stringify(m)
 const faces=M.mesh(m)
 assert.ok(faces.length>plain)
 assert.ok(faces.every(t=>t.points.flat().every(Number.isFinite)))
 assert.ok(!M.mesh(m,0).some(t=>t.roof))
 assert.equal(JSON.stringify(m),before)
})
