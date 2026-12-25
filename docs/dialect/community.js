import {firebaseConfig} from './community-config.js'
if(firebaseConfig)start().catch(()=>{document.querySelector('#community').textContent='Пропозиції тимчасово недоступні.'})

async function start(){
 const base='https://www.gstatic.com/firebasejs/12.6.0/firebase-'
 const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import(base+k+'.js')))
 const app=F.initializeApp(firebaseConfig)
 const db=D.getFirestore(app),auth=A.getAuth(app)
 const words=D.collection(db,'dictionaryWords')
 const ui=id=>document.getElementById(id)
 const host=ui('community')
 host.innerHTML=`
 <div class="tools"><button id="propose">+ Запропонувати слово</button>
 <button class="plain" id="browse">Слова від читачів</button></div>
 <p id="notice" role="status"></p>
 <div id="wordList"></div>
 <dialog id="proposal" aria-labelledby="proposalTitle">
 <form id="wordForm">
 <h2 id="proposalTitle">Запропонувати слово</h2>
 <p>Слово одразу побачать усі з позначкою «Непідтверджене». Не додавайте контактів або приватних даних.</p>
 <label>Слово або вислів<input name="word" required maxlength="80" placeholder="Як кажуть у вас?"></label>
 <label>Значення<textarea name="meaning" required rows="2" maxlength="300"></textarea></label>
 <label>Приклад у реченні · необов’язково<textarea name="example" rows="2" maxlength="500"></textarea></label>
 <label>Ім’я або псевдонім · необов’язково<input name="author" maxlength="60"></label>
 <label>Село · необов’язково<input name="village" maxlength="80"></label>
 <p id="issue" role="alert"></p>
 <div class="tools"><button id="submitWord">Надіслати</button><button type="button" class="plain" id="cancelWord">Скасувати</button></div>
 </form></dialog>`
 const login=document.createElement('button')
 login.id='wordLogin'
 document.querySelector('footer').append(login)
 const form=ui('wordForm'),dialog=ui('proposal'),list=ui('wordList'),notice=ui('notice')
 const labels={pending:'Непідтверджене',approved:'Підтверджене',rejected:'Відхилене'}
 let admin=false,all=false,editing=null,items=[],stop,roleVersion=0
 const fields=['word','meaning','example','author','village']
 const clean=s=>s.toLowerCase().replace(/[’'ʼ́]/g,'').replace(/\s+/g,' ').trim()
 const search=document.querySelector('input[type=search]')
 function add(parent,tag,text,cls=''){
   const node=document.createElement(tag)
   node.textContent=text
   node.className=cls
   parent.append(node)
   return node
 }
 function show(){
   const q=clean(search.value)
   const rows=items.filter(x=>(admin||x.status!=='rejected')&&(!q||clean([x.word,x.meaning,x.example].join(' ')).includes(q)))
   list.replaceChildren()
   ui('browse').textContent=all?'Згорнути пропозиції':'Слова від читачів ('+items.length+')'
   if(!all&&!q)return
   if(!rows.length){
     if(all)add(list,'p',q?'Збігів серед пропозицій немає.':'Пропозицій ще немає.')
     return
   }
   add(list,'h2','Слова від читачів')
   rows.sort((a,b)=>(admin?Number(b.status==='pending')-Number(a.status==='pending'):0)||(b.created?.seconds||0)-(a.created?.seconds||0))
   for(const row of rows){
     const card=add(list,'article','')
     add(card,'small',labels[row.status],row.status)
     add(card,'h3',row.word,'word')
     add(card,'p',row.meaning)
     if(row.example)add(card,'blockquote',row.example)
     if(row.author||row.village)add(card,'small',[row.author,row.village].filter(Boolean).join(' · '))
     if(!admin)continue
     const actions=add(card,'div','','tools')
     add(actions,'button','Редагувати','plain').onclick=()=>openForm(row)
     for(const [status,label] of [['approved','Підтвердити'],['rejected','Відхилити'],['pending','На перевірку']]){
       if(row.status===status)continue
       const b=add(actions,'button',label,status==='approved'?'':'plain')
       b.onclick=async()=>{
         b.disabled=true
         try{await D.updateDoc(row.ref,{status});notice.textContent='Статус змінено.'}
         catch{notice.textContent='Не вдалося змінити статус.';b.disabled=false}
       }
     }
   }
 }
 function openForm(row){
   editing=row
   form.reset()
   for(const k of fields)form.elements[k].value=row?.[k]||''
   if(!row&&search.value.length<=80)form.elements.word.value=search.value.trim()
   ui('proposalTitle').textContent=row?'Редагувати слово':'Запропонувати слово'
   ui('submitWord').textContent=row?'Зберегти':'Надіслати'
   ui('issue').textContent=''
   dialog.showModal()
 }
 ui('propose').onclick=()=>openForm(null)
 ui('cancelWord').onclick=()=>dialog.close()
 ui('browse').onclick=()=>{all=!all;show()}
 search.addEventListener('input',show)
 window.addEventListener('hashchange',()=>{all=false;show()})
 form.onsubmit=async event=>{
   event.preventDefault()
   const values=Object.fromEntries(fields.map(k=>[k,form.elements[k].value.trim()]))
   const issue=ui('issue')
   if(!/[А-Яа-яІіЇїЄєҐґ]/.test(values.word)||!values.meaning){issue.textContent='Вкажіть слово українською та його значення.';return}
   if(Object.values(values).some(s=>/https?:\/\/|www\./i.test(s))){issue.textContent='Приберіть посилання з тексту.';return}
   ui('submitWord').disabled=ui('cancelWord').disabled=true
   issue.textContent='Зберігаємо…'
   try{
     if(editing)await D.updateDoc(editing.ref,values)
     else{
       const user=auth.currentUser||(await A.signInAnonymously(auth)).user
       const ref=D.doc(words),batch=D.writeBatch(db)
       batch.set(D.doc(db,'dictionaryLimits',user.uid),{at:D.serverTimestamp(),entry:ref.id})
       batch.set(ref,{...values,status:'pending',created:D.serverTimestamp()})
       await batch.commit()
     }
     notice.textContent=editing?'Зміни збережено.':'Дякуємо! Слово чекає на підтвердження.'
     dialog.close()
     all=true
     search.value=''
     search.dispatchEvent(new Event('input'))
   }catch(e){
     issue.textContent=e.code==='permission-denied'?'Запис не прийнято. Між пропозиціями має минути хвилина.':'Не вдалося зберегти. Перевірте з’єднання та повторіть спробу.'
   }finally{ui('submitWord').disabled=ui('cancelWord').disabled=false}
 }
 dialog.oncancel=e=>{if(ui('submitWord').disabled)e.preventDefault()}
 login.onclick=async()=>{
   try{
     if(auth.currentUser&&!auth.currentUser.isAnonymous)await A.signOut(auth)
     else await A.signInWithPopup(auth,new A.GoogleAuthProvider())
   }catch{notice.textContent='Вхід не завершено. Перевірте, чи дозволені спливні вікна.'}
 }
 A.onAuthStateChanged(auth,async user=>{
   const version=++roleVersion
   stop?.()
   items=[]
   admin=false
   show()
   const google=user&&!user.isAnonymous
   login.textContent=google?'Вийти':'Вхід редактора'
   if(!google&&!user)notice.textContent=''
   if(google){
     try{
       const role=await D.getDocFromServer(D.doc(db,'dictionaryAdmins',user.uid))
       if(version!==roleVersion)return
       admin=role.exists();all=admin
       notice.textContent=admin?'Режим редактора.':'Цей обліковий запис не має прав редактора.'
     }catch{if(version!==roleVersion)return;notice.textContent='Не вдалося перевірити права.'}
   }
   const q=admin?words:D.query(words,D.where('status','in',['pending','approved']))
   stop=D.onSnapshot(q,{includeMetadataChanges:true},snap=>{
     if(version!==roleVersion||snap.metadata.hasPendingWrites)return
     items=snap.docs.map(doc=>({...doc.data(),ref:doc.ref}))
     show()
   },()=>{notice.textContent='Пропозиції недоступні. Основний словник працює.'})
 })
}
