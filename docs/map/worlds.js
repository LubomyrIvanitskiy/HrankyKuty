// Worlds in the cloud. A world is everything one person changed. It lives in the browser until its
// owner uploads it. A name and a key made here open it again anywhere: the address of the document,
// the secret for private contents and the proof of ownership all come from these two.
// Nobody can restore a lost key. The rules are in firestore.rules.txt.
import {firebaseConfig} from '../dialect/community-config.js'
const utf=new TextEncoder(),MAX=700000,WHOLE=12000000
const hex=b=>[...b].map(n=>n.toString(16).padStart(2,'0')).join('')
export const tidy=s=>String(s).normalize('NFC').replace(/\s+/g,' ').trim()
export const digits=s=>String(s).replace(/\D/g,'')
// 16 digits: easy to dictate and to type with any keyboard.
export function newKey(){
 let s=''
 while(s.length<16)for(const n of crypto.getRandomValues(new Uint8Array(24)))if(n<250&&s.length<16)s+=n%10
 return s
}
export const spaced=key=>key.replace(/(.{4})(?=.)/g,'$1 ')
export async function secrets(name,key){
 const base=await crypto.subtle.importKey('raw',utf.encode(digits(key)),'PBKDF2',false,['deriveBits'])
 const salt=utf.encode('hranky-kuty.world.1|'+tidy(name).toLocaleLowerCase('uk'))
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,256)
 const root=await crypto.subtle.importKey('raw',bits,{name:'HMAC',hash:'SHA-256'},false,['sign'])
 const part=async what=>new Uint8Array(await crypto.subtle.sign('HMAC',root,utf.encode(what)))
 const proof=hex(await part('proof'))
 return {
  id:hex(await part('id')).slice(0,32),proof,
  lock:hex(new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode(proof)))),
  box:await crypto.subtle.importKey('raw',await part('box'),'AES-GCM',false,['encrypt','decrypt'])
 }
}
// Someone else wrote what comes from the cloud. Only known fields with plain numbers and short words pass.
const fields=new Set(['id','type','parent','species','at','height','width','turn','depth','flow','summer','level','drawn','corner','size','cells','skin','bores','gaps','life','outline','soft'])
const inner=new Set(['from','to','v','till','src'])
function plain(v,long){
 if(v===null||typeof v==='boolean')return true
 if(typeof v==='number')return Number.isFinite(v)&&Math.abs(v)<1e6
 if(typeof v==='string')return long?v.length<400000&&!/[<>"]/.test(v):v.length<80&&/^[\w.-]*$/.test(v)
 if(Array.isArray(v))return v.length<2000&&v.every(q=>plain(q,long))
 return typeof v==='object'&&Object.keys(v).every(k=>inner.has(k)&&plain(v[k],long))
}
export function clean(list){
 if(!Array.isArray(list)||list.length>5000)throw Error('Незрозумілий світ')
 const out=[]
 for(const o of list){
  if(!o||typeof o!=='object'||typeof o.id!=='string'||!o.id)continue
  const q={}
  for(const k of fields)if(o[k]!==undefined)q[k]=o[k]
  if(Object.keys(q).every(k=>plain(q[k],k==='cells'||k==='skin')))out.push(q)
 }
 return out
}
async function squeeze(data,way){
 const reader=new Blob([data]).stream().pipeThrough(way).getReader(),parts=[]
 let size=0
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  size+=value.length
  if(size>WHOLE){reader.cancel().catch(()=>{});throw Error('Світ завеликий')}
  parts.push(value)
 }
 return new Uint8Array(await new Blob(parts).arrayBuffer())
}
export async function pack(name,records,box,houses){
 const text=JSON.stringify({format:'hranky.branch',version:1,name:tidy(name),objects:clean(records),houses})
 let data=await squeeze(utf.encode(text),new CompressionStream('gzip'))
 if(box){
  const iv=crypto.getRandomValues(new Uint8Array(12)),hidden=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},box,data))
  data=new Uint8Array(12+hidden.length);data.set(iv);data.set(hidden,12)
 }
 if(data.length>MAX)throw Error('Світ завеликий для хмари')
 return data
}
export async function unpack(data,box){
 if(box)data=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},box,data.slice(12)))
 const doc=JSON.parse(new TextDecoder().decode(await squeeze(data,new DecompressionStream('gzip'))))
 if(doc?.format!=='hranky.branch'||doc.version!==1||typeof doc.name!=='string')throw Error('Незрозумілий світ')
 // The houses are checked by world-houses.js, which knows their geometry.
 return {name:tidy(doc.name).slice(0,30),records:clean(doc.objects),...doc.houses&&{houses:doc.houses}}
}
let connection
export const connect=()=>connection??=(async()=>{
 const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+k+'.js')))
 const app=F.getApps().find(a=>a.name==='[DEFAULT]')||F.initializeApp(firebaseConfig)
 const db=D.getFirestore(app),auth=A.getAuth(app)
 await auth.authStateReady()
 return {D,A,db,auth}
})().catch(e=>{connection=null;throw e})
export async function list(){
 const {D,db}=await connect()
 const all=await D.getDocsFromServer(D.query(D.collection(db,'worldList'),D.orderBy('at','desc'),D.limit(50)))
 return all.docs.map(d=>({id:d.id,name:tidy(d.data().name).slice(0,30)})).filter(w=>w.name)
}
// A public world by its address, or any world by its name and key. undefined = there is none.
export async function open({id,name,key}){
 const own=key&&await secrets(name,key),{D,db}=await connect()
 const d=(await D.getDocFromServer(D.doc(db,'worlds',own?own.id:id))).data()
 if(!d)return
 if(!own&&!d.public)return {closed:true}
 return {...await unpack(d.payload.toUint8Array(),d.public?null:own.box),id:own?own.id:id,public:d.public,rev:d.rev}
}
let last=0
async function change(own,edit){
 // The rules accept one change in 5 seconds.
 const rest=last+5500-Date.now()
 if(rest>0)await new Promise(done=>setTimeout(done,rest))
 const {D,A,db,auth}=await connect(),ref=D.doc(db,'worlds',own.id),card=D.doc(db,'worldList',own.id)
 const user=auth.currentUser||(await A.signInAnonymously(auth)).user
 const old=(await D.getDocFromServer(ref)).data(),batch=D.writeBatch(db)
 batch.set(D.doc(db,'worldTurns',user.uid),{at:D.serverTimestamp(),entry:own.id,proof:own.proof})
 const answer=await edit({D,batch,ref,card,old})
 if(answer.newer)return answer
 await batch.commit();last=Date.now()
 return answer
}
// rev = the version this browser knows, 0 = never uploaded. A newer one is not overwritten: {newer:true}.
export async function save({name,key,rev,records,houses,open}){
 const own=await secrets(name,key),payload=await pack(name,records,open?null:own.box,houses)
 return change(own,({D,batch,ref,card,old})=>{
  if((old?.rev||0)>rev)return {newer:true,rev:old.rev}
  const next=(old?.rev||0)+1,at=D.serverTimestamp()
  batch.set(ref,{public:open,rev:next,lock:own.lock,at,payload:D.Bytes.fromUint8Array(payload)})
  if(open)batch.set(card,{name:tidy(name),at});else if(old?.public)batch.delete(card)
  return {id:own.id,rev:next,public:open}
 })
}
export async function drop({name,key}){
 return change(await secrets(name,key),({batch,ref,card,old})=>{
  if(!old)return {newer:true}
  batch.delete(ref);if(old.public)batch.delete(card)
  return {}
 })
}
