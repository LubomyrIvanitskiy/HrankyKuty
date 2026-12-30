import assert from 'node:assert/strict'
import '../docs/map/world.js'
import '../docs/map/soil.js'
import '../docs/map/tunnel.js'
import '../docs/map/water.js'
const {seep,holds}=VillageWater,cm=v=>v.map(n=>Math.round(n*100))
// A pit three metres deep in a slope that goes down to the east.
const land=(x,z)=>{const d=Math.hypot(x,z);return 300-(x>12?.4*(x-12):0)-(d<6?3*Math.min(1,(6-d)/2):0)}
const basin=VillageSoil.basin(land,0,0)
assert.ok(basin.bottom===297&&basin.spill>299.9)
const cave=(...q)=>VillageTunnel.field([[[120,...q.flatMap(cm)]]])
// A gallery from the bottom of the pit down into the earth, blind: it fills, and the pond keeps its level.
{
 const w=seep(cave([0,297.3,3],[0,294,9],[0,294,16]),land,basin,299)
 assert.equal(w.level,299);assert.ok(holds(w,0,294,15)&&!holds(w,0,299.1,9)&&!holds(w,9,294,9))
}
// The far end rises over the level: air stays there, with a surface of water in between.
{
 const w=seep(cave([0,297.3,3],[0,296,9],[0,298.6,20],[0,298.6,24]),land,basin,298)
 assert.equal(w.level,298);assert.ok(holds(w,0,296,9)&&!holds(w,0,298.8,22)&&w.tops.some(([,z])=>z>14&&z<19))
}
// It comes out on the slope below: the water runs away to the highest step of the way.
{
 const out=seep(cave([3,297.2,0],[14,297.2,0],[30,292,0]),land,basin,299)
 assert.ok(out.level<297.1&&out.level>=basin.bottom,'drained to '+out.level)
 const step=seep(cave([3,297.3,0],[9,298.6,0],[26,293.5,0]),land,basin,299.4)
 assert.ok(step.level>297.4&&step.level<298.6,'kept to '+step.level)
}
// Entrance over the level: the tunnel stays dry.
{const w=seep(cave([3,299,0],[14,296,0]),land,basin,297.6);assert.ok(w.level===297.6&&!w.wet.size)}
// A dam of heaped earth is land with years of its own. When it goes, so does the pond.
{
 const river=dam=>(x,z)=>300-.05*x+Math.min(4,.5*Math.abs(z))+(dam&&Math.abs(x-20)<3?3:0)
 const b=VillageSoil.basin(river(true),14,0),c=VillageSoil.basin(river(false),14,0)
 assert.ok(b.spill-b.bottom>1.5,'the dam holds');assert.ok(!c||c.spill-c.bottom<.1,'and lets go')
}
// A lake bed: nothing on the shore, deep in the middle, never deeper than told.
{
 const b=VillageWater.bed([[0,0],[40,0],[40,40],[0,40]],.45,2.7),at=(x,z)=>-VillageSoil.lift(b,x,z)
 assert.ok(at(0,20)<.05&&at(-3,20)===0&&at(3,20)>.6&&at(20,20)>2.4&&at(20,20)<=2.7)
}
// A pond of an old map on a slope: level water, a bed below it, banks above it, and a road around it.
{
 const ring=[[0,0],[60,0],[60,40],[0,40]].flatMap(([x,z],i,l)=>{const [u,w]=l[(i+1)%4];return Array.from({length:10},(_,k)=>[x+(u-x)*k/10,z+(w-z)*k/10])})
 const slope=(x,z)=>260+.08*x,o=VillageWater.pond(ring,slope),at=(x,z)=>slope(x,z)+VillageSoil.lift(o.bed,x,z)
 for(const [x,z] of [[30,20],[8,20],[52,20]])assert.ok(at(x,z)<o.level-1,'deep '+x)
 for(const [x,z] of [[-3,20],[63,20],[30,-3],[30,43]])assert.ok(at(x,z)>o.level+.1&&at(x,z)<o.level+1.5,'bank '+x+' '+at(x,z))
 assert.ok(Math.abs(at(-25,20)-slope(-25,20))<.01,'far land as it was')
 const inside=([x,z])=>x>0&&x<60&&z>0&&z<40,way=VillageWater.detour([[-40,15],[100,15]],ring)
 assert.deepEqual([way[0],way.at(-1)],[[-40,15],[100,15]])
 for(let i=1;i<way.length;i++)for(let k=0;k<=8;k++)assert.ok(!inside([0,1].map(j=>way[i-1][j]+(way[i][j]-way[i-1][j])*k/8)),'dry road')
 const free=[[-40,60],[100,60]];assert.equal(VillageWater.detour(free,ring),free)
}
console.log('Water OK')
