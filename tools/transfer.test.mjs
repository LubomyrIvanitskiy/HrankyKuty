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

import '../docs/map/photo-camera.js'
test('centre ray, share links and private JPEG viewpoint',async()=>{
 const c=globalThis.PhotoCamera
 const pose=c.read({x:10,y:450,z:-123,above:140,F:[0,0,1],B:[0,1,0],R:[1,0,0],lx:2,ly:1,shift:1})
 assert.deepEqual(pose,[10,450,-123,140,0,-45,2,1,1])
 assert.match(c.label(pose),/Пн 0°/)
 assert.equal(c.footHash(0,1,2,-3,.1),'foot/1.000/2.000/-3.000/0.100000')
 assert.match(c.footHash(1900,1,2,3,0),/^foot\/1900\//)
 const hash='#'+c.aerialHash(0,pose,215)
 assert.deepEqual(c.aerialTarget(hash),{year:0,x:10,y:450,z:-123,az:0,pitch:-45,range:215})
 for(const bad of [hash+'/',hash+'0',hash.replace('/450/','/NaN/'),hash.replace('/-45/','/91/')])assert.equal(c.aerialTarget(bad),null)
 const source='https://hranky-kuty.com.ua/dev/map/'+hash
 const read=async from=>unpack(Buffer.from(await pack({...row,payload:{...row.payload,from,source}},code).arrayBuffer()),code).meta.camera
 assert.deepEqual(await read(c.encode(pose)),{x:10,y:450,z:-123,aboveGround:140,azimuth:0,pitch:-45,lensX:2,lensY:1,shift:1,url:source})
 assert.equal(await read('cam1||450|-123|140|0|-45|2|1|1'),undefined)
 assert.equal(await read(''),undefined)
})
