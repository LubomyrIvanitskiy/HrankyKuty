// Former "Lider" gymnasium, Chornovola 5. Front and right side after
// Roman Zotenko's photos 2 & 419 on rozdil.lviv.ua and catalogue entry 35.
// The mapped shell controls the plan. Heights, unseen elevations, roof and
// terrace depths are estimates. Plaques/reliefs have no invented wording.
// Colours, stairs, bank and railing follow the survey drive, seconds 372-392.
// The footage shows the school about 2.7 m above the street, so the building
// stands on a grass bank of its own.
const {min,max,round,hypot,abs,cos,sin,PI}=Math
const plaster=0xd7ca90,cream=0xe9e7e0,white=0xefeee8,
      limestone=0xdcdbd4,ash=0x9c9b93,lead=0x5d5a58,slate=0x53504e
const over=2.7
// Floor level: over the pavement before the door (29 m from the wall), and never below the land behind.
const stand=(door,corners)=>max(door+over-.365,...corners.map(h=>h+.15))
const bands=[1.16,5.16,9.16,13.29],eaves=18.44

function wall(a,b,y,quad,tri){
 const [x,z]=a,L=hypot(b[0]-x,b[1]-z),u=(b[0]-x)/L,v=(b[1]-z)/L
 // Work in local metres centred on each wall. Depth increases outwards.
 function pt(s,h,d){s+=L/2;return [x+u*s-v*d,y+h,z+v*s+u*d]}
 const light=.89-.075*v+.045*u
 const face=(l,r,h,k,d,c,s=light)=>quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,s)
 function ledge(l,r,h,k,d,e,c){
  face(l,r,h,k,e,c)
  for(const x of [l,r])quad(pt(x,h,d),pt(x,h,e),pt(x,k,e),pt(x,k,d),c,1,x===l?.76:.83)
  quad(pt(l,k,d),pt(l,k,e),pt(r,k,e),pt(r,k,d),c,1,.99)
  quad(pt(l,h,d),pt(l,h,e),pt(r,h,e),pt(r,h,d),c,1,.61)
 }
 function solid(l,r,h,k,d,e,c){
  ledge(l,r,h,k,d,e,c)
  face(l,r,h,k,d,c,.81)
 }
 function turned(s,d,profile,c,n=10,flute=0){
  let prev
  for(const [h,r] of profile){
   const rim=Array.from({length:n},(_,i)=>{
    const a=i*2*PI/n,w=r-(i%2?flute:0)
    return pt(s+w*cos(a),h,d+w*sin(a))
   })
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n
    quad(prev[i],prev[j],rim[j],rim[i],c,1,.85+.13*cos((i+.5)*2*PI/n-.85)-(flute&&i%2?.08:0))
   }
   prev=rim
  }
 }
 return {L,pt,rim:quad,face,ledge,solid,turned,front:-v*.758-u*.652}
}

function windowBay(w,s,h,width,height,j,f,d,front){
 const {face,ledge}=w,l=s-width*.5,r=s+width*.5,t=h+height
 // The street side mirrors a white sky; a few lower rooms stay dark (388 s).
 const dark=front&&f<3&&(j*7+f*4)%5===0
 const panes=front?dark?[0x4b5257]:[0xa4acb5,0xb0b6bd,0x9aa4ad,0xa9b2b8]:[0x54626a,0x737f85,0x586164,0x404d56,0x818e95,0x475661]
 const glass=panes[(j*5+f*3)%panes.length]
 // Tinted reveals, transoms, three framed lights and a projecting stone sill.
 face(l-.08,r+.08,h-.08,t+.09,d,front?0xc9c5b4:0x8b8468)
 face(l-.04,r+.04,h-.04,t+.015,d+.026,white)
 face(l+.04,r-.04,h+.048,t-.06,d+.047,glass)
 const bar=t-(front?f===3?1.62:.95:f===3?.97:.68)
 for(const side of [-1,1]){
  const x=s+side*width/6
  face(x-.03,x+.03,h+.04,front?bar:t-.05,d+.068,white)
 }
 face(l+.025,r-.025,bar-.04,bar+.04,d+.073,white)
 if(front){
  ledge(l-.115,r+.115,h-.137,h-.048,d-.01,d+.167,limestone)
  face(l+.045,r-.045,t-.16,t-.062,d+.055,0x6b7176)
 }else face(l-.07,r+.07,h-.115,h-.04,d+.083,limestone)
}

