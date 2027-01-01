// The roads of the village and the streets of the town make one net.
import assert from 'node:assert/strict'
import {net} from '../../docs/map/novyi-rozdil/net.js'
const street=(x,z,X,Z,r=2.8)=>({x,z,dx:X-x,dz:Z-z,r})
const roads=[[6,[[0,0],[100,0]]],[2,[[0,50],[9,50]]]]
const lines=net(roads,[
 street(0,2,100,2),              // the same road in the other survey: left out
 street(-200,5,-5,5),            // ends beside the road of the village: joined
 street(-200,5,-200,100),street(-200,60,-120,60), // the second one starts in the middle of the first
 street(-120,60.4,-50,60),       // two tiles, almost the same point
])
const at=new Map();for(const [w,[a,b]] of lines){assert.ok(w>=2.8);for(const [p,q] of [[a,b],[b,a]]){const k=p.join();at.set(k,[...at.get(k)||[],q.join()])}}
const seen=new Set(['100,0']),todo=[...seen];while(todo.length)for(const q of at.get(todo.pop()))if(!seen.has(q)){seen.add(q);todo.push(q)}
assert.equal(seen.size,at.size,'everything can be reached')
assert.ok(!at.has('0,2'));assert.equal(at.get('-200,60').length,3);assert.ok(at.has('-50,60'))
assert.deepEqual(net(roads,[]),[[6,[[0,0],[100,0]]]])
console.log('PASS net')
