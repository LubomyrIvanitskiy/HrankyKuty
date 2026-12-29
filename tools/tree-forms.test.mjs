import assert from 'node:assert/strict'
import '../docs/map/tree-forms.js'
const {kinds,order,build}=TreeForms
assert.deepEqual([...order].sort(),Object.keys(kinds).sort())
for(const species of order)for(const leafless of [false,true])for(const detail of [.4,1]){
 const {height,width}=kinds[species],v=build([],{x:10,y:100,z:-5,height,width,species,seed:.3,leafless,detail})
 assert.ok(v.length%21===0&&v.every(Number.isFinite),species)
 let top=0,low=1e9,out=0,leaves=0
 for(let i=0;i<v.length;i+=7){
  const r=v[i+6]<-10?-10-v[i+6]:0;leaves+=r>0
  top=Math.max(top,v[i+1]+r-100);low=Math.min(low,v[i+1]-r-100);out=Math.max(out,Math.hypot(v[i]-10,v[i+2]+5)+r)
  if(r)assert.equal(Math.floor(v[i+5]/4),kinds[species].tone)
  else assert.ok(v[i+6]>=0)
 }
 assert.ok(top>height*.85&&top<height*1.16,species+' top '+top+'/'+height)
 assert.ok(out>width*.3&&out<width*.78+.8,species+' width '+out*2+'/'+width)
 assert.equal(leaves===0,leafless&&!kinds[species].evergreen)
 if(leaves)console.log(species,detail,'tri',v.length/21,'low',low.toFixed(1))
}
console.log('Tree forms OK')
