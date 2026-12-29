// Corrections to an approved plan are scoped to its exact Firestore publication.
// A later approval must always load on its own. Never mutate the stored plan.
const edits = new Map()
export function workingPlan(id, entry, published, plan, registry=edits) {
  const apply = registry.get(JSON.stringify([String(id), entry, published]))
  if (!apply) return plan
  const copy = structuredClone(plan)
  apply(copy)
  HouseGeometry.validate(copy)
  HouseTime.read(id, copy)
  return copy
}

// Remove faces of a mesh part and keep every per-face list in step.
function dropFaces(part,test){
  const kept=[],old=part.colors.length
  for(let i=0;i<old;i++)if(!test(part.indices.slice(3*i,3*i+3)))kept.push(i)
  const place=new Map(kept.map((i,j)=>[i,j])),ink=part.ink.length===old*12
  part.indices=kept.flatMap(i=>part.indices.slice(3*i,3*i+3))
  if(ink)part.ink=kept.flatMap(i=>part.ink.slice(12*i,12*i+12))
  part.colors=kept.map(i=>part.colors[i])
  part.near=part.near.filter(i=>place.has(i)).map(i=>place.get(i))
  for(const key of ['paint','coats'])part[key]=Object.fromEntries(Object.entries(part[key]||{}).filter(([i])=>place.has(+i)).map(([i,v])=>[place.get(+i),v]))
}
// The owner's account, 29.12.2026: the ridge stands over the middle of the two side
// windows, the north slope breaks where the kitchen and bathroom begin, and the
// bathroom does not project beyond the kitchen. The height is unchanged.
function brokenRoof893(plan){
  const part=plan.parts[0],points=part.points,ridge=10.35,kink=5,kinkZ=6.1
  // 4162..4197: the short wall beside the old projection. 4088..4097: the roof.
  const beside=i=>i>=4162&&i<=4197||i>=4080&&i<=4083
  // The survey stores each roof face's shading beside its colour. Reuse it for the new slopes.
  const shading=color=>part.ink.slice(12*part.colors.indexOf(color),12*part.colors.indexOf(color)+12)
  const ink=Object.fromEntries(['#802931','#9f323d','#a53440'].map(c=>[c,shading(c)]))
  dropFaces(part,f=>f.every(i=>i>=4088&&i<=4097)||f.every(beside))
  const front=p=>p[0]>.9&&p[0]<1.3&&p[1]<-3
  for(let i=4048;i<points.length;i++){
    const p=points[i]
    if(front(p))p[0]-=1.2
    if(i>=4447&&i<=4462)p[0]+=ridge-8.06 // chimney stays on the ridge
  }
  const at=points.length
  points.push([15,0,5.1],[14.916,-12.6,5.1],[ridge,-12.47,9.04],[ridge,.19,9.04],[kink,-12.566,kinkZ],[kink,.049,kinkZ],[.016,-12.608,5.1],[0,0,5.1])
  const face=(a,b,c,color,gable)=>{
    const i=part.colors.length
    part.indices.push(at+a,at+b,at+c);part.colors.push(color)
    if(gable){part.paint[i]=gable;part.coats[i]=0}
    if(part.ink.length)part.ink.push(...ink[color])
  }
  for(const [a,b,c,d,color] of [[0,1,2,3,'#802931'],[4,5,3,2,'#9f323d'],[6,7,5,4,'#9f323d']]){face(a,b,c,color);face(a,c,d,color)}
  for(const [q,tone] of [[[1,6,4,2],'#9c9c9c'],[[0,3,5,7],'#ababab']]){face(q[0],q[1],q[2],'#a53440',tone);face(q[0],q[2],q[3],'#a53440',tone)}
  // Two-tone paint and the dark base belong to the first house only.
  // The additions north of 5.7 are plain grey plaster, as the owner says.
  const from=5.7,within=(i,list)=>list.some(([lo,hi])=>i>=lo&&i<=hi)
  dropFaces(part,f=>f.every(i=>within(i,[[4118,4145],[4158,4161],[4198,4225],[4238,4241]])))
  for(let i=4052;i<=4285;i++)if(within(i,[[4052,4079],[4114,4117],[4242,4269],[4282,4285]])&&points[i][0]<1.5)points[i][0]=from
  const plaster=HouseGeometry.surface('Штукатурка прибудови'),add=HouseGeometry.builder(plaster)
  function panel(a,b){
    const q=[[...a,-2.43],[...b,-2.43],[...b,5.04],[...a,5.04]]
    for(const t of [[0,1,2],[0,2,3]]){
      plaster.coats[plaster.colors.length]=13;plaster.paint[plaster.colors.length]='#a3a4a1'
      add(t.map(i=>q[i]),'#a3a4a1')
    }
  }
  panel([from,-12.622],[-.04,-12.622]);panel([-.04,-12.622],[-.04,.015]);panel([-.04,.015],[from,.015])
  plan.parts.push(plaster)
  function shift(i,d){
    const p=plan.parts[i]
    for(const v of p.points)v[0]+=d
    if(p.mount)p.mount.origin[0]+=d
  }
  for(const i of [5,6,17,18])shift(i,-1.2)
  shift(13,ridge-8.262);shift(14,ridge-7.938);shift(24,ridge-8.11)
  // The west side has the same two house windows as the east side. The others belong to the additions.
  for(const [i,x] of [[8,4.35],[9,8.065],[10,12.625]]){
    const o=plan.parts[i].opening
    shift(i,x-o.at);o.at=x
  }
  // Keep six edges, so every opening stays on its own wall.
  const outline=plan.floors[0].points
  outline[1][0]-=1.2;outline[2][0]-=1.2;outline[3]=[-.01,-1.5]
  for(const p of plan.parts)if(p.opening){
    const a=outline[p.opening.wall],b=outline[(p.opening.wall+1)%6],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    p.opening.length=l;p.opening.axis=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  }
}

