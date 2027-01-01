import {connected,remote,online,owner} from './cloud.js?v=mirror1'
import {autoRoute,geometry,roadSegments,trimBranches} from './roads.js?v=sync2'
import {backupData,matchFile} from './recovery.js?v=nav1'
import {mountArchive} from './device-archive.js?v=device1'
import {geo} from './tour-geo.js'
import {mountEditor} from './device-editor.js?v=device1'
import {transfer} from './device-upload.js?v=device1'
import {editVertex,withoutPoint,shotPose,pathInfo,place,progress,camera,writeKey} from './sync.js?v=point2'
import {dist,timeline,pose} from './route.js'
import {viewer} from './street.js?v=main2'
import {decode,grid,download} from '../map/novyi-rozdil/data.js?v=roads1'
import {identify} from '../map/novyi-rozdil/landmarks.js?v=sv3'
import {views} from './places.js?v=sv1'
const $=id=>document.getElementById(id),map=$('map'),film=$('film'),ctx=map.getContext('2d'),city=$('city')
const say=(t,bad=false)=>{if(home&&bad){$('pickerStatus').textContent=t;$('pickerStatus').classList.toggle('bad',true)}$('hint').textContent=t;$('hint').classList.toggle('bad',bad)}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10)%10
let cx=-1880,cz=-70,scale=.32,w,h,points=[],history=[],three=false,angle=0,tilt=0,dirty=false,chosen=-1,duration=0,file=null,video=null,id=crypto.randomUUID(),rev=0,localURL='',running=false,busy=false,raf=0,last=0
const params=new URLSearchParams(window.location?.search)
let pointSelected=false,pointAction=null
let timed=false,pendingView=null,syncOnly=false
let photo=false,village=false,year=null,observations=[],draft=false
function villagePlan(){
 ctx.fillStyle='#edf1e8';ctx.fillRect(0,0,w,h)
 for(const [width,ps] of geo.roads){
  path(ps.map(([x,y])=>[x,-y]));stroke('#fff',Math.max(2,width*scale))
 }
 ctx.textAlign='center';ctx.font='bold 11px system-ui'
 for(const [id,[x,y,ps]] of Object.entries(geo.buildings)){
  const [a,b]=xy([x,-y]);if(a< -150||b< -150||a>w+150||b>h+150)continue
  path(ps.map(([x,y])=>[x,-y]));ctx.fillStyle='#a8bdb3';ctx.fill()
  if(scale>2.4){ctx.fillStyle='#19382e';ctx.fillText(id,a,b+4)}
 }
 ctx.fillStyle='#346657';ctx.font='bold 13px system-ui'
 for(const [name,x,z] of [['Гайова',260,-188],['Шкільна',-210,-230],['Народний дім',-60,-24],['До поля',-405,-97]])ctx.fillText(name,...xy([x,z]))
}
const photoEntry=params.has('photo')
let simple=params.get('editor')!=='full'
let home=simple&&!params.has('route')&&!photoEntry
let startedMap=false,wasVisible=false
function mapVisible(){return !simple||!!(file||video)}
function layout(){
 $('editSaved').hidden=!rev||!simple||!!(file||video)||!points.length
 $('worldTitle').textContent=village?'Гранки-Кути':'Новий Розділ'
 document.body?.classList.toggle('home',home)
 document.body?.classList.toggle('photo',photo)
 document.body?.classList.toggle('drawing',!photo&&(!rev||draft)&&!!(file||video))
 $('startTitle').textContent=$('title').value||(photoEntry?'Розмітка фото':'Фото й відео')
 $('file').accept=photoEntry&&!params.has('route')?'image/*':'image/*,video/*'
 document.body?.classList.toggle('simple',simple)
 document.body?.classList.toggle('hasClip',!!(video||file))
 document.body?.classList.toggle('unsaved',dirty)
 document.body?.classList.toggle('selected',candidate!=null)
 $('routeName').textContent=$('title').value||(photoEntry?'Розмітка фото':'Маршрут')
 $('editTab').textContent=simple||photo?'Карта':'Маршрут'
 $('carTab').textContent=simple||photo?'Ракурс 3D':'З салону'
 $('snap').textContent=simple?'📷 Зберегти ракурс':'📷 Ракурс'
 $('save').textContent=!online?'Зберегти розмітку':photo?'Зберегти фото':simple&&file?'Зберегти відео':'Зберегти'
 $('pick').textContent=photo?'＋ Наступне фото':video||file?'Змінити файл':photoEntry?'＋ Додати фото':'＋ Фото або відео'
}
function guide(){
 if(photo)return say(stage==='car'?'Рухайся джойстиком. Торкнися хати або введи номер і збережи ракурс.':points.length?'Відкрий «Ракурс 3D» або уточни точку на карті.':'Торкнися місця, звідки зроблено фото.')
 if(timed&&stage==='edit'&&(!rev||draft))return say('Зупини відео й торкнися місця зйомки. Перемотай і додай наступну точку.')
 if(!simple)return
 if(stage==='car')return say('Камера їде за маршрутом. На паузі можна озиратися.')
 if((!rev&&file||draft)&&points.length<2)return say('Торкнися карти, щоб позначити старт. Додай наступні точки маршруту.')
 say(!video&&!file?'Додай фото або відео. Фото збережеться окремо від маршруту.':stage==='car'?'На паузі рухайся джойстиком і повертай камеру пальцем.':'Зупини відео й торкнися місця на лінії маршруту.')
}
$('fullEditor').onclick=()=>{
 if(busy)return
 simple=false;layout();routeLink(rev?id:null);switchTab('edit')
}
function redraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
function change(){dirty=true;redraw()}
function checkpoint(){history.push(structuredClone(points));if(history.length>50)history.shift()}
const xy=([x,z])=>[(x-cx)*scale+w/2,(cz-z)*scale+h/2],world=([x,y])=>[cx+(x-w/2)/scale,cz-(y-h/2)/scale,null]
const layer={lake:'#99c6d5',park:'#c1d6a8',grass:'#d3e2bf',forest:'#afce9e',wood:'#adcd9d',pitch:'#94c193',garden:'#c9dab0',parking:'#dfdccf',p:'#ddd8ca',b:'#c6bcae'}
const rows=[],roads=[],streams=[]
function add(data,c){
 for(const r of identify(data,c)){
  const [kind,cls,,,p]=r
  if(kind==='skip'||!p.length)continue
  if(kind==='r'&&['path','footway','steps','cycleway'].includes(cls))continue
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
  const item={r,l:Math.min(...xs),u:Math.max(...xs),b:Math.min(...zs),t:Math.max(...zs)}
  ;(kind==='r'?roads:kind==='w'?streams:rows).push(item)
 }
 redraw()
}
const cells=grid([-4900,-2100,1850,2400]).sort((a,b)=>Math.hypot(a.x-9290,a.y-5593)-Math.hypot(b.x-9290,b.y-5593))
let missing=[],loadingRoads=false,roadLoad
async function load(queue){
 loadingRoads=true
 const tasks=[...queue];missing=[]
 async function work(){
  while(tasks.length){
   const c=tasks.shift()
   try{
    const data=await download(c,AbortSignal.timeout(20000))
    add(data,c)
   }catch{missing.push(c)}
  }
 }
 await Promise.all([work(),work(),work(),work()])
 loadingRoads=false;redraw()
 $('loading').hidden=!missing.length
 $('loading').textContent='Бракує ділянок ('+missing.length+'). Повторити ↻'
}
$('loading').onclick=()=>{if(missing.length){$('loading').textContent='Завантажую…';roadLoad=load(missing)}}
function path(p){ctx.beginPath();for(const v of p)ctx.lineTo(...xy(v))}
function stroke(c,n){ctx.strokeStyle=c;ctx.lineWidth=n;ctx.stroke()}
function dot(a,r,c){ctx.beginPath();ctx.arc(...a,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function paint(){
 if(village)return villagePlan()
 ctx.fillStyle='#eeeeDF';ctx.fillRect(0,0,w,h)
 ctx.lineJoin=ctx.lineCap='round'
 const l=cx-w/scale/2,u=cx+w/scale/2,b=cz-h/scale/2,t=cz+h/scale/2
 const visible=a=>a.l<u&&a.u>l&&a.b<t&&a.t>b
 for(const building of [false,true])for(const a of rows){
  const [k,,,,p,site]=a.r
  if((k==='b')!==building||!layer[k]||!visible(a))continue
  path(p);ctx.closePath();ctx.fillStyle=site?'#d29b61':layer[k];ctx.fill();if(building&&scale>.22)stroke('#a39889',.65)
 }
 for(const a of streams)if(visible(a)){path(a.r[4]);stroke('#82bdcf',Math.max(1.4,scale*4))}
 const near=roads.filter(visible)
 for(const edge of [true,false])for(const {r:[,k,,,p]} of near){
  const big=['primary','secondary','tertiary'].includes(k),n=big?10:k==='service'?3:5
  path(p);stroke(edge?'#c5bcab':big?'#ffe5a4':'white',Math.max(big?3:1.5,n*scale)+(edge?1.6:0))
 }
 ctx.font='600 12px system-ui';ctx.textAlign='center'
 const taken=[]
 for(const [k,[name,x,z]] of Object.entries(views)){
  if(k==='district'||scale<.18&&!['palace','halychyna','mall','school5'].includes(k))continue
  const [a,b]=xy([x,z]),r=ctx.measureText(name).width/2
  if(a<0||a>w||b<0||b>h||taken.some(([i,j,s])=>Math.abs(a-i)<s+r+10&&Math.abs(b-j)<28))continue
  taken.push([a,b,r]);dot([a,b],3.5,'#844f2c')
  ctx.lineWidth=4;ctx.strokeStyle='#fffef6';ctx.strokeText(name,a,b-8);ctx.fillStyle='#4c4337';ctx.fillText(name,a,b-8)
 }
}
let stage='edit',marks=[],keys=[],candidate=null,recording=false,replay=false,prevTime=null
const time=()=>photo?0:+(film.currentTime||0).toFixed(3)
let houses=[],shots=[],manual=null,walking=null,worldReady=false
const street=viewer($('world'),$('worldStatus'),ok=>{
 worldReady=ok
 for(const k of ['snap','rec','review','move'])$(k).disabled=!ok
},()=>!village)
function listShots(){
 $('shots').innerHTML='<option value="-1">📷 '+shots.length+'</option>'+shots.map(([t],i)=>'<option value="'+i+'">'+clock(t)+'</option>').join('')
 $('shots').value='-1'
}
function stopWalk(){
 if(walking==null)return
 street.api()?.move(0,0);walking=null
 manual=street.api()?.snap()??null
 $('move').firstElementChild.style.transform=''
 redraw()
}
function resetView(){
 $('housePin').hidden=true;pendingView=null
 stopWalk();manual=null;angle=tilt=0;replay=keys.length>0||shots.length>0
}
const stick=$('move')
stick.onpointerdown=e=>{
 if(busy||!worldReady)return
 film.pause();stopRec();walking=e.pointerId;stick.setPointerCapture(walking);stick.onpointermove(e)
}
stick.onpointermove=e=>{
 if(e.pointerId!==walking)return
 const box=stick.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2,n=Math.max(26,Math.hypot(x,y))
 stick.firstElementChild.style.transform='translate('+x*23/n+'px,'+y*23/n+'px)'
 street.api()?.move(x/n,-y/n)
}
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=window.onblur=stopWalk
$('shots').onchange=()=>{
 const row=shots[+$('shots').value]
 if(!row||busy)return
 film.pause();stopRec();resetView();film.currentTime=row[0];$('houseNumber').value=houses.find(h=>h[0]===row[0])?.[1]||'';redraw()
}
$('snap').onclick=async()=>{
 if(busy||film.seeking||!worldReady)return
 film.pause();stopWalk();sample(true);stopRec();render()
 const at=street.api()?.snap()
 if(!at)return say('Зачекай, поки відкриється карта.',true)
 const house=$('houseNumber').value.trim()
 if(house&&!/^[1-9]\d{0,7}$/.test(house))return say('Введи номер хати цифрами.',true)
 const t=time(),g=travel(),route=g.route
 if(!observations.some(v=>v.time===t&&v.house===(+house||null)&&v.pose.every((x,i)=>x===at[i])))
  observations.push({id:crypto.randomUUID(),time:t,house:+house||null,pose:[...at]})
 houses=houses.filter(([v])=>Math.abs(v-t)>.025)
 if(house)houses.push([t,+house])
 const s=route.closest(at,progress(travelMarks(g),t,duration))
 const next=!photo&&dist(at,route.at(s))<25?place(marks,t,g.back(s)):null
 if(next){marks=next;listTimes()}
 if(photo)points=[[at[0],at[1],null]]
 shots=shots.filter(([v])=>Math.abs(v-t)>.025)
 shots.push([t,...at]);shots.sort((a,b)=>a[0]-b[0]);listShots()
 manual=at;change()
 await $('save').onclick()
 if(!dirty)say(!online?'✓ Ракурс збережено на пристрої.':photo?'✓ Фото й ракурс збережено.':'✓ Ракурс збережено · '+clock(t)+(next?' · час прив’язано':' · без зміни часу маршруту'))
}
function listTimes(idx=-1){
 $('anchors').innerHTML='<option value="-1">Мітки · '+marks.length+'</option>'+marks.map(([t],i)=>'<option value="'+i+'">'+clock(t)+'</option>').join('')
 $('anchors').value=String(idx)
 $('dropTime').disabled=idx<0
}
function resetRide(){
 pointAction=null;pointSelected=false
 houses=[];$('houseNumber').value='';shots=[];listShots();marks=[];keys=[];candidate=null;replay=false;stopRec()
 points.forEach(p=>p[2]=null)
 if(cachedPath?.source===points)cachedPath.line.forEach(p=>p[2]=null)
 listTimes()
}
function editable(){
 if(!marks.length&&!keys.length&&!shots.length)return true
 if(!confirm('Зміна шляху скине синхронізацію, ракурси й запис камери. Продовжити?'))return false
 resetRide();return true
}
function stopRec(){
 recording=false;prevTime=null
 $('rec').textContent='● Запис';$('rec').classList.toggle('live',false)
}
function switchTab(mode){
 if(busy&&mode!=='edit')return
 film.pause();play(false);stopRec();stage=mode;candidate=null;replay=mode==='car'&&keys.length>0
 film.playbackRate=1;$('rate').textContent='1×'
 document.body?.classList.toggle('riding',mode!=='edit')
 for(const k of ['edit','car'])$(k+'Tab').classList.toggle('on',k===mode)
 show(mode==='car')
 $('mode').hidden=$('tools').hidden=mode!=='edit'
 resetView()
 $('camBar').hidden=$('cab').hidden=mode!=='car'
 if(mode==='car'){
  if(!photo&&!timed&&points.length>1)syncOnly=true
  if(film.ended)film.currentTime=0
  say((marks.length?'':'Поки швидкість стала. ' )+'На паузі рухайся джойстиком, оглядайся пальцем і тисни 📷. Для безперервної зйомки — «Запис».')
 }
}
for(const k of ['edit','car'])$(k+'Tab').onclick=()=>{if(!busy){switchTab(k);guide()}}
// The route is serialized only after the file transfer finishes.
let transferring=false
const mapLocked=()=>busy&&(!transferring||three||photo)
function anchor(depart){
 pointAction=null;pointSelected=false
 if(mapLocked())return
 film.pause()
 const t=time(),s=depart?marks.findLast(([v])=>v<t-.025)?.[1]:candidate
 if(s==null)return say(depart?'Спершу прив’яжи прибуття, потім прокрути відео до від’їзду.':'Торкнися лінії маршруту на карті.',true)
 const next=place(marks,t,s)
 if(!next)return say('Це місце порушує порядок руху. Перевір час і сусідні мітки.',true)
 syncOnly=true;marks=next;candidate=null;listTimes(marks.findIndex(r=>r[0]===t));change()
 if(transferring)return say('Час '+clock(t)+' позначено. Збережеться разом із відео.')
 if(simple){$('save').onclick().then(()=>{if(!dirty)say('✓ Час '+clock(t)+' збережено. Відкрий «Ракурс 3D».')});return}
 say(clock(t)+(depart?' · Кінець зупинки.':' · Місце прив’язано. Для зупинки перейди до моменту рушання й натисни «Від’їзд».'))
}
$('pinTime').onclick=()=>anchor(false)
$('depart').onclick=()=>anchor(true)
$('anchors').onchange=()=>{
 const row=marks[+$('anchors').value];$('dropTime').disabled=!row
 if(row){film.pause();candidate=null;film.currentTime=row[0];[cx,cz]=travel().route.at(travel().forward(row[1]));redraw()}
}
$('dropTime').onclick=()=>{
 const i=+$('anchors').value
 if(mapLocked()||!marks[i])return
 marks.splice(i,1);candidate=null;listTimes();change();say('Мітку видалено.')
}
function sample(force=false){
 if(!recording||film.seeking)return
 const t=time()
 if(prevTime!=null&&t<prevTime)return stopRec()
 if(!force&&prevTime!=null&&t-prevTime<.1)return
 if(keys.length>=40000){stopRec();film.pause();say('Досягнуто межі запису. Збережи поїздку.',true);return}
 if(prevTime!=null&&keys.at(-1)?.[0]>prevTime)keys=keys.filter(([v])=>v<=prevTime||v>=t)
 writeKey(keys,t,angle,tilt);prevTime=t;dirty=true
}
function startFilm(){
 film.play().catch(()=>{stopRec();say('Запусти відео кнопкою ▶ на плеєрі.',true)})
}
$('rec').onclick=()=>{
 if(busy)return
 if(recording){sample(true);stopRec();film.pause();redraw();say('Запис зупинено. Натисни «Зберегти».');return}
 if(film.ended||film.currentTime>=duration){film.currentTime=0;angle=tilt=0}
 manual=null;recording=true;replay=false;prevTime=null
 $('rec').textContent='■ Стоп';$('rec').classList.toggle('live',true)
 say('Веди пальцем по 3D. Можна поставити на паузу й уточнити ракурс.')
 sample(true);startFilm();redraw()
}
$('forward').onclick=()=>{replay=false;angle=tilt=0;sample(true);redraw()}
$('review').onclick=()=>{
 stopRec();resetView();replay=true;film.currentTime=0;startFilm();redraw()
 say(keys.length||shots.length?'Перегляд запису. Торкнися й потягни, щоб оглянутися самостійно.':'Проїзд із поглядом уперед.')
}
$('rate').onclick=()=>{
 const v=film.playbackRate===1?.5:film.playbackRate===.5?.25:1
 film.playbackRate=v;$('rate').textContent=v+'×'
}
film.onseeking=()=>{
 if(stage==='car'&&!recording&&(!pendingView||Math.abs(film.currentTime-pendingView.time)>.01)){pendingView=null;resetView()}
 if(recording&&prevTime!=null){stopRec();film.pause();say('Перемотано. Натисни «Запис», щоб продовжити звідси.')}
 redraw()
}
film.onended=()=>{if(recording){sample(true);stopRec();$('save').onclick()}redraw()}
function cabin(route,t,anchors){

 if(!film.paused)sample()
 const a=Math.max(0,t-.25),b=Math.min(duration,t+.25)
 const kmh=route.length*3.6*(progress(anchors,b,duration)-progress(anchors,a,duration))/(b-a||1)
 $('speed').textContent=(recording?'🔴 ':'')+'≈ '+Math.round(kmh)+' км/год'
 const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
 $('dash').style.transform='translate('+(-turn*64)+'%,'+(tilt*60)+'%)'
 $('dash').style.opacity=Math.max(0,1-Math.abs(turn)*.85)
}
const localLines=geo.roads.flatMap(([w,ps])=>w>0?ps.slice(1).map(([x,z],i)=>[[ps[i][0],-ps[i][1]],[x,-z]]):[])
let cachedPath=null,networkSize=-1,cityLines=[]
function travel(){
 const size=village||loadingRoads?0:roads.length
 if(cachedPath?.source===points&&cachedPath.count===points.length&&(cachedPath.fixed||cachedPath.size===size))return cachedPath
 if(networkSize!==size){networkSize=size;cityLines=size?roadSegments(roads):[]}
 let result=photo||points.length<2?geometry(points):autoRoute(points,cityLines.length?cityLines:localLines)
 if(result.gaps.length&&cityLines.length){
  const combined=autoRoute(points,cityLines.concat(localLines))
  if(combined.gaps.length<result.gaps.length)result=combined
 }
 cachedPath={...result,source:points,count:points.length,size}
 return cachedPath
}
function travelMarks(g){
 return marks.map(([t,s])=>[t,g.forward(s)])
}
function roadData(){
 const g=travel()
 if(g.line===points)return {}
 return {via:g.ids.map((id,i)=>[id,points[i][0],points[i][1]]),gaps:g.gaps}
}
function render(){
 layout()
 if(!mapVisible()){wasVisible=false;return}
 if(village)$('loading').hidden=true
 if(!village&&!startedMap){startedMap=true;roadLoad=load(cells)}
 if(!wasVisible){
  wasVisible=true
  w=map.parentElement.clientWidth;h=map.parentElement.clientHeight
  fit()
 }
 const g=travel(),anchors=travelMarks(g)
 const {length,ts}=timeline(g.line,duration),t=duration?film.currentTime||0:+$('seek').value/1000
 $('info').textContent=length>=1000?(length/1000).toFixed(2)+' км':Math.round(length)+' м'
 $('seekbar').hidden=points.length<2
 $('clock').textContent=duration?clock(t):Math.round(t*100)+'%'
 if(duration)$('seek').value=t*1000/duration
 $('count').textContent='Точок · '+points.length
 $('back').disabled=!history.length
 $('roadNote').hidden=photo||three||points.length<2||(!g.gaps.length&&(g.fixed||village||!loadingRoads))
 $('roadNote').textContent=!village&&loadingRoads&&!g.fixed?'Прокладаю маршрут…':'Помаранчеві ділянки без дороги · '+g.gaps.length
 $('pointActions').hidden=three||photo||(!pointSelected&&!history.at(-1)?.pointEdit)
 for(const k of ['movePoint','beforePoint','afterPoint','deletePoint'])$(k).hidden=!pointSelected||chosen<0||!!pointAction
 $('beforePoint').textContent=chosen===0?'＋ Старт':'＋ Перед'
 $('afterPoint').textContent=chosen===points.length-1?'＋ Фініш':'＋ Після'
 $('cancelPoint').hidden=!pointSelected&&!pointAction
 $('undoPoint').hidden=pointSelected||!history.at(-1)?.pointEdit
 $('mode').hidden=!!duration&&points.length>1
 $('reverse').disabled=points.length<2
 $('rideTabs').hidden=photo?!points.length:!duration||!points.length
 if(online&&simple&&!photo&&file)$('save').hidden=points.length<2&&!timed&&!history.at(-1)?.pointEdit
 else $('save').hidden=false
 $('syncBar').hidden=three||$('rideTabs').hidden
 $('pinTime').disabled=candidate==null
 $('pinTime').textContent=candidate==null?'Торкнися лінії':'Прив’язати '+clock(t)
 $('depart').hidden=!marks.length
 $('anchors').hidden=$('dropTime').hidden=!marks.length
 if(photo&&stage==='car'&&points.length){
  $('move').hidden=$('snap').hidden=false
  if(walking!=null)return
  const at=manual||shots[0]?.slice(1)||[points[0][0],points[0][1],0,0]
  street.move(at,at[3],true);return
 }
 const route=duration&&points.length?g.route:null
 if(stage==='car'&&route){
  $('move').hidden=!film.paused
  $('snap').hidden=!film.paused
  if(walking!=null)return
  const [a,b,dir]=route.car(progress(anchors,t,duration))
  const near=shots.find(row=>Math.abs(row[0]-t)<.001)
  const fromShots=shots.length&&(!keys.length||near||t<keys[0][0]||t>keys.at(-1)[0])
  let u=a,v=b
  if(manual){[u,v]=manual;angle=manual[2]-dir;tilt=manual[3]}
  else if(replay&&fromShots){
   const at=near?near.slice(1):shotPose(route,anchors,shots,t,duration)
   u=at[0];v=at[1];angle=at[2]-dir;tilt=at[3]
  }else if(replay)[angle,tilt]=camera(keys,t)
  cabin(route,t,anchors);street.move([u,v,dir+angle],tilt,true)
  return
 }
 const [x,z,yaw]=route?route.car(g.forward(candidate)??progress(anchors,t,duration)):pose(g.line,ts,t)
 if(three){street.move(points.length?[x,z,yaw+angle]:[cx,cz,angle],tilt,stage==="car");return}
 paint()
 if(!points.length)return
 path(g.line);stroke('#fff',8);stroke('#09635c',4.5)
 for(const i of g.gaps){
  path([g.line[i-1],g.line[i]]);stroke('#c35410',4.5)
 }
 points.forEach((_,i)=>{
  const p=g.line[g.ids[i]]
  if(i===0||i===points.length-1||p[2]!=null||i===chosen){
   dot(xy(p),8,'white');dot(xy(p),6,i===chosen?'#9653ad':!i?'#098355':i===points.length-1?'#bf4e2d':'#123f70')
  }else {dot(xy(p),5,'#09635c');dot(xy(p),3.5,'white')}
 })
 if(points.length<2)return
 if(route){
  let nearest=Infinity,label
  for(const [stamp,s] of anchors){
   const a=xy(route.at(s));dot(a,8,'white');dot(a,6,'#bd5011')
   if(Math.abs(stamp-t)<nearest&&a[0]>=0&&a[0]<=w&&a[1]>=0&&a[1]<=h){
    nearest=Math.abs(stamp-t);label=[a,stamp]
   }
  }
  if(label){
   const [[px,py],stamp]=label
   const left=Math.max(1,Math.min(w-62,px-31)),top=py>35?py-34:py+11
   ctx.save();ctx.fillStyle='#fff';ctx.fillRect(left,top,62,21)
   ctx.fillStyle='#963e08';ctx.textAlign='center';ctx.font='bold 13px system-ui'
   ctx.fillText(clock(stamp),left+31,top+15);ctx.restore()
  }
 }
 ctx.save();ctx.translate(...xy([x,z]));ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath();stroke('white',4);ctx.fillStyle='#1959b0';ctx.fill();ctx.restore()
}
new ResizeObserver(()=>{w=map.parentElement.clientWidth;h=map.parentElement.clientHeight;let k=Math.min(devicePixelRatio,2);map.width=w*k;map.height=h*k;ctx.setTransform(k,0,0,k,0,0);redraw()}).observe(map.parentElement)
function fit(){
 if(!w||!h)return
 if(points.length===1){[cx,cz]=points[0];scale=1.4}else if(points.length<2){cx=village?0:-1890;cz=village?-90:-60;scale=village?Math.min(w/1450,h/1050):Math.min(w/2250,h/1550)}else{
  const line=travel().line,x=line.map(p=>p[0]),z=line.map(p=>p[1]);cx=(Math.max(...x)+Math.min(...x))/2;cz=(Math.max(...z)+Math.min(...z))/2
  scale=Math.min(4,w/(Math.max(...x)-Math.min(...x)+180),h/(Math.max(...z)-Math.min(...z)+220))*.86
 }
 redraw()
}
function zoomAt(q,a=[w/2,h/2],anchor=world(a)){
 scale=Math.max(.04,Math.min(6,q))
 cx=anchor[0]-(a[0]-w/2)/scale
 cz=anchor[1]+(a[1]-h/2)/scale
 redraw()
}
$('plus').onclick=()=>zoomAt(scale*1.55);$('minus').onclick=()=>zoomAt(scale/1.55);$('fit').onclick=fit
map.onwheel=e=>{e.preventDefault();zoomAt(scale*Math.exp(-e.deltaY*.002),pos(e))}
function show(v){pointAction=null;pointSelected=false;if(!v){street.hide();listTimes()}three=v;map.hidden=v;city.hidden=!v;$('zoom').hidden=$('tools').hidden=v;$('mode').textContent=v?'← Карта':'У 3D ↗';angle=tilt=0;say(v?'Проведи пальцем, щоб оглянутися. Положення на маршруті приблизне.':'Продовжуй маршрут або натисни «Зберегти».');redraw()}
$('mode').onclick=()=>show(!three)
const fingers=new Map(),pos=e=>[e.clientX-map.parentElement.getBoundingClientRect().left,e.clientY-map.parentElement.getBoundingClientRect().top]
let gesture
const slop=8
function syncPoints(){
 const route=pathInfo(points)
 marks=points.flatMap(([,,t],i)=>t==null?[]:[[t,route.fractions[i]]])
 listTimes()
}
function tap(a){
 if(!mapVisible()||!w||!h)return
 if(photo){
  if(shots.length&&!confirm('Перенести точку зйомки? Попередній ракурс залишиться в архіві.'))return
  points=[world(a)];houses=[];shots=[];manual=null;chosen=0;change();guide();return
 }
 if(pointAction&&pointSelected){
  const action=pointAction
  let next
  try{next=editVertex(points,marks,chosen,action,world(a))}
  catch(e){return say(e.message,true)}
  const start=action==='before'&&chosen===0
  rememberPointEdit(next)
  chosen=next.index
  const reminder=start&&marks[0]?.[0]===0?' Перевір мітку 0:00 — вона залишилась на старому старті.':''
  return say((action==='move'?'Пересунуто точку №':'Додано точку №')+(chosen+1)+'. Натисни «Зберегти».'+reminder)
 }
 pointSelected=false
 let nearest=17,hit=-1
 const g=travel()
 points.forEach((p,i)=>{const d=dist(a,xy(g.line[g.ids[i]]));if(d<nearest){nearest=d;hit=i}})
 if(hit>=0){
  film.pause();chosen=hit;pointSelected=true
  candidate=duration&&points.length>1?pathInfo(points).fractions[hit]:null
  redraw();return say('Точка №'+(hit+1)+' з '+points.length+' · Вибери дію або торкнися іншої точки.')
 }
 if(timed&&duration&&(!rev||draft)){
  film.pause();checkpoint()
  const t=time()
  points=points.filter(p=>Math.abs(p[2]-t)>.04)
  const pt=world(a);pt[2]=t;points.push(pt);points.sort((p,q)=>p[2]-q[2])
  chosen=points.indexOf(pt);syncPoints();change()
  return say('✓ '+clock(t)+' · Перемотай відео й додай точку.')
 }
 const syncing=!!duration&&points.length>1&&!timed&&(syncOnly||marks.length>0||rev&&!draft)
 if(duration&&points.length>1){
  const route=g.route,s=route.closest(world(a),progress(travelMarks(g),time(),duration))
  if(dist(a,xy(route.at(s)))<=(syncing?36:15)){film.pause();chosen=-1
  candidate=g.back(s);redraw();say(clock(time())+' · '+Math.round(s*route.length)+' м від старту. Натисни «Прив’язати».');return}
 }
 if(syncing||((syncOnly||simple&&rev&&!draft)&&points.length>1)){
  candidate=null;chosen=-1;redraw()
  return say('Торкнися ближче до лінії. Шлях не змінено.')
 }
 const [x,z]=world(a)
 if(points.length>=12000)return say('Досягнуто межі точок.',true)
 if(!editable())return
 candidate=null;checkpoint()
 points.push([+x.toFixed(2),+z.toFixed(2),null]);chosen=points.length-1;change()
 say(points.length===1?'Старт позначено. Вкажи наступне місце на дорозі.':'Повороти додадуться автоматично. Уточни шлях точкою або збережи.')
}
const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
function begin(moved){
 const [a,b]=fingers.values()
 if(!a){gesture=null;return}
 gesture=b?{anchor:world(middle(a,b)),span:Math.max(1,dist(a,b)),scale,moved:true}:{start:a,prev:a,moved}
}
function release(e){
 if(!fingers.delete(e.pointerId))return
 const a=pos(e)
 if(e.type==='pointerup'&&three&&!busy&&worldReady&&!gesture.moved&&dist(gesture.start,a)<slop&&film.paused){
  const n=street.api()?.pick?.(a[0]/w,a[1]/h)
  $('houseNumber').value=n>0?String(n):''
  $('housePin').hidden=!(n>0)
  if(n>0){$('housePin').style.left=a[0]+'px';$('housePin').style.top=a[1]+'px'}
  say(n>0?'Хата №'+n+' · Збережи ракурс.':'Хату не вибрано. Торкнися будівлі або введи номер.')
 }
 const add=e.type==='pointerup'&&!three&&!mapLocked()&&!gesture.moved&&dist(gesture.start,a)<slop
 begin(true)
 if(add)tap(a)
}
for(const el of [map,city]){
 el.onpointerdown=e=>{
  if(mapLocked()||e.button!==0)return
  el.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,pos(e));begin(fingers.size>1)
 }
 el.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  const a=pos(e);fingers.set(e.pointerId,a)
  if(fingers.size>=2){
   const [p,q]=fingers.values()
   if(!three)zoomAt(gesture.scale*dist(p,q)/gesture.span,middle(p,q),gesture.anchor)
   return
  }
  if(!gesture.moved&&dist(gesture.start,a)<slop)return
  $('housePin').hidden=true;gesture.moved=true
  const dx=a[0]-gesture.prev[0],dy=a[1]-gesture.prev[1]
  if(three){
   if(stage==='car'&&film.paused&&!recording&&worldReady){
    manual=street.api().snap();manual[2]-=dx*2.2/w;manual[3]=Math.max(-1,Math.min(1,manual[3]+dy*1.7/h))
    street.move(manual,manual[3],true)
   }
   angle-=dx*2.2/w;tilt=Math.max(-1,Math.min(1,tilt+dy*1.7/h));replay=false;sample(film.paused)}
  else {cx-=dx/scale;cz+=dy/scale}
  gesture.prev=a;redraw()
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=release
}
$('editSaved').onclick=()=>$('fullEditor').onclick()
for(const action of ['move','before','after'])$(action+'Point').onclick=()=>{
 if(mapLocked()||three||photo||!pointSelected||chosen<0)return
 pointAction=action;candidate=null;film.pause();play(false);redraw()
 const direction=action==='move'?'Нове місце для точки №':action==='before'?'Додати перед точкою №':'Додати після точки №'
 say(direction+(chosen+1)+' · Торкнися потрібного місця на карті.')
}
$('cancelPoint').onclick=()=>{pointAction=null;pointSelected=false;chosen=-1;candidate=null;redraw();say('Маршрут без змін.')}
function rememberPointEdit(next){
 history.push({pointEdit:true,points:structuredClone(points),marks:structuredClone(marks)})
 if(history.length>50)history.shift()
 points=next.points;marks=next.marks
 if(timed)syncPoints()
 history.at(-1).mapped=JSON.stringify(marks)
 pointAction=null;pointSelected=false;chosen=-1;candidate=null;listTimes();change()
}
$('deletePoint').onclick=()=>{
 if(mapLocked()||!pointSelected||chosen<0||photo||three)return
 if(points.length===1&&(rev||observations.length||keys.length))return say('Це остання точка. Додай іншу або видали тур зі списку.',true)
 const next=withoutPoint(points,marks,chosen)
 const count=marks.length-next.marks.length
 if(!confirm('Видалити точку №'+(chosen+1)+'?'+(count?' Буде прибрано міток часу: '+count+'.':'')+' Зміни можна скасувати.'))return
 rememberPointEdit(next)
 say('Точку прибрано. Натисни «Зберегти» або «Повернути».')
}
$('undoPoint').onclick=$('back').onclick=()=>{
 if(!history.length||mapLocked())return
 if(history.at(-1).pointEdit){
  if(history.at(-1).mapped!==JSON.stringify(marks)&&!confirm('Також повернути прив’язки часу, які були до зміни маршруту?'))return
  const old=history.pop();points=old.points;marks=old.marks;listTimes()
  say('Зміну скасовано. Збережи маршрут.')
 }else{
  if(!timed&&!editable())return
  points=history.pop();if(timed)syncPoints()
 }
 pointAction=null;pointSelected=false;candidate=null;chosen=-1;change()
}
$('reverse').onclick=()=>{if(busy||!editable())return;pointAction=null;pointSelected=false;chosen=-1;candidate=null;checkpoint();points=points.slice().reverse().forEach(p=>p[2]=null);chosen=-1;change();say('Напрям змінено. Прив’язки часу скинуто.')}
let playFrame=0,lastTick=-1,watchTimer,stoppedAt=null,retrying=false,previewOnly=false,reloadCount=0
function monitorFilm(){
 clearTimeout(watchTimer)
 if(film.paused||film.ended||photo)return
 const at=film.currentTime
 watchTimer=setTimeout(()=>{
  if(film.paused||film.ended)return
  if(document.hidden||Math.abs(at-film.currentTime)>.04)return monitorFilm()
  if(file&&reloadCount&&!busy){previewOnly=true;retryUI(true,true)}
  stoppedAt=restoreTime??at
  $('resumeFilm').hidden=false
  $('resumeFilm').textContent='▶ Відновити відео з '+clock(stoppedAt)
  say('Час відео не змінюється. Розмітка лишається у вкладці.',true)
 },4500)
}
function clearStall(){
 clearTimeout(watchTimer);stoppedAt=null;$('resumeFilm').hidden=true
}
$('resumeFilm').onclick=()=>{
 if(photo||stoppedAt==null)return
 const at=stoppedAt
 stopRec();film.pause();clearStall()
 restoreTime=at;retrying=true;reloadCount++
 if(file){
  const old=localURL
  localURL=URL.createObjectURL(file.slice(0,file.size,videoType(file)))
  film.src=localURL
  if(old)URL.revokeObjectURL(old)
 }
 film.preload='auto';film.load()
 say('Відновлюю відео з '+clock(at)+'…')
 startFilm();monitorFilm()
}
function animate(now){
 if(!running)return
 if(!duration){$('seek').value=Math.min(1000,+$('seek').value+Math.max(1,Math.round((now-last)/30)));if(+$('seek').value>=1000)running=false}
 if(!duration||film.currentTime!==lastTick){
  lastTick=film.currentTime;redraw()
 }
 last=now;if(running)playFrame=requestAnimationFrame(animate);else $('play').textContent='▶'
}
function play(v){if(v===running)return;running=v;$('play').textContent=v?'Ⅱ':'▶';if(v){lastTick=-1;last=performance.now();playFrame=requestAnimationFrame(animate)}else if(playFrame){cancelAnimationFrame(playFrame);playFrame=0}}
film.onplay=()=>{if(stage==='car'&&(manual||walking!=null))resetView();candidate=null;play(true);monitorFilm()}
film.onpause=()=>{if(film.paused)clearTimeout(watchTimer);play(false);sample(true);redraw()}
let lastProgress=-1
film.ontimeupdate=()=>{
 if(!film.paused&&stoppedAt==null&&film.currentTime!==lastProgress){lastProgress=film.currentTime;monitorFilm()}
 if(stoppedAt!=null&&Math.abs(film.currentTime-stoppedAt)>.04&&!film.error){
  clearStall();monitorFilm();guide()
 }
 redraw()
}
film.onplaying=()=>{if(!film.paused){play(true);monitorFilm()}}
$('play').onclick=()=>{if(duration)return film.paused?film.play():film.pause();if(+$('seek').value>=1000)$('seek').value=0;play(!running)}
$('seek').oninput=()=>{if(duration)film.currentTime=duration*+$('seek').value/1000;redraw()}
async function api(action,data,probe=false){
 const signal=AbortSignal.timeout(action.includes('part?')?120000:45000)
 try{
  const r=await remote(action,data?{signal,method:'POST',headers:{'X-NR':'1',...(probe?{'X-Probe':'1'}:{})},body:data instanceof Blob?data:JSON.stringify(data)}:{signal,cache:'no-store'})
  if(r.status===408||r.status===429||r.status>=500)throw Object.assign(Error('Сервер тимчасово недоступний.'),{transient:true})
  if(!r.headers.get('content-type')?.includes('json'))throw Error('Некоректна відповідь.')
  const result=await r.json()
  if(r.status===401)$('editorHelp').hidden=false
  if(!r.ok)throw Object.assign(Error(result.error||'Не вдалося зберегти'),{status:r.status})
  return result
 }catch(e){
  if(e.status===401)$('editorHelp').hidden=false
  if(signal.aborted||e instanceof TypeError)throw Object.assign(Error('Немає відповіді від сервера. Перевір зв’язок.'),{transient:true})
  throw e
 }
}
async function run(fn){
 if(busy)return
 busy=true
 for(const k of ['save','open','file','title','new'])$(k).disabled=true
 try{await fn()}catch(e){say(e.message,true)}
 finally{busy=false;layout();for(const k of ['save','open','file','title','new'])$(k).disabled=false}
}
const mediaURL=()=>!online?'':video?.startsWith('drive:')?'./originals/drive/media?id='+encodeURIComponent(video.slice(6)):video?'./originals/video?id='+video:''
let original=null,needsFile=false,backup=null,firstHash='',restoreTime=null
function retryUI(on=false,choose=false){
 needsFile=choose
 $('resumeUpload').hidden=$('backupNow').hidden=!on
 $('resumeUpload').textContent=choose?'Вибрати оригінал ще раз':'Продовжити'
 document.body?.classList.toggle('recovery',on)
}
function source(url){
 clearStall();retrying=false;previewOnly=false;reloadCount=0;lastProgress=-1;film.preload='metadata'
 retryUI();firstHash='';restoreTime=null
 $('editorHelp').hidden=true
 $('resumeUpload').hidden=true
 play(false);film.pause()
 if(localURL)URL.revokeObjectURL(localURL)
 localURL=url.startsWith('blob:')?url:''
 $('detach').hidden=$('videoBox').hidden=!url
 document.body?.classList.toggle('broken',false)
 $('still').hidden=!photo;film.hidden=photo
 if(photo)$('still').src=url;else $('still').removeAttribute('src')
 if(url&&!photo)film.src=url;else {film.removeAttribute('src');film.load()}
 $('pick').textContent=url?'Змінити відео':'＋ Відео'
}
$('still').onerror=()=>{if(video?.startsWith('drive:'))$('editorHelp').hidden=false; if(photo){document.body?.classList.toggle('broken',true);say('Не вдалося відкрити фото. Спробуй JPEG або PNG.',true)}}
film.onloadedmetadata=()=>{if(photo)return;
 if(params.get('route')===id&&params.has('at')&&Number.isFinite(+params.get('at')))film.currentTime=Math.min(film.duration,Math.max(0,+params.get('at')))
 if(restoreTime!=null){
  film.currentTime=Math.min(film.duration,restoreTime);restoreTime=null
  if(retrying){
   retrying=false
   if(previewOnly){previewOnly=false;retryUI(true);$('resumeUpload').textContent='Зберегти на Диск'}
   guide()
  }
 }
 if(three&&stage==='edit')show(false);listTimes();listShots();if(Number.isFinite(film.duration))duration=film.duration;redraw()}
film.onerror=()=>{
 if(file&&!photo&&film.error&&!busy){
  stoppedAt=restoreTime??time();$('resumeFilm').hidden=false
  $('resumeFilm').textContent='▶ Відновити відео з '+clock(stoppedAt)
  previewOnly=true;retryUI(true,true)
  return say('Не вдалося прочитати відео. Можна вибрати той самий файл з пам’яті телефону.',true)
 }
 if(video?.startsWith('drive:')){
  $('editorHelp').hidden=false
  retryUI(true,true)
  $('resumeUpload').textContent='Відкрити оригінал з пристрою'
  console.warn('Playback',film.error?.code,film.error?.message?.slice(0,90),!!navigator.serviceWorker?.controller)
  return say('Відео не відкрилось. Вибери цей файл на пристрої або онови доступ до Диска.',true)
 }if(!busy&&film.hasAttribute('src'))say(file?'Перегляд недоступний. Натисни «Зберегти», щоб додати оригінал відео до маршруту.':'Відео не відтворюється в цьому браузері.',true)}
$('file').onclick=()=>say('Якщо вибір файлу не відкрився, відкрий цей маршрут у Chrome через меню ⋮.')
$('file').oncancel=()=>say('Відео не вибрано. Маршрут без змін.')
function pickerMessage(text){
 $('pickerStatus').textContent=text
 $('pickerStatus').classList.toggle('bad',false)
}
$('newLink').onclick=e=>{
 e.preventDefault()
 const input=$('addTour')
 // Keep the native picker inside the user's tap. Some webviews silently ignore it.
 $('newTour').classList.toggle('open',true)
 pickerMessage('Якщо галерея не відкрилась, вибери тип матеріалу.')
 try{
  if(typeof input.showPicker==='function')input.showPicker()
  else input.click()
 }catch{pickerMessage('Вибери фото або відео окремо.')}
}
$('cancelTour').onclick=()=>$('newTour').classList.toggle('open',false)
for(const k of ['addTour','recentPhoto','recentVideo']){
 $(k).oncancel=()=>pickerMessage('Нічого не вибрано. Спробуй «Фото» або «Відео».')
}
function videoType(f){
 const ext=f.name.split('.').pop().toLowerCase()
 if(/^image\/(jpeg|png|webp|avif|gif)$/.test(f.type))return f.type
 if((!f.type||f.type==='application/octet-stream')&&['jpg','jpeg','webp','png','avif','gif'].includes(ext))return 'image/'+(ext==='jpg'?'jpeg':ext)
 if(/^video\/(mp4|webm|quicktime|x-m4v|3gpp|ogg)$/.test(f.type))return f.type
 return new Map([['mp4','video/mp4'],['mov','video/quicktime'],['webm','video/webm'],['m4v','video/x-m4v'],['3gp','video/3gpp']]).get(ext)
}
$('recentPhoto').onchange=$('recentVideo').onchange=$('addTour').onchange=$('file').onchange=function(){
 const f=this.files[0];this.value=''
 if(!f||busy)return
 const y=home?String($('uploadYear').value||'').trim():''
 if(y&&(!/^\d{1,4}$/.test(y)||+y<1||+y>new Date().getFullYear()))return pickerMessage('Перевір рік зйомки й вибери файл повторно.')
 const image=videoType(f)?.startsWith('image/')
 if(image){
  if(!f.size||f.size>2**32)return say('Фото має бути до 4 ГіБ.',true)
  if(!proceed())return
  home=false;simple=true;reset();year=y?+y:null;photo=true;file=f
  $('title').value=f.name.slice(0,150)
  source(URL.createObjectURL(f));change();guide();return
 }
 if(photoEntry&&!params.has('route'))return say('Вибери JPEG, PNG, WebP або AVIF.',true)
 if(f.size>2**32||!f.size||!videoType(f))return say('Вибери фото JPEG, PNG, WebP, AVIF або відео MP4, MOV, WebM.',true)
 if(photo){if(!proceed())return;reset();simple=false}
 if((video||file)&&!confirm('замінити відео й скинути прив’язки часу та запис камери?'))return
 if(video){id=crypto.randomUUID();rev=0;year=null;original=null}
 if(home){village=$('worldChoice').value==='village';year=y?+y:null;timed=!!$('timed').checked}
 observations=[];draft=false
 home=false;resetRide();file=f;video=null;duration=0;points.forEach(p=>p[2]=null);history=[];pointSelected=false;chosen=-1
 const type=videoType(f)
 source(URL.createObjectURL(f.type===type?f:f.slice(0,f.size,type)))
 if(!$('title').value)$('title').value=f.name.slice(0,150)
 change();if(simple)return guide();say('Вибрано '+f.name.slice(0,42)+' · '+(f.size/1048576).toFixed(1)+' МБ. '+(points.length<2?'Познач старт і фініш. ':'')+'Натисни «Зберегти».')
}
$('backupNow').onclick=()=>$('export').onclick()
$('backupInput').onchange=async function(){
 const f=this.files[0];this.value=''
 if(!f)return
 backup=null;$('attachBackup').hidden=true
 try{
  if(/\.zip$/i.test(f.name)||f.type==='application/zip'){
   const status=$('recoverStatus')
   this.disabled=true
   try{
    status.textContent='Перевіряю ZIP…'
    const {openTourZip}=await import('./tour-zip.js?v=1')
    const {json,video:movie}=await openTourZip(f,p=>status.textContent='Перевіряю відео · '+p+'%')
    if(!home||busy)throw Error('Відкрий імпорт ще раз.')
    backup=backupData(json)
    if(backup.photo)throw Error('Очікував відеотур.')
    status.textContent='Відкриваю тур…'
    await attachOriginal(movie)
    if(!home)status.textContent=''
   }finally{this.disabled=false;backup=null}
   return
  }
  if(f.size>32000000)throw Error('Завеликий JSON.')
  const input=JSON.parse(await f.text())
  if(!online&&input.schema==='hranky-tours-1'&&Array.isArray(input.records)){
   const list=input.records.map(r=>{
    const data={...r,points:JSON.parse(r.points),ride:JSON.parse(r.ride||'{}'),rev:0}
    backupData(data)
    if(r.video){data.video='local:'+r.id;data.original={name:r.title}}
    return data
   })
   let added=0
   for(const row of list){
    if(await api('load?id='+row.id))continue
    await api('save?id='+row.id,row);added++
   }
   await listTours()
   $('recoverStatus').textContent='Додано турів на пристрій · '+added
   return
  }
  backup=backupData(input)
  $('recoverStatus').textContent=backup.title+' · Точок: '+JSON.parse(backup.points).length+'. Вибери той самий оригінал.'
  $('attachBackup').hidden=false
 }catch(e){$('recoverStatus').textContent=e instanceof SyntaxError?'Не вдалося прочитати JSON.':e.message}
}
function chooseAgain(image){
 const input=$('reselect')
 input.accept=image?'image/*':'video/*,.mp4,.mov,.m4v,.webm,.3gp'
 input.value=''
 input.click()
}
$('attachBackup').onclick=()=>{if(backup&&!busy)chooseAgain(backup.photo)}
$('resumeUpload').onclick=()=>{if(!busy)return needsFile?chooseAgain(photo):$('save').onclick()}
$('reselect').onchange=function(){return attachOriginal(this.files[0])}
async function attachOriginal(f){
 if(!f||busy)return
 const imported=home?backup:null,forPreview=previewOnly&&!home
 const preview=online&&!imported&&!file&&video?.startsWith('drive:')
 if(!imported&&!file&&!original&&!preview)return
 const expected=imported||{photo,original:file||original,duration}
 const type=videoType(f)
 busy=true
 try{
  matchFile(expected.original&&!expected.original.size?{...expected,title:expected.original.name,original:null}:expected,f,type)
  if(!expected.photo&&expected.duration>0&&typeof document.createElement==='function'){
   const probe=document.createElement('video'),url=URL.createObjectURL(f)
   try{
    await new Promise((ok,no)=>{
     const error=()=>no(Error('Не вдалося відкрити відео. Вибери локальну копію у «Файлах».'))
     const timer=setTimeout(error,20000)
     probe.onloadedmetadata=()=>{clearTimeout(timer);ok()}
     probe.onerror=()=>{clearTimeout(timer);error()}
     probe.preload='metadata';probe.src=url
    })
    if(!Number.isFinite(probe.duration)||Math.abs(probe.duration-expected.duration)>.5)throw Error('Тривалість відео відрізняється. Вибери оригінал.')
   }finally{probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url)}
  }
  const at=imported?0:!file&&original?+(params.get('at')||0):(stoppedAt??time()),hash=imported?'':firstHash
  if(imported){home=false;simple=true;reset(imported);backup=null}
  if(preview){source(URL.createObjectURL(f));restoreTime=at;guide();return}
  file=f;source(URL.createObjectURL(f));restoreTime=at;firstHash=hash
  if(!online){if(imported)change();layout();guide();return}
  change()
  if(imported||forPreview){
   retryUI(true);$('resumeUpload').textContent='Зберегти на Диск'
   say('Відновлено точок: '+points.length+'. Перевір маршрут і натисни «Зберегти на Диск».')
   return
  }
 }catch(e){
  if(imported)$('recoverStatus').textContent=e.message
  else say(e.message,true)
  return
 }finally{busy=false}
 await $('save').onclick()
}
const record=()=>({title:$('title').value.trim()||'Поїздка '+new Date().toLocaleString('uk-UA'),points:travel().line,duration,video,rev,ride:{...roadData(),...(observations.length?{views:observations}:{}),...(year?{year}:{}),...(village?{village:true}:{}),...(!points.length&&(video||file)?{draft:true}:{}),...(photo?{kind:'photo'}:{}),marks:travelMarks(travel()),keys,shots,houses}})
$('save').onclick=()=>run(async()=>{
 pointAction=null;pointSelected=false
 if(!points.length&&!file&&!video&&photo)return guide()
 if(!photo&&points.length<(rev?1:2)&&!file&&!video)return say('Познач щонайменше старт і фініш на карті.',true)
 sample(true);stopRec();film.pause();play(false);redraw()
 retryUI()
 if(!online&&file){
  video='local:'+id
  original={name:file.name,size:file.size}
 }
 if(online&&file){
  if(!connected()){connect();throw Error("Увійди через Google для завантаження.")}
  let lock
  try{
   if(globalThis.navigator?.wakeLock)lock=await navigator.wakeLock.request('screen').catch(()=>null)
   transferring=true
   const status=$('uploadStatus')
   status.hidden=false
   say(!three&&!photo&&duration&&points.length>1?'Можна рухати карту й прив’язувати час.':'')
   video=await transfer(file,videoType(file),api,msg=>{status.textContent=msg},undefined,{uid:owner(),title:record().title,village,expectedHash:firstHash,remember:h=>{firstHash=h}})
   file=null
  }catch(e){retryUI(true,!!e.reselect);throw e}
  finally{transferring=false;$('uploadStatus').hidden=true;lock?.release().catch(()=>{})}
 }
 if(!photo&&!village&&points.length>1&&loadingRoads&&!travel().fixed){
  say('Завершую побудову маршруту…')
  await roadLoad
 }
 const d=record()
 if(!online&&video)d.original=original
 let res
 try{res=await api('save?id='+id,d)}
 catch(e){
  if(!e.transient){if(video)retryUI(true);throw e}
  // A response may have been lost after the write committed.
  const saved=await api('load?id='+id).catch(()=>null)
  const prior=JSON.parse(saved?.ride||'{}')
  const sameRide=prior.kind===d.ride.kind&&prior.year===d.ride.year&&prior.village===d.ride.village&&prior.draft===d.ride.draft&&['views','shots','marks','keys','houses','via','gaps'].every(k=>JSON.stringify(prior[k]||[])===JSON.stringify(d.ride[k]||[]))
  if(saved?.rev!==d.rev+1||saved.video!==d.video||saved.title!==d.title||
     saved.duration!==d.duration||saved.points!==JSON.stringify(d.points)||!sameRide){
   $('resumeUpload').hidden=false
   throw Error('Збереження туру не підтверджено. Натисни «Продовжити».')
  }
  res=saved
 }
 draft=!!d.ride.draft||(!online&&!photo&&points.length<2);if(timed&&!draft){timed=false;points.forEach(p=>p[2]=null);travel().line.forEach(p=>p[2]=null);history=[]};rev=res.rev;routeLink(id);$('title').value=d.title;dirty=false;if(!online)return say('✓ Розмітку збережено на пристрої.');if(draft)return say('✓ Оригінал збережено. Тепер можна додати маршрут.');if(photo)return say('✓ Фото збережено.');if(simple)return say('✓ Збережено. Зупини відео й торкнися місця на лінії.');say('✓ Збережено в «Маршрути» · '+points.length+' точок'+(video?' · відео · міток '+marks.length+' · 📷 '+shots.length+' · записів камери '+keys.length:''))
})
$('title').oninput=change
function reset(d){
 original=d?.original||null
 cachedPath=null
 pointSelected=false
 id=d?.id||crypto.randomUUID();rev=d?.rev||0;points=d?JSON.parse(d.points):[];file=null;video=d?.video||null;duration=d?.duration||0;history=[];pointSelected=false;chosen=-1;dirty=false
 const data=d?.ride?JSON.parse(d.ride):null
 timed=false;pendingView=null;syncOnly=points.length>=2
 year=data?.year??null;village=d?!!data?.village:$('worldChoice').value==='village';draft=!!data?.draft||(!online&&!photo&&points.length<2)
 observations=data?.views??(data?.shots||[]).map(([time,...pose])=>({id:'t'+time,time,pose,house:data.houses?.find(h=>h[0]===time)?.[1]||null}))
 photo=data?.kind==='photo'
 const fractions=pathInfo(points).fractions
 marks=data?.marks??points.flatMap((p,i)=>p[2]!=null&&video?[[p[2],fractions[i]]]:[])
 if(data?.via&&!photo){
  const line=points,ids=data.via.map(v=>v[0])
  points=data.via.map(([,x,z])=>[x,z,null])
  const prior=geometry(points,line,ids,data.gaps||[])
  marks=marks.map(([t,s])=>[t,prior.back(s)])
  const clean=trimBranches(line,ids,data.gaps||[])
  cachedPath={...geometry(points,clean.line,clean.ids,clean.gaps),fixed:!clean.gaps.length,source:points,count:points.length,size:0}
 }
 houses=data?.houses??[];$('houseNumber').value=houses.find(h=>h[0]===+(params.get('at')||0))?.[1]||''
 shots=data?.shots??[];keys=data?.keys??[];listTimes();listShots();points.forEach(p=>p[2]=null);switchTab('edit')
 $('title').value=d?.title||'';$('seek').value=0
 routeLink(d?.id);source(mediaURL());show(false);if(photo)guide();requestAnimationFrame(fit)
}
const proceed=()=>!dirty||confirm('Покинути незбережені зміни?')
$('new').onclick=()=>{if(proceed())reset()}
$('open').onclick=()=>run(async()=>{
 const list=await api('list'),area=$('records');area.replaceChildren()
 if(!list.length)area.textContent='Поки немає збережених поїздок.'
 for(const d of list){
  const b=document.createElement('button'),s=document.createElement('span')
  b.textContent=d.title;s.textContent=new Date(d.updated).toLocaleString('uk-UA');b.append(s)
  b.onclick=()=>{if(proceed()){$('archive').close();run(async()=>{const v=await api('load?id='+d.id);if(!v)throw Error('Маршрут не знайдено');reset(v);guide();if(!online&&original)retryUI(true,true)})}}
  area.append(b)
 }
 $('archive').showModal()
})
$('export').onclick=()=>{
 if(!photo&&points.length<(rev?1:2)&&!file&&!video)return say('Спершу намалюй маршрут.',true)
 const d=record(),route=travel().route
 const ts=route.fractions.map(s=>{
  let l=0,r=duration
  for(let i=0;i<32;i++){const m=(l+r)/2;if(progress(d.ride.marks,m,duration)<s)l=m;else r=m}
  return +r.toFixed(3)
 })
 const data={...d,...(file?{original:{name:file.name,size:file.size}}:original?{original}:{}),format:'shots: seconds, east m, north m, absolute yaw clockwise from north rad, pitch up rad, eye 1.35m; marks: seconds, distance fraction; keys: seconds, yaw relative to car (right positive), pitch (up positive), radians',coordinates:'metres east, north from 24.164 E, 49.472 N; optional manual seconds',track:d.points.map(([x,z,t],i)=>({lon:24.164+x/74100,lat:49.472+z/111180,seconds:photo?0:duration?ts[i]:null,manual:d.ride.marks.some(m=>m[1]===route.fractions[i])}))}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download=d.title+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}}
