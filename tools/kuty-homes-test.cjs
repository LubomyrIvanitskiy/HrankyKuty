const assert=require('node:assert/strict')
require('../docs/map/kuty-homes.js')
const outlines={
 740:[[107.4,-71.9],[116.8,-81.6],[126.9,-72.3],[117.5,-62.6]],
 584:[[107.3,-62.7],[112.6,-66.3],[119.9,-56.1],[113.2,-51.6],[108.5,-58.1],[109.9,-59]]
}
function check(v){
 assert.ok(v.length && v.length%21===0 && v.every(Number.isFinite))
 for(let i=0;i<v.length;i+=21){
  const [a,b,c]=[0,1,2].map(j=>v[i+7+j]-v[i+j])
  const [d,e,f]=[0,1,2].map(j=>v[i+14+j]-v[i+j])
  assert.ok(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)>1e-7,'degenerate triangle '+i/21)
 }
}
for(const id of [740,584]){
 const v=[],near=[],opens=[],p=outlines[id]
 KutyHomes.house(id,p,273,270,v,near,()=>.9,opens)
 check(v);check(near)
 assert.equal(opens.filter(o=>!o.wall&&o.kind==='window').length,id===740?4:2)
 for(const [i,o] of opens.entries()){
  assert.ok(o.first>=(opens[i-1]?.end||0)&&o.end>o.first&&o.end<=v.length/21)
  assert.ok(o.wall<p.length&&o.t>0&&o.t<1&&o.high>o.low)
 }
 for(const [x,z] of p)assert.ok(v.some((t,i)=>i%7===0&&Math.hypot(t-x,v[i+2]-z)<1e-6))
}
const level=([x,z])=>271+.16*(x-110)+.15*(z+80)
const summer=[],winter=[]
let bare=0
KutyHomes.yard(summer,level)
KutyHomes.yard(winter,level,()=>bare++)
check(summer);check(winter)
assert.ok(summer.length>winter.length&&bare===11)
assert.ok(summer.length/21<4000)
console.log('Kuty: two footprints, editable windows, gate and seasonal planting OK')
const old=[108.851,-77.916],end=[111.318,-80.592]
const streets={fronts:[[old,[104.593,-73.299]],[end,[115.576,-85.208]]],gates:[[old,end],[[117.664,-85.039],[120.131,-87.715]],[[126.102,-96.623],[129.22,-100.0]]],aprons:[[[108.71,-82.41]]]}
const courts={doors:{740:0},offsets:{740:.5},footways:{740:0},pads:[[3,0,[[112.1,-76.75]]]]}
KutyHomes.align(streets,courts)
const [a,b]=streets.gates[0],p=outlines[740],openings=[]
KutyHomes.house(740,p,273,270,[],[],()=>1,openings)
const door=openings.find(o=>o.kind==='door')
assert.ok(door.t<.3&&door.t===courts.offsets[740])
assert.ok(streets.fronts.slice(0,2).every(f=>KutyHomes.frontage(f[0])))
const [x,z]=courts.pads[0][2][0]
assert.ok(Math.abs(Math.hypot(x-a[0],z-a[1])-6.35)<.25)
const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,w=(b[1]-a[1])/l
const rise=(t,d)=>KutyHomes.hill(a[0]+u*t-w*d,a[1]+w*t+u*d)
assert.equal(rise(1.8,0),0)
assert.ok(rise(13.55,-3.56)>1&&rise(13.55,0)>1.25)
assert.equal(rise(48,0),0)
const slope=[]
KutyHomes.yard(slope,([x,z])=>271+KutyHomes.hill(x,z))
const steps=new Set()
for(let i=0;i<slope.length;i+=7){
 const [x,h,z,r,g,m]=slope.slice(i,i+6)
 if(r===.216&&g===.219&&m===.227&&u*(x-a[0])+w*(z-a[1])>l+1.26)
  steps.add(h.toFixed(5))
}
assert.equal(steps.size,5*12*2)
console.log('Offset garage, shared gate, road rise and five stepped bays OK')
const roadEdge=4.2
const verge=roadEdge+(a[1]+75.24)*u-(a[0]-106.384)*w
assert.ok(verge>1&&verge<1.5)
const garden=streets.fronts.at(-1)
assert.deepEqual(garden[0],garden.at(-1))
assert.ok(garden.every(p=>KutyHomes.extra.has(p)))
assert.ok(KutyHomes.trees.length>=10)
const vergeMesh=[]
KutyHomes.roadside(vergeMesh,p=>level(p)+KutyHomes.hill(...p))
check(vergeMesh)
for(let i=0;i<vergeMesh.length;i+=7){
 const station=(vergeMesh[i+2]+75.24)*u-(vergeMesh[i]-106.384)*w
 assert.ok(Math.abs(station+6.5)>3,'fence in roadway')
}
assert.ok(vergeMesh.length/21<6500)
console.log('Verge, closed orchard, wall and road clearance OK')
const [sx,sz]=KutyHomes.spring
let inside=false
for(let i=1;i<garden.length;i++){
 const [x,z]=garden[i-1],[u,w]=garden[i]
 if((z>sz)!==(w>sz)&&sx<x+(u-x)*(sz-z)/(w-z))inside=!inside
}
assert.ok(inside)
const setback=(sz-garden[0][1])*u-(sx-garden[0][0])*w
assert.ok(setback< -9&&setback> -12)
assert.ok(KutyHomes.trees.every(([x,z])=>Math.hypot(x-sx,z-sz)>2))
const surface=[]
for(let i=0;i<vergeMesh.length;i+=7){
 if(vergeMesh[i+3]===.19&&vergeMesh[i+4]===.355)surface.push(vergeMesh[i+1])
}
assert.ok(surface.length&&Math.max(...surface)===Math.min(...surface))
console.log('Spring is inside the marked orchard with a level water surface')
// Measure along the road, independently of the two different verge depths.
const station=([x,z])=>u*(x-a[0])+w*(z-a[1])
const wall=streets.fronts[2],darkGate=streets.gates[1]
assert.deepEqual(wall[0],streets.fronts[1][1])
assert.deepEqual(wall[1],darkGate[0])
assert.ok(station(wall[1])-station(wall[0])>7)
assert.ok(Math.abs(station(garden[0])-station(wall[0]))<1e-6)
assert.ok(Math.abs(station(garden[3])-station(darkGate[1]))<1e-6)
assert.deepEqual(KutyHomes.brook[0].slice(0,2),KutyHomes.spring)
assert.deepEqual(KutyHomes.brook.at(-1).slice(0,2),[84,-148.7])
for(const [i,[x,z,h]] of KutyHomes.brook.entries()){
 if(i)assert.ok(h<KutyHomes.brook[i-1][2])
 assert.ok(KutyHomes.bed(x,z,269)<h)
}
assert.equal(KutyHomes.bed(104,-140,269),269)
const village={houses:{925:[[[121,-92.1],[123.9,-84.1],[135.9,-88.5],[132.9,-96.5]]]},forms:{},wings:{925:[]},pitches:{}}
const src=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
const {hypot,min}=Math
const pitched=eval('('+src.slice(src.indexOf('function pitchedRoof('),src.indexOf('// Hall memorial.')).trim()+')')
const original=village.houses[925][0].map(p=>p.slice())
KutyHomes.rectangle(village,pitched)
const [n,points,faces]=village.forms[925]
assert.equal(n,4)
assert.equal(village.wings[925],undefined)
assert.deepEqual(village.pitches[925],[1,'half',1])
assert.ok(faces.every(i=>points[i]))
assert.deepEqual(village.houses[925][0],original)
assert.deepEqual(points.slice(0,4).map(p=>p.slice(0,2)),[0,3,2,1].map(i=>original[i]))
const shell=[],detail=[],windows=[]
KutyHomes.house(925,points.slice(0,4),273,269,shell,detail,()=>1,windows)
check(shell);check(detail)
assert.equal(windows.filter(o=>o.wall===3&&o.kind==='window').length,2)
const access={doors:{925:4},offsets:{},footways:{925:0,684:1},pads:[[3,0,[]],[3,0,[]]]}
KutyHomes.align(null,access)
const frontDoor=windows.find(o=>o.kind==='door')
assert.equal(frontDoor.wall,access.doors[925])
assert.equal(frontDoor.t,access.offsets[925])
for(const [x,z] of original)assert.ok(shell.some((v,i)=>i%7===0&&hypot(v-x,shell[i+2]-z)<1e-6))
const walk=access.pads[0][2]
function sideEntry([a,b],walk,along,out){
 const len=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,w=(b[1]-a[1])/len
 const x=(walk[0][0]+walk[1][0]-a[0]-b[0])/2,z=(walk[0][1]+walk[1][1]-a[1]-b[1])/2
 assert.ok(Math.abs(x*u+z*w-along)<1e-6)
 assert.ok(Math.abs(x*w-z*u-out)<1e-6)
}
assert.equal(frontDoor.t,.5)
sideEntry(points,walk,1.73,.84)
for(const j of [0,1]){
 assert.ok(Math.abs((walk.at(-4)[j]+walk.at(-1)[j]-darkGate[0][j]-darkGate[1][j])/2)<1e-6)
}
// The path to the rear yard must stay outside all four walls.
for(const [x,z] of access.pads[1][2])assert.ok(original.some(([a,b],i)=>{
 const [c,d]=original[(i+1)%4]
 return (c-a)*(z-b)-(d-b)*(x-a)>0
}))
console.log('Original footprint, gable, facade and path to gate OK')
// 00:37–41. Original road-facing corners, ridge along each long facade.
const nextForms={
 553:[4,[[144.2,-97.1,0],[152.5,-100,0],[155.9,-90.5,0],[147.6,-87.6,0]]],
 790:[4,[[152.3,-116.1,0],[156.5,-103.5,0],[150.2,-101.5,0],[146,-114.1,0]]]
}
Object.assign(village.forms,structuredClone(nextForms))
KutyHomes.rectangle(village,pitched)
for(const id of [553,790]){
 const [n,nodes]=village.forms[id],corners=nodes.slice(0,n)
 assert.deepEqual(corners,nextForms[id][1])
 const shell=[],detail=[],openings=[]
 KutyHomes.house(id,corners,270,268,shell,detail,()=>1,openings)
 check(shell);check(detail)
 for(const [x,z] of corners)assert.ok(shell.some((p,i)=>i%7===0&&hypot(p-x,shell[i+2]-z)<1e-6))
 if(id===553)assert.equal(openings.filter(o=>o.wall===0&&o.kind==='window').length,2)
}
const grayAccess={doors:{553:0},offsets:{553:.24},footways:{553:0},pads:[[3,0,[]]]}
KutyHomes.align(null,grayAccess)
assert.equal(grayAccess.offsets[553],.5)
sideEntry(nextForms[553][1],grayAccess.pads[0][2],-1.4,.72)
const next={gates:[[[108.851,-77.916],[111.318,-80.592]],[[126.102,-96.623],[128.57,-99.299]],[[134.503,-105.733],[136.97,-108.409]]],
 fronts:[[[129.22,-100.004],[130.083,-100.94]],[[134.503,-105.733],[130.245,-101.116]],[[136.97,-108.409],[140.058,-111.757]]],aprons:[]}
