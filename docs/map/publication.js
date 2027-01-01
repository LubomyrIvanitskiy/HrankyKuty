import {firebaseConfig} from '../dialect/community-config.js'
const $=id=>document.getElementById(id)
const kinds={story:'Історія хати',person:'Мешканці',photo:'Родинний альбом'}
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
let generation=0,stop
function close(){
 generation++;stop?.();stop=null
 $('publishedFamily').replaceChildren()
}
async function open(id){
 close()
 const epoch=generation,root=$('publishedFamily')
 try{
  const {db,D}=await connect()
  if(epoch!==generation)return
  stop=D.onSnapshot(D.query(D.collection(db,'familyPublished'),D.where('house','==',String(id))),snap=>{
   if(epoch!==generation||snap.metadata.hasPendingWrites)return
   root.replaceChildren()
   if(!snap.empty){
    add(root,'h4','Опубліковано родинами')
    const rows=snap.docs.map(d=>d.data())
    const rank=p=>p.kind==='story'?0:p.kind==='person'?p.now?1:2:p.kind==='photo'?3:4
    rows.sort((a,b)=>rank(a.payload)-rank(b.payload)||b.published.seconds-a.published.seconds)
    for(const row of rows)record(root,row.payload)
   }
  },()=>{})
 }catch{}
}
function offer(root,row){
 const epoch=generation
 const house=String(row.house),key='family:request:'+JSON.stringify([house,row.key])
 const status=add(root,'div',null,'requestStatus')
 const send=button(root,'Запропонувати до публікації',()=>preview(row,key,status,send),'familyEdit')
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
 picker.hidden=!images.length
 picker.setAttribute('aria-label','Вибір фотографії')
 picker.add(new Option('Без фото',''))
 images.forEach((file,i)=>picker.add(new Option(file.name,String(i))))
 if(images.length)picker.value='0'
 const pic=add(frame,'img');pic.hidden=true
 add(frame,'p','Редактор побачить цей запис. Після схвалення його зможуть прочитати всі відвідувачі сайту. Інші ваші записи залишаться у браузері.')
 const label=add(frame,'label','', 'check')
 const consent=add(label,'input');consent.type='checkbox'
 add(label,'span','Маю згоду на публікацію цих даних і фото.')
 const msg=add(frame,'p');msg.setAttribute('role','status')
 const submit=button(frame,'Надіслати редактору',send,'mint')
 let image,version=0,busy=false
 function ready(){submit.disabled=busy||!consent.checked||!image||!(base.title||base.text||base.source||image.length)}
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
  if(submit.disabled)return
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

import {reviewModels} from './models.js?v=main1'
import {PLACE,keepPreview,recordsOf} from './suggestions.js?v=1'
async function review(){
 const {inboxId,link,unpack}=await import('../suggest/letter.js')
 const {D,A,db,auth}=await connect(),root=$('requests'),note=$('reviewNote'),login=$('reviewLogin')
 let unsubscribe,version=0
 login.disabled=false
 login.onclick=async()=>{
  try{
   if(auth.currentUser&&!auth.currentUser.isAnonymous)await A.signOut(auth)
   else await A.signInWithPopup(auth,new A.GoogleAuthProvider())
  }catch{note.textContent='Не вдалося увійти через Google.'}
 }
 A.onAuthStateChanged(auth,async user=>{
  const v=++version
  unsubscribe?.();root.replaceChildren();$('filters').hidden=true;$('decisionResult').hidden=true
  const signed=user&&!user.isAnonymous
  login.textContent=signed?'Вийти':'Вхід редактора через Google'
  note.textContent=signed?'Перевіряємо права…':'Увійдіть з обліковим записом редактора «Аливо́».'
  if(!signed)return
  try{
   const admin=await D.getDocFromServer(D.doc(db,'dictionaryAdmins',user.uid))
   if(version!==v)return
   if(!admin.exists()){note.textContent='Обліковий запис не має прав редактора.';return}
   $('filters').hidden=false
   const list=()=>{
    unsubscribe?.();root.replaceChildren();note.textContent='Завантажуємо…'
    const state=$('reviewFilter').value,inbox=$('queue').value==='inbox',things=$('queue').value==='things'
    if($('queue').value==='models'){
     unsubscribe=reviewModels({D,db,root,note,state,add,button,label:houseLabel})
     return
    }
    unsubscribe=D.onSnapshot(D.query(D.collection(db,'familyRequests'),D.where('status','==',state)),{includeMetadataChanges:true},snap=>{
     if(version!==v||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return
     root.replaceChildren()
     const place=things?PLACE:inbox?inboxId:''
     const rows=snap.docs.filter(doc=>place?doc.data().house===place:![PLACE,inboxId].includes(doc.data().house))
     note.textContent=rows.length?'Записів · '+rows.length:'Тут ще немає записів.'
     for(const doc of rows.sort((a,b)=>b.data().created.seconds-a.data().created.seconds)){
      const row=doc.data(),item=add(root,'section')
      if(inbox){
       const p=row.payload
       item.style.overflowWrap='anywhere'
       add(item,'h2',p.title)
       add(item,'small',p.from+' · '+row.created.toDate().toLocaleString('uk-UA'))
       add(item,'p',p.text).style.whiteSpace='pre-wrap'
       const url=link(p.source)
       if(url){
        const a=add(item,'a',url)
        a.href=url;a.target='_blank';a.rel='noopener noreferrer'
       }
       const actions=add(item,'div',null,'actions')
       try{
        for(const {name,blob} of unpack(p.image.toUint8Array())){
         button(actions,'Зберегти '+name,()=>{
          const a=document.createElement('a')
          a.download=name;a.href=URL.createObjectURL(blob);a.click()
          setTimeout(()=>URL.revokeObjectURL(a.href),30000)
         })
        }
       }catch{add(item,'p','Не вдалося прочитати вкладення.')}
       if(state==='pending')button(actions,'Позначити опрацьованим',async()=>{
        try{await D.updateDoc(doc.ref,{status:'rejected',reason:'Опрацьовано'})}
        catch{alert('Не вдалося зберегти статус.')}
       },'mint')
       else if(state==='rejected')button(actions,'Видалити лист',async()=>{
        if(confirm('Видалити лист разом із вкладеннями?'))try{await D.deleteDoc(doc.ref)}catch{alert('Лист не видалено.')}
       })
       continue
      }
      add(item,'h2',things?row.payload.title:houseLabel(row.house))
      add(item,'small',row.created.toDate().toLocaleString('uk-UA'))
      if(things){
       add(item,'p',row.payload.text)
       const see=button(item,'Подивитися на карті',async()=>{
        try{location.href=keepPreview('Заявка: '+row.payload.title,await recordsOf(row))}
        catch{alert('Не вдалося прочитати зміни.')}
       })
       recordsOf(row).then(list=>{see.textContent='Подивитися на карті · змін '+list.length}).catch(()=>{see.disabled=true;see.textContent='Зміни не читаються'})
      }else record(item,row.payload)
      if(row.reason)add(item,'p',row.reason)
      const tools=add(item,'div',null,'actions')
      async function decide(yes){
       const reason=yes?'':prompt('Причина для автора (до 400 символів)')?.trim()
       if(!yes&&!reason)return
       if(reason.length>400){alert('Скоротіть пояснення до 400 символів.');return}
       if(yes&&!confirm(things?'Внести ці зміни до спільного світу?':'Опублікувати цей запис для всіх відвідувачів?'))return
       for(const b of tools.children)b.disabled=true
       try{
        const pub=D.doc(db,'familyPublished',doc.id)
        await D.runTransaction(db,async tx=>{
         const current=await tx.get(doc.ref)
         if(current.data()?.status!==state)throw Error('changed')
         tx.update(doc.ref,{status:yes?'approved':'rejected',reason})
         if(yes)tx.set(pub,{house:row.house,payload:row.payload,published:D.serverTimestamp()})
         else if(state==='approved')tx.delete(pub)
        })
       }catch{alert('Рішення не збережене. Перевірте доступ і оновіть чергу.')}
       finally{for(const b of tools.children)b.disabled=false}
      }
      if(state!=='approved')button(tools,'Схвалити й опублікувати',()=>decide(true),'mint')
      if(state!=='rejected')button(tools,state==='approved'?'Зняти з публікації':'Відхилити',()=>decide(false))
      else button(tools,'Видалити заявку',async()=>{
       if(confirm('Видалити відхилену заявку разом із поясненням?'))try{await D.deleteDoc(doc.ref)}catch{alert('Заявку не видалено.')}
      })
     }
    },()=>{note.textContent='Черга недоступна. Перевірте правила Firestore.'})
   }
   const queues=['models','things','family','inbox']
   $('queue').value=queues.find(id=>'#'+id===location.hash)||'models'
   for(const id of queues)$(id).onclick=()=>{
    $('queue').value=id
    history.replaceState(null,'','#'+id)
    $('queue').onchange()
   }
   $('queue').onchange=()=>{
    for(const id of queues)$(id).setAttribute('aria-pressed',String(id===$('queue').value))
    $('decisionResult').hidden=true
    $('reviewFilter').value='pending'
    const inbox=$('queue').value==='inbox'
    $('reviewFilter').options[1].hidden=inbox
    $('reviewFilter').options[2].textContent=inbox?'Опрацьовані':'Відхилені'
    $('reviewFilter').options[1].textContent=$('queue').value==='models'?'Схвалені й архів':'Опубліковані'
    list()
   }
   $('reviewFilter').onchange=list;$('queue').onchange()
  }catch{note.textContent='Не вдалося перевірити доступ до Firestore.'}
 })
}
if($('requests'))review().catch(()=>{$('reviewNote').textContent='Не вдалося підключити Firebase.'})