function elevation(w,low,front,blind){
 const {L,face,ledge,turned}=w,r=L/2
 face(-r,r,low,eaves,0,plaster)
 face(-r,r,low,1.18,.031,0xb4b6bb)
 ledge(-r,r,1.1,1.32,0,.17,limestone)
 for(const [h,k,d,color] of [[11.98,12.11,.11,cream],[12.86,13.01,.19,white],
    [13.01,13.16,.29,cream],[13.16,13.24,.36,limestone],[16.64,16.8,.15,cream],
    [17.95,18.1,.23,cream],[18.1,18.25,.4,limestone],[18.25,eaves,.51,lead]]){
  ledge(-r-.02,r+.02,h,k,0,d,color)
 }
 if(L<2.1||blind)return
 // Courtyard gable facing the slide. The stairwell projects beyond the classroom bays.
 const [x,,z]=w.pt(0,0,0)
 if(!front&&x< -2590&&z>345&&z<375&&L>16){
  const mid=.04*L
  ledge(mid-1.62,mid+1.62,1.23,18.06,0,.49,cream)
  for(const s of [mid-1.55,mid+1.55])ledge(s-.09,s+.09,1.25,18.06,.49,.62,limestone)
  for(let j=0;j<4;j++){
   const h=bands[j]+.31
   windowBay(w,mid,h-.33,1.74,2.86,2,j,.52,true)
   for(const sign of [-1,1])for(let k=0;k<3;k++){
    const t=mid+sign*(3.12+k*(r-4.9)/2)
    windowBay(w,t,h,1.76,2.49,k,j,.045,true)
    ledge(t-1.03,t+1.03,h+2.5,h+2.64,0,.14,cream)
   }
   for(const [a,b] of [[-r,mid-1.63],[mid+1.63,r]])ledge(a,b,h-.32,h-.18,0,.13,cream)
  }
  for(const s of [-r+.4,r-.4])turned(s,.27,[[.06,.08],[18,.08]],0x6c6458,6)
  return
 }
 const n=front?15:max(1,round((L-.72)/3.02)),step=(L-min(1.6,L*.1))/n
 const width=min(1.69,step*.62)
 for(let j=0;j<n;j++){
  const s=(j-(n-1)/2)*step
  // White panels join the windows of the three lower floors between yellow piers.
  if(front&&abs(j-7)>1)face(s-width/2-.1,s+width/2+.1,1.33,11.97,.018,white)
  for(let f=0;f<4;f++){
   if(front&&f<2&&abs(j-7)<=1)continue
   const h=bands[f]+[.25,.36,.36,.11][f]
   windowBay(w,s,h,width,f===3?3.13:2.36,j,f,.041,front)
  }
  if(j%2===0&&(!front||abs(s)>6)){
   face(s-.68,s+.68,.03,.46,.058,0x383735)
   for(const side of [-1,0,1])face(s+side*.34-.018,s+side*.34+.018,.03,.46,.081,lead)
  }
  if(j<n-1){
   const c=s+step*.5
   if(front&&abs(c)<5.25)continue
   if(front||j%3===2){
    ledge(c-.3,c+.3,1.33,11.96,0,.125,plaster)
   }
  }
 }
 if(L>8){
  for(const s of front?[-r+.36,-5.62,5.62,r-.36]:[-r+.28]){
   turned(s,.29,[[-.13,.076],[17.75,.076],[17.94,.14]],front?0xcbbb74:0x765844,6)
   for(let f=0;f<4;f++)face(s-.125,s+.125,bands[f]+.29,bands[f]+.38,.38,lead)
  }
 }
 if(front){
  for(let s=-r+.2;s<=r-.2;s+=1.65)face(s-.012,s+.012,low,1.09,.044,0x8d8a82)
  for(const y of [.18,.65])face(-r,r,y,y+.022,.046,ash)
  for(let i=0;i<round(L/.52);i++){
   const s=-r+.2+i*.52
   face(s-.018,s+.018,17.84,18.07,.262,limestone)
   face(s-.018,s+.018,eaves,eaves+.6,.12,lead)
  }
  for(const h of [eaves+.3,eaves+.57])face(-r,r,h,h+.031,.14,lead)
 }
}

