import {firebaseConfig} from '../dialect/community-config.js'
let connection
async function connect(){
 return connection??=(async()=>{
  const [F,A,D]=await Promise.all(['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/12.6.0/firebase-'+k+'.js')))
  const app=F.getApps().find(a=>a.name==='[DEFAULT]')||F.initializeApp(firebaseConfig)
  const db=D.getFirestore(app),auth=A.getAuth(app)
  await auth.authStateReady()
  return {D,A,db,auth}
 })().catch(e=>{connection=null;throw e})
}
const maxRaw=12000000
const check=ok=>{if(!ok)throw Error('Неприпустима або надто складна модель')}
function validate(plan){
 check(plan.exact===true&&plan.parts?.length<=600&&plan.floors?.length<=10)
 let count=0
 for(const p of plan.parts){
  check(!p.mount||['window','door','balcony'].includes(p.mount.settings?.kind))
  count+=p.kind==='mesh'?p.colors.length:p.count*(p.kind==='log'?44:12)
 }
 check(count<80000)
 for(const f of plan.floors){
  check(f.points.length<=180&&f.inside.length<=300&&f.height<100)
  for(const edge of HouseModel.edges(f))check(edge.w.holes.length<=300)
 }
 // Viewers must never receive executable markup or invalid mesh attributes.
 for(const p of plan.parts)if(p.kind==='mesh'){
  check(p.points.length<=100000&&p.ink.every(v=>Number.isFinite(v)&&Math.abs(v)<100000))
  if(p.opening)check(plan.floors[0].points[p.opening.wall])
 }
 HouseGeometry.validate(plan)
 return plan
}
async function encode(plan){
 const blob=new Blob([HouseGeometry.encode(validate(plan))])
 check(blob.size<=maxRaw)
 const stream=blob.stream().pipeThrough(new CompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
async function decode(bytes){
 const reader=new Blob([bytes.toUint8Array()]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 const chunks=[]
 let size=0
 try{
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.length;check(size<=maxRaw);chunks.push(value)
  }
 }finally{await reader.cancel()}
 const data=JSON.parse(await new Blob(chunks).text(),(k,v)=>{
  check(!['__proto__','constructor','prototype'].includes(k)&&!/[<>"]/.test(k))
  if(typeof v==='string')check(!/[<>"]/.test(v)&&v.length<300)
  return v
 })
 check(data.format==='hranky.hata'&&data.units==='m'&&data.version===2)
 return validate(data.model)
}
const receipt=h=>((globalThis.sand||'')+'dev2.')+'hranky.review.'+h
export async function sendModel(house,original,plan){
 HouseTime.read(house,plan)
 if(!globalThis.CompressionStream)throw Error('Оновіть браузер для стиснення 3D-моделі.')
 const [base,payload]=await Promise.all([encode(original),encode(plan)])
 if(base.length+payload.length>921600)throw Error('Після стиснення дві версії перевищують 900 КіБ. Спростіть модель.')
 const {D,A,db,auth}=await connect()
 const user=auth.currentUser||(await A.signInAnonymously(auth)).user
 const ref=D.doc(D.collection(db,'modelRequests')),batch=D.writeBatch(db)
 batch.set(D.doc(db,'modelLimits',user.uid),{entry:ref.id,at:D.serverTimestamp()})
 batch.set(ref,{uid:user.uid,house,created:D.serverTimestamp(),status:'pending',reason:'',
  base:D.Bytes.fromUint8Array(base),payload:D.Bytes.fromUint8Array(payload)})
 await batch.commit()
 try{localStorage.setItem(receipt(house),ref.id)}catch{}
}
export async function lastDecision(house){
 const id=localStorage.getItem(receipt(house))
 if(!id)return
 const {D,db}=await connect()
 const r=(await D.getDocFromServer(D.doc(db,'modelRequests',id))).data()
 if(!r||r.house!==house)return
 return r.status==='rejected'?'Відхилено · '+r.reason:r.status==='approved'?'Редактор схвалив заявку':'Заявка на розгляді'
}
export async function watchModels(update){
 const edits=import('./approved-edits.js?v=108').catch(()=>null)
 const {D,db}=await connect()
 const plans=new Map(),versions=new Map()
 return D.onSnapshot(D.collection(db,'modelPublished'),snap=>{
  if(snap.metadata.hasPendingWrites)return
  for(const {doc,type} of snap.docChanges()){
   const id=doc.id,token=Symbol()
   versions.set(id,token)
   if(type==='removed'){plans.delete(id);update(plans,id);continue}
   const {payload,entry,published}=doc.data()
   Promise.all([decode(payload),edits]).then(([plan,corrections])=>{
    if(versions.get(id)!==token)return
    HouseTime.read(id,plan)
    const original=plan
    if(corrections&&published)try{
     plan=corrections.workingPlan(id,entry,published.toDate().toISOString(),plan)
    }catch{
     console.warn('Не вдалося застосувати уточнення. Збережено схвалену модель',id)
    }
    plans.set(id,plan);update(plans,id,plan!==original?original:null)
   }).catch(()=>console.warn('Пропущено некоректну модель',id))
  }
 },()=>console.warn('Публічні моделі недоступні. Карта використовує базу та локальні зміни.'))
}
function compare(root,base,proposal){
 const pair=document.createElement('div');pair.className='pair'
 const views=[]
 root.append(pair)
 const observer=new MutationObserver(()=>{
  if(!pair.isConnected){
   observer.disconnect()
   for(const view of views)view.draw.dispose()
  }
 })
 observer.observe(document.body,{childList:true,subtree:true})
 for(const [i,plan] of [base,proposal].entries()){
  const fig=document.createElement('div'),canvas=document.createElement('canvas')
  fig.textContent=i?'Запропонована':'Базова з заявки'
  fig.append(canvas);pair.append(fig)
  views.push({canvas,faces:HouseGeometry.mesh(plan),draw:previewer(canvas)})
 }
 let az=.6,tilt=.48,zoom=1
 function draw(){for(const v of views)v.draw(v.faces,az,tilt,zoom,0,0)}
 for(const {canvas} of views){
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   const a=az,t=tilt,x=e.clientX,y=e.clientY
   canvas.onpointermove=p=>{
    az=a+(p.clientX-x)*.012;tilt=Math.max(.06,Math.min(1.55,t+(p.clientY-y)*.01));draw()
   }
  }
  canvas.onlostpointercapture=()=>canvas.onpointermove=null
 }
 for(const [label,k] of [['−',.8],['＋',1.25],['Весь будинок',0]]){
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>{zoom=k?Math.max(.4,Math.min(12,zoom*k)):1;draw()};root.append(b)
 }
 draw()
}
export async function moderate(D,db,doc,state,action,expected,reason=''){
 const row=doc.data(),pub=D.doc(db,'modelPublished',row.house)
 await D.runTransaction(db,async tx=>{
  const current=(await tx.get(doc.ref)).data(),active=(await tx.get(pub)).data()
  if(current?.status!==state||(active?.entry||'')!==expected)throw Error('changed')
  if(action==='reject')tx.update(doc.ref,{status:'rejected',reason})
  else if(action==='remove'){
   if(active?.entry!==doc.id)throw Error('changed')
   tx.delete(pub)
  }else{
   if(state==='pending')tx.update(doc.ref,{status:'approved',reason:''})
   tx.set(pub,{entry:doc.id,payload:current.payload,published:D.serverTimestamp()})
  }
 })
}
export function reviewModels({D,db,root,note,state,add,button,label}){
 let live=true,serial=0,opened=null,busy=false
 const result=document.getElementById('decisionResult')
 result.hidden=true
 function report(message,kind=''){
  if(!live)return
  result.hidden=false;result.className=kind;result.textContent=message
 }
 const q=D.query(D.collection(db,'modelRequests'),D.where('status','==',state))
 const stop=D.onSnapshot(q,{includeMetadataChanges:true},snap=>{
  if(!live||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return
  const v=++serial
  root.replaceChildren()
  note.textContent=snap.empty?'Тут ще немає моделей.':'Моделей · '+snap.size
  for(const doc of snap.docs.sort((a,b)=>b.data().created.seconds-a.data().created.seconds)){
   const row=doc.data(),item=add(root,'section')
   add(item,'h2',label(row.house))
   add(item,'small','Версія '+HouseTime.identity(row.house).versionId+' · ')
   add(item,'small',row.created.toDate().toLocaleString('uk-UA'))
   if(row.reason)add(item,'p',row.reason)
   const panel=add(item,'div')
   const form=add(item,'div',null,'decision')
   form.hidden=true
   function decide(action,expected){
    if(!live||busy||v!==serial)return
    const reject=action==='reject',remove=action==='remove'
    form.replaceChildren();form.hidden=false
    const name=label(row.house)
    add(form,'strong',reject?'Чому відхиляєте заявку?':remove?'Зняти модель з публікації?':'Опублікувати модель для всіх відвідувачів?')
    add(form,'small',name+(remove?' · На карті залишиться базова версія.':reject?' · Автор побачить пояснення.':' · Оригінал збережеться.'))
    const field=reject?add(form,'textarea'):null
    if(field){field.maxLength=400;field.rows=3;field.placeholder='Причина до 400 символів'}
    const bar=add(form,'div',null,'actions')
    const status=add(form,'div',null,'status')
    status.setAttribute('role','status')
    button(bar,reject?'Підтвердити відхилення':remove?'Підтвердити зняття':'Підтвердити публікацію',async()=>{
     if(!live||busy||v!==serial)return
     const reason=field?.value.trim()||''
     if(reject&&!reason){status.textContent='Вкажіть причину відхилення.';field.focus();return}
     busy=true
     const controls=item.querySelectorAll('button,textarea')
     for(const b of controls)b.disabled=true
     status.textContent='Зберігаємо рішення…'
     report(name+' · Зберігаємо рішення…')
     const timer=setTimeout(()=>{status.textContent='Очікуємо відповіді Firebase. Перевірте з’єднання.'},6500)
     try{
      if(reject)expected=(await D.getDocFromServer(D.doc(db,'modelPublished',row.house))).data()?.entry||''
      if(!live||v!==serial){report('Черга змінилась. Відкрийте заявку ще раз.','error');return}
      await moderate(D,db,doc,state,action,expected,reason)
      if(!live)return
      const msg=reject?'Заявку відхилено.':remove?'Публікацію знято.':state==='approved'?'Версію відновлено.':'Модель схвалено й опубліковано.'
      report(name+' · '+msg,'success')
      form.hidden=true
      if(state==='approved'){panel.replaceChildren();add(panel,'p',msg)}
      else item.remove()
      result.scrollIntoView({block:'nearest'})
     }catch(e){
      const code=e.code||e.message
      const msg=code==='changed'?'Версія вже змінилася. Відкрийте порівняння ще раз.':
       code==='permission-denied'?'Firestore відмовив у записі. Перевірте правила й права редактора.':
       code==='unauthenticated'?'Увійдіть знову через Google.':
       code==='unavailable'?'Firebase недоступний. Перевірте з’єднання.':'Не вдалося підтвердити рішення. Оновіть чергу.'
      status.textContent=msg+' ('+String(code).slice(0,120)+')'
      report(name+' · '+status.textContent,'error')
     }finally{
      clearTimeout(timer);busy=false
      for(const b of controls)b.disabled=false
     }
    },'mint')
    button(bar,'Скасувати',()=>{form.hidden=true;form.replaceChildren()})
    form.scrollIntoView({block:'nearest'})
   }
   const inspect=button(item,'Порівняти 3D-моделі',async()=>{
    if(busy)return
    for(const prompt of root.querySelectorAll('.decision'))prompt.hidden=true
    opened?.replaceChildren();opened=panel
    panel.textContent='Завантажуємо моделі…';inspect.disabled=true
    try{
     const [base,plan,current]=await Promise.all([decode(row.base),decode(row.payload),D.getDocFromServer(D.doc(db,'modelPublished',row.house))])
     if(!live||v!==serial||opened!==panel)return
     const expected=current.data()?.entry||''
     panel.replaceChildren()
     add(panel,'p',HouseTime.describe(HouseTime.read(row.house,plan)))
     add(panel,'small','Тягніть будь-яку модель, щоб обертати обидві.')
     compare(panel,base,plan)
     const actions=add(panel,'div',null,'actions')
     if(state==='pending')button(actions,'Схвалити й опублікувати',()=>decide('publish',expected),'mint')
     if(state==='approved'){
      const active=expected===doc.id
      add(panel,'small',active?'Цю версію зараз видно на карті':'Версія в архіві')
      button(actions,active?'Зняти з публікації':'Відновити версію',()=>decide(active?'remove':'publish',expected),'mint')
     }
    }catch{panel.textContent='Модель не вдалося відкрити. Перевірте дані, WebGL і права доступу.'}
    finally{inspect.disabled=false}
   })
   if(state==='pending')button(item,'Відхилити',()=>decide('reject'))
   item.append(panel,form)
  }
 },()=>{note.textContent='Черга моделей недоступна. Перевірте правила Firestore.'})
 return ()=>{live=false;result.hidden=true;stop()}
}
