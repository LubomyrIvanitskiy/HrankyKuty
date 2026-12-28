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
export async function watchModels(update){
 const edits=import('./approved-edits.js?v=106').catch(()=>null)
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
