// Survey drive 342-392 s: service lane, avenue north-west to the gymnasium.
// The car comes down the lane (-2336,234) -> (-2361,200), turns right at 350 s
// and follows the avenue axis to the cross street at 388 s.
// Estimated: storey heights, roof pitch, verge widths, tree positions within
// about 3 m, rear elevations (plain continuation of the visible pattern).
import {own,spruce,thuja,fence,pole,wires,kiosk,hedge,sign,box,tube,shade} from '../props.js?v=sv11'
import {block} from '../block.js?v=sv11'
import {onBank} from '../gym.js?v=sv11'
const {max,min,hypot,ceil,cos,sin,PI,abs,sqrt,round}=Math
// Avenue frame: s metres from the gymnasium end, d metres to the north-east.
const P=(s,d)=>[-2539.28+.7766*s+.6301*d,343.82-.6301*s+.7766*d]
const A=[.7766,-.6301],N=[.6301,.7766]
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// Low pitched roof: eaves moved out by o, ridge plateau moved in by i.
function hip(p,t,y,i,rise,color,o=.75){
 if(t.detail)return
 const S=p.reduce((s,[a,b],k)=>{const [c,d]=p[(k+1)%p.length];return s+a*d-b*c},0)>0?1:-1
 const ring=m=>p.map((q,k)=>{
  const a=p[(k+p.length-1)%p.length],b=p[(k+1)%p.length]
  const f=([x,z],[u,v])=>{const l=hypot(u-x,v-z);return [-(v-z)/l*S,(u-x)/l*S]}
  const n=f(a,q),r=f(q,b),c=max(.3,1+n[0]*r[0]+n[1]*r[1])
  return [q[0]+m*(n[0]+r[0])/c,q[1]+m*(n[1]+r[1])/c]
 })
 const e=ring(-o),r=ring(i),up=([x,z],h)=>[x,y+h,z]
 p.forEach((q,k)=>{
  const j=(k+1)%p.length,dx=p[j][0]-q[0],dz=p[j][1]-q[1],l=hypot(dx,dz)
  t.quad(up(e[k],0),up(e[j],0),up(r[j],rise),up(r[k],rise),color,2,.84+.14*dx/l)
  t.quad(up(e[k],-.28),up(e[j],-.28),up(e[j],.02),up(e[k],.02),0xd9d4c2,1,.9)
  t.quad(up(q,-.28),up(p[j],-.28),up(e[j],-.28),up(e[k],-.28),0xa9a493,1,.7)
 })
 t.fill(r,(a,b,c)=>t.tri(up(a,rise),up(b,rise),up(c,rise),color,2))
}
// Old street conifers carry their crown above a bare trunk.
function conifer(t,o,h,r,color,bare){
 if(!(t=own(t,'tree',o,{species:'spruce',height:h,width:2*r})))return
 if(!t.detail)tube(t,[o[0],t.ground(...o)-.2,o[1]],[o[0],t.ground(...o)+bare+h*.25,o[1]],.2,0x57493c,6,.13)
 spruce({...t,ground:(x,z)=>t.ground(x,z)+bare},o,h-bare,r,color)
}
// Box standing on a fixed level, for parts attached to buildings.
const on=(t,y)=>({...t,ground:()=>y})
function house(spec,i,rise,color,extra){
 return {at:spec.at,draw(p,t){
  const y=top(t,p),e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail)
  hip(p,t,y+e,i,rise,color)
  if(!t.detail)for(const q of spec.chimneys||[])box(on(t,y+e),q,A,1.1,.6,0,rise+1.1,0x9c8a75,0x6c6259)
  extra?.(p,t,y,e)
 }}
}
const yellow={floors:3,storey:3,plinth:.3,roof:'hip',base:0x9a9382,trim:0xded5b4,frames:[0xf0eee6,0xf0eee6,0x6f5a47],balcony:[0xdedbd2,0x9a9c93,0xe4e1d8]}
// Facade frame on a wall: u along the wall, h height, d outwards. a is the left
// corner as seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]]
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,k,d,c,z=.95)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,k,d),pt(l,k,d),c,1,z)
 const slab=(l,r,h,k,d,D,c)=>{face(l,r,h,k,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,k,D),pt(s,k,d),c,1,.76)
  t.quad(pt(l,k,d),pt(r,k,d),pt(r,k,D),pt(l,k,D),c,1,1);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 return {L,pt,face,slab}
}
// Supermarket in the former culture house (363-367 s). Five tall windows over
// three arched openings; the mapped outline carries the plan.
function culture(p,t){
 const y=top(t,p),H=9.4,cream=0xdac998,white=0xe9e5d6,low=min(...p.map(q=>t.ground(...q)))-y-1
 const S=p.length
 for(let i=0;i<S;i++){
  // The ring runs clockwise, so the left corner seen from outside is the next point.
  const w=wall(t,p[(i+1)%S],p[i],y),{L,face,slab,pt}=w
  const front=i===2,side=i===1
  if(!t.detail){
   face(0,L,low,H,0,cream);face(0,L,low,.05,.05,0x8b8478);slab(0,L,H-.95,H-.7,0,.14,white);slab(0,L,H-.2,H,0,.3,white)
  }
  if(front){
   const b=3.55,o=(L-5*b)/2
   for(let k=0;k<=5;k++)if(!t.detail)slab(o+k*b-.28,o+k*b+.28,4,H-.95,0,.2,white)
   if(!t.detail)slab(o-.5,o+5*b+.5,3.75,4,0,.25,white)
   for(let k=0;k<5;k++){
    const l=o+k*b+.38,r=o+(k+1)*b-.38,g=k?0xbfc9c8:0x46525a
    if(!t.detail)face(l,r,4.25,H-1.15,.05,g)
    else {
     for(let j=0;j<=4;j++)face(l+(r-l)*j/4-.045,l+(r-l)*j/4+.045,4.25,H-1.15,.08,0xf0eee6)
     for(let j=0;j<=4;j++)face(l,r,4.2+j*.99,4.3+j*.99,.08,0xf0eee6)
    }
   }
   for(let k=0;k<3;k++){
    const c=o+(k+1.5)*b,r=.95
    if(!t.detail){slab(c-r-.2,c+r+.2,.2,2.05,0,.05,white)
     const arc=(R,d,col)=>{for(let j=0;j<8;j++)t.tri(pt(c,2.05,d),pt(c+R*cos(j*PI/8),2.05+R*sin(j*PI/8),d),pt(c+R*cos((j+1)*PI/8),2.05+R*sin((j+1)*PI/8),d),col,1,.95)}
     arc(r+.2,.05,white);face(c-r,c+r,.3,2.05,.08,0x56686b);arc(r,.08,0x62757a)
    }else{
     for(const q of [-.34,.34])face(c+q-.04,c+q+.04,.3,2.8,.11,0xf0eee6)
     face(c-r,c+r,2,2.1,.11,0xf0eee6)
    }
   }
   if(!t.detail){
    const c=o+2.5*b
    slab(c-2.6,c+2,3.25,3.42,0,1.6,0x57605d);slab(c-1.1,c+2.9,3.75,4.5,.2,.4,0x24282a);text(t,w,'РУКАВИЧКА',c-1,c+2.8,3.92,4.33,.42,0xeef0ea);slab(c-1.9,c-1.1,3.75,4.5,.2,.42,0xe0c032)
    for(let j=0;j<4;j++)slab(c-2+j*.15,c+3-j*.15,low,-.5+j*.2,0,2.6-j*.4,0xa39e94)
    face(.9,o+1.1,.9,1.9,.06,0xb0716b);slab(o+5*b-2.2,o+5*b+.6,.55,2.5,0,.08,0xa5636a)
    face(1.2,2.1,2,2.9,.06,0x56646a);face(o+3.9*b,o+4.25*b,2.4,3.4,.06,0x56646a)
   }
  }else if(side){
   for(let k=0;k<4;k++){const c=L*(k+.5)/4;if(!t.detail)face(c-.9,c+.9,4.4,7.9,.05,0x5b6a70);else for(const q of [-.9,0,.9])face(c+q-.05,c+q+.05,4.4,7.9,.08,0xf0eee6)}
   if(t.detail)for(const c of [3,7.5])slab(c,c+.9,2.6,3.2,0,.35,0xd9d8d2)
  }else if(L>8)for(let k=0;k<3;k++){const c=L*(k+.5)/3;if(!t.detail)face(c-.8,c+.8,4.6,6.6,.05,0x5b6a70)}
 }
 hip(p,t,y+H,5,2.5,0x9d9b97,.45)
 if(!t.detail)for(let i=0;i<S;i++){const w=wall(t,p[(i+1)%S],p[i],y);w.face(-.3,w.L+.3,H-.02,H+.2,.5,0x8d3f38)}
}
// Two-storey offices with a pharmacy (341, 348 s).
function offices(p,t){
 const y=top(t,p),spec={floors:2,storey:3.1,plinth:.35,roof:'hip',wall:0xaea39e,base:0x8a8581,trim:0x4b4746,face:P(246,0),awning:0x4b4746,
  frames:[0xf0eee6],front:['dwwvdvwvdv','.nWwWwWwWw'],back:'wwwwwwwwww',end:['.w.w.','.w.w.']}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail),F=wall(t,p[2],p[1],y),E=wall(t,p[3],p[2],y)
 if(!t.detail){
  // Light render fields between grey piers, metal fascia above.
  F.face(.9,5,3.35,e-.3,.02,0xdcd8ce);F.face(5.5,8.6,3.35,e-.3,.02,0xd3cec3);E.face(3.6,7.6,.4,e-.2,.02,0xdcd8ce)
  F.slab(5,8.6,2.95,3.75,0,.18,0xe6e6e2);F.slab(13,18.5,2.75,3.55,0,.2,0xe4ebe4);text(t,F,'GUARDIAN',5.3,8.3,3.3,3.62,.2,0x2c3d68);text(t,F,'АПТЕКА',14.4,18.2,2.9,3.4,.22,0xb93a33);F.slab(12.9,14.1,1.95,2.6,.1,.25,0x39a868)
  const q=[.55,-.05],up=(w,s,h,d)=>w.pt(s,e+h,d)
  for(const w of [F,E,wall(t,p[1],p[0],y),wall(t,p[0],p[3],y)]){
   t.quad(up(w,-.7,-.25,.7),up(w,w.L+.7,-.25,.7),up(w,w.L+q[1],1.5,q[1]),up(w,-q[1],1.5,q[1]),0x6a6665,1,.95)
   t.quad(up(w,-.7,-.25,.7),up(w,w.L+.7,-.25,.7),up(w,w.L,-.25,0),up(w,0,-.25,0),0x393634,1,.8)
  }
  t.fill(p,(a,b,c)=>t.tri([a[0],y+e+1.4,a[1]],[b[0],y+e+1.4,b[1]],[c[0],y+e+1.4,c[1]],0x6b6765,2))
 }else{
  // Roof ladder on the lane gable.
  for(const s of [10.3,10.8])E.face(s-.025,s+.025,2.2,e,.12,0x4d3c38)
  for(let h=2.4;h<e;h+=.35)E.face(10.3,10.8,h,h+.035,.13,0x4d3c38)
 }
}
// Rendered masonry wall with capped piers. dip: V-shaped panel tops.
function rendered(t,pts,dip){
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,ceil(L/2.7)),dir=[c-a,d-b],q=k=>[a+(c-a)*k/n,b+(d-b)*k/n]
  for(let k=0;k<=n;k++)if(!t.detail){box(t,q(k),dir,.42,.42,-.3,1.75,0xb9bbbd);box(t,q(k),dir,.56,.56,1.75,1.87,0xaaa79b)}
  for(let k=0;k<n&&!t.detail;k++){
   const m=q(k+.5),h=dip?1:1.35
   box(t,m,dir,L/n-.3,.2,-.3,h,0xb4b7ba,0xa09c90)
   if(!dip)continue
   const y=t.ground(...m),W=(L/n-.3)/2,u=[dir[0]/L,dir[1]/L]
   for(const s of [-1,1])for(const o of [-.1,.1]){const v=(k,h)=>[m[0]+u[0]*k*s-u[1]*o,y+h,m[1]+u[1]*k*s+u[0]*o];t.tri(v(W,1),v(.12,1),v(W,1.5),0xb4b7ba)}
  }
 }
}
// Short signs read on the footage, drawn as strokes on a 3 x 3 grid:
// 0 1 2 top row, 3 4 5 middle, 6 7 8 bottom.
const glyph={A:['618','35'],Z:['0268'],N:['6082'],U:['0682'],R:['60253','48'],I:['17'],G:['206854'],D:['601576'],
 К:['06','238'],О:['06820'],Л:['6128'],Р:['60253'],В:['602586','35'],П:['6028'],Т:['02','17'],Е:['2068','35'],Ї:['17'],Ю:['06','34','12871'],
 Н:['06','35','28'],'&':['80216785'],У:['04','246'],И:['0628'],Ч:['035','28'],' ':[]}
