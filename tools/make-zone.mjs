// Makes a zone of any settlement from open data, without a line of code for it:
// NODE_USE_ENV_PROXY=1 node tools/make-zone.mjs kyiv Київ 30.5234 50.4501 2.4   (id, name, longitude, latitude, half of the side in km)
// zones/<id>.json: its world, the houses with numbers for the pencil. zones/<id>-relief.bin: its heights. zones/<id>-plan.json:
// the plan for the corner map. The zone is added to zones/zones.json. Buildings, streets and woods come from OpenFreeMap
// while one moves, as in Novyi Rozdil.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {deflateSync,inflateSync} from 'node:zlib'
import {grid,decode,settle,reader,value,delta,point,frame} from '../docs/map/novyi-rozdil/data.js?v=sv25'
import {widths} from '../docs/map/novyi-rozdil/clearance.js'
import {partOf} from '../docs/map/novyi-rozdil/parts.js'
// With --file PATH everything goes into one file instead, for "Додати свій джсон" on the map. Nothing of the site changes.
const args=process.argv.slice(2),single=args.includes('--file')?args.splice(args.indexOf('--file'),2)[1]:null
const [id,name,lon,lat,half=2]=args,R=+half*1000,map=new URL('../docs/map/',import.meta.url)
if(!/^[a-z][a-z-]*$/.test(id||'')||!name||!(+lon>20&&+lon<41)||!(+lat>43&&+lat<53)||!(R>=300&&R<=6000))throw Error('Usage: make-zone.mjs id name longitude latitude [half of the side, km]')
// Metres of a degree at this latitude.
const mz=111180,mx=Math.round(111320*Math.cos(lat*Math.PI/180)),bounds=[-R,-R,R,R]
settle({lon:+lon,lat:+lat,mx,mz})
const get=async url=>{for(let n=0;;n++)try{const r=await fetch(url);if(!r.ok)throw Error(r.status);return Buffer.from(await r.arrayBuffer())}catch(e){if(n>3)throw Error(url+' '+e.message);await new Promise(r=>setTimeout(r,800*2**n))}}
async function pool(list,n,work){const out=[];let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<list.length){const k=i++;out[k]=await work(list[k])}}));return out}
// Heights: Terrain Tiles on AWS (Mapzen terrarium: SRTM and others), zoom 13.
function png(b){
 let w,h,bytes,idat=[]
 for(let i=8;i<b.length;){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),d=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bytes=d[9]===6?4:3;if(d[8]!==8||![2,6].includes(d[9])||d[12])throw Error('PNG kind')}if(t==='IDAT')idat.push(d);i+=12+n}
 const raw=inflateSync(Buffer.concat(idat)),s=w*bytes,out=Buffer.alloc(s*h)
 for(let y=0;y<h;y++){const f=raw[y*(s+1)]
  for(let x=0;x<s;x++){const a=x>=bytes?out[y*s+x-bytes]:0,u=y?out[(y-1)*s+x]:0,c=y&&x>=bytes?out[(y-1)*s+x-bytes]:0,p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c)
   out[y*s+x]=raw[y*(s+1)+1+x]+[0,a,u,a+u>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f]}}
 return {w,h,bytes,at:(x,y)=>{const k=(y*w+x)*bytes;return out[k]*256+out[k+1]+out[k+2]/256-32768}}
}
const Z=13,n=2**Z,step=40,far=R+6500,cols=Math.round(2*far/step)+1,px=x=>(+lon+x/mx+180)/360*n*256,py=z=>(1-Math.asinh(Math.tan((+lat+z/mz)*Math.PI/180))/Math.PI)/2*n*256
const tiles=new Map(),want=[]
for(let i=Math.floor(px(-far)/256);i<=Math.floor(px(far)/256)+1;i++)for(let j=Math.floor(py(far)/256)-1;j<=Math.floor(py(-far)/256)+1;j++)want.push([i,j])
await pool(want,12,async([i,j])=>tiles.set(i+'-'+j,png(await get('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+Z+'/'+i+'/'+j+'.png'))))
const sample=(x,y)=>tiles.get((x>>8)+'-'+(y>>8)).at(x&255,y&255)
let h=new Float32Array(cols*cols)
for(let j=0;j<cols;j++)for(let i=0;i<cols;i++){const u=px(-far+i*step)-.5,v=py(-far+j*step)-.5,a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b
 h[j*cols+i]=(sample(a,b)*(1-s)+sample(a+1,b)*s)*(1-t)+(sample(a,b+1)*(1-s)+sample(a+1,b+1)*s)*t}
// The satellite takes roofs and crowns for ground: what is narrower than a block is taken off (the lowest around, then the highest of those), then smoothed.
const pass=(from,r,best)=>{const to=new Float32Array(from.length);for(let j=0;j<cols;j++)for(let i=0;i<cols;i++){let q=best===Math.min?1e9:-1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(u*u+v*v<=r*r+1)q=best(q,from[Math.min(cols-1,Math.max(0,j+v))*cols+Math.min(cols-1,Math.max(0,i+u))]);to[j*cols+i]=q}return to}
h=pass(pass(h,2,Math.min),2,Math.max)
for(let k=0;k<2;k++){const f=h,at=(i,j)=>f[Math.min(cols-1,Math.max(0,j))*cols+Math.min(cols-1,Math.max(0,i))];h=f.map((_,k)=>{const i=k%cols,j=(k-i)/cols;let s=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)s+=at(i+u,j+v)*(2-Math.abs(u))*(2-Math.abs(v));return s/16})}
// The rim goes down to one level, so that the land beyond it is plain.
const rim=h.reduce((a,b)=>a+b,0)/h.length,edge=1500/step
h=h.map((v,k)=>{const i=k%cols,j=(k-i)/cols,t=Math.min(1,Math.min(i,j,cols-1-i,cols-1-j)/edge);return rim+(v-rim)*t*t*(3-2*t)})
const low=Math.floor(h.reduce((a,b)=>Math.min(a,b),1e9)),tenth=Uint16Array.from(h,v=>Math.round((v-low)*20)),packed=Buffer.alloc(tenth.length*2)
tenth.forEach((v,i)=>{const d=v-(i%cols?tenth[i-1]:0)&65535;packed[i]=d&255;packed[i+tenth.length]=d>>8})
// Map data of every square.
const cells=grid(bounds),text=new TextDecoder(),names=new Map()
function streets(bytes,{x,y}){
 reader(bytes).fields((k,layer)=>{
  if(k!==3)return
  let title,extent=4096;const features=[],keys=[],vals=[]
  reader(layer).fields((k,b)=>{if(k===1)title=text.decode(b);if(k===2)features.push(b);if(k===3)keys.push(text.decode(b));if(k===4)vals.push(value(b));if(k===5)extent=b})
  if(title==='transportation_name')for(const raw of features){
   let geom;const tags={}
   reader(raw).fields((k,b)=>{if(k===2){const r=reader(b);while(r.more())tags[keys[r.num()]]=vals[r.num()]}if(k===4)geom=b})
   const label=tags['name:uk']||tags.name
   if(!label||!geom)continue
   let u=0,v=0,path;const r=reader(geom)
   while(r.more()){const n=r.num(),cmd=n&7;for(let i=0;i<(n>>>3)&&cmd<7;i++){u+=delta(r.num());v+=delta(r.num());if(cmd===1){path=[];if(!names.has(label))names.set(label,[]);names.get(label).push(path)}path.push(point(x+u/extent,y+v/extent))}}
  }
 })
}
const tile=await pool(cells,8,c=>get('https://tiles.openfreemap.org/planet/latest/14/'+c.x+'/'+c.y+'.pbf'))
const roads=[],streams=[],water=[],green=[],buildings=[],houses=new Map(),flat=p=>p.flatMap(a=>a.map(n=>Math.round(n*10)/10)),near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.02
cells.forEach((cell,i)=>{
 streets(tile[i],cell)
 let last
 for(const row of decode(tile[i],cell)){
  const [kind,cls,,base,p]=row
  if(kind==='r'||kind==='w'){
   if(last?.kind===kind&&last.cls===cls&&near(last.p.at(-1),p[0])){last.p.push(p[1]);continue}
   last={kind,cls,p:p.slice()};(kind==='r'?roads:streams).push(last)
  }else if(kind==='b'){buildings.push(flat(p).map(Math.round));const [part,[x,z]]=partOf(row);if(!(base>2)&&!houses.has(part))houses.set(part,[x,z])}
  else if(kind==='lake')water.push(flat(p))
  else if(['wood','forest','park','garden','grass','pitch','cemetery'].includes(kind))green.push([['wood','forest'].includes(kind)?1:0,flat(p)])
 }
})
const source='© OpenStreetMap contributors (ODbL) · OpenMapTiles · OpenFreeMap · Terrain Tiles (Mapzen, AWS; NASA SRTM)'
const plan={bounds,source,roads:roads.map(({cls,p})=>[cls==='rail'?-1:widths[cls]||4,flat(p)]),streams:streams.map(o=>flat(o.p)),water,green,buildings,
 names:[...names].map(([n,l])=>[n,l.filter(p=>p.some(([x,z])=>Math.abs(x)<R&&Math.abs(z)<R)).map(flat)]).filter(o=>o[1].length).sort((a,b)=>a[0].localeCompare(b[0],'uk'))}
const year=new Date().getFullYear(),set=(what,type,key,columns,rows=[])=>({id:what+'.'+id,type,key:'n'+key,parent:id,columns,rows,over:{}})
const world={format:'hranky.world',version:1,id:'world',zone:id,sources:{osm:{name:'OpenStreetMap',certainty:'probable'}},
 objects:[{id:'world',type:'world',name},{id,parent:'world',type:'group',name,note:'З відкритих даних OpenStreetMap. Раніші роки невідомі.',life:[{from:year,to:null,v:true,src:'osm'}]},
  ...['drive','bike'].map(k=>({id:'travel.'+k,parent:'world',type:'travel',life:[{from:year,to:null,v:true,src:'osm'}]})),
  ...['village','land','ways','places'].map(k=>({id:k,parent:'world',type:'group',name:k})),...['gardens','woods'].map(k=>({id:k,parent:'land',type:'group',name:k}))],
 sets:[set('houses','house','r',['n','x','z','part'],[...houses].map(([part,[x,z]],i)=>[i+1,Math.round(x),Math.round(z),part])),
  set('trees','tree','t',['n','x','z','species','height','width','part']),set('fences','fence','f',['n','x','z','species','height','width','line','part']),
  set('things','thing','o',['n','x','z','species','height','part']),set('roads','road','d',['n','x','z','class','width','name','line']),
  set('paths','trail','l',['n','x','z','class','width','name','line']),set('woods','tree','w',['n','x','z','species','height','width'])]}
if(single){
 const whole={format:'hranky.zone',version:1,zone:{id,name,frame:{...frame},bounds,relief:{x:-far,z:-far,step,cols,rows:cols,low,scale:20,data:deflateSync(packed,{level:9}).toString('base64')},source},world,plan,patches:[]}
 writeFileSync(single,JSON.stringify(whole));console.log(single,Math.round(JSON.stringify(whole).length/1000)+' K, '+houses.size+' houses, '+names.size+' streets');process.exit(0)
}
mkdirSync(new URL('zones/',map),{recursive:true})
const put=(f,d)=>{writeFileSync(new URL('zones/'+f,map),d);console.log('zones/'+f,Math.round(d.length/1000)+' K')}
put(id+'-relief.bin',deflateSync(packed,{level:9}));put(id+'-plan.json',JSON.stringify(plan));put(id+'.json',JSON.stringify(world))
const listFile=new URL('zones/zones.json',map),list=JSON.parse(readFileSync(listFile)),zone={id,name,file:'zones/'+id+'.json',packs:[],keys:[],frame:{...frame},bounds,plan:'zones/'+id+'-plan.json',
 relief:{file:'zones/'+id+'-relief.bin',x:-far,z:-far,step,cols,rows:cols,low,scale:20},source}
const i=list.zones.findIndex(z=>z.id===id);zone.rev=(list.zones[i]?.rev||0)+1;if(i<0)list.zones.push(zone);else list.zones[i]=zone
put('zones.json',JSON.stringify(list,null,1)+'\n')
console.log(houses.size+' houses, '+names.size+' streets, heights '+low+'–'+Math.round(h.reduce((a,b)=>Math.max(a,b),-1e9)))
