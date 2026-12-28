// Public entries are operator-authored models only. Never include submissions,
// private photos or personal notes. id is the zero-based modern map key.
globalThis.BuildingHistory=(()=>{
 const published=[]
 const validYear=y=>Number.isInteger(y)&&y>=1739&&y<=new Date().getFullYear()
 function index(rows){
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
 return {index,validYear,published}
})()
