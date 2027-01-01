import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import '../docs/map/physics.js'
await import('../docs/map/villagers.js')
await import('../docs/map/farm.js')
await import('../docs/map/carolers.js')
const {cast,create,step,words,songs,heard,ear,chords,reeds,plays}=globalThis.Carolers
// Three houses north of a road; a path is a strip of triangles, as in villagers.test.mjs.
const strip=[[29,2],[31,2],[30,6],[31,2],[30,6],[32,6],[30,6],[32,6],[31,12]],house=[[28,10],[34,10],[34,20],[28,20]]
const at=(x,l)=>l.map(p=>[p[0]+x,p[1]]),data={roads:[[4.6,[[0,0],[60,0],[120,0]]]],paths:[0,30,60].map(x=>({path:at(x,strip),walls:at(x,house)}))}
const stops=[[2,0],[118,0]]
test('they stop at every house, sing there and go on',()=>{
 const w=create(data,stops);assert.equal(w.calls.length,3)
 const sung=new Set(),lines=new Set()
 for(let i=0;i<16000;i++){
  step(w,.1,{})
  for(const p of w.all)assert(Number.isFinite(p.x+p.z+p.a))
  if(w.sing>0){sung.add(w.next);lines.add(words(w))}else assert.equal(words(w),'')
 }
 assert.equal(sung.size,3);assert([...lines].some(t=>/пане господарю/.test(t))&&[...lines].some(t=>/Христос народився/.test(t)));assert(lines.size>18&&!lines.has(undefined))
})
test('at the door everybody has a place and looks at the door',()=>{
 const w=create(data,stops)
 for(let i=0;i<4000&&!(w.sing>0&&heard(w)>15);i++)step(w,.1,{})
 assert(w.sing>0)
 w.all.forEach((p,i)=>{assert.equal(p.clip,p.plays&&!plays(w)?'rest':'idle');assert(Math.cos(p.a-w.calls[w.next].a)>.9);w.all.slice(i+1).forEach(q=>assert(Math.hypot(p.x-q.x,p.z-q.z)>.5))})
})
test('they do not go through a closed gate, nor stand in a wall',()=>{
 assert(create(data,stops).calls.every(c=>c.at[1]>6.5))
 const wall=(x,z)=>Math.abs(z-6)<.3,w=create({...data,wall},stops);assert.equal(w.calls.length,3)
 for(const c of w.calls){assert(c.at[1]<5.7);for(const [x,z] of c.spots)assert(!wall(x,z))}
})
test('they wait for a guest who stands in the way',()=>{
 const w=create(data,stops),b=w.all[0];for(let i=0;i<20;i++)step(w,.1,{})
 const s=w.s;for(let i=0;i<50;i++)step(w,.1,{you:[b.x+Math.sin(b.a),b.z+Math.cos(b.a)]});assert(w.s-s<.6)
})
test('all models are there, with the walk, the singing and the hand for the star',async()=>{
 for(const kind of [...cast.map(p=>p.kind),'star']){
  const b=await readFile(new URL('../docs/map/carolers/'+kind+'.bin',import.meta.url)),m=globalThis.Farm.decode(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
  assert(m.n>50&&m.k>100&&m.clips.idle,kind);if(kind!=='star')assert(m.clips.walk.n>5&&m.clips.walk.speed>.5,kind)
  if(kind==='boy')assert(m.marks.hand!==undefined)
 }
})
test('every recording is there and its lines go in order',async()=>{
 for(const {file,time,lines,wish} of songs){
  const b=await readFile(new URL('../docs/map/carolers/'+file+'.mp3',import.meta.url));assert(Math.abs(b.length*8/56000-time)<2.5,file+' '+b.length*8/56000)
  assert.equal(lines[0][0],0);assert(wish);lines.forEach(([t,text],i)=>assert(text&&t<time&&(!i||t>lines[i-1][0]+2)))
 }
})
test('the singing tells where to go: louder near, left and right, duller behind',()=>{
 // Looking north: the right hand is east.
 const R=[1,0,0],at=(x,z)=>ear(x,z,Math.hypot(x,z),R)
 assert(at(0,10).loud>at(0,60).loud&&at(0,60).loud>at(0,150).loud&&at(0,150).loud>.01);assert.equal(at(0,240).loud,0)
 assert(at(50,0).side>.8&&at(-50,0).side<-.8&&Math.abs(at(0,50).side)<1e-9)
 assert(at(0,-40).clear<.6*at(0,40).clear)
})
test('the accordion plays only to carols whose chords are known, and rests with shut bellows at the others',()=>{
 for(const [file,list] of Object.entries(chords)){
  const s=songs.find(s=>s.file===file);assert(s&&list[0][0]===0);list.forEach(([t,r,q],i)=>assert(t<s.time&&r>-2&&r<14&&(q===0||q===1)&&(!i||t>list[i-1][0])))
  for(const c of list){const f=reeds(c);assert(f.length===5&&f.slice(2).every(v=>v>219&&v<441));assert(Math.abs(12*Math.log2(f[4]/f[0])%12-7)<1e-6)}
 }
 const w=create(data,stops),seen={}
 for(let i=0;i<16000;i++){step(w,.1,{});const t=heard(w),p=w.all.find(p=>p.plays);if(t>12&&t<30&&p.v===0&&p.mix===undefined)(seen[songs[w.song%songs.length].file]??=new Set()).add(p.clip)}
 for(const s of songs)if(seen[s.file])assert.deepEqual([...seen[s.file]],[chords[s.file]?'idle':'rest'],s.file)
 assert(Object.keys(seen).length>5)
})
