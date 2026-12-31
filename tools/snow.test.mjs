import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
new Function(readFileSync(new URL('../docs/map/snow.js',import.meta.url),'utf8'))()
const V=globalThis.VillageSnow
const land=(x,z)=>10+.05*z-(Math.hypot(x-60,z)<4?2:0)
const yard=V.yard(land),make=()=>{const s=V.make({ground:land,roof:yard.roof,fence:yard.fence});s.focus(0,0);return s}
const cold={falls:true,power:40,heat:-3},storm={falls:true,power:100,heat:-9}
test('snow grows, not evenly, and a pit fills more than a hump',()=>{
 const s=make();s.run(120,cold)
 assert.ok(s.base>.8&&s.base<2,'base '+s.base)
 const d=[];for(let i=0;i<200;i++)d.push(s.at(70+i%20*2,40+Math.floor(i/20)*3))
 assert.ok(Math.max(...d)-Math.min(...d)>.25,'uneven');assert.ok(Math.min(...d)>0)
 assert.ok(s.at(60,0)>s.base*1.4,'pit '+s.at(60,0))
})
test('the lee of the house is deeper than the open field; a long storm buries the house',()=>{
 const s=make(),[X,Z]=yard.at;s.run(40,storm)
 assert.ok(s.at(X+8,Z-3)>s.base*1.6,'lee '+s.at(X+8,Z-3)+' base '+s.base)
 assert.ok(!s.buried(X,Z))
 s.run(300,storm)
 assert.ok(s.buried(X,Z)&&land(X,Z)+s.at(X,Z)>yard.ridge,'buried')
})
test('the spade takes snow only, heat takes the rest, drifts go last',()=>{
 const s=make();s.run(60,storm)
 const h=s.at(20.3,30.2),shape={reach:[3,3],at:(x,z)=>Math.max(0,1-(x*x+z*z)/9)}
 for(let i=0;i<40;i++)s.stamp('dig',20,30,shape,.2,0)
 assert.ok(s.at(20,30)<.01&&h>.5);assert.equal(s.stamp('dig',20,30,{reach:[.4,.4],at:()=>1},.2,0),false)
 while(s.base>0)s.run(5,{heat:15})
 assert.ok(s.at(yard.at[0]+8,yard.at[1]-3)>.05,'drift stays longer')
 s.run(2000,{heat:15},3);assert.equal(s.at(0,0),0);assert.equal(s.any,false)
})
test('kept and read again, also after a walk far away',()=>{
 const s=make();s.run(60,storm);const at=[[3.2,4.7],[-20,-30],[60,0]].map(p=>s.at(...p)),t=make()
 assert.ok(t.unpack(s.pack()));at.forEach((h,i)=>assert.ok(Math.abs(t.at(...[[3.2,4.7],[-20,-30],[60,0]][i])-h)<.02))
 s.focus(900,900);s.focus(0,0);assert.ok(Math.abs(s.at(3.2,4.7)-at[0])<.02)
 assert.equal(t.unpack('{"v":1,"base":-4}'),false)
})
test('the edge of the square has no step',()=>{const s=make();s.run(60,storm);assert.ok(Math.abs(s.at(s.x+1.5,5)-s.base)<.03)})
test('the snow spade clears a buried house down to the ground, roof and walls',()=>{
 const s=make(),[X,Z]=yard.at,shape={reach:[12,12],at:(x,z)=>Math.max(0,1-(x*x+z*z)/144)}
 s.run(300,storm);assert.ok(s.buried(X,Z))
 for(let i=0;i<400;i++)s.stamp('dig',X,Z,shape,.2)
 assert.equal(s.roof,0)
 for(const [a,b] of [[0,0],[5.3,0],[0,3.4],[-6,-4]])assert.ok(s.at(X+a,Z+b)<.01,'left '+s.at(X+a,Z+b))
})
test('melted snow gives its own water, where it lay and as much as it was',()=>{
 const s=make();s.run(60,storm);s.water(s.x,s.z)
 const sum=()=>{let v=0;for(let j=0;j<V.N;j++)for(let i=0;i<V.N;i++)if(yard.roof(s.x+i,s.z+j)===null)v+=s.at(s.x+i,s.z+j);return v}
 const was=sum();let got=0,late=0
 for(let t=0;s.any&&t<4000;t+=2){s.run(2,{heat:12},2);const w=s.water(s.x,s.z);if(w){const m=w.reduce((a,b)=>a+b,0);got+=m;if(!s.base)late+=m}}
 assert.ok(Math.abs(got/(was*V.WET)-1)<.05,'water '+got+' of '+was*V.WET);assert.ok(late>0,'the drifts run on when the field is bare')
 assert.equal(s.water(s.x,s.z),null)
})
test('snow lies on ice from its top, falls into open water, and drops into the pit when both are gone',()=>{
 const s=make(),n=V.N,level=new Float32Array(n*n).fill(NaN),ice=new Float32Array(n*n),k=Math.round(0-s.z)*n+Math.round(60-s.x)
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)level[k+j*n+i]=9.7
 s.waters(level,ice,n,s.x,s.z);s.water(s.x,s.z);s.run(60,cold);s.waters(level,ice,n,s.x,s.z)
 assert.ok(s.at(60,0)<1e-6);assert.ok(s.water(s.x,s.z).reduce((a,b)=>a+b,0)>3,'fell into the water')
 ice.fill(.2);s.waters(level,ice,n,s.x,s.z);assert.ok(s.at(60,0)<1e-6)
 s.run(40,cold);const d=s.at(60,0);assert.ok(d>.1&&d<s.base,'on ice '+d)
 s.waters(level,ice,n,s.x,s.z,true);assert.ok(Math.abs(s.at(60,0)-d)<1e-3)
 ice.fill(0);s.waters(level,ice,n,s.x,s.z);assert.ok(s.at(60,0)<1e-6)
})
test('the house stands on the land: a small hole does nothing, a big one lets it down',()=>{
 const [X,Z]=yard.at,hole=(r,d)=>(x,z)=>land(x,z)-(Math.hypot(x-X,z-Z)<r?d:0)
 assert.equal(yard.lost(land),0);assert.equal(yard.lost(hole(1.5,3)),0)
 const d=yard.lost(hole(9,3));assert.ok(d>2&&d<3,'down '+d)
 assert.ok(Math.abs(V.yard(hole(9,3),undefined,land,d).base-yard.base+d)<1e-9)
})
