// Street furniture and planting shared by the surveyed sections.
// Every helper takes t={ground,quad,tri,detail} first and world metres after it.
// Base pieces are drawn in the far pass (detail=false), small ones in the near pass.
const {sin,cos,hypot,min,max,abs,ceil,PI}=Math
// Each tree, bush, hedge, fence, pole, sign, kiosk and bin shelter is an object of zones/rozdil.json. Its drawing asks first:
// t.thing(kind,[x,z],{species,height,width,line}) is true when the thing does not stand in the shown year or somebody
// changed it. Then nothing is drawn and nothing is solid. A section with a tree of its own shape starts it the same way:
//  if(!(t=own(t,'tree',o,{species:'spruce',height:h,width:2*r})))return
// What a thing draws inside itself is its part and does not ask again.
// It may also answer {at,height,width,turn}: somebody moved, turned or stretched the thing. Then the same drawing is made
// and its points are carried over, so colours and details stay.
export function own(t,kind,at,about){
 if(!t.thing)return t
 const is=t.thing(kind,at,about)
 return is===true?null:is?{...moved(t,at,about,is),thing:null}:{...t,thing:null}
}
function moved(t,[x,z],{height,width,line},is){
 const a=(is.turn||0)*PI/180,c=cos(a),s=sin(a),k=is.height/height,w=line&&is.width/width||1
 const [p,q]=line?[line[0],line.at(-1)]:[],L=line?hypot(q[0]-p[0],q[1]-p[1]):0,along=L>1&&[(q[0]-p[0])/L,(q[1]-p[1])/L]
 // A fence follows the land under each of its points, anything else stands on one.
 const foot=t.ground(x,z),step=t.ground(...is.at)
 const put=v=>{
  let u=v[0]-x,o=v[2]-z
  if(along){const d=(u*along[0]+o*along[1])*(w-1);u+=along[0]*d;o+=along[1]*d}else{u*=w;o*=w}
  const X=is.at[0]+u*c+o*s,Z=is.at[1]-u*s+o*c
  return [X,line?t.ground(X,Z)+(v[1]-t.ground(v[0],v[2]))*k:step+(v[1]-foot)*k,Z]
 }
 return {...t,tri:(a,b,c,...ink)=>t.tri(put(a),put(b),put(c),...ink),quad:(a,b,c,d,...ink)=>t.quad(put(a),put(b),put(c),put(d),...ink)}
}
// How long a fence is from end to end. One that closes into a ring counts from side to side.
export const span=p=>{const L=hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1]);return L>1?L:max(...[0,1].map(k=>max(...p.map(q=>q[k]))-min(...p.map(q=>q[k]))))}
// The name of a thing by its kind and place. zones/rozdil.json has one row for each.
export const thingKey=(kind,[x,z])=>kind+Math.round(x*10)+','+Math.round(z*10)
const middle=p=>{const a=p[0],b=p.at(-1);return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
export const shade=(c,k)=>((c>>16)*k&255)<<16|((c>>8&255)*k&255)<<8|(c&255)*k&255
// Oriented box. o=[x,z] centre, dir=[dx,dz] its long axis, y0/y1 above the ground at o.
export function box(t,[x,z],[dx,dz],len,wid,y0,y1,color,top=color){
 const l=hypot(dx,dz)||1,y=t.ground(x,z);dx/=l;dz/=l
 const p=(a,b,h)=>[x+dx*a-dz*b,y+h,z+dz*a+dx*b],a=len/2,b=wid/2
 for(const [q,r,k] of [[[-a,-b],[a,-b],.8],[[a,-b],[a,b],.92],[[a,b],[-a,b],.86],[[-a,b],[-a,-b],.74]])
  t.quad(p(...q,y0),p(...r,y0),p(...r,y1),p(...q,y1),color,1,k)
 t.quad(p(-a,-b,y1),p(a,-b,y1),p(a,b,y1),p(-a,b,y1),top,1,1)
}
export function tube(t,a,b,r,color,n=6,r2=r){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=hypot(d[0],d[2])||1,l=hypot(...d)||1
 const flat=hypot(d[0],d[2])<1e-6,u=flat?[1,0,0]:[d[2]/m,0,-d[0]/m],v=flat?[0,0,1]:[-d[0]*d[1]/(l*m),m/l,-d[2]*d[1]/(l*m)]
 const at=(p,i,s)=>p.map((q,j)=>q+s*(u[j]*cos(i*2*PI/n)+v[j]*sin(i*2*PI/n)))
 for(let i=0;i<n;i++)t.quad(at(a,i,r),at(a,i+1,r),at(b,i+1,r2),at(b,i,r2),color,1,.78+.2*sin(i*2*PI/n))
}
const up=(t,[x,z],h)=>[x,t.ground(x,z)+h,z]
// Concrete pole. arm=[dx,dz] adds a street light reaching that way.
export function pole(t,o,{h=8,color=0x9a978f,arm,white=false}={}){
 if(!(t=own(t,'thing',o,{species:'pole',height:h})))return
 if(t.detail)return
 tube(t,up(t,o,-.2),up(t,o,h),.13,color,7,.09)
 if(white)tube(t,up(t,o,0),up(t,o,1.5),.15,0xe4e2da,7)
 if(arm){const l=hypot(...arm)||1,e=[o[0]+arm[0]/l*1.5,o[1]+arm[1]/l*1.5],y=t.ground(...o)
  tube(t,[o[0],y+h-.2,o[1]],[e[0],y+h+.35,e[1]],.04,0x5f625f,5);box({...t,ground:()=>y+h+.25},e,arm,.7,.25,0,.14,0xc9c9c2)}
}
// Sagging wires between consecutive points.
export function wires(t,pts,{h=7.6,count=2,gap=.3,sag=.5}={}){
 if(t.detail)return
 for(let i=1;i<pts.length;i++)for(let k=0;k<count;k++){
  const a=up(t,pts[i-1],h-k*gap),b=up(t,pts[i],h-k*gap),f=q=>a.map((v,j)=>v+(b[j]-v)*q-(j===1?4*sag*q*(1-q):0))
  for(let q=0;q<6;q++)tube(t,f(q/6),f((q+1)/6),.018,0x3a3d3c,3)
 }
}
// Fence along a polyline. type: 'bars' (metal pickets), 'solid' (sheet metal or boards), 'concrete', 'mesh'.
export function fence(t,pts,{type='bars',h=1.6,color=0x777c7b,base=0,post=2.5,postColor=color}={}){
 if(!(t=own(t,'fence',middle(pts),{species:type,height:h,width:span(pts),line:pts})))return
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b);if(L<.1)continue
  const n=max(1,ceil(L/post)),dir=[c-a,d-b],P=q=>[a+(c-a)*q,b+(d-b)*q]
  for(let j=0;j<=n;j++)if(!t.detail)box(t,P(j/n),dir,.12,.12,-.2,h+.05,postColor)
  for(let j=0;j<n;j++){
   const s=P(j/n),e=P((j+1)/n),y=(p,k)=>up(t,p,k)
   const strip=(k,K,col,z=1)=>t.quad(y(s,k),y(e,k),y(e,K),y(s,K),col,1,z)
   if(!t.detail){
    if(base)strip(-.3,base,0x9a958a)
    if(type==='solid'||type==='concrete')strip(base-.1,h,color,.92)
    else {strip(h-.14,h-.08,color);strip(base+.15,base+.21,color)}
   }else if(type==='bars'){
    const m=max(2,Math.round(L/n/.16));for(let q=1;q<m;q++){const g=P((j+q/m)/n),w=.012/L;t.quad(y(P((j+q/m)/n-w),base+.05),y(P((j+q/m)/n+w),base+.05),y(P((j+q/m)/n+w),h),y(P((j+q/m)/n-w),h),color,1,.9)}
   }else if(type==='solid'){
    const m=Math.round(L/n/.35);for(let q=1;q<m;q++)box(t,P((j+q/m)/n),dir,.03,.05,base,h,shade(color,.86))
   }else if(type==='mesh'){
    // Chain link: two sets of slanted wires.
    const H=h-base-.1,m=max(2,Math.round(L/n/.42)),w=.007,at=(q,k)=>{const p=P((j+q)/n);return [p[0],t.ground(...p)+k,p[1]]}
    for(let q=-Math.ceil(H/.42);q<m;q++)for(const f of [0,1]){
     const A=max(0,q/m),B=min(1,(q+H/.42)/m),u=base+.05+(A*m-q)*.42,v=base+.05+(B*m-q)*.42,g=c=>f?1-c:c
     if(B>A)t.quad(at(g(A),u-w),at(g(B),v-w),at(g(B),v+w),at(g(A),u+w),color,1,.95)
    }
   }
  }
 }
}
const wob=(x,z,i)=>.5+.5*sin(x*12.9+z*78.2+i*37.7)
// Random numbers fixed by position, so that both passes see the same plant.
function dice(x,z,k=0){
 let q=1+Math.floor(1e9*abs(sin(x*12.9898+z*78.233+k*37.719)))
 return ()=>(q=q*16807%2147483647)/2147483647
}
// Tapered limb with n sides, closed to a point when v is 0.
function limb(tri,a,b,w,v,n,color,lit=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1,m=hypot(dx,dz)
 const u=m>1e-6?[dz/m,0,-dx/m]:[1,0,0],q=m>1e-6?[-dx*dy/(l*m),m/l,-dz*dy/(l*m)]:[0,0,1]
 let A,B
 for(let i=0;i<=n;i++){
  const c=cos(i*2*PI/n),s=sin(i*2*PI/n),x=u[0]*c+q[0]*s,y=q[1]*s,z=u[2]*c+q[2]*s
  const C=[a[0]+x*w,a[1]+y*w,a[2]+z*w],D=v?[b[0]+x*v,b[1]+y*v,b[2]+z*v]:b
  if(i){const k=lit*(.78+.2*sin((i-.5)*2*PI/n));tri(A,C,B,color,1,k);if(v)tri(B,C,D,color,1,k)}
  A=C;B=D
 }
}
// Twig: one tapering triangle from p along (x,y,z), turned at random so that
// some of them face the viewer from every side.
function twig(tri,p,x,y,z,w,color,lit,rnd){
 const a=rnd()-.5,b=rnd()*.5-.25,c=rnd()-.5
 let u=y*c-z*b,v=z*a-x*c,s=x*b-y*a
 const k=w/(hypot(u,v,s)||1);u*=k;v*=k;s*=k
 tri([p[0]-u,p[1]-v,p[2]-s],[p[0]+u,p[1]+v,p[2]+s],[p[0]+x,p[1]+y,p[2]+z],color,1,lit)
}
// Crown shapes. n limbs of `sec` branches; ends run from height lo to hi and from
// radius wide to slim; bow>.5 climbs first and then leans out; drop pulls twigs down.
const crowns={
 broad:{n:12,sec:6,lo:.46,hi:.97,wide:1,slim:.3,bow:.64,len:.43,drop:.05},
 upright:{n:12,sec:6,lo:.56,hi:1,wide:.72,slim:.22,bow:.45,len:.33,drop:-.3},
 orchard:{n:11,sec:6,lo:.5,hi:.94,wide:1.05,slim:.35,bow:.42,len:.42,drop:-.05},
 pollard:{n:7,sec:0,lo:.5,hi:.76,wide:.5,slim:.16,bow:.3,len:.3,drop:-1},
 birch:{n:13,sec:5,lo:.42,hi:1,wide:.85,slim:.2,bow:.5,len:.42,drop:.95},
 willow:{n:10,sec:3,lo:.62,hi:.98,wide:1,slim:.3,bow:.85,len:.3,drop:3}
}
const shapes=(h,r,u)=>h<7.5?(r/h<.27?'upright':'orchard'):r/h<.29?(u<.62?'upright':u<.92?'broad':'pollard'):u<.78?'broad':'upright'
// Leafless tree. The far pass draws trunk, limbs and the larger twigs that make the
// silhouette, the near pass only adds fine twigs. The trunk axis is fixed by position:
// sections paint limewash and birch bark over it.
export function tree(t,[x,z],{h=10,r=2.6,form,bark=0x4b4640,twigs=0x564f49,mistletoe}={}){
 if(!(t=own(t,'tree',[x,z],{species:form==='willow'?'willow':'',height:h,width:2*r})))return
 const {tri,detail}=t,y=t.ground(x,z),seed=x*7+z*11,rnd=dice(x,z),fine=dice(x,z,1)
 form=crowns[form]?form:shapes(h,r,rnd())
 const c=crowns[form],hang=form==='willow'
 const pt=(a,d,k)=>[x+r*d*cos(a)+.28*k*sin(seed),y+h*k,z+r*d*sin(a)+.34*k*cos(seed)]
 const fork=.24+.07*sin(seed),F=pt(seed,.055,fork),T=pt(seed,.14,.74)
 if(!detail){
  limb(tri,pt(seed,0,-.03),F,h*.0205,h*.0138,7,bark)
  limb(tri,F,T,h*.0135,h*.0045,5,bark)
  // Broken bark and moss patches break up the smooth trunk.
  for(let i=0;i<5;i++){const k=(.05+.16*i)*fork/.3,a=seed+i*2.2,w=h*(.0212-.0067*min(1,k/fork));if(k>fork)break
   const o=pt(seed,.055*k/fork,k),q=(b,e)=>[o[0]+w*cos(a+b),o[1]+e,o[2]+w*sin(a+b)];tri(q(-.5,-.3),q(.5,-.2),q(0,.45),i%2?0x5f5d49:0x4b433b)}
 }
 // Branch with its own twigs: p start, (X,Y,Z) reach, L length.
 function branch(p,X,Y,Z,w,L){
  const at=k=>[p[0]+X*k,p[1]+Y*k,p[2]+Z*k],lit=.8+.3*rnd()
  if(!detail)twig(tri,p,X,Y,Z,w*1.15,bark,lit*.95,rnd);else{rnd();rnd();rnd()}
  for(let i=0;i<3;i++){
   const k=.42+.27*i,s=L*(hang?.35:.74)*(.7+.6*rnd()),a=rnd()-.5,b=rnd()-.5,e=rnd()-.5,q=at(k)
   const u=X/L*.7+a*1.3,v=Y/L*.7+.3+b*.7-c.drop*.8,o=Z/L*.7+e*1.3
   const tone=.82+.34*rnd()
   if(!detail){twig(tri,q,u*s,v*s,o*s,hang?.03:.032,twigs,tone,rnd);continue}
   rnd();rnd();rnd()
   for(let j=0;j<2;j++){
    const m=.25+.45*j,S=s*(.45+.35*fine());twig(tri,[q[0]+u*s*m,q[1]+v*s*m,q[2]+o*s*m],(u+1.5*(fine()-.5))*S,(v+.9*(fine()-.5))*S,(o+1.5*(fine()-.5))*S,.013+.007*fine(),twigs,.85+.3*fine(),fine)
   }
  }
 }
 const turn=rnd()*6.28
 for(let j=0;j<c.n;j++){
  const k=j/(c.n-1),a=turn+j*2.4+.5*(rnd()-.5),q=min(1,k*1.05)
  const from=fork+(.72-fork)*.93*q,f=(from-fork)/(.74-fork),S=F.map((v,i)=>v+(T[i]-v)*f)
  // Widest a third of the way up, closing towards the top.
  const wide=(c.slim+(c.wide-c.slim)*Math.sqrt(max(0,1-k*k)))*(k<.15?.86:1)*(.84+.28*rnd())
  const top=c.lo+(c.hi-c.lo)*(k+.1*(rnd()-.5)),E=pt(a,wide,min(.99,top))
  const M=[S[0]+(E[0]-S[0])*(1-c.bow)+r*.16*(rnd()-.5),S[1]+(E[1]-S[1])*c.bow+h*.03*(rnd()-.5),S[2]+(E[2]-S[2])*(1-c.bow)+r*.16*(rnd()-.5)]
  const on=g=>S.map((v,i)=>v*(1-g)*(1-g)+2*g*(1-g)*M[i]+g*g*E[i])
  const w=h*(form==='pollard'?.0105:.0078)*(1-.45*k),A=on(.36),B=on(.7),lit=.85+.2*rnd()
  if(form==='pollard'){
   // Stub ends in a knob with a sheaf of straight young shoots.
   if(!detail){limb(tri,S,A,w*1.1,w*.9,4,bark,lit);limb(tri,A,E,w*.9,w*1.25,4,bark,lit);limb(tri,E,[E[0],E[1]+w*2.4,E[2]],w*1.6,0,5,bark,lit*.9)}
   for(const [o,m] of [[E,16],[A,4]])for(let i=0;i<(detail?m*2:m);i++){
    const R=detail?fine:rnd,s=h*c.len*(.55+.5*R())*(m>9?1:.7),l=(R()-.5)*.8,b=(R()-.5)*.8
    twig(tri,[o[0]+w*(R()-.5)*2,o[1],o[2]+w*(R()-.5)*2],(l+.2*cos(a))*s,s*min(1,(y+h-o[1])/s),(b+.2*sin(a))*s,detail?.011:.024,twigs,.8+.35*R(),R)
   }
   continue
  }
  if(!detail){limb(tri,S,A,w,w*.72,3,bark,lit);limb(tri,A,B,w*.72,w*.42,3,bark,lit);limb(tri,B,E,w*.42,0,3,bark,lit)}
  for(let i=0;i<c.sec;i++){
   const g=.34+.62*i/(c.sec-.5),p=on(g),d=1e-3+hypot(E[0]-S[0],E[2]-S[2]),tx=(E[0]-S[0])/d,tz=(E[2]-S[2])/d,s=i%2?1:-1
   const L=r*c.len*(1.15-.5*g)*(.75+.5*rnd())*(k>.9?.8:1),m=s*(.55+.5*rnd()),U=(form==='upright'?1.1:.5)*(.5+rnd()),X=tx*.75-tz*m,Z=tz*.75+tx*m,l=L/hypot(X,U,Z)
   branch(p,X*l,min(U*l,max(.1,y+h-p[1])),Z*l,w*.4,L)
  }
  // Long hanging shoots of a willow.
  if(hang)for(let i=0;i<(detail?16:12);i++){
   const R=detail?fine:rnd,p=on(.45+.55*R()),s=min(p[1]-y-.5,h*(.28+.34*R())),b=.9*r*.4
   p[0]+=b*(R()-.5);p[2]+=b*(R()-.5);p[1]+=.25*(R()-.5)
   twig(tri,p,(R()-.5)*.7,-s,(R()-.5)*.7,detail?.014:.032,twigs,.8+.4*R(),R)
  }
 }
 if(!detail&&(mistletoe??(h>10&&form!=='pollard'&&!hang&&wob(x,z,5)>.9)))for(let i=0;i<3;i++){
  const o=pt(turn+i*2.1,.3+.3*rnd(),.62+.1*i),R=.24+.16*rnd()
  for(let j=0;j<32;j++){const a=j*2.4+rnd(),v=1-2*(j+.5)/32,u=Math.sqrt(1-v*v);twig(tri,o,R*u*cos(a),R*v,R*u*sin(a),R*.17,0x47482f,.7+.45*rnd(),rnd)}
 }
}
// Silver birch: pale bark with dark scars, thin drooping twigs.
export function birch(t,o,h=13,r=h*.19,bark=0xc3c1b8){
 if(!(t=own(t,'tree',o,{species:'birch',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),seed=x*7+z*11,fork=.24+.07*sin(seed)
 const at=k=>{const d=r*(k<fork?.055*k/fork:.055+.085*(k-fork)/(.74-fork));return [x+d*cos(seed)+.28*k*sin(seed),y+h*k,z+d*sin(seed)+.34*k*cos(seed)]}
 tree(t,o,{h,r,form:'birch',bark:0x6a615a,twigs:0x6f5f58,mistletoe:false})
 if(!t.detail){limb(t.tri,at(-.02),at(fork),h*.0165+.03,h*.0138+.02,7,bark);limb(t.tri,at(fork),at(.64),h*.0135+.02,h*.0068+.02,6,bark);return}
 for(let i=0;i<22;i++){
  const k=.02+.6*(i/22)**1.3,c=at(k),R=(k<fork?h*(.0165-.0027*k/fork)+.035:h*(.0135-.0067*(k-fork)/(.64-fork))+.028)*1.03,a=i*2.3+seed,w=.35+.3*wob(x,z,i),b=i<4?.16:.05
  const q=(f,e)=>[c[0]+R*cos(a+f),c[1]+e,c[2]+R*sin(a+f)];t.tri(q(-w,b*.3),q(0,-b),q(w,0),0x3a3632);t.tri(q(-w,b*.3),q(w,0),q(0,b),0x3a3632)
 }
}
// Weeping willow with yellow hanging shoots.
export const willow=(t,o,h=10,r=h*.42,color=0x7f7350)=>tree(t,o,{h,r,form:'willow',twigs:color,mistletoe:false})
// Leafless bush: many stems from one root.
export function shrub(t,[x,z],h=1.5,r=h*.7,color=0x564d45){
 if(!(t=own(t,'tree',[x,z],{species:'bush',height:h,width:2*r})))return
 const y=t.ground(x,z),R=dice(x,z,t.detail?2:3),n=t.detail?80:min(80,26+Math.round(20*h))
 for(let i=0;i<n;i++){
  const a=i*2.4+R(),d=r*Math.sqrt(R()),k=t.detail?.25+.4*R():0,H=h*(.6+.4*R())*(1-.3*(d/r)**2)
  const p=[x+d*(.25+.75*k)*cos(a),y-.05+H*k,z+d*(.25+.75*k)*sin(a)]
  if(t.detail)twig(t.tri,p,(R()-.5)*.7*r,H*(.25+.3*R()),(R()-.5)*.7*r,.007,color,.8+.45*R(),R)
  else twig(t.tri,p,.75*d*cos(a),H,.75*d*sin(a),.012+.005*h,color,.72+.45*R(),R)
 }
}
// Tuft of dead grass or weeds.
export function grassTuft(t,[x,z],h=.5,r=.3,color=0x7c7156,n=9){
 if(!t.detail)return
 const y=t.ground(x,z),R=dice(x,z,4)
 for(let i=0;i<n;i++){const a=i*2.4+R(),l=.3+.7*R();twig(t.tri,[x+r*.5*l*cos(a),y-.03,z+r*.5*l*sin(a)],r*l*cos(a),h*(.55+.5*R()),r*l*sin(a),.012+.016*h,color,.72+.45*R(),R)}
}
// Rough verge along a polyline: dry grass, weeds and some green tufts, w metres wide.
// The far pass keeps a sparse row of tufts, the near pass fills it in.
export function verge(t,pts,{w=1.2,h=.45,color=0x7c7156,green=.35,step=.3}={}){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,Math.round(L/(t.detail?step:step*3))),R=dice(a+c,b+d,t.detail?5:6)
  for(let j=0;j<n;j++){
   const q=(j+R())/n,o=(R()-.5)*w,p=[a+(c-a)*q-(d-b)/L*o,b+(d-b)*q+(c-a)/L*o],col=R()<green?0x5a6444:color,H=h*(.55+.6*R())
   if(t.detail)grassTuft(t,p,H,.22+.12*R(),col,7)
   else for(let k=0;k<4;k++)twig(t.tri,[p[0]+.2*(R()-.5),t.ground(...p)-.03,p[1]+.2*(R()-.5)],.3*(R()-.5),H,.3*(R()-.5),.05,col,.75+.3*R(),R)
  }
 }
}
// Evergreens look greyer under the winter sky than their listed colour.
function muted(c,R=.95,G=.9,B=.84){
 const r=c>>16,g=c>>8&255,b=c&255,m=(r+g+b)/3,q=(v,k)=>Math.round(k*(m+(v-m)*.72))
 return q(r,R)<<16|q(g,G)<<8|q(b,B)
}
// Norway spruce, seen in rows along most of the route: whorls of drooping boughs on a
// trunk that stays visible at the bottom. lift sets the height of the lowest boughs.
export function spruce(t,o,h=14,r=h*.2,color=0x2f4634,lift){
 if(!(t=own(t,'tree',o,{species:'spruce',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),{tri,detail}=t,R=dice(x,z,7),f=dice(x,z,8)
 lift??=h*(.07+.07*wob(x,z,1))
 const H=h-lift,N=Math.round(min(17,max(7,5+h*.8)))
 color=muted(color)
 if(!detail){
  limb(tri,[x,y-.2,z],[x,y+h*.93,z],.05+h*.0105,.02,6,0x463d34)
  // Dark heart of the crown hides the sky behind it.
  for(let i=0;i<6;i++){const q=k=>[x+r*.4*cos(k*PI/3),y+lift+H*.1,z+r*.4*sin(k*PI/3)];tri(q(i),q(i+1),[x,y+h*.9,z],color,1,.5+.06*(i%3))}
 }
 for(let j=0;j<N;j++){
  const k=(j+.15)/N,n=Math.round(13-6*k),B=y+lift+H*k*.97
  for(let i=0;i<n;i++){
   const a=i*2*PI/n+j*1.9+.6*(R()-.5),l=max(.16,r*(1-k)**.86*(.66+.46*R())*(k<.1?.86:1)),b=B+H/N*(R()-.5)
   const c=cos(a),s=sin(a),w=l*(.17+.1*R())+.05,d=l*(.3+.25*R())*(1-.5*k),lit=.66+.52*R()
   // A bough is a narrow tent: its spine sags to the tip, the sides hang off it.
   const S=[x+c*l*.08,b+.16*l+.05,z+s*l*.08],E=[x+c*l,b-d*.7,z+s*l],m=.5+.2*R(),hang=d*.55+.3*w+.12
   const P=e=>[x+c*l*m-s*w*e,b-d*.2-hang,z+s*l*m+c*w*e]
   if(!detail){tri(S,P(1),E,color,1,lit);tri(S,E,P(-1),color,1,lit*.84)}
   else for(let g=0;g<3;g++){
    // Ragged sprays hanging along the edges.
    const e=g?1-2*(g-1):2*f()-1,A=g?P(e):S,q=.1+.75*f(),p=A.map((v,u)=>v+(E[u]-v)*q);p[1]+=.05
    twig(tri,p,c*l*.14-s*w*e*(.3+.5*f()),-hang*(.45+.6*f()),s*l*.14+c*w*e*(.3+.5*f()),.035+.022*l,color,.6+.62*f(),f)
   }
  }
 }
 if(!detail)limb(tri,[x,y+h*.88,z],[x,y+h,z],.1,0,3,color,.9)
}
// Columnar thuja and other dense evergreens: a dark body under upright ragged plumes.
export function thuja(t,o,h=5,r=.8,color=0x35503a){
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),{tri,detail}=t,R=dice(x,z,9),f=dice(x,z,10)
 const wide=k=>k<.25?.68+1.28*k:max(0,1-((k-.25)/.75)**1.55)
 color=muted(color)
 if(!detail){
  const K=[-.02,.12,.32,.55,.77,.95],p=(j,i)=>{i%=7;const a=(i+j*.5)*2*PI/7,w=r*.88*wide(max(0,K[j]))*(.8+.34*wob(x,z,i*5+j*3));return [x+w*cos(a),y+h*K[j],z+w*sin(a)]}
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){const s=.62+.24*wob(x,z,i*3+j);tri(p(j,i),p(j,i+1),p(j+1,i),color,1,s);tri(p(j,i+1),p(j+1,i+1),p(j+1,i),color,1,s*.9)}
 }
 const n=detail?min(400,Math.round(50+34*h*r)):min(230,Math.round(55+17*h*r))
 for(let i=0;i<n;i++){
  const g=detail?f:R,k=.01+.9*((i+g())/n)**1.1,a=i*2.4+g(),w=r*wide(k)*(.74+.22*g()),c=cos(a),s=sin(a)
  // Upright spray leaning out of the body, turned at random.
  const l=(detail?.17:.3)*min(1.5,.5+.16*h)*(.6+.8*g()),e=(.15+.35*g())*l,q=.7*(g()-.5)*l
  twig(tri,[x+w*c,y+h*k,z+w*s],c*e-s*q,min(l,y+h*1.03-y-h*k),s*e+c*q,detail?.03+.012*r:.06+.035*r,g()<.06?0x524b36:color,.66+.5*g(),g)
 }
}
// Leafless clipped hedge or shrub row along a polyline: a dim core inside a mass of twigs.
export function hedge(t,pts,{h=1,w=.8,color=0x5d5040}={}){
 if(!(t=own(t,'fence',middle(pts),{species:'hedge',height:h,width:span(pts),line:pts})))return
 const {tri,quad,detail}=t
 color=muted(color,.9,.92,.94)
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b);if(L<.05)continue
  const X=(c-a)/L,Z=(d-b)/L,R=dice(a+c,b+d,detail?11:12)
  const at=(s,o,k)=>{const u=a+X*s-Z*o,v=b+Z*s+X*o;return [u,t.ground(u,v)+k,v]}
  if(!detail){
   const n=max(1,ceil(L/.8)),top=j=>h*(.62+.24*wob(a+j,b,j)),side=j=>w*(.27+.14*wob(b,c+j,j))
   for(let j=0;j<n;j++){
    const s=L*j/n,e=L*(j+1)/n,k=.66+.2*wob(c,d,j),A=side(j),B=side(j+1),H=top(j),J=top(j+1)
    for(const m of [-1,1])quad(at(s,A*m,-.1),at(e,B*m,-.1),at(e,B*m*.85,J),at(s,A*m*.85,H),color,1,k*(m>0?1:.88))
    quad(at(s,-A*.85,H),at(e,-B*.85,J),at(e,B*.85,J),at(s,A*.85,H),color,1,k*1.12)
    if(!j||j===n-1){const q=j?e:s,O=j?B:A,V=j?J:H;quad(at(q,-O,-.1),at(q,O,-.1),at(q,O*.85,V),at(q,-O*.85,V),color,1,k*.9)}
   }
  }
  const n=Math.round(L*(detail?40:30)*min(1.6,.6+.4*h))
  for(let j=0;j<n;j++){
   const s=L*R(),m=R()<.5?-1:1,roof=R()<.38,o=roof?w*.8*(R()-.5):m*w*(.36+.15*R()),k=roof?h*.6:h*(.58*R()-.02),H=roof?h*(.3+.16*R()):h*(.3+.35*R())
   const p=at(s,o,k);twig(tri,p,.8*H*(R()-.5)*2*X-Z*m*.25*w*(R()-.3),H,.8*H*(R()-.5)*2*Z+X*m*.25*w*(R()-.3),detail?.01:.02,color,.72+.75*R(),R)
  }
 }
}
// Waste container shelter: n green bins under a flat roof.
export function bins(t,o,dir,{n=3,color=0x2f5b43,roof=0x3f5347}={}){
 if(!(t=own(t,'thing',o,{species:'bins',height:2.4})))return
 const l=hypot(...dir)||1,d=[dir[0]/l,dir[1]/l],L=n*1.35+.4
 if(!t.detail){
  for(let i=0;i<n;i++)box(t,[o[0]+d[0]*(i-(n-1)/2)*1.35,o[1]+d[1]*(i-(n-1)/2)*1.35],d,1.2,.95,.12,1.25,color,shade(color,.8))
  for(const a of [-L/2,L/2])for(const b of [-.8,.8])box(t,[o[0]+d[0]*a-d[1]*b,o[1]+d[1]*a+d[0]*b],d,.07,.07,0,2.3,0x59615c)
  box(t,o,d,L+.3,2.1,2.3,2.4,roof)
 }
}
// Small pavilion or kiosk. front=[dx,dz] points to its glazed side.
export function kiosk(t,o,front,{w=4,d=3,h=2.8,wall=0xd8d6cf,roof=0x54595b,sign,glass=0x4a5860,door=true}={}){
 if(!(t=own(t,'thing',o,{species:'kiosk',height:h})))return
 const l=hypot(...front)||1,f=[front[0]/l,front[1]/l],r=[f[1],-f[0]],mid=k=>[o[0]+f[0]*k,o[1]+f[1]*k]
 if(!t.detail){box(t,o,r,w,d,-.3,h,wall);box(t,o,r,w+.5,d+.5,h,h+.18,roof);if(sign!=null)box(t,mid(d/2+.06),r,w*.9,.1,h-.55,h-.08,sign);return}
 box(t,mid(d/2+.02),r,w*.86,.05,.9,h-.65,0xe8e6df);box(t,mid(d/2+.05),r,w*.8,.05,.97,h-.72,glass)
 if(door){const c=mid(d/2+.07);box(t,[c[0]+r[0]*w*.3,c[1]+r[1]*w*.3],r,.9,.05,.05,2.1,0x5b6163)}
}
// Road sign on a post. face = direction it is seen from. shape: 'square','triangle','diamond'.
export function sign(t,o,face,{shape='square',color=0x2a5fa8,h=2.4,size=.65}={}){
 if(!(t=own(t,'thing',o,{species:'sign',height:h})))return
 if(t.detail)return
 const l=hypot(...face)||1,f=[face[0]/l,face[1]/l],r=[f[1],-f[0]],y=t.ground(...o),s=size/2
 tube(t,up(t,o,-.1),up(t,o,h+s),.03,0xb9bab5,5)
 const p=(a,b,d=.05)=>[o[0]+r[0]*a+f[0]*d,y+h+b,o[1]+r[1]*a+f[1]*d]
 if(shape==='triangle'){t.tri(p(-s,-s),p(s,-s),p(0,s),0xb8322c);t.tri(p(-s*.68,-s*.8,.07),p(s*.68,-s*.8,.07),p(0,s*.55,.07),0xf1efe6)}
 else if(shape==='diamond'){t.quad(p(0,-s),p(s,0),p(0,s),p(-s,0),0xf1efe6);t.quad(p(0,-s*.7,.07),p(s*.7,0,.07),p(0,s*.7,.07),p(-s*.7,0,.07),color)}
 else t.quad(p(-s,-s),p(s,-s),p(s,s),p(-s,s),color)
}
