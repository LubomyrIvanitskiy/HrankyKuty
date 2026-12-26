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
test('3D picking keeps opening indices even when the mesh sorts them along the wall',()=>{
 const m=M.create(),w=m.floors[0].walls[2]
 w.holes=[{kind:'window',t:.8,sill:.8,width:1,height:1.4,style:'six',color:'#abcdef'},
  {kind:'door',t:.3,sill:0,width:1,height:2.1,style:'glass',porch:'veranda',color:'#846134'}]
 const faces=M.mesh(m)
 assert.ok(faces.every(f=>f.target?.level===0))
 assert.ok(faces.filter(f=>f.color==='#abcdef').every(f=>f.target.index===2&&f.target.hole===0))
 assert.ok(faces.some(f=>f.target.hole===1&&f.target.index===2))
 assert.equal(w.holes[0].kind,'window')
})
test('roof details stay out of floor cutaways and do not modify saved footprints',()=>{
 const m=M.create([[0,0],[8,0],[8,4],[5,4],[5,8],[0,8]])
 Object.assign(m,{eaves:.52,chimney:true,gutters:true,cover:'tile'})
 const before=JSON.stringify(m),mesh=M.mesh(m)
 assert.ok(mesh.some(f=>f.color==='#9c523c'))
 assert.ok(mesh.some(f=>f.points.some(p=>p[0]<-.3)))
 assert.ok(mesh.every(f=>f.points.flat().every(Number.isFinite)))
 assert.ok(M.mesh(m,0).every(f=>f.target.kind!=='roof'))
 assert.equal(JSON.stringify(m),before)
})

require('./geometry.js')
const G=HouseGeometry
test('editable roofs replace the original and share new vertices',()=>{
 for(const kind of ['current','hip','broken']){
  const m=M.create(),p=G.roof(m,kind)
  m.parts=[p];m.customRoof=true
  const count=p.colors.length,id=G.divide(p,0)
  p.points[id][2]=4.32
  assert.equal(p.colors.length,count+2)
  const faces=G.mesh(G.decode(G.encode(m)))
  assert.equal(faces.filter(f=>f.points.some(v=>v[2]===4.32)).length,3)
  assert.ok(!faces.some(f=>f.target.kind==='roof'))
  assert.ok(!G.mesh(m,0).some(f=>f.target.kind==='part'))
 }
})
test('repeated timber, logs and supports bake into the same geometry',()=>{
 const m=M.create([[0,0],[8,1],[9,6],[0,6]])
 m.parts=[...G.timbers(m,0),G.primitive('post',[1,1,2]),G.primitive('log',[3,5,2])]
 assert.equal(m.parts.length,6)
 assert.ok(Math.abs(m.parts[0].size[0]-Math.hypot(8,1)-.9)<1e-6)
 m.exact=true
 const points=m=>G.mesh(m).map(f=>f.points)
 const baked=G.decode(G.encode({...m,parts:m.parts.map(G.bake)}))
 assert.deepEqual(points(m),points(baked))
 assert.equal(points(m).length,4*24+12+44)
})
test('shared positions keep independent per-corner attributes and detail layers',()=>{
 const m=M.create(),a=[0,0,0,1,0,0,1,1,0,0,0,1,0,1,0,0,1,0,0,1,1],b=a.slice()
 b[3]=12;b[6]=-1
 const part=G.fromBuffers('House',[[a,false],[b,true]],(x,y,z)=>[x,z,y])
 m.exact=true;m.parts=[part]
 assert.equal(part.points.length,3)
 const faces=G.mesh(G.decode(G.encode(m)))
 assert.equal(faces[0].raw[0],1);assert.equal(faces[1].raw[0],12)
 assert.deepEqual(faces.map(f=>f.near),[false,true])
 G.divide(part,0,true)
 assert.equal(G.mesh(G.decode(G.encode(m))).length,4)
 assert.equal(part.ink.length,48)
 part.indices[0]=-1
 assert.throws(()=>G.encode(m))
})
test('reject wrong units, nonfinite geometry and an empty exact house',()=>{
 const m=M.create()
 assert.throws(()=>G.decode(G.encode(m).replace('"units":"m"','"units":"ft"')))
 m.exact=true;assert.throws(()=>G.validate(m))
 m.parts=[G.primitive('beam',[NaN,0,0])]
 assert.throws(()=>G.validate(m))
})

