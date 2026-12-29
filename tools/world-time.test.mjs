import assert from 'node:assert/strict'
import '../docs/map/world-time.js'
const {compile,stops,recent,yardVisible,frontage}=WorldTime
const e={id:'barn',year:1900,source:'test',certainty:'probable',op:'create',fields:{roof:1,z:4},until:1940}
const patch={...e,year:1920,op:'modify',fields:{roof:2},until:undefined}
const read=compile([patch,e,{...e,year:1950,until:undefined},{...e,year:1960,until:undefined,op:'remove'}])
for(const year of [1960,1899,1920,1910,1940,1955,1920,1910]){
 const actual=read('barn',year)?.value
 if(year<1900||year>=1940&&year<1950)assert.equal(actual,undefined)
 else if(year>=1960)assert.equal(actual,null)
 else{assert.deepEqual(actual,{roof:year>=1920&&year<1940?2:1,z:4});actual.z=0}
}
assert.throws(()=>compile([e,e]))
assert.throws(()=>compile([patch]))
assert.throws(()=>compile([{...e,source:''}]))
assert.throws(()=>read('barn',0))
assert.equal(stops.length,9)
assert.equal(recent(1991).trace,undefined)
assert.equal(recent(1992).trace,true)
assert.equal(recent(2004).work,false)
assert.equal(recent(2005).work,true)
assert.deepEqual(recent(2009),{})
assert.equal(yardVisible(1991,{built:1991,demolished:2005}),true)
assert.equal(yardVisible(2005,{built:1991,demolished:2005}),false)
const lines=[[[1,2],[3,4],[70,80],[70,81]]]
assert.deepEqual(frontage(lines,[[0,0]],()=>false),[[[1,2],[3,4]]])
assert.deepEqual(frontage(lines,[[0,0]],()=>true),[])
import '../docs/map/house-time.js'
const {enabled,carry,snapshot,plans}=WorldTime
assert.equal(read('barn',1920).evidence.z.year,1900)
assert.equal(read('barn',1920).evidence.roof.year,1920)
assert.equal(enabled('drive',0),true)
assert.equal(enabled('drive',1913),false)
assert.equal(enabled('drive',1914),true)
assert.equal(enabled('wagon',1962),true)
assert.equal(enabled('wagon',1963),false)
assert.equal(enabled('wagon',0),false)
assert.equal(carry(1820,1939),false)
assert.equal(carry(1914,1939),false)
assert.equal(carry(1939,1962),true)
assert.equal(carry(1939,1989),false)
assert.deepEqual([1787,1861,1914,1939,1955,1962,1991,2005].map(y=>snapshot(y).survey),[1779,1861,1914,1939,1939,1939,1989,1989])
const key=y=>'past-'+y+'-'+y+'-5'
function version(y,from,to){
 const timeline={...HouseTime.identity(key(y)),validFrom:from,validTo:to,approximate:false,source:'photo'}
 return {timeline,marker:y}
}
const saved=version(1991,1991,2005)
const resolve=plans([[key(1991),saved],[key(2004),{marker:2004}]])
for(const y of [2005,1989,1991,1992,2004,1992,2005]){
 const result=resolve(key(y))
 if(y===1989){assert.equal(result,undefined);continue}
 assert.equal(result.plan.marker,y===2004?2004:1991)
 if(y!==2004)assert.equal(HouseTime.read(key(y),result.plan).period,y)
}
assert.equal(saved.timeline.period,1991)
assert.equal(saved.timeline.validFrom,1991)
assert.equal(resolve('past-1992-1992-6'),undefined)
assert.equal(resolve('past-1962-1939-5'),undefined)
const conflict=plans([[key(1991),saved],[key(2005),version(2005,1992,2005)]])
assert.equal(conflict(key(1992)).conflict,true)
assert.equal(conflict(key(1991)).plan,saved)
for(const patch of [{source:' '},{validTo:null},{validFrom:1992},{validTo:2009},{demolished:2004}]){
 assert.throws(()=>HouseTime.read(key(1991),{timeline:{...saved.timeline,...patch}}))
}
assert.throws(()=>HouseTime.read(key(1992),{timeline:{...version(1992,1991,2005).timeline,changed:1992}}))
assert.equal(HouseTime.read('1',{}).buildingId,'b2')
assert.deepEqual([1739,1857,1911,1939,1955,1962,1992,2004,0].map(WorldTime.sheet),[1779,1861,1914,1939,1955,1939,1992,2004,0])
assert.equal(snapshot(1962).fullStream,true)
assert.equal(snapshot(1989).fullStream,false)
assert.equal(snapshot(1989).brickworksClearing,true)
assert.equal(snapshot(1787).earlyBridges,true)
assert.equal(snapshot(1861).earlyBridges,false)

