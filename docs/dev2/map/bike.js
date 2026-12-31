// A roadster in local metres: +Z along the frame, +X to the rider's right. One gear, a freewheel
// and a brake in the rear hub that works by pedalling back.
const {sin,cos,abs,min,max,hypot,PI,atan2,exp,tan}=Math
const tau=2*PI,clamp=(v,a,b)=>max(a,min(b,v))
export const base=1.19,radius=.355,gear=2.4 // wheelbase, wheel radius, turns of the wheel per turn of the cranks
const mass=95,gravity=9.81,push=1.1 // rider and bicycle, the slowest pace up a hill
// terrain(x,z) height, contact(x,z,r) wall, wet(x,z) water, soft(x,z) 0 asphalt .. 1 ploughed or snow,
// grip(x,z) share of dry grip.
export function createBike({terrain,contact,wet=()=>false,roads=[],soft=()=>0,grip=()=>1}){
 const car={}
 let home
 function fits(x,z,a){
  const s=sin(a),b=cos(a)
  let h
  for(const d of [-.75,0,.75]){
   const u=x+d*s,v=z+d*b,y=terrain(u,v)
   if(contact(u,v,.3)||wet(u,v)||h!==undefined&&abs(y-h)>.75)return false
   h=y
  }
  return true
 }
 const slope=(x,z,a)=>{const s=sin(a)*base/2,b=cos(a)*base/2;return (terrain(x+s,z+b)-terrain(x-s,z-b))/base}
 // The frame rests on both wheels and leans into the turn about the line of contact.
 function pose(){
  const c=car,s=sin(c.a),b=cos(c.a),k=base/2
  const front=terrain(c.x+k*s,c.z+k*b),rear=terrain(c.x-k*s,c.z-k*b),p=atan2(front-rear,base),l=c.lean
  c.y=(front+rear)/2
  c.F=[s*cos(p),sin(p),b*cos(p)]
  const up=[-s*sin(p),cos(p),-b*sin(p)],side=[b,0,-s]
  c.R=side.map((v,i)=>v*cos(l)-up[i]*sin(l))
  c.U=up.map((v,i)=>v*cos(l)+side[i]*sin(l))
  c.vx=s*c.speed;c.vz=b*c.speed
 }
 function find(x,z,a,only){
  for(let i=0;i<=24;i++){
   const n=i?max(12,4*i):1
   for(let j=0;j<n;j++){
    const t=a+tau*j/n,u=x+.25*i*sin(t),v=z+.25*i*cos(t)
    if(!fits(u,v,a))continue
    if(only)return true
    Object.assign(car,{x:u,z:v,a,speed:0,steer:0,lean:0,spin:0,crank:0,travel:0,pedalling:false,walking:false,braking:false,blocked:false,held:0,bump:0})
    home=[u,v,a];pose();return true
   }
  }
  return false
 }
 const place=(x,z,a)=>find(x,z,a,false)
 function spawn(x,z,a){
  let best=Infinity,spot
  for(const [,line] of roads)for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1),X=u+t*dx,Z=v+t*dz,d=hypot(X-x,Z-z)
   if(d<best){best=d;spot=[X,Z,atan2(dx,dz)+(dx*sin(a)+dz*cos(a)<0?PI:0)]}
  }
  return !!(spot&&place(...spot)||home&&place(...home))
 }
 function step(h,input){
  const c=car,v=c.speed,loose=clamp(soft(c.x,c.z),0,1),hold=clamp(grip(c.x,c.z),.1,1)
  const grade=clamp(slope(c.x,c.z,c.a),-.8,.8),fall=grade/hypot(1,grade)*gravity
  const stop=input.hand||input.stop&&v>.05,gas=input.gas&&!stop,back=input.stop&&!input.hand&&v<=.05
  c.steer+=clamp((+!!input.right- +!!input.left)-c.steer,-3.2*h,3.2*h)
  // Held up by a fence or a bank, the rider swings the bicycle round on the spot.
  if(c.held>0){
   c.held-=h
   const away=c.a+c.steer*2*h
   if((input.left||input.right)&&!input.stop&&!input.hand&&fits(c.x,c.z,away)){c.a=away;return}
  }
  // Legs give a steady power, and no more than body weight on one pedal when slow.
  const force=gas?min(230,190/max(.4,v))*clamp((8.6-v)/2,0,1)/mass:0
  const drag=.06+.75*loose+.0034*v*v
  let speed=v+(force-fall)*h
  speed-=Math.sign(speed)*min(abs(speed),drag*h)
  // Where the legs are not enough the wheel still creeps up.
  c.walking=back||gas&&v<push+.01&&force-fall-drag<(c.walking?.3:.12)
  if(back)speed=max(-.7,min(0,v)-1.5*h)
  else if(c.walking)speed=v+clamp(push-v,-2*h,2*h)
  else if(stop){const d=(input.hand?5.2:3.4)*hold*h;speed=abs(v)<=d?0:v-Math.sign(v)*d-fall*h*.3}
  else if(!gas&&abs(v)<.25)speed=0 // a foot on the ground
  speed=clamp(speed,-.7,15)
  c.braking=!!stop&&abs(v)>.05;c.pedalling=!!gas&&!c.walking
  // The faster, the less the bars turn: the lean stays within what the tyres hold.
  const limit=tan(.56*hold)*gravity,most=min(.62,Math.atan(base*limit/max(1,speed*speed)))
  const yaw=speed*tan(c.steer*most)/base
  c.lean+=(clamp(c.walking?0:Math.atan(speed*yaw/gravity),-.6,.6)-c.lean)*(1-exp(-h*7))
  c.bars=c.steer*most
  const d=speed*h,a=c.a+yaw*h,x=c.x+d*sin(a),z=c.z+d*cos(a)
  if(d&&!fits(x,z,a)){
   c.bump=max(c.bump,abs(v));c.speed=0;c.blocked=true
   c.held=.35
   return
  }
  if(d)c.blocked=false
  Object.assign(c,{x,z,a,speed,spin:c.spin+d/radius,travel:c.travel+d})
  if(c.pedalling||c.walking&&d>0)c.crank+=max(d/(tau*radius)/gear,0)
 }
 let left=0
 function advance(dt,input){
  car.bump=0
  left=min(left+max(0,dt),.2)
  while(left>1/120-1e-9){step(1/120,input);left-=1/120}
  pose()
 }
 return {car,place,canPlace:(x,z,a)=>find(x,z,a,true),spawn,advance,contact,cg:.75}
}

