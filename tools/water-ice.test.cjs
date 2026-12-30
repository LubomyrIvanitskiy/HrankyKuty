const assert=require('node:assert/strict')
require('../docs/map/hydro.js');require('../docs/map/water.js')
const g=new Catchment(0,0,51)
g.sample((x,z)=>Math.hypot(x,z)*.1,()=>null)
g.rebuild([{kind:'spring',x:0,z:0,value:250}])
function run(m,t=1,rate=0,w=0){for(let i=0;i<m;i++)g.step(t,rate,w)}
run(60,15,90,3)
function balance(){
 const a=g.stats()
 const error=a.volume+a.snow+g.vapor+g.out-g.input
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