KutyHomes.align(next,null)
const run=next.fronts.find(f=>f.length===6)
assert.equal(next.fronts.length,6)
assert.ok(hypot(...run[0].map((x,i)=>x-next.gates[1][1][i]))<1e-6)
assert.ok(hypot(...run.at(-1).map((x,i)=>x-next.gates[2][0][i]))<1e-6)
for(let j=1;j<run.length;j++){
 const dx=run[j][0]-run[j-1][0],dz=run[j][1]-run[j-1][1]
 assert.ok(dx*u+dz*w>1.6&&Math.abs(dz*u-dx*w)<.9)
}
const blocked=eval('('+src.slice(src.indexOf('function footBlocked('),src.indexOf('\n}',src.indexOf('function footBlocked('))+2)+')')
const window=globalThis,abs=Math.abs,hx=0,hz=0,mx=1000,mz=1000,eraTime=1,atDate=()=>0,houseYear=()=>0
assert.ok(blocked({walls:[]},...KutyHomes.well))
assert.ok(!blocked({walls:[]},KutyHomes.well[0]+2,KutyHomes.well[1]))
console.log('Next courtyard: original corners, continuous fence and well collision OK')
// 00:42–49. The last masonry post belongs to the green gate, before the well.
const stable=[[163.9,-125,0],[168,-127,0],[174.7,-114.3,0],[170.6,-112.2,0]]
village.forms[262]=[4,stable]
KutyHomes.rectangle(village,pitched)
const [,roofNodes,roofFaces]=village.forms[262]
assert.deepEqual(roofNodes.slice(0,4),stable)
assert.ok(roofFaces.every(i=>roofNodes[i]))
assert.ok(Math.abs(roofNodes[5][1]-roofNodes[4][1])>12)
const stableShell=[],stableDetail=[]
KutyHomes.house(262,stable,270,268,stableShell,stableDetail,()=>1)
check(stableShell);check(stableDetail)
const enclosure={fronts:[[[153.65,-120.731],[158.726,-124.429]]],
 gates:[[[108.851,-77.916],[111.318,-80.592]],[[150.708,-118.588],[153.65,-120.731]]],aprons:[]}
