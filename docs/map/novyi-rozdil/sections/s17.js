// Third drive, 62-121 s: the stadium, the fenced artificial pitch, the retaining wall under
// the bank north of school 5, the shed at the school corner, and the blocks to the west.
// Seen: pitch, fence and goals 62-73 s; shed 84-88 s; notice canopy 88-90 s; wall, bank and
// trees 88-103 s; worn paths, half-buried tyres and the big goal 119-121 s; block ends 62-68 s;
// stepped panel blocks beyond the stadium 66-73 and 119-121 s; brick block 26-29 s.
// Camera azimuth was fitted to mapped block corners; props are good to about 2-3 m.
// Estimated: the cinder oval (its line is from the map, the film shows only grass), the second
// big goal, all yards west of the pitch, and every elevation that faces away from the car.
import {box,tube,tree,birch,shrub,spruce,hedge,pole,wires,grassTuft,shade} from '../props.js?v=sv12'
import {block} from '../block.js?v=sv12'
import {rnd,lay,blot,way} from './s07.js?v=sv12'
const {max,min,hypot,ceil,cos,sin,PI,round,abs}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ramp=(v,a,b)=>{const q=clamp((v-a)/(b-a));return q*q*(3-2*q)}
const frame=([x,z],[a,b],[c,d])=>(s,o=0)=>[x+a*s+c*o,z+b*s+d*o]
// N: road north of the school, s eastwards, o to the north. W: road west of it, o to the west.
// S: stadium, s along the long axis to the east, o to the north.
const N=frame([-927,-125.9],[.914,-.406],[.406,.914]),W=frame([-965.17,-206.13],[.4295,.903],[-.903,.4295])
const S=frame([-880,-98],[.914,-.406],[.406,.914])
const road=2.55
const grass=0x646c42,pale=0x7d7a57,soil=0x6a6150,leaf=0x69603f,stone=0x8f8c83
const on=(t,f)=>({...t,ground:(x,z)=>t.ground(x,z)+f(x,z)})
const inv=(o,a,b)=>(x,z)=>[(x-o[0])*a[0]+(z-o[1])*a[1],(x-o[0])*b[0]+(z-o[1])*b[1]]
const toN=inv([-927,-125.9],[.914,-.406],[.406,.914]),toS=inv([-880,-98],[.914,-.406],[.406,.914])
// --- Ground -----------------------------------------------------------------
// Kerbstones from s=a to b at offset o of a frame; w points away from the road.
function kerb(t,f,a,b,o,w=.18,h=.27){
 if(t.detail)return
 const n=max(1,round((b-a)/2.2)),p=(s,d,k)=>{const q=f(s,d);return [q[0],t.ground(...q)+k,q[1]]}
 for(let i=0;i<n;i++){
  const s=a+(b-a)*(i+.01)/n,e=a+(b-a)*(i+.985)/n,H=h-.05*rnd(i,a),c=shade(stone,.9+.16*rnd(i,o))
  t.quad(p(s,o,-.05),p(e,o,-.05),p(e,o,H),p(s,o,H),c,1,.8);t.quad(p(s,o,H),p(e,o,H),p(e,o+w,H),p(s,o+w,H),c,1)
  t.quad(p(s,o+w,0),p(e,o+w,0),p(e,o+w,H),p(s,o+w,H),c,1,.75)
 }
}
// Kerb with a grass strip that covers the verge of the road.
function edge(t,f,a,b,side=1,wide=2.6){
 kerb(t,f,a,b,side*road,side*.18)
 lay(t,f,a,b,side*(road+.17),side*(road+wide),[.2,.1],grass,{alt:pale,mix:.3,rag:[0,.4],step:2.6})
}
// Asphalt over the whole carriageway, so that the earth verge of the base road is covered.
const worn=0x6d6b66,fresh=0x515253
function asphalt(t,f,a,b,l=-road,r=road,c=worn){
 const o={step:2,tag:.51,vary:.09},k=.28
 lay(t,f,a,b,l+k,r-k,.24,c,{...o,n:4});lay(t,f,a,b,l,l+k,[.15,.24],c,{...o,n:1});lay(t,f,a,b,r-k,r,[.24,.15],c,{...o,n:1})
 for(let i=0;i<(b-a)/9;i++)blot(t,f(a+1+(b-a-2)*rnd(i,a+3),-1.4+2.8*rnd(i,a+4)),[1,rnd(i,2)-.5],.4+.9*rnd(i,5),.25+.35*rnd(i,6),.255,i%3?0x59595b:0x77746d,1)
}
const along=(pts,skip=0)=>{let L=0;for(let i=1;i<pts.length;i++)L+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return [way(pts),skip,L-skip]}
function path(t,pts,w=1.1,c=0x857c6b){const [f,a,b]=along(pts);lay(t,f,a,b,-w/2,w/2,.1,c,{n:2,step:1.6,rag:[.22,.22],vary:.12,alt:shade(c,.9)})}
// Dense brush: staggered rows of dark twigs, far pass only.
function thicket(t,pts,h,deep=3){
 if(t.detail)return
 const [f,a,b]=along(pts),n=round((b-a)/.27)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const s=a+(b-a)*(i+rnd(i,j))/n,o=deep*((j+rnd(i,j+5))/3-.5),q=f(s,o),e=f(s+.5,o),y=t.ground(...q),H=h*(.55+.6*rnd(round(s/2.2),7))*(.7+.45*rnd(i,j+9)),l=2.2*(rnd(i,j+3)-.5),w=.06+.1*rnd(i,j+2)
  const p=(k,z)=>[q[0]+(e[0]-q[0])*2*k,y+z,q[1]+(e[1]-q[1])*2*k]
  t.tri(p(-w,-.1),p(w,-.1),p(l,H),[0x4a4037,0x554a3f,0x3f3730,0x5c5042][(i+j)%4],1,.8+.35*rnd(i,j+1))}
}
function litter(t,f,a,b,l,r,n,seed=1){ // worn soil and leaves on a lawn
 if(!t.detail)for(let i=0;i<n;i++){const q=f(a+(b-a)*rnd(i,seed),l+(r-l)*rnd(i,seed+1)),k=.35+.8*rnd(i,seed+2);blot(t,q,[1,rnd(i,3)-.5],k*1.5,k*.7,.07+.012*(i%4),[soil,leaf,pale,0x62693f][i%4],2.25)}
 else for(let i=0;i<n*2;i++)grassTuft(t,f(a+(b-a)*rnd(i,seed+4),l+(r-l)*rnd(i,seed+5)),.2+.2*rnd(i,6),.25,i%3?0x6a7048:0x7b7355,6)
}
// Bank above the retaining wall, height over the natural ground.
const wallTop=s=>1.08-.34*clamp(s/50)
function bank(s,o){
 const q=ramp(s,-9,2)*(1-ramp(s,46,64)),h=wallTop(s)-.06
 if(o<4.75)return 0
 return (o<9?h+(2.15-h)*ramp(o,4.75,9):2.15*(1-ramp(o,10.5,15)))*(s>-4?q+(1-q)*(o<6?ramp(s,-4,-3)*(1-ramp(s,50,52)):0):q)
}
const onBank=t=>on(t,(x,z)=>bank(...toN(x,z)))
// Bank behind the far side of the stadium.
const ridge=(s,o)=>2.1*ramp(o,31,38)*(1-ramp(o,43,52))*ramp(s,-72,-56)*(1-ramp(s,58,76))
const onRidge=t=>on(t,(x,z)=>ridge(...toS(x,z)))
function mound(t,f,h,a,b,rows,pal){
 if(t.detail)return
 const n=ceil((b-a)/3),p=(s,o)=>{const q=f(s,o);return [q[0],t.ground(...q)+.07+h(s,o),q[1]]}
 for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n,l=rows[j-1],r=rows[j]
  t.quad(p(s,l),p(e,l),p(e,r),p(s,r),pal[rnd(i+a,j)*pal.length|0],2.25,.9+.14*rnd(j,i))}
}
// --- Retaining wall, lamp posts, trees on the bank, 88-103 s -----------------
function retaining(t){
 const a=-4,b=51,n=22,p=(s,o,h)=>{const q=N(s,o);return [q[0],t.ground(...q)+h,q[1]]}
 if(t.detail){for(let i=0;i<90;i++)grassTuft(t,N(-3+53*rnd(i,1),2.9+1.4*rnd(i,2)),.22,.25,i%3?0x68704a:0x7c6f52,6);return}
 for(let i=0;i<n;i++){
  const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n,H=wallTop(s),J=wallTop(e)
  t.quad(p(s,4.5,-.3),p(e,4.5,-.3),p(e,4.5,J),p(s,4.5,H),0x55544b,1,.93+.1*rnd(i,1))
  t.quad(p(s,4.44,H-.1),p(e,4.44,J-.1),p(e,4.44,J),p(s,4.44,H),0x8f8d76,1,.95)
  t.quad(p(s,4.44,H),p(e,4.44,J),p(e,4.82,J),p(s,4.82,H),0xa09d85,1)
  // Render fallen off in ragged pale patches under the coping and at the foot.
  if(rnd(i,20)<.62)for(let k=0;k<2;k++){const c=clamp(s+2.5*rnd(i,k+4),a+1.5,b-1.5),w=.2+.5*rnd(i,k+8),h=wallTop(c),d=.1+.34*rnd(i,k+12)**2
   t.tri(p(c-w,4.48,h-.08),p(c+w,4.48,h-.08),p(c+w*.2,4.48,h-.08-d),0x8b8970)
   t.tri(p(c-w*1.4,4.48,.1),p(c+w*1.5,4.48,.1),p(c,4.48,.14+d*.5),0x827f69)}
 }
 for(const s of [a,b])t.quad(p(s,4.5,-.3),p(s,4.82,-.3),p(s,4.82,wallTop(s)),p(s,4.5,wallTop(s)),0x6d6b60,1,.8)
 kerb(t,N,-1,51.4,road);asphalt(t,N,-3,14.5);asphalt(t,N,14.5,51.5,-1.62)
 lay(t,N,-3,51,road+.17,4.5,[.2,.24],grass,{alt:leaf,mix:.3,n:3,step:1.8})
 mound(t,N,bank,-9,64,[4.8,6,7.4,9,10.5,12.5,15],[0x626b42,0x6b7148,0x5d663f,0x74734f,0x686646])
}
const bankTrees=[['b',10,8,14],['t',15.5,9,12.5,4.4],['b',25,7.6,15],['t',28.6,10.2,11.5,4],['t',33,9.2,10.5,3.2],['t',37.5,9.4,10,3.2],['t',43,10.5,9,3]]
function grove(t){const g=onBank(t);for(const [k,s,o,h,r] of bankTrees)k==='b'?birch(g,N(s,o),h,h*.2):tree(g,N(s,o),{h,r,form:'broad'})}
// Dark concrete lamp posts with one short arm over the road.
const posts=[W(-7,4),W(34.9,3.5),W(62,3.2),N(30,4.05)]
function lamps(t){
 const arms=[[.903,-.43],[.903,-.43],[.903,-.43],[-.406,-.914]]
 posts.forEach((o,i)=>pole(t,o,{h:8.1,color:0x5d584f,arm:arms[i]}))
 wires(t,[...posts,[-884,-141]],{h:7.7,count:1,sag:.7})
}
// Open canopy with white notice boards at the bend, 88-90 s. Board text left out.
function notice(t){
 const u=[.914,-.406],c=s=>N(s,3.25)
 if(t.detail){for(let i=0;i<5;i++)box(t,N(-1.1+i*.55,2.69),u,.3,.02,.55+.2*(i%2),.85+.2*(i%2),[0xb9a347,0x55595b,0x8d9a4c][i%3]);return}
 box(t,c(0),u,4.9,1.5,-.1,.16,0x8a867b)
 for(const s of [-2.2,0,2.2])for(const o of [2.62,3.9])box(t,N(s,o),u,.09,.09,0,o<3?2.3:2.45,0x2e302f)
 box(t,c(0),u,4.9,1.7,2.35,2.43,0x45433f)
 box(t,N(0,2.64),u,4.2,.04,.4,1.4,0xbfc0bb)
}
// Shed along the stone wall by the school's north-west corner, 84-88 s.
function shed(t){
 const o=[-929.6,-136.6],u=[.4207,.9072],v=[-.9072,.4207],f=(s,d)=>[o[0]+u[0]*s+v[0]*d,o[1]+u[1]*s+v[1]*d],y=t.ground(...f(4.5,1)),g=on(t,(x,z)=>y-t.ground(x,z)),L=6.2
 const p=(s,d,h)=>{const q=f(s,d);return [q[0],y+h,q[1]]}
 if(t.detail){
  for(let i=0;i<12;i++)for(let k=0;k<2;k++)box(g,f(2+.34*i+.16*k,.42-.1*k),u,.31,.3,.03+k*.2,.22+k*.2,shade(0xb6b3aa,.85+.2*rnd(i,k)))
  return
 }
 box(g,f(L/2,0),u,L,.35,-.4,1.95,0x56534c,0x605d55)
 for(let i=0;i<40;i++){const s=.2+5.8*rnd(i,1),h=.1+1.5*rnd(i,2),w=.14+.2*rnd(i,3);t.quad(p(s,.19,h),p(s+w,.19,h-.05),p(s+w*1.1,.19,h+.22),p(s+.05,.19,h+.26),[0x6b675d,0x48463f,0x77725f][i%3],1)}
 for(let i=0;i<5;i++){box(g,f(.15+i*1.49,1.2),u,.07,.07,0,2.25,0x35322d)}
 for(const h of [.5,1.05])box(g,f(L/2,1.2),u,L,.05,h,h+.05,0x3a3733)
 t.quad(p(-.2,1.4,2.2),p(L+.2,1.4,2.2),p(L+.2,-.2,2.74),p(-.2,-.2,2.74),0x7a6a66,2)
 t.quad(p(-.2,1.4,2.14),p(L+.2,1.4,2.14),p(L+.2,-.2,2.68),p(-.2,-.2,2.68),0x8c7350,1,.6)
 t.quad(p(-.2,1.41,2.02),p(L+.2,1.41,2.02),p(L+.2,1.41,2.2),p(-.2,1.41,2.2),0x9a7f55,1,.95)
}
// --- Fenced pitch, 62-73 s ---------------------------------------------------
const cage=[[-948.08,-159.62],[-967.56,-151.48],[-950.07,-111.95],[-930.59,-120.09]]
const pc=[-949.08,-135.8],pu=[.4045,.9145],pv=[-.9226,.3857]
const P=frame(pc,pu,pv) // s along the long side to the north, o to the west; 43.2 x 21.1 m
function line(t,f,a,b,w=.1,h=.2,c=0xc9ccc0){ // painted line between two frame points
 const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/3)),l=hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*w/2,z=(b[0]-a[0])/l*w/2
 const p=(k,m)=>{const q=f(a[0]+(b[0]-a[0])*k/n+x*m,a[1]+(b[1]-a[1])*k/n+z*m);return [q[0],t.ground(...q)+h,q[1]]}
 for(let i=0;i<n;i++)t.quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),c,1)
}
function arc(t,f,c,r,a,b,n=12,...o){for(let i=0;i<n;i++){const q=k=>{const g=a+(b-a)*k/n;return [c[0]+r*cos(g),c[1]+r*sin(g)]};line(t,f,q(i),q(i+1),...o)}}
// Goal at s facing down the pitch. d: +1 when the net is on the far side of s.
function goal(t,f,s,d,w,h,deep,c=0xc9c8c0,r=.06){
 const y=t.ground(...f(s,0)),p=(a,o,k)=>{const q=f(a,o);return [q[0],y+k,q[1]]}
 if(t.detail){ // net
  const B=s+d*deep,T=s+d*deep*.35,n=round(w/.45)
  for(let i=0;i<=n;i++){const o=-w/2+w*i/n;t.quad(p(T,o-.01,h),p(T,o+.01,h),p(B,o+.01,.1),p(B,o-.01,.1),0xaeb0aa,1)}
  for(let k=1;k<5;k++){const q=k/5,a=T+(B-T)*(1-q);for(const e of [0,.02])if(!e)t.quad(p(a,-w/2,h*q),p(a,w/2,h*q),p(a,w/2,h*q+.02),p(a,-w/2,h*q+.02),0xaeb0aa,1)}
  return
 }
 for(const o of [-w/2,w/2]){tube(t,p(s,o,0),p(s,o,h),r,c,5);tube(t,p(s,o,h),p(s+d*deep*.35,o,h),r*.6,c,4);tube(t,p(s+d*deep*.35,o,h),p(s+d*deep,o,.08),r*.6,c,4);tube(t,p(s,o,.08),p(s+d*deep,o,.08),r*.5,c,4)}
 tube(t,p(s,-w/2,h),p(s,w/2,h),r,c,5);tube(t,p(s+d*deep*.35,-w/2,h),p(s+d*deep*.35,w/2,h),r*.5,c,4);tube(t,p(s+d*deep,-w/2,.08),p(s+d*deep,w/2,.08),r*.5,c,4)
}
function pitch(t){
 const H=6.1,c=0x262e2a,ends=[0,1,2,3].map(i=>[cage[i],cage[(i+1)%4]])
 if(!t.detail){
  for(let i=0;i<6;i++)lay(t,P,-21.6+i*7.2,-14.4+i*7.2,-10.5,10.5,.17,i%2?0x46663f:0x4b6a42,{n:6,step:2.4,tag:1,vary:.05})
  lay(t,P,-22.4,22.4,-11.2,-10.5,[.1,.17],0x8b887e,{n:1,tag:1});lay(t,P,-22.4,22.4,10.5,11.2,[.17,.1],0x8b887e,{n:1,tag:1})
  for(const e of [-1,1]){line(t,P,[20*e,-9],[20*e,9]);line(t,P,[-20*e,9*e],[20*e,9*e]);arc(t,P,[20*e,0],5.5,e>0?PI/2:-PI/2,e>0?PI*1.5:PI/2,12)}
  line(t,P,[0,-9],[0,9]);arc(t,P,[0,0],3,0,2*PI,16)
  goal(t,P,20,1,3,2,1);goal(t,P,-20,-1,3,2,1)
 }else{goal(t,P,20,1,3,2,1);goal(t,P,-20,-1,3,2,1)}
 const g=(p,h)=>[p[0],t.ground(...p)+h,p[1]]
 for(const [a,b] of ends){
  const L=hypot(b[0]-a[0],b[1]-a[1]),n=round(L/2.6),at=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]
  for(let i=0;i<n;i++){
   const p=at(i),q=at(i+1),l=hypot(q[0]-p[0],q[1]-p[1])
   if(!t.detail){tube(t,g(p,-.1),g(p,H),.05,c,4)
    for(const h of [.15,3.05,H-.04])t.quad(g(p,h),g(q,h),g(q,h+.035),g(p,h+.035),c,1)
    // Thin horizontal strands stand for the mesh from far away.
    for(let k=1;k<12;k++)t.quad(g(p,k*.5),g(q,k*.5),g(q,k*.5+.009),g(p,k*.5+.009),0x454c48,1)
   }else for(const [lo,hi] of [[.15,3.05],[3.05,H-.04]]){
    // Diamond mesh, one strand in four, in two bands of height.
    const m=5,w=l/m,S=hi-lo;for(let k=-ceil(S/w);k<m;k++)for(const f of [0,1]){
     const A=max(0,k),B=min(m,k+S/w);if(B<=A)continue
     const pt=(x,d)=>{const r=(f?m-x:x)/m,o=[p[0]+(q[0]-p[0])*r,p[1]+(q[1]-p[1])*r];return g(o,lo+(x-k)*w+d)}
     t.quad(pt(A,-.006),pt(B,-.006),pt(B,.006),pt(A,.006),0x39423d,1)}
   }
  }
 }
}
// --- Stadium -----------------------------------------------------------------
const oval=[[-824.06,-91.4],[-818.49,-96.83],[-815.31,-103.81],[-813.72,-111.17],[-814.12,-118.92],[-816.9,-125.9],[-821.67,-132.1],[-827.63,-136.75],[-834.79,-139.85],[-848.3,-141.01],[-932.97,-106.52],[-938.94,-101.87],[-943.31,-95.67],[-945.69,-88.3],[-946.49,-80.55],[-944.5,-73.19],[-940.92,-66.6],[-935.36,-60.79],[-928.6,-56.91],[-921.05,-54.97],[-909.12,-55.36],[-826.04,-88.69]]
// Ring moved in by d, outline of a rounded strip 136 x 56 m.
const inset=(p,d)=>p.map((q,i)=>{
 const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],s=n[0]*(-880-q[0])+n[1]*(-98-q[1])>0?1:-1
 return [q[0]+n[0]*s*d,q[1]+n[1]*s*d]})
