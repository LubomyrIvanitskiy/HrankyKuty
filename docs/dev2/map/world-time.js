// All years are historic years. The UI sentinel 0 is never a date here.
// A missing record means unknown. Only an explicit remove records absence.
globalThis.WorldTime=(()=>{
 const stops=[1787,1861,1914,1939,1962,1976,1991,2005,0]
 const confidence=new Set(['documented','probable','illustrative'])
 function compile(events){
  const tracks=new Map()
  for(const event of events){
   const {id,year,op,source,certainty,until,fields={}}=event
   if(!id||typeof source!=='string'||!source.trim()||!confidence.has(certainty)||!Number.isSafeInteger(year)||!year||
      until!=null&&(!Number.isSafeInteger(until)||until<=year)||
      !['create','modify','remove'].includes(op))throw Error('Invalid historical event '+id)
   if(!tracks.has(id))tracks.set(id,[])
   tracks.get(id).push({...event,fields:structuredClone(fields)})
  }
  for(const [id,track] of tracks){
   track.sort((a,b)=>a.year-b.year)
   for(let i=0;i<track.length;i++){
    const e=track[i],last=track[i-1]
    if(last?.year===e.year)throw Error('Conflicting events '+id)
    const alive=last&&last.op!=='remove'&&(last.until==null||e.year<last.until)
    if((e.op==='create')===!!alive)throw Error('Invalid lifetime '+id)
    if(alive&&e.until==null)e.until=last.until
    e.evidence=alive?{...last.evidence}:{}
    if(e.op==='remove')e.evidence={}
    else for(const key of Object.keys(e.fields))e.evidence[key]={year:e.year,source:e.source,certainty:e.certainty}
    e.value=e.op==='remove'?null:{...(alive?last.value:{}),...e.fields}
   }
  }
  return (id,year)=>{
   if(!Number.isSafeInteger(year)||!year)throw Error('Expected a historical year')
   const track=tracks.get(id)
   if(!track)return
   let lo=0,hi=track.length
   while(lo<hi){
    const mid=(lo+hi)>>>1
    if(track[mid].year>year)hi=mid
    else lo=mid+1
   }
   const e=track[lo-1]
   if(!e||e.until!=null&&year>=e.until)return
   return {id,year:e.year,source:e.source,certainty:e.certainty,value:structuredClone(e.value),evidence:structuredClone(e.evidence)}
  }
 }
 // These bounds describe the reconstruction, not construction/demolition dates.
 const church='mykhailo.html'
 const state=compile([
  {id:'church-site',year:1989,op:'create',fields:{chapel:false,work:false},source:'Huts.templeField',certainty:'probable',until:2009},
  {id:'church-site',year:2004,op:'modify',fields:{chapel:true},source:church,certainty:'illustrative',until:2009},
  {id:'church-site',year:2005,op:'modify',fields:{work:true},source:church,certainty:'illustrative',until:2009},
  {id:'haiky-water',year:1992,op:'create',fields:{trace:true},source:'Huts.haikyTrace',certainty:'probable',until:2009},
  {id:'yard-context',year:1989,op:'create',fields:{fronts:true},source:'frontages.json',certainty:'illustrative',until:2009}
 ])
 function recent(year){
  return {...state('church-site',year)?.value,...state('haiky-water',year)?.value,...state('yard-context',year)?.value}
 }
 // Keep survey keys stable. A nearby modern footprint alone is never a
 // building identity. Use a dated plan only when its yard ID links explicitly.
 function yardVisible(year,timeline){
  if(!timeline)return true
  return (timeline.built==null||timeline.built<=year)&&
         (timeline.demolished==null||year<timeline.demolished)
 }
 function frontage(lines,sites,excluded){
  const grid=new Map(),cell=n=>Math.floor(n/32)
  for(const [x,z] of sites){
   const key=cell(x)*65536+cell(z)
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push([x,z])
  }
  const result=[]
  for(const line of lines)for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
   if(excluded(x,z)||excluded(...a)||excluded(...b)||Math.hypot(a[0]-b[0],a[1]-b[1])>32)continue
   let near=false
   for(let u=cell(x)-1;u<=cell(x)+1&&!near;u++)
    for(let w=cell(z)-1;w<=cell(z)+1&&!near;w++)
     near=grid.get(u*65536+w)?.some(([p,q])=>(p-x)**2+(q-z)**2<=26**2)
   if(near)result.push([a,b])
  }
  return result
 }
 // Each layer has its own observation window. Year 0 is the modern scene.
 const layers=compile([
  ...[[1739,1857,1779],[1857,1894,1861],[1894,1911,1894],[1911,1939,1914],[1939,1989,1939],[1989,2009,1989]].map(([year,until,survey])=>({
   id:'settlement',year,until,op:'create',fields:{survey},source:survey===1989?'Huts.yards':'sheets/'+survey,
   certainty:survey===1989?'illustrative':'probable'
  })),
  ...[['wagon',1739,1963],['drive',1914,2009],['foot',1739,2009],['pondWorks',1857,1989],['earlyBridges',1779,1857],['farmyards',1739,1894],['fullStream',-14000000,1970],['brook',1779,2009],['brickworksClearing',1989,2009],['wellClearing',1914,2009]].map(([id,year,until])=>({
   id,year,until,op:'create',source:'map.js / display window',certainty:'illustrative'
  }))
 ])
 function enabled(id,year){
  return year===0?['foot','drive'].includes(id):!!layers(id,year)?.value
 }
 function sheet(year){
  if(!year||year>=2009)return 0
  // The 1955 account has distinct water data on the 1939 survey.
  if([1955,1989,1991,1992,2004,2005].includes(year))return year
  return surveyAt(year)??1779
 }
 function snapshot(year){
  const survey=layers('settlement',year)?.value.survey
  return {...recent(year),survey,sheet:sheet(year),
   fullStream:enabled('fullStream',year),brook:enabled('brook',year),
   brickworksClearing:enabled('brickworksClearing',year),wellClearing:enabled('wellClearing',year),
   pondWorks:enabled('pondWorks',year),
   earlyBridges:enabled('earlyBridges',year),farmyards:enabled('farmyards',year)}
 }
 // Carry a landmark only within the same survey and at most one major step.
 // This is a visibility heuristic, never a demolition event.
 const surveys=new Map()
 function surveyAt(year){
  if(!surveys.has(year))surveys.set(year,layers('settlement',year)?.value.survey)
  return surveys.get(year)
 }
 function carry(last,year){
  if(year<=last||last<1739||year>=2009)return false
  const limit=stops.find(y=>y>last)??2008
  return year<=limit&&surveyAt(last)===surveyAt(year)
 }
 // Linked plans may cross dates only on an explicitly scoped survey anchor.
 // A version saved directly at a date takes precedence. Never infer a match
 // from the proximity of two centroids or from a shared yard alone.
 function plans(entries){
  const direct=new Map(),byAnchor=new Map()
  for(const [key,plan] of entries){
   if(!plan||!/^past-\d+-/.test(key))continue
   direct.set(key,plan)
   if(plan.timeline?.validFrom==null)continue
   const t=HouseTime.read(key,plan),anchor=HouseTime.identity(key).buildingId
   if(!byAnchor.has(anchor))byAnchor.set(anchor,[])
   byAnchor.get(anchor).push({key,plan,t})
  }
  return key=>{
   if(direct.has(key))return {plan:direct.get(key),origin:key}
   if(!byAnchor.size)return
   const base=HouseTime.identity(key)
   const matches=byAnchor.get(base.buildingId)?.filter(({t})=>
    t.validFrom<=base.period&&base.period<=t.validTo&&yardVisible(base.period,t))
   if(!matches?.length)return
   if(matches.length>1)return {conflict:true}
   const {key:origin,plan,t}=matches[0]
   const timeline={...t,period:base.period,versionId:base.versionId}
   // Editing the derived copy starts a new one-date override.
   delete timeline.validFrom
   delete timeline.validTo
   return {origin,plan:{...plan,timeline}}
  }
 }
 const backfill=year=>year>=1976&&year<2009
 return {backfill,compile,stops,recent,yardVisible,frontage,sheet,snapshot,enabled,carry,plans}
})()
