import {firebaseConfig} from '../dialect/community-config.js'
import {inboxId,pack as packLetter} from '../suggest/letter.js'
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
const houseLabel=id=>/^\d+$/.test(id)?+id>1e5?'Новий Розділ · будинок №'+(id-1e5):'Будівля №'+(+id+1):'Історична хата · '+id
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
    if(blob?.size&&blob.size<=712704)return new Uint8Array(await blob.arrayBuffer())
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
 const house=String(row.house),key=((globalThis.sand||'')+'dev2.')+'reconstruction:'+JSON.stringify([house,row.key])
 const status=add(root,'div',null,'requestStatus')
 const send=button(root,'Перевірити й надіслати',()=>{if(!send.disabled)preview(row,key,status,send)},'familyEdit')
 let receipt
 try{receipt=localStorage.getItem(key)}catch{}
 if(!receipt)return
 send.hidden=true
 status.textContent='Перевіряємо статус…'
 connect().then(async({D,db,auth})=>{
  if(!auth.currentUser)throw Error('login')
  const doc=await D.getDocFromServer(D.doc(db,'familyRequests',receipt))
  if(epoch!==generation)return
  if(!doc.exists()){send.hidden=false;status.textContent='';return}
  const r=doc.data()
  const privatePhoto=r.house===inboxId&&r.payload?.to===house
  if((r.house!==house&&!privatePhoto)||r.uid!==auth.currentUser?.uid)throw Error('owner')
  const done=privatePhoto&&r.status==='rejected'&&r.reason==='Опрацьовано'
  status.textContent=done?'Опрацьовано · лише редактору':r.status==='approved'?'Опубліковано':r.status==='pending'?
   (privatePhoto?'Надіслано · лише редактору':'На розгляді · дозволено публікацію'):'Відхилено · '+r.reason
  send.hidden=r.status!=='rejected'||done
 }).catch(()=>{if(epoch===generation)status.textContent='Раніше надіслано. Оновіть сторінку, щоб перевірити статус.'})
}
function preview(row,key,status,trigger){
 const epoch=generation,dlg=$('familyDialog')
 trigger.disabled=true
 dlg.onclose=()=>{trigger.disabled=false;dlg.oncancel=null}
 dlg.oncancel=e=>{if(busy)e.preventDefault()}
 dlg.replaceChildren()
 const bar=add(dlg,'div',null,'familyBar')
 add(bar,'h4','2 з 2 · Перевірка').id='familyTitle'
 const back=button(bar,'✕',()=>dlg.close())
 const frame=add(dlg,'div',null,'familyFrame')
 const house=String(row.house)
 const base={kind:row.family||row.kind,title:row.title||'',text:row.text||'',date:row.date||'',from:row.from||'',to:row.to||'',now:!!row.now,source:row.source||''}
 if(!base.title)add(frame,'strong',houseLabel(house))
 const target=add(frame,'div')
 record(target,base)
 const pic=add(frame,'img');pic.hidden=true;pic.alt='Фото для редактора'
 const picker=add(frame,'input');picker.type='file';picker.accept='image/*,.heic,.heif';picker.hidden=true
 const replace=button(frame,'Вибрати інше фото',()=>picker.click(),'replacePhoto')
 const feedback=add(frame,'p');feedback.setAttribute('role','status')
 const choice=add(frame,'label',null,'photoChoice')
 const publish=add(choice,'input');publish.type='checkbox';publish.autocomplete='off'
 const copy=add(choice,'span')
 add(copy,'strong','Дозволяю показати фото й опис усім після схвалення')
 const hint=add(copy,'small')
 const label=add(frame,'label','', 'check')
 const consent=add(label,'input');consent.type='checkbox';consent.autocomplete='off'
 add(label,'span','Маю право передати фото й опис редактору та дозволяю використати їх у ChatGPT для 3D-реконструкції.')
 const msg=add(frame,'p');msg.setAttribute('role','status')
 const submit=button(frame,'Надіслати редактору',send,'mint')
 let image,version=0,busy=false
 function ready(){
  choice.hidden=!image?.length;publish.disabled=busy
  hint.textContent=publish.checked?'Після схвалення запис буде доступний усім у картці будівлі.':'Лише редактору. Фото й опис не з’являться на сайті.'
  submit.textContent=busy?'Надсилаємо…':publish.checked?'Надіслати на розгляд':'Надіслати лише редактору'
  submit.disabled=busy||!consent.checked||!image?.length
  submit.hidden=!image?.length
  submit.style.opacity=submit.disabled?'.5':'1'
  label.hidden=!image?.length
  label.style.display=label.hidden?'none':'flex'
  replace.disabled=busy
 }
 publish.onchange=()=>{consent.checked=false;ready()}
 consent.onchange=ready
 async function select(file){
  const v=++version
  publish.checked=false;consent.checked=false;image=null;ready();pic.hidden=true;msg.textContent=''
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
   window.devFailure?.('photo','decode')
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
  if(busy||submit.disabled||epoch!==generation)return
  busy=true;ready();picker.disabled=back.disabled=consent.disabled=true
  msg.textContent=''
  const publicPhoto=publish.checked
  const payloadImage=image
  try{
   const {D,A,db,auth}=await connect()
   const user=auth.currentUser||(await A.signInAnonymously(auth)).user
   const bytes=publicPhoto?payloadImage:await packLetter([new File([payloadImage],'reconstruction.jpg',{type:'image/jpeg'})])
   if(epoch!==generation||!dlg.contains(frame))return
   const ref=D.doc(D.collection(db,'familyRequests')),batch=D.writeBatch(db)
   batch.set(D.doc(db,'familyLimits',user.uid),{entry:ref.id,at:D.serverTimestamp()})
   batch.set(ref,{uid:user.uid,house:publicPhoto?house:inboxId,status:'pending',reason:'',created:D.serverTimestamp(),payload:{...base,to:publicPhoto?'':house,image:D.Bytes.fromUint8Array(bytes)}})
   await batch.commit()
   try{localStorage.setItem(key,ref.id)}catch{}
   if(epoch!==generation)return
   trigger.hidden=true;status.textContent=publicPhoto?'На розгляді · дозволено публікацію':'Надіслано · лише редактору'
   if(dlg.contains(frame)){
    frame.replaceChildren()
    $('familyTitle').textContent='Фото надіслано'
    add(frame,'p',publicPhoto?'Фото й опис з’являться в картці будівлі тільки після схвалення редактора.':'Фото й опис надіслано лише редактору. На сайті їх не опублікують.')
    button(frame,'Готово',()=>dlg.close(),'mint')
   }
  }catch(e){
   window.devFailure?.('submit',['permission-denied','resource-exhausted','unavailable'].includes(e.code)?e.code:'unknown')
   msg.textContent='Не вдалося підтвердити надсилання. Перевірте з’єднання і права доступу. Між заявками зачекайте 10 секунд. Ваша копія збережена.'
  }finally{busy=false;picker.disabled=back.disabled=consent.disabled=false;ready()}
 }
 select(row.files?.[0])
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
// A browser that cannot show HEIC gets a JPEG preview, made on the device.
window.photoPreview=async file=>new Blob([await prepare(file,()=>{})],{type:'image/jpeg'})
// Family records are published by publication.js, photos for the reconstruction from here.
const family=window.FamilyPublication
window.FamilyPublication={
 open(id){open();family?.open(id)},
 close(){close();family?.close()},
 offer(root,row){if(row.reconstruction)offer(root,row);else family?.offer(root,row)}
}