test('moving an opening carries its frame, glass and step, and keeps wall vertices fixed',()=>{
 const m=M.create(),src=G.surface('Хата'),add=G.builder(src)
 m.parts=[src];m.exact=true
 const tri=[[0,0,0],[1,0,0],[1,0,1]]
 for(let j=0;j<5;j++)add(tri,null,tri.map(()=>[.3,.4,.5,j===3?1.5:1]),j>0)
 const shared={wall:0,half:1,low:0,high:2,ceiling:3}
 G.groupOpenings(m,[{...shared,kind:'door',first:1,end:3,t:.2},{...shared,kind:'window',first:3,end:5,t:.7,low:1}])
 const [wall,door,win]=m.parts
 G.moveOpening(m,door,7,4)
 assert.equal(door.opening.at,5)
 assert.deepEqual(door.points[0],[3,0,0])
 assert.deepEqual(wall.points,tri)
 G.moveOpening(m,win,8,1.5)
 assert.deepEqual(win.points[0],[1,0,.5])
 const faces=G.mesh(G.decode(G.encode(m)))
 assert.equal(faces.length,5)
 assert.deepEqual(faces.map(f=>f.points[0][0]),[0,3,3,1,1])
 assert.equal(faces[3].raw[3],1.5)
 assert.equal(faces.filter(f=>f.near).length,4)
})
test('an opening can pass occupied space, or explicitly exchange places without moving the wall',()=>{
 const part=at=>({opening:{at,kind:'window',wall:0,axis:[1,0],half:1,low:1,high:2,length:10},points:[[at,0,1]]})
 const a=part(2),b=part(5),m={parts:[a,b]}
 assert.equal(G.moveOpening(m,a,5,1),'occupied')
 assert.equal(a.opening.at,3)
 assert.equal(G.moveOpening(m,a,8,1),null)
 assert.equal(a.opening.at,8)
 assert.equal(G.swapTarget(m,a,-1),b)
 G.swap(a,b)
 assert.deepEqual(a.points,[[5,0,1]])
 assert.deepEqual(b.points,[[8,0,1]])
 assert.equal(G.moveOpening(m,b,11,1),'edge')
 assert.equal(b.opening.at,9)
})
test('move an entrance to the end of its wall, keeping the window and the steps',()=>{
 const part=(kind,at,half)=>({opening:{kind,at,half,wall:0,axis:[1,0],low:1,high:2,length:12},points:[[at,0,1],[at,2,0]]})
 const door=part('door',4,1),win=part('window',10.5,1)
 const m={parts:[door,win]}
 const move=G.edgeMove(m,door,1)
 assert.equal(move.other,win)
 assert.equal(win.opening.at,10.5)
 move.apply()
 assert.deepEqual(door.points,[[11,0,1],[11,2,0]])
 assert.equal(win.opening.at,4)
 G.edgeMove(m,door,-1).apply()
 assert.equal(door.opening.at,1)
})

test('mapped opening styles survive moving and JSON export and can restore the original at its new location',()=>{
 const m=M.create(),p=G.surface('Вікно')
 G.builder(p)([[1,.12,1],[3,.12,1],[1,.12,2]],'#338899',Array(3).fill([.2,.3,.4,1.5]),true)
 p.opening={wall:0,axis:[1,0],at:2,half:1,low:1,high:2,length:10,kind:'window',ceiling:3}
 m.exact=true;m.parts=[p,G.primitive("block",[0,0,0])]
 const counts=[]
 for(const style of ['single','double','cross','six']){
  G.restyle(m,m.parts[0],{style,frame:'#123456'})
  const faces=G.mesh(G.decode(G.encode(m)))
  assert.ok(faces.filter(f=>f.target.index===0).every(f=>f.near))
  assert.ok(faces.some(f=>f.color==='#123456'))
  counts.push(faces.length)
 }
 assert.equal(new Set(counts).size,4)
 G.moveOpening(m,m.parts[0],5,1.4)
 G.restyle(m,m.parts[0],{style:'original'})
 assert.deepEqual(m.parts[0].points[0],[4,.12,1.4])
 assert.deepEqual(m.parts[0].ink,p.ink)
})

test('mapped floors keep the foundation, roof, paint, and editable window positions',()=>{
 const m=M.create([[0,0],[10,0],[10,6],[0,6]],2),shell=G.surface('Хата')
 m.exact=true;m.parts=[shell]
 const add=G.builder(shell)
 add([[0,0,-2],[10,0,-2],[0,0,6.55]],'#ffffff')
 add([[0,0,6.55],[10,0,6.55],[5,3,9]],'#777777',null,true)
 shell.paint[1]='#abcdef'
 for(const low of [1.15,4.2]){
  const p=G.surface('Вікно')
  G.builder(p)([[1,0,low],[2,0,low],[1,0,low+1]],'#777777')
  p.opening={kind:'window',low,high:low+1,ceiling:6.55,axis:[1,0],at:1.5,half:.5,wall:0,length:10}
  m.parts.push(p)
 }
 G.changeFloor(m,1,true);G.validate(m)
 assert.equal(m.parts.length,2)
 assert.equal(m.parts[1].opening.low,1.15)
 assert.equal(Math.min(...shell.points.map(p=>p[2])),-2)
 assert.equal(Math.max(...shell.points.map(p=>p[2])),5.95)
 assert.equal(shell.paint[shell.near[0]],'#abcdef')
 assert.throws(()=>G.changeFloor(m,0,true))
 G.changeFloor(m,0,false);G.validate(m)
 assert.equal(m.floors.length,2)
 assert.equal(m.parts.length,3)
 assert.ok(m.parts.some(p=>Math.abs(p.opening?.low-4.2)<1e-6))
 G.changeFloor(m,0,true);G.validate(m)
 assert.ok(Math.abs(m.parts[1].opening.low-1.15)<1e-6)
})
test('a drawn plan copies the chosen level independently and respects floor limits',()=>{
 const m=M.create()
 for(let i=1;i<10;i++)G.changeFloor(m,0,false)
 assert.throws(()=>G.changeFloor(m,0,false))
 m.floors[3].height=4
 G.changeFloor(m,2,true)
 assert.equal(m.floors[2].height,4)
 assert.equal(m.floors[0].height,3)
 G.validate(m)
})
