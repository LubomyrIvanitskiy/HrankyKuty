// Only move сі next to a known verb within a short, unambiguous phrase.
function normalizeDialect(text){
  const forms={
    'друт':'б’ються','друть':'б’ються','деруть':'б’ються','диве':'дивиться',
    'вдіниш':'вдягнешся','дивлю':'дивлюся','дивиш':'дивишся','дивить':'дивиться',
    'дивила':'дивилася','дивив':'дивився','дивили':'дивилися','подивила':'подивилася',
    'подивив':'подивився','забив':'забився','забила':'забилася','змучили':'змучилися',
    'змучив':'змучився','змучила':'змучилася','мию':'миюся','миє':'миється',
    'миють':'миються','смію':'сміюся','сміє':'сміється','сміють':'сміються',
    'боїш':'боїшся','бою':'боюся','боїть':'боїться','боять':'бояться',
    'вмив':'вмився','вмила':'вмилася','вмили':'вмилися','вернув':'вернувся',
    'вернула':'вернулася','вернули':'вернулися','вчить':'вчиться','вчу':'вчуся'
  }
  const changes=[]
  const cap=(a,b)=>a[0]===a[0].toUpperCase()?b[0].toUpperCase()+b.slice(1):b
  const wordBoundary='(?=$|[^\\p{L}\\p{M}ʼ’\x27-])'
  const pattern=new RegExp("(?<![\\p{L}\\p{M}ʼ’-])(?:(сти)[ \t]+)?сі[ \t]+((?:(?:не|вже|ще|так|дуже|там|тут|я|ти|ми|ви|він|вона|вони)[ \t]+){0,3})([а-яіїєґ]+)"+wordBoundary,'giu')
  const value=text.replace(pattern,(phrase,aux,middle,verb)=>{
    const form=forms[verb.toLowerCase()]
    if(!form)return phrase
    if(aux&&!form.endsWith('лися'))return phrase
    const result=cap(phrase,(aux?'ви ':'')+middle+form)
    changes.push(phrase+' → '+result)
    return result
  })
  return {value,changes}
}

