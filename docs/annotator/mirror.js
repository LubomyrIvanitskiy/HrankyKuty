// The original stays where Drive stored it. Only annotated, non-deleted observations are exported.
export function packTour(f,states,media){
 const points=JSON.parse(f.points),ride=JSON.parse(f.ride||'{}')
 const views=ride.views??(ride.shots||[]).map(([time,...pose])=>({time,pose,id:'t'+time,house:ride.houses?.find(h=>h[0]===time)?.[1]??null}))
 const comments=(f.notes||[]).filter(n=>!n.deleted&&n.video===f.video&&(!n.shot||views.some(v=>v.id===n.shot)))
 const houses=new Set(views.map(v=>v.house).filter(Boolean))
 const marks=ride.marks||[]
 let length=0
 const distances=points.map(([x,z],i)=>i?length+=Math.hypot(x-points[i-1][0],z-points[i-1][1]):0)
 const anchors=[[0,0],...marks,[f.duration,1]]
 const track=points.map(([x,z,t],i)=>{
  const s=length?distances[i]/length:0
  const j=anchors.findIndex((a,k)=>k&&a[1]>=s)
  const [a,left]=anchors[j-1],[b,right]=anchors[j]
  const seconds=t??(f.duration?+(a+(b-a)*(s-left)/(right-left||1)).toFixed(3):null)
  return {lon:24.164+x/74100,lat:49.472+z/111180,seconds}
 })
 return {schema:'hranky-tour-v1',id:f.id,title:f.title,rev:f.rev,updated:f.updated,deleted:f.deleted||null,
  kind:media?ride.kind||'video':'route',duration:f.duration,video:f.video||null,original:media?{name:media.name,size:+media.size,fileId:media.id}:null,
  coordinates:'points: east/north metres from 24.164 E, 49.472 N. track: lon/lat, interpolated seconds. ride.marks: seconds, distance fraction. Angles in radians.',
  points,track,ride,views,comments,states:states.filter(s=>houses.has(s.house)).sort((a,b)=>a.house-b.house)}
}
export async function mirrorTour(f,states,{json,folder,list,root,uploads}){
 if(!/^[a-f0-9-]{36}$/.test(f.id))throw Error('Невірний ID туру.')
 const query="appProperties has {key='hkTour' and value='"+f.id+"'}"
 const existing=await list(query,'id,parents,sha256Checksum,name')
 if(f.deleted&&!existing)return
 let media=null,parent
 if(f.video){
  if(!/^drive:[-\w]+$/.test(f.video))throw Error('Оригінал поза Диском.')
  media=await json(root+'/'+f.video.slice(6)+'?fields=id,name,size,parents,trashed,ownedByMe,appProperties')
  if(media.trashed||!media.ownedByMe||!media.parents?.[0]||media.appProperties?.nr!=='dev')throw Error('Перевір папку оригіналу.')
  parent=media.parents[0]
 }else parent=existing?.parents?.[0]||await folder(JSON.parse(f.ride||'{}').village?'Гранки-Кути':'Новий Розділ',f.title.slice(0,150))
 if(!/^[-\w]+$/.test(parent))throw Error('Немає папки туру.')
 const content=JSON.stringify(packTour(f,states,media),null,2)
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(content))),v=>v.toString(16).padStart(2,'0')).join('')
 const same=existing?.parents?.includes(parent)
 if(same&&existing.sha256Checksum===digest)return parent
 const type='application/json',fields='fields=id,sha256Checksum'
 let result
 if(existing){
  if(!same)throw Error('Папка оригіналу змінилася. Перевір розмітку на Диску.')
  result=await json(uploads+'/'+existing.id+'?uploadType=media&'+fields,{method:'PATCH',headers:{'Content-Type':type},body:content})
 }else{
  const taken=await list("'"+parent+"' in parents and name='tour.json'")
  const meta={name:taken?'tour-'+f.id+'.json':'tour.json',mimeType:type,parents:[parent],appProperties:{hkTour:f.id}}
  const b='hk'+crypto.randomUUID()
  const body=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',JSON.stringify(meta),'\r\n--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',content,'\r\n--'+b+'--\r\n'])
  result=await json(uploads+'?uploadType=multipart&'+fields,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})
 }
 if(!result.sha256Checksum)result=await json(root+'/'+result.id+'?fields=sha256Checksum')
 if(result.sha256Checksum!==digest)throw Error('Диск не підтвердив вміст JSON.')
 return parent
}
