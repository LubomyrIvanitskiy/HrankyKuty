// Only accept annotation data. Never trust an imported route ID or a storage reference.
export function backupData(d){
 const fail=()=>{throw Error('Вибери JSON маршруту, експортований анотатором.')}
 if(!d||typeof d.title!=='string'||!d.title.trim()||d.title.length>150||!Number.isFinite(d.duration)||d.duration<0||!Array.isArray(d.points)||d.points.length>12000)fail()
 const points=d.points.map(p=>{
  if(!Array.isArray(p)||p.length!==3||!p.slice(0,2).every(x=>Number.isFinite(x)&&Math.abs(x)<=20000)||p[2]!=null&&!Number.isFinite(p[2]))fail()
  return [p[0],p[1],null]
 })
 const ride=d.ride||{},photo=ride.kind==='photo'
 if(photo&&(points.length>1||d.duration))fail()
 const clean={...(photo?{kind:'photo'}:{}),village:!!ride.village,draft:!points.length}
 if(ride.via!=null){
  const {via,gaps=[]}=ride
  if(photo||!Array.isArray(via)||via.length<2||via.length>points.length||
    via.some((v,i)=>!Array.isArray(v)||v.length!==3||!Number.isInteger(v[0])||
      (i?v[0]<=via[i-1][0]:v[0]!==0)||!v.slice(1).every(n=>Number.isFinite(n)&&Math.abs(n)<20000))||
    via.at(-1)[0]!==points.length-1||!Array.isArray(gaps)||gaps.length>=via.length||
    gaps.some((n,i)=>!Number.isInteger(n)||n<1||n>=points.length||i&&n<=gaps[i-1]))return fail()
  clean.via=via;clean.gaps=gaps
 }
 if(Number.isInteger(ride.year)&&ride.year>0&&ride.year<=new Date().getFullYear())clean.year=ride.year
 const house=n=>Number.isInteger(n)&&n>0&&n<=99999999
 const time=t=>Number.isFinite(t)&&t>=0&&t<=d.duration+.001
 for(const [name,n] of Object.entries({marks:2,keys:3,shots:5,houses:2})){
  const rows=ride[name]??[]
  if(!Array.isArray(rows)||rows.length>40000||rows.some((r,i)=>!Array.isArray(r)||r.length!==n||!r.every(Number.isFinite)||!time(r[0])||(name==='houses'?!house(r[1]):i&&r[0]<=rows[i-1][0])))fail()
  clean[name]=rows
 }
 if(ride.views){
  if(!Array.isArray(ride.views)||ride.views.length>6000)fail()
  clean.views=ride.views.map(v=>{
   if(!v||!time(v.time)||v.house!==null&&!house(v.house)||!Array.isArray(v.pose)||v.pose.length!==4||!v.pose.every(Number.isFinite))fail()
   return {id:crypto.randomUUID(),time:v.time,house:v.house,pose:v.pose}
  })
 }
 const original=d.original
 if(original&&(typeof original.name!=='string'||!Number.isSafeInteger(original.size)||original.size<=0))fail()
 return {title:d.title,points:JSON.stringify(points),duration:d.duration,ride:JSON.stringify(clean),photo,original}
}
export function matchFile(expected,f,type){
 if(!f.size||!type||type.startsWith('image/')!==expected.photo||f.size>2**32)throw Error('Перевір формат і розмір оригіналу.')
 if(expected.original&&(expected.original.name!==f.name||expected.original.size!==f.size))throw Error('Вибери той самий оригінал: '+expected.original.name)
 if(!expected.original&&/\.(mp4|webm|mov|m4v|3gp|jpg|png|jpeg|webp|gif|avif)$/i.test(expected.title)&&f.name!==expected.title)throw Error('Вибери '+expected.title)
}
