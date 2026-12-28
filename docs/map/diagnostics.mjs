// No strings from an exception or user input go into Firestore.
// A fixed document per stage and reason keeps the journal bounded.
export const stages=['drive','driveAuth','queue','attachment','share','photo','submit','map','editor','check']
export const reasons=['SERVICE_DISABLED','accessNotConfigured','ACCESS_TOKEN_SCOPE_INSUFFICIENT','insufficientPermissions','storageQuotaExceeded','rateLimitExceeded','userRateLimitExceeded','dailyLimitExceeded','domainPolicy','authError','invalidCredentials','forbidden','backendError','invalidArgument','PERMISSION_DENIED','UNAUTHENTICATED','INVALID_ARGUMENT','RESOURCE_EXHAUSTED','INTERNAL','UNAVAILABLE','network','timeout','receipt','permission-denied','resource-exhausted','unavailable','deadline-exceeded','popup-blocked','network-request-failed','unauthorized-domain','invalid-credential','account-exists-with-different-credential','scope','decode','encode','format','render','exception','rejection','unknown','test']
export const statuses=[0,400,401,403,404,408,409,412,413,415,429,500,502,503,504]
export function classify(stage,error={}){
 if(!stages.includes(stage))return null
 const raw=error?.reason||error?.code
 if(raw==='auth/popup-closed-by-user'||error?.name==='AbortError')return null
 const tag=typeof raw==='string'?raw.replace(/^auth\//,''):''
 const reason=reasons.includes(tag)?tag:'unknown'
 return {stage,reason,http:statuses.includes(error?.status)?error.status:0}
}
export function journal(D,db){
 const last=new Map()
 return async(stage,error)=>{
  const data=classify(stage,error)
  if(!data)return 'ignored'
  const key=data.stage+'-'+data.reason
  if(Date.now()-(last.get(key)||0)<60000)return 'recent'
  last.set(key,Date.now())
  try{
   await D.setDoc(D.doc(db,'devDiagnostics',key),{...data,at:D.serverTimestamp()})
   return 'saved'
  }catch{
   last.delete(key)
   return 'local'
  }
 }
}
export function watchFailures(record){
 window.addEventListener('error',event=>{if(event.error)record('exception')})
 window.addEventListener('unhandledrejection',()=>record('rejection'))
}
