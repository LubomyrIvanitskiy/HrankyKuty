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
 let out=[],z=0,target,material
 function tri(a,b,c,col,roof=false){out.push({points:[a,b,c],color:col,roof,target,material})}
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
  target={level:k,kind:'floor'};material=f.cover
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
  for(const [index,{a,b,w}] of edges(f).entries()){
   const wallTarget={level:k,index,kind:'wall'}
   target=wallTarget
   const l=length(a,b),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,r=w.width/2
   const at=(x,y,d)=>[a[0]+u*x-v*d,a[1]+v*x+u*d,z+y]
   function box(x,X,y,Y,d,col,shift=0){
    if(X<=x||Y<=y)return
    const ring=h=>[at(x,h,shift-d),at(X,h,shift-d),at(X,h,shift+d),at(x,h,shift+d)]
    const lo=ring(y),hi=ring(Y)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],col)}
    quad(...hi,col);quad(...lo,col)
   }
   let cursor=-r
   const outer=f.walls.includes(w),side=-Math.sign(area(f.points)),col=w.color||m.color
   const finish=outer&&w.finish!=='bare'?(w.finish&&w.finish!=='inherit'?w.finish:m.finish||'plaster'):w.material
   if(outer&&w.balcony){
    target={...wallTarget,kind:'balcony'};material=w.balcony.rail
    balcony(f,{a,b,w});target=wallTarget
   }
   material=finish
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
    target={...wallTarget,hole:w.holes.indexOf(h)}
    material=h.kind==='window'?'glass':'wood'
    box(x,X,y,Y,.025,h.color)
    const frame=h.frame||'#f9f3de',style=h.style||'double'
    material='wood'
    for(const s of [x,X-.055])box(s,s+.055,y,Y,.065,frame)
    for(const s of [y,Y-.055])box(x,X,s,s+.055,.065,frame)
    if(h.kind==='window'){
     if(style!=='single')box(l*h.t-.028,l*h.t+.028,y,Y,.063,frame)
     if(style==='cross'||style==='six'){
      for(const ratio of style==='six'?[1/3,2/3]:[.69]){
       const d=y+h.height*ratio
       box(x,X,d-.025,d+.025,.061,frame)
      }
     }
     if(outer)box(x-.07,X+.07,y-.045,y+.018,r+.095,frame)
    }else{
     const mid=x+h.width/2
     if(h.style==='glass'){
      material='glass';box(x+.1,X-.1,y+h.height*.47,Y-.12,.036,'#82acc2');material='wood'
      box(mid-.018,mid+.018,y+h.height*.47,Y-.12,.044,frame)
     }
     if(h.style==='panel'||h.style==='glass'){
      const shade=tint(h.color,.8)
      for(const dx of [.13,.54]){
       for(const [a,b] of h.style==='panel'?[[.1,.4],[.47,.91]]:[[.1,.4]])
        box(x+dx*h.width,x+(dx+.33)*h.width,y+a*h.height,y+b*h.height,.038,shade)
      }
     }
     box(X-.18,X-.08,y+h.height*.47,y+h.height*.47+.04,.088,'#d3ae72')
     if(outer&&k===0&&h.porch&&h.porch!=='none'){
      target={...target,porch:true}
      const shade='#98856c',wood=h.frame||'#785337'
      for(let j=0;j<3;j++)box(x-.46,X+.46,-.5,-.015-j*.14,(.94+j*.26)/2,shade,side*(r+(.94+j*.26)/2))
      if(h.porch==='canopy'||h.porch==='veranda'){
       for(const pos of [x-.33,X+.33])box(pos-.055,pos+.055,0,Y+.22,.055,wood,side*(r+.8))
       if(h.porch==='veranda'){
        const wood=h.frame||'#67442e'
        for(const X0 of [x-.33,X+.33]){
         material='glass';box(X0-.018,X0+.018,.65,Y+.14,.41,'#7c9ea7',side*(r+.4))
         material='wood';box(X0-.05,X0+.05,0,.65,.41,wood,side*(r+.4))
         box(X0-.05,X0+.05,.65,Y+.16,.028,wood,side*(r+.4))
         box(X0-.045,X0+.045,1.45,1.5,.41,wood,side*(r+.4))
        }
       }
       box(x-.57,X+.57,Y+.18,Y+.31,.6,m.roof,side*(r+.57))
      }
     }
    }
    target=wallTarget;material=finish
    cursor=X
   }
   block(cursor,l+r)
   if(k===0&&cut===null){
    material='base';box(-r,l+r,-foundation,0,r,'#898175')
    if(outer&&m.plinth){
     let left=-r
     for(const h of [...w.holes].sort((a,b)=>a.t-b.t)){
      if(h.sill>=m.plinth)continue
      box(left,l*h.t-h.width/2,-.04,m.plinth,r+.04,m.baseColor||'#827669')
      left=l*h.t+h.width/2
     }
     box(left,l+r,-.04,m.plinth,r+.04,m.baseColor||'#827669')
    }
   }
  }
  z=top
  if(k!==m.floors.length-1||cut!==null||m.customRoof)continue
  target={level:k,kind:"roof"};material=m.cover
  const axis=m.axis,coords=f.points.map(p=>p[axis]),lo=Math.min(...coords),hi=Math.max(...coords),mid=(lo+hi)/2
  const lift=m.eaves?Math.max(.14,Math.max(...f.walls.map(w=>w.width))*.5*m.rise*2/(hi-lo)+.05):0
  const up=p=>[...p,z+lift+m.rise*(1-Math.abs(p[axis]-mid)/(hi-mid))]
  function split(a,b){
   return (a[axis]-mid)*(b[axis]-mid)<0?[a,mix(a,b,(mid-a[axis])/(b[axis]-a[axis]))]:[a]
  }
  function cover(pts){
   tri(...pts,m.roof,true)
   if(m.cover==='tile')joints(pts,axis,.31,.032,tint(m.roof,.65),true)
   if(['tile','metal','slate'].includes(m.cover))joints(pts,1-axis,m.cover==='metal'?.62:m.cover==='tile'?.25:.16,m.cover==='slate'?.045:.022,tint(m.roof,m.cover==='metal'?1.4:.74),true)
  }
  for(const t of slab){
   const ring=t.flatMap((p,i)=>split(p,t[(i+1)%3]))
   for(const sign of [-1,1]){
    const part=ring.filter(p=>sign*(p[axis]-mid)>=-1e-8)
    for(let j=2;j<part.length;j++){
     const pts=[up(part[0]),up(part[j-1]),up(part[j])]
     cover(pts)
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
  // Mitred fascia, offset along the exterior bisector. Limit acute joins.
  if(m.eaves>0){
   const pts=f.points,sign=Math.sign(area(pts))
   const normal=(a,b)=>[sign*(b[1]-a[1])/length(a,b),sign*(a[0]-b[0])/length(a,b)]
   const rim=pts.map((p,i)=>{
    const a=normal(pts[(i+pts.length-1)%pts.length],p),b=normal(p,pts[(i+1)%pts.length])
    const d=m.eaves/Math.max(.55,1+a[0]*b[0]+a[1]*b[1])
    return p.map((x,j)=>x+(a[j]+b[j])*d)
   })
   const lower=p=>[p[0],p[1],p[2]-.13]
   pts.forEach((a,i)=>{
    const j=(i+1)%pts.length,b=pts[j],c=rim[j],d=rim[i]
    const t=(mid-a[axis])/(b[axis]-a[axis])
    if(m.gutters&&Math.abs(a[axis]-b[axis])<length(a,b)*.35&&length(a,b)>1.5){
     const start=up(mix(d,c,.05)),n=normal(a,b)
     const wall=mix(a,b,.05).map((x,j)=>x+n[j]*(f.walls[i].width/2+.08))
     const path=[start,[...wall,start[2]-.34],[...wall,.16]]
     const ring=([x,y,z])=>Array.from({length:8},(_,r)=>[x+.055*Math.cos(r*Math.PI/4),y+.055*Math.sin(r*Math.PI/4),z])
     for(let j=1;j<path.length;j++){
      const A=ring(path[j-1]),B=ring(path[j])
      A.forEach((p,k)=>quad(p,A[(k+1)%8],B[(k+1)%8],B[k],'#505453'))
     }
    }
    const steps=t>0&&t<1?[0,t,1]:[0,1]
    const fascia=m.gutters&&Math.abs(a[axis]-b[axis])<length(a,b)*.35?'#535351':'#896248'
    for(let k=1;k<steps.length;k++){
     const s=steps[k-1],e=steps[k],p=up(mix(a,b,s)),q=up(mix(a,b,e)),u=up(mix(d,c,s)),v=up(mix(d,c,e))
     cover([p,q,v]);cover([p,v,u]);quad(u,v,lower(v),lower(u),fascia)
     quad(lower(p),lower(q),lower(v),lower(u),'#a57d55')
    }
   })
  }
  if(m.chimney){
   const t=slab.reduce((a,b)=>Math.abs(area(a))>Math.abs(area(b))?a:b)
   const [x,y]=[0,1].map(i=>t.reduce((s,p)=>s+p[i]/3,0))
   const base=up([x,y])[2],h=Math.max(base+.88,z+m.rise+.37)
   function stack(r,a,b,c){
    const ring=v=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,w])=>[x+u,y+w,v])
    const low=ring(a),high=ring(b)
    low.forEach((p,i)=>quad(p,low[(i+1)%4],high[(i+1)%4],high[i],c));quad(...high,c)
   }
   material='brick'
   stack(.24,base-.45,h,'#9c523c');stack(.31,h,h+.12,'#6b6258');stack(.16,h+.12,h+.14,'#38352f')
  }
 }
 return out
}
return {deck,create,wall,length,area,project,mix,edges,validate,mesh,rgb}
})()