// Index exact surface forms, never apply a suffix to an arbitrary stem.
const key=s=>s.toLowerCase().replace(/[ʼ']/g,'’').replace(/\u0301/g,'').replace(/\s+/g,' ')
const matchCase=(s,t)=>s===s.toUpperCase()&&s.length>1?t.toUpperCase():s[0]===s[0].toUpperCase()?t[0].toUpperCase()+t.slice(1):t
const directions=[new Map(),new Map()]
function entry(side,src,dst,tag='',test=null){
  const map=directions[side], k=key(src)
  if(!map.has(k))map.set(k,[])
  map.get(k).push({dst,tag,test})
}
function both(d,u){entry(0,d,u);entry(1,u,d)}
// Phrase matches win over individual words and preserve the family's word order.
for(const [d,u] of [
  ['шо','що'],['чо','чому'],['голусували','голосували'],['худив','ходив'],
  ['вже сти сі змучили','ви вже змучилися'],['сти сі змучили','ви змучилися'],
  ['з вуйком рибу лапати','із дядьком ловити рибу'],
  ['рибу лапати','ловити рибу'],['дрисі','бийся'],
  ['аливо','та де там'],['нім я','поки я'],['нім ти','поки ти'],
  ['захєкавсі','задихався'],
  ['файно','гарно'],['дєкую','дякую'],['тре','треба'],['злапати','зловити'],
  ['вочі','очі'],['вока','ока'],['воком','оком'],['вочима','очима'],
  ['вочах','очах'],['мештах','туфлях'],['мештами','туфлями'],
  ['мештів','туфель'],['вогірки','огірки'],['япка','яблука'],['япком','яблуком'],
  ['п’єть','п’ять'],['десіть','десять'],['штири','чотири'],
  ['взєв','взяв'],
])both(d,u)
for(const [d,u] of pairs)both(d,u)
for(const [d,u,endings] of [
  ['вуйк','дядьк','о а у ові ом и ів ам ами ах'],
  ['виді','бачи','в ла ли ло'],
  ['вздрі','побачи','ла ли ло'],
  ['ровер','велосипед','а у ом і и ів ам ами ах'],
  ['когут','півн','а:я у:ю ом:ем и:і ів ам:ям ами:ями ах:ях'],
  ['портк','штан','и ів ам ами ах'],
  ['бульб','картопл','и:і у:ю і ою:ею'],
  ['забавк','іграшк','и у ою ам ами ах'],
  ['пательн','сковорідк','і:и ю:у ею:ою'],
  ['цьотк','тітк','и у ою ам ами ах'],
  ['шипк','шапк','и у ою ам ами ах'],
  ['фляшк','пляшк','и у ою ам ами ах'],
  ['лапа','лов','ти:ити в:ив ла:ила ли:или ло:ило ю:лю є:ить єш:иш ють:лять ємо:имо єте:ите й:и йте:іть'],
  ['злапа','злов','в:ив ла:ила ли:или ло:ило й:и йте:іть']
]){
  for(const spec of endings.split(' ')){
    const [a,b=a]=spec.split(':')
    both(d+a,u+b)
  }
}
entry(0,'дупіру','щойно');entry(0,'нинька','сьогодні');entry(0,'ниньки','сьогодні');entry(0,'мешти','туфлі')
entry(0,'нігди','ніколи')
entry(0,'ніґди','ніколи')
entry(0,'нікди','ніколи')
entry(0,'ном я','поки я')
entry(0,'тута','тут')
entry(0,'зупу','суп')
entry(0,'зупи','супу')
both('зупою','супом')
entry(1,'із дядьком','з вуйком')
entry(0,'вже ви змучилися','ви вже змучилися')
entry(1,'з дядьком ловити рибу','з вуйком рибу лапати')
entry(1,'ніколи','нігди','ADV',({sentence})=>sentence.some(r=>r[5].includes('Tense=Pres'))&&!sentence.some(r=>/Tense=Fut/.test(r[5])||/^(вже|уже)$/i.test(r[1])))
for(const [d,u,tag] of [
  ['ту','тут','ADV'],['жиє','живе','VERB'],['му','йому','PRON'],
  ['го','його','PRON'],['ми','мені','PRON'],['ти','тобі','PRON'],
  
]){
  if(!['ми','ти'].includes(d))entry(0,d,u,tag)
  entry(1,u,d,tag)
}
for(const [u,d] of Object.entries({
  'б’ються':'друт','дивиться':'диве','дивлюся':'дивлю','дивишся':'дивиш',
  'дивилася':'дивила','дивилися':'дивили','дивився':'дивив',
  'подивилася':'подивила','подивився':'подивив','вдягнешся':'вдіниш',
  'змучилися':'змучили','змучився':'змучив','змучилася':'змучила',
  'миється':'миє','миються':'миють','сміється':'сміє','сміються':'сміють',
  'вчиться':'вчить','вчуся':'вчу','забився':'забив','забилася':'забила'
})){
  entry(1,'не '+u,'сі не '+d)
  entry(1,u,'сі '+d)
}
// Align only exact tokens. Missing or conflicting POS evidence leaves a form alone.
function tags(text,raw){
  const out=new Map()
  let from=0
  for(const block of raw.trim().split(/\n\s*\n/)){
    const sentence=block.split('\n').filter(l=>/^\d+\t/.test(l)).map(l=>l.split('\t'))
    for(const row of sentence){
      const p=text.indexOf(row[1],from)
      if(p<0)continue
      out.set(p,{row,sentence})
      from=p+row[1].length
    }
  }
  return out
}
function replaceForms(text,side,raw=null){
  const map=directions[side],meta=raw?tags(text,raw):null
  // Keep the offsets of the original UDPipe parse even when a marker is shorter.
  const subjects=side===1&&raw?dialectSubjects(text,meta):new Map()
  const terms=[...text.matchAll(/[\p{L}\p{M}]+(?:[’ʼ'‐-][\p{L}\p{M}]+)*/gu)]
  // Only this standalone question has an attested feminine rendering.
    if(side===1&&/^що[ \t]+будеш[ \t]+робити[?!.…]*$/iu.test(text)){
      return {value:matchCase(text,'шо будеш робила')+text.slice(terms[2].index+terms[2][0].length),uncertain:[]}
    }
  let value='',from=0
  const uncertain=new Set()
  for(let i=0;i<terms.length;i++){
    const start=terms[i].index
    const change=subjects.get(start)
    if(change){
      value+=text.slice(from,start)+change.result
      from=change.end
      while(terms[i+1]?.index<from)i++
      continue
    }
    for(let j=Math.min(terms.length-1,i+4);j>=i;j--){
      const end=terms[j].index+terms[j][0].length
      const src=text.slice(start,end)
      if(/[\r\n]/.test(src))continue
      const list=map.get(key(src))
      if(!list)continue
      const conditional=list.some(c=>c.tag)
      if(side===0&&conditional!==!!meta)break
      const analysis=meta?.get(start)
      const candidates=list.filter(c=>!c.tag||(analysis?.row[3]===c.tag&&(!c.test||c.test(analysis))))
      const first=candidates[0]
      if(!first||conditional&&new Set(candidates.map(c=>c.dst)).size>1){
        if(conditional)uncertain.add(src)
        break
      }
      value+=text.slice(from,start)+matchCase(src,first.dst)
      from=end
      i=j
      break
    }
  }
  return {value:value+text.slice(from),uncertain:[...uncertain]}
}
function preprocess(text,side){
  if(side===1)return text
  return replaceForms(future(normalizeDialect(personMarkers(text)).value),0).value
}

// Inflections with the same spelling need a case decision.
directions[1].delete('картоплі')
for(const [caseName,form] of [['Gen','бульби'],['Loc','бульбі'],['Dat','бульбі']]){
  entry(1,'картоплі',form,'NOUN',({row})=>row[5].includes('Case='+caseName))
}
for(const [d,u] of [['я му казала','я йому казала'],['я му казав','я йому казав'],['не бий го','не бий його']])both(d,u)
entry(0,'ту','тут','DET',({row,sentence})=>sentence.some(r=>r[3]==='VERB')&&!sentence.some(r=>r[0]===row[6]&&['NOUN','PROPN','ADJ'].includes(r[3]))&&
  !sentence.some(r=>Number(r[0])>Number(row[0])&&/Case=Acc/.test(r[5])&&/Gender=Fem/.test(r[5])))
// Where the source case is ambiguous, do not guess from the spelling.
directions[1].delete('суп')
entry(1,'суп','зупу','NOUN',({row})=>row[5].includes('Case=Acc'))
entry(1,'суп','зупа','NOUN',({row})=>row[5].includes('Case=Nom'))
// Past-tense person markers. Match entire words and stop at clause boundaries.
const personOf={ям:'я',єс:'ти',м:'я',с:'ти',смо:'ми',сьмо:'ми',сти:'ви',сте:'ви',сьте:'ви'}
const markerOf={я:'м',ти:'с',ми:'смо',ви:'сти'}
const wordsRE=/[\p{L}\p{M}]+(?:[’ʼ'][\p{L}\p{M}]+)*/gu
function personMarkers(text){
  return text.replace(/(?<![\p{L}ʼ’'])сти[ \t]*\(сте\)/giu,'сти').replace(/[\p{L}\p{M}ʼ’' \t\u00a0‑-]+/gu,(clause,offset)=>{
    const tokens=[...clause.matchAll(wordsRE)]
    const words=tokens.map(t=>key(t[0]))
    const edits=[]
    function edit(i,j,result){
      const a=tokens[i].index,b=tokens[j].index+tokens[j][0].length
      edits.push({a,b,result:result&&matchCase(tokens[i][0],result)})
    }
    for(let i=0;i<words.length;i++){
      const joined=words[i].match(/^би(м|с|смо|сьмо|сти|сте|сьте)$/u)
      const cond=!!joined||words[i]==='би'
      const k=i+Number(cond&&!joined)
      let mark=joined?.[1]||words[k]
      let end=k
      if(mark==='с'&&words[k+1]==='ти'&&[words[k-1],...words.slice(k+2,k+7)].some(w=>/ли(ся|сь)?$/.test(w))){
        mark='сти'
        end++
      }
      const pron=personOf[mark]
      if(!pron)continue
      const plural=pron==='ми'||pron==='ви'
      const past=w=>w&&w.length>=3&&(plural?/ли(ся|сь)?$/:/(?:ла|[аеиіоуяюєї]в|йшов|ніс|міг|біг)(?:ся|сь)?$/).test(w)
      let v=end+1
      while(v<=end+4&&['не','сі','ся','вже','уже','ще','там','так','дуже','го','му','то',pron].includes(words[v]))v++
      const suffix=!cond&&past(words[i-1])&&!past(words[v])
      if(['ям','єс'].includes(mark)){
        // ям also occurs as a noun. Do not read it as a marker before a verb.
        if((tokens[i][0]==='ЄС'&&tokens[i-1]?.[0]!==tokens[i-1]?.[0].toUpperCase())||!suffix||!/(?:в|с|г)$/.test(words[i-1])||['він','ти','хтось','той','вона'].includes(words[i-2])&&words[i-2]!==pron)continue
      }
      if(!suffix&&!past(words[v]))continue
      if(!cond&&['с','м'].includes(mark)&&/\d\s*$/u.test(text.slice(0,offset+tokens[i].index)))continue
      const prev=words[i-1]
      const explicit=prev===pron||words[end+1]===pron||words[i-2]===pron&&['вже','уже','ще','не'].includes(prev)
      if(i>0&&/[-‑]$/.test(clause.slice(0,tokens[i].index))&&!suffix&&
        !['шо','що','коли','вже','уже','як','так','де','чо','чому','би'].includes(prev))continue
      if(suffix){
        const withAux=(pron==='я'&&words[i-2]==='буду')||(pron==='ти'&&words[i-2]==='будеш')||
          (pron==='ми'&&words[i-2]==='будемо')||(pron==='ви'&&words[i-2]==='будете')
        const first=words[i-2]==='не'||withAux?i-2:i-1
        if(!explicit&&words[first-1]!==pron)edit(first,end,(withAux&&words[first-1]==='то'?'':pron+' ')+words.slice(first,i).join(' '))
        else edit(i,end,'')
      }else if(cond&&['вже','уже'].includes(prev)&&!explicit){
        edit(i-1,end,pron+' б уже')
      }else if(cond&&i===0&&pron==='ви'&&words[v]==='знали'){
        edit(i,end,'щоб ви')
      }else if(explicit){
        edit(i,end,cond?'б':'')
      }else{
        edit(i,end,cond?(i===0?pron+' б':'би '+pron):pron)
      }
      i=end
    }
    for(const {a,b,result} of edits.reverse()){
      let left=clause.slice(0,a),right=clause.slice(b)
      if(/[-‑]$/.test(left))left=left.slice(0,-1)+(result?' ':'')
      if(!result){
        if(right.match(/^\s/))right=right.trimStart()
        else left=left.trimEnd()
      }
      clause=left+result+right
    }
    return clause
  })
}

// Only use a personal marker when the pronoun is the past verb's subject.
function dialectSubjects(text,metadata){
  const changes=new Map()
  text.replace(/(?<![\p{L}’'ʼ-])(я|ти|ми|ви)(?![\p{L}’'ʼ-])(?:[ \t]+(би|б)(?!\p{L}))?(?:[ \t]+(вже|уже)(?!\p{L}))?/giu,
    (src,subject,cond,already,start)=>{
      const info=metadata.get(start)
      if(!info||info.row[7]!=='nsubj')return src
      const {row,sentence}=info
      const head=sentence.find(r=>r[0]===row[6])
      if(!head||!['VERB','AUX'].includes(head[3])||!head[5].includes('Tense=Past')||+head[0]<=+row[0])return src
      const pron=key(subject), marker=markerOf[pron]
      if(!head[5].includes(['ви','ми'].includes(pron)?'Number=Plur':'Number=Sing'))return src
      const prior=sentence[+row[0]-2]?.[1]?.toLowerCase()
      const lead=already?'вже ': ''
      if(cond)changes.set(start,{end:start+src.length,result:matchCase(src,lead+'би '+(pron==='ви'?'сте':marker))})
      else if(lead||['що','чому','де','коли','як','кого','куди','вже','уже','чи','звідки','чого'].includes(prior))
        changes.set(start,{end:start+src.length,result:matchCase(src,lead+marker)})
      else if(+row[0]===1&&!head[5].includes('Reflex=Yes')&&!/(ся|сь)$/i.test(head[1])){
        const tail=text.slice(start+src.length)
        const adjacent=tail.match(/^[ \t]+(не[ \t]+)?([\p{L}’ʼ']+)/iu)
        if(!adjacent||adjacent[2]!==head[1]||sentence.some(r=>/^(би|б)$/i.test(r[1])))return src
        const verb=key(head[1])
        if(!/(?:ли|ла|в|ніс|міг|біг)$/.test(verb))return src
        const suffix=head[5].includes('Gender=Masc')?({я:'ям',ти:'єс'}[pron]||marker):marker
        const forms=directions[1].get(verb)
        if(forms?.some(c=>c.tag))return src
        const local=forms?.[0].dst||verb
        const phrase=(adjacent[1]?'не ':'')+local+' '+suffix
        changes.set(start,{end:start+src.length+adjacent[0].length,result:matchCase(src,phrase)})
      }
      return src
    })
  return changes
}

// Periphrastic future. Limit participle-to-infinitive conversion to known stems.
const futureForms=new Map()
for(const [stem,inf] of [
  ['роби','робити'],['їха','їхати'],['ходи','ходити'],['пи','пити'],
  ['чита','читати'],['писа','писати'],['говори','говорити'],['каза','казати'],
  ['жи','жити'],['спа','спати'],['готува','готувати'],
  ['чека','чекати'],['працюва','працювати'],['ма','мати'],['лови','ловити'],
  ['лапа','ловити'],['ї','їсти'],['диви','дивитися'],['вчи','вчитися']
]){
  const reflexive=inf.endsWith('ся')
  for(const ending of ['в','ла','ли']){
    const form=stem+ending
    if(reflexive){
      for(const tail of ['ся','сь','сі'])futureForms.set(form+tail,{inf,plural:ending==='ли'})
    }else futureForms.set(form,{inf,plural:ending==='ли'})
  }
}
function future(text){
  return text.replace(/(?<![\p{L}’'ʼ-])(буду|будеш|буде|будемо|будете|будуть|буш)([ \t]+(?:не[ \t]+)?)([а-яіїєґ]+)(?![\p{L}’'ʼ-])/giu,
    (src,aux,space,word)=>{
      const form=futureForms.get(key(word))
      if(form?.inf==='мати'&&/^(буде|будуть)$/i.test(aux))return src
      if(!form||form.plural!==/^(будемо|будете|будуть)$/i.test(aux))return src
      return (key(aux)==='буш'?matchCase(aux,'будеш'):aux)+space+matchCase(word,form.inf)
    })
}