KutyHomes.align(enclosure,null)
assert.ok(KutyHomes.stableGates.has(enclosure.gates[1][0]))
const boundary=enclosure.fronts.find(f=>hypot(f[0][0]-153.65,f[0][1]+120.731)<1e-6)
assert.equal(boundary.length,3)
const along=([x,z])=>.808*(x-boundary[1][0])-.589*(z-boundary[1][1])
for(const point of [KutyHomes.stableWell,KutyHomes.cellar]){
 assert.ok(along(point)>0&&along(point)<along(boundary[2]))
 assert.ok(blocked({walls:[]},...point))
}
const yardMesh=[]
KutyHomes.stableYard(yardMesh,level)
check(yardMesh)
assert.ok(yardMesh.length/21<1600)
assert.ok(!blocked({walls:[]},157.8,-131.8))
console.log('Stable footprint, stone boundary, well and cellar OK')
const driveGate=enclosure.gates.at(-1)
const gap=([x,z],[a,b])=>hypot(x-a,z-b)
assert.ok(gap(boundary[2],driveGate[0])<1e-6)
assert.ok(Math.abs(gap(...driveGate)-3.48)<1e-6)
assert.ok(KutyHomes.extra.has(driveGate[0]))
const gardenFence=enclosure.fronts.find(f=>f.length===4&&gap(f[0],driveGate[0])<1e-6)
assert.ok(gardenFence)
const gatePads={pads:[[3,0,[]]],footways:{262:0},doors:{}}
KutyHomes.align(null,gatePads)
const approach=gatePads.pads[0][2]
assert.ok(approach.length%3===0&&approach.flat().every(Number.isFinite))
for(const post of driveGate){
 assert.ok(KutyHomes.inDrive(...post))
 assert.ok(approach.some(p=>Math.abs(gap(p,post)-.12)<1e-6))
}
for(let i=1;i<gardenFence.length;i++){
 const [x,z]=gardenFence[i-1],[a,b]=gardenFence[i]
 const side=([u,v])=>(a-x)*(v-z)-(b-z)*(u-x)
 for(const point of [KutyHomes.stableWell,KutyHomes.cellar])
  assert.ok(side(point)*side([167.25,-118.6])<0)
}
console.log('Stable gate, approach and garden divider OK')
// Positive offset is the house side. Road width here is 4.6 m.
const field=streets.fronts.at(-2),fieldMesh=[]
assert.deepEqual(field[0],garden[3])
function shoulder([x,z]){
 const road=[[94,-71.4],[133.1,-113.8],[160,-133.4],[187.2,-148.9],[216.8,-160.4]]
 const i=road.findIndex(p=>p[0]>=x)
 const [a,b]=road[i-1],[c,d]=road[i]
 return ((c-a)*(z-b)-(d-b)*(x-a))/hypot(c-a,d-b)
}
for(let i=1;i<field.length;i++)
 assert.ok(KutyHomes.fieldFence(field[i-1],field[i],fieldMesh,level))
check(fieldMesh)
for(let j=0;j<fieldMesh.length;j+=7){
 const offset=shoulder([fieldMesh[j],fieldMesh[j+2]])
 assert.ok(offset< -2.8&&offset> -4.6, String(offset))
}
assert.equal(KutyHomes.haiovaPoles.length,5)
for(const pole of KutyHomes.haiovaPoles)assert.ok(shoulder(pole)>2.7&&shoulder(pole)<4)
console.log('Haiova orchard join, right verge and pole clearance OK')
const garageEntry=[[170.669,-131.999],[173.832,-133.801]]
const yardEntry=[[184.779,-140.039],[187.942,-141.841]]
const brickStreet={gates:[[[108.851,-77.916],[111.318,-80.592]],garageEntry,yardEntry],
 fronts:[[[169.114,-131.113],[165.213,-128.889]],[[187.942,-141.841],[193.398,-144.951]]],aprons:[]}
