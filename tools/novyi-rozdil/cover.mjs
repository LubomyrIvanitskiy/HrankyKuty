// Writes docs/map/novyi-rozdil/cover.json: where the sections draw a street of their own (see cover.js).
// Run it after any change in a section. With --check nothing is written and a difference is an error.
import {readFileSync,writeFileSync} from 'node:fs'
import sections from '../../docs/map/novyi-rozdil/sections/index.js'
import {drawSection} from '../../docs/map/novyi-rozdil/sections.js'
const file=new URL('../../docs/map/novyi-rozdil/cover.json',import.meta.url)
const X=-3800,Z=-1100,W=3200,H=2100,SUB=3,hit=new Uint8Array(W*SUB*H*SUB)
// Asphalt, slabs and concrete are grey: see laid() in hard.js. Grass and earth count only when they lie over the street.
const grey=(c,t)=>{const q=[c>>16&255,c>>8&255,c&255],m=Math.max(...q);return t>=.5&&t<.52||t!==2.25&&m-Math.min(...q)<.2*m}
function tri(a,b,c,color=0,tag=1){
 const y=[a[1],b[1],c[1]],low=Math.min(...y),high=Math.max(...y)
 if(high>.5||high-low>.25||low<(grey(color,tag)?.06:.12))return
 const P=[a,b,c].map(p=>[(p[0]-X)*SUB,(p[2]-Z)*SUB]),d=(P[1][1]-P[2][1])*(P[0][0]-P[2][0])+(P[2][0]-P[1][0])*(P[0][1]-P[2][1])
 if(Math.abs(d)<1e-6)return
 const x=P.map(p=>p[0]),z=P.map(p=>p[1]),e=-1e-6
 for(let j=Math.max(0,Math.ceil(Math.min(...z)));j<=Math.min(H*SUB-1,Math.max(...z));j++)for(let i=Math.max(0,Math.ceil(Math.min(...x)));i<=Math.min(W*SUB-1,Math.max(...x));i++){
  const u=((P[1][1]-P[2][1])*(i-P[2][0])+(P[2][0]-P[1][0])*(j-P[2][1]))/d,v=((P[2][1]-P[0][1])*(i-P[2][0])+(P[0][0]-P[2][0])*(j-P[2][1]))/d
  if(u>=e&&v>=e&&1-u-v>=e)hit[j*W*SUB+i]=1
 }
}
const quad=(a,b,c,d,...paint)=>{tri(a,b,c,...paint);tri(a,c,d,...paint)}
for(const s of sections)for(const [i,o] of (s.props||[]).entries())drawSection('section:'+s.id+':p'+i,[o.at],()=>0,quad,tri,()=>{},false,undefined,()=>null)
// A point of the net counts when the surface goes on for a third of a metre around it.
const full=(i,j)=>{for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(!hit[(j*SUB+v)*W*SUB+i*SUB+u])return false;return true}
const rows=[]
for(let j=0;j<H;j++){
 const runs=[];let on=false,n=0
 for(let i=0;i<W;i++){const q=i>0&&j>0&&full(i,j);if(q!==on){runs.push(n);n=0;on=q}n++}
 if(on)runs.push(n)
 rows.push(runs.map(n=>n.toString(36)).join(' '))
}
const text=JSON.stringify({x:X,z:Z,width:W,rows})+'\n'
if(process.argv.includes('--check')){
 if(readFileSync(file,'utf8')!==text){console.error('cover.json is old: run node tools/novyi-rozdil/cover.mjs');process.exit(1)}
}else writeFileSync(file,text)
console.log('PASS cover.json',text.length,'bytes')
