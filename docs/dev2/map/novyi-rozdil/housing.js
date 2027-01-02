// Local walk-up family. The coordinates identify building contours, not addresses.
// Proportions from the street-facing bays at 07:22. The other elevations are inferred.
const {sin,abs,min,max,round}=Math
const types=[
 // Centre, floors, plaster, balcony stack (open, glazed, screened), entrance side.
 [-2615,311,3,0xb4a58b,'sgog',1],[-2683,367,3,0xc6b395,'gogs',1],
 [-2631,271,3,0xb9aa91,'oggs',-1],[-2656,292,3,0xbeaf98,'goso',1],
 [-2682,313,3,0xb7aa92,'gsog',-1],[-2738,361,3,0xc8b295,'sogg',1],
 [-2762,383,3,0xc9ab8c,'ggos',-1],[-2788,403,3,0xb9aa91,'gogs',1],
 [-2756,430,3,0xd4b497,'ggos',1],[-2741,459,3,0xbbaa8b,'gogs',-1]
]
export function blockType(x,z){
 return types.findIndex(([a,b])=>(x-a)**2+(z-b)**2<49)
}
const brown=0x56473d,zinc=0x716e64,cream=0xe0dacc,iron=0x3a3935
export function walkup(index,edges,major,base,low,quad,tri,near){
 const [,,n,stucco,stack,entrySide]=types[index]
 const plinth=.76,pitch=3.08,eave=plinth+pitch*n+.29
 const rand=i=>{const t=sin(29.701*i+index*77.43)*8731.8;return t-Math.floor(t)}
 for(const {x,z,l,dx,dz} of edges){
  const pt=(u,h,d)=>[x+dx*u-dz*d,base+h,z+dz*u+dx*d]
  const light=.88+.08*dx-.065*dz
  const face=(a,b,h,H,d,c,s=1)=>quad(pt(a,h,d),pt(b,h,d),pt(b,H,d),pt(a,H,d),c,1,s*light)
  const side=(u,h,H,d,D,c,s=.72)=>quad(pt(u,h,d),pt(u,H,d),pt(u,H,D),pt(u,h,D),c,1,s)
  const horizontal=(a,b,h,d,D,c,s)=>quad(pt(a,h,d),pt(b,h,d),pt(b,h,D),pt(a,h,D),c,1,s)
  function box(a,b,h,H,d,D,c){
   face(a,b,h,H,D,c);side(a,h,H,d,D,c);side(b,h,H,d,D,c,.85)
   horizontal(a,b,H,d,D,c,1);horizontal(a,b,h,d,D,c,.51)
  }
  const long=l>21,entry=long&&((dx+dz*.21)*entrySide>0)
  const bays=long?(l>35?12:8):l>9?3:1,span=(l-1.05)/bays
  if(!near){
   face(0,l,low,eave,0,stucco)
   face(0,l,low,plinth,.03,0x81796a)
   face(0,l,eave-.61,eave,.02,stucco,.74)
   box(-.38,l+.38,eave-.18,eave+.03,0,.49,0x514942)
   box(-.28,l+.28,eave-.07,eave+.035,.46,.58,zinc)
   if(long)for(let u=3.9;u<l-1;u+=8.15){
    const h=eave+2.16+rand(u)*.38
    box(u-.64,u+.64,eave-.12,h,-4.4,-3.61,0x836e5c)
    face(u-.64,u+.64,eave,h,-4.4,0x756252)
    box(u-.72,u+.72,h,h+.15,-4.5,-3.53,0x585047)
    for(let j=-1;j<=1;j++)face(u+j*.34-.1,u+j*.34+.1,h-.32,h-.1,-3.59,iron)
   }
   // Keep dark openings and a readable cornice as the detailed pass fades out.
   for(let i=0;i<bays;i++)for(let k=0;k<n;k++){
    const m=.525+(i+.5)*span,y=plinth+k*pitch
    face(m-.63,m+.63,y+.84,y+2.36,.022,0x544f49)
   }
   continue
  }
  // Narrow rain streaks, grime under the eaves and along downpipes.
  for(let j=0;j<l*2;j++){
   const a=rand(j+19)*l,w=.027+rand(j+4)*.085
   const start=eave-.5-rand(j)*.61
   face(a,min(l,a+w),start,eave-.48,.024,stucco,.94)
   face(a,min(l,a+.42*w),start-.17,eave-.5,.026,stucco,.96)
  }
  for(let k=0;k<4;k++)face(0,l,eave-.7-k*.1,eave-.6-k*.1,.013,stucco,.83+.04*k)
  for(const m of [.33,l-.33]){
   face(m-.17,m+.14,plinth,eave-.2,.04,stucco,.85)
   face(m-.1,m+.1,.18,eave-.13,.08,0x5f594f)
   box(m-.054,m+.054,.28,eave-.13,.08,.19,zinc)
   for(let h=.64;h<eave;h+=2.85)face(m-.08,m+.08,h,h+.07,.2,iron)
  }
  for(let j=0;j<bays;j++){
   const m=.525+(j+.5)*span,stair=entry&&(j===2||j===bays-3)
   const balcony=long&&(entry?[0,4,bays-5,bays-1]:[1,3,bays-4,bays-2]).includes(j)
   if(j%2===0){
    face(m-.46,m+.46,.17,.56,.048,0x35312e)
    for(let t=-2;t<=2;t++)face(m+t*.15-.014,m+t*.15+.014,.17,.56,.064,zinc)
   }
   for(let k=0;k<n;k++){
    const y=plinth+pitch*k,r=rand(j*10+k),f=r<.25?brown:r<.42?0xb2a28d:cream
    const a=m-(stair?.48:.78),b=2*m-a,h=y+(stair?-.61:.76),H=y+2.45
    if(stair&&!k){
     box(m-.94,m+.94,.23,2.88,0,.13,0x867f71)
     face(m-.77,m+.77,.32,2.7,.15,0x31483d)
     for(const u of [m-.68,m+.035]){
      face(u,u+.62,1.39,2.5,.16,0x202b2a)
      face(u,u+.62,.48,1.23,.16,0x485d52)
     }
     box(m-.11,m-.07,1.04,1.5,.16,.23,cream)
     face(m-1.29,m+1.29,2.65,3.28,.036,stucco,.56)
     box(m-1.22,m+1.22,2.79,2.94,0,1.49,zinc)
     for(let i=0;i<3;i++)box(m-1,m+1,.12*i,.12*i+.13,0,1.62-.32*i,0x938d82)
     continue
    }
    // Deep reveals, divided glass, curtain edges and zinc sill.
    for(const u of [a,b-.07]){
     face(u-.04,u+.08,h-.17-r*.38,h-.09,.039,stucco,.9)
     face(u,u+.036,h-.27-r*.38,h-.135,.043,stucco,.84)
    }
    face(a-.11,b+.11,h-.13,H+.08,.045,0x73695b)
    face(a,b,h,H,.062,f)
    const count=stair?1:r>.63?3:2
    for(let i=0;i<count;i++){
     const u=a+(b-a)*i/count+.05,v=a+(b-a)*(i+1)/count-.05
     face(u,v,h+.061,H-.07,.073,[0x414647,0x64635e,0x525958,0x384044][(i+j+k)%4])
     face(u,v,H-.43,H-.07,.08,0x7b8586,.92)
     if(i===0&&r>.32)face(u,u+.095,h+.12,H-.44,.085,0xb2ada4)
    }
    face(a,b,H-.49,H-.43,.09,f)
    box(a-.08,b+.08,h-.1,h-.035,.02,.24,0xb2aba0)
    if(!balcony||!k)continue
    const A=m-1.31,B=m+1.31,S=y+.98,style=index===0&&j===0?(k===1?'s':'g'):stack[(j+(k-1)*2)%4]
    face(A-.03,B+.11,y-.5,y,.033,stucco,.58)
    face(A-.09,B+.17,y-.7,y-.5,.031,stucco,.78)
    box(A,B,y-.17,y,0,1.13,0x90897f)
    if(style==='g'){
     box(A,B,y,S,.01,1.09,r<.55?0xc7c8c1:0xaba79c)
     face(A,B,S,S+1.61,1.09,cream)
     for(let i=0;i<4;i++){
      const u=A+i*.655
      face(u+.042,u+.616,S+.08,S+1.54,1.11,i%2?0x596569:0x434b4d)
      face(u+.042,u+.616,S+1.16,S+1.52,1.13,0x839190)
     }
     for(const v of [A,B])side(v,S,S+1.61,0,1.09,0x666c6a)
     box(A-.07,B+.07,S+1.61,S+1.7,0,1.22,zinc)
    }else{
     if(style==='s')box(A,B,y+.08,S-.08,.01,1.07,0x55514c)
     else for(let i=0;i<=15;i++)face(A+.173*i,A+.173*i+.028,y,S,1.07,iron)
     box(A,B,S-.05,S,1.04,1.13,iron)
     for(const v of [A,B])side(v,S-.07,S,0,1.1,iron)
     if(k===1&&(j===0||j===1)){
      for(const [i,c] of [0xe4dfd3,0x967b73,0xbfc7c6,0x514853].entries()){
       const u=A+.12+i*.55
       quad(pt(u,S+.36,1.16),pt(u+.52,S+.3,1.16),pt(u+.49,S-.38-rand(i)*.45,1.21),pt(u+.07,S-.45,1.18),c)
      }
     }
    }
   }
  }
 }
 return eave
}
