const assert=require('node:assert/strict')
require('../docs/map/house-time.js')
const {read,identity}=HouseTime
const id='past-1868-1861-42'
assert.equal(identity('892').versionId,'b893@now')
assert.equal(identity('past-1861-1861-42').buildingId,identity(id).buildingId)
assert.notEqual(identity('past-1861-1861-42').versionId,identity(id).versionId)
assert.equal(identity('past-1991-1991-2').buildingId,identity('past-2004-2004-2').buildingId)
assert.notEqual(identity('past-1894-1894-42').buildingId,identity(id).buildingId)
const timeline={...identity(id),built:1800,changed:1850,demolished:1900,approximate:true,source:'За спогадами',yardId:'y893'}
const t=read(id,{timeline})
assert.equal(t.yardId,identity('892').yardId)
assert.notEqual(t.buildingId,identity('892').buildingId)
for(const patch of [{built:1851},{changed:1870},{demolished:1801},{buildingId:'?'},{source:'<x>'},{period:1861}]){
 assert.throws(()=>read(id,{timeline:{...timeline,...patch}}))
}
assert.throws(()=>read('892',{timeline}))
assert.equal(read(id,{timeline:{...timeline,buildingId:'b893'}}).buildingId,identity('892').buildingId)
assert.equal(identity('past--8000-ancient-23--1').period,-8000)
console.log('OK')
