import {grid,download,settle} from './data.js?v=sv27'
import {meshSteps,inside} from './mesh.js?v=sv27'
import {roadIndex,widths,walking} from './clearance.js'
import {film} from './film.js?v=sv27'
import {hardSteps,wallIn,floorIn} from './hard.js?v=sv27'
import {archive} from './period.js'
import {setCover} from './cover.js?v=sv27'
import {partOf} from './parts.js'
import {net} from './net.js'
import {unpack,wooded} from './woods.js'
import {thingKey} from './props.js?v=sv27'
export {thingKey}
export {waysIndex} from './ways.js'
const {min,max,hypot}=Math
const none=new Map()
// How high the band of a street lies over the land: see mesh.js.
const BAND=.13
const distance=([l,b,r,t],x,z)=>hypot(max(0,l-x,x-r),max(0,b-z,z-t))
const bounds=p=>{
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
 return [min(...xs),min(...zs),max(...xs),max(...zs)]
}
// A point inside an outline: the middle of its widest stretch half way up.
const within=p=>{
 const zs=p.map(a=>a[1]),z=(min(...zs)+max(...zs))/2+.001,cut=[]
 p.forEach(([a,b],i)=>{const [c,d]=p[(i+1)%p.length];if((b>z)!==(d>z))cut.push(a+(z-b)*(c-a)/(d-b))})
 cut.sort((a,b)=>a-b)
 let best=0;for(let i=2;i+1<cut.length;i+=2)if(cut[i+1]-cut[i]>cut[best+1]-cut[best])best=i
 return [(cut[best]+cut[best+1])/2,z]
}
export const quarter=[-1050,-720,-674,338]
// A house that somebody rebuilt is drawn from its plan, in the same buffer: so it is as solid as all others.
// plan(part, outline, lowest ground, far, near) adds its points and says whether there was a plan.
// moves: houses that somebody carried to another place, or holds in the hand (part -> {put, lay} or {hidden}).
function* build(rows,plan,moves,thing,ground,detail,...rest){
 const spans=[],own=[],kept=[]
 for(const row of rows){
  const far=[],near=[]
  if(moves?.size&&row[0]==='b'&&moves.get(partOf(row)[0])?.hidden)continue
  if(row[0]==='b'&&plan?.(partOf(row)[0],row[4],ground,far,near))own.push([row,detail?near:far]);else kept.push(row)
 }
 let a=yield* meshSteps(kept,ground,detail,...rest,spans,thing),from=a.length
 if(own.length){
  const all=new Float32Array(from+own.reduce((n,[,v])=>n+v.length,0));all.set(a);a=all
  for(const [row,v] of own)if(v.length){a.set(v,from);spans.push([from,from+=v.length,row])}
 }
 if(moves?.size)for(const s of spans)if(s[2][0]==='b'){
  const m=moves.get(partOf(s[2])[0])
  if(!m)continue
  m.lay(a.subarray(s[0],s[1]),s[2][4])
  s[2]=Object.assign(s[2].slice(),{4:s[2][4].map(m.put)})
 }
 return {a,room:yield* roomOf(a),hard:yield* hardSteps(a,spans,ground)}
}
// The box around all that was drawn: [left, low, back, right, high, front]. A long street leaves the square of its block.
function* roomOf(a){
 const q=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
 for(let i=0;i<a.length;i+=7){
  if(i%280000===0)yield
  for(let k=0;k<3;k++){const v=a[i+k];if(v<q[k])q[k]=v;if(v>q[k+3])q[k+3]=v}
 }
 return q
}
export async function create(api){
 // api.place: a settlement that is drawn from the map data alone, in metres of its own.
 const own=api.place
 if(own)settle(own.frame);else await import('./filmed.js?v=sv27')
 if(api.patches?.length&&!archive)(await import('./patched.js?v=sv27')).addPatches(api.patches,api.patchYear)
 const cfg=own?{bounds:own.bounds,local:[]}:await (await fetch(new URL('city.json?v=sv27',import.meta.url))).json()
 // The annotation map crosses the old village cut. Keep the original
 // standalone bounds and stream only cells close to the camera.
 const cells=grid(api.fullCity?[-4900,-2100,1850,2400]:cfg.bounds)
 // The blocks inside the ring road lie east of the village cut. Only its buildings come from the city; roads and land stay the village's.
 if(!own&&!api.fullCity&&!archive)cells.push(...grid(quarter).map(c=>({...c,only:'b'})))
 // Without the file both streets are drawn, as before.
 if(!own&&!archive)await fetch(new URL('cover.json?v=sv27',import.meta.url)).then(r=>r.json()).then(setCover).catch(e=>console.warn('Вулиці міста',e))
 // Without the file the woods are set anew from the map data, without numbers.
 const woods=api.woods&&!archive?await api.woods().then(unpack).catch(e=>{console.warn('Ліс міста',e);return null}):null
 const villageRoad=roadIndex([],api.roads)
 const roadAt=(x,z,r)=>villageRoad(x,z,r)||cells.some(c=>c.road&&
  x>c.box[0]-12&&x<c.box[2]+12&&z>c.box[1]-12&&z<c.box[3]+12&&c.road(x,z,r))
 const old=api.houses.flatMap(([p])=>p.length&&(api.fullCity||p.some(([x])=>x<-1160))?[{p,box:bounds(p)}]:[])
 const overlaps=([l,b,r,t],[u,v,w,h])=>l<=w&&r>=u&&b<=h&&t>=v
 function duplicate(box,p,x,z){
  return old.some(q=>overlaps(q.box,box)&&(inside(q.p,x,z)||q.p.some(([a,c])=>inside(p,a,c))||(api.fullCity&&p.some(([a,c])=>inside(q.p,a,c)))))
 }
 // Does a tree, a fence or a pole make way? The world knows its years and its changes.
 // true: it is not there. {at,height,width,turn}: it was changed.
 const asks=(g,c)=>api.missing?(kind,at,about,id)=>{
  const is=api.missing(id||thingKey(kind,at))
  if(is?.at){const r=(is.width||4)/2+2,b=[is.at[0]-r,is.at[1]-r,is.at[0]+r,is.at[1]+r];g.box=g.box.map((v,i)=>i<2?min(v,b[i]):max(v,b[i]))}
  return is
 }:null
 const solids=new Map()
 let netNow=null
 function discard(cell){
  cell.ctrl?.abort();cell.ctrl=null
  for(const g of cell.groups||[])for(const k of ['base','near'])if(g[k]?.b)api.free(g[k].b)
  cell.groups=null;cell.road=null;cell.walk=null;cell.asphalt=null;cell.streets=null;cell.stale=false
  if(job?.c===cell)job=null
  forget()
 }
 let visible=[],job=null,last={}
 // What is solid somewhere has changed.
 function forget(){solids.clear();last={};away=null}
 // The houses that were carried off: [row, outline where it stands now or null in the hand, its box].
 let away=null
 function carried(){
  const moves=api.moves?.()
  if(!moves?.size)return none
  if(away?.moves===moves)return away.rows
  const rows=new Map()
  for(const c of cells)for(const g of c.groups||[])for(const row of g.rows)if(row[0]==='b'){
   const m=moves.get(partOf(row)[0]),p=m?.put&&row[4].map(m.put)
   if(!m)continue
   rows.set(row,p?{p,box:bounds(p)}:null)
   if(p)g.box=g.box.map((v,i)=>i<2?min(v,bounds(p)[i]):max(v,bounds(p)[i]))
  }
  away={moves,rows}
  return rows
 }
 // Solid pieces near a place. A moving car asks hundreds of times in a frame, so the answer
 // for a square of 8 m is kept until some piece appears or goes.
 function hardNear(x,z){
  const i=Math.floor(x/8),j=Math.floor(z/8),key=i*65536+j
  let list=solids.get(key)
  if(!list){
   list=[]
   // A street of a section is one thing and may be 500 m long: where it is drawn counts, not where it is written down.
   for(const c of cells)for(const g of c.groups||[])for(const k of ['base','near']){
    const q=g[k]?.hard&&g[k].room
    if(q&&distance([q[0],q[2],q[3],q[5]],i*8+4,j*8+4)<9)list.push(g[k].hard)
   }
   if(solids.size>400)solids.clear()
   solids.set(key,list)
  }
  return list
 }
 async function load(cell){
  const ctrl=cell.ctrl=new AbortController()
  const timeout=setTimeout(()=>ctrl.abort(),18000)
  try{
   // own.only: the land, the roads and the houses are somebody else's here, only the things of the streets are drawn.
   const rows=own?.only?[]:cfg.local.includes(cell.key)?
    await (await fetch(new URL(cell.key+'.json',import.meta.url),{signal:ctrl.signal})).json():
    await download(cell,ctrl.signal)
   if(cell.ctrl!==ctrl||ctrl.signal.aborted)return
   const groups=new Map()
   if(cell.only)for(let i=rows.length;i--;)if(rows[i][0]!==cell.only||!rows[i][4].some(([x,z])=>x<=-1049||api.quarter?.(x,z)))rows.splice(i,1)
   // A road that is not there in this year is no road for anybody: not for the eye, the trees, the walls or a driver.
   if(api.lost)for(let i=rows.length;i--;)if(rows[i][0]==='r'&&api.lost(rows[i][1],rows[i][4]))rows.splice(i,1)
   // Give the picture a turn between the long parts of the work.
   const gone=async()=>{await new Promise(r=>setTimeout(r));return cell.ctrl!==ctrl||ctrl.signal.aborted}
   if(await gone())return
   const features=film.identify(rows,cell)
   if(await gone())return
   cell.road=roadIndex(rows);cell.round=(cell.round||0)+1
   // Streets for a car. Paths and field tracks stay soft ground.
   const streets=rows.filter(r=>r[0]==='r'&&!walking(r[1])&&!['track','rail'].includes(r[1]))
   cell.asphalt=roadIndex(streets)
   cell.streets=streets.map(r=>{const [[x,z],[u,v]]=r[4],dx=u-x,dz=v-z;return {x,z,dx,dz,l2:dx*dx+dz*dz,r:(widths[r[1]]||4)/2}}).filter(e=>e.l2>.05)
   if(!archive&&cell.key===film.yardCell)features.push(film.placeYard(rows,roadAt,inside))
   if(!archive&&film.landscape&&(film.landCells.includes(cell.key)||film.touches(cell.box))){
    cell.walk=film.landscape(features,inside,roadAt,cell.box)
    features.push(...cell.walk.extra)
   }
   if(await gone())return
   // Trees being planted right now do not know the new roads yet.
   if(job?.k==='base')job=null
   // Rebuild previously rendered vegetation along a newly loaded tile edge.
   for(const c of cells)for(const g of c.groups||[]){
    if(!g.base||!g.rows.some(r=>['forest','wood','park','garden'].includes(r[0])))continue
    const [l,b,r,t]=g.box
    if(overlaps([l-12,b-12,r+12,t+12],cell.box)){
     if(g.base.b)api.free(g.base.b)
     g.base=null;forget()
    }
   }
   // The original landmarks have fixed world coordinates. Keep the palace
   // even if a map update changes the footprint used to identify it.
   if(api.fullCity&&cell.key==='9290-5593'&&!features.some(r=>r[5]==='palace')){
    features.push(['site','',0,0,[[-2123,125]],'palace'])
   }
   if(woods&&cell.only===undefined)for(const t of woods)if(t.at[0]>=cell.box[0]&&t.at[0]<cell.box[2]&&t.at[1]>=cell.box[1]&&t.at[1]<cell.box[3])features.push(['grove','',t.height,0,[t.at],t.id])
   for(const row of features){
    if(woods&&wooded(row[0])){if(!api.fullCity)continue;row[2]=1}
    if(row[0]==='skip'||api.absent?.has(row[5])||row[5]==='section:s15:b0'&&api.editedSchool?.())continue
    // Lakes that the world knows as water are drawn there.
    if(row[0]==='lake'&&api.lake?.(...within(row[4])))continue
    const p=row[4],box=bounds(p),[l,b,r,t]=box,x=(l+r)/2,z=(b+t)/2
    if(row[0]==='b'&&!row[5]){
     if(!own&&r>-1360&&duplicate(box,p,x,z))continue
     if(api.fullCity&&(inside(p,-2123,125)||inside(p,-912,-185)))continue
    }
    const key=Math.floor(x/130)+','+Math.floor(z/130)
    if(!groups.has(key))groups.set(key,{key,box:box.slice(),rows:[],walls:[]})
    const g=groups.get(key)
    g.rows.push(row)
    if(row[0]==='b'&&row[3]<1.8)g.walls.push({p,box,row})
    g.box=g.box.map((v,i)=>i<2?min(v,box[i]):max(v,box[i]))
   }
   // Loaded again: the old picture stays until the new one is drawn.
   for(const g of cell.groups||[]){
    const next=groups.get(g.key)
    if(job?.g===g)job=null
    for(const k of ['base','near'])if(g[k]){if(next){next[k]=g[k];next[k].old=true}else if(g[k].b)api.free(g[k].b)}
   }
   cell.groups=[...groups.values()];forget()
   api.onWallsReady?.(cell.box)
   cell.failed=0
  }catch(e){
   if(cell.ctrl===ctrl){console.warn(own?.name||'Новий Розділ',cell.key,e);cell.failed=Date.now()+30000;cell.stale=!!cell.groups}
  }finally{
   clearTimeout(timeout)
   if(cell.ctrl===ctrl){cell.ctrl=null;api.refresh()}
  }
 }
 return {
  // Other buildings stand in another year: everything is asked again.
  reset(){for(const c of cells)discard(c)},
  asphalt:(x,z)=>cells.some(c=>c.asphalt&&distance(c.box,x,z)<12&&c.asphalt(x,z,.3)),
  // All roads that the autopilot can take now. The same answer until another part of the town is loaded.
  net(roads){
   const key=cells.filter(c=>c.streets).map(c=>c.key+':'+c.round).join()
   if(netNow?.key!==key)netNow={key,lines:net(roads,cells.flatMap(c=>c.streets||[]))}
   return netNow.lines
  },
  // Pieces of the streets around a place, for a car that looks for the road.
  streets:(x,z,r)=>cells.flatMap(c=>c.streets&&distance(c.box,x,z)<r?c.streets.filter(e=>hypot(e.x+e.dx/2-x,e.z+e.dz/2-z)<r+Math.sqrt(e.l2)/2):[]),
  roadAt:(x,z,r)=>!archive&&film.local(x,z,21)||roadAt(x,z,r),
  // Surveyed stretches list their own trees, so the estimated ones make way.
  planted:(x,z,r=45)=>!archive&&film.near(x,z,r),
  blocked(x,z){
   const moved=carried()
   for(const [row,o] of moved)if(o&&row[3]<1.8&&!distance(o.box,x,z)&&inside(o.p,x,z))return true
   return cells.some(c=>c.groups&&distance(c.box,x,z)===0&&c.groups.some(g=>!distance(g.box,x,z)&&g.walls.some(w=>!moved.has(w.row)&&!distance(w.box,x,z)&&inside(w.p,x,z))))
  },
  // Trees of the woods around a place.
  woods:(x,z,r)=>woods?woods.filter(t=>Math.abs(t.at[0]-x)<r&&Math.abs(t.at[1]-z)<r):[],
  // The nearest wall, fence or step within r between two heights: [distance, x, z away from it].
  wall(x,z,r,lo,hi,tall){
   let best=null
   for(const o of hardNear(x,z)){const w=wallIn(o,x,z,r,lo,hi,tall);if(w&&(!best||w[0]<best[0]))best=w}
   return best
  },
  // A step, a porch or a slab under the feet, not higher than top.
  floor(x,z,top){
   let best=null
   for(const o of hardNear(x,z)){const y=floorIn(o,x,z,top);if(y!==null&&(best===null||y>best))best=y}
   return best
  },
  // What a wheel stands on at a place where the land is at `land`: {y, laid}. The sections draw their streets, lawns and
  // kerbs over the land, the other streets lie as a band on it.
  under(x,z,land){
   // The height and the kind of ground are asked one after the other.
   if(x===last.x&&z===last.z&&land===last.land)return last.is
   let y=land,laid=false
   const list=hardNear(x,z),at=(u,v)=>{
    let best=null
    for(const o of list){const f={},h=floorIn(o,u,v,land+.45,f);if(h!==null&&(!best||h>best[0]))best=[h,f.laid]}
    return best
   }
   let top=list.length?at(x,z):null
   // A street and its kerb may be drawn with a crack between them. A wheel does not fall into it.
   if(!top&&list.length)for(const [u,v] of [[.35,0],[0,.35],[.25,.25],[.25,-.25]]){
    const a=at(x+u,z+v),b=a&&at(x-u,z-v)
    if(b){top=a[0]<b[0]?a:b;break}
   }
   if(top&&top[0]>y)[y,laid]=top
   // Leaves and sand drawn over a street do not make it soft.
   if(!laid&&this.asphalt(x,z)){y=max(y,land+BAND);laid=true}
   last={x,z,land,is:{y,laid}}
   return last.is
  },
  // The building at a place: {part, outline, height}, or null.
  house(x,z){
   const moved=carried(),is=row=>({part:partOf(row)[0],outline:row[4],height:row[2],row})
   for(const [row,o] of moved)if(o&&!(row[3]>2)&&!distance(o.box,x,z)&&inside(o.p,x,z))return is(row)
   for(const c of cells)if(c.groups&&distance(c.box,x,z)<80)for(const g of c.groups)if(!distance(g.box,x,z))
    for(const row of g.rows)if(row[0]==='b'&&!(row[3]>2)&&!moved.has(row)&&inside(row[4],x,z))return is(row)
   return null
  },
  // The outlines around a place, for a small plan.
  outlines(x,z,r){
   const moved=carried()
   return cells.filter(c=>c.groups&&distance(c.box,x,z)<r).flatMap(c=>c.groups.filter(g=>distance(g.box,x,z)<r).flatMap(g=>g.rows.filter(q=>q[0]==='b'&&moved.get(q)!==null).map(q=>moved.get(q)?.p||q[4])))
  },
  // Its own points as they were surveyed or filmed: [far, near].
  model({row}){
   const run=detail=>{const s=meshSteps([row],api.ground,detail,roadAt);let r;while(!(r=s.next()).done);return r.value}
   return [run(false),run(true)]
  },
  // A whole building as it is drawn on its own place: {lists: [points], outline}, or null before it is read.
  piece(part){
   const rows=new Set(cells.flatMap(c=>c.groups||[]).flatMap(g=>g.rows).filter(r=>r[0]==='b'&&partOf(r)[0]===part))
   if(!rows.size)return null
   const c=cells.find(c=>c.groups?.some(g=>g.rows.some(r=>rows.has(r)))),run=detail=>{const s=build([...rows],api.plan,null,null,api.ground,detail,roadAt,c.walk);let r;while(!(r=s.next()).done);return r.value.a}
   return {lists:[run(false),run(true)],outline:[...rows].flatMap(r=>r[4])}
  },
  // Roads inside these boxes came or went: their squares are read again.
  repave(boxes){
   for(const c of cells)if(boxes.some(b=>overlaps(b,c.box))){if(c.ctrl)discard(c);else c.stale=!!c.groups}
   api.refresh()
  },
  // Somebody changed a house or a thing: its block is drawn again. at: the place of a tree that has no part.
  redraw(part,at){
   const of=r=>r[0]==='b'?partOf(r)[0]===part:r[5]===part||!!at&&r[0]==='avenue'&&hypot(r[4][0][0]-at[0],r[4][0][1]-at[1])<.2
   for(const c of cells)for(const g of c.groups||[])if(!part||g.rows.some(of)){
    // The old block stays in sight until the new one is ready.
    for(const k of ['base','near'])if(g[k])g[k].old=true
    if(job?.g===g)job=null
   }
   api.refresh()
  },
  // The highest roof over a place, or null.
  roof(x,z){
   let best=null
   for(const o of hardNear(x,z)){const y=floorIn(o.tops,x,z,Infinity);if(y!==null&&(best===null||y>best))best=y}
   return best
  },
  // smooth: the milliseconds that a moving car can spare in this frame, or 0 to build without waiting. On foot a whole block at once was a jerk too.
  update(x,z,light,active,smooth=0){
   visible=[]
   if(!active){for(const c of cells)discard(c);return ''}
   const far=light?840:1450,near=light?145:240
   let todo=[],error=false,pending=false
   for(const c of cells)c.d=distance(c.box,x,z)
   cells.sort((a,b)=>a.d-b.d)
   let slots=2-cells.filter(c=>c.ctrl).length
   for(const c of cells){
    if(c.d>far+250){if(c.groups||c.ctrl)discard(c);continue}
    if(!c.groups){
     if(c.d>far)continue
     if(c.failed>Date.now()){error=true;continue}
     if(!c.ctrl&&slots>0){load(c);slots--}
     pending=true;continue
    }
    if(c.stale&&!c.ctrl&&slots>0&&!(c.failed>Date.now())){c.stale=false;load(c);slots--}
    for(const g of c.groups){
     const d=distance(g.box,x,z)
     for(const k of ['base','near']){
      const limit=k==='base'?far:near
      if(d>limit+95&&g[k]){if(g[k].b)api.free(g[k].b);g[k]=null;forget()}
      if(d>limit)continue
      if(!g[k]||g[k].old)todo.push({g,k,c,d:d+(k==='near'?90:0)})
      if(g[k]?.b)visible.push(g[k])
     }
    }
   }
   if(todo.length){
    todo.sort((a,b)=>a.d-b.d)
    const start=performance.now()
    // What was begun is finished first, if it is still wanted.
    if(job&&todo.some(t=>t.g===job.g&&t.k===job.k))todo.unshift(job)
    for(const {g,k,c} of todo){
     if(g[k]&&!g[k].old)continue
     if(job?.g!==g||job.k!==k)job={g,k,c,steps:build(g.rows,api.plan,api.moves?.(),asks(g,c),api.ground,k==='near',roadAt,c.walk)}
     let r
     while(!(r=job.steps.next()).done&&!(smooth&&performance.now()-start>smooth));
     if(!r.done){api.refresh();break}
     const {a,hard,room}=r.value
     job=null
     if(g[k]?.b){visible=visible.filter(t=>t!==g[k]);api.free(g[k].b)}
     g[k]={replaces:k==='base'&&g.rows.some(r=>r[5]==='section:s15:b0'),b:a.length?api.buf(a):null,n:a.length/7,hard,room}
     forget()
     if(g[k].b)visible.push(g[k])
     api.refresh()
     if(performance.now()-start>(smooth||4))break
    }
   }
   return error?'Дані міста завантажено не повністю':pending?'Завантажую '+(own?.name||'Новий Розділ')+'…':''
  },
  nearReady(x,z){
   return cells.some(c=>c.groups&&distance(c.box,x,z)===0&&
    c.groups.every(g=>distance(g.box,x,z)>150||g.base))
  },
  // Are all streets of the sections in this square drawn?
  laid(x,z,r){
   const box=[x-r,z-r,x+r,z+r],list=cells.filter(c=>overlaps(c.box,box))
   return list.length>0&&list.every(c=>c.groups&&c.groups.every(g=>g.base||!overlaps(g.box,box)))
  },
  schoolVisible(){return visible.some(t=>t.replaces)},
  // seen(box): is any of it in the picture? What is behind the back or beside it costs as much as what is in sight.
  draw(seen=()=>true){for(const t of visible)if(seen(t.room))api.draw(t.b,t.n)}
 }
}
