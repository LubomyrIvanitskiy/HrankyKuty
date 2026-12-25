import {firebaseConfig} from './community-config.js'
if(firebaseConfig)start().catch(()=>{document.querySelector('#community').textContent='Пропозиції тимчасово недоступні.'})

async function start(){
 const base='https://www.gstatic.com/firebasejs/12.6.0/firebase-'
 const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import(base+k+'.js')))
 const app=F.initializeApp(firebaseConfig)
 const db=D.getFirestore(app),auth=A.getAuth(app)
 const words=D.collection(db,'dictionaryWords')
 const ui=id=>document.getElementById(id)
 const host=ui('community'),dict=window.dictionary
 host.innerHTML=`
 <div class="tools toolbar"><button id="propose">＋ Запропонувати слово</button>
 <button id="manage" class="plain" hidden>Редактор</button></div>
 <p id="notice" role="status"></p>
 <dialog id="menu" aria-label="Редактор"><h2>Редактор</h2>
 <div id="links"><a href="#pending">На перевірці</a><a href="#approved">Підтверджені</a><a href="#rejected">Відхилені</a></div>
 <p id="permissions" hidden>Для керування темами онови правила Firestore й перезавантаж сторінку.</p>
 <button id="createTopic">＋ Створити тему</button>
 <button class="plain" id="closeMenu">Закрити</button></dialog>
 <dialog id="thanks" aria-labelledby="thanksTitle"><h2 id="thanksTitle">Дякуємо за слово!</h2>
 <p>Ваша пропозиція вже в темі «Різне» з позначкою «Непідтверджене».</p>
 <p>Редактор перевірить слово й значення. Він може прийняти запропоновану тему, вибрати іншу або залишити слово в «Різному».</p>
 <p>Якщо редактор відхилить слово, пояснення побачать усі в темі «Відхилені».</p>
 <form method="dialog"><button>Зрозуміло</button></form></dialog>
 <dialog id="proposal" aria-labelledby="proposalTitle">
 <form id="wordForm">
 <h2 id="proposalTitle"></h2>
 <p id="hint">До перевірки слово буде в «Різному». Усі поля й коментар редактора публічні.</p>
 <fieldset id="fields">
 <label>Слово або вислів<input name="word" required maxlength="80"></label>
 <label>Значення<textarea name="meaning" required rows="2" maxlength="300"></textarea></label>
 <label>Приклад у реченні · необов’язково<textarea name="example" rows="2" maxlength="500"></textarea></label>
 <label>Ім’я або псевдонім · необов’язково<input name="author" maxlength="60"></label>
 <label>Село · необов’язково<input name="village" maxlength="80"></label>
 </fieldset>
 <label id="state">Статус<select id="status"><option value="pending">На перевірці</option><option value="approved">Підтверджене</option><option value="rejected">Відхилене</option></select></label>
 <label id="reasonBox">Чому відхилено · видно всім читачам<textarea id="reason" maxlength="350" rows="3"></textarea></label>
 <div id="categories">
 <button type="button" class="plain" id="accept"></button>
 <label id="topicBox"><span id="topicLabel"></span><select id="topic"></select></label>
 <label id="newBox" hidden>Назва теми<input id="newTitle" maxlength="50"></label>
 <p id="topicHint"></p>
 </div>
 <p id="issue" role="alert"></p>
 <div class="tools"><button id="submitWord"></button><button type="button" class="plain" id="cancelWord">Скасувати</button></div>
 <button type="button" id="deleteWord" class="plain">Видалити назавжди</button>
 </form></dialog>`
 const login=document.createElement('button')
 login.id='wordLogin'
 document.querySelector('footer').append(login)
 const dialog=ui('proposal'),form=ui('wordForm'),notice=ui('notice'),menu=ui('menu')
 const topic=ui('topic'),status=ui('status'),name=ui('newTitle')
 const fields=['word','meaning','example','author','village']
 const categories=D.collection(db,'dictionaryTopics'),positions=D.collection(db,'dictionaryMoves')
 let admin=false,roleVersion=0,stop,items=[],extra=[],moves=new Map(),canGroup=false
 let editing,mode,toast
 function message(text){
   clearTimeout(toast)
   notice.textContent=text
   toast=setTimeout(()=>notice.textContent='',6000)
 }
 function refresh(){
   dict.catalog(items,extra,moves,admin)
   const count=items.filter(r=>r.status==='pending').length
   ui('manage').hidden=!admin
   ui('manage').textContent=count?'Редактор · '+count:'Редактор'
   ui('createTopic').hidden=!canGroup
   ui('permissions').hidden=canGroup
   login.textContent=admin?'Вийти з режиму редактора':auth.currentUser&&!auth.currentUser.isAnonymous?'Вийти':'Вхід редактора'
 }
 function findTopic(title){return dict.topics.find(t=>dict.normal(t.title)===dict.normal(title))}
 function update(){
   const approve=mode==='edit'&&status.value==='approved'
   const reject=mode==='edit'&&status.value==='rejected'
   ui('reasonBox').hidden=!reject
   ui('reason').required=reject
   ui('deleteWord').hidden=!reject||editing.status!=='rejected'
   ui('categories').hidden=reject||(!canGroup&&mode!=='add')||mode==='edit'&&!approve&&!editing.suggestion
   ui('accept').hidden=editing?.status==='approved'||!editing?.suggestion||mode!=='edit'||status.value==='rejected'
   ui('topicBox').hidden=mode==='create'||mode==='edit'&&!approve
   ui('newBox').hidden=mode!=='create'&&(topic.value!=='new'||ui('topicBox').hidden)
   name.required=!ui('newBox').hidden
   ui('topicHint').textContent=approve?'Якщо не вибрати тему, слово залишиться в «Різному».':''
   ui('submitWord').textContent=mode==='create'?'Створити':mode==='add'?'Надіслати':mode==='move'?'Перемістити':
    approve&&editing.status!=='approved'?'Підтвердити':status.value==='rejected'&&editing.status!=='rejected'?'Відхилити':'Зберегти'
 }
 function open(kind,row=null,current=null){
   mode=kind
   editing=row
   form.reset()
   // Keep the category near the meaning for readers and below the status for editors.
   if(kind==='add')form.elements.meaning.closest('label').after(ui('categories'))
   else ui('reasonBox').after(ui('categories'))
   ui('issue').textContent=''
   ui('hint').hidden=kind!=='add'
   ui('fields').disabled=ui('fields').hidden=kind==='move'||kind==='create'
   ui('state').hidden=kind!=='edit'
   ui('proposalTitle').textContent=({create:'Нова тема',move:'Перемістити «'+(row?.word||'')+'»',edit:'Редагувати слово',add:'Запропонувати слово'})[kind]
   for(const k of fields)form.elements[k].value=row?.[k]||''
   if(kind==='add')form.elements.village.value='Гранки-Кути'
   const query=document.querySelector('input[type=search]').value.trim()
   if(kind==='add'&&query.length<=80)form.elements.word.value=query
   ui('reason').value=row?.reason||''
   status.value=row?.status||'pending'
   ui('topicLabel').textContent=kind==='add'?'Запропонована категорія':'Тема'
   topic.replaceChildren(...dict.topics.map(t=>new Option(t.title,t.key)))
   topic.add(new Option(kind==='add'?'Інша назва…':'＋ Створити тему…','new'))
   topic.value=current?.key||'misc'
   ui('accept').textContent='Прийняти тему «'+(row?.suggestion||'')+'»'
   update()
   dialog.showModal()
   dialog.scrollTop=0
 }
 ui('accept').onclick=()=>{
   const suggested=editing.suggestion
   status.value='approved'
   topic.value=findTopic(suggested)?.key||'new'
   name.value=suggested
   update()
 }
 ui('manage').onclick=()=>menu.showModal()
 ui('links').onclick=e=>{
   if(!e.target.hash)return
   menu.close()
   if(location.hash===e.target.hash)dict.reset()
 }
 ui('createTopic').onclick=()=>{menu.close();open('create')}
 ui('closeMenu').onclick=()=>menu.close()
 ui('propose').onclick=()=>open('add',null,dict.selected())
 ui('cancelWord').onclick=()=>dialog.close()
 status.onchange=topic.onchange=update
 ui('content').addEventListener('click',event=>{
   const b=event.target.closest('.editWord')
   if(!b||!admin)return
   const {r,t}=dict.at(+b.dataset.row)
   if(!r.community&&!canGroup)return message('Для переміщення потрібні оновлені правила Firestore.')
   open(r.community?'edit':'move',r,t)
 })
 ui('deleteWord').onclick=async()=>{
   if(!admin||editing?.status!=='rejected'||!confirm('Назавжди видалити «'+editing.word+'» разом із поясненням? Відновити запис буде неможливо.'))return
   ui('submitWord').disabled=ui('deleteWord').disabled=ui('cancelWord').disabled=true
   try{
     await D.deleteDoc(editing.ref)
     dialog.close()
     message('Запис видалено.')
   }catch{ui('issue').textContent='Видалити не вдалося. Перевір права та статус слова.'}
   finally{ui('submitWord').disabled=ui('deleteWord').disabled=ui('cancelWord').disabled=false}
 }
 form.onsubmit=async event=>{
   event.preventDefault()
   const issue=ui('issue')
   const values=Object.fromEntries(fields.map(k=>[k,form.elements[k].value.trim()]))
   const title=name.value.trim(),create=!ui('newBox').hidden
   if(!ui('fields').disabled&&(!/[А-Яа-яІіЇїЄєҐґ]/.test(values.word)||!values.meaning)){issue.textContent='Вкажіть слово українською та його значення.';return}
   if(create&&!/[А-Яа-яІіЇїЄєҐґ]/.test(title)){issue.textContent='Вкажіть назву українською.';return}
   if([...Object.values(values),title,ui('reason').value].some(s=>/https?:\/\/|www\./i.test(s))){issue.textContent='Приберіть посилання.';return}
   if(mode==='edit'&&status.value==='rejected'){
     if(!canGroup){issue.textContent='Спочатку онови правила Firestore й перезавантаж сторінку.';return}
     if(!ui('reason').value.trim()){issue.textContent='Поясни причину відхилення.';return}
     values.reason=ui('reason').value.trim()
   }else if(editing?.reason)values.reason=''
   const existing=create&&findTopic(title)
   if(mode==='create'&&existing){issue.textContent='Така тема вже є.';return}
   ui('submitWord').disabled=ui('deleteWord').disabled=ui('cancelWord').disabled=true
   issue.textContent='Зберігаємо…'
   try{
     const batch=D.writeBatch(db)
     let target=topic.value||'misc'
     if(mode==='add'){
       const user=auth.currentUser||(await A.signInAnonymously(auth)).user
       const ref=D.doc(words)
       batch.set(D.doc(db,'dictionaryLimits',user.uid),{at:D.serverTimestamp(),entry:ref.id})
       if(target!=='misc')values.suggestion=create?title:topic.selectedOptions[0].text
       batch.set(ref,{...values,status:'pending',created:D.serverTimestamp()})
     }else{
       if(!admin)throw Error('role')
       if(create){
         target=existing?.key||'cat_'+D.doc(categories).id
         if(!existing)batch.set(D.doc(categories,target),{title})
       }
       if(mode==='move')batch.set(D.doc(positions,editing.id),{topic:target})
       if(mode==='edit'){
         if(canGroup)values.topic=status.value==='approved'?target:'misc'
         batch.update(editing.ref,{...values,status:status.value})
       }
     }
     await batch.commit()
     dialog.close()
     if(mode==='add'){
       if(location.hash!=='#misc')location.hash='misc'
       else dict.reset()
       ui('thanks').showModal()
     }else if(mode==='create'){
       location.hash=target
       message('Тему створено.')
     }else message('Зміни збережено.')
   }catch(e){
     if(e.code==='permission-denied'&&mode==='add'&&values.suggestion&&!canGroup){
       issue.textContent='Не вдалося зберегти категорію. Оберіть «Різне», щоб надіслати слово без неї, або спробуйте пізніше.'
       return
     }
     issue.textContent=e.code==='permission-denied'&&mode==='add'?'Запис не прийнято. Між пропозиціями має минути хвилина.':'Не вдалося зберегти. Перевірте права й з’єднання.'
   }finally{ui('submitWord').disabled=ui('deleteWord').disabled=ui('cancelWord').disabled=false}
 }
 dialog.oncancel=e=>{if(ui('submitWord').disabled)e.preventDefault()}
 D.onSnapshot(categories,{includeMetadataChanges:true},snap=>{
   if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)return
   extra=snap.docs.filter(d=>/^cat_[a-zA-Z0-9]{20}$/.test(d.id)).map(d=>({key:d.id,title:d.data().title})).sort((a,b)=>a.title.localeCompare(b.title,'uk'))
   if(!canGroup){
     canGroup=true
     if(dialog.open){
       for(const t of extra)topic.add(new Option(t.title,t.key),topic.length-1)
       update()
     }
     listenWords()
   }
   refresh()
 },()=>{canGroup=false;refresh()})
 D.onSnapshot(positions,{includeMetadataChanges:true},snap=>{
   if(snap.metadata.hasPendingWrites)return
   moves=new Map(snap.docs.map(d=>[d.id,d.data().topic]))
   refresh()
 },()=>{})
 login.onclick=async()=>{
   try{
     if(auth.currentUser&&!auth.currentUser.isAnonymous)await A.signOut(auth)
     else await A.signInWithPopup(auth,new A.GoogleAuthProvider())
   }catch{message('Вхід не завершено. Перевірте, чи дозволені спливні вікна.')}
 }
 A.onAuthStateChanged(auth,async user=>{
   const version=++roleVersion
   stop?.()
   items=[]
   admin=false
   refresh()
   if(user&&!user.isAnonymous){
     try{
       const role=await D.getDocFromServer(D.doc(db,'dictionaryAdmins',user.uid))
       if(version!==roleVersion)return
       admin=role.exists()
       refresh()
       if(!admin)message('Цей обліковий запис не має прав редактора.')
     }catch{if(version!==roleVersion)return;message('Не вдалося перевірити права.')}
   }
   listenWords()
 })
 function listenWords(){
   const version=roleVersion
   stop?.()
   const states=canGroup?['pending','approved','rejected']:['pending','approved']
   const q=admin?words:D.query(words,D.where('status','in',states))
   stop=D.onSnapshot(q,{includeMetadataChanges:true},snap=>{
     if(version!==roleVersion||snap.metadata.hasPendingWrites)return
     items=snap.docs.map(doc=>({...doc.data(),id:'reader-'+doc.id,community:true,ref:doc.ref}))
     refresh()
   },()=>{message('Пропозиції недоступні. Основний словник працює.')})
 }
}
