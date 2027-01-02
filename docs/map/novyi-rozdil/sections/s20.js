// Fourth drive, 186-216 s: the avenue from the side lane at (-1310,-618) down to the corner
// with the town's ring street at (-1184,-772). Seconds used: 186-191 (two-storey yellow
// building behind thujas), 192-195 (side lane, birch, larches, orange shop), 196-205
// (five-storey hostel), 206-209 (end wall of the nine-storey hostel), 210-216 (orchard, hedge).
// The ring street east of the corner, 234-256 s, is already built by s13.
// Camera distance was worked out from storey heights: 199 s is at s=54.5, 204.5 s at s=98.
// Estimated: storey heights, roof pitch, positions of trees (3 m), rear elevations of all
// three buildings and the far end of the hostel (plain continuation of the visible rhythm).
import {box,tube,tree,birch,shrub,spruce,thuja,hedge,fence,pole,wires,bins,verge,grassTuft,own,shade} from '../props.js?v=sv21'
import {rnd,lay,blot} from './s07.js?v=sv21'
const {max,min,hypot,cos,sin,PI,abs,round}=Math
// Street frame: s metres from the lane, d metres to the right (south-west).
const A=[.6326,-.7745],N=[-.7745,-.6326]
const Q=(s,d)=>[-1310.2+A[0]*s+N[0]*d,-617.75+A[1]*s+N[1]*d]
const near=(s,d,draw)=>({at:Q(s,d),draw})
const neg=([a,b])=>[-a,-b]
const on=(t,y)=>({...t,ground:()=>y})
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
const low=(t,p,y)=>min(...p.map(q=>t.ground(...q)))-y-.8
const glass=[0x56646b,0x6a777c,0x47545b,0x7b8587]
// Elevation frame: a and b are the left and right corner seen from outside.
function wall(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],k=.87+.1*abs(u[0])
 const pt=(s,h,d)=>[a[0]+u[0]*s+n[0]*d,y+h,a[1]+u[1]*s+n[1]*d]
 const face=(l,r,h,H,d,c,z=1)=>t.quad(pt(l,h,d),pt(r,h,d),pt(r,H,d),pt(l,H,d),c,1,z*k)
 const slab=(l,r,h,H,d,D,c)=>{face(l,r,h,H,D,c)
  for(const s of [l,r])t.quad(pt(s,h,d),pt(s,h,D),pt(s,H,D),pt(s,H,d),c,1,.76*k)
  t.quad(pt(l,H,d),pt(r,H,d),pt(r,H,D),pt(l,H,D),c,1,k);t.quad(pt(l,h,d),pt(r,h,d),pt(r,h,D),pt(l,h,D),c,1,.6)}
 // Framed window: n panes, a transom at the share `bar` of its height.
 const win=(c,w,h,H,{n=2,frame=0xe6e4dc,g=glass[0],d=.05,sill=0x8f8c84,bar}={})=>{
  if(!t.detail){face(c-w/2,c+w/2,h,H,d,g);return}
  const f=.045
  for(let i=0;i<=n;i++){const x=c-w/2+w*i/n;face(x-f,x+f,h,H,d+.03,frame)}
  for(const y of bar?[h,H,h+(H-h)*bar]:[h,H])face(c-w/2-f,c+w/2+f,y-f,y+f,d+.03,frame)
  if(sill!=null)slab(c-w/2-.1,c+w/2+.1,h-.12,h-.04,0,.12,sill)
 }
 // Fallen plaster: an irregular patch.
 const scar=(c,h,w,H,color,seed,d=.02)=>{const ring=(m,e,col)=>{const q=i=>{const a=i*PI/8,r=m*(.74+.16*sin(a*2+seed)+.13*sin(a*3+seed*2.3)+.1*(rnd(i%16,seed)-.5));return pt(c+w*r*cos(a),h+H*r*sin(a),e)};for(let i=0;i<16;i++)t.tri(pt(c,h,e),q(i),q(i+1),col,1,k)}
  ring(1.15,d,0xadaa9e);ring(.85,d+.008,color)}
 return {L,u,n,pt,face,slab,win,scar}
}
// Hipped roof over four corners in ring order: eaves out by o, ridge plateau in by i.
function hip(t,c,y,i,rise,color,o,fascia){
 if(t.detail)return
 const e=[0,1,2,3],U=e.map(k=>{const [a,b]=[c[k],c[(k+1)%4]],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]})
 const ring=m=>e.map(k=>{const u=U[k],v=U[(k+3)%4];return [c[k][0]-m*u[0]+m*v[0],c[k][1]-m*u[1]+m*v[1]]})
 const E=ring(o),R=ring(-i),up=([x,z],h)=>[x,y+h,z]
 for(const k of e){const j=(k+1)%4,z=.9+.1*U[k][0]
  t.quad(up(E[k],0),up(E[j],0),up(R[j],rise),up(R[k],rise),color,2,z)
  t.quad(up(E[k],-.18),up(E[j],-.18),up(E[j],.02),up(E[k],.02),fascia,1,.9)
  t.quad(up(c[k],-.16),up(c[j],-.16),up(E[j],-.16),up(E[k],-.16),shade(fascia,.8),1,.75)}
 t.quad(...R.map(q=>up(q,rise)),color,2,1)
}
const rail=(t,p,q,h=.95,color=0x55534d)=>{ // straight railing between two points at given heights
 const v=(k,e)=>p.map((a,i)=>a+(q[i]-a)*k+(i===1?e:0)),n=max(2,round(hypot(...p.map((a,i)=>a-q[i]))/.28))
 if(!t.detail){tube(t,v(0,h),v(1,h),.025,color,4);for(const k of [0,.5,1])tube(t,v(k,0),v(k,h),.022,color,4)}
 else{tube(t,v(0,h*.5),v(1,h*.5),.014,color,3);for(let i=1;i<n;i++)tube(t,v(i/n,0),v(i/n,h),.01,color,3)}
}
// Flight of steps straight out of a wall or along it: o start, dir, n steps falling.
function steps(t,y,o,dir,w,n,rise,run,color=0x77746c){
 if(t.detail)return
 for(let i=0;i<n;i++)box(on(t,y),[o[0]+dir[0]*run*(i+.5),o[1]+dir[1]*run*(i+.5)],dir,run,w,-1.6,-rise*(i+1),shade(color,i%2?1:.94),0x8a877e)
}

