// What a swimmer hears and sees around: strokes, a splash, bubbles that go up, and the dull hum under water.
// Every sound is made here from noise, so there is nothing to download.
globalThis.VillageDiver=(()=>{
 const {min,max,sin,exp,random}=Math
 // A stroke: the push comes early, then the body glides. phase 0..1, the mean is close to 1.
 const push=phase=>.55+1.75*exp(-(((phase-.24)/.145)**2))
 function mount({unlock,project,calm}){
  let ctx,noise,hum,humGain
  function audio(){
   if(document.hidden)return null
   try{ctx=unlock()||ctx}catch{}
   if(!ctx||ctx.state!=='running')return null
   if(!noise){
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const d=noise.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=random()*2-1
   }
   return ctx
  }
  // Noise through a filter that slides from one tone to another.
  function wash(kind,from,to,time,volume,rise=.25){
   const a=audio()
   if(!a)return
   const t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain()
   s.buffer=noise;s.loop=true;f.type=kind;f.Q.value=kind==='bandpass'?.8:.5
   f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+time)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+time*rise);g.gain.exponentialRampToValueAtTime(.0004,t+time)
   s.connect(f).connect(g).connect(a.destination);s.start(t,random());s.stop(t+time+.05)
  }
  function blip(delay,volume){
   const a=audio()
   if(!a)return
   const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain(),hz=260+random()*420
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.9,t+.07)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+.085)
   o.connect(g).connect(a.destination);o.start(t);o.stop(t+.1)
  }
  function murmur(on){
   if(!on){
    if(hum){const h=hum,g=humGain;hum=null;try{g.gain.setTargetAtTime(0,ctx.currentTime,.08);h.stop(ctx.currentTime+.5)}catch{}}
    return
   }
   if(hum)return
   const a=audio()
   if(!a)return
   hum=a.createBufferSource();humGain=a.createGain()
   const f=a.createBiquadFilter()
   hum.buffer=noise;hum.loop=true;hum.playbackRate.value=.5;f.type='lowpass';f.frequency.value=380
   humGain.gain.value=0;humGain.gain.setTargetAtTime(.22,a.currentTime,.25)
   hum.connect(f).connect(humGain).connect(a.destination);hum.start()
  }
  const box=document.getElementById('bubbles'),pool=[],free=[]
  function add(x,y,z,size){
   let b=free.pop()
   if(!b){
    if(pool.length>=26)return
    b={el:document.createElement('i')};pool.push(b);box.append(b.el)
   }
   Object.assign(b,{x,y,z,size,t:0,live:true,sway:random()*6,rate:.45+random()*.35+size*4})
  }
  // Specks that hang in the water. They pass by, so the swimmer sees the way they go.
  const motes=[]
  function drift(eye,surface,show){
   if(!motes.length)for(let i=0;i<34;i++){const el=document.createElement('b');box.append(el);motes.push({el,p:null})}
   for(const m of motes){
    if(!m.p||Math.hypot(m.p[0]-eye[0],m.p[1]-eye[1],m.p[2]-eye[2])>3.4){
     const a=random()*6.283,u=random()*2-1,d=1+2.3*random(),c=Math.sqrt(1-u*u)
     m.p=[eye[0]+d*c*sin(a),eye[1]+d*u,eye[2]+d*c*Math.cos(a)];m.size=.0035+.005*random()
    }
    const q=m.p[1]<surface-.05&&project(...m.p,.35)
    m.el.hidden=!q
    if(!q)continue
    const k=q.s*m.size/3
    m.el.style.transform='translate('+(q.x-3).toFixed(1)+'px,'+(q.y-3).toFixed(1)+'px) scale('+min(1.4,max(.35,k)).toFixed(2)+')'
    m.el.style.opacity=(show*min(.5,.7/q.k)*min(1,max(0,3.4-q.k))).toFixed(2)
   }
  }
  let breath=1.6,under=false,last=0
  // n bubbles near a point.
  function puff(n,[x,y,z],spread=.12){
   for(let i=0;i<n;i++)add(x+(random()-.5)*spread*2,y-random()*spread,z+(random()-.5)*spread*2,.009+random()**2*.03)
   for(let i=0;i<min(n,6);i++)blip(i*.055+random()*.05,.03+.03*random())
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)murmur(false)})
  return {
   push,
   stroke(deep,power,at){
    if(deep){wash('lowpass',900,240,.75,.5*power,.35);puff(2,at,.3)}
    else{wash('bandpass',620,1500,.24,.12*power,.6);wash('bandpass',900,320,.6,.3*power,.3)}
   },
   // Feet on the bottom: a dull blow and a little loose earth. scrape: down a wall of earth.
   thud(power){wash('lowpass',320+200*power,60,.16+.2*power,.35+1.3*power,.05);wash('bandpass',1100,420,.25+.3*power,.03+.16*power,.2)},
   scrape(power){wash('bandpass',700+500*random(),380,.34,.06+.2*power,.4)},
   splash(power){wash('lowpass',2600,320,.55+.3*power,.35+.6*power,.08)},
   quiet(){murmur(false);under=false;box.hidden=true;for(const b of pool)if(b.live){b.live=false;b.el.hidden=true;free.push(b)}},
   // mouth: where the breath comes out. surface: the level of the water.
   frame(now,on,mouth,surface,eye,light){
    const dt=min(.1,max(0,(now-last)/1000));last=now
    if(on!==under){
     under=on
     if(on){box.hidden=false;breath=2.2;wash('lowpass',1500,170,.7,.6,.06);puff(9,mouth,.35)}
     else{this.quiet();wash('bandpass',500,1700,.4,.3,.3)}
    }
    if(!on)return
    murmur(true);drift(eye,surface,light)
    if((breath-=dt)<0){breath=2.6+random()*1.8;puff(4+(random()*4|0),mouth)}
    for(const b of pool){
     if(!b.live)continue
     b.t+=dt;b.y+=b.rate*dt
     const w=calm()?0:sin(b.t*7+b.sway)*.022,q=project(b.x+w,b.y,b.z+w,.15)
     if(b.y>=surface||b.t>7){b.live=false;b.el.hidden=true;free.push(b);continue}
     const r=q?q.s*b.size:0
     if(!q||r<.6||r>70){b.el.hidden=true;continue}
     b.el.hidden=false
     b.el.style.transform='translate('+(q.x-20).toFixed(1)+'px,'+(q.y-20).toFixed(1)+'px) scale('+(r/20).toFixed(3)+')'
     b.el.style.opacity=(min(1,b.t*5)*min(1,1.6/q.k)*.85).toFixed(2)
    }
   }
  }
 }
 return {mount,push}
})()
