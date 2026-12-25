// Kitchen coordinates are relative to the 2172 × 724 panorama.
// Numbered destinations open a detail from the 3 × 3 illustration.
;(()=>{
const base=new URL('.',document.currentScript.src)
const names=['Холодильник','Верхня шухляда','Середня шухляда','Нижня шухляда','Духовка','Ліва шафка','Середня шафка','Права шафка','У баняку']
const scene=[
 [0,14,25,325,650],[1,380,430,570,70],[2,380,500,570,70],[3,380,570,570,80],
 [4,1020,440,301,190],[5,1420,440,234,192],[6,1654,440,236,192],[7,1890,440,235,192],
 ['32-1',852,320,84,84],['23-10',726,336,126,90],['23-11',486,238,152,138],
 ['23-5',1093,38,103,193],['hk-19',994,230,180,147],['23-4',1174,273,222,104],
 ['hk-201',1490,50,156,146],['23-7',1646,90,110,106],['23-2',1756,49,343,147],
 ['23-3',1493,214,358,99],['hk-361',1876,210,112,103],['hk-80',1988,244,114,167]
]
// Closeups are 418 × 418 each.
const interiors=[
 [['32-7',22,90,193,157],['32-8',225,35,160,212],['hk-74',22,251,200,141],['32-3',222,251,170,141]],
 [['23-6',30,10,173,350],['23-5',211,10,182,350]],
 [['hk-37',30,24,358,328]],
 [['23-15',20,26,194,328],['32-5',214,26,180,328]],
 [['hk-478',46,90,330,189],['hk-37',46,279,330,78]],
 [['hk-20',16,120,226,230],['hk-567',242,77,153,273]],
 [['hk-638',24,182,220,190],['hk-646',244,15,136,357]],
 [['hk-600',20,30,242,335],['23-8',267,216,123,149]],
 [['23-16',22,18,374,375]]
]
const words=new Map(family.find(t=>t.key==='kitchen').rows.map(r=>[r.id,r]))
const curtain=family.flatMap(t=>t.rows).find(r=>r.word==='фіранка')
if(curtain){
 words.set(curtain.id,curtain)
 scene.push([curtain.id,352,16,170,221],[curtain.id,831,16,158,300])
}
const ids=[...new Set([...scene,...interiors.flat()].map(a=>a[0]).filter(id=>words.has(id)))]
const found=new Set()
try{
 for(const id of JSON.parse(localStorage.getItem('alyvo.kitchen')||'[]'))if(ids.includes(id))found.add(id)
}catch{}
const label=id=>accent(words.get(id).word.split(',')[0]).toLowerCase()
const room=document.createElement('dialog')
room.id='room'
room.setAttribute('aria-label','Бабцина кухня')
room.innerHTML=`
 <div class="roomHead"><a href="#kitchen">← Словник</a><h2>Бабцина кухня</h2><button class="score" aria-label="Знайдені слова"></button></div>
 <div class="mission"><strong></strong><button class="hint">Підказка</button></div>
 <div class="land"><div class="pan" tabindex="0" aria-label="Гортайте кухню ліворуч і праворуч"><div class="scene"></div></div>
  <div class="zoom" hidden><div class="zoomCard"><div class="zoomHead"><b></b><button>Закрити ×</button></div><div class="inside"></div></div></div>
 </div>
 <div class="roam"><button aria-label="Ліворуч">←</button><div class="track"><i></i></div><button aria-label="Праворуч">→</button></div>
 <div class="feedback"><div role="status"></div><button hidden></button></div>
 <dialog class="collection"><div class="zoomHead"><h2>Знайдені слова</h2><button>Закрити ×</button></div><div class="list"></div><button class="restart">Почати спочатку</button></dialog>`
document.body.append(room)
const get=s=>room.querySelector(s)
const pan=get('.pan'),wall=get('.scene'),zoom=get('.zoom'),inside=get('.inside'),collection=get('.collection')
const message=get('[role=status]'),action=get('.feedback button')
let target,opened=null,opener
function say(text,title='',fn=null){
 message.textContent=text
 action.hidden=!fn
 action.textContent=title
 action.onclick=fn
}
function task(){
 try{localStorage.setItem('alyvo.kitchen',JSON.stringify([...found]))}catch{}
 target=ids.find(id=>!found.has(id))
 get('.score').textContent=found.size+' / '+ids.length
 get('.mission strong').textContent=target?'Знайди «'+label(target)+'»':'Усі слова знайдено!'
 get('.hint').hidden=!target
 room.querySelectorAll('[data-id]').forEach(b=>b.classList.toggle('seen',found.has(b.dataset.id)))
}
function pick(id){
 const row=words.get(id)
 const fresh=!found.has(id)
 found.add(id)
 room.querySelectorAll('.clue').forEach(b=>b.classList.remove('clue'))
 task()
 const text=(fresh?'✓ ':'')+accent(row.word)+' — '+row.meaning
 if(id==='hk-19')say(text,'Зазирнути',()=>open(8,wall.querySelector('[data-id="hk-19"]')))
 else if(!target)say(text,'Мої слова',showList)
 else say(text)
}
function spots(container,areas,w,h){
 container.replaceChildren()
 for(const [id,x,y,width,height] of areas){
  const b=document.createElement('button')
  b.style.cssText='left:'+x*100/w+'%;top:'+y*100/h+'%;width:'+width*100/w+'%;height:'+height*100/h+'%'
  if(typeof id==='number'){
   b.setAttribute('aria-label','Відкрити · '+names[id])
   b.dataset.door=id
   b.onclick=()=>open(id,b)
  }else{
   b.setAttribute('aria-label',label(id))
   b.dataset.id=id
   b.onclick=()=>pick(id)
  }
  container.append(b)
 }
}
function open(n,from){
 opened=n;opener=from
 wall.querySelectorAll('.clue').forEach(b=>b.classList.remove('clue'))
 get('.zoomHead b').textContent=names[n]
 inside.style.backgroundPosition=(n%3*50)+'% '+Math.floor(n/3)*50+'%'
 spots(inside,interiors[n],418,418)
 zoom.hidden=false
 pan.inert=true
 get('.roam').inert=true
 get('.zoomHead button').focus({preventScroll:true})
 task()
 say('Торкнися предмета, щоб дізнатися його назву.')
}
function close(){
 if(opened===null)return
 opened=null
 zoom.hidden=true
 pan.inert=false
 get('.roam').inert=false
 opener?.focus({preventScroll:true})
 say('Шукай далі. Можна гортати кухню пальцем.')
}
function hint(){
 if(!target)return
 let spot=opened!==null&&inside.querySelector('[data-id="'+target+'"]')
 if(!spot){
  close()
  spot=wall.querySelector('[data-id="'+target+'"]')
  if(!spot){
   const n=interiors.findIndex(items=>items.some(([id])=>id===target))
   spot=wall.querySelector(n===8?'[data-id="hk-19"]':'[data-door="'+n+'"]')
  }
  pan.scrollLeft=spot.offsetLeft+(spot.offsetWidth-pan.clientWidth)/2
 }
 room.querySelectorAll('.clue').forEach(b=>b.classList.remove('clue'))
 if(target==='23-16'&&opened===null){
  open(8,spot)
  spot=inside.querySelector('[data-id="23-16"]')
 }
 spot.classList.add('clue')
 say(words.get(target).meaning+' · '+(spot.dataset.id===target?'Подивись на виділений предмет.':'Зазирни всередину.'))
}
function showList(){
 const list=get('.list')
 list.replaceChildren()
 if(!found.size)list.textContent='Тут з’являться слова, які ти знайдеш на кухні.'
 for(const id of found){
  const p=document.createElement('p')
  p.textContent=accent(words.get(id).word)+' — '+words.get(id).meaning
  list.append(p)
 }
 get('.restart').hidden=!found.size
 collection.showModal()
}
get('.score').onclick=showList
get('.collection .zoomHead button').onclick=()=>collection.close()
get('.restart').onclick=()=>{
 collection.close();close();found.clear();task()
 room.querySelectorAll('.clue').forEach(b=>b.classList.remove('clue'))
 say('Гортай кухню й торкайся предметів.')
}
get('.hint').onclick=hint
get('.zoomHead button').onclick=close
zoom.onclick=e=>{if(e.target===zoom)close()}
const progress=()=>{
 if(!room.open)return
 const line=get('.track i')
 line.style.width=pan.clientWidth/pan.scrollWidth*100+'%'
 line.style.left=pan.scrollLeft/pan.scrollWidth*100+'%'
 get('.roam button:first-child').disabled=pan.scrollLeft<1
 get('.roam button:last-child').disabled=pan.scrollLeft+pan.clientWidth>=pan.scrollWidth-1
}
pan.onscroll=progress
new ResizeObserver(progress).observe(pan)
room.querySelectorAll('.roam button').forEach((b,i)=>b.onclick=()=>pan.scrollBy({left:(i?1:-1)*pan.clientWidth*.74,behavior:'smooth'}))
get('.track').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();pan.scrollLeft=(e.clientX-r.left)*pan.scrollWidth/r.width-pan.clientWidth/2}
room.oncancel=e=>{e.preventDefault();if(opened!==null)close();else location.hash='kitchen'}
function route(){
 if(location.hash!=='#room'){
  if(room.open){collection.close();close();room.close()}
  return
 }
 if(room.open)return
 if(!wall.children.length){
  wall.style.backgroundImage='url('+new URL('room.webp',base)+')'
  inside.style.backgroundImage='url('+new URL('inside.webp',base)+')'
  spots(wall,scene,2172,724)
  for(const [title,x,y,w,h,text] of [
   ['Хліб',1580,326,278,90,'А як називають окраєць хліба? Цілушка.'],
   ['Часник',1203,29,121,232,'Часник висить у косі біля ложки.']
  ]){
   const b=document.createElement('button')
   b.setAttribute('aria-label',title)
   b.style.cssText='left:'+x/21.72+'%;top:'+y/7.24+'%;width:'+w/21.72+'%;height:'+h/7.24+'%'
   b.onclick=()=>say(text)
   wall.append(b)
  }
 }
 room.showModal()
 document.title='Бабцина кухня · Аливо́'
 task()
 pan.scrollLeft=pan.scrollWidth*.417-pan.clientWidth/2
 progress()
 say('Гортай кухню пальцем. Відкривай шухляди, шафки й холодильник.')
}
window.addEventListener('hashchange',route)
route()
})()