glyph.А=glyph.A;glyph.І=glyph.I
function text(t,w,str,l,r,h,H,d,c){
 const n=str.length,step=(r-l)/n,k=step*.72,b=(H-h)*.075
 ;[...str].forEach((ch,i)=>{for(const q of glyph[ch]||[])for(let j=1;j<q.length;j++){
  const at=m=>[l+i*step+(m%3)/2*k+step*.14,H-(m/3|0)/2*(H-h)],[x,y]=at(+q[j-1]),[u,v]=at(+q[j]),L=hypot(u-x,v-y)||1,a=(v-y)*b/L,e=(x-u)*b/L
  t.quad(w.pt(x+a,y+e,d),w.pt(x-a,y-e,d),w.pt(u-a,v-e,d),w.pt(u+a,v+e,d),c,1,1)
 }})
}
// Street cross-section, 348-386 s: kerb, trodden grass verge with two rows of
// trees, asphalt footpath, lawn. Mapped footpaths fix the widths.
// c(s): the carriageway axis drifts a little east of the lane.
const line=(pts,s)=>{for(let i=1;i<pts.length;i++)if(s<=pts[i][0]||i===pts.length-1){const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*max(0,min(1,(s-a)/(c-a)))}}
const axis=s=>line([[228,0],[254,-.9],[324,.8]],s)
const walkNE=s=>line([[7.6,7.7],[107,9.5],[151,11.3],[281,10.8]],s),walkSW=s=>line([[7.4,-15.5],[45.5,-14.5],[254,-14.3],[305,-12]],s)
// Side streets and lanes: centre, half width, corner radius. bay: bus bay up to d=7.6.
const gapsNE=[{c:0,w:3.7,R:5.5},{bay:true,a:53,b:81.5},{c:107.6,w:2.5,R:4},{c:151.2,w:2.5,R:3.5},{c:228.4,w:2.3,R:3.6}],gapsSW=[{c:0,w:3.7,R:5.5},{c:253.6,w:3,R:4}]
function opening(g,d){
 if(g.bay)return d>7.61?null:[g.a+(d-3.5)*.9,g.b-(d-3.5)*2.1]
 const q=max(0,3.5+g.R-d),o=g.R-sqrt(max(0,g.R**2-q*q));return [g.c-g.w-o,g.c+g.w+o]
}
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
const turf=[0x555c43,0x595e47,0x515943,0x5b5c48],mud=[0x5d564b,0x585248,0x61594d,0x565146]
// Worn to mud under the trees before the shops and along the spruce row.
const tone=(s,d)=>{const bare=d>0?(s>150&&s<226?.75:.2):s>20&&s<215?.5:.25;return (noise(s+17,d*1.7)<bare?mud:turf)[(noise(s*2.3,d*3.1)*3.99)|0]}
function verge(t,side,s0,s1){
 if(t.detail)return
 const gaps=(side>0?gapsNE:gapsSW).filter(g=>(g.bay?g.b:g.c+12)>s0&&(g.bay?g.a:g.c-12)<s1)
 const inner=s=>side>0?walkNE(s)-1.1:-walkSW(s)-1
 const v=(s,d,h)=>{const q=P(s,side*min(d,inner(s))+axis(s));return [q[0],t.ground(...q)+h,q[1]]}
 const rows=[3.62,4.2,4.9,5.7,6.6,7.62,9.2,11.3,14],rise=d=>d<7?.236:d<8.3?.22:.16
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j],m=(a+b)/2;if(side>0&&a>10.3)break
  const open=gaps.filter(g=>opening(g,m)),cuts=[[s0,s0],...open.flatMap(g=>{const p=opening(g,a),q=opening(g,min(b,g.bay?7.6:99));return [[p[0],q[0]],[p[1],q[1]]]}),[s1,s1]]
  for(let i=0;i<cuts.length;i+=2){
   const [l,L]=cuts[i],[r,Q]=cuts[i+1]||[s1,s1];if(r-l<.05&&Q-L<.05)continue
   const n=max(1,ceil((r-l)/2))
   for(let k=0;k<n;k++){const f=k/n,g=(k+1)/n,x=max(s0,min(s1,l+(r-l)*f)),y=max(s0,min(s1,l+(r-l)*g)),X=max(s0,min(s1,L+(Q-L)*f)),Y=max(s0,min(s1,L+(Q-L)*g))
    if(y-x<.02&&Y-X<.02)continue
    t.quad(v(x,a,rise(a)),v(y,a,rise(a)),v(Y,b,rise(b)),v(X,b,rise(b)),tone(x+1,side*m),1,1)}
  }
 }
 // Kerbstones, also round the corners into the side streets.
 const kerb=pts=>{for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,ceil(L/2.4)),nx=(b-d)/L*.2,nz=(c-a)/L*.2
  for(let k=0;k<n;k++){const e=q=>[a+(c-a)*q/n,b+(d-b)*q/n],[x,z]=e(k),[u,w]=e(k+1);if(x<s0-.1||x>s1+.1)continue
   const q=(s,d,h)=>{const o=P(s,side*d+axis(s));return [o[0],t.ground(...o)+h,o[1]]},col=noise(x*3,z)>.5?0xa39f94:0x918d83
   t.quad(q(x,z,.05),q(u,w,.05),q(u,w,.25),q(x,z,.25),col,1,.8)
   t.quad(q(x,z,.25),q(u,w,.25),q(u+nx,w+nz,.25),q(x+nx,z+nz,.25),col,1,1)}
 }}
 let from=s0
 for(const g of gaps){
  const [lo,hi]=opening(g,3.5),e=g.bay?7.6:3.5+g.R,ds=g.bay?[3.5,7.6]:[0,.15,.35,.6,.8,1].map(q=>3.5+g.R*q)
  if(lo>from)kerb([[from,3.5],[lo,3.5]])
  const left=ds.map(d=>[opening(g,d)[0],d]),right=ds.map(d=>[opening(g,d)[1],d])
  if(g.bay)kerb([...left,...right.reverse()])
  else {const end=side>0?walkNE(g.c)-1:13;if(g.c>1)kerb([...left,[g.c-g.w,end]]);kerb([[g.c+g.w,end],...right.reverse()])}
  // Worn asphalt of the mouth or bay. Near the school it lies over the shared pavement.
  const h=g.c>140?.155:.247,D=g.bay?[3.1,3.5,5.5,7.6]:[3.1,3.5,...ds.slice(1),e+2.4]
  for(let j=1;j<D.length;j++){
   const a=D[j-1],b=D[j],p=opening(g,max(3.5,a)),q=opening(g,b),at0=g.c===0?[p,q].forEach(r=>r[0]=3.4):0,H=x=>x<3.4||!g.bay&&x>e+1?.14:h
   const o=(s,d,h)=>{const q=P(s,side*d+axis(s));return [q[0],t.ground(...q)+h,q[1]]},n=ceil((p[1]-p[0])/3)
   for(let k=0;k<n;k++){const f=(r,k)=>r[0]+(r[1]-r[0])*k/n;t.quad(o(f(p,k),a,H(a)),o(f(p,k+1),a,H(a)),o(f(q,k+1),b,H(b)),o(f(q,k),b,H(b)),0x696968,.51,1)}
  }
  from=hi
 }
 if(from<s1)kerb([[from,3.5],[s1,3.5]])
 // Asphalt footpath over the mapped line.
 const path=side>0?walkNE:walkSW,w=side>0?1.25:1.1
 const stops=gaps.filter(g=>!g.bay&&g.c>1).flatMap(g=>[g.c-1.1,g.c+1.1]),ends=[max(8,s0),...stops,s1]
 for(let i=0;i<ends.length;i+=2)for(let s=ends[i];s<ends[i+1]-.01;s+=2.5){
  const e=min(ends[i+1],s+2.5)
  const q=(s,o)=>{const a=P(s,path(s)+o);return [a[0],t.ground(...a)+.205,a[1]]}
  t.quad(q(s,-w),q(e,-w),q(e,w),q(s,w),0x85827c,.51,1)
 }
}
// Lawn behind the footpath.
function lawn(t,s0,s1,d0,d1,h=.1){
 if(t.detail)return
 const v=(s,d)=>{const q=P(s,d);return [q[0],t.ground(...q)+h,q[1]]},n=ceil((s1-s0)/4),m=ceil(abs(d1-d0)/3),f=(a,b,q)=>a+(b-a)*q
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=f(s0,s1,i/n),b=f(s0,s1,(i+1)/n),c=f(d0,d1,j/m),d=f(d0,d1,(j+1)/m);t.quad(v(a,c),v(b,c),v(b,d),v(a,d),turf[noise(a*1.7,c)*3.99|0],1,1)}
}
function bench(t,o,dir){
 if(t.detail)return
 const l=hypot(...dir),[a,b]=[dir[0]/l,dir[1]/l],q=k=>[o[0]-b*k,o[1]+a*k]
 for(const k of [-.75,.75])box(t,[o[0]+a*k,o[1]+b*k],[-b,a],.5,.08,0,.44,0x55565a)
 for(const k of [-.14,.06])box(t,q(k),dir,1.9,.16,.44,.5,0x4a4038)
 for(const h of [.66,.88])box(t,q(.3),dir,1.9,.05,h,h+.14,0x4a4038)
}
// Ground-following rectangle in the avenue frame.
function paint(t,s0,s1,d0,d1,h,c,step=3,tag=1){
 if(t.detail)return
 const v=(s,d)=>{const q=P(s,d);return [q[0],t.ground(...q)+h,q[1]]}
 for(let a=s0;a<s1-.01;a+=step)for(let b=d0;b<d1-.01;b+=step){const e=min(s1,a+step),f=min(d1,b+step);t.quad(v(a,b),v(e,b),v(e,f),v(a,f),c,tag,1)}
}
function zebra(t,s,red){
 for(let i=-4;i<4;i++){paint(t,s-1.6,s+1.6,i*.82+.1,i*.82+.52,.192,red?0xb9b6ae:0xc9c7bd);if(red)paint(t,s-1.6,s+1.6,i*.82+.52,i*.82+.92,.191,0x8b655c)}
}
function school(t,s){
 // Worn lettering before the junction, 382 s.
 if(t.detail)return
 const g=[['0682','17'],['06','42','48'],['02860'],['618'],['618','35']]
 g.forEach((l,i)=>{const at=n=>[s-(1-(n/3|0))*.8,(i-2)*.8+.2+(n%3-1)*.26]
  for(const q of l)for(let j=1;j<q.length;j++){
   const a=at(+q[j-1]),b=at(+q[j]),L=hypot(a[0]-b[0],a[1]-b[1]),u=(a[1]-b[1])*.05/L,v=(b[0]-a[0])*.05/L
   const r=(s,d)=>{const o=P(s,d);return [o[0],t.ground(...o)+.178,o[1]]}
   t.quad(r(a[0]+u,a[1]+v),r(a[0]-u,a[1]-v),r(b[0]-u,b[1]-v),r(b[0]+u,b[1]+v),0xc9c6bb)
  }})
}
// Conifers [s,d,height,kind]: 1 spruce, 2 dense arborvitae-like cone.
const conifers=[
 // south-west verge
 [240,-7.4,15,1],[235,-10.8,10,2],[226,-10.9,11,2],[221,-10.6,10,2],[214,-11,11,2],[208,-7.3,14,1],[203,-10.9,9,2],
 [190,-7.3,15,1],[185,-10.8,14,1],[176,-7.3,16,1],[172,-10.8,15,1],[163,-7.4,16,1],[158,-10.8,16,1],[153,-7.3,17,1],[145,-10.8,16,1],[141,-7.3,17,1],[135,-10.8,15,1],
 [113,-7.4,15,1],[109,-11,17,1],[101,-7.3,18,1],[97,-10.8,18,1],[91.5,-7.4,17,1],[83,-10.9,18,1],[74,-7.3,18,1],[70,-10.9,17,1],[65,-7.3,18,1],[61,-10.8,10,2],[56,-7.4,17,1],[45,-7.3,17,1],[41,-10.8,16,1],[36,-7.4,17,1],[31,-10.8,11,2],[27,-7.3,16,1],[18,-10.8,13,1],
 [181,-11,15,1],[168,-11,15,1],[149.5,-10.9,16,1],[137,-7.4,16,1],[105,-10.9,17,1],[93,-10.9,17,1],[80,-7.4,17,1],[66,-11,17,1],[54.5,-11,16,1],[40.5,-7.3,16,1],[36,-10.9,15,1],[31.5,-7.4,16,1],[23,-10.9,14,1],
 // north-east verge
 [205,7.1,13,1],[155.6,7.6,17,1],[142,7.3,12,2],[134.5,7.1,15,1],[131,8.6,13,1],[121,7.5,13,2],
 [84,7.4,15,1],[79,12.4,13,2],[74,12.8,14,1],[40,11.4,17,1],[36,12.8,18,1],[33,6.7,16,1],[29,11.4,17,1],[24,12.6,15,2],[19,11,14,2],[12,12.5,12,2],
 // pharmacy front
 [242,15,11,2],[246,15.6,12,2],[251,15,11,2]
]
// Denser infill of both rows: bare trunks between the spruces, 354-382 s.
for(let i=0,s=16;s<226;i++,s+=3.7){
 const d=i%2?-5.9-.5*noise(s,1):-12.1+.9*noise(s,3)
 if(abs(s-127)<3||conifers.some(q=>hypot(q[0]-s,q[1]-d)<2))continue
 if(i%5<3)conifers.push([+s.toFixed(1),d,14.5+3*noise(s,2),1])
}
conifers.push([38,5.6,15,1],[27,5.7,14,1],[22.5,10.4,15,1],[15,10.3,13,1],[34.5,10.2,16,1],[43,11.6,14,1],[192,8.9,14,1])
// Pines on the school bank, metres to the viewer's left of the door and from the wall.
const pines=[[16,20,13.5,.27],[19.5,16,14,.25],[14,15.5,9,.3],[24,19,12,.27],[8.3,9.5,6.2,.3],[-6.9,10,8,.3],[-11.5,15.5,11,.27],[-15,20,12.5,.27],[-18.5,15,13,.26],[-23,19,12.5,.27],[-27,15.5,12,.26]]
const trees=[]
const add=(h,r,...q)=>q.forEach(([s,d],i)=>trees.push([...P(s,d),h+1.3*sin(i*2.3+s),r+.25*sin(i+d)]))
add(12,2.5,[237,-7.2],[230.5,-7.6],[217.5,-7.3],[211,-7.5],[200,-7.3],[194,-10.7],[180.5,-7.4],[167.5,-7.3],[149,-7.3],[131.5,-7.4],[122,-7.3],[118,-10.9],[105,-7.7],[78.5,-10.5],[50,-10.8],[22.5,-7.3],[14,-7.3])
add(12.5,2.6,[215.5,7.3],[211.5,8.6],[200,7.2],[195,8.6],[183.5,7.3],[178,8.5],[172.5,7.2],[167,8.5],[162.5,7.2],[138.5,7.3],[126,7.4],[117.5,7.2],[99,7.3],[95.5,7.8],[92,7],[88,7.4],[95,13],[89,13.4],[44,6.7],[21,6.6],[15.5,6.6],[63,13.5],[55,14],[49,14.5],[236,7.3],[241.5,7.5],[247,7.3],[252.5,7.5],[221,8],[208,6],[202.5,8.7],[191.5,5.9],[187,8.8],[181,6.1],[175,8.9],[169.5,6],[159,6.2],[103.3,6.9],[111.5,13.2],[258,7],[264,7.4],[270,7])
add(11.5,2.4,[226,-11.9],[206,-6.1],[185.5,-6],[172,-6.2],[158,-5.9],[146,-6],[128.9,-11.2],[114.5,-6.2],[88,-6],[74.5,-12.3],[61,-6],[49,-6.1],[33.5,-12.2],[20,-12.2],[11,-11],[59,11.6],[66.5,13.4],[71,15])
// On the bank before the school: the trunk foot is hidden in the made ground.
for(const [s,d,h] of [[11.3,17.5,17],[27,14,14],[31,20,12],[-10.3,12.5,10],[35,12,12],[-32,18,13]]){const [x,z]=onBank(()=>0).at(s,d);trees.push([x,z,h,3])}
// Lamp posts at the south-west kerb. From s=98 on the shared street code sets them.
const poles=[220,192,163,133]
const lane=(k,o)=>[-2336.2-.596*k-.803*o,233.8-.803*k+.596*o] // o: metres to the north-west
const near=(s,d,draw)=>({at:P(s,d),draw})
export default {id:'s06',
route:[[-2336,233.8],[-2361.6,199.7],[-2539.3,343.8]],pave:false,
trees,
buildings:[
 // 0 corner house with ground-floor shops, 343-353 s
 house({...yellow,at:[-2390,185],plinth:.1,base:0xbba79a,wall:0xc4b999,face:P(215,0),chimneys:[P(210,-28),P(228,-28)],
  front:['wwwwwdwwdw','wwwwwwwwbw','wwwwwwwwgw'],back:'wwwswwwsww',end:['.w.w','.w.w','.w.w']},5,2.5,0x77736d,(p,t,y)=>{
   const G=wall(t,p[0],p[5],y),L=G.L;if(t.detail)return
   G.face(L*.52,L,.02,3.7,.03,0xc9a9a0);G.slab(L*.5,L*.6,3.1,3.5,0,1,0x8e4549);G.slab(L*.72,L*.74,1.7,3.6,.05,.12,0x8b2f58)
  }),
 // 1 long yellow house, 352-366 s
 house({...yellow,at:[-2430,224],wall:0xc4ba98,face:P(160,0),chimneys:[P(180,-28),P(162,-28),P(145,-28)],
  front:['wwwdwwwwwwwwdwww','wbwwwwbwwwwbwwbw','wwwwwbwwwwbwwwww'],back:'wwswwwwswwwwsw',end:['wwwwwwwdww','wwwwwwgbww','wwwwwwgwww']},5,2.5,0x77736d),
 // 2 yellow corner house, 368-372 s
 house({...yellow,at:[-2475,262],wall:0xcbc294,face:P(90,0),chimneys:[P(108,-28),P(92,-28),P(75,-28)],
  front:['wwwwwwwwwwwwdvww','wwwbwwwwwwwwwwww','wwwwwwwwbwwwwwbw'],back:'wwswwwwswwwwsw',end:['wwwwwwgwgw','wwwwwwwgbw','wwwwwwwwww']},5,2.5,0x6d6a66,(p,t,y)=>{
   if(t.detail)return
   const c=p.reduce((a,b)=>a[0]>b[0]?a:b)
   // White shopfront and glazed ground-floor loggias beside the corner.
   const G=wall(t,p[7],p[6],y)
   G.slab(G.L*.745,G.L*.88,3.1,3.6,0,.5,0xe3e0d6)
   for(const k of [7.5,14.5]){const o=[c[0]-.6579*k+.8*.753,c[1]-.753*k-.8*.6579];box(t,o,[.6579,.753],k>10?6:2.8,1.6,-.3,1.4,0xdcdad3);box(t,o,[.6579,.753],k>10?6:2.8,1.5,1.4,2.9,0x7c888c,k>10?0x7d4740:0xc9c9c4)}
  }),
 // 3 pale house by the junction, 377-380 s
 house({...yellow,at:[-2532,302],wall:0xc4bfa8,face:P(25,0),chimneys:[P(30,-28),P(14,-28)],
  front:['wwwwdwwwwww','wwwwwwwbwww','wwwbwwwwwww'],back:'wwwswwwswww',end:'.ww.'},5,2.5,0x77736d),
 // 4 four-storey brick house with a row of shops, 354-364 s
 house({at:[-2373,242],floors:4,storey:2.9,plinth:.9,roof:'hip',wall:0xb5a27c,base:0x6f6a63,trim:0xc9c2ab,face:P(190,0),
  balcony:[0xe2e0d9,0x77736b,0xa9b8a4],frames:[0xf0eee6,0xf0eee6,0x6f5a47],chimneys:[P(205,24),P(185,24),P(168,24)],
  front:['wwwnndn.vvdnnwwd','bwwwwwwwwwgwwwwg','gwwbwwbwwwgwwwwg','gwwbwwbwwwgwwbwg'],back:['dwdwdwdwdwdwdwdw','gwbwsgwbwwgwsbwg'],end:['.w..','.w.w']},5,1.5,0x5f5b58,(p,t,y,eave)=>{
   if(t.detail)return
   const a=p[0],b=p[3],W=wall(t,a,b,y),L=W.L
   W.face(0,L,.9,3.75,.02,0xd6c8b4);W.face(L*.2,L*.49,.9,3.75,.035,0x9c8978);W.face(L*.49,L*.68,.5,1.5,.04,0x54383c);W.slab(0,L,3.72,3.9,0,.25,0xd9d4c8)
   // Tiled canopy with a gable over the entrance.
   const q=(s,h,d)=>W.pt(s,h,d),l=L*.19,r=L*.5,c=L*.285
   t.quad(q(l,4.3,0),q(r,4.3,0),q(r,3.7,1.7),q(l,3.7,1.7),0x7d3f40,2,1);W.slab(l,r,3.5,3.7,0,1.7,0xd6d3c9)
   t.tri(q(c-2.6,3.7,1.9),q(c+2.6,3.7,1.9),q(c,4.9,1.9),0xb9a78c)
   for(const s of [-1,1])t.quad(q(c+s*2.8,3.65,1.95),q(c,4.95,1.95),q(c,5.1,0),q(c+s*2.8,3.8,0),0x6f6a66,2,.9)
   text(t,W,'AZNAURI',c-1.6,c+1.75,3.6,4.07,1.99,0xd2442c)
   // Poster window of the paint shop, drainpipes, satellite dishes.
   W.slab(L*.575,L*.625,1.15,3.2,.05,.12,0x252b3d);text(t,W,'КОЛІРОВКА',L*.577,L*.623,2.75,3.05,.14,0xe7e5de);W.face(L*.581,L*.619,1.3,1.9,.14,0x8d9299)
   W.slab(L*.68,L*.72,2.85,3.3,.05,.14,0xdfe2df)
   for(const q of [.19,.505,.785])W.slab(L*q,L*q+.11,.3,eave-.2,.02,.13,0xaeb0ae)
   for(const [q,h] of [[.155,6.2],[.345,8.9],[.44,9.6],[.53,8.8],[.86,9.3]])for(let j=0;j<8;j++){const z=i=>W.pt(L*q+.38*cos(i*PI/4),h+.38*sin(i*PI/4),.45);t.tri(W.pt(L*q,h,.38),z(j),z(j+1),0xd9d9d4,1,.96)}
W.slab(c-1.1,c-.5,3,3.45,1.75,1.85,0xc9cf3a);W.face(L*.353,L*.371,.5,3,.3,0x3f8556);for(const [q,z] of [[.215,.255],[.275,.315],[.42,.47]])W.slab(L*q,L*z,1.3,3.1,.03,.07,0xbcb2a3)
  }),
 // 5 five-storey brick house behind the bus stop, 370-378 s, shop at the north-west end, 382 s
 house({at:[-2482,332],floors:5,storey:2.85,plinth:1,roof:'hip',wall:0xaa9581,base:0x8a857b,band:0xb5afa3,trim:0xc4bba6,face:P(50,0),
  balcony:[0xe2e0d9,0xdcd9d0,0xa08c80],front:['vwwwdwwwwwdwwwwwdwww','gwwgwwgwwgwgwwgwwgwg','gwwbwwgwwgwgwwgwwxwg'],back:['wwswwwwswwwwswwwwsww'],end:['.w..','gw.w','.w.w','gw.w','.w.w']},5,1.5,0x5f5b58,(p,t,y)=>{
   if(t.detail)return
   const W=wall(t,p[2],p[1],y),l=1,r=8
   W.slab(l,r,.1,3.4,0,.15,0x2f3436);W.face(l+.5,r-2.6,.5,2.5,.2,0x59406b);text(t,W,'НАПОЇ & ТЮТЮН',l+.6,r-2.7,2.68,3.1,.2,0xe2dcee);for(let i=0;i<4;i++)W.face(l+1+i*.95,l+1.5+i*.95,.7,2.2,.21,[0x8fae4a,0xa04a86,0x4a86a8,0xb5823e][i]);W.slab(r-2.4,r-2.3,.2,3.3,.15,.25,0xd0503a);W.face(r-1.9,r-.5,.3,2.9,.2,0x54605e)
  }),
 // 6 same series behind it, partly visible at 366 and 371 s
 {at:[-2450,369],floors:5,storey:2.85,plinth:1,wall:0xac9080,trim:0xb9ae9a,base:0x8a857b,roofColor:0x5f5b58,face:P(70,0),balcony:[0xe2e0d9,0x9a9c93],front:['wwwdwwwwdwww','gwwgwwgwwgwg'],back:'wwswwwwswwww',end:'.w.w'},
 {at:[-2412,300],draw:culture},
 // 8 low service building behind the supermarket, 366 s
 house({at:[-2386,329],floors:1,storey:3.2,plinth:.4,roof:'hip',wall:0xc9c4b4,base:0x8a857b,trim:0xc9c4b4,face:[-2394,310],front:'wwdwwwdw',back:'wwwwwwww',end:'w.w'},5.5,3,0x6a6764),
 {at:[-2327,207],draw:offices},
 // 10, 11 cream houses across the side street, 346-349 s
 house({...yellow,at:[-2338,143],wall:0xccc4a5,face:P(260,0),chimneys:[[-2332,140],[-2343,149]],front:'wwwwwbwwwww',back:'wwwswwwswww',end:'.w.w.'},5,2.5,0x6b6259),
 house({...yellow,at:[-2371,122],wall:0xccc4a8,face:[-2350,140],front:'wwbwwwwww',back:'wwwwbwwbwwwwww',end:'.w.w.'},5,2.5,0x6b6259)
],
props:[
 // Verge planting, in four chunks so that distant ones can be culled.
 ...[[0,60],[60,120],[120,180],[180,260]].map(([a,b])=>near((a+b)/2,0,t=>{
  for(const [s,d,h,k] of conifers)if(s>=a&&s<b)k===1?conifer(t,P(s,d),h,h*.145,[0x3d4d40,0x435141,0x37493d][(s*3|0)%3],1.9+(s*7|0)%3*.45):conifer(t,P(s,d),h,h*.19,0x4b5842,1.2)
  for(const s of poles)if(s>=a&&s<b){
   pole(t,P(s,-4.35),{h:8.4,arm:N,white:true})
   const n=poles[poles.indexOf(s)-1];if(n)wires(t,[P(n,-4.35),P(s,-4.35)],{h:8,count:2})
  }
  // Street banners, seen at 369, 377 and 379 s.
  for(const s of [133,69.8,41.8])if(s>=a&&s<b&&!t.detail)box(on(t,t.ground(...P(s,-4))),P(s,s>100?-3.8:-3.4),N,.7,.05,4.7,5.9,0xb7a79f)
  if(a===120)wires(t,[P(133,-4.35),P(97.8,-3.87)],{h:7.9,count:2})
 })),
 // Kerbs, verges, footpaths and lawns. The plain strip covers a centre line that
 // the shared road code paints and the footage does not show.
 ...[[0,75],[75,140],[140,205],[205,300]].map(([a,b])=>near((a+b)/2,1,t=>{
  verge(t,1,a,b);verge(t,-1,a,min(b,250))
  paint(t,a,min(b,229),-.11,.11,.19,0x696968,1,.51);if(!a)paint(t,-.13,.13,-24,24,.18,0x696968,3,.51)
  lawn(t,max(a,14),min(b,250),-15.5,-21.6)
 })),
 near(190,14,t=>{lawn(t,167,217,12.4,15.2);lawn(t,233,272,12.2,19.6);lawn(t,111,146,12.2,14.4);lawn(t,12,104,9.9,21.2,.09);lawn(t,154,165,12.6,14.6);lawn(t,4.7,14,10,60,.09);lawn(t,-35,-5.6,-31,-38.2,.09);lawn(t,-35,-5.6,-42.6,-58,.09)}),
 // School bank: pines, posts of the cross street, painted kerb, forecourt and verge, 386-392 s.
 {at:[-2551,352],draw(t){
  const b=onBank(t.ground),n=b.at(0,1).map((v,i)=>v-b.at(0,0)[i]),u=[n[1],-n[0]]
  for(const [s,d,h,k] of pines)spruce(on(t,b.height(s,d)),b.at(s,d),h,h*k,[0x425745,0x3a4f3f,0x475c49][(s*3+99|0)%3])
  const a=b.at(-9.3,31),c=b.at(-41,31),e=b.at(25,31)
  for(const o of [a,c,e])pole(t,o,{h:9,white:true});wires(t,[e,a,c],{h:8.7,count:3})
  if(t.detail)return
  const v=(s,d,h)=>{const q=b.at(s,d);return [q[0],t.ground(...q)+h,q[1]]}
  for(let s=-31;s<31;s+=2)for(const [p,q] of [[21.6,25.5],[25.5,29],[29,31.9]]){
   const yard=s>=-9&&s<9;if(s>=-7&&s<7&&p<29)continue
   t.quad(v(s,p,yard&&p>28?.217:.11),v(s+2,p,yard&&p>28?.217:.11),v(s+2,yard&&p>28?33.6:q,yard&&p>28?.217:.11),v(s,yard&&p>28?33.6:q,yard&&p>28?.217:.11),yard&&p>28?0x8b8882:turf[noise(s*1.9,p)*3.99|0],1,1)
  }
  for(let i=-6;i<6;i++)box(t,b.at(i*1.5+.75,33.75),u,1.46,.22,0,.27,i%2?0xa8963f:0x77756c)
 }},
 near(127,0,t=>{zebra(t,127);
  // Give-way sign of the lane, seen from behind at 367 s.
  if(!t.detail){const o=P(146.6,5.2),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+2.5,o[1]],.035,0xaeb0ac,5)
   const q=(a,h,k)=>{const r=P(146.6+a,5.2+k);return [r[0],y+h,r[1]]};t.tri(q(-.4,2.75,-.05),q(.4,2.75,-.05),q(0,2.05,-.05),0xa9aca9,1,.95);t.tri(q(-.4,2.75,.05),q(.4,2.75,.05),q(0,2.05,.05),0xb8463c,1,.95)}
  if(!t.detail)box(t,P(156.5,13.3),A,.6,.6,0,.85,0x6d4b40);sign(t,P(124.5,6.5),A,{h:2.3});sign(t,P(129.5,-6.5),[-A[0],-A[1]],{h:2.3})}),
 near(8,0,t=>{zebra(t,8.5,true);school(t,15);sign(t,P(11.5,6.3),A,{h:2.6,color:0x2d62a6});if(!t.detail)box(t,P(11.45,6.3),N,.62,.05,1.6,2.15,0xd9dbd8)
  fence(t,[[-2527.8,348.6],[-2519.6,358.6]],{h:1.05,color:0x2e3130})}),
 // Bus stop and speed hump signs, platform, memorial stele, 374-378 s.
 near(66,7,t=>{
  sign(t,P(84,6.35),A,{h:2.75,size:.8,color:0x2b4f9c});sign(t,P(84.05,6.4),A,{shape:'triangle',h:1.8,size:.8})
  if(!t.detail){box(t,P(84.2,6.35),N,.46,.03,2.55,2.9,0xe8e9e6);box(t,P(82.6,7.2),A,.95,.6,0,.75,0xd9cf2e)}
  // Slab platform behind the bay and a flat-roofed glazed shelter, 377 s.
  paint(t,57,72,7.7,10.3,.235,0xa5a198,2.5)
  {const c=P(63,12),k=(a,b)=>P(63+a,12+b)
   if(!t.detail){
    paint(t,60.3,65.7,10.3,13,.23,0x9a968e,2.7);box(t,c,A,5,2,2.45,2.62,0x3b3f41)
    for(const a of [-2.3,0,2.3])for(const b of [-.8,.8])box(t,k(a,b),A,.07,.07,0,2.45,0x44494b)
    box(t,k(0,.82),A,4.6,.03,.35,2.1,0x9fabae);box(t,k(0,.45),A,3.6,.4,.42,.5,0x6a5646)
   }else for(const a of [-1.15,1.15])box(t,k(a,.79),A,.05,.03,.35,2.1,0x44494b)}
  const o=P(46,11.3)
  if(!t.detail){
   box(t,o,N,3.4,1.5,-.3,.3,0x8f8a80)
   for(const s of [-.78,.78])box(t,P(46,11.3+s),N,.85,.42,.3,3.4,0xc4b4a4)
   box(t,o,N,.72,.5,.3,2.1,0x8c8b87);box(t,P(46.05,11.3),N,.6,.55,1.75,2.5,0xb0aea8);box(t,P(46.1,11.3),N,.42,.62,2.35,3.25,0xb0aea8)
  }else for(let i=0;i<6;i++)box(t,P(46.27,11.3),N,.5,.02,.55+i*.2,.62+i*.2,0xd9d7cf)
  hedge(t,[P(48,9.9),P(48,12.9)],{h:.45,w:.7,color:0x6a5647})
 }),
 near(75,17,t=>{hedge(t,[P(97,17),P(66,17)],{h:.95,w:1.1,color:0x6b5f50});hedge(t,[P(50,17),P(38,17)],{h:.9,color:0x3c4a38})}),
 // Supermarket forecourt: paving, low stone wall, kiosk and sales booth, 363-367 s.
 near(135,18,t=>{
  paint(t,110,166,14.7,35,.125,0x696968,2.5,.51);paint(t,141.5,160,35,72,.125,0x696968,2.5,.51);lawn(t,160,222,33.5,57,.11)
  if(!t.detail)for(let s=114;s<144;s+=3)box(t,P(s+1.5,14.6),A,3.05,.45,-.3,.75,0x5d5952,0x827d73)
  const k=P(159,17.6)
  if(!t.detail){box(t,k,A,7,5,-.3,.18,0x8d8a82);box(t,P(159,14.9),A,7,.5,-.3,.06,0x6e6b64)}
  kiosk(t,k,[-N[0],-N[1]],{w:4.2,d:3.2,h:3,wall:0xa7a9a8,roof:0x2f3a78,sign:0x35407f})
  const w=wall(t,P(161.1,16),P(156.9,16),t.ground(...k))
  if(!t.detail)box(t,P(159,15.92),A,4.1,.08,.25,1.05,0xd3cf9a)
  const b=P(164.6,20.5)
  if(!t.detail){box(t,b,A,2.6,2.6,-.2,2.5,0x7b716c);box(t,b,A,2.9,3,2.5,2.65,0x55504e);box(t,P(164.6,19.15),A,1.9,.06,.8,1.9,0x6b2f35)}
 }),
 // Terrace in front of the shops, 356-361 s.
 near(185,15,t=>{
  if(t.detail)return
  for(let s=166.9;s<217;s+=3.1)box(t,P(s,16.6),A,3.15,2.6,-.5,.62,0x3f3e3b,0x9b968c)
  bench(t,P(211.5,14.2),[-A[0],-A[1]]);for(const s of [190.5,201.5])box(t,P(s,14.3),A,.9,.5,0,.5,0x7b776d)
  for(const s of [178,197,207,216])for(let i=0;i<3;i++)box(t,P(s,15.2-i*.3),A,3,.3,-.3,.47-i*.15,0x8d8980)
 }),
 // Lane: rendered wall of the offices, panel kiosk beside the house gable, 339-348 s.
 {at:[-2345,220],draw(t){
  if(!t.detail){
   const v=(k,o,h)=>{const q=lane(k,o);return [q[0],t.ground(...q)+h,q[1]]}
   const rect=(k,K,o,O,h,c)=>{for(let a=k;a<K-.01;a+=2){const e=min(K,a+2);t.quad(v(a,o,h),v(e,o,h),v(e,O,h),v(a,O,h),c,1,1)}}
   for(const o of [-2.05,1.9])for(let k=2;k<32;k+=2)box(t,lane(k+1,o),[-.596,-.803],1.97,.16,-.1,.24,0x96938a)
   rect(2,31,-2.15,-2.7,.16,turf[0]);rect(14,28,2,3.6,.17,0x8c8b80);rect(28,30.3,2,8,.15,turf[1]);rect(3,14,2,4.5,.13,turf[1])
  }
  // The lane wall and the poster kiosk stand in s05.js. This is the scalloped return along the footpath.
  const c=lane(28.6,-3.3);rendered(t,[c,[c[0]+.7745*6.5,c[1]-.6327*6.5]],true)
 }},
 {at:P(224,7),draw(t){if(!t.detail)box(t,P(222.5,6.6),A,.95,.6,0,.75,0xd9cf2e)}},
 // Blue sheet-metal kiosk across the avenue, 346-349 s.
 {at:[-2352.5,180],draw(t){
  if(t.detail)return
  const o=[-2353.4,180.6],d=[.753,-.657]
  box(t,o,d,3.9,2.3,-.3,.5,0x6a6a66);box(t,o,d,4.1,2.5,.5,2.6,0x5f7d9f);box(t,o,d,4.7,3.1,2.6,2.76,0x5c4e45)
 }},
 {at:P(196,-21),draw(t){fence(t,[P(199.5,-21.5),P(191,-21.5)],{type:'mesh',h:1.3,color:0x4a4d4b});hedge(t,[P(199,-22.6),P(192,-22.6)],{h:1.1,color:0x6a5647})
  hedge(t,[P(121.5,-23),P(121.5,-48)],{h:1,color:0x5d4a40})}}
]}
