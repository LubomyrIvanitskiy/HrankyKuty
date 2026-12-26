// All distances are in metres. X/Y are plan coordinates, Z is elevation.
globalThis.HouseModel=(()=>{
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
const area=p=>p.reduce((s,a,i)=>s+cross([0,0],a,p[(i+1)%p.length]),0)/2
function project(p,a,b){
 const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(length(a,b)**2||1)))
 const q=mix(a,b,t)
 return {t,q,d:length(q,p)}
}
const wall=(width=.28)=>({width,color:null,holes:[]})
function create(points=[[0,0],[10,0],[10,7],[0,7]],count=1){
 return {version:1,color:'#ddceb6',roof:'#526b6d',rise:2,axis:1,
 floors:Array.from({length:count},()=>({height:3,points:structuredClone(points),walls:points.map(()=>wall()),inside:[]}))}
}
function edges(f){
 return f.points.map((a,i)=>({a,b:f.points[(i+1)%f.points.length],w:f.walls[i]})).concat(f.inside)
}
// Ear clipping keeps a concave footprint, including re-entrant corners.
function triangles(points){
 let p=area(points)>0?points.slice():points.slice().reverse(),out=[]
 while(p.length>2){
  let i=p.findIndex((b,i)=>{
   const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length]
   if(cross(a,b,c)<=1e-8)return false
   if(p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>=-1e-9&&cross(b,c,q)>=-1e-9&&cross(c,a,q)>=-1e-9))return false
   out.push([a,b,c]);return true
  })
  if(i<0)throw Error('Перевірте контур будинку')
  p.splice(i,1)
 }
 return out
}
function validate(m){
 for(const f of m.floors){
  const p=f.points
  if(Math.abs(area(p))<.5)throw Error('Замалий контур')
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
   if(j===i+1||!i&&j===p.length-1)continue
   const a=p[i],b=p[(i+1)%p.length],c=p[j],d=p[(j+1)%p.length]
   if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||project(a,c,d).d<.001||project(c,a,b).d<.001)throw Error('Зовнішні стіни перетинаються')
  }
  triangles(p)
  for(const {a,b,w} of edges(f)){
   let l=length(a,b),end=0
   if(!Number.isFinite(l)||l<.01)throw Error('Закоротка стіна')
   const B=w.balcony
   if(B&&(![B.t,B.width,B.height,B.depth].every(Number.isFinite)||!f.walls.includes(w)||B.width<.5||B.depth<.3||B.height<.5||B.t*l-B.width/2<-.00001||B.t*l+B.width/2>l+.00001))throw Error('Балкон виходить за край стіни')
   for(const h of [...w.holes].sort((a,b)=>a.t-b.t)){
    if(h.t*l-h.width/2<end-1e-7||h.t*l+h.width/2>l+1e-7||h.sill+h.height>f.height)throw Error('Отвір не вміщається або перекриває інший')
    end=h.t*l+h.width/2
   }
  }
 }
}
const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
// Outward normal follows the footprint winding. Used for the plan, picking and mesh.
function deck(f,e){
 const {a,b,w}=e,B=w.balcony,l=length(a,b),r=B.width/(2*l)
 const near=mix(a,b,B.t-r),end=mix(a,b,B.t+r),s=Math.sign(area(f.points))
 const offset=(p,d)=>[p[0]+s*(b[1]-a[1])*d/l,p[1]-s*(b[0]-a[0])*d/l]
 return [near,end,offset(end,B.depth+w.width/2),offset(near,B.depth+w.width/2)]
}
function tint(hex,factor){
 return '#'+rgb(hex).map(x=>Math.min(255,Math.round(x*factor)).toString(16).padStart(2,'0')).join('')
}
// Clip thin joint bands to each triangle, including roof valleys and concave plans.
function clip(poly,axis,limit,sign){
 const out=[]
 poly.forEach((a,i)=>{
  const b=poly[(i+1)%poly.length],x=sign*(a[axis]-limit),y=sign*(b[axis]-limit)
  if(x>=0)out.push(a)
  if(x*y<0)out.push(mix(a,b,x/(x-y)))
 })
 return out
}
// Triangle soup shared by the village renderer and the independent preview.
function mesh(m,cut=null,foundation=.18){
 let out=[],z=0
 function tri(a,b,c,col,roof=false){out.push({points:[a,b,c],color:col,roof})}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function joints(t,axis,step,size,color,roof=false){
  const values=t.map(p=>p[axis]),min=Math.min(...values),max=Math.max(...values)
  step*=Math.max(1,Math.ceil((max-min)/(step*100)))
  for(let n=Math.floor(min/step);n*step<max;n++){
   const a=n*step,poly=clip(clip(t,axis,a,1),axis,a+size,-1).map(([x,y,z])=>[x,y,z+.009])
   for(let j=2;j<poly.length;j++)tri(poly[0],poly[j-1],poly[j],color,roof)
  }
 }
 function balcony(f,e){
  const B=e.w.balcony,p=deck(f,e),h=B.height,c=B.color
  const at=(p,y)=>[...p,z+y]
  const panel=(a,b,y,Y,col)=>quad(at(a,y),at(b,y),at(b,Y),at(a,Y),col)
  const slab=B.floorColor||'#bfaf95'
  quad(...p.map(q=>at(q,.01)),slab);quad(...p.map(q=>at(q,-.16)),'#867e73')
  function bar(a,b,y,Y,r,col){
   const l=length(a,b)||1,u=(b[0]-a[0])*r/l,v=(b[1]-a[1])*r/l
   const ring=[[a[0]-v,a[1]+u],[b[0]-v,b[1]+u],[b[0]+v,b[1]-u],[a[0]+v,a[1]-u]]
   ring.forEach((q,i)=>panel(q,ring[(i+1)%4],y,Y,i%2?col:tint(col,.87)))
   quad(...ring.map(q=>at(q,Y)),col)
  }
  for(let i=1;i<=3;i++){
   const a=p[i],b=p[(i+1)%4],l=length(a,b)
   panel(a,b,-.16,.01,tint(slab,.8))
   if(B.rail==='none')continue
   const count=Math.ceil(l/(B.rail==='metal'?.15:1.1))
   for(let j=0;j<=count;j++){
    const [x,y]=mix(a,b,j/count),d=B.rail==='metal'?.018:.042
    bar([x-d,y],[x+d,y],0,h,d,c)
   }
   bar(a,b,h-.065,h,.05,c)
   if(B.rail==='wood')for(const y of [.19,h*.47,h*.75])bar(a,b,y,y+.09,.033,c)
   if(B.rail==='solid')bar(a,b,0,h-.07,.065,c)
   if(B.rail==='metal')bar(a,b,.08,.115,.025,c)
  }
 }
 for(const [k,f] of m.floors.entries()){
  if(cut!==null&&k!==cut)continue
  let top=z+f.height
  const slab=triangles(f.points)
  for(const t of slab){
   const col=f.floorColor||'#d6bd96',pts=t.map(p=>[...p,z])
   tri(...pts,col)
   if(cut!==null&&['tile','plank','laminate'].includes(f.cover)){
    const tile=f.cover==='tile',shade=tint(col,.68)
    joints(pts,1,tile?.55:f.cover==='plank'?.22:.32,.014,shade)
    if(tile||f.cover==='laminate')joints(pts,0,tile?.55:1.45,.014,shade)
   }
  }
  if(k<m.floors.length-1&&cut===null)for(const t of slab)tri(...t.map(p=>[...p,top-.01]),'#d6bd96')
  for(const {a,b,w} of edges(f)){
   const l=length(a,b),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,r=w.width/2
   const at=(x,y,d)=>[a[0]+u*x-v*d,a[1]+v*x+u*d,z+y]
   function box(x,X,y,Y,d,col){
    if(X<=x||Y<=y)return
    const ring=h=>[at(x,h,-d),at(X,h,-d),at(X,h,d),at(x,h,d)]
    const lo=ring(y),hi=ring(Y)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],col)}
    quad(...hi,col);quad(...lo,col)
   }
   let cursor=-r
   const outer=f.walls.includes(w),side=-Math.sign(area(f.points)),col=w.color||m.color
   const finish=outer&&w.finish!=='bare'?(w.finish&&w.finish!=='inherit'?w.finish:m.finish||'plaster'):w.material
   if(outer&&w.balcony)balcony(f,{a,b,w})
   function block(x,X,y=0,Y=f.height){
    if(X<=x||Y<=y)return
    box(x,X,y,Y,r,col)
    const brick=finish==='brick'||finish==='block',wood=finish==='wood'
    if(!brick&&!wood&&finish!=='siding')return
    const row=finish==='brick'?.135:finish==='block'?.32:wood?.21:.27
    const step=Math.max(l/90,finish==='brick'?.38:.68)
    for(const face of outer?[side]:[-1,1]){
     const d=face*(r+.008)
     const stripe=(a,b,c,e,color)=>{
      if(b>a&&e>c)quad(at(a,c,d),at(b,c,d),at(b,e,d),at(a,e,d),color)
     }
     const joint=brick?tint(col,1.38):tint(col,.66)
     for(let n=Math.floor(y/row);n*row<Y;n++){
      const low=n*row,high=Math.min(Y,low+row)
      stripe(x,X,Math.max(y,low),Math.min(high,low+.018),joint)
      if(brick){
       const shift=n%2*step/2
       for(let j=Math.floor((x-shift)/step);j*step+shift<X;j++){
        const left=j*step+shift
        stripe(Math.max(left,x),Math.min(X,left+.016),Math.max(low+.018,y),high,joint)
       }
      }else if(wood&&n%2)stripe(x,X,Math.max(y,low+.018),high,tint(col,.9))
     }
    }
   }
   for(const h of [...w.holes].sort((a,b)=>a.t-b.t)){
    const x=l*h.t-h.width/2,X=x+h.width,y=h.sill,Y=y+h.height
    block(cursor,x);block(x,X,0,y);block(x,X,Y)
    box(x,X,y,Y,.025,h.color)
    const frame='#f9f3de'
    for(const s of [x,X-.055])box(s,s+.055,y,Y,.065,frame)
    for(const s of [y,Y-.055])box(x,X,s,s+.055,.065,frame)
    if(h.kind==='window')box(l*h.t-.025,l*h.t+.025,y,Y,.055,frame)
    cursor=X
   }
   block(cursor,l+r)
   if(k===0&&cut===null)box(-r,l+r,-foundation,0,r,'#898175')
  }
  z=top
  if(k!==m.floors.length-1||cut!==null)continue
  const axis=m.axis,coords=f.points.map(p=>p[axis]),lo=Math.min(...coords),hi=Math.max(...coords),mid=(lo+hi)/2
  const up=p=>[...p,z+m.rise*(1-Math.abs(p[axis]-mid)/(hi-mid))]
  function split(a,b){
   return (a[axis]-mid)*(b[axis]-mid)<0?[a,mix(a,b,(mid-a[axis])/(b[axis]-a[axis]))]:[a]
  }
  for(const t of slab){
   const ring=t.flatMap((p,i)=>split(p,t[(i+1)%3]))
   for(const sign of [-1,1]){
    const part=ring.filter(p=>sign*(p[axis]-mid)>=-1e-8)
    for(let j=2;j<part.length;j++){
     const pts=[up(part[0]),up(part[j-1]),up(part[j])]
     tri(...pts,m.roof,true)
     if(m.cover==='tile')joints(pts,axis,.31,.032,tint(m.roof,.65),true)
     if(['tile','metal','slate'].includes(m.cover))joints(pts,1-axis,m.cover==='metal'?.62:m.cover==='tile'?.25:.16,m.cover==='slate'?.045:.022,tint(m.roof,m.cover==='metal'?1.4:.74),true)
    }
   }
  }
  f.points.forEach((a,i)=>{
   const b=f.points[(i+1)%f.points.length],line=[...split(a,b),b]
   for(let j=1;j<line.length;j++){
    const p=line[j-1],q=line[j]
    quad([...p,z],[...q,z],up(q),up(p),f.walls[i].color||m.color)
   }
  })
 }
 return out
}
return {deck,create,wall,length,area,project,mix,edges,validate,mesh,rgb}
})()
