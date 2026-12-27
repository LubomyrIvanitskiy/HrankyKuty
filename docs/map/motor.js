// Metres, seconds and radians in the map's local east / north frame.
globalThis.VillageMotor=(()=>{
 const {sin,cos,abs,hypot,atan2,exp,min,max}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const approach=(x,to,k)=>x+clamp(to-x,-k,k)
 const key=(x,z)=>Math.floor(x/24)+4096*Math.floor(z/24)
 function create({roads,metadata,footprints,terrain,roadHeight}){
  const grid=new Map(),segments=[]
  function insert(x,z,X,Z,kind,item){
   for(let i=Math.floor(x/24);i<=Math.floor(X/24);i++)for(let j=Math.floor(z/24);j<=Math.floor(Z/24);j++){
    const k=i+4096*j
    if(!grid.has(k))grid.set(k,{roads:[],walls:[]})
    grid.get(k)[kind].push(item)
   }
  }
  for(const pts of footprints){
   const x=pts.map(p=>p[0]),z=pts.map(p=>p[1])
   insert(min(...x)-4,min(...z)-4,max(...x)+4,max(...z)+4,'walls',pts)
  }
  roads.forEach(([width,line],i)=>{
   if(width<2.4)return
   const [material,name,bridge]=metadata?.[i]||[]
   const dirt=['unpaved','dirt','compacted'].includes(material)||(!material&&width<=3)
   for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j],dx=X-x,dz=Z-z,l2=dx*dx+dz*dz
    if(l2<.05)continue
    const r=width/2,e={x,z,dx,dz,l2,r,name,dirt,bridge}
    if(bridge){e.low=terrain(x,z);e.high=terrain(X,Z)}
    segments.push(e)
    insert(min(x,X)-r,min(z,Z)-r,max(x,X)+r,max(z,Z)+r,'roads',e)
   }
  })
  function project(x,z,e){return clamp(((x-e.x)*e.dx+(z-e.z)*e.dz)/e.l2,0,1)}
  function distance2(x,z,e,t){return (x-e.x-t*e.dx)**2+(z-e.z-t*e.dz)**2}
  function road(x,z){
   let best=null,d=Infinity
   const list=grid.get(key(x,z))?.roads
   if(list)for(const e of list){
    const q=distance2(x,z,e,project(x,z,e))
    if(q<d&&q<=e.r*e.r){best=e;d=q}
   }
   return best
  }
  function ground(x,z){
   const e=road(x,z)
   if(!e)return terrain(x,z)
   if(e.bridge){
    const t=project(x,z,e)
    return e.low+(e.high-e.low)*t+.21+.68*sin(Math.PI*t)
   }
   return max(terrain(x,z),roadHeight(x,z)+.14)
  }
  // Closest point on a footprint. Three overlapping discs sweep the chassis.
  function contact(x,z,r){
   if(abs(x)>1900-r||abs(z)>1600-r)return abs(x)>1900-r?[-Math.sign(x),0]:[0,-Math.sign(z)]
   const walls=grid.get(key(x,z))?.walls
   if(!walls)return
   for(const p of walls){
    let inside=false,best=Infinity,nx,nz
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const a=p[j],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1]
     if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*dx/dz)inside=!inside
     const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1)
     const u=x-a[0]-t*dx,v=z-a[1]-t*dz,d=u*u+v*v
     if(d<best){best=d;nx=u;nz=v}
    }
    if(inside||best<r*r){
     const scale=(inside?-1:1)/(Math.sqrt(best)||1)
     return [nx*scale,nz*scale]
    }
   }
  }
  function hit(x,z,a){
   for(let i=-1;i<=1;i++){
    const h=contact(x+1.24*i*sin(a),z+1.24*i*cos(a),1.04)
    if(h)return h
   }
  }
  const car={}
  function spawn(x,z,facing){
   let best=Infinity,spot
   for(const e of segments){
    const t=project(x,z,e),d=distance2(x,z,e,t)
    if(d>=best)continue
    const u=e.x+e.dx*t,v=e.z+e.dz*t
    let a=atan2(e.dx,e.dz)
    if(cos(a-facing)<0)a+=Math.PI
    if(hit(u,v,a))continue
    spot={x:u,z:v,y:ground(u,v),a};best=d
   }
   if(!spot)return false
   Object.assign(car,spot,{vx:0,vz:0,vy:0,yaw:0,steer:0,speed:0,roll:0,pitch:0,spin:0,brake:false,clock:0,crash:0})
   return true
  }
  function step(dt,input,weather){
   const c=car,s=sin(c.a),b=cos(c.a),e=road(c.x,c.z)
   const f=c.vx*s+c.vz*b,side=c.vx*b-c.vz*s,v=abs(f)
   const grip=weather*(e?e.dirt?.77:1:.56)
   const gas=input.gas?1:0,stop=input.stop?1:0,hand=input.hand
   c.brake=!!(hand||stop&&f>0||gas&&f<0)
   c.steer=approach(c.steer,Number(input.right)-Number(input.left),dt*4.8)
   const steer=c.steer*(.075+.55/(1+.021*v*v))
   const rate=clamp(f*Math.tan(steer)/2.55,-1.5,1.5)*(hand?1.68:1)
   c.yaw+=(rate-c.yaw)*(1-exp(-dt*(hand?5:9)))
   const a=c.a+c.yaw*dt
   const front=ground(c.x+1.28*s,c.z+1.28*b),rear=ground(c.x-1.28*s,c.z-1.28*b)
   const left=ground(c.x-.8*b,c.z+.8*s),right=ground(c.x+.8*b,c.z-.8*s)
   const grade=clamp((front-rear)/2.56,-.55,.55)
   const cross=clamp((right-left)/1.6,-.55,.55)
   const bed=(front+rear+left+right)*.25
   const loaded=c.y<bed+.24
   const power=gas-stop
   let speed=f
   if(loaded){
    if(power*f<0)speed=approach(f,0,dt*13*grip)
    else if(power)speed+=power*dt*(power>0?8.1:4.8)*Math.sqrt(grip)*max(0,1-v/(power>0?42:11))
    speed-=dt*9.81*grade
    speed=approach(speed,0,dt*((hand?6:0)+(e?.32:1.1)+(e?.002:.012)*v*v))
    if(!power&&v<.14&&abs(grade)<.2)speed=0
   }
   const slide=loaded?(side-cross*dt*9.81)*exp(-dt*grip*(hand?1.25:12)):side
   c.vx=s*speed+b*slide;c.vz=b*speed-s*slide
   const x=c.x+c.vx*dt,z=c.z+c.vz*dt
   const normal=hit(x,z,a)
   c.crash=max(0,c.crash-dt)
   if(normal){
    const [nx,nz]=normal,impact=min(0,c.vx*nx+c.vz*nz)
    c.vx=(c.vx-1.28*impact*nx)*.8;c.vz=(c.vz-1.28*impact*nz)*.8
    if(impact< -3)c.crash=.22
    c.yaw=0
   }else{c.x=x;c.z=z;c.a=a}
   // Spring travel, gravity beyond the crest, and damped load transfer.
   c.vy+=dt*(loaded?190*(bed-c.y)-19*c.vy:-9.81)
   c.y+=dt*c.vy
   if(c.y<bed-.10){c.y=bed-.10;c.vy=max(0,c.vy)}
   c.pitch+=(grade+clamp((speed-f)*.45,-.07,.045)-c.pitch)*(1-exp(-dt*9))
   c.roll+=(cross-clamp(c.yaw*f*.006,-.13,.13)-c.roll)*(1-exp(-dt*9))
   c.speed=c.vx*sin(c.a)+c.vz*cos(c.a);c.spin+=dt*c.speed/.34
   c.label=e?.name||(e?e.dirt?'Ґрунтова дорога':'Дорога':'Бездоріжжя')
  }
  function advance(delta,input,weather=1){
   car.clock+=clamp(delta,0,.18)
   while(car.clock>=1/90){step(1/90,input,weather);car.clock-=1/90}
  }
  return {car,spawn,advance,ground,contact}
 }
 return {create}
})()
