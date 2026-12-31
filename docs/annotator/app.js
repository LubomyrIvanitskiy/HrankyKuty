'use strict'
const $=id=>document.getElementById(id)
const endpoint='https://hranky-kuty-media.greatcroissant33.chatgpt.site/api'
const key=location.hash.slice(1)
const keyAccess=/^[A-Za-z0-9_-]{43}$/.test(key)
let editorUser
async function connectEditor(){
 const [{firebaseConfig},F,A]=await Promise.all([import('../dialect/community-config.js'),import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js')])
 const auth=A.getAuth(F.getApps().find(a=>a.name==='[DEFAULT]')||F.initializeApp(firebaseConfig))
 await auth.authStateReady()
 const uid=auth.currentUser?.uid
 A.onAuthStateChanged(auth,user=>{if(user?.uid!==uid)location.reload()})
 if(auth.currentUser&&!auth.currentUser.isAnonymous)editorUser=auth.currentUser
}
const say=s=>$( $('editor').hidden?'status':'hint').textContent=s
const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0')
let busy=false,current,route=[],dirty=false,isVideo=false,selected=0,api,mode,focusPoint
const video=$('movie'),photo=$('photo'),scene=$('scene')
const time=()=>isVideo?video.currentTime||0:0
const changed=()=>!dirty||confirm('Вийти без збереження змін маршруту?')
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}}
async function call(action,params={},files={}){
 const f=new FormData()
 if(keyAccess)f.append('key',key)
 else if(editorUser)f.append('editorToken',await editorUser.getIdToken())
 else throw Error('Увійди через кабінет редактора.')
 f.append('data',JSON.stringify({action,...params}))
 for(const [k,v] of Object.entries(files))f.append(k,v,'upload.bin')
 const r=await fetch(endpoint,{method:'POST',body:f,credentials:'omit',referrerPolicy:'no-referrer'})
 const d=await r.json()
 if(!r.ok)throw Error(d.error||'Не вдалося зберегти')
 return d
}
async function run(fn){
 if(busy)return
 busy=true
 try{await fn()}catch(e){say(e.message==='Failed to fetch'?'Немає зв’язку зі сховищем. Спробуй ще раз.':e.message)}
 finally{busy=false}
}
function element(tag,text,parent){
 const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e
}
const phases={marked:'Розмічено',working:'У роботі',fixed:'Виправлено',verified:'Перевірено'}
const yearText=y=>y?y+' р.':'Рік невідомий'
const yearLimit=new Date().getUTCFullYear()
function readYear(id){
 const field=$(id),v=String(field.value??'').trim()
 if(field.validity?.badInput||v&&(!/^\d{1,4}$/.test(v)||+v<1||+v>yearLimit)){
  field.focus();throw Error('Вкажи рік зйомки від 1 до '+yearLimit+' або залиш поле порожнім.')
 }
 return v?Number(v):null
}
let view='files',groups=[],opened=null
function options(select){
 for(const [id,label] of Object.entries(phases))element('option',label,select).value=id
}
options($('filterState'))
function badge(item,state){
 const b=element('span',phases[state],item);b.className='badge '+state
}
function statusField(parent,state,after){
 const label=element('label','Статус хати №'+state.house,parent)
 label.className='meta'
 const select=element('select','',label)
 options(select);select.value=state.status
 const feedback=element('small','',parent);feedback.setAttribute('role','status')
 select.onchange=async()=>{
  if(busy){select.value=state.status;return}
  select.disabled=true
  await run(async()=>{
   feedback.textContent='Зберігаю…'
   try{
    const result=await call('status',{house:state.house,status:select.value,version:state.version})
    Object.assign(state,result);after(result);feedback.textContent='✓ Статус збережено'
   }catch(e){feedback.textContent=e.message;throw e}
  })
  select.value=state.status;select.disabled=false
 }
}
function exportJSON(data,name){
 const a=document.createElement('a');a.download=name+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function shotsOnly(shots){return shots.map(({image,frame,...data})=>data)}
function renderGroups(){
 const needle=$('houseSearch').value.replace(/\D/g,''),phase=$('filterState').value
 const root=$('groupList');root.replaceChildren()
 const shown=groups.filter(q=>(!needle||String(q.house).includes(needle))&&(!phase||q.status===phase))
 $('total').textContent='Хат · '+shown.length+' з '+groups.length
 for(const q of shown){
  const item=element('button','',root);item.className='item'
  const label=element('span','Хата №'+q.house,item)
  const period=q.earliest===q.latest?yearText(q.earliest):q.earliest+'–'+q.latest+' рр.'
  element('em',period+' · Файлів '+q.files+' · Ракурсів '+q.shots,label)
  badge(item,q.status)
  item.onclick=()=>run(()=>house(q.house))
 }
 if(!shown.length)element('p',groups.length?'За цими умовами хат не знайдено.':'Збережи ракурс із вибраною хатою, і вона з’явиться тут.',root)
}
$('houseSearch').oninput=$('filterState').onchange=renderGroups
async function house(id){
 const h=await call('house',{house:id})
 opened=id
 $('groupIndex').hidden=true
 const root=$('detail');root.hidden=false;root.replaceChildren()
 element('button','‹ Усі хати',root).onclick=()=>run(()=>switchView('houses'))
 element('h2','Хата №'+id+' · Ракурсів '+h.shots.length,root)
 statusField(root,h,()=>{})
 element('button','↓ Розмітка хати JSON',root).onclick=()=>exportJSON({...h,shots:shotsOnly(h.shots)},'house-'+id)
 let year,media
 for(const s of h.shots){
  if(year!==s.year){year=s.year;element('h3',yearText(year),root)}
  if(media!==s.media){
   media=s.media
   const caption=element('div','',root);caption.className='caption'
   element('strong',s.name,caption)
   for(const n of h.comments.filter(c=>!c.shot&&c.media===media))element('p',(n.time==null?'':clock(n.time)+' · ')+n.body,caption)
  }
  const row=element('article','',root)
  const pair=element('div','',row);pair.className='pair'
  for(const [url,alt] of [[s.frame,'Кадр'],[s.image,'3D']]){
   const a=element('a','',pair);a.href=url;a.target='_blank';a.rel='noreferrer'
   const img=element('img','',a);img.alt=alt;img.loading='lazy';img.src=url
  }
  for(const n of h.comments.filter(c=>c.shot===s.id))element('p',n.body,row)
  const actions=element('div','',row);actions.className='actions'
  element('button',s.type.startsWith('video')?'▶ '+clock(s.time):'Фото',actions).onclick=()=>run(async()=>{
   await openItem(s.media)
   if(isVideo){video.pause();video.currentTime=s.time}
   tab('shots');$('pair-'+s.id)?.scrollIntoView({block:'nearest'})
  })
  const link=element('a','3D ↗',actions);link.href=s.url;link.target='_blank';link.rel='noreferrer'
  const dl=element('a','↓ Кадр',actions);dl.href=s.frame+'&download=1'
 }
 $('detail').scrollIntoView({block:'start'})
}
async function switchView(next,restore=false){
 view=next
 if(!restore)opened=null
 const byHouse=view==='houses'
 $('files').hidden=byHouse;$('groups').hidden=!byHouse
 $('filesTab').setAttribute('aria-pressed',String(!byHouse))
 $('housesTab').setAttribute('aria-pressed',String(byHouse))
 if(!byHouse)return list()
 $('detail').hidden=true;$('groupIndex').hidden=false
 if(!keyAccess&&!editorUser)return
 if(opened)return house(opened)
 say('Завантажую хати…')
 groups=await call('houses');renderGroups();say('Ракурси згруповані за номером хати на 3D-карті.')
}
$('filesTab').onclick=()=>run(()=>switchView('files'))
$('housesTab').onclick=()=>run(()=>switchView('houses'))
$('saveYear').onclick=()=>run(async()=>{
 const year=readYear('shotYear')
 await call('year',{id:current.id,year,previous:current.year})
 current.year=year;say('✓ Рік зйомки збережено для всього файлу')
})
async function list(){
 $('items').replaceChildren()
 if(!keyAccess&&!editorUser){
  say('Щоб відкрити архів, увійди через Google у кабінеті редактора й натисни «Анотатор».')
  return
 }
 say('Завантажую перелік…')
 const data=await call('list')
 $('add').disabled=false
 say('Оригінали зберігаються у спільному архіві. До 4 ГіБ на файл.')
 for(const m of data){
  const item=element('button','',$('items'));item.className='item'
  const label=element('span',m.name,item)
  element('em',(m.type.startsWith('video')?'Відео':'Фото')+' · '+yearText(m.year)+' · Коментарів '+(m.notes||0)+' · Ракурсів '+m.count+(m.rev?' · Є маршрут':''),label)
  element('b','›',item)
  item.onclick=()=>run(()=>openItem(m.id))
 }
 if(!data.length)element('p','Тут з’являться завантажені матеріали.',$('items'))
}
$('archive').onclick=()=>{
 if(busy||!changed())return
 dirty=false;video.pause();stop();scene.removeAttribute('src');api=null
 $('editor').hidden=true;$('home').hidden=false;run(()=>switchView(view,true))
}
$('refresh').onclick=()=>run(()=>switchView(view,true))
$('add').onclick=()=>{if(!busy){try{readYear('uploadYear');$('file').click()}catch(e){say(e.message)}}}
$('file').onchange=()=>run(async()=>{
 const f=$('file').files[0];$('file').value='';if(!f)return
 if(!f.size||f.size>2**32)throw Error('Вибери непорожній файл до 4 ГіБ.')
 const ext=f.name.split('.').pop().toLowerCase()
 const type=f.type||({mov:'video/quicktime',mp4:'video/mp4',m4v:'video/x-m4v',webm:'video/webm',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'})[ext]
 const progress=$('progress')
 say('Готую завантаження…')
 const {id}=await call('start',{name:f.name,type,size:f.size,year:readYear('uploadYear')})
 const size=8*1024*1024,parts=[]
 progress.hidden=false;progress.value=0
 try{
  for(let at=0;at<f.size;at+=size){
   say('Завантажую '+Math.floor(100*at/f.size)+'% · не закривай сторінку')
   for(let retry=0;;retry++){
    try{parts.push(await call('part',{id,n:parts.length+1},{chunk:f.slice(at,at+size)}));break}
    catch(e){if(retry>=2)throw e;await new Promise(r=>setTimeout(r,1200*(retry+1)))}
   }
   progress.value=Math.min(1,(at+size)/f.size)
  }
  await call('finish',{id,parts})
  $('uploadYear').value='';opened=null;await openItem(id)
 }finally{progress.hidden=true}
})
async function openItem(id){
 say('Відкриваю…')
 current=await call('get',{id})
 route=current.route.slice();undo=[];dirty=false;focusPoint=null
 isVideo=current.type.startsWith('video/')
 $('home').hidden=true;$('editor').hidden=false
 photo.hidden=isVideo;video.hidden=!isVideo;$('unreadable').hidden=true
 const source=isVideo?video:photo
 source.onerror=()=>{$('unreadable').hidden=false;source.hidden=true}
 // Request CORS before assigning src so the source frame can be exported from canvas.
 source.crossOrigin='anonymous'
 source.src=current.src
 $('undo').hidden=!isVideo;$('save').textContent=isVideo?'Зберегти маршрут':'Зберегти точку'
 $('original').href=current.src+'&download=1'
 $('title').textContent=current.name
 $('shotYear').value=current.year??''
 renderShots();tab('plan');fit()
}
let targetNote=null
function comment(shot=null){
 if(busy)return
 video.pause();stop()
 targetNote={id:current.id,shot:shot?.id||null,time:shot?.time??(isVideo?time():null)}
 $('noteTitle').textContent=(shot?'Ракурс №'+shot.house:isVideo?'Відео':'Фото')+(isVideo?' · '+clock(targetNote.time):'')
 $('noteError').textContent='';$('body').value=''
 $('notes').showModal();$('body').focus()
}
$('note').onclick=()=>comment()
$('cancelNote').onclick=()=>$('notes').close()
$('notes').oncancel=e=>{if(busy)e.preventDefault()}
$('post').onclick=()=>run(async()=>{
 const body=$('body').value.trim()
 if(!body){$('noteError').textContent='Введи коментар.';return}
 $('post').disabled=$('cancelNote').disabled=true
 try{
  const note=await call('comment',{...targetNote,body})
  current.comments.push(note)
  renderShots();$('notes').close()
  say('✓ Коментар збережено в архіві')
 }catch(e){$('noteError').textContent='Не вдалося зберегти. '+e.message}
 finally{$('post').disabled=$('cancelNote').disabled=false}
})
function showNotes(parent,id){
 for(const c of current.comments.filter(c=>c.shot===id)){
  const box=element('div','',parent);box.className='comment'
  element('small',new Date(c.created).toLocaleString('uk'),box)
  if(isVideo&&c.time!=null)element('button','▶ '+clock(c.time),box).onclick=()=>{video.pause();video.currentTime=c.time}
  element('span',c.body,box)
 }
}
function renderShots(){
 current.comments??=[]
 $('note').textContent='Коментар'+(current.comments.length?' · '+current.comments.length:'')
 const root=$('pairs');root.replaceChildren()
 const fields=new Set()
 showNotes(root,null)
 if(!current.shots.length)element('p','Ще немає збережених ракурсів.',root)
 for(const s of current.shots){
  const row=element('article','',root);row.id='pair-'+s.id
  if(!fields.has(s.house)){
   fields.add(s.house)
   statusField(row,s,result=>{for(const other of current.shots)if(other.house===s.house)Object.assign(other,result)})
  }
  for(const [url,alt] of [[s.frame,'Кадр'],[s.image,'3D']]){
   const img=element('img','',row);img.alt=alt;img.src=url;img.loading='lazy'
  }
  const go=element('button',clock(s.time)+' · №'+s.house,row)
  go.onclick=()=>{video.pause();if(isVideo)video.currentTime=s.time;const u=new URL(s.url);street(u.hash,+u.searchParams.get('framing')||1)}
  const a=element('a','↓ Кадр',row);a.href=s.frame+'&download=1'
  const link=element('a','3D ↗',row);link.href=s.url;link.target='_blank';link.rel='noreferrer'
  element('button','Коментар до ракурсу',row).onclick=()=>comment(s)
  showNotes(row,s.id)
 }
}
$('json').onclick=()=>{
 const {src,shots,...m}=current
 exportJSON({...m,coordinates:'[x east metres, z north metres, video seconds]',shots:shotsOnly(shots)},m.id)
}
function tab(name){
 stop();mode=name
 for(const n of ['plan','street','shots']){$(n).hidden=n!==name;$(n+'Tab').classList.toggle('active',n===name)}
 if(name==='plan'){draw();planHint()}
 if(name==='shots')say('Знімки зберігаються окремо. Оригінал можна завантажити для нарізки.')
}
$('planTab').onclick=()=>{if(!busy)tab('plan')}
$('shotsTab').onclick=()=>{if(!busy)tab('shots')}
const map=$('map'),ctx=map.getContext('2d')
let cx=0,cz=0,scale=1,w,h,drag
const xy=([x,z])=>[(x-cx)*scale+w/2,(cz-z)*scale+h/2]
function fit(){
 const pts=route.length?route:[[535,-300],[-525,140]]
 const x=pts.map(p=>p[0]),z=pts.map(p=>p[1])
 cx=(Math.min(...x)+Math.max(...x))/2;cz=(Math.min(...z)+Math.max(...z))/2
 scale=Math.max(.07,Math.min(map.clientWidth/(Math.max(...x)-Math.min(...x)+80),map.clientHeight/(Math.max(...z)-Math.min(...z)+80),5));draw()
}
function draw(){
 if(mode!=='plan')return
 const d=Math.min(devicePixelRatio,2)
 w=map.clientWidth;h=map.clientHeight;map.width=w*d;map.height=h*d;ctx.scale(d,d)
 ctx.lineCap=ctx.lineJoin='round'
 function line(ps){ctx.beginPath();for(const p of ps)ctx.lineTo(...xy(p))}
 for(const [width,ps] of geo.roads){
  line(ps.map(([x,y])=>[x,-y]));ctx.lineWidth=Math.max(2,width*scale);ctx.strokeStyle='#fff';ctx.stroke()
 }
 ctx.textAlign='center';ctx.font='bold 11px system-ui'
 for(const [id,[x,y,ps]] of Object.entries(geo.buildings)){
  const [a,b]=xy([x,-y]);if(a< -150||b< -150||a>w+150||b>h+150)continue
  line(ps.map(([x,y])=>[x,-y]));ctx.fillStyle='#a8bdb3';ctx.fill()
  if(scale>2.4){ctx.fillStyle='#19382e';ctx.fillText(id,a,b+4)}
 }
 ctx.fillStyle='#346657';ctx.font='bold 13px system-ui'
 for(const [name,x,z] of [['Гайова',260,-188],['Шкільна',-210,-230],['Народний дім',-60,-24],['До поля',-405,-97]])ctx.fillText(name,...xy([x,z]))
 line(route);ctx.strokeStyle='#087a64';ctx.lineWidth=4;ctx.stroke()
 const active=nearest()
 $('enter').disabled=!active
 $('enter').textContent=active&&isVideo?'У 3D · '+clock(active[2]):'У 3D →'
 for(const p of route){
  const [a,b]=xy(p);ctx.beginPath();ctx.arc(a,b,p===active?8:5,0,Math.PI*2);ctx.fillStyle=p===active?'#e16b33':'#087a64';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
  if(scale>2&&isVideo){ctx.fillStyle='#152f26';ctx.fillText(clock(p[2]),a,b-12)}
 }
}
function nearest(){
 if(focusPoint&&route.includes(focusPoint)&&Math.abs(focusPoint[2]-time())<.1)return focusPoint
 return route.reduce((a,p)=>!a||Math.abs(p[2]-time())<Math.abs(a[2]-time())?p:a,null)}
function planHint(){
 if(!route.length){say('Спершу торкнися місця зйомки на карті, потім натисни «У 3D».');return}
 say(isVideo?'Точок '+route.length+(dirty?' · не збережено':'')+'. Зупини відео й торкнися карти там, де стояв оператор.':route.length?'Точка вибрана. Відкрий 3D та торкнися хати.':'Наблизь карту й торкнися місця зйомки на вулиці.')
}
function zoom(f,x=w/2,y=h/2){
 const k=Math.min(24,Math.max(.06,scale*f))
 cx+=(x-w/2)*(1/scale-1/k);cz-=(y-h/2)*(1/scale-1/k);scale=k;draw()
}
$('plus').onclick=()=>zoom(1.7);$('minus').onclick=()=>zoom(1/1.7);$('fit').onclick=fit
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.78:1.28,e.offsetX,e.offsetY)}
map.onpointerdown=e=>{
 if(busy||!e.isPrimary)return
 video.pause();map.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cz}
}
map.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)drag.moved=true
 if(drag.moved){cx=drag.cx-dx/scale;cz=drag.cz+dy/scale;draw()}
}
map.onpointercancel=()=>drag=null
let undo=[]
map.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const moved=drag.moved;drag=null;if(moved||busy)return
 const rect=map.getBoundingClientRect()
 const p=[cx+(e.clientX-rect.left-w/2)/scale,cz-(e.clientY-rect.top-h/2)/scale,+time().toFixed(3)]
 if(Math.abs(p[0])>1900||Math.abs(p[1])>1600)return say('Вибери точку в межах села.')
 focusPoint=p
 if(isVideo){
  undo.push(route.slice());route=route.filter(q=>Math.abs(q[2]-p[2])>.04);route.push(p);route.sort((a,b)=>a[2]-b[2]);dirty=true
 }else {route=[p];dirty=true}
 draw();planHint()
}
$('undo').onclick=()=>{if(!busy&&undo.length){route=undo.pop();dirty=true;draw();planHint()}}
async function saveRoute(){
 const r=await call('route',{id:current.id,rev:current.rev,route})
 current.rev=r.rev;current.route=route.slice();dirty=false;undo=[];say('✓ Маршрут збережено · '+route.length+' точок')
}
$('save').onclick=()=>run(saveRoute)
video.ontimeupdate=()=>{if(mode==='plan'&&route.length)draw()}
new ResizeObserver(draw).observe(map)
let waiting=false,tap,streetURL,oldScene,lightMode=false,startedAt=0
const pad=$('pad'),glass=$('glass')
function stop(){api?.move(0,0);pad.firstElementChild.style.transform='';tap=null}
function street(hash,zoom=1){
 video.pause();tab('street');selected=0;$('pin').hidden=true;$('snap').disabled=true
 say('Завантажую вулицю…')
 const win=scene.contentWindow
 // Always pass the newly chosen position, including when the frame is still loading.
 streetURL='../map/annotator.html?v=cpu1&framing='+zoom+'&at='+encodeURIComponent(hash.slice(6))+hash
 startedAt=Date.now()
 if(win?.streetRendered&&win.streetAPI&&!win.streetFailed){
  oldScene=null
  win.streetRendered=false
  if(!win.streetAPI.go(hash,zoom)){tab('plan');say('Вибери іншу точку на вулиці.');return}
 }else{
  oldScene=scene.contentDocument
  scene.src=lightMode?streetURL.replace('?v=', '?cpu=1&v='):streetURL
 }
 api=null;waiting=true
}
function enter(){
 if(busy)return
 const p=nearest()
 if(!p){tab('plan');return}
 const i=route.indexOf(p),a=route[i+1]?p:route[i-1],b=route[i+1]||p
 const dir=a?(Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI+360)%360:0
 street('#foot/'+[p[0],p[1],dir].map(x=>x.toFixed(3)).join('/')+'/0.08')
}
$('enter').onclick=$('streetTab').onclick=$('again').onclick=enter
glass.onpointerdown=e=>{
 if(!api||busy||tap)return
 glass.setPointerCapture(e.pointerId);tap={id:e.pointerId,x:e.clientX,y:e.clientY}
}
glass.onpointermove=e=>{
 if(e.pointerId!==tap?.id)return
 const dx=e.clientX-tap.x,dy=e.clientY-tap.y
 if(!tap.moved&&Math.hypot(dx,dy)<5)return
 api.look(dx/glass.clientWidth,dy/glass.clientHeight);Object.assign(tap,{moved:true,x:e.clientX,y:e.clientY})
}
glass.onpointercancel=()=>tap=null
glass.onpointerup=e=>{
 if(tap?.id!==e.pointerId)return
 if(!tap.moved){
  const r=glass.getBoundingClientRect()
  selected=api.pick((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height)
  say(selected?'Хата №'+selected+' · натисни камеру для збереження':'Торкнися стіни або даху будівлі.')
 }
 tap=null
}
pad.onpointerdown=e=>{if(!api||busy)return;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!api||!pad.hasPointerCapture(e.pointerId))return
 const r=pad.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,l=Math.max(30,Math.hypot(x,y))
 api.move(x/l,-y/l);pad.firstElementChild.style.transform='translate('+x/l*24+'px,'+y/l*24+'px)'
}
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=stop
window.onblur=stop
function tick(){
 requestAnimationFrame(tick)
 if(mode!=='street'||$('editor').hidden)return
 const win=scene.contentWindow
 if(oldScene&&scene.contentDocument===oldScene&&Date.now()-startedAt<45000)return
 oldScene=null
 if((waiting||api)&&(win?.streetFailed||waiting&&Date.now()-startedAt>45000)){
  api=null;$('snap').disabled=true;$('pin').hidden=true
  if(!lightMode&&!win?.streetSimple){
   lightMode=true;waiting=true;startedAt=Date.now();oldScene=scene.contentDocument
   say('Запускаю спрощене 3D…')
   scene.src=streetURL.replace('?v=', '?cpu=1&v=')
  }else{
   waiting=false;lightMode=true
   say('Не вдалося завантажити вулицю. Натисни «До точки», щоб повторити.')
  }
  return
 }
 if(waiting&&win?.streetRendered&&win.streetAPI){
  waiting=false;api=win.streetAPI;lightMode=!!win.streetSimple;say((lightMode?'Спрощене 3D · ':'')+'Кружок для ходьби. Проведи по екрану, щоб озирнутися. Торкнися хати.')
 }
 const p=api?.position()
 $('pin').hidden=!p;$('snap').disabled=busy||!p
 if(p){$('pin').style.left=p[0]*100+'%';$('pin').style.top=p[1]*100+'%'}
}
function capture(){
 const f=isVideo?video:photo,w=isVideo?video.videoWidth:photo.naturalWidth,h=isVideo?video.videoHeight:photo.naturalHeight
 if(!w||!h)throw Error('Зачекай, поки завантажиться кадр.')
 const canvas=document.createElement('canvas'),k=Math.min(1,1920/Math.max(w,h))
 canvas.width=w*k;canvas.height=h*k;canvas.getContext('2d').drawImage(f,0,0,canvas.width,canvas.height)
 return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error('Не вдалося зняти кадр')),'image/jpeg',.92))
}
$('snap').onclick=()=>run(async()=>{
 video.pause();stop()
 if(isVideo&&video.seeking)throw Error('Зачекай на кадр після перемотування.')
 const s=api?.snap(),t=time()
 if(!s)throw Error('Торкнися видимої частини хати ще раз.')
 say('Зберігаю ракурс…')
 const frame=await capture(),shot=await (await fetch(s.image)).blob()
 if(dirty)await saveRoute()
 await call('shot',{id:current.id,time:t,house:s.house,pose:s.pose,url:s.url},{frame,shot})
 current=await call('get',{id:current.id});renderShots()
 say('✓ Збережено №'+s.house+' · '+clock(t)+' · дивись «Архів»')
})
tick();run(async()=>{
 if(!keyAccess){
  try{await connectEditor()}catch{throw Error('Не вдалося підключити кабінет. Онови сторінку.')}
 }
 await list()
})
