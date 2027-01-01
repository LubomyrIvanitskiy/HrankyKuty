// What the owner of a yard puts in it besides trees: plants, a bench, a jump.
// An object of the village: {id,type,species,at,height,width,turn,depth,life}. Metres and degrees.
globalThis.YardForms=(()=>{
 const {sin,cos,abs,max,min,PI,floor,round}=Math
 const size=(key,label,low,high,step=.1)=>({key,label,low,high,step})
 const turn=size('turn','Поворот',0,345,15)
 const kinds={
  bush:{name:'Кущ',group:'garden',type:'plant',height:1.4,width:1.8,sizes:[size('height','Висота',.5,4),size('width','Ширина',.5,6)]},
  flowers:{name:'Квіти',group:'garden',type:'plant',height:.5,width:1.6,sizes:[size('width','Ширина',.5,8),size('height','Висота',.2,1.6)]},
  bed:{name:'Грядка',group:'garden',type:'plant',height:.35,width:5,depth:1.6,turn:0,sizes:[size('width','Довжина',1,20,.5),size('depth','Ширина',.8,8,.4),turn]},
  bench:{name:'Лавка',group:'build',type:'thing',height:.9,width:1.8,turn:0,sizes:[size('width','Довжина',.8,5),turn]},
  // depth: how far the foot stands from under the top. The place decides it, see leanLadder in map.js.
  ladder:{name:'Драбина',group:'build',type:'thing',height:3,width:.5,depth:.8,turn:0,sizes:[size('long','Довжина',1,20),turn]},
  ramp:{name:'Трамплін',group:'build',type:'thing',height:1,width:5,turn:0,sizes:[size('height','Висота',.3,3),size('width','Довжина',2,14,.5),turn]},
  fire:{name:'Ватра',group:'build',type:'thing',height:.9,width:1.4,sizes:[size('height','Висота',.4,3),size('width','Ширина',.8,4)]},
  // flow: litres in a second. The water itself is counted by flood.js.
  spring:{name:'Джерело',group:'build',type:'thing',height:.5,width:1.7,flow:500,sizes:[size('flow','Сила',50,3000,50)]},
  hay:{name:'Копиця',group:'build',type:'thing',height:3.2,width:3,sizes:[size('height','Висота',1,6),size('width','Ширина',1.2,8)]}
 }
 const order=['bush','flowers','bed','bench','ladder','ramp','fire','spring','hay']
 const noise=(i,seed)=>{const n=sin(i*127.1+seed*311.7+7.3)*43758.5453;return n-floor(n)}
 function cluster(v,x,y,z,r,light,tone){
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])v.push(x,y,z,s,t,light+4*tone,-10-r)
 }
 // u: across, w: forward. turn 0 looks north (+z), 90 looks east (+x).
 function frame(o){
  const a=(o.turn||0)*PI/180,s=sin(a),c=cos(a)
  return {at:(u,w)=>[o.at[0]+u*c+w*s,o.at[1]-u*s+w*c],local:(x,z)=>{const p=x-o.at[0],q=z-o.at[1];return [p*c-q*s,p*s+q*c]}}
 }
 // The jump: a run-up that grows steeper, a sharp edge, and a steep back.
 // half: half of its width. The sides fall away, so one wheel can miss it.
 const half=1.6,side=.3
 function profile(o,w){
  const L=o.width,t=(w+L/2)/L
  if(t<=0)return 0
  if(t<=1)return o.height*t**1.5
  return max(0,o.height-(w-L/2)*1.6)
 }
 function lift(o,x,z){
  const [u,w]=frame(o).local(x,z),d=abs(u)-half
  return d>=side?0:profile(o,w)*(d<=0?1:1-d/side)
 }
 function build(v,o,{ground,timber,seed=.5,leafless=false}){
  const {at}=frame(o),W=o.width,H=o.height,species=o.species
  const quad=(A,B,C,D,rgb,k=1)=>{for(const p of [A,B,C,A,C,D])v.push(...p,rgb[0]*k,rgb[1]*k,rgb[2]*k,1)}
  const P=(u,w,y)=>{const [x,z]=at(u,w);return [x,ground(x,z)+y,z]}
  const beam=(a,b,p,q,rgb)=>timber(v,P(...a),P(...b),p,q,rgb)
  if(species==='bush'){
   const n=11+min(12,round(W*3)),R=W/2
   for(let i=0;i<n;i++){
    const a=i*2.39996+seed*6.28,far=Math.sqrt((i+.5)/n)*R*.72,q=noise(i,seed)
    const top=H*(.96-.42*(far/R)**2)*(.86+.14*q),size=max(.16,min(R*.55,H*.36))
    const p=P(far*cos(a),far*sin(a),0)
    if(leafless||i%3===0)beam([far*.25*cos(a),far*.25*sin(a),-.05],[far*cos(a),far*sin(a),top*.86],.018,.018,[.3,.23,.17])
    if(leafless)continue
    cluster(v,p[0],p[1]+max(size*.75,top-size),p[2],size,.68+.4*top/H+.12*q,3)
    if(top>size*2.4)cluster(v,p[0],p[1]+size*.8,p[2],size,.6+.1*q,3)
   }
  }else if(species==='flowers'){
   const n=min(420,max(14,round(W*W*17))),petals=[[.93,.2,.17],[1,.77,.13],[.93,.88,.82],[.83,.3,.62],[.6,.36,.78],[1,.5,.13]]
   for(let i=0;i<n;i++){
    const a=i*2.39996+seed*6.28,far=Math.sqrt((i+.5)/n)*W/2,q=noise(i,seed),k=noise(i+71,seed)
    const [x,y,z]=P(far*cos(a),far*sin(a),0),h=H*(.68+.32*q),lean=.09*(k-.5)
    const stem=leafless?[.38,.31,.2]:[.2,.36,.12]
    if(leafless&&i%3)continue
    quad([x-.008,y,z],[x+.008,y,z],[x+lean+.008,y+h,z],[x+lean-.008,y+h,z],stem)
    if(leafless)continue
    if(i%2)cluster(v,x,y+h*.34,z,max(.07,h*.3),.8+.3*q,2)
    // One colour grows in a drift, as it is sown.
    const rgb=petals[floor(noise(floor(a/1.05)%6+9,seed)*petals.length)],r=.045+.03*k,c=[x+lean,y+h,z]
    for(let j=0;j<5;j++){
     const b=j*PI*.4+q*6,d=b+PI*.4
     v.push(...c,1,.8,.25,1,c[0]+r*cos(b),c[1]+.02,c[2]+r*sin(b),...rgb,1,c[0]+r*cos(d),c[1]+.02,c[2]+r*sin(d),...rgb.map(q=>q*.82),1)
    }
   }
  }else if(species==='bed'){
   const D=o.depth||1.6,rows=max(2,round(D/.4)),step=D/rows,n=max(2,round(W/.5))
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const u=-D/2+j*step,a=-W/2+i*W/n,b=a+W/n,m=u+step/2,k=.9+.2*noise(i+40*j,seed),soil=[.27,.19,.125]
    quad(P(u,a,.015),P(u,b,.015),P(m,b,.16),P(m,a,.16),soil,k)
    quad(P(m,a,.16),P(m,b,.16),P(u+step,b,.015),P(u+step,a,.015),soil,k*.78)
   }
   if(!leafless)for(let j=0;j<rows;j++)for(let i=0,c=max(2,round(W/.34));i<c;i++){
    const q=noise(i+50*j,seed),[x,y,z]=P(-D/2+(j+.5)*step,-W/2+(i+.5)*W/c,.16)
    if(q>.06)cluster(v,x,y+.08,z,.1+.07*q,.85+.3*q,[2,7,3][j%3])
   }
  }else if(species==='bench'){
   const wood=[.5,.34,.2],dark=[.33,.22,.13],L=W/2
   for(const w of [-.17,0,.17])beam([-L,w,.46],[L,w,.46],.07,.02,wood)
   for(const y of [.68,.84])beam([-L,-.27-(y-.6)*.2,y],[L,-.27-(y-.6)*.2,y],.02,.06,wood)
   const legs=W>3?[-L+.2,0,L-.2]:[-L+.2,L-.2]
   for(const u of legs){
    beam([u,.18,-.06],[u,.18,.45],.03,.03,dark);beam([u,-.21,-.06],[u,-.33,.9],.03,.03,dark);beam([u,-.24,.4],[u,.2,.4],.025,.03,dark)
   }
  }else if(species==='ladder'){
   const pole=[.47,.35,.22],rung=[.56,.43,.28],L=W/2,D=o.depth||0,long=Math.hypot(H,D),base=ground(...o.at),n=max(2,round((long-.25)/.31)),
    // One that fell on the grass lies as the ground lies.
    flat=H<.09*long,parts=flat?5:1
   const S=(u,h)=>{const [x,z]=at(u,D*h/H);return [x,flat?ground(x,z)+.14:base+h,z]}
   for(const s of [-1,1])for(let i=0;i<parts;i++)timber(v,S(s*L,i?H*i/parts:flat?0:-.05),S(s*(L-.03),H*(i+1)/parts),.035,.035,pole)
   for(let i=0;i<n;i++){const h=flat?H*(i+.8)/(n+.6):.28+i*(H-.5)/(n-1);timber(v,S(-L-.04,h),S(L+.04,h),.02,.024,rung)}
  }else if(species==='fire'){
   // Stones around, ash inside, split logs leaning together. No flame here: see VillageFires in map.js.
   const R=W/2,n=max(8,round(R*11)),bark=[.2,.14,.1],coal=[.075,.06,.055]
   for(let i=0;i<14;i++){const a=i*PI/7,b=a+PI/7;v.push(...P(0,0,.05),...coal,1,...P(R*.86*cos(a),R*.86*sin(a),.03),.2,.18,.165,1,...P(R*.86*cos(b),R*.86*sin(b),.03),.2,.18,.165,1)}
   for(let i=0;i<n;i++){
    const a=i*2*PI/n+.2*noise(i,seed),q=noise(i+9,seed),k=.75+.5*q,r=.1+.05*q
    beam([R*cos(a)-r*sin(a),R*sin(a)+r*cos(a),.05],[R*cos(a)+r*sin(a),R*sin(a)-r*cos(a),.05+.04*q],r*.8,r*.8,[.43*k,.42*k,.4*k])
   }
   const logs=7,tall=H/1.05
   for(let i=0;i<logs;i++){
    const a=i*2*PI/logs+.5*noise(i+20,seed),t=.06+.025*noise(i+30,seed),c=i%3?bark:coal
    beam([R*.72*cos(a),R*.72*sin(a),0],[-.06*cos(a),-.06*sin(a),tall*(.85+.2*noise(i+40,seed))],t,t,c)
   }
  }else if(species==='spring'){
   if(o.submerged)return v // Riverbed outlet. Keep its flow without a stone surround.
   // Wet stones around, and the water that swells up between them. A strong one swells higher.
   const R=W/2,n=9,up=.1+.16*min(1,Math.sqrt((o.flow||500)/2000)),rows=4,sides=14
   for(let i=0;i<n;i++){
    const a=i*2*PI/n+.25*noise(i,seed),q=noise(i+9,seed),k=.6+.45*q,r=.2+.13*q,t=R*(.92+.12*noise(i+20,seed))
const [cx,cz]=[t*cos(a),t*sin(a)],m=7,wet=[.4*k,.42*k,.4*k]
    // A rounded stone: a wide foot sunk in the ground, a shoulder, a flat top.
    const at=(j,e)=>{const f=[1,1.05,.62,0][j],w=e*2*PI/m+q*3,l=1+.22*noise(e%m+i*m,seed);return [P(cx+r*f*l*cos(w),cz+r*f*l*sin(w),[-.12,.35*r,.85*r,.95*r][j]),[.55,.85,1.1,1.18][j]]}
    for(let j=0;j<3;j++)for(let e=0;e<m;e++)for(const [g,h] of [[j,e],[j,e+1],[j+1,e+1],[j,e],[j+1,e+1],[j+1,e]]){const [o3,l]=at(g,h);v.push(...o3,wet[0]*l,wet[1]*l,wet[2]*l,1)}
   }
   const drop=(j,i)=>{const t=j/rows,a=i*2*PI/sides;return [...P(R*.82*t*cos(a),R*.82*t*sin(a),.05+up*(1-t*t)),1.01,.95-.6*t,0,3]}
   for(let j=0;j<rows;j++)for(let i=0;i<sides;i++)v.push(...drop(j,i),...drop(j+1,i),...drop(j+1,i+1),...drop(j,i),...drop(j+1,i+1),...drop(j,i+1))
  }else if(species==='hay'){
   // A haycock around a pole: a full belly, a combed top, loose straws. Surface code 2.2 gives the grain.
   const R=W/2,sides=26,rows=11,body=H*.92
   const shape=t=>t<.16?.84+t:max(0,1-((t-.16)/.86)**1.45)**.82
   const ring=j=>Array.from({length:sides},(_,i)=>{
    const t=j/rows,a=i*2*PI/sides+(j%2)*PI/sides,q=noise(i+j*sides,seed),r=R*shape(t)*(.94+.1*q)+.03
    return {p:P(r*cos(a),r*sin(a),t*body-(j?0:.12)+.03*body*(q-.5)*(j&&1)),k:(.6+.42*Math.sqrt(t))*(.86+.26*noise(i+j*31+7,seed))*(1+.13*cos(a-.7))}
   })
   const put=q=>v.push(...q.p,.79*q.k,.655*q.k,.34*q.k,2.2)
   let low=ring(0)
   for(let j=1;j<=rows;j++){
    const up=ring(j)
    for(let i=0;i<sides;i++){
     const n=(i+1)%sides,[a,b,c,d]=[low[i],low[n],up[i],up[n]]
     for(const q of j%2?[a,b,c,b,d,c]:[a,b,d,a,d,c])put(q)
    }
    low=up
   }
   const top={p:P(0,0,body*1.03),k:1}
   for(let i=0;i<sides;i++)for(const q of [low[i],low[(i+1)%sides],top])put(q)
   for(let i=0,n=min(260,round(90*W*H/7.8));i<n;i++){
    const a=i*2.39996,t=noise(i,seed)**1.3*.9,q=noise(i+300,seed),r=R*shape(t)*.97,l=.12+.2*q,b=a+(q-.5)*.5
    const p=P(r*cos(a),r*sin(a),t*body),e=P((r+l*.55)*cos(b),(r+l*.55)*sin(b),max(.01,t*body-l)),k=.75+.45*noise(i+90,seed),d=.012
    v.push(p[0]-d*sin(a),p[1],p[2]-d*cos(a),.8*k,.66*k,.36*k,1,p[0]+d*sin(a),p[1]+.02,p[2]+d*cos(a),.8*k,.66*k,.36*k,1,...e,.88*k,.75*k,.45*k,1)
   }
   beam([0,0,body*.9],[.03,0,H],.028,.028,[.36,.26,.17])
  }else if(species==='ramp'){
   const L=W/2,n=max(8,round(W/.32)),back=H/1.6,wood=[.62,.44,.26],dark=[.36,.25,.15]
   const deck=w=>profile(o,w)
   for(let i=0;i<n;i++){
    const a=-L+i*W/n,b=a+W/n-.015,k=.86+.24*noise(i,seed)
    quad(P(-half,a,deck(a)+.012),P(half,a,deck(a)+.012),P(half,b,deck(b)+.012),P(-half,b,deck(b)+.012),wood,k)
    for(const u of [-half,half])quad(P(u,a,-.1),P(u,b,-.1),P(u,b,deck(b)),P(u,a,deck(a)),dark,k)
   }
   for(let i=0,m=max(3,round(back/.25));i<m;i++){
    const a=L+i*back/m,b=a+back/m-.012,k=.7+.2*noise(i+60,seed)
    quad(P(-half,a,deck(a)),P(half,a,deck(a)),P(half,b,deck(b)),P(-half,b,deck(b)),wood,k)
    for(const u of [-half,half])quad(P(u,a,-.1),P(u,b,-.1),P(u,b,deck(b)),P(u,a,deck(a)),dark,k)
   }
   // A red edge shows where the flight begins.
   beam([-half,L,H],[half,L,H],.05,.035,[.78,.16,.1])
  }
  return v
 }
 return {kinds,order,build,lift}
})()
