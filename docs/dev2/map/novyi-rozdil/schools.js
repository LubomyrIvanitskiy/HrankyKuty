// Facades interpreted from the local photo archive (rozdil.lviv.ua, photos
// 2, 419, 11, 375, 269, 469, 466, 29, 35) and the school №2 site.
// Bay widths, elevations and unseen sides are estimates in local metres.
const {abs,hypot,max,min,round}=Math
const ivory=0xf6f2e6,stone=0x9b9388,metal=0x514e4b
const styles={
 // storeys, pitch between floors, bay width, plaster, roof, trim
 school1:[4,3.78,3.2,0xe6c695,0x756e66,0xf6e3be],
 school2:[3,3.55,3.1,0xd6c99d,0x77736a,0xc1b88e],
 school3:[3,3.55,3.1,0xb8b09e,0x817a73,0xddd3bd],
 school4:[3,3.48,3.15,0xb2a997,0x848589,0xd2ccbb],
 school5:[3,3.55,5.65,0xedc0bc,0x706967,0xd59890],
 hospital:[4,3.48,3.4,0xeee6cd,0xb53d36,0xded4be]
}

// Horizontal axis follows a clockwise map edge, depth is positive outdoors.
function facade([x,z],[u,v],y,quad,tri){
 const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
 const at=(s,h,d)=>[x+s*dx-d*dz,y+h,z+s*dz+d*dx]
 const shade=.86+.1*abs(dx)-.04*dx
 function face(a,b,h,k,d,color){
  quad(at(a,h,d),at(b,h,d),at(b,k,d),at(a,k,d),color,1,shade)
 }
 function block(a,b,h,k,d,e,color){
  face(a,b,h,k,e,color)
  if(d!==0)face(a,b,h,k,d,color)
  for(const s of [a,b])quad(at(s,h,d),at(s,h,e),at(s,k,e),at(s,k,d),color,1,.74)
  for(const t of [h,k])quad(at(a,t,d),at(a,t,e),at(b,t,e),at(b,t,d),color,1,t===k?1:.68)
 }
 function windowBay(c,w,h,k,n,glass,d=.085){
  const a=c-w/2,b=c+w/2
  face(a-.07,b+.07,h-.07,k+.07,d,ivory)
  face(a,b,h,k,d+.025,glass)
  for(let i=1;i<n;i++){
   const t=a+w*i/n
   face(t-.032,t+.032,h,k,d+.05,ivory)
  }
  face(a,b,k-.51,k-.45,d+.056,ivory)
  face(a-.14,b+.14,h-.14,h-.07,d+.08,stone)
 }
 function hip(a,b,d,e,h,rise,color,inset,endColor=color){
  const mid=(d+e)/2,l=at(a+inset,h+rise,mid),r=at(b-inset,h+rise,mid)
  quad(at(a,h,e),at(b,h,e),r,l,color,2,.94)
  quad(at(a,h,d),l,r,at(b,h,d),color,2,.77)
  tri(at(a,h,d),at(a,h,e),l,endColor,inset?2:1,.85)
  tri(at(b,h,e),at(b,h,d),r,endColor,inset?2:1,1)
 }
 return {at,face,block,windowBay,hip,length}
}

