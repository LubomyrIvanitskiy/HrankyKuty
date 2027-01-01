import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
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
test('the flock knocks down whoever stands, and passes over whoever sits low',()=>{
 for(const head of [1.68,.93]){
  const fly=[[0,0],[40,10],[150,10],[260,-20],[300,-40]],w=create({dogs:[],herds:[{kind:['goose'],x:0,z:0,r:5,n:7,room:1,pace:.3,fly}]},data,rand),m={goose:models.cow,flying:{clips:{idle:{}}}}
  let high=0,near=9,hits=0,you=[150,10]
  w.herds[0].clock=0
  for(let i=0;i<1600&&(i<10||w.herds[0].air);i++){step(w,.05,{you,head,struck:(x,z)=>{hits++;assert(Math.abs(Math.hypot(x,z)-1)<1e-9&&x>.9)}},m,rand);for(const p of w.all){assert(Number.isFinite(p.x+p.z+p.up));high=Math.max(high,p.up);if(Math.hypot(p.x-you[0],p.z-you[1])<1.2)near=Math.min(near,p.up)}}
  assert(!w.herds[0].air,'landed');assert(high>1.4&&high<4,'height '+high)
  assert.equal(hits,head>1.3?1:0);if(head<1.3)assert(near>1.5,'over the head '+near)
  for(const p of w.all){assert(Math.hypot(p.x-300,p.z+40)<14);assert(!p.as&&!p.up)}
  assert(w.herds[0].back)
 }
})
test('the gobbler runs after the guest and gives up at the end of its place',()=>{
 const w=create({dogs:[],herds:[{kind:['turkey'],x:0,z:0,r:3,n:3,room:1,pace:.45,chase:13,leash:26}]},data,rand),m={turkey:{clips:{idle:{},walk:{speed:.5},angry:{speed:.5}}}},t=w.all[0]
 for(let i=0;i<200;i++)step(w,.05,{you:[10,0]},m,rand)
 const d=Math.hypot(t.x-10,t.z);assert(d<1.7&&d>.8,'near '+d);assert.equal(t.clip,'angry')
 for(let i=0;i<900;i++)step(w,.05,{you:[60,0]},m,rand)
 assert(!t.angry&&Math.hypot(t.x,t.z)<5)
 for(let i=0;i<300;i++)step(w,.05,{you:[10,0],wall:x=>x>4},m,rand)
 assert(t.x<4)
})
test('a cow goes where the stick sends it, the others along, not into the water',()=>{
 const w=create({dogs:[],herds:[{kind:['cow'],x:0,z:0,r:3,n:4,room:1,pace:.5}]},data,rand),c=w.all[0],m={cow:models.cow}
 assert.equal(globalThis.Farm.drive(w,[c.x,c.z-9],0,rand),null)
 for(const p of w.all.slice(1)){p.x+=6}
 const from=w.all.map(p=>p.z);assert.equal(globalThis.Farm.drive(w,[c.x,c.z-2],0,rand),c)
 for(let i=0;i<500;i++)step(w,.05,{you:null},m,rand)
 w.all.forEach((p,i)=>assert(p.z-from[i]>6,'went '+(p.z-from[i])));assert(w.herds[0].z>6)
 const wet=(x,z)=>z>c.z+4-1e-9?1:null,edge=c.z+4,no=(x,z)=>z>edge?1:null
 globalThis.Farm.drive(w,[c.x,c.z-2],0,rand);for(let i=0;i<500;i++){step(w,.05,{you:null,wet:no},m,rand);assert(c.z<edge)}
})
test('an angry cow kicks whoever stands behind it, then runs',()=>{
 const w=create({dogs:[],herds:[{kind:['cow'],x:0,z:0,r:.1,n:1,room:1,pace:.5}]},data,rand),c=w.all[0],m={cow:{clips:{idle:{},walk:{speed:.6},kick:{time:1.1,once:1}}}},you=[c.x,c.z-2]
 let hits=0,seen=false
 globalThis.Farm.drive(w,you,0,()=>.1)
 for(let i=0;i<300;i++){step(w,.05,{you,kicked:(x,z)=>{hits++;assert(z<-.7)}},m,rand);seen||=c.clip==='kick'}
 assert(seen);assert.equal(hits,1);assert(c.z>8)
})
test('the herd keeps together, eats its way along and keeps off each other',()=>{
 const trail=[[0,0],[60,0],[60,40],[0,40]],w=create({dogs:[],herds:[{kind:['cow'],r:12,n:14,room:2.6,pace:.33,roam:.14,trail}]},{...data,day:0},rand),g=w.herds[0]
 const m={cow:{clips:{idle:{},eat:{},walk:{speed:.7},graze:{speed:.27}}}},seen=new Set(),from=[g.x,g.z];let far=0,still=0,all=0
 for(let i=0;i<8000;i++){step(w,.05,{you:null},m,rand);if(i>400)for(const p of w.all){far=Math.max(far,Math.hypot(p.x-g.x,p.z-g.z));seen.add(p.clip);all++;if(!p.v)still++}}
 assert(Math.hypot(g.x-from[0],g.z-from[1])>25,'moved on');assert(far<26,'apart '+far);assert(seen.has('graze')&&seen.has('eat'));assert(still/all>.35&&still/all<.9,'rest '+still/all)
 let near=9;for(const p of w.all)for(const q of w.all)if(p!==q)near=Math.min(near,Math.hypot(p.x-q.x,p.z-q.z));assert(near>.9,'near '+near)
})
test('the ball rolls from the foot, stops, bounces off a wall and picks up droppings',()=>{
 const {roll,ballMesh}=globalThis.Farm,w=create({dogs:[],herds:[],balls:[[0,0]],mess:[]},data,rand),b=w.balls[0]
 w.mess=[[0,1.5,undefined,1],[.02,2,1,2]]
 let kicks=0
 for(let i=0;i<200;i++)kicks+=roll(w,.05,{you:[0,Math.min(-.3,-2+i*.15)],wall:(x,z)=>z>5}).length
 assert.equal(kicks,1);assert(b.z>1.5&&b.z<5);assert(!b.moved,'stopped');assert(b.stuck.length>=5,'stuck '+b.stuck.length);assert.equal(w.mess.length,1)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=b.m[i*3+k]*b.m[j*3+k];assert(Math.abs(s-(i===j?1:0))<1e-6)}
 const v=[];ballMesh(v,b,0);assert(v.length%27===0&&v.every(Number.isFinite));for(let i=1;i<v.length;i+=9)assert(v[i]>-.03&&v[i]<.26)
})
test('in winter only the dogs stay outside, and in summer all are back',()=>{
 const w=create({dogs:[[0,0,0]],herds:[{kind:['cow'],x:30,z:0,r:3,n:4,room:1,pace:.5}],balls:[[5,5]],mess:[[0,0,9,5]]},data,rand),snow=globalThis.Farm.winterOf(w)
 assert.deepEqual(snow.all.map(p=>p.kind),['dog']);assert.equal(snow.all[0],w.all[0]);assert.equal(snow.balls.length+snow.mess.length+snow.herds.length,0)
 step(snow,.1,{you:[0,3]},models,rand);assert.equal(w.all.length,5);assert.equal(globalThis.Farm.winterOf(w),snow)
})
