// Coordinates are local metres, y is the sole, never the camera.
// A new cast member needs only x,z. Run behaviour inside physics.tick(all,dt,fn).
// Do not overwrite y in render code. Optional body: {height,radius,step,swim}.
globalThis.VillagePhysics=(()=>{
 const {min,max,abs,hypot,sin,cos,PI,ceil}=Math
 const walker={height:1.72,radius:.27,step:.65}
 const player={...walker,height:1.25} // can crouch
 const profiles={
  dog:{height:.67,radius:.22,step:.32},cow:{height:1.58,radius:.51,step:.38},
  bird:{height:.48,radius:.15,step:.21},goose:{height:.78,radius:.2,step:.26},
  child:{height:1.2,radius:.21,step:.42}
 }
 function body(p){
  const kind=p.kind||p.look||''
  const key=kind.startsWith('cow')?'cow':kind.startsWith('goose')?'goose':/^(boy|girl)$/.test(kind)?'child':/^(hen|duck|chick|rooster|turkey|flying)/.test(kind)?'bird':kind
  return p.body?{...walker,...p.body}:Object.hasOwn(profiles,key)?profiles[key]:walker
 }
 const gravity=(v,dt)=>max(-40,v-9.8*dt)
 const circle=Array.from({length:8},(_,i)=>[sin(i*PI/4),cos(i*PI/4)])
 function create({field,ground,wall,water,observer,tunnel:T=globalThis.VillageTunnel}){
  const states=new WeakMap()
  function floor(x,y,z,up=.45,land=ground){
   const f=field()
   return f?.near(x,z)?T.footing(f,land,x,y,z,up,60):land(x,z)
  }
  function rim(x,y,z,r,land=ground){
   const f=field()
   if(!f)return {nx:0,nz:0,count:0}
   let nx=0,nz=0,count=0
   for(const [u,w] of circle)if(!T.open(f,land,x+u*r,y,z+w*r)){nx-=u;nz-=w;count++}
   return {nx,nz,count}
  }
  // Player and autonomous bodies test the same solid, including the rim of a shaft.
  function passage(px,py,pz,x,z,b,land=ground,up=b.step){
   const f=field(),top=land(x,z)
   if(!f)return top
   const here=land(px,pz)
   if(!f.near(x,z))return py<here-.4&&top>py+up?null:top
   if(py>here-.4&&f.at(x,top-.05,z)>.12&&top<=py+up)return top
   const y=floor(x,py,z,up,land)
   if(y===null||T.headroom(f,land,x,y,z,b.height+.12)<b.height-.001)return null
   const at=max(y,py-.7),low=b===player?.8:b.height*.48,high=b===player?1.3:b.height*.95
   if(y<py-.42&&T.gap(f,land,x,at+low,z)>.04&&T.gap(f,land,x,at+high,z)>.04)return y
   for(const h of [low,high]){
    const n=rim(x,at+h,z,b.radius,land).count
    if(!n)continue
    const more=T.gap(f,land,x,at+h,z)-T.gap(f,land,px,py+h,pz)
    if(more<-.004||more<.001&&n>rim(px,py+h,pz,b.radius,land).count)return null
   }
   return y
  }
  function start(p){
   const top=ground(p.x,p.z)
   const s={x:p.x,z:p.z,y:p.level??top,v:0,body:body(p)}
   states.set(p,s)
   return s
  }
  function move(p,dt){
   const s=states.get(p)||start(p)
   const f=field(),b=s.body
   // A bird already above ground clears a shaft. A bird in a cave cannot
   // take off through the roof. Landings use the ordinary support query.
   const flying=p.as==='flying'&&p.up>.12&&s.y>=ground(s.x,s.z)-.12
   if(flying){
    s.x=p.x;s.z=p.z;s.y=ground(p.x,p.z);s.v=0
    p.y=s.y+p.up;p.blocked=p.falling=false;p.waterLevel=null
    return
   }
   const dx=p.x-s.x,dz=p.z-s.z
   const n=max(1,ceil(hypot(dx,dz)/.16)),t=dt/n
   s.blocked=false
   for(let i=0;i<n;i++){
    const px=s.x,pz=s.z
    let x=px+dx/n,z=pz+dz/n
    const near=f&&(f.near(x,z)||f.near(px,pz))
    const underground=near&&s.y<ground(px,pz)-.45
    const allowed=(u,w)=>{
     if(!underground&&wall&&(u!==px||w!==pz)&&wall(u,w,b.radius)&&!wall(px,pz,b.radius))return null
     return near?passage(px,s.y,pz,u,w,b):ground(u,w)
    }
    let target=allowed(x,z)
    if(target===null){
     s.blocked=true
     if(dx&&dz&&(target=allowed(x,pz))!==null)z=pz
     else if(dx&&dz&&(target=allowed(px,z))!==null)x=px
     else{x=px;z=pz;target=floor(px,s.y,pz,b.step)}
    }
    // Edited away / filled in while occupied. A wall beside us never selects the roof.
    if(target===null)target=f&&!T.open(f,ground,x,s.y+.15,z)?ground(x,z):s.y
    s.x=x;s.z=z
    if(s.y-target>.42||s.v<0&&s.y>target){
     const v=gravity(s.v,t)
     s.y=max(target,s.y+(v+s.v)*.5*t)
     s.v=s.y<=target?0:v
    }else{s.y=target;s.v=0}
   }
   p.x=s.x;p.z=s.z;p.y=s.y
   if(p.up){
    const lift=f?.near(s.x,s.z)?max(0,T.headroom(f,ground,s.x,s.y,s.z,b.height+p.up)-b.height):p.up
    p.y+=min(lift,p.up)
   }
   p.falling=s.v<0;p.blocked=s.blocked
   if(water&&!p.as){
    const level=water(p.x,p.y,p.z)
    p.waterLevel=level
    if(b.swim&&level!=null&&level>p.y+.06)p.y=level-min(b.height*.2,.28)
   }else p.waterLevel=null
  }
  // A route may propose a destination, never a teleport through a wall.
  function tick(all,dt,intent){
   for(const p of all)if(!states.has(p))start(p)
   const result=intent?.()
   for(const p of all)move(p,dt)
   return result
  }
  function connected(p,other=observer?.()){
   if(!other)return true
   const s=states.get(p),f=field()
   const y=s?.y??p.y??ground(p.x,p.z),[x,h,z]=other
   const d=hypot(p.x-x,p.z-z)
   if(d>60||abs(y-h)>1.8+d*.72)return false
   if(!f||!f.near(x,z)&&!f.near(p.x,p.z))return true
   const a=y+min(.9,(s?.body.height??1)*.65),b=h+.85
   const n=ceil(hypot(d,a-b)/.14)
   for(let i=1;i<n;i++){
    const t=i/n,u=p.x+(x-p.x)*t,w=p.z+(z-p.z)*t
    if(f.near(u,w)&&!T.open(f,ground,u,a+(b-a)*t,w))return false
   }
   return true
  }
  function sample(p,x,z){
   const s=states.get(p)
   return s?floor(x,s.y,z,s.body.step)??s.y:ground(x,z)
  }
  const near=(x,z)=>!!field()?.near(x,z)
  return {tick,connected,ground,sample,passage,player,floor,rim,gravity,near}
 }
 return {create}
})()
