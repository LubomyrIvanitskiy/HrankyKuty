import {firebaseConfig} from './community-config.js'
import {repository,local} from './records.js?v=3'
import {drive} from './drive.js?v=3'
const $=id=>document.getElementById(id)
const sdk='https://www.gstatic.com/firebasejs/12.6.0/firebase-'
export const online=new URLSearchParams(location.search).has('cloud')
let token='',until=0,repo,D,db,uid,auth
const disk=drive(()=>connected()?token:'')
export function connected(){return !!repo&&Date.now()<until&&!!token&&auth.currentUser?.uid===uid}
function clear(){clearTimeout(retryTimer);retryTimer=null;attempt=0;token='';until=0;repo=null}
async function connect(google){
 clear()
 const [F,A,S]=await Promise.all(['app','auth','firestore'].map(k=>import(sdk+k+'.js')))
 const app=F.getApps()[0]||F.initializeApp(firebaseConfig)
 auth=A.getAuth(app);await auth.authStateReady()
 D=S;db=D.getFirestore(app)
 const u=auth.currentUser
 if(!google||!u?.emailVerified)throw Error('Увійди через Google.')
 const r=repository(D,db,u.uid)
 await r.check()
 if(auth.currentUser?.uid!==u.uid)throw Error('Акаунт змінився.')
 const about=await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)',{headers:{Authorization:'Bearer '+google}})
 if(!about.ok||(await about.json()).user?.emailAddress?.toLowerCase()!==u.email.toLowerCase())throw Error('Потрібен доступ до Диска цього редактора.')
 token=google;until=Date.now()+3300000;repo=r;uid=u.uid
 if(online){
  try{localStorage.setItem('hk-store:'+location.pathname,'drive')}catch{}
  $('linkNote').textContent='Google Диск · оригінал і tour.json в одній папці'
  $('linkTours').textContent='Оновити вхід Google'
  schedule()
  window.dispatchEvent(new Event('nr-connected'))
 }
 return {connected:true}
}
// Fetch the latest snapshot under a per-account lock, including after reconnects.
// A failed Drive copy must never cause the editor to repeat a Firestore write.
let queue=Promise.resolve(),pending=0,retryTimer,attempt=0
function report(message,error=false){
 for(const key of ['mirrorState','mirrorHome']){
  const el=$(key)
  if(!el)continue
  el.hidden=!message;el.textContent=message;el.style.color=error?'#962f14':'#126453'
 }
}
function schedule(id){
 const session=repo,account=uid
 if(!session)return
 const task=async()=>{
  if(repo!==session)return
  if(!connected())throw Error('Онови вхід Google.')
  const all=await session.snapshot()
  const states=all.filter(x=>x.status)
  let count=0,problem
  for(const f of all.filter(x=>x.id&&(!id||id===x.id))){
   if(repo!==session||!connected())return
   try{if(await disk.mirror(f,states))count++}catch(e){problem=e}
  }
  if(problem)throw problem
  return count
 }
 pending++
 report('Оновлюю папку на Диску…')
 queue=queue.then(()=>navigator.locks?.request?navigator.locks.request('hk-tours-'+account,task):task()).then(n=>{
  if(session!==repo||n==null)return
  if(!id){attempt=0;clearTimeout(retryTimer);retryTimer=null}
  if(pending===1&&!retryTimer)report(n?(id?'✓ Розмітка на Диску':'✓ Диск · турів '+n):'')
 }).catch(e=>{
  if(session!==repo)return
  report('JSON на Диску не оновлено. '+(connected()?'Повторю автоматично.':'Онови вхід Google.'),true)
  console.warn('Tour JSON',e.message)
  if(!retryTimer&&connected()){
   retryTimer=setTimeout(()=>{retryTimer=null;if(repo===session)schedule()},Math.min(300000,10000*2**attempt++))
  }
 }).finally(()=>pending--)
}
window.addEventListener('online',()=>{if(connected())schedule()})
window.addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=true}})

async function handle(action,o){
 const [op,query]=action.split('?'),q=new URLSearchParams(query),id=q.get('id')
 const d=typeof o.body==='string'?JSON.parse(o.body):o.body
 if(op==='drive/status')return {connected:connected()}
 if(op==='drive/disconnect'){clear();try{localStorage.removeItem('hk-store:'+location.pathname)}catch{}return {}}
 if(op==='drive/connect')return connect(d.google)
 if(!online&&!op.startsWith('drive/'))return local(op,id,d)
 if(!connected())throw Object.assign(Error('Для хмари увійди через Google. Можна розмічати на пристрої без входу.'),{status:401})
 if(op==='drive/begin')return disk.begin(id,d,o.signal)
 if(op==='drive/part')return disk.part(q,d,o.headers?.['X-Probe']==='1',o.signal)
 if(op==='drive/archive')return disk.copy(d.source,(await D.getDocFromServer(D.doc(db,'familyPublished',d.source))).data(),repo)
 const result=await repo.send(op,id,d)
 if(d)schedule(op==='status'?null:id)
 return result
}
export async function remote(action,o={}){
 try{return Response.json(await handle(action,o))}
 catch(e){
  if(e.status===401)clear()
  if(e.code==='permission-denied')throw Error('Немає доступу до архіву Firebase. Перевір роль редактора й правила Firestore.')
  throw e
 }
}
if(online&&navigator.serviceWorker){
 navigator.serviceWorker.addEventListener('message',async e=>{
  if(e.source!==navigator.serviceWorker.controller||e.data?.kind!=='nr-original'||!e.ports[0])return
  const reply=e.ports[0]
  try{
   const m=/^drive\/media\?id=([-\w]+)$/.exec(e.data.action)
   if(!m||!connected())throw Error()
   const res=await disk.media(m[1],e.data.range)
   reply.postMessage(res,res.body?[res.body]:[])
   }catch(err){
   console.warn('Drive media',err.name,err.message)
   reply.postMessage({error:true})
  }
 })
 navigator.serviceWorker.register('./originals.js',{scope:'./'}).catch(e=>console.warn('Originals',e.message))
}
$('importCloud').onchange=async function(){
 const f=this.files[0];this.value=''
 if(!f)return
 try{
  if(!connected())throw Error('Увійди через Google.')
  const rows=JSON.parse(await f.text()).records
  const n=await repo.migrate(rows)
  $('linkNote').textContent='Перенесено й перевірено турів · '+n
  schedule()
  window.dispatchEvent(new Event('nr-connected'))
 }catch(e){$('linkNote').textContent=e.message}
}

export const owner=()=>connected()?uid:''
