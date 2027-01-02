// The streets of the map data make way for the filmed ones, and cover.json is the newest.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {setCover,covered,bare} from '../../docs/map/novyi-rozdil/cover.js'
execFileSync(process.execPath,[new URL('cover.mjs',import.meta.url).pathname,'--check'],{stdio:'inherit'})
const out=[],quad=(...a)=>out.push(a),q=(l,r)=>[[l,.13,2],[l,.13,3],[r,.13,3],[r,.13,2]]
bare(quad)(...q(1,2));assert.equal(out.length,1,'without the file all stays')
setCover({x:0,z:0,width:20,rows:Array(6).fill('5 a 5')})
assert.ok(covered(6,2.5)&&!covered(4.5,2.5)&&!covered(14.5,2.5)&&!covered(6,40))
out.length=0;const pen=bare(quad)
pen(...q(6,8));assert.equal(out.length,0)
pen(...q(1,3));assert.equal(out[0][0][1],.13)
pen(...q(3,8));assert.ok(out[1][0][1]===.13&&out[1][2][1]<0,'goes down under the filmed street')
setCover(JSON.parse(readFileSync(new URL('../../docs/map/novyi-rozdil/cover.json',import.meta.url))))
assert.ok(covered(-687,-160)&&covered(-1215,-214)&&!covered(-1500,500))
console.log('ok: cover')
