// Family entries share the original house journal and its local, per-house index.
globalThis.FamilyPage=(()=>{
 const node=(root,tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  if(cls)el.className=cls
  root.append(el);return el
 }
 function button(root,text,fn,cls){
  const b=node(root,'button',text,cls);b.type='button';b.onclick=fn;return b
 }
 let add,story
 const year=v=>Number(v?.match(/\d{4}/)?.[0])||0
 function render({house,all,journalOp,cardRefresh,cardURLs,photoView}){
  const root=document.getElementById('family'),dlg=document.getElementById('familyDialog')
  root.replaceChildren()
  const profile=story=all.find(a=>a.family==='story')
  const residents=all.filter(a=>a.family==='person').sort((a,b)=>Number(b.now)-Number(a.now)||year(b.from)-year(a.from))
  const photos=[]
  const url=file=>{const u=URL.createObjectURL(file);cardURLs.push(u);return u}
  for(const row of all)if(!row.family||row.family==='photo'){
   for(const file of row.files||[])if(/^image\/(png|jpeg|webp|gif|avif|heic|heif)$/i.test(file.type))photos.push({row,file})
  }
  photos.sort((a,b)=>year(b.row.date)-year(a.row.date)||b.row.time-a.row.time)
  const titles={story:'Історія хати',person:'Мешканець',photo:'Родинне фото'}
  function modal(title){
   dlg.replaceChildren()
   const bar=node(dlg,'div',null,'familyBar')
   node(bar,'h4',title).id='familyTitle'
   button(bar,'✕',()=>dlg.close()).setAttribute('aria-label','Закрити вікно')
   if(!dlg.open)dlg.showModal()
   dlg.scrollTop=0
  }
  function picture(root,file,alt){
   const img=node(root,'img');img.alt=alt;img.loading='lazy';img.src=url(file)
   img.onerror=()=>{img.hidden=true;node(root,'span','Фото · '+file.name)}
   return img
  }
  function edit(kind,row){
   modal(titles[kind])
   const form=node(dlg,'form'),data={...row,house,family:kind,time:row?.time||Date.now()}
   function field(key,label,placeholder='',type='text',parent=form){
    const wrap=node(parent,'label',label),el=node(wrap,type==='area'?'textarea':'input')
    el.name=key;el.placeholder=placeholder
    if(type!=='area')el.type=type
    else el.rows=5
    if(type==='checkbox')el.checked=!!data[key]
    else if(type!=='file'){el.maxLength=type==='area'?8000:130;el.value=data[key]||''}
    return el
   }
   if(kind==='story'){
    field('title','Назва або прізвище родини','Як у селі називали цю хату?')
    field('text','Про хату','Хто її збудував, як тут жили, що змінилося…','area')
   }
   if(kind==='person'){
    field('title','Ім’я або прізвисько','Як називали людину?').required=true
    const range=node(form,'div',null,'years')
    field('from','Живе з','Близько 1950','text',range)
    const end=field('to','До','1980-ті','text',range)
    const now=field('now','Живе тут досі','','checkbox')
    now.parentNode.className='check'
    now.onchange=()=>end.disabled=now.checked;now.onchange()
    field('text','Про людину','Ким доводиться родині, чим займалася, що про неї пам’ятають…','area')
   }
   if(kind==='photo'){
    field('date','Коли зроблено фото','Літо 1975 або приблизний рік')
    field('text','Підпис','Хто на фото й що відбувається?','area')
   }
   const file=field('files',kind==='story'?'Обкладинка':kind==='person'?'Портрет':'Світлини','','file')
   file.accept='image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic,image/heif'
   file.multiple=kind==='photo'&&!row
   if(data.files?.length&&kind!=='photo')field('remove','Забрати наявне фото','','checkbox').parentNode.className='check'
   if(kind==='photo'&&!row)file.required=true
   node(form,'small','Збережеться лише на цьому пристрої в цьому браузері.')
   const error=node(form,'div',null,'familyError');error.setAttribute('role','alert')
   const save=node(form,'button','Зберегти','mint');save.type='submit'
   async function write(op){
    save.disabled=true
    try{await journalOp('readwrite',op);dlg.close();await cardRefresh()}
    catch{error.textContent='Не вдалося зберегти. Перевірте вільне місце у браузері.'}
    finally{save.disabled=false}
   }
   if(row)button(form,'Видалити',()=>{if(!save.disabled&&confirm('Видалити цей запис разом з його фото?'))write(s=>s.delete(row.key))},'familyEdit')
   form.onsubmit=e=>{
    e.preventDefault()
    for(const el of form.elements)if(el.name&&el.type!=='file'&&el.name!=='remove')data[el.name]=el.type==='checkbox'?el.checked:el.disabled?'':el.value.trim()
    const files=Array.from(file.files)
    if(files.length)data.files=files
    else data.files=form.elements.remove?.checked?[]:row?.files||[]
    if(kind==='person'&&!data.title){error.textContent='Вкажіть ім’я або прізвисько.';return}
    if(kind==='story'&&!data.title&&!data.text&&!data.files.length){error.textContent='Додайте назву, опис або фото.';return}
    if(year(data.to)&&year(data.from)>year(data.to)){error.textContent='Рік виїзду раніший за рік заселення.';return}
    if(kind==='story')data.key='story:'+house
    write(s=>{
     if(kind==='photo'&&!row){
      for(const file of data.files)s.add({...data,files:[file]})
     }else s.put(data)
    })
   }
  }
  function viewpoint(root,row,compact=false){
   const go=photoView?.(row)
   if(!go)return
   const b=button(root,compact?'↗ Ракурс':'Перейти до ракурсу',go,'photoJump')
   if(compact)b.setAttribute('aria-label','Перейти до ракурсу · '+(row.date||row.title||'фото'))
  }
  function show(i){
   const {row,file}=photos[i]
   modal('Фото '+(i+1)+' з '+photos.length)
   const frame=node(dlg,'div',null,'familyFrame');picture(frame,file,row.text||'Родинне фото')
   viewpoint(frame,row)
   node(frame,'strong',row.date||'');node(frame,'p',row.text)
   if(row.family)window.FamilyPublication?.offer(frame,row)
   const bar=node(frame,'div',null,'familyBar')
   if(photos.length>1)button(bar,'←',()=>show((i+photos.length-1)%photos.length))
   if(row.family)button(bar,'Змінити',()=>edit('photo',row),'familyEdit')
   const a=node(bar,'a','Завантажити');a.href=url(file);a.download=file.name
   if(photos.length>1)button(bar,'→',()=>show((i+1)%photos.length))
  }
  add=edit
  const own=residents.length+photos.filter(p=>p.row.family).length+(profile?1:0)
  if(own)node(root,'small','Мої чернетки · бачите лише ви')
  if(profile?.files?.length)picture(root,profile.files[0],profile.title||'Хата').className='cover'
  if(profile)node(root,'h4',profile.title||'Історія хати')
  if(profile?.text)node(root,'p',profile.text)
  if(profile)button(root,'Змінити опис і обкладинку',()=>edit('story',profile),'familyEdit')
  if(profile)window.FamilyPublication?.offer(root,profile)
  for(const now of [true,false]){
   const group=residents.filter(p=>p.now===now)
   if(!group.length)continue
   node(root,'h4',now?'Живуть тут':'Жили раніше')
   for(const person of group){
    const item=node(root,'div',null,'resident')
    if(person.files.length)picture(item,person.files[0],person.title)
    else node(item,'span',person.title[0].toUpperCase(),'initial')
    const bio=node(item,'div')
    node(bio,'strong',person.title)
    const period=person.from?(person.now?'З '+person.from:person.to?person.from+' — '+person.to:'Від '+person.from):person.to?'До '+person.to:''
    if(period)node(bio,'small',period)
    if(person.text)node(bio,'p',person.text)
    window.FamilyPublication?.offer(bio,person)
    button(bio,'Змінити',()=>edit('person',person),'familyEdit')
   }
  }
  if(photos.length){
   node(root,'h4','Фото')
   const grid=node(root,'div',null,'album')
   photos.forEach(({row,file},i)=>{
    const cell=node(grid,'div',null,'albumCell')
    const b=button(cell,'',()=>show(i));picture(b,file,row.text||'Фото '+(i+1))
    if(row.date)node(b,'span',row.date)
    viewpoint(cell,row,true)
   })
  }
  if(photos.length)node(root,'small','Щоб запропонувати фото до публікації, відкрийте його.')
 }
 // The card has one Add menu. An existing story is changed, never overwritten by an empty one.
 return {render,add:kind=>add?.(kind,kind==='story'?story:undefined)}
})()