const brickCourts={footways:{422:0,295:1},pads:[garageEntry,yardEntry].map(([p,q])=>[2,0,[p,[q[0],q[1]+2],[q[0],q[1]-2]]])}
KutyHomes.align(brickStreet,brickCourts)
const brickMesh=[]
const brickParts=[...brickStreet.fronts,...brickStreet.gates].filter(([a,b])=>KutyHomes.brickFence(a,b,brickMesh,level))
assert.equal(brickParts.length,8)
const adjacentGate=brickStreet.gates.find(([a])=>a===yardEntry[1])
assert.ok(adjacentGate&&brickParts.includes(adjacentGate))
const afterGate=brickParts.find(([a])=>a===adjacentGate[1])
const turn=brickParts.find(([a])=>a===afterGate[1])
const back=brickParts.find(([a])=>a===turn[1])
assert.deepEqual(back[1],[193.398,-144.951])
const [x0,z0]=afterGate[0],dx=back[1][0]-x0,dz=back[1][1]-z0
const vergeOffset=([x,z])=>((z-z0)*dx-(x-x0)*dz)/Math.hypot(dx,dz)
assert.ok(Math.abs(vergeOffset(turn[0]))<.01)
assert.ok(vergeOffset(turn[1])< -1 && vergeOffset(turn[1])> -1.6)
assert.ok(yardEntry[1][0]<184)
assert.deepEqual(garageEntry,[[170.669,-131.999],[173.832,-133.801]])
check(brickMesh)
for(const [i,[p,q]] of [garageEntry,yardEntry].entries()){
 assert.ok(brickParts.some(([,b])=>b===p)&&brickParts.some(([a])=>a===q))
 const points=brickCourts.pads[i][2]
 assert.equal(points.length,3)
 for(const [x,z] of points)assert.ok((z-p[1])*(q[0]-p[0])-(x-p[0])*(q[1]-p[1])>=-1e-7)
}
console.log('Haiova brick fence and separate garage and yard entrances OK')

// Haiova panorama. Refining the roofs must not alter the ground survey.
{
 const data={forms:{370:[4,[[0,0],[1,0],[1,1],[0,1]]]},roofRGB:{},pitches:{},localFloors:{},wings:{},observations:{422:'',402:''}}
 const before=JSON.stringify(data.forms)
 KutyHomes.panorama(data)
 assert.equal(JSON.stringify(data.forms),before)
 assert.deepEqual(data.pitches[370],[0,'gable',1])
 assert.equal(data.localFloors[796],2)
 assert.equal(data.localFloors[386],1)
 assert.equal(data.localFloors[464],1)
 const facade=[],doors=[]
 assert.ok(KutyHomes.panoramaWall({index:386,i:0,base:0,top:3.5,bottom:-1,distance:10,
  at:(t,z)=>[10*t,z],point:(p,y)=>facade.push([...p,y]),opening:(kind,t,r,y)=>{if(kind==="door")doors.push([t,y])},
  finishOpening(){},post(){},solid(){},face(){}}))
 assert.deepEqual(doors,[[.5,.46],[.5,3.42]])
 assert.ok(facade.flat().every(Number.isFinite))
 assert.ok(facade.some(([x,z,y])=>x===5&&z===1.94&&y===3.42))
 const yellow=[[268.427,-163.77],[272.001,-164.462]]
 const roads={gates:[[[108.851,-77.916],[111.318,-80.592]],yellow,[[399.265,-200],[402,-200]]],fronts:[],aprons:[]}
 const court={footways:{422:0,402:1,464:2},pads:[[2,0,[]],[2,0,[]],[2,0,[]]],offsets:{464:.24},doors:{464:2}}
 KutyHomes.align(roads,court)
 assert.equal(court.offsets[422],.26)
 assert.equal(court.offsets[464],.5)
 assert.ok(roads.gates.some(([[x],[u]])=>x===608.47&&u===611.36))
 for(const [,,points] of court.pads){
  assert.ok(points.length&&points.length%3===0&&points.flat().every(Number.isFinite))
  for(const [x,z] of points)if(z>=-202.7&&z<=-189&&x>608&&x<619)assert.ok(x>608.2&&x<611.4)
 }
 const fence=[]
 assert.ok(KutyHomes.yellowFence(...yellow,fence,()=>0))
 check(fence)
 // The garden tunnel runs from the house towards the street.
 const tunnel=[]
 for(let j=0;j<fence.length;j+=7)if(fence[j]>280)tunnel.push([fence[j],fence[j+2]])
 const extent=k=>Math.max(...tunnel.map(p=>p[k]))-Math.min(...tunnel.map(p=>p[k]))
 assert.ok(extent(1)>6&&extent(0)<3)
 const windows=[],peaks=[]
 assert.equal(KutyHomes.panoramaWall({index:402,i:7,base:0,top:3.5,bottom:-1,distance:9.8,
  at:(t,d)=>[t,d],post(){},face(){},link(){},finishOpening(){},walls:[1,1,1],
  point:([t,d],y)=>peaks.push([t,d,y]),opening:(kind,t)=>windows.push([kind,t])}),true)
 assert.equal(windows.length,3)
 assert.ok(peaks.some(([t,d,y])=>t===.5&&d>1.7&&y>4.5))
}
console.log('Haiova panorama, separate garage, tracks and courtyard gate OK')

{
 const openings=[],steps=[]
 const ctx={index:295,i:2,distance:10,base:0,top:3.5,ground:()=>0,at:(t,d)=>[10*t,d],
  opening:(kind,t,r,y)=>openings.push([kind,t,y]),finishOpening(){},face(){},solid:(a,b,r,low,y)=>steps.push({a,b,r,low,y}),post(){}}
 assert.equal(KutyHomes.panoramaWall(ctx),true)
 assert.deepEqual(openings.map(o=>o.slice(0,2)),[['window',.29],['window',.834],['door',.625]])
 assert.equal(steps.length,4)
 assert.equal(steps[0].y,openings[2][2])
 for(const [j,step] of steps.entries()){
  assert.ok(Math.abs(step.y-(4-j)*.17)<1e-8)
  assert.ok(Math.abs(step.a[1]-step.r-.02)<1e-8)
  assert.ok(Math.abs(step.a[1]+step.r-(.94+.31*j))<1e-8)
  assert.ok(Math.abs(step.a[0]-(6.25-.81-.31*j))<1e-8)
  assert.ok(Math.abs(step.b[0]-(6.25+.81+.31*j))<1e-8)
  if(j)assert.equal(step.y,steps[j-1].low)
 }
 assert.ok(!KutyHomes.panoramaWall({...ctx,i:1}))
}

