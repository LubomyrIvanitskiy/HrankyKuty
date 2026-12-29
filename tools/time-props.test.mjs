import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/house-editor/model.js'
import '../docs/house-editor/geometry.js'
import '../docs/map/building-history.js'
import '../docs/map/time-props.js'
const doc=JSON.parse(readFileSync(new URL('./fixtures/b893-from-code.json',import.meta.url),'utf8'))
// The frozen copy is older than the walls in the data. Take them from the live file.
{const now=JSON.parse(readFileSync(new URL('../docs/map/history/b893.json',import.meta.url),'utf8')).objects[0];Object.assign(doc.objects[0],{base:now.base,walls:now.walls})}
const h=TimeProps.open(doc)
const round=(k,v)=>typeof v==='number'?Math.round(v*1e9)/1e9+0:v
const plain=o=>JSON.parse(JSON.stringify(o,round))
const get=(house,id,year)=>house.at(year).objects.find(o=>o.id===id)

// Reader check on a frozen copy: the first JSON must give exactly the model that revise893 draws.
const stage=y=>y>=2016?'kitchen':y>=1995?'closed':y>=1992?'bath':'open'
for(const year of [1980,1991,1992,1994,1995,2015,2016,2026]){
 const old=BuildingHistory.house893(stage(year))
 delete old.historyStage
 const plan=h.plan(year)
 assert.deepEqual(plain(plan),plain(old),year)
 assert.equal(JSON.stringify(HouseGeometry.mesh(plan),round),JSON.stringify(HouseGeometry.mesh(old),round))
 HouseGeometry.validate(plan)
}
// Before the photograph nothing is known, and nothing is drawn.
assert.equal(h.plan(1979),undefined)
assert.equal(h.at(1979).objects.length,0)
assert.equal(h.at(1979).unknown.length,doc.objects.length)
assert.deepEqual(h.at(1980).unknown,[])
// The bathroom in 1980 is a different case: known not to exist.
assert.ok(h.at(1980).absent.includes('b893.bath-walls'))
// Untouched parts are one shared mesh in every year.
const part=(p,id)=>p.parts.find(q=>q.historyId===id)
for(const y of [1992,1995,2016])assert.equal(part(h.plan(y),'Дах і піддашшя'),part(h.plan(1980),'Дах і піддашшя'))

// Widen one window for a period only.
const id='b893.window-12'
const wide=h.set(id,{width:2.6},{from:1992,to:2005,src:'memory',circa:true})
for(const [year,w] of [[1980,2.14],[1991,2.14],[1992,2.6],[2004,2.6],[2005,2.14],[2026,2.14]])assert.equal(get(wide,id,year).width,w)
assert.equal(get(h,id,1995).width,2.14)
HouseGeometry.validate(wide.plan(1995))
const differ=(a,b)=>a.parts.filter((p,i)=>JSON.stringify(p)!==JSON.stringify(b.parts[i])).map(p=>p.historyId)
assert.deepEqual(differ(wide.plan(1995),h.plan(1995)),['893-window-12'])
assert.deepEqual(differ(wide.plan(2005),h.plan(2005)),[])
assert.deepEqual(wide.changed(1990,1994).filter(c=>c.id===id),
 [{year:1992,id,key:'width',before:2.14,after:2.6,circa:true,src:'memory'}])
assert.throws(()=>h.set(id,{width:2.6},{from:1992,to:2005,src:'none'}))
assert.throws(()=>h.set(id,{widht:2.6},{from:1992,to:2005,src:'memory'}))
assert.throws(()=>h.set(id,{width:2.6},{from:2005,to:1992,src:'memory'}))

// A hole in one property is reported and the object is not drawn with a guess.
const holey=structuredClone(doc)
holey.objects.find(o=>o.id===id).width=[{from:1980,to:1990,v:2.14,src:'photo1980'},{from:1995,to:null,v:2.6,src:'memory'}]
const g=TimeProps.open(holey)
assert.deepEqual(g.at(1992).unknown,[id+'.width'])
assert.equal(get(g,id,1992).width,undefined)
assert.equal(part(g.plan(1992),'893-window-12'),undefined)
assert.ok(part(g.plan(1995),'893-window-12'))
assert.deepEqual(g.changed(1990,1990),[{year:1990,id,key:'width',before:2.14,after:undefined,src:'photo1980'}])

