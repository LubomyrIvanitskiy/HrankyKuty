// Coordinates are local metres, y is the sole, never the camera.
// A new cast member needs only x,z. Run behaviour inside physics.tick(all,dt,fn).
// Do not overwrite y in render code. Optional body: {height,radius,step,swim,meets}.
// The world is a list of solids. A new kind of thing (a house, a fence, a town) joins it once with
// solids.add(name,source), and every body meets it. A source has any of
//  wall(x,z,r,lo,hi,tall): [distance, x, z away from the wall] or null. Inside of a thing the distance is negative.
//  floor(x,z,top): the height of a step or a slab under the feet, not above top, or null.
//  roof(x,z): the highest surface over a place, or null: a ladder leans on its edge and a person walks on it.
// A body says what stops it in "meets"; how it moves is its own matter.
globalThis.VillagePhysics=(()=>{
 const {min,max,abs,hypot,sin,cos,PI,ceil,floor:whole,sqrt}=Math
 const G=9.81
 const walker={height:1.72,radius:.27,step:.65}
 const player={...walker,height:1.25} // can crouch
 const CELL=8,ROOM=1.1
 function cells(){
  const at=new Map()
  return {
   put(x0,z0,x1,z1,item){
    for(let i=whole((x0-ROOM)/CELL);i<=whole((x1+ROOM)/CELL);i++)for(let j=whole((z0-ROOM)/CELL);j<=whole((z1+ROOM)/CELL);j++){
     const key=i*65536+j,list=at.get(key)
     if(list)list.push(item);else at.set(key,[item])
    }
   },
   get:(x,z)=>at.get(whole(x/CELL)*65536+whole(z/CELL))
  }
 }
 // Closed outlines, such as houses. They reach from the ground to the sky.
 function outlines(rings){
  const grid=cells()
  for(const ring of rings){
   const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
   grid.put(min(...x),min(...z),max(...x),max(...z),ring)
  }
  return {wall(x,z,r){
   let out=null
   for(const ring of grid.get(x,z)||[]){
    let inside=false,best=Infinity,nx=0,nz=0
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
     const [a,b]=ring[j],[c,d]=ring[i],u=c-a,v=d-b
     if((b>z)!==(d>z)&&x<a+(z-b)*u/v)inside=!inside
     const t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),p=x-a-u*t,q=z-b-v*t,e=p*p+q*q
     if(e<best){best=e;nx=p;nz=q}
    }
    if(!inside&&best>=r*r)continue
    const l=sqrt(best),k=(inside?-1:1)/(l||1),d=inside?-l:l
    if(!out||d<out[0])out=[d,nx*k,nz*k]
   }
   return out
  }}
 }
 // Open lines, such as fences.
 function lines(list){
  const grid=cells()
  for(const line of list)for(let k=1;k<line.length;k++){
   const [a,b]=line[k-1],[c,d]=line[k]
   grid.put(min(a,c),min(b,d),max(a,c),max(b,d),[a,b,c-a,d-b])
  }
  return {wall(x,z,r){
   let best=r*r,out=null
   for(const [a,b,u,v] of grid.get(x,z)||[]){
    const t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),p=x-a-u*t,q=z-b-v*t,e=p*p+q*q
    if(e<best){best=e;const d=sqrt(e);out=[d,p/(d||1),q/(d||1)]}
   }
   return out
  }}
 }
 // Kerbs and steps lower than this stop nobody.
 const LOW=.45
 // The part of the body that meets a wall: from the knee to just below the top of the head.
 const reach=(b,y)=>[y+b.step*.72,y+b.height-.07]
 function solids(){
  const list=new Map()
  function wall(x,z,r,lo,hi,meets,tall=LOW){
   let best=null
   for(const [name,source] of list)if(source.wall&&(!meets||meets.includes(name))){
    const w=source.wall(x,z,r,lo,hi,tall)
    if(w&&(!best||w[0]<best[0]))best=w
   }
   return best
  }
  // May a body at height y go from one place to the next? Whoever already stands too close may go away.
  // firm: things that hold even then.
  function blocks(x,z,u,w,b,y,firm){
   const [lo,hi]=reach(b,y),close=hypot(u-x,w-z)<1
   for(const [name,source] of list)if(source.wall&&(!b.meets||b.meets.includes(name))){
    const next=source.wall(u,w,b.radius,lo,hi,LOW)
    if(!next)continue
    if(!close||firm?.includes(name))return true
    const now=source.wall(x,z,b.radius,lo,hi,LOW)
    if(!now||next[0]<now[0]-1e-7)return true
   }
   return false
  }
  function floor(x,z,top){
   let best=null
   for(const source of list.values()){
    const y=source.floor?.(x,z,top)??null
    if(y!==null&&(best===null||y>best))best=y
   }
   return best
  }
  function roof(x,z){
   let best=null
   for(const source of list.values()){
    const y=source.roof?.(x,z)??null
    if(y!==null&&(best===null||y>best))best=y
   }
   return best
  }
  return {add(name,source){list.set(name,source);return this},wall,blocks,floor,roof}
 }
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
 const gravity=(v,dt)=>max(-40,v-G*dt)
 const circle=Array.from({length:8},(_,i)=>[sin(i*PI/4),cos(i*PI/4)])
 function create({field,ground,solids:world,meets,wall,water,observer,tunnel:T=globalThis.VillageTunnel}){
  const states=new WeakMap()
  // The land, or a step that the body can climb onto from its height.
  const support=(x,z,y,b)=>{
   const top=ground(x,z),step=world?.floor(x,z,y+b.step*.72)??null
   return step===null?top:max(top,step)
  }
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
   const s={x:p.x,z:p.z,y:p.level??top,v:0,body:{meets:typeof meets==='function'?meets(p):meets,...body(p)}}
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
     if(!underground&&(u!==px||w!==pz)){
      if(wall&&wall(u,w,b.radius)&&!wall(px,pz,b.radius))return null
      if(world?.blocks(px,pz,u,w,b,s.y))return null
     }
     return near?passage(px,s.y,pz,u,w,b):support(u,w,s.y,b)
    }
    let target=allowed(x,z)
    if(target===null){
     s.blocked=true
     // Along the wall, where that is a real part of the way.
     const part=.3*hypot(dx,dz)
     if(abs(dx)>part&&dz&&(target=allowed(x,pz))!==null)z=pz
     else if(abs(dz)>part&&dx&&(target=allowed(px,z))!==null)x=px
     else{
      // Past a corner that stands askew: a little to the side of the wanted way, and on by the side once chosen.
      const k=s.side||1
      for(const a of [.5*k,k,1.4*k,-.5*k,-k,-1.4*k]){
       const c=cos(a)/n,q=sin(a)/n,u=px+cos(a)*(dx*c+dz*q),w=pz+cos(a)*(dz*c-dx*q)
       if((target=allowed(u,w))!==null){x=u;z=w;s.side=Math.sign(a);break}
      }
      if(target===null){x=px;z=pz;target=floor(px,s.y,pz,b.step)}
     }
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
 return {create,solids,outlines,lines,body,G}
})()