function portico(w,low){
 const {face,ledge,solid,turned,pt}=w
 const h=bands[0],ivory=0xece7db
 ledge(-5.25,5.25,h,9.15,0,.42,white)
 for(const s of [-4.51,4.51]){
  ledge(s-.76,s+.76,h,9.03,.41,1.33,plaster)
  ledge(s-.79,s+.79,h,h+1.15,.41,1.36,0x9b8f86)
  ledge(s-.84,s+.84,8.72,9.03,.42,1.41,ivory)
 }
 // Two freestanding fluted columns between the two rectangular antae.
 for(const s of [-1.355,1.355]){
  turned(s,1.02,[[h,.55],[h+.13,.55],[h+.18,.51],[h+.29,.5],[h+.34,.475]],ivory,20)
  turned(s,1.02,[[h+.34,.475],[8.59,.439]],white,36,.029)
  turned(s,1.02,[[8.59,.445],[8.65,.51],[8.72,.49],[8.84,.56],[8.89,.58]],ivory,24)
  solid(s-.6,s+.6,8.89,9,.43,1.61,white)
 }
 for(const [j,s] of [-2.71,0,2.71].entries()){
  const wood=0x5f463b
  ledge(s-.96,s+.96,h,4.72,.42,.49,0x4b3529)
  for(const side of [-1,1]){
   const m=s+side*.433
   face(m-.419,m+.419,h+.025,4.05,.55,wood)
   for(const t of [1.48,2.51]){
    const k=t===1.48?2.28:3.79
    face(m-.32,m+.32,t,k,.57,0x553d33)
    face(m-.27,m+.27,t+.065,k-.065,.59,0x6b5044)
   }
   ledge(m-side*.3-.029,m-side*.3+.029,2.03,2.48,.56,.654,0x332b25)
  }
  for(let i=-1.5;i<=1.5;i++)face(s+i*.434-.18,s+i*.434+.18,4.12,4.64,.56,0x8a8f8a)
  windowBay(w,s,6.22,1.67,2.2,j+1,1,.51,true)
  // Relief shield with an open book over each door, 388 s.
  const shield=(r,d,c)=>{const q=[[-.62,5.86],[-.3,5.95],[0,5.86],[.3,5.95],[.62,5.86],[.52,5.3],[.3,5.05],[0,4.97],[-.3,5.05],[-.52,5.3]].map(([u,v])=>pt(s+u*r,5.45+(v-5.45)*r,d)),m=pt(s,5.45,d)
   q.forEach((a,i)=>w.rim(m,a,q[(i+1)%10],m,c,1,.98))}
  shield(1,.56,0x8d857b);shield(.82,.58,0xd6d3ca)
  for(const k of [-1,1])face(s+k*.2-.17,s+k*.2+.17,5.3,5.65,.6,0x9b9388)
 }
 for(const [a,b,y,t,e,c] of [[-5.31,5.31,9,9.24,1.65,limestone],[-5.38,5.38,9.24,9.89,1.62,white],
    [-5.49,5.49,9.89,10.05,1.84,ivory],[-5.59,5.59,10.05,10.15,2,lead]])ledge(a,b,y,t,.1,e,c)
 for(const [s,y,c] of [[4.81,3.26,0x292927],[4.2,3.06,0x262728],[-4.43,3.08,0x233f6b]]){
  const k=s<0?.51:1.09
  ledge(s-.26,s+.26,y,y+k,1.33,1.4,c)
  for(let i=1;i<=3;i++)face(s-.164,s+.164,y+.07*i,y+.07*i+.017,1.423,0xada68f)
 }
 solid(-5.38,5.38,low,h,0,2.15,0xb98b80)
 for(let i=0;i<5;i++)solid(-3.82,3.82,low,h-(i+1)*.159,2.15+.31*i,2.46+.31*i,i%2?0x45454a:0x53524f)
 // Access ramp on the viewer's left.
 w.rim(pt(3.85,h,2.16),pt(10.7,.32,2.16),pt(10.7,.32,3.5),pt(3.85,h,3.5),ash)
 w.rim(pt(3.85,h,3.5),pt(10.7,.32,3.5),pt(10.7,low,3.5),pt(3.85,low,3.5),0x817a70)
}

