import {identify} from './landmarks.js?v=nr80'
import {grid,download} from './data.js'
import {mesh,inside} from './mesh.js?v=nr80'
const {min,max,hypot}=Math
const distance=([l,b,r,t],x,z)=>hypot(max(0,l-x,x-r),max(0,b-z,z-t))
const bounds=p=>{
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
 return [min(...xs),min(...zs),max(...xs),max(...zs)]
}
export async function create(api){
 const cfg=await (await fetch(new URL('city.json',import.meta.url))).json()
 const cells=grid(cfg.bounds)
 const old=api.houses.filter(([p])=>p.length&&p.some(([x])=>x<-1160)).map(([p])=>p)
 function discard(cell){
  cell.ctrl?.abort();cell.ctrl=null
  for(const g of cell.groups||[])for(const k of ['base','near'])if(g[k]?.b)api.free(g[k].b)
  cell.groups=null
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
   for(const row of identify(rows,cell)){
    if(row[0]==='skip'||row[5]==='school5'&&api.editedSchool?.())continue
    const p=row[4],box=bounds(p),[l,b,r,t]=box,x=(l+r)/2,z=(b+t)/2
    if(row[0]==='b'&&!row[5]&&r>-1360&&old.some(q=>inside(q,x,z)||q.some(([a,c])=>inside(p,a,c))))continue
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
      if(!g[k])todo.push({g,k,d:d+(k==='near'?90:0)})
      else if(g[k].b)visible.push(g[k])
     }
    }
   }
   if(todo.length){
    todo.sort((a,b)=>a.d-b.d)
    const start=performance.now()
    for(const {g,k} of todo){
     const a=mesh(g.rows,api.ground,k==='near')
     g[k]={replaces:k==='base'&&g.rows.some(r=>r[5]==='school5'),b:a.length?api.buf(a):null,n:a.length/7}
     if(g[k].b)visible.push(g[k])
     api.refresh()
     if(performance.now()-start>4)break
    }
   }
   return error?'Дані міста завантажено не повністю':pending?'Завантажую Новий Розділ…':''
  },
  schoolVisible(){return visible.some(t=>t.replaces)},
  draw(){for(const t of visible)api.draw(t.b,t.n)}
 }
}