function stadium(t){
 if(t.detail){goal(t,S,43,1,7.3,2.44,1.8);goal(t,S,-43,-1,7.3,2.44,1.8);return}
 const rings=[0,.9,2.6,4.2,5].map(d=>inset(oval,d)),col=[pale,0x857867,0x8a7c6a,0x7f7660]
 const p=([x,z],h=.1)=>[x,t.ground(x,z)+h,z],mid=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
 for(let i=0;i<oval.length;i++){const j=(i+1)%oval.length,n=ceil(hypot(oval[j][0]-oval[i][0],oval[j][1]-oval[i][1])/3.2)
  for(let k=0;k<n;k++)for(let r=0;r<4;r++){
   // Grass is taking the track back in places.
   const green=rnd(i*9+k,r)<(r===0||r===3?.45:.12)
   t.quad(p(mid(rings[r][i],rings[r][j],k/n)),p(mid(rings[r][i],rings[r][j],(k+1)/n)),p(mid(rings[r+1][i],rings[r+1][j],(k+1)/n)),p(mid(rings[r+1][i],rings[r+1][j],k/n)),green?0x70724e:col[r],2.25,.93+.1*rnd(k,i+r))
  }}
 lay(t,S,-46,46,-20.5,20.5,.06,0x656e42,{n:7,step:6.2,alt:0x6e7349,mix:.45,rag:[1,1],vary:.1})
 for(const e of [-1,1]){blot(t,S(41*e,0),[.914,-.406],4.5,3,.1,soil,2.25);blot(t,S(38*e,1),[.914,-.406],2.5,4,.09,pale,2.25);goal(t,S,43*e,e,7.3,2.44,1.8)}
 blot(t,S(0,0),[1,0],4,3,.09,pale,2.25)
}
// Tyres dug half into the ground along the near edge, 119-121 s.
function tyres(t){
 if(t.detail)return
 for(const [x,z,d] of [[-847.5,-133.4,.3],[-842.1,-131.8,.1],[-836.6,-131.6,-.15],[-831.3,-132.3,1.2],[-853.4,-131.6,.5]]){
  const y=t.ground(x,z),u=[sin(d),cos(d)],v=[cos(d),-sin(d)],p=(r,a,w)=>[x+u[0]*r*cos(a)+v[0]*w,y+r*sin(a),z+u[1]*r*cos(a)+v[1]*w]
  for(let i=0;i<8;i++){const a=PI*i/8,b=PI*(i+1)/8;t.quad(p(.68,a,-.17),p(.68,b,-.17),p(.68,b,.17),p(.68,a,.17),0x2c2c2b,1,.8+.3*sin(a));t.quad(p(.36,a,-.17),p(.36,b,-.17),p(.36,b,.17),p(.36,a,.17),0x1d1d1c,1)
   for(const w of [-.17,.17])t.quad(p(.36,a,w),p(.68,a,w),p(.68,b,w),p(.36,b,w),0x353534,1,.95)}
 }
}
function farBank(t){
 mound(t,S,ridge,-72,76,[30,33,35.5,38,43,47,52],[0x716e4b,0x76724f,0x6c6b46,0x736b4b])
 const g=onRidge(t)
 thicket(g,[S(-70,46),S(-20,45),S(30,46),S(74,45)],3.6,5);thicket(g,[S(-74,40),S(-82,22),S(-80,4)],2.8,4)
 if(!t.detail)for(let i=0;i<14;i++){const s=-64+10*i+4*rnd(i,1);shrub(g,S(s,41+5*rnd(i,2)),2+1.9*rnd(i,3),2+rnd(i,4),[0x4a4037,0x51463c,0x433b33][i%3])}
 if(t.detail)for(let i=0;i<110;i++)grassTuft(g,S(-60+125*rnd(i,5),33+7*rnd(i,6)),.5,.35,0x8b7f5d,7)
}
// --- Blocks -------------------------------------------------------------------
const silicate=0xaca99f
const sides=p=>p.map((b,i)=>{const a=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]);return {a,b,L,u:[(b[0]-a[0])/L,(b[1]-a[1])/L]}})
// Silicate brick block: parametric bays plus an attic with slits and dark coping.
// stripes: brick-red strips on the attic, 26-29 s. lift: loggias framed by piers.
// Outlines cut at x=-1050 are drawn whole and a little larger: the other half, which the
// city layer draws by itself, then stays inside.
function brick(at,o={}){return {at,outline:o.outline&&swell(o.outline,.12),draw(p,t){
 const spec={floors:6,storey:2.8,plinth:.9,parapet:1.6,wall:silicate,base:0x85817a,trim:0x8d897f,roofColor:0x66645e,balcony:[0xc2c0b7,0x9a9b95,0xb0aa9c,0x8d8271],
  front:['wwswwgwwswwg','wwwxwgbwwwxg'],back:['wwwgwwwwgwww','bwwgwwwwgwwb'],end:['wwww','gwwb','bwwg','gwwg','gwwb','gwwb'],...o}
 const e=block(spec,p,t.ground,t.quad,t.tri,t.fill,t.detail)
 if(t.detail)return
 const y=max(...p.map(q=>t.ground(...q)))
 for(const {a,b,L,u} of sides(p)){
  if(L<.4)continue
  const n=[u[1],-u[0]],k=.86+.1*abs(u[0]),q=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
  const face=(l,r,h,H,d,c)=>t.quad(q(l,h,d),q(r,h,d),q(r,H,d),q(l,H,d),c,1,k)
  face(-.1,L+.1,e-.16,e+.06,.14,0x57544e)
  if(L<5)continue
  const m=max(1,round(L/5.5))
  for(let i=0;i<m;i++){const c=L*(i+.5)/m;face(c-.11,c+.11,e-1.2,e-.55,.03,0x35373a)
   if(spec.stripes&&i%2)face(c+1.6,c+2.5,e-1.9,e-.2,.035,0x86564a)}
  for(let i=0;i<L/4;i++){const c=1+(L-2)*rnd(i,L),h=1+(e-3)*rnd(i,L+1),w=min(.5+rnd(i,2),c,L-c);face(c-w,c+w,h,h+.3+.7*rnd(i,4),.012,shade(spec.wall,.94+.1*rnd(i,5)))}
 }
}}}
// Blocks deep in the yards: nothing but their tops shows from the car, so they stay simple.
const plain={front:['W.s.W.s.W','Wg..W..gW'],back:'.W..W..W.',end:'.W.'}
// Tall panel blocks behind the stadium lie outside the surveyed quarter and are drawn by the
// village layer. These shells wrap them in the grey panels and loggias of 66-73 and 119-121 s.
const swell=(p,d)=>{const s=p.reduce((m,[a,b],i)=>{const [c,e]=p[(i+1)%p.length];return m+a*e-b*c},0)>0?-1:1
 return p.map((q,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],f=([x,z],[u,v])=>{const l=hypot(u-x,v-z);return [-(v-z)/l*s,(u-x)/l*s]},n=f(a,q),r=f(q,b),c=max(.35,1+n[0]*r[0]+n[1]*r[1])
  return [q[0]+d*(n[0]+r[0])/c,q[1]+d*(n[1]+r[1])/c]})}
