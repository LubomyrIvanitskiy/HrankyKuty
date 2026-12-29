'use strict'
const G=HouseGeometry
let vertices=false,pickedPanels=null
let partId=0,faceId=0,corner=0,dimension=2
const names={block:'Блок',beam:'Балка',post:'Стовп',log:'Колода',mesh:'Поверхня'}
function usePart(i,face=0){
 vertices=false;clear();mode='parts';if(!model.exact||!model.parts?.[i]?.opening)three=true;cut=false;partId=i;faceId=face;corner=0;setPanel(true)
}
function addPart(p){
 if(revision)p.historyId=crypto.randomUUID()
 model.parts??=[];usePart(model.parts.push(p)-1)
}
function changeRoof(kind){
 model.parts=(model.parts||[]).filter(p=>!p.roof)
 model.customRoof=!!kind
 if(kind)addPart(G.roof(model,kind))
}
function roofOptions(action){
 action('Дах за точками',()=>changeRoof('current'))
 if(model.floors.at(-1).points.length===4){
  action('Ламаний',()=>changeRoof('broken'))
  action('Вальмовий',()=>changeRoof('hip'))
  action('Коротші вальми',()=>changeRoof('short'))
 }
 if(model.customRoof){
  action('Змінити точки',()=>usePart(model.parts.findIndex(p=>p.roof)))
  action('Типовий дах',()=>changeRoof(null))
 }
}
function workshop(out,heading,field,action,choose,openingControls){
 function button(text,fn){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;out.append(b)
 }
 function subtitle(text){
  const s=document.createElement('strong');s.className='legend';s.textContent=text;out.append(s)
 }
 const parts=model.parts||[]
 partId=Math.max(0,Math.min(partId,parts.length-1))
 const p=parts[partId],label=q=>q.name||names[q.kind]
 heading(p?'Деталі · '+label(p):'Деталі')
 const points=floor().points
 const center=[0,1].map(i=>points.reduce((n,p)=>n+p[i],0)/points.length)
 const top=model.floors.slice(0,level+1).reduce((s,f)=>s+f.height,0)
 function xyz(a,title,min=-500,max=500){
  subtitle(title)
  for(let i=0;i<3;i++)field('XYZ'[i],a,i,min,max,.01)
 }
 function surfaceControls(faces){
  if(!faces.length)return
  const current=p.coats?.[faceId]
  const options={auto:'Як у деталі',...Object.fromEntries(G.labels.map((label,i)=>['m'+i,label]))}
  choose('Матеріал поверхні',{coat:current==null?'auto':'m'+current},'coat',options,'auto',value=>{
   for(const i of faces){
    if(value==='auto'){if(p.coats)delete p.coats[i];if(p.paint)delete p.paint[i]}
    else (p.coats??={})[i]=Number(value.slice(1))
   }
  })
  const material=current??Number(p.skin||0)
  field('Колір поверхні',{
   get c(){return p.paint?.[faceId]||(material?G.finishes[material][1]:p.colors?.[faceId]||p.color)},
   set c(v){for(const i of faces){
    if(p.coats?.[i]==null)(p.coats??={})[i]=Number(p.skin||0)
    ;(p.paint??={})[i]=v
   }}
  },'c')
  if(faces.some(i=>p.paint?.[i]))action('Відновити колір',()=>{for(const i of faces)delete p.paint[i]})
  if(faces.some(i=>p.coats?.[i]!=null||p.paint?.[i]))action('Скинути покриття',()=>{for(const i of faces){if(p.paint)delete p.paint[i];if(p.coats)delete p.coats[i]}})
 }
 if(p){
  if(pickedPanels){
   heading('Виділено граней · '+pickedPanels.size)
   for(const [kind,label] of Object.entries(fixtureNames))button(label,()=>{
    if(!pickedPanels.size||pickedPanels.size>=p.colors.length)return error('Виберіть частину фасаду')
    edit(()=>{
     const ranges=[...pickedPanels].map(first=>({first,count:1,kind,wall:null,key:'selection'}))
     const length=model.parts.length
     separateDetails(model,model,ranges)
     if(model.parts.length===length)throw Error('Не вдалося відокремити деталь')
     usePart(length)
    })
   })
   button('Скасувати',()=>{pickedPanels=null;refresh()})
   return
  }
  if((p.mount||p.opening)&&!vertices){
   const kind=p.mount?.settings.kind||p.opening.kind
   heading(kind==='balcony'?'Балкон':kind==='door'?'Двері':'Вікно')
   if(p.mount){
    const f=p.mount,side=f.x[0]*Math.cos(az)-f.x[1]*Math.sin(az)<0?-1:1
    if(p.fixture)heading(fixtureNames[p.fixture]||p.name)
    for(const [text,axis,d] of [['← 5 см','x',-side],['5 см →','x',side],['↑ 5 см','y',1],['↓ 5 см','y',-1]])
     action(text,()=>shiftFixture(p,axis,.05*d))
   }
   if(p.opening){
    const o=p.opening,[u,v]=o.axis
    const right=(three?u*Math.cos(az)-v*Math.sin(az):u)<0?-1:1
    for(const dir of [-1,1])button(dir<0?'← 5 см':'5 см →',()=>{
     const at=o.at
     edit(()=>G.moveOpening(model,p,at+.05*right*dir,o.low))
     if(Math.abs(o.at-at)<.0001)error('Немає місця. Виберіть «Перенести» або поміняйте місцями з вікном.')
    })
   }
   if(kind==='door'&&p.fixture!=='gate')action('＋ Додати балкон',()=>addPart(Balconies.underDoor(model,p)))
   mountActions(out,p.fixture||kind,{part:partId},()=>{
    parts.splice(partId,1)
    if(parts.length)usePart(0)
    else clear()
   })
   if(p.fixture){
    surfaceControls(surfacePatch(p,faceId).faces)
    choose('Деталь',{part:String(partId)},'part',Object.fromEntries(parts.map((q,i)=>[i,(i+1)+' · '+label(q)])),'0',i=>usePart(+i))
    return
   }
   if(kind==='balcony'){Balconies.controls(p,field,choose,action);return}
   if(p.mount){
    const controls={kind}
    for(const k of ['width','height','style','frame','color','porch']){
     Object.defineProperty(controls,k,{get:()=>p.mount.settings[k],set:value=>{
      parts[partId]=Mounts.change(p,k,value);faceId=corner=0
     }})
    }
    openingControls(controls,kind==='door')
    if(three)surfaceControls(surfacePatch(p,faceId).faces)
    choose('Деталь',{part:String(partId)},'part',Object.fromEntries(parts.map((q,i)=>[i,(i+1)+' · '+label(q)])),'0',i=>usePart(+i))
    return
   }
  }
  if(!p.opening||vertices)choose('Деталь',{part:String(partId)},'part',Object.fromEntries(parts.map((q,i)=>[i,(i+1)+' · '+label(q)])),'0',i=>usePart(+i))
  if(p.opening&&!vertices){
   heading(p.opening.kind==='door'?'Двері':'Вікно')
   const controls={kind:p.opening.kind}
   const params={style:'original',porch:'original',color:controls.kind==='window'?'#688899':'#905731',frame:'#f9f3de',...p.design,width:p.opening.half*2,height:p.opening.high-p.opening.low}
   for(const key of ['style','porch','width','height','color','frame']){
    Object.defineProperty(controls,key,{get:()=>params[key],set:value=>{
     G.restyle(model,p,{[key]:value});faceId=corner=0
    }})
   }
   if(three)surfaceControls(surfacePatch(p,faceId).faces)
   openingControls(controls,true,true)
   const [u,v]=p.opening.axis
   const projected=three?u*Math.cos(az)-v*Math.sin(az):u
   const vertical=Math.abs(projected)<.05
   const side=vertical?(three?u*Math.sin(az)+v*Math.cos(az):v)<0?-1:1:projected<0?-1:1
   for(const d of [1,-1]){
    const edge=G.edgeMove(model,p,d*side)
    if(!edge)continue
    const name=vertical?(d>0?'До нижнього краю':'До верхнього краю'):(d>0?'До правого краю':'До лівого краю')
    button(name,()=>{
     const place=()=>edit(edge.apply)
     if(edge.other)confirmAction('На краю є '+(edge.other.opening.kind==='door'?'двері':'вікно')+'. Перенести їх на звільнене місце?',place)
     else place()
    })
   }
   const o=p.opening
   field('Від кута, м',{get n(){return o.at},set n(v){G.moveOpening(model,p,v,o.low)}},'n',0,o.length,.01)
   if(o.kind==='window')field('Висота низу, м',{get n(){return o.low},set n(v){G.moveOpening(model,p,o.at,v)}},'n',0,100,.01)

   for(const d of [-1,1]){
    const q=G.swapTarget(model,p,side*d)
    if(q)action('Поміняти місцями '+(d<0?'←':'→'),()=>G.swap(p,q))
   }

   choose('Деталь',{part:String(partId)},'part',Object.fromEntries(parts.map((q,i)=>[i,(i+1)+' · '+label(q)])),'0',i=>usePart(+i))
   return
  }
  if(model.exact&&!three)return
  if(model.exact&&three&&partId===0&&p.kind==='mesh'&&!vertices){
   button('Відокремити деталь',()=>{
    pickedPanels=new Set(surfacePatch(p,faceId).faces)
    refresh()
   })
  }
  if(!vertices&&three){
   const mesh=p.kind==='mesh'?p:G.bake(p)
   if(faceId>=mesh.colors.length)faceId=0
   surfaceControls(surfacePatch(mesh,faceId).faces)
  }
  choose('Фактура всієї деталі',p,'skin',{'0':'Власний колір','1':'Стріха','2':'Побілка','3':'Дошки','4':'Камінь'},'0')
  if(p.kind==='mesh'){
   if(!vertices){
    const patch=surfacePatch(p,faceId)
    if(patch.faces.length&&p.name==='Прямокутник'&&p.points.length===4){
     const [a,b,c,d]=p.points
     field('Ширина, м',{get n(){return b[0]-a[0]},set n(v){b[0]=c[0]=a[0]+v}},'n',.01,500,.01)
     field('Висота, м',{get n(){return d[2]-a[2]},set n(v){d[2]=c[2]=a[2]+v}},'n',.01,500,.01)
     for(let i=0;i<3;i++)field('XYZ'[i]+' · м',{get n(){return a[i]},set n(v){const delta=v-a[i];for(const q of p.points)q[i]+=delta}},'n',-500,500,.01)
    }
   }else{
   faceId=Math.min(Math.max(0,faceId),p.colors.length-1)
   field('Грань із '+p.colors.length,{get n(){return faceId+1},set n(v){faceId=Math.round(v)-1}},'n',1,p.colors.length,1)
   const ids=p.indices.slice(faceId*3,faceId*3+3)
   choose('Вершина',{corner:String(corner)},'corner',ids.map((id,i)=>'ABC'[i]+' · №'+(id+1)),'0',i=>corner=+i)
   choose('Тягнути по',{dim:String(dimension)},'dim',['X','Y','Z ↑'],'2',i=>dimension=+i)
   xyz(p.points[ids[corner]],'Координати вершини, м')
   if(p.paint[faceId]!=='hide')surfaceControls([faceId])
   else field('Колір грані',{get c(){return p.paint[faceId]==='hide'?p.colors[faceId]:p.paint[faceId]||p.colors[faceId]},set c(v){p.paint[faceId]=v}},'c')
   action('Злам грані',()=>{G.divide(p,faceId);corner=2})
   action('Повернути ABC',()=>{
    const i=3*faceId
    p.indices.splice(i,3,ids[1],ids[2],ids[0])
    if(p.ink.length){const j=12*faceId,attrs=p.ink.slice(j,j+12);p.ink.splice(j,12,...attrs.slice(4),...attrs.slice(0,4))}
    corner=(corner+2)%3
   })
   action('Поділити AB',()=>{G.divide(p,faceId,true);corner=2})
   action('Продовжити AB',()=>{
    const [a,b,c]=ids.map(i=>p.points[i])
    const q=c.map((v,i)=>a[i]+b[i]-v)
    const color=p.colors[faceId]
    G.builder(p)([b,a,q],color,p.ink.length?[0,1,2].map(()=>[...M.rgb(color).map(x=>x/255),1]):null)
    faceId=p.colors.length-1;corner=2
   })
   field('З’єднати з №',{get n(){return ids[corner]+1},set n(n){
    const i=Math.round(n)-1
    if(!ids.includes(i))p.indices[faceId*3+corner]=i
   }},'n',1,p.points.length,1)
   action('Відновити грань',()=>delete p.paint[faceId])
   action('Сховати грань',()=>p.paint[faceId]='hide',true)
   }
  }else{
   if(!Number(p.skin))field('Колір',p,'color')
   field('Кількість',p,'count',1,200,1)
   xyz(p.size,'Розмір, м',.01)
   xyz(p.center,'Центр, м')
   xyz(p.angle,'Поворот, °',-360,360)
   if(p.count>1)xyz(p.step,'Зсув кожної копії, м')
   action('До точок',()=>{parts[partId]=G.bake(p);usePart(partId)})
   action('Копіювати',()=>{const q=structuredClone(p);q.center[2]+=.2;addPart(q)})
  }
  if(!model.exact||parts.length>1&&!(partId===0&&parts.some(q=>q.opening)))action('Вилучити деталь',()=>{if(p.roof)model.customRoof=false;parts.splice(partId,1);usePart(0)},true)
 }
 subtitle('Додати деталь')
 action('＋ Випуски балок',()=>{
  const row=G.timbers(model,level)
  model.parts??=[];usePart(model.parts.length);model.parts.push(...row)
 })
 for(const k of ['beam','post','log','block'])action('＋ '+names[k],()=>addPart(G.primitive(k,[...center,k==='post'?1.3:top])))
 if(!vertices)action('＋ Прямокутник',()=>{
  const q=G.surface('Прямокутник'),[x,y]=center,add=G.builder(q)
  const a=[x-1,y,top],b=[x+1,y,top],c=[x+1,y,top+1],d=[x-1,y,top+1]
  add([a,b,c],model.roof);add([a,c,d],model.roof);addPart(q)
 })
 if(vertices)action('＋ Грань',()=>{
  const q=G.surface('Грань'),[x,y]=center
  G.builder(q)([[x-1,y,top],[x+1,y,top],[x,y,top+1]],model.roof);addPart(q)
 })
 subtitle('Будинок')
 button('План з нуля',freshPlan)
 function freshPlan(){confirmAction('Почати з чистого плану на місці хати? Дію можна скасувати.',()=>edit(()=>{
  model=M.create(model.floors[0].points);level=0;clear();camera=null;three=false;setPanel(false)
 }))}

 button('Лише блок',()=>confirmAction('Залишити один блок для моделювання з нуля?',()=>edit(()=>{
  model=M.create(model.floors[0].points);model.exact=true;level=0;addPart(G.primitive('block',[...center,.5]))
 })))
 button('Експорт JSON',()=>{
  try{
   const a=document.createElement('a');a.download='model.hata.json';a.href=URL.createObjectURL(new Blob([G.encode(model)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch(e){error(e.message)}
 })
 button('Імпорт JSON',()=>{
  const el=document.createElement('input');el.type='file';el.accept='.json'
  el.onchange=async()=>{
   try{
    if(el.files[0].size>24000000)throw Error('Файл завеликий')
    const m=G.decode(await el.files[0].text())
    edit(()=>{model=m;level=0;usePart(0);camera=null})
   }catch{error('Перевірте файл .hata.json')}
  };el.click()
 })
}
function wire(){
 const el=$('wire');el.replaceChildren()
 const part=model.parts?.[partId]
 if(mode!=='parts'||!part||!render?.project)return
 const p=part.kind==='mesh'?part:G.bake(part)
 if(pickedPanels){
  const xy=i=>render.project(p.points[i]).slice(0,2).join(',')
  el.innerHTML='<path fill="#17694e55" stroke="#17694e" d="'+[...pickedPanels].map(j=>'M'+p.indices.slice(3*j,3*j+3).map(xy).join('L')+'Z').join('')+'"/>'
  return
 }
 if((p.opening||p.mount)&&!vertices){
  const pts=p.points.map(render.project)
  const xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1]),x=Math.min(...xs),y=Math.min(...ys)
  el.innerHTML='<rect x="'+(x-3)+'" y="'+(y-3)+'" width="'+(Math.max(...xs)-x+6)+'" height="'+(Math.max(...ys)-y+6)+'" rx="4" stroke="#17694e" stroke-width="2" fill="#17694e11"/>'
  return
 }
 if(!vertices){
  const patch=surfacePatch(p,faceId)
  const xy=i=>render.project(p.points[i]).slice(0,2)
  el.innerHTML='<path stroke="#17694e" fill="none" stroke-width="2" d="'+patch.edges.map(([a,b])=>'M'+xy(a)+'L'+xy(b)).join('')+'"/>'
  return
 }
 const pts=p.indices.slice(faceId*3,faceId*3+3).map(i=>render.project(p.points[i]).slice(0,2))
 el.innerHTML='<polygon points="'+pts.join(' ')+'" fill="#e0ac4333" stroke="#ae4021" stroke-width="2"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===corner?7:4)+'" fill="'+(i===corner?'#b8401b':'#15473e')+'" stroke="white"/>').join('')
}
function startVertex(x,y){
 const p=model.parts?.[partId]
 if(mode!=='parts'||p?.kind!=='mesh')return
 if(!vertices)return
 const a=p.points[p.indices[faceId*3+corner]],from=render.project(a)
 if(Math.hypot(x-from[0],y-from[1])>16)return
 const to=render.project(a.map((v,i)=>v+(dimension===i?1:0)))
 const u=to[0]-from[0],v=to[1]-from[1]
 if(u*u+v*v<1)return
 drag.before=state()
 const initial=a[dimension]
 drag.vertex=(dx,dy)=>{a[dimension]=Math.round(100*(initial+(dx*u+dy*v)/(u*u+v*v)))/100;faces=null}
}
// Find the edge-connected patch in the picked plane. Interior diagonals cancel.
function surfacePatch(p,id){
 const tri=i=>p.indices.slice(i*3,i*3+3)
 const empty={faces:[],edges:[]}
 const ids=tri(id)
 if(ids.length!==3||p.paint[id]==='hide')return empty
 const [a,b,c]=ids.map(i=>p.points[i])
 const sub=q=>q.map((v,i)=>v-a[i])
 const u=sub(b),v=sub(c)
 const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3])
 const len=Math.hypot(...n)
 if(len<1e-10)return empty
 const plane=p.points.map(q=>Math.abs(sub(q).reduce((d,x,k)=>d+x*n[k],0))<.0001*len)
 const key=(x,y)=>Math.min(x,y)+':'+Math.max(x,y)
 const adjacent=new Map(),edges=[]
 for(let i=0;i<p.colors.length;i++){
  const t=tri(i)
  if(p.paint[i]==='hide'||!t.every(j=>plane[j]))continue
  edges[i]=t.map((x,j)=>{
   const y=t[(j+1)%3],k=key(x,y)
   if(!adjacent.has(k))adjacent.set(k,[])
   adjacent.get(k).push(i)
   return [x,y,k]
  })
 }
 const seen=new Set([id]),boundary=new Map()
 for(const i of seen)for(const [x,y,k] of edges[i]){
  for(const j of adjacent.get(k))seen.add(j)
  if(boundary.has(k))boundary.delete(k);else boundary.set(k,[x,y])
 }
 return {faces:[...seen],edges:[...boundary.values()]}
}
