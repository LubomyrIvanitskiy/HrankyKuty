// Writes a section of code as a JSON patch: what it draws through props.js, surface.js and block.js keeps its words, the rest becomes shapes.
// Then it draws both on the land and looks for every triangle of the code in the drawing of the data: nothing may be lost or move.
// node tools/novyi-rozdil/to-patch.mjs s27 OUTPUT.json [cached-city.json]      (NODE_USE_ENV_PROXY=1 behind a proxy; the cache is the one of check.mjs)
import {registerHooks} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const [id,out,cache]=process.argv.slice(2),base=new URL('../../docs/map/novyi-rozdil/',import.meta.url).href
if(!/^s\d\d$/.test(id||'')||!out)throw Error('Usage: to-patch.mjs s27 OUTPUT.json [cached-city.json]')
// node:module calls back before the lines are known, so they live outside.
globalThis.ways=new Map()
// The helpers that a section imports are replaced by ones that write down how they were called.
globalThis.heard=(w,a,real)=>{const f=real(...a);if(w==='way')ways.set(f,a[0]);return f}
registerHooks({
 resolve:(s,c,next)=>/\/sections\//.test(c.parentURL||'')&&/^\.\.\/(props|surface|strips|plants|block)\.js/.test(s)?{url:'heard:'+/(props|surface|strips|plants|block)/.exec(s)[1],shortCircuit:true}:next(s,c),
 load:(url,c,next)=>{
  if(!url.startsWith('heard:'))return next(url,c)
  const f=url.slice(6),words={props:['own','tree','birch','willow','shrub','grassTuft','verge','spruce','thuja','hedge','fence','pole','wires','bins','kiosk','sign'],surface:['band','kerb','puddle','blot','turf','aged','brushwood','courses'],strips:['way','lay','blot'],plants:['sapling','sheaf','reedBed','slim','fan','straw'],block:['block']}[f]
  return {format:'module',shortCircuit:true,source:`import * as R from ${JSON.stringify(base+f+'.js?v=sv28')}\nexport * from ${JSON.stringify(base+f+'.js?v=sv28')}\n`+words.map(w=>`export const ${w}=(...a)=>globalThis.heard?globalThis.heard(${JSON.stringify(f==='strips'&&w==='blot'?'stain':w)},a,R.${w}):R.${w}(...a)`).join('\n')}
 }
})
const {default:s}=await import(base+'sections/'+id+'.js?v=sv28'),{grid,download}=await import(base+'data.js?v=sv28'),{makeStreets}=await import(base+'streets.js?v=sv28'),{readPatch,sectionOf}=await import(base+'patch.js?v=sv28'),{fill}=await import(base+'mesh.js?v=sv28'),{rnd}=await import(base+'strips.js?v=sv28')
globalThis.heard=null
const {min,max,abs,round,hypot,ceil}=Math,hex=c=>'#'+(c>>>0&0xffffff).toString(16).padStart(6,'0'),r=(v,k=1e4)=>round(v*k)/k,pt=p=>p.map(v=>r(v)),mm=p=>p.map(v=>r(v,1e3))
const inks=['color','bark','twigs','postColor','roof','wall','sign','glass','base','trim','band','roofColor','door','awning'],names={.51:'asphalt',1.5:'water',2:'roof',2.2:'grass',2.25:'soil'}
const clean=(o,but=[])=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>v!==undefined&&v!==null&&!but.includes(k)).map(([k,v])=>[k,inks.includes(k)&&typeof v==='number'?hex(v):['balcony','frames'].includes(k)?[v].flat().map(hex):typeof v==='number'?r(v):Array.isArray(v)&&typeof v[0]==='number'?pt(v):v]))
const whole=(o,but)=>{const q=clean(o,but);for(const k in q)if(typeof o[k]==='number'&&!inks.includes(k))q[k]=o[k];return q}
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
// Each word of the code in the words of a patch. null: the patch has no word for it, so it becomes a shape.
// The numbers of a word stay whole: the twigs and the edges of a puddle are strewn by them, and a rounded one would strew them otherwise.
const say={
 tree:([,p,o])=>({kind:'tree',at:[...p],...whole(o)}),birch:([,p,h,r,bark])=>({kind:'birch',at:[...p],...whole({h,r,bark})}),
 ...Object.fromEntries(['willow','shrub','thuja'].map(k=>[k,([,p,h,r,color])=>({kind:k,at:[...p],...whole({h,r,color})})])),
 spruce:([,p,h,r,color,lift])=>({kind:'spruce',at:[...p],...whole({h,r,color,lift})}),
 grassTuft:([,p,h,r,color,n])=>({kind:'grass',at:[...p],...whole({h,r,color,n})}),
 ...Object.fromEntries(['hedge','verge','fence','wires'].map(k=>[k,([,l,o])=>({kind:k,line:l.map(q=>[...q]),...whole(o),...typeof o?.base==='number'?{base:o.base}:{}})])),
 pole:([,p,o])=>({kind:'pole',at:[...p],...whole(o)}),bins:([,p,d,o])=>({kind:'bins',at:[...p],along:[...d],...whole(o)}),
 kiosk:([,p,d,o])=>({kind:'kiosk',at:[...p],face:pt(d),...whole(o)}),sign:([,p,d,o])=>({kind:'sign',at:[...p],face:pt(d),...whole(o)}),
 kerb:([,l,side,o])=>({kind:'kerb',line:l.map(q=>[...q]),side:r(side),...whole({color:o?.color,h:o?.h}),...o?.gaps?.length?{gaps:o.gaps.map(pt)}:{}}),
 band:([,line,from,to,h,color,tag=1,step])=>[from,to,h].every(v=>typeof v==='number')&&step===undefined&&(tag===1||names[tag])?{kind:'path',line:line.map(q=>[...q]),from:r(from),to:r(to),...h===.15?{}:{lift:r(h-.15)},color:hex(color),...names[tag]?{surface:names[tag]}:{}}:null,
 puddle:([,p,d,len=1.1,wide=.5,h])=>({kind:'puddle',at:[...p],along:[...d],len:r(len),wide:r(wide),...h===undefined?{}:{h:r(h)}}),
 blot:([,p,d,len,wide,h,color,tag=1,corners])=>tag===1||names[tag]?{kind:'patch',at:[...p],along:[...d],len:r(len),wide:r(wide),h:r(h),color:hex(color),...names[tag]?{surface:names[tag]}:{},...corners?{corners}:{}}:null,
 aged:([,line,half,h,color])=>({kind:'wear',line:line.map(q=>[...q]),...whole({half,h,color})}),
 brushwood:([,tufts,o])=>({kind:'scrub',at:tufts[0].slice(0,2),tufts:tufts.map(q=>[...q]),...whole(o)}),
 sapling:([,p,h,r,o])=>({kind:'sapling',at:[...p],...whole({h,r,...o})}),slim:([,p,{h,r,form,bark,twigs}])=>({kind:'slim',at:[...p],...whole({h,r,form,bark,twigs})}),
 sheaf:([,p,h,r,color])=>({kind:'sheaf',at:[...p],...whole({h,r,color})}),fan:([,p,h,r,color])=>({kind:'fan',at:[...p],...whole({h,r,color})}),
 reedBed:([,f,a,b,l,r2,n,seed])=>{const way=railway(f,a,b,l,r2);return way.right?null:{kind:'reeds',...way,span:[a,b],side:[l,r2],n,seed}},
 straw:([,f,a,b,l,r2,n,{h,pal,gaps,near}={}])=>{
  const way=railway(f,a,b,l,r2);if(way.right)return null
  const runs=[];if(gaps){let on=false,k=0;for(let i=0;i<n;i++){const q=rnd(i,a+l),s=a+(b-a)*rnd(i*1.3,r2+a),d=l+(r2-l)*q**(1+(near??1)*.5),is=!!gaps(...f(s,d),s,d,i);if(is!==on){runs.push(k);k=0;on=is}k++}if(on)runs.push(k)}
  return {kind:'straw',...way,span:[a,b],side:[l,r2],n,...whole({h,near}),...pal?{inks:pal.map(hex)}:{},...runs.length?{skip:runs.map(v=>v.toString(36)).join(' ')}:{}}
 },
 stain:([,p,d,len,wide,h,color,tag=1])=>({kind:'stain',at:[...p],along:[...d],len,wide,h,color:hex(color),...tag===1?{}:{surface:names[tag]||tag}}),
 lay:([,f,a,b,l,r2,h,color,{n,step,tag=2.25,rag,alt,mix,vary}={}])=>({kind:'strip',...railway(f,a,b,l,r2,step),span:[a,b],side:[l,r2],h,color:hex(color),...n===undefined?{}:{n},...step===undefined?{}:{step},...tag===2.25?{}:{surface:names[tag]||tag},...rag?{rag}:{},...alt==null?{}:{alt:hex(alt)},...mix===undefined?{}:{mix},...vary===undefined?{}:{vary}}),
 turf:([,[x0,z0,x1,z1],color,fine=()=>false,h])=>{
  const ink=[],mark=(x,z)=>{const c=color(x,z);if(!c)return '.';if(!ink.includes(c))ink.push(c);return letters[ink.indexOf(c)]??'?'},rows=[]
  for(let x=x0;x<x1;x+=3){let row='';for(let z=z0;z<z1;z+=3){if(!fine(x+1.5,z+1.5)){row+=mark(x+1.5,z+1.5);continue}const q=[0,1.5].flatMap(a=>[0,1.5].map(b=>mark(x+a+.75,z+b+.75)));row+=q.every(c=>c==='.')?'.':'+'+q.join('')}rows.push(row.replace(/\.+$/,m=>/\+.{0,3}$/.test(row.slice(0,-m.length))?m:''))}
  return ink.length>52?null:{kind:'lawn',at:[x0,z0],inks:ink.map(hex),rows,...h===undefined?{}:{h:r(h)}}
 }
}
// The line of a strip: one of those that the section itself walks along, maybe from another start or to the other side. Else its two edges.
function railway(f,a,b,l,r2,step=2.5){
 const near=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])<1e-6,tries=[a,(a+b)/2,b].flatMap(s=>[l,r2,0].map(o=>[s,o]))
 for(const [g,line] of ways){
  let shift=0,left=0;const [x,z]=f(a,0);let best=1e-6
  for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],L=hypot(q[0]-p[0],q[1]-p[1]),k=((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/L,d=hypot(x-p[0]-k*(q[0]-p[0])/L,z-p[1]-k*(q[1]-p[1])/L);if(d<best&&(k>-1e-6||i===1)&&(k<L+1e-6||i===line.length-1)){best=d;shift=left+k-a;break}left+=L}
  if(best===1e-6)continue
  if(abs(shift)<1e-6)shift=0
  for(const m of [1,-1])if(tries.every(([s,o])=>near(f(s,o),g(s+shift,o*m))))return {line,...shift?{shift}:{},...m<0?{mirror:true}:{}}
 }
 const m=max(1,ceil((b-a)/step)),edge=o=>Array.from({length:m+1},(_,i)=>mm(f(a+(b-a)*i/m,o)))
 return {line:edge(l),right:edge(r2)}
}
const street={id,route:s.route?.length>1?s.route.map(pt):undefined,pave:s.pave!==false,winter:true,clear:45,hide:(s.hide||[]).map(pt),buildings:[],things:[]}
const count={words:0,shapes:0,faces:0}
// The land. LAND=heights.json is the real one of the town: {x,z,step,cols,rows,d:"differences in mm"}. A wall may stand on the lower of two places, and
// only the real land says which. Without it a made-up rough land serves.
const made=process.env.LAND?JSON.parse(readFileSync(process.env.LAND)):null
let heights=null;if(made){let p=0;heights=Float64Array.from(made.d.split(','),v=>(p+=+v)/1000)}
function land(x,z){
 if(!made)return 240+4*Math.sin(x/37)+3*Math.cos(z/29)+.6*Math.sin((x+z)/7)
 const u=max(0,min(made.cols-1.001,(x-made.x)/made.step)),v=max(0,min(made.rows-1.001,(z-made.z)/made.step)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,h=(i,j)=>heights[j*made.cols+i]
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
}
// Three grounds: the land, and the land tipped a hair to the east and to the north. How a point goes up with them tells the place whose ground it takes.
const TIP=1e-4,grounds=[land,(x,z)=>land(x,z)+x*TIP,(x,z)=>land(x,z)+z*TIP],none=()=>{}
// The place whose ground a height is that is reckoned from the grounds of several.
const placeOf=f=>{const [y,a,b]=grounds.map(f);return {at:[(a-y)/TIP,(b-y)/TIP],y}}
// What one drawing says: words, loose triangles, and things of the world (see own() in props.js) that are each a heap of the same.
function listen(draw,p){
 const heap=()=>({calls:[],loose:[[],[]],seen:new Map(),runs:null}),root=heap(),things=new Map();let level
 for(const near of [0,1]){
  const all=[root,...things.values()];for(const q of all)q.runs=[[],[],[]]
  for(const [g,ground] of grounds.entries()){
   let sink=root
   const tri=(a,b,c,ink=0x888888,tag=1,k=1)=>sink.runs[g].push([[a,b,c],ink,tag,k]),quad=(a,b,c,d,ink=0x888888,tag=1,k=1)=>sink.runs[g].push([[a,b,c,d],ink,tag,k])
   const t={ground,tri,quad,fill:p?(q,f)=>fill(q,f):none,detail:!!near}
   globalThis.heard=(w,a,real)=>{
    if(w==='way'){const f=real(...a);ways.set(f,a[0]);return f}
    if(w==='own'){
     const [T,type,at,about]=a;if(T.heap)return T
     const key=type+[...at].map(v=>round(v*10));if(!things.has(key))things.set(key,Object.assign(heap(),{runs:[[],[],[]],at:[...at],as:{type,...about}}))
     const q=things.get(key),to=f=>(...v)=>{const was=sink;sink=q;f(...v);sink=was};return {...T,thing:null,heap:q,tri:to(T.tri),quad:to(T.quad)}
    }
    const q=a[0]?.heap||root,write=(w,o)=>{if(g)return;const key=w+JSON.stringify(o),c=q.seen.get(key);if(c)c[2+near]=true;else{const c=[w,o,!near,!!near];q.seen.set(key,c);q.calls.push(c)}}
    if(w==='courses'){if(!g)q.calls.push([w,{bricks:a[4],bricksFrom:a[2],bricksTo:a[3]}]);return}
    if(w==='block'){
     // The floor of a house on a slope: see level() in s05.js.
     const gs=p.map(q=>ground(...q)),lo=min(...gs),hi=max(...gs),k=hi>lo?(max(...p.map(q=>a[2](...q)))-lo)/(hi-lo):undefined
     if(g===0)level=k>.999?undefined:r(k)
     const spec={...a[0]};if(!spec.face&&!a[7])spec.face=sideOf(p);write(w,spec)
     return real(a[0],a[1],a[2],none,none,none,a[6],a[7])
    }
    const was=globalThis.heard;globalThis.heard=null
    try{const plain=a[0].ground===ground?say[w](a):null;if(!plain)return real(...a);write(w,plain)}finally{globalThis.heard=was}
   }
   draw(t);globalThis.heard=null
  }
  for(const q of [root,...things.values()]){
   if(q.runs.some(l=>l.length!==q.runs[0].length))throw Error(id+': the land changes how much is drawn')
   // A point: [x, height, z, the place whose ground it takes]
   q.runs[0].forEach(([pts,ink,tag,k],i)=>q.loose[near].push([pts.map((v,j)=>[v,(q.runs[1][i][0][j][1]-v[1])/TIP,(q.runs[2][i][0][j][1]-v[1])/TIP]),ink,tag,k]))
  }
 }
 return {...root,level,made:[...things.values()]}
}
// Said only in one of the two drawings, and would say something in the other: helpers that draw in one pass alone need no mark.
const once=new Set(['path','kerb','puddle','patch','lawn','strip','stain','sapling','sheaf','slim','fan','pole'])
const onlyOf=([,o,far,near])=>far===near||once.has(o.kind)?o:{...o,only:far?'far':'near'}
// Words and shapes of a heap as things of a patch.
const thingsOf=({calls,loose,made=[]},at)=>{
 count.words+=calls.length
 return [...calls.map(onlyOf),...shapes(loose).map(q=>({kind:'mesh',at,drape:true,...q})),...made.map(q=>({kind:'group',at:q.at,as:q.as,things:thingsOf(q,q.at)}))]
}
// The side that block.js takes for the front when nobody names one.
function sideOf(p){
 const e=p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z);return {l,dx:(a-x)/l,dz:(b-z)/l}}).filter(e=>e.l>.04).reduce((a,b)=>a.l>b.l?a:b),c=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/p.length,0))
 return [c[0]-e.dz,c[1]+e.dx]
}
const baked=(c,k)=>[16,8,0].reduce((s,b)=>s|min(255,round((c>>b&255)*k))<<b,0)
// floor: [x, z] of the floor of a house as the grounds see it. Else a point stands on the land under it or on that of its foot.
function shape(list,floor){
 const points=[],feet=[],index=new Map(),foot=new Map(),stand=(v,x,z)=>{
  const is=(p,x0=p[0],z0=p.at(-1))=>hypot(x-x0,z-z0)<.02
  if(!floor){if(is(v))return [v[1]-land(v[0],v[2])]}else{if(is(floor.top.at))return [v[1]-floor.top.y];if(is(floor.low.at))return [v[1]-floor.low.y,-1];if(is(floor.mean.at))return [v[1]-floor.mean.y,-2]}
  const q=mm([x,z]),k=q.join();if(!foot.has(k)){foot.set(k,feet.length);feet.push(q)}return [v[1]-land(...q),foot.get(k)]
 }
 const faces=list.map(([p,ink,,k])=>[...p.map(([v,x,z])=>{const [h,...on]=stand(v,x,z),q=[...mm([v[0],h,v[2]]),...on],k=q.join();if(!index.has(k)){index.set(k,points.length);points.push(q)}return index.get(k)}),hex(baked(ink,k))])
 count.shapes++;count.faces+=faces.length
 return {...feet.length?{feet}:{},baked:true,points,faces}
}
function shapes(loose,floor){
 const out=[]
 loose.forEach((all,near)=>{for(const [tag,l] of Map.groupBy(all,q=>q[2])){for(let i=0;i<l.length;i+=6000)out.push({...near?{near:true}:{},...tag===1?{}:{surface:names[tag]||tag},...shape(l.slice(i,i+6000),floor)})}})
 return out
}
const {claim}=makeStreets([s]),all=[...(s.buildings||[]).map(b=>b.at),...s.route||[]],outlines=new Map()
const rooms=cache?Object.values(JSON.parse(readFileSync(cache))):await Promise.all(grid([0,1].map(k=>min(...all.map(p=>p[k]))-20).concat([0,1].map(k=>max(...all.map(p=>p[k]))+20))).map(async c=>({box:c.box,rows:await download(c)})))
for(const {rows,box} of rooms){claim(rows,box);for(const q of rows)if(q[0]==='b'&&String(q[5]).startsWith('section:'+id+':b'))outlines.set(+q[5].split(':b')[1],q[4])}
for(const [i,b] of (s.buildings||[]).entries()){
 const p=outlines.get(i);if(!p)throw Error(id+': house '+i+' has no outline')
 const one={at:pt(b.at),...b.outline?{outline:b.outline.map(pt)}:{}}
 if(!b.draw){street.buildings.push({...one,...clean(b,['at','outline','draw'])});count.words++;continue}
 const {calls,loose,level,made}=listen(t=>b.draw(p,t),p),bricks=calls.find(c=>c[0]==='courses'),blocks=calls.filter(c=>c[0]==='block')
 if(blocks.length>1)throw Error(id+' house '+i+': '+blocks.length+' blocks')
 if(blocks.length){Object.assign(one,clean(onlyOf(blocks[0]),['at','outline']),level===undefined?{}:{level});count.words++}
 if(bricks)Object.assign(one,{...bricks[1],bricks:hex(bricks[1].bricks)})
 // The floor in the two sloping grounds.
 const at=(q,f)=>placeOf(ground=>f(q.map(p=>ground(...p)))),floor={low:at(p,g=>min(...g)),mean:at(p,g=>g.reduce((a,b)=>a+b/p.length,0)),top:at(p,g=>{const lo=min(...g);return lo+(max(...g)-lo)*(level??1)})},own=shapes(loose,floor)
 if(own.length)one.shapes=own
 const besides=thingsOf({calls:calls.filter(c=>!['block','courses'].includes(c[0])),loose:[[],[]],made},pt(b.at));if(besides.length)one.things=besides
 street.buildings.push(one)
}
// One thing of the street for each of the section: so their names in zones/rozdil.json stay.
for(const o of s.props||[]){
 const list=thingsOf(listen(t=>o.draw({...t,at:o.at})),pt(o.at))
 const [one]=list;street.things.push(list.length===1&&one.at&&!one.as&&hypot(one.at[0]-o.at[0],one.at[1]-o.at[1])<1e-3?one:{kind:'group',at:pt(o.at),things:list})
}
if(s.trees?.length)street.trees=s.trees.map(pt)
const patch={format:'hranky.patch',version:1,zone:'rozdil',name:id,streets:[JSON.parse(JSON.stringify(street))]},text=JSON.stringify(patch).replace(/,(?="(?:buildings|hide|things|trees)":)|(?<=[\]}]),(?=\{"(?:kind|at)":)/g,',\n')
writeFileSync(out,text+'\n')
let read;try{read=readPatch(JSON.parse(text))}catch(e){console.error(e.message);process.exit(1)}
console.log(out,round(text.length/1000)+' K: '+street.buildings.length+' houses, '+street.things.length+' things in '+count.words+' words, '+count.shapes+' shapes of '+count.faces+' faces')
// ---- Is it the same? Every triangle of the code, near and far.
const twin=sectionOf(read.streets[0],id),pair=[s,twin].map(q=>makeStreets([q]))
let worst=0,ink=0,total=0,lost=0
const asked=[new Map(),new Map()]
function same(name,p){
 for(const detail of [false,true]){
  const [a,b]=pair.map((q,n)=>{const l=[],tri=(a,b,c,col=0x888888,tag=1,k=1)=>l.push([[a,b,c],[col>>16,col>>8&255,col&255].map(v=>min(255,v*k)),tag]);q.drawSection(name,p,land,(a,b,c,d,...w)=>{tri(a,b,c,...w);tri(a,c,d,...w)},tri,fill,detail,undefined,(kind,at,about)=>{asked[n].set(kind+at.map(v=>round(v*10)),JSON.stringify([about.species||'',r(about.height,10),r(about.width??0,10)]))});return l})
  const cells=new Map(),cell=v=>v.map(q=>round(q*4)),mid=([p])=>[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k])/3)
  b.forEach((q,i)=>{const k=cell(mid(q)).join();if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(i)})
  total+=a.length;let left=b.length
  for(const q of a){
   const [x,y,z]=cell(mid(q));let best=.02,hit
   for(const i of [-1,0,1])for(const j of [-1,0,1])for(const k of [-1,0,1]){const c=[x+i,y+j,z+k].join();for(const n of cells.get(c)||[]){const o=b[n];if(o[2]!==q[2])continue;const c1=max(...o[1].map((v,k)=>abs(v-q[1][k])));if(c1>1.01)continue;const d=max(...o[0].map((v,m)=>hypot(...v.map((w,k)=>w-q[0][m][k]))));if(d<best){best=d;hit=[c,n,c1]}}}
   if(!hit){lost++;if(lost<6)console.log('LOST',name,detail?'near':'far',JSON.stringify(q));continue}
   cells.get(hit[0]).delete(hit[1]);left--;worst=max(worst,best);ink=max(ink,hit[2])
  }
  if(left){lost+=left;console.log('EXTRA',name,detail?'near':'far',left)}
 }
}
outlines.forEach((p,i)=>same('section:'+id+':b'+i,p));(s.props||[]).forEach((o,i)=>same('section:'+id+':p'+i,[o.at]))
const rows=[...asked[0]].filter(([k,v])=>asked[1].get(k)!==v).length+[...asked[1].keys()].filter(k=>!asked[0].has(k)).length
if(rows){lost+=rows;console.log(rows+' things of the world differ: '+[...asked[0]].filter(([k,v])=>asked[1].get(k)!==v).slice(0,4).map(([k,v])=>k+' '+v+' '+asked[1].get(k)).join('; '))}
console.log(lost?'NOT THE SAME: '+lost+' of '+total+' triangles':'the same: '+total+' triangles, at most '+r(worst*1000,10)+' mm and '+r(ink/2.55,10)+'% of colour away')
process.exit(lost?1:0)
