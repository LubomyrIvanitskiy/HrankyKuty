import test from 'node:test'
import assert from 'node:assert/strict'
await import('../docs/map/farm.js')
const {create,step,inYard,yardOf,kennelMesh,chainMesh,CHAIN}=globalThis.Farm
const data={roads:[[4,[[-50,12],[50,12]]]],fences:[[[-12,9],[-2,9]],[[1,9],[12,9]],[[12,9],[12,-12]],[[-12,9],[-12,-12]]]}
const cast={dogs:[[0,0,0]],herds:[{kind:['cow'],x:40,z:-40,r:15,n:5,room:4,pace:.5}]}
const models={dog:{clips:{idle:{},walk:{speed:1}}},cow:{clips:{idle:{},walk:{speed:1}}}}
let seed=1;const rand=()=>(seed=seed*16807%2147483647)/2147483647
test('the dog knows who is in the yard',()=>{
 const home={x:0,z:0,yard:yardOf([0,0],data)}
 assert(inYard(home,[3,6]));assert(!inYard(home,[0,12]),'on the road');assert(!inYard(home,[-6,9.7]),'behind the fence')
 assert(!inYard(home,[14,-3]),'at the neighbours');assert(!inYard(home,null))
})
test('it barks at a guest, never leaves the chain and calms down',()=>{
 const w=create(cast,data,rand),dog=w.all[0],hook=dog.home.hook;let n=0
 for(let i=0;i<600;i++){n+=step(w,.05,{you:null},models,rand).length;assert(Math.hypot(dog.x-hook[0],dog.z-hook[1])<CHAIN)}
 assert.equal(n,0)
 for(const you of [[5,6],[-6,-6],[0,-8]])for(let i=0;i<200;i++){n+=step(w,.05,{you},models,rand).length;assert(Math.hypot(dog.x-hook[0],dog.z-hook[1])<CHAIN);assert(!(Math.abs(dog.x)<.45&&Math.abs(dog.z)<.6),'not inside the kennel')}
 assert(n>15,'barks '+n);n=0
 for(let i=0;i<200;i++)n+=step(w,.05,{you:null},models,rand).length
 assert.equal(n,0)
})
test('cows stay on the pasture',()=>{
 const w=create(cast,data,rand),cows=w.all.slice(1),from=cows.map(p=>p.x+p.z);let moved=0
 for(let i=0;i<4000;i++)step(w,.1,{you:null},models,rand)
 cows.forEach((p,i)=>{assert(Math.hypot(p.x-40,p.z+40)<16);if(Math.abs(p.x+p.z-from[i])>1)moved++});assert(moved>2)
})
test('kennel and chain are finite and rest on the ground',()=>{
 const v=[],hook=kennelMesh(v,{x:0,z:0,a:1},()=>5),c=[];chainMesh(c,hook,[2,5.5,1],()=>5,CHAIN)
 for(const m of [v,c]){assert(m.length&&m.length%27===0&&m.every(Number.isFinite));for(let i=1;i<m.length;i+=9)assert(m[i]>4.9&&m[i]<6.6)}
})
