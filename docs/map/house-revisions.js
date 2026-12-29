// Calendar years and the present (0) are ordered snapshots of one building.
// A local action stores only the changed snapshots, under one journal key.
globalThis.HouseRevisions=(()=>{
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)
 const order=y=>y||Infinity
 const label=y=>y?String(y):'Сьогодні'
 // Eight ground-floor openings on the three unphotographed walls. Check
 // the surveyed slots before linking. Never match another house by position.
 const slots=[[3,0,12.63],[4,0,8.065],[7,4,1.875],[8,4,5.625],[9,4,9.375],[10,4,13.125],[11,5,-3.085],[12,5,-10]]
 function survey(plan){
  if(!plan?.exact)return plan
  const parts=plan.parts.slice()
  for(const [i,wall,pos] of slots){
   const p=parts[i],o=p?.opening
   if(p?.historyId||o?.kind!=='window'||o.wall!==wall)continue
   const xs=p.points.map(pt=>pt[wall===5?1:0])
   if(Math.abs((Math.min(...xs)+Math.max(...xs))/2-pos)>.06)continue
   parts[i]={...p,historyId:'893-window-'+i}
  }
  return {...plan,parts}
 }
 function connect(index,modern){
  const track=index.tracks.get(892)
  if(!track||!modern)return
  const shared=new Map(survey(modern).parts?.filter(p=>p.historyId?.startsWith('893-window-')).map(p=>[p.historyId,p]))
  if(!shared.size)return
  for(let i=0;i<track.length;i++){
   const row=track[i]
   if(!BuildingHistory.published.includes(row))continue
   let plan
   track[i]={...row,get plan(){return plan??={...row.plan,parts:row.plan.parts.map(p=>shared.get(p.historyId)||p)}}}
  }
 }
 function overlay(index,actions){
  const today=new Map()
  for(const action of actions)for(const row of action.rows){
   if(!row.year){today.set(row.id,row.plan);continue}
   const track=index.tracks.get(row.id)||[]
   const i=track.findIndex(r=>r.year===row.year)
   if(i>=0)track[i]=row
   else{track.push(row);track.sort((a,b)=>a.year-b.year)}
   index.tracks.set(row.id,track)
   index.years.add(row.year)
  }
  return today
 }
 // Stop at the first replacement, missing element, or gap in the record.
 // Matching an untagged legacy mesh requires an unambiguous exact copy.
 function changes(before,after){
  const ops=[],left=new Set(after.parts||[])
  for(const [i,p] of (before.parts||[]).entries()){
   let q=p.historyId?[...left].find(v=>v.historyId===p.historyId):[...left].find(v=>same(v,p))
   if(!q&&before.parts.length===after.parts?.length){
    const candidate=after.parts[i]
    if(left.has(candidate)&&!candidate.historyId&&candidate.kind===p.kind){
     q=candidate
     if(p.historyId)q.historyId=p.historyId
    }
   }
   if(q)left.delete(q)
   if(same(p,q))continue
   if(!q||!p.historyId||!same(p.indices,q.indices)){
    ops.push({p,q})
    continue
   }
   // Separate finishes from geometry. A repaint should not interrupt an
   // earlier correction of the window's position, or the other way around.
   const keys=[...new Set([...Object.keys(p),...Object.keys(q)])].filter(k=>!same(p[k],q[k]))
   const geometry=keys.filter(k=>!['paint','coats','skin','name'].includes(k))
   if(geometry.length)ops.push({p,q,fields:geometry})
   for(const k of keys)if(!geometry.includes(k))ops.push({p,q,fields:[k]})
  }
  for(const q of left)ops.push({q})
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
   if(['parts','timeline','historyStage','version'].includes(key)||same(before[key],after[key]))continue
   ops.push({key,p:before[key],q:after[key]})
  }
  return ops
 }
 function carry(plan,ops,from){
  const out={...plan,parts:(plan.parts||[]).slice()},applied=[]
  for(const op of ops){
   const {p,q,key}=op
   if(key){
    if(!same(out[key],p)||!same(plan.floors,from.floors))continue
    if(q===undefined)delete out[key]
    else out[key]=q
   }else if(!p){
    if(!same(plan.floors,from.floors)||out.parts.some(a=>same(a,q)||q.historyId&&a.historyId===q.historyId))continue
    out.parts.push(q)
   }else{
    const hits=out.parts.filter(a=>p.historyId?a.historyId===p.historyId:same(a,p))
    if(hits.length!==1)continue
    const current=hits[0],i=out.parts.indexOf(current)
    if(op.fields){
     if(current.kind!==p.kind||!same(current.indices,p.indices)||!op.fields.every(k=>same(current[k],p[k])))continue
     const changed={...current}
     for(const k of op.fields)if(k in q)changed[k]=q[k];else delete changed[k]
     out.parts[i]=changed
    }else if(!same(current,p))continue
    else if(q)out.parts[i]=q
    else out.parts.splice(i,1)
   }
   applied.push(op)
  }
  return {out,applied}
 }
 function prepare({id,year,source,track,today,before,after,scope}){
  if(!['correct','rebuild'].includes(scope))throw Error('Оберіть тип зміни.')
  const frames=track.filter(r=>r.year!==year)
  if(year&&today)frames.push({year:0,plan:today})
  const start={id,year,plan:after,source}
  const prior=track.find(r=>r.year===year)
  if(prior?.until!=null)start.until=prior.until
  frames.push(start)
  frames.sort((a,b)=>order(a.year)-order(b.year))
  const at=frames.indexOf(start),ops=changes(before,after)
  const rows=[start]
  for(const dir of scope==='correct'?[-1,1]:[1]){
   let active=ops
   for(let j=at+dir;frames[j]&&active.length;j+=dir){
    const prev=frames[Math.min(j,j-dir)],next=frames[Math.max(j,j-dir)]
    if(prev.until!=null&&prev.until<=order(next.year))break
    const f=frames[j]
    const {out,applied}=carry(f.plan,active,before)
    active=applied
    if(active.length)rows.push({id,year:f.year,source:f.source,until:f.until,plan:out})
   }
  }
  rows.sort((a,b)=>order(a.year)-order(b.year))
  for(const r of rows){
   HouseGeometry.validate(r.plan)
   if(r.year&&r.plan.timeline){r.plan={...r.plan};delete r.plan.timeline}
   r.revision=true
  }
  return {id,year,scope,house:'building-actions',rows,summary:rows.map(r=>label(r.year)).join(' · ')}
 }
 return {prepare,overlay,survey,connect,label}
})()
