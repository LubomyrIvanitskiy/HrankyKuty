// A visitor can signal a predefined failure, never submit arbitrary text.
// The document contains no UID, URL, message, stack, form data or image.
;(()=>{
 const page=document.currentScript.dataset.page
 const runtime=['exception','rejection','script']
 const options={map:[...runtime,'render','webgl'],site:runtime,house:runtime,church:runtime,
  editor:[...runtime,'login','load'],photo:['decode'],submit:['permission-denied','unavailable','resource-exhausted','unknown']}
 const last=new Map()
 let connecting
 async function connection(){
  const [{firebaseConfig},F,A,D]=await Promise.all([
   import('../dialect/community-config.js'),
   ...['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+k+'.js'))
  ])
  const app=F.getApps().find(a=>a.name==='[DEFAULT]')||F.initializeApp(firebaseConfig)
  const auth=A.getAuth(app)
  await auth.authStateReady()
  if(!auth.currentUser)await A.signInAnonymously(auth)
  return {auth,D,db:D.getFirestore(app)}
 }
 async function write(id,stage,reason){
  const {auth,D,db}=await (connecting??=connection())
  if(!auth.currentUser){connecting=null;return}
  await D.setDoc(D.doc(db,'devDiagnostics',id),{stage,reason,http:0,at:D.serverTimestamp()})
 }
 function signal(stage,reason){
  if(!Object.hasOwn(options,stage)||!options[stage].includes(reason))return
  const id='guest-'+stage+'-'+reason
  if(Date.now()-(last.get(id)||0)<300000)return
  last.set(id,Date.now())
  write(id,stage,reason).catch(()=>{connecting=null})
 }
 window.devFailure=signal
 window.addEventListener('error',e=>{
  if(e.target?.tagName==='SCRIPT')signal(page,'script')
  else if(e.error)signal(page,'exception')
 },true)
 window.addEventListener('unhandledrejection',()=>signal(page,'rejection'))
 if(page==='map')document.addEventListener('webglcontextlost',()=>signal(page,'webgl'),true)
})()
