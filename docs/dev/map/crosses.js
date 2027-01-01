// Source photographs, November 2023. Local metres. Dimensions and unseen sides are inferred.
window.VillageCrosses=(()=>{
 const {sin,cos,PI,hypot}=Math,tau=PI*2
 const entries=[
 ['Пам’ятник Петра і Павла','Біля стадіону в Берездівцях','На місці колишнього палацу графа Скарбка був сад і стояла фігура апостолів Петра та Павла. Її знищили 1948 року. У 2014 році з ініціативи Івана Сущака громада та підприємці встановили тут хрест і фігуру Богородиці, оточені балюстрадою.',[-338,-578],7],
 ['Хрест на Кутах','Біля джерела під Руфлею','За переказом Анастасії Гарапцьо (Шиманської), у XIX столітті чоловік із родини Шпак прозрів, умиваючись джерельною водою. Тут поставили дубовий хрест. На Зелені свята біля нього правили службу, а в травні молодь співала на маївках.\nУ 1974 році Юрій Горін виготовив хрест із нержавіючої сталі. Колишні політв’язні Микола Васильович Шпак і Володимир Корецький установили його вночі. На початку 1990-х Іван Корецький та Зеновій Горін зробили перехід через потік і огорожу.\nХрест стоїть між чотирма тополями. Із західного боку через річку перекинута залізна кладка. Джерело виходить у самому руслі.',[373.443,-258.933],8.2],
 ['Фігура Божої Матері Демчишина','Подвір’я родини Демчишина','За спогадами Магдалини Білоус, онуки Демчишина, під час епідемії холери 1848 року її дід за порадою священника поставив на подвір’ї дерев’яну фігуру. На знак подяки за те, що родина вціліла, замовили кам’яну. На Зелені свята сюди приходила процесія.\nУ 1949 році було знищено верхній хрест із розп’яттям. Його відновили на початку 1970-х років.',[502.6,-187.9],5],
 ['Богородиця в Гайках','Біля ставів за вулицею Гайовою','За місцевим переказом, навесні 1896 року дванадцятирічний хлопець побачив біля криниці силует Богородиці. Влітку до криниці почали приходити прочани. У 1897 році церква отримала право на відпусти у свята Петра й Павла та Чесного Хреста.\nФігуру встановили 1937 року, а 1949-го її знищили. У 1992 році громада відновила пам’ятник. Згодом родина Михайла Магарського встановила фігуру Божої Матері.',[905,-890.6],5],
 ['Хрест на честь скасування панщини','Біля магазину, колишньої гміни','Панщину скасували 1848 року за правління імператора Фердинанда. Кам’яний пам’ятник із розп’яттям біля гостинця відкрили 19 серпня 1850 року. Поряд у 1928 році збудували польську «Світліцу», де нині Народний дім.\nУ 1949 році радянська влада знищила пам’ятник. На початку 1990-х його відновив Павло Ясевич. У 3D біля хреста можна прочитати напис.',[-93.1,-65.2],5.6],
 ['Символічна могила','Навпроти Народного дому','14 жовтня 2000 року тут відкрили пам’ятник воїнам УПА та 2000-літтю Різдва Христового. Автори — Зеновій Горін і Микола Шпак.\nНа плиті увічнені Іван Верес «Шаблюк» (1921–1944), Петро Верес «Станичний» (1912–1944), Іван Вовчук «Граб» (1886–1955), Мирон Терновий «Борун» (1919–1947) і Микола Левко «Ворон» (1925–1947).\nМатеріали про пам’ятники села зібрала Олександра Процюк, доповнив Зеновій Горін.',[-45,-45],9.6]
 ]
 const sources=["https://www.facebook.com/groups/hranky/permalink/3526102464316984/", "https://www.facebook.com/100092487501572/posts/235499626209619/", "https://www.facebook.com/100092487501572/posts/235507712875477/", "https://www.facebook.com/100092487501572/posts/236228726136709/", "https://www.facebook.com/100092487501572/posts/234004019692513/", "https://www.facebook.com/100092487501572/posts/233433119749603/"]
 const stone=[.78,.76,.71],white=[.94,.92,.86],shadow=[.39,.4,.4],iron=[.19,.21,.2],steel=[.64,.67,.69],gold=[.8,.51,.17],blue=[.06,.38,.56],leaf=[.11,.29,.095],black=[.1,.1,.12]
 const shade=(c,t)=>c.map(n=>n*t)
 // North is +z. Looking south, west (the right side of the photo) is -x.
 const span={x:-2.85,half:.58,start:-6.02,end:1.78}
 const poplars=[[1.85,1.22,.46],[1.63,-.34,.38],[-1.68,-.31,.42],[-1.59,1.42,.39]]
 function deckProfile(ground){
  const [x,z]=entries[1][3],{x:u,half,start,end}=span
  const bank=d=>Math.max(...[-half,0,half].map(t=>ground(x+u+t,z+d)))+.09
  const a=bank(start),b=bank(end)
  return d=>a+(b-a)*(d-start)/(end-start)
 }
 function model(id,site){
  const faces=[]
  function quad(a,b,c,d,col,t=1){faces.push([a,b,c,shade(col,t)],[a,c,d,shade(col,t)])}
  function box(x,y,z,w,h,d,c){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,k=y+h
   const p=[[a,y,r],[b,y,r],[b,y,l],[a,y,l]],q=p.map(([u,,v])=>[u,k,v])
   for(let i=0;i<4;i++){let j=(i+1)%4;quad(p[i],p[j],q[j],q[i],c,[1,.72,.82,.88][i])}
   quad(...q,c,1.07);quad(...p,c,.54)
  }
  // Turned stone, casting profiles, and pleated robes.
  function turn(x,y,z,rows,c,n=12,fold=0){
   const pt=([h,r,b=r,dx=0,dz=0],i)=>{
    const a=tau*i/n,f=1+fold*cos(7*a+h*3)
    return [x+dx+r*cos(a)*f,y+h,z+dz+b*sin(a)*f]
   }
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const a=rows[j-1],b=rows[j]
    quad(pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i),c,.84+.17*sin(tau*i/n-.65)+fold*cos(7*tau*i/n)*1.4)
   }
  }
  function oval(x,y,z,w,h,d,c){
   turn(x,y,z,Array.from({length:7},(_,i)=>{const a=i*PI/6;return [-h*cos(a),w*sin(a),d*sin(a)]}),c,10)
  }
  function rod(a,b,r,c){
   const [x,y,z]=b.map((v,i)=>v-a[i]),l=hypot(x,y,z)||1,k=hypot(x,y)||1
   const u=x||y?[-y/k,x/k,0]:[1,0,0],v=[-z*u[1]/l,z*u[0]/l,(x*u[1]-y*u[0])/l]
   const p=(o,i)=>o.map((s,j)=>s+r*(cos(i*PI/3)*u[j]+sin(i*PI/3)*v[j]))
   for(let i=0;i<6;i++)quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),c,.86+.16*sin(i*PI/3))
  }
  function mary(x,y,z,s,robe,veil,open=false){
   const scaled=rows=>rows.map(row=>row.map(v=>v*s))
   const face=robe===white?white:gold
   turn(x,y,z,scaled([[0,.23,.15],[.07,.21,.14],[.42,.147,.112,.035],[.63,.13,.102],[.78,.168,.105],[.85,.068,.07]]),robe,32,.09)
   turn(x,y,z-.046*s,scaled([[.13,.226,.12],[.39,.208,.13],[.71,.195,.105],[.82,.173,.102],[.95,.116,.095],[1.046,.075,.074],[1.066,.001]]),veil,28,.073)
   oval(x,y+.951*s,z+.035*s,.081*s,.111*s,.08*s,face)
   oval(x,y+.936*s,z+.111*s,.012*s,.026*s,.016*s,face)
   for(const a of [-1,1]){
    const p=(u,h,d)=>[x+s*u*a,y+s*h,z+s*d]
    const elbow=p(.19,.58,.065),hand=open?p(.265,.43,.16):p(.023,.733,.164)
    rod(p(.14,.763,.004),elbow,.066*s,veil);rod(elbow,hand,.051*s,veil)
    oval(...hand,.033*s,.059*s,.027*s,face)
    rod(p(.092,.91,.063),p(.145,.754,.095),s*.028,veil)
    rod(p(.145,.754,.095),p(.185,.19,.097),s*.026,veil)
   }
  }
  function wreath(x,y,z,r,flowers){
   for(let i=0;i<24;i++){
    const a=i*tau/24,u=x+r*cos(a),v=y+r*sin(a)
    oval(u,v,z,.042,.045,.035,shade(leaf,.88+.3*sin(i*14)))
    if(flowers&&i%3===0)for(let j=0;j<5;j++)oval(u+.029*cos(j*1.257),v+.029*sin(j*1.257),z+.034,.024,.022,.021,i%2?blue:white)
   }
  }
  function crucifix(x,h,z,r,c){
   box(x,h-r*.73,z,.18*r,r,.16*r,c);box(x,h-r*.09,z,.79*r,r*.18,.16*r,c)
   const p=(u,v,d=.115)=>[x+u*r,h+v*r,z+d*r]
   oval(...p(.012,.01),.047*r,.063*r,.047*r,gold)
   oval(...p(0,-.146),.067*r,.116*r,.046*r,gold)
   for(const a of [-1,1]){
    rod(p(.04*a,-.075),p(.25*a,.038),.018*r,gold)
    rod(p(.025*a,-.23),p(.038*a,-.358,.15),.025*r,gold)
    rod(p(.038*a,-.358,.15),p(0,-.516),.018*r,gold)
   }
   box(x,h-.266*r,z+.123*r,.134*r,.072*r,.084*r,white)
  }
  if(id===0){
   box(0,-.36,0,3.8,.48,3.75,shadow)
   for(const s of [-1,1])for(const side of [false,true]){
    if(!side&&s===1)continue
    const at=(u,h)=>side?[s*1.78,h,u]:[u,h,s*1.78]
    for(let j=-5;j<=5;j++)turn(...at(j*.317,.12),[[0,.1],[.095,.1],[.14,.06],[.3,.094],[.44,.06],[.65,.04],[.73,.097],[.79,.1]],stone,8)
    for(const h of [.12,.91])box(...at(0,h),side?.23:3.8,.11,side?3.8:.23,stone)
   }
   for(const x of [-1.78,1.78])for(const z of [-1.78,1.78]){box(x,.12,z,.32,.94,.32,stone);box(x,1.06,z,.39,.073,.39,white)}
   box(.41,.12,0,.78,.22,.72,black);box(.41,.34,0,.66,.48,.6,stone)
   box(.41,.82,0,.247,.955,.219,stone);crucifix(.41,2.78,0,1.38,stone)
   mary(-.65,.12,.37,1,white,white,true)
  }
  if(id===1){
   // Stainless cross with three open rings at each free end.
   box(0,-.24,0,.082,3.25,.082,steel)
   box(0,2.325,0,1.16,.078,.076,shadow)
   for(const [x,y,dx,dy] of [[.58,2.364,1,0],[-.58,2.364,-1,0],[0,3.01,0,1]]){
    for(const [p,q] of [[.04,.04],[.04,-.04],[.108,0]]){
     const pt=a=>[x+p*dx-q*dy+.04*cos(a),y+p*dy+q*dx+.04*sin(a),0]
     for(let j=0;j<12;j++)rod(pt(j*tau/12),pt((j+1)*tau/12),.005,shadow)
    }
   }
   wreath(.065,2.15,.085,.222,false)
   box(0,-.38,0,2.3,.53,1.38,[.19,.15,.11])
   for(const side of [-1,1]){
    box(0,-.38,.71*side,2.36,.56,.07,white)
    box(1.145*side,-.38,0,.07,.56,1.36,white)
    for(const x of [-1.15,0,1.15]){
     box(x,0,.71*side,.046,1.13,.046,steel)
     turn(x,1.13,.71*side,[[0,.045],[.073,0]],shadow,4)
    }
    for(const h of [.3,.94]){
     box(0,h,.71*side,2.3,.028,.03,steel)
     box(1.15*side,h,0,.03,.028,1.42,steel)
    }
    for(const x of [-.77,-.38,.38,.77])box(x,.32,.71*side,.014,.62,.014,steel)
    for(const z of [-.36,0,.36])box(1.15*side,.32,z,.014,.62,.014,steel)
   }
   poplars.forEach(([x,z,r],i)=>{
    const y=site?site.base(x,z):0
    // Flared roots, fluted bark and an uneven limewash line.
    const point=(j,k)=>{
     const a=tau*j/28,h=[-.52,.08,1.43+.045*sin(a*9+i),3.95][k]
     const w=r*([1.46,1.22,1,.88][k]+.063*cos(13*a)+.048*sin(5*a+i))
     return [x+w*cos(a),y+h,z+w*sin(a)]
    }
    for(let j=0;j<28;j++)for(let k=0;k<3;k++)
     quad(point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),k===2?[.18,.16,.15]:white,.78+.15*sin(tau*j/28)+.14*cos(3*j+i))
   })
   const first=faces.length,{x,half,start,end}=span,len=end-start,mid=(end+start)/2
   const metal=[.33,.32,.29],pipe=[.45,.46,.42]
   box(x,-.035,mid,2*half,.035,len,metal)
   for(const sign of [-1,1]){
    const u=x+sign*(half-.035)
    box(u,-.17,mid,.07,.135,len,iron)
    rod([u,.94,start],[u,.94,end],.031,pipe)
    for(let j=0;j<=6;j++){
     const d=start+j*len/6
     box(u,-.12,d,.043,1.06,.043,iron)
     if(j===0||j===6)box(u,-.72,d,.09,.62,.09,iron)
    }
   }
   for(let j=1;j<6;j++)box(x,0,start+j*len/6,2*half,.003,.014,iron)
   const points=new Set()
   for(let j=first;j<faces.length;j++)for(const p of faces[j].slice(0,3))points.add(p)
   for(const p of points)p[1]+=site?site.deck(p[2]):.08
  }
  if(id===2){
   for(let j=0;j<62;j++){
    const a=tau*j/62,x=.65*cos(a),z=.61*sin(a)
    rod([x,-.045,z],[x+.135*cos(22*j),.18+.12*cos(37*j),z+.103*sin(31*j)],.014,shade(leaf,.8+.3*sin(j)))
   }
   box(0,-.32,0,.91,.69,.83,stone)
   box(0,.37,-.095,.73,1.18,.5,white)
   box(0,.445,.162,.56,1.02,.022,[.45,.29,.14])
   for(const a of [-1,1])box(.318*a,.37,.216,.116,1.18,.236,white)
   for(let i=0;i<24;i++){
    const x=(i-11.5)*.022,h=1.09+Math.sqrt(.267**2-x*x)
    box(x,h,.215,.0221,1.55-h,.24,white)
   }
   mary(0,.45,.217,.79,gold,blue)
   for(const [h,w] of [[1.55,.84],[1.63,.91],[1.71,.61],[1.79,.39],[1.87,.29]])box(0,h,0,w,.08,w*.92,white)
   crucifix(0,2.72,0,1.13,white);wreath(0,2.58,.192,.252,true)
  }
  if(id===3){
   box(0,-.34,0,1.67,.46,1.47,stone);box(0,.12,0,1.23,.23,1.08,blue)
   box(0,.35,0,.655,1.44,.61,stone);box(0,1.79,0,.8,.085,.74,shadow)
   turn(0,1.875,0,[[0,.235],[.19,.201],[.25,.144],[.26,0]],blue)
   mary(0,2.135,0,1,gold,gold)
   for(const s of [-1,1]){
    for(let i=0;i<11;i++)rod([i*.05*s,3.539-i*.0255,-.33],[i*.05*s,3.539-i*.0255,.33],.008,iron)
    for(const z of [-.33,.33])rod([0,3.53,z],[.55*s,3.25,z],.024,iron)
    quad([0,3.53,-.33],[0,3.53,.33],[.55*s,3.25,.33],[.55*s,3.25,-.33],shadow,s>0?.75:1)
    rod([.428*s,1.79,-.08],[.428*s,3.29,-.08],.019,iron)
    for(let i=0;i<19;i++)box(s*1.34,-.28,-1.24+i*.14,.018,1.19,.018,iron)
    for(const h of [.22,.86]){box(s*1.34,h,0,.03,.03,2.6,iron);box(0,h,-1.25,2.68,.03,.03,iron)}
   }
  }
  if(id===5){
   turn(0,2.976,0,[[0,.105],[.017,.11],[.041,.086],[.16,.067],[.195,.046],[.205,0]],gold,18)
   rod([0,2.953,0],[0,3.3,0],.014,iron);oval(0,2.961,0,.023,.023,.023,iron)
  }
  return faces
 }
 const params=new URLSearchParams(location.search)
 const trial=params.get('demchyshyn')?.split(',').map(Number)
 const isTrial=trial?.length===2&&trial.every(Number.isFinite)&&Math.abs(trial[0])<1890&&Math.abs(trial[1])<1590
 if(isTrial)entries[2][3]=trial
 const axes=[[0,1],[0,1],[0,1],[0,1],[.831,-.556],[-.822,.57]]
 function build(v,ground){
  entries.forEach((entry,i)=>{
   if(!entry[3]||i===4)return
   const [x,z]=entry[3],[a,b]=axes[i],y=ground([x,z])+(i===5?2.25:0)
   let site
   if(i===1){
    const deck=deckProfile((u,d)=>ground([u,d]))
    site={deck:d=>deck(d)-y,base:(u,d)=>ground([x+u,z+d])-y}
    poplars.forEach(([u,d],j)=>TreeForms.build(v,{species:'poplar',x:x+u,z:z+d,
     y:ground([x+u,z+d])+2.95,height:[21,19,22,20][j],width:4.8,seed:.17+.21*j,
     leafless:typeof leafless!=='undefined'&&leafless}))
   }
   for(const [A,B,C,col] of model(i,site))for(const [u,h,d] of [A,B,C])v.push(x+b*u+a*d,y+h,z-a*u+b*d,...col,1)
  })
 }
 function visit(i,pt){
  const [a,b]=axes[i],d=entries[i][4],x=pt[0]+a*d,z=pt[1]+b*d
  const u=new URL('./',location.href)
  if(i===2&&(isTrial||pt!==entries[2][3]))u.searchParams.set('demchyshyn',pt.map(n=>n.toFixed(2)).join(','))
  u.hash='foot/'+[x,z,Math.atan2(-a,-b)*180/PI,i===5?-.23:i===1?.08:0].map(n=>n.toFixed(3)).join('/')
  return u.href
 }
 let locating=false
 function mark(ctx,sx,sy,w,span){
  ctx.save()
  entries.forEach(([,,,p],i)=>{
   if(!p)return
   const x=sx(p[0]),y=sy(p[1]),r=span>1100?11:17
   ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=i===0?'#794420':'#064e49';ctx.fill()
   ctx.lineWidth=2;ctx.strokeStyle='#fff1c9';ctx.stroke()
   ctx.fillStyle='white';ctx.font='bold '+r*1.39+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✝',x,y)
  })
  ctx.restore()
 }
 function pick(point,scale){
  if(locating){
   locating=false
   if(confirm('Показати фігуру Демчишина тут? Це пробне місце збережеться лише в адресі перегляду.'))location.assign(visit(2,point))
   return false
  }
  let best=-1,dist=14*scale
  entries.forEach(([,,,p],i)=>{
   if(!p)return
   const d=hypot(p[0]-point[0],p[1]-point[1])
   if(d<dist){best=i;dist=d}
  })
  if(best<0)return false
  open(best);return true
 }
 function preview(canvas,i){
  const mesh=model(i),c=canvas.getContext('2d')
  let angle=i===1?-.18:.28,last,raf
  function paint(){
   const a=cos(angle),b=sin(angle),s=[76,58,91,84][i]
   const proj=([x,y,z])=>[(i===1?190:240)+(i===1?-s:s)*(a*x-b*z),[305,236,329,331][i]-s*(y*.985-(i===1?.29:.17)*(b*x+a*z)),(b*x+a*z)*.985+y*.17]
   c.clearRect(0,0,480,384)
   const faces=mesh.map(([A,B,C,col])=>{
    const p=[proj(A),proj(B),proj(C)]
    return [p,p[0][2]+p[1][2]+p[2][2],col]
   }).sort((a,b)=>a[1]-b[1])
   for(const [p,,col] of faces){
    c.fillStyle=c.strokeStyle='rgb('+col.map(x=>Math.round(x*255)).join(',')+')'
    c.lineWidth=.65;c.beginPath();for(const [x,y] of p)c.lineTo(x,y)
    c.closePath();c.fill();c.stroke()
   }
  }
  canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{if(last==null)return;angle+=(last-e.clientX)*(i===1?-.017:.017);last=e.clientX;cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
  canvas.onlostpointercapture=()=>{last=null}
  canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){angle+=e.key==='ArrowLeft'?.3:-.3;paint()}}
  paint()
 }
 const dialog=document.createElement('dialog')
 dialog.id='crossesDialog';dialog.setAttribute('aria-label','Хрести й фігури');document.body.append(dialog)
 for(const event of ['keydown','pointerdown','pointerup','pointermove','wheel','touchstart','touchmove'])dialog.addEventListener(event,e=>e.stopPropagation())
 function open(i=-1){
  const entry=entries[i]
  dialog.innerHTML='<header><button id="backCross">'+(entry?'‹ Усі пам’ятки':'Хрести й фігури')+'</button><button aria-label="Закрити" id="closeCross">×</button></header><article></article>'
  const body=dialog.querySelector('article')
  dialog.querySelector('#closeCross').onclick=()=>dialog.close()
  dialog.querySelector('#backCross').onclick=()=>open()
  if(!entry){
   body.innerHTML='<small>Гранки-Кути · Берездівці</small>'+entries.map(([name,where],j)=>'<button class="crossRow"><strong>'+name+'</strong><small>'+where+' · '+(j===0?'орієнтовно':j===2&&isTrial?'пробне місце':'на карті')+'</small></button>').join('')
   body.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>open(j))
  }else{
   const [name,where,story,p]=entry
   body.innerHTML='<h2>'+name+'</h2><small>'+where+(i===2&&isTrial?' · пробне місце':i===0?' · орієнтовне місце':'')+'</small>'+
    (i<4?'<canvas width="480" height="384" tabindex="0" aria-label="Повернути модель пальцем або стрілками"></canvas><small>Проведи пальцем, щоб повернути модель</small>':'')+
    (p?'<a class="crossVisit" href="'+visit(i,p)+'">Підійти в 3D</a>':'')+
    (i===2?'<button class="crossVisit">Приміряти на карті</button>':'')+
    '<p>'+story+'</p><a rel="noopener" target="_blank" href="'+sources[i]+'">Бібліотека с. Гранки-Кути ↗</a>'
   if(i<4)preview(body.querySelector('canvas'),i)
   if(i===2)body.querySelector('button').onclick=()=>{
    dialog.close();locating=true
    const button=document.getElementById('miniOpen')
    const map=document.getElementById('routeMap')
    if(!map.open)button.click()
    if(!map.open){locating=false;alert('Карта ще завантажується. Спробуй після появи села.');open(2);return}
    const hint=document.getElementById('routeHint')
    if(hint)hint.textContent='Торкнися місця для пробної фігури'
   }
  }
  body.insertAdjacentHTML('beforeend','<footer>Інформацію зібрала Віра Власюк<br>За світлинами й описами 2023 року. Розміри моделей приблизні.</footer>')
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 document.getElementById('routeMap')?.addEventListener('close',()=>locating=false)
 if(params.has('crosses'))open(Number(params.get('crosses'))-1)
 function bridgeHeight(x,z,h,ground){
  const [cx,cz]=entries[1][3],dx=x-cx,dz=z-cz
  if(Math.abs(dx)<=1.18&&Math.abs(dz)<=.745)return Math.max(h,ground(cx,cz)+.18)
  if(Math.abs(dx-span.x)>span.half+.001||dz<span.start-.001||dz>span.end+.001)return h
  return Math.max(h,deckProfile(ground)(dz))
 }
 return {open,mark,pick,build,bridgeHeight}
})()
