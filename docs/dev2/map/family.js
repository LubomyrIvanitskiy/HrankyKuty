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
 const year=v=>Number(v?.match(/\d{4}/)?.[0])||0
 const image=file=>/^image\/(png|jpeg|webp|gif|avif|heic|heif)$/i.test(file.type)
 const life=p=>p.born?p.died?p.born+' — '+p.died:'нар. '+p.born:p.died?'пом. '+p.died:''
 const stay=p=>p.from?p.now?'з '+p.from:p.to?p.from+' — '+p.to:'від '+p.from:p.to?'до '+p.to:p.now?'досі':''
 // Couples and their children as nested branches. Links to removed people and loops are ignored.
 function tree(people){
  const byKey=new Map(people.map(p=>[p.key,p])),born=p=>year(p.born)||year(p.from)||9999
  const order=(a,b)=>born(a)-born(b)||a.time-b.time
  const parents=p=>[...new Set(p.parents||[])].map(k=>byKey.get(k)).filter(q=>q&&q!==p)
  const partners=p=>people.filter(q=>q!==p&&(q.key===p.partner||q.partner===p.key||people.some(c=>{const both=parents(c);return both.includes(p)&&both.includes(q)})))
  const seen=new Set()
  function branch(p){
   seen.add(p)
   const mates=partners(p).filter(q=>!seen.has(q)).sort(order)
   for(const q of mates)seen.add(q)
   const pair=[p,...mates],children=[],also=[]
   for(const child of people.filter(c=>parents(c).some(q=>pair.includes(q))).sort(order))
    if(seen.has(child))also.push(child);else children.push(branch(child))
   return {pair,children,also:also.filter(c=>!pair.includes(c))}
  }
  const top=people.filter(p=>!parents(p).length).sort(order)
  // Someone who married into a family stands beside their spouse, not as a separate root.
  const roots=top.filter(p=>!partners(p).some(q=>parents(q).length))
  const out=[]
  for(const p of [...roots,...top,...[...people].sort(order)])if(!seen.has(p))out.push(branch(p))
  return {roots:out,parents,partners,children:p=>people.filter(c=>parents(c).includes(p)).sort(order)}
 }
 function render({house,all,journalOp,cardRefresh,cardURLs,photoView}){
  const root=document.getElementById('family'),dlg=document.getElementById('familyDialog')
  const later=document.getElementById('familyEvents')
  root.replaceChildren();later.replaceChildren()
  const profile=all.find(a=>a.family==='story')
  const people=all.filter(a=>a.family==='person'),kin=tree(people)
  const events=all.filter(a=>a.family==='event').sort((a,b)=>(year(a.date)||9999)-(year(b.date)||9999)||a.time-b.time)
  const photos=[]
  const url=file=>{const u=URL.createObjectURL(file);cardURLs.push(u);return u}
  for(const row of all)if(!row.reconstruction&&(!row.family||row.family==='photo')){
   for(const file of row.files||[])if(image(file))photos.push({row,file})
  }
  photos.sort((a,b)=>year(b.row.date)-year(a.row.date)||b.row.time-a.row.time)
  const titles={story:'Історія хати',person:'Людина в родоводі',photo:'Родинне фото',event:'Подія'}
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
  function edit(kind,row,preset,child){
   modal(titles[kind])
   const form=node(dlg,'form'),data={...preset,...row,house,family:kind,time:row?.time||Date.now()}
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
    const dates=node(form,'div',null,'years')
    field('born','Народження','1932','text',dates);field('died','Смерть','Якщо відомо','text',dates)
    const others=people.filter(p=>p.key!==row?.key)
    function choose(key,label,value,parent=form){
     const el=node(node(parent,'label',label),'select');el.dataset.link=key
     node(el,'option','Не вказано').value=''
     for(const p of others)node(el,'option',p.title+(life(p)?' · '+life(p):'')).value=p.key
     el.value=others.some(p=>p.key===value)?value:'';return el
    }
    if(others.length){
     const pair=node(form,'div',null,'years')
     choose('parents','Мати чи батько',data.parents?.[0],pair)
     choose('parents','Другий з батьків',data.parents?.[1],pair)
     const mate=row&&kin.partners(row).find(p=>p.partner===row.key)
     choose('partner','У парі з',data.partner??mate?.key)
    }
    field('text','Про людину','Чим займалася, що про неї пам’ятають…','area')
    const home=node(form,'details');node(home,'summary','Коли жила в цій хаті')
    home.open=!!(data.from||data.to||data.now)
    const range=node(home,'div',null,'years')
    field('from','Жила з','Близько 1950','text',range)
    const end=field('to','До','1980-ті','text',range)
    const now=field('now','Живе тут досі','','checkbox',home)
    now.parentNode.className='check'
    now.onchange=()=>end.disabled=now.checked;now.onchange()
   }
   if(kind==='event'){
    field('title','Що сталося','Весілля, хрестини, толока, повернення додому…').required=true
    field('date','Коли','Літо 1975 або приблизний рік')
    field('text','Як це було','Хто був, що запам’яталося…','area')
   }
   if(kind==='photo'){
    field('date','Коли зроблено фото','Літо 1975 або приблизний рік')
    field('text','Підпис','Хто на фото й що відбувається?','area')
   }
   const file=field('files',kind==='story'?'Обкладинка':kind==='person'?'Портрет':kind==='event'?'Фото події':'Світлини','','file')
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
    if(kind==='event'&&!data.title){error.textContent='Напишіть, що сталося.';return}
    if(kind==='person'&&!data.title){error.textContent='Вкажіть ім’я або прізвисько.';return}
    if(kind==='story'&&!data.title&&!data.text&&!data.files.length){error.textContent='Додайте назву, опис або фото.';return}
    if(kind==='person'&&form.querySelector('[data-link]')){
     const link=key=>[...form.querySelectorAll('[data-link='+key+']')].map(el=>people.find(p=>String(p.key)===el.value)?.key).filter(k=>k!=null)
     data.parents=[...new Set(link('parents'))];data.partner=link('partner')[0]??null
     // A parent cannot also be a descendant of the same person.
     const below=(p,seen=new Set())=>{for(const c of kin.children(p))if(!seen.has(c.key)){seen.add(c.key);below(c,seen)};return seen}
     if(row){
      const down=below(row)
      if(data.parents.some(k=>down.has(k))){error.textContent='Ця людина вже записана серед дітей чи онуків.';return}
     }
     if(data.parents.includes(data.partner)){error.textContent='Одна людина вказана і в парі, і серед батьків.';return}
    }
    if(year(data.died)&&year(data.born)>year(data.died)){error.textContent='Рік смерті раніший за рік народження.';return}
    if(year(data.to)&&year(data.from)>year(data.to)){error.textContent='Рік виїзду раніший за рік заселення.';return}
    if(kind==='story')data.key='story:'+house
    write(s=>{
     if(kind==='photo'&&!row){
      for(const file of data.files)s.add({...data,files:[file]})
     }else{
      const saved=s.put(data)
      if(child)saved.onsuccess=()=>s.put({...child,parents:[...kin.parents(child).map(p=>p.key),saved.result].slice(0,2)})
      // The pair may have been recorded on the other person: keep one side of the truth.
      if(kind==='person'&&row)for(const p of people)if(p.partner===row.key&&p.key!==data.partner)s.put({...p,partner:null})
      return saved
     }
    })
   }
  }
  function viewpoint(root,row){
   const go=photoView?.(row)
   if(!go)return
   button(root,'Перейти до ракурсу',go,'photoJump')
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
  // A quiet line per section: its name, and what can be done there.
  function section(root,title,action,fn,sign='＋'){
   const head=node(root,'div',null,'section')
   node(head,'h4',title)
   button(head,sign,fn,sign==='＋'?'plus':'familyEdit').setAttribute('aria-label',action)
  }
  function portrait(root,p){
   if(p.files?.length)picture(root,p.files[0],p.title)
   else node(root,'span',p.title[0].toUpperCase(),'initial')
  }
  function person(p){
   modal(p.title)
   const frame=node(dlg,'div',null,'familyFrame')
   if(p.files?.length)picture(frame,p.files[0],p.title).className='portrait'
   if(life(p))node(frame,'strong',life(p))
   if(stay(p))node(frame,'small','У цій хаті: '+stay(p))
   if(p.text)node(frame,'p',p.text)
   for(const [label,group] of [['Батьки',kin.parents(p)],['У парі',kin.partners(p)],['Діти',kin.children(p)]]){
    if(!group.length)continue
    node(frame,'small',label)
    const row=node(frame,'div',null,'relatives')
    for(const q of group)button(row,q.title,()=>person(q))
   }
   node(frame,'small','Додати до родоводу')
   const row=node(frame,'div',null,'relatives')
   if(kin.parents(p).length<2)button(row,'＋ Мати чи батька',()=>edit('person',null,null,p))
   const mates=kin.partners(p)
   if(!mates.length)button(row,'＋ Пару',()=>edit('person',null,{partner:p.key}))
   button(row,'＋ Дитину',()=>edit('person',null,{parents:[p.key,...(mates.length===1?[mates[0].key]:[])]}))
   window.FamilyPublication?.offer(frame,p)
   button(frame,'Змінити',()=>edit('person',p),'familyEdit')
  }
  function branch(root,{pair,children,also}){
   const li=node(root,'li'),couple=node(li,'div',null,'pair')
   pair.forEach((p,i)=>{
    const b=button(couple,'',()=>person(p),i?'person partner':'person')
    portrait(b,p)
    const name=node(b,'span');node(name,'strong',p.title)
    const line=[life(p),p.now?'живе тут':!life(p)&&stay(p)?'жили тут '+stay(p):''].filter(Boolean).join(' · ')
    if(line)node(name,'small',line)
   })
   if(also.length)node(li,'div','Діти: '+also.map(p=>p.title).join(', '),'also')
   if(children.length){const ul=node(li,'ul');for(const c of children)branch(ul,c)}
  }
  const cover=profile?.files?.[0]
  if(cover)picture(root,cover,profile.title||'Хата').className='cover'

  section(root,'Фото','Додати фото',()=>edit('photo'))
  if(photos.length){
   const grid=node(root,'div',null,'album')
   photos.forEach(({row,file},i)=>{
    const cell=node(grid,'div',null,'albumCell')
    const b=button(cell,'',()=>show(i));picture(b,file,row.text||'Фото '+(i+1))
    if(row.date)node(b,'span',row.date)
   })
  }

  section(root,'Родовід','Додати людину',()=>edit('person'))
  if(people.length){const ul=node(root,'ul',null,'kin');for(const b of kin.roots)branch(ul,b)}

  section(root,'Історія',profile?'Змінити назву, історію чи обкладинку':'Додати назву, історію чи обкладинку',()=>edit('story',profile),profile?'Змінити':'＋')
  if(profile?.text)node(root,'p',profile.text,'lead')
  if(profile)window.FamilyPublication?.offer(root,profile)

  section(later,'Події','Додати подію',()=>edit('event'))
  if(events.length){
   const ol=node(later,'ol',null,'events')
   for(const event of events){
    const li=node(ol,'li')
    if(event.date)node(li,'small',event.date)
    node(li,'strong',event.title)
    if(event.text)node(li,'p',event.text)
    if(event.files?.length)picture(li,event.files[0],event.title)
    button(li,'Змінити',()=>edit('event',event),'familyEdit')
   }
  }
  node(later,'small','Бачите лише ви, у цьому браузері.').className='private'
 }
 return {render,tree}
})()
