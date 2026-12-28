// The address is immutable, even when a researcher corrects a relationship.
// Existing Firestore documents, family pages and bookmarks retain their keys.
globalThis.HouseTime=(()=>{
 const satellite=new Set(['1989','1991','1992','2004','2005'])
 function identity(key){
  key=String(key)
  const m=/^past-(-?\d+)-([\w.-]+)$/.exec(key)
  if(!m&&!/^\d+$/.test(key))throw Error('Невідомий ключ хати')
  const period=m?Number(m[1]):null
  let anchor=m?m[2]:String(+key+1)
  if(m&&satellite.has(anchor.split('-')[0]))anchor='sat-'+anchor.split('-')[1]
  const buildingId='b'+anchor
  return {buildingId,yardId:'y'+anchor,period,versionId:buildingId+'@'+(period??'now')}
 }
 function read(key,plan){
  const base=identity(key),a=plan?.timeline
  if(!a)return base
  const fail=s=>{throw Error(s)}
  if(a.versionId!==base.versionId||a.period!==base.period)fail('Версія належить іншій хаті або року')
  for(const [k,p] of [['buildingId','b'],['yardId','y']]){
   if(typeof a[k]!=='string'||a[k][0]!==p||!/^\w[\w.-]{1,96}$/.test(a[k]))fail('Перевірте код будівлі й обійстя')
  }
  if(base.period===null&&a.buildingId!==base.buildingId)fail('Номер сучасної будівлі незмінний')
  const {built,changed,demolished,approximate,source}=a
  for(const y of [built,changed,demolished])if(y!=null&&(!Number.isSafeInteger(y)||!y||y< -100000||y>new Date().getFullYear()))fail('Перевірте рік')
  if((built!=null&&changed!=null&&built>changed)||[built,changed].some(y=>y!=null&&base.period!=null&&y>base.period))fail('Будівництво й перебудова мають передувати зрізу або збігатися з ним')
  if(demolished!=null&&(base.period===null||demolished<=base.period))fail('Рік знесення має бути після цього зрізу')
  if(typeof approximate!=='boolean'||typeof source!=='string'||source.length>200||/[<>"]/.test(source))fail('Джерело — до 200 знаків без < > та прямих лапок')
  return {...base,buildingId:a.buildingId,yardId:a.yardId,built,changed,demolished,approximate,source}
 }
 function describe(t){
  const items=[t.period===null?'Сьогодні':t.period<0?-t.period+' до н. е.':String(t.period),'Будівля '+t.buildingId,'Обійстя '+t.yardId]
  for(const [k,label] of [['built','Збудовано'],['changed','Перебудовано'],['demolished','Знесено']]){
   if(t[k])items.push(label+' '+(t.approximate?'бл. ':'')+(t[k]<0?-t[k]+' до н. е.':t[k]))
  }
  if(t.source)items.push(t.source)
  return items.join(' · ')
 }
 return {identity,read,describe}
})()
