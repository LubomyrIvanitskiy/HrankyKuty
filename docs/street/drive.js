// Marks where a filmed drive went, in any settlement. The video never leaves the device.
import {settle,grid,download} from '../map/novyi-rozdil/data.js?v=sv27'
import {roadSegments,autoRoute} from '../annotator/roads.js?v=zip1'
import {timeline,pose} from '../annotator/route.js'
import {openTourZip} from '../annotator/tour-zip.js?v=zip1'
import {makePlace,parseSpot,gpsRows,steady,fromGps,middleOf,putPoint,driveFile,readDrive,agentText} from './core.js?v=4'
const $=id=>document.getElementById(id),film=$('film'),map=$('map'),ctx=map.getContext('2d')
let file=null,place=null,zone=null,zones=[],points=[],notes=[],byGps=false,gps=[],lost=0,track=[],year=null,fromZip=false,waiting=null
let cx=0,cz=0,scale=1,rows=[],roads=[],past=[],way=null,loads=0,missing=[],raf=0
const show=id=>{for(const s of ['start','where','work'])$(s).hidden=s!==id},say=t=>{$('say').textContent=t}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const duration=()=>Number.isFinite(film.duration)?film.duration:0
const day=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')}
// ---- The video
for(const pick of [$('pick'),$('pickZip')])pick.onchange=async()=>{
 const f=pick.files[0];pick.value='';if(!f)return
 $('startSay').textContent='Відкриваю…'
 try{
  let json=null;file=f;fromZip=false
  if(/\.zip$/i.test(f.name)){({json,video:file}=await openTourZip(f,p=>{$('startSay').textContent='Перевіряю ZIP… '+p+'%'}));fromZip=true}
  await openFilm(file)
  $('startSay').textContent='';{const all=gpsRows(json);gps=steady(all);lost=all.length-gps.length};track=[];year=json?.ride?.year||null;$('shotOn').value=day(f.lastModified)
  if(waiting)return resume(waiting)
  // The camera knows the place: only its name is missing.
  if(gps.length>1){const m=middleOf(gps);return ask(m.lon,m.lat,Math.min(2.5,Math.max(1.5,Math.ceil((m.reach+.3)*2)/2)))}
  show('where');$('name').focus()
 }catch(e){file=null;$('startSay').textContent=e.message||'Не вдалося відкрити файл.'}
}
function openFilm(f){
 return new Promise((yes,no)=>{
  if(film.src)URL.revokeObjectURL(film.src)
  film.onloadedmetadata=()=>yes();film.onerror=()=>no(Error('Браузер не може відтворити це відео. Спробуй MP4.'));film.src=URL.createObjectURL(f)
 })
}
$('again').onchange=async()=>{
 const f=$('again').files[0];$('again').value='';if(!f)return
 try{waiting=readDrive(JSON.parse(await f.text()));$('startSay').textContent='Тепер вибери відео «'+String(waiting.video?.name||'').slice(0,80)+'».'}catch(e){$('startSay').textContent=e instanceof SyntaxError?'Це не файл розмітки.':e.message}
}
function resume(d){
 waiting=null;points=d.points.map(p=>p.slice());notes=d.notes.map(n=>({...n}));year=d.year||null;if(d.date)$('shotOn').value=d.date;byGps=!!d.byGps
 begin({id:d.place.id,name:d.place.name,frame:d.place.frame,half:d.place.half||1.5},!!d.place.onMap)
}
// ---- The settlement
const listed=fetch('../map/zones/zones.json').then(r=>r.json()).then(o=>{
 // The village and the town beside it have one zero, and boxes of their own.
 zones=o.zones.map(z=>({...z,frame:z.frame||{lon:24.164,lat:49.472,mx:74100,mz:111180},...z.frame?{}:{box:z.id==='hranky'?[-1900,-1600,1900,1600]:[-4900,-2100,-1050,2400],bounds:z.id==='hranky'?[-1050,-1600,1900,1600]:[-4900,-2100,-1050,2400]}}))
 for(const z of zones){const b=document.createElement('button');b.textContent=z.name;b.onclick=()=>open(z);$('known').append(b)}
}).catch(()=>{})
const offer=(text,go)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='text-align:left;justify-content:flex-start;padding:10px 16px';b.onclick=go;$('found').append(b)}
$('search').onsubmit=async e=>{
 e.preventDefault();const q=$('name').value.trim();if(!q)return
 const spot=parseSpot(q);if(spot)return ask(...spot)
 $('found').textContent='Шукаю…'
 try{
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=uk&countrycodes=ua&featureType=settlement&q='+encodeURIComponent(q),{referrerPolicy:'origin'})
  if(!r.ok)throw Error(r.status)
  const list=(await r.json()).filter(o=>Number.isFinite(+o.lon)&&Number.isFinite(+o.lat));$('found').replaceChildren()
  if(!list.length)$('found').textContent='Не знайшов. Спробуй іншу назву або встав координати.'
  for(const o of list)offer(String(o.display_name).replace(/, Україна$/,'').slice(0,140),()=>{const z=known(+o.lon,+o.lat);if(z)open(z);else begin(makePlace(String(o.name||q),+o.lon,+o.lat,1.5),false)})
 }catch{$('found').textContent='Пошук зараз не відповідає. Встав координати або посилання з Google Карт.'}
}
$('here').onclick=()=>{
 $('found').textContent='Визначаю місце…'
 if(!navigator.geolocation)return $('found').textContent='Телефон не дає місця.'
 navigator.geolocation.getCurrentPosition(p=>ask(p.coords.longitude,p.coords.latitude),()=>{$('found').textContent='Телефон не дав місця. Знайди село за назвою.'},{timeout:15000})
}
// The settlement of the map that holds this place.
const known=(lon,lat)=>zones.find(({frame:f,bounds:b})=>{const x=(lon-f.lon)*f.mx,z=(lat-f.lat)*f.mz;return x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]}),open=z=>begin({id:z.id,name:z.name,frame:z.frame,half:z.box?2:(z.bounds[2]-z.bounds[0])/2000},true)
// The place is known, its name is not.
async function ask(lon,lat,half=1.5){
 await listed;show('where');$('found').replaceChildren()
 const near=known(lon,lat)
 if(near)offer('Це '+near.name,()=>open(near))
 const l=document.createElement('label'),i=document.createElement('input'),b=document.createElement('button')
 l.textContent='Як називається це місце?';i.type='text';i.id='called';i.maxLength=40;l.append(i);b.className='main';b.textContent='Далі';b.id='calledGo'
 b.onclick=()=>{if(i.value.trim())begin(makePlace(i.value,lon,lat,half),false);else i.focus()}
 i.onkeydown=e=>{if(e.key==='Enter')b.onclick()}
 $('found').append(l,b);i.focus()
}
function begin(p,known){
 place=p;zone=known;settle(p.frame);rows=[];roads=[];way=null;past=[]
 if(!points.length&&gps.length>1){points=fromGps(gps,p.frame,duration());byGps=points.length>1;track=points}
 show('work');size();fit();load()
 say(byGps?(lost>gps.length*.1?'GPS стрибав, зайве я прибрав. ':'Маршрут уже є з GPS. ')+'Звір його з відео. Якщо місце не те, натисни «Розмітити руками».':points.length>1?'Розмітка відкрита. Можна продовжувати.':'Зупини відео на початку й торкнися карти там, де була камера.')
}
async function load(){
 const turn=++loads,R=place.half*1000+300,far=points.map(q=>Math.max(Math.abs(q[0]),Math.abs(q[1]))),half=Math.min(5000,Math.max(R,...far.map(v=>v+300))),box=zone&&zones.find(z=>z.id===place.id)?.box||[-half,-half,half,half]
 const queue=missing.length?missing:grid(box).sort((a,b)=>Math.hypot(a.box[0]-cx,a.box[1]-cz)-Math.hypot(b.box[0]-cx,b.box[1]-cz));missing=[]
 const work=async()=>{for(let c;c=queue.shift();)try{const got=await download(c,AbortSignal.timeout(20000));if(turn!==loads)return;add(got)}catch{missing.push(c)}}
 await Promise.all([work(),work(),work(),work()])
 if(turn===loads&&missing.length){say('Частина карти не завантажилася. Пробую ще раз…');setTimeout(()=>{if(turn===loads)load()},5000)}
}
function add(data){
 for(const r of data){
  const p=r[4];if(!p.length)continue
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),o={r,l:Math.min(...xs),u:Math.max(...xs),b:Math.min(...zs),t:Math.max(...zs)}
  ;(r[0]==='r'?roads:rows).push(o)
 }
 way=null;redraw()
}
// ---- The map
const xy=([x,z])=>[(x-cx)*scale+map.clientWidth/2,(cz-z)*scale+map.clientHeight/2],ground=(x,y)=>[cx+(x-map.clientWidth/2)/scale,cz-(y-map.clientHeight/2)/scale]
function size(){const k=Math.min(2,devicePixelRatio||1);map.width=map.clientWidth*k;map.height=map.clientHeight*k;ctx.setTransform(k,0,0,k,0,0);redraw()}
new ResizeObserver(()=>{if(!$('work').hidden)size()}).observe(map)
function fit(){
 const p=points.length>1?points:null,b=p?[0,1].flatMap(k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))]):zone&&place.id==='rozdil'?[-2600,-1400,-500,500]:place.id==='hranky'?[-700,700,-800,600]:[-400,400,-400,400]
 cx=(b[0]+b[1])/2;cz=(b[2]+b[3])/2;scale=Math.min(3,Math.min(map.clientWidth/(b[1]-b[0]+80),map.clientHeight/(b[3]-b[2]+80)));redraw()
}
const fill={lake:'#9ccbd8',park:'#cadbb2',grass:'#d6e3c2',forest:'#b4d0a3',wood:'#b4d0a3',garden:'#cfdec0',pitch:'#a3c99f',cemetery:'#c3cfb4',parking:'#dedace',p:'#dedace',b:'#c9bda8'},foot=new Set(['path','footway','steps','cycleway','pedestrian'])
function redraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
// Between the points the way follows the roads. A track from GPS is kept as it was measured.
function route(){
 if(way)return way
 if(points.length<2)return way={line:points,gaps:[]}
 if(byGps)return way={line:points,gaps:[]}
 const g=autoRoute(points,roadSegments(roads));return way={line:g.line,gaps:g.gaps}
}
function paint(){
 const w=map.clientWidth,h=map.clientHeight,[l,t]=ground(0,0),[r,b]=ground(w,h),seen=o=>o.l<r&&o.u>l&&o.b<t&&o.t>b,draw=p=>{ctx.beginPath();for(const q of p)ctx.lineTo(...xy(q))}
 ctx.fillStyle='#eceadc';ctx.fillRect(0,0,w,h);ctx.lineJoin=ctx.lineCap='round'
 for(const house of [false,true])for(const o of rows)if((o.r[0]==='b')===house&&seen(o)){
  if(o.r[0]==='w'){draw(o.r[4]);ctx.strokeStyle='#82bdcf';ctx.lineWidth=Math.max(1.4,3*scale);ctx.stroke();continue}
  if(!fill[o.r[0]])continue
  draw(o.r[4]);ctx.closePath();ctx.fillStyle=fill[o.r[0]];ctx.fill();if(house&&scale>.3){ctx.strokeStyle='#9d917c';ctx.lineWidth=.7;ctx.stroke()}
 }
 for(const edge of [true,false])for(const o of roads)if(seen(o)){
  const thin=foot.has(o.r[1]);if(thin&&(edge||scale<.5))continue
  const big=['motorway','trunk','primary','secondary','tertiary'].includes(o.r[1]),n=thin?1.3:Math.max(big?3:1.6,(big?9:5)*scale)
  draw(o.r[4]);ctx.strokeStyle=thin?'#b9a98c':edge?'#bfb6a3':big?'#ffe3a0':'#fff';ctx.lineWidth=n+(edge?1.8:0);ctx.stroke()
 }
 const g=route(),d=duration()
 if(!byGps&&track.length>1){draw(track);ctx.setLineDash([2,7]);ctx.strokeStyle='#5b6f8a';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([])}
 if(g.line.length>1){draw(g.line);ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#d2552d';ctx.lineWidth=4.5;ctx.stroke()}
 const dot=(p,n,c)=>{ctx.beginPath();ctx.arc(...xy(p),n,0,7);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 if(!byGps)for(const p of points)dot(p,6,'#d2552d')
 for(const n of notes)dot([n.x,n.z],8,'#e5a04a')
 if(points.length>1&&d){const at=now();ctx.save();ctx.translate(...xy(at));ctx.rotate(at[2]);ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,11);ctx.lineTo(0,6);ctx.lineTo(-10,11);ctx.closePath();ctx.fillStyle='#17634f';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()}
 $('undo').disabled=!past.length;$('byHand').hidden=!byGps;$('save').disabled=points.length<2
}
// Where the camera is in this second of the video: [x, z, azimuth].
function now(){const line=route().line.map(p=>p.slice()),{ts}=timeline(line,duration());return pose(line,ts,film.currentTime)}
let ticking=false
film.onplay=()=>{if(ticking)return;ticking=true;const tick=()=>{if(film.paused){ticking=false;return}redraw();requestAnimationFrame(tick)};tick()}
film.onseeked=film.onpause=redraw
// One finger moves the map, two stretch it, a tap is a point.
const fingers=new Map();let travelled=0,gap=0
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY]);if(fingers.size===1)travelled=0;else travelled=99;gap=0}
map.onpointermove=e=>{
 const was=fingers.get(e.pointerId);if(!was)return
 const is=[e.offsetX,e.offsetY];fingers.set(e.pointerId,is)
 if(fingers.size===1){travelled+=Math.hypot(is[0]-was[0],is[1]-was[1]);if(travelled>7){cx-=(is[0]-was[0])/scale;cz+=(is[1]-was[1])/scale;redraw()}return}
 const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d
}
map.onpointerup=e=>{const p=fingers.get(e.pointerId);fingers.delete(e.pointerId);gap=0;if(p&&!fingers.size&&travelled<=7)tap(ground(e.offsetX,e.offsetY))}
map.onpointercancel=e=>{fingers.delete(e.pointerId);gap=0}
function zoom(k,x=map.clientWidth/2,y=map.clientHeight/2){const [a,b]=ground(x,y);scale=Math.min(12,Math.max(.03,scale*k));const [c,d]=ground(x,y);cx+=a-c;cz+=b-d;redraw()}
map.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)},{passive:false})
$('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(1/1.5);$('fit').onclick=fit
const keep=()=>{past.push(structuredClone({points,notes,byGps}));if(past.length>60)past.shift()}
function tap([x,z]){
 if(byGps)return say('Це маршрут із GPS. Якщо місце не те, натисни «Розмітити руками».')
 if(!film.paused)film.pause()
 keep();const t=film.currentTime;points=putPoint(points,[x,z,t]);way=null;redraw()
 say(points.length<2?'Старт є, '+clock(t)+'. Перемотай до повороту, зупини й торкнися його на карті.':'Точок: '+points.length+'. Позначай повороти й зупинки: між ними дорога прокладеться сама.'+(route().gaps.length?' Десь немає дороги: там лінія пряма.':''))
}
$('undo').onclick=()=>{const o=past.pop();if(!o)return;({points,notes,byGps}=o);way=null;redraw();say('Повернув, як було.')}
// GPS was wrong: its line stays as a faint trace, and the person marks the way.
$('byHand').onclick=()=>{
 film.pause();keep();points=[];byGps=false;way=null;redraw()
 say('Зупини відео на початку й торкнися карти там, де була камера. «Назад» поверне GPS.')
}
$('note').onclick=()=>{
 if(points.length<2)return say('Спершу познач на карті хоча б початок і кінець.')
 film.pause();$('noteTitle').textContent='Що тут важливо? · '+clock(film.currentTime);$('noteText').value='';$('noteBox').showModal()
}
$('noteBox').onclose=()=>{
 const text=$('noteText').value.trim();if($('noteBox').returnValue!=='yes'||!text)return
 const [x,z]=now();keep();notes.push({t:film.currentTime,x,z,text});redraw();say('Нотатку додано. Усього: '+notes.length+'.')
}
// ---- For the agent
const made=()=>({...driveFile({place,zone,date:$('shotOn').value,video:{name:file.name,size:file.size},duration:duration(),year,points,line:route().line,notes,title:place.name+' · '+new Date().toLocaleDateString('uk-UA')}),...byGps?{byGps:true}:{}})
const give=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('save').onclick=()=>{$('shotOn').max=day(Date.now());$('getVideo').hidden=!fromZip;$('doneSay').textContent='';$('doneBox').showModal()}
$('getFile').onclick=()=>{give(new Blob([JSON.stringify(made())],{type:'application/json'}),place.id+'-rozmitka.json');past.length=0;$('doneSay').textContent='Збережено: '+place.id+'-rozmitka.json'}
$('getVideo').onclick=()=>give(file,file.name)
$('getText').onclick=async()=>{const t=agentText(place,file);try{await navigator.clipboard.writeText(t);$('doneSay').textContent='Завдання скопійовано.'}catch{$('doneSay').textContent=t}}
$('shutDone').onclick=()=>$('doneBox').close()
addEventListener('beforeunload',e=>{if(past.length){e.preventDefault();e.returnValue=true}})
