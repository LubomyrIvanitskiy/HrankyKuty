import test from 'node:test'
import assert from 'node:assert/strict'
import {pack,upload} from '../docs/map/transfer.mjs'
import {unpack} from './read-reconstruction.mjs'
const code='CDEF1234ABCD'
const row={house:'892',uid:'never-export',status:'pending',payload:{kind:'Фото',date:'бл. 1988',title:'Реконструкція · Будівля №893 · X 1 · Z 2',text:'Дах і ґанок',image:{toUint8Array:()=>Uint8Array.of(255,216,255,224,0,4,1,2,255,217)}}}
test('round-trip and limited fields',async()=>{
 const f=pack(row,code),bytes=Buffer.from(await f.arrayBuffer()),{meta,photo}=unpack(bytes,code)
 assert.deepEqual(photo,Buffer.from(row.payload.image.toUint8Array()))
 assert.equal(meta.number,893)
 assert.equal(meta.year,1988)
 assert.equal(meta.approximate,true)
 assert.equal(meta.description,row.payload.text)
 assert.equal(f.name,'HK-'+code+'.jpg')
 assert.ok(!bytes.includes(row.uid))
 assert.throws(()=>unpack(bytes,'111111111111'))
 assert.throws(()=>pack({...row,status:'rejected'},code))
 assert.throws(()=>pack({...row,payload:{...row.payload,kind:'person'}},code))
})
test('private multipart, no sharing operations',async t=>{
 const f=pack(row,code)
 const mock=t.mock.method(globalThis,'fetch',async (url,opts)=>{
  assert.equal(new URL(url).hostname,'www.googleapis.com')
  assert.equal(opts.method,'POST')
  assert.equal(opts.credentials,'omit')
  const bytes=Buffer.from(await opts.body.arrayBuffer())
  assert.ok(bytes.includes(Buffer.from(await f.arrayBuffer())))
  assert.ok(!bytes.includes('permissions'))
  assert.ok(!bytes.includes('fake-token'))
  return Response.json({id:'test-id',name:f.name})
 })
 assert.equal(await upload(f,'fake-token'),'test-id')
 assert.equal(mock.mock.calls.length,1)
})
