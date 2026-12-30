// Local metre coordinates. Heights, cornices and roof profiles estimated from
// the Novyi Rozdil photo album and the Encyclopedia of Modern Ukraine aerial.
const {sin,cos,PI,max,min,hypot}=Math
const gold=0xeac267, silver=0xa1b2c4, glass=0x394450, plaster=0xf4eedb, stone=0x897d71
export function church(id,p,ground,quad,tri){
 const heights=p.map(([x,z])=>ground(x,z)),zero=max(...heights),bottom=min(...heights)-zero-1.5
 const ax=p.map(a=>a[0]),az=p.map(a=>a[1])
 // The north annex extends beyond the square base of the main dome.
 const big=id==='church1',eave=big?19:12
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
