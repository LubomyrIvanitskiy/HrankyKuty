import {landscape,local} from './promenade.js?v=sv3'
import {identify} from './landmarks.js?v=sv3'
import {grid,download} from './data.js'
import {mesh,inside} from './mesh.js?v=sv3'
import {roadIndex} from './clearance.js'
import {placeYard} from './street-detail.js?v=sv3'
import {archive} from './period.js'
import {touches,near} from './sections.js?v=sv3'
const {min,max,hypot}=Math
const distance=([l,b,r,t],x,z)=>hypot(max(0,l-x,x-r),max(0,b-z,z-t))
const bounds=p=>{
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
 return [min(...xs),min(...zs),max(...xs),max(...zs)]
}
export const quarter=[-1050,-420,-690,30]
export async function create(api){
 const cfg=await (await fetch(new URL('city.json?v=sv3',import.meta.url))).json()
 // The annotation map crosses the old village cut. Keep the original
 // standalone bounds and stream only cells close to the camera.
 const cells=grid(api.fullCity?[-4900,-2100,1850,2400]:cfg.bounds)
 // The school 5 quarter lies east of the village cut. Only its buildings come from the city; roads and land stay the village's.
 if(!api.fullCity&&!archive)cells.push(...grid(quarter).map(c=>({...c,only:'b'})))
 const villageRoad=roadIndex([],api.roads)
 const roadAt=(x,z,r)=>villageRoad(x,z,r)||cells.some(c=>c.road&&
  x>c.box[0]-12&&x<c.box[2]+12&&z>c.box[1]-12&&z<c.box[3]+12&&c.road(x,z,r))
 const old=api.houses.flatMap(([p])=>p.length&&(api.fullCity||p.some(([x])=>x<-1160))?[{p,box:bounds(p)}]:[])
 const overlaps=([l,b,r,t],[u,v,w,h])=>l<=w&&r>=u&&b<=h&&t>=v
 function duplicate(box,p,x,z){
  return old.some(q=>overlaps(q.box,box)&&(inside(q.p,x,z)||q.p.some(([a,c])=>inside(p,a,c))||(api.fullCity&&p.some(([a,c])=>inside(q.p,a,c)))))
 }
 function discard(cell){
  cell.ctrl?.abort();cell.ctrl=null
  for(const g of cell.groups||[])for(const k of ['base','near'])if(g[k]?.b)api.free(g[k].b)
  cell.groups=null;cell.road=null;cell.walk=null
 }
 async function load(cell){
  const ctrl=cell.ctrl=new AbortController()
  const timeout=setTimeout(()=>ctrl.abort(),18000)
  try{
   const rows=cfg.local.includes(cell.key)?
    await (await fetch(new URL(cell.key+'.json',import.meta.url),{signal:ctrl.signal})).json():
    await download(cell,ctrl.signal)
   if(cell.ctrl!==ctrl||ctrl.signal.aborted)return
   const groups=new Map()
   if(cell.only)for(let i=rows.length;i--;)if(rows[i][0]!==cell.only)rows.splice(i,1)
   const features=identify(rows,cell)
   cell.road=roadIndex(rows)
   if(!archive&&cell.key==='9290-5593')features.push(placeYard(rows,roadAt,inside))
   if(!archive&&(['9289-5593','9290-5593'].includes(cell.key)||touches(cell.box))){
    cell.walk=landscape(features,inside,roadAt,cell.box)
    features.push(...cell.walk.extra)
   }
   // Rebuild previously rendered vegetation along a newly loaded tile edge.
   for(const c of cells)for(const g of c.groups||[]){
    if(!g.base||!g.rows.some(r=>['forest','wood','park','garden'].includes(r[0])))continue
    const [l,b,r,t]=g.box
    if(overlaps([l-12,b-12,r+12,t+12],cell.box)){
     if(g.base.b)api.free(g.base.b)
     g.base=null
    }
   }
   // The original landmarks have fixed world coordinates. Keep the palace
   // even if a map update changes the footprint used to identify it.
   if(api.fullCity&&cell.key==='9290-5593'&&!features.some(r=>r[5]==='palace')){
    features.push(['site','',0,0,[[-2123,125]],'palace'])
   }
   for(const row of features){
    if(row[0]==='skip'||row[5]==='section:s15:b0'&&api.editedSchool?.())continue
    const p=row[4],box=bounds(p),[l,b,r,t]=box,x=(l+r)/2,z=(b+t)/2
    if(row[0]==='b'&&!row[5]){
     if(r>-1360&&duplicate(box,p,x,z))continue
     if(api.fullCity&&(inside(p,-2123,125)||inside(p,-912,-185)))continue
    }
    const key=Math.floor(x/130)+','+Math.floor(z/130)
    if(!groups.has(key))groups.set(key,{box:box.slice(),rows:[],walls:[]})
    const g=groups.get(key)
    g.rows.push(row)
    if(row[0]==='b'&&row[3]<1.8)g.walls.push({p,box})
    g.box=g.box.map((v,i)=>i<2?min(v,box[i]):max(v,box[i]))
   }
   cell.groups=[...groups.values()]
   api.onWallsReady?.()
   cell.failed=0
  }catch(e){
   if(cell.ctrl===ctrl){console.warn('Новий Розділ',cell.key,e);cell.failed=Date.now()+30000}
  }finally{
   clearTimeout(timeout)
   if(cell.ctrl===ctrl){cell.ctrl=null;api.refresh()}
  }
 }
 let visible=[]
 return {
  roadAt:(x,z,r)=>!archive&&local(x,z,21)||roadAt(x,z,r),
  // Surveyed stretches list their own trees, so the estimated ones make way.
  planted:(x,z,r=45)=>!archive&&near(x,z,r),
  blocked(x,z){
   return cells.some(c=>c.groups&&distance(c.box,x,z)===0&&c.groups.some(g=>!distance(g.box,x,z)&&g.walls.some(w=>!distance(w.box,x,z)&&inside(w.p,x,z))))
  },
  update(x,z,light,active){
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
    for(const g of c.groups){
     const d=distance(g.box,x,z)
     for(const k of ['base','near']){
      const limit=k==='base'?far:near
      if(d>limit+95&&g[k]){if(g[k].b)api.free(g[k].b);g[k]=null}
      if(d>limit)continue
      if(!g[k])todo.push({g,k,c,d:d+(k==='near'?90:0)})
      else if(g[k].b)visible.push(g[k])
     }
    }
   }
   if(todo.length){
    todo.sort((a,b)=>a.d-b.d)
    const start=performance.now()
    for(const {g,k,c} of todo){
     const a=mesh(g.rows,api.ground,k==='near',roadAt,c.walk)
     g[k]={replaces:k==='base'&&g.rows.some(r=>r[5]==='section:s15:b0'),b:a.length?api.buf(a):null,n:a.length/7}
     if(g[k].b)visible.push(g[k])
     api.refresh()
     if(performance.now()-start>4)break
    }
   }
   return error?'Дані міста завантажено не повністю':pending?'Завантажую Новий Розділ…':''
  },
  nearReady(x,z){
   return cells.some(c=>c.groups&&distance(c.box,x,z)===0&&
    c.groups.every(g=>distance(g.box,x,z)>150||g.base))
  },
  schoolVisible(){return visible.some(t=>t.replaces)},
  draw(){for(const t of visible)api.draw(t.b,t.n)}
 }
}
