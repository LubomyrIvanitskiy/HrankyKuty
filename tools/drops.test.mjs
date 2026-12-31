// Living water: drops from a spring, still water where they stop, one hollow for pits and tunnels.
import assert from 'node:assert/strict'
import fs from 'node:fs'
(0,eval)(fs.readFileSync(new URL('../docs/map/drops.js',import.meta.url),'utf8'))
const D=globalThis.VillageDrops,{N,A0}=D
const grid=f=>Float32Array.from({length:N*N},(_,k)=>f(A0+k%N,A0+Math.floor(k/N)))
const run=(w,seconds,rain=0)=>{const until=w.time+seconds;while(w.time<until)w.step(rain)}
const kept=w=>assert.ok(Math.abs(w.total()+w.gone-w.came)<.02+w.came*1e-4,'water is lost: '+[w.total(),w.gone,w.came])
const biggest=w=>[...w.pools.values()].sort((a,b)=>b.vol-a.vol)
// On a slope it goes from the spring outwards and down, and never appears far away at once.
{
 const w=D.make({land:grid((x,z)=>100-.06*z),springs:[[0,null,-50,.5]]});let far=0
 for(let s=1;s<=60;s++){
  run(w,1);const [x,,z]=w.places;let now=0;for(let i=0;i<w.count;i++)now=Math.max(now,Math.hypot(x[i],z[i]+50))
  assert.ok(now<far+4,'it jumps');far=Math.max(far,now)
 }
 assert.ok(far>25&&far<75,'it runs down: '+far);kept(w)
}
// A pit gets a flat mirror, and what is too much runs over its lower edge.
const pit=(x,z,X,Z,r,d)=>Math.hypot(x-X,z-Z)<r?-d*Math.min(1,(r-Math.hypot(x-X,z-Z))/1.5):0
{
 const w=D.make({land:grid((x,z)=>100-.06*z+pit(x,z,0,0,6,2)),springs:[[0,null,0,1]]})
 run(w,40);assert.equal(w.pools.size,1);const p=biggest(w)[0],one=p.level;assert.ok(p.vol>30,'it stands: '+p.vol)
 run(w,200);const full=biggest(w)[0];assert.ok(full.level>one&&full.level<99.85,'it runs over: '+full.level);assert.ok(w.count>50);kept(w)
}
// Two pits with a ridge between them are two waters, until the water stands over the ridge.
{
 const w=D.make({land:grid((x,z)=>100+.2*Math.max(0,Math.hypot(x,z)-14)+Math.min(pit(x,z,-7,0,6,2),pit(x,z,7,0,6,2))-(Math.hypot(x,z)<14?1:0)),springs:[[-7,null,0,2]]})
 run(w,15);assert.ok(biggest(w)[0].level<98.6)
 run(w,330);assert.equal(biggest(w).filter(p=>p.vol>1).length,1,'they have met');kept(w)
}
// A tunnel is the same hollow with a roof: water goes in at one end and out at the other.
{
 const land=grid((x,z)=>100+(Math.abs(z)<12&&z>-10?3:0)+(z<=-10?pit(x,z,0,-16,6,1):0)+(z>=12?-1.5:0)),low=new Float32Array(N*N).fill(NaN),roof=low.slice(),open=new Uint8Array(N*N)
 for(let z=-11;z<=12;z++)for(let x=-1;x<=1;x++){const k=(z-A0)*N+x-A0;low[k]=99.6-.02*(z+11);roof[k]=low[k]+1.6;if(z===-11||z===12){open[k]=1;roof[k]=1e4}}
 const w=D.make({land,low,roof,open,springs:[[0,null,-16,.6]]})
 run(w,400);let out=0;for(let i=0;i<w.count;i++)if(w.places[2][i]>13)out++
 for(const p of w.pools.values())if(p.places.some(o=>o<N*N&&A0+Math.floor(o/N)>13))out+=p.vol
 assert.ok(out>20,'it comes out of the tunnel: '+out);kept(w)
}
// Somebody digs through the bank: the water that stood there goes out, and none is lost.
{
 const bank=cut=>grid((x,z)=>100-.05*z+(z>8&&z<12&&Math.abs(x)<40&&!(cut&&Math.abs(x)<2)?3:0)+(Math.abs(x)>=38&&Math.abs(x)<41&&z<12?3:0))
 const w=D.make({land:bank(false),springs:[[0,null,0,3]]});run(w,120);const before=biggest(w)[0];assert.ok(before.vol>200)
 const all=w.total();w.aim([]);w.dig({land:bank(true)});assert.ok(Math.abs(w.total()-all)<.05,'digging keeps the water')
 run(w,30);let past=0;for(let i=0;i<w.count;i++)if(w.places[2][i]>12)past++
 assert.ok(past>20&&biggest(w)[0].vol<before.vol-20,'it breaks out: '+past);kept(w)
}
// The square of water goes to another place: what is still inside it stays where it was in the world.
{
 const at=(dx,dz)=>({land:grid((x,z)=>100-.06*(z+dz)+pit(x+dx,z+dz,0,0,6,2))}),w=D.make({...at(0,0),springs:[[0,null,0,1]]})
 run(w,60);const was=biggest(w)[0],level=was.level,vol=was.vol;w.dig({...at(50,-30),move:[50,-30]});w.aim([])
 const p=biggest(w)[0],o=p.places[0]%(N*N);assert.ok(Math.abs(p.level-level)<.03&&Math.abs(p.vol-vol)<1,'it stays: '+[level,p.level,vol,p.vol])
 assert.ok(Math.hypot(A0+o%N+50,A0+Math.floor(o/N)-30)<8,'at its place');run(w,5);kept(w)
 w.dig({...at(400,0),move:[350,30]});assert.ok(w.total()<.2,'what is outside is gone: '+w.total());kept(w)
}
// Melted snow comes out where it lay, as much as it was, and a pit under it has no dry places.
{
 const inside=(x,z)=>Math.abs(x)<9&&Math.abs(z)<5
 const w=D.make({land:grid((x,z)=>inside(x,z)?8+.04*Math.sin(x*1.3+1)*Math.sin(z*1.7):10+.05*z)}),wet=new Float32Array(81*81).fill(.003);let given=0
 for(let t=0;t<70;t+=.1){w.thaw(wet);given+=.003*81*81;run(w,.099)}
 run(w,8);kept(w);assert.ok(Math.abs(w.came/given-1)<.01,w.came+' of '+given)
 const p=biggest(w)[0],has=new Set(p.places);assert.ok(p.level>8.3,'level '+p.level)
 for(let z=-4;z<=4;z++)for(let x=-8;x<=8;x++)assert.ok(has.has((z-A0)*N+x-A0),'dry '+[x,z])
}
// Frost: a crust that grows ever slower, the water under it is kept, in warmth it is gone. In a tunnel nothing freezes.
{
 const w=D.make({land:grid((x,z)=>10+pit(x,z,0,0,8,2)),springs:[[0,null,0,2]]});run(w,60);w.aim([]);run(w,6)
 const vol=()=>biggest(w)[0].vol,ice=()=>biggest(w)[0].ice,was=vol()
 w.weather(-12);run(w,30);const a=ice();run(w,30);const b=ice()
 assert.ok(a>.05&&b>a&&b-a<a,'ice '+[a,b]);assert.ok(Math.abs(vol()-was)<.5);kept(w)
 w.dig({land:grid((x,z)=>10+pit(x,z,0,0,8,2)+(Math.hypot(x-40,z)<3?-1:0))});assert.ok(Math.abs(ice()-b)<.01,'digging far away does not break it')
 w.weather(6);run(w,200);assert.equal(ice(),0)
}
// Water that stays as it is says so, but not while a pit still fills. Kept and made again it is the same water.
{
 const land=grid((x,z)=>10-.05*z+pit(x,z,0,12,4,1)),springs=[[0,null,0,2]],w=D.make({land,springs});let at=0
 while(w.time<900&&!at){run(w,.5);if(w.settled()>1)at=w.time}
 assert.ok(at>60,'settled at '+at);kept(w)
 const saved=JSON.parse(JSON.stringify(w.keep(),(k,v)=>ArrayBuffer.isView(v)?[...v]:v)),q=D.make({land,springs}),was=biggest(w)[0].vol
 q.restore(saved);assert.ok(Math.abs(q.total()-w.total())<w.total()*.03,'restored '+[q.total(),w.total()])
 run(q,20);assert.ok(Math.abs(biggest(q)[0].vol-was)<was*.25,'the pit is full: '+[biggest(q)[0].vol,was]);kept(q)
 const slow=D.make({land,springs:[[0,null,0,.03]]});let sure=0;while(slow.time<400){run(slow,.5);sure=Math.max(sure,slow.settled())}
 assert.ok(sure<2,'a pit that fills slowly is not settled')
}
console.log('drops ok')
