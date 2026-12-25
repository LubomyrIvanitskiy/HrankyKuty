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
let worker,started,ready=false
function done(){
  $('assist').disabled=go.disabled=input.readOnly=false
  go.textContent='Розібрати'
  for(const b of $('examples').children)b.disabled=false
}
function fail(message){
  worker?.terminate()
  worker=null
  ready=false
  info.textContent='Не вдалося виконати розбір. '+message+' Перевірте з’єднання й повторіть спробу.'
  done()
}
function run(){
  const text=input.value.trim()
  if(!text||go.disabled)return
  started=performance.now()
  results.replaceChildren()
  $('assist').disabled=go.disabled=input.readOnly=true
  for(const b of $('examples').children)b.disabled=true
  go.textContent='Обробка…'
  info.textContent=ready?'Розбираємо текст…':'Відкриваємо модель (16,93 МБ)…'
  try{
    worker??=new Worker('parser.js?v=2')
    worker.onerror=()=>fail('Помилка запуску UDPipe.')
    const adjusted=$('assist').checked?normalizeDialect(text):{value:text,changes:[]}
    worker.onmessage=({data})=>{
      if(data.error)return fail(data.error)
      if(data.size){
        $('size').textContent=data.size.toLocaleString('uk-UA')+' байтів'
        info.textContent=(data.cached?'З кешу':'Завантажено')+' за '+((performance.now()-started)/1000).toFixed(2)+' с. '
        ready=true
        return
      }
      if(adjusted.changes.length){
        add(results,'strong','Після застосування правил')
        add(results,'p',adjusted.changes.join(' · '))
        render(data.raw,results)
        const before=add(results,'details')
        before.open=true
        add(before,'summary','Без правил · початковий текст')
        render(data.original,before)
      }else{
        if($('assist').checked)add(results,'p','Правила не змінили текст.')
        render(data.raw,results)
      }
      info.textContent=(info.textContent.startsWith('Розбираємо')?'':info.textContent)+(data.original?'Два розбори за ':'Розбір за ')+data.ms.toFixed(1)+' мс.'
      done()
    }
    worker.postMessage({text,value:adjusted.value})
  }catch(e){fail(e.message)}
}
input.form.onsubmit=e=>{e.preventDefault();run()}
input.oninput=()=>{results.replaceChildren();info.textContent=ready?'Модель готова.':'Модель — 16,93 МБ.'}
$('assist').onchange=()=>{if(results.childElementCount)run()}
for(const s of [input.value,'Дочку любить мати.','Ви вже змучилися?','Вже сти сі змучили?','Вони сі друт.','Нігди під ноги сі не диве.','Нім я сі подивила.']){
  const b=add($('examples'),'button',s)
  b.type='button'
  b.onclick=()=>{input.value=s;run()}
}
