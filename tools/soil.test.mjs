import assert from 'node:assert/strict'
import '../docs/map/soil.js'
import '../docs/map/world.js'
const {skins,make,open,valid,lift,top,brush,stamp,pack,basin,flood,steps,marks,stages,join}=VillageSoil
const s=make([100.4,-50.2]),base=(x,z)=>300+x*.1,ground=(x,z)=>base(x,z)+lift(s,x,z)
assert.equal(pack(s),null)
for(let i=0;i<=30;i++)assert.ok(stamp(s,'dig',100+i,-50,6,.4,ground))
assert.ok(lift(s,115,-50)<-2&&lift(s,115,-43)===0,'a trench with an edge')
assert.ok(Math.abs(lift(s,115,-50)-lift(s,116,-50))<.05,'even bottom')
stamp(s,'heap',60,-90,5,2,ground)
assert.ok(Math.abs(lift(s,60,-90)-2)<.02&&lift(s,115,-50)<-2,'growing keeps the old shape')
for(let i=0;i<60;i++)stamp(s,'level',115,-50,8,.3,ground,base(115,-50))
assert.ok(Math.abs(ground(117,-50)-base(115,-50))<.02&&Math.abs(ground(113,-51)-base(115,-50))<.02,'level')
const p=pack(s),q=JSON.parse(JSON.stringify(p))
assert.ok(valid(q)&&q.cells.every(Number.isInteger))
for(let x=50;x<140;x+=1.7)for(let z=-100;z<-40;z+=1.3)assert.ok(Math.abs(lift(q,x,z)-lift(s,x,z))<.011)
const o=open(q);stamp(o,'dig',60,-90,3,1,ground);assert.notEqual(lift(o,60,-90),lift(q,60,-90))
assert.equal(stamp(s,'dig',900,-50,6,1,ground),false,'too far away')
assert.ok(lift(s,900,0)===0)
// A long brush: a ravine along the east.
const e=make([0,0]),flat=(x,z)=>300+lift(e,x,z)
stamp(e,'dig',0,0,{width:6,length:40,turn:90},2,flat)
assert.ok(lift(e,15,0)<-1.9&&lift(e,-15,0)<-1.9&&lift(e,0,4)===0&&lift(e,21,0)===0)
const rim=brush({width:6,length:40,turn:90}).rim(48)
assert.ok(Math.abs(Math.max(...rim.map(q=>q[0]))-20)<.1&&Math.abs(Math.max(...rim.map(q=>q[1]))-3)<.1,'outline')
// Surface only: kept with the record, and removable.
const d=make([0,0]);stamp(d,'skin',0,0,4,1,flat,skins.indexOf('sand'))
const k=JSON.parse(JSON.stringify(pack(d)))
assert.ok(valid(k)&&k.height>0&&top(k,0,0)===4&&top(k,9,0)===0&&top(open(k),1,1)===4)
stamp(d,'skin',0,0,5,1,flat,0);assert.equal(pack(d),null)
assert.equal(top(q,115,-50),0,'an old record has no surface')
// Water: fills the pit up to its edge and not over it. A slope keeps none.
const w=make([0,0]),slope=(x,z)=>300+z*.02+lift(w,x,z)
assert.equal(basin((x,z)=>300+z*.02,0,0),null)
for(let i=0;i<4;i++)stamp(w,'dig',0,0,10,.6,slope)
const b=basin(slope,6,3)
assert.ok(Math.abs(b.at[0])<1.5&&b.bottom<297.7&&b.spill>299.7&&b.spill<300)
const wet=l=>flood(b,l).reduce((n,[,p,q])=>n+q-p+1,0)
assert.ok(wet(b.bottom+.2)<wet(b.spill-.01)&&wet(b.spill-.01)<330&&wet(b.spill-.01)>200)
// A pit that grows with the years, and a pond that deepens, as objects of the world.
const small=make([0,0]),wide=make([0,0]);stamp(small,'dig',0,0,3,1,flat);stamp(wide,'dig',0,0,12,3,flat);stamp(wide,'skin',0,0,2,1,flat,4)
const pit=join([{year:1991,...wide},{year:1950,...small}])
assert.ok(valid(pit)&&valid(JSON.parse(JSON.stringify(pit)))&&stages(pit).map(q=>q.year).join()==='1950,1991')
const world=TimeWorld.open({format:'hranky.world',version:1,id:'world',sources:{local:{}},objects:[{id:'world',type:'world'}],sets:[]}).amend([
 {id:'pit',parent:'world',type:'land',life:[{from:1940,to:null,v:true,src:'local'}],...pit},
 {id:'pond',parent:'world',type:'water',life:[{from:1950,to:null,v:true,src:'local'}],level:steps([[1950,10],[1970,12]],true)}]).check()
