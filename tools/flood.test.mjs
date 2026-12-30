import assert from 'node:assert/strict'
import '../docs/map/flood.js'
const F=VillageFlood,{W,H,D,X0,Z0}=F,n=W*H
// A valley that goes down to the south, with a pond behind a dam in the middle.
const lay=(change=()=>0)=>Float32Array.from({length:n},(_,k)=>{const i=k%W,j=Math.floor(k/W);return 300-.05*j+.12*Math.abs(i-160)+change(i,j)})
const at=(i,j)=>j*W+i,none=()=>new Float32Array(n).fill(NaN)
const run=(m,minutes,rain)=>{for(let s=0;s<minutes*60;s++)m.step(rain)}
const sum=(m,f=()=>true)=>m.depth.reduce((a,v,k)=>a+(f(k)?v:0),0)
const line=[[X0+160*D,Z0+20*D],[X0+160*D,Z0+(H-2)*D]]
// A weak rain goes into the ground, a downpour comes to the bottom of the valley.
{
 const weak=F.make(lay(),none(),[line]);run(weak,20,F.rain(40));assert.equal(sum(weak),0)
 const m=F.make(lay(),none(),[line]);run(m,30,60)
 assert.ok(m.depth[at(160,300)]>.3&&m.depth[at(100,300)]<.05,'in the valley '+m.depth[at(160,300)])
 assert.ok(m.depth.every(v=>v>=0&&v<20))
 // More water below, where more land gives it.
 assert.ok(m.depth[at(160,330)]>m.depth[at(160,60)])
 const most=sum(m);run(m,120,0);assert.ok(sum(m)<most/3,'runs off '+most+' '+sum(m))
}
// A dam across the valley during the storm: the water that was there stays and gathers behind it.
{
 const old=F.make(lay(),none(),[]);run(old,20,60)
 const dam=(i,j)=>j===250&&Math.abs(i-160)<40?6:0
 const m=F.make(lay(dam),none(),[]);m.take(old);assert.ok(Math.abs(sum(m)-sum(old))<1e-3&&m.time===old.time)
 const free=F.make(lay(),none(),[]);free.take(old);run(m,20,60);run(free,20,60)
 assert.ok(m.depth[at(160,248)]>free.depth[at(160,248)]+.8,'behind the dam '+m.depth[at(160,248)])
 // The dam breaks: the water goes down as a wave, higher than the storm alone gave there, and not at once.
 const broken=F.make(lay(),none(),[]);broken.take(m)
 const calm=m.depth[at(160,280)];let peak=0,when=0
 for(let s=0;s<600;s++){broken.step(0);if(broken.depth[at(160,280)]>peak){peak=broken.depth[at(160,280)];when=s}}
 assert.ok(peak>calm+.3&&when>15&&when<400,'wave '+[calm,peak,when])
}
// A pond without rain keeps its level. In a storm it rises, then comes back to the brim.
{
 const pond=none();for(let j=200;j<216;j++)for(let i=152;i<169;i++)pond[at(i,j)]=291
 const bed=(i,j)=>i>=152&&i<169&&j>=200&&j<216?289-(300-.05*j+.12*Math.abs(i-160)):0
 const m=F.make(lay(bed),pond,[line]);run(m,10,0)
 assert.ok(Math.abs(m.depth[at(160,208)]-2)<.02,'still '+m.depth[at(160,208)]);assert.equal(m.news().filter(([,v])=>v.some(q=>q===q)).length,0)
 run(m,40,60);const high=m.depth[at(160,208)];assert.ok(high>2.05&&high<4,'rises to '+high)
 run(m,240,0);assert.ok(m.depth[at(160,208)]<high-.03,'falls to '+m.depth[at(160,208)])
}
// The drawn surface: every wet square is covered, and the level at a point is that of the surface.
{
 const levels=none();levels[at(20,20)]=250;levels[at(21,20)]=251
 const v=[0,1,F.CW,F.CW+1].flatMap(p=>F.skin(levels,p));assert.ok(v.length&&v.every(Number.isFinite)&&v.length%18===0)
 let area=0;for(let k=0;k<v.length;k+=9)area+=Math.abs((v[k+3]-v[k])*(v[k+8]-v[k+2])-(v[k+6]-v[k])*(v[k+5]-v[k+2]))/2
 assert.equal(area,6*D*D)
 assert.equal(F.level(levels,X0+20*D,Z0+20*D),250);assert.equal(F.level(levels,X0+20.5*D,Z0+20*D),250.5);assert.equal(F.level(levels,X0+30*D,Z0+20*D),null)
}
console.log('flood ok')
