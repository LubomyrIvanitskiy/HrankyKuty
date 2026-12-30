// Two single-player rowboats on the modern Barvinok water polygon.
globalThis.Rowing=(()=>{
 const {sin,cos,PI,hypot,exp,abs,min,max}=Math
 const facing=-.4,shore=[-752,1456.06],dock=(u,d)=>[shore[0]+u*cos(facing)+d*sin(facing),shore[1]-u*sin(facing)+d*cos(facing)]
 function spawn(i){
  const [x,z]=dock(i?1.57:-1.57,3.45)
  return {x,z,a:facing,v:0,spin:0,phase:[0,0],power:[0,0],released:[false,false],time:0}
 }
 function advance(c,dt,keys,open){
  for(let left=min(dt,.16);left>0;left-=1/90){
   const h=min(left,1/90)
   c.time+=h
   for(let i=0;i<2;i++){
    if(!c.phase[i]&&keys[i]){
     c.phase[i]=.001;c.power[i]=0;c.released[i]=false
    }
    if(!c.phase[i])continue
    if(!keys[i])c.released[i]=true
    // The pull ends on release. Short strokes have a shorter sweep and
    // recovery, with no automatic thrust from the opposite oar.
    if(c.phase[i]<.5){
     const old=c.power[i]
     c.power[i]=min(1,old+h/.67)
     const f=c.power[i]
     const impulse=(f-old)*(.84+.26*sin(PI*f))
     c.v+=impulse;c.spin+=(i?-1:1)*impulse*1.92
     c.phase[i]=((c.released[i]&&f>=.13)||f===1) ? .5 : f*.5
    }else{
     c.phase[i]+=h/(.58+.92*c.power[i])
     if(c.phase[i]>=1){c.phase[i]=0;c.power[i]=0}
    }
   }
   c.v*=exp(-h*(.23+.09*abs(c.v)))
   c.spin*=exp(-h*1.72)
   c.a+=c.spin*h
   const x=c.x+sin(c.a)*c.v*h,z=c.z+cos(c.a)*c.v*h
   if(open(x,z)){c.x=x;c.z=z}
   else c.v=0
  }
 }
 function emit(out,[vertices,faces],at,other=false){
  const points=vertices.map(([x,y,z])=>at(x*.001,y*.001,z*.001))
  for(const [i,j,k,paint,t] of faces){
   const col=other&&paint===0x167678?0xb63c26:paint,s=t/25500
   const r=(col>>16)*s,g=(col>>8&255)*s,b=(col&255)*s
   for(const n of [i,j,k]){
    const p=points[n]
    out.push(p[0],p[1],p[2],r,g,b,1)
   }
  }
 }
 // Bound heel even when repeatedly rowing on one side. The inner sole
 // stays above the lake at the lowest point of the heave cycle.
 const heel=c=>max(-.05,min(.05,.018*sin(c.time*2.6)+.04*c.spin))
 const lift=(c,x,z)=>.021*sin(3*c.time)+heel(c)*x+.013*z*sin(2.4*c.time)
 function mesh(c,index,level,riding,eyes=false){
  const v=[],cs=cos(c.a),sn=sin(c.a),t=c.time
  const at=(x,y,z)=>[c.x+cs*x+sn*z,level+y+lift(c,x,z),c.z-sn*x+cs*z]
  const oak=[.75,.45,.2],honey=[.94,.65,.3],ink=[.085,.16,.22],skin=[.79,.52,.34],shirt=[.92,.69,.25],hat=[.86,.24,.12]
  const beam=(a,b,w,d,col)=>PeriodLand.timber(v,at(...a),at(...b),w,d,col)
  emit(v,Craft.boat,at,index===1)
  if(!riding){
   for(const k of [-1,1]){
    beam([k*.38,.37,-1.35],[k*.38,.37,1.25],.024,.024,honey)
    beam([k*.38,.37,-1.35],[k*.38,.37,-.87],.08,.018,oak)
   }
   return new Float32Array(v)
  }
  const handles=[],pulls=[],sweep=[]
  for(let i=0;i<2;i++){
   const k=i?1:-1,phase=c.phase[i],f=c.power[i]
   const pull=phase<.5?f:f*(1+cos(2*PI*(phase-.5)))*.5
   const depth=phase===0?0:phase<.5?min(1,phase*18):max(0,1-14*(phase-.5))
   const reach=.41-.82*pull
   const point=r=>[k*(.75+r*cos(reach)),.5-r*(.18+.215*depth),.13+r*sin(reach)]
   handles.push(point(-.595));pulls.push(pull);sweep.push(sin(reach))
   beam(point(-.74),point(1.58),.024,.024,oak)
   beam(point(-.74),point(-.49),.026,.026,honey)
   beam(point(1.12),point(1.7),.1,.028,honey)
   beam(point(1.58),point(1.71),.104,.03,hat)
   // Little crests spread and dissolve astern, close to the water plane.
   const fade=min(1,abs(c.v)*.54)
   for(let j=0;j<34;j++){
    const f=(j*.618+t*.48)%1,q=j*73.71
    const z=-.9-f*2.96+.13*cos(q)
    const w=k*(.63+.49*f+.13*sin(q+5*f))
    const size=fade*(1-f)*(.5+.46*sin(q+8*f))
    const x1=w+k*.064*size,z1=z-.27*size
    const color=[.28+.26*size,.49+.23*size,.5+.22*size,1]
    for(const [x,d] of [[w,z],[x1,z1],[w+k*.066*size,z-.092*size]])
     v.push(c.x+cs*x+sn*d,level+.014,c.z-sn*x+cs*d,...color)
   }
  }
  const bend=.31-.26*(pulls[0]+pulls[1])
  if(globalThis.RiderRig&&globalThis.Riders){
   return RiderRig.render(v,at,'fisherman',{
    sweep,lean:.045*(pulls[0]-pulls[1]),bend,look:-c.spin*.35+.09*sin(t*.94),
    boot:k=>[k*.19,.264,.267],
    wrist:k=>{const [x,y,z]=handles[k>0?0:1];return [-x,y+.012,-z-.068]}
   },eyes)
  }
  return new Float32Array(v)
 }
 function mount(api){
  if(!globalThis.Craft)return
  const root=document.createElement('div'),style=document.createElement('style')
  root.id='boatUI';root.hidden=true
  style.textContent=`
   #boatUI{position:fixed;inset:0;pointer-events:none;z-index:21;user-select:none}
   body.rowing #boatUI{pointer-events:auto;touch-action:none}
   #boatUI[hidden],#boatUI [hidden],body.rowing :is(#joystick,#timeline,#sceneTools,#modeSwitch,#home,#miniOpen,#street,#houseTools,#motorStart,#wagonStart){display:none!important}
   #boatUI button,#boatUI output{border:1px solid #ffffff61;color:white;font:bold 15px system-ui;border-radius:26px;background:#102e3df5;box-shadow:0 3px 14px #10263240;white-space:nowrap;padding:12px}
   #boatUI button{pointer-events:auto;cursor:pointer;touch-action:none}
   #boatUI button:active{color:#092c37;background:#92f0da}
   #boatUI div{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:8px}
   #boatUI .pick{bottom:calc(124px + env(safe-area-inset-bottom));left:12px;transform:none;flex-direction:column}
   #boatUI .pick button{text-align:left}
   #boatUI .pick button:before{display:inline-block;content:'';width:14px;height:14px;border-radius:50%;margin-right:9px;background:#40c9bc;vertical-align:middle}
   #boatUI .pick button+button:before{background:#ff7850}
   #boatUI .bow{position:absolute;right:12px;top:calc(78px + env(safe-area-inset-top))}
   #boatUI .top button,#boatUI .top output{font-size:14px;padding:11px}
   #boatUI .top{top:calc(18px + env(safe-area-inset-top))}
   #boatUI .oars{bottom:calc(36px + env(safe-area-inset-bottom));width:min(96vw,460px);gap:5px}
   #boatUI .oars button{flex:1;min-width:0;height:58px;padding:0;font-size:14px}
  `
  root.innerHTML=`<div class="pick"><button>Зелений човен</button><button>Червоний човен</button></div>
   <section hidden><div class="top"><output></output><button>Очима</button><button>На берег</button></div><button class="bow" hidden>На ніс</button>
   <div class="oars"><button>Ліве весло</button><button>Праве весло</button></div></section>`
  document.head.append(style);document.body.append(root)
  const [pick,controls]=root.children,[bar,bow,oars]=controls.children,mode=bar.children[1]
  // pool: other water {level,inside(x,z)} and the place on its shore, for a boat that starts there.
  let pool=null,home=null
  let eyes=false,forward=false,lake,parked,moving,c,id,last=0,look,yaw=0,pitch=.37
  const down=new Set(),pulse=new Set(),clear=()=>{down.clear();pulse.clear();look=null}
  const level=()=>pool?pool.level:lake[2]
  const wet=(x,z)=>pool?pool.inside(x,z):api.inside(lake[0],x,z)
  function open(x,z){
   if(parked?.some((p,i)=>i!==id&&hypot(x-p.x,z-p.z)<2.88))return false
   for(let i=0;i<8;i++){
    const u=x+2.23*sin(i*PI/4),w=z+2.23*cos(i*PI/4)
    if(!wet(u,w)||api.land(u,w)>level()+.01)return false
   }
   return true
  }
  function resetView(){
   yaw=0;pitch=eyes?(forward?.18:.46):.37
   mode.textContent=eyes?'Ззовні':'Очима'
   bow.hidden=!eyes;bow.textContent=forward?'До весел':'На ніс'
  }
  mode.onclick=()=>{eyes=!eyes;forward=false;resetView()}
  bow.onclick=()=>{forward=!forward;resetView()}
  function begin(i){
   if(!parked||!api.walking()||!api.active())return
   pool=home=null;row(i,spawn(i))
  }
  // A boat on any water: x, z is a free place on it, from is where the rower stepped in.
  function launch(x,z,a,water,from){
   if(c||!api.walking()||!api.active())return false
   pool=water;home=from;row(2,{...spawn(0),x,z,a});return true
  }
  function row(i,boat){
   id=i;c=boat;last=performance.now();resetView();clear();api.reset()
   root.hidden=controls.hidden=false;pick.hidden=true;document.body.classList.add('rowing')
  }
  function cancel(){
   if(!c)return
   const [x,z]=home||dock(0,-2.4)
   api.camera(x,api.land(x,z)+1.68,z,home?c.a:facing,.27)
   c=null;clear();api.reset();controls.hidden=true;pick.hidden=false
   document.body.classList.remove('rowing')
   if(moving)api.drop(moving)
   moving=null
  }
  Array.from(pick.children).forEach((el,i)=>el.onclick=()=>begin(i))
  bar.lastChild.onclick=cancel
  Array.from(oars.children).forEach((el,j)=>{
   const k=j
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);down.add(k);pulse.add(k)}
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>down.delete(k)
  })
  root.onpointerdown=e=>{
   if(!c||look||e.target.closest('button'))return
   look={id:e.pointerId,x:e.clientX,y:e.clientY}
   root.setPointerCapture(e.pointerId)
  }
  root.onpointermove=e=>{
   if(look?.id!==e.pointerId)return
   yaw-=(e.clientX-look.x)*4.6/innerWidth
   pitch=max(eyes?-.9:.08,min(1.4,pitch-(e.clientY-look.y)*2.3/innerHeight))
   look.x=e.clientX;look.y=e.clientY
  }
  root.onpointerup=root.onlostpointercapture=root.onpointercancel=e=>{if(e.pointerId===look?.id)look=null}
  const key={ArrowLeft:1,ArrowRight:0,KeyA:1,KeyD:0}
  window.addEventListener('keydown',e=>{
   if(!c)return
   if(e.code==='Escape'){e.stopImmediatePropagation();cancel();return}
   const i=key[e.code]
   if(i==null)return
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){down.add(i);pulse.add(i)}
  },true)
  window.addEventListener('keyup',e=>down.delete(key[e.code]))
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  function distance(){
   const [x,z]=api.here()
   return hypot(x-shore[0],z-shore[1])
  }
  function frame(){
   if(!api.active()||c&&!api.walking()){cancel();root.hidden=true;return false}
   if(!c){
    if(!api.moored()){root.hidden=true;return false}
    const d=distance()
    if(d<200&&!parked&&(lake=api.lake())){
     parked=[0,1].map(i=>{
      const p=spawn(i)
      return {...p,buffer:api.buffer(mesh(p,i,lake[2],false))}
     })
    }
    root.hidden=!(parked&&d<6&&api.walking()&&api.free())
    return false
   }
   const now=performance.now()
   advance(c,(now-last)/1000,[0,1].map(i=>down.has(i)||pulse.has(i)),open)
   pulse.clear();last=now
   const a=c.a+yaw,r=6.4*cos(pitch),x=c.x-r*sin(a),z=c.z-r*cos(a)
   const target=level()+.44,y=max(api.land(x,z)+.7,target+6.4*sin(pitch))
   if(eyes){
    const reach=.23+.095*(c.power[0]+c.power[1])
    api.camera(c.x+reach*sin(c.a),level()+1.08+.021*sin(3*c.time),c.z+reach*cos(c.a),
     a+(forward?0:PI),pitch)
   }else api.camera(x,y,z,a,Math.atan2(y-target,r))
   bar.firstChild.value=(abs(c.v)*3.6).toFixed(1)+' км/год'
   moving=api.update(moving,mesh(c,id,level(),true,eyes))
   return true
  }
  function draw(){
   if(!api.active())return
   if(parked&&api.moored()&&distance()<200)parked.forEach((p,i)=>{if(!c||i!==id)api.paint(p.buffer)})
   if(c&&moving)api.paint(moving)
  }
  return {frame,draw,cancel,launch,get riding(){return !!c},get eyes(){return !!c&&eyes},get roll(){return heel(c)*(forward?1:-1)}}
 }
 return {mount,spawn,advance,emit,lift}
})()
