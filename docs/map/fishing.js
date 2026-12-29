// Fishing from the actual modern shoreline. All encounters are illustrative.
globalThis.ShoreFishing=(()=>{
 const {sin,cos,hypot,atan2,min,max,abs,PI}=Math
 const clamp=x=>max(0,min(1,x))
 function banks(water,mochylo,level){
  return [[mochylo,[],level],...water.filter(([p])=>p.some(([x,z])=>x< -550&&z>1430||x>775&&z< -390))]
   .map(([p,,y],i)=>{
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
    return {p,y,x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs),name:!i?'Мочило':xs[0]<0?'Барвінок':'Стави на Гайовій'}
   })
 }
 function target(banks,x,z,heading,inside){
  let best=null,score=-Infinity
  for(const lake of banks){
   const {p,y,x0,x1,z0,z1}=lake
   if(x<x0-5||x>x1+5||z<z0-5||z>z1+5||inside(p,x,z))continue
   let distance=Infinity
   for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],dx=p[j][0]-a,dz=p[j][1]-b
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
    distance=min(distance,hypot(x-a-t*dx,z-b-t*dz))
   }
   if(distance>5)continue
   for(let i=-12;i<12;i++){
    const a=heading+i*PI/12
    let length=0
    for(let s=1;s<=12;s++){
     if(inside(p,x+s*sin(a),z+s*cos(a)))length=s
     else if(length)break
    }
    const value=length+3*cos(a-heading)
    if(length>=6&&value>score){score=value;best={x,z,y,a,d:min(8.5,length-1),name:lake.name}}
   }
  }
  return best
 }
 function cast(random=Math.random){
  return {phase:'cast',time:0,wait:3+6*random(),size:.58+.66*random(),line:1,tension:0}
 }
 function advance(c,dt,held){
  c.time+=dt
  const change=phase=>{c.phase=phase;c.time=0}
  if(c.phase==='cast'&&c.time>=.86)change('wait')
  if(c.phase==='wait'&&c.time>=c.wait)change('bite')
  if(c.phase==='bite'&&c.time>2.15)change('miss')
  if(c.phase==='fight'){
   const pull=.5+.5*sin(3.3*c.time)
   c.tension=clamp(c.tension+dt*(held?.32+.48*pull:-.98))
   c.line=clamp(c.line+dt*(held?-.36:.066*pull))
   if(c.tension>=1)change('lost')
   else if(!c.line)change('caught')
  }
 }
 const loaded={}
 function asset(key){
  if(loaded[key])return loaded[key]
  const [count,data]=Tackle[key],buf=Uint8Array.from(atob(data),s=>s.charCodeAt(0)).buffer
  return loaded[key]={count,xyz:new Int16Array(buf,0,count*3),rgb:new Uint8Array(buf,count*6,count*3),
   tri:new Uint16Array(buf,count*9+count%2),world:new Float32Array(count*3)}
 }
 const stream=new Float32Array(350000)
 function geometry(spot,c,t){
  const {x,z,y,a,d,eye}=spot,cs=cos(a),sn=sin(a)
  const pos=(u,h,f)=>[x+cs*u+sn*f,h,z-sn*u+cs*f]
  let next=0
  function emit(name,transform){
   const {count,xyz,rgb,tri,world}=asset(name)
   for(let i=0;i<count*3;i+=3){
    const p=transform(xyz[i]/4000,xyz[i+1]/4000,xyz[i+2]/4000)
    world[i]=p[0];world[i+1]=p[1];world[i+2]=p[2]
   }
   for(const n of tri){
    const j=n*3
    for(let k=0;k<3;k++)stream[next++]=world[j+k]
    for(let k=0;k<3;k++)stream[next++]=rgb[j+k]/255
    // Mark the upper stem in the ride material's unused 1.00–1.08 range.
    stream[next++]=name==='float'&&xyz[j+1]>=147?1.08:1
   }
  }
  function strip(a,b,w,color){
   for(const [p,r] of [[a,-1],[a,1],[b,1],[a,-1],[b,1],[b,-1]]){
    stream[next++]=p[0]+w*r*cs;stream[next++]=p[1];stream[next++]=p[2]-w*r*sn
    stream[next++]=color[0];stream[next++]=color[1];stream[next++]=color[2];stream[next++]=1
   }
  }
  const throwing=c.phase==='cast',bite=c.phase==='bite',fight=c.phase==='fight',won=c.phase==='caught'
  const progress=throwing?clamp(c.time/.86):1,load=fight?c.tension:0
  const angle=-.45+.018*sin(t*2.5)+(throwing?.91*sin(PI*progress*1.27)*(1-progress):fight?.18+.1*sin(t*8):won?.31:0)
  function rod(u,h,l){
   const f=u+.6,r=h-.16
   return pos(.235-.104*f+l,eye-.46+f*sin(angle)+r*cos(angle)-load*f*f*.135,.32+f*cos(angle)-r*sin(angle))
  }
  emit('rod',rod)
  const tip=rod(.911,.744,0)
  const sway=fight?.74*sin(t*4.1):0
  const depth=won?1.24:fight?1.55+c.line*(d-1.55):1.64+progress*(d-1.64)
  const lift=won?eye-.02:y+.015+(throwing?(1-progress)*(eye-y)+1.1*sin(progress*PI):bite?-.09*abs(sin(t*9)):.012*sin(t*3))
  const float=pos(sway,lift,depth)
  const size=won?1.3:1.6+depth*.23
  emit('float',(u,h,l)=>pos(sway+(u-.931)*size,lift+(h-.016)*size,depth+l*size))
  strip(tip,float,.003,[.65,.72,.68])
  if(won){
   const hook=pos(.01,lift-.23,depth)
   strip(float,hook,.002,[.64,.68,.65])
   emit('fish',(u,h,l)=>{
    const tail=.315-u
    return pos((h-.14+.035*sin(t*8+u*12))*c.size,lift-.23-tail*c.size,depth-(l-.064)*c.size+.064*tail*sin(t*13))
   })
  }
  if(!won&&!throwing){
   for(let j=0;j<2;j++){
    const r=.05+((t*(bite?1.7:.57)+j*.5)%1)*(fight?.68:.38)
    for(let i=0;i<24;i++){
     const ring=k=>pos(sway+r*cos(k*PI/12),y+.018,depth+r*sin(k*PI/12))
     strip(ring(i),ring(i+1),.011,[.55,.74,.75])
    }
   }
  }
  return stream.subarray(0,next)
 }
 function mount(api){
  const ui=document.createElement('div'),style=document.createElement('style')
  ui.id='fishUI';ui.hidden=true
  style.textContent=`
   #fishUI{position:fixed;inset:0;pointer-events:none;z-index:24}
   body.fishing #fishUI{pointer-events:auto;touch-action:none}
   #fishUI[hidden],#fishUI [hidden],body.fishing :is(#treesOpen,#eyesNow,#boatUI,#joystick,#timeline,#sceneTools,#modeSwitch,#home,#miniOpen,#street,#houseTools,#motorStart,#wagonStart){display:none!important}
   #fishUI button,#fishUI output{border:1px solid #ffffff61;background:#102e3df5;color:white;font:bold 15px system-ui;border-radius:26px;box-shadow:0 3px 14px #10263240;white-space:nowrap;padding:12px 16px}
   #fishUI button{pointer-events:auto;cursor:pointer;touch-action:none;user-select:none}
   #fishUI .start{position:absolute;left:14px;top:calc(var(--barTop) + 112px)}
   #fishUI div{position:absolute;left:50%;top:calc(20px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:8px}
   #fishUI footer{position:absolute;left:50%;bottom:calc(36px + env(safe-area-inset-bottom));transform:translateX(-50%);display:grid;gap:10px;text-align:center}
   #fishUI footer button,#fishUI .start{background:#99f2da;color:#0c3536}
   #fishUI footer button{font-size:17px;min-height:54px}
   #fishUI meter{width:100%;height:21px}
  `
  ui.innerHTML=`<button class="start">Рибалити</button><section hidden><div><output></output><button>Вийти</button></div><footer><meter min="0" max="1" low=".65" high=".83" optimum=".4" aria-label="Натяг волосіні"></meter><output></output><button></button></footer></section>`
  document.head.append(style);document.body.append(ui)
  const [start,panel]=ui.children,[bar,actions]=panel.children,[meter,hint,action]=actions.children
  let lakes,spot,c,mesh,held=false,last=0,check=-Infinity,prior
  function cancel(){
   if(!c)return
   api.camera(...prior);api.reset();if(mesh)api.drop(mesh);mesh=c=null;held=false
   start.hidden=false;panel.hidden=true;document.body.classList.remove('fishing');check=-Infinity
  }
  start.onclick=()=>{
   if(!spot||!api.walking()||!api.free())return
   const [x,z]=api.here()
   prior=[x,api.land(x,z)+1.68,z,api.heading(),api.pitch()]
   spot.eye=prior[1]
   api.reset();c=cast();last=performance.now();start.hidden=true;panel.hidden=false
   document.body.classList.add('fishing');bar.firstChild.value=spot.name
  }
  bar.lastChild.onclick=cancel
  function press(){
   if(!c)return
   if(c.phase==='bite'){c.phase='fight';c.time=0;held=true}
   else if(c.phase==='fight')held=true
   else if(c.phase==='wait'){c.phase='miss';c.time=0}
   else if(c.phase!=='cast')c=cast()
  }
  action.onpointerdown=e=>{action.setPointerCapture(e.pointerId);press()}
  const release=()=>{held=false}
  action.onpointerup=action.onlostpointercapture=action.onpointercancel=release
  window.addEventListener('blur',release)
  window.addEventListener('keydown',e=>{
   if(!c||e.code==='KeyL'||(e.target.id==='torchButton'&&(e.key==='Enter'||e.key===' ')))return
   e.stopImmediatePropagation()
   if(!e.repeat&&e.code==='Escape')cancel()
   if(!e.repeat&&e.code==='Space'){e.preventDefault();press()}
  },true)
  window.addEventListener('keyup',e=>{if(e.code==='Space')release()})
  function frame(){
   const now=performance.now()
   if(!api.walking()||!api.active()){cancel();ui.hidden=true;check=-Infinity;return false}
   if(!c){
    if(!api.free()){ui.hidden=true;return false}
    if(now-check>180){
     check=now;lakes??=api.banks()
     spot=target(lakes,...api.here(),api.heading(),api.inside)
     ui.hidden=!spot
    }
    return false
   }
   advance(c,min(.15,(now-last)/1000),held);last=now
   const fight=c.phase==='fight',won=c.phase==='caught'
   const tilt=atan2(spot.eye-spot.y,spot.d)+.065
   api.camera(spot.x,spot.eye,spot.z,spot.a,won?.36:tilt)
   meter.hidden=!fight;meter.value=c.tension
   const label={cast:['Закидаємо…','Закидання'],wait:['Стеж за поплавцем','Підсікти'],bite:['Клює!','Підсікти!'],
    fight:[c.tension>.68?'Відпусти, щоб не обірвати!':'Тримай і стеж за натягом','Підмотувати'],
    caught:['Улов · '+Math.round(c.size*63)+' см','Відпустити й закинути'],lost:['Волосінь обірвалась','Закинути ще раз'],miss:['Риба зійшла','Закинути ще раз']}[c.phase]
   hint.value=label[0];if(action.textContent!==label[1])action.textContent=label[1]
   mesh=api.update(mesh,geometry(spot,c,now*.001))
   return true
  }
  return {frame,cancel,draw(){if(mesh)api.paint(mesh)},get riding(){return !!c}}
 }
 return {mount,cast,advance,target,banks,geometry}
})()
