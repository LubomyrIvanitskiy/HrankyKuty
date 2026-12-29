// Wagon in local metres, +Z along the drawbar, +X to the driver's right.
const {sin,cos,abs,min,max,hypot,PI,atan2}=Math
const tau=2*PI,clamp=(v,a,b)=>max(a,min(b,v))
const pace=[1.65,3.95,7.25],strides=[1.76,2.56,3.74]
const timing=[[0,.5,.75,.25],[0,.5,.5,0],[0,.14,.33,.49]]
// Pivot at the evener. Each horse travels its own arc around the turn.
function hitch(bend,side){
 return [2.27*sin(bend)+side*.63*cos(bend),1.28+2.27*cos(bend)-side*.63*sin(bend)]
}
function pair(){
 return [-1,1].map(side=>({side,phase:side<0?0:.31,yaw:0}))
}
function rein(c,s){
 const pull=s*(c.bend||0)
 return [s*.165,1.519+.042*pull,1.317-.24*pull]
}
export function createTeam({terrain,contact,wet,roads,sound}){
 const car={x:0,z:0,a:0,speed:0,steer:0,spin:0,phase:0,gait:0,travel:0,bend:0,pair:pair(),legs:[],U:[0,1,0],F:[0,0,1]}
 let home,creak=0,moving=false,turn=0,held=0,quiet=0
 function commands(dt,input){
  if(!dt)return
  quiet=max(0,quiet-dt)
  const v=car.speed,braking=input.hand||input.stop&&v>=0
  const dir=+!!input.right- +!!input.left
  if(!moving&&!braking&&abs(v)>.07&&(input.gas||v<0)){
   moving=true
   if(input.gas&&!braking&&v>0){sound?.('go');quiet=.72}
  }
  if(moving&&(braking||abs(v)<.04)){
   if(!car.blocked){sound?.('halt');quiet=.9}
   moving=false
  }
  if(dir!==turn||braking||abs(v)<.1){turn=dir;held=0;return}
  if(dir&&held>=0){
   held+=dt
   if(held>=.17&&!quiet){
    sound?.(dir>0?'right':'left')
    held=-1;quiet=1.35
   }
  }
 }
 function fits(x,z,a,bend=0){
  const s=sin(a),b=cos(a)
  let h
  for(const d of [-1.14,0,1.14,2.28,3.4,4.46]){
   const offset=max(0,d-1.28)*sin(bend)
   const u=x+d*s+b*offset,v=z+d*b-s*offset,y=terrain(u,v)
   if(contact(u,v,.99)||wet(u,v)||h!==undefined&&abs(y-h)>.63)return false
   h=y
  }
  return true
 }
 function pose(){
  const c=car,{x,z,a,speed,travel}=c,s=sin(a),b=cos(a)
  const at=(u,v)=>terrain(x+b*u+s*v,z-s*u+b*v)
  const l=at(-.77,-1),r=at(.77,-1),p=at(-.77,1),q=at(.77,1)
  const pitch=atan2(p+q-l-r,4),roll=atan2(r+q-l-p,3.08)
  const k=min(1,abs(speed)/2)
  c.y=(l+r+p+q)/4+.016*k*sin(travel*5.2)
  c.F=[s*cos(pitch),sin(pitch),b*cos(pitch)]
  const up=[-s*sin(pitch),cos(pitch),-b*sin(pitch)]
  c.R=up.map((v,i)=>[b,0,-s][i]*cos(roll)+v*sin(roll))
  c.U=up.map((v,i)=>v*cos(roll)-[b,0,-s][i]*sin(roll))
  c.vx=s*speed;c.vz=b*speed
  c.floor=(u,v)=>(at(u,v)-c.y-u*c.R[1]-v*c.F[1])/c.U[1]
 }
 function findPlace(x,z,a,checkOnly){
  for(let i=0;i<=40;i++){
   const n=i?max(12,4*i):1
   for(let j=0;j<n;j++){
    const t=a+tau*j/n,u=x+.25*i*sin(t),v=z+.25*i*cos(t)
    if(!fits(u,v,a))continue
    if(checkOnly)return true
    Object.assign(car,{x:u,z:v,a,speed:0,steer:0,spin:0,travel:0,phase:0,bend:0,pair:pair(),legs:[],blocked:false})
    moving=false;turn=held=quiet=0;home=[u,v,a];pose();return true
   }
  }
  return false
 }
 function place(x,z,a){return findPlace(x,z,a,false)}
 function spawn(x,z,a){
  let best=Infinity,spot
  for(const [,line] of roads)for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
   const X=u+t*dx,Z=v+t*dz,d=hypot(X-x,Z-z)
   if(d<best){best=d;spot=[X,Z,atan2(dx,dz)+(dx*sin(a)+dz*cos(a)<0?PI:0)]}
  }
  return (spot&&place(...spot))||(home&&place(...home))
 }
 function advance(dt,input){
  const c=car
  if(c.lastGait!==c.gait){
   c.fromGait=c.lastGait??c.gait
   c.lastGait=c.gait
   c.transition=0
  }
  c.transition=min(1,c.transition+dt*4)
  for(let left=min(dt,.2);left>0;left-=1/60){
   const h=min(left,1/60),v=c.speed,s=sin(c.a),b=cos(c.a)
   const grade=(terrain(c.x+s,c.z+b)-terrain(c.x-s,c.z-b))/2
   const steer=+!!input.right- +!!input.left
   c.steer+=clamp(steer-c.steer,-3*h,3*h)
   const target=input.hand?0:input.stop?-1:input.gas?pace[c.gait]:0
   const brake=input.hand?6:input.stop&&v>0?3.8:target?1.65:1.25
   const pull=clamp((target-v)*(input.hand?1/h:1.8),-brake,brake)
   const accel=pull-(input.hand||!target&&abs(v)<.04?0:clamp(grade*6,-2.1,2.1))
   let speed=clamp(v+accel*h,-1.3,8.6)
   if(!target&&abs(speed)<.04||target>0&&v>=0&&speed<0)speed=0
   const d=speed*h,angle=c.a+d*c.steer/(3.7+.09*speed*speed)
   const x=c.x+d*sin(angle),z=c.z+d*cos(angle)
   // The pole swings only with actual travel, never sideways at rest.
   const bend=c.bend+(.25*c.steer-c.bend)*(1-Math.exp(-abs(d)*.92))
   if(d&&!fits(x,z,angle,bend)){c.speed=0;c.blocked=true;continue}
   if(d){
    c.blocked=false
    const da=angle-c.a
    for(const horse of c.pair){
     const {side}=horse,[px,pz]=hitch(c.bend,side),[qx,qz]=hitch(bend,side)
     const dx=qx*cos(da)+qz*sin(da)-px+d*sin(da)
     const dz=qz*cos(da)-qx*sin(da)-pz+d*cos(da)
     const heading=atan2(dx*Math.sign(d),dz*Math.sign(d))
     horse.yaw+=(clamp(heading,-.89,.89)-horse.yaw)*(1-Math.exp(-h*9))
     const variation=1+side*.012+.023*sin(.94*c.travel+side*2)
     horse.phase+=Math.sign(d)*hypot(dx,dz)*variation/strides[c.gait]
    }
    c.bend=bend
   }
   c.x=x;c.z=z;c.a=angle;c.speed=speed;c.spin+=d/.5;c.travel+=d
   c.phase+=abs(d)/strides[c.gait]
   if(abs(d)>0){
    for(let i=0;i<8;i++){
     const cycle=c.pair[i>>2].phase+timing[c.gait][i%4]
     if(Number.isFinite(c.legs[i])&&Math.floor(cycle)!==Math.floor(c.legs[i]))sound?.('hoof',i,abs(speed))
     c.legs[i]=cycle
    }
    creak+=abs(d)
    if(creak>3.14){creak-=3.14;sound?.('wood',0,abs(speed))}
   }
  }
  commands(min(dt,.2),input)
  pose()
 }
 return {car,place,canPlace:(x,z,a)=>findPlace(x,z,a,true),spawn,advance,contact,cg:.88}
}