// №893. Part zero also contains the garden, grape arbor and side path.
// The first foundation vertex in this specific approved mesh is 4048.
edits.set(JSON.stringify(['892','W3vDWcSuzHKoUvl2R5GA','2026-12-28T16:29:57.734Z']), plan=>{
  const lift=.20
  for(const [i,part] of plan.parts.entries()){
    for(let j=i===0?4048:0;j<part.points.length;j++)part.points[j][2]+=lift
    if(part.mount)part.mount.origin[2]+=lift
    if(part.opening){
      part.opening.low+=lift
      part.opening.high+=lift
      if(part.opening.ceiling!=null)part.opening.ceiling+=lift
    }
  }
  // Local coordinates along the street-facing wall and outward from it.
  const wall=plan.floors[0].points[5],axis=plan.parts[1].opening.axis
  const door=HouseGeometry.surface('Вхід у цоколь'),add=HouseGeometry.builder(door)
  const point=(u,d,h)=>[wall[0]+axis[0]*u-axis[1]*d,wall[1]+axis[1]*u+axis[0]*d,h]
  function box(u,d,r,s,lo,hi,color){
    const p=[[-r,-s],[r,-s],[r,s],[-r,s]].flatMap(([x,y])=>[point(u+x,d+y,lo),point(u+x,d+y,hi)])
    for(const [a,b,c,e] of [[0,2,3,1],[2,4,5,3],[4,6,7,5],[6,0,1,7],[1,3,5,7],[0,6,4,2]]){
      add([p[a],p[b],p[c]],color)
      add([p[a],p[c],p[e]],color)
    }
  }
  const mid=plan.parts[1].opening.at
  box(mid,.064,.531,.035,-.71,.86,'#292825')
  box(mid,.111,.452,.015,-.65,.774,'#382923')
  for(let j=-4;j<=4;j++)box(mid+j*.098,.13,.047,.009,-.623,.759,j%2?'#654b38':'#70523c')
  for(const side of [-1,1])box(mid+side*.486,.105,.044,.065,-.70,.845,'#45362c')
  box(mid,.109,.53,.064,.764,.854,'#4c3b30')
  for(const h of [-.42,.558])box(mid-.335,.149,.103,.012,h,h+.045,'#252626')
  box(mid+.345,.157,.026,.021,-.041,.132,'#262526')
  box(mid+.295,.195,.077,.022,.051,.078,'#afa589')
  box(mid,.222,.576,.185,-.81,-.612,'#797570')
  box(9.35,.65,2.51,.649,.895,.909,'#787977')
  plan.parts.push(door)
  brokenRoof893(plan)
})

