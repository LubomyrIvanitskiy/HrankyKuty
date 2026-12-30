import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.window=globalThis
new Function(readFileSync(new URL('../docs/map/roofs.js',import.meta.url),'utf8'))()
const R=globalThis.VillageRoofs,near=(a,b,e=.02)=>assert.ok(Math.abs(a-b)<e,a+' ~ '+b)
// A gable: ridge along z at x=0, 5 high, eaves at x=±3, 2.5 high. A wall and a floor inside.
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d]
const mesh=new Float32Array([...quad([-3,2.5,-4],[0,5,-4],[0,5,4],[-3,2.5,4]),...quad([3,2.5,-4],[0,5,-4],[0,5,4],[3,2.5,4]),...quad([-2.6,0,-4],[-2.6,2.8,-4],[-2.6,2.8,4],[-2.6,0,4]),...quad([-2,.2,-3],[2,.2,-3],[2,.2,3],[-2,.2,3])])
const r=R.build(mesh),at=(x,z)=>R.top(r,x,z)
test('the top is the roof, not the floor under it',()=>{near(at(0,0),5);near(at(1.5,1),3.75);near(at(-2.9,-3),2.583);assert.equal(at(3.2,0),null)})
test('slopes, the ridge and the edge',()=>{near(R.lean(at,1.5,0)[0],-.833);near(R.lean(at,-1.5,0)[0],.833);near(R.lean(at,0,0)[0],0);near(R.lean(at,2.95,0)[0],-.833);near(R.lean(at,1,3.95)[1],0)})
test('a ladder reaches over the eave and stands outside',()=>{
 const shut=(x,z)=>Math.abs(x)<2.9&&Math.abs(z)<4.3
 for(const turn of [Math.PI/2,Math.PI/2+.3,Math.PI/2-.3]){
  const l=R.ladder(at,()=>0,shut,-3.6,0,turn)
  assert.ok(l);near(l.turn,Math.PI/2,.06);assert.ok(l.height>3.4&&l.height<3.8);assert.ok(l.at[0]<-3.5)
  // No part of it goes through the roof.
  for(let k=0;k<=1;k+=.02){const x=l.at[0]+Math.sin(l.turn)*l.depth*k,z=l.at[1]+Math.cos(l.turn)*l.depth*k,h=at(x,z);assert.ok(h===null||l.height*k>h-.03,k+' '+h)}
 }
 assert.equal(R.ladder(at,()=>0,shut,-7,0,Math.PI/2),null)
})