// Short filtered noise bursts for hoof impacts and a flexing wooden axle.
let audio,noise,voice,playing,serial=0
// One mono sprite, fetched only on entering wagon mode. Offsets in seconds.
const calls={go:[0,.5],halt:[.5,.72],right:[1.22,.61],left:[1.83,.84]}
const recording=typeof window==='undefined'?null:fetch(new URL('./coachman.wav?v=1',import.meta.url))
 .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
export function silenceDriver(){
 serial++
 if(playing){playing.stop();playing=null}
}
function callDriver(kind){
 if(!voice)return
 silenceDriver()
 const id=serial,started=performance.now()
 voice.then(buffer=>{
  if(!buffer||id!==serial||performance.now()-started>650||audio.state!=='running')return
  const src=playing=audio.createBufferSource()
  src.buffer=buffer
  src.connect(audio.destination)
  src.onended=()=>{if(playing===src)playing=null}
  src.start(0,...calls[kind])
 })
}
export function enableSound(){
 try{
  if(!audio){
   audio=new AudioContext()
   voice=recording?.then(bytes=>bytes&&audio.decodeAudioData(bytes)).catch(()=>null)
   noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.28),audio.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
export function sound(kind,i,speed){
 if(calls[kind])return callDriver(kind)
 if(audio?.state!=='running'||!noise)return
 const wood=kind==='wood',t=audio.currentTime,end=t+(wood?.24:.095)
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 src.buffer=noise;filter.type='bandpass';filter.Q.value=wood?27:2.7
 filter.frequency.setValueAtTime(wood?380:250+i*28,t)
 filter.frequency.exponentialRampToValueAtTime(wood?710:98,end)
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.linearRampToValueAtTime(wood?.16:.16+.035*min(speed,6),t+(wood?.06:.003))
 gain.gain.exponentialRampToValueAtTime(.0001,end)
 src.connect(filter).connect(gain).connect(audio.destination);src.start(t);src.stop(end)
}

// Reusable unit meshes. All moving parts are batched into one indexed draw.
const ball=[],tube=[],box=[]
function strip(mesh,a,b,c,d){mesh.push(a,b,c,a,c,d)}
for(let i=0;i<10;i++){
 const a=i*tau/10,b=(i+1)*tau/10
 const point=(t,y)=>[cos(t)*cos(y),sin(y),sin(t)*cos(y)]
 for(let j=0;j<6;j++){
  const u=j*PI/6-PI/2,v=u+PI/6
  strip(ball,point(a,u),point(a,v),point(b,v),point(b,u))
 }
 const edge=(t,h)=>[cos(t),h,sin(t)]
 strip(tube,edge(a,-1),edge(a,1),edge(b,1),edge(b,-1))
 for(const h of [-1,1])tube.push([0,h,0],edge(h>0?b:a,h),edge(h>0?a:b,h))
}
for(let i=0;i<3;i++)for(const sign of [-1,1]){
 const p=(a,b)=>{const v=[];v[i]=sign;v[(i+1)%3]=a;v[(i+2)%3]=b*sign;return v}
 strip(box,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=v=>{const d=hypot(...v)||1;return v.map(n=>n/d)}
const diff=(a,b)=>a.map((x,i)=>x-b[i])
function compile(mesh){
 const vertices=[],indices=[],seen=new Map()
 for(let i=0;i<mesh.length;i+=3){
  const n=unit(cross(diff(mesh[i+1],mesh[i]),diff(mesh[i+2],mesh[i])))
  for(let j=0;j<3;j++){
   const p=mesh[i+j],normal=mesh===ball?p:n
   const key=[...p,...normal].map(t=>t.toFixed(4)).join()
   if(!seen.has(key)){seen.set(key,vertices.length);vertices.push([...p,...normal])}
   indices.push(seen.get(key))
  }
 }
 return {vertices,indices}
}
const sphere=compile(ball),rod=compile(tube),cube=compile(box)
const black=0x211919,iron=0x403d38,oak=0x996137,honey=0xc69054,wood=0x724226,leather=0x412620,gold=0xd8aa5a,cream=0xf4e6c9
const horizontal=[1,0,0],vertical=[0,1,0],forward=[0,0,1]
// Layout of team.bin: vertex/index counts, 26 harness and hair anchors,
// indices, coat zones, then 3 x 16 looping poses and one standing pose (1/4096 m).
function decodeTeam(buffer){
 const u=new Uint16Array(buffer),[n,k]=u,start=28+k+n
 if(!n||n>5000||k%3||start+49*n*3!==u.length)throw Error('Invalid horse asset')
 const anchors=u.subarray(2,28),faces=u.subarray(28,28+k)
 if(anchors.some(i=>i>=n)||faces.some(i=>i>=n))throw Error('Invalid horse indices')
 return {n,anchors,faces,colors:u.subarray(28+k,start),frames:new Int16Array(buffer,start*2)}
}
export function wagonMesh(model){
 const data=new Float32Array(40000*9),indices=new Uint16Array(160000)
 let count,size
 function shape(mesh,[x,y,z],w,h,d,color,A=horizontal,B=vertical,C=forward){
  const base=count,r=(color>>16)/255,g=(color>>8&255)/255,b=(color&255)/255
  for(const v of mesh.vertices){
   let k=count++*9
   const X=v[0]*w,Y=v[1]*h,Z=v[2]*d
   data[k++]=x+X*A[0]+Y*B[0]+Z*C[0]
   data[k++]=y+X*A[1]+Y*B[1]+Z*C[1]
   data[k++]=z+X*A[2]+Y*B[2]+Z*C[2]
   const u=v[3]/w,t=v[4]/h,s=v[5]/d
   for(let j=0;j<3;j++)data[k++]=u*A[j]+t*B[j]+s*C[j]
   data[k++]=r;data[k++]=g;data[k]=b
  }
  for(const i of mesh.indices)indices[size++]=base+i
 }
 function oval(p,w,h,d,color,angle=0){
  shape(sphere,p,w,h,d,color,horizontal,[0,cos(angle),sin(angle)],[0,-sin(angle),cos(angle)])
 }
 function plank(x,y,z,w,h,d,color){shape(cube,[x,y,z],w/2,h/2,d/2,color)}
 function beam(a,b,r,color,square=false){
  const v=diff(b,a),B=unit(v),A=unit(cross(B,abs(B[2])>.95?vertical:forward)),C=cross(A,B)
  shape(square?cube:rod,a.map((t,i)=>(t+b[i])/2),r,hypot(...v)/2,r,color,A,B,C)
 }
 function ring(x,y,z,ry,rz,width,color,rotation=0,spokes=false){
  const n=spokes?24:12
  const p=t=>[x,y+ry*cos(t),z+rz*sin(t)]
  for(let j=0;j<n;j++){
   const a=rotation+j*tau/n
   beam(p(a),p(a+tau/n),width,color,true)
   if(spokes&&j%2===0)beam([x,y,z],p(a),.021,honey,true)
  }
 }
 function riggedHorse(c,side,anchor){
  const {n,anchors,faces,colors,frames}=model
  const base=count,x=side*.63,z=3.55
  const y=c.floor(x,z),slope=clamp((c.floor(x,z+.8)-c.floor(x,z-.8))/1.6,-.28,.28)
  const phase=c.phase
  const time=(phase-Math.floor(phase))*16,frame=Math.floor(time),t=time-frame
  const stride=n*3,a=(16*c.gait+frame)*stride,b=(16*c.gait+(frame+1)%16)*stride
  const motion=min(1,abs(c.speed)/[1.2,3.3,6][c.gait])
  const coat=side<0?[0x984927,0x44251b,0xefe2c7,0x241c19,0xf3e5cd]:[0x60392a,0x2e201c,0x35231b,0x181516,0x694432]
  const blend=c.transition??1,offset=((c.fromGait??c.gait)-c.gait)*16*stride
  const sample=i=>(1-t)*frames[a+i]+t*frames[b+i]
  const pos=i=>{
   const value=blend===1?sample(i):blend*sample(i)+(1-blend)*sample(i+offset)
   return ((1-motion)*frames[48*stride+i]+motion*value)/4096
  }
  for(let i=0;i<n;i++){
   const j=count++*9,d=pos(i*3+2),color=coat[colors[i]]
   data[j]=x+pos(i*3);data[j+1]=y+pos(i*3+1)+slope*d;data[j+2]=z+d
   data[j+3]=data[j+4]=data[j+5]=0
   data[j+6]=(color>>16)/255;data[j+7]=(color>>8&255)/255;data[j+8]=(color&255)/255
  }
  // Area weighted smooth normals for the interpolated surface.
  for(let i=0;i<faces.length;i+=3){
   const A=base+faces[i],B=base+faces[i+1],C=base+faces[i+2]
   indices[size++]=A;indices[size++]=B;indices[size++]=C
   const j=A*9,k=B*9,l=C*9
   const u=data[k]-data[j],v=data[k+1]-data[j+1],w=data[k+2]-data[j+2]
   const d=data[l]-data[j],e=data[l+1]-data[j+1],f=data[l+2]-data[j+2]
   const nx=v*f-w*e,ny=w*d-u*f,nz=u*e-v*d
   for(let q=i;q<i+3;q++){
    const h=(base+faces[q])*9
    data[h+3]+=nx;data[h+4]+=ny;data[h+5]+=nz
   }
  }
  const point=(i,dx=0,dy=0,dz=0)=>{
   const j=(base+anchors[i])*9
   return [data[j]+dx,data[j+1]+dy,data[j+2]+dz]
  }
  const swing=sin(tau*phase)*motion
  // Taper each lock from the crest or tail to its moving end.
  function lock(from,to,r,end){
   const start=count
   beam(from,to,r,black)
   for(let i=start;i<count;i++){
    const j=i*9
    if(rod.vertices[i-start][1]>0){
     for(let k=0;k<3;k++)data[j+k]=to[k]+(data[j+k]-to[k])*end/r
    }
   }
  }
  for(let i=2;i<11;i++){
   if(anchors[i]===anchors[i+1])continue
   const u=point(i,0,.014),v=point(i+1,0,.014)
   beam(u,v,.046,black)
   for(let j=0;j<4;j++){
    const w=u.map((val,k)=>val+(v[k]-val)*j/4)
    lock(w,[w[0]+.112,w[1]-.16-.022*sin(i+j),w[2]-.10-motion*.045],.055,.009)
   }
  }
  const root=point(0),tip=point(1)
  lock(root,tip,.042,.069)
  for(let i=-2;i<=2;i++){
   const mid=[tip[0]+.021*i+.04*swing,tip[1]-.25,tip[2]-.085-motion*.16]
   lock(tip,mid,.052,.048)
   lock(mid,[x+.12*swing+.038*i,mid[1]-.51+motion*.24+.048*abs(i),mid[2]-.04-motion*.17+.018*i],.048,.008)
  }
  for(const s of [-1,1]){
   const i=s<0?12:18,bit=point(i,.034*s),ring=point(i+2,.043*s)
   beam(bit,point(i+1,.025*s),.016,leather)
   beam(bit,point(24,0,.012,.027),.016,leather)
   beam(bit,point(i+5,.018*s),.014,leather)
   oval(bit,.026,.031,.032,gold)
   const guide=point(i+3,.14*s)
   beam(bit,guide,.011,leather);beam(guide,anchor(rein(c,s)),.011,leather)
   beam(ring,anchor([x+s*.31,.72,1.27]),.024,leather)
   oval(ring,.05,.056,.05,gold)
   const top=point(i+3,.07*s,.03),bottom=point(i+4,.025*s)
   beam(ring,top,.048,leather);beam(top,point(5,0,.04),.045,leather)
   beam(ring,bottom,.048,leather);beam(bottom,point(25,0,-.028),.044,leather)
  }
 }
 function body(c,side,anchor){
  if(model)return riggedHorse(c,side,anchor)
  const coat=side<0?0x83432c:0x59372c,shine=side<0?0xa95c35:0x78503b
  const phase=c.phase,motion=min(1,abs(c.speed)*1.35)
  const x=side*.63,z=3.55
  const ground=c.floor(x,z),bounce=sin(phase*tau*2)*.04*motion
  const y=ground+bounce,head=y+.055*motion*sin(phase*tau)
  const p=(a,b,d)=>[x+a,y+b,z+d],h=(a,b,d)=>[x+a,head+b,z+d]
  oval(p(0,1.17,0),.365,.405,.93,coat)
  oval(p(0,1.23,-.57),.374,.418,.47,coat)
  oval(p(0,1.23,.56),.346,.45,.425,shine)
  oval(p(0,1.58,.82),.254,.647,.308,coat,.57)
  oval(h(0,1.975,1.13),.197,.286,.285,shine,.37)
  oval(h(0,1.84,1.33),.153,.297,.185,coat,-.63)
  oval(h(0,1.665,1.48),.159,.144,.155,0x382620)
  oval(h(0,1.94,1.46),side<0?.051:.022,.223,.022,cream,-.61)
  for(let j=0;j<8;j++)oval(p(-.035,1.58+j*.084,.386+j*.074),.116,.143,.129,black,.4)
  const swing=.075*sin(phase*tau)*motion
  beam(p(0,1.43,-.89),p(swing,.88,-1.15),.089,black)
  oval(p(swing,.77,-1.155),.104,.426,.112,black,-.14)
  for(const s of [-1,1]){
   oval(h(.111*s,2.263,1.1),.054,.147,.055,coat,.24)
   oval(h(.111*s,2.27,1.145),.023,.088,.018,black,.24)
   oval(h(.179*s,2.02,1.255),.041,.038,.05,black)
   oval(h(.21*s,2.03,1.27),.011,.011,.013,cream)
   oval(h(.095*s,1.69,1.588),.033,.036,.027,black)
   beam(h(.175*s,2.16,1.08),h(.161*s,1.72,1.43),.021,leather)
   beam(h(.165*s,1.71,1.4),p(.33*s,1.45,.64),.011,leather)
   beam(p(.33*s,1.45,.64),anchor(rein(c,s)),.011,leather)
   beam(p(.35*s,1.13,.59),anchor([x+s*.31,.72,1.27]),.023,leather)
   oval(p(.35*s,1.13,.59),.047,.057,.054,gold)
   beam(p(.34*s,1.22,.62),p(.26*s,1.72,.76),.046,leather)
   beam(p(.26*s,1.72,.76),p(0,1.79,.69),.043,leather)
   beam(p(.34*s,1.22,.62),p(.2*s,.97,.84),.052,leather)
   beam(p(.2*s,.97,.84),p(0,.955,.89),.045,leather)
  }
  beam(h(-.17,1.75,1.515),h(.17,1.75,1.515),.022,leather)
  for(const s of [-1,1])beam(p(.366*s,1.17,0),p(.23*s,1.54,.015),.033,leather)
  for(let i=0;i<4;i++){
   const front=i>=2,s=i%2?1:-1,ox=s*.223,oz=front?.61:-.63
   const f=(phase+timing[c.gait][i])%1,duty=[.63,.43,.31][c.gait]
   const t=max(0,(f-duty)/(1-duty)),lift=sin(PI*t)*[.16,.25,.32][c.gait]*motion
   const step=(f<duty?.5-f/duty:t*t*(3-2*t)-.5)*strides[c.gait]*duty*motion*(c.speed<0?-1:1)
   const toe=p(ox,0,oz+step)
   toe[1]=c.floor(toe[0],toe[2])+.078+lift
   const top=p(ox,1.16,oz),joint=p(ox,.79+lift*.35,oz+(front?-.07:.18)+.3*step)
   const knee=[x+ox,(joint[1]+toe[1])*.5+lift*.14,z+oz+.68*step+(front?.045+lift*.65:-.125)]
   const ankle=[toe[0],toe[1]+.15,toe[2]-.056]
   oval(p(ox,1.04,oz),.14,.326,front?.178:.213,coat,front?.16:-.26)
   beam(top,joint,.108,coat);oval(joint,.102,.135,.109,coat)
   beam(joint,knee,.068,coat);oval(knee,.074,.091,.078,coat)
   beam(knee,ankle,.049,i===1||i===2?cream:black);beam(ankle,toe,.056,black)
   oval(toe,.089,.081,.119,0x292421)
  }
 }
 // Transform the animal and tack together, leaving the hands and evener fixed.
 function horse(c,side){
  const horse=c.pair?.[side>0?1:0],yaw=horse?.yaw??0
  const [x,z]=hitch(c.bend||0,side),u=cos(yaw),v=sin(yaw),start=count
  const anchor=([a,b,d])=>[side*.63+u*(a-x)-v*(d-z),b,3.55+v*(a-x)+u*(d-z)]
  const floor=(a,d)=>c.floor(x+u*(a-side*.63)+v*(d-3.55),z-v*(a-side*.63)+u*(d-3.55))
  body({...c,phase:horse?.phase??(c.phase+(side>0?.31:0)),floor},side,anchor)
  for(let i=start*9;i<count*9;i+=9){
   const a=data[i]-side*.63,d=data[i+2]-3.55,n=data[i+3],k=data[i+5]
   data[i]=x+u*a+v*d;data[i+2]=z-v*a+u*d
   data[i+3]=u*n+v*k;data[i+5]=-v*n+u*k
  }
 }
 function build(c,driver){
  count=size=0
  for(let j=-3;j<=3;j++)plank(j*.18,.686,0,.174,.092,3.02,j%2?oak:honey)
  const bend=c.bend||0
  for(const s of [-1,1]){
   plank(s*.43,.59,0,.1,.14,3.16,wood)
   for(let i=0;i<4;i++){
    plank(s*(.62+.024*i),.795+i*.128,0,.062,.114,3.1,i%2?oak:honey)
    plank(0,.795+i*.128,s*1.465,1.24,.114,.072,i%2?honey:oak)
   }
   for(const z of [-1.405,0,1.405]){
    beam([s*.64,.65,z],[s*.76,1.328,z],.046,wood,true)
    for(const y of [.8,1.18])oval([s*(.7+.17*(y-.8)),y,z],.019,.022,.021,iron)
   }
   const d=s*1.02,axle=count
   beam([-.95,.5,d],[.95,.5,d],.069,iron)
   for(const side of [-1,1]){
    const x=side*.866,y=c.floor(x,d)+.5
    ring(x,y,d,.455,.455,.043,oak,c.spin,true)
    ring(x,y,d,.496,.496,.015,iron,c.spin)
    beam([x-.119,y,d],[x+.119,y,d],.109,wood)
    beam([x-.13,y,d],[x+.13,y,d],.057,iron)
   }
   if(s>0&&bend){
    const u=cos(bend),v=sin(bend)
    for(let j=axle*9;j<count*9;j+=9){
     const x=data[j],z=data[j+2]-d,n=data[j+3],k=data[j+5]
     data[j]=u*x+v*z;data[j+2]=d-v*x+u*z
     data[j+3]=u*n+v*k;data[j+5]=-v*n+u*k
    }
   }
  }
  plank(0,1.19,.862,1.51,.09,.45,honey)
  plank(0,1.246,.862,1.29,.044,.367,leather)
  const tx=3.04*sin(bend),tz=1.28+3.04*cos(bend)
  beam([0,.51,1.28],[tx,1.06+c.floor(tx,tz),tz],.054,oak,true)
  beam([-.99,.7,1.28],[.99,.7,1.28],.044,wood,true)
  horse(c,-1);horse(c,1)
  if(driver){
   const skin=0xd29770,hair=0x42281f,vest=0x513628,red=0x9b3024,straw=0xd9ab5f
   const lean=.17*bend,bob=.012*min(1,abs(c.speed))*sin(c.phase*tau*2)
   oval([0,1.367,.88],.212,.139,.165,0x34363a)
   oval([lean,1.594+bob,.893],.225,.282,.157,vest,.11)
   oval([0,1.434,.879],.213,.061,.164,red)
   oval([lean,1.723+bob,1.002],.081,.133,.048,cream)
   beam([lean,1.798+bob,1.044],[lean,1.637+bob,1.048],.014,red,true)
   for(const s of [-1,1]){
    const hip=[.111*s,1.358,.91],knee=[.174*s,1.356,1.31],foot=[.177*s,.843,1.302]
    beam(hip,knee,.094,0x45464a);oval(knee,.094,.094,.094,0x45464a)
    beam(knee,foot,.075,leather);oval([foot[0],.82,1.349],.08,.065,.125,leather)
    const shoulder=[lean+.198*s,1.725+bob,.91],elbow=[.283*s,1.51,1.065],hand=rein(c,s)
    oval(shoulder,.091,.098,.101,cream)
    beam(shoulder,elbow,.084,cream);oval(elbow,.082,.082,.082,cream)
    beam(elbow,hand,.063,cream)
    for(const f of [.67,.81]){
     const band=k=>elbow.map((n,j)=>n+(hand[j]-n)*k)
     beam(band(f),band(f+.065),.066,red)
    }
    oval(hand,.052,.057,.061,skin)
    oval([hand[0]-.035*s,hand[1]+.029,hand[2]+.01],.022,.028,.037,skin)
    beam([lean+.09*s,1.801+bob,1.005],[lean+.045*s,1.602+bob,1.044],.012,0xab7941)
   }
   const neck=count
   oval([0,1.842,.92],.083,.103,.079,skin)
   oval([0,1.978,.933],.123,.158,.128,skin)
   oval([0,1.902,.971],.098,.078,.083,skin)
   oval([0,2.002,.873],.137,.151,.109,hair)
   for(const s of [-1,1]){
    oval([s*.12,1.969,.934],.025,.043,.024,skin)
    oval([s*.108,2.019,.961],.023,.055,.034,hair)
    oval([s*.047,1.995,1.05],.023,.011,.009,cream)
    oval([s*.045,1.995,1.058],.009,.01,.006,black)
    beam([s*.021,2.019,1.057],[s*.073,2.025,1.035],.009,hair)
    beam([s*.004,1.938,1.068],[s*.063,1.916,1.049],.015,hair)
   }
   oval([0,1.968,1.061],.02,.039,.023,skin)
   oval([0,1.95,1.074],.023,.017,.02,skin)
   oval([0,1.911,1.052],.031,.006,.006,0x863f32)
   oval([0,2.087,.909],.235,.021,.219,straw)
   oval([0,2.142,.909],.153,.095,.146,straw)
   oval([0,2.116,.909],.156,.028,.149,red)
   const look=1.39*bend+.03*sin(c.travel*.8),u=cos(look),v=sin(look)
   for(let i=neck*9;i<count*9;i+=9){
    const a=data[i],d=data[i+2]-.92,n=data[i+3],k=data[i+5]
    data[i]=lean+u*a+v*d;data[i+1]+=bob;data[i+2]=.92-v*a+u*d
    data[i+3]=u*n+v*k;data[i+5]=-v*n+u*k
   }
  }
  if(count*9>data.length||size>indices.length)throw Error('Wagon geometry overflow')
  return {data,indices,count,size}
 }
 return build
}
export async function renderer(engine,BAB,restore){
 const fx=engine.createEffect({vertexSource:`
 attribute vec3 point,normal,paint;
 uniform vec3 origin,axisR,axisU,axisF,side,up,front,sun;
 uniform vec2 lens;
 uniform float day;
 varying vec3 tint;
 vec3 world(vec3 v){return axisR*v.x+axisU*v.y+axisF*v.z;}
 void main(){
  vec3 p=origin+world(point);
  vec3 n=normalize(world(normal));
  float z=dot(front,p);
  tint=paint*(.62+.18*n.y+.38*max(0.,dot(n,sun)))*mix(vec3(.25,.32,.44),vec3(1.),day);
  gl_Position=vec4(dot(side,p)*lens.x,dot(up,p)*lens.y,z*1.000001-.24,z);
 }`,fragmentSource:`
 precision mediump float;
 varying vec3 tint;
 void main(){gl_FragColor=vec4(tint,1.);}
 `},['point','normal','paint'],['origin','axisR','axisU','axisF','side','up','front','lens','sun','day'],[],'',null,restore)
 await new Promise((ok,fail)=>{
  fx.onErrorObservable.add(()=>fail(Error(fx.getCompilationError())))
  fx.executeWhenCompiled(ok)
 })
 let model
 try{
  const response=await fetch(new URL('./team.bin?v=1',import.meta.url),{signal:AbortSignal.timeout(12000)})
  if(response.ok)model=decodeTeam(await response.arrayBuffer())
 }catch(error){console.warn('Using fallback horses',error)}
 const build=wagonMesh(model)
 const mesh=build({floor:()=>0,phase:0,speed:0,steer:0,gait:0,spin:0},true)
 const vb=engine.createDynamicVertexBuffer(mesh.data)
 const ib=engine.createIndexBuffer(mesh.indices.slice(0,mesh.size))
 restore()
 return {draw(c,driver,origin,F,R,B,lx,ly,day,sun){
  const {data,size,count}=build(c,driver)
  engine.updateDynamicVertexBuffer(vb,data.subarray(0,count*9))
  engine.enableEffect(fx)
  fx.setFloat3('origin',...origin)
  fx.setFloat3('axisR',...c.R);fx.setFloat3('axisU',...c.U);fx.setFloat3('axisF',...c.F)
  fx.setFloat3('front',...F);fx.setFloat3('side',...R);fx.setFloat3('up',...B)
  fx.setFloat2('lens',lx,ly);fx.setFloat3('sun',...sun);fx.setFloat('day',day)
  engine.bindBuffersDirectly(vb,ib,[3,3,3],36,fx)
  engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,size)
  restore()
 }}
}

