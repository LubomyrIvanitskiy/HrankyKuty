import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {grid,decode,area} from '../../docs/map/novyi-rozdil/data.js'
import {mesh} from '../../docs/map/novyi-rozdil/mesh.js'
import '../../docs/map/novyi-rozdil/filmed.js?v=sv28'
import {partOf} from '../../docs/map/novyi-rozdil/parts.js'
import {create} from '../../docs/map/novyi-rozdil/scene.js'
const cfg=JSON.parse(await readFile(new URL('../../docs/map/novyi-rozdil/city.json',import.meta.url)))
cfg.local=[]
const cells=grid(cfg.bounds)
assert.equal(cells.length,16)
const cell=cells.find(({box:[a,b,c,d]})=>a< -2147&&c> -2147&&b<94&&d>94)
const num=n=>n<128?[n]:[128+(n%128),...num(Math.floor(n/128))]
const field=(k,n)=>typeof n==='number'?[k*8,...num(n)]:[k*8+2,...num(n.length),...n]
const str=s=>[...Buffer.from(s)]
const geom=[9,4096,4096,26,100,0,0,80,99,0,15].flatMap(num)
const building=[...field(1,str('building')),...field(2,[...field(2,[0,0]),...field(3,3),...field(4,geom)]),...field(3,str('render_height')),...field(4,field(5,16)),...field(5,4096)]
const tile=new Uint8Array(field(3,building))
const rows=decode(tile,cell)
assert.equal(rows[0][2],16)
assert(area(rows[0][4])<0)
const p=rows[0][4],x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2
// A cell may end inside a tile, as at the village. A house over that line stays whole and belongs to one cell.
for(const cut of [x-3,x,x+3]){
 const [l,b,r,t]=cell.box,halves=[[l,b,cut,t],[cut,b,r,t]].map(box=>decode(tile,{...cell,box}))
 assert.equal(halves.flat().length,1);assert.deepEqual(halves.flat()[0],rows[0])
}
const ground=()=>242
for(const detail of [true,false]){
 const out=mesh([...rows,['r','primary',0,0,[[1,2],[3,2]]],['pitch','',0,0,[[0,0],[0,70],[40,70],[40,30],[70,30],[70,0]]]],ground,detail)
 assert(out.length>0&&out.length%21===0&&out.every(Number.isFinite))
}
let requests=0,allocated=0,draws=0
global.fetch=async url=>{
 if(/city\.json(\?|$)/.test(url))return Response.json(cfg)
 if(/cover\.json(\?|$)/.test(url))return Response.json({x:0,z:0,width:0,rows:[]})
 requests++;return new Response(tile)
}
const api={ground,buf:a=>++allocated,free:()=>allocated--,draw:()=>draws++,refresh(){},houses:[]}
const scene=await create(api)
scene.update(0,0,false,false);assert.equal(requests,0)
for(let i=0;i<12;i++){scene.update(x,z,false,true);await new Promise(r=>setTimeout(r,1))}
scene.draw();assert(draws>0);
// What is out of sight is not drawn, and each piece knows its room.
{const all=draws;let rooms=0;scene.draw(q=>{assert(q.length===6&&q.every(Number.isFinite)&&q[0]<=q[3]&&q[1]<=q[4]&&q[2]<=q[5]);rooms++;return false});assert(draws===all&&rooms===all)}
assert(scene.blocked(x,z));assert(!scene.blocked(0,0))
scene.update(0,0,false,false);assert.equal(allocated,0);assert(!scene.blocked(x,z))
// A house that somebody carried 60 m away: it stands, is met and is found there, and its old place is empty.
{
 let moves=new Map(),laid=0
 const part=partOf(rows[0])[0],put=([a,b])=>[a+60,b],moved=await create({...api,moves:()=>moves}),run=async()=>{for(let i=0;i<12;i++){moved.update(x,z,false,true);await new Promise(r=>setTimeout(r,1))}}
 const edge=([a,b])=>moved.wall(a,b,.3,-1e4,1e4),corner=p[0]
 await run();assert(moved.blocked(x,z)&&edge(corner)&&moved.house(x,z).part===part)
 const whole=moved.piece(part);assert(whole.lists[0].length>0&&whole.outline.length===p.length)
 moves=new Map([[part,{put,lay:v=>{laid++;for(let i=0;i<v.length;i+=7)v[i]+=60}}]]);moved.redraw(part);await run()
 assert(laid>0&&moved.blocked(x+60,z)&&edge(put(corner))&&moved.house(x+60,z).part===part)
 assert(!moved.blocked(x,z)&&!edge(corner)&&!moved.house(x,z))
 assert.deepEqual(moved.outlines(x,z,300)[0],p.map(put))
 // In the hand it is nowhere: the map draws it where the finger is.
 moves=new Map([[part,{hidden:true}]]);moved.redraw(part);await run()
 assert(!moved.house(x+60,z)&&!moved.house(x,z)&&!edge(corner)&&!edge(put(corner))&&!moved.outlines(x,z,300).length)
 // Another world: everything is at home again.
 moves=new Map();moved.redraw(part);await run();assert(moved.house(x,z)&&edge(corner)&&!moved.house(x+60,z))
 moved.update(0,0,false,false)
}
console.log('PASS',cells.length,'cells',requests,'tile requests',draws,'buffers drawn, all released')
