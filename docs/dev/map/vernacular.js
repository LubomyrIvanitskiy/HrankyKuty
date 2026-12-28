// Illustrative reconstructions. Survey symbols locate houses but do not
// identify their walls, owners or construction dates. Metres, Z up.
globalThis.VillageHomes=(()=>{
 const cache=new Map(),names=['Глинянка','Дерев’яна хата','Цегляна хата']
 function style(source,index,year,random){
  const seed=source>=1989?1989:source
  const roll=random(index,seed+431)
  const masonry=year<1861?0:year<1894?.055:year<1914?.18:year<1939?.25:year<1960?.33:year<1989?.43:.66
  const kind=roll<masonry?2:roll<.55+.45*masonry?0:1
  const variant=Math.floor(random(index,seed+971)*3)
  const cover=year>=1989?(variant===1?7:6):kind===2?6:kind===1&&variant!==0?12:year>=1914&&variant===2?6:1
  return {kind,variant,cover,name:names[kind]}
 }
 function model({kind,variant,cover}){
  const key=[kind,variant,cover].join('/')
  if(cache.has(key))return cache.get(key)
  const G=HouseGeometry,m=HouseModel.create([[-5,-2.8],[5,-2.8],[5,2.8],[-5,2.8]])
  m.version=2;m.heritage=m.exact=true;m.parts=[]
  const clay=kind===0,wood=kind===1,brick=kind===2,straw=cover===1
  const e=brick?3.04:wood?2.68:2.53,peak=e+(straw?3.05:wood?2.73:2.32)
  const gallery=wood||clay&&variant===1
  const timber='#66452f',dark='#39291f',lime='#f6e7c8',stone='#796e62'
  const trim=['#39685e','#506d83','#815039'][variant]
  const wall=(clay?['#f5e8c9','#fff1cd','#e6d5b0']:wood?['#945d37','#805034','#9e704b']:['#b85e43','#aa543a','#c4714d'])[variant]
  const roof=straw?['#b79358','#a28250','#c39b62'][variant]:cover===12?'#73533e':cover===7?'#78828a':['#92432e','#ab5037','#87402d'][variant]
  m.color=wall;m.roof=roof;m.floors[0].height=e
  let part,add
  function group(name){
   part=G.surface(name);add=G.builder(part);m.parts.push(part)
  }
  function face(color,coat,...p){
   for(let i=2;i<p.length;i++){
    const id=part.colors.length
    add([p[0],p[i-1],p[i]],color,null)
    if(coat){part.coats[id]=coat;part.paint[id]=color}
   }
  }
  function box(x,y,z,w,d,h,color,coat=0){
   const a=x-w/2,b=x+w/2,c=y-d/2,f=y+d/2,t=z+h
   face(color,coat,[a,c,z],[b,c,z],[b,c,t],[a,c,t])
   face(color,coat,[b,f,z],[a,f,z],[a,f,t],[b,f,t])
   face(color,coat,[a,f,z],[a,c,z],[a,c,t],[a,f,t])
   face(color,coat,[b,c,z],[b,f,z],[b,f,t],[b,c,t])
   face(color,coat,[a,c,t],[b,c,t],[b,f,t],[a,f,t])
  }
  group(names[kind])
  box(0,0,-1.45,10.14,5.74,1.84,stone,4)
  box(0,0,.38,10,5.6,e-.35,wall,clay?2:wood?25:8)
  box(0,0,.29,10.28,5.87,.10,clay?'#996546':wood?dark:'#c79f7b',wood?17:4)
  box(0,0,e-.32,10.06,5.66,.32,wood?dark:brick?'#833f2b':'#c1ad88')
  const door=variant===0?-.68:variant===1?.42:1.22
  if(clay&&!gallery){
   for(const [a,b] of [[-5.15,door-.88],[door+.88,5.15]]){
    box((a+b)/2,-2.98,-.48,b-a,.52,.84,'#b78b65',13)
    box((a+b)/2,-2.98,.35,b-a+.04,.56,.08,'#e4cda1')
   }
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   if(wood){
    for(let i=0;i<9;i++)box(5*a,2.8*b,.45+i*.24,i%2?.28:.63,i%2?.63:.28,.205,i%2?'#694731':'#855b39',17)
   }else if(brick){
    box(4.86*a,2.67*b,.4,.38,.39,e-.4,'#8b442f',8)
    for(let i=0;i<5;i++)box(4.86*a,2.67*b,.56+i*.46,.44,.44,.14,'#e0ba8c')
   }
  }
  // Work in a wall frame so casings stand proud of the wall on all sides.
  function panel(side,u,z,w,h,offset,color,coat=0){
   const p=(a,b)=>side===0?[a,-2.8-offset,b]:side===2?[-a,2.8+offset,b]:[side*(5+offset),side*a,b]
   face(color,coat,p(u-w/2,z),p(u+w/2,z),p(u+w/2,z+h),p(u-w/2,z+h))
  }
  function windowAt(side,u,shutters){
   group('Вікно')
   const z=brick?.83:.94,h=brick?1.53:wood?1.03:.94,w=brick?1.08:.88
   const frame=wood?lime:brick?'#f0cf9e':trim
   const rect=(x,y,W,H,d,col,k)=>panel(side,u+x,z+y,W,H,d,col,k)
   rect(0,-.11,w+.26,h+.25,.066,dark)
   rect(0,-.06,w+.16,h+.15,.08,frame)
   rect(0,0,w,h,.095,'#273b40')
   rect(0,.045,w-.09,h-.09,.106,'#365464',21)
   rect(0,h*.66,w-.09,h*.31,.11,'#607e8b',21)
   rect(0,0,.05,h,.122,lime)
   rect(0,h*.62,w,.055,.125,lime)
   if(variant===1)rect(0,h*.3,w,.04,.124,lime)
   rect(0,-.12,w+.35,.09,.146,brick?'#dab082':timber)
   rect(0,h+.08,w+.34,.09,.15,frame)
   if(brick){
    for(let i=-3;i<=3;i++)rect(i*.19,h+.17,.178,.13+(3-Math.abs(i))*.032,.151,i?'#d99467':lime)
   }else if(shutters)for(const a of [-1,1]){
    const x=a*(w*.5+.34)
    rect(x,-.04,.41,h+.1,.105,trim,3)
    for(const y of [.09,h-.14])rect(x,y,.41,.065,.117,'#293d36')
   }
  }
  for(const u of variant===2?[-3.55,-1.45,3.56]:[-3.11,2.98])windowAt(0,u,variant!==1)
  for(const side of [-1,1])windowAt(side,variant===2?-.75:0,false)
  for(const x of [-2.74,2.74])windowAt(2,x,false)
  group('Вхід')
  const rect=(u,z,w,h,d,col,k)=>panel(0,door+u,z,w,h,d,col,k)
  rect(0,.23,1.42,2.09,.06,dark)
  rect(0,.27,1.29,2.01,.084,wood?lime:trim)
  rect(0,.29,1.07,1.9,.11,'#774328',3)
  for(const z of [.48,1.56])rect(0,z,1.06,.105,.13,'#492e21')
  rect(.36,1.12,.14,.075,.15,'#d2aa61')
  if(brick){rect(0,1.78,.87,.32,.14,'#446176',21);rect(0,1.78,.055,.32,.16,lime)}
  const depth=gallery?1.13:.58
  box(door,-2.8-depth,.01,1.95,.95,.2,stone,4)
  box(door,-2.64-depth,.16,1.7,.65,.19,'#ac9275',4)
  if(gallery){
   group('Підсіння')
   box(0,-3.3,-.47,10.2,1.17,.82,timber,17)
   box(0,-3.3,.34,10.28,1.22,.08,'#97704c',22)
   for(const x of [-4.85,door-1,door+1,4.85]){
    box(x,-3.73,.38,.15,.15,e-.46,timber)
    for(const z of [.47,e-.52])box(x,-3.73,z,.22,.22,.13,'#aa8052')
    for(const a of [-1,1])face(timber,0,[x,-3.76,e-.6],[x+a*.42,-3.76,e-.18],[x+a*.28,-3.76,e-.18],[x,-3.76,e-.46])
   }
   box(0,-3.73,e-.23,10.34,.19,.2,dark)
   if(wood)for(const [a,b] of [[-4.85,door-1],[door+1,4.85]]){
    box((a+b)/2,-3.74,1.07,b-a,.12,.1,timber)
    for(let x=a+.19;x<b-.07;x+=.235)panel(0,x,.4,.12,.68,.95,'#815738',3)
   }
  }else if(brick){
   group('Ґанок')
   for(const s of [-1,1])box(door+s*.74,-3.58,.2,.135,.135,2.24,trim)
   for(const s of [-1,1])face(roof,cover,[door,-3.96,2.84],[door,-2.79,2.84],[door+s,-2.79,2.36],[door+s,-3.96,2.36])
   face(timber,3,[door-1,-3.95,2.36],[door+1,-3.95,2.36],[door,-3.95,2.84])
  }
  group('Покрівля')
  const L=brick?5.38:5.65,D=gallery?4.12:3.47,R=brick?L:wood?3.65:2.83
  const lip=straw?.32:.14
  for(const a of [-1,1]){
   const y=a<0?-D:3.43
   face(roof,cover,[-L,y,e],[L,y,e],[R,0,peak],[-R,0,peak])
   face(straw?'#957143':dark,straw?1:0,[-L,y,e-lip],[L,y,e-lip],[L,y,e],[-L,y,e])
   face(dark,0,[-L,y,e-lip],[L,y,e-lip],[5,a*2.79,e-.04],[-5,a*2.79,e-.04])
   if(brick){
    face(wall,8,[5*a,-2.8,e],[5*a,2.8,e],[5*a,0,peak-.03])
    for(const s of [-1,1])face(dark,0,[a*L,0,peak],[a*L,s*3.45,e],[a*L,s*3.45,e-lip],[a*L,0,peak-lip])
    for(const u of [-.4,.4])panel(a,u,e+.46,.4,.62,.07,dark)
    for(const u of [-.4,.4])for(let k=0;k<4;k++)panel(a,u,e+.51+.14*k,.4,.05,.08,timber)
   }else{
    face(roof,cover,[L*a,-D,e],[L*a,3.43,e],[R*a,0,peak])
    face('#86633e',straw?1:0,[L*a,-D,e],[L*a,3.43,e],[L*a,3.43,e-lip],[L*a,-D,e-lip])
    face(dark,0,[L*a,-D,e-lip],[L*a,3.43,e-lip],[5*a,2.8,e],[5*a,-2.8,e])
    if(straw)for(const y of [-D,3.43])for(let j=0;j<10;j++){
     const t=j/10
     box(a*(L+(R-L)*t),y*(1-t),e+(peak-e)*t-.12,.38,.44,.26,'#a58150',1)
    }
   }
  }
  box(0,0,peak-.08,2*R+.15,.33,.2,straw?'#947043':roof,cover)
  if(variant||brick){
   group('Комин')
   box(1.61,.76,peak-1.37,.52,.59,1.92,clay?lime:'#934b37',clay?2:8)
   box(1.61,.76,peak+.52,.64,.69,.16,dark)
   box(1.61,.76,peak+.68,.4,.42,.02,'#241f1b')
  }
  G.validate(m)
  cache.set(key,m)
  return m
 }
 return {style,model}
})()
