// The first people of the village. All of them are invented: no name, face or house here belongs to a real resident,
// and nobody has a home of their own. From the rain they run to whichever door is nearest.
// Here are their ways, their steps and their bodies. The map gives the roads, the ground and the weather.
// x east, z north, y up, metres. A heading a looks along (sin a, cos a), as everywhere on the map.
globalThis.Villagers=(()=>{
 const {sin,cos,abs,min,max,hypot,PI,atan2,floor,sqrt}=Math,TAU=2*PI
 const clamp=(v,a=0,b=1)=>max(a,min(b,v)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)}
 const near=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 const turnTo=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k

 // Who they are. stops: [x, z, how long to stand there]. They walk from one to the next and then all the way again.
 const cast=[
  {id:'stefa',name:'Пані Стефа',look:'granny',size:.93,pace:.95,start:.04,umbrella:true,
   // The door where the snow catches her: a straight path, and it is seen from the road.
   trap:[-234,-474],stops:[[-207,-507,14],[162,123,20]],
   say:{day:['Слава Ісусу Христу!','Йду помаленьку до церкви.','Гарного вам дня!'],rain:['Добре, що парасолю взяла!'],snow:['Ой, слизько! Вважайте на себе.'],door:['Таку зливу краще перечекати.'],
    stuck:['Агов! Я тут, за снігом!'],dig:['Копайте сюди, до дверей!','Ой, яка ж то кучугура!','Ще трошки, вже вас добре видно!'],thanks:['Дай вам Боже здоров’я! Тепер і до церкви дійду.']}},
  {id:'mykhas',name:'Пан Михась',look:'grandpa',size:.98,pace:.85,start:.3,
   stops:[[-58,-30,16],[-193,-199,12]],
   say:{day:['Добрий день! А ви звідки будете?','Помалу йду, нема куди спішити.','Файна нині погода.'],rain:['Ади, як ллє!'],snow:['Зима як зима. Снігу не шкода.'],door:['Постою тут, поки перейде.']}},
  {id:'olenka',name:'Оленка',look:'girl',size:.8,pace:1.35,start:.12,
   stops:[[-105,-106,12],[300,-176,8]],
   say:{day:['Добрий день!','Тарасику, не відставай!','Ми зі школи йдемо.'],rain:['Біжімо, бо змокнемо!'],snow:['Зліпимо сніговика?'],door:['Чекаємо, поки перестане.']}},
  {id:'taras',name:'Тарасик',look:'boy',size:.7,follow:'olenka',gap:1.25,side:-.35,
   say:{day:['А то мій Рябко!','Рябко зі мною всюди ходить.'],rain:['Рябко, за мною!'],snow:['Ура, сніг!'],door:['Рябко не любить дощу.']}},
  {id:'riabko',name:'Рябко',look:'dog',size:1,follow:'taras',gap:1.5,side:.5,
   say:{day:['Гав!'],rain:['Гав-гав!'],snow:['Гав!'],door:['…']}},
  {id:'marichka',name:'Марічка',look:'woman',size:.95,pace:1.4,start:.55,
   stops:[[-217,-640,8],[-108,-109,14]],
   say:{day:['Добрий день!','Люблю ходити Шкільною пішки.','Як гарно нині видно пагорби!'],rain:['Ой, треба десь сховатися!'],snow:['Як тихо, коли сніг.'],door:['Перечекаю тут і піду далі.']}},
  {id:'vasyl',name:'Пан Василь',look:'man',size:1.02,pace:1.1,start:.8,
   stops:[[540,-199,14],[442,-208,10]],
   say:{day:['Доброго здоров’я!','Йду по воду до джерела.','Вода з джерела найсмачніша.'],rain:['Води нині й так вистачить!'],snow:['Стежку треба буде прокидати.'],door:['Під стріхою сухо.']}},
  {id:'ivan',name:'Іван',look:'lad',size:1.03,pace:1.5,start:.35,
   stops:[[620,-209,8],[230,-163,8]],
   say:{day:['Привіт!','Пройдуся Гайовою туди й назад.','Гарний день, щоб походити.'],rain:['Все, біжу під дах!'],snow:['Нарешті справжня зима!'],door:['Ще трохи, і перестане.']}}
 ]

 // The roads as a net of points. Two roads meet where they have a point in common.
 function network(roads){
  const nodes=[],links=[],ids=new Map()
  const node=p=>{
   const k=Math.round(p[0]*5)+','+Math.round(p[1]*5)
   if(!ids.has(k)){ids.set(k,nodes.length);nodes.push(p);links.push([])}
   return ids.get(k)
  }
  const join=(a,b,w)=>{const d=near(nodes[a],nodes[b]);links[a].push([b,d,w]);links[b].push([a,d,w])}
  const points=roads.flatMap(r=>r[1])
  for(const [width,line] of roads){
   const w=abs(width)/2
   for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],x0=min(p[0],q[0])-1,x1=max(p[0],q[0])+1,z0=min(p[1],q[1])-1,z1=max(p[1],q[1])+1,on=[]
    // A crossing in the middle of a long straight piece: the other road has its point there.
    for(const c of points)if(c[0]>x0&&c[0]<x1&&c[1]>z0&&c[1]<z1){const k=onto(c,p,q);if(near(k.at,c)<.6)on.push([k.t,c])}
    on.sort((a,b)=>a[0]-b[0])
    const ids=[node(p),...on.map(o=>node(o[1])),node(q)]
    for(let j=1;j<ids.length;j++)if(ids[j]!==ids[j-1])join(ids[j-1],ids[j],w)
   }
  }
  return {nodes,links}
 }
 function onto(p,a,b){
  const u=b[0]-a[0],w=b[1]-a[1],t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*w)/(u*u+w*w||1))
  return {t,at:[a[0]+u*t,a[1]+w*t]}
 }
 // The nearest place on the roads: between which two points, and how wide the road is there.
 function nearestRoad(net,p){
  let best=null
  for(let a=0;a<net.links.length;a++)for(const [b,,w] of net.links[a])if(a<b){
   const A=net.nodes[a],B=net.nodes[b],r=best?best.d:Infinity
   if(max(A[0],B[0])<p[0]-r||min(A[0],B[0])>p[0]+r||max(A[1],B[1])<p[1]-r||min(A[1],B[1])>p[1]+r)continue
   const q=onto(p,A,B),d=near(q.at,p)
   if(d<r)best={d,a,b,w,at:q.at}
  }
  return best
 }
 // The shortest way along the roads. Each point keeps the half width of the road that leads to it.
 function route(net,from,to){
  const A=nearestRoad(net,from),B=nearestRoad(net,to)
  if(!A||!B)return null
  if(A.a===B.a&&A.b===B.b)return near(A.at,B.at)>.1?measure([[...A.at,A.w],[...B.at,B.w]]):null
  const far=new Float64Array(net.nodes.length).fill(Infinity),back=new Map(),open=new Set()
  for(const n of [A.a,A.b]){far[n]=near(A.at,net.nodes[n]);back.set(n,[-1,A.w]);open.add(n)}
  while(open.size){
   let n=-1
   for(const k of open)if(n<0||far[k]<far[n])n=k
   open.delete(n)
   for(const [m,d,w] of net.links[n])if(far[n]+d<far[m]){far[m]=far[n]+d;back.set(m,[n,w]);open.add(m)}
  }
  const end=[B.a,B.b].sort((i,j)=>far[i]+near(net.nodes[i],B.at)-far[j]-near(net.nodes[j],B.at))[0]
  if(!isFinite(far[end]))return null
  const line=[[...B.at,B.w]]
  for(let n=end;n>=0;){const [m,w]=back.get(n);line.unshift([...net.nodes[n],w]);n=m}
  line.unshift([...A.at,A.w])
  return measure(line.filter((p,i)=>!i||near(p,line[i-1])>.05))
 }
 // s: how far each point is from the beginning.
 function measure(line){
  const s=[0]
  for(let i=1;i<line.length;i++)s.push(s[i-1]+near(line[i-1],line[i]))
  return {line,s,length:s.at(-1)}
 }
 function along(way,s){
  s=clamp(s,0,way.length)
  let i=1
  while(i<way.s.length-1&&way.s[i]<s)i++
  const a=way.line[i-1],b=way.line[i]??a,t=(s-way.s[i-1])/((way.s[i]??0)-way.s[i-1]||1)
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(a[2]??0)+((b[2]??0)-(a[2]??0))*t]
 }
 // People keep to the left edge, face to the cars. At a corner the look over a metre and a half makes the turn round.
 function lane(way,s,dir=1){
  const p=along(way,s),a=along(way,s-1.5),b=along(way,s+1.5)
  const n=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/n*dir,w=(b[1]-a[1])/n*dir,off=max(.35,p[2]-.5)
  return [p[0]-w*off,p[1]+u*off,atan2(u,w)]
 }

 // The path from the road to a door is laid of triangles. The way over it goes through their middles.
 // walls: the outline of the house. The way ends at the wall, where the roof hangs over.
 function doorway(net,triangles,walls){
  const n=floor(triangles.length/3),at=new Map(),key=p=>Math.round(p[0]*20)+','+Math.round(p[1]*20)
  if(!n)return null
  const mid=[]
  for(let i=0;i<n;i++){
   const t=triangles.slice(3*i,3*i+3)
   mid.push([(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3])
   for(const p of t){const k=key(p);if(!at.has(k))at.set(k,[]);at.get(k).push(i)}
  }
  let from=0,road=null
  // Every third middle is enough to find the end at the road.
  for(let i=0;i<n;i+=n>30?3:1){const q=nearestRoad(net,mid[i]);if(q&&(!road||q.d<road.d)){road=q;from=i}}
  if(!road||road.d>9)return null
  const back=new Int32Array(n).fill(-2),far=new Float64Array(n).fill(Infinity),open=new Set([from])
  back[from]=-1;far[from]=0
  while(open.size){
   let i=-1
   for(const k of open)if(i<0||far[k]<far[i])i=k
   open.delete(i)
   for(const p of triangles.slice(3*i,3*i+3))for(const j of at.get(key(p))){
    const d=far[i]+near(mid[i],mid[j])
    if(d<far[j]-1e-9){far[j]=d;back[j]=i;open.add(j)}
   }
  }
  let end=from
  const wall=p=>walls.reduce((best,b,i)=>{const q=onto(p,walls.at(i-1),b).at,d=near(q,p);return d<best.d?{d,at:q}:best},{d:Infinity})
  if(walls){for(let i=0;i<n;i++)if(isFinite(far[i])&&wall(mid[i]).d<wall(mid[end]).d-.05)end=i}
  else for(let i=0;i<n;i++)if(isFinite(far[i])&&far[i]>far[end])end=i
  const line=[]
  for(let i=end;i>=0;i=back[i])line.unshift(mid[i])
  // Middles of triangles go in a zigzag: smooth them.
  for(let k=0;k<3;k++)for(let i=1;i<line.length-1;i++)line[i]=[0,1].map(j=>(line[i-1][j]+2*line[i][j]+line[i+1][j])/4)
  if(walls){
   const p=line.at(-1),w=wall(p)
   // No path to this house, only past it.
   if(w.d>4)return null
   const cx=walls.reduce((s,q)=>s+q[0],0)/walls.length,cz=walls.reduce((s,q)=>s+q[1],0)/walls.length
   const at=walls.findIndex((b,i)=>near(onto(w.at,walls.at(i-1),b).at,w.at)<.01),a=walls.at(at-1),b=walls[at],m=near(a,b)||1
   let u=(b[1]-a[1])/m,v=(a[0]-b[0])/m
   if((w.at[0]-cx)*u+(w.at[1]-cz)*v<0){u=-u;v=-v}
   while(line.length>1&&near(line.at(-1),w.at)<.6)line.pop()
   line.push([w.at[0]+u*.45,w.at[1]+v*.45])
  }
  const way=measure([road.at,...line])
  return way.length>2.5&&way.length<45?{road:road.at,way}:null
 }

 // Does the way go through a fence or a shut gate?
 function fenced(way,fences){
  const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
  return fences.some(f=>f.some((b,i)=>{
   const a=f[i-1]
   return a&&way.line.some((q,j)=>{const p=way.line[j-1];return p&&side(a,b,p)*side(a,b,q)<0&&side(p,q,a)*side(p,q,b)<0})
  }))
 }
 function create({roads,paths=[],people=cast,fences=[]}){
  const net=network(roads),all=[],ways=new Map()
  for(const who of people)if(who.stops)ways.set(who,who.stops.map((q,i)=>route(net,q,who.stops[(i+1)%who.stops.length])))
  // Only the doors of the streets where somebody walks.
  const lines=[...ways.values()].flat().filter(Boolean).map(l=>l.line)
  const beside=p=>lines.some(l=>l.some((b,i)=>i&&near(onto(p,l[i-1],b).at,p)<12))
  const doors=paths.filter(({path:t})=>t.length&&(beside(t[0])||beside(t.at(-1)))).map(o=>doorway(net,o.path,o.walls)).filter(Boolean)
  for(const d of doors)d.shut=fenced(d.way,fences)
  for(const who of people){
   const p={...who,x:0,z:0,a:0,phase:0,run:0,go:0,speed:0,state:'walk',inside:false,open:0,greet:0,wait:0,aside:0,seed:all.length*1.7,clock:all.length*3.1}
   if(!who.follow){
    p.legs=ways.get(who)
    if(p.legs.some(l=>!l))continue
    // Doors along the way, by the place where one turns off to them.
    for(const leg of p.legs)leg.doors=doors.map(d=>{
     let best=null
     for(let i=1;i<leg.line.length;i++){const q=onto(d.road,leg.line[i-1],leg.line[i]),r=near(q.at,d.road);if(!best||r<best.r)best={r,s:leg.s[i-1]+q.t*(leg.s[i]-leg.s[i-1])}}
     return best&&best.r<1&&{s:best.s,way:d.way,road:d.road,shut:d.shut}
    }).filter(Boolean)
    p.leg=0;p.s=p.legs[0].length*(who.start||0);[p.x,p.z,p.a]=lane(p.legs[0],p.s)
   }
   all.push(p)
  }
  const byId=new Map(all.map(p=>[p.id,p]))
  for(const p of all)if(p.follow){p.lead=byId.get(p.follow);if(p.lead){p.x=p.lead.x-sin(p.lead.a)*p.gap;p.z=p.lead.z-cos(p.lead.a)*p.gap;p.a=p.lead.a}}
  return {all:all.filter(p=>!p.follow||p.lead),doors,net}
 }

 // The nearest door. One where somebody already waits is as good as a door forty metres further.
 function freeDoor(world,p,leg){
  let best=null,least=Infinity
  for(const d of leg.doors){
   const cost=abs(d.s-p.s)+(d.shut?90:0)+40*world.all.filter(q=>q!==p&&q.turnOff?.way===d.way).length
   if(cost<least){least=cost;best=d}
  }
  return best
 }
 // How much snow is still to be dug between a door and the road, and where the easiest way goes. The way is not given:
 // whoever digs chooses it. goal and wall are asked once for each half metre, snowy each time.
 function digging({door,goal,wall,reach=22,cell=.5}){
  const n=2*Math.ceil(reach/cell)+1,m=n>>1,G=new Uint8Array(n*n),W=new Uint8Array(n*n),at=k=>[door[0]+(k%n-m)*cell,door[1]+(floor(k/n)-m)*cell]
  for(let k=0;k<n*n;k++){const p=at(k);G[k]=+goal(...p);W[k]=+wall(...p)}
  const first=m*n+m
  for(const d of [0,1,-1,n,-n])W[first+d]=0
  return snowy=>{
   const far=new Float64Array(n*n).fill(Infinity),back=new Int32Array(n*n).fill(-1),snow=new Int8Array(n*n).fill(-1)
   // Costs are few, so a row of buckets is quicker than a heap: clear 1, snow 50 for each step, 1.4 times more aslant.
   const row=[[first]];far[first]=0
   for(let c=0;c<row.length;c++)for(const k of row[c]||[]){
    if(far[k]!==c)continue
    if(G[k]){
     const line=[];let left=0
     for(let q=k;q>=0;q=back[q]){line.push(at(q));if(snow[q]===1)left+=cell}
     return {left,line}
    }
    const i=k%n,j=floor(k/n)
    for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){
     if(!u&&!v||i+u<0||j+v<0||i+u>=n||j+v>=n)continue
     const q=k+v*n+u
     if(W[q]||u&&v&&(W[k+u]||W[k+v*n]))continue
     if(snow[q]<0)snow[q]=+snowy(...at(q))
     const d=c+(snow[q]?50:1)*(u&&v?1.4:1)|0
     if(d<far[q]){far[q]=d;back[q]=k;(row[d]??=[]).push(q)}
    }
   }
   return null
  }
 }
 // The door where somebody is snowed in: far enough from the road to be worth the work.
 function farDoor(p){
  if(p.trap)return p.legs[0].doors.reduce((a,b)=>!a||near(b.way.line.at(-1),p.trap)<near(a.way.line.at(-1),p.trap)?b:a,null)
  const open=p.legs[0].doors.filter(d=>!d.shut);return (open.length?open:p.legs[0].doors).reduce((a,b)=>!a||abs(b.way.length-13)<abs(a.way.length-13)?b:a,null)}
 function stand(p,door){
  p.turnOff=door;p.leg=0;p.s=door.s;p.path=measure(door.way.line);p.u=p.path.length;p.state='door';p.wait=3
  const [x,z]=along(p.path,p.u),[u,w]=along(p.path,p.u-.5);p.x=x;p.z=z;p.a=atan2(u-x,w-z)
 }
 // One step of time. env: wet (it rains), storm (even an umbrella does not help), night, you: [x,z] when the visitor is on foot,
 // car: [x,z] of a car that somebody drives.
 function step(world,dt,env={}){
  for(const p of world.all){
   p.clock+=dt
   const x=p.x,z=p.z,hide=env.night||env.storm||env.wet&&!p.umbrella||env.stuck===p.id
   const you=env.you?near(env.you,[p.x,p.z]):Infinity
   let speed=0,aim=null
   if(p.lead){
    const l=p.lead,rest=l.state==='door'||l.inside
    // Side by side with the first one under the roof, a little behind on the way.
    const s=sin(l.a),c=cos(l.a),k=p.side+(p.look==='dog'&&!rest?.45*sin(p.clock*.7):0)
    const to=rest?[l.x+c*(p.look==='dog'?-.62:.72),l.z-s*(p.look==='dog'?-.62:.72)]:[l.x-s*p.gap+c*k,l.z-c*p.gap-s*k]
    const d=near(to,[p.x,p.z]),most=l.run>.4?3.6:2.4
    p.run=l.run;p.state=l.state;p.inside=l.inside&&d<1
    if(d>(p.speed>.1?.08:.4)&&you>.75){
     speed=min(most,max(.5,l.speed+(d-.1)*1.6),d/max(dt,.001));aim=atan2(to[0]-p.x,to[1]-p.z)
     p.x+=sin(aim)*speed*dt;p.z+=cos(aim)*speed*dt
     // Far behind after a jump of time: be there at once.
     if(d>25){[p.x,p.z]=to}
    }else if(!l.speed)aim=l.a
   }else{
    const leg=p.legs[p.leg]
    p.run+=((hide&&p.state==='walk'||p.state==='to')-p.run)*min(1,dt*3)
    const pace=p.pace*(1+p.run*(p.look==='granny'||p.look==='grandpa'?.55:1.25))
    // In a narrow path between the drifts one squeezes by.
    const stopped=you<1.5&&!p.inside&&p.state!=='to'&&!(p.helped&&p.state==='back')
    if(p.state==='walk'){
     if(hide&&!p.turnOff)p.turnOff=env.stuck===p.id&&farDoor(p)||freeDoor(world,p,leg)
     if(!hide)p.turnOff=null
     const goal=p.turnOff?p.turnOff.s:leg.length,dir=goal<p.s?-1:1
     if(p.wait>0&&!p.turnOff)p.wait-=dt
     else if(!stopped){
      speed=pace
      const left=abs(goal-p.s)
      if(left<=speed*dt+.01){
       p.s=goal
       if(p.turnOff){
        const way=p.turnOff.way
        p.path=measure([[p.x,p.z],...way.line.slice(1)]);p.u=0;p.state='to'
        // There is somebody under this roof already: stand beside.
        const more=world.all.filter(q=>q!==p&&q.turnOff?.way===way&&q.path).length,l=p.path.line,e=l.at(-1),b=l.at(-2),n=near(e,b)||1
        if(more)p.path=measure([...l.slice(0,-1),[e[0]+(e[1]-b[1])/n*1.5*more,e[1]-(e[0]-b[0])/n*1.5*more]])
       }else{p.leg=(p.leg+1)%p.legs.length;p.s=0;p.wait=p.stops[p.leg][2]}
      }else p.s+=dir*speed*dt
     }
     if(p.state==='walk'){
      const [u,w,a]=lane(p.legs[p.leg],p.s,dir)
      // A car comes: one step more from the road.
      const danger=env.car&&near(env.car,[p.x,p.z])<13?1:0
      p.aside+=(danger-p.aside)*min(1,dt*3)
      const tx=u-cos(a)*p.aside*.8,tz=w+sin(a)*p.aside*.8,d=near([tx,tz],[p.x,p.z]),reach=(speed*1.7+.9)*dt
      // To the other edge, when the way turns back, one walks across, never jumps.
      const k=d>reach?reach/d:1
      p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k
      if(d>.004)aim=k<1?atan2(tx-x,tz-z):a
      if(d>30){p.x=tx;p.z=tz}
     }
    }else{
     if(p.state==='to'){speed=pace;p.u+=speed*dt;if(p.u>=p.path.length){p.u=p.path.length;p.state='door';p.wait=2+2.5*(p.seed%1.3)}}
     else if(p.state==='door'){
      p.inside=!!env.night
      if(hide)p.wait=2+2.5*(p.seed%1.3)
      else if((p.wait-=dt)<0)p.state='back'
     }else if(p.state==='back'){
      if(hide)p.state='to'
      else if(!stopped){speed=p.pace;p.u-=speed*dt;if(p.u<=0){p.u=0;p.state='walk';p.turnOff=null}}
     }
     const q=along(p.path,p.u),b=along(p.path,p.u+.5),a=along(p.path,p.u-.5),out=p.state==='back'||p.state==='door'
     p.x=q[0];p.z=q[1];aim=out?atan2(a[0]-b[0],a[1]-b[1]):atan2(b[0]-a[0],b[1]-a[1])
    }
    const open=p.umbrella&&env.wet&&p.state==='walk'?1:0
    p.open+=(open-p.open)*min(1,dt*4)
   }
   // Somebody is close: turn to them, a hand goes up once.
   const meet=you<4.5&&!p.inside&&p.state!=='to'
   if(meet&&you<2.2&&!speed)aim=atan2(env.you[0]-p.x,env.you[1]-p.z)
   p.greet=meet?min(9,p.greet+dt):0
   p.see=meet?clamp(atan2(sin(atan2(env.you[0]-p.x,env.you[1]-p.z)-p.a),cos(atan2(env.you[0]-p.x,env.you[1]-p.z)-p.a)),-1.1,1.1):0
   p.head=(p.head||0)+(p.see-(p.head||0))*min(1,dt*5)
   if(aim!==null)p.a=turnTo(p.a,aim,min(1,dt*7))
   const moved=near([x,z],[p.x,p.z])
   p.speed=dt?min(5,moved/dt):0
   p.go+=(clamp(p.speed/.5)-p.go)*min(1,dt*8)
   p.phase=(p.phase+moved/strideOf(p))%1
  }
 }
 // How far one goes in two steps.
 const strideOf=p=>p.look==='dog'?.62+.5*p.run:p.size*(p.look==='granny'||p.look==='grandpa'?.95:1.3)*(1+.75*p.run)

 // The body. In its own space x is the left hand, y up, z ahead. Light is baked into the colours, as the map does with its small things.
 function sculptor(out,p,ground,light,fine){
  const ca=cos(p.a),sa=sin(p.a),k=p.size
  const place=v=>[p.x+k*(v[2]*sa+v[0]*ca),ground+k*v[1],p.z+k*(v[2]*ca-v[0]*sa)]
  const lit=(n,c)=>{
   const x=n[2]*sa+n[0]*ca,z=n[2]*ca-n[0]*sa,l=.7+.13*n[1]+.3*max(0,x*light[0]+n[1]*light[1]+z*light[2])
   return [c[0]*l,c[1]*l,c[2]*l]
  }
  // Rings of points with their normals become a skin.
  function skin(rows){
   for(let i=1;i<rows.length;i++)for(let j=0,n=rows[i].length;j<n;j++){
    const m=(j+1)%n,A=rows[i-1][j],B=rows[i-1][m],C=rows[i][m],D=rows[i][j]
    for(const q of [A,B,C,A,C,D])out.push(q[0],q[1],q[2],q[3],q[4],q[5],1)
   }
  }
  // A body of rings around an axis that goes up: [y, half width, half depth, z, colour].
  function turned(rings,sides,x=0,color){
   const n=fine?sides:max(5,sides>>1)
   skin(rings.map((r,i)=>{
    const a=rings[max(0,i-1)],b=rings[min(rings.length-1,i+1)],slope=(a[1]-b[1])/((b[0]-a[0])||1)
    return Array.from({length:n},(_,j)=>{
     const t=j/n*TAU,u=cos(t),w=sin(t),m=hypot(u,slope,w)
     return [...place([x+r[1]*u,r[0],(r[3]||0)+r[2]*w]),...lit([u/m,slope/m,w/m],r[4]||color),1]
    })
   }))
  }
  function ball(c,rx,ry,rz,color,sides=10){
   const rows=fine?6:3
   skin(Array.from({length:rows+1},(_,i)=>{
    const h=-PI/2+PI*i/rows,n=fine?sides:5
    return Array.from({length:n},(_,j)=>{
     const t=j/n*TAU,u=[cos(h)*cos(t),sin(h),cos(h)*sin(t)]
     return [...place([c[0]+rx*u[0],c[1]+ry*u[1],c[2]+rz*u[2]]),...lit(u,color),1]
    })
   }))
  }
  // A limb between two points, thinner to its end.
  function limb(a,b,r,s,color){
   const d=[0,1,2].map(i=>b[i]-a[i]),m=hypot(...d)||1,y=d.map(v=>v/m),h=abs(y[0])<.8?[1,0,0]:[0,0,1]
   let u=[y[1]*h[2]-y[2]*h[1],y[2]*h[0]-y[0]*h[2],y[0]*h[1]-y[1]*h[0]];const l=hypot(...u);u=u.map(v=>v/l)
   const w=[y[1]*u[2]-y[2]*u[1],y[2]*u[0]-y[0]*u[2],y[0]*u[1]-y[1]*u[0]],n=fine?8:4
   skin([[a,r],[b,s]].map(([c,q])=>Array.from({length:n},(_,j)=>{
    const t=-j/n*TAU,e=[0,1,2].map(i=>u[i]*cos(t)+w[i]*sin(t))
    return [...place(c.map((v,i)=>v+e[i]*q)),...lit(e,color),1]
   })))
  }
  return {turned,ball,limb}
 }
 // The joint between two points, bent to one side.
 function joint(a,b,l1,l2,side){
  const d=[0,1,2].map(i=>b[i]-a[i]),m=min(hypot(...d),l1+l2-.001)||.001,u=d.map(v=>v/m)
  const t=(l1*l1-l2*l2+m*m)/(2*m),h=sqrt(max(0,l1*l1-t*t)),k=side.reduce((s,v,i)=>s+v*u[i],0)
  const w=side.map((v,i)=>v-k*u[i]),n=hypot(...w)||1
  return a.map((v,i)=>v+u[i]*t+w[i]/n*h)
 }
 const looks={
  granny:{skin:[.83,.63,.5],coat:[.36,.2,.27],legs:[.3,.27,.27],shoes:[.17,.13,.12],skirt:[.21,.23,.36],scarf:[.86,.26,.24],bend:.1,bag:[.45,.3,.17]},
  grandpa:{skin:[.8,.6,.47],coat:[.3,.31,.26],legs:[.22,.21,.22],shoes:[.13,.11,.1],hair:[.83,.82,.79],cap:[.25,.22,.19],moustache:[.83,.82,.79],bend:.1,cane:true},
  man:{skin:[.8,.57,.43],coat:[.2,.33,.45],legs:[.26,.25,.25],shoes:[.16,.13,.1],hair:[.24,.17,.12],moustache:[.24,.17,.12],bend:.03,buckets:true},
  lad:{skin:[.86,.65,.51],coat:[.17,.42,.33],legs:[.19,.24,.36],shoes:[.85,.85,.83],hair:[.36,.24,.14],bend:.02},
  woman:{skin:[.89,.69,.56],coat:[.89,.66,.2],legs:[.2,.21,.29],shoes:[.4,.2,.15],hair:[.42,.23,.12],long:true,flare:true,bend:.02},
  girl:{skin:[.91,.71,.58],coat:[.81,.32,.45],legs:[.24,.27,.4],shoes:[.92,.9,.87],hair:[.62,.42,.2],braids:true,skirt:[.29,.32,.52],short:true,pack:[.3,.62,.68],bend:.02},
  boy:{skin:[.9,.69,.55],coat:[.24,.47,.73],legs:[.3,.29,.27],shoes:[.76,.25,.2],hair:[.3,.2,.12],cap:[.85,.32,.2],pack:[.92,.62,.17],bend:.02}
 }
 // One foot in its step: on the ground it goes back evenly, then it flies ahead.
 function foot(t,reach,run){
  const stay=.6-.2*run
  if(t<stay)return [reach*(1-2*t/stay),0]
  const u=(t-stay)/(1-stay)
  return [reach*(2*smooth(u)-1),sin(PI*u)*(.07+.15*run)]
 }
 function person(out,p,ground,light,fine){
  const L=looks[p.look],S=sculptor(out,p,ground,light,fine),g=p.go,run=p.run*g,old=p.look==='granny'||p.look==='grandpa'
  const stay=.6-.2*run,reach=strideOf(p)/p.size*stay/2*g,beat=cos(p.phase*2*TAU)
  const lean=L.bend+.16*run,up=.02*g*beat+.012*sin(p.clock*1.7)*(1-g),hip=.84-.02*g-.03*run+up
  const spine=y=>[0,hip+(y-.84)*cos(lean),(y-.84)*sin(lean)]
  // Legs.
  for(const k of [-1,1]){
   const [z,h]=foot((p.phase+(k>0?.5:0))%1,reach,run),a=[k*.085,hip,0],b=[k*.085,.085+h*g,z-.02],m=joint(a,b,.41,.41,[0,0,1])
   // Under a skirt only what is seen below its hem.
   const hem=L.skirt?(L.short?.5:.3)+.07:L.flare?.69:9,cut=(q,r)=>q[1]<=hem?q:q.map((v,i)=>v+(r[i]-v)*(q[1]-hem)/(q[1]-r[1]))
   if(m[1]<hem){S.limb(cut(a,m),m,L.flare?.066:.083,.06,L.legs);if(fine)S.ball(m,.06,.06,.06,L.legs,8)}
   S.limb(m[1]<hem?m:cut(m,b),b,m[1]<hem?.058:.05,.043,L.short?L.skin:L.legs)
   S.ball([k*.09,.05+h*g,z+.045],.05,.052,.125,L.shoes,8)
  }
  // The coat: from the hips to the neck. A skirt moves with the knees.
  const at=(y,w,d,c)=>{const q=spine(y);return [q[1],w,d,q[2],c]},sway=.05*g*sin(p.phase*TAU)
  if(L.skirt){
   const y=L.short?.5:.3,w=L.short?.2:.21
   S.turned([[y,w+.02,.15+reach*.55,sway*.6,L.skirt],[y+.2,w-.01,.15+reach*.3,sway*.3,L.skirt],at(.98,.15,.115,L.skirt)],14)
  }
  const low=L.flare?.6:.74
  S.turned([at(low,.001,.001,L.coat),at(low,L.flare?.2:.168,(L.flare?.17:.135)+reach*(L.flare?.3:.1),L.coat),at(.98,L.flare?.14:.156,.118,L.coat),at(1.2,.176,.125,L.coat),at(1.3,.178,.112,L.coat),at(1.36,.15,.095,L.coat),at(1.405,.09,.075,L.coat),at(1.44,.052,.055,L.coat)],14)
  const neck=spine(1.42),top=spine(1.585),nod=p.head||0,ch=cos(nod),sh=sin(nod)
  S.limb(neck,[top[0],top[1]-.06,top[2]],.05,.047,L.skin)
  // Things of the head turn with it.
  const H=(x,y,z)=>[top[0]+x*ch+z*sh,top[1]+y,top[2]+z*ch-x*sh]
  S.ball(H(0,0,.01),.093,.122,.105,L.skin,12)
  if(fine){
   S.ball(H(0,-.012,.116),.017,.022,.022,L.skin.map(v=>v*.93),6)
   for(const k of [-1,1]){S.ball(H(k*.036,.018,.1),.012,.014,.01,[.1,.08,.08],6);S.ball(H(k*.037,.043,.1),.021,.006,.01,L.hair&&!old?L.hair:[.5,.46,.43],6)}
   S.ball(H(0,-.056,.099),.026,.007,.01,[.65,.32,.29],6)
   if(L.moustache)S.ball(H(0,-.038,.108),.044,.013,.017,L.moustache,8)
  }
  if(L.scarf){
   S.ball(H(0,.022,-.018),.112,.13,.113,L.scarf,12);S.ball(H(0,-.075,-.035),.105,.11,.088,L.scarf,10);S.ball(H(0,-.15,-.03),.1,.075,.085,L.scarf,10)
   // Grey hair over the forehead, a knot under the chin.
   if(fine){S.ball(H(0,.082,.075),.066,.026,.03,[.74,.73,.71],8);S.ball(H(0,-.15,.06),.024,.024,.022,L.scarf.map(v=>v*.86),6)}
  }else{
   S.ball(H(0,.035,-.024),.103,.112,.104,L.hair,12)
   if(L.long){S.ball(H(0,-.07,-.075),.095,.16,.05,L.hair,10)}
   if(L.braids)for(const k of [-1,1]){S.limb(H(k*.09,-.02,-.02),H(k*.125,-.24,-.01),.028,.017,L.hair);S.ball(H(k*.125,-.25,-.01),.023,.023,.023,[.95,.93,.9],6)}
   if(L.cap){S.ball(H(0,.075,-.012),.115,.066,.122,L.cap,12);S.ball(H(0,.062,.1),.075,.014,.075,L.cap.map(v=>v*.85),10)}
  }
  if(L.pack){const c=spine(1.17);S.ball([0,c[1],c[2]-.17],.15,.2,.1,L.pack,10);if(fine)S.ball([0,c[1]-.06,c[2]-.25],.1,.085,.045,L.pack.map(v=>v*.8),8)}
  // Arms swing against the legs. A greeting lifts the right hand.
  const wave=p.greet>0&&p.greet<2.4&&!p.lead&&p.open<.2?smooth(p.greet*3)*smooth((2.4-p.greet)*3):0
  for(const k of [-1,1]){
   const s=spine(1.335),a=[k*.17,s[1]-.015,s[2]],swing=reach*.75*sin((p.phase+(k>0?.0:.5))*TAU+.9)
   let b=[k*(.25+.02*run),a[1]-.5+.17*run,a[2]+swing+.05+.11*run]
   if(L.buckets)b=[k*.27,a[1]-.53,a[2]+swing*.18+.02]
   if(L.cane&&k<0)b=[-.29,a[1]-.42,a[2]+.2+swing*.35]
   if(L.bag&&k>0)b=[.25,a[1]-.49,a[2]+swing*.3+.04]
   if(k<0&&p.open>.02){const q=[-.15,a[1]-.17,a[2]+.27];b=b.map((v,i)=>v+(q[i]-v)*smooth(p.open))}
   if(k<0&&wave&&!L.buckets&&!L.cane){const q=[-.36+.07*sin(p.greet*11),a[1]+.36,a[2]+.12];b=b.map((v,i)=>v+(q[i]-v)*wave)}
   const e=joint(a,b,.285,.27,wave&&k<0?[-1,-.4,0]:[k*.35,-.1,-1])
   S.ball(a,.059,.056,.06,L.coat,8);S.limb(a,e,.058,.05,L.coat);if(fine)S.ball(e,.05,.05,.05,L.coat,8)
   S.limb(e,b,.049,.039,L.coat);S.ball(b,.036,.047,.04,L.skin,8)
   if(L.buckets){
    const x=b[0]+k*.03,y=b[1]-.27,zinc=[.62,.66,.68]
    S.turned([[y-.13,.001,.001,b[2]],[y-.13,.1,.1,b[2]],[y+.12,.135,.135,b[2]],[y+.1,.12,.12,b[2],[.24,.38,.45]],[y+.1,.001,.001,b[2],[.3,.46,.54]]],12,x,zinc)
    if(fine)for(const d of [-1,1])S.limb([x,y+.12,b[2]+d*.13],b,.006,.006,[.35,.36,.37])
   }
   if(L.cane&&k<0)S.limb(b,[b[0]-.02,.01+.5*foot((p.phase+.5)%1,1,0)[1]*g,b[2]+.1],.015,.012,[.36,.22,.12])
   if(L.bag&&k>0){S.ball([b[0]+.02,b[1]-.2,b[2]],.06,.13,.14,L.bag,10);if(fine)S.limb(b,[b[0]+.02,b[1]-.1,b[2]],.012,.012,L.bag)}
   if(k<0&&p.open>.02){
    const o=smooth(p.open),h=[b[0]+.06,b[1]+.62,b[2]-.1],r=.1+.46*o,c=[.16,.3,.52]
    S.limb([b[0],b[1]-.08,b[2]],h,.009,.009,[.3,.3,.32])
    const low=h[1]+.12-.24*o-.45*(1-o),rim=[]
    S.turned([[low,r,r,h[2],c],[low+(h[1]+.12-low)*.55,r*.78,r*.78,h[2],[.2,.37,.62]],[h[1]+.1,r*.36,r*.36,h[2],c],[h[1]+.13,.004,.004,h[2],c]],12,h[0])
    // The same from below.
    S.turned([[h[1]+.12,.004,.004,h[2]],[low+(h[1]+.1-low)*.52,r*.77,r*.77,h[2]],[low,r*.995,r*.995,h[2]]],12,h[0],[.11,.2,.35])
   }
  }
 }
 function dog(out,p,ground,light,fine){
  const S=sculptor(out,p,ground,light,fine),g=p.go,run=p.run*g,fur=[.72,.5,.28],pale=[.9,.84,.74],dark=[.2,.15,.12]
  const up=.012*g*cos(p.phase*2*TAU)+.05*run*sin(p.phase*TAU),y=.36+up,reach=(.11+.07*run)*g
  for(const [k,z,t] of [[-1,.17,0],[1,.17,.5],[-1,-.19,.5],[1,-.19,0]]){
   const [d,h]=foot((p.phase+t+run*(z<0?.35:0))%1,reach,run*.5),a=[k*.065,y-.04,z],b=[k*.065,.03+h*g*.7,z+d],m=joint(a,b,.16,.16,[0,0,z>0?-1:1])
   S.limb(a,m,.042,.028,fur);S.limb(m,b,.026,.02,pale);S.ball([b[0],b[1]-.005,b[2]+.018],.025,.022,.036,pale,6)
  }
  S.ball([0,y,-.02],.098,.105,.27,fur,10);S.ball([0,y-.01,.15],.095,.115,.12,pale,10);S.ball([.03,y+.045,-.1],.08,.07,.11,dark,8)
  const n=p.head||0,q=[.1*sin(n),y+.2,.31]
  S.limb([0,y+.03,.2],q,.07,.055,fur);S.ball(q,.07,.068,.082,fur,10);S.ball([q[0]+.09*sin(n),q[1]-.02,q[2]+.085*cos(n)],.034,.032,.065,pale,8)
  S.ball([q[0]+.15*sin(n),q[1]-.008,q[2]+.146*cos(n)],.014,.013,.012,[.06,.05,.05],6)
  for(const k of [-1,1]){
   S.ball([q[0]+k*.055,q[1]+.045,q[2]-.015],.018,.055,.034,dark,6)
   if(fine)S.ball([q[0]+k*.034+.055*sin(n),q[1]+.022,q[2]+.066],.01,.011,.008,[.06,.05,.05],6)
  }
  const wag=.09*sin(p.clock*(p.greet?17:9))
  S.limb([0,y+.04,-.27],[wag,y+.21,-.37],.028,.02,fur);S.limb([wag,y+.21,-.37],[wag*1.6,y+.3,-.31],.02,.012,pale)
 }
 const body=(out,p,ground,light,fine)=>(p.look==='dog'?dog:person)(out,p,ground,light,fine)
 function words(p,env,task){
  const list=p.say[p.thanks?'thanks':task?.id===p.id?task.on?'dig':'stuck':p.state==='door'?'door':env.wet?'rain':env.snow?'snow':'day']
  return list[(p.said||0)%list.length]
 }

 // The part that lives on the map. See rideAPI in map.js for the drawing calls.
 function mount(api){
  let task=null,world=null,last=0,mesh=null,shown=[],speaker=null,until=0,stamp=0
  const box=document.createElement('div'),style=document.createElement('style')
  box.id='villagerSays';box.hidden=true;box.append(document.createElement('b'),document.createElement('span'))
  style.textContent=`#villagerSays{position:fixed;left:0;top:0;z-index:4;max-width:min(240px,64vw);padding:9px 13px 10px;border-radius:16px;background:#fffdf4f2;color:#1c2b2b;font:500 16px/1.3 system-ui;box-shadow:0 3px 14px #10263255;pointer-events:none;will-change:transform}
   #villagerSays[hidden]{display:none}
   #villagerSays b{display:block;font-size:12px;font-weight:700;color:#4d6b64;margin-bottom:1px}
   #villagerSays:after{content:'';position:absolute;left:50%;bottom:-6px;width:13px;height:13px;margin-left:-7px;background:inherit;transform:rotate(45deg);border-radius:2px}`
  const ask=document.createElement('div'),mark=document.createElement('button')
  ask.id='villagerAsk';ask.hidden=true;ask.setAttribute('role','status');ask.append(document.createElement('p'),document.createElement('div'))
  const [text,row]=ask.children
  for(const [label,does] of [['Допоможу',()=>accept()],['Не зараз',()=>{if(task){task.later=true}}]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=does;row.append(b)}
  mark.id='villagerMark';mark.type='button';mark.hidden=true;mark.textContent='!';mark.setAttribute('aria-label','Пані Стефа просить допомоги')
  mark.onclick=()=>{if(!task)return;task.later=false;if(!task.foot)api.goThere(...task.near)}
  style.textContent+=`
   #villagerAsk{position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top));transform:translateX(-50%);z-index:12;box-sizing:border-box;width:min(330px,calc(100vw - 150px));padding:11px 14px;border-radius:18px;background:#102935f2;color:#fff;font:500 15px/1.35 system-ui;box-shadow:0 3px 14px #10263255;text-align:center}
   #villagerAsk p{margin:0}#villagerAsk div{display:flex;gap:6px;margin-top:9px}#villagerAsk[data-on] div{display:none}#villagerAsk[data-on]{width:auto;white-space:nowrap;pointer-events:none;font-weight:650}
   #villagerAsk button{flex:1;min-height:44px;padding:0 8px;border:0;border-radius:22px;background:#ffffff1f;color:#fff;font:600 15px system-ui;cursor:pointer}#villagerAsk button:first-child{background:#9df1dc;color:#102935}
   #villagerMark{position:fixed;left:0;top:0;z-index:3;width:44px;height:44px;border:3px solid #fff;border-radius:50%;background:#e8503a;color:#fff;font:800 25px/1 system-ui;box-shadow:0 3px 12px #10263280;cursor:pointer;will-change:transform}
   #villagerAsk[hidden],#villagerMark[hidden]{display:none}`
  document.head.append(style);document.body.append(box,ask,mark)
  function accept(){if(!task||task.on)return;task.on=true;task.look=0;api.takeShovel()}
  // Somebody is snowed in and asks for a path. The snow is the real one of the map, and any way to the road is good.
  function snowbound(now,env){
   const p=world.all.find(q=>q.say.stuck),S=api.snow?.()
   if(!p)return
   if(p.thanks&&now>p.thanks)p.thanks=0
   if(!S||S.base<.05){p.helped=false;task=null}
   env.stuck=S&&S.base>=.3&&!p.helped?p.id:''
   if(!env.stuck){if(!S||!task?.on)task=null;return}
   const door=farDoor(p),[ex,,ez]=env.eye
   if(!door)return
   if(p.state!=='door'||p.turnOff?.way!==door.way){
    // Nobody saw how it happened.
    const seen=(x,z,far)=>hypot(x-ex,z-ez)<far&&(env.you||api.project(x,api.ground(x,z)+1,z))
    if(!world.fresh&&(seen(p.x,p.z,40)||seen(...door.road,24)))return
    stand(p,door)
   }
   const end=door.way.line.at(-1),road=door.road
   if(!task){
    const a=door.way.line[0],b=door.way.line[1],out=along(door.way,0)
    task={id:p.id,on:false,later:false,piled:false,left:0,look:0,near:[...out,atan2(b[0]-a[0],b[1]-a[1])]}
   }
   task.foot=!!env.you
   if(!task.piled&&api.reach(...road)&&api.reach(...end)){
    task.piled=true
    // The wind has laid a drift over the path, but not into the porch.
    for(let s=2.2;s<door.way.length-1.7;s+=1.1){const [x,z]=along(door.way,s);api.pile(x,z,2.1,.85+.22*sin(s*1.9))}
    api.clear(...end,1.5)
    task.way=digging({door:end,goal:(x,z)=>{const q=nearestRoad(world.net,[x,z]);return q.d<q.w-.4},wall:api.wall})
   }
   if(task.way&&now>task.look){
    task.look=now+(task.on?350:1500)
    const found=task.way((x,z)=>api.deep(x,z)>.16)
    if(found){task.left=found.left;task.most=max(task.most||0,found.left)}
    if(found&&found.left<.6&&task.piled){
     // She goes out by the way that was dug.
     const line=found.line.map(q=>[...q])
     for(let k=0;k<4;k++)for(let i=1;i<line.length-1;i++)line[i]=[0,1].map(j=>(line[i-1][j]+2*line[i][j]+line[i+1][j])/4)
     p.path=measure(line);p.u=p.path.length;p.state='door';p.wait=2.5;p.helped=true;p.thanks=now+12000;p.told=now;p.said=0
     env.stuck='';const mine=task.on;task=null;if(mine)api.done()
    }
   }
  }
  function showTask(env,busy){
   const p=task&&world.all.find(q=>q.id===task.id),q=p&&!p.inside&&!busy&&api.project(p.x,(p.y??api.ground(p.x,p.z))+p.size*(env.you?2.15:2.6),p.z)
   const d=env.you&&p?near(env.you,[p.x,p.z]):Infinity
   mark.hidden=!q||d<16||hypot(p.x-env.eye[0],p.z-env.eye[2])>900
   if(!mark.hidden)mark.style.transform='translate('+(q.x-22).toFixed(1)+'px,'+clamp(q.y-50,70,innerHeight-190).toFixed(1)+'px)'
   ask.hidden=!p||busy||p.inside||(task.on?d>60:task.later||d>32)
   if(ask.hidden)return
   ask.toggleAttribute('data-on',task.on)
   const say=task.on?task.most-task.left<1?'Дивись на сніг і тримай «Копати»':'До дверей ще '+max(1,Math.round(task.left))+' м':p.name+': «Зайшла погрітися, а мене замело! Прокопаєте стежку від дороги до дверей?»'
   if(text.textContent!==say)text.textContent=say
  }
  function speak(env){
   const now=last
   const p=env.you&&!env.busy?shown.filter(p=>!p.inside&&(p.greet>0||(p.thanks||task?.on&&task.id===p.id)&&near(env.you,[p.x,p.z])<18)).sort((a,b)=>near(env.you,[a.x,a.z])-near(env.you,[b.x,b.z]))[0]:null
   if(p!==speaker&&(now>until||!p)){if(speaker)speaker.said=(speaker.said||0)+1;speaker=p||null;until=now+1600;if(p)p.told=now}
   if(speaker&&now-speaker.told>4200){speaker.said=(speaker.said||0)+1;speaker.told=now}
   const q=speaker&&api.project(speaker.x,speaker.y+speaker.size*(speaker.look==='dog'?.85:1.95),speaker.z)
   box.hidden=!q
   if(!q)return
   const text=words(speaker,env,task)
   if(box.lastChild.textContent!==text||box.firstChild.textContent!==speaker.name){box.firstChild.textContent=speaker.name;box.lastChild.textContent=text}
   const w=box.offsetWidth,h=box.offsetHeight
   box.style.transform='translate('+clamp(q.x-w/2,8,innerWidth-w-8).toFixed(1)+'px,'+clamp(q.y-h-8,task&&!ask.hidden?134:76,innerHeight-h-150).toFixed(1)+'px)'
  }
  return {
   // Once for each picture. The answer changes when somebody in sight has moved.
   frame(now,env){
    const dt=min(.1,max(0,(now-last)/1000));last=now
    shown=[]
    if(!env.on){box.hidden=ask.hidden=mark.hidden=true;speaker=null;return ''}
    if(!world){
     const data=api.data()
     if(!data)return ''
     world=create(data)
     // They have been on their way for a while: in the rain already under a roof.
     for(let i=0;i<900;i++)step(world,.2,{...env,you:null,car:null})
     world.fresh=true
    }
    snowbound(now,env);world.fresh=false
    if(!env.still)step(world,env.paused?0:dt,env)
    const [ex,ey,ez]=env.eye
    for(const p of world.all){
     const d=hypot(p.x-ex,p.z-ez)
     if(p.inside||d>260)continue
     p.y=api.ground(p.x,p.z)
     p.far=hypot(d,ey-p.y-1)
     if(p.far<260&&!api.drowned(p.x,p.y,p.z))shown.push(p)
    }
    speak(env);showTask(env,env.busy||env.paused)
    const seen=shown.filter(p=>p.far<3||api.project(p.x,p.y+1,p.z))
    if(!seen.length)return ''
    const d=min(...seen.map(p=>p.far))
    stamp=floor(now*(d<60?api.compact?.03:.045:d<130?.02:.01))
    return '|people'+(env.still||env.paused?seen.length:stamp)
   },
   draw(light){
    if(!shown.length)return
    const v=[]
    for(const p of shown)body(v,p,p.y,light,p.far<(api.compact?22:34))
    mesh=api.stream(mesh,new Float32Array(v))
    api.shade(shown.filter(p=>p.far<120).map(p=>[p.x,p.y,p.z,p.size*(p.look==='dog'?.34:.42)]))
    api.paint(mesh)
   },
   // Where everybody is, for the little map.
   dots:()=>world?world.all.filter(p=>!p.inside&&!p.lead).map(p=>[p.x,p.z]):[],
   // While somebody digs for her, no new snow lies down on the path.
   get digs(){return !!task?.on},
   get task(){return task},
   get world(){return world}
  }
 }
 return {digging,cast,network,route,along,lane,doorway,create,step,body,words,mount}
})()
