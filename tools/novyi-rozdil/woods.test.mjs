// node tools/novyi-rozdil/woods.test.mjs : trees of the woods have numbers and make way, islands are land.
import {bothZones} from '../zone-files.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack,pack,covers} from '../../docs/map/novyi-rozdil/woods.js'
import {mesh} from '../../docs/map/novyi-rozdil/mesh.js?v=sv27'
import '../../docs/map/novyi-rozdil/filmed.js?v=sv27'
import {area} from '../../docs/map/novyi-rozdil/data.js'
import '../../docs/map/world.js'
import '../../docs/map/water.js'
const map=new URL('../../docs/map/',import.meta.url),read=f=>readFileSync(new URL(f,map))
const trees=unpack(new Uint8Array(read('novyi-rozdil/woods.bin')).buffer),world=TimeWorld.open(bothZones())
assert.ok(trees.length>15000&&trees.every(t=>covers(...t.at)&&t.height>5&&t.height<11))
assert.deepEqual(unpack(pack(trees.slice(0,50).map(t=>[...t.at,t.height])).buffer),trees.slice(0,50))
assert.ok(world.get('nw'+trees.length)&&!world.get('nw'+(trees.length+1)))
const later=world.set('nw7',{life:false},{from:2015,src:'film'})
assert.ok(later.on('nw7',2012)&&later.gone('woods.rozdil',2016).has(6)&&!world.on('nw7',1962))
const t=trees[6],row=['grove','',t.height,0,[t.at],t.id],draw=thing=>mesh([row],()=>0,false,()=>false,undefined,[],thing).length
let asked;assert.ok(draw((kind,at,about,id)=>{asked=id;return false})>0);assert.equal(asked,'nw7');assert.equal(draw(()=>true),0)
// A lake with an island is one ring that goes there and back.
const within=(p,x,z)=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes}return yes}
const lakes=JSON.parse(read('novyi-rozdil/lakes.json')).filter(([p])=>p.some((_,i)=>VillageWater.bridge(p,i)))
assert.equal(lakes.length,2)
for(const [[x,z],[u,v]] of [[[-1553,-95],[-1575,-95]],[[-2088,499],[-2088,540]]]){
 const [ring,idx,level]=lakes.find(([p])=>within(p,u,v));assert.ok(!within(ring,x,z))
 let sum=0;for(let i=0;i<idx.length;i+=3)sum+=Math.abs(area([0,1,2].map(k=>ring[idx[i+k]])));assert.ok(Math.abs(sum-Math.abs(area(ring)))<1)
 const {bed}=VillageWater.pond(ring,()=>level+.3,{at:level,isle:1.2}),h=(a,b)=>level+.3+bed.cells[(Math.round(b)-bed.corner[1])*bed.size[0]+Math.round(a)-bed.corner[0]]/100
 assert.ok(h(x,z)>level+1&&h(x,z)<level+1.2&&h(u,v)<level-1,h(x,z)+' '+h(u,v)+' '+level)
}
// A change of a row belongs to a row of the same set, or the map does not open.
for(const s of world.doc.sets)for(const id in s.over||{}){const o=world.get(id);assert.ok(o?.type===s.type,s.id+' has no '+id)}
// The islands are raised, and what people remember says so.
assert.ok(world.get('nt2270').life[0].src==='memory'&&world.on('no233',2020)&&!world.on('no233',2000))
console.log('woods ok · '+trees.length+' trees, '+lakes.length+' islands')
