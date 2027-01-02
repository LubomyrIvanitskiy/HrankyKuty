import {readPatch,sectionOf} from '../patch.js?v=sv28'
// The filmed streets of Novyi Rozdil. All of them are data: zones/rozdil/<id>.json in the words of patch.js, the same words that a patch from
// somebody else is written in. Their order never changes: the numbers of their trees, fences and poles in zones/rozdil.json depend on it.
const ids=Array.from({length:28},(_,i)=>'s'+String(i+1).padStart(2,'0'))
// Without its file a street is as the map data has it.
async function data(id){
 const url=new URL('../../zones/rozdil/'+id+'.json?v=sv28',import.meta.url)
 try{
  const doc=url.protocol==='file:'?JSON.parse((await import('node:fs')).readFileSync(url)):await fetch(url).then(r=>r.ok?r.json():Promise.reject(Error(r.status)))
  return sectionOf(readPatch(doc).streets[0],id)
 }catch(e){if(url.protocol==='file:')throw e;console.warn('Вулиця '+id,e);return {id}}
}
export default await Promise.all(ids.map(data))
