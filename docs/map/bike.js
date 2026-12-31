// A roadster in local metres: +Z along the frame, +X to the rider's right. One gear, a freewheel
// and a brake in the rear hub that works by pedalling back.
const {sin,cos,abs,min,max,hypot,PI,atan2,exp,tan}=Math
const tau=2*PI,clamp=(v,a,b)=>max(a,min(b,v))
export const base=1.17,radius=.355,gear=2.4 // wheelbase, wheel radius, turns of the wheel per turn of the cranks
const mass=95,gravity=9.81,push=1.1 // rider and bicycle, pace of walking beside it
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
    Object.assign(car,{x:u,z:v,a,speed:0,steer:0,lean:0,spin:0,crank:0,travel:0,pedalling:false,walking:false,braking:false,blocked:false,bump:0})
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
  // Legs give a steady power, and no more than body weight on one pedal when slow.
  const force=gas?min(230,190/max(.4,v))*clamp((8.6-v)/2,0,1)/mass:0
  const drag=.06+.75*loose+.0034*v*v
  let speed=v+(force-fall)*h
  speed-=Math.sign(speed)*min(abs(speed),drag*h)
  // Where the legs are not enough the rider gets off and pushes.
  c.walking=back||gas&&speed<push&&(force-fall-drag<.12||c.walking)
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
  if(d&&!fits(x,z,a)){c.bump=max(c.bump,abs(v));c.speed=0;c.blocked=true;return}
  if(d)c.blocked=false
  Object.assign(c,{x,z,a,speed,spin:c.spin+d/radius,travel:c.travel+d})
  if(c.pedalling)c.crank+=max(d/radius/gear,0)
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
