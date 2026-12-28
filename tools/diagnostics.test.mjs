import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {classify,journal,stages,reasons,statuses} from '../docs/map/diagnostics.mjs'
test('restricted categories and no payload data',()=>{
 assert.deepEqual(classify('drive',{status:403,reason:'SERVICE_DISABLED',message:'secret'}),{stage:'drive',reason:'SERVICE_DISABLED',http:403})
 assert.deepEqual(classify('drive',{status:893,reason:'abc123',stack:'url'}),{stage:'drive',reason:'unknown',http:0})
 assert.equal(classify('unknownStage'),null)
 assert.equal(classify('share',{name:'AbortError'}),null)
 const rules=readFileSync(new URL('../docs/map/diagnostics.rules.txt',import.meta.url),'utf8')
 for(const list of [stages,reasons,statuses])assert.ok(rules.includes(JSON.stringify(list).replaceAll('"',"'").replaceAll(',',', ')))
 assert.ok(readFileSync(new URL('../docs/map/firestore.rules.txt',import.meta.url),'utf8').includes(rules))
})
test('bounded writes, retry denied requests without blocking photos',async()=>{
 const calls=[]
 const report=journal({setDoc:async(key,row)=>{calls.push([key,row]);if(calls.length===1)throw Error()},doc:(_,collection,key)=>collection+'/'+key,serverTimestamp:()=>1},{})
 const e={status:403,reason:'SERVICE_DISABLED',token:'private'}
 assert.equal(await report('drive',e),'local')
 assert.equal(await report('drive',e),'saved')
 assert.equal(await report('drive',e),'recent')
 assert.equal(calls.length,2)
 assert.deepEqual(calls[1],['devDiagnostics/drive-SERVICE_DISABLED',{at:1,http:403,stage:'drive',reason:'SERVICE_DISABLED'}])
})
