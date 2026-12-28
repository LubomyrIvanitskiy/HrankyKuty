import {firebaseConfig} from '../dialect/community-config.js'
const $=id=>document.getElementById(id)
const kinds={photo:'Фото'}
function add(root,tag,label,cls){
 const el=document.createElement(tag)
 if(label!=null)el.textContent=label
 if(cls)el.className=cls
 root.append(el);return el
}
function button(root,name,fn,cls){
 const b=add(root,'button',name,cls);b.type='button';b.onclick=fn;return b
}
let connection
function connect(){
 return connection??=(async()=>{
  const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+k+'.js')))
  const app=F.getApps().find(a=>a.name==='[DEFAULT]')||F.initializeApp(firebaseConfig)
  const db=D.getFirestore(app),auth=A.getAuth(app)
  await auth.authStateReady()
  return {D,A,db,auth}
 })().catch(e=>{connection=null;throw e})
}
const houseLabel=id=>/^\d+$/.test(id)?'Будівля №'+(+id+1):'Історична хата · '+id
const label=p=>p.kind==='person'?(p.now?'Живуть тут':'Жили раніше'):kinds[p.kind]||p.kind
function record(root,p){
 const article=add(root,'article',null,'pubRecord')
 add(article,'small',label(p))
 if(p.title)add(article,'strong',p.title)
 const when=p.kind==='person'?[p.from||(!p.now&&p.to?'До':''),p.now?'дотепер':p.to].filter(Boolean).join(p.from?' — ':' '):p.date
 if(when)add(article,'small',when)
 if(p.image?.toUint8Array().length){
  const img=add(article,'img');img.alt=p.title||label(p);img.loading='lazy'
  img.src='data:image/jpeg;base64,'+p.image.toBase64()
 }
 if(p.text)add(article,'p',p.text)
 if(p.source)try{
  const u=new URL(p.source)
  if(u.protocol==='https:'&&!u.username&&!u.password){
   const a=add(article,'a','Джерело · '+u.hostname+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'
  }
 }catch{}
 return article
}
async function prepare(file){
 if(!file)return new Uint8Array()
 const img=await createImageBitmap(file)
 try{
  const c=document.createElement('canvas')
  const scale=Math.min(1,1600/Math.max(img.width,img.height))
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
  const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
  for(const q of [.86,.68,.46,.28]){
   const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q))
   if(blob&&blob.size<=716800)return new Uint8Array(await blob.arrayBuffer())
  }
  throw Error('photo')
 }finally{img.close()}
}
let generation=0
function close(){generation++}
function open(){close()}
function offer(root,row){
 if(!row.reconstruction)return
 const epoch=generation
 const house=String(row.house),key='dev.reconstruction:'+JSON.stringify([house,row.key])
 const status=add(root,'div',null,'requestStatus')
 const send=button(root,'Надіслати фото редактору',()=>preview(row,key,status,send),'familyEdit')
 let receipt
 try{receipt=localStorage.getItem(key)}catch{}
 if(!receipt)return
 connect().then(async({D,db,auth})=>{
  if(!auth.currentUser)return
  const doc=await D.getDocFromServer(D.doc(db,'familyRequests',receipt))
  if(epoch!==generation||!doc.exists())return
  const r=doc.data()
  if(r.house!==house||r.uid!==auth.currentUser?.uid)return
  status.textContent=r.status==='approved'?'Опубліковано':r.status==='pending'?'На розгляді редактора':'Відхилено · '+r.reason
  send.hidden=r.status!=='rejected'
 }).catch(()=>{})
}
function preview(row,key,status,trigger){
 const epoch=generation,dlg=$('familyDialog')
 dlg.replaceChildren()
 const bar=add(dlg,'div',null,'familyBar')
 add(bar,'h4','На розгляд редактора').id='familyTitle'
 const back=button(bar,'✕',()=>dlg.close())
 const frame=add(dlg,'div',null,'familyFrame')
 const house=String(row.house)
 const base={kind:row.family||row.kind,title:row.title||'',text:row.text||'',date:row.date||'',from:row.from||'',to:row.to||'',now:!!row.now,source:row.source||''}
 add(frame,'strong',houseLabel(house))
 const images=(row.files||[]).filter(f=>f.type.startsWith('image/'))
 const target=add(frame,'div')
 record(target,base)
 if(images.length!==(row.files||[]).length)add(frame,'small','Документи й аудіо залишаться у вас. Надіслати можна текст, посилання та одне фото.')
 const picker=add(frame,'select')
 picker.setAttribute('aria-label','Вибір фотографії')
 picker.hidden=true
 images.forEach((file,i)=>picker.add(new Option(file.name,String(i))))
 if(images.length)picker.value='0'
 const pic=add(frame,'img');pic.hidden=true
 add(frame,'p','Редактор може передати копію цього фото й опису через свій Google Диск у ChatGPT для 3D-реконструкції. Публікація на сайті потребує окремого рішення редактора.')
 const label=add(frame,'label','', 'check')
 const consent=add(label,'input');consent.type='checkbox'
 add(label,'span','Маю дозвіл на передачу цих матеріалів у ChatGPT для реконструкції та на публікацію після схвалення.')
 const msg=add(frame,'p');msg.setAttribute('role','status')
 const submit=button(frame,'Надіслати редактору',send,'mint')
 let image,version=0,busy=false
 function ready(){submit.disabled=busy||!consent.checked||!image?.length||!(base.title||base.text||base.source||image.length)}
 consent.onchange=ready
 picker.onchange=async()=>{
  const v=++version
  consent.checked=false;image=null;ready();pic.hidden=true;msg.textContent=''
  try{
   const result=await prepare(images[picker.value])
   if(v!==version)return
   image=result
   if(image.length){
    const url=URL.createObjectURL(new Blob([image],{type:'image/jpeg'}))
    pic.onload=pic.onerror=()=>URL.revokeObjectURL(url);pic.src=url;pic.hidden=false
   }
   if(!base.title&&!base.text&&!base.source&&!image.length)msg.textContent='Додайте текст, посилання або фото.'
   ready()
  }catch{if(v===version)msg.textContent='Фото не вдалося прочитати. Виберіть JPEG або PNG.'}
 }
 async function send(){
  if(submit.disabled||epoch!==generation)return
  busy=true;ready();picker.disabled=back.disabled=consent.disabled=true
  msg.textContent='Надсилаємо…'
  try{
   const {D,A,db,auth}=await connect()
   const user=auth.currentUser||(await A.signInAnonymously(auth)).user
   const ref=D.doc(D.collection(db,'familyRequests')),batch=D.writeBatch(db)
   batch.set(D.doc(db,'familyLimits',user.uid),{entry:ref.id,at:D.serverTimestamp()})
   batch.set(ref,{uid:user.uid,house,status:'pending',reason:'',created:D.serverTimestamp(),payload:{...base,image:D.Bytes.fromUint8Array(image)}})
   await batch.commit()
   try{localStorage.setItem(key,ref.id)}catch{}
   if(epoch!==generation)return
   trigger.hidden=true;status.textContent='На розгляді редактора'
   if(dlg.contains(frame)){
    frame.replaceChildren();add(frame,'p','Дякуємо! Редактор перегляне запис. У картці його побачать інші читачі лише після схвалення.')
    button(frame,'Готово',()=>dlg.close(),'mint')
   }
  }catch{
   msg.textContent='Не вдалося підтвердити надсилання. Перевірте з’єднання і права доступу. Між заявками зачекайте 10 секунд. Ваша копія збережена.'
  }finally{busy=false;picker.disabled=back.disabled=consent.disabled=false;ready()}
 }
 picker.onchange()
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
window.FamilyPublication={open,close,offer}
