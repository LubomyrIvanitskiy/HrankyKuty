// The panoramic sketch and each close-up share the same callout renderer.
const drawMeal=(()=>{
 const base=new URL('.',document.currentScript.src)
 let figure,savedLeft=null
 // Word or plain object, label x (negative below), point x/y, hit box, optional close-up.
 const kitchen=[
  ['Холодильник',0,0,0,[40,140,246,553],0],
  ['23-13',-255,351,586,[297,446,151,237],9],
  ['hk-730',-461,428,646,[400,556,70,135]],
  ['23-11',462,584,346,[517,280,124,118]],
  ['local-sill',663,704,342,[642,308,257,54]],
  ['Шафка під мийкою',0,0,0,[480,424,213,220],5],
  ['23-10',-654,647,447,[598,399,92,92]],
  ['32-1',837,795,385,[746,363,101,61]],
  ['local-drawer',0,0,0,[700,426,272,60],1],
  ['local-drawer',-814,799,526,[700,486,272,78],2],
  ['local-drawer',0,0,0,[700,564,272,82],3],
  ['hk-567',1052,1059,148,[1006,79,106,105]],
  ['Філіжанка',0,0,0,[1112,105,100,78]],
  ['hk-80',1232,1268,141,[1212,65,105,119]],
  ['hk-19',-990,1063,350,[992,286,131,100],8],
  ['23-4',-1182,1179,362,[1123,307,171,79]],
  ['Духовка',0,0,0,[1014,453,230,163],4],
  ['local-table',-1438,1472,497,[1388,453,216,113]],
  ['hk-201',1407,1503,407,[1440,345,99,102]],
  ['23-7',1556,1563,420,[1539,376,68,78]],
  ['hk-468',1715,1670,401,[1608,352,127,92]],
  ['Хліб',0,0,0,[1810,367,62,87]],
  ['23-6',-1730,1760,426,[1735,387,75,83]],
  ['local-bread',-1945,1893,423,[1872,383,60,75]],
  ['23-5',2048,1988,380,[1932,326,96,77]],
  ['Сметана',0,0,0,[1932,403,96,63]]
 ]
 const views={
  // The last coordinate on each fridge item places its label above that shelf.
  0:[
   ['Твердий сир',0,0,0,[40,185,275,268]],
   ['32-8',444,440,285,[315,166,259,287],undefined,115],
   ['32-6',708,692,342,[574,203,270,250],undefined,217],
   ['hk-573',158,157,686,[35,575,259,199],undefined,531],
   ['hk-491',444,445,665,[294,575,289,199],undefined,531],
   ['hk-550',729,712,656,[583,575,265,199],undefined,531],
   ['hk-361',158,170,975,[35,889,254,210],undefined,844],
   ['23-17',444,445,967,[289,889,283,210],undefined,844],
   ['hk-116',729,702,976,[572,889,276,210],undefined,844],
   ['32-3',158,169,1292,[35,1210,260,182],undefined,1170],
   ['32-1',444,437,1294,[295,1210,280,182],undefined,1170],
   ['32-4',729,709,1280,[575,1210,273,182],undefined,1170],
   ['hk-74',158,165,1588,[35,1512,264,104],undefined,1465],
   ['173-1',-228,139,1658,[51,1616,235,101]],
   ['32-5',444,431,1605,[299,1512,270,198],undefined,1465],
   ['hk-542',729,700,1606,[569,1512,279,198],undefined,1465]
  ],
  1:[['23-6',108,119,98,[14,18,194,268]],['23-5',306,294,101,[209,18,195,268]],['23-5',0,0,0,[17,286,384,83]]],
  2:[['hk-37',207,205,186,[26,29,371,325]]],
  3:[['23-15',209,206,154,[18,22,382,346]]],
  4:[['hk-478',209,202,201,[53,105,312,172]],['hk-37',-209,203,298,[36,278,345,72]]],
  5:[['hk-20',124,155,252,[24,138,216,214]],['hk-567',314,319,184,[240,94,153,258]]],
  9:[
   ['local-wrappers',98,131,117,[50,69,148,126]],
   ['local-foil',319,253,119,[199,60,138,135]],
   ['23-12',-98,144,263,[49,196,150,155]],
   ['local-bags',-319,274,272,[200,196,152,155]]
  ],
  8:[['23-16',209,200,186,[14,12,390,389]]]
 }
 function create(){
  const rows=new Map(family.flatMap(t=>t.rows.map(r=>[r.id,r])))
  const f=document.createElement('figure')
  f.className='kitchenArt'
  f.innerHTML=`<div class="kNav"><button type="button" aria-label="Ліворуч">←</button><span>Торкнися предмета або підпису, щоб побачити значення.</span><button type="button" aria-label="Праворуч">→</button></div>
   <div class="kScroll" tabindex="0" aria-label="Панорама кухні"><div class="kScene"></div></div>
   <div class="kDetail" hidden><div class="kBar"><strong></strong><button type="button">← До кухні</button></div><div class="kScene"></div></div>
   <figcaption><output aria-live="polite"></output><button type="button" hidden>Заглянути</button></figcaption>`
  const get=s=>f.querySelector(s)
  const scroll=get('.kScroll'),nav=get('.kNav'),detail=get('.kDetail'),out=get('output'),look=get('figcaption button')
  const back=get('.kBar button')
  // The second panorama is registered to the first. Reveal only one opening.
  const regions={
   0:[22,126,302,708],1:[695,423,980,504],2:[694,502,980,581],
   3:[694,581,980,674],4:[1004,451,1259,649],5:[472,422,696,701],8:[1000,205,1127,380]
  }
  let peek=null,chosen=null,layer,lid
  const triggers=new Map()
  function preview(n){
   peek=n
   lid.hidden=n!==9
   layer.hidden=n===null||n===9
   for(const [id,b] of triggers){
    b.setAttribute('aria-expanded',String(n===id))
    b.title=n===id?'Заглянути':'Торкнися, щоб привідкрити'
   }
   if(n===null||n===9)return
   const [x,y,right,bottom]=regions[n]
   layer.style.clipPath='inset('+y/7.24+'% '+(2172-right)/21.72+'% '+(724-bottom)/7.24+'% '+x/21.72+'%)'
  }
  function remember(n,inside){
   const state={...history.state,kitchen:{n,inside,left:scroll.scrollLeft}}
   if(history.state?.kitchen)history.replaceState(state,'')
   else history.pushState(state,'')
  }
  function explain(text){
   out.textContent=text
   look.hidden=true
  }
  function openView(n,title,trigger){
   remember(n,true)
   chosen=trigger
   savedLeft=scroll.scrollLeft
   nav.hidden=scroll.hidden=true
   detail.hidden=false
   get('.kBar strong').textContent=title
   f.classList.toggle('fridge',n===0)
   paint(get('.kDetail .kScene'),views[n],n)
   explain('Торкнися предмета або слова.')
   back.focus({preventScroll:true})
  }
  back.onclick=()=>history.back()
  function closeView(){
   if(peek===null)return
   preview(null)
   get('.kScroll').querySelectorAll('.marked').forEach(b=>b.classList.remove('marked'))
   f.classList.remove('fridge')
   detail.hidden=true
   nav.hidden=scroll.hidden=false
   scroll.scrollLeft=savedLeft
   chosen?.focus({preventScroll:true})
   explain('Торкнися іншого предмета.')
  }
  function paint(box,items,n){
   const wide=n===undefined,fridge=n===0
   const w=wide?2172:fridge?887:418,h=wide?724:fridge?1774:418,pad=wide?85:fridge?0:62,total=h+2*pad+(fridge?100:0)
   box.style.aspectRatio=w+'/'+total
   box.innerHTML='<div class="kDrawing"></div><svg aria-hidden="true" viewBox="0 0 '+w+' '+total+'"></svg>'
   const art=box.firstChild,svg=box.lastChild
   art.style.inset=pad/total*100+'% 0'
   const drawer=n===1||n===3
   if(fridge)art.style.bottom=100/total*100+'%'
   const image=wide?'room.webp?v=6':fridge?'fridge.webp?v=8':n===9?'bin.webp':drawer?'drawers.webp':'inside.webp?v=4'
   art.style.backgroundImage='url('+new URL(image,base)+')'
   if(wide){
    layer=document.createElement('div')
    layer.className='kAjar'
    layer.style.backgroundImage='url('+new URL('ajar.webp',base)+')'
    layer.style.clipPath='inset(100%)'
    lid=document.createElement('div')
    lid.hidden=true
    lid.style.cssText='position:absolute;left:'+292/21.72+'%;top:'+432/7.24+'%;width:'+164/21.72+'%;height:'+134/7.24+'%;background:url('+new URL('lid.webp',base)+') center/100% 100%'
    art.append(layer,lid)
   }
   if(drawer){
    art.style.backgroundSize='100% 200%'
    art.style.backgroundPosition=n===1?'center top':'center bottom'
   }else if(!wide&&!fridge&&n!==9){
    art.style.backgroundSize='300% 300%'
    art.style.backgroundPosition=(n%3*50)+'% '+Math.floor(n/3)*50+'%'
   }
   for(const [key,cx,x,y,[left,top,width,height],view,shelf] of items){
    const r=rows.get(key)
    const title=r?accent(r.word.split(',')[0]).toLowerCase():key
    const object=key==='local-drawer'?['','Верхня','Середня','Нижня'][view]+' шуфляда':title
    const button=document.createElement('button')
    button.type='button'
    button.className='kHit'
    button.setAttribute('aria-label',object)
    button.style.cssText='left:'+left/w*100+'%;top:'+(top+pad)/total*100+'%;width:'+width/w*100+'%;height:'+height/total*100+'%'
    box.append(button)
    let tag,dot
    if(r&&cx){
     const side=cx>0?1:-1,ax=Math.abs(cx),ay=shelf??(cx>0?pad*.46:total-(fridge?55:pad*.46))
     const start=ay+side*(fridge?37:wide?34:18)
     svg.insertAdjacentHTML('beforeend','<g><path d="M'+ax+' '+start+' V'+(start+side*pad*.23)+' L'+x+' '+(y+pad)+'"/><circle cx="'+x+'" cy="'+(y+pad)+'" r="'+(fridge?10:wide?8:5)+'"/></g>')
     dot=svg.lastChild
     tag=document.createElement('button')
     tag.type='button'
     tag.className='kName'
     tag.textContent=key==='173-1'?title+' вогірка':title
     tag.style.left=ax/w*100+'%'
     tag.style.top=ay/total*100+'%'
     box.append(tag)
    }
    function select(e){
     if(view!==undefined){
      if(peek===view){
       openView(view,object,e.currentTarget)
       return
      }
      chosen=e.currentTarget
      savedLeft=scroll.scrollLeft
      preview(view)
      remember(view,false)
     }else if(wide&&peek!==null){
      preview(null)
      if(history.state?.kitchen)history.back()
     }
     box.querySelectorAll('.marked').forEach(a=>a.classList.remove('marked'))
     dot?.classList.add('marked')
     tag?.classList.add('marked')
     button.classList.add('marked')
     out.replaceChildren()
     const name=document.createElement('b')
     name.textContent=key==='local-drawer'?object:r?accent(r.word):title
     out.append(name)
     if(key==='173-1')out.append(' вогірка — скибочка огірка')
     else if(r)out.append(' — '+r.meaning)
     else if(key==='Філіжанка')out.append(' — горнятко для кави')
     look.hidden=view===undefined
     const trigger=e.currentTarget
     look.onclick=()=>openView(view,object,trigger)
    }
    if(view!==undefined){
     triggers.set(view,button)
     button.setAttribute('aria-expanded','false')
     button.dataset.openable=view
     button.title='Торкнися, щоб привідкрити'
     const plus=document.createElement('span')
     plus.className='kPlus'
     plus.setAttribute('aria-hidden','true')
     button.append(plus)
    }
    button.onclick=select
    if(tag)tag.onclick=select
   }
  }
  paint(get('.kScene'),kitchen)
  function restore(){
   const state=history.state?.kitchen
   if(location.hash!=='#kitchen'||!state||!triggers.has(state.n)){
    closeView()
    return
   }
   closeView()
   scroll.scrollLeft=state.left
   const b=triggers.get(state.n)
   b.click()
   if(state.inside)b.click()
  }
  window.addEventListener('popstate',restore)
  if(history.state?.kitchen)queueMicrotask(restore)
  nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>scroll.scrollBy({left:(i?1:-1)*scroll.clientWidth*.73,behavior:'smooth'}))
  scroll.onscroll=()=>{if(!scroll.hidden)savedLeft=scroll.scrollLeft}
  explain('Позначка ＋ означає, що можна відкрити. Торкнися ще раз, щоб заглянути.')
  return f
 }
 return ()=>{
  if(!figure)figure=create()
  content.querySelector('.bar').after(figure)
  const rail=figure.querySelector('.kScroll')
  if(!rail.hidden)rail.scrollLeft=savedLeft??(rail.scrollWidth-rail.clientWidth)/2+38
 }
})()
