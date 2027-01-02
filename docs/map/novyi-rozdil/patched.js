// Streets from JSON patches in the living town: what the film says (film.js), and over it what the patches say.
import {film} from './film.js?v=sv27'
import {makeStreets} from './streets.js?v=sv27'
import {sectionsOf} from './patch.js?v=sv27'
import {partOf} from './parts.js'
import {tree} from './props.js?v=sv27'
// year: which year is shown. A patch with a date is there only from the year of its film on.
const shown=(sections,year)=>sections.filter(s=>!s.since||!year||year>=s.since)
export function addPatches(patches,year=()=>0){
 const all=sectionsOf(patches),was={...film},own=id=>id.startsWith('section:~'),every=makeStreets(all),kept=new Map()
 const now=()=>{const list=shown(all,year()),key=list.map(s=>s.id).join();if(!kept.has(key))kept.set(key,questions(list));return kept.get(key)}
 Object.assign(film,{
  near:(x,z,r)=>was.near(x,z,r)||now().mine.near(x,z,r),
  driven:(x,z,dx,dz)=>was.driven(x,z,dx,dz)||now().bare.driven(x,z,dx,dz),
  clear:(x,z)=>was.clear(x,z)||now().clears.some(([r,s])=>s.near(x,z,r)),
  winter:(x,z,r)=>was.winter(x,z,r)||now().winter.near(x,z,r),
  identify(rows,cell){
   const out=was.identify(rows,cell),held=new Map()
   // A patch may describe a house that the film has already: the later word counts.
   for(const row of rows)if(row[0]==='b'&&row[5]){held.set(row,row[5]);row[5]=undefined}
   const names=new Map(rows.filter(r=>r[0]==='b').map(r=>[r,partOf([,,,,r[4],held.get(r)])[0]]))
   now().mine.claim(rows,cell.box)
   for(const row of rows)if(row[0]==='b'){if(row[5])row[6]=names.get(row);else if(held.has(row))row[5]=held.get(row)}
   return out
  },
  deciduous:film.filmed?was.deciduous:(o,h,r,ground,tri,detail,more,thing)=>tree({ground,tri,detail,thing},o,{h,r}),
  drawSection:(id,...rest)=>(own(id)?every:was).drawSection(id,...rest)
 })
}
// The streets that answer in one year.
function questions(sections){
 const mine=makeStreets(sections)
 const winter=makeStreets(sections.filter(s=>s.street.winter))
 // Where the trees of a street are listed, those that the map data would plant along it are left out.
 const clears=sections.map(s=>[s.street.clear??(s.street.trees?.length||s.street.things.flatMap(o=>o.things||[o]).some(o=>['tree','birch','willow','spruce','thuja'].includes(o.kind))?20:0),makeStreets([s])]).filter(([r])=>r>0)
 // A street with "pave":false lays its own pavements.
 const bare=makeStreets(sections.filter(s=>s.pave===false))
 return {mine,winter,clears,bare}
}
