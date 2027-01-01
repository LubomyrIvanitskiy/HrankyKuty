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
 function house(index,p,base,bottom,v,near,light,openings,finish){
  const stable=index===262,big=index===740,neighbor=index===925,cottage=index===553,barn=index===790,rotate=neighbor||cottage||barn
  // Model from the gable visible behind the thuja row. Keep the editor's
  // survey wall order (road first), even though the gable is wall 3.
  if(rotate)p=[p[3],p[0],p[1],p[2]]
  // The rear survey corners are offset by about 30 cm. Shear the roof with the walls.
  const a=p[1][0]-p[0][0],b=p[1][1]-p[0][1],dx=p[2][0]-p[1][0],dz=p[2][1]-p[1][1]
  const skew=(a*dx+b*dz)/(a*dz-b*dx)
  const {len:L,u,w,quad,tri,bar,box}=frame(p[0],p[1],base,v,skew)
  const H=stable?2.84:barn?3.36:cottage?3.58:big?5.05:neighbor?3.86:2.86,S=stable?.13:barn?.24:cottage?.56:big?1.16:neighbor?.76:-.15,D=(a*dz-b*dx)/L
  const plaster=finish?.wall||(stable?[.566,.379,.273]:barn?[.705,.683,.625]:cottage?[.625,.608,.584]:big?[.906,.906,.916]:neighbor?[.791,.61,.517]:[.824,.799,.738]),roof=finish?.roof||(stable?[.306,.279,.248]:barn?[.476,.306,.225]:cottage?[.355,.345,.348]:big?[.29,.286,.30]:neighbor?[.709,.439,.348]:[.263,.242,.222])
  const front=light(w,-u)
  // Trace the actual survey polygon, including the stepped garden-side return of No. 585.
  const local=p.map(([x,z])=>[(x-p[0][0])*u+(z-p[0][1])*w,(z-p[0][1])*u-(x-p[0][0])*w])
  for(const corner of local)corner[0]-=skew*corner[1]
  const M=L/2,R=stable?1.73:barn?2.36:cottage?3.04:big?4.25:neighbor?2.71:2.43,hip=big?2.2:neighbor?1.18:index===584?.96:0,over=big?.57:.36
  const porchWidth=1.62,porchEnd=4.84
  function wall(i){
   const [x,z]=local[i],[X,Z]=local[(i+1)%p.length],len=hypot(X-x,Z-z)
   const a=(X-x)/len,b=(Z-z)/len,l=light(b*u+a*w,b*w-a*u)
   const at=(t,h,r=0)=>[x+a*t+b*r,h,z+b*t-a*r]
   const plane=(t,k,y,h,r,c,out)=>quad(at(t,y,r),at(k,y,r),at(k,h,r),at(t,h,r),c,out)
   plane(0,len,bottom-base,S,0,shade(big?[.305,.306,.319]:(neighbor?[.56,.52,.47]:stable?[.56,.49,.46]:stone),l))
   if(neighbor&&i===1)for(let row=0;row<6;row++){
    const y=S-.224*(row+1)
    for(let j=0;j<len;j+=.51){
     const a=j+(row%2)*.24,b=Math.min(len,a+.493)
     if(b>a)plane(a,b,y,y+.204,.018,shade([.641,.593,.52],l*(.93+.09*sin(j*2+row))))
    }
   }
   plane(0,len,S,H,0,shade(plaster,l))
   plane(0,len,S-.074,S,.021,iron,near)
   plane(0,len,S,S+.046,.024,shade(white,l),near)
   if(i%2)for(let j=0;j<5;j++)plane(0,len,H-.07*(j+1),H-.07*j,.009,shade(plaster,l*(.63+.075*j)),near)
   function windowAt(t,y,width,h,door=false){
    const first=v.length/21,r=width/2,A=t-r,B=t+r
    const frame=shade(neighbor?[.49,.357,.296]:big||cottage?white:[.64,.54,.408],l),trim=shade(big?[.297,.292,.304]:felt,l)
    const rect=(a,b,c,d,s,col)=>plane(a,b,c,d,s,col)
    rect(A-.094,B+.094,y-.092,y+h+.094,.028,trim)
    rect(A,B,y,y+h,.045,frame)
    rect(A+.066,B-.066,y+.072,y+h-.069,.057,door?stone:shade([.218,.265,.304],l))
    if(!door){
     rect(A+.07,B-.07,y+h*.44,y+h-.08,.065,shade([.407,.461,.499],l))
     if(neighbor&&i===1){
      rect(A+.07,B-.07,y+.07,y+h-.08,.069,shade([.74,.72,.7],l))
      for(const x of [t-width/6,t+width/6])rect(x-.03,x+.03,y,y+h,.08,frame)
     }else rect(t-.039,t+.039,y,y+h,.08,frame)
     if(!big)rect(A,B,y+h*.68,y+h*.68+.06,.085,frame)
     quad(at(A-.11,y,.024),at(B+.11,y,.024),at(B+.11,y-.036,.22),at(A-.11,y-.036,.22),frame)
     rect(A-.11,B+.11,y-.078,y-.036,.22,frame)
     for(const j of [A-.094,B+.094])quad(at(j,y-.09),at(j,y+h+.094),at(j,y+h+.094,.11),at(j,y-.09,.11),trim)
     rect(A-.094,B+.094,y+h-.04,y+h+.094,.11,trim)
    }else for(let j=1;j<9;j++)rect(A+.07,B-.07,y+j*h/9,y+j*h/9+.023,.07,iron)
    openings?.push({wall:rotate?(i+3)%4:i,kind:door?'door':'window',t:t/len,half:r+.11,low:y-.092,high:y+h+.094,ceiling:y>H?H+3.7:H,near:false,first,end:v.length/21})
   }
   if(big&&i===0){
    for(const side of [-1,1]){
     windowAt(len/2+side*len*.228,2.14,1.85,1.93)
     windowAt(len/2+side*1.12,5.64,1.31,1.58)
    }
    windowAt(len*garageFraction,-1.38,3.48,2.39,true)
    plane(0,len,4.83,4.868,.035,shade(plaster,.69),near)
    box(len-.94,-.21,.31,.18,3.18,3.68,[.74,.739,.71],near)
    for(let j=0;j<7;j++)plane(len-1.19,len-.69,3.24+j*.055,3.26+j*.055,.402,stone,near)
   }
   // 39150. Approach from the street, then turn left on the landing.
   if(big&&i===1){
    const door=3.56
    windowAt(door,S,1.06,2.19,true)
    plane(door-.44,door+.44,S+.1,S+2.1,.084,[.244,.182,.146])
    plane(door-.35,door+.35,S+.94,S+1.99,.09,[.225,.286,.315])
    plane(door-.38,door-.26,S+.84,S+.89,.097,white)
    if(openings)openings.at(-1).end=v.length/21
    const side=L+porchWidth,finish=porchEnd-.25
    const landing=2.84,rise=.18
    for(let j=0;j<9;j++){
     const z=.14+j*.30,h=S-(8-j)*rise
     box(L+porchWidth/2,z+.15,porchWidth/2,.15,bottom-base,h,[.571,.559,.536])
     box(L+porchWidth/2,z+.008,porchWidth/2,.021,h-.038,h,[.72,.714,.695],near)
    }
    const panel=(x,r,y,k,c)=>box(x,finish/2,r,finish/2,y,k,c)
    box(L+porchWidth/2,(landing+finish)/2,porchWidth/2,(finish-landing)/2,bottom-base,S,stone)
    const soffit=x=>H-x*R/M-.18
    panel(side,.095,bottom-base,S,[.305,.306,.319])
    panel(side,.095,S,soffit(porchWidth-.095),shade(plaster,l))
    for(const d of [finish-.16,finish]){
     quad([L,S,d],[side,S,d],[side,soffit(porchWidth),d],[L,soffit(0),d],shade(plaster,.69))
    }
    // Narrow timber rail on the outer wall inside the recess.
    bar([side-.16,.15,.17],[side-.16,S+.83,landing],.048,felt)
    bar([side-.16,S+.83,landing],[side-.16,S+.83,finish-.16],.048,felt)
   }
   if(big&&i===3){
    for(const d of [3.32,9.37])windowAt(len-d,2.14,1.94,1.93)
    windowAt(len-3.32,-.66,1.25,1.19)
   }
   // 00:37–41. The long side of the outbuilding overlooks the yard.
   if(stable){
    if(finish&&i===0){
     const n=Math.ceil(len/.32)
     for(let r=0;r<16;r++)for(let j=0;j<n;j++){
      const x=(j+.42*(r%2))*len/n
      plane(x,Math.min(len,x+len/n-.012),S+.15*r,S+.15*r+.138,.021,shade(plaster,l*(.92+.085*cos(j+11*r))),near)
     }
    }
    if(i===3){
     // Yard elevation at 00:48. Timber below the eaves, small high openings.
     // Brick on the street end continues partway along the stable.
     for(let j=0;j<14;j++){
      const y=.37+j*.119
      plane(len*.32,len,y,y+.011,.013,shade([.69,.49,.41],l))
     }
     plane(0,len,2.07,H,.028,shade(felt,l))
     for(let j=0;j<60;j++)plane(len*j/60,len*(j+.96)/60,2.12,H,.049,shade([.295,.247,.198],l*(.94+.1*cos(j*1.7))),near)
     for(const t of [.16,.32,.68,.84]){
      const x=t*len
      plane(x-.54,x+.54,1.68,2.27,.061,iron)
      plane(x-.46,x+.46,1.74,2.19,.074,[.101,.098,.087])
     }
     windowAt(len*.5,-.14,1.68,2.19,true)
    }
    return
   }
   if(barn){
    if(i===3){
     for(const t of [.235,.716]){
      const mid=len*t
      plane(mid-1.61,mid+1.61,-.18,2.61,.03,iron)
      for(let j=0;j<16;j++){
       const edge=mid-1.53+j*.19
       plane(edge,edge+.18,-.15,2.48,.055,shade([.425,.378,.339],l*(.91+.09*cos(j*3))))
      }
      for(const h of [.24,1.93])plane(mid-1.54,mid+1.54,h,h+.065,.075,iron,near)
      plane(mid-1.71,mid+1.71,2.59,2.75,.09,felt)
     }
    }
    if(i===0)plane(.22,len-.22,H-.14,H+.01,.034,stone)
    return
   }
   if(cottage){
    if(i===1){
     windowAt(len*.5,.08,1.02,2.36,true)
     for(const t of [.174,.826])windowAt(len*t,.94,1.51,1.47)
     palePorch(p[1],p[2],base,bottom,v,near)
    }
    if(i===0)windowAt(len*.77,.94,1.32,1.47)
    return
   }
   if(neighbor){
    if(i===0)for(const t of [.37,.61])windowAt(len*t,.81,1.07,1.94)
    if(i===1){
     for(const t of [.19,.81]){
      windowAt(len*t,1.12,1.44,1.72)
      plane(len*t-.89,len*t+.89,2.94,3.036,.127,shade([.725,.514,.411],l))
     }
     for(const t of [.024,.976])plane(len*t-.11,len*t+.11,S,H-.14,.039,shade([.74,.52,.401],l))
     windowAt(len*entrance,-.23,1.14,2.49,true)
     plane(0,len,H-.15,H-.04,.17,shade(white,.8),near)
     glassPorch(p[1],p[2],base,bottom,v,near)
    }
    return
   }
   if(!big&&i===0)for(const t of [.27,.73])windowAt(len*t,.24,1.18,1.45)
   if(!big&&i===3)for(const t of [.28,.72])windowAt(len*t,.51,1.18,1.45)
  }
  for(let i=0;i<p.length;i++)wall(i)
  const peak=H+R,y=x=>peak-Math.abs(x-M)*R/M
  for(const d of [0,D]){
   const boards=index===584||stable
   const c=shade(boards?[.345,.25,.192]:big?plaster:felt,d? .77:front)
   if(boards&&!d){
    const n=Math.ceil(L/.165)
    for(let j=0;j<n;j++){
     const a=j*L/n,b=(j+.94)*L/n
     const edge=t=>Math.min(y(t),y(M+hip))
     quad([a,H,-.021],[b,H,-.021],[b,edge(b),-.021],[a,edge(a),-.021],shade(c,.86+.23*sin(j*2.811)))
    }
    box(M,-.036,M+.03,.042,H-.084,H+.021,[.27,.201,.159])
   }
   if(hip)quad([0,H,d],[L,H,d],[M+hip,y(M+hip),d],[M-hip,y(M-hip),d],c)
   else tri([0,H,d],[L,H,d],[M,peak,d],c)
   if(!hip&&(!boards||d))for(let j=.06;j<L;j+=.145){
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
   if(neighbor&&side===1){
    const brick=[.55,.31,.234]
    box(M+.47,D*.704,.29,.31,peak-.94,peak+.84,brick)
    box(M+.47,D*.704,.34,.36,peak+.83,peak+.96,felt)
    box(L+.09,D-.38,.063,.06,bottom-base,H-.49,stone)
    bar([L+.09,H-.49,D-.38],pt(edge,D-.38,-.1),.065,stone)
   }
   quad(A,B,C,E,tint,v,2)
   if(hip)quad(B,pt(0,start(0)),pt(0,D-start(0)),C,tint,v,2)
   for(const d of [-over,D+over]){
    quad(pt(edge,d),pt(hip,d),pt(hip,d,-.19),pt(edge,d,-.19),felt)
    quad(pt(edge,d,-.19),pt(hip,d,-.19),pt(hip,d<0?0:D,-.19),pt(edge,d<0?0:D,-.19),felt)
   }
   const extended=big&&side===1
   const from=extended?porchEnd:-over
   quad(pt(edge,from),E,pt(edge,D+over,-.18),pt(edge,from,-.18),iron)
   if(extended){
    // Carry the same pitch and tile courses past the wall over the stairs.
    const outer=M+porchWidth+.29
    quad(A,pt(outer,-over),pt(outer,porchEnd),pt(edge,porchEnd),tint,v,2)
    quad(pt(M,-over,-.18),pt(outer,-over,-.18),pt(outer,porchEnd,-.18),pt(M,porchEnd,-.18),felt)
    for(const z of [-over,porchEnd])
     quad(pt(edge,z),pt(outer,z),pt(outer,z,-.18),pt(edge,z,-.18),felt)
    quad(pt(outer,-over),pt(outer,porchEnd),pt(outer,porchEnd,-.18),pt(outer,-over,-.18),iron)
    for(let r=edge+edge/26;r<outer;r+=edge/26)
     quad(pt(r,-over,.024),pt(r,porchEnd,.024),pt(r-.039,porchEnd,.024),pt(r-.039,-over,.024),shade(tint,1.16),near,2)
   }
   quad(pt(edge,from,-.18),pt(edge,D+over,-.18),pt(M,D+over,-.18),pt(M,from,-.18),felt)
   for(let j=1;j<= (big?26:14);j++){
    const r=j*edge/(big?26:14),f=start(r)+.015
    quad(pt(r,f,.024),pt(r,D-f,.024),pt(r-.039,D-f,.024),pt(r-.039,f,.024),shade(tint,1.16),near,2)
    quad(pt(r,f,.024),pt(r,D-f,.024),pt(r,D-f),pt(r,f),shade(tint,.81),near,2)
   }
   if(big){
    const x=M+side*(M+(extended?porchWidth+.16:.062))
    const h=H-.73-(extended?porchWidth*R/M:0)
    box(x,.13,.064,.064,bottom-base,h,iron,near)
    bar([x,h,.13],pt(extended?M+porchWidth+.29:edge,.13,-.12),.062,iron,near)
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
  }else if(cottage){
   box(M-.7,D*.64,.28,.25,peak-.88,peak+.48,stone)
   box(M-.7,D*.64,.33,.3,peak+.48,peak+.59,felt)
  }else if(!rotate&&!stable){
   const [x,d]=local[4]
   quad([x-.32,H+.025,d-.2],[x-.32,H+.025,D+.29],[.12,H+.44,D+.29],[.12,H+.44,d-.2],roof,v,2)
   quad([x,H,d],[x,H,D],[x,H+.1,D],[x,H+.1,d],felt)
   for(const z of [d,D])quad([x,H,z],[0,H,z],[0,H+.44,z],[x,H+.09,z],felt)
  }
 }
 // Glazed porches, including the wide white frames at 00:05 in part 2.
 function palePorch(a,b,base,bottom,v,near,side=-1,t=.5,rise=.18,depth=1.44,wide=false){
  const r=wide?2.06:1.4,panes=wide?8:4
  const covered=side===1&&!wide,half=depth/2,edge=-depth-.26
  const head=covered?2.19:2.61
  const {len,box,quad,bar}=frame(a,b,base,v)
  const c=len*t,door=c+side*r,windowEdge=c-side*r
  const frost=wide?[.929,.884,.843]:[.79,.803,.809],glass=wide?[.642,.62,.604]:covered?[.456,.471,.492]:[.242,.293,.332],slate=wide?[.37,.24,.196]:[.343,.348,.363]
  const sash=wide?[.784,.665,.557]:white
  box(c,-half,r,half,bottom-base,.06,stone)
  box(c,-half,r,half,.06,covered?2.33:2.76,frost)
  box(c,-depth-.04,r-.12,.045,1.02,head,glass)
  for(let j=0;j<=panes;j++)box(c+(2*j/panes-1)*(r-.14),-depth-.10,.034,.029,.99,head+.03,sash)
  for(const y of [1,head-.38,head+.02])box(c,-depth-.10,r-.09,.031,y-.035,y+.035,sash)
  box(c,-depth-.08,r-.03,.12,.91,.98,frost,near)
  if(wide){
   box(c,-depth-.137,r,.08,.9,.962,[.64,.465,.378])
   box(c,-depth-.142,r,.04,2.64,2.726,[.362,.26,.235])
   for(let j=1;j<panes;j+=2){
    const x=c+(2*j/panes-1)*(r-.14)
    box(x,-depth-.143,.013,.02,1.045,head-.405,[.908,.884,.835])
   }
  }
  box(windowEdge-side*.018,-half,.022,.55,1.02,head,glass)
  box(windowEdge-side*.05,-half,.02,.03,1,head+.02,white)
  box(door+side*.026,-half,.03,.55,.06,2.44,white)
  box(door+side*.063,-half,.018,.48,.09,2.38,felt)
  box(door+side*.092,-half,.014,.39,1.05,2.27,glass)
  for(let j=0;j<(wide?8:6);j++)box(door+side*(.14+j*.28),-half,.14,.7,bottom-base,.06-j*rise,[.59,.57,.54])
  if(covered){
   // The enclosed porch and the outside steps share the same roof plane.
   for(const x of [door,windowEdge])
    quad([x,2.33,0],[x,3.43,0],[x,3.43-.62*depth,-depth],[x,2.33,-depth],frost)
   const z=-depth+.07
   bar([door,.94,z],[door+1.68,.94-5*rise,z],.034,iron)
   for(let j=0;j<6;j++)box(door+.14+j*.28,z,.02,.02,.06-j*rise,.94-(j+.5)*5*rise/6,iron)
   return
  }
  const e=r+.17,sheet=(x,z,h=0)=>[c+x,3.23+.36*z/depth+h,z]
  const A=sheet(-e,0),B=sheet(e,0),C=sheet(e,edge),D=sheet(-e,edge)
  quad(A,B,C,D,slate,v,2)
  quad(D,C,sheet(e,edge,-.12),sheet(-e,edge,-.12),white)
  for(const x of [-r,r])quad(sheet(x,0),sheet(x,-depth),[c+x,2.75,-depth],[c+x,2.75,0],frost)
  for(let j=-3;j<=3;j++){
   const x=j*(r-.05)/3
   quad(sheet(x,0,.016),sheet(x+.026,0,.016),sheet(x+.026,edge,.016),sheet(x,edge,.016),stone,near,2)
  }
 }
 // 00:26–00:31. The garage lines up with the left window, one gate span
 // before the old centreline. Use one frame for the drive, relief and masonry.
 const garageFraction=.26
 const old=[108.851,-77.916],end=[111.318,-80.592]
 const start=[2*old[0]-end[0],2*old[1]-end[1]]
 const {u,w,pos:at,len:span}=frame(start,old,0)
 const wicket=span+1.25,limit=2*span+6.28
 const posts=[span-6.28,0,span,wicket,...Array.from({length:5},(_,i)=>wicket+(limit-wicket)*(i+1)/5)]
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 // 00:31–00:41. The road axis is d = -6.5 and the pavement is 4.6 m wide.
 const curb=-2.94,gateLeft=at(0,curb),gateRight=at(span,curb)
 // 39098, 27.1 px/m. Tie the front to the surveyed road shoulder. The
 // three red marks indicate the side and rear boundaries, not parcel corners.
 // Opposite corners line up across the road at the last white pillar
 // and the far leaf of the dark gate, before the separate silver entrance.
 const gateFrom=21.8,gateTo=26.25
 // Keep the gate endpoints from frontages.json and ease the setback over
 // the entire run between driveways, shared by the plan and the 3D mesh.
 const local=([x,z])=>[(x-start[0])*u+(z-start[1])*w,(z-start[1])*u-(x-start[0])*w]
 const left=local([134.503,-105.733]),right=local([136.97,-108.409]),last=local([140.058,-111.757])
 const transition=Array.from({length:6},(_,i)=>{
  const t=i/5
  return [29.1+span+(left[0]-29.1-span)*t,curb+(left[1]-curb)*ease(t)]
 })
 const well=at(39.7,5.1)
 // 00:42–49. The green double gate follows the light gate around the bend.
 const greenA=[150.708,-118.588],greenB=[153.65,-120.731],stoneEnd=[156.4,-122.73],ironEnd=[165.213,-128.889]
 const bend=[145.633,-114.889]
 // Separate the vegetable plot from the approach to the stable (39118).
 const frontageFrame=frame(stoneEnd,ironEnd,0)
 const yardPoint=frontageFrame.pos
 const gateStart=4.55,gateWidth=3.48,gateEnd=gateStart+gateWidth
 const divider=[yardPoint(gateStart,0),yardPoint(3.33,6),yardPoint(2.88,11.6),yardPoint(2.43,20.15)]
 const stableGate=[divider[0],yardPoint(gateEnd,0)]
 function inDrive(x,z){
  if(z> -206&&z< -177.6&&x>452&&x<465.9)return true
  if(z> -191&&z< -149&&Math.abs(x-366.5+.08*(z+152))<2.6)return true
  const a=x-stoneEnd[0],b=z-stoneEnd[1],{u,w}=frontageFrame
  const d=b*u-a*w
  return d>=-5&&d<3&&Math.abs(a*u+b*w-(gateStart+gateWidth/2))<2.35
 }
 const orchardLine=[[limit,-9.98],[17.8,-10.12],[22,-9.94],[gateTo,-10.16],
  [27.4,-18.7],[29.1,-27.3],[22,-29.6],[15.4,-27.3],[13.3,-16.5],[limit,-9.98]]
 // Частина 1, 00:35–58. Right shoulder beyond the orchard, ending
 // opposite the last visible yards. Keep each span in its own scenery tile.
 const fieldEdge=[at(...orchardLine[3]),[126,-111.15],[130.78,-116.72],
  [144.4,-126.48],[158.12,-136.55],[173.4,-145.16],[185.72,-152.35],[201,-158.12]]
 // Haiova, Частина 1, 00:56–59.8. The two existing aprons serve
 // the garage and the yard respectively. Only the yard gate moves.
 const brickRuns=new WeakMap()
 // The old courtyard pads extend onto the road. Keep the inside triangles
 // and let the two existing street aprons cover the outside of the gates.
 function trimEntrance(pad,a,b){
  if(!pad)return
  const {u,w}=frame(a,b,0),out=[],pts=pad[2]
  const depth=([x,z])=>(z-a[1])*u-(x-a[0])*w
  for(let i=0;i<pts.length;i+=3){
   const polygon=[]
   for(let j=0;j<3;j++){
    const p=pts[i+j],q=pts[i+(j+1)%3],d=depth(p),e=depth(q)
    if(d>=0)polygon.push(p)
    if(d*e<0)polygon.push(p.map((x,k)=>x+(q[k]-x)*d/(d-e)))
   }
   for(let j=2;j<polygon.length;j++)out.push(polygon[0],polygon[j-1],polygon[j])
  }
  if(out.length)pad[2]=out
 }
 function joinBrickYard(streets,courts){
  const entrance=x=>streets.gates.find(([a])=>a[0]===x)
  const garage=entrance(170.669),yard=entrance(184.779)
  const tail=streets.fronts.find(([a])=>a[0]===187.942&&a[1]===-141.841)
  if(!garage||!yard||!tail)return
  // 39140: align the right post with the divider. Translate along the
  // frontage by about one and a half gate widths, including the road apron.
  const dx=1.5*(yard[0][0]-yard[1][0]),dz=1.5*(yard[0][1]-yard[1][1])
  const shift=([x,z])=>[x+dx,z+dz]
  const apron=streets.aprons?.findIndex(([[x,z]])=>x===187.42&&z===-141.89)
  yard[0]=shift(yard[0])
  yard[1]=shift(yard[1])
  // 39141: two adjacent gates meet on the same post.
  const next=[yard[1],yard[1].map((x,i)=>2*x-yard[0][i])]
  streets.gates.push(next)
  brickRuns.set(next[0],'neighbour')
  if(apron>=0){
   const original=streets.aprons[apron]
   streets.aprons[apron]=original.map(shift)
   streets.aprons.push(original.map(([x,z])=>[x+dx/3,z+dz/3]))
  }
  if(courts?.footways){
   trimEntrance(courts.pads[courts.footways[422]],...garage)
   const drive=courts.pads[courts.footways[295]]
   if(drive)drive[2]=drive[2].map(shift)
   trimEntrance(drive,...yard)
  }
  brickRuns.set(garage[0],'garage')
  brickRuns.set(yard[0],'yard')
  // 39141, 01:00. After the iron bay the masonry projects toward
  // the verge, then turns back to the recorded end of the frontage.
  const line=frame(next[1],tail[1],0)
  const elbow=line.pos(3.23,0),tip=line.pos(3.64,-1.34)
  const spans=[[ironEnd,garage[0]],[garage[1],yard[0]],[next[1],elbow],
   [elbow,tip],[tip,tail[1]]]
  const replaced=new Set([169.114,175.919,181.673,187.942])
  streets.fronts=streets.fronts.filter(([[x,z]])=>!(replaced.has(x)&&z< -130&&z> -143))
  // 39137. Both drives belong to 422. Follow the outside of the second
  // gate past 295 and 345 to the existing garden fence in land.json.
  // Copy the corner so the brick finish stays on the road frontage.
  streets.fronts.push([yard[1].slice(),[183.72,-136.55],[186.54,-130.55],[188.69,-123.65],
   [188.89,-119.4],[190.569,-104.068]])
  for(const span of spans){
   brickRuns.set(span[0],span[0]===elbow||span[0]===tip?'stone':'wall')
   streets.fronts.push(span)
  }
 }
 // Частина 2, 00:00–00:59. Match the existing frontage endpoints.
 // Coordinates for the obscured transitions are approximate.
 const filmRuns=new WeakMap()
 // The separate footpath runs from Haiova to the upper yards.
 const walk327=[[314.46,-176.1],[314.1,-160.6],[313.4,-145],[314.766,-132.049],[314.1,-126.9]]
 const walkEdge327=.84
 const rightWindow327=.716
 // Eastward offset in metres shared by the house, porch collision and steps.
 const east882=1.552
 const laneTrees=new Map([['393,-191',396],['366,-176',362],['366,-181',359],['369,-178',376],['372,-177',379],['365,-172',362],['367,-164',361]])
 // The end gate turns into 797. A separate wicket serves its front door.
 function sharedLane(streets,courts,add){
  // Move the east fence 60 cm west. Keep one mesh bay above the side gate.
  const left=[367.02,-184.075],right=[370.94,-185.023]
  const end=[364.44,-152.65],corner=[368.04,-149.85]
  const gateLow=[368.69,-158.07],gateHigh=[368.29,-152.86]
  const walkA=[364.89,-158.16],walkB=[364.78,-156.87]
  streets.gates=streets.gates.filter(([a])=>a[0]!==348.987&&a[0]!==371.288)
  streets.fronts=streets.fronts.filter(([a])=>![348.044,352.525,358.629,363.272,370.373,374.826].includes(a[0]))
  streets.aprons=streets.aprons.filter(([a])=>a[0]!==351.37&&a[0]!==370.97)
  add([345.634,-178.903],left,'slats')
  add(right,[380.072,-187.232],'mesh')
  add(left,walkA,'mesh')
  add(walkA,walkB,'slats',true)
  add(walkB,end,'mesh')
  add(right,gateLow,'mesh')
  add(end,corner,'slats',true)
  add(gateLow,gateHigh,'slats',true)
  add(gateHigh,corner,'mesh')
  add(corner,[367.9,-146.2],'mesh')
  const lower=[368.98,-184.55,3.7]
  streets.aprons.push(yardStrip([[369.35,-189.2,3.75],lower],[[371.2,-189.65],[367.5,-188.75]]))
  const path=id=>courts?.pads?.[courts.footways?.[id]]
  if(!path(796)||!path(881))return
  const lane=yardStrip([lower,[366.54,-155.14,3.7],[366.24,-151.25,3.6]])
  // Trim the pavement to the oblique gate.
  const n=lane.length-24
  for(const q of new Set(lane.slice(n)))q[1]+=(q[0]-366.24)*(2.8/3.6)*Math.max(0,(q[1]+155.14)/3.89)
  path(796)[2]=lane
  lane.push(...yardStrip([[366.24,-151.25,3.6],[365.32,-149.48,3.4],[364.87,-145,2.85]],[corner,end]))
  lane.push(...yardStrip([[364.87,-157.52,1.08],[361.04,-157.52,1.08],[358.21,-156.89,1.12],[358.19,-155.51,1.16]]))
  path(881)[2]=yardStrip([[368.49,-155.465,4.6],[370.83,-155.46,3.02],[370.96,-158.36,1.44],
   [370.96,-161.21,1.2],[372.91+east882,-161.19,1.16],[372.91+east882,-160.33,1.17]],[[368.673,-157.85],[368.307,-153.08]])
  if(path(896)){
   const apron=yardStrip([[370.83,-155.46,2.8],[372.08,-153.86,2.85],[373.18,-151.05,2.85],[373.2,-148.45,2.85]])
   apron.push(...yardStrip([[374.05,-150.34,1.05],[376.57,-149.2,1.15],[376.57,-143.43,1.25]]))
   path(896)[2]=apron
  }
  courts.doors[881]=2
  courts.offsets[881]=.5
 }
 function filmAlign(streets,courts){
  const gate=x=>streets.gates.find(([a])=>a[0]===x)
  if(!gate(222)||!gate(268.427))return
  function add(a,b,kind,entry=false){
   const pair=[a.slice(),b.slice()]
   filmRuns.set(pair[0],{kind,entry})
   const lines=entry?streets.gates:streets.fronts
   lines.push(pair)
  }
  // 00:04–08. The green frontage starts at the last masonry post.
  const left=[204.96,-152.02],right=[209.1,-153.8]
  add([193.398,-144.951],[195.28,-148.09],'green')
  add([195.28,-148.09],left,'green')
  add(left,right,'green',true)
  // The deer gate ends at the neighbouring masonry pier.
  streets.aprons.push(yardStrip([[207.03,-152.91,3.48],[205.85,-155.62,3.48]]))
  const inside=courts?.pads?.[courts.footways?.[806]]
  if(inside&&greenLanding&&courts.doors?.[806]===3){
   courts.offsets[806]=greenEntry
   inside[2]=yardStrip([...greenLanding,[207.03,-152.91]].map(p=>[...p,1.04]))
  }else if(inside)trimEntrance(inside,left,right)
  // 00:35–44. Pale facade behind iron railings on the meadow side.
  // Keep the small wicket before the old cottage clear of the solid panels.
  if(gate(299.972)){
   if(gate(260.849)&&gate(272.087)){
    // Both buildings share one drive. Replace the two overlapping survey runs.
    const {a,b,left,post,right,mid,drive}=stripedFront()
    streets.gates=streets.gates.filter(([p])=>![260.849,272.087].includes(p[0]))
    streets.fronts=streets.fronts.filter(([p])=>![260.849,265.59,272.087,275.661].includes(p[0]))
    add(a,left,'iron')
    add(left,post,'iron',true)
    add(post,right,'iron',true)
    add(right,b,'iron')
    streets.aprons=streets.aprons.filter(([[x,z]])=>!(x===275.84&&z===-175.24||x===262.97&&z===-175.04))
    streets.aprons.push(yardStrip([[...mid,4.8],[mid[0]+.18,mid[1]+.92,4.8]],[right,left]))
    const yard=courts?.pads?.[courts.footways?.[734]]
    if(yard){
     trimEntrance(yard,b,a)
     yard[2].push(...yardStrip([[...drive,3.65],[263.5,-179.5,3.65]],[left,post]))
     yard[2].push(...yardStrip([[262,-181,.95],[261.35,-185,.95],[260.45,-190.2,.95]]))
    }

   }
   // 00:47–49. Sheet gate facing the garage, then weathered boards.
   streets.fronts=streets.fronts.filter(([a])=>a[0]!==303.545)
   const front=x=>[x,-183.808-(x-303.545)*.702/15.555]
   add(front(303.545),front(307.16),'sheet',true)
   add(front(307.16),front(308.1),'sheet')
   add(front(308.1),front(309.19),'sheet',true)
   add(front(309.19),front(311.6),'sheet')
   add(front(311.6),front(319.1),'timber')
   streets.aprons.push(yardStrip([[305.35,-186.12,3.04],[305.35,-183.89,3.52],[306.12,-179.65,3.52]]))
   const walk=courts?.pads?.[courts.footways?.[961]]
   if(walk)walk[2]=yardStrip([[308.65,-183.12,.94],[308.65,-187,.94],[308.54,-192.5,.94],[309.28,-192.5,.94]])
   if(courts?.doors){
    courts.doors[961]=1
    courts.offsets[961]=.5
   }
   add([319.1,-184.51],[327.9,-186.44],'timber')
  }
  if(gate(317.149)){
   // 00:51. From the road the pedestrian gate is right of the double gate.
   const onLine=x=>[x,-160.4-(x-216.8)*haiovaSlope+3.15*hypot(1,haiovaSlope)]
   const a=onLine(310.984),b=onLine(326.889)
   const left=onLine(316.246),pier=onLine(319.82),right=onLine(321.082)
   streets.fronts=streets.fronts.filter(([p])=>p[0]!==316.246&&p[0]!==321.082)
   streets.gates=streets.gates.filter(([p])=>p[0]!==317.149)
   // Keep the mouth open between the two return fences.
   for(const side of [-1,1]){
    let start=onLine(walk327[0][0]+side*walkEdge327)
    if(side<0)add(a,start,'pickets327')
    else add(start,left,'pickets327')
    for(const [x,z] of walk327.slice(1)){
     const end=[x+side*walkEdge327,z]
     add(start,end,'mesh')
     start=end
    }
   }
   add(left,pier,'drive327',true)
   add(pier,right,'walk327',true)
   add(right,b,'pickets327')
   streets.aprons=streets.aprons.filter(([[x,z]])=>!(x===316.97&&z===-176.37))
   const mid=onLine(318.664)
   streets.aprons.push(yardStrip([[...mid,4.93],[mid[0]-.176,mid[1]-.91,4.94]],[left,right]))
   const path=courts?.pads?.[courts.footways?.[326]]
   if(path){
    courts.doors[326]=3
    courts.offsets[326]=rightWindow327
    path[2]=yardStrip([[...onLine(318.03),3.64],[318.5,-170.45,3.38]],[pier,left])
    path[2].push(...yardStrip([[...onLine(320.45),1.2],[321,-172.4,1.15],[323.76,-170.22,1.15],[323.65,-168.58,1.15]],[right,pier]))
   }
  }
  // Part 2, 00:58–60. One shared entrance between the two street gables.
  add([334.2,-178.4],[338.9,-179.5],'court958',true)
  const paving=courts?.pads?.find(([k,,p])=>k===2&&Math.abs(p[0]?.[0]-338.1)<.02&&Math.abs(p[0][1]+181.36)<.02)
  if(paving){
   paving[2]=yardStrip([[336.56,-181.35,3.08],[336.55,-178.95,4.1],[336.51,-174,4.32],
    [336.51,-167.6,4.06],[336.7,-165.35,4.38],[337.3,-163.7,8.6],[337.3,-159.76,8.6]])
   paving[2].push(...yardStrip([[331.2,-180.25,5.55],[331.2,-178.32,5.55]]))
  }
  if(gate(348.987)){
   sharedLane(streets,courts,add)
   // Separate pair by the bend, beyond 308.
   const ironStart=[419.15,-196.69],corner=[422.95,-197.61],woodEnd=[426.85,-198.54],wicketEnd=[428.16,-198.86]
   add([408.12,-194.015],ironStart,'timber')
   add(ironStart,corner,'green',true)
   add(corner,woodEnd,'slats',true)
   add(woodEnd,wicketEnd,'slats',true)
   add(wicketEnd,[437.7,-202.86],'slats')
   // Two separate openings between the stone piers, one for the red garage.
   const garageSpan=streets.fronts.findIndex(([a,b])=>a[0]===437.7&&b[0]===441.7)
   if(garageSpan>=0)streets.gates.push(...streets.fronts.splice(garageSpan,1))
   streets.aprons.push(yardStrip([[421.05,-197.15,3.88],[420.15,-200.98,3.55]],[ironStart,corner]),
    yardStrip([[424.9,-198.075,4],[424.02,-201.95,3.68]],[corner,woodEnd]))
   const upper=courts?.pads?.[courts.footways?.[510]]
   if(upper){
    upper[2]=yardStrip([[426.17,-178.9,2.15],[425.61,-172.6,2.23],[425.92,-161.05,2.25],
     [427.4,-159.68,1.28],[436.85,-159.23,1.16],[437.43,-157.3,1.14],
     [436.93,-144.11,1.14],[436.39,-143.66,1.14],[434.51,-143.77,1.14]])
    for(const [x,z] of [[427.37,-175.29],[427.59,-167.66]])
     upper[2].push(...yardStrip([[425.78,z,1.12],[x,z,1.08]]))
   }
   const drive969=courts?.pads?.[courts.footways?.[570]]
   if(drive969){
    drive969[2]=yardStrip([[421.05,-197.15,3.88],[419.7,-194.9,3.58],[414.1,-190.92,3.72],[412.17,-188.15,3.7],
     [412.27,-185.52,3.58],[413.6,-183.73,3.46],[415.885,-183.65,3.16]],[corner,ironStart])
    drive969[2].push(...yardStrip([[419.7,-194.9,1.15],[423.5,-188,1.17],[423.99,-177.49,1.14],[423.27,-177.41,1.06]]))
    courts.pads.push([3,0,yardStrip([[424.9,-198.075,4],[425.59,-193.9,3.47],[426.41,-185.6,3.15],[426.17,-178.9,2.15]],[woodEnd,corner])])
   }
   // Part 3, 00:21. The narrow drive passes east of all three roofs.
   const west=[384.71,-188.27],east=[388.47,-189.18]
   add([380.072,-187.232],west,'mesh')
   add(west,east,'teal',true)

   streets.aprons.push(yardStrip([[386.59,-188.725,3.75],[385.77,-192.18,3.35]],[west,east]))
   const pad=i=>courts?.pads?.[courts.footways?.[i]]
   if(pad(724)&&pad(573)){
    const bend=[392.57,-161.53,2.18]
    pad(724)[2]=yardStrip([[386.59,-188.725,3.7],[386.12,-184.3,3.18],[386.5,-181.2,3],
     [387.97,-177.5,2.82],[388.44,-171,2.72],[389.05,-166.4,2.65],[392.23,-163.83,2.55],bend],[east,west])
    pad(573)[2]=yardStrip([bend,[393.14,-156.5,2.16],[393.56,-152.1,2.22]],[pad(724)[2].at(-3),pad(724)[2].at(-1)])
    for(const id of [724,573]){
     courts.doors[id]=1
     const t=courts.offsets[id]=id===724?.62:.54
     const [x,z,dx,d,laneX]=id===724?[386.12,-178.25,.88,11.85,388.44]:[391.06,-162,1.04,10.2,393.14]
     pad(id)[2].push(...yardStrip([[laneX,z+t*d,1.16],[x+t*dx,z+t*d,1.16]]))
    }
   }
  }
 }
 // A few sections are already present in land.json, not frontages.json.
 // Match only the roadside spans, never the long side fences.
 // Частина 5, 00:28–00:36. The yard gate carries the wicket beside the garage gate.
 const homePier=456.6
 const homeCorner=x=>[x,-202.744-(x-456.702)*.045]
 const homeDivider=[[450.909,homeCorner(450.909)[1]],[451.02,-191],[450.83,-179],[451.16,-162.5]]
 const pump=[462.62,-180.48]
 const coopFence=[homeCorner(461.05),[460.99,-199.39]]
 const privy=[467.39,-199.16]
 function coopYard(v,level){
  // Corrugated return from the gate pier to the street gable.
  const [a,b]=coopFence
  const f=frame(a,b,0,v),n=26,span=f.len/n
  const ground=x=>level(f.pos(x,0))
  for(let i=0;i<n;i++){
   const x=i*span,y=ground(x)
   for(const [u,w,d,e,k] of [[0,.22,0,.024,.76],[.22,.58,.024,.024,1],[.58,.8,.024,0,.9],[.8,1,0,0,.94]]){
    const p=(t,z,h)=>[x+t*span,y+h,z]
    f.quad(p(u,d,.04),p(w,e,.04),p(w,e,1.68),p(u,d,1.68),shade([.701,.719,.747],k))
   }
   f.box(x+span/2,0,span/2,.057,y-.15,y+.12,stone)
   f.box(x+span/2,0,span/2,.043,y+1.655,y+1.705,[.48,.504,.522])
  }
  for(const x of [f.len/2,f.len-.06])f.box(x,-.038,.042,.042,ground(x),ground(x)+1.69,iron)
  // The street wall is solid. The entrance faces uphill toward the house.
  const {box,quad,bar}=frame(privy,[privy[0]+1,privy[1]],level(privy),v)
  box(0,.73,.69,.76,-.37,.17,stone)
  box(0,.73,.667,.73,.17,2.36,[.639,.552,.475])
  for(let j=0;j<26;j++){
   const h=.17+j*.084
   for(let k=-3;k<=3;k++){
    const x=.25*k+(j%2)*.125,left=Math.max(-.67,x),right=Math.min(.67,x+.243)
    if(right<=left)continue
    const c=shade([.663,.372,.254],.93+.096*sin(41*k+17*j))
    quad([left,h,-.006],[right,h,-.006],[right,h+.077,-.006],[left,h+.077,-.006],c)
    quad([right,h,1.466],[left,h,1.466],[left,h+.077,1.466],[right,h+.077,1.466],c)
   }
  }
  const entrance=[privy[0],privy[1]+1.46]
  const sill=level([entrance[0],entrance[1]+.29])+.08
  const door=frame(entrance,[entrance[0]-1,entrance[1]],sill,v).box
  door(0,-.14,.55,.15,-.35,0,[.56,.54,.49])
  door(0,-.033,.452,.023,0,1.92,[.203,.15,.106])
  for(let i=-3;i<=3;i++)door(i*.114,-.069,.055,.016,.015,1.86,shade([.412,.279,.173],1+.08*cos(i*3)))
  for(const y of [.31,1.61])door(-.31,-.092,.11,.009,y,y+.043,iron)
  door(.31,-.112,.06,.024,.88,.925,iron)
  door(0,-.091,.118,.01,1.53,1.655,[.074,.073,.068])
  for(let j=-1;j<=1;j++)door(0,-.104,.12,.009,1.585+j*.04,1.602+j*.04,[.352,.211,.12])
  const roof=(x,d,h=0)=>[x,2.55-.125*d+h,d]
  for(const x of [-.67,.67])quad([x,2.35,0],[x,2.35,1.46],roof(x,1.46),roof(x,0),[.55,.294,.2])
  box(0,0,.67,.015,2.35,2.55,[.514,.271,.188])
  quad(roof(-.736,-.17),roof(.736,-.17),roof(.736,1.6),roof(-.736,1.6),[.341,.367,.384])
  for(let j=-5;j<=5;j++)bar(roof(j*.143,-.17,.01),roof(j*.143,1.6,.01),.014,stone)
  box(0,-.17,.742,.029,2.51,2.58,iron)
  box(.47,1.23,.053,.053,2.34,2.882,iron)
  box(.47,1.23,.09,.09,2.9,2.932,stone)
 }
 function homeDetails(v,level){
  coopYard(v,level)
  // Iron cap on the well ring. Keep the pump and handle in the same scale.
  const base=level(pump)+.18
  const {box,quad,bar,tri}=frame(pump,[pump[0]+1,pump[1]],base,v)
  const paint=[.086,.344,.727],metal=[.123,.293,.533]
  const rim=(i,r,h)=>[r*cos(i*PI/16),h,r*sin(i*PI/16)]
  for(let i=0;i<32;i++){
   for(const [r,y,R,Y,c] of [[.622,-.55,.622,.125,[.165,.404,.755]],
      [.675,.115,.675,.185,iron],[.675,.185,.572,.249,metal]]){
    quad(rim(i,r,y),rim(i+1,r,y),rim(i+1,R,Y),rim(i,R,Y),shade(c,.88+.16*cos(i*PI/16)))
   }
   tri([0,.249,0],rim(i+1,.572,.249),rim(i,.572,.249),metal)
   if(i%4===0){
    const [x,,z]=rim(i,.525,0)
    box(x,z,.021,.021,.249,.27,iron)
   }
  }
  const first=v.length
  function ring(r,y,Y,c){
   const p=(i,h)=>[r*cos(i*PI/6),h,r*sin(i*PI/6)]
   for(let i=0;i<12;i++)quad(p(i,y),p(i+1,y),p(i+1,Y),p(i,Y),shade(c,.88+.21*cos(i*PI/6)))
  }
  ring(.165,.11,.21,metal);ring(.091,.2,1.06,paint)
  for(const y of [.24,.76,1.02])ring(.116,y,y+.056,metal)
  box(0,0,.072,.071,1.04,1.17,paint)
  bar([0,.85,0],[.34,.79,0],.052,paint)
  box(.34,0,.045,.045,.665,.825,metal)
  bar([.04,1.13,0],[-.265,1.29,0],.039,iron)
  bar([-.265,1.29,0],[-.61,.97,0],.035,paint)
  bar([-.61,.97,0],[-.84,.83,0],.044,iron)
  box(-.18,0,.024,.028,.94,1.25,metal)
  box(-.18,0,.048,.053,1.185,1.248,iron)
  for(let i=first;i<v.length;i+=7){
   v[i]=pump[0]+(v[i]-pump[0])*1.26
   v[i+1]=base+.249+(v[i+1]-base-.11)*1.26
   v[i+2]=pump[1]+(v[i+2]-pump[1])*1.26
  }
 }
 function homeMesh(a,b,v,level){
  const {len,pos,box,quad}=frame(a,b,0,v)
  const n=Math.ceil(len/2.55),wire=[.311,.356,.329]
  for(let i=0;i<=n;i++){
   const x=len*i/n,y=level(pos(x,0))
   box(x,0,.032,.032,y-.12,y+1.58,[.17,.254,.212])
   if(i===n)break
   const X=len*(i+1)/n,Y=level(pos(X,0))
   const p=(t,h)=>[x+t*(X-x),y+(Y-y)*t+h,0]
   for(const h of [.1,1.5])quad(p(0,h),p(1,h),p(1,h+.022),p(0,h+.022),iron)
   for(const s of [-1,1])for(let j=-6;j<13;j++){
    const l=Math.max(0,j/13),r=Math.min(1,(j+7)/13)
    const h=t=>.8+s*((13*t-j)*.2-.7)
    quad(p(l,h(l)),p(r,h(r)),p(r,h(r)+.011),p(l,h(l)+.011),wire)
   }
  }
 }
 function vineGates(a,b,v,level,open){
  const {len,box,bar,tri,quad,pos}=frame(a,b,0,v)
  const h=x=>level(pos(x,0)),black=[.117,.105,.112],steel=[.27,.246,.231]
  function pier(x){
   const y=h(x)
   box(x,0,.182,.18,y-.31,y+1.86,[.68,.63,.55])
   for(let j=0;j<13;j++){
    const Y=y+j*.142,split=x+.06*sin(5*j+x)
    for(const [l,r] of [[x-.18,split],[split,x+.18]]){
     const q=.49+.19*cos(3*j+17*l),c=[q,q*.91,q*.77]
     const p=(u,w)=>[l+.006+(r-l-.012)*u,Y+w*.139,-.19]
     quad(p(.14,.02),p(.84,.01),p(1,.61),p(0,.44),c)
     quad(p(0,.44),p(1,.61),p(.82,.96),p(.2,.94),shade(c,1.16))
    }
   }
   box(x,0,.218,.218,y+1.85,y+1.92,stone)
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>[x+.214*u,y+1.92,.214*w])
   corners.forEach((p,j)=>tri(p,corners[(j+1)%4],[x,y+2.23,0],shade([.69,.666,.605],1-j*.07)))
  }
  function vine(x,y,s){
   const stem=j=>[x+.071*sin(j*PI/8),y+.22+j*.048,-.041]
   for(let j=0;j<28;j++){
    bar(stem(j),stem(j+1),.009,black)
    if(j%4!==2)continue
    const [u,k,d]=stem(j),r=(j%8===2?1:-1)*s
    const p=(a,b)=>[u+a*r,k+b,d-.012]
    bar(stem(j),p(.077,.057),.008,black)
    quad(p(.047,.043),p(.104,.018),p(.184,.098),p(.102,.115),black)
    tri(p(.047,.043),p(.184,.098),p(.102,.115),steel)
    if(j%12===6)for(let i=0;i<6;i++){
     const t=i*PI/3
     tri(p(.13,.09),p(.13+.081*cos(t),.09+.081*sin(t)),p(.13+.081*cos(t+1),.09+.081*sin(t+1)),i%2?black:steel)
    }
   }
  }
  // Each driveway is a separate gate in both the street data and the scene.
  const main=a[0]===homePier,garage=a[0]===452.32
  if(main||garage){
   // Part 5, 00:29–34. Both gates hinge at the shared stone pier.
   pier(0)
   if(main)pier(len)
   const l=.22,r=len-.22,m=len/2
   const crest=x=>h(x)+1.58+.45*sin(PI*(x-l)/(r-l)*(main?1:2))**2
   function leaf(left,right,sign){
    const start=v.length
    for(const k of [.13,.51,1.54])bar([left,h(left)+k,0],[right,h(right)+k,0],.016,black)
    const n=Math.ceil((right-left)/.163)
    for(let j=0;j<=n;j++){
     const x=left+j*(right-left)/n,t=x+(right-left)/n
     box(x,0,j===0||j===n?.019:.008,.016,h(x)+.12,crest(x),black)
     if(j<n)bar([x,crest(x),0],[t,crest(t),0],.023,black)
    }
    vine((left+right)/2,h((left+right)/2),sign)
    if(main&&sign===1){
     const x=m-.89
     box(x,-.047,.17,.05,h(x)+.9,h(x)+1.32,steel)
     box(x,-.103,.19,.026,h(x)+1.29,h(x)+1.34,black)
     box(x,-.109,.12,.014,h(x)+1.2,h(x)+1.23,iron)
     // Wicket frame and embossed panel travel with the left yard leaf.
     const y=h(m)
     for(const side of [-1,1]){
      const u=m+side*.51
      box(u,0,.021,.025,h(u)+.12,crest(u),black)
     }
     for(const k of [.13,.26,1.36,1.54])
      bar([m-.51,h(m-.51)+k,0],[m+.51,h(m+.51)+k,0],.017,black)
     for(let j=-2;j<=2;j++){
      const u=m+j*.17
      box(u,0,.008,.014,h(u)+.13,crest(u),black)
     }
     for(let j=-6;j<6;j++){
      const u=m+j*.085
      bar([u,crest(u),0],[u+.085,crest(u+.085),0],.023,black)
     }
     box(m,0,.208,.018,y+.27,y+1.35,[.195,.192,.211])
     const silver=[.68,.67,.64]
     for(let j=0;j<9;j++){
      const u=m-.108+j*.025,k=y+.34+j*.1,s=j%2?1:-1
      bar([u,k,-.032],[u+.025,k+.1,-.032],.009,silver)
      quad([u,k,-.034],[u+.035*s,k+.066,-.04],[u+.111*s,k+.093,-.035],[u+.07*s,k+.023,-.04],silver)
     }
     for(const k of [.29,1.38])box(m-.53,-.034,.048,.023,h(m-.53)+k,h(m-.53)+k+.09,steel)
     box(m+.42,-.05,.089,.025,y+.92,y+.978,steel)
    }
    if(!open)return
    // Swing toward the verge to clear the garage immediately behind the gates.
    const hinge=sign===1?l:r,dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len
    for(let i=start;i<v.length;i+=7){
     const X=v[i]-a[0],Z=v[i+2]-a[1],u=X*dx+Z*dz,d=Z*dx-X*dz
     const at=pos(hinge+sign*d,-sign*(u-hinge))
     v[i]=at[0];v[i+2]=at[1]
    }
   }
   const gap=main?.56:.021
   leaf(l,m-gap,1)
   leaf(m+gap,r,-1)
   return
  }
  if(a[0]===449.539)pier(1.37)
  const spans=a[0]===449.539?[[.19,1.18],[1.56,len-.19]]:[[.19,len-.19]]
  for(const [l,r] of spans){
   const w=r-l,n=Math.ceil(w/.147),y=x=>h(l)+(h(r)-h(l))*(x-l)/w
   const crest=x=>y(x)+1.58+(w>2?.42:.31)*sin(PI*(x-l)/w)
   for(const k of [.13,.19,.51,1.54])bar([l,y(l)+k,0],[r,y(r)+k,0],.018,black)
   for(let j=0;j<=n;j++){
    const x=l+j*w/n,t=x+w/n
    box(x,0,j===0||j===n?.027:.009,.016,y(x)+.12,crest(x),black)
    if(j<n)bar([x,crest(x),0],[t,crest(t),0],.026,black)
   }
   vine((l+r)/2,y((l+r)/2),1)
  }
 }
 function paveHome(streets,courts){
  const drive=courts?.pads?.[courts.footways?.[892]],side=courts?.pads?.[courts.footways?.[400]]
  if(!drive||!side)return
  const field=[],edge=[]
  // Subdivide along the grade so the pavers follow the road dip and the courtyard.
  function band(z,Z,l,r,L=l,R=r){
   const n=Math.ceil((Z-z)*2)
   for(let i=0;i<n;i++){
    const row=j=>{
     const t=j/n,a=l+(L-l)*t,b=r+(R-r)*t
     const mid=(a+b)/2
     return [a,mid-1.1,mid+1.1,b].map(x=>[x,z+(Z-z)*t])
    }
    const a=row(i),b=row(i+1)
    for(let j=0;j<3;j++)(j===1?field:edge).push(a[j],a[j+1],b[j+1],a[j],b[j+1],b[j])
   }
  }
  // The garage apron is concrete across its entire width.
  const apron=[[452.32,-202.63],[456.88,-202.84],[456.76,-201.1],[452.45,-201.1]]
  edge.push(apron[0],apron[1],apron[2],apron[0],apron[2],apron[3])
  band(-202.84,-201.1,456.88,461.05,456.76,460.91)
  band(-201.1,-199.3,456.76,460.91,456.72,460.75)
  band(-199.3,-192,456.72,460.75,456.46,460.42)
  band(-192,-189.5,456.46,460.42,456.38,460.4)
  // Join the path under the grape arbor to the drive and the privy.
  // Reuse edge vertices at both junctions to avoid overlapping surfaces.
  const cellar=yardStrip([[459.33,-189.5,1.13],[458.77,-185.6,1.13],[459.3,-182,1.13],
   [460.35,-179.55,1.13],[461.12,-178.67,1.13],[461.64,-178,1.13]])
  const fork=yardStrip([[466.765,-180.2,1.53],[466.765,-181,1.16],[466.84,-181.92,1.45]],
   [[466,-180.2],[467.53,-180.2]])
  const left=fork.at(-3),right=fork.at(-1),split=[466.65,-182.76]
  fork.push(left,right,split)
  const towardGate=yardStrip([[466.38,-182.34,1.08],[465.48,-183.47,1.06],
   [464.04,-184.57,1.05],[462.31,-185.77,1.05],[460.82,-186.95,1.05],
   [459.68,-188.04,1.05]],[left,split])
  const towardPrivy=yardStrip([[467.1,-182.34,.91],[467.19,-183.5,.88],
   [467.32,-186.4,.86],[467.37,-189,.86],[467.39,-194.8,.86],
   [privy[0],privy[1]+1.71,.96]],[split,right])
  // YardStrip stores each quad as a,b,c,c,b,d. Meet the east edge
  // of the cellar walk along one full segment.
  const end=towardGate.length
  towardGate[end-4]=towardGate[end-3]=cellar[9]
  towardGate[end-1]=cellar[3]
  courts.pads.push([2,0,cellar],[2,0,fork],[2,0,towardGate],[2,0,towardPrivy])
  for(const [x,w] of [[454.16,3.68],[459.13,3.84]]){
   courts.pads.push([3,0,yardStrip([[x,-206,w],[x,homeCorner(x)[1],w]])])
  }
  // The two wheel tracks curve left on grass beyond the last row of paving.
  for(const side of [-1,1])courts.pads.push([3,0,yardStrip(
   [[457.84,-189.5],[457.18,-188.25],[456.37,-187.1],[455.88,-186.24],[455.7,-185.45]]
    .map(([x,z])=>[x+.76*side,z,.29]))])
  drive.splice(0,3,6,0,field)
  side.splice(0,3,7,0,edge)
  if(streets?.aprons)streets.aprons=streets.aprons.filter(([[x,z]])=>x!==457.5||z!==-195.01)
 }

 // Part 1, from the timber gateway to the long lane. Endpoints are local survey metres.
 function haiovaFront(a,b,v,level){
  const [x,z]=a,X=b[0]
  if(x<229||x>438||z> -157||z< -205)return false
  let style
  if(x===408.12&&X===419.15||x===419.15||x===422.95)style='cedar'
  else if(x===426.85||x===428.16)style='ochre'
  else if(x===403.36)style='weathered'
  else if(x===404.582)style='blue'
  else if(x===380.072&&X===384.71)style='zinc'
  else if((x===290.764||x===290.2)&&z< -166)style='field'
  else if(x===370.94&&X===380.072)style='field'
  else if(x===345.634&&X===367.02||x===367.02&&X===364.89)style='wine'
  else if(x===230.6&&X===235.62||x===235.62&&X>254)style='lawn'
  else return false
  const {len,pos,box,quad,bar,tri}=frame(a,b,0,v),y0=level(a),dy=level(b)-y0
  const P=(u,h,d=0)=>[u,y0+dy*u/len+h,d]
  const line=(l,r,Y,H,d,col)=>quad(P(l,Y,d),P(r,Y,d),P(r,H,d),P(l,H,d),col)
  const post=(u,r,h,col)=>{const y=P(u,0)[1];box(u,0,r,r,y-.2,y+h,col)}
  const cap=(u,r,h,col)=>{
   for(let j=0;j<4;j++){
    const edge=i=>P(u+(i%4===0||i%4===3?-r:r),h,i%4<2?-r:r)
    tri(edge(j),edge(j+1),P(u,h+.113),shade(col,.8+.22*cos(j)))
   }
  }
  if(style==='cedar'||style==='weathered'){
   const old=style==='weathered',height=old?1.11:1.52
   const wood=old?[.49,.442,.392]:[.638,.411,.253],brick=[.817,.677,.496]
   const bays=x===419.15||x===422.95?1:Math.round(len/2.87)
   line(0,len,-.18,.12,0,old?stone:[.63,.563,.523])
   for(let i=0;i<=bays;i++){
    const u=len*i/bays,Y=P(u,0)[1]
    if(old)post(u,.045,height-.09,[.277,.24,.203])
    else{
     post(u,.17,height+.21,brick)
     for(let j=1;j<=13;j++)line(u-.168,u+.168,.124*j,.124*j+.016,-.173,[.41,.31,.33])
     box(u,0,.205,.21,Y+height+.2,Y+height+.25,[.34,.246,.248])
     cap(u,.207,height+.25,[.38,.24,.246])
    }
   }
   for(const hh of [.34,height-.24])line(0,len,hh,hh+.061,.026,[.26,.208,.181])
   const n=Math.floor(len/(old?.142:.164))
   for(let i=0;i<n;i++){
    const l=len*i/n,r=l+(old?.097:.136),k=height+(old?.04*sin(2.37*i):0)
    const tint=shade(wood,.94+.074*cos(i*1.979))
    line(l,r,.13,k,0,tint);line(r-.011,r,.13,k,-.004,shade(tint,.7))
    tri(P(l,k),P(r,k),P((l+r)/2,k+.044),tint)
   }
  }else if(style==='wine'||style==='zinc'){
   const wine=style==='wine',ink=wine?[.373,.164,.215]:[.66,.668,.678],h=wine?1.68:1.54
   line(0,len,-.34,.28,0,shade(stone,1.25))
   const n=Math.ceil(len/.145)
   for(let j=0;j<n;j++){
    const l=len*j/n,r=len*(j+1)/n
    const k=h+(wine?.08*sin(PI*(j+.5)/n*Math.round(len/2.6)):0)
    line(l,r,.25,k,0,shade(ink,1+.04*cos(j*.6)))
    line(l,l+.026,.25,k,-.012,shade(ink,.78))
   }
   const bays=Math.max(1,Math.round(len/2.9))
   for(let j=0;j<=bays;j++)post(len*j/bays,.037,h+.04,shade(ink,.65))
  }else{
   const blue=style==='blue',field=style==='field',lawn=style==='lawn'
   const col=blue?[.154,.363,.438]:field?[.37,.308,.274]:lawn?[.59,.58,.558]:[.603,.48,.323]
   const height=field?1.02:lawn?1.52:1.43
   const n=blue?1:Math.ceil(len/2.82)
   if(lawn)line(0,len,-.25,.185,0,[.53,.496,.477])
   for(let j=0;j<=n;j++)post(len*j/n,blue?.055:.043,height+.11,col)
   for(const t of [.16,height])line(0,len,t,t+.038,0,col)
   if(field){line(0,len,.55,.566,0,col);return true}
   if(blue){
    const radii=[0,len*.5,len]
    for(let j=0;j<2;j++){
     const l=radii[j],r=radii[j+1]
     bar(P(l,height),P(r,height+.14*(1-j)),.022,col)
     if(!j)bar(P(r,height+.14),P(len,height),.022,col)
     post(r,.023,height+.09,col)
    }
   }
   for(const sign of [-1,1])for(let i=-1.24;i<len;i+=.226){
    const l=Math.max(0,i),r=Math.min(len,i+1.24),u=t=>.171+(height-.171)*(sign===1?(t-i)/1.24:1-(t-i)/1.24)
    quad(P(l,u(l)),P(r,u(r)),P(r,u(r)+.012),P(l,u(l)+.012),shade(col,.81))
   }
  }
  return true
 }
 function filmFence(a,b,v,level,open=false){
  if(homeDivider.some(p=>a[0]===p[0]&&a[1]===p[1])){
   homeMesh(a,b,v,level)
   return true
  }
  if([449.539,452.32,homePier].includes(a[0])&&b[0]>a[0]&&Math.abs(a[1]-homeCorner(a[0])[1])<.01){
   if(a[0]===homePier)homeDetails(v,level)
   vineGates(a,b,v,level,open)
   return true
  }
  if(a[0]===437.7&&b[0]===441.7||a[0]===441.7&&b[0]===445.25||a[0]===445.25&&b[0]===449.539){
   const {len,box,bar,pos}=frame(a,b,0,v)
   const gate=a[0]===441.7,metal=[.19,.176,.165],y=x=>level(pos(x,0))
   if(gate)coveredWell(v,level,terraceWell)
   else{
    const t=a[0]===437.7?0:len,h=y(t)
    box(t,0,.165,.165,h-.26,h+1.77,stone)
    for(let k=0;k<14;k++)box(t,0,.17,.17,h+k*.126,h+k*.126+.115,shade([.72,.69,.62],.88+.11*cos(k*4)))
    box(t,0,.21,.21,h+1.77,h+1.87,stone)
   }
   const n=gate?6:27
   for(let j=0;j<=n;j++){
    const x=.18+(len-.36)*j/n,r=gate||j===0||j===n?.023:.011
    box(x,0,r,r,y(x)+.1,y(x)+1.52,metal)
   }
   for(const h of [.15,1.49])bar([.18,y(.18)+h,0],[len-.18,y(len-.18)+h,0],.024,metal)
   if(gate){
    for(const x of [.18,len-.18])bar([x,y(x)+1.52,0],[len/2,y(len/2)+1.74,0],.022,metal)
    for(let j=0;j<16;j++){
     const pt=k=>{const x=len/2+.41*cos(PI*k/16);return [x,y(x)+1.52+.41*sin(PI*k/16),0]}
     bar(pt(j),pt(j+1),.017,metal)
    }
   }
   return true
  }
  let spec=filmRuns.get(a)
  if(!spec){
   const x=Math.min(a[0],b[0]),u=Math.max(a[0],b[0])
   if(a[1]>-149||a[1]<-190||u-x<.8||Math.abs(a[1]-b[1])>.65*(u-x))return false
   const kind=x===209.1&&u===218.2||x===218.2&&u===222||x===222&&u<=230.6||x===223.4&&u===230.6?'brick':
    x===230.6&&u===235.62||x===235.62&&u===254.587?'mesh':
    x===254.684||x===260.849||x===265.59||x===310.984||x===317.149||x===321.082?'iron':
    x>=281.826&&u<=298.2&&a[1]<-175?'gold':
    x===345.634||x===348.987||x===352.525||x===358.629||x===362?'slats':
    x===365.184||x===371.288||x===374.826?'slats':null
   if(!kind)return false
   spec={kind,entry:[218.2,230.6,260.849,317.149,348.987,371.288].includes(x)}
  }
  const {kind,entry}=spec,{len,pos,tri,quad,box,bar}=frame(a,b,0,v)
  if(kind==='teal'){
   const blue=[.155,.313,.326],rail=[.19,.256,.25],y=x=>level(pos(x,0))
   for(const x of spec.sharedPost?[len]:[0,len]){
    box(x,0,.075,.075,y(x)-.19,y(x)+1.6,blue)
    box(x,0,.089,.089,y(x)+1.6,y(x)+1.64,rail)
   }
   // Narrow pedestrian leaf at the left and open steel bars above a solid kick plate.
   for(const [lo,hi,n] of [[.08,1.09,6],[1.12,len-.08,15]]){
    for(const h of [.08,.32,1.33,1.49])bar([lo,y(lo)+h,0],[hi,y(hi)+h,0],.022,rail)
    quad([lo,y(lo)+.08,0],[hi,y(hi)+.08,0],[hi,y(hi)+.32,0],[lo,y(lo)+.32,0],blue)
    for(let j=0;j<=n;j++){
     const x=lo+(hi-lo)*j/n,r=j===0||j===n?.024:.009
     box(x,0,r,r,y(x)+.08,y(x)+1.5,blue)
    }
   }
   return true
  }
  if(kind==='court958'){
   const y=level(pos(len/2,0)),gold=[.91,.718,.287],brick=[.884,.66,.387],mid=len/2
   for(const sign of [-1,1]){
    const x=mid+sign*(mid-.39)
    box(x+sign*.29,0,.14,.085,y-.12,y+1.74,[.54,.326,.183])
    box(x,0,.181,.181,y-.2,y+1.88,[.56,.389,.24])
    for(let j=0;j<20;j++){
     const h=y-.12+j*.1
     box(x,0,.19,.19,h,h+.091,shade(brick,.94+.03*(j%3)))
     if(j%2)box(x,-.191,.006,.003,h,h+.091,stone)
    }
    box(x,0,.224,.224,y+1.88,y+1.93,felt)
    for(let j=0;j<4;j++){
     const corner=k=>[x+.218*cos(PI*k/2+.785)*1.41,y+1.93,.308*sin(PI*k/2+.785)]
     tri(corner(j),corner(j+1),[x,y+2.05,0],shade([.39,.22,.18],.75+j*.077))
    }
    if(sign<0){
     box(x,-.236,.122,.054,y+1.08,y+1.46,iron)
     box(x,-.295,.102,.018,y+1.385,y+1.41,stone)
     box(x,-.296,.013,.01,y+1.16,y+1.18,gold)
    }
    const w=mid-.6,X=t=>mid+sign*(.015+t*(w-.015))
    const edge=t=>[X(t),y+1.77+.184*cos(1.42*PI*t),0]
    for(let j=0;j<=10;j++){
     const t=j/10,r=j%5?.011:.025
     box(X(t),0,r,r,y+.055,edge(t)[1],iron)
     if(j===10)break
     bar(edge(t),edge(t+.1),.023,iron)
     for(const h of [.075,.276])bar([X(t),y+h,0],[X(t+.1),y+.351-h,0],.011,iron)
    }
    for(const h of [.065,.28,1.02])box((X(0)+X(1))/2,0,w/2,.023,y+h-.016,y+h+.016,iron)
    for(const t of [.18,.79])for(const dir of [-1,1]){
     const curl=k=>{
      const ang=k*.49,r=.205-.011*k
      return [X(t)+dir*(.103+r*sin(ang)),y+.61-r*cos(ang)+k*.014,-.042]
     }
     for(let j=0;j<12;j++)bar(curl(j),curl(j+1),.013,iron)
     for(const j of [3,11]){
      const [u,h,d]=curl(j)
      quad([u-.066,h,d],[u,h+.05,d-.021],[u+.066,h+.046,d],[u,h-.032,d-.021],gold)
     }
    }
   }
   return true
  }
  if(kind==='pickets327'||kind==='drive327'||kind==='walk327'){
   const walk=kind==='walk327',drive=kind==='drive327'
   const boards=[.337,.258,.248],cap=[.185,.185,.19]
   const grade=x=>level(pos(x,0))
   function pillar(x){
    const y=grade(x),r=.178
    box(x,0,r,r,y-.28,y+1.85,white)
    box(x,0,.194,.194,y-.22,y+.16,stone)
    box(x,0,.214,.214,y+1.85,y+1.908,cap)
    for(const side of [-1,1])quad([-.21+x,y+1.908,.21*side],[.21+x,y+1.908,.21*side],
     [.21+x,y+2.01,0],[-.21+x,y+2.01,0],shade(cap,side===1?.85:1))
   }
   const n=entry?1:Math.max(1,Math.round(len/2.8))
   for(let j=0;j<n;j++){
    const start=j*len/n,end=(j+1)*len/n
    pillar(start)
    const a=start+.185,b=end-.185,count=Math.ceil((b-a)/.15)
    for(let k=0;k<count;k++){
     const x=a+(b-a)*(k+.5)/count,y=grade(x)
     box(x,0,(b-a)/count*.445,.027,y+.08,y+1.68,shade(boards,.87+.12*cos(7*k)))
    }
    for(const h of [.19,1.58])bar([a,grade(a)+h,.04],[b,grade(b)+h,.04],.038,cap)
    if(drive)box(len/2,0,.031,.048,grade(len/2)+.08,grade(len/2)+1.69,iron)
    if(walk)box(.34,-.054,.088,.029,grade(.34)+.92,grade(.34)+.964,iron)
   }
   if(b[0]===326.889||b[0]===walk327[0][0]-walkEdge327)pillar(len)
   if(walk){
    box(.03,-.206,.118,.046,grade(0)+.98,grade(0)+1.28,iron)
    // Spruce and clipped evergreens inside the fence.
    for(const [x,z,r,h] of [[3.72,3.36,1.14,5.34],[4.44,1.08,.41,2.72],[5.79,1.17,.43,2.95]]){
     const y=level(pos(x,z))
     box(x,z,.078,.078,y-.21,y+1.15,felt)
     const spruce=h>4
     for(let j=0;j<(spruce?6:1);j++){
      const radius=r*(1-.131*j),low=y+.22+j*.137*h
      for(let k=0;k<10;k++){
       const edge=i=>[x+radius*cos(i*PI/5+j),low+.063*sin(i*4+j),z+radius*sin(i*PI/5+j)]
       const peak=[x,low+(spruce?.31*h:h),z]
       const color=shade([.104,.195,.135],.83+.17*cos(k*.63)+j*.05)
       tri(edge(k),edge(k+1),peak,color)
      }
     }
    }
   }
   return true
  }
  const green=kind==='green',brick=kind==='brick',mesh=kind==='mesh',gold=kind==='gold'
  const closed=['slats','sheet','timber'].includes(kind)
  const paint=green&&a[0]===419.15?[.116,.194,.175]:kind==='timber'&&a[0]===311.6?[.421,.377,.3]:green?[.154,.43,.361]:kind==='slats'?[.24,.166,.14]:closed?[.29,.224,.192]:iron
  const brass=[.89,.675,.3],mortar=[.52,.496,.44],clay=[.59,.335,.249]
  const count=entry?1:Math.max(1,Math.round(len/(mesh?3.1:2.65)))
  const grade=x=>level(pos(x,0))
  function pier(x){
   const y=grade(x),wide=brick||kind==='slats'||gold&&a[0]>360
   const r=wide?.147:mesh?.044:.056,c=gold&&wide?[.82,.606,.325]:brick?clay:wide||mesh?white:paint
   box(x,0,r,r,y-.32,y+1.72,c)
   if(wide){
    if(kind==='slats'&&a[0]>=422.95&&a[0]<429)
     for(let j=0;j<15;j++)box(x,0,r+.006,r+.006,y+j*.112,y+j*.112+.102,j%2?[.58,.48,.4]:[.84,.77,.61])
    if(c===clay||gold)for(let j=1;j<=14;j++)box(x,0,r+.004,r+.004,y+.116*j,y+.116*j+.012,mortar)
    box(x,0,r+.045,r+.045,y+1.72,y+1.804,paint)
   }else if(!mesh&&!closed)box(x,0,r+.013,r+.013,y+1.72,y+1.785,gold?brass:paint)
  }
  pier(0)
  for(let k=0;k<count;k++){
   const l=len*k/count,r=len*(k+1)/count,L=grade(l),R=grade(r)
   pier(r)
   const p=(t,h,d=0)=>[l+t*(r-l),L+t*(R-L)+h,d]
   const strip=(h,H,c)=>quad(p(0,h),p(1,h),p(1,H),p(0,H),c)
   const base=entry?.085:mesh?.32:brick?.38:.16
   if(!entry)strip(-.36,base,mesh||brick?mortar:paint)
   if(closed){
    const n=Math.ceil((r-l)/(kind==='sheet'?.095:.139))
    for(let i=0;i<n;i++){
     const t=i/n,u=(i+(kind==='slats'?.85:1))/n
     const h=kind==='timber'?1.52+.05*cos(15*i):1.65
     quad(p(t,base),p(u,base),p(u,h),p(t,h),shade(paint,kind==='sheet'&&i%2?.78:.92+.08*cos(i*8)))
     if(entry&&kind==='slats'&&i===2&&len<1.2)quad(p(t,base,-.014),p(u,base,-.014),p(u,h,-.014),p(t,h,-.014),[.14,.29,.57])
    }
    for(const h of [.38,1.43])bar(p(0,h,.03),p(1,h,.03),.026,paint)
    continue
   }
   const n=Math.ceil((r-l)/(mesh&&!entry?.23:.132))
   const crest=t=>1.48+(entry?(gold?.36:.26)*sin(PI*t):.04)
   for(const h of [base+.04,1.33])bar(p(0,h),p(1,h),.022,paint)
   for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,h=crest(t)
    if(mesh&&!entry){
     quad(p(t,base),p(t+.012/(r-l),base),p(t+.012/(r-l),1.65),p(t,1.65),stone)
     if(!i)for(let j=1;j<=6;j++)bar(p(0,base+j*.22),p(1,base+j*.22),.008,stone)
     continue
    }
    if(entry)bar(p(t,h),p(u,crest(u)),.022,paint)
    const tip=p(t,h+.08)
    if(brick&&!entry){
     bar(p(t,base),p(t,.86,-.095),.014,paint)
     bar(p(t,.86,-.095),tip,.014,paint)
    }else quad(p(t,base),p(t+.023/(r-l),base),p(t+.023/(r-l),h+.08),tip,paint)
    if(gold||brick)box(tip[0],0,.023,.023,tip[1]-.06,tip[1]+.018,gold?brass:iron)
   }
   if(entry)box((l+r)/2,0,.034,.034,(L+R)/2+base,(L+R)/2+crest(.5),paint)
   if(green){
    if(a[0]<215){
     const motif=[.806,.587,.457]
     if(entry){
      strip(base,base+.276,paint)
      for(const h of [.4,1.39])for(let j=0;j<22;j++){
       const loop=i=>p((j+.5+.44*cos(i*PI/5))/22,h+.077*sin(i*PI/5),-.032)
       for(let k=0;k<10;k++)bar(loop(k),loop(k+1),.011,white)
      }
      // Two facing animal ornaments on the double gate.
      for(const side of [1,-1]){
       const at=(x,h)=>p(.5+side*x/(r-l),h,-.065)
       const limb=(x,y,u,v,R=.019)=>bar(at(x,y),at(u,v),R,motif)
       quad(at(.67,.93),at(1.235,1),at(1.11,.815),at(.76,.8),motif)
       quad(at(.78,.9),at(.545,1.21),at(.45,1.18),at(.69,.815),motif)
       limb(.55,1.2,.36,1.17,.045)
       limb(.514,1.213,.573,1.38);limb(.56,1.32,.688,1.365)
       limb(.715,.86,.475,.6);limb(.73,.81,.765,.532)
       limb(1.03,.885,1.24,.652);limb(1.15,.9,1.36,.79)
      }
     }else for(const sign of [1,-1])for(const d of [.282,.47]){
      const q=p(.5+sign*d*1.49/(r-l),.87,-.042)
      for(const h of [.87-d,.87+d])bar(p(.5,h,-.042),q,.024,d<.3?white:motif)
     }
     continue
    }
    strip(base,base+.28,paint)
    for(const t of entry?[.25,.75]:[.5])for(const s of [1,-1])for(const d of [.34,.5]){
     const q=p(t+s*d*1.24/(r-l),.87,-.042)
     for(const h of [.87-d,.87+d])bar(p(t,h,-.042),q,.02,d===.34?white:paint)
    }
   }
   if(gold&&entry&&len>2)for(const t of [.25,.75])for(let j=0;j<12;j++){
    const q=i=>p(t+.138*cos(i*PI/6),.8+.46*sin(i*PI/6),-.026)
    bar(q(j),q(j+1),.019,brass)
   }
  }
  return true
 }
 function brickFence(a,b,v,level){
  const kind=brickRuns.get(a)
  if(!kind)return false
  const {len,pos,box,bar,quad}=frame(a,b,0,v)
  const brick=kind!=='stone'&&kind!=='neighbour'
  const metal=[.24,.196,.184],clay=brick?[.68,.51,.46]:[.429,.408,.423],cap=brick?[.515,.401,.376]:[.552,.53,.527]
  const ground=t=>level(pos(t,0))
  function pier(t){
   const h=ground(t)
   box(t,0,.165,.165,h-.3,h+1.89,clay)
   for(let i=1;i<16;i++){
    const y=h+i*.117
    quad([t-.165,y,-.167],[t+.165,y,-.167],[t+.165,y+.009,-.167],[t-.165,y+.009,-.167],cap)
   }
   box(t,0,.2,.2,h+1.89,h+1.96,cap)
  }
  if(kind==='stone'){
   // Each section ends at one pier. The preceding section owns the first.
   const count=Math.ceil(len/2.5),width=len/count
   for(let i=0;i<count;i++){
    const x=i*width,y=Math.max(ground(x),ground(x+width))
    box(x+width/2,0,width/2,.145,Math.min(ground(x),ground(x+width))-.35,y+.71,cap)
    for(let row=0;row<4;row++){
     for(let j=0;j<width+.25;j+=.5){
      const start=Math.max(0,j-(row%2)*.25),end=Math.min(width,j+.48-(row%2)*.25)
      if(end>start)box(x+(start+end)/2,0,(end-start)/2,.16,y+row*.18,y+row*.18+.164,
       shade([.284,.292,.306],.95+.14*cos(j*7+row)))
     }
    }
    box(x+width/2,0,width/2,.175,y+.71,y+.79,cap)
    const boards=Math.ceil(width/.15)
    for(let j=0;j<boards;j++)box(x+width*(j+.5)/boards,0,width*.48/boards,.042,y+.79,y+1.85,[.491,.301,.326])
    const h=ground(x+width)
    box(x+width,0,.17,.17,h-.3,y+1.78,clay)
    box(x+width,0,.205,.205,y+1.78,y+1.86,cap)
   }
   return true
  }
  const gate=kind!=='wall',n=gate?2:Math.max(1,Math.round(len/2.65))
  if(kind==='neighbour'||!gate&&a!==ironEnd)pier(0)
  for(let i=0;i<n;i++){
   const l=len*i/n,r=len*(i+1)/n,L=ground(l),R=ground(r)
   if(!gate){
    pier(r)
    box((l+r)/2,0,(r-l)/2,.115,Math.min(L,R)-.33,Math.max(L,R)+.58,cap)
    for(let row=0;row<6;row++){
     const y=Math.max(L,R)+.09+row*.08
     for(let x=l-(row%2)*.145;x<r;x+=.29){
      const p=Math.max(l,x),q=Math.min(r,x+.281)
      if(q<=p)continue
      const color=shade(clay,.92+.09*sin(x*21+row))
      quad([p,y,-.12],[q,y,-.12],[q,y+.073,-.12],[p,y+.073,-.12],color)
     }
    }
    box((l+r)/2,0,(r-l)/2,.14,Math.max(L,R)+.58,Math.max(L,R)+.64,cap)
   }
   const h=t=>L+(R-L)*(t-l)/(r-l)
   const low=t=>gate?h(t)+.09:Math.max(L,R)+.69
   // Частина 2, 00:00. Straight rake on the left, curved crown on the right.
   const high=t=>{
    const u=2*t/len-1
    if(kind==='yard')return h(t)+1.56+.49*(1-Math.abs(u))
    if(kind==='neighbour')return h(t)+1.56+.42*(1-u*u)
    return h(t)+1.61+.085*sin(PI*(t-l)/(r-l))
   }
   const pt=(t,y)=>[t,y,0]
   bar(pt(l,low(l)),pt(r,low(r)),.029,metal)
   if(gate){
    for(const t of [l+.024,r-.024])box(t,0,.023,.032,low(t),high(t),metal)
    if(kind==='yard'||kind==='neighbour')
     for(const y of [.52,1.42])bar([l,L+y,.016],[r,R+y,.016],.018,metal)
    if(kind==='neighbour'||kind==='yard'){
     for(const t of [.25,.75])for(const dir of [-1,1]){
      const curve=j=>{
       const a=j*.44,r=.174-j*.0085,x=l+t*(rgt-l)+dir*(.115+sin(a)*r)
       return [x,h(x)+.888+.006*j+cos(a)*r,-.042]
      }
      const rgt=r
      for(let j=0;j<13;j++)bar(curve(j),curve(j+1),.013,metal)
     }
    }
    const band=kind==='garage'?.19:.18
    quad(pt(l,low(l)),pt(r,low(r)),pt(r,h(r)+band),pt(l,h(l)+band),metal)
   }
   const count=Math.ceil((r-l)/.142)
   for(let j=1;j<=count;j++){
    const x=l+(r-l)*j/count,p=x-(r-l)/count
    bar(pt(p,high(p)),pt(x,high(x)),.021,metal)
    if(j===count)continue
    const top=high(x)+.098
    quad(pt(x-.012,low(x)),pt(x+.012,low(x)),pt(x+.012,top),pt(x-.012,top),metal)
   }
  }
  return true
 }
 const fieldStarts=new WeakSet()
 function fieldFence(a,b,v,level){
  if(!fieldStarts.has(a))return false
  const {len,pos,box,bar,quad}=frame(a,b,0,v)
  const n=Math.round(len/2.73),wire=[.217,.206,.18]
  let prev=level(a)
  for(let j=1;j<=n;j++){
   const l=len*(j-1)/n,r=len*j/n,p=pos(r,0),y=level(p),q=sin(p[0]*4)
   box(r,0,.066,.061,y-.32,y+1.41+.08*q,shade([.49,.47,.42],.91+.17*q))
   const pt=(t,h)=>[l+(r-l)*t,prev+(y-prev)*t+h-.13*t*(1-t),0]
   for(const h of [.15,.7,1.27]){
    bar(pt(0,h),pt(.5,h),.013,wire)
    bar(pt(.5,h),pt(1,h),.013,wire)
   }
   for(let k=1;k<13;k++){
    const t=k/13
    quad(pt(t,.15),pt(t+.006,.15),pt(t+.006,1.27),pt(t,1.27),wire)
   }
   prev=y
  }
  return true
 }
 // Approximate video landmarks, not surveyed utility coordinates.
 const haiovaPoles=[at(-3.8,-3.39),at(12.9,-3.39),[141,-115.55],[166.2,-133.15],[189.75,-145.65]]
 const spring=at(21.15,-20.6)
 const trees=[[16,-15,5],[21,-14,5],[25,-12,8],[17,-19,5],[24,-19,5],
  [17,-23,5],[26,-22,5],[25,-26,4],[19,-25,5],[19.3,-2.02,6],[36,2.2,7],[49,2,6]].map(([t,d,h])=>[...at(t,d).map(Math.round),h])
 // Estimated corridor through the mapped crowns. End on the surveyed river vertex.
 // Third coordinate is the descending waterline in the valley height datum.
 const brook=[[...spring,269.11],[106,-109,268.83],[106.7,-112,268.62],
  [106.4,-115.2,268.48],[107.8,-119.6,268.26],[108.5,-123.5,268.1],
  [107.2,-127.4,267.94],[104.3,-130.9,267.87],[102,-134,267.83],
  [99.3,-136.1,267.81],[96.8,-139.4,267.78],[93.3,-140.8,267.75],
  [90.4,-144.1,267.72],[87,-145.8,267.69],[84,-148.7,267.63]]
 function bed(x,z,h){
  let distance=2.45,water=h
  for(let i=1;i<brook.length;i++){
   const [a,b,y]=brook[i-1],[c,d,k]=brook[i]
   const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
   const r=hypot(x-a-t*dx,z-b-t*dz)
   if(r<distance){distance=r;water=y+t*(k-y)}
  }
  const weight=1-ease((distance-.65)/1.8)
  return h+weight*(water-.105-h)
 }
 function stream(v,level){
  const {quad,tri}=frame([0,0],[1,0],0,v)
  let last
  for(let i=1;i<brook.length;i++){
   const [x,z,h]=brook[i-1],[X,Z,H]=brook[i],dx=X-x,dz=Z-z,l=hypot(dx,dz),n=Math.ceil(l/.52)
   for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,a=x+t*dx,b=z+t*dz,y=h+t*(H-h),r=.205+.034*sin(i*3+j*.42)
    const edge=(d,k)=>[a-dz*d/l,k,b+dx*d/l]
    const row=[edge(-r,y),edge(r,y)]
    for(const sign of [-1,1]){
     const lip=i===1?ease((j-1)/2):1,bank=edge(sign*(r+.19),y-.12+.178*lip),toe=edge(sign*.89,0)
     toe[1]=level([toe[0],toe[2]])-.026-.12*(1-lip)
     row.push(bank,toe)
     if((j+2*i+(sign+1))%5===1){
      const [u,k,w]=bank
      for(let m=0;m<5;m++){
       const f=m*2.4+i
       tri([u-.024,k-.021,w],[u+.024,k-.021,w],[u+.13*cos(f),k+.23+.1*sin(f),w+.12*sin(f)],[.235,.342,.157])
      }
     }
    }
    if(last){
     quad(last[0],last[1],row[1],row[0],[.195,.372,.389])
     for(const [a,b] of [[0,2],[1,4]]){
      quad(last[a],row[a],row[b],last[b],[.258,.248,.183])
      quad(last[b],row[b],row[b+1],last[b+1],[.287,.337,.174])
     }
    }
    last=row
   }
  }
 }
 // 39145. Glazed porch on the long elevation, entry from the right.
 const entrance=.5,porchRadius=1.73,porchDepth=1.68
 function glassPorch(a,b,base,bottom,v,near){
  const {len,box,quad,bar}=frame(a,b,base,v)
  const m=len*entrance,r=porchRadius,d=porchDepth,f=m+r
  const wood=[.429,.299,.241],panel=[.762,.562,.47],glass=[.448,.489,.508]
  box(m,-d/2,r,d/2,bottom-base,.13,stone)
  box(m,-d/2,r,d/2,.13,.93,panel)
  box(m,-d/2,r,d/2,.93,2.52,glass)
  for(const h of [.23,.45,.67,.89,2.14,2.5])
   box(m,-d/2,r+.025,d/2+.024,h,h+.061,wood)
  for(let i=0;i<=5;i++)box(m-r+2*r*i/5,-d,.041,.037,.9,2.57,wood)
  for(const z of [-d,-d/2,0])box(m-r,z,.04,.041,.9,2.56,wood)
  box(f+.03,-d/2,.051,.56,.12,2.44,wood)
  box(f+.088,-d/2,.014,.447,.99,2.31,glass)
  box(f+.12,-d/2+.38,.035,.043,.92,1.02,iron,near)
  for(let i=0;i<4;i++)box(f+.22+i*.29,-d/2,.146,.67,bottom-base,.13-.17*i,stone)
  // Shallow sheet-metal slope tucked under the existing eave.
  const pt=(x,z)=>[m+x,3.22+.29*z,z]
  const e=r+.21,k=-d-.21
  quad(pt(-e,0),pt(e,0),pt(e,k),pt(-e,k),[.49,.49,.487],v,2)
  for(let i=0;i<=8;i++)bar(pt(-e+i*e/4,0),pt(-e+i*e/4,k),.018,stone,near)
  box(m,k,e,.045,2.55,2.69,wood)
  for(const x of [-r,r])quad(pt(x,0),pt(x,-d),[m+x,2.52,-d],[m+x,2.52,0],panel)
  quad(pt(-r,-d),pt(r,-d),[f,2.52,-d],[m-r,2.52,-d],panel)
 }
 let grayApproach
 let doorstep
 function rectangle(data,pitchedRoof){
  // Wayback 4756 and Part 5. Keep the side boundaries and clear the lane.
  for(const [id,front] of [[932,[[451.66,-201.2],[456.76,-201.1],[456.46,-192],[451.36,-192.1]]],
    [400,[[460.81,-199.4],[466.66,-199.2],[466.26,-189.3],[460.41,-189.6]]]]){
   if(!data.forms[id])continue
   // Fit the ridge without rotating the numbered walls or door anchors.
   const nodes=front.map(q=>[...q,0])
   const [,roof,tri]=pitchedRoof([4,nodes],1,'gable')
   data.forms[id]=[4,[...nodes,...roof.slice(4)],tri.map(k=>k<4?(k+1)%4:k)]
   data.houses[id][0]=[front[1],front[0],front[3],front[2]]
  }
  if(data.forms[511]){
   const corners=[[452.94,-177.61],[453.04,-185.45],[457.91,-185.45],[457.81,-177.61]]
   data.forms[511]=[4,corners.map((p,i)=>[...p,i===1||i===2?1.35:0]),[0,1,2,0,2,3]]
   data.houses[511][0]=[corners[2],corners[1],corners[0],corners[3]]
   delete data.pitches[511]
   data.fronts[511]=1
   data.roofRGB[511]=[83,65,63]
  }

  // Align the workshop eaves with the two gateposts and leave a clear drive.
  for(const [id,x0,x1,z] of [[766,437.91,441.49,-187.15],[482,445.48,450.47,-189.7]]){
   const p=[[x1,-201.54],[x1-.24,z],[x0-.24,z-.1],[x0,-201.64]]
   data.forms[id]=pitchedRoof([4,p.map(a=>[...a,0])],0,'gable')
   data.houses[id][0]=[p[3],p[2],p[1],p[0]]
   data.localFloors[id]=1
  }
  data.localFloors[941]=2
  data.forms[941]=pitchedRoof(data.forms[941],0,'gable')
  // The upper house, long outbuilding and its shallow front section.
  // The two short edges at the joint use identical plan coordinates.
  const joint=[[427.48,-173.22],[433.37,-173.39]]
  const plans=[
   [510,[[426.4,-158],[436.1,-157.67],[435.6,-144.67],[425.9,-145.1]]],
   [266,[...joint,[433.71,-161.8],[427.82,-161.63]]],
   [969,[[427.37,-177.05],[433.26,-177.22],joint[1],joint[0]]]
  ]
  for(const [id,p] of plans){
   data.houses[id]=[[p[1],p[0],p[3],p[2]].map(q=>q.slice()),0]
   const nodes=p.map(q=>[...q,0])
   data.fronts[id]=id===510?2:0
   data.localFloors[id]=1
   if(id===969){
    data.forms[id]=[4,[...nodes,[...p[2],.59],[...p[3],.59]],[0,1,4,0,4,5,1,2,4,3,0,5,2,3,5,2,5,4]]
   }else{
    const [,roof,tri]=pitchedRoof([4,nodes],1,'gable')
    data.forms[id]=[4,[...nodes,...roof.slice(4)],tri.map(k=>k<4?(k+1)%4:k)]
    data.pitches[id]=[1,'gable',1]
   }
  }
  // Keep the front of the main house and the back of the lean-to coincident.
  const front969=[[413.66,-181.15],[422.95,-181.81]]
  const main969=[[414.58,-168.2],...front969,[423.87,-168.86]]
  const garage571=[[416.05,-181.32],[415.72,-185.98],[422.62,-186.47],front969[1]]
  for(const [id,p] of [[968,main969],[570,garage571]]){
   data.houses[id][0]=[p[0],p[3],p[2],p[1]].map(q=>q.slice())
   const nodes=p.map(q=>[...q,0])
   if(id===968){
    data.forms[id]=pitchedRoof([4,nodes],0,'gable')
    data.pitches[id]=[0,'gable',1]
   }else{
    delete data.pitches[id]
    data.forms[id]=[4,[...nodes,[...p[0],1.26],[...p[3],1.26]],[4,1,2,4,2,5,0,1,4,2,3,5,3,0,4,3,4,5]]
   }
  }
  const lane=data.lanes?.find(([kind,p])=>kind==='foot'&&p[0][0]===316.68&&p[0][1]===-177.26)
  if(lane)lane[1]=[[314.46,-176.94],...walk327.map(p=>p.slice())]
  // Keep all four original hranky.json corners, reversing only the winding
  // for the facade and roof builder. The gate does not determine the footprint.
  const [a,b,c,d]=data.houses[925][0]
  const outline=[a,d,c,b].map(([x,z])=>[x,z,0])
  const front=frame(a,d,0),side=front.len*entrance+porchRadius
  doorstep=[front.pos(side,-porchDepth/2),front.pos(side+1.64,-porchDepth/2),
   front.pos(side+1.64,-2.64),front.pos(side-.17,-2.94)]
  const [,nodes,faces]=pitchedRoof([4,outline],1,'half')
  data.forms[925]=[4,[...outline,...nodes.slice(4)],faces.map(i=>i<4?(i+1)%4:i)]
  // 39164: retain the 9.5 x 13.6 m field house, with a transverse ridge.
  // Use the same ridge direction in the overview and the street mesh.
  for(const id of [553,790,262,902]){
   const form=data.forms[id]
   if(!form||form[0]!==4)continue
   if(id===553){
    const {pos,len}=frame(form[1][0],form[1][1],0)
    grayApproach=[pos(len/2-1.4,-.72),pos(len/2-3.48,-.72),pos(len/2-3.48,-2.4)]
   }
   const axis=id===262||id===902?1:0
   const [,nodes,faces]=pitchedRoof(form,axis,'gable')
   data.forms[id]=[4,[...form[1].slice(0,4),...nodes.slice(4)],faces.map(i=>i<4?(i+axis)%4:i)]
   data.pitches[id]=[axis,'gable',1]
  }
  if(data.forms[845]?.[0]===4){
   const p=[[396.8,-124.5],[406.4,-124.7],[406.55,-117.45],[396.95,-117.25]]
   data.houses[845][0]=p.slice().reverse()
   data.forms[845]=pitchedRoof([4,p.map(q=>[...q,0])],0,'half')
   data.pitches[845]=[0,'half',1]
  }
  // 39268–69: blue, red, green from the road. Approximate roof spans 60:90:165.
  for(const [id,x,z,w,d,dx] of [[407,380.72,-184.2,3,5.25,.33],[724,381.62,-178.05,4.5,11.85,.88],[573,382.91,-161.8,8.15,10.2,1.04]]){
   if(!data.forms[id])continue
   const p=[[x,z],[x+w,z-.2],[x+w+dx,z+d-.2],[x+dx,z+d]]
   const [,nodes,faces]=pitchedRoof([4,p.map(q=>[...q,0])],1,'gable')
   data.forms[id]=[4,[...p.map(q=>[...q,0]),...nodes.slice(4)],faces.map(i=>i<4?(i+1)%4:i)]
   data.houses[id][0]=[3,2,1,0].map(i=>p[i])
   data.pitches[id]=[1,'gable',1]
  }
  // Haiova 882. Align the eastern roof edge with 897, retaining the gable span.
  // The main roof spans about 59% of the transverse building behind it.
  if(data.forms[881]?.[0]===4){
   const [a,b,c,d]=data.forms[881][1]
   const across=(p,q)=>[...frame(p,q,0).pos(6.25,0),0]
   const plan=[across(d,a),across(c,b),c,d].map(([x,z,h])=>[x+east882,z,h])
   data.forms[881]=pitchedRoof([4,plan],0,'gable')
   data.houses[881][0]=[2,1,0,3].map(j=>plan[j].slice(0,2))
  }
  // Haiova 327. Retain the long wall beside the access path.
  if(data.forms[326]?.[0]===4){
   const [a,b,c,d]=data.forms[326][1]
   const across=(p,q)=>{
    const {pos}=frame(p,q,0)
    return [...pos(9,0),0]
   }
   const plan=[across(d,a),across(c,b),c,d]
   data.forms[326]=pitchedRoof([4,plan],0,'gable')
   data.houses[326][0]=[2,1,0,3].map(j=>plan[j].slice(0,2))
  }
  data.pitches[925]=[1,'half',1]
  delete data.wings[925]
  // 39152. The offset in the traced roof belongs to the porch.
  // Continue the recessed facade parallel to the rear wall.
  if(data.forms[554]?.[0]===6){
   const [a,b,c]=data.forms[554][1]
   const d=[c[0]+a[0]-b[0],c[1]+a[1]-b[1],0]
   data.forms[554]=pitchedRoof([4,[a,b,c,d]],0,'gable')
   data.pitches[554]=[0,'gable',1]
   delete data.wings[554]
  }
 }
 const extra=new WeakSet(),stableGates=new WeakSet()
 function hill(x,z){
  const a=x-start[0],b=z-start[1],t=u*a+w*b,d=u*b-w*a
  // Estimated from the five level runs. Keep the garage landing clear,
  // taper across the verge, and blend back into the DEM beyond the crest.
  const rise=ease((t-2.8)/13.5)*(1-ease((t-17)/30))
  const bank=ease((d+4.25)/1.85)*(1-ease((d-.4)/3.6))
  const terrace=ease((t-13)/2)*(1-ease((t-23)/5))*ease((d+3.65)/1.8)*(1-ease((d-.1)/3))
  const driveway=ease((t-gateFrom+1.5)/1.5)*(1-ease((t-gateTo)/1.5))
  return terrace*.43*(1-driveway)+rise*(1.34+.47*bank)*ease((d+19)/10)*(1-ease((d-2)/6))
 }
 // 39120–39128. Strips share mitered cross sections and follow terrain at metre intervals.
 function yardStrip(points,entrance){
  const direction=points.slice(1).map(([x,z],i)=>{
   const dx=x-points[i][0],dz=z-points[i][1],len=hypot(dx,dz)||1
   return [-dz/len,dx/len]
  })
  const edge=points.map(([x,z,width],i)=>{
   const a=direction[i-1]||direction[i],b=direction[i]||a
   const s=width*.5/Math.max(.65,1+a[0]*b[0]+a[1]*b[1])
   return [-1,1].map(k=>[x+k*s*(a[0]+b[0]),z+k*s*(a[1]+b[1])])
  })
  const out=[]
  if(entrance)edge[0]=entrance
  for(let i=1;i<edge.length;i++){
   const from=edge[i-1],to=edge[i]
   const n=Math.ceil(hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
   let [a,b]=from
   for(let j=1;j<=n;j++){
    const [c,d]=from.map((p,k)=>p.map((x,m)=>x+(to[k][m]-x)*j/n))
    out.push(a,b,c,c,b,d)
    a=c;b=d
   }
  }
  return out
 }
 // Near the bend, preserve the street video details on the workshops.
 function eastAlign(streets,courts){
  if(!streets?.gates?.some(([a])=>a[0]===399.265))return
  // 308 shares a gatepost with the drive to the uphill house.
  const gate308=streets.gates.find(([a])=>a[0]===399.265)
  const left308=streets.fronts.find(([a])=>a[0]===399.265)
  const right308=streets.fronts.find(([a])=>a[0]===402.803)
  if(left308&&right308){
   gate308[0]=[388.47,-189.18];gate308[1]=[392.23,-190.09]
   filmRuns.set(gate308[0],{kind:'teal',entry:true,sharedPost:true})
   left308[1]=gate308[1]
   left308[0]=[403.36,-192.863]
   right308[0]=[404.582,-193.159];right308[1]=left308[0]
   streets.fronts.push([right308[0],[408.12,-194.015]])
   // Shared fence from the existing street post past the narrow gap
   // between the two barns, terminating beyond the uphill house.
   const boundary=[gate308[0],[390.26,-180.5],[392.8,-170.75],[398.95,-167.95],
    [403.12,-163.85],[403.91,-160.7],[404.31,-152.4],
    [405.53,-140.1],[407.93,-131.2],[407.77,-115.1]]
   for(const point of boundary.slice(0,-1))fieldStarts.add(point)
   streets.fronts.push(boundary)
   // The old shared dirt apron led straight through the new fence.
   const apron=courts?.pads?.[courts.footways?.[958]]
   if(apron){
    apron[2]=yardStrip([[395.7,-158.9,2.4],[396.6,-166.4,3.1]])
    apron[2].push(...yardStrip([[407.42,-179.19,1.02],[408.1,-174.6,1.22],
     [405.38,-170.5,2.5],[404.17,-166.39,1.45],[404.19,-162.82,1.04]]))
   }
   const k=streets.aprons.findIndex(([[x,z]])=>x===398.94&&z===-195.04)
   if(k>=0)streets.aprons[k]=yardStrip([[390.35,-189.635,3.75],[389.51,-193.13,3.35]],gate308)
  }
  streets.fronts.push(
   [[497.3,-199.9],[505.889,-195.945]],
   [[521.96,-193.905],[532.3,-194.5]],
   [[548.2,-192.5],[551.5,-191.082]],
   [[592.48,-194.957],[601.5,-202.15],[601.7,-185.827]],
   [[601.5,-202.15],[608.47,-203.45]],
   [[611.36,-203.94],[619.86,-205.15],[619.945,-188.201]],
   [[619.86,-205.15],[625.2,-205.8]])
  streets.gates.push([[608.47,-203.45],[611.36,-203.94]])
  if(!courts?.pads)return
  const drive=(nodes,kind=2)=>courts.pads.push([kind,0,yardStrip(nodes)])
  // Part 3, 00:31 and 00:46. Carry the wicket walk and wheel tracks to the verge.
  drive([[403.97,-193.01,1.02],[403.02,-197.02,1.12]])
  const path942=courts.pads[courts.footways?.[941]]
  if(path942){
   path942[2]=yardStrip([[443.47,-202.76,3.42],[443.36,-193.5,3.34],[443.12,-185.17,3.65],[442.2,-182.55,3.35],[440.49,-180.15,1.39],[440.53,-178.84,1.23]])
   path942[2].push(...yardStrip([[443.03,-183.62,1.2],[446.49,-183.19,1.13]]))
   const apron=courts.pads[courts.footways[482]]
   if(apron)apron[2]=yardStrip([[443.38,-194.1,1.21],[445.26,-194.17,1.16]])
   drive([[443.43,-205.5,3.52],[443.47,-202.76,3.42]],3)
   drive([[439.7,-205.5,3.05],[439.91,-201.69,3.19]],3)
  }
  // Keep the grass between the concrete wheel tracks.
  for(const offset of [-.81,.81]){
   drive([[609.85+offset,-204.45,.51],[609.95+offset,-199.97,.51],[610.03+offset,-188,.51],[612.7+offset,-178.26,.51]])
  }
  drive([[493.1,-202.8,2.96],[493.2,-199.8,2.96],[492.6,-184,2.86],[493.6,-171,2.82]])
  drive([[559.5,-190.78,2.86],[558.5,-185,2.8],[555.6,-181.1,2.61]])
  drive([[480.7,-184.5,.88],[488,-184.4,.88],[491.2,-184,.88]],0)
 }
 function eastData(data){
  // Only modify finishes and roof types. Keep the existing gable axes where possible.
  for(const [id,rgb,axis,shape] of [
   [570,[118,132,147]],[968,[178,68,62]],[307,[182,100,80]],[510,[133,127,131]],
   [941,[144,137,135],0,'gable'],[892,[168,67,72]],[607,[115,113,111]],
   [680,[138,131,124]],[500,[108,109,114]],[596,[121,121,122]],
   [370,[113,105,103],0,'gable'],[918,[158,87,81]],[397,[113,107,105]],
   [465,[145,85,80]],[742,[146,97,87]],[579,[161,92,81]]]){
   if(!data.forms[id])continue
   data.roofRGB[id]=rgb
   if(shape&&data.forms[id][0]===4)data.pitches[id]=[axis,shape,1]
   data.observations[id]=[data.observations[id],'Гайова · панорама з повітря. Відтінок покрівлі орієнтовний.'].filter(Boolean).join(' • ')
  }
 }
 function eastWall({index,i,at,base,top,bottom,distance,face,post,solid,point,detail,l}){
  const plaster=[.925,.912,.865],slate=[.25,.244,.238],glass=[.158,.19,.205]
  if(index===370&&i===3){
   // Dark round attic vent in the orange gable, centred under the ridge.
   detail('window',i,()=>{
    for(const [r,d,c] of [[.355,.06,[.86,.53,.32]],[.269,.074,[.156,.103,.082]]]){
     for(let j=0;j<16;j++){
      point(at(.5,d),top+1.23,c,l)
      for(const k of [j,j+1])point(at(.5+r*cos(k*PI/8)/distance,d),top+1.23+r*sin(k*PI/8),c,l)
     }
    }
   })
  }
  if(index===500&&i===2||index===918&&i===0){
   const pane=(w,h,k,d,col)=>face(at(.5-w/distance,d),at(.5+w/distance,d),top+h,top+k,col,l)
   detail('window',i,()=>{
    pane(.53,.33,1.42,.056,plaster)
    pane(.44,.41,1.34,.074,glass)
    pane(.026,.41,1.34,.08,plaster)
    pane(.58,.29,.36,.11,slate)
   })
  }
  if(index===680||index===607||index===397||index===742||index===596){
   const trim=index===680?[.935,.752,.543]:plaster
   face(at(0,.048),at(1,.048),bottom,base+.52,slate,l)
   for(const t of [.016,.984])face(at(t-.013,.046),at(t+.013,.046),base+.52,top-.2,trim,l)
   if(i===0||i===3)post(at(.97,.122),.044,base-.31,top-.11,slate)
   solid(at(0,.125),at(1,.125),.063,top-.19,top-.09,slate)
  }
 }

 // 39121–23. The garage is under the left window. The second gate
 // leads past the right side of the house, not into the garage.
 function westAlign(streets,courts){
  if(!courts?.footways||!courts.offsets||!courts.pads)return
  const pad=id=>courts.pads[courts.footways[id]]
  if(pad(422)){
   courts.offsets[422]=.26
   pad(422)[2]=yardStrip([[172.25,-132.9,2.95],[174.37,-127.43,2.88]])
  }
  if(pad(295)&&pad(345)){
   // Keep the through drive and the neighbours' path on opposite sides.
   const gate=streets?.gates.find(([a])=>brickRuns.get(a)==='yard')
   if(gate){
    const [a,b]=gate,across=t=>a.map((x,i)=>x+(b[i]-x)*t)
    pad(295)[2]=yardStrip([[...across(.5),3.18],[182.63,-135.2,2.65],
     [184.81,-130.42,2.72],[187.04,-123.6,2.54],
     [187.55,-120.28,2.16],[188.02,-116.75,1.98]],[across(.94),across(.06)])
    pad(345)[2]=yardStrip([[...across(1.5),3.18],[185.01,-136.49,2.04],
     [188.07,-130.16,2.04],[191.85,-125.21,2.48],[193.06,-120.42,2.44]],
     [across(1.94),across(1.06)])
   }
  }
  if(pad(464)&&courts.doors?.[464]===2){
   courts.offsets[464]=.5
   pad(464)[2]=yardStrip([[204.48,-103.9,1.95],[204.14,-105.4,2.24],[203.63,-106.8,2.38]])
  }
  // 39158–59. No street door. Estimated rear entry in the recess
  // between the house and its projecting service wing.
  if(courts.doors?.[551]===0){
   courts.doors[551]=2
   courts.offsets[551]=.5
   if(pad(551))pad(551)[2]=yardStrip([
    [220.1,-157.05,1.15],[221.2,-154.9,1.15],[227.5,-152.1,1.1],
    [230.8,-138.2,1.1],[230.4,-136.45,1.1],[225.84,-135.61,1.1],[225.56,-136.85,1.1]])
  }
  if(pad(386)&&!pad(891)){
   const drive=yardStrip([[232.9,-161.6,3],[233.7,-158.8,3],[238.4,-142.2,2.94],[240.8,-134.48,3.1]])
   courts.footways[891]=courts.pads.push([2,0,drive])-1
  }
 }
 // 39177–80. The upper hips start at the break in the mansard.
 const knee=1.12,kneeHeight=2.04,crestHeight=3.65
 function meadowRoof(data){
  const form=data.forms[386]
  if(form?.[0]!==4)return
  const nodes=form[1].slice(0,4)
  const along=(i,j,t,h)=>[0,1].map(k=>nodes[i][k]*(1-t)+nodes[j][k]*t).concat(h/.62)
  const mid=(t,h)=>[0,1].map(k=>((nodes[0][k]+nodes[3][k])*(1-t)+(nodes[1][k]+nodes[2][k])*t)/2).concat(h/.62)
  const u=knee/hypot(nodes[3][0]-nodes[0][0],nodes[3][1]-nodes[0][1])
  nodes.push(along(0,3,u,kneeHeight),along(1,2,u,kneeHeight),
   along(2,1,u,kneeHeight),along(3,0,u,kneeHeight),
   mid(.42,crestHeight),mid(.255,crestHeight),mid(.745,crestHeight))
  const faces=[0,1,5,0,5,4, 2,3,7,2,7,6, 4,5,10,4,10,8,4,8,9,
   6,7,9,6,9,8,6,8,10, 4,9,7,5,6,10]
  delete data.pitches[386]
  data.forms[386]=data.wings[386]=[4,nodes,faces]
 }
 function westData(data){
  const colors={422:[129,78,88],345:[99,99,106],464:[171,70,68],295:[147,97,76],806:[150,81,67],551:[134,124,120],891:[96,112,116],386:[65,76,84]}
  for(const [id,rgb] of Object.entries(colors))data.roofRGB[id]=rgb
  // 39170 and Part 2 at 00:00. One transverse ridge above the
  // six surveyed corners. The rear eave covers the shallow setback.
  const green=data.forms[806]
  if(green?.[0]===6&&green[1].length>=6){
   const outline=green[1].slice(0,6)
   const [,,a,b,c,d]=outline
   const r=a.map((x,i)=>(x+b[i])/2)
   const span=hypot(a[0]-b[0],a[1]-b[1])
   const t=span/(2*hypot(c[0]-d[0],c[1]-d[1]))
   const end=c.map((x,i)=>x+(d[i]-x)*t)
   const far=end.map((x,i)=>2*x-c[i])
   // Start the ridge at an interior node for the shared chimney builder.
   const stack=r.map((x,i)=>x+(end[i]-x)*.61)
   const shape=[6,[...outline,[stack[0],stack[1],5.4],[r[0],r[1],5.4],
    [end[0],end[1],5.4],[far[0],far[1],0]],
    [3,4,8,3,8,6,3,6,7,7,6,2,6,8,9,6,9,2]]
   data.forms[806]=data.wings[806]=shape
  }
  data.localFloors[464]=1
  data.observations[464]=[data.observations[464],'Один поверх під червоним дахом, вхід по центру під мансардним балконом. Форма ґанку орієнтовна.'].filter(Boolean).join(' • ')
  meadowRoof(data)
  data.localFloors[386]=1
  data.observations[386]=[data.observations[386],'Один поверх і мансарда. Півкруглий ґанок із балконом над входом.'].filter(Boolean).join(' • ')
  // 39170, 40 m / 424 px. Keep the courtyard and the street house
  // on their surveyed outlines. Only the rear roof spans both gables.
  const wing=data.wings[551]
  if(wing?.[0]===10&&wing[1].length===18){
   const [,nodes,faces]=wing,[a,b]=nodes
   nodes[14]=[(a[0]+b[0])/2,(a[1]+b[1])/2,5.098]
   const {pos}=frame(nodes[4],nodes[5],0)
   const node=(x,z,h)=>[...pos(x,z),h]
   nodes[13]=node(-3,1.88,3.014)
   nodes[16]=node(-6.02,3.56,5.72)
   nodes[17]=nodes[5].map((x,i)=>i===2?5.72:(x+nodes[6][i])/2)
   nodes.push(node(-6.03,0,0))
   // Valleys either side of the narrow left return. Wall end triangles
   // are finished in plaster below, separately from the grey roof.
   const middle=faces.indexOf(16)
   faces.splice(middle,27, 4,5,17, 4,17,13, 13,17,16, 13,16,18,
    16,17,6, 16,6,7, 18,8,12, 18,12,13)
  }
  data.observations[422]+=' • Збільшення панорами Гайової. Гараж у цоколі ліворуч, окремий заїзд праворуч підтверджено.'
 }
 function westWall({index,i,at,base,top,bottom,distance,face,solid,post,point,ground,opening,finishOpening,l,roof}){
  if(index===295&&i===1){
   // Worn plaster and exposed masonry facing the lane by the double gate.
   const strip=(a,b,d,y,k,c)=>face(at(a,d),at(b,d),base+y,base+k,c,l)
   strip(0,1,.022,bottom-base,.67,[.53,.49,.47])
   strip(0,1,.022,.67,top-base,[.742,.714,.654])
   for(let row=0;row<12;row++)for(let j=0;j<18;j++){
    const x=(j+.43*(row%2))/18,y=.64+row*.148
    if(.6*cos(18*x+y*4)+.25*sin(34*x-y)<y-.91)continue
    strip(x,Math.min(x+.053,1),.036,y,y+.135,shade([.617,.551,.48],.97+.15*sin(j*5+row)))
   }
   solid(at(-.032,.13),at(1.032,.13),.131,top-.15,top,[.314,.23,.19])
   post(at(.964,.111),.056,ground(at(.964,.111)),top,[.332,.28,.266])
   return true
  }
  // 39133–35, final frame. Older tiled building beside the long drive.
  if(index===295&&i===2){
   const wood=[.26,.207,.175],lime=[.797,.79,.741],trim=[.51,.433,.351]
   const panel=(t,r,d,y,k,c)=>face(at(t-r/distance,d),at(t+r/distance,d),y,k,c,l)
   panel(.5,distance/2,.044,base+.42,top-.14,lime)
   panel(.5,distance/2,.091,top-.16,top+.04,wood)
   for(const t of [.018,.982])post(at(t,.125),.046,ground(at(t,.125)),top,trim)
   // Small dark timber-framed openings either side of the entrance.
   for(const t of [.29,.834]){
    const r=t<.5?.51:.42,y=base+1.27
    opening('window',t,r,y,y+1.13)
    panel(t,r+.08,.09,y-.08,y+1.21,wood)
    panel(t,r,.11,y,y+1.13,[.163,.165,.158])
    panel(t,.025,.13,y,y+1.13,trim)
    panel(t,r,.14,y+.75,y+.8,trim)
    panel(t,r+.12,.16,y-.11,y-.04,trim)
    finishOpening()
   }
   // The fence hides the lower treads. Estimate four rises from the yard.
   const t=.625,depth=.31,landing=.94,half=j=>(.81+j*depth)/distance
   const toe=landing+3*depth
   const grade=(d,r)=>Math.max(ground(at(t-r,d)),ground(at(t+r,d)))
   const foot=grade(toe,half(3)),y=Math.min(top-2.49,Math.max(foot+.68,grade(.15,half(0))+.42))
   const rise=(y-foot)/4
   opening('door',t,.56,y,y+2.22)
   panel(t,.64,.092,y,y+2.31,wood)
   for(let j=0;j<8;j++)panel(t+(j-3.5)*.14/distance,.067,.115,y,y+2.2,shade(wood,.62+.05*(j%3)))
   panel(t-.38/distance,.063,.14,y+.96,y+1.03,trim)
   const concrete=[.62,.593,.55]
   // 39142. Each tread wraps the front and both sides of the landing.
   for(let j=0;j<4;j++){
    const front=landing+j*depth,back=.02,d=(front+back)/2,r=half(j)
    const low=j===3?bottom:y-(j+1)*rise
    solid(at(t-r,d),at(t+r,d),(front-back)/2,low,y-j*rise,concrete)
   }
   finishOpening()
   return true
  }
  // Part 2, 00:18.55–00:19.10. The rear range has a wide dormer
  // over the left bay and a dark vehicle opening to its right.
  if(index===551&&(i===5||i===7)){
   const end=i===5?1:0,start=end?0:7.12/distance
   for(const t of [start,(start+end)/2,end])
    point(at(t,0),top+.05+(t===start||t===end?0:5.72*.62),[.82,.801,.749],l)
   return true
  }
  if(index===551&&i===4){
   const panel=(x,w,d,y,k,c)=>face(at((x-w)/distance,d),at((x+w)/distance,d),y,k,c,l)
   const frameColor=[.79,.784,.75],dark=[.18,.164,.16],glass=[.19,.233,.265]
   const floor=ground(at(.54,.1))
   panel(distance/2,distance/2,.045,floor-.16,top,[.56,.515,.47])
   opening('gate',.54,1.94,floor,floor+2.79)
   panel(.54*distance,2.06,.07,floor-.05,floor+2.91,dark)
   panel(.54*distance,1.94,.09,floor-.05,floor+2.79,[.125,.115,.127])
   panel(.54*distance,.035,.115,floor,floor+2.79,[.345,.32,.29])
   finishOpening()
   const x=1.63,r=1.54,y=top+2.52
   panel(x,r,-.56,top+.52,y,frameColor)
   for(let j=-1;j<=1;j++){
    const u=x+j*.89
    opening('window',u/distance,.397,top+.9,y-.18)
    panel(u,.397,-.52,top+.9,y-.18,glass)
    finishOpening()
   }
   const atX=(u,d)=>at(u/distance,d)
   for(const side of [-1,1]){
    const u=x+side*r
    for(const [d,h] of [[-.56,top+.52],[-.56,y],[-2.85,y+.29]])
     point(atX(u,d),h,frameColor,.78)
   }
   for(const [s,d] of [[-1,-.32],[1,-.32],[1,-2.94],[-1,-.32],[1,-2.94],[-1,-2.94]])
    point(atX(x+s*1.74,d),y+.06+(-d-.32)*.114,roof,.86)
   return true
  }
  const garage=index===422&&i===3||index===891&&i===3
  const front=index===551&&i===0
  if(index===386&&(i===1||i===3)){
   const t=knee/distance
   for(const [u,r] of [[0,0],[1,0],[1-t,1],[0,0],[1-t,1],[t,1]])
    point(at(u,0),top+.05+r*kneeHeight,[.927,.906,.86],l)
   return false
  }
  const dormer=index===386&&i===0||index===464&&i===2
  if(!garage&&!front&&!dormer)return false
  const pale=[.91,.91,.884],slate=[.245,.24,.25],glass=[.176,.221,.248]
  const band=(t,r,d,y,k,c)=>face(at(t-r/distance,d),at(t+r/distance,d),y,k,c,l)
  function pane(t,y,r=.69,h=1.34,d=.14){
   opening('window',t,r,y,y+h)
   band(t,r,d,y,y+h,pale)
   band(t,r-.085,d+.02,y+.08,y+h-.08,index===422?[.65,.619,.589]:glass)
   band(t,.038,d+.04,y,y+h,pale)
   band(t,r+.058,d+.05,y-.065,y,slate)
   finishOpening()
  }
  if(garage){
   const t=index===422?.26:.5,r=1.42,sill=ground(at(t,.24))+.055
   if(index===422){
    band(.5,distance/2,.055,bottom,base+.89,[.712,.536,.524])
    pane(.26,top-2.26);pane(.73,top-2.26);pane(.73,base+1.24,.65,1.15)
   }
   opening('gate',t,r,sill,sill+2.38)
   band(t,r+.11,.09,sill-.23,sill+2.49,pale)
   band(t,r,.12,sill-.23,sill+2.38,index===422?[.303,.211,.207]:[.156,.128,.136])
   if(index===422)band(t,.021,.138,sill-.22,sill+2.38,[.154,.127,.121])
   if(index!==422)for(let j=1;j<8;j++)band(t,r,.145,sill+j*.295,sill+j*.295+.022,slate)
   band(t,.20,.16,sill+.79,sill+.845,[.61,.6,.57])
   finishOpening()
   return true
  }
  if(front){
   band(.5,distance/2,.048,base+.43,top,pale)
   for(const t of [0,1,.5])point(at(t,.052),t===.5?top+3.211:top,pale,l)
   pane(.48,top+.37,.96,1.04)
   band(.48,1.44,.197,top+.19,top+.27,slate)
   for(const t of [.21,.79])pane(t,base+1.18,.81,1.47)
   // Keep the upper balcony, clear of the two ground-floor windows.
   solid(at(.35,.49),at(.61,.49),.46,top+.13,top+.23,slate)
   for(let j=0;j<=10;j++)post(at(.35+j*.026,.92),.018,top+.23,top+1.03,slate)
   solid(at(.35,.92),at(.61,.92),.024,top+1,top+1.05,slate)
   for(const t of [.35,.61])solid(at(t,.12),at(t,.92),.024,top+1,top+1.05,slate)
   return true
  }
  // 39129 and 39131. Rounded entrance on 386, shallow clipped corners on 464.
  const p=(x,z)=>at(.5+x/distance,z),stone=[.67,.64,.6],h=top-.08
  const arc=(radius,j)=>{
   if(index===386)return p(radius*sin(j*PI/16),radius*cos(j*PI/16))
   const t=Math.abs(j)
   return p(radius*Math.sign(j)*Math.min(1,t*.19),radius*(t<=4?.91:t===5?.74:(8-t)*.24))
  }
  function slab(radius,y,k,c){
   for(let j=-8;j<8;j++){
    const a=arc(radius,j),b=arc(radius,j+1)
    face(a,b,y,k,c,.83+.12*cos(j*PI/16))
    for(const u of [p(0,0),a,b])point(u,k,c,1)
    for(const u of [p(0,0),b,a])point(u,y,c,.56)
   }
  }
  const sill=base+.46
  for(let j=2;j>=0;j--)slab(1.91+j*.29,j===2?bottom:sill-(j+1)*.15,sill-j*.15,j?stone:pale)
  for(const s of [-1,1]){
   const foot=p(s*1.36,1.03)
   post(foot,index===386?.151:.126,sill,h-.18,pale)
   post(foot,.18,sill,sill+.24,stone)
   post(foot,.17,h-.36,h-.18,pale)
   pane(.5+s*.29,base+1.24,.73,1.41)
  }
  opening('door',.5,.62,sill,sill+2.22)
  band(.5,.65,.12,sill,sill+2.25,slate)
  band(.5,.55,.15,sill,sill+2.16,[.24,.169,.136])
  band(.5,.38,.16,sill+.97,sill+2,glass)
  finishOpening()
  slab(1.94,h-.19,h,pale)
  for(let j=-8;j<8;j++){
   const a=arc(1.86,j),b=arc(1.86,j+1)
   post(a,.022,h,h+.93,slate)
   for(const y of [.14,.51,.91])solid(a,b,.025,h+y,h+y+.044,index===386?[.378,.31,.28]:slate)
  }
  post(arc(1.86,8),.022,h,h+.93,slate)
  if(index===386){
   // Flush windows on the two steep panels beside the balcony.
   for(const side of [-1,1]){
    const x=side*distance*.286
    const panel=(r,y,k,offset,c)=>{
     for(const [s,z] of [[-1,y],[1,y],[1,k],[-1,y],[1,k],[-1,k]])
      point(p(x+s*r,offset-z*knee/kneeHeight),top+.05+z,c,1)
    }
    opening('window',.5+x/distance,.43,top+.98,top+1.84)
    panel(.47,.85,1.87,.035,slate)
    panel(.395,.93,1.79,.055,pale)
    panel(.332,.99,1.73,.075,[.41,.49,.54])
    finishOpening()
   }
  }
  // Gabled dormer with glazed double doors onto the balcony.
  band(.5,1.42,.29,h,h+2.22,pale)
  for(const x of [-1.42,1.42,0])point(p(x,.29),h+(x?2.22:3.22),pale,l)
  for(const s of [-1,1]){
   face(p(s*1.42,.29),p(s*1.42,index===464?-3.65:-1.42),h,h+2.22,pale,.77)
   const eave=index===464?-2.35*1.62:-1.25,peak=index===464?-3.3*1.62:-3.23
   for(const [x,z] of [[1,.48],[0,.48],[1,eave],[1,eave],[0,.48],[0,peak]])
    point(p(s*x*1.55,z),h+(x?2.16:3.28),roof,s<0?.84:1.07)
  }
  opening('door',.5,.88,h,h+2.14)
  band(.5,.88,.32,h,h+2.14,pale)
  band(.5,.8,.35,h+.09,h+2.06,glass)
  band(.5,.04,.37,h,h+2.13,pale)
  finishOpening()
  return true
 }

 // 39123–24, 38543 (31.5 s). Preserve the surveyed U and both gate posts.
 const yellowFronts=new WeakSet(),yellowGates=new WeakSet()
 // 39164, Earth scale 20 m / 237 px. The west house is about 6°
 // off the axis of the rear garages. Coordinates start at its NW corner.
 const houseWidth=11.2,ridge=7.1,turn=.10,cs=cos(turn),sn=sin(turn)
 const court=24.8,len=31.8,depth=17.35,low=3.35,rear=houseWidth*sn
 const joinX=d=>(houseWidth-sn*d)/cs
 const yardLocal=(x,d)=>[cs*x+sn*d,sn*x-cs*d]
 const yellowOrigin=[259.5,-138.4]
 const world=([x,z])=>[yellowOrigin[0]+cs*x+sn*z,yellowOrigin[1]-sn*x+cs*z]
 const frontD=rear+2*low
 const plan=[yardLocal(court,frontD),yardLocal(court,depth),yardLocal(len,depth),
  yardLocal(len,rear),[houseWidth,0],[0,0],[0,-11],[0,-2*ridge],[houseWidth,-2*ridge],
  yardLocal(joinX(frontD),frontD),yardLocal(15.3,frontD),yardLocal(16.8,frontD)]
 // Split the straight wall at the entry without a second return.
 function yellowRoof(outline,top,v,near,roof,walls){
  const {quad,tri,bar,box}=frame(outline[7],outline[8],top+.05,v)
  const end=(court+len)/2,rise=3.8,h=2.22
  const p=(x,d,y=0)=>[x,y,2*ridge-d]
  const tile=(a,b,c,d,f)=>quad(a,b,c,d,shade(roof,f),v,2)
  function rim(a,b){
   const down=([x,y,z])=>[x,y-.14,z]
   quad(a,b,down(b),down(a),shade(roof,.64))
  }
  const clip=2.36,shoulder=rise*(1-clip/ridge)
  const A=p(clip,ridge,rise),B=p(houseWidth,ridge,rise)
  const left=p(0,ridge-clip,shoulder),right=p(0,ridge+clip,shoulder)
  for(const d of [0,2*ridge]){
   const a=p(0,d),b=p(houseWidth,d),k=d?right:left
   tile(a,b,B,k,d?1.05:.79)
   tri(k,B,A,shade(roof,d?1.05:.79),v,2)
   rim(a,b);rim(a,k)
   for(let j=1;j<23;j++){
    const z=d+(ridge-d)*j/23,y=rise*j/23+.015
    const x=Math.max(0,clip-Math.abs(z-ridge)+.04)
    quad(p(x,z,y),p(houseWidth,z,y),p(houseWidth,z+.032,y),p(x,z+.032,y),shade(roof,d?.9:.69),near,2)
   }
  }
  quad(p(0,0),left,right,p(0,2*ridge),shade(walls,.97))
  tri(left,A,right,shade(roof,.91),v,2)
  rim(left,right)
  const back=p(houseWidth,0),front=p(houseWidth,2*ridge)
  tri(back,B,front,shade(walls,.86))
  rim(back,B);rim(B,front)
  bar(A,B,.076,shade(roof,.83))
  box(6.25,ridge,.23,.23,rise-.4,rise+.61,stone)
  box(6.25,ridge,.28,.28,rise+.61,rise+.7,felt)
  const q=(x,d,y=0)=>{
   const [u,z]=yardLocal(x,d)
   return p(u,-z,y)
  }
  const joint=q(end,rear+low,h),valley=q(court,frontD),corner=q(len,rear)
  const start=q(joinX(rear+low),rear+low,h)
  const a0=q(joinX(rear),rear),a1=q(joinX(frontD),frontD)
  tri(a0,start,a1,shade(walls,.83))
  tile(a0,corner,joint,start,.76)
  tile(start,joint,valley,a1,1.02)
  // Short cross gable above the yard entrance (street view 00:32).
  const doorX=(joinX(frontD)+15.3)/2
  const tip=q(doorX,frontD+1.15,1.18),root=q(doorX,frontD-1.84,1.18)
  for(const side of [-1,1]){
   const x=doorX+side*1.93
   tile(q(x,frontD+1.15),tip,root,q(x,frontD-.08),side<0?.86:1.06)
   rim(q(x,frontD+1.15),tip)
  }
  tri(q(doorX-1.93,frontD+1.15),tip,q(doorX+1.93,frontD+1.15),shade(roof,.83))
  const apex=q(end,depth,h),a=q(court,depth),b=q(len,depth)
  tile(joint,apex,a,valley,.84)
  tile(joint,apex,b,corner,1.08)
  tri(a,apex,b,[.943,.911,.781])
  for(const [l,r] of [[a,apex],[apex,b],[a,valley],[corner,b],[valley,a1],[a0,corner]])rim(l,r)
  for(const [l,r] of [[start,joint],[joint,apex],[joint,corner]])bar(l,r,.067,shade(roof,.84))
 }
 function yellowData(data){
  if(data.forms[402]?.[0]===12){
   const pts=data.forms[402][1]
   plan.forEach((pt,i)=>{pts[i]=[...world(pt),0]})
  }
  data.roofRGB[402]=[177,62,78]
  data.observations[402]+=' • Панорама Гайової. Жовті крила довкола брукованого двору, світлий торець праворуч. Розміри парника орієнтовні.'
 }
 function yellowAlign(streets,courts){
  const gate=streets?.gates.find(([p])=>p[0]===268.427&&p[1]===-163.77)
  if(!gate)return
  const [a,b]=gate
  yellowGates.add(a)
  for(const f of streets.fronts){
   if(f[0][0]===a[0]&&f[0][1]===a[1])f[1]=[254.587,-160.277]
   else if(f[0][0]===b[0]&&f[0][1]===b[1])f[1]=[290.764,-167.278]
   else continue
   // Gate and fence may share coordinates, but require distinct mesh keys.
   f[0]=f[0].slice()
   yellowFronts.add(f[0])
  }
  const pad=courts?.pads?.[courts.footways?.[402]]
  if(!pad)return
  // Paving flares inside the gate, following the two recesses of the house.
  const pts=[]
  function strip(a,b,c,d,n,m){
   const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
   const p=(x,y)=>mix(mix(a,b,x/n),mix(c,d,x/n),y/m)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    pts.push(p(i,j),p(i+1,j),p(i,j+1),p(i,j+1),p(i+1,j),p(i+1,j+1))
  }
  const l=world(plan[8]),r=world(plan[1])
  strip([268.63,-163.81],[271.8,-164.42],[269,-158.7],[275.7,-159.1],5,5)
  strip([269,-158.7],[275.7,-159.1],l,r,8,4)
  strip(l,r,world(plan[9]),world(plan[0]),10,7)
  pad[0]=2;pad[2]=pts
 }
 function yellowFence(a,b,v,level){
  const gate=yellowGates.has(a)
  if(!gate&&!yellowFronts.has(a))return false
  const {box,bar,quad,len,pos}=frame(a,b,0,v)
  const h=x=>level(pos(x,0)),cap=[.79,.76,.7],brick=[.56,.31,.227]
  if(!gate&&a[0]===268.427){
   // Conical thuja row and taller fir, behind the masonry footing.
   function evergreen(x,z,H,R){
    const g=level(pos(x,z))
    box(x,z,.091,.091,g-.23,g+.26*H,[.29,.217,.191])
    for(let j=0;j<6;j++){
     const ring=(i,k)=>{
      const t=i*PI/6+(j+k)*.095,q=(j+k)/6,r=R*Math.pow(1-q,.52)*(.89+.115*cos(17*(i%12)+19*(j+k)))
      return [x+r*cos(t),g+H*(.054+.946*q),z+r*sin(t)]
     }
     for(let i=0;i<12;i++)quad(ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1),
      shade([.097,.193,.13],.74+j*.082+.16*sin(1.7*i+j)))
    }
   }
   for(let i=0;i<7;i++)evergreen(1.3+i*1.22,-2.65+.33*sin(i),3.21+.42*sin(i*3.83),.877)
   evergreen(-6.16,-4.78,6.9,1.77)
  }
  const n=gate?2:Math.round(len/2.64)
  for(let i=0;i<=n;i++){
   const x=len*i/n,y=h(x)
   if(!gate){
    box(x,0,.158,.158,y-.25,y+1.58,brick)
    // Part 2, 00:25–33. Pale caps and courses on the burgundy frontage.
    for(let j=1;j<16;j++)box(x,0,.16,.16,y+.098*j,y+.098*j+.01,[.713,.535,.404])
    box(x,0,.196,.196,y+1.58,y+1.67,cap)
    box(x,0,.128,.128,y+1.67,y+1.724,[.822,.717,.466])
   }
   if(!i)continue
   const l=len*(i-1)/n,L=h(l)
   const pt=(t,k)=>[l+(x-l)*t,L+(y-L)*t+k,0]
   if(!gate){
    quad(pt(0,-.33),pt(1,-.33),pt(1,.33),pt(0,.33),[.637,.366,.295])
    for(const y of [.075,.174,.273])bar(pt(0,y),pt(1,y),.009,[.76,.617,.48])
    bar(pt(0,.33),pt(1,.33),.055,cap)
    for(let j=0;j<16;j++){
     const k=1.62-.046*sin(PI*j/16)
     quad(pt(j/16,.33),pt((j+.84)/16,.33),pt((j+.84)/16,k),pt(j/16,k),[.456+.032*(j%2),.167,.234])
    }
   }else{
    box(x-.025,0,.024,.036,y+.065,y+1.59,iron)
    for(const k of [.12,.51,1.33])bar(pt(0,k),pt(1,k),.026,iron)
    for(let j=0;j<12;j++){
     const t=j/12,r=(j+1)/12,crest=s=>1.55+.2*sin(PI*(i-1+s)/2)
     bar(pt(t,crest(t)),pt(r,crest(r)),.027,iron)
     quad(pt(t,.12),pt(t+.017,.12),pt(t+.017,crest(t)),pt(t,crest(t)),iron)
    }
    for(const s of [.25,.75]){
     const curl=t=>pt(s+.19*cos(t),.93+.34*sin(t))
     for(let j=0;j<12;j++)bar(curl(j*PI/6),curl((j+1)*PI/6),.016,iron)
    }
   }
  }
  if(gate){
   // Small arched garden tunnel to the right of the paved court.
   const tunnel=frame([283.45,-158.12],[283.18,-164.58],0,v)
   const y=level(tunnel.pos(tunnel.len/2,0)),p=(t,j)=>[t,y+.13+1.43*sin(j*PI/8),1.23*cos(j*PI/8)]
   for(let j=0;j<8;j++){
    tunnel.quad(p(0,j),p(tunnel.len,j),p(tunnel.len,j+1),p(0,j+1),shade([.76,.802,.777],.73+.27*sin((j+.5)*PI/8)))
    for(const t of [0,tunnel.len])tunnel.tri([t,y+.13,0],p(t,j),p(t,j+1),[.56,.61,.593])
    for(let k=0;k<=6;k++)tunnel.bar(p(k*tunnel.len/6,j),p(k*tunnel.len/6,j+1),.023,stone)
   }
   for(const d of [-1.23,1.23])tunnel.box(tunnel.len/2,d,tunnel.len/2,.035,y-.6,y+.14,stone)
  }
  return true
 }
 function yellowWall({index,i,at,face,base,top,solid,ground,detail,l,bottom,distance,post,point,link,roof,walls,opening,finishOpening}){
  if(index!==402)return
  if(i>=4&&i<=6){
   if(i===5){
    const pane=(x,y,w,h)=>{
     const t=x/distance
     opening('window',t,w,y,y+h)
     for(const [r,d,c] of [[w+.07,.03,white],[w,.06,[.21,.255,.25]],[.028,.08,white]])
      face(at(t-r/distance,d),at(t+r/distance,d),y,y+h,c,l)
     finishOpening()
    }
    pane(5.05,base+1.05,.65,1.48)
    pane(9.36,base+1.05,.65,1.48)
    pane(ridge,top+.72,.34,.85)
   }
   return true
  }
  if(i===7){
   // 39138. Enclosed porch projecting from the left wing. Keep the
   // courtyard entrance on wall 9 in its original position.
   const p=(x,d)=>at(.5+x/distance,d),r=1.83,d=2.74
   const panel=(x,w,z,y,h,c)=>face(p(x-w,z),p(x+w,z),y,h,c,l)
   const cream=[.98,.899,.684],trim=[.52,.366,.256],glass=[.21,.255,.25]
   for(const side of [-1,1]){
    const a=p(side*r,0),b=p(side*r,d)
    face(a,b,bottom,base+.46,stone,.81)
    face(a,b,base+.46,top,walls,side<0?.83:.93)
    post(b,.066,base+.46,top,cream)
   }
   panel(0,r,d,bottom,base+.46,stone)
   panel(0,r,d,base+.46,top,walls)
   function windowBay(x,w,z,n){
    opening('window',.5+x/distance,w,base+1.12,base+2.57)
    panel(x,w+.09,z+.02,base+1.04,base+2.66,cream)
    panel(x,w,z+.04,base+1.12,base+2.57,trim)
    const span=2*w/n
    for(let j=0;j<n;j++)panel(x-w+(j+.5)*span,span/2-.042,z+.06,base+1.18,base+2.51,glass)
    panel(x,w+.13,z+.1,base+1.01,base+1.09,cream)
    finishOpening()
   }
   windowBay(0,1.04,d,3)
   for(const x of [-3.26,3.26])windowBay(x,.72,.04,2)
   for(const x of [-r,r,0])point(p(x,d),top+(x?0:1.18),walls,l)
   // Extend both pitches back until they meet the existing roof.
   for(const side of [-1,1]){
    for(const [x,z] of [[1,2.98],[0,2.98],[1,-.44],[1,-.44],[0,2.98],[0,-2.85]])
     point(p(side*x*2.04,z),top+(x?-.1:1.3),roof,side<0?.88:1.07)
    link([...p(0,2.98),top+1.28],[...p(side*2.04,2.98),top-.12],.058,trim)
   }
   return true
  }
  if(i===9){
   const timber=[.64,.355,.19]
   for(const side of [0,1]){
    const t=side?.91:.09
    face(at(t,0),at(t,1.05),bottom,top,timber,side?.82:.92)
   }
   face(at(.09,1.05),at(.91,1.05),bottom,top,timber,l)
   opening('door',.5,.58,base+.12,base+2.39)
   face(at(.37,1.08),at(.63,1.08),base+.12,base+2.39,[.32,.18,.115],l)
   face(at(.41,1.10),at(.59,1.10),base+1.24,base+2.24,[.35,.42,.45],l)
   solid(at(.32,1.32),at(.68,1.32),.24,bottom,base+.12,stone)
   finishOpening()
   return true
  }
  if(i===10)return true
  if(i===1)face(at(0,.025),at(1,.025),base+.43,top-.14,[.946,.852,.51],l)
  if(i!==0&&i!==11)return
  const wood=[.375,.192,.147]
  for(const t of [.255,.745]){
   detail('gate',i,()=>{
    const low=ground(at(t,.15)),p=(s,d)=>at(t+s,d)
    face(p(-.217,.062),p(.217,.062),low-.14,top-.37,wood,l)
    for(let j=1;j<10;j++){
     const s=-.217+.0434*j
     face(p(s-.002,.079),p(s+.002,.079),low,top-.37,[.214,.118,.099],l)
    }
    solid(p(-.23,.1),p(.23,.1),.09,top-.38,top-.22,iron)
   })
  }
  return true
 }

 // 39124–39126. Meadow and uphill courtyards. Coordinates from existing
 // gate endpoints and walls; tracks and finishes are photographic estimates.
 // 39182–89. Origin at the striped facade's courtyard corner, d towards the meadow.
 const stripeFrame=frame([270.5,-183.6],[281.5,-184.1],0)
 const stripPos=(x,d)=>stripeFrame.pos(x,-d)
 function stripedPlan(data){
  if(data.forms[623]?.[0]!==10)return
  const pt=(x,d,h=0)=>[...stripPos(x,d),h/.62]
  // The courtyard wing ends beside the long freestanding outbuilding.
  const nodes=[pt(-9,3.9),pt(-9,9.1),pt(0,9.1),pt(0,10.8),
   pt(11,10.8),pt(11,0),pt(0,0),pt(0,2.25),pt(-2.4,2.25),pt(-2.4,3.9),
   pt(3,0,2.04),pt(8,0,2.04),pt(5.5,2.35,3.74),
   pt(3,10.8,2.04),pt(8,10.8,2.04),pt(5.5,8.45,3.74),
   pt(-9,6.5,1.768),pt(2.6,6.5,1.768),
   pt(1.2,2.25,.816),pt(1.2,5.1,.816)]
  // The lower pitch over the entrance meets the rear roof at the valley 9–19.
  const faces=[6,10,12,6,12,18,6,18,7,18,12,19,19,12,17,12,15,17,
   17,15,2,2,15,13,2,13,3,10,11,12,13,15,14,5,4,14,5,14,15,5,15,12,5,12,11,
   0,9,19,0,19,17,0,17,16,16,17,2,16,2,1,8,18,19,8,19,9]
  data.forms[623]=data.wings[623]=[10,nodes,faces.reverse()]
  data.houses[623][0]=[[11,0],[11,10.8],[-9,10.8],[-9,0]].map(p=>stripPos(...p))
  data.localFloors[623]=1
 }
 // Road width 4.6 m. Keep an estimated 85 cm verge outside the asphalt.
 const haiovaSlope=23.9/123.5
 const fencePoint=x=>[x,-160.4-(x-216.8)*haiovaSlope-3.15*hypot(1,haiovaSlope)]
 function stripedFront(){
  const at=fencePoint,a=at(254.684),b=at(281.826)
  const left=at(262),post=at(265.574),right=at(266.741)
  const center=(p,q)=>at((p[0]+q[0])/2)
  return {a,b,left,post,right,mid:center(left,right),walk:center(post,right),drive:center(left,post)}
 }
 function stripedAccess(courts){
  if(![6,7].includes(courts?.doors?.[623]))return
  courts.doors[623]=7
  courts.offsets[623]=.5
  if(courts.mapped)courts.mapped[623]=[[9,.48]]
  const pad=courts.pads?.[courts.footways?.[623]]
  if(!pad)return
  const p=(x,d,w)=>[...stripPos(x,d),w]
  pad[0]=2
  const {walk,post,right}=stripedFront()
  pad[2]=yardStrip([[...walk,1.12],[265.4,-179.6,1.12],[267,-181.72,1.12],
   p(-1.2,-2,1.12),p(-1.2,1.14,1.12)],[post,right])
  pad[2].push(...yardStrip([[267,-181.72,1.12],p(-5.568,-.85,1.12),p(-5.568,2.8,1.12)]))
 }
 function stripedWall({i,at,base,top,bottom,distance,face,solid,link,point,ground,opening,finishOpening,l}){
  const plaster=[.895,.877,.84],dark=[.246,.217,.199],glass=[.253,.277,.286]
  const p=(x,d)=>at(x/distance,d)
  const band=(x,w,d,y,k,c)=>face(p(x-w,d),p(x+w,d),y,k,c,l)
  const panel=(d,y,k,c)=>band(distance/2,distance/2,d,y,k,c)
  function sash(t,w,y,height,split=true){
   const x=t*distance
   opening('window',t,w,y,y+height)
   band(x,w+.085,.105,y-.07,y+height+.07,white)
   band(x,w,.128,y,y+height,glass)
   if(split)band(x+w*.26,.15*w/2,.144,y,y+height,white)
   solid(p(x-w-.14,.14),p(x+w+.14,.14),.094,y-.13,y-.05,plaster)
   finishOpening()
  }
  function entry(t,canopy){
   const x=t*distance,y=base+(canopy?.54:.72),z=y+2.14
   opening('door',t,.56,y,z)
   band(x,.65,.094,y,z+.09,plaster)
   band(x,.56,.117,y,z,canopy?[.305,.209,.165]:[.24,.27,.225])
   band(x,canopy?.34:.155,.136,y+.95,canopy?z-.2:z-.46,canopy?glass:iron)
   band(x+.41,.055,.155,y+.94,y+1.02,white)
   const rise=y-ground(p(x,1.75)),n=Math.max(2,Math.min(9,Math.round(rise/.18)))
   solid(p(x-.92,.43),p(x+.92,.43),.43,bottom,y,stone)
   for(let j=1;j<n;j++){
    const d=.86+(j-.5)*.29,k=y-rise*j/n
    solid(p(x-.92,d),p(x+.92,d),.145,bottom,k,canopy?[.48,.449,.42]:[.31,.292,.28])
    band(x,.92,d+.15,k-.045,k,canopy?[.67,.637,.595]:[.43,.41,.39])
   }
   if(canopy){
    for(const [s,d] of [[-1,0],[1,0],[1,1.12],[-1,0],[1,1.12],[-1,1.12]])
     point(p(x+1.19*s,d),z+.51-.24*d,dark,l)
    band(x,1.19,1.12,z+.14,z+.245,dark)
    for(const s of [-1,1])link([...p(x+s*.95,.08),z-.14],[...p(x+s*.95,.98),z+.24],.037,iron)
   }else for(const s of [-1,1]){
    // Raised cheeks and the paired lights visible at 00:36.
    solid(p(x+s*.94,.05),p(x+s*.94,.98),.105,bottom,y+.29,dark)
    solid(p(x+s*.94,.05),p(x+s*.94,1),.13,y+.29,y+.34,stone)
    band(x+s*.76,.105,.145,z-.28,z+.03,iron)
    band(x+s*.76,.069,.157,z-.22,z-.04,plaster)
   }
   finishOpening()
  }
  panel(.064,bottom,base+.47,stone)
  panel(.067,base+.47,top+.051,plaster)
  // 00:41. Carry the five light lines round the corner, closing the mitre.
  if(i===4||i===5){
   function wrap(d,y,k,c){
    face(p(i===5?-d:0,d),p(i===4?distance+d:distance,d),y,k,c,l)
   }
   wrap(.075,base+1.19,base+3.13,[.603,.368,.303])
   for(let j=0;j<5;j++){
    const y=base+1.19+j*.485
    wrap(.083,y-.02,y+.02,[.932,.838,.75])
   }
   if(i===4){
    wrap(.077,base+.47,base+1.15,[.744,.696,.642])
    sash(.3,.61,base+1.32,1.63,false)
   }
  }
  if(i===5||i===3){
   const a=(distance-5)/2
   for(const [x,h] of [[0,0],[a,2.04],[distance-a,2.04],[0,0],[distance-a,2.04],[distance,0]])
    point(p(x,.067),top+.05+h,plaster,l)
   sash(.5,.37,top+.68,1.07,false)
   for(const side of [0,1]){
    const e=side?distance:0,x=side?distance-a:a
    link([...p(e,.23),top+.05],[...p(x,.23),top+2.09],.087,dark)
    for(const [u,d] of [[e,0],[e,.25],[x,.25],[e,0],[x,.25],[x,0]])
     point(p(u,d),top+.05+(u===e?0:2.04),dark,l)
   }
   link([...p(a,.23),top+2.09],[...p(distance-a,.23),top+2.09],.078,dark)
   if(i===5)band(distance*.687,.19,.14,top+1.38,top+1.51,iron)
   if(i===5){
    for(let j=1;j<32;j++)band(distance*j/32,.011,.081,base+.47,base+1.15,[.65,.606,.568])
    sash(.204,.41,base+1.32,1.63,false)
    sash(.62,.82,base+1.32,1.63)
   }else sash(.58,.92,base+1.24,1.44)
  }
  if(i===0){
   for(const t of [0,.5,1])point(at(t,.03),top+.05+(t===.5?1.768:0),plaster,l)
   sash(.5,.39,top+.39,.63,false)
  }
  if(i===1)sash(.48,.48,base+1.33,1.05,false)
  // The window is on the return between the striped gable and the entry.
  if(i===6)sash(.48,.72,base+1.21,1.54)
  if(i===7){
   const join=-1.2,end=distance
   const h=x=>top+.05+(end-x)*.816/(end-join)
   for(const [j,x] of [join,end,join].entries())point(p(x,.067),j===2?top+.05:h(x),plaster,l)
   link([...p(join,.18),h(join)],[...p(end,.18),h(end)],.08,dark)
   for(const [x,d] of [[join,0],[end,0],[end,.22],[join,0],[end,.22],[join,.22]])
    point(p(x,d),h(x),dark,l)
   entry(.5,false)
  }
  if(i===9){
   sash(.18,.72,base+1.17,1.38)
   entry(.48,true)
   sash(.78,.72,base+1.17,1.38)
  }
  return true
 }
 function middleAlign(streets,courts){
  if(!streets?.gates?.some(([p])=>p[0]===299.972))return
  // Pedestrian access to the gable end. The road wall has windows only.
  const wicket=[fencePoint(283.76),fencePoint(284.96)]
  streets.gates.push(wicket)
  filmRuns.set(wicket[0],{kind:'gold',entry:true})
  streets.fronts.push([fencePoint(281.826),wicket[0]],
   [wicket[1],...[286.6,292.6,295.4,298.2].map(fencePoint),[298.318,-182.796]],
   [[358.629,-182.045],[362,-182.86],[365.184,-183.631]],
   [[363.272,-156.781],[364.1,-169],[365.184,-183.631]],
   [[315.606,-132.049],[314.9,-144.1],[316.32,-155.96]])
  if(!courts?.pads)return
  const strip=(kind,...rows)=>courts.pads.push([kind,0,yardStrip(rows)])
  if(courts.doors?.[639]===2){
   courts.doors[639]=3
   courts.offsets[639]=entry640/crossDepth
  }
  strip(2,[...fencePoint(284.36),1.12],[284.41,-182.48,1.12],[285.06,-182.96,1.12],[286.84,-182.94,1.12])
  // The black gate serves the lower plot beside the brick house.
  strip(3,[301.76,-183.47,2.65],[301.33,-185.6,2.58],[301.26,-190,2.53],[301.61,-198,2.48],[300.28,-202,2.18])
  strip(3,[300.28,-202,1.04],[297,-201.27,1.04],[293.94,-203.35,1.04])
  // Paved passage between the two outbuildings to the transverse facade.
  strip(2,[336.56,-181.35,3.08],[336.62,-170.5,3.24],[336.81,-166.12,3.64],[337.2,-160.05,4.45])
  // Keep two wheel tracks through the orchard beyond the blue-grey gable.
  for(const x of [316.7,318.32])
   strip(2,[x,-153.42,.47],[x+1,-136,.47],[x+2.38,-120.8,.47])
 }
 // 00:41. The rear eave lines up with the back of the white wing.
 const barnDoor=.135
 function barnPlan(data){
  const model=data.forms[734],house=data.houses?.[734]
  if(!house||model?.[0]!==4||model[1][0][1]!==-190.1)return
  const move=([x,z,...rest])=>[x-.21,z-2.1,...rest]
  model[1]=model[1].map(move)
  house[0]=[2,1,0,3].map(i=>model[1][i].slice(0,2))
 }
 // Haiova 640. Local x runs left to right as seen from the road.
 const crossFrame=frame([297.7,-180.2],[286.8,-180.5],0)
 const entry640=2.45
 const crossWidth=crossFrame.len,crossDepth=15.3
 const mainRise=3.36,mainRidge=crossDepth*.49
 const crossPeak=crossWidth*.52
 // Both attic gables sit on the roof, leaving unbroken eaves beneath them.
 const streetDormer={inset:2.1,half:2.16,height:1.98}
 const yardDormer={inset:2.3,half:1.94,height:1.76}
 function sill(dormer,span){return mainRise*dormer.inset/span}
 function haiova640Plan(data){
  if(!data.forms[639]||!data.houses?.[639])return
  const pt=(x,d,h=0)=>[...crossFrame.pos(x,d),h/.62]
  // Two opposing triangular cuts meet at a single point of the main ridge.
  // The footprint and wall order remain the ones used by the editor.
  const w=crossWidth,d=crossDepth,k=crossPeak
  const dormer=(spec,z,span)=>{
   const h=sill(spec,span)
   return [pt(k-spec.half,z,h),pt(k,z,h+spec.height),pt(k+spec.half,z,h)]
  }
  const nodes=[pt(w,d),pt(0,d),pt(0,0),pt(w,0),
   pt(0,mainRidge,mainRise),pt(k,mainRidge,mainRise),pt(w,mainRidge,mainRise),
   ...dormer(streetDormer,streetDormer.inset,mainRidge),
   ...dormer(yardDormer,d-yardDormer.inset,d-mainRidge)]
  const faces=[
   2,7,4, 7,5,4, 9,3,6, 9,6,5,
   7,8,5, 8,9,5,
   4,5,10, 4,10,1, 5,6,12, 6,0,12,
   5,11,10, 5,12,11,
   2,3,9, 2,9,7, 1,10,12, 1,12,0
  ]
  data.forms[639]=data.wings[639]=[4,nodes,faces]
  data.houses[639][0]=[3,2,1,0].map(i=>nodes[i].slice(0,2))
  delete data.pitches[639]
 }
 function haiova640Wall({i,at,base,bottom,top,distance,face,point,link,solid,opening,finishOpening,l}){
  const ivory=[.93,.917,.88],wood=[.176,.143,.135],tile=[.28,.24,.23]
  const p=(x,d)=>at(x/distance,d)
  const panel=(x,r,d,y,k,c)=>face(p(x-r,d),p(x+r,d),y,k,c,l)
  const whole=(d,y,k,c)=>panel(distance/2,distance/2,d,y,k,c)
  const e=top+.05
  function sash(x,w,y,h,split=true,blinds=false){
   opening('window',x/distance,w/2,y,y+h)
   panel(x,w/2+.074,.11,y-.07,y+h+.07,wood)
   panel(x,w/2,.13,y,y+h,[.19,.217,.224])
   if(blinds)for(let j=0;j<10;j++)panel(x,w/2,.143,y+h*j/10,y+h*(j+.6)/10,[.705,.691,.654])
   if(split)panel(x,.039,.154,y,y+h,wood)
   solid(p(x-w/2-.13,.16),p(x+w/2+.13,.16),.105,y-.115,y-.052,wood)
   finishOpening()
  }
  function gable(a,x,b,h,c,depth=0,floor=e){
   const q=(u,d)=>p(u,d-depth)
   for(const [u,y] of [[a,floor],[x,floor+h],[b,floor]])point(q(u,0),y,c,l)
   for(const u of [a,b]){
    link([...q(u,.16),floor],[...q(x,.16),floor+h],.085,wood)
    for(const [t,d] of [[u,0],[x,0],[x,.18],[u,0],[x,.18],[u,.18]])
     point(q(t,d),floor+(t===x?h:0),tile,l)
   }
  }
  if(i===3){
   // Part 2, 00:35. Opening through the new skin to the old door.
   const x=entry640,r=.96,low=base+.28,high=base+2.63,back=-1.46
   const left=x-r,right=x+r,shade=[.39,.373,.34]
   for(const [a,b] of [[0,left],[right,distance]]){
    face(p(a,.065),p(b,.065),bottom,base+.45,stone,l)
    face(p(a,.069),p(b,.069),base+.45,e,ivory,l)
   }
   panel(x,r,.069,high,e,ivory)
   panel(x,r,.065,bottom,low,stone)
   whole(.093,base+2.79,base+2.84,[.42,.36,.246])
   for(const u of [left,right])face(p(u,.069),p(u,back),low,high,shade,l)
   solid(p(left,-.69),p(right,-.69),.765,low-.1,low,stone)
   for(const u of [p(left,.069),p(right,.069),p(right,back),p(left,.069),p(right,back),p(left,back)])point(u,high,shade,.68)
   panel(x,r,back,low,high,[.238,.221,.202])
   const door=x+.27
   opening('door',door/distance,.52,low,low+2.12)
   panel(door,.56,back+.025,low,low+2.17,[.096,.077,.068])
   panel(door,.49,back+.048,low,low+2.1,[.185,.139,.112])
   panel(door,.36,back+.064,low+1.08,low+1.94,[.126,.157,.16])
   finishOpening()
   solid(p(left,.29),p(right,.29),.23,bottom,base+.14,stone)
   for(const u of [5.22,9.76])sash(u,1.42,base+1.1,1.46)
  }else{
   whole(.065,bottom,base+.45,stone)
   whole(.069,base+.45,e,ivory)
  }
  if(i===1||i===3){
   const ridge=i===1?crossDepth-mainRidge:mainRidge
   gable(0,ridge,distance,mainRise,ivory)
   if(i===3)sash(ridge,.83,e+.55,1.23,false)
  }
  if(i===2){
   const {inset,half,height}=streetDormer
   const y=e+sill(streetDormer,mainRidge)
   gable(crossPeak-half,crossPeak,crossPeak+half,height,ivory,inset,y)
   panel(crossPeak,.396,.025-inset,y+.18,y+1.19,wood)
   panel(crossPeak,.333,.04-inset,y+.25,y+1.12,[.19,.217,.224])
   whole(.093,base+2.79,base+2.84,[.42,.36,.246])
   sash(1.35,.74,base+1.13,1.48,false,true)
   for(const x of [3.33,6.29])sash(x,1.48,base+1.13,1.48,true,true)
   return true
  }
  if(i===0){
   const {inset,half,height}=yardDormer,x=distance-crossPeak
   gable(x-half,x,x+half,height,ivory,inset,e+sill(yardDormer,crossDepth-mainRidge))
  }
  if(i===0)for(const x of [2.5,7.96])sash(x,1.3,base+1.1,1.46)
  if(i===1)for(const u of [2.2,5.1,10.6,13.4])sash(u,1.32,base+1.14,1.41)
  return true
 }
 // Part 2, 00:45–49. The old cottage sits behind the roadside garage.
 const garageRise=.44
 const cottage=frame([315.89,-187.6],[309.59,-187.36],0)
 function cottagePlans(data){
  for(const id of [961,741]){
   if(!data.forms?.[id]||!data.houses?.[id])continue
   const house=id===961,f=house?cottage:frame([307.5,-186.2],[303.2,-186],0)
   const w=f.len,d=house?10.35:7.9
   const pt=(x,z,h=0)=>[...f.pos(x,z),h/.62]
   const nodes=[pt(0,0),pt(w,0),pt(w,d),pt(0,d)]
   const tris=house?[0,5,4,0,4,6,0,6,3,7,1,4,1,2,6,1,6,4,5,7,4]:[0,1,2,0,2,3]
   if(house){
    // Short clipped ridge at the road end, full gable towards the garden.
    nodes.push(pt(w/2,.85,2.44),pt(.41*w,0,2.0008),pt(w/2,d,2.44),pt(.59*w,0,2.0008))
   }else nodes[0][2]=nodes[3][2]=garageRise/.62
   data.forms[id]=data.wings[id]=[4,nodes,tris]
   data.houses[id][0]=[1,0,3,2].map(k=>nodes[k].slice(0,2))
   delete data.pitches[id]
   data.roofRGB[id]=house?[143,83,57]:[87,82,78]
  }
 }
 function cottageWall({index,i,at,base,top,bottom,distance,face,solid,post,link,point,opening,finishOpening,l}){
  const e=top+.05,w=distance,wood=[.29,.19,.14],plaster=[.856,.82,.755],glass=[.16,.18,.18]
  const band=(x,r,h,k,c,d=.11)=>face(at((x-r)/w,d),at((x+r)/w,d),h,k,c,l)
  const line=(a,h,b,k,r,c)=>link([...a,h],[...b,k],r,c)
  band(w/2,w/2,bottom,base+.28,stone,.079)
  if(index===741){
   const clay=[.69,.371,.235],joint=[.756,.54,.39]
   const h=[garageRise,0,0,garageRise]
   const a=h[i],b=h[(i+1)%4]
   band(w/2,w/2,base+.28,e,clay,.075)
   if(i===3)band(w/2,w/2,e,e+garageRise,clay,.075)
   if(i%2===0)for(const [u,y] of [[0,0],[1,0],[a?0:1,garageRise]])point(at(u,.075),e+y,clay,l)
   for(let j=0; j<18; j++){
    const y=base+.37+j*.153
    if(y+.012<e+Math.min(a,b))band(w/2,w/2,y,y+.012,joint,.081)
   }
   line(at(0,.105),e+a,at(1,.105),e+b,.085,felt)
   if(i===0){
    opening('gate',.5,1.45,base,base+2.27)
    band(w/2,1.52,base-.14,base+2.34,wood)
    for(const s of [-1,1])band(w/2+s*.73,.716,base-.07,base+2.25,[.32,.244,.212],.14)
    band(w/2,.09,base+1,base+1.08,iron,.17)
    finishOpening()
    // Sheet ribs follow the fall across the short span into the side gutter.
    for(let j=0;j<=60;j++){
     const d=.14-8.18*j/60
     line(at(-.025,d),e+garageRise*1.025,at(1.025,d),e-garageRise*.025,.022,felt)
    }
    solid(at(1,.15),at(1,-8.04),.095,e-.145,e-.045,stone)
    post(at(1,.15),.061,base,e-.09,stone)
   }
   return true
  }
  band(w/2,w/2,base+.28,e,plaster,.077)
  if(i%2===0){
   const rise=i?2.44:2.0008,peak=i?.5:.41
   for(const [u,y] of [[0,0],[1,0],[peak,rise]])point(at(u,.077),e+y,plaster,l)
   if(!i){
    for(const t of [peak,1-peak,1])point(at(t,.077),t===1?e:e+rise,plaster,l)
    line(at(peak,.22),e+rise,at(1-peak,.22),e+rise,.098,wood)
   }
   for(const t of [0,1])line(at(t,.22),e,at(t?1-peak:peak,.22),e+rise,.102,wood)
   band(w/2,.336,e+.78,e+1.32,wood)
   for(let j=0;j<4;j++)band(w/2,.286,e+.83+.12*j,e+.90+.12*j,glass,.132)
  }
  if(i===0){
   // Patches of exposed ochre render below the loft vent.
   for(const [x,y,r] of [[.36,2.32,.61],[.48,2.88,.49],[.29,2.91,.28],[.64,2.65,.37],[.45,1.65,.45],[.6,3.24,.24]]){
    for(let j=0;j<18;j++){
     const edge=k=>{const a=k*PI/9,s=r*(.91+.17*sin(k*41))
      point(at(x+s*cos(a)/w,.087),base+y+s*sin(a),[.637,.529,.377],l)}
     point(at(x,.087),base+y,[.637,.529,.377],l);edge(j);edge(j+1)
    }
   }
   const f=cottage.pos,m=w/2
   for(const s of [-1,1]){
    for(let j=0;j<15;j++){
     const t=j/15,x=m+s*m*(1-t),y=e+t*2.44+.025
     line(f(x,Math.max(0,.85*(t-.82)/.18)),y,f(x,10.35),y,.034,[.355,.196,.127])
    }
    const x=m+s*m
    for(const [u,d] of [[x,0],[x,10.35],[x+s*.36,10.35],[x,0],[x+s*.36,10.35],[x+s*.36,0]])
     point(f(u,d),e-(u===x?0:.28),[.51,.294,.195],l)
    line(f(x+s*.36,0),e-.28,f(x+s*.36,10.35),e-.28,.07,wood)
   }
   line(f(m,.85),e+2.46,f(m,10.35),e+2.46,.084,[.586,.325,.204])
   const stack=f(m+.45,4.55)
   post(stack,.215,e+1.84,e+3.02,[.397,.247,.182])
   post(stack,.27,e+3.02,e+3.13,wood)
  }
  function windowAt(t,r){
   const y=base+1.01
   opening('window',t,r,y,y+1.18)
   band(t*w,r+.07,y-.06,y+1.24,wood)
   band(t*w,r,y,y+1.18,glass,.13)
   band(t*w,.033,y,y+1.18,wood,.15)
   band(t*w,r,y+.84,y+.904,wood,.15)
   finishOpening()
  }
  if(i===0)windowAt(.66,.58)
  if(i===1){
   windowAt(.25,.55);windowAt(.79,.55)
   opening('door',.5,.48,base+.29,base+2.29)
   band(w/2,.49,base+.29,base+2.29,wood)
   for(let j=0;j<2;j++)solid(at(.43,.25+j*.34),at(.57,.25+j*.34),.19,bottom,base+.29-j*.145,stone)
   finishOpening()
  }
  if(i===2)windowAt(.5,.48)
  return true
 }
 function middleData(data){
  cottagePlans(data)
  haiova640Plan(data)
  barnPlan(data)
  stripedPlan(data)
  for(const [id,rgb] of [[734,[122,106,99]],[623,[124,111,109]],[639,[86,73,69]],
   [735,[145,123,112]],[326,[73,79,91]],[796,[142,122,116]],
   [902,[164,51,81]],[907,[107,96,91]],[529,[145,140,132]],[280,[105,98,104]]])
   data.roofRGB[id]=rgb
  data.localFloors[326]=2
  data.pitches[326]=[0,'gable',1]
  data.pitches[907]=[0,'gable',1]
  data.localFloors[796]=2
  for(const [id,description] of [[734,'Темний дерев’яний фронтон з боку лугу.'],
    [639,'Частина 2, 00:34–00:44. У торці заглиблений вхід і два вікна, вище горищне вікно. З боку дороги лише вікна з жалюзі. Два трикутні виступи на схилах даху з відступом від карнизів. Висоти й ширину показано орієнтовно.'],
    [796,'Темний цоколь, білий житловий поверх і ряд вікон під напіввальмою. Вхід і затінені прорізи відтворено приблизно.'],
    [326,'Частина 2, 00:51. Світла хата з цокольним приміщенням під житловим поверхом і графітовим дахом. Два вікна до дороги, темна брама та світлі стовпи. На кадрі 00:53 під правим вікном видно дашок. Місце входу під ним і вигляд прихованих стін відтворено приблизно.']])
   data.observations[id]=[data.observations[id],'Панорама Гайової · '+description].filter(Boolean).join(' • ')
 }
 function middleWall({index,i,at,base,top,bottom,distance,face,point,opening,finishOpening,l,solid}){
  const band=(u,v,h,k,d,c)=>face(at(u,d),at(v,d),h,k,c,l)
  const chalk=[.935,.921,.895],glass=[.18,.231,.263]
  if(index===734&&i===0){
   const beam=base+2.29
   band(0,1,base+.32,beam,.075,chalk)
   for(let j=0;j<72;j++){
    band(j/72,(j+1)/72,beam,top+.05,.078,shade([.235,.19,.17],.91+.05*(j%4)))
    band(j/72,(j+.065)/72,base+.32,beam,.081,[.74,.715,.686])
   }
   band(0,1,beam-.08,beam+.02,.105,iron)
   const panel=(t,r,h,k,d,c)=>band(t-r/distance,t+r/distance,h,k,d,c)
   opening('door',barnDoor,.51,base+.22,base+2.18)
   panel(barnDoor,.59,base+.2,base+2.23,.114,stone)
   panel(barnDoor,.51,base+.22,base+2.18,.13,[.224,.173,.143])
   panel(barnDoor,.51,base+1.35,base+1.4,.15,iron)
   solid(at(barnDoor-.045,.29),at(barnDoor+.045,.29),.29,bottom,base+.22,stone)
   finishOpening()
   opening('window',.26,.44,base+1.27,base+2.03)
   panel(.26,.51,base+1.2,base+2.1,.116,white)
   panel(.26,.44,base+1.27,base+2.03,.132,glass)
   panel(.26,.022,base+1.27,base+2.03,.15,stone)
   finishOpening()
   return true
  }
  if(index===734&&i===3){
   const peak=top+.05+distance*.31
   for(let j=0;j<32;j++){
    const a=j/32,b=(j+1)/32
    for(const [t,r] of [[a,0],[a,1],[b,1],[b,1],[b,0],[a,0]])
     point(at(t,.046),r?top+.05+(peak-top-.05)*(1-Math.abs(t*2-1)):top-.16,[.282,.222,.193],l*(.85+j%4*.05))
   }
   // Pale doors beneath the timber gable seen from the meadow.
   opening('gate',.5,1.67,base,base+2.4)
   band(.27,.73,base-.18,base+2.45,.09,[.35,.34,.323])
   for(const t of [.39,.61])band(t-.106,t+.106,base-.12,base+2.37,.115,[.704,.711,.693])
   finishOpening()
   return true
  }
  if(index===326||(index===902&&i===2)){
   const plaster=[.887,.895,.892],trim=[.958,.95,.922],slate=[.238,.244,.256]
   const panel=(x,r,lo,hi,d,c)=>band((x-r)/distance,(x+r)/distance,lo,hi,d,c)
   function sash(t,w,y,h,split=true){
    const x=t*distance,r=w/2
    opening('window',t,r,y,y+h)
    panel(x,r+.06,y-.06,y+h+.06,.097,slate)
    panel(x,r,y,y+h,.115,trim)
    panel(x,r-.074,y+.068,y+h-.075,.128,glass)
    if(split)panel(x-.084,.038,y+.05,y+h-.05,.135,trim)
    solid(at(t-(r+.125)/distance,.15),at(t+(r+.125)/distance,.15),.105,y-.125,y-.055,trim)
    finishOpening()
   }
   if(index===902){
    // Two windows beneath the gable facing the field.
    for(const t of [.36,.65])sash(t,1.23,base+1.04,1.32)
    return true
   }
   // Raised living floor above a light rendered lower storey.
   const floor=base+2.32,sill=floor+.88
   band(0,1,bottom,base+.29,.073,[.465,.474,.478])
   band(0,1,base+.29,floor,.081,[.789,.799,.8])
   band(0,1,floor,top,.071,plaster)
   band(0,1,floor-.075,floor+.025,.097,[.838,.849,.85])
   if(i===3){
    for(const t of [.247,rightWindow327])sash(t,1.64,sill,1.59)
    // 00:53. The canopy is visible, the doorway beneath it is inferred.
    const t=rightWindow327,x=t*distance
    opening('door',t,.5,base+.32,base+2.45)
    panel(x,.57,base+.3,base+2.52,.108,trim)
    panel(x,.5,base+.32,base+2.45,.124,[.238,.19,.17])
    panel(x,.34,base+1.52,base+2.29,.14,glass)
    panel(x+.39,.035,base+1.27,base+1.41,.15,trim)
    for(let j=0;j<2;j++)solid(at(t-.08,.37+.39*j),at(t+.08,.37+.39*j),.21,bottom,base+.32-.16*j,stone)
    finishOpening()
    const u=t-1.08/distance,w=t+1.08/distance
    const corners=[at(u,.08),at(w,.08),at(w,1.18),at(u,1.18)]
    const heights=[2.88,2.88,2.65,2.65]
    for(const j of [0,1,2,0,2,3,7,6,4,6,5,4,0,3,7,0,7,4,1,5,6,1,6,2])
     point(corners[j%4],base+heights[j%4]-(j>=4?.09:0),slate,l)
    face(corners[3],corners[2],base+2.55,base+2.65,iron,l)
    sash(.5,1.02,top+.43,1.18,true)
    // Dish bracket under the left verge.
    const dish=(r,t)=>at(.09+r*cos(t)/distance,.32+.23*r*cos(t))
    const steel=[.565,.558,.53],y=base+2.95
    for(let j=0;j<18;j++){
     const a=j*PI/9,b=(j+1)*PI/9
     point(at(.09,.287),y,steel,l)
     point(dish(.333,a),y+.41*sin(a),white,l)
     point(dish(.333,b),y+.41*sin(b),white,l)
    }
    solid(at(.09,.092),at(.09,.55),.028,y-.083,y-.03,steel)
   }else if(i===2){
    sash(.194,1.22,sill+.08,1.31)
    sash(.463,1.22,sill+.08,1.31)
   }else for(const t of [.29,.71])sash(t,1.35,sill,1.41)
   return true
  }
  if(index!==796)return false
  const plinth=[.484,.326,.314],trim=[.96,.95,.926]
  band(-.046/distance,1+.046/distance,bottom,base+2.55,.045,plinth)
  solid(at(0,.062),at(1,.062),.061,base+2.55,base+2.71,trim)
  function sash(t,r,y,h,pane){
   const x=r/distance
   opening('window',t,r,y,y+h)
   band(t-x,t+x,y,y+h,.091,trim)
   band(t-x+.08/distance,t+x-.08/distance,y+.08,y+h-.08,.115,pane)
   band(t-.035/distance,t+.035/distance,y+.07,y+h-.07,.126,trim)
   solid(at(t-x-.007,.143),at(t+x+.007,.143),.079,y-.07,y,trim)
   finishOpening()
  }
  // The west wall has a blank bay at the back.
  for(const t of i===0?[.226,.72]:i===3?[.342,.56,.782]:i===1?[.24,.62]:[.29,.71])
   sash(t,i===0?1.14:.89,base+3.38,1.87,[.286,.355,.378])
  if(i!==0)return true
  const t=entry797
  sash(.211,.989,base+.46,1.61,glass)
  opening('door',t,.617,base+.14,base+2.28)
  band(t-.052,t+.052,base+.14,base+2.28,.091,[.52,.487,.443])
  band(t-.047,t+.047,base+.14,base+2.217,.114,[.173,.148,.135])
  band(t-.039,t+.039,base+1.23,base+2.115,.128,glass)
  band(t+.028,t+.039,base+1.039,base+1.082,.15,chalk)
  solid(at(t-.073,.351),at(t+.073,.351),.36,bottom,base+.155,stone)
  finishOpening()
  for(const u of [.29,.43,.57,.71])sash(u,.804,top+.196,1.244,[.433,.47,.507])
  solid(at(.208,.133),at(.792,.133),.126,top+.073,top+.186,[.802,.786,.74])
  return true
 }
 const entry797=.567
 // A short hip above a windowed trapezoid at each end of the ridge.
 function clippedRoof797([a,b,c,d],top,v,roof,walls,small=false){
  const {tri,quad,box,bar,len}=frame(a,b,top,v)
  const depth=hypot(d[0]-a[0],d[1]-a[1]),mid=len/2
  const rise=small?3.02:3.68,clip=small?1.99:1.68,over=.43,run=mid*clip/rise
  const eave=-over*rise/mid
  const ridge=[[mid,rise,2.63],[mid,rise,depth-2.63]]
  for(const side of [-1,1]){
   const x=mid+side*(mid+over),u=mid+side*(mid-run)
   const A=[x,eave,-over],B=[x,eave,depth+over],C=[u,clip,depth+over],D=[u,clip,-over]
   const tile=shade(roof,side<0?1.04:.83)
   quad(A,B,C,D,tile,v,2)
   quad(D,C,ridge[1],ridge[0],tile,v,2)
   box(x,depth/2,.063,depth/2+over,eave-.122,eave+.02,felt)
   bar(D,C,.036,shade(tile,1.24))
   for(let j=1;j<13;j++){
    const h=eave+(rise-eave)*j/13,z=-over+Math.max(0,h-clip)*(2.63+over)/(rise-clip)
    const X=mid+side*mid*(1-h/rise)
    bar([X,h,z],[X,h,depth-z],.012,shade(tile,.84))
   }
  }
  for(let j=0;j<2;j++){
   const z=j?depth:0,Z=z+(j?over:-over)
   quad([-.17,-.105,z],[len+.17,-.105,z],[len-run,clip,z],[run,clip,z],walls)
   const A=[run,clip,Z],B=[len-run,clip,Z]
   tri(A,B,ridge[j],shade(roof,.91),v,2)
   for(const p of [A,B])bar(p,ridge[j],.065,shade(roof,1.09))
   box(mid,Z,mid-run,.057,clip-.122,clip+.014,felt)
   for(const side of [-1,1]){
    const x=mid+side*(mid+over),u=mid+side*(mid-run)
    quad([x,eave,Z],[u,clip,Z],[u,clip-.12,Z],[x,eave-.12,Z],felt)
   }
  }
  bar(...ridge,.073,shade(roof,1.13))
  if(small)return
  box(mid-.87,depth*.55,.258,.257,rise-.73,rise+.75,[.748,.693,.625])
  box(mid-.87,depth*.55,.318,.312,rise+.75,rise+.86,stone)
 }

 const greenEntry=.38,greenDepth=1.49
 let greenLanding
 const orchardEntry=.5,orchardDepth=1.75
 // 39156. One continuous street slope, including the covered stairs.
 function orchardGable(outline,top,v,near,roof,walls){
  const [a,,c,d]=outline
  const {u,w}=frame(c,d,0)
  const depth=(a[1]-d[1])*u-(a[0]-d[0])*w
  const skew=((a[0]-d[0])*u+(a[1]-d[1])*w)/depth
  const {len,tri,quad,box,bar}=frame(c,d,top+.05,v,skew)
  const mid=depth/2,pitch=.62,over=.36
  const left=len*orchardEntry-1.62,right=len*orchardEntry+3.29
  const edge=-orchardDepth-.14
  const pt=(x,z,h=0)=>[x,(mid-Math.abs(z-mid))*pitch+h,z]
  const rim=(x,z,X,Z)=>quad(pt(x,z),pt(X,Z),pt(X,Z,-.12),pt(x,z,-.12),felt)
  for(const x of [0,len]){
   tri(pt(x,0),pt(x,mid),pt(x,depth),walls)
   const outer=x?len+over:-over
   rim(outer,-over,outer,mid)
   rim(outer,mid,outer,depth+over)
  }
  for(const back of [false,true]){
   const tint=shade(roof,back?.82:1)
   const spans=back?[[-over,len+over,depth+over]]:[[-over,left,-over],[left,right,edge],[right,len+over,-over]]
   for(const [l,r,z] of spans){
    quad(pt(l,z),pt(r,z),pt(r,mid),pt(l,mid),tint,v,2)
    quad(pt(l,z,-.12),pt(r,z,-.12),pt(r,mid,-.12),pt(l,mid,-.12),felt)
    rim(l,z,r,z)
   }
   for(let j=1;j<=24;j++){
    const row=back?depth+.32-j*.32:.32*j-1.92
    if(back?row<=mid:row>=mid)break
    const [l,r]=row< -over?[left,right]:[-over,len+over]
    quad(pt(l,row,.014),pt(r,row,.014),pt(r,row+.027,.014),pt(l,row+.027,.014),shade(tint,.83),near,2)
   }
  }
  for(const x of [left,right])rim(x,edge,x,-over)
  bar(pt(-over,mid),pt(len+over,mid),.085,shade(roof,.84))
  const y=mid*pitch
  box(len*.44,mid,.2,.2,y-.32,y+.71,[.48,.31,.23])
  box(len*.44,mid,.25,.25,y+.71,y+.81,stone)
 }
 let orchardWalk
 function panorama(data){
  const green=data.forms[806]?.[1]
  if(green){
   const {pos,len}=frame(green[3],green[4],0)
   const toe=len*greenEntry+2.06+8*.28
   greenLanding=[pos(toe-.08,-greenDepth/2),pos(toe+.55,-greenDepth/2),pos(toe+.55,-1.63)]
  }
  const outline=data.forms[554]?.[1]
  if(outline){
   const {pos,len}=frame(outline[2],outline[3],0)
   const x=len*orchardEntry+1.4
   orchardWalk=[pos(x,-orchardDepth/2),pos(x+2.18,-orchardDepth/2),pos(x+2.18,-orchardDepth-.85),
    [166.1,-111.1],yardPoint(4.55,9.48)]
  }
  data.roofRGB[925]=[181,112,89]
  westData(data)
  yellowData(data)
  middleData(data)
  eastData(data)
  data.localFloors[570]=1 // Render the side garage opening even on a small footprint.
  // Street range and narrower rear wing. Join the ridges at the two valleys.
  if(data.forms[307]){
   const p=(x,z,h=0)=>[397.7+.963*x+.282*z,-184.4-.269*x+.96*z,h]
   const nodes=[p(0,0),p(8.93,0),p(8.93,6),p(6,6),p(6,10.62),p(0,10.62),
    p(0,3,3),p(8.93,3,3),p(3,3,3),p(3,10.62,3),p(0,6)]
   // Split both sides of the ridge at node 8 so the trim pass sees no exposed seam.
   const faces=[0,1,7,0,7,8,0,8,6,7,2,3,7,3,8,6,8,10,10,8,9,10,9,5,8,3,4,8,4,9,
    0,6,10,1,2,7,4,5,9]
   data.forms[307]=data.wings[307]=[6,nodes,faces]
   delete data.pitches[307]
  }
 }
 // Courtyard doors, in footprint order. Side door positions estimated from the drive.
 const courtDoors={400:[3,.38],941:[0,.19],766:[0,.37],482:[2,.37],510:[2,.32],266:[3,.52],969:[3,.54],570:[0,.5],968:[2,.34],307:[3,.38],654:[1,.85],280:[2,.18],957:[2,.5]}
 function courtWall({index,at,base,top,bottom,distance,face,solid,point,opening,finishOpening,l}){
  const rear=index===957,t=courtDoors[index][1],wood=[.304,.206,.169],glass=[.213,.242,.255]
  const p=(x,d)=>at(t+x/distance,d)
  const panel=(u,r,d,y,h,c)=>face(at(u-r/distance,d),at(u+r/distance,d),base+y,base+h,c,l)
  face(at(0,.033),at(1,.033),bottom,base+.4,[.596,.57,.547],l)
  for(const u of rear?[.16,.31,.71,.86]:index===280?[.57,.695]:[.28,.85]){
   const r=rear?.53:.62
   opening('window',u,r,base+.96,base+2.32)
   panel(u,r,.06,.96,2.32,wood)
   panel(u,r-.071,.074,1.03,2.25,glass)
   panel(u,.026,.087,1,2.29,white)
   solid(at(u-(r+.06)/distance,.103),at(u+(r+.06)/distance,.103),.078,base+.905,base+.96,white)
   finishOpening()
  }
  const sill=rear?.45:.16
  opening('door',t,.558,base+sill,base+2.28)
  panel(t,.558,.072,sill,2.28,iron)
  panel(t,.493,.081,sill+.01,2.225,wood)
  panel(t,.358,.092,1.29,2.07,glass)
  panel(t+.38/distance,.063,.114,1.11,1.15,[.874,.724,.42])
  finishOpening()
  if(!rear){
   solid(p(-.66,.21),p(.66,.21),.22,bottom,base+.165,stone)
   return true
  }
  // Part 2, 00:59. Enclosed porch facing the shared yard.
  for(let j=0;j<3;j++){
   const depth=j?1.53+(j-1)*.3:.69,r=1.38-j*.07
   solid(p(-r,depth),p(r,depth),j?.15:.69,bottom,base+.45-j*.15,stone)
  }
  for(const sign of [-1,1]){
   const x=sign*2.72
   solid(p(x-1.17,1.62),p(x+1.17,1.62),.51,bottom,base+.117,white)
   solid(p(x-1.1,1.62),p(x+1.1,1.62),.435,base+.117,base+.133,felt)
   for(let j=-1;j<=1;j++){
    const u=x+j*.72,h=j?.49:.66
    const leaf=(k,r,y)=>[p(u+r*cos(k*PI/4),1.62+r*sin(k*PI/4)),base+y]
    for(let k=0;k<8;k++){
     const a=leaf(k,.36,.34),b=leaf(k+1,.36,.34),c=leaf(k,.21,h),d=leaf(k+1,.21,h)
     for(const [v,y] of [leaf(k,0,.1),a,b,a,b,c,c,b,d,c,d,leaf(k,0,h+.062)])
      point(v,y,[.247,.41,.138],.92+.16*cos(k+j))
    }
   }
  }
  const eave=Math.min(top-.12,base+2.55),peak=eave+.79
  const floor=base+.45,rail=base+1.19,trim=[.824,.813,.78]
  function glazing(line,width,door=false){
   const low=door?floor:rail
   const band=(y,h,r,c)=>solid(line(0),line(width),r,y,h,c)
   if(!door){
    band(floor,rail,.058,white)
    band(rail-.06,rail,.083,trim)
   }
   band(low,eave,.026,[.36,.425,.468])
   band(low,rail+.055,.047,door?trim:white)
   band(eave-.095,eave,.052,white)
   band(eave-.34,eave-.303,.041,white)
   const divisions=door?1:2
   for(let j=0;j<=divisions;j++){
    const x=width*j/divisions
    solid(line(x-.03),line(x+.03),.051,low,eave,white)
   }
  }
  const front=x=>p(x,1.29)
  glazing(u=>front(u-.46),.92,true)
  solid(front(-.42),front(.42),.06,floor+.074,rail-.073,white)
  solid(p(.303,1.37),p(.396,1.37),.018,rail+.144,rail+.183,iron)
  for(const side of [-1,1]){
   glazing(u=>front(side*(.46+u)),.84)
   glazing(u=>p(side*1.3,u),1.29)
   const a=p(0,0),b=p(side*1.53,0),c=p(side*1.53,1.64),d=p(0,1.64)
   for(const v of [a,b,c,a,c,d])point(v,v===a||v===d?peak:eave,shade(felt,1.35),side>0?.84:1)
   for(const v of [d,c,p(0,1.64)])point(v,v===d?peak:eave,white,l)
   face(d,c,eave-.082,eave,wood,l)
   face(b,c,eave-.09,eave,wood,l)
  }
  return true
 }
 // The porch projects west from the long wall, with steps to the south.
 // Low single-car lean-to at the west end of 897, facing the shared drive.
 const garageA=[371.2,-143.6],garageB=[381.9,-143.2]
 const garageFrame=frame(garageA,garageB,0)
 const garagePlan=[[.06,-5.05],[3.56,-5.05],[3.56,0],[.06,0]].map(p=>garageFrame.pos(...p))
 function garage897(v,ground){
  const floor=ground(garageFrame.pos(1.81,-5.05))
  const {box,quad,bar}=frame(garageA,garageB,floor,v)
  const render=[.73,.706,.65],sheet=[.42,.431,.434],gate=[.27,.29,.286]
  box(1.81,-2.51,1.75,2.54,-1,2.12,render)
  box(1.81,-2.51,1.76,2.55,-1,.17,stone)
  const y=d=>2.57+d*.085
  for(const x of [.06,3.56])quad([x,2.1,-5.05],[x,2.1,0],[x,y(0),0],[x,y(-5.05),-5.05],render)
  for(const h of [0,.083])quad(...[[-.1,-5.24],[3.72,-5.24],[3.72,.02],[-.1,.02]].map(([x,d])=>[x,y(d)+h,d]),sheet)
  box(1.81,-5.24,1.92,.035,2.11,2.21,felt)
  for(let i=0;i<=10;i++){
   const x=-.1+i*.382
   bar([x,y(-5.24)+.09,-5.24],[x,y(0)+.09,0],.019,shade(sheet,.77))
  }
  box(1.81,-5.081,1.414,.024,-.08,2.04,iron)
  for(const x of [1.13,2.49]){
   box(x,-5.122,.665,.021,.045,1.97,gate)
   for(const h of [.2,1.8])box(x,-5.16,.63,.018,h,h+.045,iron)
  }
  box(1.94,-5.182,.078,.03,.91,.96,stone)
 }
 function porch882({i,at,distance,base,top,bottom,solid,point,face,opening,finishOpening,l,walls,roof}){
  if(i!==2&&i!==3)return false
  const p=(x,d)=>at(.5+x/distance,d)
  const wood=[.329,.238,.19],pane=[.237,.303,.327]
  const panel=(x,w,d,y,h,c)=>face(p(x-w,d),p(x+w,d),base+y,base+h,c,l)
  for(const x of i===2?[-3.65,3.65]:[-1.32,1.32]){
   opening('window',.5+x/distance,.735,base+.98,base+2.38)
   panel(x,.735,.08,.98,2.38,white)
   panel(x,.66,.1,1.05,2.31,pane)
   panel(x,.032,.12,1,2.35,white)
   solid(p(x-.82,.12),p(x+.82,.12),.081,base+.91,base+.98,white)
   finishOpening()
  }
  if(i===3){
   const y=top-base
   panel(0,.359,.084,y+.21,y+.97,wood)
   panel(0,.302,.107,y+.26,y+.91,pane)
   panel(0,.021,.128,y+.26,y+.91,shade(wood,1.55))
   solid(p(-.45,.118),p(.45,.118),.097,top+.162,top+.23,white)
   return true
  }
  const r=1.74,d=2.02,e=base+2.73
  solid(p(-r,d/2),p(r,d/2),d/2,bottom,base+.39,stone)
  solid(p(-r,d/2),p(r,d/2),d/2,base+.39,e,walls)
  for(const x of [-.93,0,.93]){
   panel(x,.465,d+.038,1.02,2.49,white)
   panel(x,.417,d+.056,1.085,2.42,pane)
   panel(x,.417,d+.073,2.11,2.155,white)
  }
  solid(p(-1.47,d+.068),p(1.47,d+.068),.083,base+.95,base+1.02,white)
  opening('door',.5,.56,base+.39,base+2.52)
  const door=(w,s,y,h,c)=>face(p(r+s,1.02-w),p(r+s,1.02+w),base+y,base+h,c,l)
  door(.56,.038,.39,2.52,white)
  door(.492,.058,.39,2.46,wood)
  door(.371,.077,1.38,2.34,pane)
  face(p(r+.095,1.34),p(r+.095,1.46),base+1.278,base+1.32,[.85,.68,.37],l)
  for(let j=0;j<3;j++)solid(p(r+j*.32,.99),p(r+(j+1)*.32,.99),.743,bottom,base+.39-j*.13,stone)
  finishOpening()
  // Low lean-to tucked under the main eaves.
  const R=r+.205,D=d+.21,H=top-.092
  for(const x of [-r,r])for(const [z,y] of [[0,e],[0,H],[d,e]])point(p(x,z),y,walls,l)
  for(const [x,z] of [[-R,0],[R,0],[R,D],[-R,0],[R,D],[-R,D]])
   point(p(x,z),z?e:H,roof,.91)
  solid(p(-R,D),p(R,D),.042,e-.113,e,felt)
  for(const x of [-R,R])for(const [z,b] of [[0,0],[0,.103],[D,0],[D,0],[D,.103],[0,.103]])
   point(p(x,z),(z?e:H)-b,felt,l)
  return true
 }
 // 39272–75: field house. The grey porch projects about half a roof depth.
 function fieldPorch({at,distance,base,face,solid,point,opening,finishOpening,bottom,l}){
  const p=(x,z)=>at(.5+x/distance,z)
  const glass=[.255,.328,.35],trim=[.854,.846,.765],sage=[.55,.596,.536]
  const band=(x,r,z,y,h,c)=>face(p(x-r,z),p(x+r,z),base+y,base+h,c,l)
  for(const x of [-3.32,3.32]){
   opening('window',.5+x/distance,.68,base+.97,base+2.43)
   band(x,.73,.075,.9,2.49,trim)
   band(x,.66,.095,.97,2.43,glass)
   band(x,.035,.12,.97,2.43,white)
   band(x,.66,.12,2.05,2.11,white)
   solid(p(x-.8,.11),p(x+.8,.11),.1,base+.88,base+.96,white)
   finishOpening()
  }
  const d=4.05,r=1.94,e=base+2.68,peak=e+1.09
  solid(p(-r, d/2),p(r,d/2),d/2,bottom,base+.45,stone)
  for(let j=0;j<3;j++){
   const z=d+.17+j*.34
   solid(p(-1.02,z),p(1.02,z),.17,bottom,base+.45-.15*j,stone)
  }
  function panes(line,len,n){
   const rail=(lo,hi,w,c)=>solid(line(0),line(len),w,base+lo,base+hi,c)
   rail(.45,1.14,.067,sage)
   rail(1.14,2.68,.035,glass)
   for(const h of [1.12,2.23,2.62])rail(h,h+.06,.082,trim)
   for(let j=0;j<=n;j++){
    const t=j*len/n
    solid(line(t-.038),line(t+.038),.08,base+(j===0||j===n?.45:1.14),e,trim)
   }
  }
  for(const s of [-1,1]){
   panes(u=>p(s*r,u),d,5)
   panes(u=>p(s*(.55+u),d),r-.55,2)
   const a=p(0,-.42),b=p(s*2.17,-.42),c=p(s*2.17,d+.28),f=p(0,d+.28)
   for(const q of [a,b,c,a,c,f])point(q,q===a||q===f?peak:e,[.39,.403,.421],s<0?.95:.78)
   for(const q of [f,c,p(0,d+.28)])point(q,q===f?peak:e,sage,l)
   face(b,c,e-.11,e,trim,l)
   face(f,c,e-.1,e,trim,l)
  }
  opening('door',.5,.52,base+.45,base+2.61)
  band(0,.55,d,.45,2.68,trim)
  band(0,.47,d+.04,.49,2.58,sage)
  band(0,.38,d+.07,1.25,2.45,glass)
  band(0,.026,d+.09,1.25,2.45,trim)
  band(.38,.079,d+.115,1.34,1.38,iron)
  finishOpening()
  return true
 }
 // Part 2, 00:56–59. A room above the roller garage, with a small courtyard porch.
 function garage655({i,at,ground,link,distance,base,bottom,face,solid,post,point,detail,opening,finishOpening,l}){
  const oak=[.64,.411,.233],trim=[.88,.862,.82],glass=[.177,.22,.245]
  const panel=(t,r,d,h,k,c)=>face(at(t-r/distance,d),at(t+r/distance,d),base+h,base+k,c,l)
  function sash(t,r){
   opening('window',t,r,base+3.45,base+4.87)
   panel(t,r+.08,.065,3.39,4.94,trim)
   panel(t,r,.088,3.45,4.87,glass)
   panel(t,.032,.103,3.45,4.87,white)
   solid(at(t-(r+.12)/distance,.13),at(t+(r+.12)/distance,.13),.095,base+3.34,base+3.41,white)
   finishOpening()
  }
  if(i===0){
   detail('gate',i,()=>{
    face(at(.14,.075),at(.86,.075),bottom,base+2.46,oak,l)
    for(let j=0;j<28;j++)panel(.5,2.07,.094,j*.086,(j+1)*.086-.012,[.733,.509,.306])
    solid(at(.13,.13),at(.87,.13),.139,base+2.41,base+2.66,oak)
   })
   sash(.5,.9)
   panel(.5,.31,.075,5.77,6.34,trim)
   panel(.5,.25,.1,5.82,6.29,iron)
  }
  if(i===1){
   sash(.27,.67);sash(.57,.67)
   const t=courtDoors[654][1],p=(x,d)=>at(t+x/distance,d)
   const floor=base+2.65
   solid(p(-.88,.53),p(.88,.53),.53,bottom,floor,stone)
   // Approach along the courtyard wall from the gate. The lower end follows the slope.
   const landing=-1.81,start=landing-3.92,foot=ground(p(start,.53))
   const count=Math.max(1,Math.ceil((floor-foot)/.18)),run=(landing-start)/count,rise=(floor-foot)/count
   solid(p(landing,.53),p(-.88,.53),.53,bottom,floor,stone)
   for(let j=0;j<count;j++){
    const x=start+j*run,y=foot+(j+1)*rise
    solid(p(x,.53),p(x+run,.53),.53,Math.min(bottom,foot-.12),y-.04,stone)
    solid(p(x-.016,.54),p(x+run,.54),.54,y-.04,y,trim)
    if(j%3===0)post(p(x,1.02),.026,y-.05,y+.87,iron)
   }
   for(const x of [landing,-.94])post(p(x,1.02),.026,floor-.05,floor+.87,iron)
   link([...p(start,1.02),foot+.87],[...p(landing,1.02),floor+.87],.034,iron)
   link([...p(landing,1.02),floor+.87],[...p(-.94,1.02),floor+.87],.034,iron)
   opening('door',t,.48,floor,floor+2.05)
   face(p(-.88,.02),p(-.88,1.04),floor,floor+2.08,oak,l)
   face(p(-.9,.085),p(-.9,.975),floor,floor+2.0,[.265,.163,.12],l)
   face(p(-.92,.21),p(-.92,.85),floor+0.98,floor+1.88,glass,l)
   post(p(-.95,.86),.032,floor+0.86,floor+0.93,trim)
   finishOpening()
   solid(p(-.88,1.04),p(.88,1.04),.05,floor,floor+2.09,trim)
   solid(p(.88,0),p(.88,1.04),.05,floor,floor+2.09,trim)
   panel(t,.72,1.1,3.38,4.53,glass)
   panel(t,.035,1.12,3.38,4.53,white)
   const a=p(-1.07,0),b=p(1.07,0),c=p(1.07,1.28),d=p(-1.07,1.28)
   for(const q of [a,b,c,a,c,d])point(q,floor+(q===a||q===b?2.47:2.08),felt,l)
   face(d,c,floor+2.01,floor+2.09,oak,l)
   for(const [x,y] of [[a,d],[b,c]]){
    point(x,floor+2.47,trim,l);point(y,floor+2.08,trim,l);point(x,floor+2.08,trim,l)
   }
  }
  return true
 }
 // Haiova 308, part 3, 00:19–23. The street faces the raised cellar.
 function brick308({i,at,post,point,distance,base,bottom,face,solid,ground,opening,finishOpening,l}){
  const sill=base-.5
  const lime=[.772,.646,.562],block=[.688,.64,.608],glass=[.385,.421,.433],wood=[.32,.236,.19]
  const band=(a,b,d,h,k,col)=>face(at(a,d),at(b,d),sill+h,sill+k,col,l)
  const panel=(t,r,d,h,k,col)=>band(t-r/distance,t+r/distance,d,h,k,col)
  face(at(0,.047),at(1,.047),bottom,sill+1.53,block,l)
  for(let j=-3;j<5;j++){
   const h=j*.3
   band(0,1,.051,h,h+.014,[.53,.51,.48])
   for(let x=j%2?.38:.76;x<distance;x+=.76)panel(x/distance,.007,.052,h,h+.3,[.55,.52,.49])
  }
  band(0,1,.04,1.51,2.02,lime)
  band(0,1,.04,3.83,4.46,lime)
  for(let n=0;n<18;n++){
   const y=2.04+n*.1
   band(0,1,.022,y,y+.009,[.744,.526,.426])
   if(i===0||i===1)for(let x=n%2?.14:.28;x<distance;x+=.28)panel(x/distance,.005,.026,y,y+.1,[.734,.515,.421])
  }
  for(const h of [1.71,1.86,3.96])band(0,1,.059,h,h+.044,[.61,.324,.23])
  for(const t of [.012,.988])panel(t,.087,.065,1.52,4.36,lime)
  for(const t of [[.24,.76],[.42],[],[],[.28,.72],[.31,.71]][i]){
   opening('window',t,.73,sill+2.03,sill+3.72)
   panel(t,.79,.078,1.96,3.79,lime)
   panel(t,.73,.09,2.01,3.74,white)
   panel(t,.655,.102,2.09,3.66,glass)
   for(const dx of [-.224,.224])panel(t+dx/distance,.032,.115,2.08,3.68,white)
   panel(t,.68,.119,3.23,3.3,white)
   solid(at(t-.85/distance,.141),at(t+.85/distance,.141),.091,sill+1.92,sill+2.01,white)
   finishOpening()
  }
  if(i===0){
   const h=ground(at(.54,.15))-base-.06
   opening('door',.54,.46,base+h,base+h+1.34)
   panel(.54,.5,.077,h,h+1.38,iron)
   panel(.54,.433,.09,h,h+1.32,wood)
   for(let n=-3;n<=3;n++)panel(.54+n*.11/distance,.007,.102,h,h+1.32,[.233,.178,.135])
   finishOpening()
  }
  if(i===3){
   const t=courtDoors[307][1],p=(x,d)=>at(t+x/distance,d)
   // Two front rises measured at the toe, independent of the street-side cellar.
   const foot=ground(p(0,1.53)),floor=foot+.32
   const h=floor-base,cap=h+2.32
   opening('door',t,.5,floor,floor+2.08)
   panel(t,.56,.085,h,h+2.14,lime)
   panel(t,.49,.105,h,h+2.08,wood)
   panel(t,.36,.12,h+1.08,h+1.95,glass)
   finishOpening()
   solid(p(-.82,.59),p(.82,.59),.59,bottom,floor-.04,block)
   solid(p(-.84,.59),p(.84,.59),.59,floor-.04,floor,lime)
   solid(p(-.69,1.355),p(.69,1.355),.175,bottom,foot+.12,block)
   solid(p(-.71,1.355),p(.71,1.355),.175,foot+.12,foot+.16,lime)
   for(const x of [-.76,.76])post(p(x,1.09),.05,floor,base+cap+.08,wood)
   for(const [x,d] of [[-1,0],[1,0],[1,1.39],[-1,0],[1,1.39],[-1,1.39]])point(p(x,d),base+cap+.29-d*.2,felt,l)
   face(p(-1,1.39),p(1,1.39),base+cap-.065,base+cap+.014,wood,l)
  }
  return true
 }
 // Part 3, 00:24–28. Attic balcony above a low, metal-clad extension.
 function redGable({index,i,at,base,top,bottom,distance,face,solid,post,ground,opening,finishOpening,l,v}){
  const trim=[.865,.846,.79],pane=[.19,.226,.25],timber=[.218,.159,.134]
  const band=(a,b,d,h,H,col)=>face(at(a,d),at(b,d),base+h,base+H,col,l)
  function windowAt(t,w,h,H,n=2){
   const r=w/(2*distance)
   opening('window',t,w/2,h,H)
   band(t-r,t+r,.075,h,H,trim)
   for(let j=0;j<n;j++)band(t-r+2*r*j/n+.042/distance,t-r+2*r*(j+1)/n-.042/distance,.09,h+.07,H-.07,pane)
   solid(at(t-r,.13),at(t+r,.13),.08,base+h-.06,base+h+.02,trim)
   finishOpening()
  }
  face(at(0,.04),at(1,.04),bottom,base+.58,stone,l)
  if(index===570){
   if(i===1){
    const {quad,bar}=frame(at(0,0),at(1,0),top,v)
    const p=(x,d,off=0)=>[x,.107+.365*d+off,d]
    const half=distance/2,rail=[.742,.759,.797]
    for(const u of [half-2.57,half,half+2.57])bar([u,1.1,4.24],p(u,4.24),.04,rail)
    for(let row=0;row<2;row++)for(let col=0;col<5;col++){
     const l=half-2.64+col*1.06,r=l+1.035,z=.3+row*1.991,Z=z+1.964
     quad(p(l,z),p(r,z),p(r,Z),p(l,Z),[.131,.194,.291])
     for(const u of [l,r])bar(p(u,z,.012),p(u,Z,.012),.02,rail)
     for(const t of [z,Z])bar(p(l,t,.012),p(r,t,.012),.021,rail)
     for(let j=1;j<6;j++)bar(p(l,z+j*.327,.009),p(r,z+j*.327,.009),.007,[.272,.313,.422])
    }
   }
   // Left elevation facing the shared boundary. Keep the street wall closed.
   if(i===0){
    const y=ground(at(.5,.12)),h=y-base
    opening('door',.5,1.58,y,y+2.27)
    band(.145,.855,.072,h-.12,h+2.36,iron)
    for(let j=0;j<20;j++){
     const t=.162+j*.0338
     band(t,t+.032,.095,h-.04,h+2.24,[.231,.202,.179])
    }
    for(const t of [.163,.5,.837])band(t-.007,t+.007,.11,h,h+2.26,iron)
    for(const t of [.476,.524])band(t-.009,t+.009,.13,h+.9,h+1.09,trim)
    finishOpening()
   }
   if(i===1){
    for(const t of [.023,.977])for(let j=0;j<10;j++)band(t-.021,t+.021,.1,j*.24,j*.24+.215,trim)
   }
   if(i===2)windowAt(.54,1.07,1,1.86)
   return true
  }
  if(i===1){
   const {box}=frame(at(0,0),at(1,0),base,v)
   const x=distance/2
   windowAt(.5,2.13,4.28,6.19,3)
   windowAt(.5,.66,6.63,7.46,1)
   for(const t of [.2,.8])windowAt(t,.79,4.36,5.19)
   box(x,-.66,1.53,.68,4.09,4.25,stone)
   for(let j=-12;j<=12;j++)box(x+j*.12,-1.28,.054,.041,4.21,5.06,timber)
   for(const dx of [-1.46,1.46])box(x+dx,-.65,.046,.65,4.21,5.06,timber)
   box(x,-1.28,1.56,.064,5.05,5.12,iron)
  }else{
   for(const t of i===3?[.26,.74]:[.17,.5,.83])windowAt(t,1.43,1.14,2.75)
   if(i===2){
    opening('door',.34,.5,base,base+2.16)
    band(.3,.38,.08,-.05,2.16,timber)
    finishOpening()
   }
  }
  return true
 }
 // Part 3, 00:37–39. The two square lights are on the low street end.
 function uphillWall({index,i,at,distance,ground,base,bottom,top,face,solid,opening,finishOpening,l,v}){
  const lime=[.91,.91,.853],glass=[.195,.226,.23],wood=[.28,.218,.178]
  const panel=(t,r,d,h,k,c)=>face(at(t-r/distance,d),at(t+r/distance,d),base+h,base+k,c,l)
  const sill=index===969?.46:.57
  face(at(0,.021),at(1,.021),bottom,base+sill,[.44,.418,.37],l)
  solid(at(0,.073),at(1,.073),.065,top-.09,top+.04,wood)
  function pane(t,w,y,h,bars=1){
   opening('window',t,w/2,base+y,base+y+h)
   panel(t,w/2+.062,.06,y-.06,y+h+.06,lime)
   panel(t,w/2,.079,y,y+h,glass)
   for(let j=1;j<bars;j++)panel(t+(j/bars-.5)*w/distance,.026,.092,y,y+h,lime)
   solid(at(t-w/2/distance,.11),at(t+w/2/distance,.11),.07,base+y-.09,base+y-.025,lime)
   finishOpening()
  }
  function entry(t){
   const y=ground(at(t,.21))
   opening('door',t,.52,y,y+2.15)
   panel(t,.58,.068,y-base-.04,y-base+2.24,lime)
   panel(t,.51,.086,y-base,y-base+2.15,wood)
   panel(t,.35,.094,y-base+1.21,y-base+1.94,glass)
   solid(at(t-.68/distance,.22),at(t+.68/distance,.22),.21,y-.21,y+.065,stone)
   finishOpening()
  }
  if(index===969){
   if(i===0)for(const t of [.32,.69])pane(t,.89,1.23,.79)
   if(i===3)entry(.54)
  }else if(index===266){
   if(i===0)pane(.48,.4,3.7,.52)
   if(i===3){entry(.52);pane(.2,.98,1.05,1.1,2)}
   if(i===1)for(const t of [.28,.73])pane(t,.98,1.05,1.1,2)
  }else{
   // Painted bands follow the windows, including the upper light in the south gable.
   const stripe=[.61,.67,.655],edge=[.74,.785,.76]
   function band(t,r,h){
    if(i!==0){
     panel(t,r+.065,.041,sill,h,edge)
     panel(t,r,.046,sill,h,stripe)
     return
    }
    const {quad}=frame(at(0,0),at(1,0),base,v)
    const peak=u=>top-base+.83*Math.min(u,distance-u,.38*distance)
    for(const [w,z,col] of [[r+.065,-.041,edge],[r,-.046,stripe]]){
     const x=t*distance
     for(const u of [x-w,x])quad([u,sill,z],[u+w,sill,z],[u+w,peak(u+w),z],[u,peak(u),z],shade(col,l))
    }
   }
   if(i===0){
    for(const t of [.245,.755]){
     band(t,.63)
     pane(t,1.02,1.11,1.61,2)
    }
    band(.5,.56)
    pane(.5,.87,4.61,1.29,2)
   }else if(i===2){
    pane(.5,.86,4.47,1.12)
    pane(.76,1.2,1.12,1.59,2)
    // On the north wall the local x axis points west. The east end opens to the path.
    const t=courtDoors[index][1],x=t*distance,e=x-1.32
    const {box,quad}=frame(at(0,0),at(1,0),base,v)
    const grade=ground(at((e-.65)/distance,1.02))-base
    const y=Math.max(0,grade+.31)
    const cap=y+2.48
    box(x,-.98,1.32,.985,bottom-base,y,stone)
    box(x,-.98,1.32,.985,y,cap,lime)
    for(const dx of [-.56,.56]){
     box(x+dx,-1.976,.474,.024,y+.88,y+2.17,white)
     box(x+dx,-2.006,.404,.016,y+.96,y+2.1,glass)
     box(x+dx,-2.028,.022,.014,y+.95,y+2.1,white)
    }
    opening('door',t,.52,base+y,base+y+2.12)
    solid(at(e/distance,.45),at(e/distance,1.57),.049,base+y,base+y+2.18,wood)
    solid(at((e-.052)/distance,.63),at((e-.052)/distance,1.39),.014,base+y+1,base+y+1.96,glass)
    finishOpening()
    const steps=Math.max(2,Math.ceil((y-grade)/.18))
    for(let j=0;j<steps;j++)box(e-.17-.34*j,-1.01,.17,.69,grade-.45,y-(y-grade)*j/steps,stone)
    const roof=[.37,.365,.37]
    quad([e-.22,cap+.5,0],[x+1.54,cap+.5,0],[x+1.54,cap,-2.19],[e-.22,cap,-2.19],roof)
    for(const u of [e,x+1.32])quad([u,cap,0],[u,cap+.49,0],[u,cap+.046,-1.96],[u,cap,-1.96],lime)
    box(x,-2.17,1.55,.049,cap-.09,cap+.01,roof)
   }else for(const t of [.19,.5,.81]){
    band(t,.68,top-base-.12)
    pane(t,1.14,1.12,1.59,2)
   }
  }
  return true
 }
 // Part 3, 00:39–46. End walls face the street, doors open onto the drive.
 function terraceYard({index,i,at,base,top,bottom,distance,face,solid,ground,opening,finishOpening,l,v,outline,loggia}){
  const lime=[.95,.935,.89],glass=[.235,.284,.311],oak=[.343,.194,.126],rail=[.24,.139,.096]
  const panel=(t,w,d,h,k,c)=>face(at(t-w/distance,d),at(t+w/distance,d),base+h,base+k,c,l)
  const {box,quad,tri}=frame(at(0,0),at(1,0),base,v)
  function pane(t,r,y,h,arch=false){
   opening('window',t,r,base+y,base+y+h+(arch?r:0))
   for(const [R,d,col] of [[r+.074,.07,lime],[r,.093,glass]]){
    panel(t,R,d,y-(R-r),y+h+(arch?0:R-r),col)
    if(arch){
     const pt=j=>[distance*t+R*cos(j*PI/16),y+h+R*sin(j*PI/16),-d]
     for(let j=0;j<16;j++)tri([distance*t,y+h,-d],pt(j),pt(j+1),shade(col,l))
    }
   }
   panel(t,.023,.106,y,y+h+(arch?r:0),lime)
   if(arch)panel(t,r,.11,y+h-.025,y+h+.025,lime)
   solid(at(t-r/distance,.135),at(t+r/distance,.135),.081,base+y-.093,base+y-.02,lime)
   finishOpening()
  }
  function door(t,y,inset=0){
   opening('door',t,.49,base+y,base+y+2.09)
   panel(t,.565,.066-inset,y,y+2.17,oak)
   panel(t,.496,.082-inset,y,y+2.08,rail)
   panel(t,.39,.093-inset,y+.89,y+1.97,glass)
   finishOpening()
  }
  face(at(0,.022),at(1,.022),bottom,base+.5,stone,l)
  if(index!==941){
   const left=index===766
   if(i===(left?0:2)){
    door(.37,ground(at(.37,.15))-base)
    for(const t of [.16,.65,.85])pane(t,.44,1.17,.92)
    if(left)for(let j=0;j<46;j++)panel((j+.5)/46,distance/94,.062,2.36,top-base-.06,j%2?oak:rail)
    else{
     // Short ladder propped against the right-hand workshop.
     const x=distance*.52
     for(const u of [x-.24,x+.24])quad([u-.036,0,-.65],[u+.036,0,-.65],[u+.036,2.58,-.1],[u-.036,2.58,-.1],oak)
     for(let j=1;j<=8;j++)box(x,-.65+.062*j,.27,.034,j*.29,j*.29+.052,oak)
    }
   }
   return true
  }
  if(i!==0){
   for(const t of [.19,.5,.81])pane(t,.61,1,1.44)
   if(i===2)for(const t of [.3,.7])pane(t,.52,4.03,1.2)
   else pane(.5,.49,6.88,.94)
   return true
  }
  solid(at(0,.08),at(1,.08),.08,base+3.18,base+3.31,[.71,.684,.65])
  door(.19,ground(at(.19,.3))-base)
  pane(.49,.84,.97,1.65)
  for(const t of [.16,.365,.57])pane(t,.49,4.06,.94,true)
  // Recess both faces into the house, following the surveyed side wall.
  const {width,depth,deck}=loggia,ceiling=top-base
  const [a,b,c]=outline
  const side=hypot(c[0]-b[0],c[1]-b[1])
  const skew=((c[0]-b[0])*(b[0]-a[0])+(c[1]-b[1])*(b[1]-a[1]))/(side*distance)
  const back=depth*Math.sqrt(1-skew*skew)
  // Use the facade frame with depth positive towards the interior.
  const porch=frame(a,b,base,v,skew*depth/back)
  const start=distance-width,mid=start+width/2
  const slab=(y,col)=>porch.quad([start,y,0],[distance,y,0],[distance,y,back],[start,y,back],col)
  slab(deck,[.46,.397,.33]);slab(ceiling,[.49,.45,.41])
  porch.quad([start,deck,0],[start,deck,back],[start,ceiling,back],[start,ceiling,0],shade(lime,.64))
  porch.quad([start,deck,back],[distance,deck,back],[distance,ceiling,back],[start,ceiling,back],shade(lime,.75))
  door((mid+skew*depth)/distance,deck,back)
  const timber=porch.box,edge=distance-.09
  for(const [x,z] of [[start+.08,.09],[edge,.09],[edge,back-.08]])
   timber(x,z,.069,.069,deck,4.39,rail)
  for(const h of [3.41,4.29]){
   timber(mid,.09,width/2-.02,.053,h,h+.085,rail)
   timber(edge,back/2,.053,back/2-.02,h,h+.085,rail)
  }
  for(let j=1;j<22;j++)timber(start+.08+(width-.17)*j/22,.09,.033,.032,3.49,4.3,j%2?oak:rail)
  for(let j=1;j<12;j++)timber(edge,.09+(back-.17)*j/12,.032,.033,3.49,4.3,j%2?oak:rail)
  return true
 }
 function panoramaWall(ctx){
  if([941,482,766].includes(ctx.index))return terraceYard(ctx)
  if(ctx.index===510||ctx.index===266||ctx.index===969)return uphillWall(ctx)
  if(ctx.index===968||ctx.index===570)return redGable(ctx)
  if(ctx.index===307)return brick308(ctx)
  if(ctx.index===654)return garage655(ctx)
  if(ctx.index===845&&ctx.i===0)return fieldPorch(ctx)
  if([407,724,573].includes(ctx.index)){
   const {index,i,at,base,distance,face,l,opening,finishOpening}=ctx
   const band=(t,r,d,y,h,c)=>face(at(t-r/distance,d),at(t+r/distance,d),base+y,base+h,c,l)
   if(index===724&&i===0){
    const sill=.63
    face(at(0,.033),at(1,.033),ctx.bottom,base+sill,[.516,.465,.438],l)
    band(.5,.356,.064,.17,1.02,[.607,.423,.272])
    for(let j=-2;j<=2;j++)band(.5+j*.125/distance,.008,.081,.18,1,[.338,.242,.16])
    return true
   }
   if(index===407){
    if(i===0){
     band(.5,1.28,.05,-.09,2.24,iron)
     for(const t of [.295,.705])band(t,.593,.078,-.06,2.16,[.728,.727,.732])
    }
    return true
   }
   // Part 3, 00:21. Additional timber entrance facing the gate, beside the drive.
   if(index===573&&i===0){
    const t=.8
    opening('door',t,.52,base,base+2.15)
    band(t,.59,.082,-.14,2.23,[.24,.15,.105])
    band(t,.52,.106,-.08,2.15,[.34,.19,.12])
    for(let j=-3;j<=3;j++)band(t+j*.146/distance,.069,.12,-.04,2.11,[.44,.264,.162])
    band(t-.35/distance,.082,.145,.98,1.028,[.76,.69,.52])
    band(t,.58,.15,-.09,.06,stone)
    finishOpening()
    return true
   }
   if(i===1){
    const t=index===724?.62:.54
    opening('door',t,.51,base,base+2.14)
    band(t,.56,.08,-.13,2.22,[.32,.237,.175])
    band(t,.48,.1,-.08,2.14,[.21,.161,.128])
    band(t,.32,.12,1.27,1.97,[.18,.21,.213])
    finishOpening()
   }
   if(i===1||i===3)for(const t of i===1?[.21,.84]:[.24,.49,.74]){
    opening('window',t,.58,base+1.02,base+2.38)
    band(t,.63,.065,.97,2.44,white)
    band(t,.56,.09,1.04,2.37,[.187,.22,.23])
    band(t,.032,.115,1.04,2.37,white)
    finishOpening()
   }
   return true
  }
  if(ctx.index===881)return porch882(ctx)
  if(courtDoors[ctx.index]?.[0]===ctx.i)return courtWall(ctx)
  if(ctx.index===961||ctx.index===741)return cottageWall(ctx)
  if(ctx.index===902&&ctx.i===2)return middleWall(ctx)
  if(ctx.index===806&&(ctx.i===2||ctx.i===4)){
   const {i,at,point,face,top,base,distance,opening,finishOpening,l,walls}=ctx
   const left=i===2,end=left?1:hypot(4.5,9.8)/distance
   const gable=walls||[.91,.90,.865]
   for(const t of [0,end/2,end])
    point(at(t,0),top+.05+(t===end/2?5.4*.62:0),gable,l)
   if(!left){
    // Single side window, downpipe and a dish on the road-facing rake.
    const P=(x,y,z)=>[...at(x/distance,z),top+y]
    const rod=(a,b,r,c=iron)=>ctx.link(P(...a),P(...b),r,c)
    ctx.post(at(.18/distance,.14),.045,base-.23,top+.05,iron)
    rod([.18,.05,.14],[1.7,1.04,.14],.066,felt)
    rod([-.57,-.32,.15],[5.4,3.42,.15],.129,[.45,.214,.182])
    rod([5.4,3.42,.15],[11.36,-.32,.15],.129,[.45,.214,.182])
    const C=P(1.72,1.47,.22)
    ctx.post(at(1.72/distance,.22),.04,top+.75,top+1.46,iron)
    const rim=t=>P(1.72+.46*cos(t),1.47+.52*sin(t),.34-.13*sin(t)+.41*cos(t))
    for(let j=0;j<24;j++){
     const a=rim(j*PI/12),b=rim((j+1)*PI/12)
     for(const p of [C,a,b])point(p,p[2],j<12?[.56,.66,.74]:[.88,.82,.72],1)
    }
    rod([1.72,1,.28],[1.72,1.41,.71],.025)
    rod([1.72,1.41,.71],[1.72,1.47,.71],.073)
    pane(.43,.58,base+1.1,1.44,[.42,.44,.46])
    return true
   }
   // Small pale attic sash above the side windows facing the older house.
   function pane(t,r,y,h,glass){
    opening('window',t,r,y,y+h)
    const band=(w,d,c)=>face(at(t-w/distance,d),at(t+w/distance,d),y,y+h,c,l)
    band(r+.085,.05,white)
    band(r,.075,glass)
    band(.033,.09,white)
    finishOpening()
   }
   pane(.5,.49,top+.72,1.01,[.64,.65,.65])
   for(const t of [.29,.74])pane(t,.73,base+1.12,1.41,[.227,.254,.262])
   return true
  }
  const green=ctx.index===806&&ctx.i===3
  if(green||ctx.index===554&&ctx.i===2){
   const {at,base,bottom,ground,v,closeFaces,opening,finishOpening,distance,face,l}=ctx
   for(const t of green?[.104,.865]:[.195,.805]){
    const pane=(r,d,y,h,color)=>face(at(t-r/distance,d),at(t+r/distance,d),base+y,base+h,color,l)
    opening('window',t,.79,1,2.52)
    pane(.79,.04,1,2.52,white)
    pane(.72,.06,1.07,2.45,green?[.515,.5,.496]:[.425,.469,.501])
    pane(.72,.075,2.08,2.13,white)
    pane(.032,.08,1,2.52,white)
    pane(.86,.1,.94,1,stone)
    finishOpening()
   }
   if(green){
    const foot=at(greenEntry+(2.06+8*.28)/distance,greenDepth/2)
    const rise=Math.max(.12,Math.min(.22,(base+.06-ground(foot))/8))
    opening('door',greenEntry,.58,.06,2.44)
    palePorch(at(0,0),at(1,0),base,bottom,v,closeFaces,1,greenEntry,rise,greenDepth,true)
    finishOpening()
    return true
   }
   const foot=at(orchardEntry+3.08/distance,orchardDepth/2)
   const rise=Math.max(.12,Math.min(.22,(base+.06-ground(foot))/6))
   opening('door',orchardEntry,.58,.06,2.44)
   palePorch(at(0,0),at(1,0),base,bottom,v,closeFaces,1,orchardEntry,rise,orchardDepth)
   finishOpening()
   return true
  }
  if(ctx.index===639)return haiova640Wall(ctx)
  if(ctx.index===623)return stripedWall(ctx)
  return westWall(ctx)||yellowWall(ctx)||middleWall(ctx)||eastWall(ctx)
 }
 // Crown centres inferred from the panorama. Keep the long lawn west of 402 open.
 trees.push([165,-110,6],[180,-132,4],[182,-101,7],[201,-111,5],[204,-122,5],
  [212,-141,5],[209,-111,7],[229,-152,4],[246,-128,4],[257,-119,6],
  [260,-158,4],[262,-159,3],[288,-158,4],[294,-146,7],[299,-135,6],[305,-128,5],
  [323,-141,5],[332,-150,5],[341,-127,6],[346,-160,5],[359,-164,5],[356,-177,4],
  [269,-202,5],[281,-205,5],[306,-202,7],
  [393,-180,4],[410,-164,6],[424,-176,4],[432,-137,7],[447,-144,6],
  [450,-160,4],[468,-153,6],[486,-145,6],[508,-149,5],[522,-173,5],[526,-143,6],
  [551,-137,6],[565,-138,5],[578,-161,5],[587,-159,5],[603,-151,6],[617,-183,5],
  [630,-158,7],[655,-151,5],[664,-130,6],[679,-145,6],[686,-176,4],[716,-168,5])
 function align(streets,courts,land){
  if(courts?.doors)delete courts.doors[511]
  if(courts?.offsets)delete courts.offsets[511]
  const main=streets?.gates?.find(([a])=>a[0]===456.702&&a[1]===-202.744)
  if(main){
   streets.fronts=streets.fronts.filter(([a])=>a[0]!==456.702||a[1]!==-202.744)
   main.splice(0,2,homeCorner(homePier),homeCorner(461.05))
   streets.gates.push([homeCorner(452.32),homeCorner(homePier)])
   streets.fronts.push([homeCorner(449.539),homeCorner(452.32)])
   if(land?.fences)land.fences.push(homeDivider)
   paveHome(streets,courts)
  }
  if(courts?.doors&&courts.offsets){
   for(const [index,[wall,t]] of Object.entries(courtDoors)){
    courts.doors[index]=wall
    courts.offsets[index]=t
   }
  }
  const walk308=courts?.pads?.[courts.footways?.[307]]
  if(walk308){
   walk308[2]=yardStrip([[403.97,-193.01,1.03],[404.51,-190.82,1.06],[402.35,-185.72,1.07]])
   courts.pads.push([3,0,yardStrip([[390.35,-189.635,3.75],[391.65,-184.25,3.15],[394.14,-175.5,3],[397.2,-171.3,2.85],[403.1,-170.6,2.45],[408.1,-174.6,1.22]],[[392.23,-190.09],[388.47,-189.18]])])
  }
  const fieldWalk=courts?.pads?.[courts.footways?.[845]]
  if(fieldWalk)fieldWalk[2]=yardStrip([[401.5,-129.5,2.14],[401.46,-131.7,4.2],[400.03,-133.52,3.3],[398.65,-135.24,2.65],[398.65,-137.75,2.44],[397.24,-141.28,2.28],[397.34,-142.98,1.82]])
  stripedAccess(courts)
  if(courts?.doors?.[734]===0)courts.offsets[734]=barnDoor
  const move=([x,z])=>[x+start[0]-old[0],z+start[1]-old[1]]
  if(courts?.doors?.[740]===0&&courts.offsets[740]===.5){
   courts.offsets[740]=garageFraction
   const pad=courts.pads[courts.footways[740]]
   if(pad)pad[2]=pad[2].map(move)
  }
  // Re-route the two approach meshes around the filled corner.
  function path(nodes,r){
   const pts=[]
   for(let i=1;i<nodes.length;i++){
    const [x,z]=nodes[i-1],[X,Z]=nodes[i],dx=X-x,dz=Z-z,l=hypot(dx,dz),n=Math.ceil(l)
    const pt=(j,s)=>at(x+dx*j/n-s*r*dz/l,z+dz*j/n+s*r*dx/l)
    for(let j=0;j<n;j++)pts.push(pt(j,-1),pt(j+1,-1),pt(j,1),pt(j,1),pt(j+1,-1),pt(j+1,1))
   }
   return pts
  }
  if(grayApproach&&courts?.doors?.[553]===0&&courts.offsets[553]===.24){
   const pad=courts.pads[courts.footways[553]]
   courts.offsets[553]=.5
   if(pad)pad[2]=yardStrip([...grayApproach,[138.58,-105.73],[135.7365,-107.071]].map(p=>[...p,.98]))
  }
  if(orchardWalk&&courts?.doors?.[554]===2){
   courts.offsets[554]=orchardEntry
   const pad=courts.pads[courts.footways[554]]
   if(pad)pad[2]=yardStrip(orchardWalk.map(p=>[...p,1.06]))
  }
  // Match the two leaves at the verge, narrowing to the existing stall door.
  const stablePad=courts?.pads?.[courts.footways?.[262]]
  if(stablePad){
   const middle=gateStart+gateWidth/2
   const rows=[[-4.22,middle,1.62],[0,middle,1.62],[2.7,5.39,1.14],[6.6,4.89,1.03],[9.48,4.55,.98]]
   const pts=[]
   for(let i=1;i<rows.length;i++){
    const [d,t,r]=rows[i-1],[D,T,R]=rows[i],n=Math.ceil(D-d)
    function pt(j,side){
     const f=j/n
     return yardPoint(t+(T-t)*f+side*(r+(R-r)*f),d+(D-d)*f)
    }
    for(let j=0;j<n;j++)pts.push(pt(j,-1),pt(j,1),pt(j+1,-1),pt(j+1,-1),pt(j,1),pt(j+1,1))
   }
   pts.push(...path([yardPoint(4.55,9.48),[167.25,-118.6]].map(local),.64))
   stablePad[2]=pts
  }
  const entry=(gateFrom+gateTo)/2
  if(courts?.doors?.[925]===4){
   courts.doors[925]=0
   courts.offsets[925]=entrance
   const pad=id=>courts.pads[courts.footways[id]]
   if(pad(925)&&doorstep)pad(925)[2]=yardStrip([...doorstep,at(entry,curb)].map(p=>[...p,.98]))
   if(pad(684)){
    const walk=nodes=>yardStrip(nodes.map(([t,d])=>[...at(t,d),.86]))
    pad(684)[2]=walk([[16.1,12.9],[15.4,9.25],[14.22,8.61],[14.22,1.12],[14.22,-1.46],[entry,-1.46]])
    pad(684)[2].push(...walk([[14.22,1.12],[12.55,1.12],[12.55,3.55]]))
   }
  }
  if(!streets)return
  const gate=streets.gates.find(([[x,z]])=>x===old[0]&&z===old[1])
  if(!gate)return
  gate[0]=gateLeft;gate[1]=gateRight
  for(const f of streets.fronts){
   const [x,z]=f[0]
   if(x===old[0]&&z===old[1]){f[0]=gateLeft;f[1]=at(posts[0],curb)}
   if(x===end[0]&&z===end[1]){f[0]=gateRight;f[1]=at(limit,curb)}
  }
  // Reuse both recorded gate positions along the street. Move the fence line
  // across the verge in the plan view too. Custom spans are drawn once below.
  function line(list,points){
   const path=points.map(p=>at(...p))
   for(const p of path)extra.add(p)
   list.push(path)
  }
  streets.fronts=streets.fronts.filter(([[x,z]])=>!(x===116.599&&z===-83.884||x===126.102&&z===-96.623||
    x===129.22&&z===-100.004||x===134.503&&z===-105.733||x===136.97&&z===-108.409))
  for(const g of streets.gates){
   const [x,z]=g[0]
   if(x===134.503&&z===-105.733)extra.add(g[0])
   if(x===117.664&&z===-85.039||x===126.102&&z===-96.623){
    const t=x===117.664?gateFrom:29.1
    g[0]=at(t,curb);g[1]=at(x===117.664?gateTo:t+span,curb);extra.add(g[0])
   }
  }
  line(streets.fronts,[[limit,curb],[gateFrom,curb]])
  line(streets.fronts,[[gateTo,curb],[29.1,curb]])
  line(streets.fronts,transition)
  line(streets.fronts,[right,last])
  const greenGate=streets.gates.find(([[x,z]])=>x===greenA[0]&&z===greenA[1])
  if(greenGate){
   stableGates.add(greenGate[0])
   streets.fronts=streets.fronts.filter(([[x,z]])=>!(x===150.708&&z===-118.588||x===147.522&&z===-116.266||x===153.65&&z===-120.731))
   line(streets.fronts,[last,local(bend),local(greenA)])
   line(streets.fronts,[local(greenB),local(stoneEnd),local(stableGate[0])])
   line(streets.fronts,[local(stableGate[1]),local(ironEnd)])
   line(streets.fronts,divider.map(local))
   extra.add(stableGate[0])
   streets.gates.push(stableGate)
  }
  joinBrickYard(streets,courts)
  westAlign(streets,courts)
  yellowAlign(streets,courts)
  middleAlign(streets,courts)
  eastAlign(streets,courts)
  if(streets.gates.some(([a])=>a[0]===268.427)){
   streets.fronts.push([[235.62,-159.72],[254.587,-160.277]])
   streets.gates.push([[230.6,-159.2],[235.62,-159.72]])
  }
  // Keep the gate end of the path fixed, bend the last stretch to the entrance.
  const path797=courts?.pads?.[courts.footways?.[796]]
  if(path797&&courts.doors[796]===0){
   const dx=(entry797-(courts.offsets[796]??.24))*11.8
   path797[2]=path797[2].map(([x,z])=>[x+dx*Math.min(1,Math.max(0,(z+170)/13)),z])
   courts.offsets[796]=entry797
  }
  filmAlign(streets,courts)
  if(land&&streets.gates.some(([a])=>a[0]===364.44&&a[1]===-152.65))
   land.fences=land.fences.filter(([a])=>!(a[0]===388.341&&a[1]===-188.673||a[0]===360.767&&a[1]===-181.74||a[0]===363.272&&a[1]===-156.781))
  // Remove the obsolete internal fence and the detached panel in the new drive.
  if(land&&streets.gates.some(([a])=>a[0]===388.47))
   land.fences=land.fences.filter(([[x,z]])=>!(x===390.56&&z===-177.717||x===395.1&&z===-128.846))
  for(const p of fieldEdge.slice(0,-1))fieldStarts.add(p)
  streets.fronts.push(fieldEdge)
  line(streets.fronts,orchardLine)
  const index=streets.aprons.findIndex(p=>p[0][0]===116.4&&p[0][1]===-90.57)
  if(index>=0)streets.aprons[index]=path([[entry,-4.22],[entry,curb+.42]],(gateTo-gateFrom)/2-.12)
  for(const pad of streets.aprons)if(pad[0][0]===108.71&&pad[0][1]===-82.41){
   for(let i=0;i<pad.length;i++)pad[i]=move(pad[i])
  }
 }
 function frontage(p){return p===gateLeft||p===gateRight}
 // A small seep. Keep water level across the slope and blend an irregular
 // damp bank back into the sampled ground. No assumed well or built spring box.
 function drawSpring(v,level){
  const [x,z]=spring
  const {tri,quad}=frame(spring,[x+1,z],0,v)
  const count=24,bed=(a,b)=>level([x+a,z+b])
  const rim=Array.from({length:count},(_,i)=>{
   const angle=i*PI*2/count,r=.79+.09*sin(3*angle)+.065*cos(7*angle)
   return [r*cos(angle),r*.76*sin(angle)]
  })
  const y=brook[0][2]+.009
  for(let k=0;k<3;k++)for(let j=0;j<9;j++){
   const angle=j*.24+k*.36,r=.09+.062*k
   const arc=(a,d)=>[.16+d*cos(a),y+.007,.09+d*sin(a)]
   quad(arc(angle,r),arc(angle+.24,r),arc(angle+.24,r+.012),arc(angle,r+.012),[.5,.672,.643])
  }
  const point=(i,s,h)=>[rim[i][0]*s,h,rim[i][1]*s]
  const bank=(i,r)=>point(i,r,bed(rim[i][0]*r,rim[i][1]*r))
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   const a=point(i,1,y),b=point(j,1,y),c=point(i,1.16,y+.035),d=point(j,1.16,y+.035)
   const tint=.87+.12*cos(i*.54)
   tri([0,y,0],point(i,.62,y),point(j,.62,y),[.19,.355,.365])
   quad(point(i,.62,y),a,b,point(j,.62,y),shade([.245,.391,.356],.97+.035*cos(i*.54)))
   if(i>=16&&i<=19)continue // open outlet to the brook
   quad(a,b,d,c,shade([.241,.218,.165],tint))
   const edge=k=>{const p=bank(k,1.82);p[1]-=.024;return p}
   quad(c,d,edge(j),edge(i),shade([.315,.31,.199],tint))
   if(i%4===1||i===14){
    const r=.092+.034*sin(i*2),[u,h,w]=c
    for(let k=0;k<6;k++){
     const rock=t=>[u+r*cos(t*PI/3),h-.059,w+r*.83*sin(t*PI/3)]
     tri(rock(k),rock(k+1),[u+.02,h+r*.77,w],shade([.46,.448,.396],.81+.21*sin(i+k)))
    }
   }
   if(i%5===2||i===4||i===18)for(let k=0;k<8;k++){
    const t=k*2.4+i,u=c[0]+.08*cos(t),w=c[2]+.08*sin(t)
    tri([u-.018,y,w-.014],[u+.018,y,w+.014],[u+.117*cos(t),y+.23+.086*sin(k*4),w+.11*sin(t)],shade([.245,.365,.135],1+.24*sin(t)))
   }
  }
 }
 // Approximate location. Only the pale pitched canopy is clear through the tree.
 const terraceWell=[447.36,-183.12]
 function coveredWell(v,level,center=well){
  const terrace=center===terraceWell
  const {box,bar,quad,tri}=frame(center,terrace?[448.36,-183.12]:at(40.7,5.1),level(center),v)
  const wood=[.337,.242,.179],cap=[.767,.749,.691]
  const pt=(i,r,h)=>[r*cos(i*PI/10),h,r*sin(i*PI/10)]
  for(let i=0;i<20;i++){
   const j=i+1
   quad(pt(i,.69,-.38),pt(j,.69,-.38),pt(j,.69,.83),pt(i,.69,.83),shade(cap,.77+.14*cos(i*PI/10)))
   quad(pt(i,.73,.83),pt(j,.73,.83),pt(j,.73,.94),pt(i,.73,.94),stone)
   quad(pt(i,.73,.94),pt(j,.73,.94),pt(j,.54,.94),pt(i,.54,.94),cap)
   quad(pt(i,.54,.94),pt(j,.54,.94),pt(j,.54,.36),pt(i,.54,.36),felt)
   tri(pt(i,.54,.36),pt(j,.54,.36),[0,.36,0],iron)
  }
  for(const x of [-.79,.79])box(x,0,.069,.069,-.41,2.19,wood)
  bar([-.97,1.44,0],[.97,1.44,0],.084,wood)
  for(let i=0;i<4;i++){
   const edge=j=>pt(5*j+2.5,1.59,2.06)
   tri(edge(i),edge(i+1),[0,2.79,0],shade(terrace?[.22,.445,.612]:cap,.82+.13*cos(i*PI/2)))
   bar(edge(i),edge(i+1),.048,stone)
   bar(edge(i),[0,2.79,0],.027,cap)
  }
 }
 // Positions estimated from the 10 m scale and neighbouring roof centres.
 const stableWell=[159.8,-120.25],cellar=[162.85,-115.6]
 function blockedYard(x,z){
  if(Math.abs(x-privy[0])<.81&&z>privy[1]-.18&&z<privy[1]+1.61)return true
  if(z>=coopFence[0][1]&&z<=coopFence[1][1]&&Math.abs(x-461.02)<.16)return true
  if(hypot(x-pump[0],z-pump[1])<.87)return true
  if(x>450.5&&x<451.5)for(let i=1;i<homeDivider.length;i++){
   const [a,b]=homeDivider[i-1],[c,d]=homeDivider[i]
   if(z>=b&&z<=d&&Math.abs(x-a-(z-b)*(c-a)/(d-b))<.16)return true
  }
  if(x>431.1&&x<433.83&&z> -144.85&&z< -142.8)return true
  if(hypot(x-terraceWell[0],z-terraceWell[1])<1.03)return true
  if(x>334.31&&x<335.58&&z> -173.11&&z< -166.42)return true
  if(Math.abs(x-401.56)<2.02&&z> -128.74&&z< -124.45)return true
  const gx=x-garageA[0],gz=z-garageA[1],{u,w}=garageFrame
  if(Math.abs(gx*u+gz*w-1.81)<1.86&&Math.abs(gz*u-gx*w+2.525)<2.62)return true
  if(x>371.82+east882&&x<374.06+east882&&z> -159.92&&z< -156.37)return true
  if(hypot(x-well[0],z-well[1])<1.06||hypot(x-stableWell[0],z-stableWell[1])<1.07)return true
  const dx=x-cellar[0],dz=z-cellar[1]
  return Math.abs(.8*dx-.6*dz)<1.49&&Math.abs(.6*dx+.8*dz)<1.69
 }
 function stableYard(v,level){
  const green=[.117,.248,.203],metal=[.172,.167,.147],limestone=[.649,.61,.543]
  function fence(a,b,n,solid,masonry){
   const {len,pos,box,quad,bar}=frame(a,b,0,v)
   const point=(x,y)=>[x,level(pos(x,0))+y,0]
   for(let j=0;j<=n;j++){
    const x=len*j/n,y=point(x,0)[1]
    if(masonry){
     box(x,0,.153,.158,y-.24,y+1.79,limestone)
     for(let k=1;k<8;k++)box(x,0,.158,.162,y+k*.22,y+k*.22+.014,stone)
     box(x,0,.201,.201,y+1.79,y+1.88,stone)
    }else box(x,0,.044,.044,y-.18,y+(solid?1.76:1.37),solid?green:metal)
    if(!j)continue
    const l=len*(j-1)/n
    const sheet=(a,b,h,k,c)=>quad(point(a,h),point(b,h),point(b,k),point(a,k),c)
    if(solid){
     for(let k=0;k<14;k++)sheet(l+(x-l)*k/14,l+(x-l)*(k+1)/14,.056,1.73,shade(green,k%2?.94:1.03))
     for(const h of [.09,1.71])bar(point(l,h),point(x,h),.034,shade(green,.74))
    }else{
     const h=masonry?1.59:1.25
     if(masonry)sheet(l,x,-.29,.35,limestone)
     for(const k of [masonry?.4:.21,h-.14])bar(point(l,k),point(x,k),.024,metal)
     const count=Math.ceil((x-l)/.141)
     for(let i=1;i<count;i++){
      const t=l+(x-l)*i/count
      sheet(t-.015,t+.015,masonry?.34:.09,h,metal)
     }
    }
   }
  }
  fence(at(...last),bend,3,false,false)
  fence(bend,greenA,2,true,false)
  fence(greenA,greenB,2,true,false)
  fence(greenB,stoneEnd,2,false,true)
  // Retain the uneven bars on either side of a distinct two-leaf iron gate.
  const rust=[.218,.177,.144]
  function worn(a,b,n){
   const {pos,bar,quad,box,len}=frame(a,b,0,v)
   const pt=(x,h)=>[x,level(pos(x,0))+h,0]
   for(let j=0;j<n;j++){
    const l=j*len/n,r=(j+1)*len/n,y=pt(r,0)[1]
    if(j<n-1||b===ironEnd)box(r,0,.038,.038,y-.23,y+1.24+.055*sin(j*3),rust)
    for(const h of [.22,.91])bar(pt(l,h),pt(r,h-.034),.022,metal)
    for(let i=1;i<13;i++){
     const x=l+(r-l)*i/13,t=x+.047*sin(42*x),h=1.08+.061*cos(x*12)
     quad(pt(x-.012,.066),pt(x+.012,.066),pt(t+.012,h),pt(t-.012,h),shade(rust,.84+.16*sin(i)))
    }
   }
  }
  worn(stoneEnd,stableGate[0],2)
  worn(stableGate[1],ironEnd,1)
  {
   const {pos,bar,box,quad,len}=frame(...stableGate,0,v)
   const pt=(x,h)=>[x,level(pos(x,0))+h,0]
   for(const side of [1,-1]){
    const post=side===1?0:len,y=pt(post,0)[1]
    box(post,0,.067,.067,y-.33,y+1.36,metal)
    const a=post+side*.09,b=len/2-side*.024
    for(const h of [.12,1.17])bar(pt(a,h),pt(b,h),.032,metal)
    bar(pt(a,.13),pt(b,1.16),.024,rust)
    for(let i=0;i<=10;i++){
     const x=a+(b-a)*i/10,r=i===0||i===10?.023:.012
     quad(pt(x-r,.12),pt(x+r,.12),pt(x+r,1.17),pt(x-r,1.17),metal)
    }
   }
  }
  // Low wire fence running inland from the garden-side gatepost.
  for(let i=1;i<divider.length;i++){
   const {pos,bar,box,len}=frame(divider[i-1],divider[i],0,v)
   const n=Math.ceil(len/2.5)
   const pt=(x,h)=>[x,level(pos(x,0))+h,0]
   for(let j=1;j<=n;j++){
    const x=len*j/n,y=pt(x,0)[1]
    box(x,0,.037,.037,y-.21,y+.99,rust)
    for(const h of [.16,.49,.87])bar(pt(x-len/n,h),pt(x,h),.016,metal)
   }
  }
  const brick=[.829,.812,.751],wood=[.322,.25,.18]
  function yardFrame(p){return frame(p,[p[0]+.8,p[1]-.6],level(p),v)}
  {
   const {quad,tri,box,bar}=yardFrame(stableWell)
   box(0,0,.61,.58,-.47,.83,brick)
   box(0,0,.67,.64,.83,.92,stone)
   box(0,0,.49,.48,.92,.94,iron)
   for(const side of [-1,1]){
    const x=side*.88
    box(side*.58,0,.056,.065,.86,1.67,wood)
    quad([x,1.16,-.82],[x,1.16,.82],[0,2.14,.82],[0,2.14,-.82],[.355,.343,.217])
    bar([x,1.16,-.82],[x,1.16,.82],.043,wood)
    const d=side*.74
    tri([-.8,1.16,d],[.8,1.16,d],[0,2.1,d],wood)
   }
   bar([0,2.14,-.84],[0,2.14,.84],.043,metal)
  }
  {
   const {quad,box}=yardFrame(cellar)
   const mortar=[.591,.573,.519]
   box(0,0,1.22,1.37,-.63,1.24,mortar)
   // Stagger the joints on the exposed front and west return.
   for(let j=0;j<9;j++){
    const y=j*.16-.17
    for(let k=0;k<9;k++){
     const x=k*.36-(j%2)*.18
     const c=shade(brick,.89+.06*cos(3*k+j))
     for(const side of [false,true]){
      const l=side?2.74:2.44,a=Math.max(0,x),b=Math.min(l,x+.348)
      if(a>=b)continue
      const p=(t,h)=>side?[-1.225,h,t-1.37]:[t-1.22,h,-1.375]
      quad(p(a,y),p(b,y),p(b,y+.147),p(a,y+.147),side?shade(c,.83):c)
     }
    }
   }
   box(0,-1.41,.51,.037,-.28,1.22,wood)
   for(let i=0;i<8;i++)box(-.42+.12*i,-1.46,.056,.016,-.24,1.15,shade(brick,.78+.04*sin(i)))
   box(0,0,1.37,1.53,1.24,1.36,felt)
   for(const s of [-1,1])quad([s*1.26,1.25,-.32],[s*1.26,1.25,1.45],[s*1.91,-.52,2.39],[s*1.64,-.52,-.72],[.32,.345,.204])
   quad([-1.26,1.25,1.45],[1.26,1.25,1.45],[1.91,-.52,2.39],[-1.91,-.52,2.39],[.29,.32,.181])
  }
 }

 function roadside(v,level){
  drawSpring(v,level)
  stream(v,level)
  const {box,bar,quad}=frame(start,old,0,v)
  const grey=[.58,.576,.54],dark=[.389,.314,.263],silver=[.769,.76,.725]
  // Low rendered concrete retaining wall and iron bars. Break the wall at the entrances.
  function railing(a,b,gate,light,base){
   const n=gate?2:Math.ceil((b-a)/2.44),c=light?silver:dark
   const point=(t,h)=>[t,level(at(t,curb))+h*(gate&&!light?.9:1),curb]
   for(let j=0;j<=n;j++){
    const t=a+(b-a)*j/n,y=point(t,0)[1],r=gate&&j===1?.029:.06
    box(t,curb,r,r,y+(r<.05?.05:-.27),y+(gate&&!light?1.43:1.59),c)
    if(!j)continue
    const l=t-(b-a)/n
    if(base){
     const wall=(lo,hi,d,col)=>quad(...[[l,lo],[t,lo],[t,hi],[l,hi]].map(([x,h])=>[x,point(x,h)[1],curb+d]),col)
     wall(-.53,.51,-.136,[.778,.766,.713]);wall(-.53,.51,.136,grey)
     wall(.49,.55,-.152,grey)
     quad(...[[l,-.152],[t,-.152],[t,.152],[l,.152]].map(([x,d])=>[x,point(x,.55)[1],curb+d]),silver)
     for(const x of [l,t])quad([x,point(x,-.5)[1],curb-.136],[x,point(x,-.5)[1],curb+.136],[x,point(x,.55)[1],curb+.136],[x,point(x,.55)[1],curb-.136],grey)
    }
    for(const h of [base?.58:.14,1.22,1.48])bar(point(l,h),point(t,h),.027,c)
    if(gate&&!light){
     for(let k=0;k<4;k++)quad(point(l,.075+.081*k),point(t,.075+.081*k),point(t,.151+.081*k),point(l,.151+.081*k),shade(dark,.82+.06*k))
     bar(point(l,.43),point(t,.43),.033,dark)
     for(let k=0;k<3;k++){
      const ring=i=>{
       const x=l+(t-l)*(k+.5)/3+.176*cos(i*PI/8)
       const p=point(x,.875+.176*sin(i*PI/8));p[2]-=.039
       return p
      }
      for(let i=0;i<16;i++)bar(ring(i),ring(i+1),.017,[.478,.318,.245])
     }
    }
    if(gate&&light){
     bar(point(l,j===1?1.56:1.31),point(t,j===1?1.31:1.56),.031,c)
     for(let j=0;j<3;j++){
      const ring=i=>{
       const x=l+(t-l)*(j+.5)/3+.149*cos(PI*i/7),p=point(x,.851+.149*sin(PI*i/7))
       p[2]-=.047
       return p
      }
      for(let i=0;i<14;i++)bar(ring(i),ring(i+1),.015,[.47,.335,.29])
     }
    }
    const count=Math.ceil((t-l)/(light?.29:.151))
    for(let k=1;k<count;k++){
     const x=l+(t-l)*k/count,h=point(x,0)[1]
     quad([x-.015,h+(base?.54:.12),curb],[x+.015,h+(base?.54:.12),curb],[x+.015,h+(gate&&!light?1.35:1.5),curb],[x-.015,h+(gate&&!light?1.35:1.5),curb],c)
    }
   }
  }
  railing(limit,gateFrom,false,false,true)
  railing(gateFrom,gateTo,true,false,false)
  railing(gateTo,29.1,false,false,false)
  railing(29.1,29.1+span,true,false,false)
  // Light metal sections, double gate and a peaked pedestrian gate.
  const pier=([t,d],r=.07)=>{
   const h=level(at(t,d))
   if(t>left[0]-.05){
    box(t,d,.095,.095,h-.16,h+1.65,silver)
    box(t,d,.071,.071,h+1.66,h+1.77,[.871,.85,.764])
   }
   box(t,d,r,r,h-.26,h+1.63,silver)
   box(t,d,r+.018,r+.018,h+1.63,h+1.69,grey)
  }
  function panel(a,b,peak=false){
   const point=(f,h)=>{
    const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f
    return [x,level(at(x,z))+h,z]
   }
   for(const h of [.11,1.22,1.49])bar(point(0,h),point(1,h),.023,silver)
   if(peak){
    bar(point(0,1.49),point(.5,1.82),.032,silver)
    bar(point(.5,1.82),point(1,1.49),.032,silver)
    const ring=i=>point(.5+.126*cos(i*PI/8),1.588+.139*sin(i*PI/8))
    for(let i=0;i<16;i++)bar(ring(i),ring(i+1),.017,silver)
   }
   if(a[0]>=left[0]-.01){
    const n=Math.max(4,Math.round(hypot(a[0]-b[0],a[1]-b[1])/.176))
    const wire=[.635,.621,.582]
    for(let i=0;i<n;i++)for(let j=0;j<7;j++){
     const f=i/n,g=(i+1)/n,y=.13+j*.153
     const top=(f,h)=>point(f,h+.013)
     quad(point(f,y),point(g,y+.153),top(g,y+.153),top(f,y),wire)
     quad(point(g,y),point(f,y+.153),top(f,y+.153),top(g,y),wire)
    }
    for(const h of [.1,.297,1.17,1.455])bar(point(0,h),point(1,h),.033,silver)
    pier(b)
    return
   }
   const count=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.14)
   for(let i=1;i<count;i++){
    const f=i/count
    quad(point(f-.005,.12),point(f+.005,.12),point(f+.005,1.48),point(f-.005,1.48),silver)
   }
   pier(b)
  }
  for(let j=1;j<transition.length;j++)panel(transition[j-1],transition[j])
  const mid=[(left[0]+right[0])/2,(left[1]+right[1])/2]
  panel(left,mid);panel(mid,right)
  const wicketEnd=[right[0]+1.04,right[1]],split=[right[0]+2.8,right[1]]
  panel(right,wicketEnd,true);panel(wicketEnd,split);panel(split,last)
  coveredWell(v,level)
  // The orchard descends away from the road. Space the concrete posts on the
  // actual ground, using a lighter wire detail on the distant boundaries.
  for(let i=1;i<orchardLine.length;i++){
   const [a,b]=orchardLine[i-1],[x,z]=orchardLine[i],n=Math.ceil(hypot(x-a,z-b)/2.85)
   let prev
   for(let j=0;j<=n;j++){
    const t=a+(x-a)*j/n,d=b+(z-b)*j/n,y=level(at(t,d))
    if(j<n)box(t,d,.062,.062,y-.31,y+1.43,grey)
    if(j){
     const [p,q,h]=prev
     for(const k of [.16,.69,1.26])bar([p,h+k,q],[t,y+k,d],.016,dark)
     const count=i<=3?13:5
     for(let m=0;m<count;m++){
      const point=(s,k)=>[p+(t-p)*s,h+(y-h)*s+k,q+(d-q)*s]
      const l=m/count,r=(m+1)/count
      if(i<=3){
       for(let row=0;row<5;row++){
        const lo=.16+.22*row,hi=lo+.22
        quad(point(l,lo),point(r,hi),point(r,hi+.019),point(l,lo+.019),dark)
        quad(point(l,hi),point(r,lo),point(r,lo+.019),point(l,hi+.019),dark)
       }
      }else quad(point(l,.16),point(l+.027,.16),point(l+.027,1.26),point(l,1.26),dark)
     }
    }
    prev=[t,d,y]
   }
  }
 }
 // One near-field mesh in place of the two default fence panels and gate.
 function yard(v,level,winterTree){
  const {len,pos,quad,tri,bar,box}=frame(gateLeft,gateRight,0,v)
  const ground=(x,z=0)=>level(pos(x,z))
  // Level lintels and courses, with a deeper footing on the downhill end.
  const landing=Math.max(ground(0),ground(span),ground(wicket))
  const heights=posts.map((x,i)=>i<=3?landing:Math.max(landing,ground(x)))
  const ash=[.319,.317,.349]
  for(const [i,x] of posts.entries()){
   const h=ground(x),k=Math.max(heights[i],heights[i+1]??heights[i])+1.89
   box(x,0,.167,.167,h-.44,k,[.897,.871,.823])
   box(x,0,.196,.196,k,k+.059,iron)
   box(x,0,.211,.211,k+.059,k+.083,[.257,.26,.292])
   if(!i)continue
   const a=posts[i-1],b=x,A=heights[i],gate=i===2||i===3
   const band=(y,k,d,e,c)=>quad([a,A+y,d],[b,A+y,d],[b,A+k,e],[a,A+k,e],c)
   if(!gate){
    const base=Math.min(ground(a),h)-A-.32
    band(base,.39,-.11,-.11,stone)
    band(base,.39,.11,.11,stone)
    band(.39,.43,-.13,-.13,shade(stone,1.23))
    band(.43,.43,-.13,.13,stone)
    for(let row=0;row<5;row++)for(let j=0;j<6;j++){
     const p=a+(b-a)*j/6,q=p+(b-a)/6-.018,y=A+.35-row*.172
     quad([p,y-.16,-.117],[q,y-.16,-.117],[q,y,-.117],[p,y,-.117],shade(stone,.85+.18*sin(j*8+i+row*5)))
    }
   }
   const bottom=gate?.042:.425,top=1.79,steps=gate?21:16
   band(bottom,top,.014,.014,[.134,.126,.145])
   for(let j=0;j<steps;j++){
    const spacing=(top-bottom)/steps,y=bottom+j*spacing
    band(y,y+.61*spacing,-.062,-.014,ash)
    band(y+.61*spacing,y+.72*spacing,-.014,-.011,stone)
   }
   band(top-.023,top+.013,-.075,-.075,[.251,.251,.277])
   if(gate){
    const mid=(a+b)/2,y=A
    box(mid,-.051,(b-a)/2,.024,y+.04,y+.086,ash)
    if(i===2)box(mid,-.059,.032,.039,y+.046,y+1.804,iron)
    for(const x of [a+.168,b-.168])box(x,-.062,.036,.034,y+.036,y+1.804,[.243,.24,.264])
    if(i===2)for(const sign of [-1,1]){
     const c=mid+sign*.75
     box(c,-.063,.373,.015,y+.092,y+1.758,[.188,.181,.203])
     for(const dx of [-.392,.392])box(c+dx,-.067,.026,.031,y+.053,y+1.784,[.267,.264,.29])
     for(let j=0;j<7;j++){
      const dir=j%2?1:-1
      const blade=t=>[c+sign*dir*(.319-.62*t),y+.144+.157*j+.42*t+.08*sin(PI*t),-.097]
      for(let k=0;k<6;k++)bar(blade(k/6),blade((k+1)/6),.009+.017*sin((k+.5)*PI/6),ash)
     }
     for(const h of [.314,1.58])box(mid+sign*1.616,-.094,.024,.025,y+h,y+h+.119,ash)
    }
    if(i===3)box(mid-.31,-.103,.025,.031,y+.862,y+1.025,iron)
   }
  }
  // Steel canopy over the garage. Open ribs, no opaque roof.
  const top=ground(1.82)+3.03
  for(const z of [.23,2.05,3.91,5.87]){
   for(const x of [-.52,4.2])box(x,z,.039,.039,ground(x,z)-.18,top,iron)
   const rib=x=>[x,top+.42*sin(PI*(x+.52)/4.72),z]
   for(let j=0;j<10;j++)bar(rib(-.52+.472*j),rib(-.52+.472*(j+1)),.034,iron)
  }
  for(let j=0;j<=6;j++){
   const x=-.52+4.72*j/6,h=top+.42*sin(PI*j/6)
   bar([x,h,.23],[x,h,5.94],.031,iron)
  }
  for(let j=0;j<7;j++){
   const a=len*j/7,b=a+len/7
   const p=(x,z)=>[x,ground(x,z)+.057,z]
   for(let k=0;k<6;k++)quad(p(a,k),p(b,k),p(b,k+1),p(a,k+1),shade(stone,1.22+.035*(j%2)))
  }
  // Tapered evergreens by the wicket and lower orchard crowns uphill.
  function crown(x,z,y,r,h,seed,conifer){
   const ring=(i,j)=>{
    const a=i*PI/4+j*.23,s=r*(conifer?[.69,1,.96,.78,0]:[.26,.89,1,.73,0])[j]*(1+.14*sin(seed+i*9+j))
    return [x+s*cos(a),y+h*([0,.2,.46,conifer?.84:.74,1][j]+(j===4?0:.045*sin(i*3+seed))),z+s*sin(a)]
   }
   for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const a=ring(i,j),b=ring(i+1,j),c=ring(i+1,j+1),d=ring(i,j+1)
    const col=shade(conifer?[.155,.255,.135]:[.269,.374,.161],.68+j*.126+.16*sin(i*3+seed+j))
    tri(a,b,c,col)
    if(j<3)tri(a,c,d,shade(col,1.085))
   }
  }
  for(let i=0;i<7;i++){
   const x=5.62+i*1.18,z=1.62+.12*sin(4*i),y=ground(x,z)
   box(x,z,.083,.083,y-.24,y+1.1,felt)
   crown(x,z,y+.36,.98,3.22+.31*sin(i*3.88),i,true)
  }
  // Tall thuja between the tree and the pale gate at 00:37.
  const thuja=ground(40.3,2.9-curb)
  box(40.3,2.9-curb,.11,.11,thuja-.22,thuja+1.3,felt)
  crown(40.3,2.9-curb,thuja+.38,.89,5.3,8,true)
  for(const [t,z,r,h] of [[-10.2,6.14,1.38,3.58],[-15.76,8.54,2.19,7.2],[-12.8,11.69,1.48,3.2]]){
   const x=t+span,y=ground(x,z)
   if(winterTree){winterTree(v,...pos(x,z),y,h,r,Math.abs(sin(x)));continue}
   box(x,z,.104,.107,y-.3,y+h*.46,felt)
   for(let i=0;i<4;i++){
    const a=2.4*i+x,b=x+.53*r*cos(a),d=z+.53*r*sin(a),k=y+h*(.5+.078*i)
    bar([x,y+h*.27,z],[b,k,d],.091,felt)
    crown(b,d,k-h*.19,r*.75,h*.47,i+x,false)
   }
  }
  for(let i=0;i<8;i++){
   const x=span-6.79-i*.99,z=3.8+.69*sin(i*5)
   if(winterTree){winterTree(v,...pos(x,z),ground(x,z),1.3,.8,i/8,true);continue}
   crown(x,z,ground(x,z)-.12,.84,1.16+.37*sin(i*4),i,false)
  }
 }
 return {haiovaFront,garage897,garagePlan,laneTrees,clippedRoof797,yellowRoof,orchardGable,filmFence,panorama,panoramaWall,yellowFence,brickFence,fieldFence,haiovaPoles,inDrive,stableYard,stableGates,well,stableWell,cellar,blockedYard,house,yard,hill,align,frontage,roadside,extra,trees,spring,brook,bed,rectangle}
})()
