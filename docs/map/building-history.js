// Public entries are operator-authored models only. Never include submissions,
// private photos or personal notes. id is the zero-based modern map key.
globalThis.BuildingHistory=(()=>{
 // №893, independent historical mesh. The approved footprint's long axis
 // points south. u runs left to right in the photograph, d into the house.
 // Unseen walls, pitch and colours are estimates. No inferred end date.
 function veranda1980(){
  const front=(u,d,h)=>[1.2+13.8*d/D,12.6*(u/W-1),h+.43]
  let pt=front
  const W=10.6,D=9.5,P=2.2
  const plan=HouseModel.create([[0,P],[3.8,P],[3.8,0],[W,0],[W,D],[0,D]].map(([u,d])=>pt(u,d,0).slice(0,2)))
  Object.assign(plan,{exact:true,noAutoEaves:true,parts:[],color:'#e3dac3',roof:'#878783',rise:2.5})
  plan.floors[0].height=3.65
  let tri
  function part(name,roof=false){
   const mesh=HouseGeometry.surface(name)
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
  part('Хата')
  box(0,P,-1,W,D-P,1.42,'#746c5e')
  box(0,P,.42,W,D-P,3.23,plan.color)
  box(0,0,.22,W,P,.17,'#b0a490')
  box(0,0,-.65,3.8,P,.88,'#706658')
  box(2.57,-.44,-.32,1.19,.46,.52,'#928878')
  box(2.57,P-.05,.38,.94,.08,2.23,wood)
  for(let j=0;j<4;j++)panel(2.64+j*.21,P-.06,.48,.18,2.03,'#593e30')
  box(.22,-.04,3.29,W-.42,.23,.27,'#c5b898')
  box(2.48,0,.39,.08,.09,2.92,wood)
  box(3.59,0,.38,.27,P,2.99,'#d6cbb1')
  box(W-.26,-.825,-.9,.26,.83,4.32,plan.color)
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
  part('Вікно під ґанком')
  windowBay(1.06,P-.06,1.27,1.38,2.99,3,false)
  for(const x of [3.82,7.33]){
   part('Веранда · ромбові фрамуги')
   for(let i=0;i<2;i++)windowBay(x+i*(x<7?1.6:1.48),-.01,1.35,x<7?1.6:1.48,3.25,4,true)
  }
  box(3.8,0,3.25,W-3.8,P,.17,'#d6cbb1')
  for(const u of [3.59,W]){
   face(pt(u,0,3.36),pt(u,P,3.36),pt(u,P,4.04),pt(u,0,3.52),'#beaf95')
  }
  part('Дах і піддашшя',true)
  const ridge=5.7
  for(const d of [P-.32,D+.36]){
   for(const u of [0,W])tri([pt(u,d,3.64),pt(u,ridge,6.16),pt(u,ridge,3.64)],'#b4a48c')
  }
  function slope(a,b,h,k){
   const p=(u,t,off=0)=>pt(u,a+(b-a)*t,h+(k-h)*t+off)
   face(p(-.33,0),p(W+.33,0),p(W+.33,1),p(-.33,1),plan.roof)
   face(p(-.33,0),p(W+.33,0),p(W+.33,0,-.12),p(-.33,0,-.12),'#6a645a')
   for(let u=-.32;u<W+.31;u+=.145)
    face(p(u,0,.008),p(u+.045,0,.026),p(u+.045,1,.026),p(u,1,.008),'#a9aaa3')
   for(let i=1;i<=3;i++){
    const t=i/4
    face(p(-.33,t,.03),p(W+.33,t,.03),p(W+.33,t+.008,.03),p(-.33,t+.008,.03),'#696965')
   }
  }
  slope(P-.32,ridge,3.67,6.16);slope(D+.36,ridge,3.67,6.16)
  slope(-.95,P+.53,3.44,4.19)
  box(-.36,ridge-.09,6.12,W+.72,.18,.12,'#666665')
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
  facade('Південь · вхід і тераса',(x,y,z)=>[15-y,-x,z],()=>{
   for(const x of [2.02,8.91])windowBay(x,-.045,1.14,2.14,3.08,3,false)
   door(7.68)
   balcony(6.85,5.05,.4,1.26)
   for(const x of [6.94,11.55])box(x,-1.2,-1,.25,.25,1.25,'#766e62')
   for(let i=0;i<3;i++)box(6.55-i*.31,-1.2,-.8,.31,1.2,1.07-i*.18,'#998f7d')
  })
  facade('Схід · вікна й бічний вхід',(x,y,z)=>[x,-12.6+y,z],()=>{
   for(const x of [7.29,11.85])windowBay(x,-.045,1.14,1.55,3.08,3,false)
   windowBay(7.46,-.05,4.17,1.6,5.61,3,false)
   door(4.41)
   for(let i=0;i<4;i++)box(4.26,-.33*(i+1),-.85,1.43,.34,1.26-i*.18,'#a09787')
  })
  facade('Захід · вікна й балкон мансарди',(x,y,z)=>[15-x,-y,z],()=>{
   for(const x of [1.24,4.99,8.74,12.49])windowBay(x,-.045,1.14,1.27,3.08,3,false)
   door(6.35,3.72,1.82)
   balcony(5.6,2.6,3.72,1.2)
   for(const x of [5.7,8])for(let i=0;i<7;i++)box(x,-.14*(i+1),3.03+i*.09,.1,.15,.18,wood)
  })
  part('Комин')
  box(3.57,4.97,5.41,.46,.52,1.35,brick)
  box(3.51,4.91,6.69,.58,.64,.13,'#786457')
  return plan
 }
 const published=[{id:892,year:1980,source:'Фото 1980 року · веранда й ґанок. Інші фасади та балкони умовно відтворено за сучасною хатою. Кольори приблизні.',plan:veranda1980()}]
 const validYear=y=>Number.isInteger(y)&&y>=1739&&y<=new Date().getFullYear()
 function compile(rows){
  const byId=new Map(),years=new Set()
  for(const row of rows){
   const {id,year,until}=row
   if(!Number.isInteger(id)||id<0||!validYear(year)||!row.source?.trim()||
      !row.plan||until!=null&&(!Number.isInteger(until)||until<=year))throw Error('Перевірте номер, рік і джерело версії.')
   if(!byId.has(id))byId.set(id,new Map())
   byId.get(id).set(year,row)
   years.add(year)
   if(validYear(until))years.add(until)
  }
  const tracks=new Map([...byId].map(([id,entries])=>[id,[...entries.values()].sort((a,b)=>a.year-b.year)]))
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
 // Approvals arrive asynchronously. Keep draft precedence without copying
 // public plans into the private draft store. Cache only calendar years.
 const approved=new Map()
 const calendar='dev.reviewedYears.v1'
 let revision=0,refresh
 function review(key,plan){
  const match=/^past-(\d{4})-dev([1-9]\d{0,6})$/.exec(key)
  if(!match)return false
  const year=+match[1],id=+match[2]-1
  if(!validYear(year)||id===185)return true
  if(plan)approved.set(key,{id,year,plan,source:'Схвалена редактором реконструкція · '+year})
  else approved.delete(key)
  revision++
  clearTimeout(refresh)
  refresh=setTimeout(()=>{
   try{localStorage.setItem(calendar,JSON.stringify([...new Set([...approved.values()].map(r=>r.year))]))}catch{}
   const slider=document.getElementById('scrub'),mix=document.getElementById('presentMix')
   if(!slider?.onchange||document.getElementById('compareRow')?.hidden&&document.getElementById('stamp')?.textContent==='Сьогодні')return
   const value=mix.value
   slider.dispatchEvent(new Event('change'))
   if(+value){mix.value=value;mix.dispatchEvent(new Event('input'))}
  },80)
  return true
 }
 function baseline(id,year){
  return compile([...published,...approved.values()]).at(id,year)
 }
 function index(rows){
  if(!rows.includes(published[0]))return compile(rows)
  const drafts=rows.filter(r=>!published.includes(r))
  let current,seen=-1
  function live(){
   if(seen!==revision){
    current=compile([...published,...approved.values(),...drafts])
    try{
     for(const y of JSON.parse(localStorage.getItem(calendar)||'[]'))if(validYear(y))current.years.add(y)
     const year=PhotoCamera.aerialTarget(window.location.hash)?.year
     if(validYear(year))current.years.add(year)
    }catch{}
    seen=revision
   }
   return current
  }
  return {scene:y=>live().scene(y),at:(id,y)=>live().at(id,y),
   get tracks(){return live().tracks},get years(){return live().years}}
 }
 return {index,validYear,published,review,baseline}

})()
