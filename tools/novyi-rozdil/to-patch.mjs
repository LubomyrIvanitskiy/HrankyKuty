// Writes a section of code as a JSON patch: what it draws through props.js, surface.js and block.js keeps its words, the rest becomes shapes.
// node tools/novyi-rozdil/to-patch.mjs s27 OUTPUT.json      (NODE_USE_ENV_PROXY=1 behind a proxy)
import {registerHooks} from 'node:module'
import {writeFileSync} from 'node:fs'
const [id,out]=process.argv.slice(2),base=new URL('../../docs/map/novyi-rozdil/',import.meta.url).href
if(!/^s\d\d$/.test(id||'')||!out)throw Error('Usage: to-patch.mjs s27 OUTPUT.json')
// The helpers that a section imports are replaced by ones that write down how they were called.
globalThis.heard=null
registerHooks({
 resolve:(s,c,next)=>/\/sections\//.test(c.parentURL||'')&&/^\.\.\/(props|surface|block)\.js/.test(s)?{url:'heard:'+/(props|surface|block)/.exec(s)[1],shortCircuit:true}:next(s,c),
 load:(url,c,next)=>{
  if(!url.startsWith('heard:'))return next(url,c)
  const f=url.slice(6),words={props:['tree','birch','willow','shrub','grassTuft','verge','spruce','thuja','hedge','fence','pole','wires','bins','kiosk','sign','box'],surface:['band','kerb','puddle','blot'],block:['block']}[f]
  return {format:'module',shortCircuit:true,source:`import * as R from ${JSON.stringify(base+f+'.js?v=sv26')}\nexport * from ${JSON.stringify(base+f+'.js?v=sv26')}\n`+words.map(w=>`export const ${w}=(...a)=>globalThis.heard?globalThis.heard(${JSON.stringify(w)},a,R.${w}):R.${w}(...a)`).join('\n')}
 }
})
const {default:s}=await import(base+'sections/'+id+'.js?v=sv26'),{grid,download}=await import(base+'data.js?v=sv26'),{makeStreets}=await import(base+'streets.js?v=sv26'),{readPatch}=await import(base+'patch.js?v=sv26')
const hex=c=>'#'+(c>>>0&0xffffff).toString(16).padStart(6,'0'),r=(v,k=100)=>Math.round(v*k)/k,pt=p=>p.map(v=>r(v)),inks=['color','bark','twigs','postColor','roof','wall','sign','glass','base','trim','band','roofColor','door','awning']
const clean=(o,but=[])=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>v!==undefined&&v!==null&&!but.includes(k)).map(([k,v])=>[k,inks.includes(k)&&typeof v==='number'?hex(v):['balcony','frames'].includes(k)?[v].flat().map(hex):typeof v==='number'?r(v):Array.isArray(v)&&typeof v[0]==='number'?pt(v):v]))
const say={
 tree:([,p,o])=>({kind:'tree',at:pt(p),...clean(o,['mistletoe'])}),birch:([,p,h,r,bark])=>({kind:'birch',at:pt(p),...clean({h,r,bark})}),
 ...Object.fromEntries(['willow','shrub','spruce','thuja'].map(k=>[k,([,p,h,r,color])=>({kind:k,at:pt(p),...clean({h,r,color})})])),
 grassTuft:([,p,h,r,color])=>({kind:'grass',at:pt(p),...clean({h,r,color})}),
 ...Object.fromEntries(['hedge','verge','fence','wires'].map(k=>[k,([,l,o])=>({kind:k,line:l.map(pt),...clean(o,['step'])})])),
 pole:([,p,o])=>({kind:'pole',at:pt(p),...clean(o)}),bins:([,p,d,o])=>({kind:'bins',at:pt(p),along:pt(d),...clean(o)}),
 kiosk:([,p,d,o])=>({kind:'kiosk',at:pt(p),face:pt(d),...clean(o)}),sign:([,p,d,o])=>({kind:'sign',at:pt(p),face:pt(d),...clean(o)}),
 kerb:([,l,side,o])=>({kind:'kerb',line:l.map(pt),side:r(side),...clean({color:o?.color})})
}
const street={id,route:s.route?.length>1?s.route.map(pt):undefined,pave:s.pave!==false,winter:true,clear:45,hide:(s.hide||[]).map(pt),buildings:[],things:[]}
let count={words:0,shapes:0}
// Runs a drawing on level ground twice, far and near, and gives the calls and the loose triangles.
function listen(draw){
 const calls=[],loose=[[],[]],seen=new Set()
 for(const near of [0,1]){
  const tri=(a,b,c,ink=0x888888,tag,k=1)=>loose[near].push([[a,b,c],ink,tag]),quad=(a,b,c,d,ink=0x888888,tag)=>loose[near].push([[a,b,c,d],ink,tag]),t={ground:()=>0,tri,quad,fill:()=>{},detail:!!near}
  globalThis.heard=(w,a,real)=>{
   // A helper on ground of its own (a plinth, a box on a roof) is a shape, not a word: a patch knows only the land.
   if(say[w]&&a[0].ground===t.ground||w==='block'){const o=w==='block'?a[0]:say[w](a),key=w+JSON.stringify(o);if(!seen.has(key)){seen.add(key);calls.push([w,o])}return 12}
   const was=globalThis.heard;globalThis.heard=null;try{return real(...a)}finally{globalThis.heard=was}
  }
  draw(t);globalThis.heard=null
 }
 return {calls,loose}
}
function shape(list){
 const points=[],index=new Map(),faces=list.map(([p,ink])=>[...p.map(v=>{const q=pt(v),k=q.join();if(!index.has(k)){index.set(k,points.length);points.push(q)}return index.get(k)}),hex(ink)])
 return {points,faces}
}
const loosen=(at,loose,drape)=>{loose.forEach((all,near)=>{for(const [surface,l] of Map.groupBy(all,q=>({.51:'asphalt',1.5:'water',2:'roof',2.2:'grass'})[q[2]]))for(let i=0;i<l.length;i+=6000){street.things.push({kind:'mesh',at:pt(at),...near?{near:true}:{},...drape?{drape:true}:{},...surface?{surface}:{},...shape(l.slice(i,i+6000))});count.shapes++}})}
const {claim}=makeStreets([s]),all=[...(s.buildings||[]).map(b=>b.at),...s.route||[]],cells=grid([0,1].map(k=>Math.min(...all.map(p=>p[k]))-20).concat([0,1].map(k=>Math.max(...all.map(p=>p[k]))+20)))
const outlines=new Map()
for(const c of cells){const rows=await download(c);claim(rows,c.box);for(const q of rows)if(q[0]==='b'&&q[5])outlines.set(+q[5].split(':b')[1],q[4])}
for(const [i,b] of (s.buildings||[]).entries()){
 const p=outlines.get(i);if(!p)continue
 const one={at:pt(b.at),...b.outline?{outline:b.outline.map(pt)}:{}}
 if(!b.draw){street.buildings.push({...one,...clean(b,['at','outline','draw'])});count.words++;continue}
 const {calls,loose}=listen(t=>b.draw(p,t)),[own,...more]=calls.filter(c=>c[0]==='block')
 Object.assign(one,clean(own?.[1]||{},['at','outline']));if(own&&one.roof==='hip')one.roof='flat'
 if(loose[0].length)Object.assign(one,shape(loose[0]))
 street.buildings.push(one);count.words+=own?1:0;street.things.push(...calls.filter(c=>c[0]!=='block').map(c=>c[1]))
 if(more.length)console.log(id+' house '+i+': '+more.length+' more blocks are left out')
 loosen(p[0],[[],loose[1]])
}
for(const o of s.props||[]){const {calls,loose}=listen(t=>o.draw({...t,at:o.at}));for(const [,c] of calls){street.things.push(c);count.words++}loosen(o.at,loose,true)}
for(const [x,z,h=10,r=2.4] of s.trees||[])street.things.push({kind:'tree',at:pt([x,z]),h,r})
const patch={format:'hranky.patch',version:1,zone:'rozdil',name:id,streets:[JSON.parse(JSON.stringify(street))]}
writeFileSync(out,JSON.stringify(patch))
try{readPatch(patch)}catch(e){console.error(e.message);process.exit(1)}
console.log(out,Math.round(JSON.stringify(patch).length/1000)+' K: '+street.buildings.length+' houses, '+street.things.length+' things, '+count.shapes+' of them loose shapes')