function court(w,y,ground){
 const {pt,solid,turned,rim}=w
 const floor=(s,d)=>{const [x,,z]=pt(s,0,d);return ground(x,z)-y}
 // Front court, then two flights separated by a level landing. Align the
 // bottom of the staircase with the local terrain even on coarse DEMs.
 function paving(a,b,c,d,h,k,color){
  rim(pt(a,h,c),pt(b,h,c),pt(b,k,d),pt(a,k,d),color,1)
  for(const s of [a,b])rim(pt(s,h,c),pt(s,k,d),pt(s,floor(s,d)-.18,d),pt(s,floor(s,c)-.18,c),ash,1,.86)
  rim(pt(a,k,d),pt(b,k,d),pt(b,floor(b,d)-.16,d),pt(a,floor(a,d)-.16,d),ash,1,.85)
  for(let s=a+1.15;s<b-.02;s+=1.15)
   rim(pt(s,h+.009,c),pt(s+.018,h+.009,c),pt(s+.018,k+.009,d),pt(s,k+.009,d),0x716960,1)
  for(let t=c+1.15;t<d-.025;t+=1.15){
   const f=h+(k-h)*(t-c)/(d-c)+.01
   rim(pt(a,f,t),pt(a,f,t+.018),pt(b,f,t+.018),pt(b,f,t),0x716960,1)
  }
 }
 const first=.365,last=floor(0,20)+.17,drop=first-last,mid=first-drop*.4
 const tile=0x8f8b86
 paving(-5.9,5.9,3.7,11,first,first,tile)
 paving(-7.4,7.4,19.2,29,last,floor(0,29)+.19,0x8a8681)
 // Upper flight to the landing, lower one to the pavement: dark risers, white nosings.
 for(const [start,end,level,to,half,count] of [[11,13.4,first,mid,4.5,8],[15.6,19.2,mid,last,5.6,12]]){
  for(let j=0;j<count;j++){
   const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count
   const h=level+(to-level)*(j+1)/count,e=level+(to-level)*j/count
   rim(pt(-half,e,a),pt(half,e,a),pt(half,h,a),pt(-half,h,a),0x3a3b3c,1,.9)
   rim(pt(-half,h-.035,a-.01),pt(half,h-.035,a-.01),pt(half,h,a-.01),pt(-half,h,a-.01),0x77756f,1,1)
   rim(pt(-half,h,a),pt(half,h,a),pt(half,h,b),pt(-half,h,b),0x6e6c69,1,1)
  }
  solid(-half-.25,half+.25,level-.16,level+.02,start-.34,start+.03,white)
  for(const side of [-1,1]){
   const s=side*(half+.1),c=s+side*.38,foot=d=>floor(c,d)-.5
   // Solid cheek beside the flight with a white coping.
   rim(pt(s,level+.12,start),pt(s,to+.2,end),pt(s,foot(end),end),pt(s,foot(start),start),limestone,1,.85)
   rim(pt(c,level+.12,start),pt(c,to+.2,end),pt(c,foot(end),end),pt(c,foot(start),start),limestone,1,.8)
   rim(pt(s,level+.12,start),pt(s,to+.2,end),pt(c,to+.2,end),pt(c,level+.12,start),white,1)
  }
 }
 paving(-5.6,5.6,13.4,15.3,mid,mid,tile)
 for(const side of [-1,1]){
  // Urns at the foot, robed statues at the head of the upper flight.
  const s=side*6.55,d=17.9,y=mid+.25
  solid(s-.95,s+.95,floor(s,d)-.5,mid-.75,d-.95,d+.95,white);solid(s-1.02,s+1.02,mid-.75,mid-.62,d-1.02,d+1.02,limestone)
  solid(s-.6,s+.6,mid-.62,y,d-.6,d+.6,white);solid(s-.74,s+.74,y,y+.16,d-.74,d+.74,limestone)
  turned(s,d,[[y+.16,.3],[y+.28,.28],[y+.38,.1],[y+.5,.12],[y+.62,.3],[y+.9,.37],[y+1.02,.52],[y+1.08,.52],[y+1.08,.05]],white,10)
  solid(side<0?-7.1:5.7,side<0?-5.7:7.1,mid-.55,mid+.02,15.1,17.4,limestone)
  const q=side*5.25,g=12.6,t=first+.25
  solid(q-.5,q+.5,mid-1,t,g-.5,g+.5,white);solid(q-.6,q+.6,t,t+.13,g-.6,g+.6,limestone)
  turned(q,g,[[t+.13,.36],[t+.3,.37],[t+.32,.33],[t+.9,.25],[t+1.2,.28],[t+1.42,.29],[t+1.55,.17],[t+1.6,.09],[t+1.66,.13],[t+1.8,.14],[t+1.9,.09],[t+1.93,.01]],white,10)
  // Clipped brown bushes behind the statues, planters by the lower steps.
  for(const [u,v,b] of [[8.2,13.2,1.1],[6.9,11.3,.9],[9.6,14,.85]]){
   const k=bank(side*u,v,floor)
   turned(side*u,v,[[k-.1,b*.8],[k+b*.35,b],[k+b*.8,b*.85],[k+b*1.1,b*.35],[k+b*1.15,.02]],0x574b3f,8,.12)
  }
 }
 solid(-5.6,-3.7,floor(-4.6,21)-.1,floor(-4.6,21)+.62,20.6,21.4,0x66694c)
 for(let i=0;i<4;i++)turned(-5.2+i*.38,21,[[floor(-4.6,21)+.6,.24],[floor(-4.6,21)+.95,.3],[floor(-4.6,21)+1.1,.03]],0x5b6f41,7)
 // Street railing with posts and pickets.
 const iron=0x35383a
 for(let s=-9;s<9;s+=1.5){
  const a=floor(s,29.6),b=floor(s+1.5,29.6)
  turned(s,29.6,[[a-.1,.035],[a+1.2,.035]],iron,4)
  for(const h of [.22,1.02])rim(pt(s,a+h,29.6),pt(s+1.5,b+h,29.6),pt(s+1.5,b+h+.045,29.6),pt(s,a+h+.045,29.6),iron,1,.9)
  for(let i=1;i<9;i++){const u=s+i/6;rim(pt(u-.011,a+.22,29.6),pt(u+.011,a+.22,29.6),pt(u+.011,a+1.05,29.6),pt(u-.011,a+1.05,29.6),iron,1,.9)}
 }
 turned(9,29.6,[[floor(9,29.6)-.1,.035],[floor(9,29.6)+1.2,.035]],iron,4)
}
// Height of the made ground before the street front, relative to the building.
// s runs along the wall (positive to the viewer's left), d away from it.
const smooth=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function bank(s,d,floor){
 const f=max(smooth(14,21.5,d),smooth(25,31,abs(s)))
 return -.04+(floor(s,d)+.05+.04)*f
}
function terrace(w,y,ground,walls){
 const {pt,rim,turned,solid}=w
 const floor=(s,d)=>{const [x,,z]=pt(s,0,d);return ground(x,z)-y}
 const P=(s,d)=>pt(s,bank(s,d,floor),d)
 const tone=(s,d)=>{
  const q=.5+.5*sin(s*1.9+d*2.7)*cos(d*1.3-s*.7)
  const pick=d>13&&d<22?[0x574e43,0x5d5344,0x524b40,0x605848]:[0x555c43,0x595e47,0x5d584a,0x515943]
  return pick[min(3,q*4|0)]
 }
 for(const side of [-1,1]){
  const S=[6.05,7.5,9.5,11.5,13.5,15.5,17.5,19.5,21.5,23.5,25.5,27,28.5,30,31.2].map(s=>s*side)
  for(let i=1;i<S.length;i++)for(let d=0;d<22;d+=2)
   rim(P(S[i-1],d),P(S[i],d),P(S[i],d+2),P(S[i-1],d+2),tone(S[i],d),1,d>13?.9:1)
  // Leafless hedge along the crest (390 s), then the mesh fence of the front garden.
  for(let k=0;k<20;k++){
   const s=side*(10.2+k),h=bank(s,14.2,floor),t=.5+.5*sin(k*5.1)
   solid(min(s,s+side),max(s,s+side),h-.2,h+1+.25*t,13.9-.1*t,14.5,k%3?0x544a40:0x5d5145)
  }
  for(let s=6.5;s<27;s+=2.5){
   const a=side*s,b=side*(s+2.5)
   turned(a,7.5,[[-.1,.03],[1.35,.03]],0x5f7468,4)
   for(const h of [.15,.75,1.3])rim(pt(a,h,7.5),pt(b,h,7.5),pt(b,h+.025,7.5),pt(a,h+.025,7.5),0x77847c,1)
  }
 }
 for(const side of [-1,1])for(let d=11;d<20;d+=1.5)rim(pt(side*4.9,bank(side*6.1,d,floor)-.05,d),P(side*6.1,d),P(side*6.1,d+1.5),pt(side*4.9,bank(side*6.1,d+1.5,floor)-.05,d+1.5),0x5a5143,1)
 // Narrow grass berm where the other walls meet the raised ground. Unseen, estimated.
 walls.forEach((v,i)=>{
  if(v===w||v.L<1)return
  const r=v.L/2+.9,low=(s,d)=>{const [x,,z]=v.pt(s,0,d);return ground(x,z)-y+.04}
  for(let s=-r;s<r-.01;s+=2*r/max(1,round(r)))  {
   const e=min(r,s+2*r/max(1,round(r)))
   quadBerm(v,s,e,low)
  }
  // Close the corner towards the next wall.
  const n=walls[(i+1)%walls.length]
  if(n!==w){const k=v.L/2;v.rim(v.pt(k+.9,-.07,.9),v.pt(k+.9,low(k+.9,3.4),3.4),v.pt(k+2.7,low(k+2.7,2.7),2.7),v.pt(k+3.4,low(k+3.4,.9),.9),0x555c43,1,.96)}
 })
}
function quadBerm(v,a,b,low){
 v.rim(v.pt(a,-.07,-.1),v.pt(b,-.07,-.1),v.pt(b,-.07,.9),v.pt(a,-.07,.9),0x595e47,1)
 v.rim(v.pt(a,-.07,.9),v.pt(b,-.07,.9),v.pt(b,low(b,3.4),3.4),v.pt(a,low(a,3.4),3.4),0x555c43,1,.93)
}
// Made ground in world metres, for planting on the bank: ends of the street
// front, then the other outline corners, which set the floor level.
const plan=[[-2553.59,384.12],[-2583.41,350.02],[-2583.8,350.41],[-2587.78,345.76],[-2607.26,362.03],[-2600.5,369.4],[-2590.16,360.87],[-2565.92,388.77],[-2577.44,398.07],[-2569.89,406.6],[-2550.02,389.93],[-2554.39,384.9]]
export function onBank(ground){
 const [[a,b],[c,d]]=plan
 const L=hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L,ox=(a+c)/2,oz=(b+d)/2
 const y=stand(ground(ox-v*29,oz+u*29),plan.map(q=>ground(...q)))
 const floor=(s,k)=>ground(ox+u*s-v*k,oz+v*s+u*k)-y
 // at(s,k): s metres to the viewer's left of the door, k metres from the wall.
 return {at:(s,k)=>[ox+u*s-v*k,oz+v*s+u*k],height:(s,k)=>y+bank(s,k,floor)}
}

