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
 resolve:(s,c,next)=>/\/sections\//.test(c.parentURL||'')&&/^\.\.\/(props|surface|strips|plants|block|species)\.js/.test(s)?{url:'heard:'+/(props|surface|strips|plants|block|species)/.exec(s)[1],shortCircuit:true}:next(s,c),
 load:(url,c,next)=>{
  if(!url.startsWith('heard:'))return next(url,c)
  const f=url.slice(6);if(f==='species')return {format:'module',shortCircuit:true,source:`import {species as R} from ${JSON.stringify(base+'species.js?v=sv28')}\nexport const species=Object.fromEntries(Object.entries(R).map(([k,[a,b,f]])=>[k,[a,b,(...v)=>globalThis.heard?globalThis.heard(k,v,f):f(...v)]]))`}
  const words={props:['own','tree','birch','willow','shrub','grassTuft','verge','spruce','thuja','hedge','fence','pole','wires','bins','kiosk','sign','box','tube'],surface:['band','kerb','puddle','blot','turf','aged','brushwood','courses'],strips:['way','lay','blot'],plants:['sapling','sheaf','reedBed','slim','fan','straw'],block:['block']}[f]
  return {format:'module',shortCircuit:true,source:`import * as R from ${JSON.stringify(base+f+'.js?v=sv28')}\nexport * from ${JSON.stringify(base+f+'.js?v=sv28')}\n`+words.map(w=>`export const ${w}=(...a)=>globalThis.heard?globalThis.heard(${JSON.stringify(f==='strips'&&w==='blot'?'stain':w)},a,R.${w}):R.${w}(...a)`).join('\n')}
 }
})
const {default:s}=await import(base+'sections/'+id+'.js?v=sv28'),{grid,download}=await import(base+'data.js?v=sv28'),{makeStreets}=await import(base+'streets.js?v=sv28'),{readPatch,sectionOf,kinds}=await import(base+'patch.js?v=sv28'),{species}=await import(base+'species.js?v=sv28'),{fill}=await import(base+'mesh.js?v=sv28'),{rnd}=await import(base+'strips.js?v=sv28')
globalThis.heard=null
const {min,max,abs,round,hypot,ceil}=Math,hex=c=>'#'+(c>>>0&0xffffff).toString(16).padStart(6,'0'),r=(v,k=1e4)=>round(v*k)/k,pt=p=>p.map(v=>r(v)),mm=p=>p.map(v=>r(v,1e3))
const inks=['color','bark','twigs','postColor','roof','wall','sign','glass','base','trim','band','roofColor','door','awning'],names={.51:'asphalt',1.5:'water',2:'roof',2.2:'grass',2.25:'soil'}
const clean=(o,but=[])=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>v!==undefined&&v!==null&&!but.includes(k)).map(([k,v])=>[k,inks.includes(k)&&typeof v==='number'?hex(v):['balcony','frames'].includes(k)?[v].flat().map(hex):typeof v==='number'?r(v):Array.isArray(v)&&typeof v[0]==='number'?pt(v):v]))
const whole=(o,but)=>{const q=clean(o,but);for(const k in q)if(typeof o[k]==='number'&&!inks.includes(k))q[k]=o[k];return q}
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
// Each word of the code in the words of a patch. null: the patch has no word for it, so it becomes a shape.
// The numbers of a word stay whole: the twigs and the edges of a puddle are strewn by them, and a rounded one would strew them otherwise.
const say={
 tree:([,p,o])=>({kind:'tree',at:[...p].slice(0,2),...whole(o)}),birch:([,p,h,r,bark])=>({kind:'birch',at:[...p].slice(0,2),...whole({h,r,bark})}),
 ...Object.fromEntries(['willow','shrub','thuja'].map(k=>[k,([,p,h,r,color])=>({kind:k,at:[...p].slice(0,2),...whole({h,r,color})})])),
 spruce:([,p,h,r,color,lift])=>({kind:'spruce',at:[...p].slice(0,2),...whole({h,r,color,lift})}),
 grassTuft:([,p,h,r,color,n])=>({kind:'grass',at:[...p].slice(0,2),...whole({h,r,color,n})}),
 ...Object.fromEntries(['hedge','verge','fence','wires'].map(k=>[k,([,l,o])=>({kind:k,line:l.map(q=>[...q]),...whole(o),...typeof o?.base==='number'?{base:o.base}:{}})])),
 box:([,p,d,len,wide,y0,y1,color,top])=>({kind:'box',at:[...p].slice(0,2),along:[...d].map(v=>r(v,1e6)),len:r(len),wide:r(wide),y0:r(y0),y1:r(y1),color:hex(color),...top===undefined||top===color?{}:{top:hex(top)}}),
 tube:([,a,b,r1,color,n,r2])=>({kind:'tube',line:[mm([a[0],a[2]]),mm([b[0],b[2]])],r:r2===undefined||r2===r1?r(r1):[r(r1),r(r2)],...n===undefined||n===6?{}:{n},color:hex(color),ends:[a[1],b[1]]}),
 pole:([,p,o])=>({kind:'pole',at:[...p].slice(0,2),...whole(o)}),bins:([,p,d,o])=>({kind:'bins',at:[...p].slice(0,2),along:[...d],...whole(o)}),
 kiosk:([,p,d,o])=>({kind:'kiosk',at:[...p].slice(0,2),face:pt(d),...whole(o)}),sign:([,p,d,o])=>({kind:'sign',at:[...p].slice(0,2),face:pt(d),...whole(o)}),
 kerb:([,l,side,o])=>({kind:'kerb',line:l.map(q=>[...q]),side:r(side),...whole({color:o?.color,h:o?.h}),...o?.gaps?.length?{gaps:o.gaps.map(pt)}:{}}),
 band:([,line,from,to,h,color,tag=1,step])=>[from,to,h].every(v=>typeof v==='number')&&step===undefined&&(tag===1||names[tag])?{kind:'path',line:line.map(q=>[...q]),from:r(from),to:r(to),...h===.15?{}:{lift:r(h-.15)},color:hex(color),...names[tag]?{surface:names[tag]}:{}}:null,
 puddle:([,p,d,len=1.1,wide=.5,h])=>({kind:'puddle',at:[...p].slice(0,2),along:[...d],len:r(len),wide:r(wide),...h===undefined?{}:{h:r(h)}}),
 blot:([,p,d,len,wide,h,color,tag=1,corners])=>tag===1||names[tag]?{kind:'patch',at:[...p].slice(0,2),along:[...d],len:r(len),wide:r(wide),h:r(h),color:hex(color),...names[tag]?{surface:names[tag]}:{},...corners?{corners}:{}}:null,
 aged:([,line,half,h,color])=>({kind:'wear',line:line.map(q=>[...q]),...whole({half,h,color})}),
 brushwood:([,tufts,o])=>({kind:'scrub',at:tufts[0].slice(0,2),tufts:tufts.map(q=>[...q]),...whole(o)}),
 sapling:([,p,h,r,o])=>({kind:'sapling',at:[...p].slice(0,2),...whole({h,r,...o})}),slim:([,p,{h,r,form,bark,twigs}])=>({kind:'slim',at:[...p].slice(0,2),...whole({h,r,form,bark,twigs})}),
 sheaf:([,p,h,r,color])=>({kind:'sheaf',at:[...p].slice(0,2),...whole({h,r,color})}),fan:([,p,h,r,color])=>({kind:'fan',at:[...p].slice(0,2),...whole({h,r,color})}),
 reedBed:([,f,a,b,l,r2,n,seed])=>{const way=railway(f,a,b,l,r2);return way.right?null:{kind:'reeds',...way,span:[a,b],side:[l,r2],n,seed}},
 straw:([,f,a,b,l,r2,n,{h,pal,gaps,near}={}])=>{
  const way=railway(f,a,b,l,r2);if(way.right)return null
  const runs=[];if(gaps){let on=false,k=0;for(let i=0;i<n;i++){const q=rnd(i,a+l),s=a+(b-a)*rnd(i*1.3,r2+a),d=l+(r2-l)*q**(1+(near??1)*.5),is=!!gaps(...f(s,d),s,d,i);if(is!==on){runs.push(k);k=0;on=is}k++}if(on)runs.push(k)}
  return {kind:'straw',...way,span:[a,b],side:[l,r2],n,...whole({h,near}),...pal?{inks:pal.map(hex)}:{},...runs.length?{skip:runs.map(v=>v.toString(36)).join(' ')}:{}}
 },
 stain:([,p,d,len,wide,h,color,tag=1])=>({kind:'stain',at:[...p].slice(0,2),along:[...d],len,wide,h,color:hex(color),...tag===1?{}:{surface:names[tag]||tag}}),
 lay:([,f,a,b,l,r2,h,color,{n,step,tag=2.25,rag,alt,mix,vary}={}])=>({kind:'strip',...railway(f,a,b,l,r2,step),span:[a,b],side:[l,r2],h,color:hex(color),...n===undefined?{}:{n},...step===undefined?{}:{step},...tag===2.25?{}:{surface:names[tag]||tag},...rag?{rag}:{},...alt==null?{}:{alt:hex(alt)},...mix===undefined?{}:{mix},...vary===undefined?{}:{vary}}),
 courses:([,line,from,to,color])=>({kind:'bricks',line:line.map(q=>[...q]),from,to,color:hex(color)}),
 turf:([,[x0,z0,x1,z1],color,fine=()=>false,h])=>{
  const ink=[],mark=(x,z)=>{const c=color(x,z);if(!c)return '.';if(!ink.includes(c))ink.push(c);return letters[ink.indexOf(c)]??'?'},rows=[]
  for(let x=x0;x<x1;x+=3){let row='';for(let z=z0;z<z1;z+=3){if(!fine(x+1.5,z+1.5)){row+=mark(x+1.5,z+1.5);continue}const q=[0,1.5].flatMap(a=>[0,1.5].map(b=>mark(x+a+.75,z+b+.75)));row+=q.every(c=>c==='.')?'.':'+'+q.join('')}rows.push(row.replace(/\.+$/,m=>/\+.{0,3}$/.test(row.slice(0,-m.length))?m:''))}
  return ink.length>52?null:{kind:'lawn',at:[x0,z0],inks:ink.map(hex),rows,...h===undefined?{}:{h:r(h)}}
 }
}
for(const [k,[where,rules]] of Object.entries(species))say[k]=([,o])=>({kind:k,...Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined).map(([k,v])=>[k,rules[k]?.color?hex(v):rules[k]?.colors?v.map(hex):Array.isArray(v)?structuredClone(v):v])),...where==='at'?{at:o.at.slice(0,2)}:{}})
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
const TIP=1e-5,mid=[0,0],grounds=[land,(x,z)=>land(x,z)+(x-mid[0])*TIP,(x,z)=>land(x,z)+(z-mid[1])*TIP],none=()=>{}
// The place whose ground a height is that is reckoned from the grounds of several.
const placeOf=f=>{const [y,a,b]=grounds.map(f);return {at:[mid[0]+(a-y)/TIP,mid[1]+(b-y)/TIP],y}}
// What stands at a height of its own, on no ground (the level of water), is told from the ground below it.
const FAR=200,below=(at,own)=>hypot(at[0]-own[0],at[1]-own[1])>FAR?own:at
// What one drawing says: words, loose triangles, and things of the world (see own() in props.js) that are each a heap of the same.
function listen(draw,p,at){
 mid[0]=at[0];mid[1]=at[1]
 const heap=()=>({calls:[],loose:[[],[]],seen:new Map(),runs:null}),root=heap(),things=new Map()
 for(const near of [0,1]){
  const order=[]
  const all=[root,...things.values()];for(const q of all)q.runs=[[],[],[]]
  for(const [g,ground] of grounds.entries()){
   let sink=root,turn=0
   const tri=(a,b,c,ink=0x888888,tag=1,k=1)=>sink.runs[g].push([[a,b,c],ink,tag,k]),quad=(a,b,c,d,ink=0x888888,tag=1,k=1)=>sink.runs[g].push([[a,b,c,d],ink,tag,k])
   const t={ground,tri,quad,fill:p?(q,f)=>fill(q,f):none,detail:!!near}
   globalThis.heard=(w,a,real)=>{
    if(w==='way'){const f=real(...a);ways.set(f,a[0]);return f}
    if(w==='own'){
     const [T,type,at,about]=a;if(T.heap)return T
     const key=type+[...at].map(v=>round(v*10));if(!things.has(key))things.set(key,Object.assign(heap(),{runs:[[],[],[]],at:[...at],as:{type,...about}}))
     const q=things.get(key),to=f=>(...v)=>{const was=sink;sink=q;f(...v);sink=was};return {...T,thing:null,heap:q,tri:to(T.tri),quad:to(T.quad)}
    }
    const q=a[0]?.heap||root,write=(w,o,ys=[],real)=>{
     // ys: the heights it stands on. Those on the tipped grounds tell whose ground that is.
     if(g){const c=order[turn++];if(c)c.ys.push(ys);return}
     const key=w+JSON.stringify([o,ys]);let c=q.seen.get(key)
     if(c){c[2+near]=true;order.push(null);return}
     c=[w,o,!near,!!near];c.ys=[ys];c.real=real;q.seen.set(key,c);q.calls.push(c);order.push(c)
    }
    if(w==='courses'&&p&&a[1]===p){if(!g)q.calls.push([w,{bricks:a[4],bricksFrom:a[2],bricksTo:a[3]}]);return}
    if(w==='block'){
     // The floor of a house on a slope: see level() in s05.js.
     const q=a[1],own=p&&q.length===p.length&&q.every((v,i)=>hypot(v[0]-p[i][0],v[1]-p[i][1])<1e-6),gs=q.map(q=>ground(...q)),lo=min(...gs),hi=max(...gs),y=max(...q.map(q=>a[2](...q))),k=hi>lo?(y-lo)/(hi-lo):undefined
     const spec=Object.fromEntries(Object.entries(a[0]).filter(([k])=>k!=='chimneys'&&Object.hasOwn(kinds.house[1],k)));if(spec.roof&&spec.roof!=='flat')spec.roof='none';if(!spec.face&&!a[7])spec.face=sideOf(q)
     write(w,own?{...spec,...k>.999?{}:{level:r(k)}}:{...spec,outline:q.map(v=>[...v])},own?[]:[y],a[2]===ground)
     return real(a[0],a[1],a[2],none,none,none,a[6],a[7])
    }
    const was=globalThis.heard;globalThis.heard=null
    try{
     const G=a[0].ground;let plain,ys=[]
     if(G===ground||w==='tube')plain=say[w](a)
     else if(standing.has(w)){const q=Array.isArray(a[1])?a[1]:a[1].at||a[1].line,o=q[0].length?q[0]:q,y=G(...o);if(w==='box'||plants.has(w)||[[.7,0],[0,.7],[-5,4]].every(([u,v])=>abs(G(o[0]+u,o[1]+v)-y)<1e-9)){plain=say[w](a);ys=[y]}}
     if(!plain)return real(...a)
     if(plain.ends){ys=plain.ends;delete plain.ends}
     write(w,plain,ys)
    }finally{globalThis.heard=was}
   }
   draw(t);globalThis.heard=null
  }
  for(const q of [root,...things.values()]){
   if(q.runs.some(l=>l.length!==q.runs[0].length)){if(process.env.SHOW)console.log('UNEVEN',q.runs.map(l=>l.length),p?'house':'prop',q.runs[0].findIndex((v,i)=>v[1]!==q.runs[1][i]?.[1]),JSON.stringify(q.runs[0].at(-1)).slice(0,200));throw Error(id+': the land changes how much is drawn')}
   // A point: [x, height, z, the place whose ground it takes]
   q.runs[0].forEach(([pts,ink,tag,k],i)=>q.loose[near].push([pts.map((v,j)=>[v,...below([mid[0]+(q.runs[1][i][0][j][1]-v[1])/TIP,mid[1]+(q.runs[2][i][0][j][1]-v[1])/TIP],[v[0],v[2]])]),ink,tag,k]))
  }
 }
 return {...root,made:[...things.values()]}
}
// Said only in one of the two drawings, and would say something in the other: helpers that draw in one pass alone need no mark.
const once=new Set(['path','kerb','puddle','patch','lawn','strip','stain','sapling','sheaf','slim','fan','pole'])
const onlyOf=(c,floor)=>{const [,,far,near]=c,o=stand(c,floor);return ['box','tube'].includes(o.kind)?near&&!far?{...o,near:true}:o:far===near||once.has(o.kind)?o:{...o,only:far?'far':'near'}}
// Words and shapes of a heap as things of a patch.
const thingsOf=({calls,loose,made=[]},at,floor)=>{
 count.words+=calls.length
 return [...calls.flatMap(c=>{const o=onlyOf(c,floor);if(['box','tube'].includes(o.kind)&&c[2]&&c[3])return [o,{...o,near:true}];return c[0]==='block'?{kind:'house',at:mm(o.outline[0]),outline:o.outline,...clean(o,['outline','at'])}:o}),...shapes(loose).map(q=>q.of?{kind:q.of[0].cells?'nets':'panels',...q}:{kind:'mesh',at,drape:true,...q}),...made.map(q=>({kind:'group',at:q.at,as:q.as,things:thingsOf(q,q.at,floor)}))]
}
// The side that block.js takes for the front when nobody names one.
function sideOf(p){
 const e=p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z);return {l,dx:(a-x)/l,dz:(b-z)/l}}).filter(e=>e.l>.04).reduce((a,b)=>a.l>b.l?a:b),c=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/p.length,0))
 return [c[0]-e.dz,c[1]+e.dx]
}
const standing=new Set(['tree','birch','willow','shrub','spruce','thuja','grassTuft','fence','hedge','wires','verge','pole','bins','kiosk','sign','box','sapling','sheaf','slim','fan','cedar','juniper','larch','pine','clump',...Object.keys(species)])
const plants=new Set([...standing].filter(w=>!['fence','hedge','wires','verge','pole','bins','kiosk','sign','box','grassTuft'].includes(w)))
// Where a word stands, from its heights on the three grounds. floor: that of the house it belongs to.
function stand(c,floor){
 const o=c[1],ys=c.ys?.[0]||[];if(!ys.length||c.ys.length<3||c.real)return o
 const spot=i=>({y:c.ys[0][i],at:below([mid[0]+(c.ys[1][i]-c.ys[0][i])/TIP,mid[1]+(c.ys[2][i]-c.ys[0][i])/TIP],o.at||(o.outline||o.line)[i])}),q=spot(0),self=o.at||(o.outline?null:o.line[0]),is=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])<.02
 let base,more={}
 if(o.kind!=='tube'&&floor&&is(q.at,floor.top.at)){base=floor.top.y;more={stand:r(q.y-base)}}
 else if(self&&is(q.at,self)){base=land(...self);if(o.kind!=='tube'&&abs(q.y-base)>5e-4)more={stand:[...mm(self),r(q.y-base)]}}
 else if(o.kind!=='tube'&&o.outline&&o.outline.every(v=>land(...v)<=q.y+1e-6)&&abs(q.y-max(...o.outline.map(v=>land(...v))))<5e-4)more={}
 else if(floor&&is(q.at,floor.top.at)){base=floor.top.y;more={stand:0}}
 else{const at=mm(q.at);base=land(...at);more={stand:[...at,...o.kind==='tube'?[]:[r(q.y-base)]]}}
 if(o.kind==='tube'){const e=spot(1);more.h=[r(q.y-base),r(e.y-base)];if(!is(q.at,e.at)&&is(q.at,o.line[0])&&is(e.at,o.line[1])){more.drape=true;more.h[1]=r(e.y-land(...o.line[1]))}}
 return {...o,...more}
}
const baked=(c,k)=>[16,8,0].reduce((s,b)=>s|min(255,round((c>>b&255)*k/4)*4)<<b,0)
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
// Rectangles square to one direction become panels, see drawPanels() in patch.js. Returns what is left.
function panels(list,floor,put){
 const is=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])<.02,groups=new Map()
 let left=[]
 for(const q of list){
  const [p]=q,on=p[0].slice(1);if(p.length!==4||p.some(v=>!is(v.slice(1),on))){left.push(q);continue}
  const top=floor&&is(on,floor.top.at),k=top?'':mm(on).join();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)
 }
 for(const [k,all] of groups){
  const foot=k?k.split(',').map(Number):null,y=foot?land(...foot):floor.top.y;let rest=all
  for(let tries=0;tries<40&&rest.length>3;tries++){
   // The direction that most of them share, from the longest edge of all that run that way.
   const turn=new Map()
   for(const [p] of rest)for(let i=0;i<2;i++){const a=p[i][0],b=p[i+1][0],dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz);if(l<.01||abs(a[1]-b[1])>1e-3)continue;let f=(Math.atan2(dz,dx)*180/Math.PI+720)%90;const c=round(f*5)%450,o=turn.get(c)||{n:0,l:0};o.n++;if(l>o.l){o.l=l;o.d=[dx/l,dz/l]}turn.set(c,o)}
   const ways=[...turn.values()].sort((a,b)=>b.n-a.n).slice(0,3);if(!ways.length||ways[0].n<4)break
   let best=null
   for(const w of ways){
    const d=w.d.map(v=>r(v,1e6)),l=hypot(...d),[dx,dz]=d.map(v=>v/l),at=mm([rest[0][0][0][0][0],rest[0][0][0][0][2]]),yes=[],no=[]
    for(const q of rest){
     const c=q[0].map(([v])=>{const x=v[0]-at[0],z=v[2]-at[1];return [dx*x+dz*z,-dz*x+dx*z,v[1]-y]}),flat=[0,1,2].filter(k=>max(...c.map(p=>p[k]))-min(...c.map(p=>p[k]))<2e-3)
     let item=null
     for(const k of flat){
      const s=['u','v','h'][k],[i,j]={v:[0,2],u:[1,2],h:[0,1]}[s],near=(a,b)=>abs(a-b)<2e-3,[A,B,C,D]=c
      if(near(A[j],B[j])&&near(B[i],C[i])&&near(C[j],D[j])&&near(D[i],A[i]))item=[s,A[k],A[i],C[i],A[j],C[j]]
      else if(near(A[i],B[i])&&near(B[j],C[j])&&near(C[i],D[i])&&near(D[j],A[j]))item=[s.toUpperCase(),A[k],A[i],C[i],A[j],C[j]]
      if(item)break
     }
     if(item)yes.push([...item,baked(q[1],q[3])]);else no.push(q)
    }
    if(!best||yes.length>best.yes.length)best={yes,no,d,at}
   }
   if(best.yes.length<3)break
   const pal=[...new Set(best.yes.map(q=>q[6]))].slice(0,600),mine=best.yes.filter(q=>pal.includes(q[6]))
   if(pal.length>=600)throw Error('too many colours')
   const of=runs(mine.map(q=>[...q.slice(0,6),pal.indexOf(q[6])]))
   put({at:best.at,along:best.d,...foot?{foot}:{},inks:pal.map(hex),of:of.map(tidy)});count.shapes++;count.panels=(count.panels||0)+mine.length
   rest=best.no
  }
  left.push(...rest)
 }
 return left
}
// What lies on the ground in rows of four-sided cells becomes nets, see drawNets() in patch.js. Returns what is left.
function nets(list,put){
 const left=[],cells=[],key=p=>p.map(v=>v.map(n=>round(n*500)).join()).join(';')
 for(const q of list){
  if(q[0].length!==4||q[0].some(([v,x,z])=>hypot(x-v[0],z-v[2])>.02)){left.push(q);continue}
  cells.push({p:q[0].map(([v])=>[v[0],v[2],v[1]-land(v[0],v[2])]),ink:hex(baked(q[1],q[3]).valueOf()&0xffffff)})
 }
 if(!cells.length)return left
 // Cells in a row share an edge. Two ways to go through them: the one with fewer rows is taken.
 const level=(a,b)=>abs(a[2]-b[2])<4e-3
 const rowsOf=turn=>{
  const all=cells.map(c=>{const [a,b,e,f]=turn?[c.p[1],c.p[2],c.p[3],c.p[0]]:c.p;return {l:[a,b],r:[f,e],ink:c.ink,good:level(a,b)&&level(f,e)}}),starts=new Map(),out=[]
  for(const c of all)if(c.good){const k=key([c.l[0],c.r[0]]);if(!starts.has(k))starts.set(k,[]);starts.get(k).push(c)}
  const before=new Set(all.filter(c=>c.good).map(c=>key([c.l[1],c.r[1]])))
  const walk=c=>{const row={l:[...c.l],r:[...c.r],inks:[c.ink]};c.done=true;for(;;){const n=starts.get(key([row.l.at(-1),row.r.at(-1)]))?.find(c=>!c.done);if(!n)break;n.done=true;row.l.push(n.l[1]);row.r.push(n.r[1]);row.inks.push(n.ink)}out.push(row)}
  for(const first of [true,false])for(const c of all)if(!c.done&&c.good&&(!first||!before.has(key([c.l[0],c.r[0]]))))walk(c)
  return {turn,out,bad:cells.filter((c,i)=>!all[i].good)}
 }
 const ways=[false,true].map(rowsOf).sort((a,b)=>a.out.length+a.bad.length-b.out.length-b.bad.length),{turn,out:rows,bad}=ways[0]
 for(const c of bad){const [a,b,e,f]=c.p;left.push([[a,b,e,f].map(([x,z,h])=>[[x,land(x,z)+h,z],x,z]),parseInt(c.ink.slice(1),16),1,1])}
 // Rows side by side, whose edges are the same, make one net.
 const edge=new Map();for(const q of rows){const k=key(q.l);if(!edge.has(k))edge.set(k,[]);edge.get(k).push(q)}
 const inner=new Set(rows.map(q=>key(q.r))),made=[],grow=q=>{const net={lines:[q.l,q.r],inks:[q.inks]};q.done=true;for(;;){const n=edge.get(key(net.lines.at(-1)))?.find(q=>!q.done);if(!n)break;n.done=true;net.lines.push(n.r);net.inks.push(n.inks)}made.push(net)}
 for(const first of [true,false])for(const q of rows)if(!q.done&&(!first||!inner.has(key(q.l))))grow(q)
 let pal=[],of=[];const at=made.length?made[0].lines[0][0].slice(0,2).map(v=>round(v)):null,send=()=>{if(of.length){put({at,inks:pal,of});count.shapes++}pal=[];of=[]}
 for(let i=0;i<made.length;i++){
  // Too many colours for the letters: two halves.
  const q=made[i],half=q.lines[0].length>>1;if(new Set(q.inks.flat()).size>52){const cut=(a,b)=>({lines:q.lines.map(l=>l.slice(a,b+1)),inks:q.inks.map(l=>l.slice(a,b))});made.splice(i,1,cut(0,half),cut(half,q.lines[0].length-1));i--;continue}
  const need=[...new Set(q.inks.flat())].filter(c=>!pal.includes(c));
  if(pal.length+need.length>52)send()
  for(const c of q.inks.flat())if(!pal.includes(c))pal.push(c)
  // Points that lie in equal steps on a straight line need not be told.
  const m=q.lines[0].length-1,keep=[0],n=[]
  while(keep.at(-1)<m){const i=keep.at(-1);let j=i+1;while(j<m&&q.lines.every(l=>{for(let k=i+1;k<=j;k++){const f=(k-i)/(j+1-i);if(hypot(l[i][0]+(l[j+1][0]-l[i][0])*f-l[k][0],l[i][1]+(l[j+1][1]-l[i][1])*f-l[k][1])>5e-3)return false}return true}))j++;n.push(j-i);keep.push(j)}
  const mean=l=>l.reduce((a,p)=>a+p[2],0)/l.length
  of.push({lines:q.lines.map(l=>keep.flatMap(i=>[r(l[i][0]-at[0],100),r(l[i][1]-at[1],100)])),...n.some(v=>v>1)?{n}:{},h:q.lines.map(l=>r(mean(l),1e3)),cells:q.inks.map(c=>new Set(c).size===1?letters[pal.indexOf(c[0])]:c.map(v=>letters[pal.indexOf(v)]).join('')),...turn?{turn:true}:{}})
 }
 send();count.nets=(count.nets||0)+cells.length-bad.length
 return left
}
const axis={v:[1,0,2],u:[0,1,2],h:[2,0,1]},tidy=q=>q.of?{n:q.n,by:pt(q.by).map(v=>v||0),of:q.of.map(tidy)}:[q[0],...mm(q.slice(1,6)).map(v=>v||0),q[6]]
// Rows of the same: a run of items that comes again and again, each time as far from the one before.
function runs(list){
 const first=q=>{while(q.of)q=q.of[0];const o=[0,0,0],[w,i,j]=axis[q[0].toLowerCase()];o[w]=q[1];o[i]=q[2];o[j]=q[4];return o}
 const gap=(a,b)=>{const p=first(a),q=first(b);return q.map((v,i)=>v-p[i])},E=1.2e-3
 const moved=(a,b,d)=>{
  if(!!a.of!==!!b.of)return false
  if(a.of)return a.n===b.n&&a.of.length===b.of.length&&a.by.every((v,i)=>abs(v-b.by[i])<E/4)&&a.of.every((q,i)=>moved(q,b.of[i],d))
  if(a[0]!==b[0]||a[6]!==b[6])return false
  const [w,i,j]=axis[a[0].toLowerCase()];return abs(a[1]+d[w]-b[1])<E&&abs(a[2]+d[i]-b[2])<E&&abs(a[3]+d[i]-b[3])<E&&abs(a[4]+d[j]-b[4])<E&&abs(a[5]+d[j]-b[5])<E
 }
 for(let pass=0;pass<5;pass++){
  const out=[];let i=0,won=0
  while(i<list.length){
   let best=null
   for(let k=1;k<=160&&i+2*k<=list.length;k++){
    const d=gap(list[i],list[i+k]);if(hypot(...d)<.01)continue
    let n=1;while(i+(n+1)*k<=list.length){let ok=true;for(let j=0;j<k&&ok;j++)ok=moved(list[i+j],list[i+n*k+j],d.map(v=>v*n));if(!ok)break;n++}
    const win=(n-1)*k-1;if(n>1&&win>0&&(!best||win>best.win*1.2))best={k,n,d,win}
   }
   if(best){const {k,n}=best,by=gap(list[i],list[i+k*(n-1)]).map(v=>v/(n-1));out.push({n,by,of:list.slice(i,i+k)});i+=k*n;won++}else out.push(list[i++])
  }
  list=out;if(!won)break
 }
 return list
}
function shapes(loose,floor){
 const out=[]
 loose.forEach((all,near)=>{for(const [tag,rest] of Map.groupBy(all,q=>q[2])){
  const more={...near?{near:true}:{},...tag===1?{}:{surface:names[tag]||tag}},l=(floor?q=>q:nets)(panels(rest,floor,q=>out.push({...more,...q})),q=>out.push({...more,...q}))
  for(let i=0;i<l.length;i+=6000)out.push({...near?{near:true}:{},...tag===1?{}:{surface:names[tag]||tag},...shape(l.slice(i,i+6000),floor)})}})
 return out
}
const {claim}=makeStreets([s]),all=[...(s.buildings||[]).map(b=>b.at),...s.route||[]],outlines=new Map()
const rooms=cache?Object.values(JSON.parse(readFileSync(cache))):await Promise.all(grid([0,1].map(k=>min(...all.map(p=>p[k]))-20).concat([0,1].map(k=>max(...all.map(p=>p[k]))+20))).map(async c=>({box:c.box,rows:await download(c)})))
for(const {rows,box} of rooms){claim(rows,box);for(const q of rows)if(q[0]==='b'&&String(q[5]).startsWith('section:'+id+':b'))outlines.set(+q[5].split(':b')[1],q[4])}
for(const [i,b] of (s.buildings||[]).entries()){
 const p=outlines.get(i);if(!p)throw Error(id+': house '+i+' has no outline')
 const one={at:pt(b.at),...b.outline?{outline:b.outline.map(pt)}:{}}
 if(!b.draw){street.buildings.push({...one,...clean(b,['at','outline','draw'])});count.words++;continue}
 const {calls,loose,made}=listen(t=>b.draw(p,t),p,b.at),bricks=calls.find(c=>c[0]==='courses'),blocks=calls.filter(c=>c[0]==='block'),main=blocks.find(c=>!c[1].outline&&c[2]&&(c[3]||blocks.length===1)),level=main?.[1].level
 if(main){Object.assign(one,clean(onlyOf(main),['at','outline']));count.words++}else if(blocks.length||!loose.flat().length)one.floors=0
 for(const c of blocks)if(c!==main&&!c[1].outline){c[1]={...c[1],outline:p.map(v=>[...v])};c.ys=[]}
 if(bricks)Object.assign(one,{...bricks[1],bricks:hex(bricks[1].bricks)})
 // The floor in the two sloping grounds.
 const at=(q,f)=>placeOf(ground=>f(q.map(p=>ground(...p)))),floor={low:at(p,g=>min(...g)),mean:at(p,g=>g.reduce((a,b)=>a+b/p.length,0)),top:at(p,g=>{const lo=min(...g);return lo+(max(...g)-lo)*(level??1)})},own=shapes(loose,floor)
 if(own.length)one.shapes=own
 const besides=thingsOf({calls:calls.filter(c=>c!==main&&c[0]!=='courses'),loose:[[],[]],made},pt(b.at),floor);if(besides.length)one.things=besides
 street.buildings.push(one)
}
// One thing of the street for each of the section: so their names in zones/rozdil.json stay.
for(const o of s.props||[]){
 const list=thingsOf(listen(t=>o.draw({...t,at:o.at}),null,o.at),pt(o.at))
 const [one]=list;street.things.push(list.length===1&&one.at&&!one.as&&hypot(one.at[0]-o.at[0],one.at[1]-o.at[1])<1e-3?one:{kind:'group',at:pt(o.at),things:list})
}
if(s.trees?.length)street.trees=s.trees.map(pt)
const patch={format:'hranky.patch',version:1,zone:'rozdil',name:id,streets:[JSON.parse(JSON.stringify(street))]},text=JSON.stringify(patch).replace(/,(?="(?:buildings|hide|things|trees)":)|(?<=[\]}]),(?=\{"(?:kind|at)":)/g,',\n')
writeFileSync(out,text+'\n')
let read;try{read=readPatch(JSON.parse(text))}catch(e){console.error(e.message);process.exit(1)}
console.log(out,round(text.length/1000)+' K: '+street.buildings.length+' houses, '+street.things.length+' things in '+count.words+' words, '+count.shapes+' shapes of '+count.faces+' faces, '+(count.panels||0)+' panels, '+(count.nets||0)+' cells of nets')
// ---- Is it the same? Every triangle of the code, near and far.
const twin=sectionOf(read.streets[0],id),pair=[s,twin].map(q=>makeStreets([q]))
const said={}
let worst=0,ink=0,total=0,lost=0
const asked=[new Map(),new Map()]
function same(name,p){
 for(const detail of [false,true]){
  const [a,b]=pair.map((q,n)=>{const l=[],tri=(a,b,c,col=0x888888,tag=1,k=1)=>l.push([[a,b,c],[col>>16,col>>8&255,col&255].map(v=>min(255,v*k)),tag]);q.drawSection(name,p,land,(a,b,c,d,...w)=>{tri(a,b,c,...w);tri(a,c,d,...w)},tri,fill,detail,undefined,(kind,at,about)=>{asked[n].set(kind+at.map(v=>round(v*10)),JSON.stringify([about.species||'',r(about.height,10),r(about.width??0,10)]))});return l})
  const cells=new Map(),cell=v=>v.map(q=>round(q*4)),mid=([p])=>[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k])/3)
  b.forEach((q,i)=>{const k=cell(mid(q)).join();if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(i)})
  total+=a.length;let left=b.length
  // The code may draw the same triangle twice, the data need not.
  const twice=q=>q[1].map(round).join()+q[2]+q[0].flat().map(v=>round(v*200)).join(),found=new Set()
  for(const q of a){
   const [x,y,z]=cell(mid(q));let best=.02,hit
   for(const i of [-1,0,1])for(const j of [-1,0,1])for(const k of [-1,0,1]){const c=[x+i,y+j,z+k].join();for(const n of cells.get(c)||[]){const o=b[n];if(o[2]!==q[2])continue;const c1=max(...o[1].map((v,k)=>abs(v-q[1][k])));if(c1>2.6)continue;const d=max(...o[0].map((v,m)=>hypot(...v.map((w,k)=>w-q[0][m][k]))));if(d<best){best=d;hit=[c,n,c1]}}}
   if(!hit){if(found.has(twice(q)))continue;lost++;if(!(said[name]>2)){said[name]=(said[name]||0)+1;console.log('LOST',name,detail?'near':'far',JSON.stringify(q),b.length?'nearest '+JSON.stringify(b.reduce((m,o)=>{const d=hypot(...o[0][0].map((v,k)=>v-q[0][0][k]));return d<m[0]?[d,o]:m},[1e9])):'');}continue}
   found.add(twice(q));cells.get(hit[0]).delete(hit[1]);left--;worst=max(worst,best);ink=max(ink,hit[2])
  }
  if(left){lost+=left;console.log('EXTRA',name,detail?'near':'far',left)}
 }
}
outlines.forEach((p,i)=>same('section:'+id+':b'+i,p));(s.props||[]).forEach((o,i)=>same('section:'+id+':p'+i,[o.at]))
const rows=[...asked[0]].filter(([k,v])=>asked[1].get(k)!==v).length+[...asked[1].keys()].filter(k=>!asked[0].has(k)).length
if(rows){lost+=rows;console.log(rows+' things of the world differ: '+[...asked[0]].filter(([k,v])=>asked[1].get(k)!==v).slice(0,4).map(([k,v])=>k+' '+v+' '+asked[1].get(k)).join('; '))}
console.log(lost?'NOT THE SAME: '+lost+' of '+total+' triangles':'the same: '+total+' triangles, at most '+r(worst*1000,10)+' mm and '+r(ink/2.55,10)+'% of colour away')
process.exit(lost?1:0)
