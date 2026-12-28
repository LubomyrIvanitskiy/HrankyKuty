import {pack,link,inboxId} from './letter.js'
const $=id=>document.getElementById(id),files=[],form=$('letter')
function render(){
 $('list').replaceChildren()
 for(const [i,f] of files.entries()){
  const li=document.createElement('li'),remove=document.createElement('button')
  remove.type='button'
  remove.textContent='Вилучити'
  remove.onclick=()=>{files.splice(i,1);$('filesError').textContent='';render()}
  li.append(f.name+' · '+Math.ceil(f.size/1024)+' КіБ ',remove)
  $('list').append(li)
 }
}
$('files').onchange=e=>{
 const selection=[...e.target.files]
 e.target.value=''
 if(files.length+selection.length>5){
  $('filesError').textContent='Цей вибір не додано. Загалом можна прикріпити до 5 файлів.'
  return
 }
 $('filesError').textContent=''
 files.push(...selection)
 render()
}
async function deliver(payload,bytes){
 const {firebaseConfig}=await import('../dialect/community-config.js')
 const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+k+'.js')))
 const app=F.initializeApp(firebaseConfig),db=D.getFirestore(app),auth=A.getAuth(app)
 await auth.authStateReady()
 const user=auth.currentUser||(await A.signInAnonymously(auth)).user
 const ref=D.doc(D.collection(db,'familyRequests')),batch=D.writeBatch(db)
 batch.set(D.doc(db,'familyLimits',user.uid),{entry:ref.id,at:D.serverTimestamp()})
 batch.set(ref,{uid:user.uid,house:inboxId,status:'pending',reason:'',created:D.serverTimestamp(),
  payload:{...payload,kind:'Документ',to:'',date:'',now:false,image:D.Bytes.fromUint8Array(bytes)}})
 await batch.commit()
}
form.onsubmit=async e=>{
 e.preventDefault()
 if($('fields').disabled)return
 const status=$('status'),value=id=>$(id).value.trim()
 for(const id of ['title','body','author','source']){
  $(id).setCustomValidity(id==='source'?(value(id)&&!link(value(id))?'Вкажіть повне посилання https:// без даних для входу.':''):value(id)?'':'Заповніть поле.')
  $(id).oninput=()=>$(id).setCustomValidity('')
  if(!$(id).reportValidity())return
 }
 $('fields').disabled=true
 status.textContent='Готуємо вкладення…'
 let sending=false
 try{
  const bytes=await pack(files)
  if(!navigator.onLine)throw Error('Перевірте інтернет і спробуйте ще раз.')
  sending=true
  status.textContent='Надсилаємо, дочекайтеся підтвердження…'
  await deliver({title:value('title'),text:value('body'),from:value('author'),source:link(value('source'))},bytes)
  form.reset();files.length=0;render()
  $('filesError').textContent=''
  status.textContent='Дякуємо! Лист надійшов до редакторської скриньки.'
 }catch(err){
  status.textContent=sending?'Не вдалося надіслати лист. Перевірте з’єднання і повторіть через 10 секунд.':err instanceof DOMException?'Фото не вдалося прочитати. Замініть його або додайте посилання.':err.message
 }finally{$('fields').disabled=false;status.focus()}
}
$('send').disabled=false
