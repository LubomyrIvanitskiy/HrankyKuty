// Street survey, 06:27–09:05. Coordinates in local metres. Equipment and
// street furniture dimensions are estimates, anchored to the decoded road.
const {hypot,min,max,abs,cos,sin,PI}=Math
const blue=0x4288ae,red=0xb14330,green=0x397b65,iron=0x424644,wood=0x905839
function kit([x,z],dx,dz,ground,quad,tri){
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 function p(u,v,h){
  const [a,b]=at(u,v)
  return [a,ground(a,b)+h,b]
 }
 function slab(l,r,b,t,h,c){
  quad(p(l,b,h),p(l,t,h),p(r,t,h),p(r,b,h),c)
 }
 function box(l,r,b,t,h,k,c){
  slab(l,r,b,t,k,c)
  for(const u of [l,r])quad(p(u,b,h),p(u,t,h),p(u,t,k),p(u,b,k),c,1,.74)
  for(const v of [b,t])quad(p(l,v,h),p(r,v,h),p(r,v,k),p(l,v,k),c,1,.88)
 }
 function tube(a,b,r,c,n=5){
  const [u,h,v]=a.map((q,i)=>b[i]-q),s=hypot(u,v),l=hypot(s,h)
  if(l<.001)return
  const i=s?[v/s,0,-u/s]:[1,0,0],j=[h*i[2]/l,s/l,-h*i[0]/l]
  function ring(q,k){const t=k*2*PI/n;return q.map((f,m)=>f+r*(cos(t)*i[m]+sin(t)*j[m]))}
  for(let k=0;k<n;k++)quad(ring(a,k),ring(a,k+1),ring(b,k+1),ring(b,k),c,1,.83+.16*sin(k))
 }
 return {at,p,slab,box,tube}
}
// Time interpolation puts the car near (-2679,347) at 07:28.
// Prefer a mapped playground. Otherwise look for a clear patch in the yard.
export function placeYard(rows,roadAt,inside){
 const candidates=[],blocks=[]
 for(const [kind,,,,p] of rows){
  if(kind==='playground')candidates.push(p.reduce(([x,z],[a,b])=>[x+a/p.length,z+b/p.length],[0,0]))
  if(kind==='b'&&p.some(([x,z])=>hypot(x+2679,z-347)<105))blocks.push(p)
 }
 const d=([x,z])=>hypot(x+2679,z-347)
 const options=candidates.filter(p=>d(p)<47).sort((a,b)=>d(a)-d(b))
 for(const k of [0,5,-5,10,-10,15,-15])for(const v of [13,17,21,-14,-18])
  options.push([-2679+.65*v-.76*k,347+.76*v+.65*k])
 const fits=([x,z])=>{
  for(let a=-6;a<=6;a+=2)for(let b=-4;b<=4;b+=2){
   const u=x-.76*a+.65*b,v=z+.65*a+.76*b
   if(roadAt(u,v,1)||blocks.some(poly=>inside(poly,u,v)))return false
  }
  return true
 }
 const center=options.find(fits)
 return center?['yard','',0,0,[center]]:['skip','',0,0,[]]
}
export function yard(center,ground,quad,tri,detail,roadAt){
 const {at,p,box,tube,slab}=kit(center,.7599,-.65,ground,quad,tri)
 const bar=(a,b,c,r=.045)=>tube(p(...a),p(...b),r,c)
 if(!detail){
  for(let i=-6;i<6;i++)for(let j=-4;j<4;j++)
   slab(i,i+1,j,j+1,.11,[0xab956e,0xad976f,0xa99370][(i+j+12)%3])
  for(const a of [-2,-.5])for(const b of [-.68,.68]){
   bar([a,b,.04],[a,b,2.85],blue,.07)
  }
  box(-2.05,-.45,-.7,.7,1.31,1.45,wood)
  for(const s of [-1,1]){
   quad(p(-2.28,.91*s,2.74),p(-.22,.91*s,2.74),p(-.22,0,3.55),p(-2.28,0,3.55),green,1,s===1?.8:1)
   bar([-2,s*.68,2.14],[-.5,s*.68,2.14],red,.06)
  }
  const ramp=[[-.5,1.45],[0,1.4],[1.9,.47],[2.45,.35]]
  for(let i=1;i<ramp.length;i++){
   const [a,h]=ramp[i-1],[b,k]=ramp[i]
   quad(p(a,-.47,h),p(a,.47,h),p(b,.47,k),p(b,-.47,k),0xbabec0)
   for(const v of [-.47,.47])quad(p(a,v,h),p(a,v,h+.17),p(b,v,k+.17),p(b,v,k),blue)
  }
  for(const u of [3.35,5.55])bar([u,-.5,.04],[u,-.5,2.5],blue,.068)
  bar([3.3,-.5,2.5],[5.6,-.5,2.5],green,.07)
  for(const u of [4.12,4.78])bar([u,-.5,2.5],[u,-.5,.56],iron,.024)
  box(4.06,4.84,-.7,-.3,.51,.59,red)
  // Mature trees behind the slide, with open branching below the canopy.
  for(const [u,v,h] of [[-8,5,11],[-5,7,13],[-1,9,12],[7,5,10],[9,1,12],[-9,-1,10]]){
   if(roadAt?.(...at(u,v),3.8))continue
   const trunk=p(u,v,0),P=(x,y,z)=>[trunk[0]+x,trunk[1]+y,trunk[2]+z]
   const wood=0x51483c
   const lean=.28*sin(u),fork=P(lean,h*.31,.12)
   tube(P(0,-.24,0),fork,.21,wood,7)
   tube(fork,P(lean*1.25,h*.71,.15),.124,wood,6)
   for(let i=0;i<5;i++){
    const a=2.4*i+u,dx=sin(a),dz=cos(a)
    const tip=P(dx*1.67,h*(.64+i*.04),dz*1.64)
    const start=P(lean,h*(.31+i*.053),.12)
    const elbow=P(dx*.9+lean,h*(.48+i*.05),dz*.64)
    tube(start,elbow,.093,wood)
    tube(elbow,tip,.069,wood)
    for(let k=0;k<3;k++){
     const b=a+1.3*k-1.2
     const end=P(dx*.98+sin(b)*1.5,h*(.52+i*.052+.07*k),dz*.74+cos(b)*1.75)
     tube(elbow,end,.042,wood,4)
     for(const j of [-1,1])tube(end,[end[0]+sin(b+j)*.86,end[1]+.72,end[2]+cos(b+j)],.019,wood,3)
    }
    tube(tip,P(dx*2.32,h*.92,dz*2.39),.053,wood)
    for(let j=0;j<6;j++){
     const ring=k=>P(dx*1.8+1.65*sin(k*PI/3),h*(.73+i*.041),dz*1.85+1.63*cos(k*PI/3))
     tri(tip,ring(j),ring(j+1),0x344637,1,.74+.05*j)
     tri(ring(j),ring(j+1),P(dx*1.67,h*(.93+i*.038),dz*1.8),i%2?0x617044:0x4b623c,1,.74+.055*j)
    }
   }
  }
  // Arched climbing ladder
  const arc=(i,v)=>p(-2.7+1.55*cos(i*PI/14),v,.12+1.37*sin(i*PI/14))
  for(let i=1;i<=14;i++){
   for(const v of [-2.85,-1.85])tube(arc(i-1,v),arc(i,v),.044,blue)
   tube(arc(i,-2.85),arc(i,-1.85),.032,i%2?red:0xd3cbae)
  }
  for(let u=-6;u<=6;u+=2)bar([u,3.9,0],[u,3.9,1.4],iron)
  for(const h of [.35,1.2])bar([-6,3.9,h],[6,3.9,h],iron)
 }else{
  for(let u=-6;u<=6;u+=.17)bar([u,3.9,.25],[u,3.9,1.33],iron,.017)
  for(const v of [-.48,.48])bar([-3.1,v,.14],[-2,v,1.5],red)
  for(let i=0;i<6;i++)bar([-3+i*.18,-.48,.28+i*.21],[-3+i*.18,.48,.28+i*.21],blue)
  for(const v of [-.68,.68])for(let i=1;i<8;i++)bar([-2+i*.19,v,1.45],[-2+i*.19,v,2.14],red,.022)
  for(const x of [-4,2]){
   for(const u of [x-.8,x+.8]){
    box(u-.07,u+.07,2.3,2.78,.1,.52,iron)
    bar([u,2.72,.46],[u,2.87,1.09],iron)
   }
   for(let i=0;i<3;i++){
    box(x-1,x+1,2.3+.16*i,2.44+.16*i,.52,.59,wood)
    box(x-1,x+1,2.75+.04*i,2.82+.04*i,.7+.14*i,.815+.14*i,wood)
   }
  }
 }
}
const controls=[[-2456,277],[-2539,344],[-2597,277],[-2782,435],[-2821,390],[-2855,418],[-2839,560]]
function along(x,z,dx,dz){
 for(let i=1;i<controls.length;i++){
  const [a,b]=controls[i-1],u=controls[i][0]-a,v=controls[i][1]-b,L=hypot(u,v)
  if(abs(dx*u+dz*v)<.92*L)continue
  const t=max(0,min(1,((x-a)*u+(z-b)*v)/L**2))
  if(hypot(x-a-u*t,z-b-v*t)<7)return i
 }
 return 0
}
function stencil(p,t,quad){
 // ШКОЛА, seen at 08:58. Each stroke follows the road grade.
 const glyphs=[['0682','17'],['06','42','48'],['02860'],['618'],['618','35']]
 glyphs.forEach((lines,i)=>{
  const pt=n=>[(i-2)*.82+(n%3-1)*.27,t+(1-Math.floor(n/3))*.85]
  for(const line of lines)for(let j=1;j<line.length;j++){
   const [a,b]=pt(+line[j-1]),[c,d]=pt(+line[j]),L=hypot(a-c,b-d)
   const u=(b-d)*.058/L,v=(c-a)*.058/L
   quad(...[[a+u,b+v],[a-u,b-v],[c-u,d-v],[c+u,d+v]].map(([m,n])=>p(n,-m,.18)),0xe2ded1)
  }
 })
}
export function street([[x,z],[u,v]],w,ground,quad,tri,detail,roadAt){
 if(w<1.75||max(x,u)<-2870||min(x,u)>-2430||min(z,v)>580||max(z,v)<255)return
 const L=hypot(u-x,v-z)
 if(L<.2)return
 let dx=(u-x)/L,dz=(v-z)/L
 if(dz<0){x=u;z=v;dx=-dx;dz=-dz}
 const {at,p,box,tube,slab}=kit([x,z],dx,dz,ground,quad,tri)
 const clear=(s,h,m=0)=>!roadAt(...at(s,h),m)
 if(!detail&&z<=507&&z+dz*L>507&&dz>.9&&abs(x+2845+(507-z)*dx/dz)<5)stencil(p,(507-z)/dz,quad)
 let last
 for(let a=0;a<L;a+=2){
  const b=min(a+2,L),t=(a+b)/2,[X,Z]=at(t,0),k=along(X,Z,dx,dz)
  if(!k||b-a<.08)continue
  const seed=abs(Math.sin(X*9+Z*13)),side=seed>.55?1:-1
  if(detail&&seed>.8&&b-a>1){
   const h=side*w*.63
   slab(a+.14,b-.16,h-.38,h+.35,.151,seed>.95?0x5a5b59:0x747370)
   for(let i=0;i<3;i++){
    const c=a+i*.23,d=h-.23+.19*i
    quad(p(c,d,.16),p(c+.022,d-.013,.16),p(c+.25,d+.18,.16),p(c+.23,d+.19,.16),0x484745)
   }
  }
  for(const s of [-1,1]){
   const edge=s*w
   if(!clear(t,edge+s*.42))continue
   if(!detail){
    slab(a,b,edge,edge+s*.85,.135,0x978977)
    box(a,b-.018,edge,edge+s*.18,.1,.26,seed>.7?0xaaa395:0x97928b)
    if(k===6)slab(a,b,edge-s*.29,edge-s*.18,.166,0xdad7cb)
    if(w<3.5&&clear(t,edge+s*1.6))slab(a,b,edge+s*.85,edge+s*2.24,.19,seed>.8?0xada698:0xa49c8e)
    continue
   }
   if(clear(t,edge+s*1.7)){
    slab(a,a+.025,edge+s*.86,edge+s*2.23,.2,0x6f6b64)
    if(seed>.94&&s===side){
     const d=edge-s*.28
     slab(t-.3,t+.3,d-.19,d+.19,.17,iron)
     for(let j=-3;j<=3;j++)slab(t+j*.075,t+j*.075+.032,d-.16,d+.16,.177,0x77726a)
    }
   }
   const f=edge+s*2.6
   if(!clear(t,f,.65)||!clear(a,f,.35)||!clear(b,f,.35))continue
   if(k===3&&Z>300&&Z<388||k===2&&Z<316||k===6&&Z<498){
    box(a,b,f-.15,f+.15,0,.44,0x89867d)
    box(a,b-.015,f-.19,f+.19,.44,.51,0xbfb8a7)
    box(a,a+.12,f-.08,f+.08,.5,1.12,iron)
    for(const h of [.64,1.04])tube(p(a,f,h),p(b,f,h),.025,iron,4)
    if(seed<.8)box(a,b,f+.19*s,f+.75*s,.25,.88+seed*.31,0x515d35)
   }
  }
  if(detail||a<3||b>L-2||Math.floor((a+9)/28)===Math.floor((b+9)/28))continue
  const d=w+.6
  if(!clear(t,d,.28))continue
  const top=p(t,d,7.6)
  tube(p(t,d,-.15),top,.115,0x918f87,7)
  tube(p(t,d,0),p(t,d,1.05),.13,0xd4cec0)
  tube(p(t,d,6.58),p(t,d-1.3,7.17),.055,iron)
  box(t-.14,t+.14,d-1.84,d-1.18,7.05,7.22,0xc9c6b9)
  if(last&&t-last<35)for(const offset of [0,.29]){
   const cable=q=>{const a=p(last,d+offset,7.36),b=p(t,d+offset,7.36);return a.map((v,i)=>v+(b[i]-v)*q-(i===1?1.9*q*(1-q):0))}
   for(let i=0;i<8;i++)tube(cable(i/8),cable((i+1)/8),.021,iron,3)
  }
  last=t
 }
}
