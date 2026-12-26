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
 function show(title,original,model,save){
  if(active)return
  const dlg=document.createElement('dialog'),app=document.createElement('iframe')
  dlg.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;margin:0;background:#fcf9ef'
  app.style.cssText='display:block;width:100%;height:100%;border:0'
  app.title=title;app.src='../house-editor/?v=materials1'
  dlg.append(app)
  function done(){
   active=false;window.removeEventListener('message',receive);dlg.close();dlg.remove()
   document.getElementById('editHouse').focus({preventScroll:true})
  }
  function receive(e){
   if(e.source!==app.contentWindow||e.origin!==location.origin)return
   const {type,data}=e.data||{}
   const reply=(type,data)=>e.source.postMessage({type,data},location.origin)
   if(type==='ready'){reply('load',{title,original,model});app.focus()}
   if(type==='close')done()
   if(type==='save'||type==='reset'){
    try{
     if(type==='save')M.validate(data)
     save(type==='reset'?null:data);done()
    }catch(err){reply('error',err.message)}
   }
  }
  dlg.oncancel=e=>{e.preventDefault();app.contentWindow.postMessage({type:'cancel'},location.origin)}
  window.addEventListener('message',receive)
  document.getElementById('houseTools').append(dlg);active=true;dlg.showModal()
 }
 function legacy(plan){
  return {plan,wall:M.rgb(plan.color),color:M.rgb(plan.roof),shape:plan.rise?plan.axis?'gable':'cross':'flat',floors:plan.floors.length}
 }
 function build(plan,outline,base,emit){
  const {world}=frame(outline)
  for(const f of M.mesh(plan,null,2)){
   const [a,b,c]=f.points
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
   const light=f.roof?.91:!l||b[2]===c[2]&&a[2]===c[2]?1:.72+.25*Math.abs(dx/l)
   const col=M.rgb(f.color).map(n=>n/255)
   for(const p of f.points)emit(world(p),base+p[2],col,light,f.roof)
  }
 }
 return {get active(){return active},create,show,legacy,build,frame}
})()
