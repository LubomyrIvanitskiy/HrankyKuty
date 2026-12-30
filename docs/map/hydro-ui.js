;(()=>{
const host=document.createElement('div')
host.id='hydroLab'
document.body.append(host)
const openOnLoad=new URLSearchParams(location.search).get('water')==='1'
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
:host{font:14px/1.35 system-ui,sans-serif;color:#113838;--ink:#103f40;--a:#9ff5d7}
*{box-sizing:border-box} [hidden]{display:none!important}
button,select{font:inherit;color:inherit;cursor:pointer;background:#e5efeb;border:0;border-radius:11px;padding:10px 11px;min-height:39px;font-weight:600}
button:hover,button[aria-pressed=true],button.primary{background:var(--ink);color:white}
button:focus-visible,select:focus-visible{outline:3px solid #dd8b38}
#launch,#auger{position:fixed;top:calc(66px + env(safe-area-inset-top));right:12px;z-index:150;background:#10343ef2;border:1px solid #ffffff60;color:var(--a);border-radius:30px;display:flex;align-items:center;gap:6px;padding:8px 14px;box-shadow:0 3px 10px #10293630}
#auger{top:calc(112px + env(safe-area-inset-top));background:#daf9ff;color:#153c47}
#panel{position:fixed;z-index:5000;right:14px;top:14px;width:min(395px,calc(100vw - 28px));max-height:calc(100dvh - 28px);background:#fbfcf7;border-radius:21px;box-shadow:0 10px 50px #061d2f55;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
header,.line,.buttons{display:flex;gap:6px;align-items:center}header,.line{justify-content:space-between}
header{position:sticky;top:0;z-index:2;background:var(--ink);color:white;padding:10px 14px}header strong{font-size:17px}header button,header select{background:#ffffff1c;color:white}option{color:#153735}
main{padding:12px 14px 17px}canvas{display:block;width:100%;aspect-ratio:1;border-radius:13px;cursor:crosshair;touch-action:none}
.buttons{flex-wrap:wrap;margin:8px 0}.buttons>*{flex:auto}
#hint{font-size:13px;min-height:34px;margin:6px 0}
#stats{display:flex;justify-content:space-between;font-size:12px;color:#476565;margin:10px 0}b{display:block;font-size:17px;color:var(--ink);font-variant-numeric:tabular-nums}
label{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:10px 0}input{min-width:0;accent-color:#127561}input[type=range]{flex:1}output{font-weight:650;min-width:55px;text-align:right}summary{font-weight:650;cursor:pointer;padding:9px 0}details{border-top:1px solid #d8e2dc;margin-top:9px}small{display:block;color:#496364;font-size:12px}#read{background:#e6f3f1;border-radius:9px;padding:7px 10px;margin-top:6px}
#mapbox{position:relative}#legend{position:absolute;bottom:8px;left:8px;background:#102e37dc;color:white;padding:5px 8px;border-radius:7px;font-size:11px;pointer-events:none}
#roster{font-size:13px}#roster div{margin:4px 0}#roster button{padding:6px;min-height:34px}
@media(max-width:570px){#panel{top:env(safe-area-inset-top);right:0;width:100%;max-height:calc(100dvh - env(safe-area-inset-top));border-radius:0 0 20px 20px}canvas{width:min(100%,39dvh);margin:auto}main{padding:9px 12px 34px}button,select{font-size:13px;padding:8px}#mapbox{width:min(100%,39dvh);margin:auto}}
</style>
<button id="launch"><svg width="19" height="22" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2Q2 12 2 15a8 8 0 0 0 16 0Q18 12 10 2Z"/><path d="M6 15q0 4 4 4"/></svg>Вода</button>
<button id="auger" hidden>Льодобур</button>
<section id="panel" hidden aria-label="Вода й лід">
<header><strong>Вода й лід</strong><select id="era" aria-label="Рік"></select><button id="close">До 3D ↗</button></header>
<main>
<div class="line"><select id="site" aria-label="Місце"><option>Стависько</option><option>Мочило</option><option>Великий став</option><option>Барвінок</option><option>Моя точка</option></select><button id="here">Під камерою</button></div>
<div class="buttons"><button id="storm">Злива</button><button id="winter">Мороз</button><button id="hot">Спека</button><button id="thaw">Відлига</button><button id="high">Паводок +2 м</button></div>
<div id="mapbox"><canvas width="483" height="483" aria-label="Схема глибини, північ угорі"></canvas><span id="legend">0 м ░▒▓ 3+ м · 322 × 322 м</span></div>
<div id="stats"></div>
<div class="buttons"><button id="play" class="primary">▶ Пуск</button><button id="step">+ 1 год</button><button id="ice">+ 6 год</button><button id="reset">Спочатку</button></div>
<div id="read"></div>
<label>Температура <input type="range" id="temp" min="-30" max="42"><output id="degrees"></output></label>
<label><select id="weather" aria-label="Опади"><option value="0">Ясно</option><option value="1">Хмарно</option><option value="2">Туман</option><option value="3">Дощ</option><option value="4">Сніг</option></select><input aria-label="Сила опадів" type="range" id="rate" min="0" max="120" step="5"><output id="mm"></output></label>
<div class="buttons" id="tools"></div>
<label id="amount">Розмір<input type="range" id="value"><output id="num"></output></label>
<div id="hint" role="status"></div>
<div class="buttons"><button id="stand" class="primary" hidden>Стати на лід</button><button id="focus">Показати в 3D</button><button id="undo">Скасувати дію</button></div>
<details><summary>Об’єкти та роки</summary><div id="roster"></div><small>Створені об’єкти діють від обраного року до вилучення. Зміни зберігаються в цьому браузері.</small></details>
<details><summary>Як працює модель</summary><small>Осередок 2 × 2 м. Вода рухається за перепадом рівнів, за краєм ділянки витікає. Колір показує глибину. Коло з точкою — місце виміру. Схема умовна, для гри. Це не прогноз підтоплення.<br><br>Пуск прискорює час. Мороз накопичує лід, тепло розтоплює сніг і посилює випаровування. На льоду доступний льодобур. Під водою пливи в бік ополонки, підніми погляд, щоб виринути, і натисни стрибок, щоб вилізти на лід.<br><br>Глибини зберігаються до закриття вкладки. «Паводок» додає воду до рівня на 2 м вище точки виміру. Погодні умови й ополонки прив’язані до року. «Спочатку» скидає воду та лід поточної ділянки, споруди лишаються.</small></details>
<small id="notice"></small>
</main></section>`
const $=id=>root.getElementById(id),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d')
const sites=[[337,-240],[259,364],[-136,-526],[-777,1585]]
const tools={probe:'Глибина',spring:'Джерело',cut:'Яр',dam:'Гребля',mill:'Млин',hole:'Ополонка'}
const key='hk.catchment.3'+(new URLSearchParams(location.search).has('plan')?'.plan':'')
let saved
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
let db=saved||{objects:[],years:{},site:0},api=null,year=0,grid=null,build=0,sim=0,playing=false,monitor='',time=0,tool='probe',first=null,target=null,cfg,undo=[],last=0,live=false
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{$('notice').textContent='Зміни діють до закриття сторінки.'}}
const active=()=>db.objects.filter(o=>o.from<=year&&year<o.to)
const current=()=>db.at||sites[db.site]||sites[0]
const settings=()=>{cfg=db.years[year]??={temp:17,rate:30,weather:0,season:1,records:{}};return cfg}
function cacheDepth(g,reset=false){
 const name=key+':'+year+':'+g.x+':'+g.z
 try{
  if(reset){sessionStorage.removeItem(name);return}
  const bytes=new Uint8Array(g.depth.buffer)
  let str=''
  for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192))
  sessionStorage.setItem(name,btoa(str))
 }catch{}
}
function record(){
 if(!grid)return
 cacheDepth(grid)
 cfg.records[grid.x+','+grid.z]={ice:grid.ice,elapsed:grid.elapsed,holes:grid.holes}
 save()
}
function reset(fresh=false){
 if(!api)return
 const id=++build,g=new Catchment(...current())
 grid=null;first=null;target=current();sim=0;playing=false;api.invalidate()
 $('play').textContent='▶ Пуск';$('read').textContent='Обчислюю рельєф…'
 let i=0
 function part(){
  if(id!==build)return
  const start=performance.now()
  do{const j=Math.min(g.depth.length,i+322);g.sample(api.ground,api.water,i,j);i=j}while(i<g.depth.length&&performance.now()-start<7)
  if(i<g.depth.length){requestAnimationFrame(part);return}
  const stored=cfg.records[g.x+','+g.z]
  if(!fresh&&stored){
   Object.assign(g,stored)
   try{
    const raw=atob(sessionStorage.getItem(key+':'+year+':'+g.x+':'+g.z)||'')
    if(raw.length===g.depth.byteLength)new Uint8Array(g.depth.buffer).set(Uint8Array.from(raw,c=>c.charCodeAt(0)))
   }catch{}
  }else cacheDepth(g,true)
  grid=g;g.rebuild(active());api.connect(g);refresh();record()
 }
 requestAnimationFrame(part)
}
function setYear(y){
 if(cfg)record()
 year=y||2026;settings();$('era').value=year
 api.sky(cfg);controls();reset()
}
function controls(){
 $('temp').value=cfg.temp;$('degrees').value=cfg.temp+' °C'
 $('rate').value=cfg.rate;$('mm').value=cfg.rate+' мм/год'
 $('weather').value=cfg.weather;$('site').selectedIndex=db.site
 $('rate').disabled=cfg.weather<3
}
function preset(temp,rate,weather,season,minutes){
 Object.assign(cfg,{temp,rate,weather,season})
 controls();api.sky(cfg);save();sim+=minutes
}
function step(){
 if(!grid)return
 const a=performance.now()
 for(let i=0;i<12&&sim>0;i++){
  grid.step(cfg.temp,cfg.rate,cfg.weather);sim--
  if(performance.now()-a>9)break
 }
}
function changeTool(id){
 tool=id;first=null
 for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.id===id)
 const spec={dam:[1,18,4],cut:[1,12,3],spring:[10,5000,300]}[id]
 $('amount').hidden=!spec
 if(spec){const [min,max,value]=spec;Object.assign($('value'),{min,max,value,step:id==='spring'?10:1});$('value').oninput()}
 $('hint').textContent=id==='cut'||id==='dam'?'Торкнись початку, потім кінця лінії на схемі.':id==='probe'?'Торкнись схеми, щоб виміряти глибину.':id==='hole'?'Вибери місце на льоду.':id==='mill'?'Постав колесо в потоці. Швидкість залежить від течії.':'Торкнись схеми, щоб додати джерело.'
}
$('value').oninput=()=>{$('num').value=$('value').value+(tool==='spring'?' л/с':' м')}
for(const [id,name] of Object.entries(tools)){
 const b=document.createElement('button');b.textContent=name;b.dataset.id=id;b.onclick=()=>changeTool(id);$('tools').append(b)
}
changeTool('probe')
function remember(){undo.push(JSON.stringify(db.objects));if(undo.length>25)undo.shift()}
function edit(){
 save();api.terrain(active());grid?.rebuild(active());if(grid)api.connect(grid);refresh()
}
function hole(x,z){
 if(!grid||!grid.frozen(x,z)||grid.level(x,z)==null){$('hint').textContent='Тут немає суцільного льоду.';return}
 grid.holes.push({x,z,until:grid.elapsed+Math.round(1800/Math.max(1,-cfg.temp))})
 $('hint').textContent='Ополонку зроблено. На морозі вона знову замерзне.'
 record();refresh()
}
canvas.onclick=e=>{
 if(!grid)return
 const r=canvas.getBoundingClientRect(),x=Math.round(grid.x+322*(e.clientX-r.left)/r.width-1),z=Math.round(grid.z+321-322*(e.clientY-r.top)/r.height)
 target=[x,z]
 if(tool==='hole')hole(x,z)
 else if(tool!=='probe'){
  if(tool==='cut'||tool==='dam'){
   if(!first){first=target;$('hint').textContent='Тепер торкнись кінця лінії.';paint();return}
   if(Math.hypot(first[0]-x,first[1]-z)<3)return
  }
  remember();db.objects.push({kind:tool,x:first?.[0]??x,z:first?.[1]??z,u:x,v:z,value:+$('value').value,from:year,to:9999})
  first=null;edit();$('hint').textContent=tools[tool]+' · додано. Натисни «Пуск», щоб побачити зміни.'
 }
 paint()
}
function roster(){
 $('roster').replaceChildren()
 for(const o of db.objects){
  const el=document.createElement('div');el.className='line'
  el.textContent=tools[o.kind]+' · '+o.from+'–'+(o.to===9999?'…':o.to-1)
  if(o.from<=year&&year<o.to){
   const b=document.createElement('button');b.textContent='Зняти з '+year
   b.onclick=()=>{remember();if(o.from===year)db.objects.splice(db.objects.indexOf(o),1);else o.to=year;edit()};el.append(b)
  }
  $('roster').append(el)
 }
 if(!db.objects.length)$('roster').textContent='Додай об’єкт на схемі.'
 if(grid)for(const h of grid.holes){const el=document.createElement('div');el.textContent='Ополонка · ще '+(h.until-grid.elapsed)+' хв';$('roster').append(el)}
}
function refresh(){api.invalidate();if(!$('panel').hidden){paint();roster()}}
function paint(){
 const g=grid;if(!g)return
 const {n,depth:d,bed:b}=g,px=x=>1.5+(x-g.x)*1.5,py=z=>481.5-(z-g.z)*1.5
 const low=Math.min(...b),range=Math.max(5,Math.max(...b)-low),frozen=g.ice>=.08
 const image=ctx.createImageData(483,483),data=image.data
 for(let i=0;i<d.length;i++){
  const h=d[i],w=Math.min(1,h/3),v=(b[i]-low)/range,sh=Math.max(-42,Math.min(42,((b[i-1]??b[i])-(b[i+1]??b[i])+(b[i+n]??b[i])-(b[i-n]??b[i]))*12))
  const c=h>.022?(frozen?[182+w*42,225,241]:[45-32*w,183-106*w,183-63*w]):[140+v*96+sh,168+v*51+sh,124+v*62+sh]
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   const p=((480-3*Math.floor(i/n)+j)*483+3*(i%n)+k)*4
   data[p]=c[0];data[p+1]=c[1];data[p+2]=c[2];data[p+3]=255
  }
 }
 ctx.putImageData(image,0,0)
 ctx.lineCap='round'
 const line=(x,z,u,v,col,width)=>{ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(px(x),py(z));ctx.lineTo(px(u),py(v));ctx.stroke()}
 api.plan?.(ctx,px,py,g)
 for(const o of active()){
  if(o.kind==='cut'||o.kind==='dam'){
   line(o.x,o.z,o.u,o.v,'#443427',7);line(o.x,o.z,o.u,o.v,o.kind==='dam'?'#ffbb67':'#87e3ea',3)
  }else{
   ctx.fillStyle=o.kind==='mill'?'#fb994d':'#33ecfe';ctx.strokeStyle='#123640';ctx.lineWidth=3
   ctx.beginPath();ctx.arc(px(o.x),py(o.z),8,0,7);ctx.fill();ctx.stroke()
   if(o.kind==='mill')for(let j=0;j<4;j++){
    const t=j*Math.PI/4+(g.speed[g.index(o.x,o.z)]>.0001?g.elapsed*.23:0),a=Math.cos(t)*5,c=Math.sin(t)*5
    line(o.x-a,o.z-c,o.x+a,o.z+c,'#624331',2)
   }
  }
 }
 for(const h of g.holes)line(h.x,h.z,h.x+.1,h.z,'#132d46',9)
 const [x,z]=target,i=g.index(x,z)
 $('stand').hidden=!api.stand||!frozen||!g.frozen(x,z)||g.level(x,z)==null
 ctx.strokeStyle='white';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px(x),py(z),10,0,7);ctx.stroke()
 line(x,z,x+.1,z,'#102e36',6)
 ctx.fillStyle='#163c39';ctx.font='bold 16px system-ui';ctx.fillText('↑ Пн',425,27)
 const a=g.stats()
 $('stats').innerHTML='<span>Вода<b>'+(a.area/10000).toFixed(2)+' га</b></span><span>Об’єм<b>'+Math.round(a.volume).toLocaleString('uk')+' м³</b></span><span>Лід<b>'+Math.round(g.ice*100)+' см</b></span><span>Час<b>'+Math.floor(g.elapsed/60)+':'+String(g.elapsed%60).padStart(2,'0')+'</b></span>'
 $('read').textContent=(i<0?'За межами':('Глибина '+d[i].toFixed(2)+' м · дно '+b[i].toFixed(1)+' м'))+(sim?' · ще '+sim+' хв':'')
}
function relocate(i,at){
 record();db.site=i;db.at=at;save();controls();reset()
}
$('launch').onclick=()=>{
 if(!document.getElementById('climate').hidden)document.getElementById('closeSky').click()
 $('panel').hidden=false
 $('panel').scrollTop=0
 if(api)refresh()
 else $('read').textContent='Завантажую карту…'
}
document.getElementById('waterOpen').onclick=()=>$('launch').click()
$('close').onclick=()=>{$('panel').hidden=true}
$('stand').onclick=()=>{
 if(!grid||!target||!api.stand(...target)){$('hint').textContent='Потрібна вільна точка на льоду.';return}
 $('panel').hidden=true
}
$('focus').onclick=()=>{if(target){api.go(...target);$('panel').hidden=true}}
$('auger').onclick=()=>{
 const p=api.here()
 if(!api.walking())return
 if(grid.index(...p)<0){
  const old=grid.ice
  relocate(4,p.map(Math.round))
  const token=build
  const drill=()=>{if(token!==build)return;if(!grid){requestAnimationFrame(drill);return}
   grid.ice=old;hole(...p);api.dive()}
  requestAnimationFrame(drill)
 }else{hole(...p);api.dive()}
}
$('here').onclick=()=>relocate(4,api.here().map(Math.round))
$('site').onchange=e=>relocate(e.target.selectedIndex,e.target.selectedIndex===4?api.here().map(Math.round):null)
$('era').onchange=e=>{api.era(+e.target.value);setYear(+e.target.value)}
$('undo').onclick=()=>{if(undo.length){db.objects=JSON.parse(undo.pop());edit()}else $('hint').textContent='Немає дій для скасування.'}
$('play').onclick=()=>{playing=!playing;if(!playing)sim=0;$('play').textContent=playing?'Ⅱ Пауза':'▶ Пуск'}
$('reset').onclick=()=>reset(true)
$('step').onclick=()=>sim+=60
$('ice').onclick=()=>sim+=360
$('high').onclick=()=>{
 if(!grid)return
 const i=grid.index(...target)
 if(i<0)return
 const level=grid.bed[i]+grid.depth[i]+2,seen=new Set([i]),todo=[i]
 while(todo.length){
  const k=todo.pop()
  const gain=Math.max(0,level-grid.bed[k]-grid.depth[k]);grid.depth[k]+=gain;grid.input+=gain*grid.s**2
  for(const j of [k-1,k+1,k-grid.n,k+grid.n]){
   if(j<0||j>=grid.depth.length||seen.has(j)||grid.bed[j]>=level||Math.abs(j%grid.n-k%grid.n)>1)continue
   seen.add(j);todo.push(j)
  }
 }
 cacheDepth(grid);api.connect(grid);record();refresh()
 $('hint').textContent='Умовний паводок у зв’язаній низині. Натисни «Пуск», щоб вода почала стікати.'
}
$('storm').onclick=()=>preset(11,110,3,2,60)
$('winter').onclick=()=>preset(-18,20,4,3,90)
$('hot').onclick=()=>preset(37,0,0,1,360)
$('thaw').onclick=()=>preset(9,25,3,0,180)
for(const id of ['temp','weather','rate']){
 $(id).oninput=()=>{cfg[id]=+$(id).value;controls()}
 $(id).onchange=()=>{api.sky(cfg);save()}
}
function tick(now){
 if(!api||document.hidden)return
 const y=api.year()||2026
 if(y!==year){api.terrain(db.objects.filter(o=>o.from<=y&&y<o.to));setYear(y)}
 if(monitor!==api.key()){monitor=api.key();record();reset()}
 if(grid&&now-time>200){
  time=now
  const p=api.walking()?api.here():null
  $('auger').hidden=!p||!grid.frozen(...p)
  if(playing&&sim<4)sim+=4
 }
 if(grid&&sim>0){
  step()
  if(!sim||now-last>200){last=now;api.flow(grid);refresh();if(!sim)record()}
 }
}
function mount(a){
 api=a;live=!!api.go
 $('era').replaceChildren()
 for(const y of api.years)$('era').add(new Option(y===2026?'Зараз':y,y))
 $('focus').hidden=$('here').hidden=$('close').hidden=!live
 $('notice').textContent=live?'Дослідна версія · дані лише на цьому пристрої':'Режим схеми · 3D потребує WebGL. Висоти взято з карти села. Тунелі й будинки доступні у 3D.'
 if(!live){$('panel').hidden=false;$('panel').style.cssText='position:relative;inset:auto;margin:auto;max-height:none;width:min(100%,510px)';host.style.cssText='display:block;position:fixed;inset:0;overflow:auto;z-index:99999;background:#e2ede7;padding:12px';$('launch').hidden=true}
 year=api.year()||2026;api.terrain(active());monitor=api.key();setYear(year)
 if(live&&openOnLoad)$('launch').click()
}
globalThis.WaterLab={mount,tick,get grid(){return grid},get rate(){return cfg?.rate??30},
 weather(c){if(!cfg)return;if(c.season!==cfg.season)cfg.temp=[11,24,9,-12][c.season];cfg.weather=c.weather;cfg.season=c.season;controls();save()},
 get active(){return live},open:()=>$('launch').click()}
async function fallback(){
 if(live||api||fallback.busy)return
 fallback.busy=true
 const response=await fetch('terrain-heights.bin')
 const raw=new Uint8Array(await new Response(new Blob([(await response.arrayBuffer()).slice(364041,878019)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const n=1025*1345,h=new Uint16Array(n)
 for(let i=0;i<n;i++)h[i]=(i%1025?h[i-1]:0)+raw[i]+(raw[i+n]<<8)
 if(live)return
 const ground=(x,z)=>{const u=(x+2048)/4,v=(z+1776)/4,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+j*1025
 return ((1-b)*(h[k]*(1-a)+h[k+1]*a)+b*(h[k+1025]*(1-a)+h[k+1026]*a))/10+(globalThis.LocalRelief?.offset(x,z,true)||0)}
 let y=2026
 const noop=()=>{}
 const world=await (await fetch('history/world.json')).json()
 const rings=[]
 function collect(o){if(o?.type==='water'&&o.shape){rings.push(o);return}if(o&&typeof o==='object'&&!Array.isArray(o?.[0]))for(const v of Object.values(o))if(v&&typeof v==='object')collect(v)}
 collect(world)
 const lakes=rings.map(o=>({...o,level:o.shape.reduce((s,p)=>s+ground(...p),0)/o.shape.length}))
 function water(x,z){
  if(y===2026&&Math.hypot(x-259,z-364)<12)return 300.34
  for(const o of lakes)if(o.life.some(r=>y>=r.from&&y<(r.to??9999))&&VillageSoil.plot.inside(o.shape,x,z))return o.level
  return null
 }
 if(live)return
 mount({years:[1861,1939,1962,2026],year:()=>y,era:v=>y=v,sky:noop,terrain:noop,key:()=>0,ground,water,connect:noop,flow:noop,invalidate:noop,here:current,walking:()=>false})
 const run=now=>{if(!live){tick(now);requestAnimationFrame(run)}};run(0)
}
addEventListener('pagehide',record)
host.addEventListener('keydown',e=>e.stopPropagation())
const check=()=>{if(!live&&(document.body.classList.contains('failed')||new URLSearchParams(location.search).has('plan')))fallback().catch(console.error)}
new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']})
check()
})()
