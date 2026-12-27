const assert=require('node:assert/strict')
require('../docs/map/kuty-homes.js')
const outlines={
 740:[[107.4,-71.9],[116.8,-81.6],[126.9,-72.3],[117.5,-62.6]],
 584:[[107.3,-62.7],[112.6,-66.3],[119.9,-56.1],[113.2,-51.6],[108.5,-58.1],[109.9,-59]]
}
function check(v){
 assert.ok(v.length && v.length%21===0 && v.every(Number.isFinite))
 for(let i=0;i<v.length;i+=21){
  const [a,b,c]=[0,1,2].map(j=>v[i+7+j]-v[i+j])
  const [d,e,f]=[0,1,2].map(j=>v[i+14+j]-v[i+j])
  assert.ok(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)>1e-7,'degenerate triangle '+i/21)
 }
}
for(const id of [740,584]){
 const v=[],near=[],opens=[],p=outlines[id]
 KutyHomes.house(id,p,273,270,v,near,()=>.9,opens)
 check(v);check(near)
 assert.equal(opens.filter(o=>!o.wall&&o.kind==='window').length,id===740?4:2)
 for(const [i,o] of opens.entries()){
  assert.ok(o.first>=(opens[i-1]?.end||0)&&o.end>o.first&&o.end<=v.length/21)
  assert.ok(o.wall<p.length&&o.t>0&&o.t<1&&o.high>o.low)
 }
 for(const [x,z] of p)assert.ok(v.some((t,i)=>i%7===0&&Math.hypot(t-x,v[i+2]-z)<1e-6))
}
const level=([x,z])=>271+.16*(x-110)+.15*(z+80)
const summer=[],winter=[]
let bare=0
KutyHomes.yard(summer,level)
KutyHomes.yard(winter,level,()=>bare++)
check(summer);check(winter)
assert.ok(summer.length>winter.length&&bare===11)
assert.ok(summer.length/21<4000)
console.log('Kuty: two footprints, editable windows, gate and seasonal planting OK')
