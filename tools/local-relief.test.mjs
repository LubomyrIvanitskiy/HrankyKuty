import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/local-relief.js'
const {offset}=LocalRelief
test('Haiova above Luh, with original pond bed, dam and bridge',()=>{
 const z=-160.4-(248-216.8)*23.9/123.5
 for(const side of [-4,0,4])assert.equal(offset(248,z+side),2.35)
 for(const [x,y] of [[248,-251],[245,-236],[633,-219],[259,364],[69,-55]])assert.equal(offset(x,y),0)
 let last=0
 for(let i=-231;i<z;i++){
  const h=offset(248,i)
  assert.ok(h>=last&&h-last<.10)
  last=h
 }
})
test('road fill follows the modern context and blends into the fields',()=>{
 const lift=(x,z)=>offset(x,z)-offset(x,z,false)
 assert.ok(lift(367,456)>1.2)
 assert.ok(Math.abs(lift(367,456)-lift(370,456))<.01)
 assert.equal(lift(385,456),0)
 assert.equal(lift(69,-55),0)
 assert.equal(lift(1320,1142),0)
})
test('the terrain offset is bounded, continuous and ends inside the mapped region',()=>{
 for(let x=-1536;x<=1536;x+=8)for(let z=-1280;z<=1792;z+=8){
  const h=offset(x,z)
  assert.ok(h>=-2.2&&h<2.9)
  assert.ok(Math.abs(h-offset(x+1,z))<.3&&Math.abs(h-offset(x,z+1))<.3)
  if(x===-1536||x===1536||z===-1280||z===1792)assert.equal(h,0)
 }
})
test('the local fit preserves protected terrain and both uphill and downhill adjustments',()=>{
 // Bounds on modeled changes, not surveyed elevations.
 assert.equal(offset(459,-170),0)
 assert.ok(offset(-549,527)>.2&&offset(-800,1126)<-.5)
 assert.ok(offset(-96,-90)>.35&&offset(-267,-270)<-.2)
})
test('untrimmed disagreement is available in metres inside the computed area',()=>{
 const rms=LocalRelief.disagreement
 assert.equal(rms(1800,0),null)
 for(let x=-1200;x<1200;x+=32)for(let z=-960;z<1450;z+=32){
  assert.ok(rms(x,z)>0&&rms(x,z)<25.5)
 }
 assert.notEqual(rms(-800,1126),rms(-267,-270))
})
test('no abrupt grade change across the road shoulders or Luh',()=>{
 for(const [x,z] of [[368,464],[784,-242],[-96,-90],[-800,1126],[248,-166]]){
  for(let k=-30;k<=30;k++){
   const h=offset(x+k,z,false)
   assert.ok(Math.abs(h-offset(x+k+1,z,false))<.14)
   assert.ok(Math.abs(h-offset(x+k,z+1,false))<.14)
  }
 }
})
