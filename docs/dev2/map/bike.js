// A roadster in local metres: +Z along the frame, +X to the rider's right. One gear, a freewheel and a brake
// in the rear hub that works by pedalling back, through the chain. The front brake is a lever on the bars.
// It has to be ridden: balance comes with speed, the lean with the turn, and both can be lost.
const {sin,cos,abs,min,max,hypot,PI,atan2,exp,tan,floor,sign}=Math
const tau=2*PI,clamp=(v,a,b)=>max(a,min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const base=1.19,radius=.355,gear=2.4 // wheelbase, wheel radius, turns of the wheel per turn of the cranks
const mass=95,gravity=globalThis.VillagePhysics.G,tall=1.12,ahead=.66 // rider and bicycle; height of their weight and how far the front wheel stands before it
// The holes of a road stay where they are: one cell in four has one.
const cell=2.3
function pit(x,z){
 const i=floor(x/cell),j=floor(z/cell);let n=Math.imul(i,1597334677)^Math.imul(j,3812015801)
 n=Math.imul(n^(n>>>16),0x7feb352d);n^=n>>>15
 if((n&3)!==0)return 0
 const u=(i+.2+.6*((n>>>4&255)/255))*cell,v=(j+.2+.6*((n>>>12&255)/255))*cell
 return hypot(x-u,z-v)<.42?1+.8*((n>>>20&255)/255):0
}
// terrain(x,z) height, contact(x,z,r) wall, water(x,z) [level, depth] or null, soft(x,z) 0 asphalt .. 1 ploughed or snow,
// grip(x,z) share of the grip of dry asphalt, rough(x,z) 0 asphalt .. 1 a field.
export function createBike({terrain,contact,water=()=>null,roads=[],soft=()=>0,grip=()=>1,rough=soft,seed=7}){
 const car={}
 let home,dice=seed
 const random=()=>{dice=Math.imul(dice^(dice>>>15),0x2c1b3c6d)+0x9e3779b9|0;return (dice>>>0)/4294967296}
 const depth=(x,z)=>water(x,z)?.[1]||0,DEEP=.75
 // y: riding on from that height. Without it a dry place to stand is looked for.
 function fits(x,z,a,y){
  const s=sin(a),b=cos(a)
  let h=y
  for(const d of [-.75,0,.75]){
   const u=x+d*s,v=z+d*b,g=terrain(u,v)
   if(contact(u,v,.3)||depth(u,v)>(y===undefined?.02:DEEP)||h!==undefined&&(y===undefined?abs(g-h)>.75:g-h>.8))return false
   if(y===undefined)h=g
  }
  return true
 }
 const slope=(x,z,a)=>{const s=sin(a)*base/2,b=cos(a)*base/2;return (terrain(x+s,z+b)-terrain(x-s,z-b))/base}
 const level=(x,z,a)=>{const s=sin(a)*base/2,b=cos(a)*base/2;return (terrain(x+s,z+b)+terrain(x-s,z-b))/2}
 function frame(a,p,l){
  const s=sin(a),b=cos(a),F=[s*cos(p),sin(p),b*cos(p)],up=[-s*sin(p),cos(p),-b*sin(p)],side=[b,0,-s]
  return {F,R:side.map((v,i)=>v*cos(l)-up[i]*sin(l)),U:up.map((v,i)=>v*cos(l)+side[i]*sin(l))}
 }
 // The frame rests on both wheels and leans about the line of contact. Over the front wheel it turns about that wheel.
 function pose(){
  const c=car,p=c.slope-c.dive,f=c.fall
  c.y=c.h+max(0,c.shake)*.5+base/2*max(0,sin(c.dive))+(f?.1*smooth(f.t/.4):0)
  Object.assign(c,frame(c.a+c.twist,p,c.lean+c.tilt+c.sway))
  c.vx=sin(c.a)*c.speed;c.vz=cos(c.a)*c.speed
  c.thrown=null
  // Falling aside the rider and the bicycle part: he comes down by foot, hand and seat.
  if(f?.kind==='side')c.thrown={...frame(c.a,Math.atan(slope(c.x,c.z,c.a)),0),at:[c.x,level(c.x,c.z,c.a),c.z],t:f.t}
  if(f?.kind==='over'){
   // The rider flies on alone: a curve through the air, then flat on the ground.
   const t=min(f.t,.62),r=smooth(f.t/.5)*1.5,go=f.v*(t*.62+.1*(1-exp(-max(0,f.t-.62)*4))),x=c.x+sin(c.a)*go,z=c.z+cos(c.a)*go
   const pool=water(x,z),ground=max(terrain(x,z),pool?pool[0]-.28:-1e9),y=max(ground+.2*smooth(f.t/.5),f.h+1.5*t+f.v*.05*t-gravity*t*t*.95)
   c.thrown={...frame(c.a,-r,0),at:[x,f.t>.62?ground+.2:y,z],t:f.t}
  }
 }
 const fresh=()=>({speed:0,steer:0,bars:0,lean:0,tilt:0,sway:0,rate:0,dive:0,diving:0,rush:0,back:0,last:0,slope:0,spin:0,crank:0,travel:0,effort:0,breath:1,
  chain:true,strain:0,limit:1.4+random()*2.2,fixing:0,hands:true,grab:0,scrub:0,front:0,mode:'stand',grace:0,fall:null,depth:0,wade:0,drops:[],dry:null,dab:null,saves:0,foot:-1,twist:0,
  vy:0,air:0,shake:0,shaking:0,jolt:0,hole:'',pedalling:false,hard:false,braking:false,skid:false,blocked:false,held:0,bump:0,news:[]})
 function find(x,z,a,only){
  for(let i=0;i<=24;i++){
   const n=i?max(12,4*i):1
   for(let j=0;j<n;j++){
    const t=a+tau*j/n,u=x+.25*i*sin(t),v=z+.25*i*cos(t)
    if(!fits(u,v,a))continue
    if(only)return true
    Object.assign(car,{x:u,z:v,a},fresh());car.dry=car.shore=[u,v,a];car.h=car.last=level(u,v,a);car.slope=Math.atan(slope(u,v,a))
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
 const say=what=>car.news.push(what)
 // slow: lost balance, slide: the wheel went from under, over: over the bars, hit: into a wall, hole, land.
 function topple(kind,side=sign(car.lean+car.tilt)||1){
  const c=car
  if(c.fall)return
  c.fall={kind:kind==='over'||kind==='hit'||kind==='water'?'over':'side',why:kind,side,t:0,v:max(abs(c.speed),kind==='over'?c.rush:0),h:c.h,from:c.lean+c.tilt,dive:c.dive}
  c.hands=true;c.effort=0;c.mode='fall';c.dab=null;c.foot=side;say('fall')
  // A hard knock may take the chain off as well.
  if(c.chain&&c.fall.v>4&&random()<.2)c.chain=false
 }
 function rise(){
  // Out of deep water: back to the bank, turned away from the water.
  if(car.fall?.why==='water'){const chain=car.chain,at=car.dry;if(place(at[0],at[1],at[2]+PI)||place(...at))car.chain=chain;return}
  Object.assign(car,{fall:null,dab:null,twist:0,speed:0,lean:0,tilt:0,rate:0,dive:0,diving:0,vy:0,air:0,front:0,steer:0,scrub:0,mode:'stand',grace:0,h:level(car.x,car.z,car.a)});car.last=car.h}
 // One push on the pedal button.
 function tap(){
  const c=car
  if(c.fall){if(c.fall.t>1.1)rise();return}
  if(!c.chain){if(c.mode==='stand'&&abs(c.speed)<.1){c.fixing++;say('link');if(c.fixing>=5){c.chain=true;c.fixing=0;c.strain=0;c.limit=1.4+random()*2.2;say('chained')}}return}
  c.effort=min(1,c.effort+.27)
 }
 function letGo(){
  const c=car
  if(c.fall||c.mode!=='ride')return c.hands=true
  c.hands=!c.hands;return c.hands
 }
 // A foot goes out to the ground. It holds or it does not: the faster and the oftener, the worse the odds.
 function stepOut(side,odds){
  const c=car;c.dab={side,t:0,good:random()<odds-.18*c.saves};c.foot=side;c.saves=min(3,c.saves+1);c.hands=true;c.effort*=.3;say('dab')
  return c.dab.good
 }
 function knock(k){
  const c=car
  c.jolt=max(c.jolt,k);c.shaking-=k*1.5
  c.rate+=(random()-.5)*k*(c.hands?.45:3.4)
  if(k>.5)say('hole')
  if(c.chain&&k>1.25&&random()<.05){c.chain=false;say('chain')}
 }
 function step(h,input){
  const c=car,v=c.speed
  c.shaking+=(-900*c.shake-16*c.shaking)*h;c.shake+=c.shaking*h
  if(c.fall)return falling(h)
  const loose=clamp(soft(c.x,c.z),0,1),hold=clamp(grip(c.x,c.z),.1,1),stones=clamp(rough(c.x,c.z),0,1)
  const grade=clamp(slope(c.x,c.z,c.a),-.8,.8),down=grade/hypot(1,grade)*gravity,flying=c.air>.05
  if((input.hand||input.left||input.right)&&!c.hands&&(input.hand||v<2.6))c.hands=true
  const turn=+!!input.right- +!!input.left
  const deep=c.depth=depth(c.x,c.z)
  // The place to come back to is a little way before the water.
  if(!deep&&c.mode==='ride'&&hypot(c.x-c.shore[0],c.z-c.shore[1])>2){c.dry=c.shore;c.shore=[c.x,c.z,c.a]}
  // Held longer, the bars and the lean go further, past what the tyres can hold.
  c.steer+=clamp(turn-c.steer,-(turn*c.steer<0||!turn?4.5:abs(c.steer)<.4?2.6:.45)*h,(turn*c.steer<0||!turn?4.5:abs(c.steer)<.4?2.6:.45)*h)
  if(c.held>0){
   c.held-=h
   // Held up by a fence or a bank, the rider swings the bicycle round on the spot.
   const away=c.a+c.steer*2*h
   if(turn&&!input.stop&&!input.hand&&fits(c.x,c.z,away)){c.a=away;return}
  }
  c.effort=max(0,c.effort-h*.85)
  const e=max(input.gas?.4:0,c.effort),legs=c.chain&&e>.05&&!input.stop&&!flying,burst=clamp((e-.45)/.55,0,1)
  c.breath=clamp(c.breath+h*(burst>.2?-.085*burst:.05),0,1)
  const strong=burst*(.35+.65*c.breath)
  // Legs give power, and no more than the weight of the body on one pedal when slow. One gear: at 34 km/h they spin in vain.
  const force=legs?min(150+210*strong,(150*min(1,e/.4)+350*strong)/max(.5,v))*clamp((9.6-v)/2.2,0,1)*clamp((.7-deep)/.3,0,1)/mass:0
  const drag=.06+.8*loose+.0036*v*v+deep*(.9+.5*v*v)
  c.pedalling=legs&&c.mode!=='walk';c.hard=c.pedalling&&burst>.3
  if(c.mode==='stand'){
   c.dab=null;c.tilt+=(.1*c.foot-c.tilt)*(1-exp(-6*h));c.lean*=exp(-8*h);c.sway*=exp(-8*h);c.rate=0;c.hands=true
   // The brake that has just stopped it does not at once push it backwards.
   c.back=input.stop&&!input.gas?c.back+h:0
   if(c.back>1.1)c.mode='walk'
   else if(legs){
    if(force>down+drag+.16){c.mode='ride';c.grace=2.1;c.tilt=0;c.rate=0}
    else if(input.gas)c.mode='walk'
   }else if(input.gas&&!c.chain)return
   if(c.mode==='stand'){c.speed=0;return settle(h)}
  }
  let speed=v,brake=0
  if(c.mode==='walk'){
   // On foot beside the bicycle: up what the legs cannot ride, and back out of a corner.
   const want=input.stop?-.7:input.gas||e>.1?1.15:0
   c.tilt*=exp(-6*h);c.lean*=exp(-8*h);c.sway*=exp(-8*h)
   speed+=clamp(want-speed,-3*h,2.5*h)
   if(!want&&abs(speed)<.05){c.mode='stand';speed=0}
   else if(want>0&&c.chain&&max(150/mass,c.hard?0:force)>down+drag+.45){c.mode='ride';c.grace=1.6;c.rate=0}
  }else{
   speed+=(force-down)*h;speed-=sign(speed)*min(abs(speed),drag*h)
   // The hub brakes only through the chain. The front brake bites harder the longer it is squeezed.
   const rear=input.stop&&c.chain?3*min(1,hold*1.2):0
   c.front=input.hand&&!flying?min(1,c.front+2.3*h):max(0,c.front-6*h)
   brake=c.front*9.2*min(1,hold/.5)
   if(!flying)speed-=sign(speed)*min(abs(speed),(rear+brake)*h)
   c.skid=rear>0&&v>2.5&&hold<.85
   if(brake&&hold<.38&&c.front>.6&&v>2.2)return topple('slide',turn||1)
   if((input.stop||input.hand)&&abs(speed)<.25&&c.dive<.1){speed=0;c.mode='stand';c.grace=0;c.hands=true}
   if(speed<-.3){c.mode='stand';speed=0} // rolled back: a foot on the ground
  }
  c.braking=!!(brake||input.stop)&&abs(v)>.05
  // Strain on the chain: standing on the pedals, slow and uphill.
  if(c.mode==='ride'&&c.chain){
   if(c.hard&&force>1.6&&down>.3)c.strain+=h*(force-1.2);else c.strain=max(0,c.strain-h*.5)
   if(c.strain>c.limit){c.chain=false;c.strain=0;c.effort=0;say('chain')}
  }
  // The whole weight against the front wheel.
  if(c.mode==='ride'&&!flying){
   const push=(v>.4?brake*tall:0)-gravity*(ahead*cos(c.dive)-tall*sin(c.dive))-down*tall*.8
   c.diving+=push/1.15*h;c.dive+=c.diving*h
   if(c.dive<=0){c.dive=0;c.diving=max(0,c.diving);c.rush=v}
   if(c.dive>.8)return topple('over')
  }
  // Balance. Speed holds the bicycle up; without hands it has to be a good speed.
  const cruise=c.hands?1.45:3.1,command=c.steer*(c.hands?1:.3)
  let yaw=0
  if(c.mode==='ride'){
   c.grace=max(0,c.grace-h)
   if(!flying){
    const most=min(tan(.5)/base*max(v,0),tan(.86)*gravity/max(1,v)),side=command*most*v/gravity
    yaw=command*most
    const mu=(.86*hold)*(c.skid?.75:1)*(1-.35*min(1,c.front))
    c.scrub=abs(side)>mu?c.scrub+h:c.scrub<0?min(0,c.scrub+h):max(0,c.scrub-3*h)
    if(c.scrub>.28){
     if(v>6||!stepOut(sign(side),.62-.05*v))return topple('slide',sign(side))
     // The boot scrapes along and holds the wheel up, at the price of half the turn.
     c.scrub=-.35;c.steer*=.25;speed*=.72;c.shaking-=.5
    }
    c.near=abs(side)>mu*.82
    c.lean+=(Math.atan(side)-c.lean)*(1-exp(-h*7))
   }
   const weak=1-v/cruise
   c.saves=max(0,c.saves-h*.12)
   if(c.dab){
    const b=c.dab;b.t+=h
    if(b.good){
     // Leaning on the leg, then pushed off it.
     c.rate+=(-60*(c.tilt-b.side*(b.t<.22?.2:-.03))-11*c.rate)*h;speed*=exp(-(b.t<.3?1.5:0)*h)
     if(b.t>.5){c.dab=null;c.grace=1.1;if(speed<.75&&!legs){speed=0;c.mode='stand'}}
    }else c.rate+=b.side*(b.t<.16?-2:7)*h // the leg gives way
   }else if(weak>0&&c.grace<=0&&abs(c.tilt)>.24&&c.tilt*c.rate>0)stepOut(sign(c.tilt),c.hands?.68:.35)
   else if(weak>0&&c.grace<=0){
    if(abs(c.tilt)<.02&&abs(c.rate)<.05)c.rate=(random()<.5?-1:1)*.09
    c.rate+=(3.6*weak*c.tilt+.35*weak*sign(c.tilt)-3.4*turn)*h
   }else c.rate+=(-(c.hands?26:9)*c.tilt-(c.hands?7:2.6)*c.rate)*h+(random()-.5)*(.02+stones*v*(c.hands?.012:.05))
   c.tilt+=c.rate*h
   if(abs(c.tilt)>(c.hands?.55:.42))return topple('slow',sign(c.tilt))
   c.wobble=weak>0&&c.grace<=0&&abs(c.tilt)>.09||!c.hands&&abs(c.tilt)>.16
   // Up off the saddle the bicycle swings under the rider.
   c.sway+=((c.hard?.11*sin(c.crank*tau):0)-c.sway)*(1-exp(-h*9))
   if(input.stop||input.hand)c.sway*=.98
  }else{c.near=c.wobble=false;yaw=v*tan(clamp(c.steer,-1,1)*.5)/base}
  c.bars=c.mode==='ride'?clamp(Math.atan(yaw*base/max(.7,v))+(c.wobble?.22*sin(c.travel*7)+c.tilt*.5:0),-.7,.7):c.steer*.5
  speed=clamp(speed,-.7,19)
  const d=speed*h,a=c.a+yaw*h,x=c.x+d*sin(a),z=c.z+d*cos(a)
  if(d&&!fits(x,z,a,c.h)){
   const lake=[.75,0,-.75].some(k=>depth(x+k*sin(a),z+k*cos(a))>DEEP)
   if(lake&&v>2.1)return topple('water')
   c.lake=lake
   if(!lake)c.bump=max(c.bump,abs(v))
   c.blocked=true;c.held=.35
   if(v>4.2)return topple('hit')
   c.speed=0;c.mode='stand';return
  }
  if(d)c.blocked=false
  Object.assign(c,{x,z,a,speed,spin:c.spin+d/radius,travel:c.travel+d})
  if(c.pedalling)c.crank+=max(d,h*.25)/(tau*radius)/gear
  else if(legs===false&&!c.chain&&e>.1&&c.mode==='ride')c.crank+=h*1.6 // nothing to hold the pedals
  // Small stones all the time, and holes.
  if(c.air<.05&&c.mode==='ride'){
   c.shaking+=(random()-.5)*stones*v*.32
   const deep=stones>.05?pit(x,z):0,id=deep?floor(x/cell)+','+floor(z/cell):''
   if(deep&&id!==c.hole)knock(deep*(.16+.085*v)*(.35+.65*stones))
   c.hole=id
  }
  settle(h)
 }
 // Up and down: the ground carries, a sharp edge throws up, and what flew lands.
 function settle(h){
  const c=car,g=level(c.x,c.z,c.a),want=Math.atan(slope(c.x,c.z,c.a))
  const y=c.h+(c.vy-gravity*h/2)*h,vy=c.vy-gravity*h
  if(y>g+.004&&c.mode==='ride'){c.h=y;c.vy=vy;c.air+=h;c.slope+=(want-c.slope)*(1-exp(-h*3))}
  else{
   const climb=clamp((g-c.last)/h,-9,2.6),hit=climb-c.vy
   if(c.air>.14&&!c.fall){
    say('land');if(hit>6.8)return topple('land')
    if(hit>1.4)knock(min(2,hit*.28))
   }
   c.h=g;c.vy=Number.isFinite(climb)?climb:0;c.air=0;c.slope+=(want-c.slope)*(1-exp(-h*16))
  }
  c.last=g
 }
 function falling(h){
  const c=car,f=c.fall;f.t+=h
  c.speed=sign(c.speed)*max(0,abs(c.speed)-(f.kind==='over'?11:6.5)*h)
  const x=c.x+c.speed*h*sin(c.a),z=c.z+c.speed*h*cos(c.a)
  c.depth=depth(c.x,c.z)
  if(f.why==='water'?!contact(x,z,.3):fits(x,z,c.a,c.h)){c.x=x;c.z=z;c.spin+=c.speed*h/radius}else c.speed=0
  c.h=max(level(c.x,c.z,c.a),c.h-(c.depth>.3?1.4:4)*h)
  c.tilt=0;c.sway*=exp(-9*h);c.pedalling=c.hard=c.near=c.wobble=false
  if(f.kind==='side'){
   // The bicycle drops, bounces once and swings round its front wheel.
   const t=max(0,f.t-.12)/.42;c.lean=f.from+(f.side*1.38-f.from)*(t<1?t*t:1-.09*abs(sin((t-1)*5))*exp(-(t-1)*2.6))
   c.twist=f.side*min(.75,.12+.07*f.v)*smooth(f.t/.8);c.bars+=(f.side*.62-c.bars)*(1-exp(-7*h))
  }
  else{
   // It stands up on the front wheel, falls back and lies down on its side.
   c.dive=f.t<.3?f.dive+(1.15-f.dive)*sin(f.t/.3*PI/2):1.15*(1-smooth((f.t-.3)/.4))
   c.lean=f.from+(f.side*1.36-f.from)*smooth((f.t-.3)/.45)
  }
  if(!f.down&&f.t>.46){f.down=true;c.shaking-=1.6;say('down')}
  // The rider goes in a moment after the bicycle.
  if(f.kind==='over'&&!f.in&&f.t>.6){f.in=true;pose();const [x,,z]=c.thrown.at,pool=water(x,z);if(pool&&pool[1]>.04){burst(x,pool[0],z,min(1,.35+f.v*.08),c.a,f.v*.3);say('plunge')}}
  if(f.kind==='side'&&!f.in&&f.t>.42){f.in=true;const x=c.x+f.side*.6*cos(c.a),z=c.z-f.side*.6*sin(c.a),pool=water(x,z);if(pool&&pool[1]>.04){burst(x,pool[0],z,min(.8,.3+f.v*.08),c.a,f.v*.3);say('plunge')}}
  if(f.t>5)rise()
 }
 // Water thrown about: drops {x,y,z,u,v,w,t,r,level} fly and fall back, rings spread where something went in.
 const drop=(x,y,z,u,v,w,r,level)=>{if(car.drops.length<320)car.drops.push({x,y,z,u,v,w,t:0,r,level})}
 function burst(x,y,z,power,a,on){
  for(let i=0;i<30+110*power;i++){const b=random()*tau,q=(.5+2.6*random())*(.4+power);drop(x,y,z,q*sin(b)+on*sin(a),(1.5+4*random())*(.45+.75*power),q*cos(b)+on*cos(a),.014+.036*random(),y)}
  for(const t of [0,-.18])car.drops.push({ring:true,x,y,z,t,power})
 }
 // Each wheel in the water throws a fan to both sides, the rear one a tail behind.
 let owed=0
 function splash(dt){
  const c=car,v=abs(c.speed),s=sin(c.a),b=cos(c.a)
  for(const o of c.drops){o.t+=dt;if(!o.ring){o.v-=gravity*dt;o.x+=o.u*dt;o.y+=o.v*dt;o.z+=o.w*dt}}
  c.drops=c.drops.filter(o=>o.ring?o.t<1.5:o.y>o.level-.03&&o.t<2)
  let wet=0
  if(c.fall&&c.fall.t>.3){c.wade=0;return}
  for(const k of [base/2,-base/2]){
   const x=c.x+k*s,z=c.z+k*b,pool=water(x,z);if(!pool||pool[1]<.012||c.air>.05)continue
   wet=max(wet,min(1,pool[1]/.16))
   if(k>0&&!c.wade&&v>1.2){burst(x,pool[0],z,min(.75,v*.075),c.a,v*.35);say('splash')}
   owed+=dt*v*v*4.2*min(1,pool[1]/.1)*(k>0?1:.8)
   for(;owed>1;owed--){
    const side=random()<.5?-1:1,out=side*(.25+.24*v*random()),back=k>0?.45*v*random():-.12*v*random(),lift=(.5+.34*v*random())*(k>0?.8:1.15)
    drop(x+side*.04*b,pool[0]+.01,z-side*.04*s,out*b+back*s,lift,-out*s+back*b,.012+.026*random(),pool[0])
   }
   if(random()<dt*v*1.6)c.drops.push({ring:true,x,y:pool[0],z,t:.1,power:.1})
  }
  c.wade=wet
 }
 let left=0
 function advance(dt,input){
  car.bump=0;car.jolt=0;car.news.length=0
  left=min(left+max(0,dt),.2)
  // No remainder stays for the next frame: it would make the ride jerk.
  const n=left<1e-4?0:Math.ceil(left*120-.06),h=left/n
  for(let i=0;i<n;i++)step(h,input)
  if(n)left=0
  splash(clamp(dt,0,.1))
  pose()
 }
 return {car,place,canPlace:(x,z,a)=>find(x,z,a,true),spawn,advance,contact,tap,letGo,cg:.75}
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
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// How the rider comes down beside the bicycle: a leg out, it folds, a hand to the ground, the seat, and there he sits.
function tumble(c){
 const f=c.fall,s=f.side,t=f.t,hard=clamp((f.v-2.5)/5,0,1),{pedal,grip}=limbs(c),from=clamp(f.from,-.8,.8)
 const tip=([x,y,z])=>[x*cos(from)+y*sin(from),y*cos(from)-x*sin(from),z] // a point of the bicycle where the fall began
 const start=tip([0,...saddle]),go=smooth(t/.62),land=min(1,t/.56),away=.72+.5*hard
 const hip=[start[0]+(s*away-start[0])*go,start[1]+(.2-start[1])*land*land+(t>.56?.07*max(0,sin((t-.56)*9))*exp(-(t-.56)*5):0),start[2]+(-.2+.55*hard-start[2])*go]
 // The body tips after the hip, rolls the further the faster it was, and sits up again.
 const up=smooth((t-.75-.45*hard)/.75),roll=s*(abs(from)*.7+(.62+.75*hard-abs(from)*.7)*smooth(t/.5))*(1-up)+s*.1*up
 const cr=cos(roll),sr=sin(roll)
 const own=([x,y,z])=>{const X=x-hip[0],Y=y-hip[1];return [-(X*cr-Y*sr),X*sr+Y*cr+.455,z-hip[2]-.39]}
 const sat=smooth((t-.2)/.6),seat=(k,far)=>[hip[0]+k*.17,.1+(k===s?0:.16*hard*(1-up)),hip[2]+far]
 return {hip,render:(at,pose)=>RiderRig.render([],at,'fisherman',pose,false),
  at:(x,y,z)=>{const Y=y-.455;return [hip[0]+x*cr+Y*sr,hip[1]+Y*cr-x*sr,hip[2]-z+.39]},
  pose:{lean:-s*.16*sin(min(1,t/.8)*PI),bend:.3*(1-sat)-.24*up+.42*sat*(1-up),look:-s*.55*smooth(t/.25)*(1-up)+.25*sin(t*2.2)*up,
   boot:k=>{
    const q=-k,[x,y,z]=pedal(q),rest=tip([x,y+.115,z-.075])
    // The near foot is already out on the ground; the far one is drawn over the frame.
    const out=q===s?[start[0]+s*(.12+.3*smooth(t/.14)),.1,-.02]:mix(rest,[hip[0]-s*.12,.42,.32],smooth(t/.4))
    return own(mix(q===s?mix(rest,out,smooth(t/.1)):out,seat(q,q===s?.52:.42),sat))
   },
   wrist:k=>{
    const q=-k,[x,y,z]=grip(q),hold=tip([x,y+.01,z-.075])
    if(q===s)return own(mix(hold,[hip[0]+s*(.44-.1*up),.05,hip[2]+.12-.3*up],smooth((t-.05)/.3)))
    return own(mix(hold,[hip[0]-s*.13,.5,hip[2]+.36],smooth((t-.3)/.5)))
   }}}
}
// How the rider holds the body: on the saddle, up on the pedals, without hands, a foot on the ground, on foot, in the air.
function person(c){
 if(!globalThis.RiderRig||!globalThis.Riders)return null
 if(c.fall?.kind==='side'){const q=tumble(c);return q.render(q.at,q.pose)}
 const {pedal,grip}=limbs(c),ease=(k,to,by=.16)=>c[k]=(c[k]??to)+(to-(c[k]??to))*by
 const over=!!c.thrown,walk=c.mode==='walk',stand=ease('standing',c.hard?1:0),free=ease('free',c.hands?0:1),down=ease('reach',c.mode==='stand'||c.dab?1:0,c.dab?.45:.16),fast=clamp((c.speed-7)/6,0,1)*(1-free)
 const hip=walk?[-.42,.9,-.12]:over?[0,.98,-.1]:[c.dab?c.dab.side*-.05*down:0,saddle[0]+.1*stand,saddle[1]+.17*stand]
 const up=hip[1]-.455,on=hip[2]+.39,own=([x,y,z])=>[-(x-hip[0]),y-up,z-on] // the figure has its left at +X
 const stride=c.travel*2.3,wave=over?sin(c.thrown.t*17)*.12*max(0,1-c.thrown.t):0
 // A foot on the ground stays on the ground however the frame leans.
 const l=c.lean+c.tilt+c.sway,wide=c.foot*(c.dab?.46:.27),ground=[wide*cos(l)-.1*sin(l),.1*cos(l)+wide*sin(l),c.dab?.12-.5*min(.5,c.dab.t)*min(1,c.speed/2):-.02]
 const pose={
  lean:over?0:-(c.pedalling?.03+.09*stand:0)*sin(c.crank*tau)+(c.dab?c.dab.side*.3*down:0),
  bend:walk?.12:over?.02:.3+.2*stand+.3*fast-.3*free,look:-(c.steer||0)*.3-(c.dab?c.dab.side*.4:0),
  boot:k=>{
   const s=-k
   if(over)return own([s*.17,.16+wave*s,-.16])
   if(walk)return own([hip[0]+s*.1,.11+.13*max(0,cos(stride+(s>0?PI:0))),hip[2]+.02+.3*sin(stride+(s>0?PI:0))])
   const [x,y,z]=pedal(s)
   return own(s===c.foot&&down>.01?mix([x,y+.115,z-.075],ground,down):[x,y+.115,z-.075])
  },
  wrist:k=>{
   const s=-k
   if(over)return own([s*(.3+wave),1.72,.22])
   const [x,y,z]=grip(s)
   return own(mix([x,y+.01,z-.075],[s*.62,1.3+.05*sin(c.travel*.9+s),-.2],free))
  }
 }
 if(free<.4&&!over)pose.sweep=[0,0]
 return RiderRig.render([],(x,y,z)=>[x+hip[0],y+up,on-z],'fisherman',pose,false)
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
// It leans only half as much as the frame, otherwise the horizon tires. In a fall it goes down with the rider.
export function eye(c){
 if(c.fall?.kind==='side'){const {hip}=tumble(c),p=c.thrown;return [p.at[0]+hip[0]*p.R[0],p.at[1]+hip[1]+.68,p.at[2]+hip[0]*p.R[2]]}
 if(c.thrown){const p=c.thrown,k=1.5*Math.max(0,1-p.t/.6);return [p.at[0]+p.U[0]*.5,p.at[1]+.35+k*.6,p.at[2]+p.U[2]*.5]}
 const l=(c.lean+c.tilt)*.5*(c.fall?1.8:1),u=1.62,f=-.5+.35*(c.standing||0),r=u*sin(l)
 return [c.x+r*cos(c.a)+f*c.F[0],c.y+u*cos(l)+f*c.F[1]+c.shake*1.2,c.z-r*sin(c.a)+f*c.F[2]]
}
// Everything heard is made here: the bell of two bowls, wind, chain, brakes, holes, a fall.
// The drops as short streaks and the rings as thin bands, as loose triangles: place from the bicycle, normal, colour.
function waterMesh(c){
 const out=[],face=(p,q,o,k)=>{for(const a of [p,q,o])out.push(a[0]-c.x,a[1]-c.y,a[2]-c.z,0,1,0,.66*k,.8*k,.88*k)}
 for(const o of c.drops){
  if(o.ring){
   if(o.t<=0)continue
   const r=.1+(.55+1.1*o.power)*o.t,w=.07*(1-o.t/1.5),at=(i,q)=>[o.x+q*cos(i*PI/12),o.y+.02,o.z+q*sin(i*PI/12)]
   for(let i=0;i<24;i++){face(at(i,r),at(i+1,r),at(i,r+w),.9);face(at(i+1,r),at(i+1,r+w),at(i,r+w),.9)}
   continue
  }
  const q=.03,r=o.r*(1-.3*o.t),b=o.x*31+o.z*17,u=cos(b)*r,w=sin(b)*r,tip=[o.x+q*o.u,o.y+q*o.v+r,o.z+q*o.w]
  face([o.x-w,o.y,o.z+u],[o.x+w,o.y,o.z-u],tip,1.05);face([o.x-u,o.y,o.z-w],[o.x+u,o.y,o.z+w],tip,.92)
 }
 return new Float32Array(out)
}
let audio,tick=0,turnOf=0,noise,wind,hiss,squeal,wash,breathing=0
// Load once, alongside the bicycle AudioContext, off the frame loop.
let voiceBuffer,voiceSource,voiceRequest,voicedFall
function loadVoice(){
 if(!voiceBuffer&&!voiceRequest)voiceRequest=fetch(new URL('./kholiera.mp3?v=2',import.meta.url))
  .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
  .then(bytes=>audio.decodeAudioData(bytes))
  .then(buffer=>{voiceBuffer=buffer})
  .catch(()=>{voiceRequest=null})
}
function stopVoice(){
 if(voiceSource){voiceSource.stop();voiceSource=null}
 voicedFall=null
}
function exclaim(fall,t){
 if(!fall||fall===voicedFall||!voiceBuffer)return
 stopVoice()
 voicedFall=fall
 const src=voiceSource=audio.createBufferSource()
 src.buffer=voiceBuffer
 src.connect(audio.destination)
 src.onended=()=>{if(voiceSource===src)voiceSource=null}
 src.start(t+.48)
}
export function enableSound(){
 try{
  if(!audio){
   audio=new AudioContext();noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
   const d=noise.getChannelData(0);let low=0;for(let i=0;i<d.length;i++){low+=(Math.random()*2-1-low)*.35;d[i]=low*1.6}
   const loop=(type,f,q)=>{const n=audio.createBufferSource(),b=audio.createBiquadFilter(),g=audio.createGain();n.buffer=noise;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;n.connect(b).connect(g).connect(audio.destination);n.start(0,Math.random());return {b,g:g.gain}}
   wind=loop('bandpass',420,.6);hiss=loop('lowpass',240,.4);wash=loop('bandpass',1500,.5)
   const o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';o.frequency.value=1180;g.gain.value=0;const b=audio.createBiquadFilter();b.type='bandpass';b.frequency.value=2360;b.Q.value=9
   o.connect(b).connect(g).connect(audio.destination);o.start();squeal={o,g:g.gain}
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  loadVoice()
 }catch{}
}
function tone(at,f,level,long){
 const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f
 g.gain.setValueAtTime(level,at);g.gain.exponentialRampToValueAtTime(.0001,at+long)
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+long)
}
function puff(at,f,q,level,long,rise=.004){
 const n=audio.createBufferSource(),b=audio.createBiquadFilter(),g=audio.createGain();n.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+long)
 n.connect(b).connect(g).connect(audio.destination);n.start(at,Math.random());n.stop(at+long)
}
function bowls(at,level=1){for(const [f,k,l] of [[2090,.05,.5],[3340,.034,.34],[5270,.02,.2]])tone(at,f*(1+Math.random()*.012),k*level,l)}
export function bell(){
 enableSound();if(!audio)return
 const t=audio.currentTime+.01
 for(let i=0;i<9;i++)bowls(t+i*.055+(i>4?.16:0),1.5)
}
export function silence(){stopVoice();if(audio)for(const p of [wind.g,hiss.g,squeal.g,wash.g]){p.cancelScheduledValues(0);p.setTargetAtTime(0,audio.currentTime,.06)}}
const feel=ms=>{try{navigator.vibrate?.(ms)}catch{}}
export function sound(c,dt){
 if(!dt)return
 for(const w of c.news)if(w==='down')feel([90,40,60]);else if(w==='chain')feel(40);else if(w==='link')feel(15);else if(w==='dab')feel(30);else if(w==='splash')feel(25)
 if(c.jolt>.45)feel(Math.round(12+22*c.jolt))
 if(audio?.state!=='running')return
 const t=audio.currentTime,v=abs(c.speed)
 // Each level falls away by itself, so that nothing howls on when the frames stop.
 const hold=(p,to)=>{p.cancelScheduledValues(t);p.setTargetAtTime(to,t,.09);p.setTargetAtTime(0,t+.35,.12)}
 hold(wind.g,Math.min(.85,(v/13)**2*.62)*(1+.25*sin(t*2.1)+.15*sin(t*5.3)));wind.b.frequency.setTargetAtTime(300+48*v,t,.2)
 hold(hiss.g,c.air>.05||c.fall?0:Math.min(.4,v*.032));hold(wash.g,c.fall?0:Math.min(1.1,c.wade*v*.17)*(1+.3*sin(t*17)*sin(t*6.1)));hold(squeal.g,c.front>.25&&v>1.2?.035*c.front:0);squeal.o.frequency.setTargetAtTime(1080+26*v,t,.05)
 for(const w of c.news){
  if(w==='down'){exclaim(c.fall,t);puff(t,150,.8,1.3,.3);puff(t+.05,2600,1.5,.35,.22);bowls(t+.03,.7);bowls(t+.21,.35)}
  if(w==='chain')for(let i=0;i<7;i++)puff(t+i*.045+Math.random()*.02,2600+900*Math.random(),6,.7,.05)
  if(w==='link'){puff(t,3100,7,.8,.05);puff(t+.06,2300,7,.6,.05)}
  if(w==='chained'){puff(t,1500,4,.9,.09);bowls(t+.08,.3)}
  if(w==='dab'){puff(t,700,1.2,.8,.2);puff(t+.02,190,1,.7,.1)}
  if(w==='land')puff(t,120,.8,.6,.16)
 }
 if(c.jolt>.3){puff(t,170,1,Math.min(1.2,c.jolt),.13);puff(t+.01,2900,3,.16*c.jolt,.07);if(c.jolt>.7)bowls(t+.02,.22)}
 if(c.bump>1.5)puff(t,130,1,.8,.2)
 if(c.pedalling){
  const half=Math.floor(c.crank*2);if(half!==turnOf){turnOf=half;puff(t,900,3,c.hard?.2:.07,.09);if(c.hard)puff(t+.02,430,9,.3,.12)}
  // Out of breath.
  breathing+=dt*(c.breath<.6?1.6:0);if(breathing>1){breathing=0;puff(t,1100,1.2,.22*(1-c.breath),.4,.16)}
 }
 if(c.pedalling||v<.6||!c.chain){tick=0;return}
 tick+=v*dt;if(tick>.24){tick%=.24;tone(t,1450,.012,.018)}
}
export async function renderer(engine,BAB,restore){
 const response=await fetch(new URL('./bike/bike.bin?v=2',import.meta.url),{signal:AbortSignal.timeout(20000)})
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
 uniform vec3 turn;uniform float loose;
 varying vec3 normal,ray;varying vec4 finish;
 ${view}
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 vec3 about(vec3 q,float a){vec3 k=vec3(0.,${n(tube[0])},${n(tube[1])});return q*cos(a)+cross(k,q)*sin(a)+k*dot(k,q)*(1.-cos(a));}
 void main(){
  vec3 q=point,n=normalPart.xyz;float id=floor(normalPart.w+.5);
  if(id==2.||id==3.){vec2 o=vec2(${n(axle[0])},id==2.?${n(axle[1])}:${n(-axle[1])});mat2 r=rot(turn.x);q.yz=o+r*(q.yz-o);n.yz=r*n.yz;}
  if(id==1.||id==2.){vec3 o=vec3(0.,${n(head[0])},${n(head[1])});q=o+about(q-o,turn.y);n=about(n,turn.y);}
  // A chain that has come off hangs down from the wheel to the pedals.
  if(id==7.&&loose>.5){float far=clamp((q.z+.62)/.5,0.,1.);q.y-=far*(q.y>.36?.13:.06);q.x+=.02*far;}
  if(id>3.5&&id<6.5){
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
 }`},['point','normalPart','paint'],[...names,'turn','loose'],[],'',null,restore)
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
 let skin,room=0,pool,space=0
 restore()
 return {draw(c,eyes,origin,F,R,B,lx,ly,day,sun){
  const common=(f,own=c,at=origin)=>{
   engine.enableEffect(f)
   f.setFloat3('origin',...at);f.setFloat3('axisR',...own.R);f.setFloat3('axisU',...own.U);f.setFloat3('axisF',...own.F)
   f.setFloat3('front',...F);f.setFloat3('side',...R);f.setFloat3('up',...B);f.setFloat2('lens',lx,ly);f.setFloat3('sun',...sun);f.setFloat('day',day)
  }
  common(fx);fx.setFloat3('turn',c.spin%tau,c.bars||0,c.crank*tau%tau);fx.setFloat('loose',c.chain?0:1)
  engine.bindBuffersDirectly(vb,ib,[3,4,4],44,fx)
  engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,size)
  const loose=eyes?null:person(c),mesh=loose&&dressed(loose) // from the saddle only the bars are in sight
  if(mesh?.length){
   if(mesh.length>room){room=mesh.length;skin=engine.createDynamicVertexBuffer(new Float32Array(room))}
   engine.updateDynamicVertexBuffer(skin,mesh)
   const t=c.thrown;common(body,t||c,t?[origin[0]+t.at[0]-c.x,origin[1]+t.at[1]-c.y,origin[2]+t.at[2]-c.z]:origin);engine.bindBuffersDirectly(skin,null,[3,3,3],36,body)
   engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,mesh.length/9)
  }
  if(c.drops.length){
   const v=waterMesh(c)
   if(v.length){
    if(v.length>space){space=v.length*2;pool=engine.createDynamicVertexBuffer(new Float32Array(space))}
    engine.updateDynamicVertexBuffer(pool,v)
    common(body,{R:[1,0,0],U:[0,1,0],F:[0,0,1]});engine.bindBuffersDirectly(pool,null,[3,3,3],36,body)
    engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,v.length/9)
   }
  }
  restore()
 }}
}
