// Hata v2. Positions are shared, surface attributes belong to corners (UV seams).
// Local metres, Z up. No scene engine, DOM or storage dependencies.
globalThis.HouseGeometry=(()=>{
 const M=HouseModel,hex=/^#[a-f0-9]{6}$/i
 const point=p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<10000)
 function check(ok){if(!ok)throw Error('Перевірте координати, розміри та грані моделі')}
 const palette=['#aa8652','#e7daba','#92603c','#82776b','#764527','#683832','#606d73']
 // Stable numeric IDs are stored in .hata files. Zero explicitly removes texture.
 const finishes=[
  ['Гладка','#c4bbae'],['Стріха','#bc945c'],['Побілка','#f2e6cb'],['Дошки','#ae7547'],['Камінь','#958675'],
  ['Шифер','#858e97'],['Дахівка (черепиця)','#bf5333'],['Фальцева бляха','#588285'],['Цегла','#b95d40'],
  ['Профнастил','#627988'],['Металочерепиця','#823b34'],['Бітумна черепиця','#545352'],['Ґонт','#896343'],
  ['Штукатурка','#e1ceb0'],['Сайдинг','#b1c5bf'],['Бетон','#aaa9a3'],['Газоблок','#cecac0'],['Брус','#a4683b'],
  ['Гіпсокартон','#e6dfce'],['Плитка','#b4c7c7'],['Ламінат','#cea675'],['Скло','#739db0'],['Дерев’яна підлога','#c69663'],
  ['Лицева цегла','#ce884f'],['Листова бляха','#a2adb2'],['Зруб','#97603b']
 ]
 const labels=finishes.map(f=>f[0])
 function copyFinish(src,i,dst,j){
  if(src.paint?.[i])dst.paint[j]=src.paint[i]
  if(src.coats?.[i]!=null)(dst.coats??={})[j]=src.coats[i]
 }
 // Project in local metres along the ridge and down the slope.
 function coatFace(f,id,color){
  const [a,b,c]=f.points,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i])
  const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3])
  const len=Math.hypot(...n)||1,h=Math.hypot(n[0],n[1])
  const sign=(Math.abs(n[0])>Math.abs(n[1])?n[0]:n[1])<0?-1:1
  const [nx,ny,nz]=n.map(x=>sign*x/len),r=h/len
  f.uv=f.points.map(([x,y,z])=>r<.0001?[x,y]:[(ny*x-nx*y)/r,z*r-nz*(nx*x+ny*y)/r])
  f.light=.69+.35*Math.abs(-.445*nx+.319*ny+.84*nz)+.055*Math.abs(nz)
  f.color=color||finishes[id][1];f.coat=id;f.raw=null
 }
 // Shared by the village and the editor. Keep patterns continuous across triangles.
 const coatShader=`
 float surfaceHash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float groove(float x,float w){return 1.-smoothstep(0.,w,abs(fract(x+.5)-.5));}
 vec3 houseSurface(vec3 base,float k,vec2 q){
  float x=q.x,y=q.y,noise=surfaceHash(floor(q*95.))-.5;
  float f=1.,seam=0.;
  if(k==1.)f=.97+.32*(surfaceHash(floor(q*vec2(160.,2.)))-.5)-.18*groove(y*2.4+noise*.07,.13);
  else if(k==2.||k==13.||k==15.||k==18.){
   f=1.+noise*(k==13.?.22:.08);
   if(k==15.)f+=.13*(surfaceHash(floor(q*6.))-.5)-.12*groove(x*.7,.01);
   if(k==18.)f-=.09*groove(x/1.2,.01);
  }else if(k==3.||k==17.||k==20.||k==22.||k==25.){
   vec2 w=k==3.?q.yx:q;
   float row=w.y*(k==25.?3.8:k==17.?5.:6.);
   f=1.+.16*(surfaceHash(vec2(floor(row),1.))-.5)+.06*sin(row*37.+sin(w.x*5.+row*4.)*2.)-.35*groove(row,.085);
   if(k==25.)f-=.21*cos(row*6.283);
   if(k==20.)f-=.23*groove(w.x*.8+floor(row)*.37,.018);
  }else if(k==5.||k==9.){
   float t=x*(k==5.?6.67:5.);
   f=1.+(k==5.?.23*sin(t*6.283):.24*clamp(sin(t*6.283)*3.,-1.,1.))-.16*groove(y*.67,.025);
  }else if(k==6.||k==10.){
   float r=y*3.15,t=x*4.6+(k==6.?.5*mod(floor(r),2.):0.);
   f=1.09-.16*fract(r)-.15*cos(t*6.283)-.34*groove(r,.12)-.24*groove(t,.09);
   if(k==6.)f+=.17*(surfaceHash(floor(vec2(t,r)))-.5);
  }else if(k==7.||k==24.){
   float t=x/ .56;
   f=1.+.07*sin(t*3.14)+.05*noise;
   if(k==7.)f+=.34*groove(t-.046,.048)-.47*groove(t,.055);
   else f-=.12*max(groove(x,.014),groove(y*.5,.008));
  }else if(k==14.)f=1.08-.15*fract(y*5.)-.34*groove(y*5.,.105);
  else if(k==21.)return mix(base,vec3(.87,.95,1.),.19+.14*sin(x*.9+y*2.));
  else if(k>0.){
   vec2 g=q*vec2(3.84,11.76);
   if(k==4.)g=q*vec2(2.2,4.)+.05*noise;
   if(k==16.)g=q*vec2(1.67,4.);
   if(k==19.)g=q*3.;
   if(k==11.||k==12.)g=q*vec2(k==11.?3.:6.,4.5);
   if(k!=19.)g.x+=.5*mod(floor(g.y),2.);
   f=1.+(k==23.?.08:.26)*(surfaceHash(floor(g))-.5)+noise*.07;
   seam=max(groove(g.x,.065),groove(g.y,k==8.||k==23.?.16:.09));
   if(k==8.||k==23.||k==16.||k==19.)return mix(base*f,vec3(.79,.76,.69),seam*.78);
   f-=.38*seam;
  }
  return base*f;
 }`
 function shade(a){
  if(a[3]<0)return palette[-a[3]-1]||'#977850'
  return '#'+a.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('')
 }
 function surface(name){
  return {kind:'mesh',name,points:[],indices:[],colors:[],paint:{},coats:{},ink:[],near:[]}
 }
 function builder(part){
  const ids=new Map(part.points.map((p,i)=>[p.join(','),i]))
  function vertex(p){
   const key=p.join(',')
   if(!ids.has(key)){ids.set(key,part.points.length);part.points.push(p)}
   return ids.get(key)
  }
  return (points,color,attrs,near=false)=>{
   part.indices.push(...points.map(vertex))
   part.colors.push(color||shade(attrs[0]))
   if(attrs)part.ink.push(...attrs.flat())
   if(near)part.near.push(part.colors.length-1)
  }
 }
 function fromBuffers(name,buffers,local){
  const part=surface(name),add=builder(part)
  for(const [buffer,near] of buffers){
   check(buffer.length%21===0)
   for(let j=0;j<buffer.length;j+=21){
    const points=[],attrs=[]
    for(let i=j;i<j+21;i+=7){
     points.push(local(buffer[i],buffer[i+1],buffer[i+2]))
     attrs.push([buffer[i+3],buffer[i+4],buffer[i+5],buffer[i+6]])
    }
    add(points,null,attrs,near)
   }
  }
  return part
 }
 function primitive(kind,center){
  const wood=kind==='beam'||kind==='log'
  return {kind,center:center.slice(),size:kind==='post'?[.16,.16,2.6]:wood?[3.4,.18,.18]:[1,1,1],
   angle:[0,0,0],color:wood||kind==='post'?'#895735':'#d3be9e',count:1,step:[0,.6,0]}
 }
 function rotate(p,angle){
  const q=p.slice()
  for(let i=0;i<3;i++){
   const a=(i+1)%3,b=(i+2)%3,r=angle[i]*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
   ;[q[a],q[b]]=[q[a]*c-q[b]*s,q[a]*s+q[b]*c]
  }
  return q
 }
 function shape(part,emit){
  const [l,w,h]=part.size,n=part.kind==='log'?12:4
  const end=x=>Array.from({length:n},(_,i)=>{
   const t=2*Math.PI*i/n
   return rotate([x,n===4?(i===0||i===3?-w:w)/2:w*Math.cos(t)/2,n===4?(i<2?-h:h)/2:h*Math.sin(t)/2],part.angle)
  })
  const a=end(-l/2),b=end(l/2)
  for(let k=0;k<part.count;k++){
   const at=p=>p.map((v,i)=>v+part.center[i]+part.step[i]*k)
   const tri=(x,y,z)=>emit([at(x),at(y),at(z)],part.color)
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    tri(a[i],a[j],b[j]);tri(a[i],b[j],b[i])
    if(i&&j){tri(a[0],a[j],a[i]);tri(b[0],b[i],b[j])}
   }
  }
 }
 function bake(part){
  const result=surface('Деталь');if(part.skin)result.skin=part.skin
  shape(part,builder(result))
  for(let i=0;i<result.colors.length;i++)copyFinish(part,i,result,i)
  return result
 }
 function roof(m,kind){
  const part=surface('Дах'),add=builder(part),f=m.floors.at(-1)
  const z=m.floors.reduce((s,f)=>s+f.height,0)
  if(kind==='current'){
   const source={...m,parts:[],exact:false,customRoof:false,eaves:0,chimney:false,cover:'plain'}
   for(const face of M.mesh(source))if(face.target.kind==='roof')add(face.points,face.color)
  }else{
   const p=f.points,at=t=>M.mix(M.mix(p[0],p[3],.5),M.mix(p[1],p[2],.5),t)
   check(p.length===4)
   if(kind==='broken'){
    const height=m.rise||2
    const edge=(i,j,t,h)=>[...M.mix(p[i],p[j],t),z+h*height]
    const rows=[[0,0],[.18,.72],[.5,1],[.82,.72],[1,0]].map(([t,h])=>[edge(0,3,t,h),edge(1,2,t,h)])
    for(let i=0;i<4;i++){
     const [a,b]=rows[i],[d,c]=rows[i+1]
     add([a,b,c],m.roof);add([a,c,d],m.roof)
    }
    for(let side=0;side<2;side++)for(let i=1;i<4;i++)add([rows[0][side],rows[i][side],rows[i+1][side]],m.color)
    part.roof=true;return part
   }
   const r=kind==='hip'?.24:.13
   const points=[...p.map(q=>[...q,z]),[...at(r),z+(m.rise||2)],[...at(1-r),z+(m.rise||2)]]
   for(const ids of [[0,1,5],[0,5,4],[2,3,4],[2,4,5],[3,0,4],[1,2,5]])add(ids.map(i=>points[i]),m.roof)
  }
  part.roof=true
  return part
 }
 function divide(part,face,edge=false){
  const ids=part.indices.slice(face*3,face*3+3),selected=edge?ids.slice(0,2):ids
  const pos=[0,1,2].map(d=>selected.reduce((s,i)=>s+part.points[i][d],0)/selected.length)
  const id=part.points.push(pos)-1
  const old=part.colors.length
  for(let j=0;j<old;j++){
   const t=part.indices.slice(j*3,j*3+3)
   if(edge?!selected.every(i=>t.includes(i)):j!==face)continue
   const pieces=[]
   for(let k=0;k<3;k++){
    const a=t[k],b=t[(k+1)%3]
    if(edge&&selected.includes(a)&&selected.includes(b))continue
    pieces.push([a,b,id])
   }
   const ink=part.ink.slice(j*12,j*12+12)
   pieces.forEach((v,k)=>{
    const offset=k?part.colors.length:j
    part.indices.splice(offset*3,3,...v)
    part.colors[offset]=part.colors[j]
    copyFinish(part,j,part,offset)
    if(k&&part.near.includes(j))part.near.push(offset)
    if(ink.length){
     const attrs=v.flatMap(i=>i===id?[0,1,2,3].map(d=>selected.reduce((s,a)=>s+ink[4*t.indexOf(a)+d],0)/selected.length):ink.slice(t.indexOf(i)*4,t.indexOf(i)*4+4))
     part.ink.splice(offset*12,12,...attrs)
    }
   })
  }
  return id
 }
 // Two projecting beam rows anchored to every wall, including angled walls.
 function timbers(m,level){
  const f=m.floors[level],h=m.floors.slice(0,level+1).reduce((s,q)=>s+q.height,0)
  return f.points.map((a,i)=>{
   const b=f.points[(i+1)%f.points.length]
   const p=primitive('beam',[...M.mix(a,b,.5),h-.32])
   p.name='Випуск '+(i+1);p.size=[M.length(a,b)+.9,.21,.18]
   p.angle[2]=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI
   p.count=2;p.step=[0,0,.2];p.skin='3'
   return p
  })
 }
 // Generate the overhang from the visible roof, leaving the survey mesh intact.
 function roofEdges(p){
  if(p?.kind!=='mesh')return []
  const tagged=[],slopes=[],flat=[],near=new Set(p.near)
  for(let i=0;i<p.colors.length;i++){
   if(near.has(i)||p.paint[i]==='hide')continue
   const ids=p.indices.slice(3*i,3*i+3),[a,b,c]=ids.map(id=>p.points[id])
   const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k])
   const area=u[0]*v[1]-u[1]*v[0]
   if(Math.abs(area)<1e-5)continue
   const sx=(u[2]*v[1]-v[2]*u[1])/area,sy=(u[0]*v[2]-v[0]*u[2])/area
   const pitch=Math.hypot(sx,sy),tag=p.ink[12*i+3]
   if(pitch>4)continue
   const list=tag>=64||tag===2||tag===4?tagged:pitch>.01?slopes:flat
   list.push({i,ids,sx,sy,area:Math.abs(area),high:Math.max(a[2],b[2],c[2])})
  }
  // Older, hand-built houses have no roof tags. Ignore small canopies and floors.
  let faces=tagged
  if(!faces.length){
   faces=slopes.some(f=>f.area>1)?slopes:flat
   const top=faces.reduce((z,f)=>f.area>.5?Math.max(z,f.high):z,-Infinity)
   faces=faces.filter(f=>f.high>=top-.25)
  }
  const edges=new Map()
  for(const f of faces)for(let k=0;k<3;k++){
   const a=f.ids[k],b=f.ids[(k+1)%3],key=Math.min(a,b)+'/'+Math.max(a,b)
   if(edges.has(key)){edges.set(key,null);continue}
   const A=p.points[a],B=p.points[b],C=p.points[f.ids[(k+2)%3]]
   const dx=B[0]-A[0],dy=B[1]-A[1],length=Math.hypot(dx,dy)
   if(length<.001)continue
   const sign=Math.sign(dx*(C[1]-A[1])-dy*(C[0]-A[0]))
   const x=sign*dy/length,y=-sign*dx/length
   const side=Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'front':'back'
   edges.set(key,{a,b,x,y,side,f})
  }
  return [...edges.values()].filter(Boolean)
 }
 function overhang(out,p,o,edges=roofEdges(p),emit){
  const joins=new Map()
  check(edges.length>0&&edges.length<=1500)
  if(o.shared?.length){
   edges=edges.filter(e=>!o.shared.some(([a,b])=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
    if(len<.01)return false
    return [e.a,e.b].every(id=>{
     const x=p.points[id][0]-a[0],y=p.points[id][1]-a[1],t=(x*dx+y*dy)/len
     return t>=-.02&&t<=len+.02&&Math.abs(x*dy-y*dx)<.02*len
    })
   }))
  }
  for(const e of edges)for(const id of [e.a,e.b]){
   if(!joins.has(id))joins.set(id,[])
   joins.get(id).push(e)
  }
  // Intersect offset edge lines in plan, then continue each slope in its own plane.
  function extend(e,id){
   const w=o[e.side],pair=joins.get(id)
   let dx=e.x*w,dy=e.y*w
   if(pair.length===2){
    const n=pair[0]===e?pair[1]:pair[0],det=e.x*n.y-e.y*n.x
    if(Math.abs(det)>.15){
     const x=(w*n.y-o[n.side]*e.y)/det,y=(o[n.side]*e.x-w*n.x)/det
     if(Math.hypot(x,y)<=3*Math.max(w,o[n.side])){dx=x;dy=y}
    }
   }
   const [x,y,z]=p.points[id]
   return [x+dx,y+dy,z+dx*e.f.sx+dy*e.f.sy]
  }
  const target={kind:'eaves',level:0}
  function quad(a,b,c,d,color,coat,src){
   if(emit)return emit(a,b,c,d,color,coat,src)
   for(const points of [[a,b,c],[a,c,d]]){
    const face={points,color,target,material:'plain',roof:src!=null}
    if(coat!=null)coatFace(face,coat,color)
    else if(src!=null&&p.ink.length&&!p.paint[src])face.raw=Array(3).fill(p.ink.slice(12*src,12*src+4)).flat()
    out.push(face)
   }
  }
  const lower=([x,y,z])=>[x,y,z-o.thickness]
  for(const e of edges){
   const a=p.points[e.a],b=p.points[e.b],A=extend(e,e.a),B=extend(e,e.b),i=e.f.i
   const coat=p.coats?.[i],color=p.paint[i]||(coat!=null?finishes[coat][1]:p.colors[i])
   if(o[e.side]>0){
    quad(a,b,B,A,color,coat,i)
    quad(lower(a),lower(A),lower(B),lower(b),o.tint,o.soffit)
    quad(A,B,lower(B),lower(A),o.tint,o.soffit)
    if(o.gutters&&Math.abs(A[2]-B[2])<.02){
     const lip=([x,y,z],r,h)=>[x+r*e.x,y+r*e.y,z-h]
     for(const [r,h,s,k] of [[0,.03,.035,.1],[.035,.1,.105,.1],[.105,.1,.14,.02]])
      quad(lip(A,r,h),lip(B,r,h),lip(B,s,k),lip(A,s,k),'#556565',24)
    }
   }
   // Close exposed ends at a zero-width side or unequal hip heights.
   for(const [id,q,Q] of [[e.a,a,A],[e.b,b,B]]){
    const pair=joins.get(id),other=pair.find(n=>n!==e)
    if(!other||pair.length!==2||!o[other.side]){
     if(o[e.side])quad(q,Q,lower(Q),lower(q),o.tint,o.soffit)
    }else if(o[e.side]&&Q[2]>extend(other,id)[2]+.001){
     const R=extend(other,id)
     quad(q,Q,lower(R),lower(q),o.tint,o.soffit)
    }
   }
  }
 }
 function mesh(m,cut=null,foundation=.18){
  const out=m.exact?[]:M.mesh(m,cut,foundation)
  if(cut!==null&&!m.exact)return out
  for(const [index,p] of (m.parts||[]).entries()){
   const target={kind:'part',index,level:0}
   if(p.kind!=='mesh'){
    let face=0
    shape(p,(points,color)=>out.push({points,color,target:{...target,face:face++},material:p.kind==='block'?'plaster':'wood'}));continue
   }
   const near=new Set(p.near)
   for(let i=0;i<p.colors.length;i++){
    if(p.paint[i]==='hide')continue
    const points=p.indices.slice(i*3,i*3+3).map(k=>p.points[k])
    const raw=p.ink.length&&!p.paint[i]?p.ink.slice(i*12,i*12+12):null
    out.push({points,color:p.paint[i]||p.colors[i],raw,near:near.has(i),roof:!!p.roof||raw?.[3]>=64,
     material:raw?.[3]===-3?'wood':'plain',target:{...target,face:i}})
   }
  }
  if(m.exact&&m.overhang)overhang(out,m.parts[0],m.overhang)
  for(const f of out){
   if(f.target.kind!=='part')continue
   const p=m.parts[f.target.index],mat=Number(p.skin)
   const i=f.target.face,coat=p.coats?.[i]
   if(coat!=null){coatFace(f,coat,p.paint?.[i]);continue}
   if(!mat||p.paint?.[i])continue
   const [a,b,c]=f.points,u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i])
   const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
   const l=Math.hypot(nx,ny,nz)||1
   const light=.28+.6*Math.abs((.56*nx+.4*ny+.72*nz)/l)
   f.raw=f.points.flatMap(([x,y,z])=>[512+(Math.abs(nx)>Math.abs(ny)?y:x),Math.abs(nz)/l>.92?y:z,light,-mat])
   f.material=mat===3?'wood':'plain';f.color=palette[mat-1];f.textured=true
  }
  return out
 }
 // Separate vertices at assembly boundaries, keeping glass attributes and near-only faces.
 function groupOpenings(m,groups){
  if(!groups.length)return
  const src=m.parts[0],near=new Set(src.near),wall=surface('Хата'),rest=builder(wall)
  const taken=new Set(),parts=[wall],outline=m.floors[0].points
  function copy(dst,add,j){
   const tri=src.indices.slice(j*3,j*3+3).map(i=>src.points[i].slice())
   copyFinish(src,j,dst,dst.colors.length)
   add(tri,src.colors[j],src.ink.length?[0,1,2].map(i=>src.ink.slice(j*12+i*4,j*12+i*4+4)):null,near.has(j))
  }
  for(const {wall:i,kind,t,half,low,high,ceiling,first,end} of groups){
   const a=outline[i],b=outline[(i+1)%outline.length],length=M.length(a,b)
   const p=surface(kind==='window'?'Вікно':'Двері'),add=builder(p)
   p.opening={wall:i,kind,at:t*length,half,low,high,ceiling,length,axis:[(b[0]-a[0])/length,(b[1]-a[1])/length]}
   for(let j=first;j<end;j++){taken.add(j);copy(p,add,j)}
   parts.push(p)
  }
  for(let j=0;j<src.colors.length;j++)if(!taken.has(j))copy(wall,rest,j)
  m.parts.splice(0,1,...parts)
 }
 // Use the same frame, door and porch builder as a newly drawn wall.
 // Keep the surveyed mesh so changing one element never discards the rest.
 function restyle(m,p,changes){
  const o=p.opening,win=o.kind==='window'
  const saved=p.survey||structuredClone(p),orig=saved.opening
  const opts={style:'original',porch:'original',frame:'#f9f3de',color:win?'#688899':'#905731',...p.design,...changes}
  const width=changes.width??o.half*2,height=changes.height??(o.high-o.low)
  if(width<.25||height<.25||width>Math.max(12,2*o.half)||height>Math.max(8,o.high-o.low))throw Error('Перевірте розміри')
  if(width>o.half*2+1e-6&&!fits({...o,half:width/2},o.at))throw Error('За краєм стіни')
  if(o.low+height>Math.max(o.high,o.ceiling??100)+.001)throw Error('Вище за стіну')
  for(const q of peers(m,p,o.low,o.low+height)){
   if((width>2*o.half+1e-6||height>o.high-o.low+.001)&&Math.abs(q.opening.at-o.at)<q.opening.half+width/2-.001)throw Error('Замало місця між прорізами')
  }
  if(opts.style==='original'&&(changes.frame||changes.color))opts.style=win?'double':'plain'
  const next=surface(p.name),add=builder(next),[u,v]=o.axis
  const [x,y]=m.floors[0].points[o.wall]
  const near=saved.near.length===saved.colors.length
  const school=!win&&saved.colors.length===164
  const originalNear=new Set(saved.near)
  // In the source mesh school steps precede the last five door panels.
  // Ordinary entrances start with five panels followed by the porch.
  for(let i=0;i<saved.colors.length;i++){
   const porch=!win&&(school?i<154:i>=10)
   if((porch?opts.porch:opts.style)!=='original')continue
   const points=saved.indices.slice(i*3,i*3+3).map(j=>{
    const [a,b,z]=saved.points[j]
    const t=(a-x)*u+(b-y)*v-orig.at
    const shift=o.at-orig.at+(porch?0:t*(width/(2*orig.half)-1))
    return [a+u*shift,b+v*shift,o.low+(z-orig.low)*(porch?1:height/(orig.high-orig.low))]
   })
   copyFinish(saved,i,next,next.colors.length)
   add(points,saved.colors[i],saved.ink.length?[0,1,2].map(j=>saved.ink.slice(i*12+j*4,i*12+j*4+4)):null,originalNear.has(i))
  }
  if(opts.style!=='original'||(!win&&opts.porch!=='original')){
   const l=width+2,base=M.create([[0,0],[l,0],[l,2],[0,2]])
   base.roof=m.roof;base.customRoof=true
   base.floors[0].height=height+1
   base.floors[0].walls[0].holes.push({...opts,kind:o.kind,width,height,t:.5,sill:0,porch:opts.porch==='original'?'none':opts.porch})
   for(const f of M.mesh(base)){
    if(f.target.hole!==0||(!f.target.porch&&opts.style==='original'))continue
    const pts=f.points.map(([a,b,z])=>{
     const along=o.at+a-l/2,depth=.14-b
     return [x+u*along-v*depth,y+v*along+u*depth,o.low+z]
    })
    const rgba=[...M.rgb(f.color).map(n=>n/255),1]
    add(pts,f.color,next.ink.length?[rgba,rgba,rgba]:null,near)
   }
  }
  next.opening={...o,half:width/2,high:o.low+height}
  next.survey=saved;next.design=opts
  m.parts[m.parts.indexOf(p)]=next
 }
 function translate(p,dx,dy=0){
  const o=p.opening
  for(const v of p.points){v[0]+=dx*o.axis[0];v[1]+=dx*o.axis[1];v[2]+=dy}
  o.at+=dx;o.low+=dy;o.high+=dy
 }
 function peers(m,p,low,high){
  return m.parts.filter(q=>{
   const b=q.opening
   return b&&p!==q&&b.wall===p.opening.wall&&low<b.high&&high>b.low
  })
 }
 function fits(o,x){
  return x>=o.half-1e-7&&x<=o.length-o.half+1e-7
 }
 function swapTarget(m,p,dir){
  const o=p.opening
  const q=peers(m,p,o.low,o.high).filter(q=>(q.opening.at-o.at)*dir>0)
   .sort((a,b)=>Math.abs(a.opening.at-o.at)-Math.abs(b.opening.at-o.at))[0]
  if(!q)return
  for(const [a,b] of [[p,q],[q,p]]){
   const h=a.opening,t=b.opening.at
   if(!fits(h,t)||peers(m,a,h.low,h.high).some(r=>r!==b&&Math.abs(r.opening.at-t)<h.half+r.opening.half-1e-7))return
  }
  return q
 }
 function swap(p,q){
  const d=q.opening.at-p.opening.at
  translate(p,d);translate(q,-d)
 }
 // At most one neighbour may exchange places. Test both destinations first.
 function edgeMove(m,p,dir){
  const o=p.opening,target=dir>0?o.length-o.half:o.half
  if(!fits(o,target))return null
  const blocked=peers(m,p,o.low,o.high).filter(q=>Math.abs(q.opening.at-target)<o.half+q.opening.half-1e-7)
  if(blocked.length>1)return null
  const q=blocked[0]
  if(q){
   const b=q.opening
   if(!fits(b,o.at)||Math.abs(o.at-target)<b.half+o.half-1e-7)return null
   if(peers(m,q,b.low,b.high).some(r=>r!==p&&Math.abs(r.opening.at-o.at)<b.half+r.opening.half-1e-7))return null
  }
  return {other:q,apply(){
   if(q)translate(q,o.at-q.opening.at)
   translate(p,target-o.at)
  }}
 }
 function moveOpening(m,p,at,low){
  const o=p.opening
  const dy=o.kind==='door'?0:Math.max(.05,Math.min(o.low+Math.max(0,(o.ceiling??o.high)-o.high),low))-o.low
  let min=Math.min(o.half,o.at),max=Math.max(o.at,o.length-o.half)
  const target=Math.min(max,Math.max(min,at))
  let free=true,blocked=false
  for(const q of peers(m,p,o.low+dy,o.high+dy)){
   const b=q.opening,d=o.half+b.half
   if(Math.abs(target-b.at)<d-1e-7)free=false
   if(Math.abs(b.at-o.at)<d-.001){
    if(o.high<=b.low||o.low>=b.high)blocked=true
    continue
   }
   if(b.at<o.at)min=Math.max(min,b.at+d)
   else max=Math.min(max,b.at-d)
  }
  if(!free&&blocked)return 'occupied'
  const x=free?target:Math.min(max,Math.max(min,target))
  translate(p,x-o.at,dy)
  return !free?'occupied':target!==at?'edge':null
 }
 // Legacy houses have continuous facades. Slice only the shell, keeping the
 // original roof and foundation outside the repeated band. Interpolate UVs
 // at the seam, including the attributes of near-only details.
 function clipZ(poly,z,above){
  const out=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=a[2]-z,v=b[2]-z
   if(above?u>=0:u<=0)out.push(a)
   if(u*v<0){
    const t=u/(u-v)
    out.push(a.map((x,k)=>k===2?z:x+t*(b[k]-x)))
   }
  }
  return out
 }
 function rebuildShell(p,bands){
  const next=surface(p.name),add=builder(next),near=new Set(p.near)
  for(let i=0;i<p.colors.length;i++){
   const tri=p.indices.slice(i*3,i*3+3).map((id,k)=>{
    const j=12*i+4*k
    return p.points[id].concat(p.ink.slice(j,j+4))
   })
   const zs=tri.map(a=>a[2]),min=Math.min(...zs),max=Math.max(...zs)
   for(const [bottom,top,dz] of bands){
    if(max<bottom||min>=top)continue
    let poly=tri
    if(min<bottom)poly=clipZ(poly,bottom,true)
    if(max>top)poly=clipZ(poly,top,false)
    for(let j=2;j<poly.length;j++){
     const face=[poly[0],poly[j-1],poly[j]]
     copyFinish(p,i,next,next.colors.length)
     add(face.map(([x,y,z])=>[x,y,z+dz]),p.colors[i],p.ink.length?face.map(a=>a.slice(3)):null,near.has(i))
    }
   }
  }
  Object.assign(p,next)
 }
 function mappedHeight(m){
  if(m.storeyHeight)return m.storeyHeight
  const ceiling=m.parts.find(p=>p.opening?.ceiling)?.opening.ceiling
  if(ceiling)return Math.max(1,(ceiling-.45)/m.floors.length)
  // For hand-modelled cottages find the top of the longest vertical wall.
  let top=0,span=0
  const shell=m.parts[0]
  if(shell.kind!=='mesh')return m.floors[0].height
  for(let i=0;i<shell.indices.length;i+=3){
   const tri=shell.indices.slice(i,i+3).map(k=>shell.points[k])
   for(let k=0;k<3;k++){
    const a=tri[k],b=tri[(k+1)%3],h=Math.abs(a[2]-b[2])
    if(h>span&&Math.hypot(a[0]-b[0],a[1]-b[1])<.05){
     span=h;top=Math.max(a[2],b[2])
    }
   }
  }
  return top>1?Math.max(1,(top-(m.heritage ? .25 : .45))/m.floors.length):3.05
 }
 function changeFloor(m,index,remove){
  const levels=m.floors,n=levels.length,f=levels[index]
  if(!f||remove&&n===1||!remove&&n>=10)throw Error('У хаті має бути від 1 до 10 поверхів')
  if(m.exact){
   const h=m.storeyHeight=mappedHeight(m),base=.1,lo=base+h*index,hi=lo+h,top=base+h*n
   const bands=remove?[[-Infinity,lo,0],[hi,Infinity,-h]]:[[-Infinity,top,0],[lo,hi,top-lo],[top,Infinity,h]]
   const parts=[]
   for(const [i,p] of m.parts.entries()){
    if(!i&&p.kind==='mesh'&&!p.opening){
     rebuildShell(p,bands)
     if(p.colors.length)parts.push(p)
     continue
    }
    const o=p.opening
    const z=o?(o.low+o.high)/2:p.center?p.center[2]:p.points.reduce((s,a)=>s+a[2],0)/p.points.length
    const here=z>=lo&&z<hi
    if(remove&&here)continue
    function place(q,dz){
     if(q.center)q.center[2]+=dz
     else for(const a of q.points)a[2]+=dz
     if(q.mount)q.mount.origin[2]+=dz
     if(q.opening){
      q.opening.low+=dz;q.opening.high+=dz
      if(q.opening.ceiling!=null)q.opening.ceiling+=remove?-h:h
     }
     if(q.survey)place(q.survey,dz)
    }
    // A ground entrance includes its steps. Do not leave a porch in midair.
    if(!remove&&here&&!(o?.kind==='door'&&index===0)){
     const copy=structuredClone(p);place(copy,top-lo);parts.push(copy)
    }
    place(p,remove?(z>=hi?-h:0):(z>=top?h:0));parts.push(p)
   }
   m.parts=parts
  }else{
   for(const p of m.parts||[])if(p.roof)for(const a of p.points)a[2]+=remove?-f.height:f.height
  }
  if(remove)levels.splice(index,1)
  else levels.push(structuredClone(f))
 }
 function validate(m){
  if(m.storeyHeight!=null)check(Number.isFinite(m.storeyHeight)&&m.storeyHeight>0&&m.storeyHeight<=100)
  check(m&&[1,2].includes(m.version)&&Array.isArray(m.floors)&&m.floors.length>0&&m.floors.length<=10)
  check(hex.test(m.color)&&hex.test(m.roof)&&[0,1].includes(m.axis)&&Number.isFinite(m.rise)&&m.rise>=0&&m.rise<=100)
  for(const f of m.floors){
   check(Array.isArray(f.points)&&f.points.length>=3&&f.points.length<1000&&f.walls.length===f.points.length&&Number.isFinite(f.height)&&f.height>0&&f.height<=100)
   check(f.inside.length<=2000)
   for(const {a,b,w} of M.edges(f)){
    check(M.length(a,b)<500&&w.holes.length<=200)
    if(w.balcony)check(w.balcony.depth<=100&&w.balcony.height<=100)
    check([a,b].every(p=>p.length===2&&point([...p,0]))&&Number.isFinite(w.width)&&w.width>0&&w.width<=5)
    check(!w.color||hex.test(w.color))
    for(const h of w.holes)check([h.width,h.height,h.t,h.sill].every(Number.isFinite)&&h.width>0&&h.height>0&&h.sill>=0&&hex.test(h.color))
   }
  }
  M.validate(m)
  if(m.overhang!=null){
   const o=m.overhang
   check(m.exact&&[o.front,o.back,o.left,o.right].every(v=>Number.isFinite(v)&&v>=0&&v<=1.5))
   check(Number.isFinite(o.thickness)&&o.thickness>=.02&&o.thickness<=.5&&[0,3,13,24].includes(o.soffit))
   check(typeof o.tint==='string'&&hex.test(o.tint)&&typeof o.gutters==='boolean'&&typeof o.equal==='boolean')
   if(o.shared!=null)check(Array.isArray(o.shared)&&o.shared.length<=32&&o.shared.every(pair=>
    Array.isArray(pair)&&pair.length===2&&pair.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))
   const count=roofEdges(m.parts[0]).length
   check(count>0&&count<=1500)
  }
  check(!m.parts||Array.isArray(m.parts))
  if(m.customRoof)check(!m.exact&&m.parts?.some(p=>p.roof&&p.kind==="mesh"))
  check([m.eaves??0,m.plinth??0].every(x=>Number.isFinite(x)&&x>=0&&x<=5))
  let budget=0,visible=false
  for(const p of m.parts||[]){
   const limit=p.kind==='mesh'?p.colors.length:(p.kind==='log'?44:12)*200
   if(p.kind!=='mesh'&&p.paint!=null)check(Object.values(p.paint).every(c=>hex.test(c)))
    if(p.coats!==undefined)check(p.coats&&typeof p.coats==='object'&&!Array.isArray(p.coats)&&
     Object.entries(p.coats).every(([i,id])=>String(+i)===i&&Number.isInteger(+i)&&i>=0&&i<limit&&Number.isInteger(id)&&id>=0&&id<finishes.length))
   check(!p.skin||['0','1','2','3','4'].includes(p.skin))
   if(p.kind==='mesh'){
    if(p.mount){
     const {origin,x,y,n,settings:h}=p.mount
     check(!p.opening&&point(origin)&&[x,y,n].every(a=>point(a)&&Math.abs(Math.hypot(...a)-1)<.001))
     if(h?.kind==='balcony')check([h.width,h.depth,h.height,h.thickness,h.postHeight].every(v=>Number.isFinite(v)&&v>0&&v<=60)&&hex.test(h.floorColor)&&hex.test(h.color)&&['none','metal','glass','solid','wood'].includes(h.rail))
     else check(h&&['window','door'].includes(h.kind)&&[h.width,h.height].every(v=>Number.isFinite(v)&&v>0&&v<1000)&&hex.test(h.frame)&&hex.test(h.color))
    }
    if(p.survey){
     check(p.survey.kind==='mesh'&&!p.survey.survey&&p.survey.opening&&p.design&&hex.test(p.design.color)&&hex.test(p.design.frame))
     validate({...m,parts:[p.survey],customRoof:false,exact:false})
    }
    const o=p.opening
    if(o)check(['window','door'].includes(o.kind)&&Number.isInteger(o.wall)&&o.axis.length===2&&[...o.axis,o.at,o.half,o.low,o.high,o.length,o.ceiling??o.high].every(Number.isFinite)&&Math.abs(Math.hypot(...o.axis)-1)<.001&&o.length>0&&o.half>0&&o.high>o.low)
    check(p.colors.length>0)
    visible ||= p.colors.some((_,i)=>p.paint[i]!=='hide'&&!p.near.includes(i))
    check(p.points.every(point)&&p.indices.length===3*p.colors.length&&p.indices.every(i=>Number.isInteger(i)&&i>=0&&i<p.points.length))
    check(p.colors.every(c=>hex.test(c))&&Object.values(p.paint).every(c=>c==='hide'||hex.test(c)))
    check(p.near.every(Number.isInteger)&&(!p.ink.length||p.ink.length===4*p.indices.length&&p.ink.every(Number.isFinite)))
    budget+=p.colors.length
   }else{
    check(['block','log','beam','post'].includes(p.kind)&&point(p.center)&&point(p.size)&&point(p.angle)&&point(p.step)&&p.size.every(d=>d>0)&&hex.test(p.color)&&Number.isInteger(p.count)&&p.count>0&&p.count<=200)
    visible=true
    budget+=p.count*(p.kind==='log'?44:12)
   }
  }
  check(budget<=250000&&(!m.exact||visible))
 }
 function encode(m){
  validate(m)
  return JSON.stringify({format:'hranky.hata',version:2,units:'m',model:{...m,version:2}})
 }
 function decode(text){
  const doc=JSON.parse(text)
  check(doc.format==='hranky.hata'&&doc.version===2&&doc.units==='m')
  validate(doc.model);return doc.model
 }
 return {roofEdges,overhang,finishes,labels,coatShader,changeFloor,mappedHeight,restyle,edgeMove,swapTarget,swap,moveOpening,groupOpenings,timbers,surface,builder,fromBuffers,primitive,bake,roof,divide,mesh,validate,encode,decode}
})()
