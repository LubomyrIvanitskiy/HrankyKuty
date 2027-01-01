// Former "Lider" gymnasium, Chornovola 5. Front and right side after
// Roman Zotenko's photos 2 & 419 on rozdil.lviv.ua and catalogue entry 35.
// The mapped shell controls the plan. Heights, unseen elevations, roof and
// terrace depths are estimates. Plaques/reliefs have no invented wording.
const {min,max,round,hypot,abs,cos,sin,PI}=Math
const plaster=0xdacaa7,ochre=0xc5ad82,cream=0xefe1bd,white=0xf6f3e9,
      limestone=0xd9d7cb,ash=0x9c9b93,lead=0x6b6865,slate=0x777371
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
 const panes=[0x54626a,0x737f85,0x586164,0x404d56,0x818e95,0x475661]
 const glass=panes[(j*5+f*3)%panes.length]
 // Tinted reveals, transoms, three framed lights and a projecting stone sill.
 face(l-.08,r+.08,h-.08,t+.09,d,0x806646)
 face(l-.04,r+.04,h-.04,t+.015,d+.026,white)
 face(l+.04,r-.04,h+.048,t-.06,d+.047,glass)
 for(const side of [-1,1]){
  const x=s+side*width/6
  face(x-.024,x+.024,h+.04,t-.05,d+.068,white)
 }
 const bar=t-(f===3?.97:.68)
 face(l+.025,r-.025,bar-.033,bar+.033,d+.073,white)
 if(front){
  ledge(l-.115,r+.115,h-.137,h-.048,d-.01,d+.167,limestone)
  face(l+.045,r-.045,t-.17,t-.062,d+.055,0x333b3c)
  if((j+2*f)%5===0)face(l+.07,l+.19,h+.08,bar-.04,d+.061,0xbeb8a8)
  if(f===3){
   // Taller upper windows have slender extra vertical ribs.
   for(const off of [-1,0,1]){
    const x=s+off*width/3
    face(x-.016,x+.016,h+.04,bar-.04,d+.071,ash)
   }
  }
 }else face(l-.07,r+.07,h-.115,h-.04,d+.083,limestone)
}

