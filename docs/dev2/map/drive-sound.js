// The powertrain is an acoustic model only. No forces are fed back to the car.
globalThis.DriveSound=(()=>{
 const {abs,min,max,exp,hypot,sin,cos}=Math
 const sat=x=>max(0,min(1,x))
 const up=[26,50,82,Infinity],down=[0,18,37,65]
 // Engine RPM per km/h with final drive and wheel radius folded in.
 const ratio=[145,87,56,37]
 function model(){
  let gear=0,rpm=850,load=0,shift=0,reverse=false
  let quiet=0,creakWait=0,hitWait=0,peak=0
  return function update(c,dt,outside){
   const v=abs(c.speed),k=v*3.6,ground=c.contacts>0&&!c.overturned
   const side=abs(c.vx*cos(c.a)-c.vz*sin(c.a))
   const speed=hypot(v,side),pedal=c.demand||0
   const braking=c.brake||pedal*c.speed<0
   const throttle=braking||c.overturned?0:abs(pedal)
   shift=max(0,shift-dt)
   if(v<.35){gear=0;shift=0;reverse=pedal<0}
   else if(ground&&!shift){
    reverse=c.speed<0
    const before=gear
    if(reverse)gear=0
    else if(k>up[gear])gear++
    else if(k<down[gear])gear--
    if(gear!==before)shift=.32
   }
   const coupling=1-sat(shift/.25)
   load+=(throttle*coupling-load)*(1-exp(-dt*11))
   const wheels=abs(c.wheelRate)*.295*3.6
   const target=ground?max(850+load*730,wheels*(reverse?133:ratio[gear])):
    850+load*3500
   rpm+=(min(5500,target)-rpm)*(1-exp(-dt*(ground?9:4)))
   const roll=ground?sat(speed/24):0
   const skid=ground?sat((side-1.2)/5):0
   const brakingNoise=ground&&braking?sat((speed-.8)/9):0
   const rough=c.track==='paved'?0:c.track==='dirt'?.55:1
   quiet-=dt;creakWait-=dt;hitWait-=dt
   let hit=0,land=0,knock=0,creak=0
   if(hitWait<=0){
    hit=sat(((c.impact||0)-.65)/7)
    land=sat(((c.landing||0)-.85)/6)
    if(hit||land){hitWait=.23;quiet=.31}
   }
   // Catch the rising edge of a spring load, not sustained cornering.
   const j=c.jolt||0
   if(quiet<=0&&speed>.45&&j>1.52&&j>peak+.19){
    knock=sat((j-1.25)/3.3)
    quiet=.18+.13*knock
    if(creakWait<=0&&abs(c.rollRate)+abs(c.pitchRate)>.10){
     creak=.3+.7*knock;creakWait=1.12+.56*knock
    }
   }
   peak=max(j,peak*exp(-dt*8))
   return {hit,land,knock,creak,gear:reverse?-1:gear+1,rpm,load,
    motor:(.03+.047*load+.019*sat((rpm-900)/3500))*(1-.27*(1-coupling)),
    intake:.005+.012*load,intakeHz:175+rpm*.08,
    road:roll*(.019+.016*rough),roadHz:260+speed*14-rough*97,
    brake:.026*brakingNoise+.064*skid,brakeHz:780+min(25,speed)*18-rough*430,
    air:.009*sat((speed-9)/27),cutoff:outside?3300:1150,level:outside?.84:.66}
  }
 }
 let ctx,live,timer
 function arm(){
  try{
   ctx??=new AudioContext()
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  }catch{}
 }
 function build(a){
  const bus=a.createGain(),filter=a.createBiquadFilter(),sources=[]
  bus.gain.value=0
  filter.type='lowpass';filter.Q.value=-3
  filter.connect(bus).connect(a.destination)
  function layer(source,dest=filter){
   const gain=a.createGain()
   gain.gain.value=0
   source.connect(gain).connect(dest)
   return gain.gain
  }
  // Four-cylinder firing pulses with a quieter half order and uneven overtones.
  const engine=a.createOscillator()
  const partials=Float32Array.of(0,.17,1,.24,.64,.13,.42,.11,.31,.06,.18,.04,.12,.02,.07)
  engine.setPeriodicWave(a.createPeriodicWave(new Float32Array(partials.length),partials))
  const motor=layer(engine)
  const noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate),data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const hiss=a.createBufferSource()
  hiss.buffer=noise;hiss.loop=true
  function band(hz,q){
   const f=a.createBiquadFilter()
   f.type='bandpass';f.frequency.value=hz;f.Q.value=q
   hiss.connect(f)
   return {amount:layer(f),hz:f.frequency}
  }
  const intake=band(255,1.3),road=band(300,.75),brake=band(1050,2.1),air=band(1450,.62)
  sources.push(engine,hiss)
  for(const s of sources)s.start()
  // Aperiodic rubber, trim and sheet-metal transients. Two cascaded
  // low passes remove the hiss without a pitched, ringing oscillator.
  function texture(duration,hz,decay,flex=false){
   const b=a.createBuffer(1,Math.ceil(duration*a.sampleRate),a.sampleRate)
   const d=b.getChannelData(0)
   const alpha=f=>1-exp(-2*Math.PI*f/a.sampleRate)
   const k=alpha(hz),hp=alpha(hz*.19),slow=alpha(47)
   let low=0,mid=0,dc=0,friction=0,peak=.001
   for(let i=0;i<d.length;i++){
    const t=i/a.sampleRate,n=Math.random()*2-1
    low+=k*(n-low);mid+=k*(low-mid);dc+=hp*(mid-dc)
    friction+=slow*(n-friction)
    const env=flex?sin(Math.PI*t/duration)**2*(.12+min(1,abs(friction)*14)):
     exp(-decay*t)*min(1,t*800)
    d[i]=(mid-dc)*env*min(1,(duration-t)*250)
    peak=max(peak,abs(d[i]))
   }
   for(let i=0;i<d.length;i++)d[i]/=peak
   return b
  }
  const rubber=[280,365,430,320].map(hz=>texture(.07,hz,76))
  const trim=[910,1450,1190].map(hz=>texture(.036,hz,130))
  const drop=texture(.17,190,29),crunch=texture(.13,1230,36)
  const flex=texture(.12,850,0,true)
  const pick=bank=>bank[Math.floor(Math.random()*bank.length)]
  function play(buffer,gain,delay=0){
   const s=a.createBufferSource()
   s.buffer=buffer;s.playbackRate.value=.88+.24*Math.random()
   layer(s).value=gain
   s.start(a.currentTime+delay)
  }
  const update=model()
  function tick(c,dt,outside){
   const m=update(c,dt,outside),t=a.currentTime
   const set=(p,value,tau=.055)=>p.setTargetAtTime(value,t,tau)
   if(m.hit||m.land){
    const force=max(m.hit,m.land)
    play(drop,.10+.33*force)
    play(pick(rubber),.05+.115*force,.016+.012*Math.random())
    if(m.hit)play(crunch,.09+.32*m.hit)
   }
   if(m.knock){
    play(pick(rubber),.017+.071*m.knock)
    if(m.knock>.32)play(pick(trim),.031*m.knock,.008+.022*Math.random())
   }
   if(m.creak)play(flex,.031*m.creak,.014)
   set(engine.frequency,m.rpm/60*(1+.006*sin(t*13)+.003*sin(t*21)),.026)
   set(intake.amount,m.intake);set(intake.hz,m.intakeHz)
   set(motor,m.motor);set(filter.frequency,m.cutoff,.13)
   set(road.amount,m.road);set(road.hz,m.roadHz)
   set(air.amount,m.air,.2);set(brake.amount,m.brake);set(brake.hz,m.brakeHz)
   // Fade even if a background tab stops receiving animation frames.
   bus.gain.cancelScheduledValues(t)
   set(bus.gain,m.level,.08);bus.gain.setTargetAtTime(0,t+.32,.055)
  }
  function end(){
   const t=a.currentTime
   bus.gain.cancelScheduledValues(t)
   bus.gain.setTargetAtTime(0,t,.024)
   for(const s of sources)s.stop(t+.14)
   engine.onended=()=>bus.disconnect()
  }
  return {tick,end}
 }
 function stop(){
  clearTimeout(timer)
  live?.end();live=null
 }
 function frame(c,dt,outside){
  if(!(dt>0)||ctx?.state!=='running')return
  try{
   live??=build(ctx)
   live.tick(c,min(.18,dt),outside)
   clearTimeout(timer);timer=setTimeout(stop,1500)
  }catch{stop()}
 }
 return {arm,frame,stop,model}
})()
