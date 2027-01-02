import s01 from './s01.js?v=sv27'
import s02 from './s02.js?v=sv27'
import s03 from './s03.js?v=sv27'
import s05 from './s05.js?v=sv27'
import s06 from './s06.js?v=sv27'
import s07 from './s07.js?v=sv27'
import s08 from './s08.js?v=sv27'
import s09 from './s09.js?v=sv27'
import s10 from './s10.js?v=sv27'
import s11 from './s11.js?v=sv27'
import s12 from './s12.js?v=sv27'
import s13 from './s13.js?v=sv27'
import s14 from './s14.js?v=sv27'
import s15 from './s15.js?v=sv27'
import s16 from './s16.js?v=sv27'
import s17 from './s17.js?v=sv27'
import s18 from './s18.js?v=sv27'
import s19 from './s19.js?v=sv27'
import s20 from './s20.js?v=sv27'
import s21 from './s21.js?v=sv27'
import s22 from './s22.js?v=sv27'
import s23 from './s23.js?v=sv27'
import s24 from './s24.js?v=sv27'
import s25 from './s25.js?v=sv27'
import s26 from './s26.js?v=sv27'
import s27 from './s27.js?v=sv27'
import s28 from './s28.js?v=sv27'
import {readPatch,sectionOf} from '../patch.js?v=sv27'
// A street that is data already: the file ../../zones/rozdil/<id>.json in the words of patch.js. Without the file the town stands, only
// this street is as the map data has it.
async function data(id){
 const url=new URL('../../zones/rozdil/'+id+'.json?v=sv27',import.meta.url)
 try{
  const doc=url.protocol==='file:'?JSON.parse((await import('node:fs')).readFileSync(url)):await fetch(url).then(r=>r.ok?r.json():Promise.reject(Error(r.status)))
  return sectionOf(readPatch(doc).streets[0],id)
 }catch(e){if(url.protocol==='file:')throw e;console.warn('Вулиця '+id,e);return {id}}
}
const [s04]=await Promise.all(['s04'].map(data))
// Street sections reconstructed from the survey drive, one module per section.
// New streets come as data. Shape of a module that is still code:
//   export default {
//     id:'s01',
//     route:[[x,z],...],             // driven centreline, gets pavements and kerbs
//     pave:false,                    // no pavements along it (yards, village lanes)
//     buildings:[{at:[x,z],floors:5,front:'wbsw',...}],  // see ../block.js; at = any point inside
//     // or {at,draw(p,tools){}} for a one-off facade; outline:[...] replaces a clipped contour
//     bridges:[[[x,z],[x,z]],...],   // bridges of the map data that the props build
//     hide:[[x,z],...],              // mapped outlines to drop, e.g. the other half of a clipped one
//     props:[{at:[x,z],draw({at,ground,quad,tri,detail}){}}],
//     trees:[[x,z,height,radius],...,s24,s25,s26,s27]
//   }
// Coordinates are local metres: x=(lon-24.164)*74100, z=(lat-49.472)*111180.
export default [s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15,s16,s17,s18,s19,s20,s21,s22,s23,s24,s25,s26,s27,s28]
