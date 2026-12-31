// The marks of the year slider and the years a saved house model covers.
// What stands in a year is asked from world.js, never from here. The UI sentinel 0 is never a date.
globalThis.WorldTime=(()=>{
 const stops=[1787,1861,1914,1939,1962,1976,1991,2002,2005,0]
 // Keep survey keys stable. A nearby modern footprint alone is never a
 // building identity. Use a dated plan only when its yard ID links explicitly.
 function yardVisible(year,timeline){
  if(!timeline)return true
  return (timeline.built==null||timeline.built<=year)&&
         (timeline.demolished==null||year<timeline.demolished)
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
 return {stops,yardVisible,plans}
})()
