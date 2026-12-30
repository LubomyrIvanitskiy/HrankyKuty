'use strict'
const $=id=>document.getElementById(id), M=HouseModel, sheet=$('sheet'), scene=$('scene')
const tools=[
 ['pick','Вибір','M5 3L20 13L13 14L10 21Z'],
 ['wall','Стіна','M3 7H21V17H3Z M7 7V17M12 7V17M17 7V17'],
 ['window','Вікно','M4 4H20V20H4Z M12 4V20 M4 11H20'],
 ['door','Двері','M4 21V4H18V21M2 21H22M14 13h1'],
 ['balcony','Балкон','M2 19H22M3 9H21M5 9V19M10 9V19M15 9V19M20 9V19M7 7V3H17V7'],
 ['floor','Поверх','M2 8L12 3L22 8L12 13Z M2 12L12 17L22 12 M2 16L12 21L22 16'],
 ['roof','Дах','M2 14L12 4L22 14M5 12V20H19V12'],
 ['parts','Деталі','M3 18L11 3L21 19Z M11 3L13 16L3 18M13 16L21 19']
]
$('tools').innerHTML=tools.map(([key,label,d])=>`<button data-tool="${key}"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>${label}</button>`).join('')
const embedded=parent!==window, send=(type,data)=>parent.postMessage({type,data},location.origin)
const sampleMode=!embedded&&new URLSearchParams(location.search).has('sample')
function sample(){
 const m=M.create([[0,0],[11,0],[11,6],[0,6]])
 Object.assign(m,{rise:2.45,cover:'tile',roof:'#994630',color:'#eee0c3',eaves:.55,chimney:true,gutters:true,plinth:.28,baseColor:'#837769'})
 const f=m.floors[0]
 f.cover='plank';f.floorColor='#ba8a5f'
 const win=t=>({kind:'window',width:1.28,height:1.58,sill:.82,t,color:'#688899',frame:'#316659',style:'six'})
 f.walls[2].holes=[win(.14),win(.34),{kind:'door',width:1.08,height:2.2,sill:0,t:.56,color:'#905732',frame:'#664330',style:'glass',porch:'canopy'},win(.84)]
 for(const i of [1,3])f.walls[i].holes=[win(.31),win(.69)]
 f.walls[0].holes=[win(.2),win(.8)]
 const w=M.wall(.14)
 w.holes.push({kind:'door',width:.85,height:2.06,sill:0,t:.44,color:'#946446'})
 f.inside.push({a:[3,0],b:[3,6],w},{a:[6.3,0],b:[6.3,6],w:structuredClone(w)})
 return m
}
const key=sampleMode?((globalThis.sand||'')+'dev2.')+'house-editor.sample.v1':((globalThis.sand||'')+'dev2.')+'house-editor.demo.v1'
let model,original,saved,level=0,mode='pick',index=-1,hole=-1,start=null,drag=null
let panX=0,panY=0
let camera,three=false,az=.52,tilt=.59,zoom=1,cut=false,render,faces
let past=[],future=[],timer
const floor=()=>model.floors[level],edges=()=>M.edges(floor()),selected=()=>edges()[index]
const snap=n=>Math.round(n*10)/10,fmt=n=>+n.toFixed(2)
function error(msg){
 clearTimeout(timer);$('tip').className='error';$('tip').textContent=msg
 timer=setTimeout(hint,2800)
}
function hint(){
 clearTimeout(timer);$('tip').className=''
 if(pickedPanels){$('tip').textContent='Торкніться частин деталі · ще раз, щоб зняти вибір';return}
 if(placement){
  const {operation,kind}=placement
  const what=operation==='copy'?'копії':kind==='gate'?'воріт':kind==='balcony'?'балкона':kind==='window'?'вікна':'дверей'
  $('tip').textContent='Торкніться поверхні · точка дотику — центр '+what
  return
 }
 if(three&&document.body.classList.contains('folded')){
  $('tip').textContent='Один палець — зсув · два — поворот, нахил і масштаб';return
 }
 if(three&&mode==='parts'&&model.parts?.[partId]?.mount&&!vertices){
  $('tip').textContent='Тягніть по площині · «Перенести» для іншої поверхні';return
 }
 const o=mode==='parts'&&model.parts?.[partId]?.opening
 if(mode==='floor'){$('tip').textContent='Вибрано '+(level+1)+'-й поверх із '+model.floors.length;return}
 if(model.exact&&mode==='roof'){$('tip').textContent='Звис вимірюється по горизонталі від краю даху';return}
 if(model.exact&&!three){$('tip').textContent='Тягніть двері чи вікно вздовж стіни';return}
 if(mode==='parts'&&!vertices&&!o){$('tip').textContent='Один палець — зсув · два — поворот, нахил і масштаб';return}
 if(o&&!vertices){$('tip').textContent=o.kind==='door'?'Тягніть двері вздовж стіни':'Тягніть вікно вздовж стіни або вгору й униз';return}
 if(model.exact&&model.parts.some(p=>p.opening)&&partId===0){$('tip').textContent='Тягніть вікно чи двері · двома пальцями рухайте камеру';return}
 $('tip').textContent=mode==='parts'&&model.parts?.[partId]?.kind==='mesh'?'Тягніть червону точку по '+ 'XYZ'[dimension]+' · торкніться грані для вибору':three?(['window','door','balcony'].includes(mode)&&index<0?'Торкніться стіни для розміщення':'Тягніть для зсуву · два пальці для обертання'):({
 pick:index<0?'Торкніться стіни або потягніть за кут':hole<0?'Потягніть кінці стіни, щоб змінити план':'Посуньте отвір уздовж стіни',
 wall:start?'Вкажіть кінець стіни':'Проведіть стіну або вкажіть дві точки',
 window:'Торкніться стіни, де буде вікно',door:'Торкніться стіни, де будуть двері',
 balcony:index<0?'Торкніться зовнішньої стіни':'Потягніть балкон уздовж стіни',
 floor:'Кожен поверх має власний план',roof:'Перейдіть у 3D, щоб оглянути дах'
 })[mode]
}
let datedVersion=false,revision,checkingScope=false
const scopePrompt=$('scopePrompt')
function scopeBusy(busy){
 checkingScope=busy
 for(const k of ['correct','rebuild','scopeBack'])$(k).disabled=busy
}
function askScope(){
 scopeBusy(true)
 $('scopeHint').textContent='Звіряємо версії…'
 $('rebuildHint').textContent=revision.label==='Сьогодні'?'Тільки сучасний зріз. Попередні роки збережуться.':'Від '+revision.label+' року до наступної зміни деталі.'
 for(const k of ['correct','rebuild'])$(k).querySelector('b').textContent=''
 scopePrompt.showModal()
 send('scopes',{before:JSON.parse(saved),after:{...model,version:2}})
}
$('scopeBack').onclick=()=>scopePrompt.close()
scopePrompt.oncancel=e=>{if(checkingScope)e.preventDefault()}
for(const k of ['correct','rebuild'])$(k).onclick=()=>{
 if(checkingScope)return
 scopeBusy(true)
 savingDraft=datedVersion
 $('scopeHint').textContent='Зберігаємо вибрані зрізи…'
 send('commitScope',k)
}
let reviewHouse,submitting=false
function reviewMessage(msg){
 $('receipt').textContent=msg
 $('tip').textContent=msg
}
const modelAPI=()=>import('../map/models.js?v=main1')
const promptBox=$('reviewPrompt')
let savingDraft=false,afterSave=false,lastSent
function changedModel(){
 const base=structuredClone(original)
 separateDetails(base,original,detailRanges)
 splitBalconyDoor(base)
 return JSON.stringify(model)!==JSON.stringify(base)
}
function showReview(title,text,action,back){
 $('reviewTitle').textContent=title
 $('reviewText').textContent=text
 $('reviewSend').hidden=!action
 $('reviewSend').textContent=action||''
 $('reviewBack').textContent=back
 $('reviewBack').classList.toggle('primary',!action)
 if(!promptBox.open)promptBox.showModal()
 $('reviewTitle').focus()
}
function offerModel(local=false){
 if(!reviewHouse||submitting||placement)return
 afterSave=local
 const note=local?'Зміни збережено лише в цьому браузері. Редактор їх ще не бачить. ':''
 showReview('Запропонувати зміни до публікації?',note+(datedVersion?'Версія за '+HouseTime.identity(reviewHouse).period+' рік. На розгляд надійде лише цей зріз. ':'Редактор перевірить модель. ')+'Зміни з’являться на карті для всіх лише після схвалення.',
  'Надіслати на розгляд',local?'Залишити лише в браузері':'Назад')
}
function dismissReview(){
 if(submitting||savingDraft)return
 promptBox.close()
 if(afterSave)send('close')
}
promptBox.oncancel=e=>{e.preventDefault();dismissReview()}
$('reviewBack').onclick=dismissReview
$('reviewSend').onclick=async()=>{
 if(submitting||savingDraft)return
 submitting=true
 $('reviewBack').disabled=$('submitModel').disabled=$('save').disabled=true
 showReview('Надсилаємо модель…','Дочекайтеся підтвердження.',null,'Готово')
 try{
  const copy=structuredClone(model)
  await (await modelAPI()).sendModel(reviewHouse,original,copy)
  lastSent=JSON.stringify(copy)
  const message='Редактор отримав модель на розгляд. Зміни з’являться на карті для всіх після схвалення.'
  reviewMessage(message)
  showReview('Надіслано на розгляд',message,null,'Готово')
 }catch(e){
  const reason=e.code==='permission-denied'?'Спробуйте ще раз за хвилину.':
   /^(Після стиснення|Оновіть браузер|Неприпустима)/.test(e.message)?e.message:'Перевірте з’єднання з інтернетом.'
  showReview('Не вдалося надіслати',(afterSave?'Копія збережена в браузері. ':'')+reason,'Спробувати ще раз',afterSave?'Залишити лише в браузері':'Назад')
 }finally{
  submitting=false
  $('reviewBack').disabled=$('submitModel').disabled=false
  $('save').disabled=!!placement
 }
}
$('submitModel').onclick=()=>{
 if(!reviewHouse)return
 if(!changedModel())return reviewMessage('Спершу внесіть зміни в модель.')
 if(lastSent===JSON.stringify(model))return reviewMessage('Цю версію вже надіслано на розгляд.')
 offerModel()
}
// The original balcony entrance was drawn as three consecutive rectangles
// inside the facade. Match their coordinates in the local frame, even on
// painted drafts, and split them only in the editable copy.
function splitBalconyDoor(m){
 const shell=m.parts?.[0],outline=m.floors[0].points
 if(!m.exact||shell?.kind!=='mesh'||shell.opening||outline.length<6)return
 const a=outline[5],b=outline[6]||outline[0],len=M.length(a,b)
 if(len<1)return
 const u=(b[0]-a[0])/len,v=(b[1]-a[1])/len
 const panels=[[.753,.834,.086,.86,3.18],[.761,.826,.102,.98,3.08],[.758,.83,.12,2.58,2.64]]
 function matches(first,[left,right,depth,low,high]){
  return [[left,low],[right,low],[right,high],[left,low],[left,high],[right,high]].every(([t,h],j)=>{
   const [x,y,z]=shell.points[shell.indices[first*3+j]]
   return Math.abs(z-h)<.002&&Math.abs((x-a[0])*u+(y-a[1])*v-t*len)<.002
    &&Math.abs(Math.abs((y-a[1])*u-(x-a[0])*v)-depth)<.002
  })
 }
 for(let first=0;first<=shell.colors.length-6;first++){
  if(!panels.every((panel,k)=>matches(first+2*k,panel)))continue
  G.groupOpenings(m,[{wall:5,kind:'door',t:.7935,half:.0405*len,low:.86,high:3.18,first,end:first+6}])
  if(shell.skin)m.parts[0].skin=m.parts[1].skin=shell.skin
  return
 }
}
const timeBox=$('timeBox')
function showTime(){
 timeBox.hidden=datedVersion||!reviewHouse
 if(datedVersion||!reviewHouse)return
 const t=HouseTime.read(reviewHouse,model)
 $('versionCode').textContent=t.versionId
 for(const k of ['buildingId','yardId','built','changed','demolished','source','validFrom','validTo'])$('life-'+k).value=t[k]??''
 $('life-range').hidden=t.period==null||t.period<1739
 $('life-preview').textContent=t.validFrom!=null?'Вигляд у '+t.validFrom+'–'+t.validTo+' рр.':'Лише цей зріз'
 $('life-buildingId').readOnly=t.period===null
 $('life-demolished').parentElement.hidden=t.period===null
 $('life-approximate').checked=!!t.approximate
}
timeBox.onchange=()=>{
 const t=HouseTime.identity(reviewHouse)
 for(const k of ['buildingId','yardId','source'])t[k]=$('life-'+k).value.trim()
 for(const k of ['built','changed','demolished','validFrom','validTo']){
  const input=$('life-'+k)
  t[k]=input.validity.badInput?NaN:input.value===''?null:Number(input.value)
 }
 t.approximate=$('life-approximate').checked
 try{
  // Complete the pair before committing. Save validates pending input too.
  if((t.validFrom==null)!==(t.validTo==null)){
   $('life-preview').textContent='Заповніть обидва роки або очистьте обидва поля.'
   return
  }
  const value=HouseTime.read(reviewHouse,{timeline:t})
  edit(()=>{model.timeline=value})
 }catch(e){showTime();error(e.message)}
}
function load(data){
 revision=data.revision
 datedVersion=!!data.dated
 $('reset').hidden=datedVersion||!!revision?.hasActions
 reviewHouse=embedded&&data.original.exact?data.house:null
 if(reviewHouse)modelAPI().then(api=>api.lastDecision(reviewHouse)).then(msg=>{
  if(msg&&!lastSent)reviewMessage(msg)
 }).catch(()=>{})
 $('submitModel').hidden=!reviewHouse||!!placement
 vertices=false;partId=faceId=0;original=data.original
 model=structuredClone(data.model||original)
 detailRanges=data.details||[]
 separateDetails(model,original,detailRanges)
 splitBalconyDoor(model)
 saved=JSON.stringify(model)
 if(model.exact)three=true
 $('title').textContent=data.title||'Моя хата'
 $('close').hidden=!embedded
 refresh(true)
}
const state=()=>structuredClone({model,level,partId,faceId,vertices,mode})
function clear(){pickedPanels=null;index=hole=-1;start=null;mode='pick'}
function restore(s){
 placement=null
 model=s.model;level=s.level;clear()
 partId=s.partId??0;faceId=s.faceId??0;vertices=!!s.vertices
 if(s.mode==='parts'||s.mode==='roof')mode=s.mode
 refresh(true)
}
function commit(before){
 if(revision){
  const seen=new Set()
  for(const p of model.parts||[]){
   if((!p.historyId&&!before.model.parts?.some(old=>old.kind===p.kind&&old.name===p.name))||
      (p.historyId&&seen.has(p.historyId)))p.historyId=crypto.randomUUID()
   if(p.historyId)seen.add(p.historyId)
  }
 }
 try{G.validate(model)}catch(e){restore(before);error(e.message);return}
 if(JSON.stringify(before.model)!==JSON.stringify(model)){
  past.push(before);if(past.length>(model.exact?8:60))past.shift();future=[]
 }
 refresh()
}
function edit(fn){const before=state();try{fn();commit(before)}catch(e){restore(before);error(e.message)}}
$('undo').onclick=()=>{if(past.length){future.push(state());restore(past.pop())}}
$('redo').onclick=()=>{if(future.length){past.push(state());restore(future.pop())}}
function confirmAction(text,action){
 const dlg=document.querySelector('dialog')
 dlg.querySelector('p').textContent=text;dlg.returnValue=''
 dlg.onclose=()=>{if(dlg.returnValue==='yes')action()};dlg.showModal()
}
function closeApp(){
 if(placement)return cancelPlacement()
 const done=()=>send('close')
 if(JSON.stringify(model)===saved)done()
 else confirmAction('Закрити без збереження змін?',done)
}
$('close').onclick=closeApp
$('save').onclick=()=>{
 try{
  if(!datedVersion&&reviewHouse&&($('life-validFrom').value==='')!==($('life-validTo').value===''))throw Error('Заповніть обидва роки або очистьте обидва поля.')
  G.validate(model)
  if(revision&&JSON.stringify(model)!==saved)return askScope()
  if(reviewHouse&&lastSent!==JSON.stringify(model)&&changedModel()){
   if(JSON.stringify(model)===saved)return offerModel(true)
   savingDraft=true
   showReview('Зберігаємо зміни…','Записуємо копію в цьому браузері.',null,'Зачекайте')
   $('reviewBack').disabled=true
   send('saveDraft',{...model,version:2})
  }
  else if(!datedVersion&&embedded&&JSON.stringify(model)===saved)send('close')
  else if(embedded)send('save',{...model,version:2})
  else{localStorage.setItem(key,JSON.stringify(model));saved=JSON.stringify(model);$('tip').textContent='План збережено в цьому браузері'}
 }catch(e){error(e.message)}
}
$('reset').onclick=()=>confirmAction('Прибрати локальні зміни цієї хати? На карті буде видно схвалену версію або оригінал.',()=>{
 if(embedded)send('reset')
 else{localStorage.removeItem(key);past=[];future=[];level=0;clear();load({original})}
})
function floorPanel(){
 clear();mode='floor';vertices=false;partId=faceId=0;cut=false
 setPanel(true);$('props').parentElement.scrollTop=0
}
$('level').onchange=e=>{
 level=+e.target.value
 if(mode==='floor')floorPanel()
 else{clear();if(three)cut=true;partId=faceId=0}
 refresh(true)
}
function changeFloor(remove){
 const update=()=>edit(()=>{
  G.changeFloor(model,level,remove)
  level=remove?Math.max(0,level-1):model.floors.length-1
  floorPanel();camera=null
 })
 if(remove)confirmAction('Видалити '+(level+1)+'-й поверх разом із його вікнами й дверима? Дію можна скасувати.',update)
 else update()
}
$('add').onclick=()=>changeFloor(false)
$('stopPlacement').onclick=cancelPlacement
$('tools').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return
 if(three&&['window','door','balcony'].includes(btn.dataset.tool)){
  if(placement?.kind===btn.dataset.tool)return cancelPlacement()
  return startPlacement(btn.dataset.tool)
 }
 placement=null
 clear();mode=btn.dataset.tool
 if(mode==='floor'&&model.exact&&three)level=model.parts[partId]?.opening?openingLevel(model.parts[partId].opening):model.floors.length-1
 if(mode==='floor')floorPanel()
 if(mode==='wall')three=false
 if(mode==='parts'){if(!model.exact)three=true;cut=false;$('props').parentElement.scrollTop=0}
 setPanel(['roof','floor','parts'].includes(mode))
 if(mode==='roof')cut=false
 refresh()
}
function refresh(fit=false){
 showTime()
 if(mode!=='parts'||partId!==0||vertices||placement||!three)pickedPanels=null
 if(model.exact){cut=false;if(mode!=='floor'&&!(three&&mode==='roof'))mode='parts'}
 $('stopPlacement').hidden=!placement
 $('save').disabled=!!placement
 $('submitModel').hidden=!reviewHouse||!!placement
 $('drawer').disabled=!!placement
 $('meshMode').disabled=!!placement
 $('cut').disabled=!!placement
 if(!three||mode!=='parts')vertices=false
 $('meshMode').hidden=!three||mode!=='parts'||model.parts?.[partId]?.kind!=='mesh'
 $('meshMode').setAttribute('aria-checked',String(vertices))
 $('meshMode').classList.toggle('active',vertices)
 $('meshMode').textContent=(vertices?'☑ ':'☐ ')+'Трикутники'
 if(mode==='parts')cut=false
 for(const b of $('tools').children)b.hidden=!!model.exact&&!(['parts','floor'].includes(b.dataset.tool)||three&&['window','door','balcony','roof'].includes(b.dataset.tool))
 $('level').hidden=!!model.exact&&mode!=='floor'&&(three||model.floors.length===1)
 $('add').hidden=!!model.exact&&mode!=='floor'
 $('add').disabled=!!placement||model.floors.length>=10
 $('level').disabled=!!placement
 $('wire').replaceChildren()
 $('level').innerHTML=model.floors.map((_,i)=>`<option value="${i}">${i+1} поверх</option>`).join('')
 $('level').value=level;$('undo').disabled=!!placement||!past.length;$('redo').disabled=!!placement||!future.length
 for(const b of $('tools').children)b.classList.toggle('active',b.dataset.tool===(placement?.kind||mode))
 $('plan').className=three?'':'active';$('view').className=three?'active':''
 sheet.toggleAttribute('hidden',three);scene.hidden=$('cut').hidden=!three;$('scale').hidden=three;if(model.exact)$('cut').hidden=true
 $('cut').textContent=cut?'Весь будинок':'Лише поверх '+(level+1)
 if(fit)camera=null
 if(!three&&index>=0&&!drag)setPanel(true)
 $('drawer').title='Налаштування'
 if(mode==='parts'&&model.parts?.[partId]?.kind==='mesh'&&faceId>=model.parts[partId].colors.length)faceId=0
 hint();properties();faces=null;draw()
}
function properties(){
 const f=floor(),edge=selected(),h=edge?.w.holes[hole],out=$('props')
 const prevScroll=out.parentElement.scrollTop,prevTitle=$('caption').textContent?.split(' · ')[0]
 out.replaceChildren()
 const heading=s=>{$('caption').textContent=s}
 function field(name,obj,k,min,max,step=.05){
  const label=document.createElement('label'),el=document.createElement('input')
  label.textContent=name;label.append(el);out.append(label)
  if(min===undefined){el.type='color';el.value=obj[k]||({floorColor:'#d6bd96',frame:'#f9f3de',baseColor:'#827669'})[k]||model.color}
  else{el.type='number';el.min=min;el.max=max;el.step=step;el.value=fmt(obj[k]??0)}
  el.onchange=()=>{
   if(el.value===''||min!==undefined&&(+el.value<min||+el.value>max)){el.value=obj[k];return error('Допустимо від '+min+' до '+max+' м')}
   edit(()=>obj[k]=min===undefined?el.value:+el.value)
  }
 }
 function action(name,fn,red=false){
  const b=document.createElement('button');b.textContent=name;b.className=red?'danger':'';b.onclick=()=>edit(fn);out.append(b)
 }
 const finishes={plaster:'Штукатурка',brick:'Лицева цегла',wood:'Дошка',siding:'Сайдинг'}
 const paints={brick:'#b46346',wood:'#ae7547',siding:'#98acaa',plaster:'#e3d5b9',block:'#c8c5b9',concrete:'#a4a39b',drywall:'#e5dfd0'}
 function choose(name,obj,k,options,defaultKey,onChange){
  const label=document.createElement('label'),el=document.createElement('select')
  label.textContent=name;label.className='choice';label.append(el);out.append(label)
  el.dataset.prop=k
  for(const [value,text] of Object.entries(options))el.add(new Option(text,value))
  el.value=obj[k]||defaultKey
  el.onchange=()=>edit(()=>{obj[k]=el.value;onChange?.(el.value)})
  if(['finish','cover','rail','style','porch','material'].includes(k)){
   const gallery=document.createElement('div')
   gallery.className='gallery'
   const title=document.createElement('span');title.textContent=name
   label.replaceWith(title,gallery);title.className='legend';el.hidden=true;gallery.append(el)
   for(const [value,text] of Object.entries(options)){
    const btn=document.createElement('button'),sample=document.createElement('i')
    btn.type='button';sample.className=k+' '+(value==='tile'&&obj===f?'floorTile':value);btn.append(sample,text)
    btn.setAttribute('aria-pressed',String(value===el.value));btn.title=text
    btn.onclick=()=>{el.value=value;el.onchange()}
    gallery.append(btn)
   }
   const active=gallery.querySelector('[aria-pressed=true]')
   if(active)gallery.scrollLeft=active.offsetLeft-gallery.clientWidth/2+active.offsetWidth/2
  }
 }
 function openingControls(h,entry,mapped=false){
  const custom=mapped?{original:'Як на карті'}:{}
  if(h.kind==='window')choose('Рама',h,'style',{...custom,single:'Суцільна',double:'Подвійна',cross:'З фрамугою',six:'На шість шибок'},'double')
  else{
   choose('Полотно',h,'style',{...custom,plain:'Гладке',panel:'Фільончасте',glass:'Зі склом'},'plain')
   if(entry)choose('Вхід',h,'porch',{...custom,none:'Без сходів',steps:'Сходи',canopy:'Ґанок',veranda:'Зі склом'},'none')
  }
  field('Колір рами',h,'frame')
  field('Ширина, м',h,'width',.25,12);field('Висота, м',h,'height',.25,8)
  field(h.kind==='window'?'Колір скла':'Колір полотна',h,'color')
 }
 if(mode==='floor'){
  heading('Поверх '+(level+1)+' з '+model.floors.length)
  function control(name,remove){
   const b=document.createElement('button');b.textContent=name;b.className=remove?'danger':''
   b.onclick=()=>changeFloor(remove);out.append(b)
  }
  if(model.floors.length<10)control('＋ Додати поверх',false)
  if(model.floors.length>1)control('Видалити поверх',true)
  if(model.exact){
   const note=document.createElement('div');note.style.gridColumn='1 / -1'
   note.textContent='Виберіть поверх угорі. Новий поверх копіює вибраний і з’являється під дахом. Вхід зі сходами залишається внизу.'
   out.append(note);return
  }
 }
 if(mode==='parts')workshop(out,heading,field,action,choose,openingControls)
 else if(mode==='roof'){
  if(model.exact){
   heading('Дах · Звиси')
   const o=model.overhang
   if(!o){
    const n=G.roofEdges(model.parts[0]).length
    if(!n||n>1500){out.textContent='Не вдалося визначити контур даху цієї моделі.';return}
    action('＋ Додати звиси 50 см',()=>{
     delete model.noAutoEaves
     model.overhang={front:.5,back:.5,left:.5,right:.5,equal:true,thickness:.15,soffit:3,tint:'#af825b',gutters:false}
    })
    out.lastElementChild.style.gridColumn='1 / -1'
   }else{
    const sides={front:'Передній',back:'Задній',left:'Лівий',right:'Правий'}
    function uniform(v){for(const key in sides)o[key]=v}
    if(o.equal){
     field('З усіх боків, м',{get width(){return o.front},set width(v){uniform(v)}},'width',0,1.5,.01)
     action('Окремо для кожного боку',()=>o.equal=false)
    }else{
     for(const [k,label] of Object.entries(sides))field(label+' звис, м',o,k,0,1.5,.01)
     action('Однаковий звис з усіх боків',()=>{uniform(o.front);o.equal=true})
     out.lastElementChild.style.gridColumn='1 / -1'
    }
    field('Товщина, м',o,'thickness',.02,.5,.01)
    field('Колір підшивки',o,'tint')
    choose('Підшивка',{lining:String(o.soffit)},'lining',{0:'Гладка',3:'Дошки',13:'Штукатурка',24:'Бляха'},'3',v=>{
     o.soffit=Number(v);o.tint=G.finishes[o.soffit][1]
    })
    action(o.gutters?'Зняти ринви':'＋ Ринви',()=>o.gutters=!o.gutters)
    action('Прибрати звиси',()=>{delete model.overhang;model.noAutoEaves=true},true)
   }
   out.parentElement.scrollTop=prevTitle==='Дах'?prevScroll:0
   return
  }
  roofOptions(action)
  if(model.customRoof){heading('Дах за точками');return}
  heading(model.rise?'Двосхилий дах':'Плаский дах')
  choose('Покрівля',model,'cover',{plain:'Гладка',metal:'Фальцева бляха',tile:'Черепиця',slate:'Шифер'},'plain',v=>model.roof={metal:'#527373',tile:'#b45435',slate:'#797f86',plain:'#526b6d'}[v])
  field('Колір даху',model,'roof')
  field('Підйом, м',model,'rise',0,12,.1)
  field('Звис, м',model,'eaves',0,1.5)
  action(model.chimney?'Зняти комин':'＋ Комин',()=>model.chimney=!model.chimney)
  action(model.gutters?'Зняти ринви':'＋ Ринви',()=>{model.gutters=!model.gutters;if(model.gutters&&!model.eaves)model.eaves=.42})
  action('Повернути 90°',()=>model.axis=1-model.axis)
  action(model.rise?'Плаский':'Двосхилий',()=>model.rise=model.rise?0:2)
 }else if(edge&&mode==='balcony'&&edge.w.balcony){
  const B=edge.w.balcony,l=M.length(edge.a,edge.b)
  heading('Балкон · '+fmt(B.width*B.depth)+' м²')
  choose('Перила',B,'rail',{metal:'Металеві',wood:'Дерев’яні',solid:'Парапет',none:'Без перил'},'metal',v=>B.color={metal:'#344442',wood:'#976038',solid:'#d6c7ad',none:'#344442'}[v])
  if(B.rail!=='none')field('Колір перил',B,'color')
  field('Ширина, м',B,'width',.5,Math.min(20,fmt(l)))
  field('Глибина, м',B,'depth',.3,5)
  if(B.rail!=='none')field('Перила, м',B,'height',.5,2)
  field('До центра, м',{get x(){return B.t*l},set x(x){B.t=x/l}},'x',0,l,.01)
  field('Плита',B,'floorColor')
  action('До стіни',()=>{mode='pick'})
  action('Видалити',()=>{delete edge.w.balcony;clear()},true)
 }else if(h){
  heading(h.kind==='door'?'Двері':'Вікно')
  mountActions(out,h.kind,{wall:index,level,hole},()=>{edge.w.holes.splice(hole,1);clear()})
  openingControls(h,level===0&&index<f.points.length)
  if(h.kind==='window')field('Підвіконня, м',h,'sill',0,6)
  const l=M.length(edge.a,edge.b)
  field('До центра, м',{get x(){return h.t*l},set x(x){h.t=x/l}},'x',0,l,.01)

 }else if(edge){
  const {a,b,w}=edge,l=M.length(a,b),outer=index<f.points.length
  heading(outer?'Зовнішня стіна':'Перегородка')
  choose('Тип стіни',w,'role',{bearing:'Несуча',partition:'Перегородка',self:'Самонесуча'},outer?'bearing':'partition',v=>w.width={bearing:.38,partition:.12,self:.25}[v])
  choose('Матеріал',w,'material',{default:'Як на плані',brick:'Цегла',block:'Газоблок',wood:'Брус',concrete:'Бетон',drywall:'Гіпсокартон'},'default',v=>{
   w.color=paints[v]||null
   if(outer)w.finish=v==='default'?'inherit':'bare'
  })
  if(outer)choose('Фасад стіни',w,'finish',{inherit:'Як у будинку',bare:'Без оздоблення',...finishes},'inherit',v=>w.color=(v==='bare'?paints[w.material]:paints[v])||null)
  if(outer&&l>=.5)action(w.balcony?'Балкон':'＋ Балкон',()=>attach(index,.5))
  field('Довжина, м',{get x(){return l},set x(x){b.splice(0,2,...M.mix(a,b,x/l))}},'x',.2,120,.01)
  field('Товщина, м',w,'width',.05,1,.01);field('Колір',w,'color')
  if(outer&&!w.balcony){
   action('Додати кут',()=>{
    if(w.holes.some(h=>Math.abs(h.t-.5)*l<h.width/2))return error('Спершу пересуньте отвір із середини стіни')
    const next=structuredClone(w)
    next.holes=next.holes.filter(h=>h.t>.5);next.holes.forEach(h=>h.t=2*h.t-1)
    w.holes=w.holes.filter(h=>h.t<=.5);w.holes.forEach(h=>h.t*=2)
    f.points.splice(index+1,0,M.mix(a,b,.5));f.walls.splice(index+1,0,next)
   })
   if(f.points.length>3&&!w.holes.length)action('Прибрати кут',()=>{f.points.splice(index,1);f.walls.splice(index,1);clear()},true)
  }else if(!outer)action('Видалити',()=>{f.inside.splice(index-f.points.length,1);clear()},true)
 }else{
  heading('Поверх '+(level+1)+' · '+fmt(Math.abs(M.area(f.points)))+' м²')
  choose('Фасад будинку',model,'finish',finishes,'plaster',v=>model.color=paints[v])
  field('Колір фасаду',model,'color')
  choose('Підлога',f,'cover',{plain:'Гладка',tile:'Плитка',plank:'Дошка',laminate:'Ламінат',concrete:'Бетон'},'plain',v=>f.floorColor={plain:'#d6bd96',tile:'#c8ccc1',plank:'#bd8956',laminate:'#d3a96c',concrete:'#aaa9a3'}[v])
  field('Колір підлоги',f,'floorColor')
  field('Висота, м',f,'height',1.8,9,.1)
  field('Цоколь, м',model,'plinth',0,1)
  field('Колір цоколя',model,'baseColor')
  if(!embedded){
   const link=document.createElement('a');link.href=sampleMode?'./':'?sample=1'
   link.textContent=sampleMode?'Мій план':'Зразок хати';out.append(link)
  }
  action('До даху',()=>{mode='roof';cut=false})


 }
 out.parentElement.scrollTop=prevTitle===$('caption').textContent?.split(' · ')[0]?prevScroll:0
}
function draw(){
 if(!model)return
 if(three){
  try{render??=previewer(scene);faces??=G.mesh(model,cut?level:null);render(faces,az,tilt,zoom,panX,panY);wire()}
  catch(e){if(!model.exact){three=false;refresh()}error(e.message)}
  return
 }
 const W=sheet.clientWidth,H=sheet.clientHeight
 if(!W||!H)return
 const f=floor(),p=f.points
 if(!camera){
  const all=edges().flatMap(e=>e.w.balcony?[e.a,e.b,...M.deck(f,e)]:[e.a,e.b])
  const lo=[0,1].map(i=>Math.min(...all.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...all.map(p=>p[i])))
  const s=Math.max(.1,Math.min((W-105)/(hi[0]-lo[0]),(H-100)/(hi[1]-lo[1])))
  camera={s,x:W/2-9-s*(hi[0]+lo[0])/2,y:H/2-s*(hi[1]+lo[1])/2}
 }
 const {s,x,y}=camera
 const xy=([a,b])=>[x+s*a,y+s*b],g=s<12?5:s>100?.5:1
 $('scale').textContent='Сітка · '+g+' м'
 let html=`<defs><pattern id="grid" x="${x}" y="${y}" width="${s*g}" height="${s*g}" patternUnits="userSpaceOnUse"><path d="M0 ${s*g}V0H${s*g}" stroke="#cdd3c9" fill="none" stroke-width="1.3"/></pattern></defs>
 <rect width="100%" height="100%" fill="url(#grid)"/><polygon fill="#fffdf4" fill-opacity=".77" points="${p.map(xy).join(' ')}"/>`
 const line=(a,b,c,d)=>html+=`<path d="M${xy(a)}L${xy(b)}" stroke="${c}" stroke-width="${d}"/>`
 const dot=(a,r=5)=>html+=`<circle cx="${xy(a)[0]}" cy="${xy(a)[1]}" r="${r}" stroke="#a04229" stroke-width="2" fill="white"/>`
 edges().forEach(({a,b,w},i)=>{
  const wide=Math.max(5,w.width*s),l=M.length(a,b),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l
  if(w.balcony){
   const deck=M.deck(f,{a,b,w}),active=i===index&&mode==='balcony'
   html+=`<polygon points="${deck.map(xy).join(' ')}" fill="${active?'#edd4b3':'#e2dfce'}" stroke="${active?'#b84926':'#21493f'}" stroke-width="2"/>`
   if(w.balcony.rail!=='none')line(deck[2],deck[3],active?'#b84926':'#21493f',4)
  }
  const color=i===index?'#b84926':'#21493f'
  line(a,b,color,wide)
  const holes=model.exact?planOpenings(i):w.holes
  holes.forEach((h,j)=>{
   const from=M.mix(a,b,h.t-h.width/(2*l)),to=M.mix(a,b,h.t+h.width/(2*l))
   const activeHole=model.exact?h.id===partId:i===index&&j===hole
   const c=activeHole?'#cf592a':h.kind==='window'?'#40839a':'#926234'
   line(from,to,'#fffef9',wide+1)
   if(h.kind==='door'){
    const end=[from[0]-dy*h.width,from[1]+dx*h.width]
    line(from,end,c,3)
    html+=`<path d="M${xy(end)}A${h.width*s} ${h.width*s} 0 0 0 ${xy(to)}" fill="none" stroke="${c}" stroke-dasharray="3 2" stroke-width="1.5"/>`
   }else{line(from,to,c,wide);line(from,to,'#ddf6fa',wide*.47)}
   if(activeHole)dot(M.mix(a,b,h.t),6)
  })
  if(l*s>54||i===index){
   let [u,v]=xy(M.mix(a,b,.5)),side=i<p.length?Math.sign(M.area(p)):1
   const B=w.balcony,active=B&&mode==='balcony'&&i===index
   if(active)[u,v]=xy(M.mix(a,b,B.t))
   const offset=active?wide/2+B.depth*s+12:B?-wide/2-16:wide/2+14
   u+=dy*side*offset;v-=dx*side*offset
   const angle=Math.atan2(dy,dx)*180/Math.PI
   html+=`<text transform="translate(${u} ${v}) rotate(${Math.abs(angle)>90?angle+180:angle})" fill="${color}" stroke="#f8f7ee" stroke-width="4" paint-order="stroke" font-size="12" text-anchor="middle" dy="4">${fmt(active?B.width:l)} м</text>`
  }
 })
 if(mode==='pick'&&hole<0){
  p.forEach(a=>dot(a,4))
  if(selected()){dot(selected().a,7);dot(selected().b,7)}
 }
 if(start)dot(start,7)
 if(drag?.line&&drag.moved){
  const a=start||drag.line,b=drag.end
  line(a,b,'#b84926',5);dot(a,6);dot(b,6)
  $('tip').textContent=fmt(M.length(a,b))+' м · відпустіть, щоб додати'
 }
 sheet.innerHTML=html
}
const limitZoom=v=>Math.min(24,Math.max(.3,v))
const limitTilt=v=>Math.max(.08,Math.min(Math.PI/2,v))
function changeZoom(k,x=0,y=0){
 if(three){
  const next=limitZoom(zoom*k)
  panX=x+(panX-x)*next/zoom;panY=y+(panY-y)*next/zoom;zoom=next
 }
 else{
  if(camera.s*k>650&&k>1||camera.s*k<1&&k<1)return
  camera.s*=k;camera.x+=(sheet.clientWidth/2-camera.x)*(1-k);camera.y+=(sheet.clientHeight/2-camera.y)*(1-k)
 }
 draw()
}
$('plus').onclick=()=>changeZoom(1.25);$('minus').onclick=()=>changeZoom(.8)
$('fit').onclick=()=>{panX=panY=0;zoom=1;az=.52;tilt=.59;camera=null;draw()}
$('meshMode').onclick=()=>{vertices=!vertices;setPanel(true);$('props').parentElement.scrollTop=0;refresh()}
$('plan').onclick=()=>{
 placement=null
 if(model.exact){const o=model.parts[partId]?.opening;if(o)level=openingLevel(o)}
 else if(mode==='parts')clear()
 three=false;setPanel(false);refresh()
}
function openingLevel(o){
 if(model.storeyHeight)return Math.max(0,Math.min(model.floors.length-1,Math.floor(((o.high+o.low)/2-.1)/model.storeyHeight)))
 let z=0
 const i=model.floors.findIndex(f=>(z+=f.height)>(o.high+o.low)/2)
 return i<0?model.floors.length-1:i
}
function planOpenings(i){
 const list=[]
 model.parts.forEach(({opening:o},id)=>{
  if(o&&o.wall===i&&openingLevel(o)===level)list.push({id,kind:o.kind,t:o.at/o.length,width:2*o.half})
 })
 return list
}
function beginPlanOpening(e){
 const p=local(e)
 let best=18
 edges().forEach(({a,b},i)=>{
  for(const h of planOpenings(i)){
   const q=M.mix(a,b,h.t),d=M.length(q,p)*camera.s
   if(d>=best)continue
   best=d;drag.planId=h.id
  }
 })
 if(drag.planId==null)return
 const item=model.parts[drag.planId],o=item.opening,at=o.at
 drag.before=state()
 drag.assembly=(dx,dy)=>{
  partId=drag.planId;faceId=0
  const stop=G.moveOpening(model,item,at+(dx*o.axis[0]+dy*o.axis[1])/camera.s,o.low)
  $('tip').textContent=stop==='edge'?'Край стіни':stop?'Зайнято · виберіть край стіни':'Від кута · '+fmt(o.at)+' м'
  faces=null
 }
}
$('view').onclick=()=>{three=true;setPanel(false);refresh()}
$('cut').onclick=()=>{cut=!cut;refresh()}
function local(e){
 const r=sheet.getBoundingClientRect()
 return [(e.clientX-r.left-camera.x)/camera.s,(e.clientY-r.top-camera.y)/camera.s]
}
function nearest(p,skip=-1){
 let best={d:Infinity}
 edges().forEach(({a,b,w},i)=>{
  if(i===skip)return
  const hit=M.project(p,a,b)
  if(hit.d<best.d)best={...hit,i,a,b,w}
 })
 return best
}
function magnet(p,skip=-1){
 const hit=nearest(p,skip)
 if(hit.d*(camera?.s||1)<10){
  for(const end of [hit.a,hit.b])if(M.length(end,p)*camera.s<10)return end.slice()
  return hit.q
 }
 return p.map(snap)
}
function align(a,p){
 const q=magnet(p)
 if(!a)return q
 const near=nearest(q)
 const axis=Math.abs(q[0]-a[0])<Math.abs(q[1]-a[1])?0:1
 if(Math.abs(q[axis]-a[axis])*camera.s<8){
  const delta=near.b[axis]-near.a[axis]
  if(near.d<.0001&&Math.abs(delta)>.001){
   const t=(a[axis]-near.a[axis])/delta
   if(t>=0&&t<=1)return M.mix(near.a,near.b,t)
  }else if(near.d>.0001)q[axis]=a[axis]
 }
 return q
}
function attach(i,t){
 setPanel(true)
 const e=edges()[i],l=M.length(e.a,e.b)
 if(i>=floor().points.length||l<.5)return
 const width=Math.min(3,Math.floor(l*100)/100),r=width/(2*l)
 e.w.balcony??={t:Math.max(r,Math.min(1-r,t)),width,depth:1.3,rail:'metal',height:1.05,color:'#344442',floorColor:'#bfaf95'}
 clear();index=i;mode='balcony';camera=null
}
function balconyAt(p){
 return edges().findIndex(e=>{
  if(!e.w.balcony)return false
  const [a,b,c,d]=M.deck(floor(),e)
  return M.project(p,a,b).d+M.project(p,c,d).d<=M.length(a,d)+.001
 })
}
function tap(p){
 const hit=nearest(p),{a,b,i,t,w}=hit
 const balcony=balconyAt(p)
 if((mode==='pick'||mode==='balcony')&&balcony>=0&&hit.d*(camera?.s||1)>5){
  clear();index=balcony;mode='balcony';refresh();return
 }
 if(mode==='balcony'&&index<0){
  if(hit.d*(camera?.s||1)>20||i>=floor().points.length||M.length(a,b)<.5)return error('Оберіть зовнішню стіну від 0,5 м')
  edit(()=>attach(i,t));return
 }
 if(mode==='wall'){
  const q=align(start,p)
  if(!start){start=q;hint();draw();return}
  if(M.length(start,q)<.25)return error('Вкажіть іншу точку')
  edit(()=>{floor().inside.push({a:start,b:q,w:M.wall(.12)});clear();index=edges().length-1})
  return
 }
 if(hit.d*(camera?.s||1)>20){
  if(mode==='door'||mode==='window')return error('Оберіть точку на стіні')
  clear();refresh();return
 }
 const l=M.length(a,b)
 if(mode==='door'||mode==='window'){
  setPanel(true)
  const door=mode==='door',width=door?.9:1.2
  if(l<width)return error('Замало місця на стіні')
  const clamped=Math.min(1-width/(2*l),Math.max(width/(2*l),t))
  edit(()=>{
   w.holes.push({kind:mode,t:clamped,width,sill:door?0:.9,height:door?2.1:1.3,color:door?'#965532':'#83b7c7'})
   clear();index=i;hole=w.holes.length-1
  })
  return
 }
 clear();index=i;hole=w.holes.findIndex(h=>Math.abs(t-h.t)*l<=h.width/2+3/camera.s);refresh()
}
function selectFace(obj,open=true){
 clear()
 if(obj){
  level=obj.level
  if(obj.kind==='wall'||obj.kind==='balcony'){
   index=obj.index;hole=obj.hole??-1
   if(obj.kind==='balcony')mode='balcony'
  }else mode=obj.kind
 }
 if(open&&obj)setPanel(true)
}
function beginScene(e){
 if(!render?.pick)return
 const r=scene.getBoundingClientRect()
 if(!placement&&!document.body.classList.contains('folded'))startVertex(e.clientX-r.left,e.clientY-r.top)
 const obj=drag.hit=render.pick(e.clientX-r.left,e.clientY-r.top)
 if(placement||document.body.classList.contains('folded'))return
 // An unselected opening is a pan target until the user taps to select it.
 if(obj?.kind==='part'&&(mode!=='parts'||partId!==obj.index))return
 const assembly=obj?.kind==='part'&&model.parts?.[obj.index]
 if(assembly?.mount&&!vertices){
  const slideMount=Mounts.drag(assembly,render.project)
  if(!slideMount)return
  drag.before=state()
  drag.assembly=(dx,dy)=>{
   partId=obj.index;faceId=obj.face;mode='parts'
   slideMount(dx,dy);faces=null
  }
  return
 }
 if(assembly?.opening&&!vertices&&!drag.vertex){
  const o=assembly.opening,a=render.project([0,0,0]),b=render.project([...o.axis,0])
  const x=b[0]-a[0],y=b[1]-a[1],up=render.project([0,0,1])[1]-a[1]
  if(Math.abs(x)<2)return
  const at=o.at,low=o.low
  drag.before=state()
  drag.assembly=(dx,dy)=>{
   if(partId!==obj.index){partId=obj.index;faceId=obj.face;vertices=false;hint()}
   const along=o.kind==='window'?dx/x:(dx*x+dy*y)/(x*x+y*y)
   const stop=G.moveOpening(model,assembly,at+along,low+(Math.abs(up)>2?(dy-along*y)/up:0))
   $('tip').textContent=stop==='edge'?'Край стіни':stop?'Зайнято · тягніть далі або поміняйте місцями':'Тягніть тло для зсуву камери'
   faces=null
  }
  return
 }
 if(!obj||obj.hole==null&&obj.kind!=='balcony')return
 if(obj.level!==level||index!==obj.index||(obj.kind==='balcony'?mode!=='balcony':hole!==obj.hole))return
 const {a,b,w}=M.edges(model.floors[obj.level])[obj.index]
 const p=render.project([...a,0]),q=render.project([...b,0])
 const x=q[0]-p[0],y=q[1]-p[1],sq=x*x+y*y
 if(sq<400)return
 const item=obj.kind==='balcony'?w.balcony:w.holes[obj.hole]
 drag.before=state()
 const up=render.project([...a,1])
 drag.slide={item,x,y,sq,start:item.t,r:item.width/(2*M.length(a,b)),sill:item.sill,up:up[1]-p[1]}
}
function slide(dx,dy){
 const {item,x,y,sq,start,r}=drag.slide
 const t=Math.min(1-r,Math.max(r,start+(item.kind==='window'&&Math.abs(x)>20?dx/x:(dx*x+dy*y)/sq)))
 const previous=item.t,oldSill=item.sill
 item.t=t
 if(item.kind==='window'&&Math.abs(drag.slide.up)>4){
  const delta=(dy-(item.t-start)*y)/drag.slide.up
  item.sill=Math.max(0,Math.min(model.floors[drag.hit.level].height-item.height,fmt(drag.slide.sill+delta)))
 }
 try{G.validate(model)}catch{item.t=previous;if(item.kind==='window')item.sill=oldSill;return}
 faces=null
}
function sceneTap(hit){
 if(placement)return placeOnSurface(hit)
 if(pickedPanels){
  if(hit?.kind!=='part'||hit.index!==0)return error('Виберіть поверхню тієї самої хати')
  const ids=surfacePatch(model.parts[0],hit.face).faces
  const remove=pickedPanels.has(hit.face)
  for(const id of ids)remove?pickedPanels.delete(id):pickedPanels.add(id)
  refresh();return
 }
 if(hit?.kind==='eaves'){clear();mode='roof';setPanel(true);refresh();return}
 if(hit?.kind==='part'){
  const keep=vertices
  usePart(hit.index,hit.face||0);vertices=keep
  const p=model.parts[partId]
  if(p.kind==='mesh'){
   $('props').parentElement.scrollTop=0
   const dist=p.indices.slice(3*faceId,3*faceId+3).map(i=>Math.hypot(...p.points[i].map((v,j)=>v-hit.point[j])))
   corner=dist.indexOf(Math.min(...dist))
  }
  refresh();return
 }
 if(hit&&['window','door','balcony'].includes(mode)&&index<0&&hit.kind==='wall'){
  level=hit.level
  const edge=edges()[hit.index],q=M.project(hit.point,edge.a,edge.b).q
  tap(q);return
 }
 selectFace(hit);refresh()
}
function setPanel(open){
 document.body.classList.toggle('folded',!open)
 $('drawer').setAttribute('aria-expanded',String(open))
 if(model)hint()
}
$('drawer').onclick=()=>setPanel(document.body.classList.contains('folded'))
new ResizeObserver(()=>{camera=null;draw()}).observe(document.querySelector('main'))