// What changed, and which steps cover a range.
assert.deepEqual([...new Set(h.changed(1981,2026).map(c=>c.year))],[1992,1995,2016])
assert.deepEqual(h.changed(1993,1994),[])
assert.ok(h.changed(1992,1992).some(c=>c.id==='b893.bath'&&c.before===false&&c.after===true))
assert.deepEqual(h.slice(['outline'],1993,1996).map(s=>[s.from,s.to]),[[1992,1995],[1995,2016]])
// A house is the root and its descendants. Only parent links them, never the id.
const ids=s=>s.objects.map(o=>o.id.slice(5)).sort()
assert.deepEqual(ids(h.at(1995,'b893.bath')),['bath','bath-roof','bath-walls','window-bath-east'])
assert.deepEqual(ids(h.at(2016,'b893.bath')),['bath','bath-roof','bath-walls'])
assert.deepEqual(h.at(1980,'b893.bath').objects,[])
assert.equal(h.at(1980,'b893.bath').absent.length,4)
assert.deepEqual(h.at(1995,'b893'),h.at(1995))
// Remove a group for a period: its parts go with it, though their own records are untouched.
const bare=h.set('b893.bath',{life:false},{from:2000,to:2005,src:'memory'})
assert.equal(bare.at(2002,'b893.bath').objects.length,0)
assert.equal(bare.at(2005,'b893.bath').objects.length,3+1)
// Git-like: a change stores one object, everything else is the same object in memory.
for(const [i,o] of bare.doc.objects.entries())assert.equal(o===doc.objects[i],o.id!=='b893.bath',o.id)
// A window handed over to another parent keeps its id and its earlier years.
const moved=h.set('b893.window-porch',{parent:'b893.kitchen'},{from:2005,src:'memory'})
assert.equal(get(moved,'b893.window-porch',2000).parent,'b893.porch')
assert.equal(moved.at(2005).objects.some(o=>o.id==='b893.window-porch'),false) // no kitchen yet
assert.ok(moved.at(2000,'b893.porch').objects.some(o=>o.id==='b893.window-porch'))
assert.throws(()=>h.set('b893.roof',{parent:'b893.ridge'},{from:1980,src:'memory'}),/коло/)
assert.throws(()=>h.set('b893.roof',{parent:'b893.attic'},{from:1980,src:'memory'}),/parent/)
assert.throws(()=>h.at(1995,'b893.attic'))
// The published history: one set of base dimensions in every year.
const live=TimeProps.open(JSON.parse(readFileSync(new URL('../docs/map/history/b893.json',import.meta.url),'utf8')))
const years=[1980,1991,1992,1994,1995,2015,2016,2026]
const top=y=>Math.max(...HouseGeometry.mesh(live.plan(y)).flatMap(f=>f.points.map(p=>p[2])))
for(const y of years){
 HouseGeometry.validate(live.plan(y))
 assert.equal(top(y),top(1980),y)
 for(const id of ['roof-south','chimney','ridge','walls'])assert.deepEqual({...get(live,'b893.'+id,y),cover:0},{...get(live,'b893.'+id,1980),cover:0},id+y)
}
// Only the north slope changes, and only with the kitchen: it becomes less steep.
const pitch=y=>{const r=get(live,'b893.roof-north',y);return(r.high-r.low)/(r.top-r.eave)}
assert.equal(pitch(2015),pitch(1980));assert.ok(pitch(2016)<pitch(1980))
// The year of the new covering is unknown: it is reported, and the roof is still drawn.
const gaps=live.at(1995).unknown
assert.deepEqual(gaps.filter(k=>!k.endsWith('.cover')),[])
assert.ok(gaps.includes('b893.roof-north.cover'))
assert.deepEqual(live.at(1980).unknown,[])
for(const y of years)assert.ok(get(live,'b893.roof-north',y).whole)
console.log('Time properties of №893: same base in every year, set, changed and gaps OK')
