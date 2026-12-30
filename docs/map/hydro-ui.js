// One live catchment follows the view. Earthworks belong to their historical year.
;(()=>{
 const $=id=>document.getElementById(id),key='hk.water.4'
 let remote=null,nextDamStep=0
 let api,grid,year,cfg,db,first,monitor,job,center,time=-Infinity,climate,settle=0,steps=0,paint=0
 try{db=JSON.parse(localStorage.getItem(key))}catch{}
 if(!db){
  db={objects:[],years:{}}
  try{db.objects=JSON.parse(localStorage.getItem('hk.catchment.3'))?.objects||[]}catch{}
 }
 const active=()=>db.objects.filter(o=>o.from<=year&&year<o.to)
 function save(){
  if(grid)Object.assign(cfg,{ice:grid.ice,holes:grid.holes,elapsed:grid.elapsed})
  try{localStorage.setItem(key,JSON.stringify(db))}catch{}
 }
 function controls(){
  $('hydroTemp').value=cfg.temp;$('hydroRain').value=cfg.rate
  $('tempValue').textContent=(cfg.temp>0?'+':'')+cfg.temp+' °C'
  $('rainValue').textContent=(cfg.rate>=60&&climate.weather>=3?(climate.weather===4?'Завірюха · ':'Злива · '):'')+cfg.rate+' мм/год'
 }
 function weather(c,reset=false){
  climate=c
  if(!cfg)return
  if(reset||cfg.season!==c.season)cfg.temp=[11,24,9,-12][c.season]
  if(reset)cfg.rate=30
  settle=120
  cfg.season=c.season;controls();save()
 }
 // Keep off-screen soil and water in world coordinates. Edge blending is
 // visual only and must never remove water when the camera moves.
 const tiles=new Map()
 function transfer(old,g){
  for(const write of [true,false]){
   const src=write?old:g,other=write?g:old,n=src.n
   for(let k=0;k<src.depth.length;k++){
    const x=src.x+(k%n)*src.s,z=src.z+Math.floor(k/n)*src.s
    const j=other.index(x,z)
    if(j>=0){
     if(write)continue
     g.depth[k]=Math.max(0,g.initial[k]+(old.depth[j]-old.initial[j]))
     g.soil[k]=old.soil[j];g.snow[k]=old.snow[j]
     continue
    }
    const u=x/2,v=z/2,id=(u>>5)+','+(v>>5),i=((u&31)+32*(v&31))*3
    let t=tiles.get(id)
    if(write){
     if(!t){t=new Float32Array(3072);tiles.set(id,t)}
     t[i]=old.depth[k]-old.initial[k];t[i+1]=old.soil[k];t[i+2]=old.snow[k]
    }else if(t){
     g.depth[k]=Math.max(0,g.initial[k]+t[i]);g.soil[k]=t[i+1];g.snow[k]=t[i+2]
    }
   }
  }
  while(tiles.size>384)tiles.delete(tiles.keys().next().value)
 }
 function changeYear(y){
  remote=null;tiles.clear()
  if(cfg)save()
  year=y;first=null;grid=job=center=null
  cfg=db.years[y]??={rate:30,ice:0,holes:[],elapsed:0}
  weather(climate);api.terrain(active());monitor=api.key();api.invalidate()
 }
 let anchor=[844,-466]
 function byPonds(p){
  return api.stream?.()&&Math.hypot(p[0]-anchor[0],p[1]-anchor[1])<165
 }
 function start(p){
  const line=api.stream?.(),hit=line&&KutyReach.crossing(KutyReach.downhill(line),active())
  anchor=hit&&hit.cut>65?[Math.round(hit.x/2)*2,Math.round(hit.z/2)*2]:[844,-466]
  if(byPonds(p)||(!grid?.reach&&!remote&&hit)){
   center=anchor;job={g:new Catchment(...center,193),k:0,stream:api.stream()};return
  }
  const x=Math.round(p[0]/2)*2,z=Math.round(p[1]/2)*2
  center=[x,z];job={g:new Catchment(x,z),k:0}
 }
 function build(){
  const {g}=job,until=performance.now()+4
  do{
   const k=job.k,end=Math.min(k+256,g.depth.length)
   g.sample(api.ground,api.water,k,end)
   job.k=end
  }while(job.k<g.depth.length&&performance.now()<until)
  if(job.k<g.depth.length)return
  g.rebuild(active())
  const prev=grid||cfg
  g.elapsed=prev.elapsed;g.holes=prev.holes;g.ice=prev.ice
  if(grid)transfer(grid,g)
  if(job.stream){
   const id=center.join(',')
   if(cfg.reservoir&&(cfg.reservoir.anchor||'844,-466')!==id)cfg.reservoir=null
   g.reach=new KutyReach(g,job.stream,cfg.reservoir??={anchor:id})
  }
  if(job.check&&g.reach){
   const q=g.reach
   api.tip(q.barrier===job.check?q.crest>q.base?'Витік перекрито · вода прибуває':'Гребля нижча за рівень ставу':'Насип додано · витік не перекрито')
  }
  if(grid?.reach&&!g.reach)remote=grid.reach
  if(g.reach)remote=null
  grid=g;job=null;api.connect(g);api.invalidate();settle=60
 }
 function place(kind,p,value){
  if(!p)return 'Наведи кільце на землю'
  const [x,z]=p
  if(kind==='dam'&&!first){first=[x,z];return 'Пересунь кільце на другий берег'}
  if(first&&kind==='dam'&&Math.hypot(first[0]-x,first[1]-z)<2)return 'Відсунь другий кінець хоча б на 2 м'
  if(kind==='eraseFlow'){
   let best=6,hit
   for(const o of active()){
    const dx=(o.u??o.x)-o.x,dz=(o.v??o.z)-o.z
    const t=Math.max(0,Math.min(1,((x-o.x)*dx+(z-o.z)*dz)/(dx*dx+dz*dz||1)))
    const d=Math.hypot(x-o.x-t*dx,z-o.z-t*dz)
    if(d<best){best=d;hit=o}
   }
   if(!hit)return 'Наведи кільце на джерело, греблю або млин'
   if(hit.from===year)db.objects.splice(db.objects.indexOf(hit),1)
   else hit.to=year
  }else{
   const o={kind,x,z,value,from:year,to:9999}
   if(kind==='dam')Object.assign(o,{x:first[0],z:first[1],u:x,v:z})
   db.objects.push(o)
  }
  first=null;api.terrain(active());save();monitor=api.key();start(p)
  if(kind==='dam'&&job.stream)job.check=db.objects.at(-1)
  return (kind==='eraseFlow'?'Прибрано':'Додано')+' · '+year+' р.'
 }
 function tick(now){
  if(document.hidden)return
  if(year!==api.year())changeYear(api.year())
  if(now-time>=240){
   const cut=grid?.reach
   const btn=$('outletDam')
   btn.hidden=!cut
   if(cut){
    btn.textContent=cut.barrier?'Прибрати греблю на витоку':'Поставити греблю на витоку'
    const status=cut.barrier?(cut.crest<=cut.base?'Низька гребля':cut.stage>cut.reachLimit?'Перелив':cut.flow>0?'Русло міліє':'Витік перекрито'):'Став'
    $('outletLevel').textContent=status+' · +'+Math.round((cut.stage-cut.base)*100)+' см · стік '+Math.round(cut.flow*1000)+' л/с'
   }else $('outletLevel').textContent=''
   time=now
   const p=api.here()
   if(!center||monitor!==api.key()||(!job&&(byPonds(p)?!grid?.reach:grid?.reach||Math.hypot(center[0]-p[0],center[1]-p[1])>70))){
    monitor=api.key();start(p)
   }
   $('hydroLab').hidden=!(grid&&grid.weight[grid.index(...p)]>0&&api.walking())
   if((cut||remote)?.barrier){
    steps=now>=nextDamStep?1:0
    if(steps)nextDamStep=now+700
   }else steps=4
  }
  if(job){build();return}
  if(!grid||!steps)return
  const t=climate.enabled?cfg.temp:12,w=climate.enabled?climate.weather:0
  const reach=grid.reach||remote
  const flowing=reach&&(reach.cut>=0||reach.volume>.05||Math.abs(reach.flow-.45)>.001)
  if(!(flowing||settle>0||grid.sources.length||grid.holes.length||w>=3&&cfg.rate||t<0&&grid.ice<.6||t>0&&grid.ice>0))return
  const before=grid.ice
  if(grid.reach&&settle<=0&&!grid.sources.length&&!grid.holes.length&&w<3&&t>=0&&!grid.ice){
   grid.elapsed++;grid.reach.step(0)
  }else grid.step(t,cfg.rate,w)
  if(remote){remote.g.ice=grid.ice;remote.g.holes=grid.holes;remote.g.elapsed=grid.elapsed;remote.step(w===3?cfg.rate:0)}
  if(w>=3&&cfg.rate||grid.sources.length)settle=120
  else settle--
  const phase=(before>=.08)!==(grid.ice>=.08)
  if(!--steps||settle===0||phase||now-paint>320){
   paint=now
   api.flow(grid);api.invalidate()
   if(grid.elapsed%60===0||phase)save()
  }
 }
 function mount(a){
  api=a;climate=a.climate;changeYear(api.year())
  let preview
  for(const [id,k] of [['hydroTemp','temp'],['hydroRain','rate']]){
   $(id).oninput=e=>{cfg[k]=+e.target.value;controls();settle=120
    if(k==='rate'&&api.preview){clearTimeout(preview);preview=setTimeout(api.preview,75)}
   }
   $(id).onchange=()=>{clearTimeout(preview);climate.enabled=true;api.apply()}
  }
  $('outletDam').onclick=()=>{
   const q=grid?.reach
   if(job||!q)return
   const [a,b]=KutyReach.outlet(q.line)
   first=null
   if(q.barrier){
    const o=q.barrier
    api.tip(place('eraseFlow',[(o.x+o.u)/2,(o.z+o.v)/2],0))
   }else{
    first=a
    api.tip(place('dam',b,+$('damHeight').value))
   }
   api.refresh()
  }
  $('hydroLab').onclick=()=>{
   if(!grid||!api.walking())return
   const [x,z]=api.here()
   grid.holes.push({x,z,until:grid.elapsed+Math.round(3000/Math.max(3,-cfg.temp))})
   $('hydroLab').hidden=true;save();api.invalidate();api.dive()
  }
  window.addEventListener('pagehide',save)
 }
 globalThis.WaterLab={mount,tick,weather,place,cancel(){first=null},get first(){return first},
  get active(){return !!api},get grid(){return grid},get stream(){return grid?.reach||remote},get rate(){return cfg?.rate??30}}
})()
