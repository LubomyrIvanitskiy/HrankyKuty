// One world of solids for everybody: node tools/physics.test.mjs
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
import '../docs/map/motor.js'
const P=globalThis.VillagePhysics,square=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
{ // Outlines: inside is negative, the arrow points out.
 const o=P.outlines([square(0,0,2)])
 const a=o.wall(1.5,0,.3);assert(Math.abs(a[0]+.5)<1e-9&&a[1]>.99)
 const b=o.wall(2.2,0,.3);assert(Math.abs(b[0]-.2)<1e-9&&b[1]>.99)
 assert.equal(o.wall(2.4,0,.3),null);assert.equal(o.wall(60,60,.3),null)
}
// A thing joins the world once; the year decides whether it stands; everybody meets it.
let year=2020
const house=P.outlines([square(10,0,2)]),fence=P.lines([[[-10,-20],[-10,20]]])
const solids=P.solids().add('house',{wall:(...a)=>year>=2009?house.wall(...a):null}).add('fence',fence)
 .add('porch',{floor:(x,z,top)=>Math.abs(x)<1&&z>5&&z<8&&top>=.4?.4:null})
const world=P.create({field:()=>null,ground:()=>0,solids,meets:p=>p.herd?['house','fence']:['house']})
const walk=(p,dx,dz,n=100)=>{for(let i=0;i<n;i++)world.tick([p],.05,()=>{p.x+=dx;p.z+=dz});return p}
const car=VillageMotor.create({roads:[],terrain:()=>0,roadHeight:()=>0,wall:(x,z,r)=>solids.wall(x,z,r,.4,1.3,['house'])})
const person=walk({x:0,z:0},.1,0),cow=walk({kind:'cow2',herd:{},x:0,z:0},.1,0)
assert(person.x<7.74&&person.x>7.5);assert(cow.x<7.5&&cow.x>7.2);assert(car.contact(7.5,0,.825))
year=1990
assert(walk({x:0,z:0},.2,0).x>19);assert(!car.contact(7.5,0,.825))
year=2020
assert(walk({kind:'cow2',herd:{},x:0,z:0},-.2,0).x>-9.5);assert(walk({x:0,z:0},-.2,0).x<-19)
{ // A step carries whoever can climb it.
 const p=walk({x:0,z:0},0,.1,65);assert(Math.abs(p.y-.4)<1e-9);walk(p,0,.1,30);assert.equal(p.y,0)
 const hen={kind:'hen',x:0,z:0};walk(hen,0,.1,65);assert.equal(hen.y,0)
}
{ // Who stands inside may go out but not deeper, and things that are firm hold.
 const b=P.body({})
 assert(!solids.blocks(8.2,0,8.1,0,{...b,meets:['house']},0));assert(solids.blocks(8.2,0,8.3,0,{...b,meets:['house']},0))
 assert(solids.blocks(8.2,0,8.1,0,{...b,meets:['house']},0,['house']))
}
{ // Past a corner that stands askew.
 const s=Math.SQRT1_2*3,o=P.solids().add('house',P.outlines([[[5,-s],[5+s,0],[5,s],[5-s,0]]]))
 const w=P.create({field:()=>null,ground:()=>0,solids:o}),p={x:0,z:.05}
 for(let i=0;i<300;i++)w.tick([p],.05,()=>{const d=Math.hypot(12-p.x,-p.z)||1;if(d>.1){p.x+=(12-p.x)/d*.08;p.z+=-p.z/d*.08}})
 assert(p.x>10,'stuck at '+p.x+' '+p.z)
}
{ // The highest roof of all sources.
 const o=P.solids().add('a',{roof:x=>x<5?3:null}).add('b',{roof:x=>x<2?6:null}).add('c',{})
 assert.deepEqual([o.roof(1,0),o.roof(4,0),o.roof(9,0)],[6,3,null])
}
console.log('Physics: one world for people, cattle and cars')
