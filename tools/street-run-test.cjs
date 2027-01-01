const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const {hypot,sin,cos,max,min,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const calmMotion={matches:false},view={addEventListener(){}},classes=new Set()
const stick={firstElementChild:{style:{}},setPointerCapture(){},getBoundingClientRect:()=>({x:0,y:0,width:104,height:104}),
 classList:{remove:k=>classes.delete(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)}}
const ui=()=>stick
const listeners={},window={addEventListener(k,f){listeners[k]=f}},document={addEventListener(){}}
let X=0,Y=0,Z=0,bearing=0,now=0,wall=false
const performance={now:()=>now},frameTime=()=>now,walkSurface=()=>0,solid=(x,z)=>wall&&z>=.2&&z<=.55
eval(part("const streetButton=ui('street')",'function solid(')+part('function moveStick(e)',"for(const type of ['pointerdown'")+part('function stepOnFoot()','// A walk plays itself')+`
function tick(){now+=1000/60;stepOnFoot()}
function frames(n){while(n--)tick()}
const at=(right,up)=>({pointerId:1,clientX:52+right,clientY:52-up,preventDefault(){}})
const speed=(right,up)=>{stickPad.onpointermove(at(right,up));frames(20);X=Z=0;frames(60);return hypot(X,Z)}
strolling=true;Y=1.68
stickPad.onpointerdown(at(0,30))
assert.ok(abs(speed(0,30)-2.9)<1e-8);assert.equal(boost,0);assert.ok(!classes.has('running'))
assert.ok(speed(0,15)<1.5)
const jog=speed(0,58);assert.ok(jog>5&&jog<6.5)
assert.ok(abs(speed(0,80)-8.7)<1e-8);assert.ok(classes.has('running'))
assert.ok(abs(speed(0,300)-8.7)<1e-8)
const heights=[];for(let i=0;i<60;i++){tick();heights.push(Y)}
const bounce=max(...heights)-min(...heights);assert.ok(bounce>.07&&bounce<.15)
assert.ok(abs(speed(200,200)-8.7)<1e-8)
// Easing back slows down in the next frame. Another finger does not move the stick.
stickPad.onpointermove(at(0,30));X=Z=0;tick();assert.ok(abs(Z-2.9/60)<1e-8)
stickPad.onpointermove({...at(0,80),pointerId:2});tick();assert.equal(boost,0)
held.add('ShiftLeft');X=Z=0;frames(20);assert.equal(boost,1);listeners.keyup({code:'ShiftLeft'});tick();assert.equal(boost,0)
stickPad.onpointermove(at(0,80));X=Z=0;wall=true;now+=100;stepOnFoot();assert.ok(Z<.2)
wall=false;calmMotion.matches=true;frames(45);assert.equal(Y,1.68)
stickPad.onpointerup();const x=X,z=Z;frames(5);assert.deepEqual([X,Z],[x,z]);assert.ok(!classes.has('running'))
`)
console.log('Stick pull sets the pace, easing back, second finger, Shift, obstacles and camera bob OK')
