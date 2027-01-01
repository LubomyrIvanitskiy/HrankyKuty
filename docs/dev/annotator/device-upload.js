// Keep only multipart receipts and checksums. The original stays on the device.
const memory=new Map(), chunk=8*1024*1024
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function digest(data){
 const bytes=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
function read(key){
 let state=memory.get(key)
 try{state??=JSON.parse(sessionStorage.getItem(key))}catch{}
 if(state&&Date.now()-state.created<24*3600000&&Array.isArray(state.parts)&&Array.isArray(state.hashes)&&state.parts.length===state.hashes.length)return state
}
function store(key,state){
 if(state)memory.set(key,state);else memory.delete(key)
 try{if(state)sessionStorage.setItem(key,JSON.stringify(state));else sessionStorage.removeItem(key)}catch{}
}
export async function transfer(file,type,api,say,wait=sleep,drive=null){
 const total=Math.ceil(file.size/chunk)
 const label=type.startsWith('image/')?'Фото':'Відео'
 async function block(i){
  let data
  try{
   data=await file.slice(i*chunk,(i+1)*chunk).arrayBuffer()
   if(data.byteLength!==Math.min(chunk,file.size-i*chunk))throw Error()
  }catch{throw Object.assign(Error('Не вдалося прочитати частину '+(i+1)+' з '+total+'. Вибери '+file.name+' ще раз. Розмітку збережено у вкладці.'),{reselect:true})}
  return {body:new Blob([data]),hash:await digest(data)}
 }
 async function send(path,data,step,probe=false){
  for(let i=0;;i++){
   try{return await api((drive?'drive/':'')+path,data,probe||i>0)}
   catch(e){
    if(e.status===410)store(key,null)
    if(!e.transient&&!(e instanceof TypeError))throw Error(step+' · '+e.message)
    if(i===3)throw Error(step+' · Передачу перервано. Перевір зв’язок і натисни «Продовжити».')
    const seconds=2**i
    say(step+' · Повтор через '+seconds+' с')
    await wait(seconds*1000)
   }
  }
 }
 say(label+' · Підготовка…')
 let first=await block(0)
 const key=(drive?'nr:drive:2:'+drive.uid+':'+(drive.village?'village:':'')+drive.title+':':'nr:upload:1:')+type+':'+file.size+':'+first.hash
 if(drive?.expectedHash&&first.hash!==drive.expectedHash)throw Object.assign(Error('Вміст файла змінився. Вибери оригінал.'),{reselect:true})
 drive?.remember?.(first.hash)
 let state=read(key)
 const resumed=!!state
 if(state){
  // The first block can match two cuts of the same recording.
  for(let i=0;i<state.parts.length;i++){
   say('Перевіряю вже передані частини · '+(i+1)+'/'+state.parts.length)
   if((i?await block(i):first).hash!==state.hashes[i]){if(drive)throw Object.assign(Error('Файл відрізняється від уже переданих частин.'),{reselect:true});state=null;break}
  }
 }
 if(!state){
  const id=crypto.randomUUID()
  const {u}=await send('begin?id='+id,{type,...(drive?{title:drive.title,...(drive.village?{village:true}:{}),name:file.name,size:file.size}:{})},'Початок завантаження')
  state={id,u,parts:[],hashes:[],created:Date.now()}
  store(key,state)
 }
 const {id,u,parts,hashes}=state,args='?id='+id
 if(parts.length)first=null
 for(let i=parts.length;i<total;i++){
  const step=label+' · '+Math.floor(i*100/total)+'% · частина '+(i+1)+'/'+total
  say(step)
  const {body,hash}=i?await block(i):first
  first=null
  const receipt=await send('part'+args+'&u='+encodeURIComponent(u)+'&n='+(i+1),body,step,resumed)
  if(receipt.partNumber!==i+1||!receipt.etag)throw Error('Сервер не підтвердив частину '+(i+1))
  parts.push(receipt);hashes.push(hash);store(key,state)
 }
 say(label+' · Завершую завантаження…')
 if(drive){
  const fileId=parts.at(-1).etag
  store(key,null)
  return 'drive:'+fileId
 }
 await send('finish'+args,{u,parts,size:file.size},'Завершення завантаження')
 store(key,null)
 return id
}
