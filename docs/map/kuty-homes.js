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
  const stable=index===262,big=index===740,neighbor=index===925,cottage=index===553,barn=index===790,rotate=neighbor||cottage||barn
  // Model from the gable visible behind the thuja row. Keep the editor's
  // survey wall order (road first), even though the gable is wall 3.
  if(rotate)p=[p[3],p[0],p[1],p[2]]
  // The rear survey corners are offset by about 30 cm. Shear the roof with the walls.
  const a=p[1][0]-p[0][0],b=p[1][1]-p[0][1],dx=p[2][0]-p[1][0],dz=p[2][1]-p[1][1]
  const skew=(a*dx+b*dz)/(a*dz-b*dx)
  const {len:L,u,w,quad,tri,bar,box}=frame(p[0],p[1],base,v,skew)
  const H=stable?2.84:barn?3.36:cottage?3.58:big?5.05:neighbor?3.86:2.86,S=stable?.34:barn?.24:cottage?.56:big?1.16:neighbor?.52:-.15,D=(a*dz-b*dx)/L
  const plaster=stable?[.566,.379,.273]:barn?[.705,.683,.625]:cottage?[.625,.608,.584]:big?[.906,.906,.916]:neighbor?[.727,.689,.638]:[.824,.799,.738],roof=stable?[.306,.279,.248]:barn?[.476,.306,.225]:cottage?[.355,.345,.348]:big?[.29,.286,.30]:neighbor?[.37,.272,.236]:[.263,.242,.222]
  const front=light(w,-u)
  // Trace the actual survey polygon, including the stepped garden-side return of No. 585.
  const local=p.map(([x,z])=>[(x-p[0][0])*u+(z-p[0][1])*w,(z-p[0][1])*u-(x-p[0][0])*w])
  for(const corner of local)corner[0]-=skew*corner[1]
  function wall(i){
   const [x,z]=local[i],[X,Z]=local[(i+1)%p.length],len=hypot(X-x,Z-z)
   const a=(X-x)/len,b=(Z-z)/len,l=light(b*u+a*w,b*w-a*u)
   const at=(t,h,r=0)=>[x+a*t+b*r,h,z+b*t-a*r]
   const plane=(t,k,y,h,r,c,out)=>quad(at(t,y,r),at(k,y,r),at(k,h,r),at(t,h,r),c,out)
   plane(0,len,bottom-base,S,0,shade(big?[.305,.306,.319]:(neighbor?[.37,.45,.51]:stone),l))
   plane(0,len,S,H,0,shade(plaster,l))
   plane(0,len,S-.074,S,.021,iron,near)
   plane(0,len,S,S+.046,.024,shade(white,l),near)
   if(i%2)for(let j=0;j<5;j++)plane(0,len,H-.07*(j+1),H-.07*j,.009,shade(plaster,l*(.63+.075*j)),near)
   function windowAt(t,y,width,h,door=false){
    const first=v.length/21,r=width/2,A=t-r,B=t+r
    const frame=shade(big||cottage?white:[.64,.54,.408],l),trim=shade(big?[.297,.292,.304]:felt,l)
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
   if(big&&i===3){
    for(const d of [3.32,9.37])windowAt(len-d,2.14,1.94,1.93)
    windowAt(len-3.32,-.66,1.25,1.19)
   }
   // 00:37–41. The long side of the outbuilding overlooks the yard.
   if(stable){
    if(i===3){
     // Yard elevation at 00:48. Timber below the eaves, small high openings.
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
     windowAt(len*.24,-.1,1.02,2.36,true)
     for(const t of [.51,.805])windowAt(len*t,.94,1.51,1.47)
    }
    if(i===0)windowAt(len*.77,.94,1.32,1.47)
    return
   }
   if(neighbor){
    if(i===0)for(const t of [.37,.61])windowAt(len*t,.81,1.07,1.94)
    if(i===1){
     for(const t of [.19,.46])windowAt(len*t,.88,1.38,1.54)
     windowAt(len*entrance,-.23,1.14,2.49,true)
     plane(0,len,H-.15,H-.04,.17,shade(white,.8),near)
     for(let j=1;j<=3;j++)box(L+.16*j,len*entrance,.094,.77,-.94,-.21-.135*j,stone,near)
    }
    return
   }
   if(!big&&i===0)for(const t of [.27,.73])windowAt(len*t,.24,1.18,1.45)
   if(!big&&i===3)for(const t of [.28,.72])windowAt(len*t,.51,1.18,1.45)
  }
  for(let i=0;i<p.length;i++)wall(i)
  const M=L/2,R=stable?1.73:barn?2.36:cottage?3.04:big?4.25:neighbor?3.23:2.43,hip=big?2.2:neighbor?1.18:0,over=big?.57:.36
  const peak=H+R,y=x=>peak-Math.abs(x-M)*R/M
  for(const d of [0,D]){
   const c=shade(big?plaster:felt,d? .77:front)
   if(hip)quad([0,H,d],[L,H,d],[M+hip,y(M+hip),d],[M-hip,y(M-hip),d],c)
   else tri([0,H,d],[L,H,d],[M,peak,d],c)
   if(!hip)for(let j=.06;j<L;j+=.145){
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
 // the garage and the yard respectively. Keep their entrance positions.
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
  if(courts?.footways){
   trimEntrance(courts.pads[courts.footways[422]],...garage)
   trimEntrance(courts.pads[courts.footways[295]],...yard)
  }
  brickRuns.set(garage[0],'garage')
  brickRuns.set(yard[0],'yard')
  const spans=[[ironEnd,garage[0]],[garage[1],yard[0]],[yard[1],tail[1]]]
  const replaced=new Set([169.114,175.919,181.673,187.942])
  streets.fronts=streets.fronts.filter(([[x,z]])=>!(replaced.has(x)&&z< -130&&z> -143))
  for(const span of spans){
   brickRuns.set(span[0],'wall')
   streets.fronts.push(span)
  }
 }
 function brickFence(a,b,v,level){
  const kind=brickRuns.get(a)
  if(!kind)return false
  const {len,pos,box,bar,quad}=frame(a,b,0,v)
  const metal=[.158,.146,.143],clay=[.495,.365,.278],cap=[.34,.315,.29]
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
  const gate=kind!=='wall',n=gate?2:Math.round(len/2.65)
  if(!gate&&a!==ironEnd)pier(0)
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
   const high=t=>h(t)+1.61+(kind==='yard'?.27*sin(PI*t/len):.085*sin(PI*(t-l)/(r-l)))
   const pt=(t,y)=>[t,y,0]
   bar(pt(l,low(l)),pt(r,low(r)),.029,metal)
   if(gate){
    for(const t of [l+.024,r-.024])box(t,0,.023,.032,low(t),high(t),metal)
    const band=kind==='garage'?.95:.32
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
 const haiovaPoles=[at(-3.8,-3.39),at(12.9,-3.39),[141,-115.55],[166.2,-133.15],[193,-147.66]]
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
 // Wall 0 faces the road. Keep the doorway at the same fraction of that wall.
 const entrance=.826
 let doorstep
 function rectangle(data,pitchedRoof){
  // Keep all four original hranky.json corners, reversing only the winding
  // for the facade and roof builder. The gate does not determine the footprint.
  const [a,b,c,d]=data.houses[925][0]
  const outline=[a,d,c,b].map(([x,z])=>[x,z,0])
  const x=a[0]+(d[0]-a[0])*entrance-start[0],z=a[1]+(d[1]-a[1])*entrance-start[1]
  doorstep=[x*u+z*w,z*u-x*w]
  const [,nodes,faces]=pitchedRoof([4,outline],1,'half')
  data.forms[925]=[4,[...outline,...nodes.slice(4)],faces.map(i=>i<4?(i+1)%4:i)]
  // Use the same ridge direction in the overview and the street mesh.
  for(const id of [553,790,262]){
   const form=data.forms[id]
   if(!form||form[0]!==4)continue
   const axis=id===262?1:0
   const [,nodes,faces]=pitchedRoof(form,axis,'gable')
   data.forms[id]=[4,[...form[1].slice(0,4),...nodes.slice(4)],faces.map(i=>i<4?(i+axis)%4:i)]
   data.pitches[id]=[axis,'gable',1]
  }
  data.pitches[925]=[1,'half',1]
  delete data.wings[925]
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
 function align(streets,courts){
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
   if(pad(925)&&doorstep)pad(925)[2]=path([doorstep,[entry,curb]],.6)
   if(pad(684))pad(684)[2]=path([[16.1,12.9],[15.4,9.25],[12.65,9.25],[12.65,-1.46],[entry,-1.46]],.43)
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
 function coveredWell(v,level){
  const {box,bar,quad,tri}=frame(well,at(40.7,5.1),level(well),v)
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
   tri(edge(i),edge(i+1),[0,2.79,0],shade(cap,.82+.13*cos(i*PI/2)))
   bar(edge(i),edge(i+1),.048,stone)
   bar(edge(i),[0,2.79,0],.027,cap)
  }
 }
 // Positions estimated from the 10 m scale and neighbouring roof centres.
 const stableWell=[159.8,-120.25],cellar=[162.85,-115.6]
 function blockedYard(x,z){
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
  const grey=[.58,.576,.54],dark=[.213,.205,.186],silver=[.717,.73,.712]
  // Low rendered concrete retaining wall and iron bars. Break the wall at the entrances.
  function railing(a,b,gate,light,base){
   const n=gate?2:Math.ceil((b-a)/2.44),c=light?silver:dark
   const point=(t,h)=>[t,level(at(t,curb))+h,curb]
   for(let j=0;j<=n;j++){
    const t=a+(b-a)*j/n,y=point(t,0)[1],r=gate&&j===1?.029:.06
    box(t,curb,r,r,y+(r<.05?.05:-.27),y+1.59,c)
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
    }
    if(gate&&light)bar(point(l,j===1?1.56:1.31),point(t,j===1?1.31:1.56),.031,c)
    const count=Math.ceil((t-l)/(light?.29:.151))
    for(let k=1;k<count;k++){
     const x=l+(t-l)*k/count,h=point(x,0)[1]
     quad([x-.015,h+(base?.54:.12),curb],[x+.015,h+(base?.54:.12),curb],[x+.015,h+1.5,curb],[x-.015,h+1.5,curb],c)
    }
   }
  }
  railing(limit,gateFrom,false,false,true)
  railing(gateFrom,gateTo,true,false,false)
  railing(gateTo,29.1,false,false,false)
  railing(29.1,29.1+span,true,true,false)
  // Light metal sections, double gate and a peaked pedestrian gate.
  const pier=([t,d],r=.07)=>{
   const h=level(at(t,d))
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
  const ash=[.216,.219,.227]
  for(const [i,x] of posts.entries()){
   const h=ground(x),k=Math.max(heights[i],heights[i+1]??heights[i])+1.89
   box(x,0,.167,.167,h-.44,k,[.897,.871,.823])
   box(x,0,.196,.196,k,k+.059,iron)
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
   band(gate?.08:.425,1.79,0,0,iron)
   for(let j=gate?0:3;j<15;j++){
    const y=.08+.114*j
    band(y,y+.082,-.062,-.014,ash)
    band(y+.082,y+.097,-.014,-.01,stone)
   }
   if(gate){
    const mid=(a+b)/2,y=A
    if(i===2)box(mid,0,.032,.075,y+.053,y+1.8,iron)
    for(const sign of [-1,1]){
     const t=mid+sign*(i===2?1.23:.18)
     for(let j=0;j<4;j++){
      const k=y+.38+j*.286
      bar([t-.16*sign,k+.15,-.084],[t+.145*sign,k-.14,-.084],.029,[.663,.67,.654])
     }
    }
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
 return {brickFence,fieldFence,haiovaPoles,inDrive,stableYard,stableGates,well,stableWell,cellar,blockedYard,house,yard,hill,align,frontage,roadside,extra,trees,spring,brook,bed,rectangle}
})()
