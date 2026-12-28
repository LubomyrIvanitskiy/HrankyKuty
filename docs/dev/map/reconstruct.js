import {firebaseConfig} from '../dialect/community-config.js'
import {pack,upload} from './transfer.mjs?v=3'
import {inboxId,unpack} from '../suggest/letter.js'

// Private photos are ordinary editor letters. The family publisher excludes
// the inbox and cannot offer its publish action for these attachments.
async function decodeRequest(row,D){
 if(row.house!==inboxId)return row
 const p=row.payload
 const files=unpack(p.image.toUint8Array())
 if(files.length!==1||files[0].name!=='reconstruction.jpg'||!/^\d+$|^past:-?\d+:past-[\w.-]+$/.test(p.to))throw Error('attachment')
 const bytes=new Uint8Array(await files[0].blob.arrayBuffer())
 return {...row,house:p.to,privatePhoto:true,payload:{...p,image:D.Bytes.fromUint8Array(bytes)}}
}
const el=id=>document.getElementById(id)
const login=el('login'),refresh=el('refresh'),note=el('note'),list=el('list')
let generation=0,controller
function clear(){
 generation++
 controller?.abort()
 controller=new AbortController()
 list.replaceChildren()
 refresh.hidden=true
}
function add(parent,tag,text,cls){
 const node=document.createElement(tag)
 if(text)node.textContent=text
 if(cls)node.className=cls
 parent.append(node)
 return node
}
function button(parent,text,fn,cls){
 const node=add(parent,'button',text,cls)
 node.onclick=fn
 return node
}
function render(row,id,ctx){
 const {auth,A,user,epoch,signal}=ctx,p=row.payload
 const item=add(list,'article')
 const name=/^\d+$/.test(row.house)?'Будівля №'+(Number(row.house)+1):'Історична будівля'
 add(item,'h2',name+' · '+p.date)
 add(item,'span',row.privatePhoto?'Лише редактору · без публікації':'Публікація можлива після схвалення','visibility')
 const img=add(item,'img')
 img.alt=name;img.loading='lazy'
 img.src='data:image/jpeg;base64,'+p.image.toBase64()
 add(item,'p',p.title.replace(/^Реконструкція · /,''))
 if(p.text)add(item,'p',p.text,'notes')
 const base=new URL('./',location.href).href
 if(typeof p.source==='string'&&p.source.startsWith(base)&&/^#(?:foot|camera)\/[-0-9./]+$/.test(p.source.slice(base.length))){
  const link=add(item,'a','Відкрити ракурс ↗')
  link.href=p.source;link.target='_blank';link.rel='noopener noreferrer'
 }
 const key='dev.hk.transfer.'+user.uid+'.'+id
 let receipt
 try{receipt=JSON.parse(localStorage.getItem(key))}catch{}
 const panel=add(item,'section')
 panel.hidden=true
 const toggle=button(item,'Передати на реконструкцію',()=>{
  toggle.hidden=true;panel.hidden=false
  toggle.setAttribute('aria-expanded','true')
  panel.scrollIntoView({block:'nearest'})
  ok.focus({preventScroll:true})
 },'primary')
 item.insertBefore(toggle,panel)
 toggle.setAttribute('aria-expanded','false')
 const code=receipt?.code||Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
 let file
 try{file=pack(row,code)}catch{toggle.disabled=true;add(item,'p','Перевірте фото або рік цієї заявки.');return}
 const heading=add(panel,'strong','Передача на реконструкцію')
 const intro=add(panel,'p','Збережіть приватну копію на Google Диску, підключеному до ChatGPT. Потім скопіюйте код у чат.')
 const check=add(panel,'label'),ok=add(check,'input')
 ok.type='checkbox'
 add(check,'span','Маю дозвіл передати це фото й опис для реконструкції у ChatGPT.')
 const actions=add(panel,'div')
 const status=add(panel,'p');status.setAttribute('role','status')
 const other=add(panel,'details')
 add(other,'summary','Інші способи передачі')
 const manual=add(other,'div')
 const result=add(panel,'div')
 const cancel=button(panel,'Скасувати',cancelTransfer)
 function cancelTransfer(){
  ok.checked=false;actions.hidden=check.hidden=intro.hidden=false
  cancel.textContent='Скасувати';result.replaceChildren();status.textContent=''
  heading.textContent='Передача на реконструкцію'
  ready();other.open=false;panel.hidden=true;toggle.hidden=false
  toggle.setAttribute('aria-expanded','false');toggle.focus()
 }
 const current=()=>generation===epoch&&auth.currentUser?.uid===user.uid&&!signal.aborted
 function ready(busy=false){
  ok.disabled=cancel.disabled=busy
  other.hidden=actions.hidden||!ok.checked
  for(const btn of [...actions.children,...manual.children])btn.disabled=busy||!ok.checked
 }
 ok.onchange=()=>ready()
 function showCode(saved){
  result.replaceChildren()
  add(result,'code','HK-'+code)
  button(result,'Скопіювати код',async e=>{
   try{await navigator.clipboard.writeText('HK-'+code);e.target.textContent='Скопійовано'}catch{status.textContent='Затисніть код і скопіюйте його.'}
  })
  if(!saved){
   heading.textContent='Перевірте збереження копії'
   actions.hidden=check.hidden=other.hidden=intro.hidden=true
   cancel.textContent='Повернутися до способів передачі'
   cancel.onclick=()=>{
    heading.textContent='Передача на реконструкцію'
    actions.hidden=check.hidden=intro.hidden=false
    result.replaceChildren();status.textContent=''
    cancel.textContent='Скасувати';cancel.onclick=cancelTransfer
    ready()
   }
  }
  if(saved){
   heading.textContent='✓ Копію збережено'
   toggle.hidden=actions.hidden=check.hidden=other.hidden=cancel.hidden=intro.hidden=true
   panel.hidden=false
   status.textContent='Файл збережено на Диску. Надішліть код у чат.'
   try{localStorage.setItem(key,JSON.stringify({code,saved:true}))}catch{}
  }
 }
 const drive=button(actions,'Зберегти на Google Диску',async()=>{
  if(!current()||!ok.checked)return
  ready(true);drive.textContent='Зберігаємо…';other.open=false
  status.textContent='Підтвердьте доступ до Google Диска…'
  let started=false
  try{
   const provider=new A.GoogleAuthProvider()
   provider.addScope('https://www.googleapis.com/auth/drive.file')
   const response=await A.reauthenticateWithPopup(user,provider)
   if(!current()||response.user.uid!==user.uid)return
   const token=A.GoogleAuthProvider.credentialFromResult(response)?.accessToken
   if(!token)throw Error('scope')
   status.textContent='Зберігаємо копію…'
   started=true;await upload(file,token,signal)
   if(current())showCode(true)
  }catch(e){
   if(current()){
    drive.textContent='Повторити збереження'
    status.textContent=started?'Немає підтвердження. Спершу перевірте, чи є на Диску '+file.name+'. Якщо файл є, надішліть його код у чат.':
     e.code==='auth/popup-closed-by-user'?'Вхід скасовано. Файл не надіслано.':
     e.code==='auth/popup-blocked'?'Браузер заблокував вікно входу. Відкрийте сторінку в Chrome або скористайтеся іншим способом.':
     'Не вдалося отримати доступ до Диска. Виберіть інший спосіб нижче.'
    other.open=true
   }
  }finally{if(!actions.hidden)ready()}
 },'primary')
 if(navigator.canShare?.({files:[file]}))button(manual,'Через меню телефона',async()=>{
  if(!ok.checked||!current())return
  try{
   ready(true);await navigator.share({files:[file]})
   if(!current())return
   status.textContent='Переконайтеся, що файл '+file.name+' збережений на вашому Google Диску. Потім надішліть код.'
   showCode(false)
  }catch{status.textContent='Передачу не підтверджено.'}finally{ready()}
 })
 button(manual,'Завантажити JPEG',()=>{
  if(!ok.checked||!current())return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=file.name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  status.textContent='Збережіть '+file.name+' без редагування на Диску або прикріпіть файл у чаті.'
  showCode(false)
 })
 ready()
 if(receipt?.saved)showCode(true)
 else try{localStorage.setItem(key,JSON.stringify({code}))}catch{}
}
async function init(){
 const [F,A,D]=await Promise.all(['app','auth','firestore'].map(name=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+name+'.js')))
 const app=F.initializeApp(firebaseConfig),auth=A.getAuth(app),db=D.getFirestore(app)
 login.onclick=async()=>{
  login.disabled=true
  try{
   if(auth.currentUser&&!auth.currentUser.isAnonymous)await A.signOut(auth)
   else await A.signInWithPopup(auth,new A.GoogleAuthProvider())
  }catch{note.textContent='Вхід не завершено. Перевірте дозволи спливних вікон.'}
  finally{login.disabled=false}
 }
 async function load(user){
  clear()
  const epoch=generation,signal=controller.signal
  const signed=user&&!user.isAnonymous
  login.disabled=false;login.textContent=signed?'Вийти':'Увійти через Google'
  if(!signed){note.textContent='Використайте обліковий запис редактора.';return}
  note.textContent='Перевіряємо права…'
  try{
   const admin=await D.getDocFromServer(D.doc(db,'dictionaryAdmins',user.uid))
   if(epoch!==generation)return
   if(!admin.exists()){note.textContent='Цей обліковий запис не має прав редактора.';return}
   refresh.hidden=false
   note.textContent='Завантажуємо заявки…'
   const snap=await D.getDocsFromServer(D.query(D.collection(db,'familyRequests'),D.where('status','==','pending')))
   if(epoch!==generation)return
   const rows=snap.docs.map(doc=>[doc.id,doc.data()]).filter(([,r])=>r.payload?.kind==='Фото'&&r.payload.title?.startsWith('Реконструкція · ')&&r.payload.image?.toUint8Array().length)
   rows.sort((a,b)=>b[1].created.seconds-a[1].created.seconds)
   for(const [id,row] of rows){
    try{
     const data=await decodeRequest(row,D)
     if(epoch!==generation)return
     render(data,id,{auth,A,user,epoch,signal})
    }catch{if(epoch===generation)add(list,'p','Не вдалося відкрити вкладення однієї із заявок.')}
   }
   if(epoch!==generation)return
   note.textContent=rows.length?'Фото на розгляді · '+rows.length:'Нових фото для реконструкції немає.'
  }catch{if(epoch===generation)note.textContent='Не вдалося відкрити чергу. Перевірте доступ редактора й з’єднання.'}
 }
 refresh.onclick=()=>load(auth.currentUser)
 A.onAuthStateChanged(auth,load)
}
init().catch(()=>{note.textContent='Немає з’єднання з Firebase. Оновіть сторінку.'})
