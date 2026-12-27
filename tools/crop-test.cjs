const assert=require('node:assert/strict')
const s=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
const {hypot,floor,sin,cos,min,max,imul}=Math
const brickView=false,hx=0,hz=0,village={lanes:[]},buf=v=>v
const surface=(x,z)=>245+.08*x-.13*z
let rich=false,leafless=false
const build=eval('(()=>{'+s.match(/function hash\(x,z\).*$/m)[0]+'\n'+s.slice(s.indexOf('function detailBlock('),s.indexOf('function drawClose('))+';return detailBlock})()')
for(const kind of [0,1,2,3,4]){
 const items=[{ridge:[520,-68,2.4,3.2,kind]}]
 const {b,n}=build(items)
 assert.ok(n<=6+36*3&&b.every(Number.isFinite))
 assert.deepEqual(build(items).b,b)
 const perPlant=kind===4?36:24
 if(!kind)assert.equal(n,6)
 else assert.equal(n,6+perPlant*(kind===4?3:4))
 for(let i=6;i<n;i+=perPlant){
  const vertex=k=>b.slice((i+k)*7,(i+k)*7+3)
  const [x,top,z]=vertex(2)
  assert.ok(vertex(0)[1]<surface(x,z)&&top>surface(x,z))
  for(let j=6;j<perPlant;j+=6){
   const [u,y,w]=vertex(j)
   assert.equal(u,x);assert.equal(w,z)
   assert.ok(y>surface(x,z)&&y<top)
   assert.deepEqual(vertex(j+1),vertex(j+3))
   assert.deepEqual(vertex(j+2),vertex(j+4))
  }
 }
 leafless=true;assert.equal(build(items).n,0);leafless=false
 rich=true;assert.ok(build(items).b.every(Number.isFinite));rich=false
}
console.log('Connected crops, terrain anchoring, winter, texture mode and geometry budget OK')
