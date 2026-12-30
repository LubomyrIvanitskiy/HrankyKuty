const assert=require('node:assert/strict')
require('../docs/map/hydro.js');require('../docs/map/water.js')
const g=new Catchment(0,0,51)
g.sample((x,z)=>Math.hypot(x,z)*.1,()=>null)
g.rebuild([{kind:'spring',x:0,z:0,value:250}])
function run(m,t=1,rate=0,w=0){for(let i=0;i<m;i++)g.step(t,rate,w)}
run(60,15,90,3)
function balance(){
 const a=g.stats()
 const error=a.volume+a.snow+g.vapor+g.retained+g.out-g.input
 console.log('budget error (m³)',error,'volume',a.volume,'out',g.out)
 assert(Math.abs(error)<.02)
 assert(g.depth.every(v=>v>=0&&isFinite(v)))
}
balance();run(90,-18,20,4);assert(g.frozen(0,0))
g.holes.push({x:0,z:0,until:g.elapsed+10});assert(!g.frozen(0,0));assert(g.frozen(3,0));run(10,-12);assert(g.frozen(0,0))
run(180,16,25,3);assert(!g.frozen(0,0));balance()
g.sources=[];run(100,40);assert(g.stats().snow===0);const initial=g.stats().volume;run(100,40);assert(g.stats().volume<initial)
function dam(dh){
 const h=new Catchment(0,0,41)
 h.sample((x,z)=>.4*Math.abs(z)-x*.035,()=>null)
 h.rebuild([{kind:'spring',x:-16,z:0,value:200},{kind:'dam',x:0,z:-22,u:0,v:22,value:dh}])
 for(let i=0;i<170;i++)h.step(0,0,0)
 return h
}
const open=dam(0),closed=dam(12)
console.log('dam test',open.out,closed.out)
assert(open.out>closed.out)
closed.rebuild([]);const start=closed.out
for(let i=0;i<180;i++)closed.step(0,0,0)
assert(closed.out>start)
const wet=new Catchment(0,0,11);wet.sample(()=>0,()=>1);wet.rebuild([])
wet.drains=[[60,.2,56]];wet.step(0,0,0);assert(wet.depth[60]===1)
wet.drains=[[60,.2,-1]];wet.step(0,0,0);assert(wet.depth[60]<1)
const tube={near:()=>true,at:(x,y,z)=>Math.abs(z)<.4&&Math.abs(y-2)<.51&&x>=0&&x<7?-1:1}
const q=VillageWater.seep(tube,(x,z)=>x<.5?2:x>=6?1:5,{cells:[[0,0,2]]},3)
console.log('tunnel',q.outlet,q.level);assert(q.outlet&&q.level<3)
// The actual village height grid under Stavysko, including the relief corrections.
require('../docs/map/local-relief.js')
const file=require('node:fs').readFileSync(__dirname+'/../docs/map/terrain-heights.bin')
const buf=require('node:zlib').inflateSync(file.subarray(364041,878019))
const h=new Uint16Array(1025*1345)
assert.equal(h.length*2,buf.length)
for(let k=0;k<h.length;k++)h[k]=(k%1025?h[k-1]:0)+buf[k]+256*buf[k+h.length]
const patch=new Catchment(337,-240)
patch.sample((x,z)=>h[Math.round((z+1776)/4)*1025+Math.round((x+2048)/4)]/10+LocalRelief.offset(x,z,true),()=>null)
patch.rebuild([])
for(let i=0;i<60;i++)patch.step(11,110,3)
const a=patch.stats()
console.log('Stavysko sample',a)
assert(a.volume>0&&a.area>0&&a.max>.1)
assert(Math.abs(a.volume+patch.out+patch.vapor+patch.retained-patch.input)<.1)
// A storm on real relief should not draw a blanket over the sampled area.
const verts=[]
patch.surface(verts,[0,0,1],[1,1,1])
const count=patch.depth.reduce((n,d,i)=>n+(patch.margin(i)>0),0)
console.log('wet surface samples',count,'of',patch.depth.length,'triangles',verts.length/21)
assert(count>0&&count<patch.depth.length*.4)
assert(verts.length%21===0&&verts.every(Number.isFinite))
assert.equal(patch.level(patch.x,patch.z),undefined)
for(let k=0;k<verts.length;k+=7)assert(Math.hypot(verts[k]-337,verts[k+2]+240)<141)
const elements={}
global.document={hidden:false,getElementById:id=>elements[id]??={}}
global.window={addEventListener(){}}
global.localStorage={getItem(){return null},setItem(){}}
require('../docs/map/hydro-ui.js')
let camera=0,year=2026,now=0,rows=[],dives=0
const climate={enabled:true,season:1,weather:3}
WaterLab.mount({year:()=>year,climate,here:()=>[camera,0],terrain:r=>rows=r,key:()=>0,
 ground:()=>0,water:()=>2,walking:()=>true,dive:()=>dives++,flow(){},invalidate(){},connect(){},apply(){WaterLab.weather(climate)}})
function advance(n){while(n--)WaterLab.tick(now+=61)}
advance(12)
elements.hydroRain.oninput({target:{value:'110'}});elements.hydroRain.onchange()
assert.equal(WaterLab.rate,110)
assert.match(elements.rainValue.textContent,/Злива/)
WaterLab.place('spring',[0,0],80)
WaterLab.place('dam',[10,0],3);assert.equal(rows.length,1)
WaterLab.place('dam',[10,14],3);assert.equal(rows.length,2)
advance(12);assert.equal(WaterLab.grid.bed[WaterLab.grid.index(10,4)],3)
year=1939;advance(12);assert.equal(rows.length,0)
year=2026;advance(12);assert.equal(rows.length,2)
WaterLab.place('eraseFlow',[10,7]);assert.equal(rows.length,1)
climate.season=3;climate.weather=4;WaterLab.weather(climate)
advance(90);assert(WaterLab.grid.frozen(0,0))
elements.hydroLab.onclick();assert(!WaterLab.grid.frozen(0,0));assert.equal(dives,1)
console.log('3D controls, construction, year switch and drilling OK')
// Recentring must not erase water, even on the feathered outer band.
function moveTo(x){
 camera=x;now+=250
 const old=WaterLab.grid
 for(let k=0;k<50&&old===WaterLab.grid;k++)advance(1)
 assert.notEqual(old,WaterLab.grid)
}
const before=WaterLab.grid
before.depth[before.index(120,0)]=3.5
moveTo(100);assert.equal(WaterLab.grid.depth[WaterLab.grid.index(120,0)],3.5)
moveTo(-300);moveTo(100)
assert.equal(WaterLab.grid.depth[WaterLab.grid.index(120,0)],3.5)
// Uniform rainfall should drain down the open slope to the hollow.
const hill=new Catchment(0,0)
hill.sample((x,z)=>.08*Math.max(0,Math.abs(x-80)-5)+.01*Math.abs(z),()=>null)
hill.rebuild([])
for(let k=0;k<60;k++)hill.step(11,110,3)
for(const x of [-80,-40,0,40])assert.equal(hill.level(x,20),null)
assert(hill.depth[hill.index(80,20)]>.1)
const bank=new Catchment(0,0,21)
bank.sample((x,z)=>x>0?8:0,()=>1)
bank.rebuild([])
const shore=[]
bank.surface(shore,[0,0,1],[1,1,1])
assert(shore.length>0)
for(let i=1;i<shore.length;i+=7)assert(shore[i]<=1.00001)
console.log('Camera transfer, slope drainage and bank clipping OK')
