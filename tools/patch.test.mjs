// node tools/patch.test.mjs : streets and settlements as data. Only known words pass, and what passes can be drawn.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/map/world.js'
import {kinds,readPatch,readZone,rowsOf,sectionsOf} from '../docs/map/novyi-rozdil/patch.js?v=sv25'
import {makeStreets} from '../docs/map/novyi-rozdil/streets.js?v=sv25'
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
console.log('patches ok · '+shown.size+' kinds, '+all.length+' rows')
