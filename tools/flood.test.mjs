import assert from 'node:assert/strict'
import '../docs/map/flood.js'
const F=VillageFlood,{W,H,D,X0,Z0}=F,n=W*H
// A valley that goes down to the south, with a pond behind a dam in the middle.
const lay=(change=()=>0)=>Float32Array.from({length:n},(_,k)=>{const i=k%W,j=Math.floor(k/W);return 300-.05*j+.12*Math.abs(i-160)+change(i,j)})
const at=(i,j)=>j*W+i,none=()=>new Float32Array(n).fill(NaN)
const make=(base,pond,lines,more={})=>{const levels=[...new Set(pond.filter(v=>v===v))];return F.make({base,pond:Int16Array.from(pond,v=>levels.indexOf(v)),levels,lines,...more})}
// Squares cut in small ones, with what is dug there: base(x,z) and dig(x,z) in metres.
const small=(from,to,base,dig)=>{const fine=[],fineBase=[],fineLift=[];for(let j=from[1];j<=to[1];j++)for(let i=from[0];i<=to[0];i++){fine.push(at(i,j));for(let q=0;q<16;q++){const x=i*D-3+2*(q&3),z=j*D-3+2*(q>>2);fineBase.push(base(x/D,z/D));fineLift.push(dig(x,z))}}return {fine,fineBase,fineLift,finePond:fine.flatMap(()=>Array(16).fill(-1))}}
const run=(m,minutes,rain)=>{for(let s=0;s<minutes*60;s++)m.step(rain)}
const sum=(m,f=()=>true)=>m.depth.reduce((a,v,k)=>a+(f(k)?v:0),0)
const line=[[X0+160*D,Z0+20*D],[X0+160*D,Z0+(H-2)*D]]
// A weak rain goes into the ground, a downpour comes to the bottom of the valley.
{
 const weak=make(lay(),none(),[line]);run(weak,20,F.rain(40));assert.equal(sum(weak),0)
 const m=make(lay(),none(),[line]);run(m,30,60)
 assert.ok(m.depth[at(160,300)]>.3&&m.depth[at(100,300)]<.05,'in the valley '+m.depth[at(160,300)])
 assert.ok(m.depth.every(v=>v>=0&&v<20))
 // More water below, where more land gives it.
 assert.ok(m.depth[at(160,330)]>m.depth[at(160,60)])
 const most=sum(m);run(m,120,0);assert.ok(sum(m)<most/3,'runs off '+most+' '+sum(m))
}
// A dam across the valley during the storm: the water that was there stays and gathers behind it.
{
 const old=make(lay(),none(),[]);run(old,20,60)
 const dam=(i,j)=>j===250&&Math.abs(i-160)<40?6:0
 const m=make(lay(dam),none(),[]);m.take(old)
 // What stood right where the dam is now is gone, all the rest is as it was.
 for(let k=0;k<n;k++)assert.ok(dam(k%W,k/W|0)?m.depth[k]===0||m.depth[k]<=old.depth[k]:m.depth[k]===old.depth[k])
 assert.ok(sum(m)<=sum(old)&&sum(m)>sum(old)*.95&&m.time===old.time)
 const free=make(lay(),none(),[]);free.take(old);run(m,20,60);run(free,20,60)
 assert.ok(m.depth[at(160,248)]>free.depth[at(160,248)]+.8,'behind the dam '+m.depth[at(160,248)])
 // The dam breaks: the water goes down as a wave, higher than the storm alone gave there, and not at once.
 const broken=make(lay(),none(),[]);broken.take(m)
 const calm=m.depth[at(160,280)];let peak=0,when=0
 for(let s=0;s<600;s++){broken.step(0);if(broken.depth[at(160,280)]>peak){peak=broken.depth[at(160,280)];when=s}}
 assert.ok(peak>calm+.3&&when>15&&when<590,'wave '+[calm,peak,when])
}
// A pond without rain keeps its level. In a storm it rises, then comes back to the brim.
{
 const pond=none();for(let j=200;j<216;j++)for(let i=152;i<169;i++)pond[at(i,j)]=291
 const bed=(i,j)=>i>=152&&i<169&&j>=200&&j<216?289-(300-.05*j+.12*Math.abs(i-160)):0
 const m=make(lay(bed),pond,[line]);run(m,10,0)
 assert.ok(Math.abs(m.depth[at(160,208)]-2)<.02,'still '+m.depth[at(160,208)]);assert.equal(m.news().parts.filter(([,v])=>v.some(q=>q===q)).length,0)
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
const ground=(i,j)=>300-.05*j+.12*Math.abs(i-160)
const mass=m=>{let s=0;for(let k=0;k<m.depth.length;k++)if(!m.cut(k))s+=m.depth[k]*(k<n?64:4);return s}
// Small squares alone change nothing that matters.
{
 const fine=small([150,200],[170,215],ground,()=>0),a=make(lay(),none(),[]),b=make(lay(),none(),[],fine)
 run(a,30,60);run(b,30,60);const x=X0+160*D,z=Z0+230*D
 assert.ok(Math.abs(a.depth[a.at(x,z)]-b.depth[b.at(x,z)])<.12,'the same '+[a.depth[a.at(x,z)],b.depth[b.at(x,z)]])
}
// A thin dam of 3 m holds the water, a ditch of 2 m through it lets it go as a wave. No water is lost on the way.
{
 const thin=(x,z)=>Math.abs(z-252*D)<1.6&&Math.abs(x-160*D)<290?4:0
 const ditch=(x,z)=>Math.abs(x-161*D)<1.2&&Math.abs(z-252*D)<12?-.3:thin(x,z)
 const patch=dig=>small([122,248],[198,256],ground,dig)
 const dam=make(lay(),none(),[],patch(thin));run(dam,25,60)
 const back=X0+160*D,above=Z0+250*D,below=Z0+270*D,held=dam.depth[dam.at(back,above)]
 assert.ok(held>1.2,'held '+held)
 const calm=dam.depth[dam.at(back,below)]
 const open=make(lay(),none(),[],patch(ditch));open.take(dam);assert.ok(Math.abs(mass(open)/mass(dam)-1)<.02)
 let peak=0;for(let s=0;s<900;s++){open.step(0);peak=Math.max(peak,open.depth[open.at(back,below)])}
 console.log('wave',calm,peak);assert.ok(peak>calm+.05,'wave '+[calm,peak]);for(let s=0;s<900;s++)dam.step(0);const shut=dam.depth[dam.at(back,above)];assert.ok(open.depth[open.at(back,above)]<shut-.1,'runs out '+[held,shut,open.depth[open.at(back,above)]])
}
// A tunnel under the dam: more water over its mouth, more comes out; over a hump inside nothing goes until the water is there.
{
 const bed=(i,j)=>i>=152&&i<169&&j>=200&&j<216?289-ground(i,j):0,pond=none();for(let j=200;j<216;j++)for(let i=152;i<169;i++)pond[at(i,j)]=291
 const a=[X0+160*D,Z0+214*D],b=[X0+160*D,Z0+250*D],tube=(sill,area=2)=>({pipes:[{a,b,sill,length:290,area,high:1.8}]})
 const speed=sill=>{const m=make(lay(bed),pond,[],tube(sill));run(m,4,0);return [m.pipes[0].flow||0,m]}
 const [deep,m]=speed(288.5),[half]=speed(290.2),[none_]=speed(291.5)
 console.log(deep,half,none_);assert.ok(deep>half&&half>.1&&none_===0,'flows '+[deep,half,none_]);assert.ok(deep<2*Math.sqrt(2*9.81*2.5))
 run(m,60,0);assert.ok(m.news().low[0]&&m.depth[at(160,208)]<1.5,'the pond runs out '+m.depth[at(160,208)])
}
// A cave as a vessel: water runs in at the upper mouth, fills it, and then comes out of the lower one. None is lost.
{
 const some=small([150,200],[170,240],(i,j)=>300-.05*j+.12*Math.abs(i-160),()=>0),base=lay(),x=X0+160*D
 const room=[10,20,30,40,50,60,70,80],high={at:[x,Z0+210*D],sill:289.3,area:2},low={at:[x,Z0+222*D],sill:288.9,area:2}
 const tried=doors=>{const m=F.make({base,pond:null,levels:[],...some,soak:new Float32Array(n+some.fine.length*16),sources:[[x,Z0+209*D,.1]],pipes:[{room,base:286,doors}]});run(m,20,0);return m}
 const all=m=>m.depth.reduce((a,v,k)=>a+(m.cut(k)?0:v*(k<n?D*D:4)),0)+m.pipes[0].has
 const blind=tried([high]),open=tried([high,low])
 for(const m of [blind,open])assert.ok(Math.abs(all(m)-.1*1200)<4,'water kept '+all(m))
 assert.ok(blind.pipes[0].has>40&&blind.pipes[0].level>289,'a cave fills '+blind.pipes[0].has)
 assert.ok(open.pipes[0].doors[1].flow<-.01&&open.pipes[0].level<blind.pipes[0].level,'runs through '+open.pipes[0].doors.map(o=>o.flow))
}
// A river of 16 m that has to pass 4 m: as much water goes through, so it runs some times faster, and shoots out as a jet.
{
 const X=Math.round(-X0/D),run_=wide=>{
  const land=(x,z)=>280-.004*z+(z>62?Math.abs(x)<20?-.6:4:Math.abs(x)<(z>40?wide/2:8)?0:4),fine=[],fineBase=[]
  for(let j=161;j<=191;j++)for(let i=X-3;i<=X+3;i++){fine.push(at(i,j));for(let q=0;q<16;q++){const x=X0+i*D-3+2*(q&3),z=Z0+j*D-3+2*(q>>2);fineBase.push(z<120?land(x,z):284-.004*z)}}
  const m=F.make({base:Float32Array.from({length:n},(_,k)=>284-.004*(Z0+(k/W|0)*D)),levels:[],fine,fineBase,fineLift:new Float32Array(fineBase.length),finePond:new Int16Array(fineBase.length).fill(-1),soak:new Float32Array(n+fineBase.length),thin:.02,sources:[[0,-90,6]]})
  run(m,12,0);const b=new Map(m.news().blocks);return z=>F.flow(b,1,z)[1]
 }
 const open=run_(16),tight=run_(4)
 assert.ok(tight(58)>2.5*open(58)&&tight(20)<open(20),'faster where it is narrow '+[tight(58),open(58),tight(20),open(20)])
 assert.ok(tight(74)>2*open(74),'a jet behind it '+[tight(74),open(74)])
}
// A full pond, half of it in small squares, stays as still as glass.
{
 const shape=(i,j)=>{const d=Math.max(Math.abs(i-160)-20,Math.abs(j-215)-15)*8;return 292-3*Math.min(1,Math.max(0,-d/7))},inn=(i,j)=>Math.abs(i-160)<20&&Math.abs(j-215)<15
 const base=Float32Array.from({length:n},(_,k)=>shape(k%W,Math.floor(k/W))),pond=Int16Array.from({length:n},(_,k)=>inn(k%W,Math.floor(k/W))?0:-1),some=small([153,222],[167,236],shape,()=>0)
 some.finePond=some.fine.flatMap(c=>Array.from({length:16},(_,q)=>inn(c%W+(-3+2*(q&3))/8,Math.floor(c/W)+(-3+2*(q>>2))/8)?0:-1))
 const m=F.make({base,pond,levels:[291.4],...some});run(m,12,0)
 for(let k=0;k<m.depth.length;k++)if(!m.cut(k)&&m.depth[k]>.01)assert.ok(Math.abs(m.ground[k]+m.depth[k]-291.4)<.01,'shakes '+(m.ground[k]+m.depth[k]))
}
// A lake at the edge of the counted land stays full.
{
 const pond=none();for(let j=H-12;j<H-1;j++)for(let i=150;i<170;i++)pond[at(i,j)]=290
 const m=make(Float32Array.from({length:n},(_,k)=>k>=n-12*W&&k%W>=150&&k%W<170?288:291),pond,[]);run(m,5,0);assert.ok(!m.news().low[0]&&Math.abs(m.depth[at(160,H-6)]-2)<.05)
}
// A stream behind a dam: the bed below falls dry, the water rises above, and goes over in the end.
{
 const X=i=>X0+i*D,Z=j=>Z0+j*D,base=Float32Array.from({length:n},(_,k)=>{const i=k%W,j=k/W|0;return 280-i*.02+Math.min(6,Math.abs(j-100)*.5)}),lift=new Float32Array(n)
 for(let j=90;j<111;j++)lift[at(120,j)]=2
 const line=[];for(let x=X(100);x<=X(150);x+=2)line.push([x,Z(100)])
 const way={id:'s',line,from:80,width:2,flow:.6,end:true},m=VillageFlood.make({base,lift,lines:[line.map(p=>p.slice())],ways:[way]})
 m.begin();run(m,5,0);const wet=()=>m.news().ways[0],early=m.depth[at(118,100)]
 run(m,40,0);assert.ok(wet()[10]&&!wet()[100],'the bed below the dam is dry');assert.ok(m.depth[at(118,100)]>early+.3,'the water rises')
 run(m,1000,0);assert.ok(wet()[110]&&wet()[170],'it goes over the dam')
}
// The net of small squares joins the big ones without a gap.
{
 const levels=none(),blocks=new Map();for(let j=18;j<24;j++)for(let i=18;i<24;i++)levels[at(i,j)]=250+.01*i
 blocks.set(at(20,20),new Float32Array(16).fill(250.3));levels[at(20,20)]=250.3
 const v=[0,1,F.CW,F.CW+1].flatMap(p=>F.skin(levels,p,blocks));let area=0;for(let k=0;k<v.length;k+=9)area+=Math.abs((v[k+3]-v[k])*(v[k+8]-v[k+2])-(v[k+6]-v[k])*(v[k+5]-v[k+2]))/2
 assert.equal(area,49*64);assert.ok(v.every(Number.isFinite))
 for(const [x,z] of [[19.5,20.3],[20.05,20.01],[21,20.7],[20.9,19.1]])assert.ok(Math.abs(F.level(levels,X0+x*D,Z0+z*D,blocks)-250.25)<.2)
}
// Squares of 1 m, as on the empty slope: the front runs as fast as its water, and a narrow slanting ditch is not torn.
{
 const F=globalThis.VillageFlood,{W,H,X0,Z0}=F,n=W*H,slope=z=>100-.06*z,fine=[]
 for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++)fine.push((Math.round(-Z0/8)+j)*W+Math.round(-X0/8)+i)
 const run=(land,spring,seconds)=>{
  const fineBase=new Float32Array(fine.length*64)
  fine.forEach((c,b)=>{for(let s=0;s<64;s++)fineBase[b*64+s]=land(X0+c%W*8-3.5+s%8,Z0+Math.floor(c/W)*8-3.5+(s>>3))})
  const w=F.make({base:Float32Array.from({length:n},(_,k)=>slope(Z0+Math.floor(k/W)*8)),fine,fineBase,fineLift:new Float32Array(fineBase.length),finePond:new Int16Array(fineBase.length).fill(-1),sources:[[...spring,-1]],soak:new Float32Array(n+fineBase.length),thin:.02,side:8})
  while(w.time<seconds)w.step(0)
  return w
 }
 const w=run((x,z)=>slope(z),[0,-50,.5],60);let far=-99,deep=0
 for(let z=-50;z<64;z++)for(let x=-20;x<21;x++){const d=w.depth[w.at(x,z)];if(d>.005)far=Math.max(far,z);if(z>-40)deep=Math.max(deep,d)}
 if(far<-20||deep>.08)throw Error('the front of the water stands: '+[far,deep])
 let water=0;for(let k=0;k<w.depth.length;k++)water+=w.depth[k]*(k<n?64:1)
 if(Math.abs(water-30)>.1)throw Error('water is lost: '+water)
 // A ditch of 2 m that goes down at 45 degrees, 1 m deep.
 const cut=(x,z)=>slope(z)-(Math.abs(x-z)/Math.SQRT2<1&&z>-30&&z<30?1:0),q=run(cut,[-25,-25,.2],120)
 if(q.depth[q.at(20,20)]<.03)throw Error('the ditch is torn')
 for(const z of [-10,0,10])if(q.depth[q.at(z+4,z)]>.005||q.depth[q.at(z-4,z)]>.005)throw Error('the ditch runs over')
}
console.log('flood ok')