function entrance(id,wall,c,base,low){
 const {face,block,hip,windowBay}=wall
 const classic=id==='school1',clinic=id==='hospital'
 const w=classic?5.2:id==='school2'?6:id==='school3'?5.4:4.3
 const depth=classic?2.3:id==='school3'?4.7:3.6
 const steps=round(base/.165)
 for(let i=0;i<steps;i++){
  const end=depth+.33*(steps-i)
  block(c-w-.18,c+w+.18,low,base*(i+1)/steps,end-.33,end,i%2?0xbab2a6:0xa9a295)
 }
 block(c-w-.18,c+w+.18,low,base,0,depth,stone)
 if(classic){
  block(c-w,c+w,base,base+7.7,0,.37,ivory)
  for(const offset of [-3.9,-1.3,1.3,3.9]){
   const s=c+offset
   block(s-.36,s+.36,base,base+7.4,.37,.78,ivory)
   block(s-.47,s+.47,base+7,base+7.28,.38,.91,0xe6ddc9)
  }
  block(c-w-.25,c+w+.25,base+7.45,base+7.82,0,1,ivory)
  for(const offset of [-2.6,0,2.6])windowBay(c+offset,1.57,base+4.08,base+6.51,3,0x4f5b60,.43)
 }else{
  const top=base+3.21
  for(const sign of [-1,1]){
   const s=c+sign*(w-.64)
   block(s-.18,s+.18,base,top,depth-.72,depth-.36,ivory)
   if(id==='school2')block(s-1.36,s+1.36,base,top,depth-.92,depth-.61,0xe1c9a9)
   if(id==='school3')block(c+sign*2.47-.16,c+sign*2.47+.16,base,top,.53,.85,ivory)
  }
  block(c-w,c+w,top-.25,top,0,depth,ivory)
  if(id==='school3')hip(c-w-.25,c+w+.25,-.1,depth+.28,top,1.49,0x746a61,3.7)
  else block(c-w-.1,c+w+.1,top,top+.13,0,depth+.12,clinic?0xae3a36:metal)
  if(clinic){
   face(c-.88,c+.88,top+.2,top+1.96,.31,ivory)
   face(c-.23,c+.23,top+.36,top+1.8,.35,0xc73132)
   face(c-.71,c+.71,top+.86,top+1.3,.36,0xc73132)
  }
 }
 const plane=classic?.45:.2
 for(const offset of classic?[-2.6,0,2.6]:id==='school5'||clinic?[-1,1]:[0]){
  const s=c+offset
  face(s-1,s+1,base,base+2.78,plane,classic?ivory:0xd9ccb2)
  for(const j of [-.45,.45]){
   face(s+j-.42,s+j+.42,base,base+2.63,plane+.04,clinic?ivory:0x694233)
   if(!classic)face(s+j-.34,s+j+.34,base+.79,base+2.38,plane+.08,0x394c50)
   face(s+j*.3-.03,s+j*.3+.03,base+.86,base+1.35,plane+.11,0xd6cdae)
  }
 }
 if(!clinic){
  const x=c-(classic?4.61:id==='school5'?2.7:1.63),h=base+1.34
  face(x-.34,x+.34,h-.1,h+.9,.51,0x223c57)
  const segments=['','bc','abdeg','abcdg','bcfg','acdfg'][Number(id.slice(-1))]
  for(const [i,bar] of 'agd'.split('').entries()){
   const a=h+.68-i*.29
   if(segments.includes(bar))face(x-.17,x+.17,a,a+.056,.54,0xffdb81)
  }
  for(const [i,bar] of 'fbec'.split('').entries()){
   const a=x+(i%2?.12:-.17),b=h+(i<2?.4:.1)
   if(segments.includes(bar))face(a,a+.055,b,b+.3,.54,0xffdb81)
  }
 }
 // Flag bracket and two bands of fabric outside the entry.
 const f=c+w-1
 block(f-.035,f+.035,base+3.6,base+6.2,.41,.49,metal)
 for(const i of [0,1])face(f,f+1.5,base+5.14+i*.48,base+5.62+i*.48,.5,i?0x126ac2:0xfed13f)
}

function cladding(id,wall,portal,low,base,top,storeys,blank){
 const {face,block,windowBay,length:l}=wall
 const [,step,bay,color,roof,trim]=styles[id]
 const classic=id==='school1',pink=id==='school5',clinic=id==='hospital'
 face(0,l,low,top,0,color)
 face(0,l,low,base,.035,classic?0xd0cbc0:id==='school2'?0x534437:stone)
 block(0,l,base-.09,base+.08,0,.13,classic?ivory:trim)
 block(-.12,l+.12,top-.33,top-.12,0,.29,trim)
 block(-.17,l+.17,top-.12,top+.08,0,.39,roof)
 if(classic){
  const h=base+step*3
  block(0,l,h-.18,h+.07,0,.26,trim)
  face(0,l,h-.23,h-.18,.1,metal)
  block(0,l,top-.57,top-.43,0,.17,trim)
 }
 if(l<2.36||blank)return
 const n=max(1,round(l/bay)),pitch=l/n
 const width=min(pitch*(pink?.86:classic?.51:.69),pink?5.2:classic?1.75:2.36)
 if(pink||clinic){
  for(let k=0;k<storeys;k++){
   const h=base+k*step
   face(0,l,h+.08,h+.65,.04,trim)
  }
 }
 for(let j=0;j<n;j++){
  const m=(j+.5)*pitch
  for(let k=0;k<storeys;k++){
   if(portal!==null&&abs(m-portal)<(classic?5.15:clinic?1.4:2.1)+width/2&&k<(classic||clinic?2:1))continue
   const h=base+k*step+.83
   const glass=[0x52616c,0x394d59,0x798c93,0x48565b,0x687880][(j*3+k*7)%5]
   windowBay(m,width,h,h+(classic?2.27:pink?1.76:1.97),classic?2:pink?max(2,round(width/.82)):3,glass)
  }
  if(j>0&&(id==='school2'||classic||pink)){
   const t=j*pitch,w=classic?.19:pink?.115:.14
   if(portal===null||abs(t-portal)>5.5)
    block(t-w,t+w,base+.09,top-.34,0,.17,pink?0xe4b3ab:trim)
  }
 }
 if(l>12){
  for(const s of [.19,l-.19])block(s-.053,s+.053,base,top-.2,.18,.29,0x746960)
 }
 if(portal!==null)entrance(id,wall,portal,base,low)
}

