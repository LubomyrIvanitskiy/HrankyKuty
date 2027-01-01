// Keep the existing archive protocol and saved route format. Only metadata goes to Firestore.
import {backupData} from './recovery.js?v=nav1'
const stale=()=>{throw Error('Запис змінився. Онови список і повтори.')}
const now=()=>new Date().toISOString()
const uuid=/^[a-f0-9-]{36}$/
const fields=f=>({id:f.id,title:f.title,rev:f.rev})
const ride=f=>JSON.parse(f.ride||'{}')
const notes=f=>(f.notes||[]).filter(n=>n.video===f.video&&!(f.removed||[]).some(x=>x.v.id===n.shot))
function observations(r){
 if(r.views)return r.views
 return (r.shots||[]).map(([time,...pose])=>({id:'t'+time,time,pose,house:r.houses?.find(h=>h[0]===time)?.[1]||null}))
}
function changeView(f,key,restore){
 const stamp=now(),removed=f.removed??=[],ride=JSON.parse(f.ride||'{}'),views=observations(ride)
 const index=restore?removed.findIndex(x=>x.v.id===key):views.findIndex(x=>x.id===key)
 if(index<0)return stale()
 const v=restore?removed[index].v:views[index]
 const active=(ride.shots||[]).find(r=>r[0]===v.time)
 const same=active&&v.pose.every((x,i)=>x===active[i+1])&&((ride.houses||[]).find(h=>h[0]===v.time)?.[1]??null)===v.house
 let replacement
 if(restore){
  if(views.some(x=>x.id===key))return stale()
  const [entry]=removed.splice(index,1)
  views.splice(Math.min(views.length,entry.index),0,v)
  if(!active||entry.active&&entry.fallback===views.find(x=>x.time===v.time&&x.id!==key&&x.pose.every((a,i)=>a===active[i+1]))?.id)replacement=v
 }else{
  views.splice(index,1)
  if(same)replacement=views.findLast(x=>x.time===v.time)
  removed.push({v,index,deleted:stamp,active:!!same,fallback:replacement?.id??null})
 }
 if(replacement||!restore&&same){
  ride.shots=(ride.shots||[]).filter(r=>r[0]!==v.time)
  ride.houses=(ride.houses||[]).filter(r=>r[0]!==v.time)
  if(replacement){
   ride.shots.push([v.time,...replacement.pose]);ride.shots.sort((a,b)=>a[0]-b[0])
   if(replacement.house)ride.houses.push([v.time,replacement.house])
  }
 }
 ride.views=views
 f.ride=JSON.stringify(ride)
 return {views,shots:ride.shots||[],houses:ride.houses||[]}
}
export function modify(f,id,op,d,device=false){
 if((f?.rev??0)!==d.rev||!uuid.test(id))stale()
 const {kind,key,restore}=d
 if(f?.deleted&&!(op==='trash'&&restore&&kind==='tour'))stale()
 let result={}
 if(op==='save'){
  backupData(device?{...d,original:undefined}:d)
  if(device&&d.video&&d.video!=="local:"+id)stale()
  if(!device&&d.video&&!/^drive:[\w-]+$/.test(d.video))throw Error('Перевір оригінал на Диску.')
  if(f&&ride(f).views?.length&&!d.ride.views?.length)stale()
  f={...f,...(device?{original:d.original}:{}),id,title:d.title,video:d.video||null,duration:d.duration,ride:JSON.stringify(d.ride),points:JSON.stringify(d.points)}
 }else if(!f)stale()
 else if(op==='year')f.ride=JSON.stringify({...ride(f),year:d.year})
 else if(op==='comment'){
  const v=d.shot==null?null:observations(ride(f)).find(x=>x.id===d.shot)
  if(!d.body?.trim()||d.body.length>2000||d.shot!=null&&!v)throw Error('Перевір коментар.')
  const n={id:crypto.randomUUID(),media:id,video:f.video,shot:v?.id??null,time:v?.time??d.time??null,body:d.body.trim(),created:now()}
  ;(f.notes??=[]).push(n)
  return [f,n]
 }else if(op==='trash'){
  if(kind==='tour')f.deleted=restore?null:now()
  else if(kind==='note'){
   const n=notes(f).find(n=>n.id===key)
   if(!n||!!n.deleted!==restore)stale()
   n.deleted=restore?null:now()
   return [f,{rev:f.rev}]
  }else if(kind==='view')result=changeView(f,key,restore)
  else stale()
 }else stale()
 f.updated=now();f.rev=d.rev+1
 return [f,{...result,rev:f.rev}]
}
export function select(all,op,id){
 const tours=all.filter(f=>f.id).sort((a,b)=>b.updated.localeCompare(a.updated))
 if(op==='trash')return tours.flatMap(f=>f.deleted?[{...fields(f),kind:'tour',deleted:f.deleted}]:[
  ...(f.removed||[]).map(({v,deleted})=>({...fields(f),kind:'view',key:v.id,time:v.time,house:v.house,deleted})),
  ...notes(f).filter(n=>n.deleted).map(n=>({...fields(f),kind:'note',key:n.id,body:n.body,deleted:n.deleted}))
 ]).sort((a,b)=>b.deleted.localeCompare(a.deleted))
 const visible=tours.filter(f=>!f.deleted)
 if(op==='list')return visible.map(f=>({...fields(f),duration:f.duration,updated:f.updated,kind:f.video?ride(f).kind||'video':'route'}))
 const files=visible.filter(f=>f.video).map(f=>{
  const r=ride(f)
  return {...fields(f),video:f.video,duration:f.duration,updated:f.updated,year:r.year,village:r.village,kind:r.kind||'video',views:observations(r),comments:notes(f).filter(n=>!n.deleted)}
 })
 if(op==='archive')return {files,states:all.filter(x=>x.status)}
 if(op==='house')return all.filter(p=>p.source&&p.house===+id).concat(files.flatMap(f=>f.views.filter(v=>v.house===+id).map(v=>({...v,year:f.year,kind:f.kind,tour:f.id,title:f.title,storage:'drive',fileId:f.video.slice(6)}))))
 throw Error('Невідома дія.')
}
export function repository(D,db,uid){
 const root=D.collection(db,'tourEditors',uid,'records')
 const ref=id=>D.doc(root,id)
 const parse=s=>s.exists()?JSON.parse(s.data().json):null
 const encode=f=>{
  const json=JSON.stringify(f)
  if(new Blob([json]).size>990000)throw Error('Розмітка завелика. Збережи її у JSON.')
  return {json}
 }
 async function migrate(rows){
  if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Вибери резервну копію турів.')
  const entries=rows.map(f=>{
   if(!uuid.test(f.id)||!Number.isSafeInteger(f.rev)||f.rev<1||f.video&&!/^drive:[\w-]+$/.test(f.video))stale()
   backupData({...f,ride:ride(f),points:JSON.parse(f.points)})
   return [ref(f.id),encode(f)]
  })
  await D.runTransaction(db,async tx=>{
   const old=await Promise.all(entries.map(([r])=>tx.get(r)))
   entries.forEach(([r,f],i)=>{
    if(!old[i].exists())tx.set(r,f)
    else if(old[i].data().json!==f.json)stale()
   })
  })
  for(const [r,f] of entries)if((await D.getDocFromServer(r)).data()?.json!==f.json)throw Error('Не вдалося підтвердити копію.')
  return entries.length
 }
 async function send(op,id,d){
  if(op==='load'){const f=parse(await D.getDocFromServer(ref(id)));return f?.deleted?null:f}
  if(!d)return select((await D.getDocsFromServer(root)).docs.map(parse),op,id)
  const r=ref(op==='status'?'state-'+d.house:id)
  return D.runTransaction(db,async tx=>{
   const old=parse(await tx.get(r))
   if(op==='status'){
    if((old?.version??0)!==d.version)stale()
    const next={...d,version:d.version+1}
    tx.set(r,encode(next));return next
   }
   const [f,result]=modify(old,id,op,d)
   tx.set(r,encode(f));return result
  })
 }
 return {send,migrate,snapshot:async()=>(await D.getDocsFromServer(root)).docs.map(parse),photo:p=>D.setDoc(ref('photo-'+p.source),encode(p)),check:()=>D.getDocsFromServer(D.query(root,D.limit(1)))}
}

// Device drafts contain the route and original's name/size, never the video.
let opening
export async function local(op,id,d){
 const db=await (opening??=new Promise((ok,no)=>{
  const req=indexedDB.open(location.pathname.split('/annotator/')[0]+'-hk-annotations',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('records')
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(Error('Немає доступу до пам’яті браузера. Експортуй JSON.'))
 }))
 return new Promise((ok,no)=>{
  let value
  const tx=db.transaction('records',d?'readwrite':'readonly'),s=tx.objectStore('records')
  tx.oncomplete=()=>ok(value)
  tx.onabort=()=>no(Error('Не вдалося записати на пристрій. Збережи JSON.'))
  if(op==='status')id='state-'+d.house
  const req=d||op==='load'?s.get(id):s.getAll()
  req.onsuccess=()=>{
   try{
    const old=req.result
    if(!d){value=op==='load'?old?.deleted?null:old??null:select(old,op,id);return}
    if(op==='status'){
     if((old?.version??0)!==d.version)stale()
     value={...d,version:d.version+1};s.put(value,id);return
    }
    const [f,result]=modify(old,id,op,d,true)
    s.put(f,id);value=result
   }catch(e){no(e);tx.abort()}
  }
 })
}
