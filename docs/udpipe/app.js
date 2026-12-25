const $=id=>document.getElementById(id)
const input=$('input'),go=$('go'),info=$('status'),results=$('results')
const pos={ADJ:'прикметник',ADP:'прийменник',ADV:'прислівник',AUX:'допоміжне дієслово',CCONJ:'сурядний сполучник',DET:'означальне слово',INTJ:'вигук',NOUN:'іменник',NUM:'числівник',PART:'частка',PRON:'займенник',PROPN:'власна назва',PUNCT:'розділовий знак',SCONJ:'підрядний сполучник',SYM:'символ',VERB:'дієслово',X:'інше'}
const rel={root:'корінь',nsubj:'підмет',obj:'прямий додаток',iobj:'непрямий додаток',obl:'непрямий залежний член',advmod:'прислівниковий модифікатор',nmod:'іменний модифікатор',case:'показник відмінка',amod:'означення',punct:'пунктуація',det:'визначник',xcomp:'відкрите доповнення',ccomp:'підрядне доповнення',cc:'сурядний сполучник',conj:'однорідний член',aux:'допоміжне дієслово',cop:'зв’язка',mark:'показник підрядності',advcl:'обставинна частина',acl:'означальна частина',discourse:'дискурсивний елемент',vocative:'звертання',nummod:'кількісне означення',appos:'прикладка',flat:'компонент назви',csubj:'підрядний підмет'}
const feat={Nom:'називний',Gen:'родовий',Dat:'давальний',Acc:'знахідний',Ins:'орудний',Loc:'місцевий',Voc:'кличний',Sing:'однина',Plur:'множина',Masc:'чол. рід',Fem:'жін. рід',Neut:'сер. рід',Past:'минулий час',Pres:'теперішній час',Fut:'майбутній час',Inf:'інфінітив',Imp:'недоконаний вид',Perf:'доконаний вид',Ind:'дійсний спосіб',Cnd:'умовний спосіб',Part:'дієприкметник',Conv:'дієприслівник',Anim:'істота',Inan:'неістота'}
function features(s){
  return s.split('|').map(pair=>{
    const [k,v]=pair.split('=')
    if(k==='Person')return v+'-а особа'
    if(k==='Mood'&&v==='Imp')return 'наказовий спосіб'
    return feat[v]
  }).filter(Boolean).join(' · ')
}
function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag)
  el.textContent=text
  el.className=cls
  parent.append(el)
  return el
}
function render(raw,container){
  for(const block of raw.trim().split(/\n\s*\n/)){
    const rows=block.split('\n').filter(l=>/^\d+\t/.test(l)).map(l=>l.split('\t'))
    const section=add(container,'section')
    add(section,'h2',block.match(/^# text = (.*)$/m)?.[1]||rows.map(r=>r[1]).join(' '))
    const seen=new Set()
    function draw(r,depth){
      const [id,word,lemma,tag,,attrs,head,dep]=r
      if(seen.has(id))return
      seen.add(id)
      const row=add(section,'div','','row')
      const name=add(row,'div','','word')
      name.style.setProperty('--depth',depth)
      if(depth)add(name,'span','↳ ')
      name.append(word)
      add(name,'small',id+' · '+lemma)
      const role=add(row,'div',rel[dep.split(':')[0]]||dep,head==='0'?'root':'')
      const parent=rows.find(t=>t[0]===head)
      add(role,'small',dep+(parent?' → '+parent[1]+' ('+head+')':''))
      const morph=add(row,'div',pos[tag]||tag,'morph')
      add(morph,'small',features(attrs))
      rows.filter(t=>t[6]===id).forEach(t=>draw(t,depth+1))
    }
    rows.filter(t=>t[6]==='0').forEach(t=>draw(t,0))
    rows.forEach(t=>draw(t,0))
  }
  const details=add(container,'details')
  add(details,'summary','Дані моделі у форматі CoNLL-U')
  add(details,'pre',raw)
}
const saved=new Map(samples)
let side=0,last=null
let worker,pending,ready=false,stage=''
const elapsed=t=>Math.round(performance.now()-t)
function finish(){
  pending=null
  $('swap').disabled=go.disabled=input.readOnly=false
  go.textContent='Перекласти'
  for(const b of $('examples').children)b.disabled=false
}
function fail(message){
  worker?.terminate()
  worker=null
  ready=false
  stage=''
  if(pending||!results.childElementCount)info.textContent='Помилка запуску. '+message+' Спробуйте ще раз.'
  finish()
}
function dispatch(){
  if(!ready||!pending)return
  info.textContent='Розбираємо текст…'
  worker.postMessage(pending.value)
}
function display(request,raw,fromSample){
  const output=request.output||replaceForms(request.value,side,raw)
  // If POS resolved a dialect word, show the analysis of the actual translation.
  if(!side&&!request.output&&output.value!==request.value){
    request.output=output
    request.value=output.value
    if(saved.has(request.value))return display(request,saved.get(request.value),fromSample)
    prepare()
    dispatch()
    return
  }
  last=output.value
  const box=add(results,'div','','output')
  const header=add(box,'div','','line')
  add(header,'strong',$('to').textContent)
  const copy=add(header,'button','Копіювати')
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(output.value);copy.textContent='Скопійовано'}
    catch{const range=document.createRange();range.selectNodeContents(answer);getSelection().removeAllRanges();getSelection().addRange(range);copy.textContent='Текст виділено'}
  }
  const answer=add(box,'h2',output.value)
  if(output.value===request.text)add(box,'p','Надійних замін не знайдено.')
  if(output.uncertain.length)add(box,'p','Залишено без змін через контекст або неоднозначність — '+output.uncertain.join(', ')+'.')
  const details=add(results,'details')
  add(details,'summary',side?'Розбір українського оригіналу':'Розбір українського перекладу')
  render(raw,details)
  info.textContent=fromSample?'Збережений розбір UDPipe.':'Від натискання до результату · '+elapsed(request.start)+' мс.'
  finish()
}
function prepare(){
  if(worker)return
  stage='Готуємо UDPipe…'
  if(!results.childElementCount)info.textContent=stage
  try{
    worker=new Worker('parser.js?v=4')
    worker.onerror=()=>fail('Помилка запуску UDPipe.')
    worker.onmessage=({data})=>{
      if(data.error)return fail(data.error)
      if(data.raw)return display(pending,data.raw,false)
      if(data.ready){
        ready=true
        stage=data.cached?'Модель готова з кешу.':'Модель готова.'
        if(pending)return dispatch()
      }else stage=data.stage
      if(!results.childElementCount)info.textContent=stage
    }
  }catch(e){fail(e.message)}
}
function run(){
  const text=input.value.trim()
  if(!text||pending)return
  const start=performance.now()
  results.replaceChildren()
  last=null
  pending={start,text,value:preprocess(text,side)}
  if(saved.has(pending.value))return display(pending,saved.get(pending.value),true)
  $('swap').disabled=go.disabled=input.readOnly=true
  for(const b of $('examples').children)b.disabled=true
  go.textContent='Обробка…'
  info.textContent=stage
  prepare()
  dispatch()
}
input.form.onsubmit=e=>{e.preventDefault();run()}
input.oninput=()=>{
  last=null
  results.replaceChildren()
  if(input.value.trim()&&!saved.has(preprocess(input.value.trim(),side)))prepare()
  info.textContent=stage||'Приклади готові.'
}
function examplesForSide(){
  $('examples').replaceChildren()
  for(const s of examples[side]){
    const b=add($('examples'),'button',s)
    b.type='button'
    b.onclick=()=>{input.value=s;run()}
  }
}
$('swap').onclick=()=>{
  const initial=examples[side].indexOf(input.value)
  side=1-side
  $('from').textContent=side?'Українська':'Гранки-Кути'
  $('to').textContent=side?'Гранки-Кути':'Українська'
  if(last!==null)input.value=last
  else if(initial!==-1)input.value=examples[side][0]
  last=null
  results.replaceChildren()
  info.textContent=stage||'Приклади готові.'
  examplesForSide()
}
examplesForSide()
// Warm up returning visitors without fetching a new model for sample-only visits.
if('caches' in window)caches.has('alivo-uk-iu-v1').then(async exists=>{
  if(exists&&(await (await caches.open('alivo-uk-iu-v1')).keys()).length)prepare()
}).catch(()=>{})
