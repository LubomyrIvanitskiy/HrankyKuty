import {bothZones} from './zone-files.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/map/world.js'
import '../docs/map/walks.js'
const read=f=>JSON.parse(readFileSync(new URL('../docs/map/history/'+f,import.meta.url)))
const w=TimeWorld.open(bothZones())
w.mount(read('walks.json'));w.check()
for(const walk of Walks.list(w))for(let t=0;t<=walk.length;t+=.25){
 const s=Walks.state(w,walk.id,t)
 for(const k of ['x','z','bearing','tilt','range','time'])assert.ok(Number.isFinite(s[k]),walk.id+' '+t+' '+k)
 assert.ok(s.range>=16&&s.tilt>.25&&s.tilt<1.54)
}
// The surveyors move inside one hour, and only then.
const a=w.where('surveyors',1787.52),b=w.where('surveyors',1787.5201)
assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>1000)
assert.equal(w.at(1787,'people')[0].at,undefined)
assert.equal(w.at(1800,'people').length,0)
assert.ok(Math.abs(Walks.state(w,'walk.survey',40).x-w.where('surveyors',Walks.state(w,'walk.survey',40).time)[0])<1e-6)
// The same second of two walks may show different years. The village itself has one state per year.
assert.notEqual(Walks.state(w,'walk.ages',30).year,Walks.state(w,'walk.survey',30).year)
assert.equal(Walks.state(w,'walk.ages',69).year,0)
// A smooth step and a moved target.
const g=w.set('tree.300',{size:1},{from:1861,to:1881,src:'s1861'})
g.get('tree.300').size.at(-1).till=3
assert.equal(g.where('place.church',0).join(),'226,156')
const m=w.set('place.church',{at:[200,100]},{from:2005,src:'sat'})
assert.equal(Walks.state(m,'walk.ages',70).x,200)
console.log('Walks OK')