// The boundary follows the right edge of the white house's driveway.
{
 const boundary=brickStreet.fronts.find(f=>f.length>2&&f[0][0]===yardEntry[1][0])
 assert.deepEqual(boundary[0],yardEntry[1])
 assert.deepEqual(boundary.at(-1),[190.569,-104.068])
 assert.ok(!KutyHomes.brickFence(boundary[0],boundary[1],[],level))
}

// Частина 2. The new gate joins both diamond panels on the approach.
{
 const street={gates:[[[108.851,-77.916],[111.318,-80.592]],[[222,-157.6],[218.2,-156.5]],
  [[268.427,-163.77],[272.001,-164.462]],[[299.972,-183.116],[303.545,-183.808]],
  [[348.987,-179.713],[352.525,-180.569]]],fronts:[],aprons:[]}
 const front=[[195.4,-144.8],[206.5,-149.7]]
 const data={forms:{806:[6,[null,null,null,...front]]},roofRGB:{},pitches:{},localFloors:{},wings:{},observations:{}}
 KutyHomes.panorama(data)
 const access={doors:{806:3},offsets:{806:.76},footways:{806:0},pads:[[3,0,[]]]}
 KutyHomes.align(street,access)
 const d=gap(...front),v=[],closeFaces=[],doors=[]
 assert.ok(KutyHomes.panoramaWall({index:806,i:3,base:0,bottom:-3,ground:()=>-1.4,
  at:(t,r)=>[t*d,-r],distance:d,face:()=>{},finishOpening:()=>{},
  opening:(kind,x)=>{if(kind==='door')doors.push(x)},v,closeFaces,l:1}))
 check(v);check(closeFaces)
 assert.deepEqual(doors,[access.offsets[806]])
 const walk=access.pads[0][2]
 sideEntry(front,walk,(doors[0]-.5)*d+2.06+8*.28-.08,.745)
 const gate=street.gates.find(([a])=>a[0]===200.39)
 for(const j of [0,1])assert.ok(Math.abs(walk.at(-4)[j]+walk.at(-1)[j]-gate[0][j]-gate[1][j])<1e-6)
 assert.ok(gate)
 for(const [i,p] of gate.entries())assert.ok(street.fronts.some(f=>f[1-i][0]===p[0]&&f[1-i][1]===p[1]))
 for(const [a,b] of [gate,[[218.2,-156.5],[209.1,-153.8]],[[235.62,-159.72],[254.587,-160.277]],
   street.gates.find(([a])=>a[0]===384.71),street.fronts.find(([a])=>a[0]===319.1),street.gates[1],street.gates[4]]){
  const mesh=[]
  assert.ok(KutyHomes.filmFence(a,b,mesh,([x])=>.02*x))
  check(mesh)
 }
 assert.equal(KutyHomes.filmFence([209.1,-153.8],[215.147,-137.257],[],level),false)
}
console.log('Haiova part 2: green gate, brick piers, mesh, timber and ironwork OK')
// Compare the rail at mid-leaf with the chord joining jamb and centre.
function crown(entry){
 const [a,b]=entry,mesh=[],length=gap(a,b)
 KutyHomes.brickFence(a,b,mesh,()=>0)
 function top(t){
  let y=0
  for(let i=0;i<mesh.length;i+=7){
   const u=((mesh[i]-a[0])*(b[0]-a[0])+(mesh[i+2]-a[1])*(b[1]-a[1]))/length**2
   if(Math.abs(u-t)<.001)y=Math.max(y,mesh[i+1])
  }
  assert.ok(y>1.5)
  return y
 }
 // Each leaf has 13 bays. Sample three equally spaced pickets.
 return top(7/26)-(top(2/26)+top(12/26))/2
}
assert.ok(Math.abs(crown(yardEntry))<1e-6)
assert.ok(crown(adjacentGate)>.05)
assert.ok(gap(KutyHomes.haiovaPoles.at(-1),turn[1])<2)
// 39148. The house uphill of the stable has a right-hand side entrance.
{
 const facade=[[179.2,-93.5],[167.9,-89.1],[163.3,-100],[166,-101.1],[165.1,-103.4],[173.6,-106.8]]
 const data={houses:village.houses,forms:{554:[6,facade]},roofRGB:{},pitches:{},localFloors:{},wings:{554:[6,facade]},observations:{}}
 KutyHomes.rectangle(data,pitched)
 KutyHomes.panorama(data)
 const [n,roof]=data.forms[554]
 assert.equal(n,4)
 assert.equal(roof.length,6)
 assert.equal(data.wings[554],undefined)
 assert.deepEqual(data.pitches[554],[0,'gable',1])
 const front=roof.slice(2,4)
 assert.ok(Math.abs(gap(...front)-gap(facade[0],facade[1]))<1e-6)
 const courts={doors:{554:2},offsets:{554:.5},footways:{554:0},pads:[[3,0,[]]]}
 KutyHomes.align(null,courts)
 assert.equal(courts.doors[554],2)
 const d=gap(...front),t=courts.offsets[554]
 assert.equal(t,.5)
 sideEntry(front,courts.pads[0][2],1.4,.875)
 const v=[],closeFaces=[],doors=[]
 KutyHomes.panoramaWall({index:554,i:2,base:0,top:3.5,roof:[.7,.42,.33],bottom:-2.6,ground:()=>-1,
  at:(t,r)=>[t*d,-r],distance:d,face:()=>{},finishOpening:()=>{},
  opening:(kind,x)=>{if(kind==='door')doors.push(x)},v,closeFaces,l:1})
 check(v);check(closeFaces)
 assert.deepEqual(doors,[t])
 const tiles=[],rows=[]
 KutyHomes.orchardGable([[d,10],[0,10],[0,0],[d,0]],3.5,tiles,rows,[.7,.42,.33],[.8,.8,.7])
 check(tiles);check(rows)
 const roofPoints=[]
 for(let i=0;i<tiles.length;i+=7)if(tiles[i+6]===2){
  const [x,y,z]=tiles.slice(i,i+3)
  assert.ok(Math.abs(y-3.55-.62*(5-Math.abs(z-5)))<1e-6)
  roofPoints.push([x,z])
 }
 assert.ok(roofPoints.some(([x,z])=>x>t*d+3.08&&z< -1.75))
 for(const side of [-1,1])assert.ok(roofPoints.some(([x,z])=>z===5&&side*(x-d/2)>d/2))
 assert.ok(v.some((x,i)=>i%7===0&&v[i+3]===.242&&v[i+2]<-1.75))
 assert.ok(v.some((x,i)=>i%7===0&&x>t*d+3&&v[i+1]<-.6))
}
// 39150. Garage stays on the road face. The raised door opens on wall 1.
{
 const mesh=[],near=[],doors=[]
 KutyHomes.house(740,p,0,-3,mesh,near,()=>1,doors)
 assert.deepEqual(doors.filter(x=>x.kind==='door').map(x=>x.wall),[0,1])
 const length=gap(p[0],p[1]),ux=(p[1][0]-p[0][0])/length,uz=(p[1][1]-p[0][1])/length
 const steps=new Set()
 let eave=false
 for(let i=0;i<mesh.length;i+=7){
  const x=mesh[i]-p[1][0],z=mesh[i+2]-p[1][1],y=mesh[i+1]
  const out=x*ux+z*uz,d=z*ux-x*uz
  if(mesh[i+3]===.571&&out>1.4&&out<1.7&&y>-.4&&y<=1.16&&d<2.85)steps.add(y)
  if(out>1.8&&mesh[i+6]===2&&d>4)eave=true
 }
 assert.equal(steps.size,9)
 assert.ok(eave)
}
// 39158–59. The front is fully drawn by westWall, with no automatic door.
{
 const holes=[]
 const done=KutyHomes.panoramaWall({index:551,i:0,distance:10,base:0,top:3.5,
  at:(t,d)=>[10*t,d],point(){},face(){},solid(){},post(){},finishOpening(){},
  opening:(kind,t,r,y)=>holes.push([kind,t,y])})
 assert.equal(done,true)
 assert.deepEqual(holes.filter(h=>h[2]<3.5).map(h=>h[0]),['window','window'])
 const access={doors:{551:0},offsets:{551:.5},footways:{551:0},pads:[[3,0,[]]]}
 KutyHomes.align({gates:[[[108.851,-77.916],[111.318,-80.592]]],fronts:[],aprons:[]},access)
 assert.equal(access.doors[551],2)
 const walk=access.pads[0][2]
 const house=[[215.9,-147.5],[225.8,-149.8],[228.7,-138.3],[222.1,-136.8],[218.6,-136.2]]
 assert.ok(walk.every(([x,z])=>house.some(([a,b],i)=>{
  const [c,d]=house[(i+1)%house.length]
  return (c-a)*(z-b)-(d-b)*(x-a)<0
 })))
 assert.ok(gap(walk.at(-1),[225.4,-137.55])<1.2)
}
// 39164.png. Check the two roof outlines in the same Earth view.
{
 const field=[[317.6,-108.9,0],[318.3,-95.3,0],[308.7,-94.9,0],[308.1,-108.4,0]]
 const data={houses:{925:village.houses[925]},forms:{402:[12,[]],902:[4,field]},pitches:{},wings:{},roofRGB:{},localFloors:{},observations:{402:''}}
 KutyHomes.rectangle(data,pitched)
 KutyHomes.panorama(data)
 const pixel=([x,z])=>[11.85*(.986*(x-259)-.165*(z+139)),1079-11.85*(.165*(x-259)+.986*(z+139))]
 const outline=data.forms[402][1]
 for(const [i,x,y] of [[0,306,1115],[1,331,1231],[2,407,1210],[3,378,1018],[7,15,1239],[8,146,1231]])
  assert.ok(gap(pixel(outline[i]),[x,y])<8)
 const v=[],near=[]
 KutyHomes.yellowRoof(outline,3.5,v,near,[.69,.24,.31],[.92,.84,.58])
 check(v);check(near)
 const axis=new Set()
 for(let i=0;i<v.length;i+=7)if(v[i+6]===2&&v[i+1]>7)
  axis.add(v[i].toFixed(3))
 assert.equal(axis.size,2)
 const pts=data.forms[902][1]
 assert.deepEqual(pts.slice(0,4),field)
 assert.ok(gap(pts[0],pts[1])>13 && gap(pts[0],pts[3])<10)
 assert.ok(pts[4][0]-pts[5][0]>9 && Math.abs(pts[4][1]-pts[5][1])<1)
 assert.equal(KutyHomes.panoramaWall({index:902,i:2,opening(){assert.fail('blank west wall')}}),true)
}
// 39170 and Part 2, 00:19. Keep the footprint, span the rear wing.
{
 const wing=[10,[[215.9,-147.5,0],[225.8,-149.8,0],[228.7,-138.3,0],[222.1,-136.8,0],[223.4,-131.5,0],[234.8,-134.2,0],[236.5,-127.2,0],[219.2,-123.2,0],[216.2,-135.7,0],[218.6,-136.2,0],[220.162,-137.276,1.769],[220.546,-135.689,1.774],[219.493,-134.836,3],[220.829,-129.327,3.014],[221.464,-146.149,5.098],[223.053,-139.679,5.139],[225.259,-128.268,7.075],[228.743,-129.084,7.093]],[1,14,0,15,14,1,15,1,2,10,15,2,10,2,3,11,10,3,11,3,4,11,4,13,11,13,12,16,13,4,16,4,5,16,5,17,6,17,5,16,17,6,16,6,7,13,16,7,13,7,8,13,8,12,11,12,8,11,8,9,10,11,9,10,9,0,10,0,14,10,14,15]]
 const data={forms:{},roofRGB:{},pitches:{},localFloors:{},wings:{551:wing},observations:{402:''}}
 const original=JSON.stringify(wing[1].slice(0,10))
 KutyHomes.panorama(data)
 const [,nodes,faces]=wing
 assert.equal(JSON.stringify(nodes.slice(0,10)),original)
 assert.ok(gap(nodes[16],nodes[17])>17.5)
 assert.equal(nodes[16][2],nodes[17][2])
 check(faces.flatMap(i=>[...nodes[i],1,1,1,2]))
 const openings=[]
 assert.equal(KutyHomes.panoramaWall({index:551,i:4,base:0,top:3.5,distance:11.7,
  face(){},point(){},at:(u,d)=>[u,d],ground:()=>0,finishOpening(){},
  opening:(kind,t)=>openings.push([kind,t])}),true)
 assert.deepEqual(openings.map(o=>o[0]),['gate','window','window','window'])
 assert.ok(openings.slice(1).every(o=>o[1]<openings[0][1]))
}
// 39173–74: a triangular end above wall 2, facing the tiled neighbour.
{
 const outline=[[207.6,-139.6,0],[208.1,-138.6,0],[199.9,-135,0],[195.4,-144.8,0],[206.5,-149.7,0],[210.6,-141,0]]
 const data={forms:{806:[6,outline]},roofRGB:{},pitches:{},localFloors:{},wings:{},observations:{}}
 KutyHomes.panorama(data)
 const [,nodes,faces]=data.wings[806]
 assert.deepEqual(nodes.slice(0,6),outline)
 assert.ok(gap(nodes[7],nodes[8])>12)
 assert.equal(nodes[7][2],nodes[8][2])
 check(faces.flatMap(i=>[...nodes[i],1,1,1,2]))
 const holes=[],gable=[]
 KutyHomes.panoramaWall({index:806,i:2,base:0,top:3.5,distance:10.78,
  at:t=>t,face(){},point:(t,y)=>gable.push([t,y]),finishOpening(){},
  opening:(kind,t,r,y)=>holes.push([kind,t,y])})
 assert.equal(gable[1][0],.5)
 assert.ok(gable[1][1]>6.8)
 assert.deepEqual(holes.filter(h=>h[2]>3.5).map(h=>h[1]),[.5])
}
// 39177–80, Part 2 at 00:21. Steep lower slopes, clipped ends and short ridge.
{
 const corners=[[246.9,-115.7,0],[257.2,-116.2,0],[257.6,-108.1,0],[247.3,-107.6,0]]
 const data={forms:{386:[4,corners]},roofRGB:{},pitches:{386:[0,'gable',1]},localFloors:{},wings:{},observations:{}}
 KutyHomes.panorama(data)
 const [,nodes,faces]=data.wings[386]
 assert.deepEqual(nodes.slice(0,4),corners)
 assert.equal(data.pitches[386],undefined)
 assert.ok(gap(nodes[9],nodes[10])>4.8&&gap(nodes[9],nodes[10])<5.3)
 assert.ok(nodes[4][2]/gap(nodes[0],nodes[4])>(nodes[9][2]-nodes[4][2])/gap(nodes[4],nodes[9]))
 check(faces.flatMap(i=>[...nodes[i],1,1,1,2]))
 const panes=[]
 KutyHomes.panoramaWall({index:386,i:0,base:0,top:3.5,bottom:-1,distance:10.31,
  at:(t,z)=>[t,z],point(){},face(){},post(){},solid(){},finishOpening(){},
  opening:(kind,t,r,y)=>{if(kind==='window'&&y>3.5)panes.push(t)}})
 assert.equal(panes.length,2)
 assert.ok(panes[0]<.3&&panes[1]>.7)
}
{
 const data={houses:{623:[[],0]},forms:{623:[10,[]]},roofRGB:{},pitches:{},localFloors:{},wings:{},observations:{}}
 KutyHomes.panorama(data)
 const [n,pts,tris]=data.wings[623]
 assert.equal(n,10)
 check(tris.flatMap(i=>[...pts[i],1,1,1,2]))
 assert.ok(gap(pts[0],pts[9])+gap(pts[7],pts[8])>8.9)
 const access={doors:{623:6},offsets:{623:.5},mapped:{},footways:{623:0},pads:[[3,0,[]]]}
 KutyHomes.align(null,access)
 assert.equal(access.doors[623],7)
 assert.equal(access.offsets[623],.5)
 assert.ok(Math.abs(pts[7][1]-pts[8][1])<.2)
 assert.deepEqual(access.mapped[623],[[9,.48]])
 assert.ok(access.pads[0][2].length>0)
 assert.ok(gap(pts[7],pts[8])<2.5&&gap(pts[8],pts[9])<1.8)
 const trim=[]
 for(const i of [4,5,6,7,9]){
  const holes=[],steps=[],canopy=[]
  KutyHomes.panoramaWall({index:623,i,base:0,top:3.5,bottom:-1,distance:gap(pts[i],pts[(i+1)%n]),
   at:(t,d)=>[t,d],ground:()=>0,face(a,b,y,k){if(a[1]===.083)trim.push([y,k])},point(p,y){if(p[1]>1)canopy.push(y)},
   solid(a,b,r,y,k){if(y===-1)steps.push(k)},link(){},opening:(kind,t,r,y)=>holes.push([kind,t,r,y]),finishOpening(){}})
  if(i===4){
   assert.equal(holes.length,1)
   assert.ok(holes[0][0]==='window'&&holes[0][1]<.5)
   assert.equal(trim.length,5)
  }else if(i===5){
   assert.deepEqual(trim.slice(5),trim.slice(0,5))
   assert.deepEqual(holes.map(h=>h[0]),['window','window','window'])
   assert.ok(holes[0][3]>3.5&&holes[1][2]<holes[2][2])
  }else if(i===6){
   assert.deepEqual(holes.map(h=>h[0]),['window'])
   assert.ok(holes[0][2]*2>=1.4)
   assert.ok(Math.abs(pts[6][0]-pts[7][0])<.2)
  }else{
   assert.equal(holes.find(h=>h[0]==='door')[1],i===7?access.offsets[623]:access.mapped[623][0][1])
   assert.ok(new Set(steps).size>=3)
   if(i===9){
    assert.ok(canopy.length>=3)
    assert.deepEqual(holes.map(h=>h[0]),['window','door','window'])
    assert.deepEqual(holes[0].slice(2),holes[2].slice(2))
    assert.ok(holes[0][1]<holes[1][1]&&holes[1][1]<holes[2][1])
   }
   if(i===7)assert.deepEqual(holes.map(h=>h[0]),['door'])
  }
 }
}
// The striped house and long outbuilding share a continuous roadside fence.
{
 const street={gates:[[[108.851,-77.916],[111.318,-80.592]],[[222,-157.6],[218.2,-156.5]],
  [[268.427,-163.77],[272.001,-164.462]],[[299.972,-183.116],[303.545,-183.808]],
  [[260.849,-173.966],[264.423,-174.658]],[[272.087,-177.72],[275.661,-178.411]]],
  fronts:[[[260.849,-173.966],[254.684,-172.773]],[[265.59,-174.884],[270.589,-175.851]],
   [[272.087,-177.72],[268.284,-176.984]],[[275.661,-178.411],[281.826,-179.605]]],
  aprons:[[[275.84,-175.24]],[[262.97,-175.04]]]}
 const c={doors:{623:6},offsets:{},footways:{623:0},pads:[[2,0,[]]]}
 KutyHomes.align(street,c)
 const near=([[x,z]])=>x>=254.68&&x<281.82&&z< -170
 const gates=street.gates.filter(near),runs=[...gates,...street.fronts.filter(near)].sort((a,b)=>a[0][0]-b[0][0])
 assert.equal(gates.length,2)
 assert.equal(runs.length,4)
 assert.deepEqual(c.pads[0][2].slice(0,2),gates[1])
 assert.ok(!street.aprons.some(([[x]])=>x===275.84||x===262.97))
 assert.ok(street.aprons.some(p=>gap(p[0],gates[1][1])<1e-6&&gap(p[1],gates[0][0])<1e-6))
 let length=0
 for(const [i,[a,b]] of runs.entries()){
  if(i)assert.deepEqual(a,runs[i-1][1])
  length+=gap(a,b)
  const mesh=[]
  assert.ok(KutyHomes.filmFence(a,b,mesh,()=>0))
  check(mesh)
 }
 assert.ok(Math.abs(length-gap(runs[0][0],runs.at(-1)[1]))<1e-6)
}
{
 const data={houses:{639:[[],0]},forms:{639:[4,[]]},wings:{},pitches:{639:[0,'gable']},roofRGB:{},localFloors:{},observations:{}}
 KutyHomes.panorama(data)
 const [,pts,tris]=data.wings[639]
 assert.equal(data.pitches[639],undefined)
 check(tris.flatMap(i=>[...pts[i],1,1,1,2]))
 const depth=gap(pts[0],pts[3]),width=gap(pts[2],pts[3])
 assert.ok(Math.abs(depth-15.3)<.01)
 assert.ok(pts[4][2]*.62<2.4 && pts[8][2]*.62<3.1)
 let area=0
 for(let j=0;j<tris.length;j+=3){
  const [a,b,c]=tris.slice(j,j+3).map(i=>pts[i])
  const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  assert.ok(det>0)
  area+=det/2
 }
 assert.ok(Math.abs(area-depth*width)<1e-6)
 for(const i of [0,2]){
  const holes=[],rails=[]
  KutyHomes.panoramaWall({index:639,i,base:0,top:3.5,bottom:-1,distance:width,
   at:(t,d)=>[t,d],face(){},solid(){},link:(a,b)=>{if(Math.abs(b[2]-a[2]-.9)<1e-6)rails.push(a)},
   point(){},opening:(...args)=>holes.push(args),finishOpening(){}})
  assert.equal(rails.length,17)
  assert.ok(rails.every(([,d,y])=>y>3.5&&Math.abs(d-(i===2?-5.66:.04))<1e-6))
  if(i===2){
   const windows=holes.filter(([kind,,,y])=>kind==='window'&&y<3.5)
   assert.equal(windows.length,3)
   assert.ok(windows[0][2]<windows[1][2])
   for(const [,,r,y,k] of windows.slice(1))assert.ok(Math.abs(2*r-(k-y))<1e-6)
  }
 }
}
{
 const data={houses:{741:[[],0],961:[[],0]},forms:{741:[4,[]],961:[4,[]]},roofRGB:{},
  pitches:{741:[1,'gable'],961:[1,'gable']},wings:{},localFloors:{},observations:{}}
 KutyHomes.panorama(data)
 for(const id of [741,961]){
  const [,nodes,tris]=data.wings[id]
  assert.equal(data.pitches[id],undefined)
  check(tris.flatMap(i=>[...nodes[i],1,1,1,2]))
  let area=0
  for(let j=0;j<tris.length;j+=3){
   const [a,b,c]=tris.slice(j,j+3).map(i=>nodes[i])
   const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
   assert.ok(det>0)
   area+=det/2
  }
  assert.ok(Math.abs(area-gap(nodes[0],nodes[1])*gap(nodes[1],nodes[2]))<1e-6)
 }
 const garage=data.wings[741][1],house=data.wings[961][1]
 assert.equal(garage.length,4)
 assert.equal(garage[0][2],garage[3][2])
 assert.equal(garage[2][2],garage[1][2])
 assert.ok(Math.abs((garage[0][2]-garage[1][2])*.62-.44)<1e-6)
 assert.ok(house[4][2]>house[5][2]&&house[5][2]===house[7][2])
 assert.ok(house[0][1]<garage[0][1])
}
