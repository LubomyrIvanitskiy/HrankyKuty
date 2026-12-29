// Distances in metres, time in seconds. The slope follows Shkilna (road 15).
globalThis.SchoolSled=(()=>{
 const {min,max,hypot,cos,sin,atan2,abs,exp,PI}=Math
 const clip=(v,a,b)=>min(b,max(a,v))
 const end=148,turn=53,ax=-110.1,az=-111.1
 const a0=atan2(52.9,63.7),a1=atan2(60.1,89.8)
 function path(s,l=0){
  // Round the street's change of heading over twelve metres.
  const t=clip((s-turn+6)/12,0,1),u=s-turn,v=u>6?u:6*t*t
  const a=a0+(a1-a0)*t
  return {x:ax+(u-v)*sin(a0)+v*sin(a1)+l*cos(a),
          z:az+(u-v)*cos(a0)+v*cos(a1)-l*sin(a),a}
 }
 function snow(s,l){
  const pile=(at,side,w,d)=>exp(-(((s-at)/d)**2+((l-side)/w)**2))
  return .012*sin(2.7*s+.7*l)+.008*cos(5*s-1.3*l)+.009*sin(1.31*s+2*l)
   +.09*pile(28,.2,1.7,1.45)+.14*pile(51,.1,1.5,1.5)
   +.46*pile(64,1.48,.61,1.1)+.38*pile(77,-1.46,.66,1.24)
   +.08*max(0,abs(l)-1.25)**2
 }
 function course(ground,origin,blocked){
  // The parked sled follows Shkilna. Menu rides follow the player's heading.
  const route=origin?((s,l=0)=>{
   const {x,z,a}=origin
   return {x:x+s*sin(a)+l*cos(a),z:z+s*cos(a)-l*sin(a),a}
  }):path
  // The school snow mesh ends, but the runners continue on the terrain.
  // Keep a rolling window of samples, including the grade ahead of the sled.
  const ds=.25,dl=.25,N=21,rows=new Map()
  function row(j){
   if(rows.has(j))return rows.get(j)
   const data=new Float32Array(N),s=j*ds
   const cover=origin?0:clip((end+4-s)/4,0,1)
   for(let i=0;i<N;i++){
    const l=i*dl-2.5,p=route(s,l)
    data[i]=ground(p.x,p.z)+.025+(cover?cover*(.065+snow(s,l)):0)
   }
   if(rows.size>=80)rows.delete(rows.keys().next().value)
   rows.set(j,data)
   return data
  }
  function h(s,l){
   const x=clip((l+2.5)/dl,0,N-1.001),y=s/ds
   const i=x|0,j=Math.floor(y),u=x-i,v=y-j,a=row(j),b=row(j+1)
   return (a[i]*(1-u)+a[i+1]*u)*(1-v)+(b[i]*(1-u)+b[i+1]*u)*v
  }
  function pose(s,l,yaw=0){
   // Sample all four corners in the runner frame, including sideways landings.
   const x=.48*sin(yaw),z=.48*cos(yaw),u=.26*cos(yaw),w=.26*sin(yaw)
   const fl=h(s+z+w,l+x-u),fr=h(s+z-w,l+x+u),rl=h(s-z+w,l-x-u),rr=h(s-z-w,l-x+u)
   return {y:(fl+fr+rl+rr)/4,pitch:atan2(fl+fr-rl-rr,1.92),roll:atan2(fr+rr-fl-rl,1.04)}
  }
  function spawn(){
   return {...pose(0,0),s:0,l:0,v:2.65,vy:0,side:0,spin:0,bank:0,yaw:0,rate:0,slip:0,air:0,
    shake:0,clock:0,time:0,fall:0,slide:0,rest:0,done:'',peak:0,steer:0,turnBack:0,kick:0,kicks:[0,0],effort:[0,0],braking:0}
  }
  function step(c,dt,input){
   if(c.done)return
   c.time+=dt
   const steer=c.fall?0:clip(input.steer||0,-1,1)
   if(!steer||input.brake||steer*c.turnBack<0)c.turnBack=0
   else if(!c.turnBack&&!c.air&&cos(c.yaw)<0&&(abs(c.steer)<.2||abs(c.rate)<1))c.turnBack=Math.sign(steer)
   if(abs(c.turnBack)===1&&cos(c.yaw)>.55)c.turnBack*=2
   const turning=abs(c.turnBack)===1,recovered=abs(c.turnBack)===2
   c.steer+=((recovered?0:steer)-c.steer)*(1-exp(-dt*7))
   c.braking+=((input.brake&&!c.fall?1:0)-c.braking)*(1-exp(-dt*13))
   // Each leg has its own stroke. Holding through the plant quickens
   // the sweep. Releasing early leaves a softer, slower push.
   const ready=!c.air&&!c.fall&&!input.brake&&cos(c.yaw)>.8&&abs(c.steer)<.3
   let thrust=0,kickTorque=0
   for(let i=0;i<2;i++){
    const down=input.push||(i?input.rightFoot:input.leftFoot)
    if(down&&ready&&!c.kicks[i]&&c.v<7){
     c.kicks[i]=.54;c.effort[i]=.55
    }
    if(!c.kicks[i])continue
    if(down)c.effort[i]=min(1,c.effort[i]+dt*3.5)
    const pace=c.effort[i]
    c.kicks[i]=max(0,c.kicks[i]-dt*(.46+.54*pace))
    if(!ready)continue
    const contact=sin(PI*clip((.44-c.kicks[i])/.26,0,1))
    const force=6*contact*max(0,pace-c.v/7)
    thrust+=force
    // Longitudinal forces at opposite sides of the seat cancel in yaw.
    kickTorque+=(i?-1:1)*force*1.28
   }
   c.kick=max(...c.kicks)
   const old=pose(c.s,c.l,c.yaw)
   const friction=.012+(!origin&&c.s<end&&abs(c.l)>1.58?.045:0)
   // Average over a few metres so a small bump cannot end a gentle descent.
   const slope=atan2(h(c.s+2,c.l)-h(c.s-2,c.l),4)
   const grounded=!c.air
   if(grounded&&!c.fall){
    const planted=abs(c.steer)
    const drag=9.81*friction*cos(slope)+.004*c.v*c.v+(input.brake?5.6:0)
    const cs=cos(c.yaw),sn=sin(c.yaw)
    // Resolve snow friction perpendicular to the runners. The available grip
    // saturates, so the velocity keeps pointing downhill during a spin.
    const cross=c.side*cs-c.v*sn,along=c.v*cs+c.side*sn
    // Keep the chosen turn through broadside, where along changes sign.
    // Once facing downhill, require a fresh press before another spin.
    const grip=(turning ? .85 : 3.35)+1.1*c.braking
    const force=clip(-4*cross,-grip,grip)
    c.v=max(0,c.v+dt*(thrust*cs-9.81*sin(slope)-drag-(turning ? .1 : .43)*planted-force*sn))
    c.side+=dt*(force*cs+thrust*sn-1.35*c.side-.46*c.l-1.5*sin(old.roll*cs))
    // Boot drag applies yaw torque. Both ends of a straight runner can
    // track the fall line, with an unstable balance at 90 degrees.
    const delta=c.yaw-atan2(c.side,max(.8,c.v))
    const torque=turning ? -17*c.steer : recovered ? 0 :
     (1.9+.175*c.v*c.v)*c.steer*(.16+.84*planted)*clip(along/2,-.24,1)
    c.rate+=dt*(torque+kickTorque-9*sin(2*delta)-(3.65+3*c.braking)*c.rate)
   }
   c.yaw+=dt*c.rate
   c.slip=c.side*cos(c.yaw)-c.v*sin(c.yaw)
   c.peak=max(c.peak,c.v)
   const nextS=c.s+dt*c.v*cos(slope),nextL=c.l+dt*c.side
   if(blocked){
    const front=route(nextS+.55,nextL)
    if(blocked(front.x,front.z)){
     c.v=c.side=0;c.done='Перешкода';return
    }
   }
   c.s=nextS;c.l=nextL
   if(abs(c.l)>1.68){
    // An outside runner digging into the bank can trip a broadside skid.
    const hit=abs(c.side),edge=abs(c.slip)
    if(!c.fall&&!c.air&&hit>1.1&&edge>6.2)c.fall=Math.sign(c.slip)
    c.l=Math.sign(c.l)*1.68;c.side*=-.25;c.v*=exp(-dt*.035)
    c.shake=min(1,c.shake+.16*hit)
   }
   const p=pose(c.s,c.l,c.yaw),up=(p.y-old.y)/dt
   c.shake*=exp(-dt*11)
   c.vy-=9.81*dt;c.y+=dt*c.vy
   if(c.y<=p.y){
    const impulse=max(0,up-c.vy)
    if(!c.fall&&c.air>.08&&impulse>1.6&&abs(c.slip)>5.5)c.fall=Math.sign(c.slip)
    c.shake=min(1,c.shake+.22*max(0,impulse-.16))
    c.y=p.y;c.vy=up;c.air=0
    const twist=(p.roll-old.roll)/dt
    c.spin+=(p.roll-c.bank)*dt*112-c.spin*dt*13+twist*dt*8
    if(abs(p.roll)>.32&&c.v>5)c.spin+=dt*impulse*twist*1.6
    c.pitch+=(p.pitch-c.pitch)*(1-exp(-dt*21))
    if(!c.fall&&(abs(c.bank)>.75||abs(c.spin)>6.5||abs(p.roll)>.48&&c.v>6)){
     c.fall=Math.sign(c.spin||p.roll||1)
    }
   }else{
    c.air+=dt
    // In flight there is no restoring torque from the snow. A loaded
    // outside runner can leave the centre of mass beyond the rail.
    if(!c.fall&&c.v>6&&abs(c.bank)>.36&&c.spin*c.bank>0)c.fall=Math.sign(c.bank)
    c.pitch=max(-.58,c.pitch-.65*dt)
   }
   if(c.fall){
    c.rate*=exp(-4*dt);c.v*=exp(-3.2*dt);c.side*=exp(-dt*6)
    // Pivot onto the outer runner. Snow absorbs the roll on contact.
    c.bank=c.fall*min(PI/2,c.fall*c.bank+dt*6.8)
    if(abs(c.bank)>=PI/2&&!c.air){
     c.slide+=dt
     c.v=max(0,c.v-3.8*dt)
     if(c.slide>.42&&c.v<.08&&abs(c.side)<.08){
      c.v=c.side=c.rate=c.spin=c.vy=0
      c.done='Перекинулися'
     }
    }
   }else{
    c.bank+=c.spin*dt
    // Let gravity or another push restart motion, including after a brake hold.
    const resting=!c.air&&c.v===0&&abs(c.side)<.05&&!input.brake&&!c.kick&&
     !input.push&&!input.leftFoot&&!input.rightFoot&&!steer&&-sin(slope)<=friction*cos(slope)
    c.rest=resting?c.rest+dt:0
    if(c.rest>=1.5)c.done='Зупинка'
   }
  }
  function advance(c,dt,input={}){
   c.clock+=clip(dt,0,.15)
   while(c.clock>=1/120){step(c,1/120,input);c.clock-=1/120}
  }
  return {path:route,h,spawn,advance,pose}
 }
 function trail(m){
  const v=[]
  function point(s,l){
   const {x,z}=m.path(s,l),edge=abs(l)===2.5||s===-4||s===end+4
   const light=clip(.94+.55*(m.h(s+.25,l)-m.h(s-.25,l))+.37*(m.h(s,l+.25)-m.h(s,l-.25))
    -.11*(abs(l)===.25)-.14*(abs(l)===2.25),.54,1)
   return [x,m.h(s,l)-(edge?.65:0),z,.87*light,.95*light,light,1]
  }
  let row
  for(let s=-4;s<=end+4;s+=.25){
   const next=Array.from({length:21},(_,i)=>point(s,i/4-2.5))
   if(row)for(let i=0;i<20;i++)v.push(...row[i],...next[i],...next[i+1],...row[i],...next[i+1],...row[i+1])
   row=next
  }
  return new Float32Array(v)
 }
 // Solve a bent knee between hip and boot. Steering drags the inside boot,
 // braking lowers both feet, and a push sweeps one boot past the seat.
 function leg(c,k){
  const kick=c.kicks[k>0?1:0],phase=1-kick/.54,stroke=kick>0?min(1,phase*5.4,(1-phase)*3):0
  const turn=max(0,k*c.steer),plant=max(turn,c.braking,stroke)
  const ankle=[k*(.17+.22*plant+.12*turn),.245-.161*plant,
    .48-.45*turn-.17*c.braking*(1-turn)-stroke*(.11+.59*clip((phase-.18)/.49,0,1))*(1-turn)*(1-c.braking)]
  const hip=[k*.145,.425,-.17],delta=ankle.map((v,i)=>v-hip[i])
  const length=hypot(...delta),unit=delta.map(v=>v/length)
  const bend=[k*.38,1,.64],dot=bend.reduce((v,n,i)=>v+n*unit[i],0)
  const normal=bend.map((v,i)=>v-dot*unit[i])
  const reach=Math.sqrt(max(0,.38**2-length**2/4))/hypot(...normal)
  return {hip,ankle,knee:hip.map((v,i)=>v+.5*delta[i]+reach*normal[i])}
 }
 function spillPose(c){
  const t=clip(c.slide/.42,0,1)
  return t*t*(3-2*t)
 }
 function separation(c){
  const u=clip(c.slide/.42,0,1)
  const roll=c.fall?clip((abs(c.bank)-.7)/(.5*PI-.7),0,1):0
  return .28*roll*roll*(3-2*roll)+.49*u*(2-u)
 }
 function model(c,rider,eyes=false,snowHeight,ground,route=path){
  const v=[],p=route(c.s,c.l),a=p.a+c.yaw,spill=spillPose(c)
  let b=c.bank,t=c.pitch
  const red=[.84,.105,.065],gold=[1,.59,.12],blue=[.055,.36,.43],dark=[.105,.14,.2],cream=[1,.88,.67]
  // Each body follows its own patch of snow, even across the slope.
  function align(offset,width,length){
   if(!spill||c.air||!snowHeight)return
   const cs=cos(c.yaw),sn=sin(c.yaw)
   function height(x,z){
    x+=offset
    const l=c.l+cs*x+sn*z
    return abs(l)>2.25?ground(p.x+x*cos(a)+z*sin(a),p.z-x*sin(a)+z*cos(a)):snowHeight(c.s+cs*z-sn*x,l)
   }
   const pitch=atan2(height(0,length)-height(0,-length),2*length)
   t=c.pitch+spill*(pitch-c.pitch)
   b=c.bank+spill*atan2(height(width,0)-height(-width,0),2*width)
  }
  align(-c.fall*.15,.17,.56)
  let release=0
  function at(x,y,z){
   y+=release
   const u=x*cos(b)-y*sin(b),w=x*sin(b)+y*cos(b),f=z*cos(t)-w*sin(t)
   return [p.x+u*cos(a)+f*sin(a),c.y+.026+(c.fall?.26*abs(sin(b)):.61*(1-cos(b)))+w*cos(t)+z*sin(t),p.z-u*sin(a)+f*cos(a)]
  }
  function quad(A,B,C,D,col,k=1){
   const r=col[0]*k,g=col[1]*k,b=col[2]*k
   for(const q of [A,B,C,A,C,D])v.push(...q,r,g,b,1)
  }
  function rod(A,B,r,col){PeriodLand.timber(v,at(...A),at(...B),r,r,col)}
  function oval(x,y,z,w,h,d,col){
   const q=(i,j)=>at(x+w*sin(i*PI/5)*cos(j*PI/5),y-h*cos(i*PI/5),z+d*sin(i*PI/5)*sin(j*PI/5))
   for(let i=0;i<5;i++)for(let j=0;j<10;j++)
    quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),col,.84-.18*cos((i+.5)*PI/5)+.07*sin(j*PI/5))
  }
  if(globalThis.Craft&&globalThis.Rowing)Rowing.emit(v,Craft.sled,at)
  else{
  for(const x of [-.26,.26]){
   rod([x,0,-.71],[x,0,.5],.025,red)
   for(let i=0;i<6;i++){
    const bend=j=>[x,.185*(1-cos(j*.4)),.5+.185*sin(j*.4)]
    rod(bend(i),bend(i+1),.024,red)
   }
   for(const z of [-.46,.31])rod([x,0,z],[x*.86,.265,z],.021,red)
   rod([x,.32,.62],[0,.28,.24],.009,cream)
  }
  for(const z of [-.46,.31,.61])rod([-.26,.245,z],[.26,.245,z],.022,red)
  for(let i=-2;i<=2;i++){
   const x=i*.1,Q=(u,y,z)=>at(x+u,y,z),col=i%2?[.79,.39,.115]:[.99,.68,.285]
   for(const sign of [-1,1]){
    const u=sign*.045,z=sign*.55
    quad(Q(u,.27,-.55),Q(u,.31,-.55),Q(u,.31,.55),Q(u,.27,.55),col,.7)
    quad(Q(-.045,.27,z),Q(-.045,.31,z),Q(.045,.31,z),Q(.045,.27,z),col,.62)
    const y=sign>0?.31:.27
    quad(Q(-.045,y,-.55),Q(-.045,y,.55),Q(.045,y,.55),Q(.045,y,-.55),col)
   }
  }
  }
  const split=v.length
  release=separation(c)
  align(-c.fall*(.445+release),.56,.23)
  function settle(mesh){
   if(!c.fall||c.air||!snowHeight)return mesh
   // Find the first contact of each independent mesh with the snow grid.
   const sa=sin(p.a),ca=cos(p.a)
   const verge=new Map()
   function edgeHeight(x,z){
    const i=Math.round(x*8),j=Math.round(z*8),key=i*65536+j
    if(!verge.has(key))verge.set(key,ground(i/8,j/8))
    return verge.get(key)
   }
   function land(start,end){
    if(start===end)return
    let gap=Infinity
    for(let i=start;i<end;i+=7){
     const dx=mesh[i]-p.x,dz=mesh[i+2]-p.z
     const lateral=c.l+ca*dx-sa*dz
     const surface=abs(lateral)>2.25?edgeHeight(mesh[i],mesh[i+2]):snowHeight(c.s+sa*dx+ca*dz,lateral)
     gap=min(gap,mesh[i+1]-surface)
    }
    for(let i=start+1;i<end;i+=7)mesh[i]+=.005-.022*spill-gap
   }
   if(c.slide){land(0,split);land(split,mesh.length)}
   else land(0,mesh.length)
   return mesh
  }
  if(rider&&globalThis.RiderRig&&globalThis.Riders){
   const kick=sin(PI*c.kick/.54)
   const mix=(a,b)=>a+(b-a)*spill
   return settle(RiderRig.render(v,at,'kid',{
    lean:mix(c.steer*.225-.044*c.rate,-.055*c.fall),bend:mix(.13+.17*kick+.07*c.shake-.09*c.braking,.24),
    look:mix(.37*c.steer-.11*c.rate+.044*sin(c.time*1.7),.32*c.fall),
    wrist:k=>k===-c.fall
     ?[k*mix(.23,.15),mix(.438,.9),mix(-.03+.045*k*c.steer,.315)]
     :[k*mix(.23,.12),mix(.438,.585),mix(-.03+.045*k*c.steer,.255)],
    boot:k=>{
     const [x,y,z]=leg(c,k).ankle
     return k===-c.fall
      ?[mix(x*.91,k*.15),mix(y+.024,-.155),mix(z*.85,.035)]
      :[mix(x*.91,k*.11),mix(y+.024,-.035),mix(z*.85,.205)]
    }
   },eyes))
  }else if(rider){
   const u=c.steer*.124,y=.71-.04*c.shake-.05*sin(PI*c.kick/.54)
   for(const k of [-1,1]){
    const x=k*.17
    const {hip,knee,ankle}=leg(c,k),[bx,by,bz]=ankle
    rod(hip,knee,.081,dark)
    oval(...knee,.085,.085,.085,dark)
    rod(knee,ankle,.07,dark)
    oval(bx,by,bz+.055,.084,.085,.16,[.24,.135,.085])
    oval(bx,by-.058,bz+.055,.086,.026,.165,[.09,.075,.07])
    rod([u+x,y+.13,-.1],[x*1.61,.63,-.15],.079,blue)
    rod([x*1.61,.63,-.15],[x*1.6,.4,.03],.068,blue)
    oval(x*1.6,.38,.03,.08,.09,.08,red)
   }
   if(!eyes){
   oval(u*.5,y-.06,-.14,.255,.34,.21,blue)
   oval(u,y+.355,-.075,.162,.195,.163,[.84,.57,.39])
   for(const side of [-1,1])oval(u+side*.056,y+.35,.075,.014,.019,.014,dark)
   oval(u,y+.315,.088,.028,.028,.027,[.8,.45,.3])
   oval(u,y+.21,-.12,.216,.089,.202,gold)
   rod([u,y+.2,-.26],[u-.13,y+.09+.045*sin(c.time*13),-.59],.041,gold)
   oval(u,y+.46,-.095,.185,.151,.183,red)
   oval(u,y+.394,-.095,.195,.056,.195,cream)
   oval(u,y+.62,-.095,.068,.068,.068,cream)
   }
  }
  return settle(new Float32Array(v))
 }
 function mount(api){
  const root=document.createElement('div'),style=document.createElement('style')
  root.id='sledUI'
  style.textContent=`
   #sledUI{position:fixed;inset:0;pointer-events:none;z-index:20;user-select:none}
   #sledUI [hidden],#sledUI[hidden],body.sledding :is(#joystick,#timeline,#sceneTools,#modeSwitch,#home,#miniOpen,#street,#houseTools,#motorStart,#wagonStart){display:none!important}
   #sledUI button,#sledUI output{border:1px solid #ffffff60;border-radius:32px;background:#102e3ded;color:white;font:bold 16px system-ui;padding:12px 17px;box-shadow:0 3px 14px #10263240;white-space:nowrap}
   #sledUI button{pointer-events:auto;touch-action:none;cursor:pointer}
   #sledUI button:active,#sledUI button.primary{background:#92f0da;color:#092c37}
   #sledUI div{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:9px}
   #sledUI .top button,#sledUI .top output{padding:11px 12px;font-size:14px}
   #sledUI .top{top:calc(18px + env(safe-area-inset-top))}
   #sledUI .bottom{bottom:calc(50px + env(safe-area-inset-bottom))}
   body.sledding #sledUI{pointer-events:auto;touch-action:none}
   #sledUI [data-key]{height:60px;min-width:0;padding:0 12px;flex:1;font-size:15px}
   #sledUI div.controls{width:min(94vw,440px);gap:6px}
   #sledUI .controls .arrow{flex:.64;padding:0 5px;font-size:24px}
   #sledUI .controls button:is([data-key=KeyZ],[data-key=KeyX]){position:absolute;bottom:68px;background:#92f0da;color:#092c37;width:37%;height:50px}
   #sledUI [data-key=KeyZ]{left:0}
   #sledUI [data-key=KeyX]{right:0}
   #sledUI .controls button:active{transform:scale(.91)}
   #sledUI .center{position:absolute;right:14px;top:calc(82px + env(safe-area-inset-top));font-size:14px}
   #sledUI>.bottom{left:12px;transform:none;bottom:calc(124px + env(safe-area-inset-bottom))}
   #sledUI .arrow{font-size:26px}
   #sledUI .hit{position:absolute;transform:translate(-50%,-50%);width:92px;height:82px;background:transparent;border:none;box-shadow:none}
  `
  root.innerHTML=`<div class="bottom"><button class="primary">Сісти на санчата</button><output></output></div>
   <button aria-label="Сісти" class="hit"></button>
   <section hidden><div class="top"><output></output><button>Очима</button><button>Встати</button></div>
   <div class="bottom controls"><button class="arrow" aria-label="Ліворуч" data-key="ArrowLeft">←</button><button data-key="KeyZ">Ліва нога</button><button data-key="KeyX">Права нога</button><button data-key="Space">Гальмо</button><button class="arrow" aria-label="Праворуч" data-key="ArrowRight">→</button></div>
   <div class="bottom"><button class="primary">Ще раз</button></div><button class="center" hidden>За спину</button></section>`
  root.hidden=true
  document.head.append(style);document.body.append(root)
  const [prompt,hit,ride]=root.children,[start,hint]=prompt.children
  const [bar,pad,replay,center]=ride.children,[status,mode,leave]=bar.children
  let origin=null,m,c,last,track,body,moving,ready=false,shape
  let eyes=false,look=null,yaw=0,pitch=.34,dirty=false
  const keys=new Set(),taps=new Set(),top=path(0),clear=()=>{keys.clear();taps.clear();look=null}
  center.onclick=()=>{yaw=0;pitch=eyes?.48:.34;center.hidden=true;dirty=true}
  mode.onclick=()=>{
   eyes=!eyes;mode.textContent=eyes?'Ззовні':'Очима'
   center.textContent=eyes?'Вперед':'За спину';center.onclick()
  }
  root.onpointerdown=e=>{
   if(!c||look||e.target.closest('button'))return
   look={id:e.pointerId,x:e.clientX,y:e.clientY}
   root.setPointerCapture(e.pointerId)
  }
  root.onpointermove=e=>{
   if(e.pointerId!==look?.id)return
   yaw-=(e.clientX-look.x)*4.6/innerWidth
   pitch=clip(pitch-(e.clientY-look.y)*2.5/innerHeight,eyes?-.95:.04,1.32)
   look.x=e.clientX;look.y=e.clientY;center.hidden=false;dirty=true
  }
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{if(e.pointerId===look?.id)look=null}
  // The snow lies on the ground of now: a jump or a pit put on the street changes the run.
  function lay(){
   const now=api.revision?.()??0
   if(m&&shape===now)return
   if(track){api.drop(track);api.drop(body);track=body=null}
   shape=now;m=course(api.ground,origin,api.blocked)
   if(origin)return
   track=api.buffer(trail(m));body=api.buffer(model(m.spawn(),false))
  }
  function begin(){
   lay()
   if(!m||!api.active()||!api.walking())return
   clear();center.onclick();api.reset();c=m.spawn();last=performance.now()
   document.body.classList.add('sledding')
   prompt.hidden=hit.hidden=replay.hidden=true;root.hidden=ride.hidden=pad.hidden=false
  }
  function cancel(){
   if(!c)return
   const p=m.path(c.s,c.l)
   api.camera(p.x,c.y+1.68,p.z,p.a,.22)
   if(origin){origin=null;m=null}
   c=null;clear();api.reset();document.body.classList.remove('sledding')
   ride.hidden=root.hidden=true;prompt.hidden=false;ready=false
   if(moving)api.drop(moving)
   moving=null
  }
  start.onclick=hit.onclick=replay.firstChild.onclick=begin
  leave.onclick=cancel
  for(const button of pad.children){
   button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(button.dataset.key);taps.add(button.dataset.key)}
   button.onpointerup=button.onlostpointercapture=button.onpointercancel=()=>keys.delete(button.dataset.key)
  }
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  window.addEventListener('keydown',e=>{
   if(!c&&!(ready&&e.code==='KeyE'))return
   if(!['ArrowLeft','ArrowRight','Space','Escape','KeyE','KeyA','KeyD','KeyS','ArrowUp','KeyW','KeyZ','KeyX'].includes(e.code))return
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat)return
   if(!c||c.done&&e.code==='KeyE')begin()
   else if(e.code==='Escape')cancel()
   else keys.add(e.code)
  },true)
  window.addEventListener('keyup',e=>keys.delete(e.code))
  function frame(){
   const [x,z]=api.here(),distance=hypot(top.x-x,top.z-z)
   if(!api.active()||c&&!api.walking()){
    cancel();root.hidden=true;ready=false;return false
   }
   if(!c&&distance<150)lay()
   if(!c){
    const lens=api.lens()
    ready=false
    root.hidden=!(m&&lens&&api.walking()&&distance<16&&api.free())
    if(root.hidden)return false
    const dot=v=>(top.x-lens.x)*v[0]+(m.h(0,0)+.2-lens.y)*v[1]+(top.z-lens.z)*v[2]
    const d=dot(lens.F),u=.5+.5*dot(lens.R)*lens.lx/d,v=.5-.5*(dot(lens.B)*lens.ly/d+lens.shift)
    const visible=d>0&&u>0&&u<1&&v>0&&v<1
    root.hidden=!visible&&distance>4.5
    ready=distance<=4.5
    start.hidden=!ready;hint.hidden=ready;hit.hidden=!ready||!visible
    if(!ready)hint.value='Санчата · '+Math.round(distance)+' м'
    if(!hit.hidden){hit.style.left=u*100+'%';hit.style.top=v*100+'%'}
    return false
   }
   if(c.done&&!dirty)return true
   dirty=false
   const now=performance.now(),dt=(now-last)/1000
   last=now
   const has=k=>keys.has(k)
   m.advance(c,dt,{steer:Number(has('ArrowRight')||has('KeyD'))-Number(has('ArrowLeft')||has('KeyA')),leftFoot:has('KeyZ')||taps.has('KeyZ'),rightFoot:has('KeyX')||taps.has('KeyX'),push:has('ArrowUp')||has('KeyW'),brake:has('Space')||has('KeyS')})
   taps.clear()
   const p=m.path(c.s,c.l),shake=api.calm()||c.done?0:c.shake
   const focus=c.fall?-(.58+.21*spillPose(c))*sin(c.bank):0
   const a=p.a+yaw,r=3.6*cos(pitch),cx=p.x-r*sin(a)+focus*cos(p.a+c.yaw),cz=p.z-r*cos(a)-focus*sin(p.a+c.yaw)
   const target=c.y+.66,cy=max(api.ground(cx,cz)+.65,target+3.6*sin(pitch))
   if(eyes){
    const angle=p.a+c.yaw
    const lean=c.fall?-sin(c.bank)*(.98+separation(c)):.124*c.steer*cos(c.bank)-.49*sin(c.bank)
    const up=c.fall?.27+.84*cos(c.bank):.62+.49*cos(c.bank)-.045*sin(PI*c.kick/.54)
    const ex=p.x+cos(angle)*lean-.075*sin(angle),ez=p.z-sin(angle)*lean-.075*cos(angle)
    api.camera(ex,max(api.ground(ex,ez)+.25,c.y+up+shake*.06*sin(57*c.time)),ez,
     angle+yaw,pitch-.62*c.pitch+shake*.017*sin(41*c.time))
   }else api.camera(cx,cy+shake*.08*sin(57*c.time),cz,a,atan2(cy-target,r)+shake*.014*sin(41*c.time))
   const reverse=c.v*cos(c.yaw)+c.side*sin(c.yaw)<-.5
   status.value=c.done||(reverse?'↶ ':'')+Math.round(hypot(c.v,c.side)*3.6)+' км/год'
   pad.hidden=!!c.done;replay.hidden=!c.done
   moving=api.update(moving,model(c,true,eyes,m.h,api.ground,m.path))
   return true
  }
  function draw(){
   if(!api.active())return
   if(origin){if(moving)api.paint(moving);return}
   if(!track)return
   const [x,z]=api.here()
   if(hypot(x-top.x,z-top.z)<=220)api.paint(track)
   if(moving)api.paint(moving)
   else if(!c&&hypot(x-top.x,z-top.z)<=220)api.paint(body)
  }
  return {frame,draw,cancel,go(a){
   if(!c&&api.active()&&api.walking()){
    const [x,z]=api.here()
    origin={x,z,a};m=null;begin()
   }
   return !!c
  },get riding(){return !!c},get eyes(){return !!c&&eyes},get roll(){return c.bank*.8-c.steer*.075}}
 }
 return {course,path,mount,leg}
})()
