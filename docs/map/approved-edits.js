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
