// Metres, seconds and radians in the map's local east / north frame.
globalThis.VillageMotor=(()=>{
 const {sin,cos,abs,hypot,atan2,exp,min,max}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const approach=(x,to,k)=>x+clamp(to-x,-k,k)
 const key=(x,z)=>Math.floor(x/24)+4096*Math.floor(z/24)
 const smooth=t=>t*t*(3-2*t)
 // Read the ground shader's bare-soil and path masks once. Keep a 1 MiB
 // signed grid, rather than the full RGBA texture. Coordinates are metres.
 function soilMap(pixels){
  const grid=new Int8Array(1024*1024)
  for(let j=0,k=0;j<2048;j+=2)for(let i=0;i<2048;i+=2){
   const a=(j*2048+i)*4,b=a+8192
   const soil=pixels[a]+pixels[a+4]+pixels[b]+pixels[b+4]
   const path=pixels[a+3]+pixels[a+7]+pixels[b+3]+pixels[b+7]
   grid[k++]=Math.round(clamp((soil-1.4*path)/6,-127,127))
  }
  return (x,z)=>{
   const u=x/3+511.5,v=z/3+424.5
   if(u<0||u>=1023||v<0||v>=1023)return 0
   const i=Math.floor(u),j=Math.floor(v),a=i+j*1024,s=u-i,t=v-j
   return ((grid[a]*(1-s)+grid[a+1]*s)*(1-t)+(grid[a+1024]*(1-s)+grid[a+1025]*s)*t)/127
  }
 }
 // Small-scale relief belongs to the ground, never to the frame clock.
 // Both axles therefore cross the same bumps, even in reverse.
 function sample(i,j){
  let n=Math.imul(i,1597334677)^Math.imul(j,3812015801)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  return (n^(n>>>15))/2147483648
 }
 function bumps(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j)
  return (sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-v)+(sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*v
 }
 function create({roads,metadata,footprints,terrain,roadHeight,soil=()=>0,paved=()=>false,hollow,bank,inside=()=>false,extra,streets=()=>[]}){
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
  function ground(x,z,e=road(x,z)){
   if(!e)return terrain(x,z)
   if(e.bridge){
    const t=project(x,z,e)
    return e.low+(e.high-e.low)*t+.21+.68*sin(Math.PI*t)
   }
   const base=terrain(x,z),rise=max(0,roadHeight(x,z)+.14-base)
   const inside=e.r-Math.sqrt(distance2(x,z,e,project(x,z,e)))
   return base+rise*smooth(min(1,inside/.38))
  }
  // Under the ground a place has more than one floor: the height of the car chooses. hollow(x,z,y,land)
  // gives the floor, bank(x,z,y,r) the way out of a wall of earth.
  let level=null
  const deep=(x,z,y,e)=>{const g=ground(x,z,e);return hollow?hollow(x,z,level??y,g):g}
  // Closest point on a footprint. Five overlapping discs sweep the chassis.
  function contact(x,z,r){
   if((abs(x)>1900-r||abs(z)>1600-r)&&!inside(x,z))return abs(x)>1900-r?[-Math.sign(x),0]:[0,-Math.sign(z)]
   const more=extra?.(x,z,r)
   if(more)return more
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
   const spacing=(2.28-halfWidth)/2
   const dx=spacing*sin(a),dz=spacing*cos(a)
   for(let i=-2;i<=2;i++){
    const u=x+i*dx,v=z+i*dz,y=level??car.y+i*spacing*(car.F?.[1]||0),under=bank?.(u,v,y,halfWidth)
    if(under)return under
    // Houses stand on the land, not in the earth below them.
    const h=!(hollow&&terrain(u,v)-y>2.4)&&contact(u,v,halfWidth)
    if(h)return h
   }
  }
  // R, U and F are the chassis right, up and forward axes in map coordinates.
  // Forces and inertias below are per unit mass. y is COM height minus cg.
  const cg=.48,halfWidth=.825,half=1.24,track=.76,gravity=9.81,Ip=1.34,Ir=.41
  // Keep 35 cm to the edge on single-track roads, centre each lane on wider ones.
  function laneOffset(width){return width>=4.6?width/4:max(0,width/2-halfWidth-.35)}
  const wheels=[],hull=[]
  for(const x of [-track,track]){
   for(const z of [-half,half])wheels.push({x,z,h:0})
   for(const z of [-1.84,0,1.84])hull.push([x,.19-cg,z])
   for(const z of [-1.06,.86])hull.push([x*.88,1.45-cg,z])
   for(const z of [-1.65,1.65])hull.push([x,.82-cg,z])
  }
  const car={}
  function rotate(a,b,angle){
   const s=sin(angle),c=cos(angle)
   for(let i=0;i<3;i++){
    const u=a[i],v=b[i]
    a[i]=u*c+v*s;b[i]=v*c-u*s
   }
  }
  function wheelHeight(c,w,dt){
   const {R,U,F}=c
   const x=c.x+w.x*R[0]+w.z*F[0]-cg*U[0],z=c.z+w.x*R[2]+w.z*F[2]-cg*U[2]
   const e=road(x,z)
   w.base=deep(x,z,c.y+w.x*R[1]+w.z*F[1],e)
   w.drag=0
   if(e?!e.dirt||e.bridge:paved(x,z)){w.relief=0;return w.base}
   const cover=e?0:clamp(soil(x,z),-1,1),ploughed=max(0,cover)
   const strength=e ? .28 : 1+.55*ploughed+.7*min(0,cover)
   // Long undulations rock the body, shorter clods work the suspension.
   const hollows=bumps(.32*x+.13*z,.32*z-.13*x)
   const clods=bumps(x*1.17-24,z*1.17+17)
   const ridges=ploughed?sin(8.2*(x+.024*z)+1.2*hollows+.4*sin(z*.71)):0
   w.drag=e ? .5 : 1+.95*ploughed+.7*min(0,cover)
   // Tyre flex filters fast bumps without smoothing the actual slope.
   const relief=strength*(.08*hollows+.029*clods)+ploughed*.026*ridges
   w.relief=dt?w.relief+(relief-w.relief)*(1-exp(-dt/.037)):relief
   return w.base+w.relief
  }
  // Preserve the chosen heading. A nearby free centre is allowed only if
  // the exact pose would overlap a building, water or an unsafe slope.
  function fits(u,v,a,blocked,steep=.7){
   if(!blocked)return !hit(u,v,a)
   const s=sin(a),b=cos(a)
   if(hit(u,v,a)||blocked(u,v))return false
   const h=deep(u,v)
   for(const w of wheels){
    const px=u+w.x*b+w.z*s,pz=v-w.x*s+w.z*b
    if(blocked(px,pz)||abs(deep(px,pz)-h)>steep)return false
   }
   return true
  }
  function place(x,z,a,blocked=()=>false,steep){
   for(let i=0;i<=24;i++){
    const n=i?max(12,4*i):1
    for(let j=0;j<n;j++){
     const t=a+j*2*Math.PI/n,u=x+.25*i*sin(t),v=z+.25*i*cos(t)
     if(fits(u,v,a,blocked,steep))return park({x:u,z:v,y:deep(u,v),a})
    }
   }
   return false
  }
  // The same, but from a floor under the ground.
  function descend(y,...at){level=y;try{return place(...at)}finally{level=null}}
  function spawn(x,z,facing,blocked){
   let best=Infinity,spot
   for(const e of [...segments,...streets(x,z)]){
    const t=project(x,z,e)
    if(distance2(x,z,e,t)>=best)continue
    let a=atan2(e.dx,e.dz)
    if(cos(a-facing)<0)a+=Math.PI
    const offset=laneOffset(2*e.r)
    const waterTest=blocked&&e.bridge?()=>false:blocked
    function tryPoint(p){
     const d=distance2(x,z,e,p)
     if(d>=best)return true
     const u=e.x+e.dx*p,v=e.z+e.dz*p
     for(const shift of [offset,offset*.5,0]){
      const px=u+shift*cos(a),pz=v-shift*sin(a)
      if(!fits(px,pz,a,waterTest))continue
      spot={x:px,z:pz,y:ground(px,pz),a};best=d
      return true
     }
     return false
    }
    if(tryPoint(t)||!blocked)continue
    // A blocked projection does not disqualify the entire street. Search
    // outwards along this segment until the best known distance is exceeded.
    const length=Math.sqrt(e.l2)
    for(const sign of [-1,1]){
     const limit=(sign<0?t:1-t)*length
     for(let j=0;j<limit;j++){
      if(tryPoint(t+sign*min(j+1,limit)/length))break
     }
    }
   }
   return spot?park(spot):false
  }
  function park(spot){
   const s=sin(spot.a),b=cos(spot.a)
   Object.assign(car,spot,{R:[b,0,-s],U:[0,1,0],F:[s,0,b],vx:0,vz:0,vy:0,yaw:0,steer:0,
    speed:0,rollRate:0,pitchRate:0,spin:0,wheelRate:0,slip:0,travel:[0,0,0,0],brake:false,clock:0,crash:0,airTime:0,contacts:4,overturned:false})
   const {R,U,F}=car
   const heights=wheels.map(w=>wheelHeight(car,w))
   rotate(F,U,Math.atan((heights[1]+heights[3]-heights[0]-heights[2])/(4*half)))
   rotate(R,U,Math.atan((heights[2]+heights[3]-heights[0]-heights[1])/(4*track)))
   car.y=wheels.reduce((sum,w)=>sum+(w.h=wheelHeight(car,w)),0)/4+cg*(U[1]-1)
   return true
  }
  // Unilateral spring/damper forces. Damping acts on wheel travel relative
  // to the terrain, so climbing a ramp builds vertical speed.
  function suspension(c,dt){
   const {R,U,F}=c
   let load=0,pitch=0,roll=0
   c.resistance=0
   c.contacts=0
   for(const [i,w] of wheels.entries()){
    const h=wheelHeight(c,w,dt),dh=clamp((h-w.h)/dt,-16,16)
    w.h=h
    c.resistance+=w.drag*.25
    const compression=h-c.y-cg*(1-U[1])-w.x*R[1]-w.z*F[1]
    c.travel[i]=clamp(compression,-.115,.095)
    if(compression<-.13||U[1]<.18)continue
    const p=w.z*U[1]+cg*F[1],r=w.x*U[1]+cg*R[1]
    const rate=dh-c.vy-p*c.pitchRate-r*c.rollRate
    const force=clamp(gravity/4+28*compression+3.7*rate+210*max(0,compression-.105),0,45)
    if(force<=0)continue
    c.jolt=max(c.jolt,force-gravity/4)
    c.contacts++
    load+=force;pitch+=force*p;roll+=force*r
   }
   if(load&&c.airTime>.075)c.landing=max(c.landing,-c.vy)
   c.vy+=(load-gravity)*dt
   c.pitchRate+=dt*pitch/Ip;c.rollRate+=dt*roll/Ir
   return load
  }
  // Contact impulses on sills, bumpers and roof. Include the angular
  // velocity at the contact point and the moment of ground friction.
  function bodyContact(c,dt){
   const {R,U,F}=c
   let depth=0,touch=false
   for(const [x,y,z] of hull){
    if(U[1]>.84&&y>0)continue
    const dx=x*R[0]+y*U[0]+z*F[0],dz=x*R[2]+y*U[2]+z*F[2]
    const dy=x*R[1]+y*U[1]+z*F[1]
    const gap=c.y+cg+dy-deep(c.x+dx,c.z+dz,c.y+cg+dy)
    if(gap>.002)continue
    touch=true
    depth=max(depth,-gap)
    const p=z*U[1]-y*F[1],r=x*U[1]-y*R[1]
    const vn=c.vy+p*c.pitchRate+r*c.rollRate
    if(vn>=0)continue
    const j=-(vn< -2?1.12:1)*vn/(1+p*p/Ip+r*r/Ir)
    c.vy+=j;c.pitchRate+=j*p/Ip;c.rollRate+=j*r/Ir
    const k=min(1,.57*j/(hypot(c.vx,c.vz)||1))
    const ax=-k*c.vx,az=-k*c.vz
    c.vx+=ax;c.vz+=az
    c.pitchRate+=((z*U[0]-y*F[0])*ax+(z*U[2]-y*F[2])*az)/Ip
    c.rollRate+=((x*U[0]-y*R[0])*ax+(x*U[2]-y*R[2])*az)/Ir
    c.impact=max(c.impact,-vn)
    if(vn< -3)c.crash=.25
   }
   if(touch){
    c.y+=depth*.82
    const damp=exp(-dt*3)
    c.pitchRate*=damp;c.rollRate*=damp;c.yaw*=damp
   }
   return touch
  }
  // weather: the share of dry grip, one number or [asphalt, dirt road, field].
  function step(dt,input,weather){
   const c=car,{R,U,F}=c,s=sin(c.a),b=cos(c.a),e=road(c.x,c.z)
   const f=c.vx*s+c.vz*b,side=c.vx*b-c.vz*s,v=abs(f)
   const load=suspension(c,dt),soft=c.resistance
   const firm=e?!e.dirt:paved(c.x,c.z)
   const grip=(weather[firm?0:e?1:2]??weather)*max(.39,(firm?1:e?.77:.56)-.14*max(0,soft-1))
   const gas=+!!input.gas,stop=+!!input.stop,hand=input.hand
   // Read-only cues for engine load and tyre noise, including autopilot.
   c.track=firm?'paved':e?'dirt':'field'
   c.demand=input.hold?0:input.accel==null?gas-stop:clamp(input.accel/4,-1,1)
   c.brake=!!(hand||stop&&f>0||gas&&f<0)
   c.steer=approach(c.steer,input.steer??(+!!input.right- +!!input.left),dt*4.8)
   c.crash=max(0,c.crash-dt)
   let spin=0
   if(load>0){
    const traction=min(1.45,load/gravity)
    const steer=c.steer*(.075+.55/(1+.021*v*v))
    const rate=clamp(f*Math.tan(steer)/(2*half),-1.5,1.5)*(hand?1.68:1)
    const power=gas-stop
    const grade=clamp((wheels[1].base+wheels[3].base-wheels[0].base-wheels[2].base)/(4*half),-.8,.8)
    const cross=clamp((wheels[2].base+wheels[3].base-wheels[0].base-wheels[1].base)/(4*track),-.8,.8)
    // The engine asks, the ground gives. Uphill the driven front wheels are lighter, and what
    // they cannot pass on spins them: the car digs, holds the side worse and its nose wanders.
    const push=power*(power>0?10.5:4.8)*max(0,1-v/(power>0?58:11))
    const hold=load*grip*(1.05-(power>0?1.3*max(0,grade):0))
    if(input.accel==null&&power*f> -2&&abs(push)>hold)spin=1-max(0,hold)/abs(push)
    c.slip+=(spin-c.slip)*(1-exp(-dt*7))
    const loose=clamp((c.slip-.3)/.4,0,1),wander=loose*bumps(c.spin*.045,7.3)*(.15+.85*clamp(grade*power/.15,0,1))
    c.yaw+=(rate*(1-.35*loose)+.55*wander-c.yaw)*(1-exp(-dt*(hand?5:9)*min(1,traction)))
    let speed=f
    if(input.accel!=null)speed+=dt*input.accel*traction
    else if(power*f<=-2||power*f<0&&!c.slip)speed=approach(f,0,dt*13*grip*traction)
    else if(power)speed+=dt*clamp(push,-max(0,hold),max(0,hold))
    const tireAccel=(speed-f)/dt
    speed-=dt*load*grade
    // Rolling resistance rises progressively as each wheel leaves the road.
    const drag=.32+.42*soft+(.002+.006*soft)*v*v
    speed=approach(speed,0,dt*((hand?6:0)+drag)*traction)
    if(input.hold||(!power&&input.accel==null&&v<.14&&abs(grade)<.2))speed=0
    const slip=side-cross*load*dt
    const limit=load*grip*(hand?.48:1.06-.62*loose)
    const lateral=clamp(-slip*(hand?1.25:12-8*loose)*grip+2.4*loose*wander,-limit,limit)
    const slide=abs(slip)<.1&&v<.14&&abs(cross)<.2?0:slip+dt*lateral
    c.vx=s*speed+b*slide;c.vz=b*speed-s*slide
    c.pitchRate+=tireAccel*cg*dt/Ip
    // Use net lateral acceleration. The tyres also counter gravity on a bank.
    c.rollRate+=(lateral-cross*load)*cg*dt/Ir
   }
   const x=c.x+c.vx*dt,z=c.z+c.vz*dt
   const normal=hit(x,z,c.a+c.yaw*dt)
   if(normal){
    const [nx,nz]=normal,impact=min(0,c.vx*nx+c.vz*nz)
    c.vx=(c.vx-1.28*impact*nx)*.8;c.vz=(c.vz-1.28*impact*nz)*.8
    c.impact=max(c.impact,-impact)
    if(impact< -3)c.crash=.22
    c.yaw=0
   }else{c.x=x;c.z=z}
   c.y+=dt*c.vy
   const turn=c.yaw*dt,ct=cos(turn),st=sin(turn)
   for(const axis of [R,U,F]){
    const x=axis[0],z=axis[2]
    axis[0]=ct*x+st*z;axis[2]=ct*z-st*x
   }
   // A bank or a ditch may throw the car up, but it lands on its wheels unless it was already on its side.
   if(U[1]>.45&&c.contacts<3&&!c.track.startsWith('p')){
    const tipped=U[1]<.85,calm=1-exp(-dt*(tipped?9:3)),back=tipped?3.6:0
    c.pitchRate-=calm*(c.pitchRate+back*F[1]);if(abs(R[1])<.45)c.rollRate-=calm*(c.rollRate+back*R[1])
   }
   c.pitchRate=clamp(c.pitchRate,-10,10);c.rollRate=clamp(c.rollRate,-14,14)
   rotate(F,U,c.pitchRate*dt);rotate(R,U,c.rollRate*dt)
   if(hypot(F[0],F[2])>.01)c.a=atan2(F[0],F[2])
   const scraping=bodyContact(c,dt)
   c.overturned=U[1]<.28
   c.airTime=load||scraping?0:c.airTime+dt
   c.speed=c.vx*sin(c.a)+c.vz*cos(c.a)
   if(!load)c.slip=0
   if(load)c.wheelRate=(c.speed+Math.sign(gas-stop)*9*c.slip)/.295
   else c.wheelRate*=exp(-dt*(c.brake?12:.16))
   c.spin+=dt*c.wheelRate
   c.label=e?.name||(e?e.dirt?'Ґрунтова дорога':'Дорога':firm?'Асфальт':'Бездоріжжя')
  }
  function advance(delta,input,weather=1){
   // Preserve brief impacts across all physics substeps of this audio frame.
   car.jolt=car.landing=car.impact=0
   // The whole time of the frame is used up in equal steps. A remainder left for the next frame
   // would move the car by one step in this frame and by three in the next one, and it would jerk.
   car.clock+=clamp(delta,0,.18)
   const n=car.clock<1e-4?0:Math.ceil(car.clock*120-.06),h=car.clock/n
   for(let i=0;i<n;i++)step(h,input,weather)
   if(n)car.clock=0
  }
  // What lies under a wheel. Roads of old maps have no known surface: they were earth.
  const under=(x,z,old)=>{const e=road(x,z);return e?e.bridge||!(e.dirt||old)?'paved':'dirt':paved(x,z)?'paved':'field'}
  const bridge=(x,z)=>!!road(x,z)?.bridge
  return {car,spawn,place,descend,advance,ground,contact,track:under,bridge,hit,cg,laneOffset}
 }
 return {create,soilMap}
})()