function elevation(w,low,front,blind){
 const {L,face,ledge,turned}=w,r=L/2
 face(-r,r,low,eaves,0,plaster)
 face(-r,r,low,1.18,.031,0xbab5a9)
 ledge(-r,r,1.1,1.32,0,.17,limestone)
 for(const [h,k,d,color] of [[11.98,12.11,.11,cream],[12.86,13.01,.19,ochre],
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
    ledge(c-.25,c+.25,1.33,11.96,0,.125,0xdeb27b)
    ledge(c-.28,c+.28,11.96,12.19,0,.2,cream)
   }
  }
 }
 if(L>8){
  for(const s of front?[-r+.36,-5.62,5.62,r-.36]:[-r+.28]){
   turned(s,.29,[[-.13,.076],[17.75,.076],[17.94,.14]],0x765844,6)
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
  ledge(s-.76,s+.76,h,9.03,.41,1.33,white)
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
  const wood=j===1?0x785036:0x916444
  ledge(s-.96,s+.96,h,4.98,.42,.49,0x4b3529)
  for(const side of [-1,1]){
   const m=s+side*.433
   face(m-.419,m+.419,h+.025,4.05,.55,wood)
   for(const t of [1.48,2.51]){
    const k=t===1.48?2.28:3.79
    face(m-.32,m+.32,t,k,.57,0x65442c)
    face(m-.27,m+.27,t+.065,k-.065,.59,0xa1744b)
   }
   ledge(m-side*.3-.029,m-side*.3+.029,2.03,2.48,.56,.654,0x332b25)
  }
  for(let i=-1.5;i<=1.5;i++)face(s+i*.434-.18,s+i*.434+.18,4.15,4.89,.56,0x4b4a40)
  windowBay(w,s,5.61,1.67,2.38,j,1,.51,true)
  // Low relief above each transom, represented as a projecting cartouche.
  ledge(s-.14,s+.14,5.18,5.37,.49,.61,limestone)
  for(let i=0;i<10;i++){
   const a=i*PI/10,b=(i+1)*PI/10
   const p=(q,r)=>pt(s+cos(q)*.66*r,5.51-sin(q)*.43*r,.62)
   const q=p(a,1),t=p(b,1)
   if(i===0)face(s-.44,s+.44,5.09,5.15,.6,ivory)
   w.rim(q,t,p(b,.79),p(a,.79),i%2?limestone:ivory)
  }
 }
 for(const [a,b,y,t,e,c] of [[-5.31,5.31,9,9.24,1.65,limestone],[-5.38,5.38,9.24,9.89,1.62,white],
    [-5.49,5.49,9.89,10.05,1.84,ivory],[-5.59,5.59,10.05,10.15,2,lead]])ledge(a,b,y,t,.1,e,c)
 for(const [s,y,c] of [[4.81,3.26,0x292927],[4.2,3.06,0x262728],[-4.43,3.08,0x233f6b]]){
  const k=s<0?.51:1.09
  ledge(s-.26,s+.26,y,y+k,1.33,1.4,c)
  for(let i=1;i<=3;i++)face(s-.164,s+.164,y+.07*i,y+.07*i+.017,1.423,0xada68f)
 }
 solid(-5.38,5.38,low,h,0,2.15,0xbd8270)
 for(let i=0;i<5;i++)solid(-3.82,3.82,low,h-(i+1)*.159,2.15+.31*i,2.46+.31*i,i%2?0x716963:0x847c76)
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
 const first=.365,last=floor(0,18)+.21
 const mid=(first+last)/2,drop=first-last
 paving(-6.2,6.2,3.7,9,first,first,0xa79e93)
 paving(-5.7,5.7,18.3,21.7,last,floor(0,21.7)+.19,0xb8b1a7)
 for(let i=0;i<2;i++){
  const start=9+i*4.65,level=i?mid:first,width=i?4.65:4.32
  const end=i?last:mid
  // When the DEM has already flattened the terrace, use shallow risers.
  const count=drop>.12?min(10,max(3,round(drop/.3))):1
  for(let j=0;j<count;j++){
   const a=start+3.06*j/count,b=start+3.06*(j+1)/count
   const h=level+(end-level)*(j+1)/count
   solid(-width,width,min(h,floor(0,b))-.43,h,a,b,j%2?0x8d8782:0xa59e95)
  }
  paving(-width,width,start+3.06,start+4.65,end,end,0xaaa59a)
  for(const side of [-1,1]){
   const s=side*(width+.39),d=start+2.8
   const c=s-side*.29
   rim(pt(c,level+.2,start),pt(c,end+.24,d),pt(c,floor(c,d)-.5,d),pt(c,floor(c,start)-.5,start),limestone,1)
   rim(pt(c,level+.2,start),pt(c,end+.24,d),pt(c+side*.44,end+.24,d),pt(c+side*.44,level+.2,start),white,1)
   solid(s-.39,s+.39,min(end,floor(s,d))-.45,end+.78,d-.39,d+.39,white)
   solid(s-.48,s+.48,end+.78,end+.9,d-.48,d+.48,limestone)
   if(i===1){
    // Stone urns.
    turned(s,d,[[end+.9,.24],[end+1,.22],[end+1.13,.11],[end+1.26,.16],[end+1.39,.32],[end+1.66,.35],[end+1.7,.4],[end+1.77,.4],[end+1.77,.03]],white,10)
   }else{
    // Tapered ornamental posts flanking the upper flight.
    turned(s,d,[[end+.9,.35],[end+1.01,.36],[end+1.1,.24],[end+1.79,.26],[end+1.98,.19],[end+2.13,.12],[end+2.25,.15],[end+2.38,.035]],limestone,9)
   }
  }
 }
 for(const s of [-6.35,6.35]){
  for(let i=0;i<12;i++){
   const d=6+i*.96,h=floor(s,d)
   solid(s-.65,s+.65,h-.22,h+.87+.11*cos(3*i),d,d+.97,i%3?0x525439:0x625738)
  }
 }
 for(const s of [-4,0,4]){
  const h=last+(floor(0,21.7)+.19-last)*.28
  solid(s-.63,s+.63,h-.12,h+.46,18.96,19.6,0x897c73)
  solid(s-.55,s+.55,h+.46,h+.49,19.01,19.54,0x504335)
  turned(s,19.28,[[h+.46,.17],[h+.76,.26],[h+1.21,.025]],0x395032,7)
 }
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
 const y=max(...heights),low=min(...heights)-y-1.6
 const walls=p.map((a,i)=>wall(a,p[(i+1)%p.length],y,quad,tri))
 const facing=walls.filter(w=>w.L>17).sort((a,b)=>b.front*b.L-a.front*a.L)
 // School 1's mapped facade was edge 10 at survey time; re-identify
 // after any vector tile reordering by matching the street normal.
 const front=walls[10]?.L>32&&walls[10].front>.67?walls[10]:facing[0]
 fill(p,(a,b,c)=>tri(...[a,b,c].map(([x,z])=>[x,y+eaves,z]),slate,2))
 for(const w of walls)if(w.L>.02)elevation(w,low,w===front,w!==front&&w.front>.83&&w.L<8)
 if(!front)return
 portico(front,low)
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
