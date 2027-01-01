// Local metre coordinates. Heights, cornices and roof profiles estimated from
// the Novyi Rozdil photo album and the Encyclopedia of Modern Ukraine aerial.
const {sin,cos,PI,max,min,hypot}=Math
const gold=0xeac267, silver=0xa1b2c4, glass=0x394450, plaster=0xf4eedb, stone=0x897d71
export function church(id,p,ground,quad,tri){
 const heights=p.map(([x,z])=>ground(x,z)),zero=max(...heights),bottom=min(...heights)-zero-1.5
 const ax=p.map(a=>a[0]),az=p.map(a=>a[1])
 // The north annex extends beyond the square base of the main dome.
 const big=id==='church1',eave=big?20.6:12
 const cx=(max(...ax)+min(...ax))/2,cz=(max(...az)+min(...az))/2-(big?4.6:1)

 const at=(x,y,z)=>[x+cx,y+zero,z+cz]
 function wall([x,z],[u,v]){
  const len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
  const pos=(s,h,d=0)=>at(x+dx*s-dz*d,h,z+dz*s+dx*d)
  function panel(a,b,lo,hi,d,c){
   quad(pos(a,lo,d),pos(b,lo,d),pos(b,hi,d),pos(a,hi,d),c,1,.86+.13*dx-.04*dz)
  }
  function arch(m,r,lo,hi,d,c){
   const y=hi-r
   panel(m-r,m+r,lo,y,d,c)
   const point=t=>pos(m+r*cos(t),y+r*sin(t),d)
   for(let i=0;i<8;i++)tri(pos(m,y,d),point(i*PI/8),point((i+1)*PI/8),c)
  }
  function window(m,r,lo,hi,door=false){
   arch(m,r+.18,lo-.12,hi+.18,.07,stone)
   arch(m,r,lo,hi,.1,door?0x704329:glass)
   panel(m-.045,m+.045,lo,hi,.125,door?gold:plaster)
   panel(m-r,m+r,hi-r-.06,hi-r+.04,.125,plaster)
   if(!door)panel(m-r,m+r,lo+(hi-lo)*.44,lo+(hi-lo)*.44+.08,.125,plaster)
  }
  return {pos,panel,window,arch,len}
 }
 function box(x,z,w,l,y,h,c){
  const a=x-w/2,b=x+w/2,d=z-l/2,e=z+l/2
  const ring=[[a,d],[a,e],[b,e],[b,d]]
  ring.forEach((pt,i)=>{
   const face=wall(pt,ring[(i+1)%4])
   face.panel(0,face.len,y,y+h,0,c)
  })
  quad(...ring.map(([u,v])=>at(u,y+h,v)),c)
 }
 function cross(x,z,y,s,c){
  box(x,z,.11*s,.13*s,y,2*s,c)
  if(big)box(x,z,1.12*s,.13*s,y+1.25*s,.12*s,c)
  else box(x,z,.13*s,1.12*s,y+1.25*s,.12*s,c)
 }
 // A profile consists of [height, radius] stations around the vertical axis.
 function lathe(x,z,profile,c,n=16){
  const point=(i,[y,r])=>at(x+r*cos(i*2*PI/n),y,z+r*sin(i*2*PI/n))
  for(let i=0;i<n;i++){
   const light=.83+.18*cos(i*2*PI/n+.8)+.06*(i%2)
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j]
    if(!b[1])tri(point(i,a),point(i+1,a),point(i,b),c,2,light)
    else quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),c,2,light)
   }
  }
 }
 function drum(x,z,r,y,h,n,col){
  const point=i=>[x+r*cos(-i*2*PI/n),z+r*sin(-i*2*PI/n)]
  for(let i=0;i<n;i++){
   const {panel,window,len}=wall(point(i),point(i+1))
   panel(0,len,y,y+h,0,col)
   window(len/2,len*.24,y+h*.17,y+h*.88)
  }
  lathe(x,z,[[y+h-.26,r],[y+h,r+.24],[y+h+.12,r+.24],[y+h+.14,0]],stone,n)
 }
 function onion(x,z,y,r,col){
  lathe(x,z,[[0,.68],[.16,.91],[.44,1],[.68,.96],[.95,.77],[1.18,.46],[1.46,.13],[1.62,0]].map(([h,d])=>[y+h*r,d*r]),col,12)
  cross(x,z,y+r*1.45,max(.64,r*.55),0x745728)
 }
 const ring=p.map(([x,z])=>[x-cx,z-cz])
 const sides=ring.map((a,i)=>{
  const b=ring[(i+1)%ring.length]
  return {a,b,...wall(a,b)}
 }).filter(s=>s.len>.04)
 if(big){nativity();return}
 // The Nativity church as filmed on the sixth drive from the ring road, 141-165 s: white walls, four wings with
 // mustard panels between fins, a bay of three tall arches on each hollow side, a round tier, a yellow drum with
 // white piers and a gilded dome. Heights were measured on the frames; the north side repeats the filmed ones.
 function nativity(){
  const white=0xe2e1dc,edge=0xefeee9,mustard=0xa98f33,pale=0xc2b168,tin=0x9da4a8,dark=0x3d444b,gilt=0xbfac55
  // The outline between two wing ends is one hollow side, walked with the outside on the same hand.
  const tip=({a,b,len})=>{const u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;return len>5.5&&len<8.5&&Math.abs(u)>17&&Math.abs(v)>15&&Math.abs(u*(b[0]-a[0])+v*(b[1]-a[1]))<.4*len*hypot(u,v)}
  const tips=sides.map((s,i)=>tip(s)?i:-1).filter(i=>i>=0)
  for(const s of sides){
   const {a,b,len,panel,pos}=s
   panel(0,len,bottom,eave,0,white)
   panel(0,len,eave-.5,eave+.1,.22,edge);quad(pos(0,eave+.1,.22),pos(len,eave+.1,.22),pos(len,eave+.1,-.3),pos(0,eave+.1,-.3),tin,1,1)
   panel(0,len,eave+.1,eave+.22,.24,0x6f777b)
   tri(pos(0,eave+.15),pos(len,eave+.15),at(0,eave+4.5,0),tin,2,.9+.1*(b[1]-a[1])/len)
  }
  // Openings between fins on any wall: P(s,h,d) gives the points. list: middle and half width of each opening.
  function strips(P,list,top,fin,D,{arches=false,lit=1}={}){
   const plate=(l,r,h,H,d,c,k=1)=>quad(P(l,h,d),P(r,h,d),P(r,H,d),P(l,H,d),c,1,.95*k*lit)
   const post=(c,w,H,d)=>{plate(c-w,c+w,.4,H,d,edge);for(const e of [-w,w])quad(P(c+e,.4,0),P(c+e,.4,d),P(c+e,H,d),P(c+e,H,0),edge,1,.78*lit)}
   for(const [c,w] of list){
    plate(c-w,c+w,16.6,top,.04,mustard);plate(c-w,c+w,1.2,16.6,.04,dark);plate(c-w,c+w,7.6,8.9,.06,mustard);plate(c-w,c+w,19.2,19.75,.06,0x34383b)
    for(const h of [10.8,12.7,14.6,5.4,3.4])plate(c-w,c+w,h-.05,h+.05,.07,0x7c8489)
    plate(c-.04,c+.04,1.2,16.6,.07,0x7c8489)
    if(arches){
     const o=i=>[c-w*cos(i*PI/8),top+w*sin(i*PI/8)],O=i=>[c-(w+fin)*cos(i*PI/8),top+(w+fin)*sin(i*PI/8)]
     for(let i=0;i<8;i++){const a=o(i),b=o(i+1),e=O(i),f=O(i+1)
      tri(P(c,top,.04),P(...a,.04),P(...b,.04),mustard,1,.95*lit);quad(P(...a,D),P(...b,D),P(...f,D),P(...e,D),edge,1,lit)
      quad(P(...e,D),P(...f,D),P(...f,-1.6),P(...e,-1.6),tin,1,.9);quad(P(...a,D),P(...b,D),P(...b,.04),P(...a,.04),edge,1,.7)
     }
    }
   }
   const at=list.flatMap(([c,w])=>[c-w,c+w]);post(at[0]-fin/2,fin/2,top,D);for(let i=1;i<at.length-1;i+=2)post((at[i]+at[i+1])/2,(at[i+1]-at[i])/2,top,D);post(at.at(-1)+fin/2,fin/2,top,D)
  }
  for(const i of tips){
   // Wing end: three openings, the eave above them runs out as a small canopy.
   const s=sides[i],m=s.len/2;strips(s.pos,[[m-1.55,.5],[m,.5],[m+1.55,.5]],eave-.5,.5,.55)
   s.panel(m-2.9,m+2.9,eave-.45,eave+.25,.8,edge);quad(s.pos(m-2.9,eave-.45,0),s.pos(m+2.9,eave-.45,0),s.pos(m+2.9,eave-.45,.8),s.pos(m-2.9,eave-.45,.8),edge,1,.6)
   quad(s.pos(m-2.9,eave+.25,-.2),s.pos(m+2.9,eave+.25,-.2),s.pos(m+2.9,eave+.25,.8),s.pos(m-2.9,eave+.25,.8),tin,1,1)
  }
  tips.forEach((from,n)=>{
   const to=tips[(n+1)%tips.length],chain=[];for(let i=(from+1)%sides.length;i!==to;i=(i+1)%sides.length)chain.push(sides[i])
   const S=chain.reduce((e,s)=>e+s.len,0)
   if(chain.some(s=>s.len>20)){ // north annex with its flat end
    const s=chain.find(s=>s.len>20),m=s.len/2;for(const c of [-6,0,6])strips(s.pos,[[m+c-.95,.4],[m+c+.95,.4]],eave-.6,.4,.35);return
   }
   const P=(s,h,d)=>{let i=0;while(i<chain.length-1&&s>chain[i].len)s-=chain[i++].len;return chain[i].pos(s,h,d)}
   const M=S/2,south=Math.abs(P(M,0,0)[0]-cx)<6&&P(M,0,0)[2]<cz
   // Bay of three arches, straight across the hollow wall, and a pair of slits on either side of it.
   const A=P(M-4.6,0,.35),B=P(M+4.6,0,.35),L=hypot(B[0]-A[0],B[2]-A[2]),x=(B[0]-A[0])/L,z=(B[2]-A[2])/L
   const Q=(s,h,d)=>[A[0]+x*s-z*d,zero+h,A[2]+z*s+x*d],c=L/2,top=eave+1.7
   quad(Q(0,-1,-.02),Q(L,-1,-.02),Q(L,eave+.3,-.02),Q(0,eave+.3,-.02),white,1,.95)
   for(const e of [0,L])quad(Q(e,-1,-1.4),Q(e,-1,0),Q(e,eave+.3,0),Q(e,eave+.3,-1.4),white,1,.8)
   strips(Q,[[c-2.6,.82],[c,.82],[c+2.6,.82]],top,.48,.75,{arches:true})
   for(const e of [-4.18,4.18]){const [l,r]=[c+e-.3,c+e+.3],f=(h,H,k)=>quad(Q(l,h,.05),Q(r,h,.05),Q(r,H,.05),Q(l,H,.05),k,1,.95);f(16.6,eave-.2,mustard);f(1,16.6,dark);f(7.6,8.9,mustard)}
   for(const e of [M-12.6,M+12.6])if(!south||P(e,0,0)[0]>cx)strips(P,[[e-.72,.36],[e+.72,.36]],eave-.6,.5,.3)
   // Small porch at the foot of the bay, 155-156 s.
   if(south){
    const w=4.4,box=(l,r,h,H,d,k)=>{quad(Q(l,h,d),Q(r,h,d),Q(r,H,d),Q(l,H,d),k,1,.95);for(const e of [l,r])quad(Q(e,h,0),Q(e,h,d),Q(e,H,d),Q(e,H,0),k,1,.78);quad(Q(l,H,0),Q(r,H,0),Q(r,H,d),Q(l,H,d),k,1,1)}
    box(c-w,c+w,-1.5,3.3,3,0xb9babb);box(c-w-.3,c+w+.3,3.3,3.9,3.4,0x6d6f70)
    quad(Q(c-1,0,3.03),Q(c+1,0,3.03),Q(c+1,2.3,3.03),Q(c-1,2.3,3.03),0x4b3a30,1,1)
   }
  })
  // Round tier with small arched windows under a tin skirt.
  const n=24,ringAt=r=>i=>[r*cos(-i*2*PI/n),r*sin(-i*2*PI/n)],T=ringAt(14)
  for(let i=0;i<n;i++){
   const w=wall(T(i),T(i+1));w.panel(0,w.len,eave-1,28.2,0,white);w.panel(0,w.len,27.6,28.3,.18,edge)
   if(i%2){w.arch(w.len/2,.72,24.1,26.5,.04,edge);w.arch(w.len/2,.52,24.3,26.3,.07,dark)}
  }
  lathe(0,0,[[28.3,14.25],[28.55,14.25],[29.3,9.2]],tin,n)
  // Drum: yellow recesses with arched windows between white piers.
  const N=14,D=r=>i=>[r*cos(-i*2*PI/N),r*sin(-i*2*PI/N)],W=D(8.6)
  for(let i=0;i<N;i++){
   const w=wall(W(i),W(i+1)),m=w.len/2
   w.panel(0,w.len,29,36.4,0,pale);w.arch(m,.86,30.7,34.9,.05,0x5d4a2e);w.arch(m,.7,30.9,34.7,.09,dark);w.panel(m-.05,m+.05,30.9,34.7,.12,0x8b8f90);w.panel(m-.7,m+.7,32.9,33,.12,0x8b8f90)
   const [x,z]=W(i),l=hypot(x,z),u=x/l,v=z/l,q=(a,d,h)=>at(x+u*d-v*a,h,z+v*d+u*a)
   quad(q(-.42,.95,29),q(.42,.95,29),q(.42,.95,36.4),q(-.42,.95,36.4),edge,1,.97)
   for(const a of [-.42,.42])quad(q(a,-.1,29),q(a,.95,29),q(a,.95,36.4),q(a,-.1,36.4),edge,1,.78)
  }
  lathe(0,0,[[36.1,8.6],[36.1,9.75],[36.9,9.85],[37,8.3]],edge,28)
  lathe(0,0,Array.from({length:11},(_,i)=>[36.9+8.1*sin(i*PI/20),i===10?0:8.7*cos(i*PI/20)]),gilt,28)
  // Lantern: dark gallery, slim piers, small gilded onion and cross.
  lathe(0,0,[[44.6,2],[45.1,2.05],[45.3,1.9]],0x6f6340,12);drum(0,0,1.25,45.1,3,8,0xbab8ae)
  lathe(0,0,[[48,1.3],[48.1,1.75],[48.5,1.75],[49,1.72],[49.8,1.45],[50.5,.85],[51.1,.25],[51.5,0]],gilt,14)
  cross(0,0,51.3,1.75,0xa08640)
  // Tin bell turrets on the wing ends: round foot, hanging arcade, small dome and cross.
  for(const i of tips){
   const s=sides[i],k=.86,u=(s.a[0]+s.b[0])/2*k,v=(s.a[1]+s.b[1])/2*k,b=eave+.6,K=10
   lathe(u,v,[[eave-.5,1.95],[b+1.6,1.9],[b+1.75,2.1],[b+1.95,2.1],[b+2,1.2]],0xc9cac7,12)
   lathe(u,v,[[b+1.9,1.15],[b+6.4,1.15]],0x4b5156,8)
   const q=j=>[u+1.95*cos(-j*2*PI/K),v+1.95*sin(-j*2*PI/K)]
   for(let j=0;j<K;j++){
    const w=wall(q(j),q(j+1)),m=w.len/2;w.panel(-.02,w.len+.02,b+4.9,b+7,0,0x8e959a);w.panel(0,.17,b+1.9,b+5,.02,0xa9aeb1);w.panel(w.len-.17,w.len,b+1.9,b+5,.02,0xa9aeb1)
    w.panel(m-.06,m+.06,b+5.1,b+7.1,.05,0xb9bdbf);w.panel(0,w.len,b+6.85,b+7.1,.08,0xb5babd)
    for(const e of [[0,m],[w.len,m]])tri(w.pos(e[0],b+4.3,0),w.pos(e[0],b+4.95,0),w.pos(e[1],b+4.95,0),0x8e959a,1,.9)
   }
   lathe(u,v,[[b+7.05,2.02],[b+7.2,1.8],[b+8.1,1.6],[b+8.9,1.05],[b+9.4,.35],[b+9.6,0]],0xb3b8bb,12)
   cross(u,v,b+9.4,1.35,0x8a8468)
  }
 }
 // Select the south portal at the Nativity church and WNW portal at St Nicholas.
 function score({a,b,len}){
  if(big)return (a[0]-b[0])/len*8-(a[1]+b[1])*.5-Math.abs(a[0]+b[0])*.65+min(len,6)
  return (b[1]-a[1])/len*8-(a[0]+b[0])*.5-Math.abs(a[1]+b[1])*.65+min(len,6)
 }
 const front=sides.reduce((a,b)=>score(a)>score(b)?a:b)
 for(const side of sides){
  const {a,b,len,panel,pos,window,arch}=side
  const m=big&&side===front?(a[0]>0?len-.05:.05):len/2
  const entry=side===front
  const portal=big&&a[1]<-13&&b[1]<-13&&Math.abs(a[0]+b[0])<23
  panel(0,len,bottom,eave,0,big?0xeee3be:0xe5e3de)
  panel(0,len,bottom,1,.03,stone)
  panel(0,len,eave-.65,eave,.08,plaster)
  panel(0,len,eave-.18,eave,.12,0x707780)
  tri(pos(0,eave),pos(len,eave),at(0,eave+(big?3:5),0),big?0x9a9da0:0x748296,2,.88+.1*(b[1]-a[1])/len)
  if(len<1.6)continue
  const count=max(1,Math.round(len/(big?3:3.6))),pitch=len/count
  for(let i=0;i<count;i++){
   const s=pitch*(i+.5)
   if(!entry||big||Math.abs(s-m)>2.5)
    window(s,min(pitch*.23,big?.58:.8),(entry||portal)?5.8:2.7,eave-1.25)
   panel(i*pitch,i*pitch+.25,1,eave-.2,.13,plaster)
  }
  if(portal){
   // Tall central fins and stepped crown above the entrance doors.
   for(let i=0;i<count;i++){
    const t=i*pitch,top=eave+2.3-Math.abs(a[0]+(b[0]-a[0])*i/count)*.18
    panel(t,t+pitch,eave,top,0,plaster)
    panel(t,t+pitch,top-.2,top,.07,stone)
    panel(t,t+.46,1,top,.2,0xdbc99c)
   }
   window(len*.5,1.1,1,4.46,true)
  }
  if(!entry)continue
  const width=big?6.9:4.5,h=big?5:4.8
  if(!big){
   arch(m,4.3,5,14,.14,stone)
   arch(m,4,5,13.65,.17,plaster)
   arch(m,2,4.7,8.3,.19,0xae8e69)
   arch(m,.72,8.4,9.85,.2,glass)
  }
  if(!big)window(m,1.45,.95,h-.44,true)
  // Porch slab and stairs along the same axis as the entrance.
  function slab(w,depth,y,c){
   quad(pos(m-w,y,0),pos(m+w,y,0),pos(m+w,y,depth),pos(m-w,y,depth),c)
   panel(m-w,m+w,y-.25,y,depth,c)
   for(const s of [m-w,m+w])quad(pos(s,y,0),pos(s,y,depth),pos(s,y-.25,depth),pos(s,y-.25,0),c)
  }
  slab(width,2.6,h,plaster)
  for(let i=0;i<10;i++)slab(width,2.5+i*.3,1-i*.2,stone)
  for(const sign of big?[-1,-.48,.48,1]:[-1,1]){
   const [x,,z]=pos(m+sign*(width-.34),1,2.25)
   lathe(x-cx,z-cz,[[1,.36],[1.4,.26],[h-.5,.26],[h,.38]],plaster,8)
  }
 }
 if(big){
  drum(0,0,9.3,19,4.3,16,plaster)
  drum(0,0,7.8,23.3,7,12,0xefddb0)
  lathe(0,0,Array.from({length:10},(_,i)=>[30.4+7.4*sin(i*PI/18),i===9?0:8*cos(i*PI/18)]),gold,24)
  drum(0,0,1.45,37.45,1.8,8,0xaf8033)
  onion(0,0,39.3,1.65,gold)
  for(const x of [-1,1])for(const z of [-1,1]){
   const u=x*13.25,v=z*13.25
   drum(u,v,1.65,19,5.9,8,plaster)
   lathe(u,v,[[25,1.85],[26,1.52],[27,.72],[27.55,0]],silver,12)
   cross(u,v,27,.96,0x674c2b)
  }
 }else{
  drum(0,0,4.85,12,6.3,12,plaster)
  lathe(0,0,[[18.4,5.1],[19.7,4.95],[21.2,4.25],[22.4,3.08],[23.2,1.45],[23.4,0]],silver,20)
  onion(0,0,23.1,1.44,silver)
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
   // The nave points southeast along the long walls of the footprint.
   const u=x*8.7+z*3.05,v=-x*5.6+z*4.75
   drum(u,v,2.12,12,3.5,8,plaster)
   lathe(u,v,[[15.6,2.32],[16.6,1.85],[17.4,.94],[17.5,0]],silver,12)
   onion(u,v,17.35,.9,silver)
  }
 }
}