// Hands on the grips, feet on the pedals. Everything below is right / up / forward from the ground between the wheels.
const axle=[radius,base/2],hub=[.355,-.096],arm=.181,head=[.872,.387],tube=[.931,-.364],saddle=[1.1,-.3]
const spinYZ=([x,y,z],[u,v],a)=>{const s=sin(a),c=cos(a),Y=y-u,Z=z-v;return [x,u+c*Y-s*Z,v+s*Y+c*Z]}
function steer([x,y,z],a){
 const s=sin(a),c=cos(a),Y=y-head[0],Z=z-head[1],[k,l]=tube,d=(k*Y+l*Z)*(1-c)
 return [x*c+(k*Z-l*Y)*s,head[0]+Y*c+l*x*s+k*d,head[1]+Z*c-k*x*s+l*d]
}
export function limbs(c){
 const turn=c.crank*tau%tau
 return {
  pedal:k=>spinYZ([k*.11,hub[0]+k*arm,hub[1]],hub,turn), // k 1 right, -1 left
  grip:k=>steer([k*.185,1.05,.28],c.bars||0)
 }
}
function person(c){
 if(!globalThis.RiderRig||!globalThis.Riders)return null
 const {pedal,grip}=limbs(c),up=saddle[0]-.455,ahead=saddle[1]+.39,work=c.pedalling?sin(c.crank*tau)*.025:0
 const own=([x,y,z])=>[-x,y-up,z-ahead] // the figure has its left at +X
 return RiderRig.render([],(x,y,z)=>[x,y+up,ahead-z],'fisherman',{lean:-work,bend:.3+(c.pedalling?.05:0),look:-(c.steer||0)*.3,
  boot:k=>{const [x,y,z]=pedal(-k);return own([x,y+.115,z-.075])},
  wrist:k=>{const [x,y,z]=grip(-k);return own([x,y+.01,z-.075])},sweep:[0,0]},false)
}
// The figure comes as loose triangles. Points in one place share a smooth normal; which ones they are never changes.
const joined=new Map()
function dressed(mesh){
 const n=mesh.length/7
 let own=joined.get(n)
 if(!own){
  const seen=new Map();own={to:new Uint32Array(n),out:new Float32Array(n*9)}
  for(let i=0;i<n;i++){const k=mesh.subarray(i*7,i*7+3).map(v=>Math.round(v*1e4)).join();if(!seen.has(k))seen.set(k,seen.size);own.to[i]=seen.get(k)}
  own.sum=new Float32Array(seen.size*3);joined.set(n,own)
 }
 const {to,out,sum}=own;sum.fill(0)
 for(let i=0;i<n;i+=3){
  const a=i*7,b=a+7,c=a+14,ux=mesh[b]-mesh[a],uy=mesh[b+1]-mesh[a+1],uz=mesh[b+2]-mesh[a+2],vx=mesh[c]-mesh[a],vy=mesh[c+1]-mesh[a+1],vz=mesh[c+2]-mesh[a+2]
  for(let j=i;j<i+3;j++){const t=to[j]*3;sum[t]+=uy*vz-uz*vy;sum[t+1]+=uz*vx-ux*vz;sum[t+2]+=ux*vy-uy*vx}
 }
 for(let i=0;i<n;i++){
  const m=i*7,o=i*9,t=to[i]*3;let r=mesh[m+3],g=mesh[m+4],b=mesh[m+5]
  // The yellow oilskin of the fisherman becomes a dark blue working jacket.
  const coat=clamp((r-.3)*6,0,1)*clamp((g/r-.5)*8,0,1)*clamp((.42-b/r)*8,0,1)
  if(coat){r+=(.27*r-r)*coat;g+=(.44*g-g)*coat;b+=(.44*mesh[m+3]-b)*coat}
  out[o]=mesh[m];out[o+1]=mesh[m+1];out[o+2]=mesh[m+2];out[o+3]=sum[t];out[o+4]=sum[t+1];out[o+5]=sum[t+2];out[o+6]=r;out[o+7]=g;out[o+8]=b
 }
 return out
}
// The eye of the rider, a little behind the bars so that they stay in sight.
// It leans only half as much as the frame, otherwise the horizon tires.
export function eye(c){
 const l=c.lean*.5,u=1.62,f=-.5,r=u*sin(l)
 return [c.x+r*cos(c.a)+f*c.F[0],c.y+u*cos(l)+f*c.F[1],c.z-r*sin(c.a)+f*c.F[2]]
}
// A bell of two bowls, and the soft click of the hub while the wheels roll by themselves.
let audio,tick=0
export function enableSound(){try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(at,f,level,long){
 const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f
 g.gain.setValueAtTime(level,at);g.gain.exponentialRampToValueAtTime(.0001,at+long)
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+long)
}
export function bell(){
 enableSound();if(!audio)return
 const t=audio.currentTime+.01
 for(let i=0;i<9;i++)for(const [f,k,l] of [[2090,.05,.5],[3340,.034,.34],[5270,.02,.2]])tone(t+i*.055+(i>4?.16:0),f*(i%2?1.012:1),k,l)
}
export function sound(c,dt){
 if(audio?.state!=='running'||!dt)return
 if(c.bump>1.5)tone(audio.currentTime,90,.25,.16)
 if(c.pedalling||abs(c.speed)<.6){tick=0;return}
 tick+=abs(c.speed)*dt
 if(tick>.24){tick%=.24;tone(audio.currentTime,1450,.012,.018)}
}
export async function renderer(engine,BAB,restore){
 const response=await fetch(new URL('./bike/bike.bin?v=1',import.meta.url),{signal:AbortSignal.timeout(20000)})
 if(!response.ok)throw Error('Bicycle '+response.status)
 const bytes=await response.arrayBuffer(),v=new DataView(bytes),count=v.getUint32(0,true),size=v.getUint32(4,true)
 if(!count||!size||size%3||8+count*14+size*2!==bytes.byteLength)throw Error('Invalid bicycle')
 const data=new Float32Array(count*11)
 for(let i=0,p=8;i<count;i++,p+=14){
  const j=i*11
  for(let a=0;a<3;a++){data[j+a]=v.getInt16(p+2*a,true)/10000;data[j+3+a]=v.getInt8(p+6+a)/127;data[j+7+a]=v.getUint8(p+10+a)/255}
  data[j+6]=v.getUint8(p+9);data[j+10]=v.getUint8(p+13)
 }
 const view='uniform vec3 origin,axisR,axisU,axisF,side,up,front;uniform vec2 lens;vec3 world(vec3 q){return axisR*q.x+axisU*q.y+axisF*q.z;}vec4 screen(vec3 p){float z=dot(front,p);return vec4(dot(side,p)*lens.x,dot(up,p)*lens.y,z*1.000001-.24,z);}'
 const names=['origin','axisR','axisU','axisF','side','up','front','lens','sun','day']
 const n=x=>x.toFixed(4)
 const fx=engine.createEffect({vertexSource:`
 attribute vec3 point;attribute vec4 normalPart,paint;
 uniform vec3 turn;
 varying vec3 normal,ray;varying vec4 finish;
 ${view}
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 vec3 about(vec3 q,float a){vec3 k=vec3(0.,${n(tube[0])},${n(tube[1])});return q*cos(a)+cross(k,q)*sin(a)+k*dot(k,q)*(1.-cos(a));}
 void main(){
  vec3 q=point,n=normalPart.xyz;float id=floor(normalPart.w+.5);
  if(id==2.||id==3.){vec2 o=vec2(${n(axle[0])},id==2.?${n(axle[1])}:${n(-axle[1])});mat2 r=rot(turn.x);q.yz=o+r*(q.yz-o);n.yz=r*n.yz;}
  if(id==1.||id==2.){vec3 o=vec3(0.,${n(head[0])},${n(head[1])});q=o+about(q-o,turn.y);n=about(n,turn.y);}
  if(id>3.5){
   vec2 o=vec2(${n(hub[0])},${n(hub[1])});mat2 r=rot(turn.z);
   if(id==4.){q.yz=o+r*(q.yz-o);n.yz=r*n.yz;}
   // A pedal goes round with the crank but stays level.
   else{vec2 at=vec2(id==5.?${n(arm)}:${n(-arm)},0.);q.yz+=r*at-at;}
  }
  vec3 p=origin+world(q);normal=world(n);ray=p;finish=paint;gl_Position=screen(p);
 }`,fragmentSource:`
 precision highp float;
 varying vec3 normal,ray;varying vec4 finish;
 uniform vec3 sun;uniform float day;
 void main(){
  vec3 N=normalize(normal),V=normalize(-ray);if(dot(N,V)<0.)N=-N;
  float key=max(dot(N,sun),0.),sky=clamp(.5+.5*N.y,0.,1.);
  vec3 rgb=finish.rgb*(.37+.29*sky+.42*key),r=reflect(-V,N);
  vec3 env=mix(vec3(.19,.22,.15),vec3(.7,.8,.88),smoothstep(-.12,.3,r.y));
  float glint=pow(max(0.,dot(r,sun)),38.),edge=pow(clamp(1.-dot(N,V),0.,1.),3.);
  if(finish.a>1.5)rgb=mix(rgb*.8,env,.42)+glint*.6;
  else if(finish.a>.5)rgb=mix(rgb,env,.05+.3*edge)+glint*.35;
  gl_FragColor=vec4(rgb*mix(vec3(.2,.27,.39),vec3(1.),day),1.);
 }`},['point','normalPart','paint'],[...names,'turn'],[],'',null,restore)
 const body=engine.createEffect({vertexSource:`
 attribute vec3 point,normal,paint;
 varying vec3 tint,face,ray;
 ${view}
 void main(){vec3 p=origin+world(point);ray=p;face=world(normal);tint=paint;gl_Position=screen(p);}`,fragmentSource:`
 precision highp float;
 varying vec3 tint,face,ray;uniform vec3 sun;uniform float day;
 void main(){
  vec3 N=normalize(face);if(dot(N,ray)>0.)N=-N;
  gl_FragColor=vec4(tint*(.74+.14*N.y+.3*max(0.,dot(N,sun)))*mix(vec3(.2,.27,.39),vec3(1.),day),1.);
 }`},['point','normal','paint'],names,[],'',null,restore)
 for(const f of [fx,body])await new Promise((ok,fail)=>{f.onErrorObservable.add(()=>fail(Error(f.getCompilationError())));f.executeWhenCompiled(ok)})
 const vb=engine.createVertexBuffer(data),ib=engine.createIndexBuffer(new Uint16Array(bytes.slice(8+count*14)))
 let skin,room=0
 restore()
 return {draw(c,eyes,origin,F,R,B,lx,ly,day,sun){
  const common=f=>{
   engine.enableEffect(f)
   f.setFloat3('origin',...origin);f.setFloat3('axisR',...c.R);f.setFloat3('axisU',...c.U);f.setFloat3('axisF',...c.F)
   f.setFloat3('front',...F);f.setFloat3('side',...R);f.setFloat3('up',...B);f.setFloat2('lens',lx,ly);f.setFloat3('sun',...sun);f.setFloat('day',day)
  }
  common(fx);fx.setFloat3('turn',c.spin%tau,c.bars||0,c.crank*tau%tau)
  engine.bindBuffersDirectly(vb,ib,[3,4,4],44,fx)
  engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,size)
  const loose=eyes?null:person(c),mesh=loose&&dressed(loose) // from the saddle only the bars are in sight
  if(mesh?.length){
   if(mesh.length>room){room=mesh.length;skin=engine.createDynamicVertexBuffer(new Float32Array(room))}
   engine.updateDynamicVertexBuffer(skin,mesh)
   common(body);engine.bindBuffersDirectly(skin,null,[3,3,3],36,body)
   engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,mesh.length/9)
  }
  restore()
 }}
}
