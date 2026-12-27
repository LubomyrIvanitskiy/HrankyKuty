const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const {hypot,sin,cos,max,min,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const calmMotion={matches:false}
const button={setPointerCapture(id){this.pointer=id},setAttribute(k,v){this[k]=v}},stick={firstElementChild:{style:{}}}
const ui=id=>id==='runStreet'?button:stick
const listeners={},window={addEventListener(k,f){listeners[k]=f}},document={addEventListener(){}}
let X=0,Y=0,Z=0,bearing=0,now=0,wall=false
const performance={now:()=>now},walkSurface=()=>0,solid=(x,z)=>wall&&z>=.2&&z<=.55
eval(part("const streetButton=ui('street')",'function solid(')+part('function stepOnFoot()', 'let flightTime=')+`
function tick(){now+=1000/60;stepOnFoot()}
function frames(n){while(n--)tick()}
const touch={button:0,pointerId:2,isPrimary:false,preventDefault(){}}
strolling=true;stickId=1;stickForward=1;Y=1.68
frames(60);assert.ok(abs(Z-2.9)<1e-8)
button.onpointerdown(touch);assert.equal(button.pointer,2)
assert.equal(button['aria-pressed'],'true')
frames(10);assert.equal(boost,1)
const start=Z,heights=[]
for(let i=0;i<60;i++){tick();heights.push(Y)}
assert.ok(abs(Z-start-8.7)<1e-8)
const bounce=max(...heights)-min(...heights)
assert.ok(bounce>.07&&bounce<.15)
button.onpointerup({pointerId:1});assert.ok(running())
button.onpointerup(touch);assert.equal(button['aria-pressed'],'false')
const released=Z;tick();assert.ok(abs(Z-released-2.9/60)<1e-8)
assert.equal(stickId,1)
held.add('ShiftLeft');button.onpointerdown(touch);button.onpointercancel(touch)
assert.ok(running());listeners.keyup({code:'ShiftLeft'});assert.ok(!running())
button.onpointerdown(touch);stickRight=1;frames(10)
X=Z=0;frames(60);assert.ok(abs(hypot(X,Z)-8.7)<1e-8)
X=Z=0;stickRight=0;wall=true;now+=100;stepOnFoot();assert.ok(Z<.2)
button.onlostpointercapture(touch);assert.ok(!running())
wall=false;button.onpointerdown(touch);calmMotion.matches=true;frames(45)
assert.equal(Y,1.68)
listeners.blur();assert.ok(!running());assert.equal(button['aria-pressed'],'false')
strolling=false;button.onpointerdown(touch);assert.ok(!running())
`)
console.log('Two-finger sprint, acceleration, immediate release, cancellation, obstacles and camera bob OK')