// --- Five-storey hostel, 196-206 s -----------------------------------------
const plaster=0xc3c0b2,rust=0x845240
function hostel(p,t){
 const c=[[-1249.39,-719.3],[-1284.37,-677.44],[-1297.09,-687.52],[-1262.11,-729.38]],y=top(t,c),b=low(t,c,y),st=2.85,pl=1,e=pl+5*st+.15
 const F=wall(t,c[0],c[1],y),W=wall(t,c[1],c[2],y),B=wall(t,c[2],c[3],y),E=wall(t,c[3],c[0],y),L=F.L
 const col=i=>L-4.7-(i-1)*(L-9.4)/15          // windows numbered from the lane end
 const mid=i=>(col(i)+col(i+1))/2
 if(!t.detail){
  for(const w of [F,W,B,E]){w.face(0,w.L,b,e,0,plaster);w.face(0,w.L,b,pl-.1,.05,0x8b887f);w.slab(0,w.L,pl-.16,pl-.06,0,.1,0x9a978c)}
  // Brick-red panels between the windows beside the downpipes.
  for(const i of [4,5,10,11])for(let k=0;k<5;k++)F.face(mid(i)-.72,mid(i)+.72,pl+k*st+.72,pl+k*st+2.25,.03,rust,.94+.12*rnd(i,k))
  for(const i of [5,10]){F.face(mid(i)-.35,mid(i)+.35,pl-.05,pl+1.1,.035,0x66624a);F.face(mid(i)-.2,mid(i)+.2,pl+1.1,pl+st+.7,.035,0x77604c)}
  for(const x of [3.6,mid(10),mid(5),L-3.6])F.slab(x-.06,x+.06,.3,e-.1,.06,.18,0x38332f)
  // Brown service doors by the corners, a dark one up the steps.
  F.slab(L-4.75,L-3.85,-.3,2.3,.05,.13,0x77583a);F.slab(4,4.9,-.3,2.3,.05,.13,0x6d4a33)
  F.face(col(2)-.5,col(2)+.5,1,3.1,.07,0x2f2c2b)
  // Plaster gone to the brick round the north corner; grey repairs elsewhere.
  F.scar(L-1.9,8.6,1.3,1.5,0x968770,3);F.scar(L-1.9,5.2,1.6,1.6,0x94866f,5);F.scar(L-2.2,2.9,1.3,.9,0xa59f90,7);F.scar(L-1,11.8,.9,2,0xb2ae9f,9)
  W.scar(1.1,5,1.1,1.5,0x94866f,11);W.scar(2,2.9,1.4,1,0x8b8a85,13,.03);W.scar(1.5,7.4,1.3,.9,0xaba595,15);W.scar(13.6,13.6,1.5,.5,0x8d7057,17);W.scar(8,12.9,5.5,.9,0xadaa9f,19);W.scar(7,6.1,4.5,.35,0x9e9b90,21)
  F.scar(1.4,10,1.2,2.6,0xa5a39a,23);F.scar(1.6,4.5,1.3,1.8,0xa9a79d,25);F.scar(5.4,9.5,1.1,1.4,0xaaa89e,27);F.scar(14,1.9,2.6,.6,0xa79f8c,29);F.scar(33,14.6,1.5,.6,0x9a8467,31)
  E.scar(13,9,2.4,4,0xa5a39a,33);E.scar(9,4,3,2,0xaba9a0,35)
  for(let i=0;i<26;i++){const x=2+rnd(i,1)*(L-4),h=pl+st*(1+(i%4))+.55;F.face(x-.3-.4*rnd(i,2),x+.3+.4*rnd(i,3),h-.4*rnd(i,4)-.2,h,.012,0xaeab9b)}
  for(let i=0;i<14;i++){const x=rnd(i,6)*(L-3);F.face(x,x+1+1.6*rnd(i,7),b+.9,.25+.4*rnd(i,8),.06,i%3?0x9b988e:0x7e756a)}
  // Fire ladders hung from the eaves.
  for(const x of [mid(6),mid(13)]){for(const s of [-.27,.27])F.slab(x+s-.03,x+s+.03,6.8,e+1,.32,.38,0x5a4b41);for(const h of [7,10,13,15.2])F.slab(x-.3,x+.3,h-.03,h+.03,0,.34,0x5a4b41)}
  // Chimneys.
  for(const [x,d] of [[7,-6],[20,-9],[40,-7]]){const o=F.pt(x,0,d);box(on(t,y+e),[o[0],o[2]],F.u,1.5,.9,.6,3.1,0x8b5c46,0x5f574f)}
 }else{
  for(const w of [F,W,B,E])for(let k=1;k<5;k++)w.face(0,w.L,pl+k*st+.33,pl+k*st+.36,.014,0x9f9c8f)   // panel joints
  for(const x of [mid(6),mid(13)])for(let h=7;h<e+1;h+=.38)F.face(x-.27,x+.27,h,h+.035,.35,0x5a4b41)
 }
 // Stair to the dark door runs along the wall from the left.
 const o=F.pt(col(2)-.4,0,.85),d=[F.u[0],F.u[1]]
 if(!t.detail)box(on(t,y),[o[0],o[2]],d,1.5,1.5,-1.6,.95,0x77746c,0x85827a)
 const f=F.pt(col(2)-1.15,0,.85);steps(t,y+.95,[f[0],f[2]],neg(d),1.4,6,.17,.33)
 rail(t,F.pt(col(2)-1.15,.95,1.5),F.pt(col(2)-3.2,-.1,1.5));rail(t,F.pt(col(2)-1.15,.95,1.55),F.pt(col(2)+.35,.95,1.55))
 for(let k=0;k<5;k++){const h=pl+k*st+.72,H=h+1.5,q=(i,s)=>({n:i%4===1?2:3,g:glass[round(rnd(i*3+k,s)*3)],frame:rnd(i,k+s)>.1?0xe6e4dc:0x8c7a63})
  for(let i=1;i<17;i++){if(k||i>2&&i<16)F.win(col(i),1.72,h,H,q(i,1));B.win(col(i),1.72,h,H,q(i,2))}
  // End wall: two narrow windows, the wide one of the corridor, two narrow ones.
  for(const w of [W,E])for(const [x,a] of [[4,1],[6.1,1],[8.5,1.75],[10.9,1],[13,1]])w.win(x,a,h,H,{n:a>1?3:2,g:glass[round(rnd(x*2+k,4)*3)]})
 }
 hip(t,c,y+e,7.2,2.7,0x5a5b5d,.75,0x6d675e)
}

