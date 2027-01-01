import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/map/physics.js'
import {createBike,limbs,radius} from '../docs/map/bike.js'
const {abs,sin,cos,hypot}=Math
const make=(grade=0,more={})=>{const b=createBike({terrain:(x,z)=>grade*z,contact:()=>null,...more});assert(b.place(0,0,0));return b}
// taps: pushes on the pedal button in a second
const run=(b,s,input={},taps=0)=>{const news=[];for(let i=0;i<Math.round(s*60);i++){if(taps&&i%Math.round(60/taps)===0)b.tap();b.advance(1/60,typeof input==='function'?input(b.car):input);news.push(...b.car.news)}return news}
const gas={gas:true},upTo=kmh=>c=>c.speed*3.6<kmh?gas:{}
const dirt={soft:()=>.12,rough:()=>.45,grip:()=>.8}
test('held pedals cruise, hard work goes faster and takes the breath',()=>{
 const calm=make(),hard=make();run(calm,20,gas);run(hard,12,gas,5)
 assert(calm.car.speed*3.6>18&&calm.car.speed*3.6<26);assert(hard.car.speed>calm.car.speed+1);assert(hard.car.breath<.6&&calm.car.breath>.95)
})
// Rides up to speed and lets it run out.
const runOut=seed=>{const b=make(0,{seed:seed*7919});run(b,8,gas);const news=[];for(let i=0;i<60&&!b.car.fall&&b.car.mode!=='stand';i++)news.push(...run(b,1));return [b,news]}
test('too slow: a foot goes out, sometimes it holds and sometimes it does not; braked in time there is no trouble',()=>{
 let fell=0,held=0
 for(let seed=1;seed<41;seed++){const [b,news]=runOut(seed);assert(news.includes('dab'));b.car.fall||news.includes('fall')?fell++:held++}
 assert(fell>8&&held>8,fell+' '+held)
 const d=make();run(d,8,gas);assert(!run(d,2.2,{stop:true}).includes('fall'));assert.equal(d.car.mode,'stand');assert.equal(run(d,5).length,0)
})
test('after a fall a push on the pedals gets up again, and it rides on',()=>{
 let b=null;for(let seed=1;seed<40&&!b?.car.fall;seed++){b=make(0,{seed:seed*7919});run(b,8,gas);for(let i=0;i<600&&!b.car.fall&&b.car.mode!=='stand';i++)run(b,.1)}
 assert(b.car.fall);assert.equal(b.car.fall.kind,'side');assert(b.car.thrown)
 b.tap();assert(b.car.fall);run(b,1.3);b.tap();assert(!b.car.fall);assert.equal(b.car.twist,0);run(b,6,gas);assert(b.car.speed>3)
})
test('the front brake at speed throws over the bars, in short squeezes and from the hub it does not',()=>{
 const b=make();run(b,20,gas);const news=run(b,1.6,{hand:true});assert(news.includes('fall'));assert.equal(b.car.fall.why,'over');assert(b.car.thrown)
 const c=make();run(c,20,gas);let t=0;while(c.car.speed>1&&t++<40){run(c,.22,{hand:true});run(c,.2)}assert(!c.car.fall)
 const d=make();run(d,20,gas);assert(!run(d,4,{stop:true}).includes('fall'));assert(d.car.speed<=0)
})
test('leaning too far slides away, sooner on earth; slow turns are safe',()=>{
 const fell=(kmh,more)=>{const b=make(0,more);run(b,25,upTo(kmh));let t=0;while(t<2&&!b.car.fall){run(b,.05,{gas:true,right:true});t+=.05}return b.car.fall?t:Infinity}
 assert.equal(fell(9),Infinity);const road=fell(22),earth=fell(22,dirt);assert(road>.8&&road<2,road);assert(earth<road&&earth>.5,earth)
 const b=make();run(b,20,gas);for(let i=0;i<12;i++){run(b,.45,{gas:true,right:true});run(b,.5,gas)}assert(!b.car.fall);assert(b.car.a>1)
})
test('stamping uphill takes the chain off; without it no drive and no hub brake; it is put back standing',()=>{
 let off=0
 for(let seed=1;seed<9;seed++){const b=make(.16,{...dirt,seed});if(run(b,9,gas,5).includes('chain'))off++}
 assert(off>=4,off)
 const b=make(0);run(b,10,gas);b.car.chain=false;const v=b.car.speed;run(b,1.5,{stop:true});assert(b.car.speed>v*.8)
 for(let i=0;i<9;i++){run(b,.25,{hand:true});run(b,.15)}assert(!b.car.fall);run(b,1,{hand:true});assert.equal(b.car.mode,'stand')
 run(b,1,gas);assert.equal(b.car.speed,0);for(let i=0;i<5;i++)b.tap();assert(b.car.chain);run(b,4,gas);assert(b.car.speed>2)
 for(let seed=1;seed<9;seed++)assert(!run(make(.05,{...dirt,seed}),30,gas).includes('chain'))
})
test('too steep to ride is walked, and over the top it is ridden again',()=>{
 const b=createBike({terrain:(x,z)=>.25*Math.min(z,15),contact:()=>null});b.place(0,0,0)
 run(b,5,gas);assert.equal(b.car.mode,'walk');assert(!run(b,25,gas).includes('fall'));assert.equal(b.car.mode,'ride');assert(b.car.speed>4)
})
test('downhill it flies by itself; without hands only at speed',()=>{
 const b=make(-.1);run(b,3,gas);const crank=b.car.crank;run(b,15);assert(b.car.speed*3.6>38);assert.equal(b.car.crank,crank)
 const c=make();run(c,15,gas);c.letGo();assert(!c.car.hands);assert(!run(c,8,gas).includes('fall'));assert(run(c,40).some(w=>w==='fall'||w==='dab'))
})
test('holes of an earth road shake, asphalt does not',()=>{
 const jolts=more=>{const b=make(-.05,more);b.place(1.1,0,0);let n=0,k=0;run(b,3,gas);for(let i=0;i<900;i++){b.advance(1/60,{});if(b.car.jolt>.4)n++;k=Math.max(k,abs(b.car.shake))}return [n,k]}
 const [n,k]=jolts(dirt);assert(n>3&&n<60,n);assert(k>.01&&k<.12,k);assert.equal(jolts({})[0],0)
})
test('walls and water stop it, fast into a wall is a fall, and it can be turned round',()=>{
 const wall={contact:(x,z)=>z>40?[0,-1]:null},b=make(0,wall);run(b,30,upTo(9));assert(!b.car.fall||b.car.fall.why==='slow')
 const c=make(0,wall);assert(run(c,20,gas).includes('fall'))
 const d=make(0,{contact:(x,z)=>z>6?[0,-1]:null});run(d,6,upTo(8));run(d,1.7,{gas:true,right:true});run(d,2,gas);assert(hypot(d.car.x,d.car.z-5)>1)
 assert(!createBike({terrain:()=>0,contact:()=>[1,0]}).place(0,0,0));assert(abs(b.car.spin*radius-b.car.travel)<.6)
})
test('a sharp crest throws it up and it lands',()=>{
 const b=createBike({terrain:(x,z)=>z<60?.0:z<66?.22*(z-60):Math.max(0,1.32-.5*(z-66)),contact:()=>null});b.place(0,0,0);let air=0
 run(b,14,c=>{air=Math.max(air,c.air);return gas},5);assert(air>.14,air);assert(b.car.h>-.01)
})
test('axes stay unit, the same ride at 20 and 120 frames a second, feet on the pedals',()=>{
 const a=make(),b=make();for(let i=0;i<200;i++)a.advance(.05,gas);for(let i=0;i<1200;i++)b.advance(1/120,gas);assert(abs(a.car.z-b.car.z)<.5)
 run(b,.6,{gas:true,right:true});for(const v of [b.car.R,b.car.U,b.car.F])assert(abs(hypot(...v)-1)<1e-9)
 assert(b.car.U[0]*cos(b.car.a)-b.car.U[2]*sin(b.car.a)>0)
 const {pedal}=limbs(b.car);for(const k of [-1,1]){const [x,y,z]=pedal(k);assert(x*k>0&&abs(hypot(y-.355,z+.096)-.181)<1e-9)}
})
test('shallow water splashes and holds back, deep water is a dive and then the bank',()=>{
 const ford=make(0,{water:(x,z)=>z>25&&z<29?[.15,.15]:null}),land=make();let drops=0
 const news=run(ford,14,c=>{drops=Math.max(drops,c.drops.length);return gas});run(land,14,gas)
 assert(news.includes('splash'));assert(drops>60&&drops<=330,drops);assert(ford.car.z>29&&ford.car.z<land.car.z-1);assert(!news.includes('fall'));assert.equal(ford.car.drops.length,0)
 const lake={water:(x,z)=>z>40?[-.1,1.2]:null,terrain:(x,z)=>z>40?-1.3:0},b=make(0,lake),said=run(b,12.4,c=>c.fall?{}:gas)
 assert(said.includes('plunge'));assert.equal(b.car.fall.why,'water');run(b,1.2);b.tap();assert(!b.car.fall&&b.car.z<40&&b.car.z>30,b.car.z)
 const c=make(0,lake);run(c,60,upTo(6));assert(!c.car.fall||c.car.fall.why==='slow')
})
