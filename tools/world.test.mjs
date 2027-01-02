import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/map/world.js'
import {bothZones} from './zone-files.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../docs/map/history/'+f,import.meta.url)))
const doc=bothZones(),w=TimeWorld.open(doc),ids=(y,t)=>w.at(y,t).map(o=>o.id)
w.mount(read('b893.json'))
w.check()

// Every kind of thing is asked in the same way.
const count=(y,t)=>w.at(y,t).length
for(const type of ['house','tree','stream','road','water','place'])for(const year of [1739,1861,1939])assert.ok(count(year,type)>0,type+' '+year)
assert.deepEqual(ids(1787,'bridge'),['bridge.1','bridge.2'])
assert.deepEqual(ids(1900,'bridge'),[])
assert.equal(count(1861,'house')+0,w.at(1870,'house').length)
assert.equal(w.on('b1',1975),false)
assert.equal(w.on('b1',1976),true)
assert.equal(w.on('b186',2008),false)
assert.equal(w.on('b186',0),true)
assert.equal(w.on('b576',0),false)
assert.equal(w.on('no-such-thing',0),false)
assert.deepEqual([...w.never('houses.today')].sort((a,b)=>a-b),[575,934])
assert.equal(w.gone('trees.today',1900).size,28464)
assert.equal(w.gone('trees.today',0).size,0)

// Two witnesses: one remembers a mill, the other says there was none of what the common world shows.
{
 const mill={id:'mill.maria',parent:'village',type:'place',at:[1,2],life:[{from:1880,to:1914,v:true,src:'memory'}],branch:'maria'}
 const none={id:'bridge.1',branch:'stepan',life:[{from:-9000,to:null,v:false,src:'memory'}]}
 const both={...doc,objects:[...doc.objects,mill,none]},common=TimeWorld.open(both).check(),maria=common.branch('maria').check(),stepan=maria.branch('stepan').check()
 assert.deepEqual([common,maria,stepan].map(q=>q.on('mill.maria',1900)),[false,true,false])
 assert.deepEqual([common,maria,stepan].map(q=>q.on('bridge.1',1787)),[true,true,false])
 assert.equal(stepan.get('bridge.1').type,'bridge')
 assert.equal(stepan.branch().on('bridge.1',1787),true)
 const seen=b=>TimeWorld.open(doc).amend(TimeWorld.pick([mill,{...none,parent:'ways',type:'bridge'}],b))
 assert.deepEqual([undefined,'maria','stepan'].map(b=>[seen(b).on('mill.maria',1900),seen(b).on('bridge.1',1787)].join()),['false,true','true,true','false,false'])
 assert.throws(()=>TimeWorld.pick([{id:'a'},{id:'a'}]))
}

// Travel and surveys have their own windows.
assert.deepEqual([[0,true],[1913,false],[1914,true]].map(([y])=>w.on('travel.drive',y)),[true,false,true])
assert.deepEqual([1962,1963,0].map(y=>w.on('travel.wagon',y)),[true,false,false])
assert.deepEqual([1739,1857,1911,1939,1955,1962,1992,2004].map(y=>w.at(y,'survey').map(o=>o.year).join()),['1779','1861','1914','1939','1955','1939','1992','2004'])
assert.equal(count(0,'survey'),0)

// A yard belongs to its house and does not outlive it.
const yard=w.tree('house.1861.3',1870)
assert.ok(yard.some(o=>o.type==='shed')&&yard.some(o=>o.type==='tree'))
assert.equal(w.tree('house.1861.3',1980).length,0)
const parted=w.set('house.1861.3',{life:false},{from:1870,to:1880,src:'s1861'})
for(const o of yard)assert.equal(parted.on(o.id,1875),false)
for(const o of yard)assert.equal(parted.on(o.id,1885),true)

// One change touches one object and one span. The rest is the very same data.
for(const id of ['t5','f7','b12','tree.300','stream.kuty','bridge.4']){
 const next=w.set(id,{life:false},{from:1980,to:1990,src:'today'})
 assert.equal(next.on(id,1985),false,id)
 assert.equal(next.on(id,1995),w.on(id,1995),id)
 assert.equal(next.on(id,1979),w.on(id,1979),id)
 next.check()
}
assert.deepEqual([...w.set('t5',{life:false},{from:1980,to:1990,src:'today'}).gone('trees.today',1985)],[4])
assert.equal(w.on('t5',1985),true)
const moved=w.set('bridge.1',{angle:2},{from:1800,to:1810,src:'s1779'})
assert.equal(moved.at(1805,'bridge')[0].angle,2)
assert.equal(moved.at(1810,'bridge')[0].angle,w.at(1810,'bridge')[0].angle)
assert.throws(()=>w.set('t5',{life:false},{from:1990,to:1980,src:'today'}))
assert.throws(()=>w.set('t5',{life:false},{from:1980,src:'rumour'}))

// №893 joins the same tree.
assert.ok(w.tree('b893',1995).some(o=>o.id==='b893.bath'))
assert.ok(!w.tree('b893',1985).some(o=>o.id==='b893.bath'))
assert.ok(w.changed(1990,1996).some(c=>c.id.startsWith('b893')))
assert.ok([...w.rows()].every(r=>r.id&&r.type&&r.property))
assert.throws(()=>TimeWorld.open({...doc,version:2}))
assert.throws(()=>TimeWorld.open({...doc,objects:[...doc.objects,{id:'x',parent:'nobody',type:'house'}]}).check())
console.log('World OK:',[...w.all()].length,'objects')
// Edits of one browser: a new tree, a felled one and one with another shape.
{
 const life=[{from:1950,to:1990,v:true,src:'local'}]
 const next=w.amend([{id:'tree.own.1',type:'tree',parent:'woods',species:'oak',height:18,width:14,at:[5,6],life},
  {id:'t7',type:'tree',species:'poplar',height:24,width:4},{id:'t8',type:'tree',life:[{from:1976,to:null,v:false,src:'local'}]}])
 next.check()
 assert.equal(next.now('tree.own.1',1960).species,'oak')
 assert.equal(next.now('tree.own.1',1995),undefined)
 assert.equal(next.now('t7',0).species,'poplar')
 assert.ok(next.gone('trees.today',0).has(7)&&!next.gone('trees.today',0).has(6))
 assert.equal(w.now('tree.own.1',1960),undefined)
}
