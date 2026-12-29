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
  assert.ok(h>=-.53&&h<2.9)
  assert.ok(Math.abs(h-offset(x+1,z))<.3&&Math.abs(h-offset(x,z+1))<.3)
  if(x===-1536||x===1536||z===-1280||z===1792)assert.equal(h,0)
 }
})
test('shared slope signals and protected terrain survive regeneration',()=>{
 // Bounds on modeled changes, not surveyed elevations.
 assert.equal(offset(459,-170),0)
 assert.ok(offset(-549,527)>.2&&offset(-758,1088)<-.2)
 assert.ok(Math.abs(offset(686,893,false))<.1)
 assert.ok(Math.abs(offset(979,1008,false))<.1)
})