// Custom wings are specified by a facade edge and local dimensions.
// The mesh triangulator closes any flat sections between pitched roofs.
const plans={
 school1:{entry:10,wings:[[10,-6,51,12,2.4,5],[1,0,25,10,2.25,4],[7,0,26,11,2.25,4]]},
 school2:{entry:6,offset:44,blank:[3,9],wings:[[6,0,85,14,2.4,5],[16,0,64,13,2.2,5],[13,-5,23,12,1.9,4]]},
 school3:{entry:2,blank:[1,3,7,9],wings:[[2,0,85,14,2.55,6],[8,0,65,14,2.35,5],[5,-5,21,12,1.9,3]]},
 school4:{entry:2,blank:[1,3,7,9],wings:[[2,0,70,15,3,0],[8,0,73,14,3,0],[5,-5,30,14,2.5,3]]},
 school5:{entry:6,offset:5.4,blank:[2,3,9,11,17,21,22,26],wings:[[0,0,60,12,1.1,4],[6,-15,17,16,1.1,4],[24,0,29,15,1.1,4]]},
 hospital:{entry:2,wings:[[2,0,87,13,1.85,5]]},
 clinicNorth:{entry:0,offset:12,blank:[3],wings:[[0,-2,28,15,1.85,4]]},
 clinicSouth:{entry:-1,blank:[3],wings:[[0,-2,37,15,1.85,4]]}
}
export function school(id,p,ground,quad,tri,fill){
 const plan=id==='clinic'?p.some(([,z])=>z>-420)?'clinicNorth':'clinicSouth':id
 if(id==='clinic')id='hospital'
 // The mapped outline wraps around the №2 porch. Restore its open sides.
 if(id==='school2'&&p.length===28)p=p.filter((_,i)=>i<7||i>14)
 const [floors,step,,,roof]=styles[id]
 const heights=p.map(([x,z])=>ground(x,z))
 const y=max(...heights),low=min(...heights)-y-1.4
 const base=id==='school1'?1.14:.68,top=base+floors*step+.42
 // The village survey uses the opposite winding to the city tiles.
 const village=id==='school5'&&p.length===27
 const walls=p.map((a,i)=>{
  const b=p[(i+1)%p.length]
  return village?facade(b,a,y,quad,tri):facade(a,b,y,quad,tri)
 })
 const {entry,offset,blank=[],wings=[]}=plans[plan]||{}
 const longest=walls.reduce((best,wall)=>wall.length>best.length?wall:best)
 const front=entry===-1?null:walls[entry]||longest
 function cover(poly,h){
  const cap=([x,z])=>[x,y+h,z]
  fill(poly,(a,b,c)=>tri(cap(a),cap(b),cap(c),roof,2))
 }
 // The rear wing of №4 has two storeys and a blind gable end.
 const split=id==='school4'&&p.length===12
 const lower=i=>split&&i>=6&&i<=10
 if(split){
  cover([...p.slice(0,7),p[11]],top)
  cover(p.slice(6),top-step)
  const end=facade(p[6],p[11],y,quad,tri)
  end.face(0,end.length,top-step,top,0,styles[id][3])
 }else cover(p,top)
 for(const [i,wall] of walls.entries()){
  if(wall.length<.02)continue
  cladding(id,wall,wall===front?offset??wall.length/2:null,low,base,lower(i)?top-step:top,lower(i)?2:floors,blank.includes(i))
 }
 if(village){
  // Raised classroom wing above the three-storey entrance block.
  const wing=walls[18],span=wing.length
  const upper=[[0,0],[span,0],[span,-13],[0,-13]].map(([s,d])=>{
   const [x,,z]=wing.at(s,0,d)
   return [x,z]
  })
  for(let i=0;i<4;i++){
   const side=facade(upper[i],upper[(i+1)%4],y,quad,tri)
   cladding(id,side,null,top,top+.05,top+step,1,i%2===1)
  }
  cover(upper,top+step)
  wing.hip(0,span,-13,.3,top+step+.08,1.15,roof,4)
 }
 for(const [i,start,end,depth,rise,hip] of wings){
  const wall=walls[i]
  if(!wall)continue
  const h=lower(i)?top-step:top
  wall.hip(start,end,-depth,.3,h+.075,rise,roof,hip,hip?roof:styles[id][3])
  for(let t=start+7;t<end-4;t+=19){
   const d=-depth*.37
   wall.block(t-.54,t+.54,h,h+rise+.34,d-.4,d+.4,0xa27e6b)
   wall.block(t-.65,t+.65,h+rise+.34,h+rise+.48,d-.52,d+.52,metal)
  }
 }
}