w=map.parentElement.clientWidth;h=map.parentElement.clientHeight;layout();fit();redraw()
function goHome(e){
 e?.preventDefault()
 if(busy||!proceed())return
 home=simple=true;params.delete('at');params.delete('route');params.delete('view')
 reset();layout();if(!online||connected())listTours()
}
$('library').onclick=$('tourBack').onclick=goHome
async function trashTour(tour){
 if(busy||!confirm('Перемістити «'+tour.title+'» з усіма ракурсами й коментарями в кошик? Оригінал залишиться у сховищі.'))return false
 await api('trash?id='+tour.id,{kind:'tour',rev:tour.rev,restore:false})
 if(tour.id===id){dirty=false;goHome()}
 else if(home)await listTours()
 return true
}
async function trashList(){
 const status=$('trashStatus'),root=$('trashList')
 status.textContent='Завантажую…';root.replaceChildren()
 try{
  const items=await api('trash')
  status.textContent=items.length?'Відновлення туру поверне його ракурси та коментарі.':'Кошик порожній.'
  for(const item of items){
   const box=document.createElement('article'),restore=document.createElement('button')
   const name=item.kind==='tour'?'Тур':item.kind==='note'?'Коментар · '+item.body.slice(0,80):'Ракурс '+clock(item.time)+(item.house?' · №'+item.house:'')
   box.textContent=item.title+' · '+name
   restore.textContent='Відновити'
   restore.onclick=async()=>{
    restore.disabled=true
    try{
     await api('trash?id='+item.id,{kind:item.kind,key:item.key,rev:item.rev,restore:true})
     await Promise.all([trashList(),listTours()])
    }catch(e){status.textContent=e.message;restore.disabled=false}
   }
   box.append(restore);root.append(box)
  }
 }catch(e){status.textContent=e.message}
}
$('trashOpen').onclick=()=>{$('trashDialog').showModal();return trashList()}
$('closeTrash').onclick=()=>$('trashDialog').close()
async function listTours(){
 $('retryList').hidden=true
 $('tourStatus').textContent='Завантажую тури…'
 try{
  const tours=await api('list')
  if(!home)return
  $('tourList').replaceChildren()
  for(const tour of tours){
   const a=document.createElement('a'),box=document.createElement('div'),title=document.createElement('strong'),info=document.createElement('span')
   a.href=(online?'./?cloud=1&route=':'./?route=')+encodeURIComponent(tour.id)
   title.textContent=tour.title
   const date=new Date(tour.updated).toLocaleDateString('uk-UA',{day:'numeric',month:'short',year:'numeric'})
   const kind=tour.kind==='photo'?'Фото':tour.kind==='video'?'Відео'+(tour.duration?' · '+clock(tour.duration).split('.')[0]:''):'Маршрут без відео'
   info.textContent=kind+' · '+date
   box.append(title,info);a.append(box);$('tourList').append(a)
   const remove=document.createElement('button')
   remove.className='removeItem';remove.textContent='Видалити'
   remove.onclick=async()=>{
    remove.disabled=true
    try{await trashTour(tour)}catch(e){$('tourStatus').textContent=e.message}
    finally{remove.disabled=false}
   }
   $('tourList').append(remove)
  }
  $('tourStatus').textContent=tours.length?'':'Натисни «＋», щоб додати перший тур з фото або відео.'
 }catch(e){$('tourStatus').textContent=e.message;$('retryList').hidden=false}
}
$('retryList').onclick=listTours
const connect=mountEditor(api,()=>{
 $('editorHelp').hidden=true
 if(!file&&video?.startsWith('drive:'))source(mediaURL())
})
function jump(t,v){
 film.pause();stopRec()
 if(!photo)film.currentTime=t
 switchTab(v?'car':'edit')
 pendingView=v
 if(v){manual=[...v.pose];$('houseNumber').value=v.house||''}
 redraw()
}
mountArchive({openLinked,api,connect,jump,trashTour,updateViews:(f,r)=>{
 if(id!==f.id)return
 rev=r.rev;observations=r.views;shots=r.shots;houses=r.houses
 $('houseNumber').value='';resetView();listShots();redraw()
},pause:()=>{film.pause();stopRec();stopWalk()},current:()=>({id,rev,time:time(),dirty}),saveYear:f=>{
 if(f.id===id&&f.rev===rev+1){year=f.year;rev=f.rev}
},save:()=>$('save').onclick()})
if(home)$('tourStatus').textContent=''
if(!simple)say('Торкнися карти, щоб додати точку. Перетягуй карту одним пальцем, масштабуй двома.')
$('detach').onclick=()=>{
 if(busy||!confirm('Залишити тільки шлях без відео й часових міток?'))return
 if(video){id=crypto.randomUUID();rev=0;original=null};observations=[];year=null;draft=false;resetRide();source('');video=null;file=null;duration=0;history=[];points.forEach(p=>p[2]=null);change()
}

