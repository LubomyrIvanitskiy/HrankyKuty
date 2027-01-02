// Carolers of 2000-2005 with a star: in winter they go along the street from house to house and sing at every door.
// The people are ready models by other authors, see carolers/CREDITS.txt; tools/carolers makes the .bin files. All of them are invented.
// The streets and the ways to the doors are those of villagers.js, the file format is that of farm.js.
// x east, z north, y up, metres. A heading a looks along (sin a, cos a), as everywhere on the map.
globalThis.Carolers=(()=>{
 const {sin,cos,abs,min,max,hypot,PI,atan2,floor}=Math
 const clamp=(v,a=0,b=1)=>max(a,min(b,v)),gap=(a,b)=>atan2(sin(b-a),cos(b-a))
 // The boy with the star goes first. at: their places round the door, right and back from the boy.
 const cast=[
  {kind:'boy',back:0,side:0,at:[0,0],star:true},
  {kind:'girl',back:.95,side:-.4,at:[-.85,.12]},
  {kind:'man',back:1.75,side:.45,at:[.95,.3]},
  {kind:'accordionist',back:2.65,side:-.4,at:[-1.75,.35],plays:true},
  {kind:'woman',back:3.45,side:.4,at:[-.2,1.2]},
  {kind:'puffer',back:4.25,side:-.45,at:[1.05,1.35]},
  {kind:'grandpa',back:5.05,side:.4,at:[1.95,.8]}
 ]
 // Folk carols as they were sung in Kavsko, Stryi district, in 2000: both the voices and the words, see carolers/CREDITS.txt.
 // time: how long the recording is. lines: from which second every line is sung.
 const songs=[
  {file:'pryishly',time:76.2,lines:[[0,'Ми прийшли до тебе, пане господарю, до тебе, до тебе:'],[11.3,'Чи ти нам позволиш заколядувати у себе?'],[26.1,'А наші ноги попримерзали до леду, до леду,'],[38.3,'А ваші уста поприлипали до меду.'],[51.6,'Ой, дайте, дайте нам горівочки, ще й меду, ще й меду,'],[62.2,'Будете мати щастя і долю для дому.']],wish:'Дай вам, Боже, здоровлє! Многая літа!'},
  {file:'nichka',time:64.1,lines:[[0,'Темная нічка тьмою світ закрила,'],[6.6,'На небеснім полю зоря запалила.'],[22.9,'Лиш одна зіронька понад все сіяє'],[30.2,'Та й над Вефлеємом проміння зливає.'],[43.9,'А у Вефлеємі нині мир явився,'],[50.9,'Люди веселіться, там Бог народився.']],wish:'Христос народився!'},
  {file:'rozhdestvo',time:43.1,lines:[[0,'На Рождество Христа всі ми веселі,'],[7.8,'Воскликають хвалу в небі ангели.'],[14.7,'Радость велія нам явися,'],[19.3,'Спас Бог мира народився'],[23.7,'Із Духа Святого, з Пречистой Діви.'],[29.1,'Радость велія нам явися,'],[33,'Спас Бог мира народився'],[37.7,'Із Духа Святого, з Пречистой Діви.']],wish:'Христос народився!'},
  {file:'svit',time:67.6,lines:[[0,'По всьому світі, по всьому світі'],[8.4,'Сталася новина:'],[14.2,'Пречиста Діва, Пречиста Діва'],[20.9,'Породила Сина.'],[25.2,'Пречиста Діва, Пречиста Діва'],[31.8,'Породила Сина.'],[35.6,'Як породила, як породила,'],[43.2,'В пелени повила,'],[47.7,'Сінцем зеленим, сінцем зеленим'],[54.3,'Йому постелила.'],[57.8,'Сінцем зеленим, сінцем зеленим'],[64.4,'Йому постелила.']],wish:'Христос народився!'},
  {file:'spy',time:87.8,lines:[[0,'Спи, Ісусе, спи,'],[5.9,'Спатоньки ходи,'],[11,'Я Тебе му колисати,'],[17.4,'Пісеньками присипляти,'],[22.8,'Люляй, серденько, люляй.'],[28.4,'Я Тебе му колисати,'],[34.7,'Пісеньками присипляти,'],[40.2,'Люляй, серденько, люляй.'],[45.2,'Спи, лелійко, спи,'],[49.9,'Головку склони.'],[54.7,'Тут на рученьках Марії,'],[60.9,'Бач, Вона Тебе леліє,'],[66.5,'Люляй, серденько, люляй.'],[71.3,'Тут на рученьках Марії,'],[77.6,'Бач, Вона Тебе леліє,'],[83,'Люляй, серденько, люляй.']],wish:'Христос народився!'},
  {file:'pastyri',time:93.6,lines:[[0,'Пасли пастирі ягнята в полі,'],[7.4,'Полягали спати в тяжкой неволі.'],[13.9,'Один з них ся пробудився,'],[17.1,'чогось много розкричався'],[20.3,'Над оборою.'],[23,'Один з них ся пробудився,'],[26.3,'чогось много розкричався'],[29.6,'Над оборою.'],[32.4,'А Гаврило спавши в шопі на стриху,'],[38.6,'Злізав по драбині, зламав си ногу.'],[44.7,'А тепер я вже каліка'],[47.9,'нещасливий аж до віка,'],[51.1,'Бом ногу зламав.'],[53.7,'А тепер я вже каліка'],[56.9,'нещасливий аж до віка,'],[60.1,'Бом ногу зламав.'],[62.8,'Стійте, милі браття, ніц ми не шкодить,'],[69.5,'Скажу я вам правду, Христос ся родив.'],[75.5,'А тепер вже що хто має,'],[78.7,'нехай з собов забирає,'],[81.9,'Підем витати.'],[84.6,'А тепер вже що хто має,'],[87.8,'нехай з собов забирає,'],[91,'Підем витати.']],wish:'Христос народився!'},
  {file:'nochi',time:81,lines:[[0,'А вчорашной ночі, а вчорашной ночі'],[5.7,'близько опівночі, близько опівночі'],[17.9,'З ангельського хору, з ангельського хору'],[22.8,'з небесного двору, з небесного двору'],[34.2,'Прийшла нам новина, прийшла нам новина,'],[38.8,'родить Діва Сина, родить Діва Сина'],[50,'В місті Вефлеємі, в місті Вефлеємі'],[54.7,'в стаєнці в вертепі, в стаєнці в вертепі'],[65.7,'Сина породила, Сина породила,'],[70.2,'в пелени повила, в пелени повила.']],wish:'Христос народився!'},
  {file:'horoiu',time:51.2,lines:[[0,'Там за горою, за високою.'],[4.1,'Йордан вода студеная.'],[8.2,'Там ґречний панич камінь лупає.'],[11.9,'Йордан вода студеная.'],[15.6,'Камінь лупає, церкву мурує.'],[19.3,'Йордан вода студеная.'],[23,'Церкву мурує, листенько пише.'],[26.6,'Йордан вода студеная.'],[30.3,'Листенько пише, до милої шле.'],[34.0,'Йордан вода студеная.'],[37.6,'– Дай, мила, гроші на дім Божий.'],[41.0,'Йордан вода студеная.'],[44.5,'– Я гроші маю, на дім даю.'],[47.9,'Йордан вода студеная.']],wish:'З Рождеством! З Новим Роком! З Йорданом!'},
  {file:'yordan',time:75.4,lines:[[0,'Ой по Йордані святі ходили,'],[5.3,'Ой дай, Боже, святі ходили.'],[10.7,'Святі ходили, воду святили,'],[15.5,'Ой дай, Боже, воду святили.'],[20.4,'Воду святили, раду радили,'],[25.1,'Ой дай, Боже, раду радили.'],[29.8,'Раду радили, з Йордану йдучи,'],[34.5,'Ой дай, Боже, з Йордану йдучи.'],[39.2,'Ой кому дати небесні ключі,'],[43.7,'Ой дай, Боже, небесні ключі.'],[48.1,'Ой дати, дати, та знати кому,'],[52.8,'Ой дай, Боже, та знати кому.'],[57.4,'Ой дати, дати нашому отцю,'],[62.0,'Ой дай, Боже, нашому отцю.'],[66.5,'Небесні ключі, корону злоту,'],[71.0,'Ой дай, Боже, корону злоту.']],wish:'Дай, Боже, на многая літ!'}
 ]
 // What the accordion plays to the singing: [second, root in half tones above 55 Hz, 0 major 1 minor], found by tools/carolers/harmony.py.
 // Only where the chords come back with every verse, so that they are sure; the other carols are sung without it.
 const chords={pryishly:[[0.0,-0.06,0],[3.44,-0.03,0],[6.69,-0.01,0],[9.94,0.01,0],[13.19,0.02,0],[16.44,0.02,0],[19.69,-0.0,0],[22.94,-0.0,0],[26.19,-0.01,0],[29.44,0.0,0],[32.69,0.01,0],[35.94,-0.02,0],[39.2,-0.07,0],[42.45,-0.02,0],[45.7,-0.06,0],[48.95,-0.02,0],[52.2,-0.01,0],[55.45,-0.05,0],[58.7,-0.03,0],[61.95,-0.06,0],[65.2,-0.04,0],[68.45,-0.02,0],[71.7,-0.03,0],[74.95,-0.02,0]],nichka:[[0.0,4.84,0],[2.32,6.8,1],[5.48,4.96,0],[8.73,4.9,0],[10.4,6.78,1],[12.45,4.7,0],[15.7,4.68,0],[17.74,6.98,1],[19.69,4.97,0],[22.94,4.89,0],[25.08,6.84,1],[27.49,4.85,0],[30.74,4.78,0],[33.99,4.85,0],[37.24,4.9,0],[40.5,4.84,0],[43.75,4.83,0],[45.98,6.9,1],[48.67,4.87,0],[51.92,4.87,0],[55.17,4.88,0],[58.42,4.78,0],[61.67,4.77,0]],nochi:[[0.0,6.82,1],[3.34,4.78,1],[4.27,3.1,0],[7.52,3.05,0],[8.73,7.89,0],[11.42,2.94,0],[14.68,3.01,0],[17.93,3.0,0],[21.18,2.94,0],[24.43,2.81,0],[25.54,7.81,0],[27.86,2.85,0],[31.11,2.83,0],[34.37,2.94,0],[37.62,2.91,0],[40.87,2.81,0],[42.63,7.81,0],[44.86,2.9,0],[48.11,2.98,0],[51.36,2.91,0],[54.61,2.95,0],[57.86,2.84,0],[61.11,2.91,0],[64.37,2.86,0],[67.62,2.78,0],[70.87,2.85,0],[74.12,2.82,0],[77.37,2.84,0],[80.62,2.87,0]],yordan:[[0.0,6.57,0],[3.44,6.45,0],[5.94,8.46,1],[7.89,6.77,0],[11.15,6.73,0],[14.4,6.76,0],[15.7,8.8,1],[18.02,6.78,0],[21.27,6.64,0],[24.52,6.83,0],[25.26,8.97,1],[27.68,6.94,0],[30.93,6.89,0],[34.18,6.85,0],[34.64,8.84,1],[37.06,6.91,0],[40.31,6.94,0],[43.56,6.93,0],[43.93,8.91,1],[45.98,6.9,0],[49.23,6.96,0],[52.48,6.95,0],[52.94,8.89,1],[54.98,6.85,0],[58.24,6.77,0],[61.49,6.71,0],[61.86,8.79,1],[64.74,6.79,0],[67.99,6.78,0],[70.77,8.64,1],[73.19,6.66,0]]}
 const plays=w=>{const t=heard(w);return t>=0&&t<songOf(w).time&&!!chords[songOf(w).file]}
 // The reeds of one chord in hertz: two basses, then three notes of the right hand between 220 and 440.
 const reeds=([,r,minor])=>[55*2**(r/12),110*2**(r/12),...[0,minor?3:4,7].map(a=>220*2**(((r+a)%12+12)%12/12))]
 // The accordion: every note is two reeds a little apart, all of them breathe with the bellows. It is made here and leaves the recording as it is.
 function accordion(ctx,list,from,t,end,out){
  const at=c=>max(ctx.currentTime,from+c[0]),i=max(0,list.findLastIndex?.(c=>c[0]<=t)??0),part=list.slice(i),air=ctx.createGain(),all=[]
  const reed=ctx.createPeriodicWave(new Float32Array(16),Float32Array.from([0,1,.8,.62,.55,.42,.36,.27,.22,.17,.13,.1,.08,.06,.05,.04]))
  air.gain.value=0;air.connect(out)
  reeds(part[0]).forEach((_,n)=>{
   for(const e of n<2?[0]:[-4,5]){
    const o=ctx.createOscillator(),g=ctx.createGain();o.setPeriodicWave(reed);o.detune.value=e;g.gain.value=n<2?.3:.2
    for(const c of part)o.frequency.setValueAtTime(reeds(c)[n],at(c))
    o.connect(g).connect(air);o.start();o.stop(from+end+.5);all.push(o)
   }
  })
  part.forEach((c,k)=>{const b=at(c);if(k)air.gain.setTargetAtTime(BOX*.45,b-.07,.025);air.gain.setTargetAtTime(BOX,b,.09);air.gain.setTargetAtTime(BOX*.78,b+.6,.8)})
  air.gain.setTargetAtTime(0,from+end-.5,.15)
  return all
 }
 // They get ready, sing, and wish well before they go.
 const READY=2.5,WISH=4,PACE=1.2,songOf=w=>songs[w.song%songs.length],stay=w=>READY+songOf(w).time+WISH
 // The second of the recording that is heard now; below 0 or above time there is no singing.
 const heard=w=>w.sing>0?songOf(w).time+WISH-w.sing:-1
 // Heard from afar, so that they can be found by ear: how loud, how far to a side (-1 left, 1 right) and how clear, in hertz.
 // What is behind the back, or far away, sounds duller. R is the right hand of the listener.
 const FAR=240
 // How loud the accordion is beside the voices.
 const BOX=.2
 function ear(x,z,d,R){
  const flat=max(3,hypot(x,z)),l=hypot(R[0],R[2])||1,side=clamp((x*R[0]+z*R[2])/l/flat,-1,1),front=(z*R[0]-x*R[2])/l/flat
  return {loud:clamp((FAR-d)/60)/(1+(d/17)**1.5),side:.9*side,clear:(900+7000/(1+d/45))*(front<0?1+.5*front:1)}
 }
 // Up and down the streets named by stops, at every house with a path from the road.
 function create(data,stops){
  const V=globalThis.Villagers,net=V.network(data.roads),legs=stops.slice(1).map((q,i)=>V.route(net,stops[i],q)).filter(Boolean)
  const doors=data.paths.map(o=>V.doorway(net,o.path,o.walls)).filter(Boolean),line=[],calls=[]
  const add=p=>{const q=line.at(-1);if(!q||hypot(q[0]-p[0],q[1]-p[1])>.05)line.push([p[0],p[1],q?q[2]+hypot(q[0]-p[0],q[1]-p[1]):0])}
  for(const leg of legs){
   const own=[]
   for(const d of doors)for(let i=1;i<leg.line.length;i++){
    const a=leg.line[i-1],b=leg.line[i],x=b[0]-a[0],z=b[1]-a[1],t=clamp(((d.road[0]-a[0])*x+(d.road[1]-a[1])*z)/(x*x+z*z||1))
    if(hypot(a[0]+x*t-d.road[0],a[1]+z*t-d.road[1])<1){own.push([leg.s[i-1]+t*(leg.s[i]-leg.s[i-1]),d.way]);break}
   }
   own.sort((a,b)=>a[0]-b[0])
   let s=0
   const walk=to=>{for(;s<to;s=min(to,s+2)){const p=V.lane(leg,s);add(p)}}
   for(const [at,way] of own){
    if(at<s+12&&s)continue
    walk(at)
    // They stop two steps before the door and turn to it.
    // Where a closed gate or a fence is in the way, they sing in front of it.
    let end=max(.5,way.length-2);const there=[],shut=data.wall
    if(shut)for(let u=.6;u<=end;u+=.2)if(shut(...V.along(way,u))){end=max(.1,u-1.1);break}
    for(let u=0;u<end;u+=.7)there.push(V.along(way,u));there.push(V.along(way,end))
    for(const p of there)add(p)
    const p=there.at(-1),q=V.along(way,way.length);const a=atan2(q[0]-p[0],q[1]-p[1]),c=cos(a),n=sin(a)
    // Everybody has a free place round the boy: nearer, or behind, where a wall stands.
    const free=(x,z)=>{for(let k=1;k<=8;k++)if(shut(p[0]+(x-p[0])*(k/8+.02),p[1]+(z-p[1])*(k/8+.02))||k===8&&[[.35,0],[-.35,0],[0,.35],[0,-.35]].some(e=>shut(x+e[0],z+e[1])))return false;return true},spots=[]
    for(const {at:[r,b]} of cast){
     let best=null
     for(const [f,g] of [[1,0],[1,.5],[.8,.8],[.6,1.2],[-.7,1.2],[.4,1.7],[-.4,2.2],[.3,2.7],[-.3,3.2],[0,1],[0,2],[0,3]]){const x=p[0]+c*r*f-n*(b+g*(r?1:0)),z=p[1]-n*r*f-c*(b+g*(r?1:0));if((!r||!shut||free(x,z))&&!spots.some(q=>hypot(q[0]-x,q[1]-z)<.6)){best=[x,z];break}}
     spots.push(best||[...V.along(way,max(0,end-spots.length*.75)).slice(0,2)])
    }
    calls.push({s:line.at(-1)[2],at:[p[0],p[1]],a,spots})
    for(const p of there.reverse())add(p)
   }
   walk(leg.length)
  }
  if(line.length<2)return null
  const w={line,calls,length:line.at(-1)[2],s:0,next:0,sing:0,song:0,time:0,all:[]}
  // They have already been under way when somebody comes.
  if(calls.length){w.s=max(0,calls[0].s-14)}
  w.all=cast.map((c,i)=>{const [x,z,a]=place(w,w.s-c.back,c.side);return {...c,x,z,a,v:0,clip:'walk',t:i*.37,size:1}})
  return w
 }
 function place(w,s,side=0){
  s=((s%w.length)+w.length)%w.length
  let lo=1,hi=w.line.length-1
  while(lo<hi){const m=(lo+hi)>>1;if(w.line[m][2]<s)lo=m+1;else hi=m}
  const a=w.line[lo-1],b=w.line[lo],d=b[2]-a[2]||1,t=(s-a[2])/d,u=(b[0]-a[0])/d,v=(b[1]-a[1])/d
  return [a[0]+(b[0]-a[0])*t+v*side,a[1]+(b[1]-a[1])*t-u*side,atan2(u,v)]
 }
 function step(w,dt,env,models={}){
  w.time+=dt
  const call=w.calls[w.next],lead=w.all[0]
  if(w.sing>0){w.sing-=dt;if(w.sing<=0){w.next=(w.next+1)%w.calls.length;w.song++;w.s+=.05}}
  else{
   // Nobody is left behind, and nobody walks into a guest.
   const slow=w.all.some(p=>p.late>2.5)?.35:1,you=env.physics?.connected(lead)===false?null:env.you,block=you&&hypot(you[0]-lead.x,you[1]-lead.z)<1.3&&cos(gap(lead.a,atan2(you[0]-lead.x,you[1]-lead.z)))>.3
   if(!block&&!w.all.some(p=>p.falling))w.s+=PACE*slow*dt
   if(call&&w.s>=call.s&&w.s<call.s+3){w.s=call.s;w.sing=stay(w)}
   if(w.s>=w.length){w.s-=w.length;w.next=0}
  }
  const here=w.sing>0?call:null
  for(const p of w.all){
   let x,z,a
   if(here){[x,z]=here.spots[w.all.indexOf(p)];a=here.a-p.at[0]*.16}
   else [x,z,a]=place(w,w.s-p.back,p.side)
   const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);p.late=d
   if(d>25&&!env.physics){p.x=x;p.z=z;p.a=a;continue}
   const v=min(1.9,d*2.2,(p.v||0)+dt*2.5),go=d>.06&&v>.12
   if(go){
    const n=min(d,v*dt);p.x+=dx/d*n;p.z+=dz/d*n
    p.a+=clamp(gap(p.a,d>.35?atan2(dx,dz):a),-dt*4,dt*4)
   }else p.a+=clamp(gap(p.a,a),-dt*2.5,dt*2.5)
   p.v=go?v:0
   const clip=p.v>.25?'walk':p.plays&&!plays(w)?'rest':'idle'
   if(clip!==p.clip&&p.mix===undefined){p.was=[p.clip,p.t];p.clip=clip;if(clip!=='walk'&&p.was[0]==='walk')p.t=w.all.indexOf(p)*.7;p.mix=0}
   if(p.mix!==undefined&&(p.mix+=dt*4)>=1)p.mix=p.was=undefined
   p.t+=dt*(p.clip==='walk'?clamp(p.v/(models[p.kind]?.clips.walk.speed||1.3),.4,1.7):1)
  }
 }
 // What is heard now: a line of the carol, at the end the wish.
 function words(w){
  if(w.sing<=0||w.all[0].late>.6)return ''
  const s=songOf(w),t=heard(w)
  return t<0?'':t>=s.time?s.wish:s.lines.filter(l=>l[0]<=t).at(-1)[1]
 }
 function mount(api){
  const {engine,BAB,g}=api,models={},failed={}
  let world=null,last=0,seen=[],fx=null,stamp=0,ctx=null,armed=false,voice=null
  const tapes={}
  const box=document.createElement('div'),style=document.createElement('style')
  box.id='carolSays';box.hidden=true
  style.textContent=`#carolSays{position:fixed;left:0;top:0;z-index:4;max-width:min(250px,66vw);padding:9px 14px 10px;border-radius:16px;background:#fffdf4f2;color:#1c2b2b;font:500 16px/1.3 system-ui;box-shadow:0 3px 14px #10263255;pointer-events:none;will-change:transform}#carolSays[hidden]{display:none}`
  document.head.append(style);document.body.append(box)
  function effect(){
   fx=engine.createEffect({vertexSource:`
    attribute vec3 p0,p1;attribute vec2 n0,n1,uv;
    uniform vec3 at,side,up,front,lens,sun,lamp;uniform vec4 pose;uniform vec2 way,glow;uniform float day;varying vec2 st;varying vec3 tint;
    vec3 open(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
    vec3 turn(vec3 v){v=vec3(v.x,v.y*pose.w-v.z*pose.z,v.y*pose.z+v.z*pose.w);return vec3(v.x*way.y+v.z*way.x,v.y,v.z*way.y-v.x*way.x);}
    void main(){
     vec3 r=at+turn(mix(p0,p1,pose.x)*pose.y),n=normalize(turn(mix(open(n0),open(n1),pose.x))),l=lamp-r;
     float z=dot(r,front);st=uv;
     tint=(.6+.17*n.y+.42*max(0.,dot(n,sun)))*mix(vec3(.2,.26,.38),vec3(1.),day);
     // By night the candle in the star lights up those around it.
     tint+=glow.y*vec3(1.,.72,.4)*(.35+.65*max(0.,dot(n,normalize(l))))/(1.+.55*dot(l,l));
     tint=mix(tint,vec3(1.12,1.,.8),glow.x);
     gl_Position=vec4(dot(r,side)*lens.x,dot(r,up)*lens.y+lens.z*z,z*1.000001-.24,z);}`,
    fragmentSource:'precision mediump float;varying vec2 st;varying vec3 tint;uniform sampler2D skin;void main(){gl_FragColor=vec4(texture2D(skin,st).rgb*tint,1.);}'},
    ['p0','p1','n0','n1','uv'],['at','side','up','front','lens','sun','lamp','pose','way','glow','day','skin'],[],'',null,api.restore)
  }
  async function load(kind){
   if(models[kind]||failed[kind]>performance.now())return
   failed[kind]=performance.now()+20000
   try{
    const r=await fetch('carolers/'+kind+'.bin?v='+api.version,{priority:'low'});if(!r.ok)throw Error(r.status)
    const m=globalThis.Farm.decode(await r.arrayBuffer()),img=await createImageBitmap(new Blob([m.image],{type:'image/jpeg'}))
    const tex=g.createTexture();g.activeTexture(g.TEXTURE0+8);g.bindTexture(g.TEXTURE_2D,tex)
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
    const mip=!!g.texStorage2D;if(mip)g.generateMipmap(g.TEXTURE_2D)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)
    img.close?.()
    const vb=engine.createVertexBuffer(m.points),ib=engine.createIndexBuffer(m.faces),B=BAB.VertexBuffer
    const part=(name,at,size,type,stride)=>new B(engine,vb,name,false,false,stride,false,at,size,type,true,true)
    m.parts=Array.from({length:m.frames},(_,f)=>['0','1'].map(i=>[part('p'+i,f*m.n*8,3,B.SHORT,8),part('n'+i,f*m.n*8+6,2,B.BYTE,8)]))
    m.uv=part('uv',m.uvAt,2,B.UNSIGNED_SHORT,4)
    const all=new Int16Array(m.points.slice(0,m.uvAt).buffer),i=m.marks?.hand
    // Where the hand with the star is in every frame.
    if(i!==undefined)m.hand=Array.from({length:m.frames},(_,f)=>[0,1,2].map(c=>all[(f*m.n+i)*4+c]/32767*m.unit))
    Object.assign(m,{tex,ib,image:null,points:null});models[kind]=m;api.changed()
   }catch(e){console.warn('Carolers',kind,e)}
  }
  const frameOf=(m,clip,t)=>{const c=m.clips[clip]||m.clips.idle,u=t/c.time%1*c.n,i=floor(u);return [c.at+i,c.at+(i+1)%c.n,u-i]}
  const poseOf=(m,p)=>{const f=frameOf(m,p.clip,p.t);if(p.was){const w=frameOf(m,...p.was);return [w[w[2]<.5?0:1],f[f[2]<.5?0:1],p.mix]}return f}
  function grip(p){
   const m=models[p.kind];if(!m?.hand)return null
   const [a,b,k]=poseOf(m,p),q=[0,1,2].map(c=>(m.hand[a][c]*(1-k)+m.hand[b][c]*k)*p.size);q[2]+=.05
   return [p.x+q[0]*cos(p.a)+q[2]*sin(p.a),p.y+q[1],p.z+q[2]*cos(p.a)-q[0]*sin(p.a)]
  }
  // The recording is fetched when somebody comes near, and plays from the place where they are in the carol.
  function hush(){if(!voice)return;const {s,v,box}=voice;voice=null;try{v.gain.setTargetAtTime(0,ctx.currentTime,.08);for(const o of [s,...box])o.stop(ctx.currentTime+.4)}catch{}}
  function tape(song){
   const t=tapes[song.file]??={};if(t.sound||t.wait>performance.now())return t.sound
   t.wait=Infinity
   fetch('carolers/'+song.file+'.mp3?v='+api.version).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{t.sound=b}).catch(()=>{t.wait=performance.now()+15000})
  }
  function sing(env){
   const boy=world.all[0],[x,,z]=env.eye,d=hypot(boy.x-x,boy.z-z,(boy.y??env.eye[1])+1.4-env.eye[1])
   if(boy.waterLevel!=null&&boy.waterLevel>boy.y+1.3||!ctx||ctx.state!=='running'||document.hidden||env.still||env.paused||d>FAR){hush();return}
   const song=songOf(world),sound=tape(song),t=heard(world)
   if(!sound||t<0||t>=song.time){if(voice?.song!==song||t>=song.time)hush();return}
   if(voice&&voice.song!==song)hush()
   if(!voice){
    const s=ctx.createBufferSource(),v=ctx.createGain(),dull=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.()
    s.buffer=sound;v.gain.value=0;dull.type='lowpass';dull.frequency.value=6000;s.connect(dull).connect(v);if(pan)v.connect(pan).connect(ctx.destination);else v.connect(ctx.destination)
    const from=ctx.currentTime-t,list=chords[song.file];s.start(0,t);voice={s,v,pan,dull,song,from,box:list?accordion(ctx,list,from,t,song.time,dull):[]}
   }
   // The words and the walk on follow the voice, also when the picture is slow.
   world.sing=max(.01,song.time+WISH-min(song.time,ctx.currentTime-voice.from))
   const R=api.right(),e=ear(boy.x-x,boy.z-z,d,R),now=ctx.currentTime
   voice.v.gain.setTargetAtTime(e.loud,now,.12)
   voice.dull.frequency.setTargetAtTime(e.clear,now,.12)
   voice.pan?.pan.setTargetAtTime(e.side,now,.08)
  }
  for(const e of ['pointerup','keydown'])addEventListener(e,()=>{if(armed)ctx=api.unlock()||ctx},true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()})
  function say(env){
   const p=world.all[0],near=env.you&&!env.busy&&api.physics.connected(p)&&hypot(p.x-env.you[0],p.z-env.you[1])<22,text=near?words(world):'',q=text&&api.project(p.x,p.y+2.75,p.z)
   box.hidden=!q;if(!q)return
   if(box.textContent!==text)box.textContent=text
   const w=box.offsetWidth,h=box.offsetHeight
   box.style.transform='translate('+clamp(q.x-w/2,8,innerWidth-w-8).toFixed(1)+'px,'+clamp(q.y-h,76,innerHeight-h-150).toFixed(1)+'px)'
  }
  return {
   frame(now,env){
    const dt=min(.1,max(0,(now-last)/1000));last=now;seen=[]
    armed=!!env.on
    if(!env.on){hush();box.hidden=true;return ''}
    if(!world){const data=api.data();if(!data)return '';world=create(data,api.stops)||{all:[]};if(world.line)for(let i=0;i<900&&!(world.sing>0);i++)step(world,.1,{},models)}
    if(!world.line)return ''
    const elapsed=env.still||env.paused?0:dt
    api.physics.tick(world.all,elapsed,()=>{if(elapsed)step(world,elapsed,{...env,physics:api.physics},models)})
    const [ex,ey,ez]=env.eye
    if(hypot(world.all[0].x-ex,world.all[0].z-ez)>260){hush();box.hidden=true;return ''}
    if(!fx)effect()
    for(const p of world.all){
     load(p.kind);p.far=hypot(p.x-ex,p.z-ez,p.y+1-ey)
     if((p.waterLevel==null||p.waterLevel<p.y+1.3)&&(p.far<9||api.project(p.x,p.y+1,p.z)))seen.push(p)
    }
    load('star');sing(env);say(env)
    if(!seen.length)return ''
    const d=min(...seen.map(p=>p.far));stamp=floor(now*(d<60?api.compact?.03:.045:.02))
    return '|carol'+(env.still||env.paused?seen.length:stamp)
   },
   draw(sun,day){
    if(!fx||!seen.length)return
    if(!fx.isReady()){api.changed();return}
    api.shade(seen.filter(p=>p.far<120).map(p=>[p.x,p.y,p.z,.4]))
    const {F,R,B,lx,ly,shift}=api.lens(),[X,Y,Z]=api.eye(),night=1-day,boy=world.all.find(p=>p.star),hand=boy.y===undefined?null:grip(boy)
    engine.enableEffect(fx);fx.setFloat3('front',...F);fx.setFloat3('side',...R);fx.setFloat3('up',...B);fx.setFloat3('lens',lx,ly,shift);fx.setFloat3('sun',...sun);fx.setFloat('day',day);fx.setInt('skin',8)
    const lamp=hand||[X,Y+500,Z];fx.setFloat3('lamp',lamp[0]-X,lamp[1]+.92-Y,lamp[2]-Z)
    const put=(m,x,y,z,a,[i,j,k],size,lean,glow)=>{
     g.activeTexture(g.TEXTURE0+8);g.bindTexture(g.TEXTURE_2D,m.tex)
     fx.setFloat3('at',x-X,y-Y,z-Z);fx.setFloat4('pose',k,m.unit*size,sin(lean),cos(lean));fx.setFloat2('way',sin(a),cos(a));fx.setFloat2('glow',glow,night*1.1)
     const A=m.parts[i][0],C=m.parts[j][1];engine.bindBuffers({p0:A[0],n0:A[1],p1:C[0],n1:C[1],uv:m.uv},m.ib,fx);engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,m.k)
    }
    for(const p of seen){const m=models[p.kind];if(m)put(m,p.x,p.y,p.z,p.a,poseOf(m,p),p.size,0,0)}
    const s=models.star
    if(s&&hand)put(s,...hand,boy.a,frameOf(s,'idle',world.time),1,-.06+.03*sin(world.time*1.9),.25+.75*night)
    api.restore()
   },
   get world(){return world},get models(){return models},get voice(){return voice}
  }
 }
 return {cast,create,place,step,words,mount,songs,heard,ear,chords,reeds,plays,accordion}
})()