function roof(w,a,b,depth,peak,quad,tri){
 const {pt,solid}=w
 const at=(s,d,h=eaves+.02)=>pt(s,h,d)
 const inset=min(5,(b-a)*.24)
 const l=at(a+inset,-depth/2,eaves+peak),r=at(b-inset,-depth/2,eaves+peak)
 quad(at(a,.43),at(b,.43),r,l,slate,2,.91)
 quad(at(a,-depth),l,r,at(b,-depth),slate,2,.76)
 tri(at(a,-depth),at(a,.43),l,lead,2,.91)
 tri(at(b,.43),at(b,-depth),r,slate,2)
 for(let s=a+inset;s<b-inset;s+=1.3){
  quad(at(s,.43,eaves+.043),at(s+.039,.43,eaves+.043),at(s+.039,-depth/2,eaves+peak+.02),at(s,-depth/2,eaves+peak+.02),lead,2)
 }
 for(let s=a+inset+2;s<b-inset;s+=16){
  const d=-depth*.39,h=eaves+peak+.39
  solid(s-.46,s+.46,eaves,h,d-.36,d+.36,0x9d8c7c)
  solid(s-.56,s+.56,h,h+.17,d-.46,d+.46,lead)
 }
}

export function gym(p,ground,quad,tri,fill){
 const heights=p.map(([x,z])=>ground(x,z))
 const wallsAt=y=>p.map((a,i)=>wall(a,p[(i+1)%p.length],y,quad,tri))
 const plain=wallsAt(0),facing=plain.filter(w=>w.L>17).sort((a,b)=>b.front*b.L-a.front*a.L)
 // School 1's mapped facade was edge 10 at survey time; re-identify
 // after any vector tile reordering by matching the street normal.
 const main=plain.indexOf(plain[10]?.L>32&&plain[10].front>.67?plain[10]:facing[0])
 const door=plain[main]?.pt(0,0,29),y=stand(door?ground(door[0],door[2]):max(...heights),heights),low=min(...heights)-y-1.6
 const walls=wallsAt(y),front=walls[main]
 fill(p,(a,b,c)=>tri(...[a,b,c].map(([x,z])=>[x,y+eaves,z]),slate,2))
 for(const w of walls)if(w.L>.02)elevation(w,low,w===front,w!==front&&w.front>.83&&w.L<8)
 if(!front)return
 portico(front,low)
 terrace(front,y,ground,walls)
 court(front,y,ground)
 const r=front.L/2,projected=p.map(([x,z])=>{
  const [a,,b]=front.pt(0,0,0),[u,,v]=front.pt(1,0,0)
  return (x-a)*(u-a)+(z-b)*(v-b)
 })
 roof(front,max(-r-6,min(...projected)),min(r+6,max(...projected)),12,2.36,quad,tri)
 for(const w of walls)if(w!==front&&w.L>=19&&w.L<=32&&abs(w.front)<.55){
  const [x,,z]=w.pt(0,0,0),[u,,v]=front.pt(0,0,0),[a,,b]=front.pt(1,0,0)
  if(abs((x-u)*(a-u)+(z-v)*(b-v))<r-2)continue
  roof(w,-w.L/2,w.L/2,min(10,w.L/2),2.23,quad,tri)
 }
}
