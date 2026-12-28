import assert from 'node:assert/strict'
import {test} from 'node:test'
import {compare,fetchPublished,loadApproved} from './approved.mjs'
import {gzipSync} from 'node:zlib'
const plan=HouseModel.create([[0,0],[0,6],[8,6],[8,0]],1)
Object.assign(plan,{exact:true,parts:[HouseGeometry.primitive('block',[1,1,1])],version:2})
const doc=id=>({name:'projects/hrankykuty/databases/(default)/documents/modelPublished/'+id,
  updateTime:'t',fields:{entry:{stringValue:'r'},published:{timestampValue:'2026-01-01T12:00:00Z'},
  payload:{bytesValue:gzipSync(HouseGeometry.encode(plan)).toString('base64')}}})
test('all pages, correct ID, independent working copy',()=>{
 const records=fetchPublished(url=>url.searchParams.get('pageToken')==='two'?
   {documents:[doc(941)]}:{documents:[doc(892)],nextPageToken:'two'})
 const edit=loadApproved(records)
 assert.deepEqual(Object.keys(records),['892','941'])
 assert.equal(edit(893),undefined)
 assert.deepEqual(edit(892).plan,records[892].plan)
 edit(892).plan.color='#000000'
 assert.notEqual(edit(892).plan.color,records[892].plan.color)
})
test('a new approval, removal or replacement stops publication',()=>{
 const old={892:{updated:'t',entry:'a',published:'t',digest:'a'}}
 compare(old,structuredClone(old))
 for(const key of Object.keys(old[892]))assert.throws(()=>compare(old,{892:{...old[892],[key]:'b'}}),/№893/)
 assert.throws(()=>compare(old,{}),/№893/)
 assert.throws(()=>compare({},old),/№893/)
})
test('read failures and corrupt documents fail closed',()=>{
 assert.throws(()=>fetchPublished(()=>{throw Error('offline')}),/offline/)
 assert.throws(()=>fetchPublished(()=>({error:{code:403}})))
 assert.throws(()=>fetchPublished(()=>({documents:[doc(892),doc(892)]})))
 assert.throws(()=>fetchPublished(()=>({documents:[{...doc(892),fields:{}}]})))
})
import {workingPlan} from '../docs/map/approved-edits.js'
test('a correction applies only to a clone of its own publication',()=>{
 const key=['892','version','date']
 const registry=new Map([[JSON.stringify(key),copy=>{copy.roof='#123456'}]])
 const copy=workingPlan(...key,plan,registry)
 assert.equal(copy.roof,'#123456')
 assert.notEqual(plan.roof,copy.roof)
 for(let i=0;i<3;i++){
   const other=key.slice()
   other[i]+='1'
   assert.equal(workingPlan(...other,plan,registry),plan)
 }
})
