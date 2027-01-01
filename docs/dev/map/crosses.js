// Source photographs, November 2023. Local metres. Dimensions and unseen sides are inferred.
window.VillageCrosses=(()=>{
 const {sin,cos,PI,hypot}=Math,tau=PI*2
 const entries=[
 ['Пам’ятник Петра і Павла','Біля стадіону в Берездівцях','На місці колишнього палацу графа Скарбка був сад і стояла фігура апостолів Петра та Павла. Її знищили 1948 року. У 2014 році з ініціативи Івана Сущака громада та підприємці встановили тут хрест і фігуру Богородиці, оточені балюстрадою.',[-338,-578],7],
 ['Хрест на Кутах','Біля джерела під Руфлею','За переказом Анастасії Гарапцьо (Шиманської), у XIX столітті чоловік із родини Шпак прозрів, умиваючись джерельною водою. Тут поставили дубовий хрест. На Зелені свята біля нього правили службу, а в травні молодь співала на маївках.\nУ 1974 році Юрій Горін виготовив хрест із нержавіючої сталі. Колишні політв’язні Микола Васильович Шпак і Володимир Корецький установили його вночі. На початку 1990-х Іван Корецький та Зеновій Горін зробили перехід через потік і огорожу.\nХрест стоїть між чотирма тополями. Із західного боку через річку перекинута залізна кладка. Джерело виходить у самому руслі.',[373.443,-264.71],8.2],
 ['Фігура Божої Матері Демчишина','Подвір’я родини Демчишина','За спогадами Магдалини Білоус, онуки Демчишина, під час епідемії холери 1848 року її дід за порадою священника поставив на подвір’ї дерев’яну фігуру. На знак подяки за те, що родина вціліла, замовили кам’яну. На Зелені свята сюди приходила процесія.\nУ 1949 році було знищено верхній хрест із розп’яттям. Його відновили на початку 1970-х років.',[506.8,-193.9],8.42],
 ['Богородиця в Гайках','Біля ставів за вулицею Гайовою','За місцевим переказом, навесні 1896 року дванадцятирічний хлопець побачив біля криниці силует Богородиці. Влітку до криниці почали приходити прочани. У 1897 році церква отримала право на відпусти у свята Петра й Павла та Чесного Хреста.\nФігуру встановили 1937 року, а 1949-го її знищили. У 1992 році громада відновила пам’ятник. Згодом родина Михайла Магарського встановила фігуру Божої Матері.',[905,-890.6],5],
 ['Хрест на честь скасування панщини','Біля магазину, колишньої гміни','Панщину скасували 1848 року за правління імператора Фердинанда. Кам’яний пам’ятник із розп’яттям біля гостинця відкрили 19 серпня 1850 року. Поряд у 1928 році збудували польську «Світліцу», де нині Народний дім.\nУ 1949 році радянська влада знищила пам’ятник. На початку 1990-х його відновив Павло Ясевич. У 3D біля хреста можна прочитати напис.',[-93.1,-65.2],5.6],
 ['Символічна могила','Навпроти Народного дому','14 жовтня 2000 року тут відкрили пам’ятник воїнам УПА та 2000-літтю Різдва Христового. Автори — Зеновій Горін і Микола Шпак.\nНа плиті увічнені Іван Верес «Шаблюк» (1921–1944), Петро Верес «Станичний» (1912–1944), Іван Вовчук «Граб» (1886–1955), Мирон Терновий «Борун» (1919–1947) і Микола Левко «Ворон» (1925–1947).\nМатеріали про пам’ятники села зібрала Олександра Процюк, доповнив Зеновій Горін.',[-45,-45],9.6]
 ]
 const sources=["https://www.facebook.com/groups/hranky/permalink/3526102464316984/", "https://www.facebook.com/100092487501572/posts/235499626209619/", "https://www.facebook.com/100092487501572/posts/235507712875477/", "https://www.facebook.com/100092487501572/posts/236228726136709/", "https://www.facebook.com/100092487501572/posts/234004019692513/", "https://www.facebook.com/100092487501572/posts/233433119749603/"]
 const stone=[.78,.76,.71],white=[.94,.92,.86],shadow=[.39,.4,.4],iron=[.19,.21,.2],steel=[.64,.67,.69],gold=[.8,.51,.17],blue=[.06,.38,.56],leaf=[.11,.29,.095],black=[.1,.1,.12]
 const shade=(c,t)=>c.map(n=>n*t)
 // North is +z. Looking south, west (the right side of the photo) is -x.
 const span={x:-2.85,half:.58,start:-.25,end:7.55}
 const poplars=[[1.8,.48,.46],[1.63,-1.25,.38],[0,-1.48,.39],[-1.68,-.39,.42]]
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
   for(let j=0;j<123;j++){
    const a=tau*j/123,x=.584*cos(a),z=.55*sin(a)
    const h=.32+.16*sin(11*j)+.05*cos(39*j),w=.014+.008*cos(j*14),dir=a+sin(j*19)*1.7
    const blade=(t,u)=>[x+.21*t*t*cos(dir)+u*w*sin(dir),-.055+h*t,z+.21*t*t*sin(dir)-u*w*cos(dir)]
    const c=shade([.28,.36,.083],.83+.28*sin(j*7))
    quad(blade(0,-1),blade(0,1),blade(.6,.68),blade(.6,-.68),c,.68)
    faces.push([blade(.6,-.68),blade(.6,.68),blade(1,0),c])
   }
   box(0,-.32,0,.91,.69,.83,stone)
   box(0,.37,-.095,.73,1.18,.5,white)
   box(0,.445,.162,.56,1.02,.022,[.45,.29,.14])
   for(const a of [-1,1])box(.318*a,.37,.216,.116,1.18,.236,white)
   const arch=(j,d,top=false)=>[.26*cos(j*PI/32),top?1.55:1.103+.26*sin(j*PI/32),d]
   for(let j=0;j<32;j++){
    quad(arch(j,.334),arch(j,.334,true),arch(j+1,.334,true),arch(j+1,.334),white)
    quad(arch(j,.334),arch(j+1,.334),arch(j+1,.174),arch(j,.174),stone,.77+.12*sin(PI*j/32))
   }
   // Rectified photo strips. Each row follows a sculpted outline and wraps
   // across a curved front. The unseen return surfaces are inferred.
   const samples=[[38,[[605,288,297],[609,282,304],[616,279,306],[634,278,308],[645,274,312],[650,267,318],[657,262,325],[676,256,332],[693,253,335],[716,260,331],[750,264,327],[773,269,329],[796,265,333],[810,263,337],[814,263,336]],2,"DCIqDCIqDCIqDCIqDCIqFS84FS84FS84FS84KkNNKkNNKkNNKkNNQFhiQFhiQFhiQFhiUWhyUWhyUWhyUWhyUWhyWW94WW94WW94WW94Wm93Wm93Wm93"+
    "Wm93V2pyV2pyV2pyV2pyUWJqUWJqUWJqUWJqTF1jHC85HC85HC85LkNQLkNQPlhmPlhmPlhmWnyNWnyNaY6gaY6gaY6geJyueJyuhqe4hqe4hqe4jKy8"+
    "jKy8jau6jau6jau6jKi2jKi2iaWyiaWygJqngJqngJqnbYWSbYWSYHeEYHeEYHeEa4GNa4GNgpWhgpWhECYzECYzHTdJHTdJPFpvPFpvYISbdZ+2dZ+2"+
    "dqa/dqa/cKXAcKXAbaS+cqa+cqa+fq7Efq7EibXIi7TGi7TGirHCirHCirDAirDAi6+/e5+ve5+vaYycaYyccJKicJKihaW0i6m3i6m3hKCthKCtfZOb"+
    "b358ECUuECUuHzpIQ2R2Q2R2ZImfZImfcZuzcqS7cqS7c6vCc6vCbarDaafAaafAbam/ebLFebLFg7jJg7jJhrfGhLTDhLTDhLLBhLLBhbDAdJ+vdJ+v"+
    "ZI6eZI6eZY6ddp2sdp2sf6WyfKGsfKGsfZuifZuib4SEFi82N1hlN1hlYIaZdKG3dKG3fLDIg7zVg7zVgMDZgMDZdLfRZarGZarGYabCZqrDZqrDcbPL"+
    "e7zPe7zPf73Of7rMf7rMgLfKgLfKfrPHbqG2bqG2YJGmW4yhW4yhZJerb6O2b6O2cqa3fKu5fKu5d5ijboaQGzU+Sm59bZmvbZmvfrDKfLLQfLLQfLbU"+
    "errYerrYc7jWbbbSbbbSV6K9UZ22UZ22V6K6ZK7FZK7Fb7jMdLvNdLvNdrnMdrbKca3Cca3CZZ+1U42jU42jUo2jXJmwXJmwYaK4Zae8Zae8bKm8bp+w"+
    "bp+wZImYQ2R0Q2R0e6W8eafDeafDdqjIeq7Qeq7QfLHSf7bVerXSerXSbKzGYqjAYqjAXqe+XKW8ZKzCZKzCcrnOeLzReLzRdrbMdLHIb6rBb6rBZJ61"+
    "VI+oVI+oVZOsWZq0WJ23WJ23XqW/ZqnBZqnBeK/Ce6W1XXuIKkZSdpqsgqzDe6jAe6jAga3Fi7PLi7PLiq3BgaKxeZqjeZqjcJeec6Sqc6Sqc6qwdKqw"+
    "ea20ea20g7S8hLO8hLO8gay2gaq0gqy1gqy1fKawaZaiYI+cYI+cX5GfYpmnYpmna6Szb6SxfKStfKStc4+VWGpuUHB9ia6/i7TEi7TEibC8gqKrepCR"+
    "epCRfYqAkZeDpqmNpqmNq62OnKCBnKCBn6KEp6eMsq+Xsq+XubKbq6GLkINukINufXBbe3Bbe3BbhXxohYFsg4Nvg4NvhIZ1h4x9iJCEiJCEfoR4bG5i"+
    "bG5iVFJHREA1Tm58bpKfao+Yao+YfZ6fkKedqbObqbObyMSf1MeV3ciM3ciM7NaW6NGU6NGU4MeP1beCz6x7z6x71Kx+16x/16t/16t/1ap9xJxvyKR3"+
    "yKR3xqd6vKF1rJRrrJRrnYdhlH9clH9ch3BQdFo9Y0guY0guXkYvVW57hJ+thZ2mhZ2miZyamKCOrKeIrKeIt6d7xqt5yql1yql1xaJtwZ1pwZ1ptpNe"+
    "v5pjxZ5lxZ5lwJZcyJtiwZRbwZRbt4pTsYRQtYpYtYpYwJhowZtst5Jkt5JksY1gqIZZlHJGlHJGg102flk4clQ6clQ6Tmd1g5utg5utfpKee4iIkZKB"+
    "kZKBrKODqpZsp4pdp4pdq4les49ls45kqYRYqYRYpH5Np4BMs4xTs4xTwZpfwppgqYFIqYFIonlFonpJnHVInHVIlW9EkWxChWI4hWI4d1Urc08lckoj"+
    "ckojdlAtaEswQS4ZVXCBc4+jc4+jfpelfo2PkpaGkpaGt7CRx7aNz7aJz7aJyauBwaB3uZdwqYZcqYZcoX5QsI5bw6Bqw6Bq27l/68iOsY5WsY5WiGUx"+
    "aEUXXzwSXzwShmQ9rYxmm3tVm3tVclMtZkQfaEEcb0onb0onX0InOCYSaoWUaoWUb4+jfpytiKCjoKueoKuevbqdw7SMzbaHzbaH1LiH0bOCwKFxwaRy"+
    "waRy0rWA6cyT276D276D38KF58iNsJFZsJFZgmEwa0ode1oxooBaooBapoRfhWQ/bUsmbUsmbEgic0oldE8sXkMnXkMnPCsXb4qRb4qRZYmZeJ6ucZKZ"+
    "hJiPhJiPrLGYw7mQzriEzriE272E58eK7NCS79WV79WV8teW58yJ3MB+3MB+17p64MKGwaFrkG8+kG8+dlMnjGY+vJZvvJZvzKV8wJlvr4dbn3ZLn3ZL"+
    "lGtEh2RCaE4zaE4zRDUhepaYepaYc5ypgq/AcJmjcJmjgp6arbiiwLePxKx3xKx307Jz4b144cF55ch+5ch+8NSK5ciA27144cKC4cKC58iNw6JtmHRG"+
    "mHRGeVQqhF02roRcwJVqwJVqs4hbonZGlGg6iF41iF41gl89aU80RjckODUrn6iajKmqjKmqf6q3fq/AZJCcfJmWqrWhqrWht66HvqZv0a9v17Js1bJp"+
    "1bJp2Lht4MB22rty17hz5MWF5MWF58eOyKdzmXVJdlApdlApe1QtnXRNtYthroRXo3hIo3hIlWk7g1kwf1s5Z04zQzUjQzUjMzIoqaKGnambiqque6m4"+
    "YZSoYZSoapemiqanqbKhuq6JvqNux6Nkx6Nk1q5q37dy2bFt2bNu47982rd2x6Vpx6VprIpUpIJSh2U8akYha0ckjmlGjmlGtI9poXtSiWM2gVouflYu"+
    "fFk3fFk3ZU0yQTYjLCwjMTo2p6qUp6qUkKWdhKuybqKyaJ2wgKy6k6uqn6KQuKaDuKaDxqZzxJxgxZpayp5f0aVo2K9x4bp84bt/7MeO7MeO2LSAxaJy"+
    "uZZrkG1Hd1Uyg2A9pIJflHJNlHJNf1w2gV03flg1eFY3ZU01SDwsMTEpKDEvMD4/rbKam7CmgqeoZZikYJuqYJuqcqq3gauxkKOek456r5RyyJ9wy5th"+
    "yZpby59gvJNVsIhLrYVKto1Vw5tlw5tluJBdm3VElXBCeFMoZ0EaaUYghGA7kW1KfVo4d1Q0eVY6YUIqRy4cRy4cQjQoPjs1Mzs5Lj0/mZp+iJeFg6Kb"+
    "eaapa6Ova6i4dK26f6iug5SOfHRhmHpZtotcyppgyplbyJte1Klt1qtx0adv1q133LN/3LN/3bOB2LCBsYhch2A2bEUea0Uhg1w7jmlIf1s8dFEzWTsf"+
    "RCsSOiUQRTYnQz40O0A7N0RDNEVJjqCNlrSoj7m4erG4a6m5cLDBfrbFhauygo6KeWxbdVM1eEoetIFKxZNXw5RZy51j37J57cKL8MWQ8saV68CQ1ap9"+
    "q4BWmW9IkmhEmnJPpX1clW1PcEksTywTLxQCLBUBOSMMUkEtamBRXl5VVl9cT19hRFVbu7KWs7agnqyclry1jb7BgbzGdrbIdrbJebDAfKGpfomFeWta"+
    "bj4Ur3xGz51hxZRaxZZe1aZv4LJ85LaC7cGQ7cKWx5xzrIJbmnBMmnFPlm1Nd04wUikPOxcDMhkCSzIYdGBJjoJvh4N3d355ZnV2UGNpMTtEpa2hoKuk"+
    "na2qj7KwhK+wfbC1fbnEdrjKd7nQe7PFhKixfoeEck8xeUkep3Q/26hu4K50z59nxpZgwpNfw5RitIdamGtBjGA5f1MvZjkZUSYIQxcAQBcAQx4AdlY3"+
    "waaJr5uDk4p4cX5+YXR9TWNwZ3uKkZyflbCxkLG5jLO/g7C/gLC+fbK/cbDBc7XMcrjTbLHLda/CfqWtdGlXelg5mWxA4q514Kxy3Kpv0qBnxpNeu4lW"+
    "mWg6d0YdcEAYZTYSYDIQVykJWCsKXjIMdksi17OQvKGDuamTcn19ZnqFSWR2jay/j6y6j62ppLSxirG7hrTDe7LFd6/DeLLGbqzBbq/HcrnXbrbVaq/K"+
    "faeueIiDeVo5onZK4q91469z3qpu1aJo0Z5n1aFxxZJjhVQrdEMbZDQPWCoJXS4Nb0IXil4w0KR5vZ19uKSNc319Wm96e521jbLJiq/Bia+0krSzla61"+
    "irfLg7jPcbTLa7LIaK/LY6rIZqzNcLbZbbXYb7TQfKiufZCKh2xMxZpw2qZs57Fz6bV357N336xz2KVwxJFiwY9irn1VoHBKf04sfU4mt4xU6byIwpt4"+
    "wKWNfISEQ1tmlMHZirvWgbPJgbDEf6S1gJ6rk7C7jbPGgbbQerfSbLTMaLPLZbDMX6nJZKzNbbPXarHPa6vBbomFbG9b4r2O6bqD2KZl4K5t4a5v3atw"+
    "1aNpxJBcw49evoldwYtjwo5m3LF42q500qJ0p4hxi35zT2l0aZOmd7POc6/KeK7GcZuycpmtfZujk7jFhbLEg7jQe7fSarLSXarCX6vDaLPOaLLOd7/d"+
    "YqzMaK/MdLDDd4d33sGK78SE7cJ94bVx4LNw26ppy5dZ0ptgvoRMuntHwoNQwoVS3Kly4K17nHNRdGhgZGtxaZetbbDHbbHIdbLIap2vaJmpcZqpepKW"+
    "k7G2g7XJf7bLd7fSZbHQWKbFXKrDZLHNX6zIc77cXqrKYKnFbqq8coNy1bmD579/7cF806Zi2qxp0KBexJBS0ZpeuoBHv4FLvH1Lun1J6raCvJBkl3NR"+
    "joiCa4yccKC3b7HLc7XNd7XNaZ6waJWncpSgepOYka6ufLXHebzSecDXbL3YUafFW6/LXbPOXLDOccLiXq7PY7HQcKq5fo57q6R92rd24LVu6Lt39MeD"+
    "vIxNx5NZ1Z9nuYBKy49bw4VSwIRT6LSHp4RbgXpll6KcRnCFa6nJaKzMc7XVZ6S+YpepYpKla5Cfh5uaiLK4gLjIcbjQdsPaZ7zUTKTBU6nIXLbRWrPR"+
    "b8Xlar7fZLHOf7K6qbWZysOW48N/161nz6Rg2a1sp3tAz6Jr0J9uw5BfuoVUuIBPy5Zs36+HqpNshpB7bZWfQn+dYKTGZazPZ6zOX5u1YZmwXY2icJSf"+
    "g5KLkbCwgL/Tc7vUdL7Xb7/WT6S+U6jGXrjTWLTOXLTSX7PTZarDjbOyp7uo1seV3bt07MaA68WF58GFyaRw476R4LeNtotgsYRYx5dqyJlx2LuSe3td"+
    "Z3hlapmjSoyrZK/UYq7RYKrNW5u4XJOuZJSpcpScgZmZjLW6h8HQcrfRd73abrzWTJ+5SZ25XLLPV7LMW7LQXrDRbKm/f6y0xcyy1b+H5MF47MeB1bJ1"+
    "3LmB48OW4sKc6Mek4L2XxZ92xJtx6L6U0raLjotsYnx5aZ+2SourWabLaLjZabTTVJOyW5OuYZWtbpeldYqJkLGzebzPc7rYdbvbcLnbXK3LRZ24VrLO"+
    "VLHNV7DQXa7SYqrKh62zwL6g6tCX37px3bhy1LJ12rmD5sie69Cv276gpodl7cqi3beMvpptkXFEm4hrc3x7apWsK3GTY7TTYK/NZbHPUpW2WJOxZpux"+
    "a5WgeoqHma6udbbFZrbRa7TYabTcXLDTQZ67Ta7LTa7MVrHSXLPZYqvNl7nA1tGz17yE1LBp3rdz37t+4b+H07WLxKeGu6CC17mX27qRpYBSsYxbvZhy"+
    "i3NlbGNlTWuEPX6dZLPQYK3IX6XHVJS3Xpi0X5OobpOce5OVjbe8abTFXLTSXLLVZLXbY7naRqLBQaDASK3LUbTRW7XTYazKapyunrKtysSkyrF75MaP"+
    "37+N2rmIyKh558ec5cScwp93x6F2wppsuY9hl21CnYRocXl5NF50YKG+W6jEY7DNYKvKXJ6+ZaG8Wo6maY+hf5CTi6qscbbGW7bRW7jeX7fcYb3bQaK/"+
    "QKLDTbXVUrnXV7jXW7DRXqPCcp+veol+sqmF0ruKzK16yal2786Z27eHqYdazKl/w5xwrINXg1osx5xwrpV3SE5MI0xgWJezYKvIZLHNarHPaarGWpSt"+
    "aJmwb5KidH1+h7G7bLnQVbfWVbjeV7XaWbnYO6C9QKTESa7MVLbRW7jVU6rMYK3QcKW8hZmUuK+O3cWM5MaI07Fz0K10zax607CEn3pRq4Na37mNuZBl"+
    "imdFZFpQU2x7R32YaazJZK7KWKHAZKjFWpm0Ypu2ZZWrcpGcgYR9k6akdbnRW7jUU7rdVLbcVbPVTa7KOZy5TK3MTKnEYbnTYLXRZLTVbrDNg6eutLSb"+
    "5M2Z3L981LVyy6hszq16w6F1km1F17CJ4LqPp39VhWNFaWNcepenZZu3bq/Nc7jVVp27Vpq3RoahV5KsZJive56qiJGMj660arfUWbfXVrvdW7nbUqrI"+
    "S6K8Q5q2WKvJabfQdLzScrrRc73WcrDEnLq23dKt5MKD37903rxzzalrzKl00K+E37yWpX5bnHJLjWQ+hWpTfIGBk7vPY527YZ69YZ26Vpi2NXeTNXOO"+
    "NXOPQHuVc6CxgZWWga25ZLbTVbLRULHPSKG9PYulSpOsYafEfcHfe73VjMzhgcTca7PMaam8gaOgwLiV07F2yaZfzqliz6lts49ey6qBtJBun3lZuY5p"+
    "eFIvq5yLeY+Veq/GZ6jFbqnHQnSUUo2rZqO/bKnFY6LAUZGvW5CoY3d2i6u0brXQVqzJP5u1TaW9bLXLldjwfbvXfLnWi8bbicTYf8LYZrLMY6rAV4KF"+
    "pKeRwad6yqRlz6dpvZZhroldr41qn3xelXFTZzwXxKODo6SWdp2mb6/Jba/ObqfFRXWTYpm3YZq3YZ28YKDCZaTFaZmvXnp+hLG/Z7LOY7nVZcDZdMzh"+
    "c8PXdLvQc7XPba/LgsPaZKe+abPOWq3LUZ65S36LiZaPt6OHxZxpwZVivpNmqoVehmNDZEIlVTIVoXhVyq+Rho+Ec6Oxaq7NXZ7Ab6jFQXSQWo+uXJGw"+
    "WZGyYqHGTI2xUoehVHV+d6y9Z7bTYrfUYrzWacHXYbPKXqrCXqnEZ7TSbLzXW6zKYbbXSaPFRpe3RXuPZXd7k4N1sohktolhmW1GTicLOhYDSSULb0ou"+
    "wZ15mYVnTV1Ud6u9VJi5ZaXCYJu1M2qGa6HAWZGwVpGzU5G2U5C0VYmgSWBkcpmrX63IWrTRZbzYWbDNU6TGTqHDYbzbV7XVYbvaVKzKX7XZUqfMU56+"+
    "SHiNTl1kbF5YcEo3VysQWCoHVCgJSiEDWzMWVy8Rh2VEjXxhfY6GcqO3WJy9Za3FUZKrNW6OXJm5arHSWJ/CQHygUISYT3d+UmRlTHWGUaC7WLfQXLrU"+
    "UrDMTKfHT6rMWLrbSarLWbjYSKPEVq7ST6LIWp6/MVltHCImPCYaVy8ProFYu4xbjF4xuIxjuY5mpXpRimNAlHpdj5GEfK3GUZW2VJ+5RIagK2KBXZm7"+
    "VJ29TY2xO3KQUYGTPWBmSlhWK09cVJyvXbjOUq3JT67OW7raRqbHT7LVSKnMVbTXQqDCUqvQSp3FUo6tLEhYIxoZTywZt4tf16dyw5BUm2gwzp1ss4NS"+
    "t4dXkmRAmHFPjIyBf6S1XJy8U5+7RYiiMWmHPIChS5W2RISmFEdkRW9/OlZXSkU5JUJKZ6W0XbLGTafCUrDSQ6LDVrfaSKvPSajNT6/SQJ7CU6jRTpvC"+
    "V5CuPFNhKRkVWC8ZyJlq1KFpxY9QrHg9xZJds4FOu4lWhlQvi146o5mHjKm2YaC+U6G+SIulNGyKWZe5QYqrSIepDDxYSG58N1BOP0I6QldYaqOsbbvQ"+
    "Q5u7XLnbSajJVLbYOJq/VrTaRKTHSaXKXLHaU53EYpa0PExWPiMaXy0Rzplj5Kps05dZ1pxk3aV0oWk6ll8wjlcxiFIluJp8laSnXJizUaC+SY2qMWmH"+
    "UI+yNoGhPIKiEDtUN1VgNUQ/QTstSkU4XH9/UJOkWrbYT6zOT7DPPqLDTa/UV7jbRKPFSqTIXrLaSpa6ZJeyPUlRXzEZfUcbuYJLwYVH7K9xxYlS4aZ4"+
    "nGE2f0Qag0gfoWQvwYtVoqWgV46kTpy7TJCvPXeWPn2iKXSWPYSkNGSBDys9LTo6SjsoUEo1bpCTW6C3T6fIUKrLR6XBR6jJP6DDTa7OSaPFR6DCRpe9"+
    "Vpi4UHOBNy4lZTgbklwt4apwwIVFunw8llkghUoaai8GZCkCczYJyotOqW0utJd2ZJipWafEQoemLmqLN3edI2+RQoioOmeDGC49O0A9RzopY1A2a3l6"+
    "XZasYrXXTaG/P5W2TafKS6rJU63MTKLDYLTZQZK3V5u6PmNvOjQoZjsbrHZC2KBh1ptWxopFik4SmV8qk1krnGE0r3NA46NhqmwowJ94iaKiWZ61PYKj"+
    "QHyfPX6jIWyOS5GwKlZwIjZDQkQ+Py4YaFk/jqKggbrQY7LOQ5WyUqLFVqrPUa/MTqzIS6TDW6/UQ5K5UpG0QFtuNyofb0Qd2Z9k0pNS4KFe0JBPrm4y"+
    "vX1F1ZVfs3I9qWgv459eq2gquI9pjJuUW5qrRYyoTourI1p+W5e5GVt3PHSJH0FNLzc1Ri4Xc2xTgp+ibq/EUaO9TJ2+XKvST6XIWLjSSajEQp28WKzQ"+
    "S5rCS4isSmJ1PiwgeUsh46Vot3Y04qFhzYtNsW8ztXM456VtoF0mpmIm66ZluXU5wJRtoqyjYZuqUpexT4ypKV6Aa6HDDkplPHOGIUJLMzkzQzEfaFc6"+
    "k6aha6WyVKW9V6vMWq7XU6rQWbbTPpy4TqXGT6HHQYmvYY2pMzU2WjcX1Z5ksHAs0pFP25pYwH9AtXM2w4FF05FXxYNJqGIlzodFzIZLrn5YnqWaVIuZ"+
    "VpmyUYqnKl1/VYusCUJcOWx+KkhQNjgzQzAdg3Zcgp6ZZai1WK3JY7riZLnkV6/VUq/POZa1UafIW63SU5u+ZI+oNDQyaEUf2qNkyYlFvn054qFfyYhJ"+
    "m1kcx4VJx4VKwX5EsGkttGsqxHxBqXhToqedZZmmWZmyTISgMWOEQHaVEEhhRXSGN09YNjUwRzIefGRBmKaXcquzVKfEXbXdV6zVWLLXUK7PUqvNY7Xa"+
    "WafMUJW3WYKYNzcvd1Mn4Kdl7q9ovHs13ZxYx4ZEqmkpwH5B2JZasG4yq2MoqWEiuHM5q3xWsbSrYpKgXJmyToSgOGuKOm+NGU9nKVtwTm57MDY4Vkc4"+
    "nYxpjaaaa62+VarOWrHZUqfOVa3RSKXGUavNYbTYT5q+V5CsRVhdUjwdg10t4qhh4KFZtnYv3JxVw4I+tHMyoWAg1pRXy4lNqmIqpmAkzIpTn3JOq6+n"+
    "ZpalUo6qSoKeT4SgH1NvRnyUHUleUWt4Nzk7VkU1mZN0laWUYp2tVqnOVqvSYbfYUqzNSaXHVq/RWavQSJS3VIymQ1ZXWkMf06Bd4qRb6qtisHAo1ZVO"+
    "vn05tnU0pWQkxIJF0pBToVwlllMayIpVonhWoaaia5uuW5i2R4OiSYCcIFVvUIOcGkRXUGVzPDo7WEQ0mIxqg6SiaJ2tW6rQU6fOV6zMS6bFR6PFXrPX"+
    "U6TJQYyuTYSdQ1VVZUwm3Khh4qRZ5qZepmYeyopDx4ZCyIdFp2YmsnEy3pxfundBpGQuz5Jgq4RmnKOhcKG2Y5+7QX+fRXyaJ113WIqhG0NXUGJwREtS"+
    "PjAoloNgh5eSbKS6XK7PTqXGVbDNTKfFRqLGXLLVUJy+SZOzW4ujS1VUelkz5qtl6qla5KNUoWITyIg/yolFu3o6qGYsoF0lw35IyYVOm1wmrnBDqn1h"+
    "l5mQf5qcW5iqPn6ZSoOeNG6GWZGpT4OaIUJTO0JGQjMmmIFgl6Cac6W4X67MTKbFVrHOS6bFTKjPX7XYUZ7AVZSzUX2XPEI/hF845qpm3Z1O0ZJDs3Qm"+
    "tnct0ZBNs3E0p2UrxIFMllMfwHxDrG03oGE2qnldoIJuiqKeY52qRYObUImkPXmSN3OMTYKcGz9POEBCRDUmmoBju8C6c6G0ZK/PU6nKVq3MSaLCTKfO"+
    "UqrOQ5G1R4alUHqTNzk0pIBW2J9b0JJF25xPsHEksHAo0Y5MunY5vXtBuHU/kE0ZzotSnl4onV4yrHlZoX5morOrbaSvVJGqUoynQ3+XKmZ/UIafH0NT"+
    "Mjo8QDEi2sq31dbQd5+zaq/PWavNVqvMR6DHU67WV63USJa7TYmnUmBrOzgxvplu1J9c3Z9V05RKsG8ntHEr2ZVUsm4yr2sypWEql1UfwH5DrW01lFIl"+
    "pmg/pHxgm6GVX42VToeiRHyaM2yHQHyVXJKrFzpKNz9CLyokzrums8HFcKG6b67MY6/QWKrNSqHHUqrQVqnQSJW6Vo2qVlpiQzYrvJRmu4ZB36Na5KVf"+
    "vHs2rmsp1ZBSo10iq2YtqWYvlFQdrW0wt3Y+lFAiq2k/r35dqqSTeZ2jV42nNWqLJl97WpWvS4CaGz5PLEJMMi0nspqDsrq6dKG1cqvFZKzMWKfIVafM"+
    "ZLXbW6vRUJy/Q3SNOTM3lHBN2ax41KBWzpNM6KlmvX47mVQV1o9UrmgtpmMppmMsiUsSlFUXyIZOqWYysW1AsHpUqJZ/c5CSYIuaI1d7Vo+tXZiyYJav"+
    "RnSKJz1IMy4oqI5zvcK8faW1bKzGZ67KXanIV6XFZLHTVJ/DUZm6UHmQTDs7toti1aRrwYxBypBK1pdXuXc6l1EVyYFHxn5Er2oxvXtBnF4jllka05FY"+
    "t3Q+rmk6qG5EjHNYlJSFVXyKTX6lWJGvToqjUYqjQnCGLkRONC8pxLahx8rAfKGraKa9ZrDLXKfEUp69V6HCWKHCWZ28Wn+SUzw3xpVqzphdypJGxo1I"+
    "4aRlxYRHjUcMyX9GwnpAol4lyohOq24zqGsryYZMwXxHqGIxrW9Cl3dal5B+U3aDaZnBbqfGbanCUoukOmd9M0lTNDw9sJhwsraih6Cabq7BYbLPXbDN"+
    "VqrHVaTDRoyvM2qHL1JiTzsjx5ljz5dO05tO4KRc3Jxdm1YcmFIZtG0zxn9EsGouxYJIrm03sHE4lFMZyIRKtnk8s3g/pGo5m4BmiJ+hZ5y4Wpe4TpKz"+
    "SYCdRmp6P1dePT4zmHhGr6iLgKWqcam8ZbTSXLDMWa7LYLDPXKTHVYupVHaEeGNE0aFn3KVc46xgxYlB2ZhYkk0Ukk0Vt3E21pBUvHc7r2wzv31JrWw3"+
    "nVskzo1RxoxMpmsvqGw3k21QfYiEUYGURYCbUJK1UYOiUnuTRlhcQj8wpn9Ns6SEgJucbp2sZKvJU6LBUqPBVaTDWaLCZpy2cG5ieV4/1qRp1Z5Vy5ZK"+
    "0JRM3JtboFsim1YeqWMo1I5SwHs/mVcdyIZSs3E9rWw2w4FIw4ZItXs8j1YgkmdHg394gpSVXo6hVI6vUoGgUXeRRFVcQDsts5FotqCCmKiobKG5YaLA"+
    "VKDCUaHAVaG/UZq3Z5uxb2laZ0om2KZo2aJY4KhexYlB2plZq2YtnVggsGov0o1RvHg7jkwSxYNPunlDr242qmkxx4dMrnE2jVYfl2ZCfFU8b2tkUXN6"+
    "VImiTYKdQG2DO1JYO0VAt5ZyzbWcsLq7d6a9X6XIXqnOUKDBYKrIYabCVIKXTkczgWM7y5pZypFIzJBHxIY+15dWm1cemVQdqmQqzYdLvHg7lVMZxoRQ"+
    "yIVRq2gyk1Eby4pTsHE7hE0Wq3NKjlk5gWdVhZaPWn6DNWh5P29+OVZXM0M72buexLuxrLO1cpuxY6XIVJ7CUqLCYqzHYaK8UHmJj4RsyqJo06Ng151V"+
    "yopDu3w11pVVnFcelU8YsGovyoVJwXxAl1Qbw4FNyYdTrWozmVkkq2w3o2UwgkYQuHpNomQ9h1s+oJmGhpaNQGhuOGRuM1lfKDct2L+lycG2nbC6cpWp"+
    "Yp/AVqHFRpO2TJawLGR4Jk1boJF3z6NnzZtXzZNKwIA5u3s1zYxMmFMajEcQpmAlyYNHuXQ4sW41q2k10o9arGgvm1wnm10qq246i0sXtHM/mVYpkFky"+
    "lGZCm49+Xm5tT2drOVFVMDMqzLqoy8K3nq60dZWkZp+7Ro2xN4GlP4qkRH6QSnJ9s6GG0aJk0Z1X3aNZzI1Htncx05JSrmkwlVAZqmQpxoFEwn5Bt3U7"+
    "omArxYJNunQ8oGEsm14qsnRCikcUsGs3pGAtlVYql10ypYFsfHRxZ2tsb3l8ODAn08Grwr+5s77AZZCkXJ6/PoWrUJy9XqjEXJOkjJaNrpt826pr1p5U"+
    "15xTv345y4tH1pVVpmIpnFcgpF8mx4NGunY6t3U6lFId0IpUu3U+qGk0qmw5r3A/g0AOrGc0qmc0l1cpmlwwlmlSiXdzaWRlX2JlOy4lw6yOw7OgkqKk"+
    "ZoqXWp7AXajQYqvPb6i/aJOglpeDxZ1iyZVQ05dNxoQ9ungxwH87xIJGo2AolFEcpGEnx4VIvXs8nFoejkwTw31JunVAu3hDqGUxsG46gkAOr28+mFgn"+
    "j1EgklowlGRGZ1BFQjs9Qz0+Tz0xrJBoqZRyi5iOXpWoV5u3Y6rJbqvAc6S1foqCoph/1aZp2p9S1ZpO0JJKuHgywYA8w4FGkU4ZhUINmFYczYtOung7"+
    "oV8jj0wUx4RPuXZBvXpGr205pGIuhkQSwYFRqGg4oWExjFQpeU4sW0g2SkZAPDYxUT0sq4hStKV/l5+KX5elWaO8Za3FWpSkY4CCfIN2u5Znwo5R2pxQ"+
    "1phO1ZVOvX45z49R1pVbn10plVQenl0l1JRXuXk7qmovl1Yew4BLvHlEuXdDqmg0llQgfDoIrWw8lFQkkFAgkFgrWjobTTceRToqUkAuWEAotZJavKd7"+
    "epSRZpysV526YJ61WY+hXnh5qZqAw59z1JxY1JpQ0JZNyIxHt3k2woNGuHdCmFYkkE8bklEbzo5TsnI4rm01ikoUw4JMtXQ+sG46qGYynVsoikgWpWMy"+
    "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"+
    "qWgoqGYplFIYpWMp0pBVuXQ5o1sjl1AYiEMMkU8YnmEqh0wUfEUNwIY5y5FE2Z9TzZFIyotE3ZhUvnUxzINAxoE8vX43y4xF1JFMzYhEpFgfjj4Jk0cM"+
    "p1sftmwr1o1K2JJOxX88uXU0omEglVQU6ahkt3YytnU1o2EkmVccomAk0Y5SuHQ4rGQqn1kfikgPl1UdnmEoiE0VhU4Vx4xAxo1B2J9U1JxR1JZNz4tE"+
    "v3Yyxns3xX85yIdAyolB0I1Gs2smmEkOm0sSoVIYv3QzsGgk0oxG25ZQzIdCsW4qmFcVrGso4aBcy4tEtHMxsW8xpWMnllQY1ZNWqWMoolshpF4jjEoP"+
    "mVgfmlwjjVIYf0cNv4Q60phO3KNZ1JxS259V3ptSy4Y+x303z4lBwX81zIpAwHoyo1YRmkkK04JF3Y5OrGEdxH431I9H4Z5Xx4Q+sm8qm1oWsXEs2JhR"+
    "15dQsXAuuHc4rGotl1UY15ZWsGsuq2UpqGInjksPmloerXA1nmEohksRxIlAzZJK3qVe0ZpU2p9W5qhdzYc/wHYv1Y9HzIc+x4M6vHQsqloV34xMzHo7"+
    "xHUzsGcg0ItB0pBE1ZJJt3QttHAqllURrm4o6alix4c/y4pGsG8vmlgbi0oKzYxKvHc4rWkso18ipWEkm1ses3U6m18kj1MawYU/1ZpW2aFe1p9d2qFc"+
    "3J5SvnovxHsy35dN15JH4JtQ35VM3I1G1IA/vGkotWYjwHcv5KBV4J5S3ZtRyodAxoI8oF4Zt3cw4KBY1JRNvHs3tHMzsG4xmlkZ15ZUtnEzp2MkpGAj"+
    "sW8ymFgbpGYpr3I3l1sgx49V2qZp0p9f0J1c2KFgw4ZCtHUu25hR4p9V3ptQ25dM2JJJwHcvvGoovWoqv24t1IlF4JlT5aFa4JxVz4pFx4I9p2MiuHc2"+
    "4qFd15ZSq2oqrGosqWgqlVQT46Jhq2counY3sW4xrWwvqmovuXxDqGw0n2Mt26dy06Bo0J5i0p9e0ZxZtnw8yo9L4aVd4KNY5adc4aBW1pRLuHQtzYI+"+
    "yn05zYVA35pU1JFK2JhR359YxYQ9t3Qxn1sfuHQ46KRlyIRGu3c7vHc9o18jnVkbyYZHxYRDunk4q2stwYNGoWQptHk/tXpCq3I70J5u1KJu0Z9l0Z5e"+
    "36pnwIpJ4apn36dg26JZ4add255V2ZtRyYlBz4xFyYk/251U5KhezpRK36dc0JZMvIA4rW4rmlgd25lc56Vo25hctnM6tHE5p2UrlVMX5aRizY1KsHEx"+
    "x4lJvH9Bu4BCl10hvYVKmmYs1ah9yppq1KFq16Rl0Jta1aJh26hn2KNf1qBY4alg2Z9W2JxU0pZPx4xDyZBF4qpf055T0Z1S4q5jypJKun85uHs4pmgs"+
    "1JZX4qRkuXs9xYZLu3tBvX1Cn18h15hW1ZZTwYRDw4dIu4FCtXxBoWkvp3A3nWoz1q+Iz6R406Rw1qRp1qRl3alt2aRm2aRi3adh5q5n46lj5Kdj1JdU"+
    "0JVPyY9I4ahh0ZtV5a9p4qxn1JpYvoFCxIVHtXU40JBQ3Z5cyIhJxIVHsXE0snI0pGQk3J9f1Zha1ZlcwYVJs3lBrXU+ll8plmEsqn9Qz6uJ0qyI1KuA"+
    "1qh21qdt3Klw2aVr1J5gzZZV05pX05hW15tZ1plZ4KNk1Jha3qRlzZVY7LZ65a1z1JhiwoVPuXxFqGctwoFF5aRn2ZdczItRxYRKtXQ4mVoetX1DyJJZ"+
    "1aFpoW05nmw5pnZEr39QwZZpyKR9yKeKzauM0KqE0Kh50aZx1aZt0J9lzpxf1qJi055czJVU0ZdXzpRV1ppi1ppk1J1n055o4a56772LypdnvYlawoxd"+
    "nWMzvYRP6bB71ZtouoBPsXhH0JZksn1Hm2w6wpVi0KRysohYupJjw5xxy6R7yaV7waB8xKaLx6eLy6mFz6l+0qp51apz5bh978GF78CA3q1r3Kloy5ZW"+
    "0Ztc0pxhz5lnypZl5baFs4dXmW9CnHNIuY5ltIlgr4RZtIlc4LWIyZ5xrYJXm3BGsIVavpNmr4laxKBxx6V3v55zwaF4waN8yKuFyKyHya2N"],[6,[[245,308,310],[248,305,311],[251,302,308],[256,294,301],[263,284,292],[268,282,286]],1,"YlY+YlY+YlY+Xlc9Xlc9Xlc9PDchsqGHsqGHeW1VeW1VX1g+X1g+UUw2vKaOvKaOvaySg3dfYFk/YFk/d3Jcv6eNnohwcF9FUUUtYFk/bmxVXV9Jx62S"+
    "noZsd2NKXEwyTEAoWFE3aGZPyK+QnIRodWBFXEsxVUcsSD4lRT8l0LiWp45vcl1AZVE2XEwyU0UqPDIZ5tCr2cGdqpJufWZEZlM1YlE1VUUrx7GMuqJ8"+
    "rpZwdFw2YUsmYE0tV0gru6N9moJcgmtCbFUsX0gfXUceXUkk4cmjsphzemA7YEgkZlAralYzZlIx1byTq5JqclsyZk4qZE0tcVw9ZFI669Cl4sqesJhs"+
    "a1MtbVY0cl0+b1tC9uCx6dGjsppud18zZ08ra1Q0Yk0yvaZ659GirZdoclsvXUYcb1kyVkEigGs+2MOU+uW2Y04hZVAlb1kydV869t+2cl0yrJdqrJdq"+
    "Xkgfemc/c1881LyQ2MGXXUceWEUbTzwUWEUdbls6wqZ3w6h7vqZ6RzMOSDQRTzsaVkMlyal2vZ5vuKB0clsyPikKSTUaUj4lz7B5xKZ0wqZ3rJFkc1s1"+
    "SjUaUTwn4sCDy6ty0LB9y69/lntOZkwpVkAp5MCCxKRp0bJ80bJ8yap7f2I2XUMg6saI6saIyaluyqt1yqt1tJVmcVQo"],[6,[[245,246,248],[248,245,251],[251,248,254],[256,255,262],[263,264,272],[268,270,274]],1,"PDchXlc9Xlc9Xlc9YlY+YlY+YlY+UUw2X1g+X1g+eW1VeW1VsqGHsqGHd3JcYFk/YFk/g3dfvaySvKaOvKaOXV9JbmxVYFk/UUUtcF9Fnohwv6eNaGZP"+
    "WFE3TEAoXEwyd2NKnoZsx62SRT8lSD4lVUcsXEsxdWBFnIRoyK+QPDIZU0UqXEwyZVE2cl1Ap45v0LiWVUUrYlE1ZlM1fWZEqpJu2cGd5tCrV0grYE0t"+
    "YUsmdFw2rpZwuqJ8x7GMXUkkXUceX0gfbFUsgmtCmoJcu6N9ZlIxalYzZlArYEgkemA7sphz4cmjZFI6cVw9ZE0tZk4qclsyq5Jq1byTb1tCcl0+bVY0"+
    "a1MtsJhs4sqe69ClYk0ya1Q0Z08rd18zsppu6dGj9uCxVkEib1kyXUYcclsvrZdo59GivaZ6dV86b1kyZVAlY04h+uW22MOUgGs+c188emc/XkgfrJdq"+
    "rJdqcl0y9t+2bls6WEUdTzwUWEUbXUce2MGX1LyQVkMlTzsaSDQRRzMOvqZ6w6h7wqZ3Uj4lSTUaPikKclsyuKB0vZ5vyal2UTwnSjUac1s1rJFkwqZ3"+
    "xKZ0z7B5VkApZkwplntOy69/0LB9y6ty4sCDXUMgf2I2yap70bJ80bJ8xKRp5MCCcVQotJVmyqt1yqt1yalu6saI6saI"],[16,[[246,276,280],[249,273,282],[254,272,283],[259,270,285],[263,269,286],[270,271,284],[281,270,281],[284,268,283],[287,266,289],[298,267,290],[305,269,285],[307,272,283],[315,272,283],[326,273,284],[341,276,284],[347,275,284],[350,277,285],[352,277,284]],1,"SjohSjohSjohSjohUEAnUEAnUEAnUEAnWkgwWkgwWkgwWkgwYE42YE42YE42YE42eWdRSTkgSTkgSTkgTTwiTTwiTTwiVUEmVUEmVUEmXUgtXUgtXUgt"+
    "Yk4zYk4zYk4zTjohTjohUkIpUkIpUkIpWEctWEctZE80ZE80Y04xY04xXkYqXkYqcVk9cVk9cVk9fmlOfmlOk39kTz4kTz4kXk0zXk0zYEwxYEwxXEQo"+
    "XEQoVz4gXkUnXkUnc1o7c1o7xq+Qxq+QqJN2jHthMiAKPCsRPCsRTjofXkksXkksYUgpYUgpY0kocVc2cVc2eF49eF49eV5Ab1g5b1g5ZFA1OCYOTTke"+
    "TTkeY04xdV4/dV4/bVMybVMyaUwqe148e148e148e148Y0Ykclo4clo4fWVJPSkQRjEWRjEWUzwdUzwdZk0uak0rak0rbE4qeVkzeVkzbU0nbE4qbE4q"+
    "Y0kmY0kmXUQmNyEJNyEJRi4SVDsdVDsdX0UkZ0knZ0kndlYwi2lDi2lDkW9JpoZgpoZgeVw6Vz4fVz4fRC8URC8URS4PTTQVTTQVZ00qnX9bnX9bzKyG"+
    "2riS2riS3LqUxaV/xaV/gmRAWEAecVw9OCYQRzIXPicHPicHQykIZUkksJNrsJNr68ui68qf68qf5sWcxKJ8c1Uxc1UxTjQThm9QOigSOigSUj0gVj8d"+
    "TTQMblMoblMo07eI68yd2rqL3LuO3LuOqIZgdlUyXT4hX0QnX0QnMB8LNycORTARSDAKTTQLTTQLfGEy5cmX/+y458eWuJhpgF82gF82akkmVzYXTzIU"+
    "XEEjRDMfRTMbTjcXXkceXkceVj4Sb1Uku6Bru51nimo3eFYoZUQZaUkjaUkjUC8OPSAANx0ATTslTTslUT0kVj8dWD8WTTIFVDgGdlgke1wmcE8acE8c"+
    "VDMGa0ohVDQORysGPCIAZEwoSDQbUT0kVkEkblYwfWU3blQjVToFVjgCaUoTcE8ZdFMeWDYGY0IVSSkARCcARSkCh29JTjkeWEMoYk4tYEkfb1gmYkgV"+
    "bFEam3xFu5xjro5VqYlQnXxHlHJCc1Ilb1Iod1szvKN7SjIWXUUpa1QyaFIjfGUvmH9HuqBnx6hv3r6D4b6E2rd958SO2biFxKRzx6h6wKN31LyQVj8g"+
    "YEkpZk4ojXZEyK934siP3sGHx6dsyalsxaNmyadq7cqS3bqEy6p3zrB+wqZ3vqZ6XUQlTDQSl35W6c+c4ceMzbN4zK9z0rJ3zatu0Kxwwp5i6MSI6caM"+
    "1LN9yal2vZ5vv6R1Y0koZUsooodc6M2W2L6B2byA4cOH1LJ1zKpt2LR2xaFj1rJ05sKG4b6Gz7B5xKZ0wqZ3blQxYkYfq45i5syT6M6R6MuP7M6S4b6E"+
    "z6tvy6VnxqBi27V35sKE4sCDy6ty0LB9y69/TTAIi29Ai29A4siN/+Ok/+Wp+tqf4r+FyKRquJFWvJZY6MKD78mK5MCCxKRpxKRp0bJ8ZUUcims8zbB2"+
    "6s6P6s6P/+Wp/+Gm2rd/0q50yaJnwppd6cGD8cuM8cuM6saIyaluyqt1hWY6b08eyqxw3sCA6cmM6cmM8c6U5L+I6MGIx55muJBT7cWH7cWH68WE3rp8"+
    "z61wyahzgWEugWEu1rh86cuL5saJ7MmP7MmP4r2G1q92pHtDqIBDqIBD/dWX6sSDz6ttz61wwaBrZUYYknM9wKJk2Lt59NWV9NWV/92ezKhqtY9RoXk8"+
    "oXk8wJhb/+Ci8cuN0a1z0a1z0a54hGo3rJJX0bNz5smF5smF1LZwz65nxqRd4bx24bx2o3w53LV0/9+k8MmS8MmSxKBut5Vnq5RexKpt2bx60bNt0bNt"+
    "xKZd1bVqy6pdy6pdy6dblW8o7MWE/9me/9me3LeDp4JVk3JHnINN28GE2r152r15vJ5WvJxR1LNmwqFUwqFUqoY6gFoT6sOA6sOA6cKHupZihGI0hGI0"+
    "qo9YzLBxz7Frz7FruJhPxaRX0q5g0q5gvZlLoHwuhmAXhmAX5L97yKRomHRAmHRAbEseya5307V307V3xqVgvppQ2bVn2bVn2rVlyKNTrYg6rYg6poA3"+
    "78qGupZcupZcgF8sXj8TvKFs2rx+2rx+yqhhwp5S4r1v4r1v5L9v065e065eqoU1t5FI886K886KupZcdFQhUDMHvKJvvKJvyq1x1bJuyaNYyaNY5L9x"+
    "6MNz17Ji17Jin3osvplSvplS8M2Lso9XaEgXaEgXxrCBxrCB6M+X2bd3zqlizqli5cF36cV56cV52rZqoHwwoHwwzahi99WVpINNpINNXD0O2Mmg2Mmg"+
    "6tak4sWJ4sWJ6smG7cyF7cyF/+KZxKJalXQtlXQt3bt7+tqf+tqfmXtHUDUI4ty44ty41sue28aR28aR6s2R7dGS7dGS/OCfyaxqyaxqp4lJ4sWJ4sWJ"+
    "79Sdh28/V0AXxMOurK+UrK+Uwb6b39Km8t6s8t6s8Nyp9OGpz7qBv6pxv6px6tWg4s2ejHlRjHlRVUIixcrDw8u8ucWxwsuwwr2dwr2d2M+o2s6k2c6h"+
    "xrqKyLqL3M2i3M2iwbOMcmVFT0Mpe3BcmaWjmaWjprexqL6yssOzs7ukxsaqwsGiuLWUramEsKqGrqiGioNmWlQ8X1pHm5eLeHVseIeOip2hnbW1l7Sw"+
    "p8G4pbWoq7alo6iRrLCVwMOmxcWrs7Kdiol3pqaa1NXNnJ6ZZW5ptMDMqbvHqsfNtNbYnb26s8S6rLqtpbKhqbWhoKeVmJyNgYR5pqmiY2lpT1hXSFRU"+
    "anZyl6m3qsHPtNLdkre/kbS4j6Wjl6qmoa6kjJiMZnBlZnBoZ3BtOURGCxYaPEpNPEpLSlFJpsDRqsnbuNzspsvbncHNhp+kjaKlLjw8FyMfOkdAFSQf"+
    "HCwpHCsuUWBlAQ4XNEFKISwuO1hqQ2Z5Z42ggai5a5GeYHuESWBoAxIXCRcaCxkZN0pIj6OiTF9jhJedHy06go6aMD9GXHmLao2ga5SmbJamfJ2mdpOb"+
    "Zn+GW2xzVmVsdoiMm66yXnN4Q1hdjaCnQ1FetMLNN0ZNgJ2vjK/Ct+HxrdflosTNr8zUrMfQeYuVW213lKixtsrTQ1xjd46Wd4mVRFRhm6m0QE1VbIyb"+
    "l7zMgay8iLTBhaewka+3QFtmJDpHV2p5s8rYobjGd5OfdI+aXHB7PE5aqLbBVWJqfZ2qsNXlhrK/d6Owi7C4bY6VPVllP1lov9jsrcjbUm2AnLzLf5yq"+
    "SWFtLkJNtMLNZHF5kLC9os7btuTxlMLPjbS7VHl/cJCdhqOzsc3jdpWqjq7DpMXYnb7NPVhjM0lUt8jSc4CIVHR/i7fCgK67m8fQa5acWoGGmbvHp8bY"+
    "lbTJKkphrM/jlbjLl7vLSmhyJkFKvs/Xh5adrM3Wc52pbp2njbzEeqeqpMvSud7nkbHANlVqNFRpocbZoMXXZoiSR2hxO1hgrcDHv87VqcfPirW+oMzX"+
    "kcDGiba5l77DV3yEgKCtJENVlbTGocXVlLrHXH6HQmNqiKGmvNDXlKWsdJmimcHLmcXOlsXLf62tJ09Pg6aqIj5KkKq3psLOoMDLnL7IUXJ3MVBTdI2S"+
    "wdXcOElQj7G6t93mg6+4hbK3cJ6chKiopsXIRWFln7a+kqmxpMHHnbzBfp2gHDo8FjI1a4SIUGVqb5CZpMrTl8PMkb7DlsC/nLy7S2doW3Bzbn2AobCz"+
    "vtDSmrKyepSVOVNUGjQ1WnN3qL/FRWNrmsLMirW+gayyfqamME5Mb4WD2OjnkZ2bws3Jws7Mr767pbi0OU9NFywtEicoV29xfKGqiLC4cZylWIGHNVxb"+
    "mrSxrL+9j5uXcnt23OHbztXOusS8sL22h5iSL0JAECQjZ3x/fpuha46UeJ2lh6qum7q1t8i+kZ2PV1tKvb+q4+HM4N7J29rGv8CukJiNPklDHi0qHi4t"+
    "obO1pr7Ak7GziKKfjZ+Tp6uSXFs8enJL3tOm39Wk4NWn08edzMKetq+TenViQkI2GB0XipqZcIaDiZ2UoaqXq66RmJRvV08hb18rq5tfuadn5dOV/ey0"+
    "3cyes6OBcmZOQTstICEZo7OpuMW0rbGWmpZxmpZxtal/sKBthHE2iHMwwKllwKll/Oek//O41cGPoI5qZ1k/PjcnwLyZwLyZyL2Q2sqX2sqXxLB1qpFO"+
    "qpFO1Lpw9tyS9tyS3cJ7/eOm/eOmxq97lH5XYVA028+l28+l8+Ku3ceN3ceNw6hl0LBn0LBn0K9g07Jj07Jj+tqP/+Si/+Si0rR+mYBXYUwvz72Pz72P"+
    "89qh8NKS8NKSxKJbyKNTyKNT37lm3Lhk3Lhk8Mx+/+Ke/+Ke38CHp4pgZk8w07uL07uLxadr+NWT+NWT8cmBy6BRy6BR0qhU3LRf3LRf8818/tmT/tmT"+
    "5sOJro9jalEyy69/y69/27h+/+Wk/+Wk27FpsYM1sYM1y5xKzqFOzqFO6L9v/9iT/9iT6saMro1galAv2LuP2LuP2LV98cmL8cmL2axor4E0r4E0wJFB"+
    "yp1Myp1M6L1v3bVw3bVwzqpwmHdKblQzzbCIzbCI0a152LB12LB1xZlYn3Aon3AonnAis4U3s4U347dsvJNRvJNRs4xVhGE3Z0oqvaN+vaN+0rKDx6Jr"+
    "x6Jrr4ZIi18Yi18YgVMImmwfmmwf1athqYA+qYA+pX5HelctZUgorpZ0rpZ01reJy6dzy6dzoHg7flMOflMOckYAfVEGfVEGvJJIu5JQu5JQuZJbkWxA"+
    "c1Uzp5Nwp5Nwz7SF0rN90rN9on5Af1cRf1cRckgAZz0AZz0AqX81165s1q111q11soxfiWhFt6WBt6WBzbWF3L6I3L6Iu5lamHIrmHIrhlwQdEsAtYs/"+
    "tYs/3bVw4Lh94Lh9x6FylHBMxLSQxLSQ1b+O5MaQ0a9w0a9wsIpDonsuonsuoHcn0ahZ0ahZ1apl27F127F10Kh3kmxHx7WN28WT28WT48aO1LJy1LJy"+
    "tY9Gto0+to0+xJpI4LVm4LVmz6Nc16ts16ts0ql1jGc90r+V2L+J2L+J4sWJ4cB94cB9xZ5TvZJDvZJD37Be+st5z59Tz59T3K9r27N427N4lXND3sme"+
    "07qC07qC5siM6smG6smGxJ1Su449369b369b9MRwz6BQz6BQ269m2rJ02rJ0lXVC4s+lybJ848aM48aM8dCNxJ1SxJ1StYo72KpV2KpV7Lxo0KFR0KFR"+
    "2q5l2bFz2bFzlnZD4c6kw6x43L+F3L+F7M2MyKJZyKJZsYY3x5hGx5hG47Nf0KFR0KFR2Kxj2LBymHhFmHhF4tCox7F/1LqB1LqB48SEz6liz6lirIM0"+
    "q3wq0aFP0aFP0aJU1atj1atj1rBxmnpHmnpH6Naw0buK0LWA0LWA2bt91K9pqoA0qoA0kWISuos5uos50KJU06lh06lh1a9wnHxJnHxJ0LuO0LuOzLJ/"+
    "1LV81LV82bRwrYY7rYY7iVsNrn8vrn8v0aNW0adf0adf1K5vnn5LclsyybOKybOKxq5+0rV90rV92rd3to5Gto5Gj2EUrH4wrH4w0aNY0aZh0aZh061v"+
    "n39Mc1wz0L2VybGDybGDzrB65MCC5MCC0Klko3cso3csuYs+3K5j3K5j0KVg17Fz17FzpYVSeWI52Maiz7iOz7iOzrKA5MKF5MKF1a5rqn41qn41uoxB"+
    "1alg1alg0Khi1q901q90oYFOdV415NGw2MGYzrKCzrKC48CG48CG2rNytYlCtYlCuotDzaFYzaFY06tl2bJ32bJ3o4NQemM63cei3ceizbGCzbGC2rmD"+
    "2rR12rR1vpNOtYlAtYlAyJxTyJxT1q5p2bV52bV5qIhVgmtC4Mmn4Mmny7CD0bB70bB72bN12bN1y6BcsYU+sYU+xZlSxZlS1a1o1bF11bF1pYdTgWpB"+
    "48+s0baL0baLzKt2zKt22rR23LFt3LFts4dAs4dAwJZO0qtm0qtm1LB01LB0pYdTeWI56ta128KZ28KZzKx5zKx537h978SA78SAu49Iu49It4xH0apn"+
    "0apn4b2B4b2BtphkfGU78Nu+5Muj5MujzrB+47+F47+F+tGP+tGPwZZRwZZRrIQ+06xp06xp8c+S8c+SzK56iXBH7dWx7dWx1rqL1rqL3b2E3b2E78mL"+
    "78mLy6RhwJlWwJlW0qxr0qxr5cOG5cOG1baAjHFG5M2r5M2r17uM17uM4cKL4cKL9dGV1a9u1a9uvplVvplV17Ry17Ry7cuO7cuO3b6ImH1S79m079m0"+
    "2LyN2ruC2ruC78uN78uN0qxr0qxruJNPuJNP2rd12rd17syN7syN17iBmX5R9d+43sKS3sKS48SL48SL8MyO8MyOxaBcxaBcoXw4oXw41bJw1bJw6siJ"+
    "6siJw6RtfWI13sih1bmJ1bmJ5siM5siM58SE58SEqYRAqYRAoXw4oXw44L154L15+deX+deXza51gmc41rqI1rqI79GV79GV+daW+daWzahkzahkvplT"+
    "vplT6seD6seD+deX+deX48SL48SLt51szriP1bmH1bmH2Lp+2Lp+4b5+4b5+1K9r1K9r0Ktl0Ktl5cJ+5cJ+5cOD5cOD4sOK0beG3cee89el89el4cOH"+
    "4cOH27h427h42LNv2LNv2LNv2LNv7MmF7MmF6siI6siI48WJyK571sGW5cmX5cmX+92h+92h8M2N8M2N0Ktn0KtnyaRgyaRg89CO89CO8c+P8c+Px6lt"+
    "pYtY2sWa2sWa27+N27+N6suS5sKE5sKE0qxr0qxrzadmzadm7cqI7cqI6ceI6ceIxqhsuqBt3Mad3Mad0LSE0LSE1bZ91bZ91rJ2zqhpzqhpxqBfxqBf"+
    "27h227h2371+371+y6xz1buK18Ga18GawqZ2wqZ2vp9ovp9owJxiwJxiv5lbx6Fix6Fiy6hoy6hozKptzKptu5xlxqx7zriRqo5fqo5fm3xGm3xGoHtE"+
    "oHtEp4BFqoRGqoRGq4dJq4dJtpNZtpNZrY5YrY5YrpNkknVJknVJdlYjdlYjfVgjfVgjjmcujmcuh2AlhWElhWEljWoyjWoyiWo0iWo0iW4/iW4/Z0cU"+
    "Z0cUZ0INZ0INd1AXd1AXaEEGaEEGa0cLa0cLc1AYc1AYeFgleFglfWI1fWI1emI8bEwdbEwdbEwdYDwIYDwIZkIIZkIIbEgKbEgKbkwNbkwNaEoMaEoM"+
    "aU8UaU8UcVomcVomnn9Tnn9Tnn9Te1ole1oljmwvjmwvrYxHrYxHrYxHtZlQtZlQuqJYuqJYrZtTrZtToZJP"],[4,[[288,286,289],[295,286,290],[305,288,293],[310,289,293]],1,"AQ4XAQ4XNEFKO0ZMISwuHy06Hy06go6acH6JMD9GQ1FeQ1FetMLNlaOuN0ZNRFRhRFRhm6m0nau2QE1VPE5aPE5alKKtqLbBVWJqLkJNLkJNcYKMtMLN"+
    "ZHF5M0lUM0lUkaOtt8jSc4CIJkFKssnRvs/Xh5addIGJO1hglK20rcDHv87VT1xkNVJYiKGmvNDXlKWsQlFYIj9DdI2SwdXcUmVrOElQFjI1a4SIUGVq"+
    "VmlvsMLEWnN3qL/Fobm9f5SZo7e4V29xtM3Rpb7CgJicWG1uZ3x/jaaqfJibgpufUWNjYXV2oLi6m7O1LUJDQVNTaHh3jaKlJDg5aHp8anh5fpCQMEJE"+
    "fIuOucfIbHZ1WmpqobO1zNzca3l6cHp5XWtrz9/fXGprDRkZh5CPWWVjdIKCER8fLjo6bXZ1JjAvO0dFQ09PVV9eUVdVJC8rPUdGSlNQS1FPSE1J"]]
   function relief(index){
    const [n,outline,step,encoded]=samples[index],rgb=atob(encoded)
    const madonna=index===0,scale=madonna?.00415:.00348
    let prev,offset=0
    for(let j=1;j<outline.length;j++){
     const a=outline[j-1],b=outline[j],count=Math.ceil((b[0]-a[0])/step)
     for(let k=j===1?0:1;k<=count;k++){
      const [row,l,r]=a.map((x,i)=>x+(b[i]-x)*k/count)
      const center=madonna?293+.033*(row-605):278+.021*(row-246)
      const h=madonna?.45+(814-row)*scale:2.72+(240-row)*scale
      const ring=[]
      for(let i=0;i<=n;i++){
       const t=i/n,x=(center-l-(r-l)*t)*scale
       const color=[0,1,2].map(()=>rgb.charCodeAt(offset++)/255)
       const bell=(u,w)=>Math.exp(-(((row-u)/w)**2))
       const front=madonna?.24+.029*bell(632,17)+.04*bell(681,14)+.013*bell(803,21)*cos(t*29):
         index===3?.127+.017*bell(253,6)+.012*bell(266,8)+.017*bell(292,10)+.011*bell(314,9):.112
       const depth=front+(madonna?.068:.011)*Math.sqrt(4*t*(1-t))+(madonna?.009:.004)*(color[0]-.5)
       ring.push([[x,h,depth],color])
      }
      const back=madonna?.168:.087
      for(const i of [n,0]){
       const [[x,y],c]=ring[i]
       ring.push([[x*.97,y,back],shade(c,.68)])
      }
      if(prev)for(let i=0;i<ring.length;i++){
       const m=(i+1)%ring.length
       const [A,B,C,D]=[prev[i],prev[m],ring[m],ring[i]]
       const face=(p,q,r)=>faces.push([p[0],q[0],r[0],p[1].map((v,c)=>(v+q[1][c]+r[1][c])/3),[p[1],q[1],r[1]]])
       face(A,B,C);face(A,C,D)
      }
      if(!prev||j===outline.length-1&&k===count)
       for(let i=1;i<ring.length-1;i++)faces.push([ring[0][0],ring[i][0],ring[i+1][0],ring[i][1]])
      prev=ring
     }
    }
   }
   for(let i=0;i<samples.length;i++)relief(i)
   // A tall fir wreath with four blue roses and small white flowers.
   const loop=t=>[.235*cos(t),2.552+.34*sin(t),.145]
   for(let i=0;i<72;i++){
    const t=tau*i/72,p=loop(t),q=loop(tau*(i+1)/72)
    rod(p,q,.032,shade(leaf,.48+.16*cos(i*23)))
    for(let j=0;j<9;j++){
     const a=t+j*2.4,d=.041+.021*sin(3*i+j)
     const tip=[p[0]+d*cos(a),p[1]+d*sin(a),.164+.021*sin(j*7+i)]
     faces.push([p,[q[0],q[1],.167],tip,shade(leaf,.56+.31*sin(i*7+j))])
    }
   }
   for(let i=0;i<8;i++){
    const [x,y]=loop(i*PI/4),rose=i%2===0
    for(let j=0;j<(rose?18:7);j++){
     const t=j*(rose?2.4:tau/7),r=rose?.055-j*.0022:.034,z=.19+j*.0019
     const petal=(a,f,h)=>[x+f*r*cos(t+a),y+f*r*sin(t+a),z+h]
     const col=rose?shade([.23,.54,.82],.85+.34*cos(t)-.013*j):white
     for(let k=0;k<6;k++){
      const f=a=>petal(a,1+.28*cos(a*3),.014*cos(a*3))
      quad(petal(k*.2-.6,.25,-.012),f(k*.2-.6),f(k*.2-.4),petal(k*.2-.4,.25,-.012),col,.7+.09*k)
     }
    }
    if(!rose)oval(x,y,.21,.011,.011,.009,gold)
   }

   for(const [h,w] of [[1.55,.84],[1.63,.91],[1.71,.61],[1.79,.39],[1.87,.29]])box(0,h,0,w,.08,w*.92,white)
   box(0,1.93,0,.21,1.28,.18,white)
   box(0,2.61,0,.96,.22,.178,white)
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
 // Demchyshyn shrine faces the perpendicular to the street, toward its centre.
 const roadLength=hypot(10.5,82.7)
 const axes=[[0,1],[0,1],[10.5/roadLength,-82.7/roadLength],[0,1],[.831,-.556],[-.822,.57]]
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
   for(const [A,B,C,col,colors] of model(i,site)){
    let j=0
    for(const [u,h,d] of [A,B,C])v.push(x+b*u+a*d,y+h,z-a*u+b*d,...(colors?colors[j++]:col),1)
   }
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
  let angle=i===1?-.18:i===2?.085:.28,last,raf
  function paint(){
   const a=cos(angle),b=sin(angle),s=[76,58,91,84][i]
   const proj=([x,y,z])=>[(i===1?190:240)+(i===1||i===2?-s:s)*(a*x-b*z),[305,236,329,331][i]-s*(y*.985-(i===1?.29:.17)*(b*x+a*z)),(b*x+a*z)*.985+y*.17]
   c.clearRect(0,0,480,384)
   const faces=mesh.map(([A,B,C,col])=>{
    const p=[proj(A),proj(B),proj(C)]
    return [p,p[0][2]+p[1][2]+p[2][2],col]
   }).sort((a,b)=>a[1]-b[1])
   for(const [p,,col] of faces){
    c.fillStyle=c.strokeStyle='rgb('+col.map(x=>Math.round(x*255)).join(',')+')'
    c.lineWidth=i===2&&col[2]<.83?.17:.65;c.beginPath();for(const [x,y] of p)c.lineTo(x,y)
    c.closePath();c.fill();c.stroke()
   }
  }
  canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{if(last==null)return;angle+=(last-e.clientX)*(i===1||i===2?-.017:.017);last=e.clientX;cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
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