import '../docs/house-editor/model.js'
import '../docs/house-editor/geometry.js'
import '../docs/map/building-history.js'
const sample=(id,year,until)=>({id,year,until,source:'test',plan:{}})
const archive=BuildingHistory.index([sample(1,2007),sample(2,1980,2000),sample(1,1995)])
for(const year of [1994,1995,2000,2007,2009,1980,1999,0]){
 const scene=archive.scene(year)
 assert.equal(scene.get(1)?.year,year>=2007?2007:year>=1995?1995:undefined)
 assert.equal(scene.get(2)?.year,year>=1980&&year<2000?1980:undefined)
}
assert.equal(archive.at(1,0),undefined)
assert.equal(archive.at(2,1999).year,1980)
assert.equal(archive.at(2,2000),undefined)
assert.ok(archive.years.has(2000))
assert.throws(()=>BuildingHistory.index([sample(1,2000,1999)]))
assert.throws(()=>BuildingHistory.index([{...sample(1,1990),source:''}]))

const dated893=BuildingHistory.index(BuildingHistory.published)
const veranda=dated893.at(892,1980).plan
HouseGeometry.validate(veranda)
assert.equal(dated893.at(892,0),undefined)
assert.ok(veranda.parts.some(p=>p.name.includes('балкон')))
assert.ok(veranda.parts.some(p=>p.name.includes('тераса')))
const points893=veranda.parts.flatMap(p=>p.points)
assert.ok(points893.some(([x])=>x>=15))
assert.ok(points893.some(([,y])=>y<=-12.6))
assert.equal(HouseTime.identity('past-1980-dev893').period,1980)

// Front and rear roof slopes bound the gable at each opening's actual height.
const roof893=veranda.parts.find(p=>p.roof)
const ridge893=roof893.points.find(([, ,z])=>Math.abs(z-6.59)<1e-6)[0]
const edges893=roof893.points.filter(([, ,z])=>Math.abs(z-4.10)<1e-6).map(p=>p[0])
for(const side of ['Схід','Захід']){
 const upper=veranda.parts.find(p=>p.name.startsWith(side)).points.filter(p=>p[2]>5.4)
 assert.ok(upper.length)
 const xs=upper.map(p=>p[0])
 assert.ok(Math.abs((Math.min(...xs)+Math.max(...xs))/2-ridge893)<.01)
 for(const [x,,z] of upper){
  const eave=x<ridge893?Math.min(...edges893):Math.max(...edges893)
  const roofHeight=6.59-2.49*Math.abs((x-ridge893)/(eave-ridge893))
  assert.ok(z+.2<roofHeight,side)
 }
}

// Recalled dates use the ordinary building timeline, with no separate clock.
for(const [year,expected] of [[1979,undefined],[1980,1980],[1991,1980],[1992,1992],
 [1994,1992],[1995,1995],[2005,1995],[2015,1995],[2016,2016],[2025,2016],[0,undefined]]){
 const row=dated893.scene(year).get(892)
 assert.equal(row?.year,expected)
 if(row)assert.equal(row.approximate,expected!==1980)
}
assert.deepEqual(dated893.tracks.get(892).map(r=>r.stage),['open','bath','closed','kitchen'])
const stages893=['open','bath','closed','kitchen'].map(stage=>BuildingHistory.house893(stage))
for(const m of stages893){
 HouseGeometry.validate(m)
 for(const name of ['Південь · вхід і тераса','Комин']){
  assert.deepEqual(m.parts.find(p=>p.name===name),veranda.parts.find(p=>p.name===name))
 }
}
const [before893,bath893,closed893,kitchen893]=stages893.map(m=>m.floors[0].points)
assert.ok(before893[0][0]>closed893[0][0])
assert.ok(closed893[0][0]>kitchen893[0][0])
assert.ok(Math.abs(kitchen893[0][0]-Math.min(...bath893.map(p=>p[0])))<.001)
assert.deepEqual(veranda,stages893[0])

