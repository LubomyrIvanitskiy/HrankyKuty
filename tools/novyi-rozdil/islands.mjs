// Islands of the lakes: holes in the map data, cut into docs/map/novyi-rozdil/lakes.json.
// node tools/novyi-rozdil/islands.mjs [folder with cached 14-<x>-<y>.pbf tiles]     run it after lakes.py
// The outline of such a lake runs along its shore, over to the island, around it and back on the same way. So everything
// that asks whether a point is inside one ring gets the right answer: the island is land.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {grid,reader,value,delta,point,area} from '../../docs/map/novyi-rozdil/data.js'
const here=new URL('../../docs/map/novyi-rozdil/',import.meta.url),utf=new TextDecoder(),dir=process.argv[2],{hypot,abs}=Math
const lakes=JSON.parse(readFileSync(new URL('lakes.json',here))),holes=[]
for(const {x,y} of grid(JSON.parse(readFileSync(new URL('city.json',here))).bounds)){
 const file=dir&&dir+'/14-'+x+'-'+y+'.pbf'
 const tile=file&&existsSync(file)?readFileSync(file):await (await fetch('https://tiles.openfreemap.org/planet/latest/14/'+x+'/'+y+'.pbf')).arrayBuffer()
 reader(new Uint8Array(tile)).fields((id,layer)=>{
  if(id!==3)return
  let name,extent=4096;const features=[]
  reader(layer).fields((k,b)=>{if(k===1)name=utf.decode(b);if(k===2)features.push(b);if(k===5)extent=b})
  if(name==='water')for(const raw of features)reader(raw).fields((k,geom)=>{
   if(k!==4)return
   let u=0,v=0,path;const r=reader(geom)
   while(r.more()){const n=r.num(),cmd=n&7;for(let i=0;i<(n>>>3)&&cmd<7;i++){u+=delta(r.num());v+=delta(r.num());if(cmd===1)holes.push(path=[]);path.push(point(x+u/extent,y+v/extent).map(q=>Math.round(q*10)/10))}}
  })
 })
}
const within=(p,x,z)=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes}return yes}
function ears(p){
 const left=p.map((_,i)=>i),out=[],s=Math.sign(area(p)),cross=(a,b,c)=>s*((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),same=(a,b)=>a[0]===b[0]&&a[1]===b[1]
 for(let i=0,miss=0;left.length>2&&miss<=left.length;){
  i%=left.length
  const n=left.length,t=[left[(i+n-1)%n],left[i],left[(i+1)%n]],[a,b,c]=t.map(k=>p[k])
  if(cross(a,b,c)>0&&!left.some(k=>{const q=p[k];return !same(q,a)&&!same(q,b)&&!same(q,c)&&cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0})){out.push(...t);left.splice(i,1);miss=0}else{i++;miss++}
 }
 return out
}
let n=0
for(const hole of holes.filter(p=>area(p)>20))for(const lake of lakes){
 const ring=lake[0]
 if(!hole.every(([x,z])=>within(ring,x,z)))continue
 let best=[Infinity]
 ring.forEach(([x,z],i)=>hole.forEach(([u,v],j)=>{const d=hypot(x-u,z-v);if(d<best[0])best=[d,i,j]}))
 const [,i,j]=best,turned=[...hole.slice(j),...hole.slice(0,j+1)];if(area(ring)*area(hole)>0)turned.reverse()
 const next=[...ring.slice(0,i+1),...turned,...ring.slice(i)],idx=ears(next)
 let sum=0;for(let k=0;k<idx.length;k+=3)sum+=abs(area([0,1,2].map(m=>next[idx[k+m]])))
 if(abs(sum-abs(area(ring))+area(hole))>1)throw Error('triangles cover '+sum+' of '+(abs(area(ring))-area(hole)))
 lake[0]=next;lake[1]=idx;n++;console.log('island',hole[0],Math.round(area(hole)),'m2, bridge',best[0].toFixed(1),'m')
}
if(n)writeFileSync(new URL('lakes.json',here),JSON.stringify(lakes))
console.log(n+' islands cut')
