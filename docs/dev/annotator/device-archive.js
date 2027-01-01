import {viewer} from './street.js?v=main2'
const $=id=>document.getElementById(id)
const phases={marked:'Розмічено',working:'У роботі',fixed:'Виправлено',verified:'Перевірено'}
const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const year=f=>f.year?f.year+' р.':'Рік невідомий'
function el(parent,tag,label){
 const e=document.createElement(tag)
 if(label!=null)e.textContent=label
 parent.append(e);return e
}
function download(a,data,name){
 const url=URL.createObjectURL(data)
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function btn(parent,label,fn){
 const b=el(parent,'button',label)
 b.onclick=async()=>{
  b.disabled=true
  try{await fn()}catch(e){$('archiveError').textContent=e.message}
  finally{b.disabled=false}
 }
 return b
}
function select(parent,all){
 const s=el(parent,'select')
 if(all)el(s,'option','Усі статуси').value=''
 for(const [k,v] of Object.entries(phases))el(s,'option',v).value=k
 s.setAttribute('aria-label','Статус реставрації')
 return s
}
export function mountArchive({openLinked,api,current,jump,saveYear,save,connect,pause,trashTour,updateViews}){
 const dialog=$('materials'),out=$('archiveContent'),err=$('archiveError')
 let files,states,query='',filter='',request=0,tab,preview
 function closePreview(){preview?.hide();preview=null;document.getElementById('comparison')?.remove()}
 function clear(){closePreview();out.replaceChildren();err.textContent='';dialog.scrollTop=0}
 function state(h){return states.find(s=>s.house===h)||{house:h,status:'marked',version:0}}
 function status(parent,h){
  const item=state(h),s=select(parent,false)
  s.value=item.status
  s.onchange=async()=>{
   s.disabled=true
   try{
    const next=await api('status',{house:h,status:s.value,version:item.version})
    states=states.filter(k=>k.house!==h).concat(next)
    Object.assign(item,next);err.textContent='✓ Статус збережено'
   }catch(e){err.textContent=e.message;s.value=item.status}
   finally{s.disabled=false}
  }
 }
 function open(f,time=0,v){
  if(current().id===f.id){jump(time,v);dialog.close();return}
  const u=new URL('./',location.href)
  u.searchParams.set('route',f.id);u.searchParams.set('at',time)
  if(v)u.searchParams.set('view',v.id)
  dialog.close();openLinked(f.id,time??null,v?.id)
 }
 function notes(parent,f,v){
  for(const c of f.comments.filter(c=>c.shot===(v?.id??null))){
   const box=el(parent,'blockquote')
   el(box,'small',new Date(c.created).toLocaleString('uk'))
   if(c.time!=null)btn(box,'▶ '+clock(c.time),()=>open(f,c.time,v))
   el(box,'p',c.body)
   btn(box,'Видалити коментар',async()=>{
    if(!confirm('Перемістити цей коментар у кошик?'))return
    await api('trash?id='+f.id,{kind:'note',key:c.id,rev:f.rev,restore:false})
    f.comments=f.comments.filter(n=>n.id!==c.id);box.remove()
   }).className='removeItem'
  }
  btn(parent,v?'Коментар до ракурсу':'Додати коментар',()=>{
   const time=v?.time??(f.kind==='photo'?null:current().id===f.id?current().time:null)
   const form=el(parent,'div')
   const field=el(form,'textarea')
   field.maxLength=2000;field.placeholder='Коментар'+(time==null?'':' · '+clock(time));field.focus()
   btn(form,'Зберегти',async()=>{
    if(!field.value.trim())throw Error('Введи коментар.')
    const c=await api('comment?id='+f.id,{rev:f.rev,time,shot:v?.id,body:field.value})
    f.comments.push(c);parent.replaceChildren();notes(parent,f,v)
   })
   btn(form,'Скасувати',()=>form.remove())
  })
 }
 function source(f){return f.video.startsWith('drive:')?'./originals/drive/media?id='+encodeURIComponent(f.video.slice(6)):'./originals/video?id='+f.video}
 function card(root,f,v){
  const box=el(root,'article')
  el(box,'strong',(v.house?'№ '+v.house+' · ':'')+(f.kind==='photo'?'Фото':clock(v.time)))
  const photo=f.kind==='photo',src=source(f)
  const frame=el(box,photo?'img':'video')
  frame.onerror=()=>{frame.hidden=true;el(box,'p','Оригінал недоступний. Перевір доступ до Диска.')}
  if(photo){frame.loading='lazy';frame.alt=f.title}
  else{frame.playsInline=true;frame.muted=true;frame.preload='metadata';frame.onloadedmetadata=()=>{frame.currentTime=v.time}}
  if(f.video.startsWith('local:')){frame.hidden=true;el(box,'p','Вибери оригінал під час відкриття туру.')}else if(!photo&&typeof IntersectionObserver!=='undefined'){
   const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();frame.src=src}
   },{root:dialog,rootMargin:'180px'})
   observer.observe(frame)
  }else frame.src=src
  btn(box,'Відкрити в 3D',()=>open(f,v.time,v)).className='main'
  btn(box,'Порівняти',()=>{
   closePreview()
   const area=document.createElement('div')
   area.id='comparison';frame.after(area)
   const scene=el(area,'iframe'),info=el(area,'button')
   scene.title='3D · '+f.title
   preview=viewer(scene,info,()=>{})
   preview.move(v.pose,v.pose[3],true)
   btn(area,'Згорнути',closePreview)
   box.scrollIntoView({block:'center'})
  })
  const link=el(box,'a','3D ↗')
  link.href=(f.video.startsWith('drive:')?'./?cloud=1&route=':'./?route=')+f.id+'&at='+v.time+'&view='+encodeURIComponent(v.id)
  link.target='_blank';link.rel='noopener'
  btn(box,'↓ Кадр',()=>{
   const c=document.createElement('canvas')
   c.width=photo?frame.naturalWidth:frame.videoWidth;c.height=photo?frame.naturalHeight:frame.videoHeight
   if(!c.width||!c.height||!photo&&(frame.readyState<2||frame.seeking))throw Error('Зачекай, поки завантажиться кадр.')
   c.getContext('2d').drawImage(frame,0,0)
   c.toBlob(b=>{if(b)download(document.createElement('a'),b,f.title+'-'+v.time+'.jpg')},'image/jpeg',.95)
  })
  notes(el(box,'div'),f,v)
  btn(box,'Видалити ракурс',async()=>{
   if(!confirm('Перемістити ракурс '+clock(v.time)+(v.house?' · №'+v.house:'')+' та його коментарі в кошик?'))return
   const r=await api('trash?id='+f.id,{kind:'view',key:v.id,rev:f.rev,restore:false})
   f.rev=r.rev;f.views=r.views;f.comments=f.comments.filter(n=>n.shot!==v.id)
   updateViews(f,r);file(f);err.textContent='Ракурс у кошику.'
  }).className='removeItem'
 }
 function file(f){
  clear()
  btn(out,'‹ Файли',list)
  el(out,'h2',f.title)
  const field=el(out,'input')
  field.inputMode='numeric';field.maxLength=4;field.placeholder='Рік зйомки';field.value=f.year||''
  field.setAttribute('aria-label','Рік зйомки')
  btn(out,'Зберегти рік',async()=>{
   const y=field.value.trim()
   if(y&&(!/^\d{1,4}$/.test(y)||+y<1||+y>new Date().getFullYear()))throw Error('Перевір рік зйомки.')
   const r=await api('year?id='+f.id,{rev:f.rev,year:y?+y:null})
   f.year=y?+y:null;f.rev=r.rev;saveYear(f);err.textContent='✓ Рік збережено'
  })
  const bar=el(out,'div')
  btn(bar,'До карти',()=>open(f))
  btn(bar,'Видалити тур',async()=>{
   if(await trashTour(f)){files=files.filter(x=>x.id!==f.id);list();err.textContent='Тур у кошику.'}
  }).className='removeItem'
  if(!f.video.startsWith('local:')){const a=el(bar,'a','↓ Оригінал');a.href=source(f);a.download=f.title}
  btn(bar,'↓ JSON',async()=>{
   const d=await api('load?id='+f.id)
   const data={...f,original:d.original,points:JSON.parse(d.points),ride:JSON.parse(d.ride),states:[...new Set(f.views.map(v=>v.house).filter(Boolean))].map(state)}
   download(document.createElement('a'),new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),f.title+'.json')
  })
  notes(el(out,'div'),f)
  el(out,'h3','Ракурси · '+f.views.length)
  const seen=new Set()
  for(const v of f.views){
   if(v.house&&!seen.has(v.house)){
    seen.add(v.house);btn(out,'Хата №'+v.house,()=>house(v.house));status(out,v.house)
   }
   card(out,f,v)
  }
 }
 function house(h){
  clear();btn(out,'‹ Усі хати',groups)
  el(out,'h2','Хата №'+h);status(out,h)
  const matches=files.filter(f=>f.views.some(v=>v.house===h)).map(f=>{
   const views=f.views.filter(v=>v.house===h)
   return {...f,views,comments:f.comments.filter(c=>!c.shot||views.some(v=>v.id===c.shot))}
  }).sort((a,b)=>(a.year||Infinity)-(b.year||Infinity))
  btn(out,'↓ Розмітка хати JSON',()=>download(document.createElement('a'),new Blob([JSON.stringify({...state(h),files:matches},null,2)],{type:'application/json'}),'house-'+h+'.json'))
  for(const f of matches){
   el(out,'h3',year(f));btn(out,f.title,()=>file(files.find(k=>k.id===f.id)))
   for(const c of f.comments.filter(c=>!c.shot))btn(out,(c.time==null?'':clock(c.time)+' · ')+c.body,()=>open(f,c.time))
   for(const v of f.views)card(out,files.find(k=>k.id===f.id),v)
  }
 }
 function groups(){
  clear();tab=groups
  const field=el(out,'input');field.inputMode='numeric';field.placeholder='№ хати';field.value=query
  const sel=select(out,true);sel.value=filter
  const map=new Map(),root=el(out,'div')
  for(const f of files)for(const v of f.views)if(v.house){
   if(!map.has(v.house))map.set(v.house,{files:new Set(),count:0,years:[]})
   const m=map.get(v.house);m.count++;m.files.add(f.id);if(f.year)m.years.push(f.year)
  }
  function render(){
   query=field.value.trim();filter=sel.value;root.replaceChildren()
   const ids=[...map.keys()].filter(h=>String(h).includes(query)&&(!filter||state(h).status===filter)).sort((a,b)=>a-b)
   el(root,'p','Хат · '+ids.length+' з '+map.size)
   for(const h of ids){
    const m=map.get(h),ys=m.years.sort((a,b)=>a-b)
    const range=ys.length?ys[0]+(ys[0]===ys.at(-1)?'':'–'+ys.at(-1)):'Рік невідомий'
    const b=btn(root,'№ '+h+' · '+phases[state(h).status],()=>house(h));b.className='entry'
    el(b,'small',range+' · Файлів '+m.files.size+' · Ракурсів '+m.count)
   }
  }
  field.oninput=sel.onchange=render;render()
 }
 function list(){
  clear();tab=list
  if(!files.length)el(out,'p','Поки немає збережених фото чи відео.')
  for(const f of files){
   const b=btn(out,f.title,()=>file(f));b.className='entry'
   el(b,'small',(f.kind==='photo'?'Фото':'Відео')+' · '+year(f)+' · Коментарів '+f.comments.length+' · Ракурсів '+f.views.length)
  }
 }
 async function show(page){
  pause?.()
  const n=++request
  clear();dialog.showModal()
  if(page==='current'&&(!current().rev||current().dirty)){
   el(out,'p','Збережи матеріал, щоб додати коментар або рік зйомки. Маршрут можна позначити пізніше.')
   btn(out,'Зберегти матеріал',async()=>{dialog.close();await save();if(current().rev&&!current().dirty)show('current')})
   return
  }
  err.textContent='Завантажую…'
  try{
   const data=await api('archive')
   if(n!==request)return
   files=data.files;states=data.states
   const f=files.find(f=>f.id===current().id)
   if(page==='current'&&f){if(f.rev!==current().rev){clear();err.textContent='Матеріал змінився. Онови сторінку.';return}file(f)}
   else if(page==='houses')groups()
   else list()
  }catch(e){err.textContent=e.message}
 }
 $('byHouse').onclick=()=>show('houses')
 $('allFiles').onclick=()=>show('files')
 for(const id of ['details','fullDetails'])$(id).onclick=()=>show('current')
 $('closeMaterials').onclick=()=>dialog.close()
 $('archiveLogin').onclick=()=>{dialog.close();connect()}
 $('refreshFiles').onclick=()=>show(tab===groups?'houses':'files')
 $('showFiles').onclick=()=>show('files')
 $('showGroups').onclick=()=>show('houses')
 dialog.onclose=()=>{if(!dialog.open){closePreview();request++;out.replaceChildren()}}
}