// --- Two-storey yellow building behind the thujas, 186-191 s ---------------
const ochre=0xbfb192
function training(p,t){
 const c=[[-1310.2,-658.45],[-1352.74,-608.83],[-1367.05,-620.46],[-1324.51,-670.08]],y=top(t,c),b=low(t,c,y),st=3.6,pl=1.15,e=pl+2*st+.75
 const F=wall(t,c[0],c[1],y),W=wall(t,c[1],c[2],y),B=wall(t,c[2],c[3],y),E=wall(t,c[3],c[0],y),L=F.L,n=20,col=i=>L*(i+.5)/n,D=8
 if(!t.detail){
  for(const w of [F,W,B,E]){w.face(0,w.L,b,e,0,ochre);w.face(0,w.L,b,pl,.06,0x8c887d);w.slab(-.05,w.L+.05,e-.06,e+.06,-.3,.14,0x55514b);w.face(0,w.L,e-.55,e-.06,.02,0xa98e70)}
  t.fill(c,(a,b,d)=>t.tri([a[0],y+e-.3,a[1]],[b[0],y+e-.3,b[1]],[d[0],y+e-.3,d[1]],0x66635d,2))
  for(let i=0;i<9;i++)F.scar(3+i*7.1,e-.75,1.4+rnd(i,2),.35,0x96674f,i+40,.025)
  for(let i=0;i<46;i++){const x=rnd(i,5)*(L-1.4);F.face(x,x+.5+.8*rnd(i,6),-.5+1.2*rnd(i,7),.1+.95*rnd(i,8),.065,[0xa19c8f,0x77736a,0x98907f][i%3])}
  for(const i of [2,7,12,16])F.slab(L*i/n-.05,L*i/n+.05,.2,e-.4,.06,.16,0x5c4a40)
  // Blue door in a pale surround on a landing with steps both ways.
  F.face(col(D)-1,col(D)+1,pl-.15,pl+2.75,.04,0xd2ccb9);F.face(col(D)-.65,col(D)+.65,pl-.1,pl+2.2,.07,0x3f63a8);F.face(col(D)-.65,col(D)+.65,pl+2.25,pl+2.65,.07,0x59666c)
  const o=F.pt(col(D),0,1);box(on(t,y),[o[0],o[2]],F.u,3.6,2,-2,pl-.15,0x7f7b72,0x8d8a81)
 }else for(const w of [F,B])for(const h of [pl+st-.15])w.face(0,w.L,h,h+.04,.015,0x9f9378)
 for(const s of [-1,1]){const o=F.pt(col(D)+s*1.8,0,1);steps(t,y+pl-.15,[o[0],o[2]],F.u.map(v=>v*s),2,6,.17,.36,0x7f7b72)}
 for(let k=0;k<2;k++){const h=pl+k*st+.75,H=h+2
  for(let i=0;i<n;i++){const g=glass[round(rnd(i,k)*3)];if(!(i===D&&!k))F.win(col(i),1.85,h,H,{n:3,g,bar:.72});B.win(col(i),1.85,h,H,{n:3,g,bar:.72})}
  for(const w of [W,E])for(const q of [.2,.5,.8])w.win(w.L*q,1.85,h,H,{n:3,bar:.72})
 }
}

