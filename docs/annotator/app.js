'use strict'
const $=id=>document.getElementById(id)
const endpoint='https://hranky-kuty-media.greatcroissant33.chatgpt.site/api'
const key=location.hash.slice(1)
const valid=/^[A-Za-z0-9_-]{43}$/.test(key)
const say=s=>$( $('editor').hidden?'status':'hint').textContent=s
const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0')
let busy=false,current,route=[],dirty=false,isVideo=false,selected=0,api,mode,focusPoint
const video=$('movie'),photo=$('photo'),scene=$('scene')
const time=()=>isVideo?video.currentTime||0:0
const changed=()=>!dirty||confirm('Вийти без збереження змін маршруту?')
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}}
async function call(action,params={},files={}){
 const f=new FormData()
 f.append('key',key);f.append('data',JSON.stringify({action,...params}))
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
async function list(){
 $('items').replaceChildren()
 if(!valid){
  say('Відкрий повне посилання з ключем після знака #.')
  try{await call('list')}catch(e){if(e.message.includes('повне посилання'))say('Сховище доступне. Відкрий повне посилання з ключем після знака #.')}
  return
 }
 say('Завантажую перелік…')
 const data=await call('list')
 $('add').disabled=false
 say('Оригінали зберігаються у спільному архіві. До 4 ГіБ на файл.')
 for(const m of data){
  const item=element('button','',$('items'));item.className='item'
  const label=element('span',m.name,item)
  element('em',(m.type.startsWith('video')?'Відео':'Фото')+' · '+new Date(m.created).toLocaleDateString('uk')+' · Коментарів '+(m.notes||0)+' · Ракурсів '+m.count+(m.rev?' · Є маршрут':''),label)
  element('b','›',item)
  item.onclick=()=>run(()=>openItem(m.id))
 }
 if(!data.length)element('p','Тут з’являться завантажені матеріали.',$('items'))
}
$('archive').onclick=()=>{
 if(busy||!changed())return
 dirty=false;video.pause();stop();scene.removeAttribute('src');api=null
 $('editor').hidden=true;$('home').hidden=false;run(list)
}
$('refresh').onclick=()=>run(list)
$('add').onclick=()=>{if(!busy)$('file').click()}
$('file').onchange=()=>run(async()=>{
 const f=$('file').files[0];$('file').value='';if(!f)return
 if(!f.size||f.size>2**32)throw Error('Вибери непорожній файл до 4 ГіБ.')
 const ext=f.name.split('.').pop().toLowerCase()
 const type=f.type||({mov:'video/quicktime',mp4:'video/mp4',m4v:'video/x-m4v',webm:'video/webm',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'})[ext]
 const progress=$('progress')
 say('Готую завантаження…')
 const {id}=await call('start',{name:f.name,type,size:f.size})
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
  await openItem(id)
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
 showNotes(root,null)
 if(!current.shots.length)element('p','Ще немає збережених ракурсів.',root)
 for(const s of current.shots){
  const row=element('article','',root)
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
 const data={...m,coordinates:'[x east metres, z north metres, video seconds]',shots:shots.map(({image,frame,...s})=>s)}
 const a=document.createElement('a');a.download=m.id+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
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
let waiting=false,tap
const pad=$('pad'),glass=$('glass')
function stop(){api?.move(0,0);pad.firstElementChild.style.transform='';tap=null}
function street(hash,zoom=1){
 video.pause();tab('street');selected=0;$('pin').hidden=true;$('snap').disabled=true
 say('Завантажую вулицю…')
 const win=scene.contentWindow
 // Always pass the newly chosen position, including when the frame is still loading.
 if(win?.streetRendered&&win.streetAPI){
  win.streetRendered=false
  if(!win.streetAPI.go(hash,zoom)){tab('plan');say('Вибери іншу точку на вулиці.');return}
 }else scene.src='../map/annotator.html?framing='+zoom+'&at='+encodeURIComponent(hash.slice(6))+hash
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
 if(waiting&&win?.streetFailed){waiting=false;say('3D недоступне. Перевір WebGL або відкрий на іншому пристрої.');return}
 if(waiting&&win?.streetRendered&&win.streetAPI){
  waiting=false;api=win.streetAPI;say('Кружок для ходьби. Проведи по екрану, щоб озирнутися. Торкнися хати.')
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
tick();run(list)
