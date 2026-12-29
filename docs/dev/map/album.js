// Camera roll stays in this browser. Only the explicit share action sends a URL.
globalThis.createMapAlbum=({shoot,accept,store})=>{
 const el=id=>document.getElementById(id)
 const dialog=el('shotDialog'),pic=el('shotImage'),notice=el('shotStatus'),roll=el('shotList')
 let audio,current,urls=[],serial=0
 function shutter(){
  try{
   audio??=new AudioContext()
   if(audio.state==='suspended')audio.resume().catch(()=>{})
   const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*.14),audio.sampleRate)
   const data=buf.getChannelData(0)
   for(let i=0;i<data.length;i++){
    const t=i/audio.sampleRate
    data[i]=(Math.random()-.5)*(.55*Math.exp(-110*t)+(t>.066?.35*Math.exp(-80*(t-.066)):0))
   }
   const source=audio.createBufferSource()
   source.buffer=buf;source.connect(audio.destination);source.start()
  }catch{}
 }
 function clear(){
  serial++
  for(const url of urls)URL.revokeObjectURL(url)
  urls=[];roll.replaceChildren();pic.removeAttribute('src')
  el('shotDownload').removeAttribute('href')
  el('shotLink').hidden=true;notice.textContent=''
 }
 function objectURL(blob){
  const url=URL.createObjectURL(blob);urls.push(url);return url
 }
 function show(item){
  clear();current=item
  el('shotPreview').hidden=false;roll.hidden=true
  el('shotTitle').textContent=item.aim?'Ракурс для фото':item.key?'З галереї':'Ваш кадр'
  el('shotMeta').textContent=item.caption
  el('shotAccept').hidden=!item.aim
  el('shotGallery').hidden=item.aim
  el('shotDelete').hidden=!item.key
  el('shotAdd').hidden=!!item.key||item.aim
  el('shotAdd').disabled=false
  el('shotShare').disabled=!item.url
  if(!item.url)notice.textContent='Для цієї точки немає посилання.'
  el('shotDownload').download='Hranky-Kuty-'+item.time+'.jpg'
  pic.src=el('shotDownload').href=objectURL(item.blob)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 async function album(){
  clear();current=null
  const token=serial
  el('shotPreview').hidden=true;roll.hidden=false
  el('shotTitle').textContent='Галерея'
  el('shotGallery').hidden=true
  try{
   const rows=await store('readonly',s=>s.index('house').getAll('camera-roll'))
   if(token!==serial)return
   notice.textContent=rows.length?'Збережено лише в цьому браузері.':'Галерея поки порожня.'
   for(const row of rows.reverse()){
    const tile=document.createElement('button'),img=new Image()
    img.src=objectURL(row.blob);img.loading='lazy';img.alt=''
    tile.append(img,document.createTextNode(row.caption))
    tile.onclick=()=>show(row);roll.append(tile)
   }
  }catch{notice.textContent='Галерея недоступна в цьому браузері.'}
 }
 el('shotGallery').onclick=album
 el('shotAdd').onclick=async()=>{
  const item=current
  el('shotAdd').disabled=true
  try{
   item.key=await store('readwrite',s=>s.add(item))
   if(item!==current)return
   el('shotAdd').hidden=true;el('shotDelete').hidden=false
   notice.textContent='Збережено в галереї цього браузера.'
  }catch{
   if(item!==current)return
   el('shotAdd').disabled=false
   notice.textContent='Бракує місця або сховище недоступне. Завантажте JPEG.'
  }
 }
 el('shotDelete').onclick=async()=>{
  const item=current
  if(!item?.key||!confirm('Видалити цей кадр із галереї?'))return
  try{
   await store('readwrite',s=>s.delete(item.key))
   if(current===item)album()
  }catch{notice.textContent='Не вдалося видалити кадр.'}
 }
 el('shotShare').onclick=async()=>{
  const item=current,url=item?.url
  if(!url)return
  if(navigator.share)try{
   await navigator.share({url});return
  }catch(e){if(e.name==='AbortError'||item!==current)return}
  try{
   await navigator.clipboard.writeText(url)
   if(item===current)notice.textContent='Посилання на ракурс і час скопійовано.'
  }catch{
   if(item!==current)return
   const input=el('shotLink')
   input.value=url;input.hidden=false;input.focus();input.select()
   notice.textContent='Скопіюйте посилання.'
  }
 }
 el('shotAccept').onclick=()=>{
  const item=current
  dialog.close();accept(item)
 }
 el('shotClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{clear();current=null}
 dialog.onkeydown=e=>e.stopPropagation()
 function take(){
  if(dialog.open)return
  shutter();shoot()
 }
 el('snapCamera').onclick=el('saveCamera').onclick=take
 return {show,fail(){
  clear();current=null;el('shotPreview').hidden=true;el('shotGallery').hidden=true
  el('shotTitle').textContent='Камера'
  notice.textContent='Не вдалося зробити кадр. Закрийте вікно й спробуйте ще раз.'
  if(!dialog.open)dialog.showModal()
 }}
}
