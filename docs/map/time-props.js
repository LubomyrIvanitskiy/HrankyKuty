// Every property of an object is a function of the year.
//   "width": 1.4                      constant for the object's whole life
//   "width": [{from,to,v,src}, ...]   steps. from is inclusive, to is exclusive, null = still valid
// "life" is the same kind of track: v false = known absence. No interval at all = unknown,
// and unknown is reported, never filled in. No DOM, storage or network here.
// "parent" alone says what an object belongs to (roof -> house). It may be a track too, so a
// window can move to an extension and keep its id and history. Never read meaning from an id.
// An object without "life" lives exactly as long as its parent. Nothing outlives its parent.
globalThis.TimeProps=(()=>{
 const meta=new Set(['id','parent','part','name','type','life','src'])
 // An unknown roof covering is reported, but does not hide a roof whose shape is known.
 const cosmetic=new Set(['cover'])
 const end=s=>s.to??Infinity
 const isTrack=v=>Array.isArray(v)&&v.length>0&&v[0]?.from!==undefined
 const step=(track,year)=>track.find(s=>s.from<=year&&year<end(s))
 const tracksOf=o=>['life','parent',...keysOf(o)].filter(k=>isTrack(o[k]))
 const parentAt=(o,year)=>isTrack(o.parent)?step(o.parent,year)?.v:o.parent
 const index=doc=>new Map(doc.objects.map(o=>[o.id,o]))
 function lifeOf(ids,o){while(!o.life)o=ids.get(o.parent);return o.life}
 const steps=(ids,o,key)=>isTrack(o[key])?o[key]:key==='life'?lifeOf(ids,o)
  :lifeOf(ids,o).filter(s=>s.v!==false).map(s=>({...s,v:o[key]}))
 const keysOf=o=>Object.keys(o).filter(k=>!meta.has(k))
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)

 function check(doc){
  const fail=(id,why)=>{throw Error(id+': '+why)}
  if(doc.format!=='hranky.time'||doc.version!==2)fail(doc.id,'невідомий формат')
  const ids=index(doc)
  if(ids.size!==doc.objects.length||ids.has(undefined)||ids.has(''))fail(doc.id,'повторний або порожній id')
  if(!ids.get(doc.id)||ids.get(doc.id).parent!==undefined)fail(doc.id,'немає кореня')
  for(const o of doc.objects){
   if(o.id!==doc.id&&o.parent===undefined)fail(o.id,'немає parent')
   if(o.life!==undefined&&!isTrack(o.life)||!o.life&&(o.id===doc.id||isTrack(o.parent)))fail(o.id,'немає life')
   for(const p of isTrack(o.parent)?o.parent.map(s=>s.v):o.parent===undefined?[]:[o.parent])if(!ids.has(p))fail(o.id,'немає parent '+p)
   for(const key of tracksOf(o)){
    let last=-Infinity
    for(const s of o[key]){
     if(!Number.isInteger(s.from)||s.to!==null&&!Number.isInteger(s.to)||s.from>=end(s))fail(o.id,key+': перевірте роки')
     if(s.from<last)fail(o.id,key+': проміжки перекриваються')
     if(!Object.hasOwn(doc.sources,s.src))fail(o.id,key+': немає джерела '+s.src)
     last=end(s)
    }
   }
  }
  for(const year of breaks(doc))for(const o of doc.objects){
   const seen=new Set()
   for(let q=o;q;q=ids.get(parentAt(q,year))){
    if(seen.has(q))fail(o.id,'parent замкнено в коло')
    seen.add(q)
   }
  }
  return doc
 }
 // Between two neighbouring breakpoints nothing changes, so one state serves them all.
 function breaks(doc){
  const years=new Set()
  for(const o of doc.objects)for(const key of tracksOf(o))for(const s of o[key]){
   years.add(s.from);if(s.to!==null)years.add(s.to)
  }
  return [...years].sort((a,b)=>a-b)
 }
 // What stood in this year: {objects:[{id,type,...values}], absent:[id], unknown:[id or id.key]}
 // With root: that object and everything under it, for example at(doc,1992,'b893.bath').
 function at(doc,year,root){
  const ids=index(doc),objects=[],absent=[],unknown=[],lives=new Map()
  if(root!==undefined&&!ids.has(root))throw Error('Немає об’єкта '+root)
  // true = stands, false = known absence, undefined = unknown. A parent decides first.
  function alive(o){
   if(lives.has(o))return lives.get(o)
   let v=true
   if(o.parent!==undefined){const p=ids.get(parentAt(o,year));v=p&&alive(p)}
   if(v&&o.life){const s=step(o.life,year);v=s?s.v!==false:undefined}
   lives.set(o,v)
   return v
  }
  function under(o){
   for(;o;o=ids.get(parentAt(o,year)))if(o.id===root)return true
   return false
  }
  for(const o of doc.objects){
   if(root!==undefined&&!under(o))continue
   const life=alive(o)
   if(life===undefined){unknown.push(o.id);continue}
   if(!life){absent.push(o.id);continue}
   const out={id:o.id,parent:parentAt(o,year),part:o.part,name:o.name,type:o.type}
   let whole=true
   for(const key of keysOf(o)){
    if(!isTrack(o[key])){out[key]=o[key];continue}
    const s=step(o[key],year)
    if(s)out[key]=s.v
    else{unknown.push(o.id+'.'+key);if(!cosmetic.has(key))whole=false}
   }
   out.whole=whole
   objects.push(out)
  }
  return {year,objects,absent,unknown}
 }
 // Change properties of one object only for from <= year < to. Returns a new document.
 // Every untouched object is the very same one as before, not a copy.
 function set(doc,id,values,{from,to=null,src,circa}){
  const ids=index(doc),i=doc.objects.findIndex(o=>o.id===id)
  if(i<0)throw Error('Немає об’єкта '+id)
  const o={...doc.objects[i]}
  for(const [key,v] of Object.entries(values)){
   if(key!=='life'&&(meta.has(key)&&key!=='parent'||!(key in o)))throw Error(id+': немає властивості '+key)
   const track=[]
   for(const s of steps(ids,doc.objects[i],key)){
    if(end(s)<=from||s.from>=(to??Infinity)){track.push(s);continue}
    if(s.from<from)track.push({...s,to:from})
    if(end(s)>(to??Infinity))track.push({...s,from:to})
   }
   track.push({from,to,v,...(circa?{circa}:{}),src})
   o[key]=track.sort((a,b)=>a.from-b.from)
   // A part that changes hands can no longer borrow one parent's life.
   if(key==='parent')o.life??=lifeOf(ids,doc.objects[i])
  }
  return check({...doc,objects:doc.objects.with(i,o)})
 }
 // Everything that became different in from <= year <= to.
 // before/after: a value, false = known absence, undefined = unknown.
 function changed(doc,from,to){
  const list=[]
  for(const o of doc.objects)for(const key of tracksOf(o)){
   const years=new Set(o[key].flatMap(s=>[s.from,s.to]))
   for(const year of years){
    if(year===null||year<from||year>to)continue
    const before=step(o[key],year-1),after=step(o[key],year)
    if(before&&after&&same(before.v,after.v))continue
    const s=after||before
    list.push({year,id:o.id,key,before:before?.v,after:after?.v,...(s.circa?{circa:true}:{}),src:s.src})
   }
  }
  return list.sort((a,b)=>a.year-b.year)
 }
 // The recorded steps of chosen properties that overlap from <= year <= to.
 function slice(doc,keys,from,to){
  const list=[],ids=index(doc)
  for(const o of doc.objects)for(const key of keys)if(key==='life'||key in o){
   for(const s of steps(ids,o,key))if(s.from<=to&&end(s)>from)list.push({id:o.id,key,...s})
  }
  return list
 }

 // ---- Geometry. Metres: x along a wall, y into the house, z up from the floor.
 // The house itself says where its walls are: "walls":{"north":[start,along,inward]}, all [x,y]
 // in the plan, one metre along the wall and one metre inside. "base" is the floor above ground.
 const wall=(house,name='north',offset)=>{
  const [[x0,y0],[ax,ay],[bx,by]]=house.walls[name],start=offset??y0
  return (x,y,z)=>[x0+x*ax+y*bx,start+x*ay+y*by,z+house.base]
 }
 const trim='#eee4cc',wood='#775541'
 function pen(tri,pt,wall,part){
  const face=(a,b,c,d,col)=>{tri([a,b,c],col);tri([a,c,d],col)}
  const paint=col=>col==='wall'?wall:col
  function box(x,y,z,w,b,h,col){
   col=paint(col)
   const a=pt(x,y,z),c=pt(x+w,y,z),e=pt(x+w,y+b,z),g=pt(x,y+b,z)
   const A=pt(x,y,z+h),C=pt(x+w,y,z+h),E=pt(x+w,y+b,z+h),G=pt(x,y+b,z+h)
   face(a,c,C,A,col);face(c,e,E,C,col);face(e,g,G,E,col);face(g,a,A,G,col)
   face(A,C,E,G,col);face(g,e,c,a,col)
  }
  const panel=(x,y,z,w,h,col)=>face(pt(x,y,z),pt(x+w,y,z),pt(x+w,y,z+h),pt(x,y,z+h),col)
  return {tri,pt,face,box,panel,paint,part}
 }
 const draw={
  solid({box,face,pt,paint},{boxes=[],faces=[]}){
   for(const b of boxes)box(...b)
   for(const [a,b,c,d,col] of faces)face(pt(...a),pt(...b),pt(...c),pt(...d),paint(col))
  },
  window({box,panel,face,pt},{x,y,sill:z,width:w,top,panes:n,lozenge}){
   const bar=top-.48,pane=w/n
   box(x,y-.036,z,w,.08,top-z,trim)
   for(let i=0;i<n;i++){
    const a=x+i*pane+.035,b=pane-.07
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
  },
  door({box,panel},{x,sill:z,height:h}){
   box(x,-.075,z,1.08,.12,h,trim)
   panel(x+.07,-.085,z+.03,.94,h-.12,wood)
   for(let i=0;i<2;i++){
    panel(x+.13+i*.44,-.098,z+.94,.38,h-1.12,'#39474a')
    panel(x+.13+i*.44,-.098,z+.14,.38,.68,'#59422e')
   }
   box(x+.83,-.14,z+.83,.13,.06,.04,'#c8aa6d')
  },
  balcony({box},{x,width:w,floor:z,depth}){
   box(x,-depth,z-.16,w,depth+.04,.16,'#928a7d')
   for(const h of [.12,.96]){
    box(x,-depth,z+h,w,.055,.06,wood)
    for(const u of [x,x+w-.055])box(u,-depth,z+h,.055,depth,.06,wood)
   }
   const count=Math.ceil(w/.175)
   for(let i=0;i<=count;i++)box(x+i*(w-.055)/count,-depth,z,.055,.055,1,wood)
   for(const u of [x,x+w-.055])for(let y=-depth+.17;y<0;y+=.17)box(u,y,z,.055,.055,1,wood)
  },
  stones({panel},{left,right,y=0}){
   for(let j=0;j<6;j++)for(let i=0;i<14;i++){
    const u=left+i*.53-(j%2)*.265,x=Math.max(u,left)
    if(x<right)panel(x,y-.016,j*.226,Math.min(u+.51,right)-x,.204,['#bbaf98','#cdc2aa','#ada48f','#bfb59e'][(i*7+j*3+i*j)%4])
   }
  },
  pillars({box,panel},{at,color,y=0}){
   for(const x of at){
    box(x,y-.04,-.7,.31,.38,4.13,color)
    for(let j=0;j<37;j++)panel(x,y-.05,.09*j,.31,.012,'#c5af90')
   }
  },
  gables({tri,pt},{eaves,sides,ridge,low,high,color}){
   for(const d of eaves)for(const u of sides)tri([pt(u,d,low),pt(u,ridge,high),pt(u,ridge,low)],color)
  },
  slope({face,pt,part},{eave:a,top:b,low:h,high:k,left,right,coat},house){
   const p=(u,t,off=0)=>pt(u,a+(b-a)*t,h+(k-h)*t+off)
   const first=part.colors.length
   face(p(left,0),p(right,0),p(right,1),p(left,1),house.roof)
   face(p(left,0),p(right,0),p(right,0,-.12),p(left,0,-.12),'#6a645a')
   for(const u of [left,right])face(p(u,0),p(u,1),p(u,1,-.13),p(u,0,-.13),'#554e43')
   // A finish draws its own waves and fades them with distance, so far roofs do not shimmer.
   if(coat!=null){
    for(const i of [0,1]){part.coats[first+i]=coat;part.paint[first+i]=house.roof}
    return
   }
   for(let u=left+.01;u<right-.04;u+=.145)
    face(p(u,0,.008),p(u+.045,0,.026),p(u+.045,1,.026),p(u,1,.008),'#a9aaa3')
   for(let i=1;i<=3;i++){
    const t=i/4
    face(p(left,t,.03),p(right,t,.03),p(right,t+.008,.03),p(left,t+.008,.03),'#696965')
   }
  }
 }
 // One reader per house. States and meshes are made on first use and then reused.
 function open(doc){
  check(doc)
  const years=breaks(doc),states=new Map(),plans=new Map(),parts=new Map()
  function slot(year){
   let lo=0,hi=years.length
   while(lo<hi){const mid=(lo+hi)>>>1;if(years[mid]>year)hi=mid;else lo=mid+1}
   return lo-1
  }
  function stateAt(year){
   const k=slot(year)
   if(!states.has(k))states.set(k,at(doc,k<0?-Infinity:years[k]))
   return states.get(k)
  }
  function build(group,house){
   const first=group[0],part=HouseGeometry.surface(first.name||first.part)
   part.historyId=first.part
   const tri=HouseGeometry.builder(part)
   for(const o of group){
    if(o.type==='slope')part.roof=true
    draw[o.type](pen(tri,wall(house,o.wall,o.offset),house.color,part),o,house)
   }
   return part
  }
  // The working model the map and the editor already use. undefined = the house is unknown.
  function plan(year){
   const k=slot(year)
   if(plans.has(k))return plans.get(k)
   const {objects}=stateAt(year),house=objects.find(o=>o.id===doc.id)
   let result
   if(house?.whole){
    result=HouseModel.create(house.outline.map(([x,y])=>wall(house)(x,y,0).slice(0,2)))
    Object.assign(result,{exact:true,noAutoEaves:true,parts:[],color:house.color,roof:house.roof,rise:house.rise})
    result.floors[0].height=house.height
    const groups=new Map()
    for(const o of objects){
     // An object with an unknown measurement stays out of the picture. See state().unknown.
     if(!o.part||!o.whole)continue
     if(!groups.has(o.part))groups.set(o.part,[])
     groups.get(o.part).push(o)
    }
    for(const group of groups.values()){
     const key=JSON.stringify([house.color,house.roof,house.walls,group])
     if(!parts.has(key))parts.set(key,build(group,house))
     result.parts.push(parts.get(key))
    }
   }
   plans.set(k,result)
   return result
  }
  return {doc,years,at:(year,root)=>structuredClone(root===undefined?stateAt(year):at(doc,year,root)),plan,
   changed:(from,to)=>changed(doc,from,to),
   slice:(keys,from,to)=>slice(doc,keys,from,to),
   set:(id,values,when)=>open(set(doc,id,values,when))}
 }
 return {open,check}
})()
