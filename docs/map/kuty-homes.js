// Гайова, «Частина 1», 00:17–00:30. Horizontal axes in metres, heights above the house datum.
globalThis.KutyHomes=(()=>{
 const {hypot,sin,cos,PI}=Math
 const shade=(c,s)=>c.map(x=>x*s)
 const iron=[.125,.132,.143],felt=[.19,.18,.175],white=[.94,.935,.91],stone=[.38,.39,.41]
 function frame(a,b,base,buffer,skew=0){
  const len=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,w=(b[1]-a[1])/len
  const pos=(x,d)=>[a[0]+(x+d*skew)*u-d*w,a[1]+(x+d*skew)*w+d*u]
  function tri(A,B,C,c,out=buffer,tag=1){
   for(const [x,h,d] of [A,B,C]){
    const [X,Z]=pos(x,d)
    out.push(X,h+base,Z,...c,tag)
   }
  }
  function quad(A,B,C,D,...args){tri(A,B,C,...args);tri(A,C,D,...args)}
  function box(x,z,r,s,y,k,c,out){
   const p=[[x-r,z-s],[x+r,z-s],[x+r,z+s],[x-r,z+s]]
   for(let i=0;i<4;i++){
    const [a,b]=p[i],[e,f]=p[(i+1)%4]
    quad([a,y,b],[e,y,f],[e,k,f],[a,k,b],shade(c,[1,.72,.81,.88][i]),out)
   }
   quad(...p.map(([a,b])=>[a,k,b]),c,out)
  }
  function bar(A,B,r,c,out){
   const [x,y,d]=A,[X,Y,D]=B,l=hypot(X-x,D-d)||1
   const i=r*(D-d)/l,j=r*(x-X)/l
   quad([x-i,y,d-j],[X-i,Y,D-j],[X+i,Y,D+j],[x+i,y,d+j],c,out)
   quad([x,y-r,d],[X,Y-r,D],[X,Y+r,D],[x,y+r,d],shade(c,.82),out)
  }
  return {len,u,w,pos,quad,tri,bar,box}
 }
 function house(index,p,base,bottom,v,near,light,openings){
  const big=index===740
  // The rear survey corners are offset by about 30 cm. Shear the roof with the walls.
  const a=p[1][0]-p[0][0],b=p[1][1]-p[0][1],dx=p[2][0]-p[1][0],dz=p[2][1]-p[1][1]
  const skew=(a*dx+b*dz)/(a*dz-b*dx)
  const {len:L,u,w,quad,tri,bar,box}=frame(p[0],p[1],base,v,skew)
  const H=big?5.05:2.86,S=big?1.16:-.15,D=(a*dz-b*dx)/L
  const plaster=big?[.906,.906,.916]:[.824,.799,.738],roof=big?[.29,.286,.30]:[.263,.242,.222]
  const front=light(w,-u)
  // Trace the actual survey polygon, including the stepped garden-side return of No. 585.
  const local=p.map(([x,z])=>[(x-p[0][0])*u+(z-p[0][1])*w,(z-p[0][1])*u-(x-p[0][0])*w])
  for(const corner of local)corner[0]-=skew*corner[1]
  function wall(i){
   const [x,z]=local[i],[X,Z]=local[(i+1)%p.length],len=hypot(X-x,Z-z)
   const a=(X-x)/len,b=(Z-z)/len,l=light(b*u+a*w,b*w-a*u)
   const at=(t,h,r=0)=>[x+a*t+b*r,h,z+b*t-a*r]
   const plane=(t,k,y,h,r,c,out)=>quad(at(t,y,r),at(k,y,r),at(k,h,r),at(t,h,r),c,out)
   plane(0,len,bottom-base,S,0,shade(big?[.305,.306,.319]:stone,l))
   plane(0,len,S,H,0,shade(plaster,l))
   plane(0,len,S-.074,S,.021,iron,near)
   plane(0,len,S,S+.046,.024,shade(white,l),near)
   if(i%2)for(let j=0;j<5;j++)plane(0,len,H-.07*(j+1),H-.07*j,.009,shade(plaster,l*(.63+.075*j)),near)
   function windowAt(t,y,width,h,door=false){
    const first=v.length/21,r=width/2,A=t-r,B=t+r
    const frame=shade(big?white:[.64,.54,.408],l),trim=shade(big?[.297,.292,.304]:felt,l)
    const rect=(a,b,c,d,s,col)=>plane(a,b,c,d,s,col)
    rect(A-.094,B+.094,y-.092,y+h+.094,.028,trim)
    rect(A,B,y,y+h,.045,frame)
    rect(A+.066,B-.066,y+.072,y+h-.069,.057,door?stone:shade([.218,.265,.304],l))
    if(!door){
     rect(A+.07,B-.07,y+h*.44,y+h-.08,.065,shade([.407,.461,.499],l))
     rect(t-.039,t+.039,y,y+h,.08,frame)
     if(!big)rect(A,B,y+h*.68,y+h*.68+.06,.085,frame)
     quad(at(A-.11,y,.024),at(B+.11,y,.024),at(B+.11,y-.036,.22),at(A-.11,y-.036,.22),frame)
     rect(A-.11,B+.11,y-.078,y-.036,.22,frame)
     for(const j of [A-.094,B+.094])quad(at(j,y-.09),at(j,y+h+.094),at(j,y+h+.094,.11),at(j,y-.09,.11),trim)
     rect(A-.094,B+.094,y+h-.04,y+h+.094,.11,trim)
    }else for(let j=1;j<9;j++)rect(A+.07,B-.07,y+j*h/9,y+j*h/9+.023,.07,iron)
    openings?.push({wall:i,kind:door?'door':'window',t:t/len,half:r+.11,low:y-.092,high:y+h+.094,ceiling:y>H?H+3.7:H,near:false,first,end:v.length/21})
   }
   if(big&&i===0){
    for(const side of [-1,1]){
     windowAt(len/2+side*len*.228,2.14,1.85,1.93)
     windowAt(len/2+side*1.12,5.64,1.31,1.58)
    }
    windowAt(len/2,-1.38,3.48,2.39,true)
    plane(0,len,4.83,4.868,.035,shade(plaster,.69),near)
    box(len-.94,-.21,.31,.18,3.18,3.68,[.74,.739,.71],near)
    for(let j=0;j<7;j++)plane(len-1.19,len-.69,3.24+j*.055,3.26+j*.055,.402,stone,near)
   }
   if(big&&i===3){
    for(const d of [3.32,9.37])windowAt(len-d,2.14,1.94,1.93)
    windowAt(len-3.32,-.66,1.25,1.19)
   }
   if(!big&&i===0)for(const t of [.27,.73])windowAt(len*t,.24,1.18,1.45)
   if(!big&&i===3)for(const t of [.28,.72])windowAt(len*t,.51,1.18,1.45)
  }
  for(let i=0;i<p.length;i++)wall(i)
  const M=L/2,R=big?4.25:2.43,hip=big?2.2:0,over=big?.57:.36
  const peak=H+R,y=x=>peak-Math.abs(x-M)*R/M
  for(const d of [0,D]){
   const c=shade(big?plaster:felt,d? .77:front)
   if(hip)quad([0,H,d],[L,H,d],[M+hip,y(M+hip),d],[M-hip,y(M-hip),d],c)
   else tri([0,H,d],[L,H,d],[M,peak,d],c)
   if(!big)for(let j=.06;j<L;j+=.145){
    const z=d?d+.015:-.015
    quad([j,H,z],[j+.019,H,z],[j+.019,y(j),z],[j,y(j),z],iron,near)
   }
  }
  for(const side of [-1,1]){
   const pt=(r,d,h=0)=>[M+r*side,peak-r*R/M+h,d]
   const start=r=>Math.max(0,hip-r)-over
   const edge=M+over
   const A=pt(edge,-over),B=pt(hip,-over),C=pt(hip,D+over),E=pt(edge,D+over)
   const tint=shade(roof,.79+.24*light(side*u,side*w))
   quad(A,B,C,E,tint,v,2)
   if(hip)quad(B,pt(0,start(0)),pt(0,D-start(0)),C,tint,v,2)
   for(const d of [-over,D+over]){
    quad(pt(edge,d),pt(hip,d),pt(hip,d,-.19),pt(edge,d,-.19),felt)
    quad(pt(edge,d,-.19),pt(hip,d,-.19),pt(hip,d<0?0:D,-.19),pt(edge,d<0?0:D,-.19),felt)
   }
   quad(A,E,pt(edge,D+over,-.18),pt(edge,-over,-.18),iron)
   quad(pt(edge,-over,-.18),pt(edge,D+over,-.18),pt(M,D+over,-.18),pt(M,-over,-.18),felt)
   for(let j=1;j<= (big?26:14);j++){
    const r=j*edge/(big?26:14),f=start(r)+.015
    quad(pt(r,f,.024),pt(r,D-f,.024),pt(r-.039,D-f,.024),pt(r-.039,f,.024),shade(tint,1.16),near,2)
    quad(pt(r,f,.024),pt(r,D-f,.024),pt(r,D-f),pt(r,f),shade(tint,.81),near,2)
   }
   if(big){
    const x=M+side*(M+.062)
    box(x,.13,.064,.064,bottom-base,H-.73,iron,near)
    bar([x,H-.73,.13],pt(edge,.13,-.12),.062,iron,near)
   }
  }
  if(hip)for(const d of [-over,D+over]){
   const a=[M-hip,y(M-hip),d],b=[M+hip,y(M+hip),d],c=[M,peak,d+(d<0?hip:-hip)]
   tri(a,b,c,shade(roof,.87),v,2)
   bar(a,c,.091,felt);bar(b,c,.091,felt)
   quad(a,b,[b[0],b[1]-.19,d],[a[0],a[1]-.19,d],felt)
   quad([a[0],a[1]-.19,d],[b[0],b[1]-.19,d],[b[0],b[1]-.19,d<0?0:D],[a[0],a[1]-.19,d<0?0:D],felt)
  }
  bar([M,peak,hip-over],[M,peak,D-hip+over],.093,felt)
  if(big){
   box(M-.76,8.8,.37,.42,peak-1.1,peak+.65,[.33,.291,.267])
   box(M-.76,8.8,.44,.49,peak+.65,peak+.78,iron)
  }else{
   const [x,d]=local[4]
   quad([x-.32,H+.025,d-.2],[x-.32,H+.025,D+.29],[.12,H+.44,D+.29],[.12,H+.44,d-.2],roof,v,2)
   quad([x,H,d],[x,H,D],[x,H+.1,D],[x,H+.1,d],felt)
   for(const z of [d,D])quad([x,H,z],[0,H,z],[0,H+.44,z],[x,H+.09,z],felt)
  }
 }
 // One near-field mesh in place of the two default fence panels and gate.
 function yard(v,level,winterTree){
  const {len,pos,quad,tri,bar,box}=frame([108.851,-77.916],[111.318,-80.592],0,v)
  const ground=(x,z=0)=>level(pos(x,z))
  const posts=[-6.28,-4.19,-2.1,0,len,len+1.25,len+3.78,len+6.28]
  const ash=[.216,.219,.227]
  for(const [i,x] of posts.entries()){
   const h=ground(x),k=h+1.89
   box(x,0,.167,.167,h-.36,k,[.897,.871,.823])
   box(x,0,.196,.196,k,k+.059,iron)
   if(!i)continue
   const a=posts[i-1],b=x,A=ground(a),B=h,gate=i===4||i===5
   const band=(y,k,d,e,c)=>quad([a,A+y,d],[b,B+y,d],[b,B+k,e],[a,A+k,e],c)
   if(!gate){
    band(-.43,.39,-.11,-.11,stone)
    band(.39,.43,-.13,-.13,shade(stone,1.23))
    band(.43,.43,-.13,.13,stone)
    for(let j=0;j<7;j++){
     const p=a+(b-a)*j/7,q=p+(b-a)/7-.016,y=A+(B-A)*j/7
     quad([p,y+.01,-.117],[q,y+.01,-.117],[q,y+.34,-.117],[p,y+.34,-.117],shade(stone,.76+.17*sin(j*8+i)))
    }
   }
   band(gate?.08:.425,1.79,0,0,iron)
   for(let j=gate?0:3;j<15;j++){
    const y=.08+.114*j
    band(y,y+.082,-.062,-.014,ash)
    band(y+.082,y+.097,-.014,-.01,stone)
   }
   if(gate){
    const mid=(a+b)/2,y=(A+B)/2
    if(i===4)box(mid,0,.032,.075,y+.053,y+1.8,iron)
    for(const sign of [-1,1]){
     const t=mid+sign*(i===4?1.23:.18)
     for(let j=0;j<4;j++){
      const k=y+.38+j*.286
      bar([t-.16*sign,k+.15,-.084],[t+.145*sign,k-.14,-.084],.029,[.663,.67,.654])
     }
    }
   }
  }
  // Steel canopy over the garage. Open ribs, no opaque roof.
  const top=ground(1.82)+2.92
  for(const z of [.23,1.54,2.96]){
   for(const x of [-.52,4.2])box(x,z,.039,.039,ground(x,z)-.18,top,iron)
   const rib=x=>[x,top+.42*sin(PI*(x+.52)/4.72),z]
   for(let j=0;j<10;j++)bar(rib(-.52+.472*j),rib(-.52+.472*(j+1)),.034,iron)
  }
  for(let j=0;j<=6;j++){
   const x=-.52+4.72*j/6,h=top+.42*sin(PI*j/6)
   bar([x,h,.23],[x,h,3.1],.031,iron)
  }
  for(let j=0;j<7;j++){
   const a=len*j/7,b=a+len/7
   const p=(x,z)=>[x,ground(x,z)+.057,z]
   quad(p(a,.02),p(b,.02),p(b,3.04),p(a,3.04),shade(stone,1.22+.035*(j%2)))
  }
  // Tapered evergreens by the wicket and lower orchard crowns uphill.
  function crown(x,z,y,r,h,seed,conifer){
   const ring=(i,j)=>{
    const a=i*PI/4+j*.23,s=r*(conifer?[.53,1,.76,.48,0]:[.26,.89,1,.73,0])[j]*(1+.14*sin(seed+i*9+j))
    return [x+s*cos(a),y+h*([0,.2,.46,.74,1][j]+(j===4?0:.045*sin(i*3+seed))),z+s*sin(a)]
   }
   for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const a=ring(i,j),b=ring(i+1,j),c=ring(i+1,j+1),d=ring(i,j+1)
    const col=shade(conifer?[.155,.255,.135]:[.269,.374,.161],.68+j*.126+.16*sin(i*3+seed+j))
    tri(a,b,c,col)
    if(j<3)tri(a,c,d,shade(col,1.085))
   }
  }
  for(let i=0;i<5;i++){
   const x=5.47+i*1.04,z=1.27+.12*sin(4*i),y=ground(x,z)
   box(x,z,.083,.083,y-.24,y+1.1,felt)
   crown(x,z,y+.36,.93,3.75+.53*sin(i*3.88),i,true)
  }
  for(const [x,z,r,h] of [[-10.2,3.2,1.38,3.58],[-15.76,5.6,2.19,7.2],[-12.8,8.75,1.48,3.2]]){
   const y=ground(x,z)
   if(winterTree){winterTree(v,...pos(x,z),y,h,r,Math.abs(sin(x)));continue}
   box(x,z,.104,.107,y-.3,y+h*.46,felt)
   for(let i=0;i<4;i++){
    const a=2.4*i+x,b=x+.53*r*cos(a),d=z+.53*r*sin(a),k=y+h*(.5+.078*i)
    bar([x,y+h*.27,z],[b,k,d],.091,felt)
    crown(b,d,k-h*.19,r*.75,h*.47,i+x,false)
   }
  }
  for(let i=0;i<8;i++){
   const x=-6.79-i*.99,z=.86+.69*sin(i*5)
   if(winterTree){winterTree(v,...pos(x,z),ground(x,z),1.3,.8,i/8,true);continue}
   crown(x,z,ground(x,z)-.12,.84,1.16+.37*sin(i*4),i,false)
  }
 }
 return {house,yard}
})()