function routeLink(value){
 if(!window.location)return
 const url=new URL(window.location.href)
 if(url.hash==='#newTour'||url.hash==='#tourHome')url.hash=''
 if(url.searchParams.get('route')!==value){url.searchParams.delete('at');url.searchParams.delete('view')}
 if(!simple||value)url.searchParams.delete('photo')
 if(simple)url.searchParams.delete('editor')
 if(!simple)url.searchParams.set('editor','full')
 if(value)url.searchParams.set('route',value)
 else url.searchParams.delete('route')
 try{window.history.replaceState(null,'',url)}catch{}
}
if(photoEntry&&simple){layout();say('Вибери фото. Потім познач на карті місце зйомки.')}
const linked=new URLSearchParams(window.location?.search).get('route')
async function openLinked(linked,at,viewId){
 if(!linked||!(/^[a-f0-9-]{36}$/.test(linked)))return
 return run(async()=>{
 say('Відкриваю маршрут…')
 const d=await api('load?id='+linked)
 if(!d){if(!online)throw Error('Немає в цьому браузері. Перевір хмару або старі тури.');throw Error('Маршрут не знайдено.')}
 if(at!==undefined){
  const url=new URL('./',location.href);if(online)url.searchParams.set('cloud','1')
  url.searchParams.set('route',linked)
  if(at!=null)url.searchParams.set('at',at)
  if(viewId)url.searchParams.set('view',viewId)
  for(const k of ['at','view']){params.delete(k);if(url.searchParams.has(k))params.set(k,url.searchParams.get(k))}
  window.history.replaceState(null,'',url)
 }
 home=false;params.set('route',linked);reset(d)
 const view=observations.find(v=>v.id===params.get('view'))
 if(view)requestAnimationFrame(()=>{if(id===d.id)jump(view.time,view)})
 if(!online&&d.original&&!file){
  retryUI(true,true);$('resumeUpload').textContent='Вибрати оригінал'
  say('Вибери '+d.original.name+' для перегляду. Розмітку завантажено.')
  return
 }
 if(simple)return guide()
 say(d.title+' · '+points.length+' точок. '+(video?'Відео збережено.':'Вибери «＋ Відео», потім натисни «Зберегти».'))
})

}
$('tourList').addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();openLinked(new URL(a.href).searchParams.get('route'))
})
window.addEventListener('nr-connected',()=>{
 $('importLabel').hidden=false
 if(home)listTours()
 else if(!rev&&!file&&linked&&!dirty)openLinked(linked)
 else if(video&&!file)source(mediaURL())
})
if(online){
 $("cabinet").hidden=false
 $('switchStore').textContent='На пристрої';$('switchStore').href='./?device=1'
 $('linkTours').hidden=false
 $('linkNote').textContent='Оригінал і tour.json зберігаються разом на Google Диску.'
 $('linkTours').onclick=connect
 $('newLink').addEventListener('click',e=>{if(!connected()){e.preventDefault();e.stopImmediatePropagation();connect()}},true)
 if(linked)connect()
}else if(linked)openLinked(linked)
else if(home)listTours()
