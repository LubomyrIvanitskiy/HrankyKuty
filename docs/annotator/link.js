// GitHub Pages serves this editor. Only the user's private Sites window owns the session.
const server='https://novyi-rozdil-dev.greatcroissant33.chatgpt.site'
const launch=document.querySelector('#linkTours'),note=document.querySelector('#linkNote'),privateLink=document.querySelector('#privateLink')
let popup,port,deadline
const offline='Підключи приватні тури, щоб відкрити архів або зберегти зміни.'
export function connected(){return !!port&&!!popup&&!popup.closed}
function hint(t){
 note.textContent=t
 privateLink.href=server+'/'+location.search
 launch.disabled=false
 launch.textContent='Підключити тури'
}
export async function request(action,options){
 if(!connected()){
  hint(offline)
  if(!document.body.classList.contains('home'))document.querySelector('#linkDialog').showModal()
  throw Error(offline)
 }
 const {body,signal,range,headers}=options
 const msg={action,body,range,probe:headers?.['X-Probe']==='1'}
 return new Promise((resolve,reject)=>{
  const {port1,port2}=new MessageChannel()
  const cancel=()=>{port1.postMessage('stop');port1.close();reject(Error('З’єднання перервано.'))}
  if(signal?.aborted)return cancel()
  signal?.addEventListener('abort',cancel,{once:true})
  port1.onmessage=({data})=>{
   signal?.removeEventListener('abort',cancel);port1.close()
   if(data.error)return reject(Error('Перевір вхід до приватного анотатора.'))
   resolve(data)
  }
  port.postMessage(msg,[port2])
 })
}
export async function remote(action,options){
 const r=await request(action,options)
 return new Response(r.body,{status:r.status,headers:r.headers})
}
async function media(){
 if(!navigator.serviceWorker)throw Error('Для відео потрібен захищений браузер.')
 navigator.serviceWorker.addEventListener('message',async e=>{
  if(e.source!==navigator.serviceWorker.controller||e.data?.kind!=='nr-original'||!e.ports[0])return
  const reply=e.ports[0]
  try{
   const {action,range}=e.data
   if(!/^(drive\/media|video)\?id=[-\w]+$/.test(action))throw Error()
   const res=await request(action,{range,signal:AbortSignal.timeout(45000)})
   reply.postMessage(res,res.body?[res.body]:[])
  }catch{reply.postMessage({error:true})}
 })
 await navigator.serviceWorker.register('./originals.js',{scope:'./'})
 await navigator.serviceWorker.ready
}
const prepared=media().then(()=>true,()=>false)
window.addEventListener('message',e=>{
 if(e.origin!==server||e.source!==popup||e.data!=='nr-dev-ready')return
 clearTimeout(deadline)
 const {port1,port2}=new MessageChannel()
 const active=popup
 port1.onmessage=async e=>{
  if(e.data!=='connected'||active!==popup)return
  port?.close();port=port1
  document.querySelector('#linkDialog').close()
  const ok=await prepared
  launch.disabled=false;launch.textContent='Підключено ✓'
  note.textContent=ok?'Залиш вкладку підключення відкритою.':'У цьому браузері відкрий відео в приватному анотаторі.'
  window.dispatchEvent(new Event('nr-connected'))
 }
 popup.postMessage('nr-dev-request',server,[port2])
})
function start(){
 if(connected()){popup.focus();return}
 popup=window.open(server+'/connect','_blank','popup,width=460,height=540')
 if(!popup)return hint('Браузер заблокував нову вкладку. Відкрий приватний анотатор.')
 note.textContent='Підтвердь підключення в новій вкладці.'
 clearTimeout(deadline)
 deadline=setTimeout(()=>{if(!connected())hint('Не вдалося з’єднати вкладки. Відкрий приватний анотатор.')},15000)
}
launch.onclick=document.querySelector('#linkAgain').onclick=start
window.addEventListener('focus',()=>{if(popup?.closed)hint(offline)})
window.addEventListener('pagehide',()=>{port?.close();if(popup&&!popup.closed)popup.close()})
for(const a of document.querySelectorAll('.privateLink'))a.onclick=()=>{a.href=server+'/'+location.search}