// --- Orange shop with the low red roof, 192-195 s ---------------------------
function shop(p,t){
 const a=[-1251.77,-628.21],b=[-1236.67,-616.59],d=[-1239.85,-642.94],c=[-1224.75,-631.32],y=top(t,[a,b,c,d])+.25,low1=low(t,[a,b,c,d],y),e=3.3,orange=0xb27a36
 const F=wall(t,a,d,y),W=wall(t,b,a,y),E=wall(t,d,c,y),B=wall(t,c,b,y)
 if(!t.detail){
  for(const w of [F,W,E,B]){w.face(0,w.L,low1,e,0,orange);w.face(0,w.L,low1,.25,.05,0x77756f);w.face(0,w.L,e-.3,e,.03,0x8e5a33)}
  // Lean-to at the back.
  box(on(t,y),[-1225.5,-627.4],F.u,6.9,3.5,low1,2.9,0xa9a49a,0x6b5650)
  // Front: notice boards, glazed door, two shop windows, white door at the far end.
  for(let i=0;i<4;i++){F.slab(.7+i*.95,1.5+i*.95,1.15,2.45,.03,.07,0xd9d3c4);F.face(.78+i*.95,1.42+i*.95,1.25,2.35,.08,[0xc9a56a,0xb9b0a0,0xc98f58,0xa9b0ae][i])}
  F.face(5.2,6.5,0,2.55,.05,0xe2e0d8);F.face(17.3,18.3,0,2.3,.05,0xdad8cf)
  F.slab(0,F.L,-.35,.02,0,1.7,0x85837c)
  F.slab(4.9,6.8,2.7,2.82,0,1,0x7c4a40)
  // Side: air conditioner and a dark pair of parcel lockers.
  W.slab(16.6,17.5,2,2.65,0,.35,0xdad8d0);W.slab(8.4,10.1,-.5,1.95,.4,1,0x27282b);W.slab(10.3,12,-.5,1.95,.4,1,0x2b2c30)
 }else{
  F.face(5.35,6.35,.7,2.4,.07,0x6d797d)
  for(let i=0;i<4;i++)for(const [s,h] of [[8.55,.25],[9.25,.25]])W.face(s+(i>1?1.9:0),s+.55+(i>1?1.9:0),h+(i%2)*.85,h+.7+(i%2)*.85,1.02,0x3a3b40)
  W.face(16.75,17.25,2.08,2.58,.37,0xb5b4ae)
 }
 F.win(9.2,4,.75,2.65,{n:5,g:0x8a8d8a,bar:.75});F.win(14.3,4.6,.75,2.65,{n:6,g:0x7c8484,bar:.75})
 for(const s of [3,6,13.3])W.win(s,1.5,2.15,2.75,{n:2})
 // Ramp rail in front of the boards.
 rail(t,F.pt(.3,.02,1.6),F.pt(4.8,.02,1.6),.9,0x8e8f8b)
 hip(t,[a,d,c,b],y+e,7.4,1.7,0x80473f,.95,0x8a5147)
 // Ribs of the metal roof.
 if(t.detail)for(const w of [F,W])for(let s=.5;s<w.L;s+=.8){const k=min(1,s/7.4,(w.L-s)/7.4);t.quad(w.pt(s-.03,e+.02,.93),w.pt(s+.03,e+.02,.93),w.pt(s+.03,e+.05+1.7*(.95+7.4*k)/8.35,-7.4*k),w.pt(s-.03,e+.05+1.7*(.95+7.4*k)/8.35,-7.4*k),0x6e3b35,2,.95)}
}

// --- End wall of the nine-storey hostel, 206-210 s --------------------------
// The block itself belongs to s13; here are the open landings and the ribbed wall on its street end.
function landings(t){
 const ring=[[-1273.24,-770.08],[-1246.21,-748.76],[-1235.87,-756.9],[-1265.29,-780.16],[-1289.53,-792.18],[-1293.51,-787.52],[-1295.5,-781.32]]
 const g=ring.map(q=>t.ground(...q)),lo=min(...g),y=lo+(max(...g)-lo)*.6,pink=0xaa9a8e
 const S=wall(t,[-1235.87,-756.9],[-1240.24,-751.86],y),R=wall(t,[-1242.23,-753.41],[-1246.21,-748.76],y),F=wall(t,[-1246.21,-748.76],[-1273.24,-770.08],y)
 if(!t.detail){
  S.face(.45,4.9,.1,27.2,.03,0x393733);S.slab(0,.4,-1,28.3,0,.55,0x9b988d);S.slab(4.9,5.3,-1,28.3,0,.55,0xa19e92);S.slab(0,5.3,27.2,28.3,0,.55,0x8f8c82)
  for(let k=0;k<9;k++){const h=1+k*2.85
   S.slab(.4,4.9,h-.14,h+.04,0,.5,0x8a877b);S.face(5.65,6.2,h+.9,h+2.1,.03,0x2f3336)
   // Stair flight behind the landing.
   if(k<8)t.quad(S.pt(.8,h+.1,.06),S.pt(4.1,h+2.6,.06),S.pt(4.1,h+2.85,.06),S.pt(.8,h+.4,.06),0x57544d,1,.9)
   S.slab(.4,4.9,h+.92,h+1.04,.42,.5,k%3===2?0x9a8a58:0x8a8165);S.face(.4,4.9,h+.04,h+.3,.48,0x7a7568)
  }
  S.face(.6,2.2,-.6,.9,.06,0x23211f)
  R.face(.2,R.L-.5,3.9,27.6,.03,0x8f8c80);R.face(0,R.L,-1,3.6,.055,pink);R.slab(0,R.L,3.55,3.75,0,.1,0x9a978b)
  R.slab(3.9,5.1,1.5,2.5,0,.45,0xc9c7bf);R.face(2.2,3,-.2,1.9,.07,0xbdb9ae)
  R.slab(4.6,5.3,4.6,7.6,.03,.12,0xb29a3e)
  F.face(0,F.L-.5,-1,1,.05,pink);F.face(0,F.L-.5,1,3.6,.02,pink)
 }else{
  // Columns of hollow blocks.
  for(let i=0;i<9;i++)R.slab(.35+i*.58,.68+i*.58,3.95,27.5,.03,.16,0xaeab9f)
  for(let h=4.5;h<27.4;h+=.62)R.face(.2,R.L-.5,h,h+.1,.1,0x9a978b)
  for(let k=0;k<9;k++){const h=1+k*2.85,c=k%3===2?0x8a7a4c:0x77704f
   for(const q of [.5,.98])S.slab(.4,4.9,h+q,h+q+.05,.44,.49,c)
   for(let i=1;i<18;i++)S.face(.4+i*.25-.012,.4+i*.25+.012,h+.04,h+1,.47,c)}
 }
}

