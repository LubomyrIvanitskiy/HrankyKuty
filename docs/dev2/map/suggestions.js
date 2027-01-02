// What somebody asks to change in the common world: trees, plants, fences, things and roads. Houses go by models.js.
// A request is a family request for the house "things" (firestore.rules already allow it): the words in text,
// the records, packed like a world, in image. What the editor approved is read by every map.
import {clean,connect,pack,unpack} from './worlds.js?v=8'
export const PLACE='things',PREVIEW='ask'
const kinds=new Set(['tree','plant','fence','thing','road','trail'])
// Land, water and what stands on changed ground depend on each other and cannot go one by one.
export const fit=o=>kinds.has(o?.type)&&o.species!=='ladder'&&o.level===undefined&&Array.isArray(o.at)&&!!o.life
const local=(key,value)=>{try{return value===undefined?localStorage.getItem(key):localStorage.setItem(key,value)}catch{return null}}
const store=((globalThis.sand||'')+'dev2.')+'hranky.asked'
const sign=o=>{const {branch,...rest}=o;return JSON.stringify(rest)}
const asked=()=>{try{return JSON.parse(local(store))||{}}catch{return {}}}
// The request this very change already went with, if any.
export const receipt=(world,o)=>{const q=asked()[world+'/'+o.id];return q?.sign===sign(o)?q.entry:''}
export async function ask({world,title,why,link,records}){
 const list=clean(records.filter(fit))
 if(!list.length)throw Error('Немає що надсилати.')
 const image=await pack(title,list),{D,A,db,auth}=await connect()
 const user=auth.currentUser||(await A.signInAnonymously(auth)).user
 const ref=D.doc(D.collection(db,'familyRequests')),batch=D.writeBatch(db)
 batch.set(D.doc(db,'familyLimits',user.uid),{entry:ref.id,at:D.serverTimestamp()})
 batch.set(ref,{uid:user.uid,house:PLACE,status:'pending',reason:'',created:D.serverTimestamp(),
  payload:{kind:'Нотатка',title:title.slice(0,130),text:why.slice(0,2000),date:'',from:'',to:'',now:false,source:link,image:D.Bytes.fromUint8Array(image)}})
 await batch.commit()
 const all=asked()
 for(const o of records)if(fit(o))all[world+'/'+o.id]={sign:sign(o),entry:ref.id}
 local(store,JSON.stringify(all))
}
// {status,reason} of an own request. undefined = it is not there any more.
export async function state(entry){
 const {D,db,auth}=await connect()
 if(!auth.currentUser)throw Error('login')
 const d=await D.getDocFromServer(D.doc(db,'familyRequests',entry))
 return d.exists()?d.data():undefined
}
export async function watch(show){
 const {D,db}=await connect()
 return D.onSnapshot(D.query(D.collection(db,'familyPublished'),D.where('house','==',PLACE)),async snap=>{
  if(snap.metadata.hasPendingWrites)return
  const rows=snap.docs.map(d=>d.data()).sort((a,b)=>a.published.seconds-b.published.seconds),last=new Map()
  for(const row of rows)try{
   // The later approval of the same thing counts.
   for(const o of (await unpack(row.payload.image.toUint8Array())).records)if(fit(o)){last.delete(o.id);last.set(o.id,o)}
  }catch{}
  show([...last.values()])
 },()=>{})
}
export const recordsOf=async row=>(await unpack(row.payload.image.toUint8Array())).records.filter(fit)
// The editor sees a request on the map as a world of its own, before the decision.
export function keepPreview(title,records){
 local(((globalThis.sand||'')+'dev2.')+'hranky.ask',JSON.stringify({title,records}))
 const [x,z]=records[0].at
 return './?world='+PREVIEW+'#foot/'+x.toFixed(1)+'/'+(z-14).toFixed(1)+'/0/0'
}
export function preview(){
 try{const q=JSON.parse(local(((globalThis.sand||'')+'dev2.')+'hranky.ask'));return {name:String(q.title).slice(0,30),records:clean(q.records).filter(fit)}}catch{return null}
}
