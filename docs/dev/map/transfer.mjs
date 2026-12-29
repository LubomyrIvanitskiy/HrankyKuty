// A single ordinary JPEG with one UTF-8 comment. No Firebase identifiers,
// account data, access tokens or links granting public access travel with it.
const encoder=new TextEncoder()
export function pack(row,code){
 const p=row.payload,house=String(row.house)
 if(!/^[A-F0-9]{12}$/.test(code)||row.status!=='pending'||p?.kind!=='Фото'||
    !p.title?.startsWith('Реконструкція · ')||!/^\d+$|^past:-?\d+:past-[\w.-]+$/.test(house)||
    !/^(?:бл\. )?\d{4}$/.test(p.date))throw Error('record')
 const jpeg=p.image.toUint8Array()
 if(jpeg.length<4||jpeg[0]!==255||jpeg[1]!==216||jpeg.at(-2)!==255||jpeg.at(-1)!==217)throw Error('jpeg')
 const meta={format:'hranky.reconstruction.v1',code,house,number:/^\d+$/.test(house)?Number(house)+1:null,
  year:Number(p.date.slice(-4)),approximate:p.date.startsWith('бл.'),place:p.title,description:p.text}
 if(row.privatePhoto)meta.visibility='editor-only'
 if(typeof p.from==='string'&&p.from.startsWith('cam1|')){
  const values=p.from.slice(5).split('|').map(v=>/^-?\d+(?:\.\d+)?$/.test(v)?Number(v):NaN)
  const [x,y,z,aboveGround,azimuth,pitch,lensX,lensY,shift]=values
  if(values.length===9&&values.every(Number.isFinite)&&azimuth>=0&&azimuth<360&&Math.abs(pitch)<=90&&lensX>0&&lensY>0)
   meta.camera={x,y,z,aboveGround,azimuth,pitch,lensX,lensY,shift}
 }
 if(meta.camera&&/^https:\/\/hranky-kuty\.com\.ua\/dev\/map\/#(?:foot|camera)\/[-0-9./]+$/.test(p.source))
  meta.camera.url=p.source
 const bytes=encoder.encode(JSON.stringify(meta))
 const length=bytes.length+2
 if(length>65535)throw Error('size')
 // Preserve the JFIF header as the first segment if present.
 const offset=jpeg[2]===255&&jpeg[3]===224?4+jpeg[4]*256+jpeg[5]:2
 if(!(offset>=2&&offset<=jpeg.length-2))throw Error('segment')
 return new File([jpeg.slice(0,offset),Uint8Array.of(255,254,length>>>8,length&255),bytes,jpeg.slice(offset)],
  'HK-'+code+'.jpg',{type:'image/jpeg'})
}
// Keep only the status and a short machine-readable reason. Never display or
// persist API responses, OAuth credentials, request bodies or account details.
function driveError(status,reason){
 return Object.assign(Error('drive'),{status,reason})
}
export function driveMessage(error,name){
 const {status,reason}=error
 const check='Перевірте на Диску '+name+' перед повторною спробою.'
 if(reason==='receipt')return 'Google відповів без підтвердження файлу. '+check
 if(reason==='network')return 'Браузер не отримав відповіді від Google Диска. '+check
 if(reason==='timeout')return 'Google Диск не відповів за хвилину. '+check
 if(!status)return 'Не вдалося підготувати запит до Google Диска. Спробуйте через меню телефона.'
 const code=' ('+status+(reason?' · '+reason:'')+')'
 let text
 if(['SERVICE_DISABLED','accessNotConfigured'].includes(reason))
  text='У проєкті сайту вимкнено Google Drive API. Його має ввімкнути адміністратор.'
 else if(reason==='storageQuotaExceeded')text='На Google Диску бракує місця.'
 else if(status===401)text='Google не прийняв авторизацію. Увійдіть у редактор знову.'
 else if(['ACCESS_TOKEN_SCOPE_INSUFFICIENT','insufficientPermissions'].includes(reason))
  text='Google не надав дозволу створювати файли. Повторіть вхід і надайте доступ до Диска.'
 else if(status===429||['rateLimitExceeded','userRateLimitExceeded'].includes(reason))
  text='Google обмежив частоту запитів. Спробуйте пізніше.'
 else if(status===403)text='Google відхилив доступ до Диска.'
 else if(status>=500)text='Помилка сервісу Google. '+check
 else text='Google Диск відхилив запит на збереження.'
 return text+code
}
export async function upload(file,token,signal){
 const boundary='hranky_'+crypto.randomUUID()
 const body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
  JSON.stringify({name:file.name,mimeType:file.type}),'\r\n--'+boundary+'\r\nContent-Type: image/jpeg\r\n\r\n',
  file,'\r\n--'+boundary+'--\r\n'])
 const controller=new AbortController()
 const cancel=()=>controller.abort()
 if(signal?.aborted)cancel()
 signal?.addEventListener('abort',cancel,{once:true})
 const timer=setTimeout(cancel,60000)
 try{
  const res=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',{
   method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+boundary},body,
   signal:controller.signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'})
  const result=await res.json().catch(()=>null)
  if(!res.ok){
   const e=result?.error
   const reason=[e?.details?.find?.(d=>d?.reason)?.reason,e?.errors?.[0]?.reason,e?.status]
    .find(v=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_]{1,63}$/.test(v))
   throw driveError(res.status,reason||'')
  }
  if(result?.name!==file.name||!result.id)throw driveError(0,'receipt')
  return result.id
 }catch(e){
  if(signal?.aborted||e.message==='drive')throw e
  throw driveError(0,controller.signal.aborted?'timeout':'network')
 }finally{
  clearTimeout(timer)
  signal?.removeEventListener('abort',cancel)
 }
}