const towers=[
 [[-886.86,107.8],[-876.93,101.99],[-890.84,79.9],[-895.21,82.61],[-905.55,66.33],[-910.71,69.43],[-909.52,71.37],[-943.31,92.3],[-936.15,103.15],[-903.16,82.61],[-902.76,83.77],[-900.78,82.61],[-899.19,84.94],[-900.78,85.71]],
 [[-886.86,107.8],[-909.52,121.75],[-908.33,123.69],[-930.19,136.87],[-923.83,146.56],[-901.97,133.38],[-903.16,131.44],[-882.09,118.27],[-884.88,114],[-880.5,111.29],[-884.08,106.25]],
 [[-841.94,82.22],[-863.81,95.79],[-857.45,106.25],[-834.79,91.91],[-836.38,89.59],[-822.07,80.29],[-824.85,76.41],[-823.66,76.02],[-832.8,62.46],[-842.74,68.66],[-837.17,77.19],[-842.74,80.67]]]
function skyline(i){return t=>{
 const p=swell(towers[i],.45),w=[0xb0aea8,0xa9a8a3,0xaaa9a4][i]
 const fill=(q,emit)=>{const c=q.reduce((a,b)=>[a[0]+b[0]/q.length,a[1]+b[1]/q.length],[0,0]);triangulate(q,emit,c)}
 if(!t.detail)block({floors:10,storey:3.05,plinth:1,parapet:3,wall:w,base:0x85827b,trim:0x77756f,roofColor:0x66645f,balcony:[0x8f8f8b,0xc4c3bd,0x6c6c69,0xa79c8b],face:[-880,-100],
  front:['wwbwwgwbwwgw'],back:['wwwbwwwbwww'],end:['bwwg']},p,t.ground,t.quad,t.tri,fill,false)
 if(t.detail)return
 // White panel fields on the elevations towards the stadium.
 const y=max(...p.map(q=>t.ground(...q)))
 for(const {a,b,L,u} of sides(p))if(L>9){const n=[u[1],-u[0]],q=(s,h)=>[a[0]+u[0]*s+n[0]*.06,y+h,a[1]+u[1]*s+n[1]*.06]
  for(let k=1;k<10;k++)t.quad(q(0,1+k*3.05-.03),q(L,1+k*3.05-.03),q(L,1+k*3.05+.03),q(0,1+k*3.05+.03),0x8a8984,1)}
}}
function triangulate(p,emit){ // ear clipping for the roof
 const q=p.slice(),area=q.reduce((m,[a,b],i)=>{const [c,d]=q[(i+1)%q.length];return m+a*d-b*c},0);if(area<0)q.reverse()
 const x=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 for(let i=0,miss=0;q.length>2&&miss<=q.length;){const n=q.length;i%=n;const a=q[(i+n-1)%n],b=q[i],c=q[(i+1)%n]
  if(x(a,b,c)>0&&!q.some(r=>r!==a&&r!==b&&r!==c&&x(a,b,r)>=0&&x(b,c,r)>=0&&x(c,a,r)>=0)){emit(a,b,c);q.splice(i,1);miss=0}else{i++;miss++}}
}
// --- West lawn and yards ------------------------------------------------------
function lawn(t){
 asphalt(t,W,0,6,-road,road,fresh);asphalt(t,W,6,40,-1.95,road,fresh);asphalt(t,W,40,65,-1.68,road,fresh);asphalt(t,W,65,89,-road,road,fresh);asphalt(t,W,66,89,road,4.4,worn);edge(t,W,5,66,1,2.2);edge(t,along([[-965.17,-206.13],[-972.33,-210.78]])[0],0,8.5,-1,1)
 litter(t,W,4,44,4,24,26,3)
 path(t,[[-968.5,-199],[-975,-178],[-982,-156],[-986,-137],[-986,-127]],1.3,0x8d887c)
 const far=[[-966,-160],[-969,-149],[-969.5,-141],[-966.5,-133],[-963,-124],[-960,-116],[-957.5,-110]]
 for(let i=0;i<22;i++){const k=i/22*(far.length-1),j=k|0,f=k-j,q=[far[j][0]+(far[j+1][0]-far[j][0])*f-2-3.5*rnd(i,1),far[j][1]+(far[j+1][1]-far[j][1])*f+3*rnd(i,2)];if(i>5&&!t.detail)shrub(t,q,2+1.3*rnd(i,3),1.9+.5*rnd(i,4),i%2?0x433a33:0x4e433b)}
 if(!t.detail)for(let i=0;i<8;i++)shrub(t,[-973-i*1.6,-137+1.8*rnd(i,8)],1.2+.7*rnd(i,9),1.5,0x5f4d43)
 thicket(t,far.map(([x,z])=>[x-4,z+1]).slice(1),2.6);thicket(t,[[-972,-136],[-984,-134]],1.7)
 spruce(t,[-970,-117],14,4,0x2b3d31)
 birch(t,[-975,-100],17,3.4)
 // Old fruit trees in front of the block end.
 for(const [x,z,h,r] of [[-978,-132.5,6,3],[-983.5,-131.8,6.4,3.1],[-991,-130.5,6.2,3],[-996,-133,5.6,2.8]])tree(t,[x,z],{h,r,form:'orchard'})
}
const yardRoads=[
 [[-965.17,-206.13],[-972.33,-210.78],[-984.25,-237.52],[-1013.27,-226.28],[-1017.24,-219.69],[-1043.88,-208.84],[-1032.35,-179],[-1050,-171.7]],
 [[-1050,-135],[-1033.94,-127.06],[-1006.11,-137.53],[-987.43,-144.5]],
 [[-1033.94,-127.06],[-1036.32,-94.12],[-1008.9,-89.08],[-1006.11,-106.52],[-1006.11,-134]]]
