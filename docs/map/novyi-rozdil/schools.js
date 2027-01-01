// Facades interpreted from the local photo archive (rozdil.lviv.ua, photos
// 2, 419, 11, 375, 269, 469, 466, 29, 35) and the school №2 site.
// Bay widths, elevations and unseen sides are estimates in local metres.
const {abs,hypot,max,min,round,sin}=Math
const ivory=0xf6f2e6,stone=0x9b9388,metal=0x514e4b
const styles={
 // storeys, pitch between floors, bay width, plaster, roof, trim
 school1:[4,3.78,3.2,0xe6c695,0x756e66,0xf6e3be],
 school2:[3,3.55,3.1,0xd6c99d,0x77736a,0xc1b88e],
 school3:[3,3.55,3.1,0xb8b09e,0x817a73,0xddd3bd],
 // Five storeys on the street side, 178-181 s of the fourth drive.
 school4:[5,3.3,3.15,0xa9a590,0x66676a,0xbdb9a8],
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
 school3:{entry:2,blank:[1,3,7,9],wings:[[2,0,85,14,2.55,6],[8,0,65,14,2.35,5],[5,-5,21,12,1.9,3]]},
 school4:{entry:2,blank:[1,3,7,9],wings:[[2,0,70,15,3,0],[8,0,73,14,3,0],[5,-5,30,14,2.5,3]]},
 school5:{entry:6,offset:5.4,blank:[2,3,9,11,17,21,22,26],wings:[[0,0,60,12,1.1,4],[6,-15,17,16,1.1,4],[24,0,29,15,1.1,4]]},
 hospital:{entry:2,wings:[[2,0,87,13,1.85,5]]},
 clinicNorth:{entry:0,offset:12,blank:[3],wings:[[0,-2,28,15,1.85,4]]},
 clinicSouth:{entry:-1,blank:[3],wings:[[0,-2,37,15,1.85,4]]}
}
// School №2 from the survey drive, 267-296 s. A three-storey front block of 85 m,
// a lower hall block behind it, a link between them and one-storey annexes at both
// ends. Seen: the front with its piers and brick spandrels, the blank south ends, the
// south annex. Eaves 11.7 and 7.6 m, roof rises 3.6 and 2.8 m are estimates, the sides
// facing away from the street continue the same rhythm.
const no2={plaster:0xcbc9c0,pier:0xc2bfb3,brick:0xa09879,course:0x8a8268,plinth:0x81807d,roof:0x4d4b49,eave:0xbdbab0,glass:[0x56646c,0x3f4c54,0x6d7a80,0x4a565c]}
function school2(p,ground,quad,tri,fill){
 const corner=(x,z)=>p.reduce((a,b)=>hypot(a[0]-x,a[1]-z)<hypot(b[0]-x,b[1]-z)?a:b)
 const deep=q=>min(...q.map(([x,z])=>ground(x,z)))
 // One wing on a rectangle listed clockwise. rows: [sill, head, width, panes] per storey.
 function wing(q,y,{base,eave,rise,inset,sides,over=.85}){
  const low=deep(q)-y-1,walls=q.map((a,i)=>facade(a,q[(i+1)%4],y,quad,tri))
  walls.forEach((w,i)=>{
   const l=w.length,s=sides[i]||{}
   w.face(0,l,low,eave,0,s.rows?no2.pier:no2.plaster)
   w.face(0,l,low,base,.06,no2.plinth);w.face(0,l,base-.05,base+.03,.09,0xa9a7a0)
   w.block(-.3,l+.3,eave-.22,eave,0,.34,no2.eave)
   w.block(.14,.26,low+1,eave-.2,.04,.16,0x9a9b97);w.block(l-.26,l-.14,low+1,eave-.2,.04,.16,0x9a9b97)
   if(!s.rows){for(let h=base+1.9;h<eave-.5;h+=1.9)w.face(0,l,h,h+.03,.012,0xb5b2a5);return}
   const n=s.bays,b=l/n
   for(let j=0;j<n;j++){
    const m=(j+.5)*b
    s.rows.forEach(([h,k,width,panes],r)=>{
     const a=m-width/2,c=m+width/2,top=r?s.rows[r-1][1]:base
     // Brick spandrel under the sill, drawn with its courses.
     if(s.brick&&r&&h-top>.3){w.face(a-.12,c+.12,top+.05,h-.07,.03,no2.brick);for(let t=top+.25;t<h-.1;t+=.24)w.face(a-.12,c+.12,t,t+.035,.04,no2.course)}
     if(s.skip&&!r&&abs(m-s.skip)<3.4)return
     w.face(a-.05,c+.05,h-.05,k+.05,.05,ivory)
     for(let t=0;t<panes;t++)w.face(a+(c-a)*t/panes+.07,a+(c-a)*(t+1)/panes-.05,h+.06,k-.06,.07,no2.glass[(j*3+t*(r+2)+r)%4])
     w.face(a,c,k-.62,k-.56,.085,ivory);w.face(a-.1,c+.1,h-.13,h-.05,.13,0xaeaca4)
    })
    if(s.brick&&j)w.block(j*b-.3,j*b+.3,base,eave-.22,0,.13,no2.pier)
   }
  })
  // Hipped slate roof with a deep dark soffit and the snow guard along the eaves.
  const f=walls[0],W=walls[1].length
  f.hip(-over,f.length+over,-W-over,over,eave+.02,rise,no2.roof,inset)
  quad(f.at(-over,eave-.02,over),f.at(f.length+over,eave-.02,over),f.at(f.length+over,eave-.02,-W-over),f.at(-over,eave-.02,-W-over),0x77756f,1,.7)
  const ridge=[f.at(inset-over,eave+rise+.05,-W/2),f.at(f.length+over-inset,eave+rise+.05,-W/2)]
  for(const [a,b] of [[ridge[0],f.at(-over,eave+.07,over)],[ridge[0],f.at(-over,eave+.07,-W-over)],[ridge[1],f.at(f.length+over,eave+.07,over)],[ridge[1],f.at(f.length+over,eave+.07,-W-over)]])
   quad([a[0]-.09,a[1],a[2]-.09],[a[0]+.09,a[1],a[2]+.09],[b[0]+.09,b[1],b[2]+.09],[b[0]-.09,b[1],b[2]-.09],0xa9a9a5)
  return walls
 }
 function guard(w,h){
  for(let s=.6;s<w.length-.6;s+=2.4){
   const e=min(s+2.4,w.length-.4)
   w.face(s-.02,s+.02,h,h+.75,.45,0x8b8c8a);w.face(s,e,h+.7,h+.735,.45,0x8b8c8a)
   tri(w.at(s,h,.45),w.at(s+.05,h,.45),w.at((s+e)/2,h+.72,.45),0x8b8c8a);tri(w.at(e,h,.45),w.at(e-.05,h,.45),w.at((s+e)/2,h+.72,.45),0x8b8c8a)
  }
 }
 const chimney=(w,s,d,h,len=2.4)=>{
  w.block(s-len/2,s+len/2,h-1.6,h+.75,d-.42,d+.42,0xb0aea7)
  for(let k=-len/2+.3;k<len/2-.1;k+=.55)w.face(s+k,s+k+.3,h+.2,h+.55,d+.44,0x3b3a38)
  w.block(s-len/2-.12,s+len/2+.12,h+.75,h+.88,d-.55,d+.55,0x8d8c88)
 }
 const A=[corner(-2150.5,326),corner(-2195.8,254.3),corner(-2208.2,261.7),corner(-2162.8,333)]
 const B=[corner(-2183.5,332.6),corner(-2217.3,278.7),corner(-2228.8,285.7),corner(-2195.4,339.6)]
 const ya=ground(...A[1])*.35+ground(-2173.2,289.9)*.65,base=.7
 const rows=[0,1,2].map(k=>[base+.72+k*3.55,base+2.72+k*3.55,2.3,3])
 const front=wing(A,ya,{base,eave:11.6,rise:3.6,inset:7.6,sides:[{rows,bays:27,brick:true,skip:44},null,{rows,bays:27,brick:true},null]})
 guard(front[0],11.75)
 for(const [s,d] of [[16,-5],[30,-5.5],[46,-4.6],[62,-5.2],[75,-5.5]])chimney(front[0],s,d,14.1)
 // South end: shallow joints, the fire ladder left of the middle, patched plaster.
 const end=front[1],E=end.length
 for(const s of [E*.42,E*.42+.62])end.block(s-.03,s+.03,4.6,11.9,.2,.26,0x4a4742)
 for(let h=4.8;h<11.8;h+=.36)end.face(E*.42,E*.42+.62,h,h+.045,.24,0x4a4742)
 for(const [a,b,h,k] of [[E*.62,E*.74,10.1,10.9],[E*.3,E*.38,5.3,5.8],[E*.52,E*.56,5.2,5.5],[E*.12,E*.2,8.4,8.8]])end.face(a,b,h,k,.02,0xb9b7a4)
 entrance('school2',front[0],44,base,deep(p)-ya-1)
 // Hall block: tall paired windows on the upper level, blank ends with a door.
 const yb=max(ground(...B[1]),ground(...B[2]))+.35,hall=[[4.1,6.8,2.9,4]]
 const back=wing(B,yb,{base:.8,eave:7.6,rise:2.8,inset:6.6,sides:[{rows:hall,bays:17},null,{rows:[[1.5,3.1,2,2],[4.9,6.6,2,2]],bays:17},null]})
 const b=back[1],L=b.length
 for(let h=.8;h<7;h+=.95)b.face(.02,L,h,h+.02,.01,0xbab7aa)
 b.face(L*.1,L*.1+1.15,.2,2.5,.08,0x46423f);b.block(L*.1-.3,L*.1+4.4,-1.2,.22,.05,1.5,0x9b9a95)
 for(const [s,h] of [[.52,3.3],[.57,3.3],[.52,2.75],[.57,2.75],[.84,4.9]])b.face(L*s,L*s+.34,h,h+.36,.03,0x34322f)
 guard(back[0],7.75);guard(b,7.75)
 for(const s of [12,34])chimney(back[0],s,-5.5,10,1.1)
 back[0].hip(47,50,-3.4,-.9,8.5,1.1,0x6b6862,0)
 // Link between the blocks.
 const C=[corner(-2196.6,311.3),corner(-2181.9,302.4),corner(-2189.1,292.3),corner(-2203.8,300.8)],yc=max(ya,yb)
 const lo=deep(C)-yc-1
 for(const [i,j] of [[0,1],[2,3]]){const w=facade(C[i],C[j],yc,quad,tri);w.face(0,w.length,lo,7,0,no2.pier);w.face(0,w.length,lo,.6,.05,no2.plinth);for(let s=2.2;s<w.length-1.5;s+=3.6)for(const h of [1.5,4.6])w.windowBay(s+.6,2.1,h,h+1.8,3,no2.glass[1])}
 const c=C.map(([x,z])=>[x,yc+7.05,z]);quad(c[0],c[1],c[2],c[3],no2.roof,2)
 // One-storey annexes. The south one has a dark hipped roof and a wall of coloured tiles.
 for(const [q,south] of [[[corner(-2198.6,255.8),corner(-2203,248.9),corner(-2209.4,252.8),corner(-2205,259.7)],true],[[corner(-2151.3,330.6),corner(-2153.3,327.5),corner(-2160.5,331.4),corner(-2158.5,334.5)],false]]){
  const y=max(...q.map(v=>ground(...v))),low=deep(q)-y-1,w=q.map((a,i)=>facade(a,q[(i+1)%4],y,quad,tri))
  for(const [i,f] of w.entries()){
   f.face(0,f.length,low,3.1,0,i?0xbfbdb3:0xb3b2a9);f.face(0,f.length,low,.75,.05,0x7e7d7a);f.block(-.1,f.length+.1,2.75,3.1,0,.2,0x9c9a92)
   if(!south)continue
   if(i===0)f.face(f.length*.1,f.length*.1+1.5,.1,2.6,.07,0xd4d4cf)
   if(i===1||i===2){
    f.face(.1,f.length-.1,.75,2.75,.03,0xc9c7bf)
    for(let k=0;k<26;k++){const t=sin(k*12.9+i*4)*437.5,r=t-Math.floor(t),v=sin(k*78.2+i)*91.7,e=v-Math.floor(v),S=.18+.3*e,a=.2+r*(f.length-.9),h=.85+e*r*1.2+.3*(k%3);f.face(a,a+S,h,min(2.7,h+S),.045,[0x3a4a42,0x4b4a46,0x8c8b84,0x2f3a3a,0x6c7a6e][k%5])}
   }
  }
  const d=w[0],D=w[1].length,o=.8
  d.hip(-o,d.length+o,-D-o,o,3.1,2,no2.roof,3.4)
  quad(d.at(-o,3.08,o),d.at(d.length+o,3.08,o),d.at(d.length+o,3.08,-D-o),d.at(-o,3.08,-D-o),0x6b6964,1,.7)
  for(const f of w)f.face(-o,f.length+o,3.02,3.2,o+.01,0x4b4845)
 }
}
export function school(id,p,ground,quad,tri,fill){
 const plan=id==='clinic'?p.some(([,z])=>z>-420)?'clinicNorth':'clinicSouth':id
 if(id==='clinic')id='hospital'
 if(id==='school2'){school2(p,ground,quad,tri,fill);return}
 const [floors,step,,,roof]=styles[id]
 const heights=p.map(([x,z])=>ground(x,z))
 const y=id==='school4'?min(...heights)+.5:max(...heights),low=min(...heights)-y-1.4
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
