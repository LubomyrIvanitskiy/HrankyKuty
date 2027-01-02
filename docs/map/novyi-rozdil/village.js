// Streets from JSON patches in the village. Its houses, trees and fences are objects with a history of their own, so a
// patch changes them from the year of its film on and never puts a second house over the first. What is new there
// (fences, poles, paths, trees of the patch) is drawn by scene.js as in any other settlement.
import {sectionOf,sinceOf} from './patch.js?v=sv28'
import {makeStreets} from './streets.js?v=sv28'
import {inside,fill} from './mesh.js?v=sv28'
import {area} from './data.js?v=sv28'
const bounds=p=>[0,1].map(k=>Math.min(...p.map(a=>a[k]))).concat([0,1].map(k=>Math.max(...p.map(a=>a[k]))))
// How a patch draws one house: [far, near], seven numbers for each point, as all meshes of the map.
function draw(streets,id,outline,ground){
 return [false,true].map(detail=>{
  const out=[],tri=(a,b,c,col,tag=1,s=1)=>{for(const v of [a,b,c])out.push(...v,(col>>16)*s/255,(col>>8&255)*s/255,(col&255)*s/255,tag)}
  const quad=(a,b,c,d,...ink)=>{tri(a,b,c,...ink);tri(a,c,d,...ink)}
  streets.drawSection(id,outline,ground,quad,tri,fill,detail)
  return out
 })
}
// houses: outlines by number, null where a patch may not touch. rows: {id, year, lists, floors}, gone: {id, year}, missed: places without a house.
export function housesOf(patches,houses,ground,year){
 const boxes=houses.map(p=>p&&bounds(p)),at=([x,z])=>houses.findIndex((p,i)=>p&&x>=boxes[i][0]&&x<=boxes[i][2]&&z>=boxes[i][1]&&z<=boxes[i][3]&&inside(p,x,z))
 const rows=[],gone=[],missed=[]
 for(const patch of patches)for(const s of patch.streets){
  const since=sinceOf(patch)||year,streets=makeStreets([sectionOf(s,'v')])
  s.buildings.forEach((b,i)=>{
   const id=at(b.at)
   if(id<0){missed.push(b.at);return}
   // Walls look outwards only if the outline runs clockwise.
   const p=b.outline||houses[id],outline=area(p)>0?p.slice().reverse():p
   rows.push({id,year:since,lists:draw(streets,'section:v:b'+i,outline,ground),floors:b.floors||1,name:patch.name})
  })
  for(const q of s.hide){const id=at(q);if(id>=0)gone.push({id,year:since})}
 }
 return {rows,gone,missed}
}
// Trees and fences that make way because the patch lists the real ones: {trees:[[row, year]], fences:[[row, year]]}.
// canopy: x, z, height for each tree. fences: lines.
export function clearedBy(patches,canopy,fences,year){
 const out={trees:[],fences:[]},planted=new Set(['tree','birch','willow','spruce','thuja'])
 for(const patch of patches)for(const s of patch.streets){
  if(!(s.route?.length>1))continue
  const since=sinceOf(patch)||year,{near}=makeStreets([sectionOf(s,'v')]),has=kind=>s.things.some(kind)
  const wood=s.clear??(has(o=>planted.has(o.kind))?20:0),yard=has(o=>o.kind==='fence'||o.kind==='hedge')?s.clear??20:0
  if(wood)for(let i=0;i<canopy.length;i+=3)if(near(canopy[i],canopy[i+1],wood))out.trees.push([i/3,since])
  // A fence goes if most of it lies at the street. One that only begins there and runs into the yards stays.
  if(yard)fences.forEach((line,i)=>{
   let all=0,here=0
   for(let j=1;j<line.length;j++){const [a,b]=line[j-1],[c,d]=line[j],n=Math.ceil(Math.hypot(c-a,d-b)/2)||1;for(let k=0;k<n;k++){all++;if(near(a+(c-a)*(k+.5)/n,b+(d-b)*(k+.5)/n,yard))here++}}
   if(all&&here>all/2)out.fences.push([i,since])
  })
 }
 return out
}
