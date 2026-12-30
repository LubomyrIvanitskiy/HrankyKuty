import assert from 'node:assert/strict'
import '../docs/map/tunnel.js'
const T=VillageTunnel,flat=()=>300
// A passage from the slope into the hill and out again.
const hill=(x)=>300+Math.max(0,6-Math.abs(x)*.5)
const stroke=[150]
for(let x=-16;x<=16;x+=.3)T.drill(stroke,[x,301.08,0])
assert.ok(stroke.length<=10,'a straight run stays short: '+stroke.length)
assert.ok(T.valid([stroke])&&!T.valid([])&&!T.valid([[150,1,2]])&&!T.valid([[150,1,2.5,3]])&&!T.valid([[9000,1,2,3]]))
let f=T.field([[stroke]])
// A person walks through: always on the floor, never thrown up to the grass.
let y=300
for(let x=-20;x<=20;x+=.2){const g=T.footing(f,hill,x,y,0);assert.ok(g!==null&&Math.abs(g-300)<.16,'floor at '+x+': '+g);y=g}
assert.ok(T.headroom(f,hill,0,300,0)>1.9&&T.footing(f,hill,0,306,0)>305.9,'above is still the hill')
assert.equal(T.footing(f,hill,0,300,3),null,'a wall')
assert.ok(T.gap(f,hill,0,301,0)>.8&&T.gap(f,hill,0,301,1.7)<0)
// Straight down, then back filled.
const shaft=[150,0,30000,2000,0,29200,2000]
f=T.field([[stroke],[shaft]])
assert.ok(T.footing(f,flat,0,300,20)<291.2)
f=T.field([[stroke],[shaft,[-250,0,29900,2000]]])
assert.ok(Math.abs(T.footing(f,flat,0,300,20)-300)<.02,'earth is back')
// Earth put back into one tunnel does not close another.
f=T.field([[shaft],[[150,0,29200,1500,0,29200,2500],[-300,0,29200,2000]]])
assert.ok(T.at===undefined&&f.at(0,292,20)<0)
// Light, walls, cut land.
f=T.field([[stroke]])
const light=T.daylight(f,hill)
assert.ok(light(-12,301,0)>.7&&light(0,301,0)<.12&&light(0,301,0)>=0,'light '+[light(-12,301,0),light(0,301,0)])
let n=0
for(let i=-4;i<4;i++)for(let j=49;j<52;j++)for(let k=-1;k<1;k++)for(const p of T.walls(f,i,j,k)){n++;assert.ok(p.every(Number.isFinite)&&Math.abs(f.at(...p))<.35,'on the wall '+f.at(...p))}
assert.ok(n>1000)
const out=[];T.clip(out,[-10,300,-10,1],[10,300,-10,1],[0,300,10,1],p=>Math.hypot(p[0],p[2])-3)
let area=0
for(let i=0;i<out.length;i+=12){const [a,,b,,c,,d,,e,,h]=out.slice(i,i+12);area+=Math.abs((c-a)*(h-b)-(e-a)*(d-b))/2}
assert.ok(Math.abs(area-(200-Math.PI*9))<.6,'area '+area)
const p=T.pack([stroke,shaft]);assert.ok(p.level===300&&p.width>30&&p.height>10);assert.equal(T.pack([[-150,0,0,0]]),null)
assert.ok(T.ray(f,hill,[-20,301.08,0],[1,0,0],60)===null&&Math.abs(T.ray(f,hill,[-20,303,0],[1,0,0],60)-14)<.1)
{
 // One touch of the spade: a round layer of half a metre, as wide as the ring.
 const bite=[0,0,-5,0,300,300,90,0,90,1],f=T.field([[bite]])
 assert.ok(T.valid([bite])&&!T.valid([[...bite.slice(0,9),2]]))
 assert.ok(f.at(1.3,-.05,0)<0&&f.at(1.7,-.05,0)>0&&f.at(1.2,-.05,1.2)>0&&f.at(0,-.4,0)<0&&f.at(0,-.65,0)>0)
}
console.log('Tunnel OK',n,stroke.length)
// A room: flat floor, straight walls, sharp corners.
{
 const room=[0,0,29500,0,400,600,260,90],g=T.field([[room]])
 assert.ok(T.valid([room])&&!T.valid([[0,1,2,3]])&&!T.valid([[0,0,0,0,400,600,99999,0]]))
 assert.ok(g.at(2.9,296,0)<0&&g.at(3.1,296,0)>0&&g.at(0,296,1.9)<0&&g.at(0,296,2.1)>0,'turned by 90 degrees')
 assert.ok(Math.abs(T.footing(g,flat,2,295.1,1)-295)<.01)
 let corner=9,n=0
 for(let i=-1;i<1;i++)for(let k=-1;k<1;k++)for(let j=48;j<51;j++)for(const p of T.walls(g,i,j,k)){n++;assert.ok(Math.abs(g.at(...p))<.03,'on the wall '+g.at(...p));corner=Math.min(corner,Math.hypot(p[0]-3,p[1]-295,p[2]-2))}
 assert.ok(n>100&&corner<.01,'corner '+corner)
}
// A slope of 45 degrees, and earth back behind it.
{
 const dig=[0,0,29500,0,400,400,100,0,45],g=T.field([[dig]]),q=Math.SQRT1_2
 assert.ok(T.valid([dig])&&g.at(0,295.4*1,0)<0&&g.at(0,295+1.9*q,-1.9*q)<0&&g.at(0,295+1.9*q,1.9*q)>.5)
 const back=T.field([[[150,0,29500,0],[0,0,29500,0,-600,600,100,0,45]]])
 assert.ok(back.at(0,295,0)>0&&back.at(0,295+q,q)<0)
}
