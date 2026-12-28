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
   const a=add(article,'a',p.from?.startsWith('cam1|')?'Відкрити ракурс ↗':'Джерело · '+u.hostname+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'
  }
 }catch{}
 return article
}
// Load the decoder only if the browser cannot display a HEIF image.
// Only the pinned module is fetched. Image bytes stay in this browser.
let decoder
async function loadDecoder(){
 const res=await fetch('https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/heic-to.min.js',{
  integrity:'sha384-tAup0iQWP4AyvkwxlFL7QruU0jnAn4P7gvDkKO8rHmg0D7lWUeUdGP3oRjUmWt0F',
  credentials:'omit',referrerPolicy:'no-referrer'
 })
 if(!res.ok)throw Error('decoder')
 const url=URL.createObjectURL(new Blob([await res.arrayBuffer()],{type:'text/javascript'}))
 try{return await import(url)}finally{URL.revokeObjectURL(url)}
}
async function decode(file,progress){
 if(!file?.size)throw Error('empty')
 try{return await createImageBitmap(file)}catch{}
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url
  await img.decode()
  return img
 }catch{}finally{URL.revokeObjectURL(url)}
 const brand=new TextDecoder().decode(await file.slice(8,12).arrayBuffer())
 if(!/^(mif1|msf1|heic|heix|hevc|hevx)$/.test(brand))throw Error('format')
 progress('Обробляємо HEIC на пристрої…')
 const {heicTo}=await (decoder??=loadDecoder().catch(e=>{decoder=null;throw e}))
 return heicTo({blob:file,type:'bitmap'})
}
async function prepare(file,progress){
 const img=await decode(file,progress)
 const c=document.createElement('canvas')
 try{
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
  if(!w||!h)throw Error('size')
  for(const limit of [1600,1200,800]){
   const scale=Math.min(1,limit/Math.max(w,h))
   c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
   for(const q of [.86,.68,.46]){
    const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q))
    if(blob?.size&&blob.size<=716800)return new Uint8Array(await blob.arrayBuffer())
   }
  }
  throw Error('photo')
 }finally{img.close?.();c.width=c.height=0}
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
 const target=add(frame,'div')
 record(target,base)
 const pic=add(frame,'img');pic.hidden=true;pic.alt='Фото для редактора'
 const picker=add(frame,'input');picker.type='file';picker.accept='image/*,.heic,.heif';picker.hidden=true
 const replace=button(frame,'Вибрати інше фото',()=>picker.click())
 const feedback=add(frame,'p');feedback.setAttribute('role','status')
 add(frame,'p','Редактор може передати копію цього фото й опису через свій Google Диск у ChatGPT для 3D-реконструкції. Публікація на сайті потребує окремого рішення редактора.')
 const label=add(frame,'label','', 'check')
 const consent=add(label,'input');consent.type='checkbox'
 add(label,'span','Маю дозвіл на передачу цих матеріалів у ChatGPT для реконструкції та на публікацію після схвалення.')
 const msg=add(frame,'p');msg.setAttribute('role','status')
 const submit=button(frame,'Надіслати редактору',send,'mint')
 let image,version=0,busy=false
 function ready(){
  submit.disabled=busy||!consent.checked||!image?.length
  submit.hidden=!image?.length
  submit.style.opacity=submit.disabled?'.5':'1'
  label.hidden=!image?.length
  label.style.display=label.hidden?'none':'flex'
  replace.disabled=busy
 }
 consent.onchange=ready
 async function select(file){
  const v=++version
  consent.checked=false;image=null;ready();pic.hidden=true;msg.textContent=''
  const progress=text=>{if(v===version)feedback.textContent=text}
  progress('Готуємо фото…')
  let timer
  try{
   const result=await Promise.race([prepare(file,progress),new Promise((_,fail)=>{
    timer=setTimeout(()=>fail(Error('timeout')),45000)
   })])
   if(v!==version||!dlg.contains(frame))return
   image=result
   const url=URL.createObjectURL(new Blob([image],{type:'image/jpeg'}))
   const release=()=>URL.revokeObjectURL(url)
   pic.onload=pic.onerror=release;pic.src=url;pic.hidden=false
   feedback.textContent=''
   replace.textContent='Вибрати інше фото'
   ready()
  }catch{
   if(v!==version)return
   replace.textContent='Вибрати фото ще раз'
   progress('Не вдалося відкрити фото. Виберіть його з галереї ще раз або додайте копію JPEG чи PNG. Рік, опис і ракурс збережено.')
  }finally{clearTimeout(timer)}
 }
 picker.onchange=()=>{
  const file=picker.files[0]
  picker.value=''
  if(file&&!busy)select(file)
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
 select(row.files?.[0])
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
window.FamilyPublication={open,close,offer}
