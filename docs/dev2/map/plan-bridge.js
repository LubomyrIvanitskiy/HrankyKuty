// Only the host knows about village coordinates, storage and its legacy appearance fields.
globalThis.PlanBridge=(()=>{
 const M=HouseModel
 let active=false
 function frame(points){
  let a=points[0],b=points[1]
  points.forEach((p,i)=>{
   const q=points[(i+1)%points.length]
   if(M.length(p,q)>M.length(a,b)){a=p;b=q}
  })
  const l=M.length(a,b),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
  return {
   local:([x,z])=>[(x-a[0])*u+(z-a[1])*v,(x-a[0])*v-(z-a[1])*u],
   world:([x,y])=>[a[0]+x*u+y*v,a[1]+x*v-y*u]
  }
 }
 function create(points,levels,wall,roof,door,shape){
  const m=M.create(points.map(frame(points).local),levels)
  m.color=wall;m.roof=roof
  if(shape==='flat'||levels>=5&&!shape)m.rise=0
  if(shape==='cross')m.axis=0
  if(door){
   const [i,t]=door,e=M.edges(m.floors[0])[i]
   if(e&&M.length(e.a,e.b)>=.9){
    const r=.45/M.length(e.a,e.b)
    e.w.holes.push({kind:'door',t:Math.max(r,Math.min(1-r,t??.5)),width:.9,height:2.1,sill:0,color:'#905731'})
   }
  }
  return m
 }
 function show(title,original,model,save,house,details=[],dated=false,revision=null){
  if(active)return
  const dlg=document.createElement('dialog'),app=document.createElement('iframe')
  dlg.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;margin:0;background:#fcf9ef'
  app.style.cssText='display:block;width:100%;height:100%;border:0'
  app.title=title;app.src='../house-editor/?v=time5'
  dlg.append(app)
  function done(){
   active=false;window.removeEventListener('message',receive);dlg.close();dlg.remove()
   document.getElementById('editHouse').focus({preventScroll:true})
  }
  let saving=false
  async function receive(e){
   if(saving||e.source!==app.contentWindow||e.origin!==location.origin)return
   const {type,data}=e.data||{}
   const reply=(type,data)=>e.source.postMessage({type,data},location.origin)
   if(type==='ready'){reply('load',{title,original,model,house,details,dated,revision:revision?.info});app.focus()}
   if(revision&&type==='scopes'){
    try{
     HouseGeometry.validate(data.after)
     HouseTime.read(house,data.after)
     reply('choices',revision.preview(data.before,data.after))
    }catch(err){reply('error',err.message)}
    return
   }
   if(revision&&type==='commitScope'){
    saving=true
    try{
     await revision.commit(data)
     if(dated)reply('draftSaved')
     else done()
    }catch(err){reply('error',err.message)}finally{saving=false}
    return
   }
   if(type==='close')done()
   if(type==='save'||type==='saveDraft'||type==='reset'){
    try{
     if(type!=='reset'){HouseGeometry.validate(data);HouseTime.read(house,data)}
     saving=true
     await save(type==='reset'?null:data)
     if(type==='saveDraft')reply('draftSaved')
     else done()
    }catch(err){reply('error',err.message)}finally{saving=false}
   }
  }
  dlg.oncancel=e=>{e.preventDefault();app.contentWindow.postMessage({type:'cancel'},location.origin)}
  window.addEventListener('message',receive)
  document.getElementById('houseTools').append(dlg);active=true;dlg.showModal()
 }
 function legacy(plan){
  return {plan,wall:M.rgb(plan.color),color:M.rgb(plan.roof),shape:plan.rise?plan.axis?'gable':'cross':'flat',floors:plan.floors.length}
 }
 // Defaults belong to the rendered copy, never to the survey or the stored draft.
 const profiles=new Map(),dressed=new WeakMap()
 function prepareRoofs(village,omitted){
  profiles.clear()
  const edges=new Map()
  village.forms.forEach(([n,points],id)=>{
   // Church, brickworks, timber chapel and shop have bespoke geometry.
   if(omitted.has(id)||[185,186,758,963].includes(id))return
   const outline=points.slice(0,n),basis=frame(outline),local=outline.map(basis.local)
   const span=k=>Math.max(...local.map(p=>p[k]))-Math.min(...local.map(p=>p[k]))
   const width=Math.min(span(0),span(1)),large=village.houses[id][1]===3
   const r=large?.26:Math.round(Math.max(.28,Math.min(.54,.18+.032*width))*100)/100
   const options={front:r,back:r,left:r,right:r,equal:true,thickness:.12,soffit:3,tint:'#956f50',gutters:true,shared:[]}
   profiles.set(id,{options,basis})
   for(let i=0;i<n;i++){
    const j=(i+1)%n,key=p=>p.slice(0,2).join(',')
    const a=key(outline[i]),b=key(outline[j]),other=edges.get(b+'/'+a)
    const segment=[local[i],local[j]]
    if(other){
     options.shared.push(segment)
     other.options.shared.push(other.segment)
    }
    edges.set(a+'/'+b,{options,segment})
   }
  })
 }
 function withRoof(id,plan){
  const profile=profiles.get(id)
  if(!profile||!plan||plan.overhang||plan.eaves||plan.noAutoEaves||plan.customRoof)return plan
  if(dressed.has(plan))return dressed.get(plan)
  let result=plan
  if(plan.exact){
   const n=HouseGeometry.roofEdges(plan.parts[0]).length
   if(n&&n<=1500)result={...plan,overhang:profile.options}
  }else if(plan.rise)result={...plan,eaves:profile.options.front,gutters:true}
  dressed.set(plan,result)
  return result
 }
 // Read only roof triangles from the existing map buffer. The same edge joins
 // drive the editor and the map. Close detail is culled with windows and doors.
 function trimRoof(id,far,near,start){
  const profile=profiles.get(id)
  if(!profile)return
  const {options,basis}=profile,roof=[]
  for(let i=start;i<far.length;i+=21){
   const tag=far[i+6]
   if(tag===2||tag>=64)for(let j=i;j<i+21;j++)roof.push(far[j])
  }
  const p=HouseGeometry.fromBuffers('Дах',[[roof.length?roof:far.slice(start),false]],(x,y,z)=>[...basis.local([x,z]),y])
  const edge=HouseGeometry.roofEdges(p)
  if(!edge.length)return
  const wood=[.46,.34,.255,1],metal=[.31,.37,.38,1]
  HouseGeometry.overhang(null,p,options,edge,(a,b,c,d,color,coat,src)=>{
   const dst=src==null?near:far
   const ink=src==null?(coat===24?metal:wood):p.ink.slice(src*12,src*12+4)
   for(const q of [a,b,c,a,c,d]){
    const [x,z]=basis.world(q)
    dst.push(x,q[2],z,...ink)
   }
  })
 }
 const compiled=new WeakMap()
 function emit(plan,world,base,far,near){
  let arrays=compiled.get(plan)
  if(!arrays){
   const layers=[[],[]]
   for(const f of HouseGeometry.mesh(plan,null,2)){
    const dst=layers[+!!f.near], [a,b,c]=f.points
    if(f.coat!=null){
     // Same seven floats per vertex as other map meshes. Unpack RGB before interpolation.
     const rgb=M.rgb(f.color).reduce((v,n)=>v*256+Math.min(255,Math.round(n*f.light)),0)
     f.points.forEach((p,i)=>dst.push(...p,...f.uv[i],rgb,-.46-.001*f.coat))
     continue
    }
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
    const light=f.roof?.91:!l||b[2]===c[2]&&a[2]===c[2]?1:.72+.25*Math.abs(dx/l)
    const col=f.raw||[...M.rgb(f.color).map(n=>n*light/255),f.roof?2:1]
    for(let i=0;i<3;i++){
     const p=f.points[i],j=f.raw?4*i:0
     dst.push(...p,col[j],col[j+1],col[j+2],far!==near&&(f.textured||plan.heritage)&&col[j+3]<0?col[j+3]*.1:col[j+3])
    }
   }
   arrays=layers.map(a=>new Float64Array(a));compiled.set(plan,arrays)
  }
  for(let k=0;k<2;k++){
   const a=arrays[k],dst=k?near:far
   for(let i=0;i<a.length;i+=7){
    const [x,z]=world([a[i],a[i+1]])
    dst.push(x,base+a[i+2],z,a[i+3],a[i+4],a[i+5],a[i+6])
   }
  }
 }
 return {get active(){return active},create,show,legacy,emit,frame,prepareRoofs,withRoof,trimRoof}
})()
