// Public entries are operator-authored models only. Never include submissions,
// private photos or personal notes. id is the zero-based modern map key.
globalThis.BuildingHistory=(()=>{
 // №893, independent historical mesh. The approved footprint's long axis
 // points south. u runs left to right in the photograph, d into the house.
 // Unseen walls, pitch and colours are estimates. No inferred end date.
 // One base survey. A revision only draws new work; untouched meshes keep
 // their original coordinates and stable IDs. Editors receive a clone by postMessage.
 const sequence=['open','bath','closed','kitchen']
 function revise893(stage,parent){
  const W=10.6,D=9.5,P=2.2
  // Approximate square bathroom from the remembered shape and measured width.
  const bathWidth=3.1,projection=-bathWidth*D/13.8,bathStart=W-bathWidth*W/12.6
  const front=(u,d,h)=>[1.2+13.8*d/D,12.6*(u/W-1),h+.43]
  let pt=front
  const point=([u,d])=>front(u,d,0).slice(0,2)
  const plan=parent?{...parent,parts:parent.parts.slice(),floors:structuredClone(parent.floors)}
   :HouseModel.create([[0,projection],[W,projection],[W,D],[0,D]].map(point))
  if(!parent){
   Object.assign(plan,{exact:true,noAutoEaves:true,parts:[],color:'#e3dac3',roof:'#878783',rise:2.5})
   plan.floors[0].height=3.65
  }
  plan.historyStage=stage
  function remove(...ids){
   plan.parts=plan.parts.filter(p=>!ids.includes(p.historyId))
  }
  // Replace just the affected run of the north perimeter. The other vertices
  // and wall records are inherited; the rear corners never move.
  function replaceRun(start,count,...corners){
   const f=plan.floors[0]
   f.points.splice(start,count,...corners.map(point))
   f.walls.splice(start,count,...corners.map(()=>HouseModel.wall()))
  }
  let tri
  function part(name,roof=false,id=name){
   const mesh=HouseGeometry.surface(name)
   mesh.historyId=id
   if(roof)mesh.roof=true
   plan.parts.push(mesh)
   tri=HouseGeometry.builder(mesh)
  }
  function face(a,b,c,d,col){
   tri([a,b,c],col);tri([a,c,d],col)
  }
  function box(x,y,z,w,b,h,col){
   const a=pt(x,y,z),c=pt(x+w,y,z),e=pt(x+w,y+b,z),g=pt(x,y+b,z)
   const A=pt(x,y,z+h),C=pt(x+w,y,z+h),E=pt(x+w,y+b,z+h),G=pt(x,y+b,z+h)
   face(a,c,C,A,col);face(c,e,E,C,col);face(e,g,G,E,col);face(g,a,A,G,col)
   face(A,C,E,G,col);face(g,e,c,a,col)
  }
  function panel(x,y,z,w,h,col){
   face(pt(x,y,z),pt(x+w,y,z),pt(x+w,y,z+h),pt(x,y,z+h),col)
  }
  const trim='#eee4cc',brick='#925e47',wood='#775541'
  function windowBay(x,y,z,w,top,n,lozenge){
   const bar=top-.48,step=w/n
   box(x,y-.036,z,w,.08,top-z,trim)
   for(let i=0;i<n;i++){
    const a=x+i*step+.035,b=step-.07
    panel(a,y-.045,z+.06,b,bar-z-.1,['#465154','#344446','#525955'][i%3])
    panel(a,y-.05,z+.11,b,.32,'#717773')
    panel(a,y-.051,z+.57,b,.036,trim)
   }
   for(let i=0;i<2;i++){
    const left=x+w*i/2+.045,right=left+w/2-.09,m=(left+right)/2
    const low=bar+.03,high=top-.05,mid=(low+high)/2
    panel(left,y-.045,low,right-left,high-low,'#586365')
    if(lozenge)for(const [a,b] of [[left,m],[right,m]])for(const t of [low,high])
     face(pt(a,y-.06,mid-.024),pt(b,y-.06,t-.024),pt(b,y-.06,t+.024),pt(a,y-.06,mid+.024),trim)
   }
   box(x-.055,y-.11,z-.06,w+.11,.2,.07,'#e2d7be')
  }
  const ridge=5.7
  // Gable openings use metres from opposite ends. Derive both centres
  // from the roof in plan space, including the veranda offset.
  const ridgeX=front(0,ridge,0)[0],westCentre=front(0,D,0)[0]-ridgeX
  function slope(a,b,h,k,leftEdge=-.33,rightEdge=W+.33){
   const p=(u,t,off=0)=>pt(u,a+(b-a)*t,h+(k-h)*t+off)
   face(p(leftEdge,0),p(rightEdge,0),p(rightEdge,1),p(leftEdge,1),plan.roof)
   face(p(leftEdge,0),p(rightEdge,0),p(rightEdge,0,-.12),p(leftEdge,0,-.12),'#6a645a')
   for(const u of [leftEdge,rightEdge])
    face(p(u,0),p(u,1),p(u,1,-.13),p(u,0,-.13),'#554e43')
   for(let u=leftEdge+.01;u<rightEdge-.04;u+=.145)
    face(p(u,0,.008),p(u+.045,0,.026),p(u+.045,1,.026),p(u,1,.008),'#a9aaa3')
   for(let i=1;i<=3;i++){
    const t=i/4
    face(p(leftEdge,t,.03),p(rightEdge,t,.03),p(rightEdge,t+.008,.03),p(leftEdge,t+.008,.03),'#696965')
   }
  }
  // Continue the approved opening rhythm on the three unphotographed sides.
  // Coordinates below are metres along the facade, positive depth goes inside.
  function facade(name,transform,draw){
   part(name)
   pt=(x,y,z)=>transform(x,y,z+.43)
   draw()
   pt=front
  }
  function door(x,z=0.42,h=2.55){
   box(x,-.075,z,1.08,.12,h,trim)
   panel(x+.07,-.085,z+.03,.94,h-.12,wood)
   for(let i=0;i<2;i++){
    panel(x+.13+i*.44,-.098,z+.94,.38,h-1.12,'#39474a')
    panel(x+.13+i*.44,-.098,z+.14,.38,.68,'#59422e')
   }
   box(x+.83,-.14,z+.83,.13,.06,.04,'#c8aa6d')
  }
  function balcony(x,w,z,depth){
   box(x,-depth,z-.16,w,depth+.04,.16,'#928a7d')
   for(const h of [.12,.96]){
    box(x,-depth,z+h,w,.055,.06,wood)
    for(const u of [x,x+w-.055])box(u,-depth,z+h,.055,depth,.06,wood)
   }
   const count=Math.ceil(w/.175)
   for(let i=0;i<=count;i++)box(x+i*(w-.055)/count,-depth,z,.055,.055,1,wood)
   for(const u of [x,x+w-.055])for(let y=-depth+.17;y<0;y+=.17)box(u,y,z,.055,.055,1,wood)
  }
  // Work back from the last known flush north facade. Do not backdate
  // the present-day roof or the setback in the approved modern plan.
  if(stage==='closed'&&parent.historyStage==='kitchen'){
   replaceRun(0,1,[0,0],[bathStart,0],[bathStart,projection])
   remove('Північна кухня','Піддашшя кухні')
   part('Скління ґанку')
   windowBay(.37,-.09,1.25,3.05,3.08,5,false)
   facade('Східне вікно ванної',(x,y,z)=>[x,-bathWidth+y,z],()=>{
    windowBay(1.2-bathWidth/2-.25,-.045,1.95,.5,2.96,1,false)
   })
   bay(3.82)
   part('Вікно біля ванної')
   windowBay(7.33,-.01,1.35,bathStart-7.39,3.25,2,false)
   part('Піддашшя ґанку',true,'short-left')
   slope(-.28,P+.53,3.44,4.19,-.33,bathStart-.20)
   return plan
  }
  if(stage==='bath'&&parent.historyStage==='closed'){
   replaceRun(0,1,[0,P],[3.8,P],[3.8,0])
   remove('Закритий ґанок','Скління ґанку','Східний вхід на веранду')
   facade('Двері веранди під ґанком',(x,y,z)=>[x,front(3.59,0,0)[1]+y,z],()=>{
    door(2.26,.39,2.62)
   })
   part('Стовпчик ґанку',false,'porch-post')
   box(2.48,0,.39,.08,.09,2.92,wood)
   part('Вікно під ґанком')
   windowBay(1.06,P-.06,1.27,1.38,2.99,3,false)
   return plan
  }
  if(stage==='open'&&parent.historyStage==='bath'){
   replaceRun(3,3,[W,0])
   remove('Ванна · північна прибудова','Піддашшя ванної','Вікно біля ванної','Східне вікно ванної')
   bay(7.33)
   part('Піддашшя веранди',true,'short-right')
   slope(-.28,P+.53,3.44,4.19,bathStart-.20)
   return plan
  }
  function bay(x){
   part('Веранда · ромбові фрамуги',false,x<7?'left-bay':'right-bay')
   for(let i=0;i<2;i++)windowBay(x+i*(x<7?1.6:1.48),-.01,1.35,x<7?1.6:1.48,3.25,4,true)
  }
  if(stage!=='kitchen'||parent)throw Error('Невідомий етап')
  part('Хата')
  box(0,P,-1,W,D-P,1.42,'#746c5e')
  box(0,P,.42,W,D-P,3.23,plan.color)
  box(0,0,.22,W,P,.17,'#b0a490')
  box(0,0,-.65,3.8,P,.88,'#706658')
  box(.22,-.04,3.29,W-.42,.23,.27,'#c5b898')
  box(3.59,0,.38,.27,P,2.99,'#d6cbb1')
  part('Мурування веранди')
  box(3.8,0,-.9,W-3.8,P,2.26,'#877e6d')
  box(W-.24,0,1.35,.24,P,2.13,'#c2b599')
  for(let j=0;j<6;j++){
   for(let i=0;i<14;i++){
    const u=3.8+i*.53-(j%2)*.265,x=Math.max(u,3.8)
    if(x<W)panel(x,-.016,j*.226,Math.min(u+.51,W)-x,.204,['#bbaf98','#cdc2aa','#ada48f','#bfb59e'][(i*7+j*3+i*j)%4])
   }
  }
  for(const x of [0,7.02,W-.31]){
   box(x,-.04,-.7,.31,.38,4.13,brick)
   for(let j=0;j<37;j++)panel(x,-.05,.09*j,.31,.012,'#c5af90')
  }
  part('Карниз веранди')
  box(3.8,0,3.25,W-3.8,P,.17,'#d6cbb1')
  for(const u of [3.59,W]){
   face(pt(u,0,3.36),pt(u,P,3.36),pt(u,P,4.04),pt(u,0,3.52),'#beaf95')
  }
  part('Дах і піддашшя',true)
  for(const d of [P-.32,D+.36]){
   for(const u of [0,W])tri([pt(u,d,3.64),pt(u,ridge,6.16),pt(u,ridge,3.64)],'#b4a48c')
  }
  slope(P-.32,ridge,3.67,6.16);slope(D+.36,ridge,3.67,6.16)
  box(-.36,ridge-.09,6.12,W+.72,.18,.12,'#666665')
  facade('Південь · вхід і тераса',(x,y,z)=>[15-y,-x,z],()=>{
   door(7.68)
   balcony(6.85,5.05,.4,1.26)
   for(const x of [6.94,11.55])box(x,-1.2,-1,.25,.25,1.25,'#766e62')
   for(let i=0;i<3;i++)box(6.55-i*.31,-1.2,-.8,.31,1.2,1.07-i*.18,'#998f7d')
   for(const [i,x] of [2.02,8.91].entries()){
    part('Вікно',false,'893-window-'+[11, 12][i])
    windowBay(x,-.045,1.14,2.14,3.08,3,false)
   }
  })
  facade('Схід · вікна',(x,y,z)=>[x,-12.6+y,z],()=>{
   windowBay(ridgeX-.8,-.05,4.05,1.6,5.4,3,false)
   for(const [i,x] of [7.29,11.85].entries()){
    part('Вікно',false,'893-window-'+[4, 3][i])
    windowBay(x,-.045,1.14,1.55,3.08,3,false)
   }
  })
  facade('Захід · вікна й балкон мансарди',(x,y,z)=>[15-x,-y,z],()=>{
   door(westCentre-.54,3.72,1.92)
   balcony(westCentre-1.3,2.6,3.72,1.2)
   for(const x of [westCentre-1.2,westCentre+1.1])for(let i=0;i<7;i++)box(x,-.14*(i+1),3.03+i*.09,.1,.15,.18,wood)
   for(const [i,x] of [1.24,4.99,8.74,12.49].entries()){
    part('Вікно',false,'893-window-'+[10, 9, 8, 7][i])
    windowBay(x,-.045,1.14,1.27,3.08,3,false)
   }
  })
  part('Комин')
  box(3.57,4.97,5.41,.46,.52,1.35,brick)
  box(3.51,4.91,6.69,.58,.64,.13,'#786457')
  part('Ванна · північна прибудова')
  const width=W-bathStart
  box(bathStart,projection,-1,width,-projection,1.38,'#776d5e')
  box(bathStart,projection,.38,width,-projection,3.08,plan.color)
  for(const u of [bathStart,W])face(pt(u,projection,3.45),pt(u,0,3.45),pt(u,0,3.72),pt(u,projection,3.46),'#cbbca5')
  part('Піддашшя ванної',true)
  slope(projection-.22,P+.53,3.44,4.19,bathStart-.20)
  part('Закритий ґанок')
  box(0,0,-1,3.8,P,1.38,'#776d5e')
  box(0,0,.38,3.8,P,3.05,plan.color)
  for(const u of [0,3.8])face(pt(u,0,3.42),pt(u,P,3.42),pt(u,P,4.04),pt(u,0,3.57),'#cbbca5')
  facade('Східний вхід на веранду',(x,y,z)=>[x,-12.6+y,z],()=>{
   door(2.26,.39,2.62)
  })
  facade('Східні сходи ґанку',(x,y,z)=>[x,-12.6+y,z],()=>{
   for(let i=0;i<4;i++)box(2.11,-.33*(i+1),-.85,1.38,.34,1.24-i*.18,'#a09787')
  })

  part('Північна кухня')
  // Fill the entire strip between the east wall and the bathroom.
  box(0,projection,-1,bathStart,-projection,1.38,'#776d5e')
  box(0,projection,.38,bathStart,-projection,3.08,plan.color)
  face(pt(0,projection,3.45),pt(0,0,3.45),pt(0,0,3.72),pt(0,projection,3.46),'#cbbca5')
  for(const fraction of [.25,.75])windowBay(bathStart*fraction-.835,projection-.05,1.25,1.67,3.07,3,false)
  part('Піддашшя кухні',true)
  slope(projection-.22,P+.53,3.44,4.19,-.33,bathStart-.20)
  return plan
 }
 // The slider uses the reported years as cutoffs. The dates of the three
 // alterations are approximate. Stage names also preserve comparison links.
 const builtins=new WeakSet()
 // The map reads №893 from history/b893.json. Call before the first plan is used.
 let reader
 const useTimeProps=house=>{reader=house}
 const published=[
  [1980,'open','Фото 1980 року · веранда й відкритий ґанок до прибудови ванної. Інші фасади й кольори приблизні.'],
  [1992,'bath','За спогадами, близько 1992 року добудували ванну праворуч із вузьким вікном на схід. Ґанок ще відкритий.'],
  [1995,'closed','За спогадами, близько 1995 року закрили ґанок. Вхід на веранду зі сходу.'],
  [2016,'kitchen','За спогадами, близько 2016 року добудували кухню від лівого кута до ванної.']
 ].reduceRight((rows,[year,stage,source])=>{
  const newer=rows[0]
  let plan
  const row={id:892,year,source,stage,approximate:year!==1980,
   get plan(){return plan??=reader?{...reader.plan(year),historyStage:stage}:revise893(stage,newer?.plan)}}
  builtins.add(row)
  rows.unshift(row)
  return rows
 },[])
 function house893(stage='open'){
  const row=published.find(r=>r.stage===stage)
  if(!row)throw Error('Невідомий етап')
  return structuredClone(row.plan)
 }
 // Explicit drafts and approvals at the target date always take precedence.
 // Carry edits forward only from a compatible, tagged predecessor. Old standalone
 // drafts, expired intervals and incompatible floor plans remain independent.
 function inherit(row,previous){
  let result
  return {id:row.id,year:row.year,source:row.source,stage:row.stage,approximate:row.approximate,
   get plan(){
    if(result)return result
    const parent=previous.plan
    const expected=published[sequence.indexOf(row.stage)-1]
    if(parent.historyStage!==expected.stage||!parent.exact||
       JSON.stringify(parent.floors[0].points)!==JSON.stringify(expected.plan.floors[0].points))return result=row.plan
    try{
     // Apply the same changes in chronological order for dated edits.
     // Only remove superseded components, keeping custom additions intact.
     const before=new Set(expected.plan.parts.map(p=>p.historyId))
     const after=new Set(row.plan.parts.map(p=>p.historyId))
     const parts=parent.parts.filter(p=>!before.has(p.historyId)||after.has(p.historyId))
     parts.push(...row.plan.parts.filter(p=>!before.has(p.historyId)))
     const next={...parent,historyStage:row.stage,parts,floors:structuredClone(parent.floors)}
     const floor=next.floors[0],target=row.plan.floors[0]
     // Take the new outline, and keep every wall that stands on the same line as before.
     const wallAt=new Map(floor.points.map((p,i)=>[JSON.stringify([p,floor.points[(i+1)%floor.points.length]]),floor.walls[i]]))
     floor.points=structuredClone(target.points)
     floor.walls=target.points.map((p,i)=>wallAt.get(JSON.stringify([p,target.points[(i+1)%target.points.length]]))||structuredClone(target.walls[i]))
     HouseGeometry.validate(next)
     return result=next
    }catch{
     console.warn('Неможливо успадкувати геометрію №893 за',row.year)
     return result=row.plan
    }
   }}
 }
 const validYear=y=>Number.isInteger(y)&&y>=1739&&y<=new Date().getFullYear()
 function index(rows){
  const byId=new Map(),years=new Set()
  for(const row of rows){
   const {id,year,until}=row
   if(!Number.isInteger(id)||id<0||!validYear(year)||!row.source?.trim()||
      (!builtins.has(row)&&!row.plan)||until!=null&&(!Number.isInteger(until)||until<=year))throw Error('Перевірте номер, рік і джерело версії.')
   if(!byId.has(id))byId.set(id,new Map())
   byId.get(id).set(year,row)
   years.add(year)
   if(validYear(until))years.add(until)
  }
  const tracks=new Map([...byId].map(([id,entries])=>[id,[...entries.values()].sort((a,b)=>a.year-b.year)]))
  const track=tracks.get(892)||[]
  for(let i=1;i<track.length;i++){
   const row=track[i],previous=track[i-1]
   if(!builtins.has(row)||row.stage==='open'||previous.until!=null&&previous.until<=row.year)continue
   const base=published[sequence.indexOf(row.stage)-1]
   if(previous!==base&&previous.year>=base.year)track[i]=inherit(row,previous)
  }
  function at(id,year){
   if(!year)return
   const track=tracks.get(id)
   if(!track)return
   let lo=0,hi=track.length
   while(lo<hi){
    const mid=(lo+hi)>>>1
    if(track[mid].year>year)hi=mid
    else lo=mid+1
   }
   const row=track[lo-1]
   if(!row||row.until!=null&&year>=row.until)return
   return row
  }
  function scene(year){
   const result=new Map()
   for(const id of tracks.keys()){
    const row=at(id,year)
    if(row)result.set(id,row)
   }
   return result
  }
  return {at,scene,years,tracks}
 }
 // Before the dated extensions existed, editing a later stop could save
 // a copy of the 1980 veranda there. Keep these drafts available for review.
 function oldVerandaDraft(row){
  if(row.id!==892||row.year<1992||!row.key||!row.plan?.exact||row.plan.historyStage)return false
  const names=new Set(row.plan.parts.map(p=>p.name))
  return names.has('Вікно під ґанком')&&names.has('Мурування веранди')&&
   names.has('Веранда · ромбові фрамуги')&&!names.has('Ванна · північна прибудова')
 }
 return {index,validYear,published,house893,oldVerandaDraft,useTimeProps}
})()