assert.equal(before893[0][0],bath893[0][0])
assert.ok(Math.min(...before893.map(p=>p[0]))>Math.min(...bath893.map(p=>p[0])))
const bathPart=m=>m.parts.find(p=>p.name.startsWith('Ванна'))
assert.equal(bathPart(stages893[0]),undefined)
assert.ok(bathPart(stages893[1]))
for(const m of stages893.slice(2))assert.deepEqual(bathPart(m),bathPart(stages893[1]))
const kitchenPart=stages893[3].parts.find(p=>p.name==='Північна кухня')
const wallLine=p=>Math.min(...p.points.filter(v=>v[2]<0).map(v=>v[0]))
assert.equal(wallLine(kitchenPart),wallLine(bathPart(stages893[3])))

// Check actual plinth dimensions in metres, excluding trim and window sills.
const strip893=p=>p.points.filter(([x,,h])=>h<0&&x<1.21)
const section893=p=>strip893(p).filter(([x])=>x<0).map(([,y])=>y)
const bathroom893=bathPart(stages893[3])
const bathEdges=section893(bathroom893),kitchenEdges=section893(kitchenPart)
assert.ok(Math.abs(Math.max(...bathEdges)-Math.min(...bathEdges)-(1.2-wallLine(bathroom893)))<.01)
assert.ok(Math.abs(Math.max(...kitchenEdges)-Math.min(...bathEdges))<.001)
assert.equal(Math.min(...kitchenEdges),-12.6)
assert.equal(Math.max(...bathEdges),0)
assert.equal(kitchen893.length,4)
assert.ok(!stages893[3].parts.some(p=>p.name.includes('ромбові')))

// Unaffected geometry is shared. A single changed pane must survive all
// three later extensions without mutating the archived or modern version.
const history893=dated893.tracks.get(892)
const partByKey=(plan,key)=>plan.parts.find(p=>p.historyId===key)
for(const key of ['Хата','Дах і піддашшя','Комин','Південь · вхід і тераса','Схід · вікна','Захід · вікна й балкон мансарди']){
 const origin=partByKey(veranda,key)
 assert.ok(origin)
 for(const row of history893)assert.equal(partByKey(row.plan,key),origin)
}
const changeWindow=(row,color)=>{
 const plan=structuredClone(row.plan)
 const east=partByKey(plan,'Схід · вікна')
 east.paint[0]=color
 east.points[0][0]+=.025
 return {id:892,year:row.year,source:'test',plan}
}
const edit80=changeWindow(history893[0],'#aabbcc')
const edit95=changeWindow(history893[2],'#332211')
const inherited=BuildingHistory.index([...BuildingHistory.published,edit80])
const pinned=BuildingHistory.index([...BuildingHistory.published,edit80,edit95])
const eastOf=row=>partByKey(row.plan,'Схід · вікна')
for(const {year} of history893){
 assert.deepEqual(eastOf(inherited.at(892,year)),eastOf(edit80))
 assert.deepEqual(eastOf(pinned.at(892,year)),eastOf(year<1995?edit80:edit95))
 HouseGeometry.validate(inherited.at(892,year).plan)
}
assert.notEqual(eastOf(history893[0]).paint[0],'#aabbcc')
assert.equal(inherited.at(892,0),undefined)
assert.equal(partByKey(inherited.at(892,1995).plan,'porch-post'),undefined)
assert.ok(partByKey(inherited.at(892,1992).plan,'porch-post'))
assert.equal(partByKey(inherited.at(892,2016).plan,'left-bay'),undefined)
assert.equal(partByKey(inherited.at(892,2016).plan,'Закритий ґанок'),partByKey(inherited.at(892,1995).plan,'Закритий ґанок'))

// Forward edits and reverse reconstruction must agree on every unaffected
// component, including the perimeter and the roofs over the extensions.
for(const row of history893){
 const actual=inherited.at(892,row.year).plan
 assert.deepEqual(actual.floors,row.plan.floors)
 assert.equal(new Set(actual.parts.map(p=>p.historyId)).size,row.plan.parts.length)
 for(const p of row.plan.parts){
  if(p!==eastOf(row))assert.deepEqual(partByKey(actual,p.historyId),p)
 }
}

