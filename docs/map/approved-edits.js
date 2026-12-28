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