// --- Planting ---------------------------------------------------------------
// Larch: a straight mast with level whorled branches and short knobby shoots.
function larch(t,o,h=14,r=3){
 if(!(t=own(t,'tree',o,{species:'',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),lx=.5*(rnd(x,1)-.5),lz=.5*(rnd(z,2)-.5),at=k=>[x+lx*k,y+h*k,z+lz*k],bark=0x5b5249
 if(!t.detail){tube(t,at(-.02),at(.5),h*.008,bark,7,h*.0055);tube(t,at(.5),at(1),h*.0055,bark,5,.015)}
 const n=26
 for(let i=0;i<n;i++){
  const k=.2+.77*i/n,a=i*2.4+rnd(x,3),l=r*(1-.85*((k-.2)/.8)**1.3)*(.65+.5*rnd(i,x)),p=at(k),sag=.16*l-.5*rnd(i,z)*.4*l
  const q=f=>[p[0]+cos(a)*l*f,p[1]-sag*Math.sin(f*PI*.6)+.12*l*f*f,p[2]+sin(a)*l*f]
  if(!t.detail){tube(t,q(0),q(.55),.045*(1.1-k),bark,3,.025);tube(t,q(.55),q(1),.025,bark,3,.008)}
  for(let j=0;j<(t.detail?9:5);j++){
   const f=.25+.75*rnd(i*9+j,t.detail?5:6),c=q(f),s=(j%2?1:-1)*(.35+.4*rnd(j,i))*min(1,l/2),b=a+1.2,w=t.detail?.012:.022,e=[c[0]+cos(b)*s,c[1]-.12+.35*rnd(i,j),c[2]+sin(b)*s]
   t.tri([c[0],c[1]-w,c[2]],[c[0],c[1]+w,c[2]],e,0x564c43,1,.8+.3*rnd(j,k));t.tri([c[0]-w,c[1],c[2]-w],[c[0]+w,c[1],c[2]+w],e,0x564c43,1,.9)
  }
 }
}
// Street tree sawn off to a bare mossy trunk with a knob; shoots>0 gives it side whips.
function lopped(t,o,h=5,{shoots=0,lean=.5,r=.155}={}){
 if(!(t=own(t,'tree',o,{species:'',height:h,width:shoots?3:1})))return
 const [x,z]=o,y=t.ground(x,z),a=6.28*rnd(x,z),q=k=>[x+cos(a)*lean*k*k,y+h*k,z+sin(a)*lean*k*k],c=0x5d5844
 if(!t.detail){
  tube(t,q(-.05),q(.35),r*1.15,0x5c5b41,7,r);tube(t,q(.35),q(.8),r,c,7,r*.85);tube(t,q(.8),q(.93),r*.9,c,7,r*1.5);tube(t,q(.93),q(1),r*1.5,0x4f4839,7,r*.8)
  const e=q(1);for(let i=0;i<7;i++){const b=i=>[e[0]+r*.8*cos(i*PI/3.5),e[1],e[2]+r*.8*sin(i*PI/3.5)];t.tri(e,b(i),b(i+1),0xa08f6c,1,1)}
  for(let i=0;i<2;i++){const k=.55+.2*i,p=q(k),b=a+2+i*2.6;tube(t,p,[p[0]+.5*cos(b),p[1]+.4,p[2]+.5*sin(b)],.07,c,5,.06)}
 }
 for(let i=0;i<shoots;i++){const k=.62+.36*rnd(i,x),p=q(k),b=i*2.4,l=1+1.3*rnd(i,z),m=[p[0]+cos(b)*l*.5,p[1]+.35*l,p[2]+sin(b)*l*.5],e=[p[0]+cos(b)*l,p[1]+.1*l,p[2]+sin(b)*l]
  if(!t.detail){tube(t,p,m,.022,0x665844,3,.016);tube(t,m,e,.016,0x665844,3,.006)}
  else for(let j=0;j<3;j++){const f=.3+.3*j,g=m.map((v,u)=>v+(e[u]-v)*f);t.tri(g,[g[0]+.03,g[1]+.01,g[2]],[g[0]+.4*(rnd(i,j)-.5),g[1]+.35,g[2]+.4*(rnd(j,i)-.5)],0x665844,1,.9)}}
}
// Pole without a lamp: steel collar, bracket, red bands of paint.
function plainPole(t,o,{h=8.4,color=0x918e84,bands=false}={}){
 if(!(t=own(t,'thing',o,{species:'pole',height:h})))return
 pole(t,o,{h,color});if(t.detail)return
 const y=t.ground(...o)
 tube(t,[o[0],y+5.2,o[1]],[o[0],y+5.35,o[1]],.17,0x5b4a3e,7);box(on(t,y+h-.4),o,N,1.2,.08,-.05,.05,0x4a4741)
 if(bands)for(const k of [1.55,1.8,2.3])tube(t,[o[0],y+k,o[1]],[o[0],y+k+.1,o[1]],.135,0xa8453c,7)
}

const turf=0x686e43,turf2=0x757447,soil=0x5b5040,leafy=0x6a5b45,tar=0x6e6e6b,wet=0x676764
// Lane frame: metres along the side lane and to its right (south).
const U=[.9615,.2748],V=[.2748,-.9615],G=(a,b)=>[-1310.2+U[0]*a+V[0]*b,-617.75+U[1]*a+V[1]*b]
const poles=[[67,5],[92.5,4.8],[132,4.6],[158.8,4.6],[181,5]]

export default {id:'s20',pave:false,
route:[Q(0,0),Q(191,0)],
buildings:[
 {at:[-1273,-703],draw:hostel},
 {at:[-1339,-639],draw:training},
 {at:[-1237,-629],draw:shop},
],
props:[
 {at:[-1242.5,-752],draw:landings},
 // Verges: a ragged edge of soil and leaves, then grass.
 ...[[6,62],[62,104],[104,125.5],[131.5,181]].map(([a,b])=>near((a+b)/2,5,t=>{const u=a>100?.12:0
  lay(t,Q,a,b,2.6-u*2,4.1,[.19+u,.2+u],soil,{rag:[.35,.2],alt:leafy,mix:.5,step:2})
  lay(t,Q,a,b,3.9,a>130?15:16.9,[.2+u,.09+u],turf,{alt:turf2,mix:.4,step:3.2,n:5})
  verge(t,[Q(a,3.6),Q(b,3.6)],{w:1,h:.16,color:0x77734a,green:.5,step:1.1})
  if(t.detail)for(let i=0;i<(b-a)*1.3;i++)grassTuft(t,Q(a+(b-a)*rnd(i,a),4.5+10*rnd(i,b)),.18,.22,rnd(i,3)>.5?0x5f683c:0x7a7549,5)
 })),
 ...[[10,60],[60,104],[104,124],[132.5,179]].map(([a,b])=>near((a+b)/2,-5,t=>{const u=a>100?.12:0
  lay(t,Q,a,b,-2.6+u*2,-4.3,[.19+u,.2+u],leafy,{rag:[.4,.3],alt:soil,mix:.5,step:2})
  lay(t,Q,a+(a<20?1.5:0),b,-4.1,-18.3,[.2+u,.1+u],turf,{alt:turf2,mix:.4,step:3.2,n:5})
  verge(t,[Q(a+2,-3.7),Q(b,-3.7)],{w:1.2,h:.2,color:0x6f6a45,green:.5,step:1})
  if(t.detail)for(let i=0;i<(b-a)*1.3;i++)grassTuft(t,Q(a+2+(b-a-2)*rnd(i,a+1),-4.5-12*rnd(i,b+1)),.18,.22,rnd(i,4)>.5?0x5f683c:0x7a7549,5)
 })),
 // Bare shoulder up to the rounded corner of the junction.
 near(183,-3.4,t=>{lay(t,Q,179,188,-2.3,-4.9,.325,soil,{rag:[.2,.4],alt:leafy,mix:.5,step:2});lay(t,Q,181,187,2.4,4.4,.325,soil,{rag:[.2,.4],alt:leafy,mix:.5,step:2})}),
 // Lawn and flower bed before the yellow building, walk along its foot.
 near(8,16,t=>{lay(t,Q,-33,31,13.5,23,.09,0x737046,{alt:0x7b7248,mix:.45,step:3.2,n:3});lay(t,Q,-33,31,23,24.4,.11,0x7d7a73)
  if(t.detail)for(let i=0;i<90;i++)grassTuft(t,Q(-32+62*rnd(i,1),14+8.5*rnd(i,2)),.22,.25,0x77724a,5)}),
 // Worn asphalt of the carriageway: patches and damp.
 near(95,.4,t=>{for(let i=0;i<46;i++){const s=5+4*i+2*rnd(i,1),d=(rnd(i,2)-.5)*4.6,q=rnd(i,3);blot(t,Q(s,d),A,.5+1.3*q,.2+.4*q,.145+.0004*i,q<.3?0x82868a:q<.6?0x62625f:0x74726d)}}),
 // Side lane: wide mouth, pale worn asphalt, puddled edge.
 near(5,-9,t=>{
  lay(t,G,2.6,8,-4.6,4.6,.13,tar,{rag:[.6,.6],tag:.51,alt:0x747470,step:1.8});lay(t,G,8,20,-2.9,2.9,.13,tar,{rag:[.3,.3],tag:.51,alt:0x747470});lay(t,G,20,24,-2.6,2.6,.13,0x85827b,{tag:1,alt:0x77746c,step:.8})
  for(const [a,b,l] of [[4,1,1.6],[6.5,2.8,1.3],[9,-.8,1],[12,1.4,.8],[3.4,-2.6,1.1]])blot(t,G(a,b),A,l,.3*l,.15,0x5d574f)}),
 // Paved footpath along the avenue and the second walk beside the lane, with the old slab steps.
 near(70,-19.4,t=>lay(t,Q,10,135,-18.3,-20.5,.165,0x7c7972,{tag:1,alt:0x6f6c64,rag:[.15,.15],n:2})),
 {at:[-1284,-618],draw(t){
  const H=(a,b)=>G(a,b+7.2);lay(t,H,27.5,62,-1.1,1.1,.15,0x85827a,{tag:1,alt:0x77746c,rag:[.15,.15]})
  if(!t.detail){for(let i=0;i<3;i++)box(t,G(24.6+i*.45,7.3),V,3.6,.5,-.2,.13+.1*i,0x77746d,0x908d85);box(t,G(26.6,9.6),[1,.1],1.7,.9,.1,.5,0x6a675f,0x87847b);box(t,G(26.9,9.5),[1,-.1],1.3,.8,.5,.62,0x7a776e,0x8d8a81)}}},
 // Path worn across the verge in front of the hostel, wet lane between the two buildings.
 near(80,8.2,t=>{lay(t,Q,33,126,8.3,9.9,.155,wet,{tag:.51,alt:0x6a6760,mix:.4,rag:[.25,.3]})
  lay(t,(a,b)=>Q(b,a),9.5,30,45.5,51,.15,wet,{tag:.51,alt:0x6a6760,rag:[.4,.4]});lay(t,(a,b)=>Q(b,a),2.8,8.5,48,51,.22,wet,{tag:.51,alt:0x6a6760,rag:[.4,.4]})
  for(const [s,d,l] of [[49,9.1,1.2],[60,9,1],[72,9.1,.8],[88,9.2,1]])blot(t,Q(s,d),A,l,.3,.14,0x8b9093)
  if(!t.detail){box(t,Q(74,12.2),A,1.8,1.2,-.1,.28,0x77756c,0x8a887f);box(t,Q(70.5,12.6),[.8,-.6],2.6,.16,.02,.15,0xc5c3ba)}}),
 // Drive to the nine-storey hostel and the trampled corner beside it.
 near(128.5,14,t=>{lay(t,(a,b)=>Q(b,a),2.5,44,126.2,130.8,[.3,.3],tar,{tag:.51,alt:0x73716b,rag:[.3,.4]});lay(t,Q,131,158,15,30.5,.09,0x77724a,{alt:0x6a5d48,mix:.35,step:3,n:5})}),
 // Birch by the lane, larches, spruces before the shop.
 near(13,-12.3,t=>birch(t,Q(13,-12.3),17,4.2)),
 ...[[14.6,-8.4,14,3],[18.3,-11.9,15,3.2],[22.2,-10.9,15,3.2],[18.4,-7.9,13,2.8]].map(([s,d,h,r])=>near(s,d,t=>larch(t,Q(s,d),h,r))),
 near(34.5,-17.2,t=>birch(t,Q(34.5,-17.2),14,3.2,0x9b978c)),
 ...[[36.3,-13.3,13,2.4],[41.5,-15,17,3.5],[46,-13.6,16,3.2],[51,-16,15,3]].map(([s,d,h,r])=>near(s,d,t=>spruce(t,Q(s,d),h,r,0x35483a,3.3))),
 // Apple, lamp, birches and brush down the lane.
 {at:G(22.5,5),draw:t=>tree(t,G(22.5,5),{h:6,r:2.4,form:'orchard'})},
 {at:G(26,-4.6),draw:t=>pole(t,G(26,-4.6),{h:8,color:0x6a665d,arm:V})},
 ...[[46,11.5,12],[51,11,13],[56,10.5,12],[62,12,13],[50,-6,12],[58,-6.5,13]].map(([a,b,h])=>({at:G(a,b),draw:t=>birch(t,G(a,b),h,h*.16)})),
 ...[[40,12.5,10,2.6],[44,14.5,9.5,2.5],[38,-6,9,2.6],[67,10.5,11,3],[72,-5.5,12,3],[75,10.5,10,3],[80,13,12,3],[66,16,11,3],[57,15.5,10,2.8],[49,17,9,2.6],[62,-9,11,3]].map(([a,b,h,r])=>({at:G(a,b),draw:t=>tree(t,G(a,b),{h,r})})),
 ...[[12,-5.6,2],[16,-5.2,2.4],[20,-5.4,2.2],[31,-5.5,2.4],[30,4.6,1],[36,11.5,2.6],[42,10.8,2.8],[48,13.5,3]].map(([a,b,h])=>({at:G(a,b),draw:t=>shrub(t,G(a,b),h,h*.75,0x62564a)})),
 // White corrugated screen beside the shop.
 near(44.6,-60,t=>fence(t,[Q(44.6,-58.2),Q(44.6,-62),Q(44.6,-65)],{type:'solid',h:2.7,color:0xbcbab2,postColor:0x8f8d86})),
 // Remains of a clipped hedge on the left verge: single bushes with gaps.
 ...[26.5,28,29.6,32.5,33.8,36.5,38,39.4,42.6,45,46.3,49.5,51,54.2].map((a,i)=>near(a,-5.6,t=>shrub(t,Q(a,-5.6-.4*rnd(i,3)),.9+.4*rnd(i,1),.75+.3*rnd(i,2),0x7d6a55))),
 // Columns of thuja and two spruces in front of the yellow building.
 ...[[12.5,20,12.5],[8.6,19.6,13],[4.3,19,13.5],[-8.2,19,14],[-14.4,19.2,14],[-24.2,19,14.5],[-30,19.3,13.5],[17,20,11]].map(([s,d,h])=>near(s,d,t=>{const o=Q(s,d);if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:3.5})))return
  const y=t.ground(...o);if(!t.detail)tube(t,[o[0],y-.1,o[1]],[o[0],y+1.6,o[1]],.2,0x5b4a3c,7,.16);thuja(on(t,y+1.1),o,h-1.1,1.75,0x4d5a3c)})),
 ...[[-2,19.3,18,3],[-5,21,18.5,3.1],[24,19.5,15,2.8]].map(([s,d,h,r])=>near(s,d,t=>spruce(t,Q(s,d),h,r,0x2f4634,3.6))),
 near(-10,16,t=>{for(const [s,d] of [[-11,16.5],[-16,15.8],[-20,16.6],[-8,15.6]])shrub(t,Q(s,d),.6,.5,0x5c6b3c)}),
 // Broad dark conifer by the hostel's north corner.
 near(51.5,23.5,t=>{const o=Q(54,21);if(!(t=own(t,'tree',o,{species:'thuja',height:12,width:5})))return;thuja(t,o,12,2.5,0x46563a)}),
 // Sawn-off street trees.
 ...[[14,5.6,5.5,0],[30,5.6,5.6,6],[44,7,6,16],[52,7,5,3],[76,5.8,4.6,0],[86,5.8,5,8],[109,6,5.8,9],[115,6.5,5.2,4],[118.8,7.4,4.6,3],[136.5,5.6,4.3,0],[150,5.7,4.8,4],[156,6,5.2,0],[162,5.8,5,3]].map(([s,d,h,n])=>near(s,d,t=>lopped(t,Q(s,d),h,{shoots:n}))),
 near(94.5,6.2,t=>tree(t,Q(94.5,6.2),{h:8.5,r:3.2,form:'orchard',bark:0x54503b})),
 near(123.6,5.6,t=>lopped(t,Q(123.6,5.6),4.6,{shoots:26})),
 // Broken concrete post and the bush in front of the hostel.
 near(103,6.2,t=>{const o=Q(97.8,6.6);if((t=own(t,'thing',o,{species:'pole',height:2.6}))&&!t.detail)box(t,o,A,.32,.32,-.2,2.6,0x77766a,0x5f6350)}),
 near(76,10.4,t=>shrub(t,Q(76,10.4),1.4,1)),near(106,5,t=>hedge(t,[Q(104.5,5.2),Q(109,5.2)],{h:1.3,w:1,color:0x84705a})),
 // Thin trees crowding the gap before the nine-storey block.
 ...[[133.5,18,11,2],[135.5,21,12.5,2.3],[133.4,24.5,11.5,2],[137,26.5,12,2.2],[138.5,18.5,9,2.2],[122,23.5,9,2],[123.5,28,10,2.2]].map(([s,d,h,r])=>near(s,d,t=>tree(t,Q(s,d),{h,r,form:'upright'}))),
 near(141.5,25.5,t=>tree(t,Q(141.5,25.5),{h:10.5,r:3,bark:0x57523d})),
 near(151,28.5,t=>bins(t,Q(152,29),A,{n:2,color:0x2c4a38,roof:0x3f4a42})),
 near(146,19,t=>{for(const [s,d,h] of [[146,18,1],[148,20,1.2],[143,15.5,.9]])shrub(t,Q(s,d),h,1.1,0x6b5a45)}),
 // Rough ground with the round lime and old fruit trees, brushwood heap, 209-212 s.
 near(162,20,t=>tree(t,Q(162,20),{h:13.5,r:5.8,form:'broad',mistletoe:false})),
 ...[[168,32,6.5,3.6],[162,36,6,3.4],[171.5,24,6,3],[157,42,6,3.2],[175,17,6.5,3],[166,13.5,5.5,2.6]].map(([s,d,h,r])=>near(s,d,t=>tree(t,Q(s,d),{h,r,form:'orchard'}))),
 near(166,22,t=>{lay(t,Q,158,181,8.5,20,.095,turf2,{alt:0x7a7350,mix:.4,step:3.2})
  for(const [s,d,h,r] of [[159,15.5,1,1.6],[161,14.6,.8,1.3],[172,10.5,3,2],[175,9.5,3.6,2.3],[178,10.5,3.2,2.1],[170,14,2,1.6]])shrub(t,Q(s,d),h,r,0x5d4f42)}),
 ...[[140,147],[149,157.5],[160,170],[170,180]].map(([a,b])=>near((a+b)/2,5.2,t=>hedge(t,[Q(a,7.4-(a>148?2:0)),Q(b,7.4-(a>148?2:0))],{h:a>148?1.35:.9,w:1.1,color:0x8a7359}))),
 // Poles and their wires.
 near(100,4.5,t=>{const q=poles.map(p=>Q(...p));wires(t,q,{h:7.9,count:3,gap:.3});wires(t,[Q(4.5,5),q[0]],{h:7.9,count:3,gap:.3})}),
 near(67,5,t=>pole(t,Q(67,5),{h:8.6,color:0x57534c,arm:neg(N)})),
 near(4.5,5,t=>plainPole(t,Q(4.5,5),{bands:true})),near(92.5,4.8,t=>plainPole(t,Q(92.5,4.8),{color:0x8f7460})),
 near(132,4.6,t=>plainPole(t,Q(132,4.6),{bands:true})),near(158.8,4.6,t=>plainPole(t,Q(158.8,4.6))),
 near(181,5,t=>plainPole(t,Q(181,5),{color:0x77756a})),
],
trees:[]}
