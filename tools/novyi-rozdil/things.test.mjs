// Filmed trees, fences, poles and signs are objects: each has a row, and a missing one is neither drawn nor solid.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js?v=sv24'
import {drawSection} from '../../docs/map/novyi-rozdil/sections.js?v=sv24'
import {fence,pole,thingKey} from '../../docs/map/novyi-rozdil/props.js?v=sv24'
import '../../docs/map/world.js'
const doc=JSON.parse(readFileSync(new URL('../../docs/map/history/world.json',import.meta.url))),world=TimeWorld.open(doc)
const names=new Map(),sets={tree:'trees.rozdil',fence:'fences.rozdil',thing:'things.rozdil'}
for(const [type,set] of Object.entries(sets))for(const o of world.all(type,set)){const k=thingKey(type,[o.x,o.z]);assert.ok(!names.has(k),'two rows for '+k);names.set(k,o.id)}
function count(id,at,missing){
 let n=0;const tri=()=>{n++}
 drawSection(id,[at],()=>0,tri,tri,tri,false,undefined,missing&&((kind,at)=>{const id=names.get(thingKey(kind,at));assert.ok(id,kind+' without a row at '+at);return missing(id)}))
 return n
}
let all=0,left=0
for(const s of sections)for(const [i,o] of (s.props||[]).entries()){
 const id='section:'+s.id+':p'+i,plain=count(id,o.at)
 assert.equal(count(id,o.at,()=>false),plain,id+' changed by asking')
 all+=plain;left+=count(id,o.at,()=>true)
}
assert.ok(left<all*.6,'things do not make way: '+left+' of '+all)
// A fence taken down in 2015 stands in 2012, is gone in 2016, and no thing of the town stands before the town.
const later=world.set('nf1',{life:false},{from:2015,src:'film'})
assert.ok(later.on('nf1',2012)&&!later.on('nf1',2016)&&later.gone('fences.rozdil',2016).has(0)&&!world.on('nf1',1962))
// A changed thing is drawn and solid where it was moved, as high, as long and turned as asked.
const box=(draw,is)=>{
 const p=[],t={ground:(x,z)=>x*.1,thing:()=>is,tri:(a,b,c)=>p.push(a,b,c),quad:(a,b,c,d)=>p.push(a,b,c,d)};draw(t)
 return [0,1,2].flatMap(k=>[Math.min(...p.map(v=>v[k])),Math.max(...p.map(v=>v[k]))])
}
const near=(a,b,why)=>assert.ok(Math.abs(a-b)<.35,why+': '+a+' instead of '+b)
const post=t=>pole(t,[10,20],{h:8}),was=box(post,false),now=box(post,{at:[30,50],height:12,width:1,turn:90})
near(was[3],9,'top of the pole');near(now[3],15,'top of the raised pole');near(now[0],30,'moved pole x');near(now[5],50,'moved pole z')
const row=t=>fence(t,[[0,0],[10,0]],{h:1.5}),long=box(row,{at:[5,0],height:3,width:20,turn:0}),turned=box(row,{at:[5,0],height:1.5,width:10,turn:90})
near(long[0],-5,'start of the longer fence');near(long[1],15,'end of the longer fence');near(long[3],4.5,'top of the higher fence on the slope')
near(turned[1]-turned[0],0,'turned fence across');near(turned[5]-turned[4],10,'turned fence along')
// The pencil has a name for every thing that the town draws. A new kind in a section needs a line in map.js.
await import('../../docs/map/yard-forms.js')
const map=readFileSync(new URL('../../docs/map/map.js',import.meta.url),'utf8')
for(const type of ['fence','thing'])for(const kind of new Set([...world.all(type,sets[type])].map(o=>o.species)))
 assert.ok(globalThis.YardForms.kinds[kind]||map.includes("['"+kind+"','"),'the pencil does not know the '+type+' '+kind+': see YardForms.kinds in map.js')
console.log('things ok · '+names.size)