function orbitButton(e){
 return three&&e.pointerType==='mouse'&&(e.button===2||e.button===0&&e.shiftKey)
}
function down(e){
 if(drag)return
 e.currentTarget.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,az,tilt,panX,panY,cam:{...camera}}
 if(orbitButton(e)){
  drag.orbit=true
  drag.anchor=render?.anchor(scene.clientWidth/2,scene.clientHeight/2)
  return
 }
 if(three){beginScene(e);return}
 if(model.exact){beginPlanOpening(e);return}
 if(!three&&mode==='wall')drag.line=magnet(local(e))
 if(!three&&(mode==='pick'||mode==='balcony')){
  const q=local(e),i=balconyAt(q)
  if(i>=0&&nearest(q).d*camera.s>5){drag.deck=i;drag.before=state();return}
 }
 if(three||mode!=='pick')return
 const p=local(e),hit=nearest(p)
 let dist=14
 edges().forEach(({a,b},i)=>{
  for(const q of [a,b]){
   const d=M.length(p,q)*camera.s
   if(d<dist){dist=d;drag.point=q;drag.index=i}
  }
 })
 if(!drag.point&&hit.d*(camera?.s||1)<16){
  const h=hit.w.holes.findIndex(h=>Math.abs(h.t-hit.t)*M.length(hit.a,hit.b)<=h.width/2)
  if(h>=0){drag.index=hit.i;drag.hole=h}
 }
 if(drag.index!=null)drag.before=state()
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 if(drag.assembly)drag.assembly(dx,dy)
 else if(drag.vertex)drag.vertex(dx,dy)
 else if(three&&drag.slide)slide(dx,dy)
 else if(three&&drag.orbit){
  az=drag.az+dx*.005;tilt=limitTilt(drag.tilt+dy*2.65/scene.clientHeight)
  if(drag.anchor)[panX,panY]=drag.anchor(az,tilt,zoom)
 }
 else if(three){panX=drag.panX+dx;panY=drag.panY+dy}
 else if(drag.deck!=null){
  mode='balcony';hole=-1;index=drag.deck
  const {a,b,w}=selected(),B=w.balcony,r=B.width/(2*M.length(a,b))
  B.t=Math.max(r,Math.min(1-r,M.project(local(e),a,b).t))
 }
 else if(drag.line)drag.end=align(start||drag.line,local(e))
 else if(drag.point){
  index=drag.index;hole=-1
  drag.point.splice(0,2,...(index>=floor().points.length?magnet(local(e),index):local(e).map(snap)))
 }else if(drag.hole!=null){
  index=drag.index;hole=drag.hole
  const {a,b,w}=selected(),h=w.holes[hole],r=h.width/(2*M.length(a,b))
  h.t=Math.max(r,Math.min(1-r,M.project(local(e),a,b).t))
 }else{camera.x=drag.cam.x+dx;camera.y=drag.cam.y+dy}
 draw()
}
scene.oncontextmenu=e=>e.preventDefault()
for(const el of [sheet,scene]){
 const fingers=new Map()
 let gesture
 function pair(){
  const [a,b]=fingers.values(),r=el.getBoundingClientRect()
  return {x:(a[0]+b[0])/2-r.left,y:(a[1]+b[1])/2-r.top,d:Math.max(14,M.length(a,b)),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}
 }
 function startPair(){
  const r=el.getBoundingClientRect()
  gesture={...pair(),scale:three?zoom:camera.s,ox:three?r.width/2+panX:camera.x,oy:three?r.height/2+panY:camera.y,az,tilt}
  if(three)gesture.anchor=render?.anchor(gesture.x,gesture.y)
 }
 el.onpointerdown=e=>{
  if((e.button!==0&&!orbitButton(e))||fingers.size>=2)return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===1){down(e);return}
  el.setPointerCapture(e.pointerId)
  const first=drag
  drag=null
  if(first?.before){model=first.before.model;level=first.before.level;faces=null;properties();hint()}
  if(first&&!three){az=first.az;tilt=first.tilt}
  draw();startPair()
 }
 el.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size<2){move(e);return}
  const p=pair(),g=gesture
  if(three){
   zoom=limitZoom(g.scale*p.d/g.d)
   az=g.az+p.angle-g.angle
   tilt=limitTilt(g.tilt+(p.y-g.y)*2.65/el.clientHeight)
   if(g.anchor)[panX,panY]=g.anchor(az,tilt,zoom)
   else{
    panX=g.x+(g.ox-g.x)*zoom/g.scale-el.clientWidth/2
    panY=g.y+(g.oy-g.y)*zoom/g.scale-el.clientHeight/2
   }
  }else{
   const scale=Math.min(650,Math.max(.1,g.scale*p.d/g.d)),factor=scale/g.scale
   Object.assign(camera,{s:scale,x:p.x+(g.ox-g.x)*factor,y:p.y+(g.oy-g.y)*factor})
  }
  draw()
 }
 el.onpointerup=e=>{
  if(!fingers.delete(e.pointerId))return
  if(three&&fingers.size===1&&!drag){
   // Resume panning after a pinch without selecting or dragging a part on release.
   const [[id,[x,y]]]=fingers
   drag={id,x,y,panX,panY,az,tilt,moved:true}
   return
  }
  if(!drag||e.pointerId!==drag.id)return
  const d=drag;drag=null
  if(three){
   if(d.orbit)return
   if(!d.moved)sceneTap(d.hit)
   else if(d.assembly){usePart(d.hit.index,d.hit.face);$('props').parentElement.scrollTop=0;commit(d.before)}
   else if(d.vertex)commit(d.before)
   else if(d.slide){selectFace(d.hit);commit(d.before)}
   else if(model.parts?.[partId]?.opening)properties()
   return
  }
  if(model.exact){
   if(d.planId!=null){
    mode='parts';partId=d.planId;faceId=0;setPanel(true);$('props').parentElement.scrollTop=0
    if(d.moved)commit(d.before);else refresh()
   }else if(!d.moved)setPanel(false)
   return
  }
  if(!d.moved)tap(local(e))
  else if(d.line){start??=d.line;tap(local(e))}
  else if(d.before)commit(d.before)
 }
 el.onpointercancel=el.onlostpointercapture=e=>{if(!fingers.delete(e.pointerId))return;if(drag?.before)restore(drag.before);drag=null}
 el.onwheel=e=>{
  e.preventDefault()
  if(!three)return changeZoom(e.deltaY>0?.9:1.1)
  const r=el.getBoundingClientRect()
  const delta=Math.max(-.65,Math.min(.65,e.deltaY*(e.deltaMode?.04:.0015)))
  changeZoom(Math.exp(-delta),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 }
}
window.onresize=()=>{camera=null;draw()}
window.onkeydown=e=>{
 if(!model||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&placement){cancelPlacement();return}
 if(e.key==='Escape'&&model.exact){if(embedded)closeApp();return}
 if(e.key==='Escape'){if(mode!=='pick'||index>=0||three){three=false;clear();refresh()}else if(embedded)closeApp()}
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
}
if(embedded){
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent)return
  if(e.data?.type==='load')load(e.data.data)
  if(e.data?.type==='choices'&&scopePrompt.open){
   scopeBusy(false)
   $('scopeHint').textContent='Вибрано · '+revision.label+'. Нижче вказані зрізи, які зміняться.'
   for(const k of ['correct','rebuild']){
    const choice=e.data.data[k]
    $(k).querySelector('b').textContent=choice.summary||choice.error
    $(k).disabled=!!choice.error
   }
   return
  }
  if(scopePrompt.open){
   if(e.data?.type==='cancel'){if(!checkingScope)scopePrompt.close();return}
   if(['draftSaved','error'].includes(e.data?.type)){scopeBusy(false);scopePrompt.close()}
  }
  if(e.data?.type==='cancel')return promptBox.open?dismissReview():closeApp()
  if(savingDraft&&['draftSaved','error'].includes(e.data?.type)){
   savingDraft=false
   $('reviewBack').disabled=false
   if(e.data.type==='error')return showReview('Не вдалося зберегти',e.data.data,null,'Назад')
   saved=JSON.stringify(model)
   return offerModel(true)
  }

  if(e.data?.type==='error')error(e.data.data)
 })
 send('ready')
}else{
 let data
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 three=sampleMode
 if(sampleMode){az=.39;tilt=.41}
 load({title:sampleMode?'Зразок хати':'Моя хата',original:sampleMode?sample():M.create(),model:data})
}
