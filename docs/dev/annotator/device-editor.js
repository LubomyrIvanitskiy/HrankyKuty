import {firebaseConfig} from './community-config.js'
const $=id=>document.getElementById(id)
const sdk='https://www.gstatic.com/firebasejs/12.6.0/firebase-'
let auth,A,F,account,ready,connected=false
async function initialize(){
 ;[F,A]=await Promise.all(['app','auth'].map(n=>import(sdk+n+'.js')))
 const app=F.getApps()[0]||F.initializeApp(firebaseConfig)
 auth=A.getAuth(app)
 await auth.authStateReady()
 account=auth.currentUser
}
function message(text){$('driveStatus').textContent=text}
function status(on){
 connected=on
 $('connectDrive').textContent=on?'Оновити доступ':'Підключити Google Диск'
 $('syncPublished').hidden=$('syncNote').hidden=$('disconnectDrive').hidden=!on
 $('cabinet').textContent=on?'Диск ✓':'Кабінет редактора'
 message(on?'Диск підключено. Нові оригінали зберігаються в папці «Гранки-Кути / Анотатор».':'Увійди як редактор і дозволь роботу з файлами анотатора.')
}
export function mountEditor(api,restore){
 const dialog=$('editorDialog')
 function open(){
  if(!dialog.open)dialog.showModal()
  $('connectDrive').disabled=true
  message('Перевіряю обліковий запис…')
  ready??=initialize()
  Promise.all([ready,api('drive/status')]).then(([,s])=>{
   status(s.connected);$('connectDrive').disabled=false
  }).catch(()=>{ready=null;message('Не вдалося завантажити Google. Відкрий анотатор у Chrome або Safari й повтори.')})
 }
 $('cabinet').onclick=$('editorHelp').onclick=open
 $('closeEditor').onclick=()=>dialog.close()
 $('connectDrive').onclick=async()=>{
  const provider=new A.GoogleAuthProvider()
  provider.addScope('https://www.googleapis.com/auth/drive.file')
  provider.setCustomParameters(account?.email?{login_hint:account.email}:{prompt:'select_account'})
  $('connectDrive').disabled=true
  try{
   const result=await A.signInWithPopup(auth,provider)
   const google=A.GoogleAuthProvider.credentialFromResult(result)?.accessToken
   if(!google)throw Error('Google не повернув дозвіл на файли.')
   const data=await api('drive/connect',{google,firebase:await result.user.getIdToken()})
   if(!data.connected||!(await api('drive/status')).connected)throw Error('Перевір дозвіл на cookies і відкрий сторінку у звичайному браузері.')
   account=result.user;status(true);restore();if(new URLSearchParams(location.search).has('cloud'))dialog.close()
  }catch(e){
   const messages={'auth/unauthorized-domain':'Додай '+location.hostname+' у Firebase Authentication → Settings → Authorized domains.','auth/popup-blocked':'Дозволь спливні вікна або відкрий анотатор у Chrome чи Safari.','auth/popup-closed-by-user':'Вікно входу закрито. Спробуй ще раз.'}
   message(messages[e.code]||e.message)
  }finally{$('connectDrive').disabled=false}
 }
 $('disconnectDrive').onclick=async()=>{
  try{await api('drive/disconnect',{});status(false);await A.signOut(auth);account=null;location.reload()}catch{message('Не вдалося завершити сеанс.')}
 }
 $('syncPublished').onclick=async()=>{
  if(!connected||!account)return message('Спочатку онови доступ до Google Диска.')
  $('syncPublished').disabled=true
  let copied=0,verified=0,after
  try{
   const D=await import(sdk+'firestore.js'),db=D.getFirestore()
   do{
    const page=await D.getDocsFromServer(D.query(D.collection(db,'familyPublished'),D.orderBy(D.documentId()),...(after?[D.startAfter(after)]:[]),D.limit(12)))
    for(const doc of page.docs){
     if(!doc.data().payload?.image?.toUint8Array().length)continue
     message('Копіюю схвалені фото · перевірено '+(copied+verified))
     const result=await api('drive/archive',{source:doc.id,firebase:await account.getIdToken()})
     if(!result.skipped)result.existed?verified++:copied++
    }
    after=page.size===12?page.docs.at(-1):null
   }while(after)
   message('Нових копій — '+copied+'. Уже на Диску — '+verified+'.')
  }catch(e){message('Скопійовано '+copied+'. '+e.message)}
  finally{$('syncPublished').disabled=false}
 }
 $('findHouse').onclick=async()=>{
  const house=$('houseSearch').value.trim(),out=$('houseResults')
  if(!/^[1-9]\d{0,7}$/.test(house))return message('Введи номер хати.')
  out.replaceChildren()
  try{
   const records=await api('house?id='+house)
   let gap=false
   try{
    await ready
    const D=await import(sdk+'firestore.js')
    const db=D.getFirestore()
    const snapshots=await D.getDocs(D.query(D.collection(db,'familyPublished'),D.where('house','==',house)))
    for(const doc of snapshots.docs){
     const p=doc.data().payload
     if(!p.image?.toUint8Array().length)continue
     const archived=records.find(r=>r.source===doc.id)
     if(archived){archived.image=p.image;continue}
     records.push({house:+house,kind:'photo',storage:'firestore',fileId:doc.id,title:p.title||'Фото обійстя',time:0,pose:null,image:p.image})
    }
   }catch{gap=true}
   for(const row of records){
    const el=document.createElement(row.tour||row.source?'a':'div')
    el.textContent=row.title+' · '+(row.tour?row.time.toFixed(1)+' с':'Схвалене фото')
    if(row.tour)el.href=(new URLSearchParams(location.search).has('cloud')?'./?cloud=1&route=':'./?route=')+encodeURIComponent(row.tour)+'&at='+row.time+(row.id?'&view='+encodeURIComponent(row.id):'')
    else if(row.source){el.href='https://drive.google.com/open?id='+encodeURIComponent(row.fileId);el.target='_blank';el.rel='noopener noreferrer'}
    if(row.image){
     const img=document.createElement('img')
     img.src='data:image/jpeg;base64,'+row.image.toBase64();img.alt=row.title;el.append(img)
    }
    out.append(el)
   }
   message('Матеріалів для №'+house+' · '+records.length+(gap?' · Не вдалося прочитати опубліковані фото.':''))
  }catch(e){message(e.message)}
 }
 if(new URLSearchParams(location.search).has('cabinet')){
  history.replaceState(null,'',location.pathname)
  open()
 }
 return open
}
