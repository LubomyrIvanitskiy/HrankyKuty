import assert from 'node:assert/strict'
import test from 'node:test'
await import('../docs/map/villagers.js')
const V=globalThis.Villagers,near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// A street with a side road, and a path to one door.
const roads=[[4.6,[[0,0],[50,0],[100,0]]],[4.6,[[50,0],[50,60]]],[3,[[500,500],[520,500]]]]
const path=[[29,2],[31,2],[30,6],[31,2],[30,6],[32,6],[30,6],[32,6],[31,12]]
const who={id:'a',name:'А',look:'lad',size:1,pace:1.4,stops:[[5,1],[50,55,3]],say:{day:['1'],rain:['2'],snow:['3'],door:['4']}}
const make=(o={})=>V.create({roads,paths:[{path,walls:[[28,10],[34,10],[34,20],[28,20]]}],people:[{...who,...o},{id:'d',name:'Б',look:'dog',size:1,follow:'a',gap:1.5,side:.4,say:who.say}]})
const run=(w,s,env,look)=>{for(let t=0;t<s;t+=.05){V.step(w,.05,env);look?.(w)}}

test('the way goes along the roads and a place without a road has none',()=>{
 const net=V.network(roads),way=V.route(net,[5,1],[50,55])
 assert.ok(Math.abs(way.length-100)<1e-6)
 assert.equal(V.route(net,[5,1],[510,500]),null)
})
test('a road that crosses another one between its points meets it',()=>{
 const net=V.network([[4,[[0,0],[100,0]]],[4,[[50,-40],[50,0],[50,40]]]])
 assert.ok(Math.abs(V.route(net,[1,0],[50,39]).length-88)<1e-6)
})
test('people walk on the road, in small steps, and come back',()=>{
 const w=make(),p=w.all[0];let last=[p.x,p.z],far=0,ends=new Set()
 run(w,200,{},()=>{
  assert.ok(near(last,[p.x,p.z])<.25,'no jump');last=[p.x,p.z]
  const q=Math.min(Math.abs(p.z)+Math.max(0,p.x-100),Math.abs(p.x-50)+Math.max(0,p.z-60));far=Math.max(far,q)
  ends.add(p.leg)
 })
 assert.ok(far<2.4,'stays on the road: '+far);assert.equal(ends.size,2)
})
test('rain sends them to a door, sun lets them go on',()=>{
 const w=make(),[p,d]=w.all
 run(w,60,{wet:true});assert.equal(p.state,'door');assert.ok(Math.abs(p.z-9.55)<.01,'at the wall');assert.ok(near([p.x,p.z],[d.x,d.z])<1.6)
 const z=p.z;run(w,20,{wet:true});assert.equal(p.z,z);assert.equal(p.inside,false)
 run(w,30,{});assert.equal(p.state,'walk');assert.ok(Math.abs(p.z)<2.4||p.x>47)
})
test('an umbrella is enough for rain, not for a storm; at night all are inside',()=>{
 const w=make({umbrella:true}),p=w.all[0]
 run(w,20,{wet:true});assert.equal(p.state,'walk');assert.ok(p.open>.9)
 run(w,60,{wet:true,storm:true});assert.equal(p.state,'door')
 run(w,60,{night:true});assert.ok(w.all.every(q=>q.inside))
})
test('they stop before a person and look at them',()=>{
 const w=make(),p=w.all[0];run(w,5,{});const you=[p.x+1,p.z+.4]
 run(w,3,{you});assert.ok(p.speed<.01);assert.ok(p.greet>1)
 const look=Math.atan2(you[0]-p.x,you[1]-p.z);assert.ok(Math.cos(look-p.a)>.9)
})
test('every body is made of whole triangles, of its own height and with its feet on the ground',()=>{
 for(const c of V.cast)for(const fine of [true,false]){
  const p={...c,x:0,z:0,a:1,phase:.3,go:1,run:0,open:c.umbrella?1:0,clock:2,greet:1,head:.2,state:'walk'},v=[]
  V.body(v,p,10,[.4,.8,.3],fine)
  assert.equal(v.length%21,0);assert.ok(v.every(Number.isFinite))
  let low=Infinity,top=-Infinity;for(let i=1;i<v.length;i+=7){low=Math.min(low,v[i]);top=Math.max(top,v[i])}
  assert.ok(low>9.93&&low<10.06,c.id+' '+low);assert.ok(top<12.2)
  assert.ok(v.length/21<(fine?2600:700),c.id+' '+v.length/21)
 }
})
test('digging: any way from the door to the road counts, and what is left is told in metres',()=>{
 const dug=new Set(),key=(x,z)=>Math.round(x)+','+Math.round(z)
 const look=V.digging({door:[0,10],goal:(x,z)=>z<.6,wall:(x,z)=>z>10.6||Math.abs(x-3)<.6&&z>4})
 const deep=(x,z)=>!dug.has(key(x,z))&&!(z>9.4)
 const all=look(deep).left;assert.ok(all>7.5&&all<10,String(all))
 for(let z=9;z>4;z--)dug.add(key(0,z))
 const half=look(deep).left;assert.ok(half<all-4&&half>2)
 for(let z=4;z>=0;z--)dug.add(key(-1,z))
 const end=look(deep);assert.equal(end.left,0);assert.ok(end.line[0][1]<.6&&end.line.at(-1)[1]===10)
 assert.equal(V.digging({door:[0,10],goal:()=>false,wall:()=>false,reach:5})(deep),null)
})