function yards(t){
 // Kerbs and grass along every straight, cut back at the bends and mouths.
 yardRoads.forEach((r,n)=>r.slice(1).forEach((q,i)=>{const a=r[i],L=hypot(q[0]-a[0],q[1]-a[1]),f=way([a,q]);asphalt(t,f,0,L);if(L<11)return
  for(const e of [-1,1])if(!(n===0&&i===0)&&!(n===1&&i===1&&e<0))edge(t,f,4,L-4,e,2)}))
}
function south(t){
 const A=along([[-939.73,-217.37],[-965.17,-206.13]]),B=along([[-853.47,-253.02],[-927.01,-222.79]])
 asphalt(t,A[0],0,27.7);asphalt(t,B[0],28.5,79.6);edge(t,A[0],4,23,-1,2.6);edge(t,B[0],34,75,-1,2.6)
 const C=along([[-939.73,-217.37],[-972.33,-289.46]]),D=along([[-927.01,-222.79],[-961.2,-294.5]])
 asphalt(t,C[0],2.4,76);asphalt(t,D[0],2.4,76);edge(t,C[0],5,67,1,2.2);edge(t,C[0],5,67,-1,2.2);edge(t,D[0],5,67,1,2.2);edge(t,D[0],5,67,-1,2.2)
 litter(t,B[0],36,73,-6,-14,14,8)
 // Lamp with two heads at the corner and young trees, 26-28 s.
 pole(t,[-900.5,-237.8],{h:8.5,color:0x6a655b,arm:[.38,.92]})
}
// Worn paths from the road paths of the next section on to the tyres and the goal, 119-121 s.
function trails(t){
 const c=0x857d73
 path(t,[[-850,-147],[-843,-141],[-839.5,-134],[-839,-124]],1.2,c)
 path(t,[[-866,-149.6],[-868,-142],[-878,-134.5],[-889,-127]],.9,c)
 litter(t,S,20,62,-38,-31,14,5)
}
const prop=(at,draw)=>({at,draw})
export default {
 id:'s17',route:[],pave:false,
 buildings:[
  brick([-990,-100],{back:plain.back,face:[-940,-110],front:['wwsgwwwwgsww','wwwgwwwwgwww']}),
  brick([-995,-165],{face:[-960,-190],outline:[[-1030.76,-156.13],[-1033.54,-154.97],[-1034.34,-156.9],[-1042.68,-153.03],[-1044.27,-155.74],[-1051.03,-152.64],[-1043.48,-137.14],[-1036.72,-140.24],[-1037.52,-141.79],[-1026.39,-146.44],[-1025.19,-144.11],[-994.19,-157.68],[-993.79,-156.52],[-988.23,-158.84],[-995.38,-173.96],[-989.42,-176.67],[-1002.14,-203.8],[-1014.06,-198.38],[-1001.34,-171.24],[-1000.55,-171.63],[-999.75,-169.69]],end:['wgwww','wgbww']}),
  brick([-1005,-74],{face:[-1020,-110],...plain,end:'.ww.',outline:[[-1054.21,-95.28],[-1057.79,-78.62],[-1051.03,-77.45],[-1050.63,-79.39],[-1044.67,-78.23],[-1044.27,-79.39],[-1042.29,-79],[-1043.08,-74.35],[-1015.65,-68.54],[-1014.86,-71.25],[-1007.31,-69.7],[-1007.7,-67.38],[-999.75,-65.83],[-996.57,-80.55],[-1012.87,-83.65],[-1013.67,-80.55],[-1039.11,-85.98],[-1039.11,-86.75],[-1042.29,-87.53],[-1041.89,-89.47],[-1048.25,-91.02],[-1047.85,-93.73]]}),
  brick([-1046,-115],{...plain,face:[-1020,-110],outline:[[-1047.85,-93.73],[-1041.09,-123.57],[-1054.21,-126.29],[-1060.57,-96.44]]}),
  brick([-1019,-5],{face:[-960,0],wall:0xb5ad99,...plain,outline:[[-1062.96,-33.66],[-1062.56,-35.21],[-1068.92,-36.76],[-1072.5,-19.71],[-1066.14,-18.54],[-1065.74,-20.48],[-1059.78,-19.32],[-1059.78,-20.48],[-1055.8,-19.71],[-1056.2,-18.54],[-1054.21,-18.15],[-1053.81,-21.26],[-1049.44,-20.48],[-1049.44,-19.71],[-1037.12,-16.6],[-1037.12,-15.44],[-1033.54,-14.67],[-1033.54,-16.22],[-1030.76,-15.44],[-1031.55,-12.34],[-1020.82,-9.63],[-1020.82,-8.47],[-1022.01,-8.85],[-1028.37,20.21],[-1015.65,22.93],[-1009.29,-6.14],[-1014.46,-6.92],[-1010.88,-22.81],[-1017.24,-24.36],[-1018.04,-22.42],[-1027.98,-24.74],[-1027.18,-27.84],[-1031.16,-28.62],[-1031.55,-27.07],[-1033.14,-27.46],[-1032.75,-29.01],[-1045.86,-32.49],[-1046.26,-31.33],[-1051.43,-32.49],[-1051.43,-33.27],[-1053.42,-33.66],[-1054.21,-29.39],[-1057.39,-30.17],[-1056.99,-32.11]]}),
  brick([-1042,-227],{...plain,face:[-1020,-190],outline:[[-1026.78,-241.01],[-1067.33,-223.57],[-1061.76,-211.17],[-1060.17,-211.94],[-1058.98,-210],[-1065.74,-206.9],[-1053.02,-179],[-1041.49,-183.65],[-1055.4,-213.88],[-1021.22,-228.61]]}),
  brick([-1000,-250],{...plain,face:[-1000,-200]}),
  brick([-964,-241],{back:plain.back,face:[-930,-250],end:['wwww','gwwg']}),
  brick([-925,-259],{back:plain.back,face:[-870,-250],stripes:true,front:['wwswwgwwswwx','wwwwwxwwwwwx'],end:['wwww','xwwx']})
 ],
 props:[
  prop([-905,-130],retaining),prop([-904,-127],grove),prop([-940,-165],lamps),prop([-925.2,-122.6],notice),prop([-923,-134],shed),
  prop([-949,-136],pitch),prop([-880,-98],stadium),prop([-842,-132],tyres),prop([-862,-60],farBank),prop([-845,-145],trails),
  prop([-970,-150],lawn),prop([-1020,-150],yards),prop([-930,-240],south),
  prop([-900,20],skyline(0)),prop([-895,22],skyline(1)),prop([-840,20],skyline(2))
 ],
 trees:[
  [-964,-104,11,3],[-967.5,-95,10,2.6],[-959,-99,9,2.6],
  [-833.5,-83,13,4],[-859,-71.5,10.5,4.2],[-897,-51,9,2.8],[-922,-44,10,2.8],[-806,-94,8,2.6],[-953,-62,11,3],[-956,-78,9,2.8],
  [-905,-247,9,3],[-897,-243.5,10,3],[-908,-239,7,2.4],[-955,-221,11,3.2],
  [-1022,-102,9,3],[-1025,-197,10,3],[-984,-212,10,3]]
}
