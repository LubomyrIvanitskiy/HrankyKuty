const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
require('../docs/map/physics.js')
require('../docs/map/motor.js')
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const hx=1300,hz=-450,X=hx+3,Z=hz+12,pivotX=hx+240,pivotZ=hz+260
let bearing=.2,strolling=false,walk=null,request
const browse=true,waiting=false,village={},periodBox={hidden:true},selectedSite=null
const explore=()=>{},clearPad=explore,openClimate=explore,stopStreet=explore
const startCar=(...args)=>request=args,startWagon=startCar
const mount=eval('(()=>{'+part('function mapOrigin()', 'function streetName(')+part('function mount(kind)',"ui('carExit').onclick")+';return mount})()')
mount('car')
assert.deepEqual(request,[3,12,.2,true])
const flat=()=>0
const roads=[[6,[[240,-400],[240,400]]],[4,[[0,-400],[0,400]]],[1,[[3,-50],[3,50]]]]
const motor=VillageMotor.create({roads,terrain:flat,roadHeight:flat,footprints:[]})
const c=motor.car
assert(motor.spawn(...request.slice(0,3),()=>false))
assert.equal(c.z,12)
assert.equal(c.x,motor.laneOffset(4))
assert.equal(c.a,0)
bearing=Math.PI-.1
mount('car')
assert(motor.spawn(...request.slice(0,3),()=>false))
assert.equal(c.a,Math.PI)
assert.ok(c.x<0)
assert(motor.spawn(3,12,0,(_,z)=>Math.abs(z-12)<5))
assert.ok(c.x<2&&Math.abs(c.z-12)>=5&&Math.abs(c.z-12)<8)
assert(!motor.spawn(3,12,0,()=>true))
mount('wagon')
assert.deepEqual(request,[240,260,bearing])
strolling=true
mount('car')
assert.deepEqual(request,[3,12,bearing,true])
assert(motor.place(...request.slice(0,3)))
assert.deepEqual([c.x,c.z,c.a],[3,12,bearing])
console.log('Car under the camera, road choice, clearance, heading, wagon and walking OK')
