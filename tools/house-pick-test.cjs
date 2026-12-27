// Run the actual canvas handlers, ray intersection, floating button and editor dispatch.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||__dirname+'/../docs/map/map.js','utf8')
const part=(a,b)=>{
 const start=src.indexOf(a),end=src.indexOf(b,start)
 assert.ok(start>=0&&end>start,a)
 return src.slice(start,end)
}
const {abs,hypot,min,max,sin,cos}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const view={getBoundingClientRect:()=>({width:400,height:800,left:0,top:0}),setPointerCapture(){}}
const innerWidth=400,innerHeight=800,window={PlanBridge:{},HouseModel:{}},document={}
const labels={},ui=id=>labels[id]??={hidden:true,offsetWidth:180,style:{},setAttribute(){},querySelector(){return this}}
const help={},Huts={dialog:{}},panel={hidden:true},card={},overlay={value:100},fingers=new Map()
let browse=true,walk=null,strolling=false,expanded=false,waiting=false,paused=false,hit=false,comparing=false
let eraTime=0,cardTap=null,selectedSite=null,opened=null,moved=0
const slot=()=>eraTime/100,dateNames=['Сьогодні','1787'],sceneYear=i=>i?1787:0,today=0
const hx=100,hz=200,X=hx,Y=24,Z=hz-20
const r=Math.SQRT1_2,cardLens={F:[0,-r,r],B:[0,r,r],R:[1,0,0],lx:2,ly:1,shift:0}
function roof(index){
 return {index,cx:0,cz:0,r:7,mesh:new Float32Array([-5,4,-4,5,4,-4,0,4,5])}
}
const shells=[roof(0)],epochs=new Map([[1787,{details:[roof(0)]}]])
const focal=()=>300,navRange=25,tilt=.8,bearing=0,navTip=false,moveAnchor=()=>moved++
const openEditor=(id,year)=>opened=[id,year]
const clear=eval('(()=>{'+part(src.includes('function houseYear()')?'function houseYear()':'function houseHit(','function clearCardURLs')+
 part('function activeBrowse()', '// Trackpads that expose')+
 part("const houseButton=ui('editHouse')",'function houseOutline(')+';return clearHouseSelection})()')
function event(x=200,y=400,pointerType='mouse',pointerId=1){
 return {clientX:x,clientY:y,currentTarget:view,button:0,pointerId,pointerType,preventDefault(){}}
}
function tap(e=event(),end=e){
 clear();opened=null
 view.onpointerdown(e)
 if(e!==end)view.onpointermove(end)
 view.onpointerup(end)
}
const pen=ui('editHouse')
tap()
assert.equal(pen.hidden,false,'overhead roof')
assert.equal(selectedSite.id,0)
paused=true
tap()
assert.equal(pen.hidden,false,'paused overhead roof')
pen.onclick()
assert.deepEqual(opened,[0,0])
paused=false
eraTime=100
tap(event(200,400,'touch'),event(208,399,'touch'))
assert.equal(moved,0)
pen.onclick()
assert.deepEqual(opened,[0,1787])
overlay.value=0
tap();pen.onclick()
assert.deepEqual(opened,[0,0])
tap(event(),event(218,400))
assert.ok(moved>0&&pen.hidden)
tap(event(7,7))
assert.equal(pen.hidden,true)
view.onpointerdown(event())
view.onpointercancel(event())
view.onpointerup(event())
assert.equal(pen.hidden,true)
view.onpointerdown(event())
view.onpointerdown(event(220,420,'touch',2))
view.onpointerup(event(220,420,'touch',2))
view.onpointerup(event())
assert.equal(pen.hidden,true)
for(walk of [{car:true},{car:true,wagon:true},{free:true}]){
 tap();assert.equal(pen.hidden,true)
}
walk=null;strolling=true
tap();assert.equal(pen.hidden,true)
console.log('Overhead mouse, pause, touch, present mix, vintage, drag, cancel and mode isolation OK')