// The 2005–08 church construction stops do not roll back the house.
for(let year=1995;year<2016;year++)assert.equal(dated893.at(892,year),history893[2])
const legacyPlan=structuredClone(veranda)
delete legacyPlan.historyStage
const oldCopy={id:892,key:'building:892:2005',year:2005,source:'test',plan:legacyPlan}
assert.ok(BuildingHistory.oldVerandaDraft(oldCopy))
for(const change of [{id:1},{key:null},{year:1980},{plan:veranda},{plan:history893[2].plan}]){
 assert.equal(BuildingHistory.oldVerandaDraft({...oldCopy,...change}),false)
}
for(const row of history893){
 const part=key=>partByKey(row.plan,key)
 const pane=part('Східне вікно ванної')
 assert.equal(!!pane,row.year===1992||row.year===1995)
 if(pane){
  assert.ok(pane.points.every(([x,y])=>x<1.2&&x>-1.9&&Math.abs(y+3.1)<.2))
  const xs=pane.points.map(([x])=>x)
  assert.ok(Math.max(...xs)-Math.min(...xs)<.65)
 }
 const entry=part('Східний вхід на веранду')
 assert.equal(!!entry,row.year>=1995)
 if(entry)assert.ok(entry.points.every(([x,y])=>x>1.2&&x<4.4&&y<-12.5))
 assert.equal(!!part('Двері веранди під ґанком'),row.year<1995)
}
for(const y of [1976,1980,1995,2005,2008])assert.equal(WorldTime.backfill(y),true)
for(const y of [0,1962,2009,2016])assert.equal(WorldTime.backfill(y),false)

await import('../docs/map/house-revisions.js')
const R=HouseRevisions
assert.equal(HouseTime.identity('past-1995-dev893').buildingId,HouseTime.identity('892').buildingId)
assert.notEqual(HouseTime.identity('past-1995-dev893').versionId,HouseTime.identity('892').versionId)
assert.equal(HouseTime.read('past-1995-dev893',{timeline:{versionId:'bdev893@1995',buildingId:'bdev893',yardId:'ydev893',period:1995,approximate:true,source:'test'}}).buildingId,'b893')
const syntheticToday=structuredClone(history893.at(-1).plan)
const win=m=>partByKey(m,'893-window-4')
const correction=(year,scope,track=history893,edit=m=>win(m).paint[0]='#134567')=>{
 const before=structuredClone(year?track.find(r=>r.year===year).plan:syntheticToday)
 const after=structuredClone(before)
 edit(after)
 return R.prepare({id:892,year,scope,source:'test',track,today:syntheticToday,before,after})
}
const yearsOf=a=>a.rows.map(r=>r.year)
const allDates=[1980,1992,1995,2016,0]
const fix=correction(0,'correct')
assert.deepEqual(yearsOf(fix),allDates)
assert.deepEqual(yearsOf(correction(0,'rebuild')),[0])
assert.deepEqual(yearsOf(correction(1995,'rebuild')),[1995,2016,0])
assert.deepEqual(yearsOf(correction(1995,'correct',history893,m=>partByKey(m,'Східне вікно ванної').paint[0]='#124567')),[1992,1995])
const painted=history893.map(({year,plan})=>({year,plan:structuredClone(plan)}))
win(painted[2].plan).paint[0]='#453211'
assert.deepEqual(yearsOf(correction(1980,'rebuild',painted)),[1980,1992])
const shifted=correction(1980,'correct',painted,m=>{for(const p of win(m).points)p[0]+=.05})
assert.deepEqual(yearsOf(shifted),allDates)
assert.equal(win(shifted.rows[2].plan).paint[0],'#453211')
const gap=history893.map(r=>r.year===1992?{...r,until:1994}:r)
assert.deepEqual(yearsOf(correction(1995,'correct',gap)),[1995,2016,0])
const removed=correction(1995,'rebuild',history893,m=>m.parts.splice(m.parts.indexOf(win(m)),1))
assert.ok(removed.rows.every(r=>!win(r.plan)))
assert.ok(win(history893[2].plan))
const loaded=BuildingHistory.index(BuildingHistory.published)
const present=R.overlay(loaded,[structuredClone(fix)])
assert.equal(win(loaded.at(892,2005).plan).paint[0],'#134567')
assert.equal(win(present.get(892)).paint[0],'#134567')
assert.equal(loaded.at(892,0),undefined)
assert.notEqual(win(syntheticToday).paint[0],'#134567')
