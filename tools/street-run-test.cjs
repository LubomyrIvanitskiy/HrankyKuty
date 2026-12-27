const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/../docs/map/map.js','utf8')
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const {hypot,sin,cos,max,min,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const button={setAttribute(k,v){this[k]=v}},stick={firstElementChild:{style:{}}}
const ui=id=>id==='runStreet'?button:stick
const listeners={},window={addEventListener(k,f){listeners[k]=f}},document={addEventListener(){}}
let X=0,Y=0,Z=0,bearing=0,now=0,wall=false
const performance={now:()=>now},walkSurface=()=>0,solid=(x,z)=>wall&&z>=.2&&z<=.55
eval(part("const streetButton=ui('street')",'function solid(')+part('function stepOnFoot()', 'let flightTime=')+`
function tick(){now+=100;stepOnFoot()}
function key(e){${part("  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){held.add", "  if(['KeyW'")}}
strolling=true;stickForward=1
tick();assert.equal(Z,.29)
button.onclick();assert.equal(button['aria-pressed'],'true')
tick();assert.ok(abs(Z-.87)<1e-8)
button.onclick();assert.equal(button['aria-pressed'],'false')
key({code:'ShiftLeft'});assert.ok(running())
stickRight=1;X=Z=0;tick();assert.ok(abs(hypot(X,Z)-.58)<1e-8)
listeners.keyup({code:'ShiftLeft',key:'Shift'});assert.ok(!running())
X=Z=0;stickRight=0;wall=true;button.onclick();tick();assert.equal(Z,0)
listeners.blur();assert.ok(!running());assert.equal(button['aria-pressed'],'false')
strolling=false;button.onclick();assert.ok(!running())
`)
console.log('Walking, toggle, Shift, diagonal speed, obstacles, reset OK')
