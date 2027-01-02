// node tools/patch.test.mjs : streets and settlements as data. Only known words pass, and what passes can be drawn.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/map/world.js'
import {kinds,readPatch,readZone,rowsOf,sectionsOf,sinceOf} from '../docs/map/novyi-rozdil/patch.js?v=sv26'
import {housesOf,clearedBy} from '../docs/map/novyi-rozdil/village.js?v=sv26'
import '../docs/map/zones.js'
import {makeStreets} from '../docs/map/novyi-rozdil/streets.js?v=sv26'
const example=JSON.parse(readFileSync(new URL('../docs/map/zones/example.patch.json',import.meta.url)))
const zone=JSON.parse(readFileSync(new URL('../docs/map/zones/zones.json',import.meta.url))).zones.find(z=>z.id===example.zone),copy=()=>structuredClone(example)
const patch=readPatch(example,zone)
// The example shows every kind, and each draws something far or near.
const shown=new Set(example.streets.flatMap(s=>s.things.map(o=>o.kind)));for(const k in kinds)assert.ok(shown.has(k),'the example has no '+k)
for(const s of sectionsOf([patch])){
 let n=0;const put=(...a)=>{n++;for(const v of a.slice(0,3))assert.ok(v.every(Number.isFinite))},t={ground:(x,z)=>300+x*.01,quad:put,tri:put,fill:()=>{}}
 s.props.forEach((p,i)=>{n=0;for(const detail of [false,true])p.draw({...t,at:p.at,detail});assert.ok(n,'nothing drawn: '+s.street.things[i].kind)})
 for(const b of s.buildings){n=0;const [x,z]=b.at;for(const detail of [false,true])b.draw([[x-5,z-4],[x-5,z+4],[x+5,z+4],[x+5,z-4]],{...t,detail});assert.ok(n>20)}
}
// A house of the map data is claimed by a point inside it.
const row=['b','',6,0,[[-5,-4],[-5,4],[5,4],[5,-4]]],one={...patch,streets:[{...patch.streets[0],things:[],buildings:[{at:[0,0],floors:1}]}]}
makeStreets(sectionsOf([one])).claim([row],[-50,-50,50,50]);assert.equal(row[5],'section:~0-0:b0')
// Trees, fences and poles become rows of the world with numbers of their own.
const columns={trees:['n','x','z','species','height','width','part'],fences:['n','x','z','species','height','width','line','part'],things:['n','x','z','species','height','part']}
const rows=rowsOf([{...patch,slot:3}],columns),all=Object.values(rows).flat();assert.ok(rows.trees.length&&rows.fences.length&&rows.things.length);assert.equal(new Set(all.map(r=>r[0])).size,all.length);assert.ok(all.every(r=>r[0]>300000&&r[0]<400000))
// What is wrong is said with its place.
const pole=example.streets[0].things.findIndex(o=>o.kind==='pole'),wrong=(change,about)=>{const d=copy();change(d,d.streets[0].things[pole]);assert.throws(()=>readPatch(d,zone),e=>about.test(e.message),String(about))}
wrong(d=>{d.streets[0].things[0].kind='script'},/unknown kind "script"/)
wrong(d=>{d.streets[0].things[0].onclick='x'},/unknown word "onclick"/)
wrong((d,o)=>{o.h=1e9},/\.h: must be a number/)
wrong((d,o)=>{o.at=[9e4,0]},/outside the zone/)
wrong(d=>{d.streets[0].buildings[0].wall='red'},/colour/)
wrong(d=>{d.streets[0].buildings[0].front='hello'},/letters/)
wrong(d=>{d.zone='kyiv'},/not for/)
wrong(d=>{d.streets=[]},/empty/)
wrong(d=>{d.streets[0].things.push({kind:'constructor',at:[0,0]})},/unknown kind/)
// A whole settlement.
const world=JSON.parse(readFileSync(new URL('../docs/map/'+zone.file,import.meta.url))),plan=JSON.parse(readFileSync(new URL('../docs/map/'+zone.plan,import.meta.url)))
const {file,...relief}=zone.relief,whole=()=>structuredClone({format:'hranky.zone',version:1,zone:{id:zone.id,name:'Моє <img src=x onerror=alert(1)>село',frame:zone.frame,bounds:zone.bounds,relief:{...relief,data:'AAAA'},source:zone.source},world,plan,patches:[example]})
const good=readZone(whole());assert.ok(!/[<>]/.test(JSON.stringify([good.zone.name,good.world])));TimeWorld.open(good.world).check();assert.equal(good.patches.length,1)
for(const [change,about] of [[d=>{d.zone.id='hranky'},/"id"/],[d=>{d.zone.relief.data='<x>'},/relief/],[d=>{d.world.sets.pop()},/lacks/],[d=>{delete d.plan.roads},/plan/],[d=>{d.zone.frame.lat=NaN},/finite|frame/]]){const d=whole();change(d);assert.throws(()=>readZone(d),about)}
// The day of the film: earlier years stay as they were. A house keeps its number, what the map guessed along the street ends.
wrong(d=>{d.date='2199-01-01'},/date/);wrong(d=>{d.date='<b>'},/date/)
const dated=readPatch({...copy(),date:'2024-06-01'},zone);assert.equal(sinceOf(dated),2024);assert.equal(sinceOf(patch),null)
{
 const street={...dated.streets[0],route:[[0,0],[40,0]],clear:10,buildings:[{at:[5,8],floors:1,front:'ww',back:'ww'}],hide:[[25,8]]},one={...dated,streets:[street]},box=(x,z)=>[[x-4,z-3],[x-4,z+3],[x+4,z+3],[x+4,z-3]]
 const {rows,gone,missed}=housesOf([one,{...one,streets:[{...street,buildings:[{at:[500,0],floors:1}],hide:[]}]}],[null,box(5,8),box(25,8)],()=>0,2027)
 assert.deepEqual(rows.map(r=>[r.id,r.year]),[[1,2024]]);assert.ok(rows[0].lists[0].length%21===0&&rows[0].lists[0].length>200&&rows[0].lists[1].length>200)
 assert.deepEqual(gone,[{id:2,year:2024}]);assert.equal(missed.length,1)
 assert.deepEqual(clearedBy([one],[5,4,9, 5,30,9],[[[0,6],[40,6]],[[20,8],[20,60]]],2027),{trees:[[0,2024]],fences:[[0,2024]]})
 // Rows with high numbers and years of their own.
 const set={id:'t.x',type:'tree',key:'nt',parent:'x',columns:['n','x','z'],rows:[[1,0,0],[50100001,1,1]],over:{nt50100001:{life:[{from:2024,to:null,v:true,src:'s'}]}}}
 const w=TimeWorld.open({format:'hranky.world',version:1,sources:{s:{}},objects:[{id:'w'},{id:'x',parent:'w',type:'group',life:[{from:2009,to:null,v:true,src:'s'}]}],sets:[set]})
 assert.deepEqual([...w.gone('t.x',2016)],[1]);assert.deepEqual([...w.gone('t.x',0)],[]);assert.ok(w.on('nt50100001',2024)&&!w.on('nt50100001',2023))
}
console.log('patches ok · '+shown.size+' kinds, '+all.length+' rows')
