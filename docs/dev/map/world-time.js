// All years are historic years. The UI sentinel 0 is never a date here.
// A missing record means unknown. Only an explicit remove records absence.
globalThis.WorldTime=(()=>{
 const stops=[1787,1861,1914,1939,1962,1991,2005,0]
 const confidence=new Set(['documented','probable','illustrative'])
 function compile(events){
  const tracks=new Map()
  for(const event of events){
   const {id,year,op,source,certainty,until,fields={}}=event
   if(!id||!source||!confidence.has(certainty)||!Number.isSafeInteger(year)||!year||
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
   return {id,year:e.year,source:e.source,certainty:e.certainty,value:structuredClone(e.value)}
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
 return {compile,stops,recent,yardVisible,frontage}
})()
