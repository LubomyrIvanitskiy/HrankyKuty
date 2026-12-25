// Run with node projects/dialect/test-translation.cjs. No network or model needed.
const {readFileSync}=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=['lexicon','rules','samples'].map(file=>readFileSync(path.join(__dirname,'../../docs/udpipe',file+'.js'),'utf8')).join('\n')
const {examples,samples,preprocess,replaceForms}=vm.runInNewContext(source+'\n;({examples,samples,preprocess,replaceForms})')
const parsed=new Map(samples)
function translate(s,side=0){
  const value=preprocess(s,side)
  assert(parsed.has(value),'Refresh saved parse for '+value)
  return replaceForms(value,side,parsed.get(value)).value
}
for(const [side,list] of examples.entries())for(const s of list)translate(s,side)
for(const [d,u] of [
  ['Нігди під ноги сі не диве.','Ніколи під ноги не дивиться.'],
  ['Вони сі друт.','Вони б’ються.'],
  ['Вже сти сі змучили?','Ви вже змучилися?'],
  ['Пішов з вуйком рибу лапати.','Пішов із дядьком ловити рибу.'],
  ['Нині зимно.','Сьогодні холодно.']
]){
  assert.equal(translate(d),u)
  assert.equal(translate(u,1),d)
}
assert.equal(translate('Живе дерево.',1),'Живе дерево.')
assert.equal(translate('Він живе тут.',1),'Він жиє ту.')
assert.equal(preprocess('Сі люди йдуть з вуйком.',0),'Сі люди йдуть з дядьком.')
assert.equal(preprocess('Я му казала, що виділа вуйка.',0),'Я йому казала, що бачила дядька.')
assert.equal(preprocess('Я бачу ту хату.',0),'Я бачу ту хату.')
assert.equal(preprocess('Ніґди, нікди!',0),'Ніколи, ніколи!')

for(const [local,uk] of [
  ['Шо с ти робили їсти, Ганно?','Що ви робили їсти, Ганно?'],
  ['Шо сти робили їсти, Ганно?','Що ви робили їсти, Ганно?'],
  ['Шо-сте робили?','Що ви робили?'],
  ['Вже би м була їхала.','Я б уже була їхала.'],
  ['Вже бим була їхала.','Я б уже була їхала.'],
  ['Вже би-м була їхала.','Я б уже була їхала.'],
  ['За кого сти голусували?','За кого ви голосували?'],
  ['Би с ти знали!','Щоб ви знали!'],
  ['Чо с не подзвонила?','Чому ти не подзвонила?'],
  ['Вже смо приїхали.','Вже ми приїхали.'],
  ['Ви сти робили?','Ви робили?'],
  ['Я би м їхала.','Я б їхала.'],
  ['Я м була там.','Я була там.'],
  ['Ходила-м до хати.','Я ходила до хати.'],
  ['До хати 20 м.','До хати 20 м.'],
  ['Довжина 5 м була вказана.','Довжина 5 м була вказана.'],
  ['Ти їхала?','Ти їхала?'],
  ['Сі люди','Сі люди']
])assert.equal(preprocess(local,0),uk,local)
assert.equal(translate('Я б уже була їхала.',1),'Вже би м була їхала.')
assert.equal(translate('Що ви робили їсти, Ганно?',1),'Шо сти робили їсти, Ганно?')
const drink='Пив ям. Пив єс. Пили сти. Пили смо.'
const standard='Я пив. Ти пив. Ви пили. Ми пили.'
assert.equal(translate(drink),standard)
assert.equal(translate(standard,1),drink)
for(const [d,u] of [
  ['пив ям, пив єс, пили сти(сте), пили смо','я пив, ти пив, ви пили, ми пили'],
  ['Пили сте?','Ви пили?'],['Пили с ти?','Ви пили?'],
  ['Пив-ям воду.','Я пив воду.'],['Не пив єс?','Ти не пив?'],
  ['Я пив ям.','Я пив.'],['Багато ям на дорозі.','Багато ям на дорозі.'],
  ['Дві ями.','Дві ями.'],['Ми не пили смо.','Ми не пили.']
])assert.equal(preprocess(d,0),u,d)
assert.equal(preprocess('Він підтримав ЄС.',0),'Він підтримав ЄС.')
const conditional='Би м був їхав. Би с був їхав. Би сте були їхали. Би смо були їхали.'
const literary='Я б був їхав. Ти б був їхав. Ви б були їхали. Ми б були їхали.'
assert.equal(translate(conditional),literary)
assert.equal(translate(literary,1),conditional)
assert.equal(preprocess('Би м був їхав, би с був їхав, би сте були їхали, би смо були їхали',0),
  'Я б був їхав, ти б був їхав, ви б були їхали, ми б були їхали')
assert.equal(preprocess('Би сти були їхали.',0),'Ви б були їхали.')
assert.equal(preprocess('Би с ти були їхали.',0),'Ви б були їхали.')
assert.equal(translate('Шо будеш робила?'),'Що будеш робити?')
assert.equal(translate('Що будеш робити?',1),'Шо будеш робити?')
assert.equal(preprocess('Шо будеш робив?',0),'Що будеш робити?')
assert.equal(preprocess('Шо будете робили?',0),'Що будете робити?')
assert.equal(preprocess('Будеш їхала?',0),'Будеш їхати?')
assert.equal(preprocess('Будеш не спала?',0),'Будеш не спати?')
assert.equal(preprocess('Шо будеш робити?',0),'Що будеш робити?')
assert.equal(preprocess('Будеш мала час?',0),'Будеш мати час?')
assert.equal(preprocess('Буду жила м.',0),'Я буду жити.')
assert.equal(translate('Шо будеш робити?'),'Що будеш робити?')
