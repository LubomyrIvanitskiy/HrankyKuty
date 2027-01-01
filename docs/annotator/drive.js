import {mirrorTour} from './mirror.js?v=1'
const root='https://www.googleapis.com/drive/v3/files'
const uploads='https://www.googleapis.com/upload/drive/v3/files'
const size=8*1024*1024
const expired=()=>{throw Object.assign(Error('Онови доступ до Google Диска.'),{status:401})}
export function drive(token){
 async function call(url,o={}){
  if(!token())expired()
  const r=await fetch(url,{...o,headers:{...o.headers,Authorization:'Bearer '+token()},cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'})
  if(r.status===401)expired()
  return r
 }
 async function json(url,o){
  const r=await call(url,o)
  if(!r.ok)throw Object.assign(Error('Google Диск: '+r.status+'. Перевір доступ і вільне місце.'),{transient:r.status>=500||r.status===429})
  return r.json()
 }
 const list=async(q,fields='id')=>(await json(root+'?'+new URLSearchParams({q:'trashed=false and '+q,fields:'files('+fields+')',pageSize:1}))).files?.[0]
 const post=d=>({method:'POST',body:JSON.stringify(d),headers:{'Content-Type':'application/json'}})
 async function folder(...parts){
  let parent='root'
  for(const name of ['Гранки-Кути','Анотатор',...parts]){
   const mimeType='application/vnd.google-apps.folder'
   const safe=name.replace(/['\\]/g,c=>'\\'+c)
   parent=((await list("'"+parent+"' in parents and mimeType='"+mimeType+"' and name='"+safe+"'"))||await json(root,post({name,parents:[parent],mimeType}))).id
  }
  return parent
 }
 async function begin(id,d,signal){
  const parent=await folder(d.village?'Гранки-Кути':'Новий Розділ',d.title.slice(0,150))
  const meta=post({name:d.name,parents:[parent],mimeType:d.type,appProperties:{nr:'dev',upload:id}})
  const r=await call(uploads+'?uploadType=resumable&fields=id,size',{...meta,signal,headers:{...meta.headers,'X-Upload-Content-Type':d.type,'X-Upload-Content-Length':String(d.size)}})
  const target=r.headers.get('location')
  if(!r.ok||!target||!target.startsWith(uploads+'?'))throw Error('Диск не відкрив завантаження. Перевір дозвіл на файли.')
  return {u:JSON.stringify({target,total:d.size,type:d.type})}
 }
 async function part(q,body,probe,signal){
  const {target,total,type}=JSON.parse(q.get('u'))
  const n=+q.get('n'),start=(n-1)*size,end=start+body.size,id=q.get('id')
  if(!target.startsWith(uploads+'?')||new URL(target).pathname!=='/upload/drive/v3/files'||!/^[-a-f0-9]{36}$/.test(id))throw Error('Неправильна сесія.')
  const put=(range,chunk)=>call(target,{signal,method:'PUT',body:chunk,headers:{'Content-Type':type,'Content-Range':'bytes '+range+'/'+total}})
  const receipt=etag=>({partNumber:n,etag})
  const complete=async r=>{
   const f=r.ok?await r.json():await list("appProperties has {key='upload' and value='"+id+"'}",'id,size')
   if(f?.id&&+f.size===total)return receipt(f.id)
   throw Object.assign(Error('Сесія завершилась. Повтори завантаження.'),{status:410})
  }
  let offset=start
  if(probe){
   const r=await put('*',new Blob())
   if(r.ok||[404,410].includes(r.status))return complete(r)
   if(r.status!==308)throw Object.assign(Error('Диск не відповідає.'),{transient:true})
   offset=Number(r.headers.get('Range')?.split('-')[1]??-1)+1
   if(offset>=end&&end<total)return receipt('part-'+n)
   if(offset<start)throw Object.assign(Error('Повтори завантаження.'),{status:410})
  }
  const r=await put(offset+'-'+(end-1),body.slice(offset-start))
  if(r.ok||[404,410].includes(r.status))return complete(r)
  if(r.status===308&&end<total&&Number(r.headers.get('Range')?.split('-')[1])===end-1)return receipt('part-'+n)
  throw Object.assign(Error('Диск не підтвердив частину.'),{transient:true})
 }
 async function copy(source,doc,repo){
  const p=doc?.payload,house=doc?.house,bytes=p?.image?.toUint8Array()
  if(!bytes||!/^\d{1,8}$/.test(house)||!/^[-\w]{1,128}$/.test(source))return {skipped:true}
  const checksum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
  const tag=source+'_'+checksum,title=p.title||'Фото обійстя'
  let f=await list("appProperties has {key='nrPublished' and value='"+tag+"'}",'id,sha256Checksum')
  const existed=!!f
  if(!f){
   const meta={name:source+'.jpg',parents:[await folder('Обійстя','№'+house)],mimeType:'image/jpeg',appProperties:{nr:'dev',nrPublished:tag,house},description:JSON.stringify({house,title,source:'familyPublished/'+source,date:p.date||'',credit:p.source||''})}
   const b='nr'+crypto.randomUUID()
   const body=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',JSON.stringify(meta),'\r\n--'+b+'\r\nContent-Type: image/jpeg\r\n\r\n',bytes,'\r\n--'+b+'--\r\n'])
   f=await json(uploads+'?uploadType=multipart&fields=id,sha256Checksum',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})
  }
  if(!f.sha256Checksum)f=await json(root+'/'+f.id+'?fields=id,sha256Checksum')
  if(f.sha256Checksum!==checksum)throw Error('Контрольна сума не збігається.')
  await repo.photo({source,title,checksum,house:+house,kind:'photo',storage:'drive',fileId:f.id,time:0,pose:null})
  return {existed,id:f.id}
 }
 const sizes=new Map()
 async function media(id,range){
  if(!/^[-\w]+$/.test(id))throw Error()
  const url=root+'/'+id
  let info=sizes.get(id)
  if(!info){
   info=await json(url+'?fields=size,mimeType')
   if(!Number.isSafeInteger(+info.size)||+info.size<1||! /^(video|image)\//.test(info.mimeType))throw Error('Невідомий формат оригіналу.')
   sizes.set(id,info)
  }
  const total=+info.size,m=/^bytes=(\d+)-(\d*)$/.exec(range||'')
  const start=m?+m[1]:0,end=m?Math.min(total-1,m[2]?+m[2]:Infinity,start+4194303):total-1
  if(start>end)return {status:416,headers:{'Content-Range':'bytes */'+total},body:null}
  const r=await call(url+'?alt=media',{headers:m?{Range:'bytes='+start+'-'+end}:{}})
  if(!r.ok)throw Error('Читання з Диска · '+r.status)
  const headers={'Accept-Ranges':'bytes','Content-Type':info.mimeType}
  if(!m)return {body:r.body,status:r.status,headers}
  if(r.status!==206){await r.body.cancel();throw Error('Диск не повернув фрагмент відео.')}
  const body=await r.arrayBuffer()
  if(body.byteLength!==end-start+1)throw Error('Отримано неповний фрагмент відео.')
  headers['Content-Length']=String(body.byteLength)
  headers['Content-Range']='bytes '+start+'-'+end+'/'+total
  return {body,status:206,headers}
 }
 return {begin,part,media,copy,mirror:(f,states)=>mirrorTour(f,states,{json,folder,list,root,uploads})}
}
