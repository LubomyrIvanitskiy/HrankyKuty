const assert=require('node:assert/strict')
require('../tunnel.js');require('../physics.js');require('../farm.js');require('../villagers.js');require('../carolers.js')
const T=VillageTunnel,flat=()=>0
let field=null,water=null
const world=VillagePhysics.create({ground:flat,field:()=>field,water:()=>water,observer:()=>[0,0,0]})
const advance=(p,n=50,dx=0,dz=0)=>{for(let i=0;i<n;i++)world.tick([p],.05,()=>{p.x+=dx;p.z+=dz})}
const pit=[0,0,-500,0,500,500,600,0],tunnel=[0,0,-500,0,2400,400,300,0]
const cut=(...a)=>field=T.field([a])
const near=(a,b,t=.01)=>assert(Math.abs(a-b)<t,a+' != '+b)
for(const kind of ['cow2','dog','man','hen','goose2','girl','accordionist','newcomer']){
 const p={kind,x:0,z:0}
 cut(tunnel);advance(p);near(p.y,0)
 cut(tunnel,pit);advance(p,2);assert(p.falling);near(p.y,-.049)
 advance(p);near(p.y,-5);assert(!p.falling);assert(!world.connected(p))
 advance(p,65,.1);near(p.x,6.5);near(p.y,-5)
 assert(world.connected(p,[5,-5,0]));assert(!world.connected(p,[6.5,0,0]))
 advance(p,100,0,.1);assert(p.z<=2&&p.z>1);near(p.y,-5)
 advance(p,10,0,-.1);assert(p.z<1)
 field=null;advance(p);near(p.y,0)
}
cut(pit,tunnel)
const low={x:0,z:0,level:-5},high={x:6,z:0}
advance(low);advance(high);near(low.y,-5);near(high.y,0)
near(world.floor(6,-5,0),world.floor(6,-5,0,.75,flat))
const roof=[0,0,-500,0,2200,300,104,0]
cut(roof,pit)
for(const kind of ['dog','cow','man']){
 const p={x:0,z:0,kind,level:-5};advance(p,50,.1)
 assert(kind==='dog'?p.x>4:p.x<2.6,kind+' height '+p.x)
}
field=null
const fence=VillagePhysics.create({field:()=>null,ground:flat,wall:(x,z)=>x>1&&x<1.25})
const q={x:0,z:0};fence.tick([q],.1,()=>q.x=3);assert(q.x<=1)
cut([150,-700,-300,0,500,108,0])
const walker={x:7,z:0};advance(walker,110,-.1);assert(walker.y< -2)

advance(walker,110,.1);near(walker.y,0)
cut(tunnel,pit)
const bird={x:0,z:0,as:'flying',up:2}
advance(bird);near(bird.y,2);bird.up=0;bird.as=null;advance(bird);near(bird.y,-5)
const cow={kind:'cow',x:0,z:0,level:-5}
advance(cow)
assert.equal(Farm.drive({all:[cow]},[0,0],0,()=>.5,world),null)
const swimmer={x:0,z:0,level:-5,body:{swim:true}}
water=-3;advance(swimmer);near(swimmer.y,-3.28)
water=null;advance(swimmer);near(swimmer.y,-5)
assert(world.passage(0,-5,0,0,0,world.player)!==null)
const rim=world.rim(6,-4,1.9,.4);assert(rim.nz<0)
require('../sled.js')
const course=SchoolSled.course(flat,{x:0,z:0,a:0},()=>false,()=>false,world)
const c=course.spawn()
course.advance(c,.1);assert(c.y<0&&c.y>-.1)
for(let i=0;i<10;i++)course.advance(c,.1)

assert(c.y< -4.8)

// A player above a closed roof cannot trigger a greeting or a cow's kick below.
const under=VillagePhysics.create({ground:flat,field:()=>field,observer:()=>[6,-5,0]})
const ox={kind:'cow',x:6,z:0}
under.tick([ox],.05)
assert(!under.connected(ox))
assert.equal(Farm.drive({all:[ox]},[6,0],0,()=>.5,under),null)
assert(under.connected(ox,[6,0,.5]))
console.log('Physics tests passed')
