// Houses and fences that the pencil carries: the rules in map.js that need no picture.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../docs/map/map.js',import.meta.url),'utf8')
const take=name=>{const a=src.search(new RegExp('^function '+name+'\\(','m'));assert(a>=0,name);return src.slice(a,src.indexOf('\n}\n',a)+3)}
const line=name=>{const a=src.search(new RegExp('^const '+name+'=','m'));assert(a>=0,name);return src.slice(a,src.indexOf('\n',a))}
const make=new Function('surface','hx','hz','TOWN','const {min,max,hypot}=Math,{cos,sin}=Math\n'+take('carry')+take('carryMesh')+line('houseKey')+'\n'+line('isHouse')+'\n'+line('houseOf')+'\nreturn {carry,carryMesh,houseKey,isHouse,houseOf}')
const slope=(x,z)=>200+x/10,{carry,carryMesh,houseKey,isHouse,houseOf}=make(slope,0,0,100000)
// A number of a house and its name in the world lead to each other.
for(const id of [0,921,100001,102024])assert.equal(houseOf(houseKey(id)),id)
assert(isHouse('b922')&&isHouse('nr26')&&!isHouse('nf3')&&!isHouse('tree.own.b1'))
// Turned about its own middle, then put where the finger left it. No length changes.
const put=carry([10,20],{at:[50,60],turn:90}),near=(a,b)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<1e-9))
near(put([10,20]),[50,60]);near(put([13,20,7]),[50,57,7])
near(carry([10,20],{at:[10,20]})([1,2]),[1,2])
// The house comes down to the land of its new place.
const ring=[[8,18],[12,18],[12,22],[8,22]],v=ring.flatMap(([x,z])=>[x,201,z,0,0,0,0]).concat([10,207,20,0,0,0,0])
const to=carry([10,20],{at:[110,20]}),mesh=Float32Array.from(v);carryMesh([mesh],ring,to,false)
assert(Math.abs(mesh[29]-217)<1e-3&&mesh[28]===110)
// Every fence of the village has a name that the pencil knows, and the town's fences win nothing over them.
for(const part of ['yardFences()','fencesNow()','layFence(v,o)'])assert(src.includes(part),part)
console.log('PASS carry')
