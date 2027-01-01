import {backupData,matchFile} from '../../../docs/annotator/recovery.js'
import {camera,pathInfo,progress} from '../../../docs/annotator/sync.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
for(const line of fs.readFileSync('test.jsonl','utf8').trim().split('\n')){
 const d=JSON.parse(line),a=backupData(d);matchFile(a,d.original,"video/mp4")
 const r=JSON.parse(a.ride);console.log(a.title,d.points.length,r.marks.length,r.keys.length,r.shots.length)
 if(d.points.length){
 assert.equal(r.shots.length,1);assert.deepEqual(camera(r.keys,4),[0,.25])
 assert.equal(progress(r.marks,15,20),1);assert(Math.abs(pathInfo(d.points).car(.5)[2]-Math.PI/2)<1e-6)
 }else assert(r.draft)
}