const deep=year=>-lift(world.now('pit',year),0,0)
assert.equal(world.now('pit',1930),undefined)
assert.ok(Math.abs(deep(1945)-1)<.02&&Math.abs(deep(1950)-1)<.02&&Math.abs(deep(1991)-3)<.02&&Math.abs(deep(2026)-3)<.02&&deep(1970)>1.8&&deep(1970)<2.2)
assert.equal(top(world.now('pit',1980),0,0),0);assert.equal(top(world.now('pit',1991),0,0),4)
assert.ok(world.now('pond',1960).level===11&&world.now('pond',0).level===12)
const three=join([...stages(pit),{year:2010,...make([0,0])}])
assert.equal(stages(three).length,3);assert.equal(join([{year:1,...make([0,0])}]),null);assert.equal(stages(join([{year:1950,...small}]))[0].year,1950)
// Under an angle: an even slope that starts on the ground, and stops at its plane.
{
 const p=make([0,0]),g=(x,z)=>300+lift(p,x,z),form={width:10,length:20,turn:90,slope:30},plane=VillageSoil.incline(form,0,0,g,-1)
 for(let i=0;i<40;i++)stamp(p,'dig',0,0,form,.8,g,plane)
 for(const x of [-6,0,6])assert.ok(Math.abs(lift(p,x,0)+(x+10)*Math.tan(Math.PI/6))<.05,'slope down along the turn')
 const m=make([0,0]),h=(x,z)=>300+lift(m,x,z),up=VillageSoil.incline(form,0,0,h,1);for(let i=0;i<40;i++)stamp(m,'heap',0,0,form,.8,h,up)
 assert.ok(lift(m,6,0)>9&&lift(m,-9,0)<1)
}
// Both roofs and hand-laid ground travel in the same number of a vertex. Once they met, and the roofs vanished.
{
 const {readFileSync}=await import('node:fs'),map=readFileSync(new URL('../docs/map/map.js',import.meta.url),'utf8')
 const from=+/c\.a>=(\d+)\.\)\{\n  \/\/ Ground laid by hand/.exec(map)[1],sent=+/,(\d+)\+floor\(clamp\(light/.exec(map)[1]
 if(!map.includes('const tag=64+Math.round(30*(1+'))throw Error('Roof code changed: check its range')
 if(from!==sent||from<=64+60*64+60)throw Error('Ground code meets roof code')
}
// A plot of any outline: it is covered whole and nowhere twice, with sharp corners and with round ones.
{
 const P=VillageSoil.plot,sum=p=>P.pieces(p).reduce((n,q)=>n+Math.abs(P.area(q)),0)
 const L={outline:[0,0,2000,0,2000,800,900,800,900,2500,0,2500],skin:2}
 assert.ok(P.valid(L)&&!P.valid({...L,skin:0})&&!P.valid({...L,outline:[0,0,100,0]}))
 for(const soft of [false,true]){const e=P.edge({...L,soft});assert.ok(Math.abs(sum(e)-Math.abs(P.area(e)))<.1)}
 assert.ok(Math.abs(Math.abs(P.area(P.edge(L)))-(20*8+9*17))<1e-6)
 assert.ok(P.inside(P.edge(L),5,20)&&!P.inside(P.edge(L),15,20)&&!P.inside(P.edge({...L,soft:true}),.2,.2))
 assert.ok(P.crosses([[0,0],[10,10],[10,0],[0,10]])&&!P.crosses(P.points(L)))
}
console.log('Soil OK',p.size,p.cells.length)
