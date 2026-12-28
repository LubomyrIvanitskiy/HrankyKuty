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
assert.equal(stops.length,8)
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