// №401. Keep the owner's yard door and both windows. The hatch faces the
// strip of ground between the street gable and the sheet-metal fence.
function addHenRun(plan,windowIndex){
  // This approval includes four frontage bays in the house mesh. Rotate
  // around the gate pier onto the road tangent, keeping each cap level.
  const fence=plan.parts[0].points
  const angle=Math.atan2(10.5,82.7)-Math.atan2(-.097,2.155)
  const c=Math.cos(angle),s=Math.sin(angle)
  // Local frame of the eastern wall (the second plan edge).
  const span=Math.hypot(.4,9.9),u=-.4/span,v=9.9/span
  const ax=-5.61*u-3.74*v,ay=-5.61*v+3.74*u
  const grade=fence[0][2]-.42
  for(let bay=0;bay<4;bay++){
    const first=bay*584
    for(let j=0;j<=16;j++){
      const start=first+j*32,count=j===16?72:32
      const offset=grade-(fence[start][2]+(j===16?.32:-.42))
      for(let k=start;k<start+count;k++){
        const q=fence[k],x=q[0]-ax,y=q[1]-ay
        q[0]=ax+c*x+s*y
        q[1]=ay-s*x+c*y
        q[2]+=offset
      }
    }
  }
  const part=HouseGeometry.surface('Дерев’яний трап для курей')
  const add=HouseGeometry.builder(part)
  const windowPart=plan.parts[windowIndex]
  const {origin,x:axis,n}=windowPart.mount
  const p=(x,d,y)=>[origin[0]+axis[0]*x+n[0]*d,origin[1]+axis[1]*x+n[1]*d,y]
  function board(x,X,d,D,y,Y,t,color){
    const pts=[p(x,d,y),p(X,d,y),p(X,D,Y),p(x,D,Y)]
    pts.push(...pts.map(([u,v,h])=>[u,v,h-t]))
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      add([pts[j],pts[k],pts[k+4]],color)
      add([pts[j],pts[k+4],pts[j+4]],color)
    }
    for(const [u,v,w] of [[0,1,2],[0,2,3],[4,6,5],[4,7,6]])add([pts[u],pts[v],pts[w]],color)
  }
  const sill=Math.min(...windowPart.points.map(q=>q[2]))
  // Height of ground at the foot relative to the shed datum on the slope.
  const start=.207,end=2.84,foot=-1.15
  const h=d=>sill+(foot-sill)*(d-start)/(end-start)
  for(const x of [-.18,0,.18])board(x-.088,x+.088,start,end,sill,foot,.048,x?'#ae8053':'#a77749')
  for(let i=1;i<20;i++){
    const d=start+(end-start)*i/20
    board(-.279,.279,d-.023,d+.023,h(d-.023)+.038,h(d+.023)+.038,.046,'#8f633e')
    for(const x of [-.185,.185])board(x-.009,x+.009,d-.009,d+.009,h(d)+.047,h(d)+.047,.018,'#393531')
  }
  plan.parts.push(part)
}
edits.set(JSON.stringify(['400','qPnsCJJcAPwtl5NMQdjS','2026-12-28T16:41:06.595Z']),plan=>addHenRun(plan,4))
edits.set(JSON.stringify(['400','Jlqjuqfh6eIZ81hHpfnW','2026-12-28T16:54:10.703Z']),plan=>addHenRun(plan,3))
