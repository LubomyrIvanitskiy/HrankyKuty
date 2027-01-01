// Pond-side lane, survey video 118-216 s: from the avenue north along the pond, then
// left (south-west) at the far junction. Frames used: 122-131 block A, 136-150 block A
// north wing, 152-166 block B, 168-176 nursery school, 174-198 block C, 212-216 block D.
// Estimated: storey 2.8 m, roof pitches, tree sizes and positions (about 3 m), bays per
// front. Rear elevations facing away from the lane were never seen; they repeat a plain
// window rhythm. Ground-floor balcony extensions of block A are left out.
import {block} from '../block.js?v=sv1'
import {shade,box,tube,pole,wires,fence,thuja,hedge,bins} from '../props.js?v=sv1'
const {hypot,abs,min,max,sin,cos,round}=Math
const route=[[-1649,-175],[-1618,-101],[-1615,-89],[-1614,-76],[-1617,-58],[-1623,-44],[-1632,-29],[-1656,0],[-1689,31],[-1712,49],[-1765,86],[-1820,120],[-1857,151],[-1876,169],[-1931,233],[-1958,215]]
// Seconds of the video matched to the lane.
const timed=[[-1647,-170,118],[-1642,-158,122],[-1636,-144,126],[-1626,-120,130],[-1614,-82,135],[-1617,-58,137.6],[-1632,-29,142],[-1656,0,148],[-1669,12,152],[-1689,31,156],[-1716,52,160],[-1765,86,166],[-1786,99,174],[-1820,120,181.5],[-1857,151,187],[-1876,169,190.6],[-1905,203,198],[-1925,226,204],[-1931,233,208],[-1958,215,216]]
// Ground point abreast of the car at a given second, off metres to its left (minus = right).
function R(sec,off=0){
 let i=1;while(i<timed.length-1&&timed[i][2]<sec)i++
 const [a,b,s]=timed[i-1],[c,d,e]=timed[i],q=(sec-s)/(e-s),l=hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l
 return [a+(c-a)*q-v*off,b+(d-b)*q+u*off]
}
const line=(off,...s)=>s.map(k=>R(k,off))
const pick=(v,k)=>Array.isArray(v)?v[min(k,v.length-1)]:v

// --- buildings -------------------------------------------------------------
// block() plus what it lacks: window trays ('B'), attic vents, stair panels, hipped roof.
const plain=s=>Array.isArray(s)?s.map(plain):s?.replace(/B/g,'W')
const house=({at,joint,vents=true,tray=0x45443f,stair,patch,annex,...s})=>({at,draw(p,t){
 const {quad,tri,fill,detail}=t,n=s.floors??5,storey=s.storey??2.8,plinth=s.plinth??.8
 // Floors start at the level of the lane-side wall: the yards behind lie higher.
 const near=p.slice().sort((a,b)=>hypot(a[0]-s.face[0],a[1]-s.face[1])-hypot(b[0]-s.face[0],b[1]-s.face[1])).slice(0,2)
 const level=(t.ground(...near[0])+t.ground(...near[1]))/2+.15,ground=(x,z)=>min(level,t.ground(x,z))
 const eave=block({...s,front:plain(s.front),back:plain(s.back),end:plain(s.end)},p,ground,quad,tri,fill,detail)
 const y=max(...p.map(q=>ground(...q)))
 if(joint&&!detail)hip(p,y+eave,joint,t)
 const edges=p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z);return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}})
 const M=edges.reduce((a,b)=>a.l>b.l?a:b)
 const mid=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0])
 const sign=(s.face[0]-mid[0])*-M.dz+(s.face[1]-mid[1])*M.dx>=0?1:-1
 for(const {x,z,l,dx,dz} of edges){
  if((dx*M.dx+dz*M.dz)*sign<.8)continue
  const P=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d],light=.85+.1*abs(dx)+.05*dz
  const face=(a,b,h,H,d,c,k=1)=>quad(P(a,h,d),P(b,h,d),P(b,H,d),P(a,H,d),c,1,k*light)
  const slab=(a,b,h,H,D,c)=>{face(a,b,h,H,D,c);for(const [v,k] of [[h,.55],[H,1]])quad(P(a,v,0),P(b,v,0),P(b,v,D),P(a,v,D),c,1,k)
   for(const u of [a,b])quad(P(u,h,0),P(u,h,D),P(u,H,D),P(u,H,0),c,1,.72)}
  const t=p.map(q=>q[0]*dx+q[1]*dz),t0=min(...t),t1=max(...t),start=x*dx+z*dz
  if(!detail){
   if(patch&&l>20){const L=l*(1-patch[1]),H=l*(1-patch[0]);face(L,H,plinth,plinth+storey-.1,.02,patch[2])}
   if(annex&&l>20)slab(l-annex[0]-annex[1],l-annex[0],-1,3.5,3.1,annex[2])
   const row=pick(s.front,1),bay=(t1-t0)/row.length
   if(stair)for(let j=0;j<row.length;j++){const m=t1-(j+.5)*bay-start;if(row[j]==='s'&&m>1.5&&m<l-1.5)face(m-1.3,m+1.3,plinth+2.6,eave-1.4,.015,stair)}
   continue
  }
  if(annex&&l>20){const e=l-annex[0];for(const [a,b] of [[e-2.4,e-.7],[e-4.6,e-3.5]]){face(a,b,1.5,2.9,3.13,0xf0eee6);face(a+.07,b-.07,1.57,2.83,3.15,0x56636b)}}
  for(let k=0;k<n;k++){
   const row=pick(s.front,k),bay=(t1-t0)/row.length
   for(let j=0;j<row.length;j++){
    const m=t1-(j+.5)*bay-start,h=plinth+k*storey
    if(m<.9||m>l-.9)continue
    if(vents&&k===n-1)face(m-.13,m+.13,h+storey+.25,h+storey+.52,.02,0x3b3c3a)
    if(row[j]!=='B'||!k)continue
    const r=(j*5+k*3)%7,w=min(bay*.42,1.05)
    if(r===2)slab(m-w,m+w*.2,h-.05,h+.85,.55,0x55554f)
    else slab(m-w-.1,m+w+.1,h+.42,h+.74,.32,tray)
   }
  }
 }
}})
// Low dark hipped roof over one wing. joint = the bend, where the two wings meet.
function hip(p,Y,joint,t){
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 const q=p.slice();let s=0
 for(let i=1;i<4;i++)if(far(mid(q[i],q[(i+1)%4]),joint)<far(mid(q[s],q[s+1]),joint))s=i
 const [a,b,c,d]=[0,1,2,3].map(i=>q[(s+i)%4]),J=mid(a,b),F=mid(c,d),L=far(J,F),u=[(F[0]-J[0])/L,(F[1]-J[1])/L]
 const away=(v,o,k)=>{const l=far(v,o)||1;return [v[0]+(v[0]-o[0])/l*k,v[1]+(v[1]-o[1])/l*k]}
 const out=(v,k)=>[v[0]+u[0]*k,v[1]+u[1]*k],A=away(a,J,.6),B=away(b,J,.6),C=out(away(c,F,.6),.6),D=out(away(d,F,.6),.6),E=out(F,-6.5)
 const at=([x,z],h)=>[x,Y+h,z],col=0x55524e
 t.quad(at(B,-.05),at(C,-.05),at(E,2.7),at(J,2.7),col,2,.95);t.quad(at(D,-.05),at(A,-.05),at(J,2.7),at(E,2.7),col,2,.8);t.tri(at(C,-.05),at(D,-.05),at(E,2.7),col,2,.88)
 for(const [v,w] of [[B,C],[C,D],[D,A]])t.quad(at(v,-.28),at(w,-.28),at(w,0),at(v,0),0x3e3b38,1,1)
 // Brick chimneys in groups on both slopes.
 const fake={...t,ground:()=>Y}
 for(let k=5;k<L-7;k+=9)for(const o of [-3,3])for(const e of [0,1.5])box(fake,[J[0]+u[0]*(k+e)-u[1]*o,J[1]+u[1]*(k+e)+u[0]*o],u,.95,.7,1,2.9,0x9a5a45,0x6f4a3d)
}
const white={floors:5,wall:0xbcbcb5,base:0x98968e,trim:0xa9a79e,parapet:1.1,roofColor:0x6d6c68}
const grey={floors:5,wall:0xb9b8a4,base:0xa5a396,trim:0x5a5751,parapet:0,roof:'hip',roofColor:0x55524e,vents:true}
const glazed=[0xe4e4e0,0xd3d6d6,0xe9e8e2,0xb8bfc2]
const buildings=[
 // A: white silicate brick, two wings at a bend. South wing, 122-131.
 house({...white,at:[-1653,-85],face:[-1615,-89],front:'nwwggsggwwnw',back:'w.gw.nw.gw.w',end:'.g.w',balcony:glazed}),
 // A, north wing, 136-150. Red-brown strip at the foot of the wall.
 house({...white,at:[-1662,-37],face:[-1632,-29],base:0x85706a,front:'Wwnswwgwwwswwxwwwswwng',back:'w.gw.nw.gw.wwgww.wwgww',balcony:[0xe4e4e0,0x77766f,0xb9b5a8]}),
 // B: the same brick with a tall attic, dark trays under the wide windows and
 // patterned masonry at the stairs, 152-160.
 house({...white,at:[-1724,12],face:[-1689,31],parapet:1.6,front:'BnsnBBnsnBBnsnBBnsnBBnsnB',back:'wgnw.gw.ng.wwgnw.gw.ng.w',stair:0xaeaca3,balcony:glazed}),
 // B, short wing with balconies, 158-166. Its far end wall is blank.
 house({...white,at:[-1754,55],face:[-1734,64],parapet:1.6,front:['wwswwwwsw','wwsgwgwsg','wwsgwgwsg','wwsgwxwsg','wwsbwgwsx'],back:'wgww.wwgw',balcony:[0xe6e6e2,0x8f979c,0x5f2b33,0xdededa],awning:0x86423b}),
 // C: rendered, hipped roof with brick chimneys, 174-188. Cream lean-to at the corner.
 house({...grey,at:[-1872,132],joint:[-1901.5,150.6],face:[-1838,133],front:'gsnwwwwnsgnsnwwwwnsgnw',back:'w.gw.nw.gw.wwgww.wwgww',end:'.gww',balcony:glazed,annex:[.3,5.6,0xd8d6bd]}),
 // C, far wing, 188-200: trays under the windows, a lilac painted flat.
 house({...grey,wall:0xbdbba0,at:[-1924,182],joint:[-1901.5,150.6],face:[-1903,201],front:['BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsngBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsngBnsnB'],back:'w.gw.nw.gw.wwgww.wwgwwgw',balcony:glazed,patch:[.6,.8,0xb5a6cc]}),
 // D: second row. Near wing seen between trees at 170-176, far wing at 212-216.
 house({...grey,wall:0xc9cabd,at:[-1911,105],joint:[-1939,126],face:[-1890,120],front:'gwsnwwwnsggsnwwwnswgw',back:'w..w..w..w..w..w',end:'.g.w',balcony:glazed}),
 house({...grey,wall:0xc8c5b7,base:0xaaa79b,at:[-1962,158],joint:[-1939,126],face:[-1940,170],front:['BnsnBBnsnBBnsnBBwswBBnnB','BnsnBBnsnBBnsnBBnsngBnnB','BnsnBBnsnBBnsnBBnsnBBnnB'],back:'w..w..w..w..w..w',balcony:glazed}),
 // Nursery school on the slope, two storeys, only its roofs and upper walls seen (168-176).
 {at:[-1830,52],draw(p,t){
  const e=block({floors:2,storey:3.1,wall:0xc4c1ae,base:0x98958a,trim:0x6a6761,parapet:0,roofColor:0x5b5752,face:[-1800,80],front:'WWW',back:'WWW',end:'WWW'},p,t.ground,t.quad,t.tri,t.fill,t.detail)
  if(t.detail)return
  const Y=max(...p.map(q=>t.ground(...q)))+e
  for(const i of [[3,4,5,6],[8,9,10,7],[11,12,13,14],[15,16,17,18],[0,1,2,19]]){
   const r=i.map(k=>p[k]);if(r.some(q=>!q))continue
   const c=[0,1].map(k=>r.reduce((a,q)=>a+q[k]/4,0)),g=q=>[c[0]+(q[0]-c[0])*1.07,Y,c[1]+(q[1]-c[1])*1.07]
   for(let k=0;k<4;k++)t.tri(g(r[k]),g(r[(k+1)%4]),[c[0],Y+2.1,c[1]],0x5b5752,2,.8+.06*k)
  }
 }}
]

// --- planting --------------------------------------------------------------
// Weeping willow: yellow hanging strands.
function willow(t,o,h=10,r=4){
 const [x,z]=o,y=t.ground(x,z),s=x*3+z*5
 for(let i=0;i<7;i++){
  const a=s+i*.9,d=r*(.55+.3*abs(sin(a*3))),top=h*(.8+.2*abs(cos(a*2))),e=[x+d*cos(a),y+top,z+d*sin(a)]
  if(!t.detail)tube(t,[x,y+h*.3,z],e,h*.013,0x5b5242,4,.05)
  for(let j=0;j<18;j++){
   if(t.detail!==(j>8))continue
   const b=a+(j%9-4)*.13,q=d*(.55+.06*(j*5%11)),y1=y+top-h*.05*abs(j%9-4)/4,u=[x+q*cos(b),y1,z+q*sin(b)],w=.07,l=(y1-y)*(.4+.35*abs(sin(b*9+j)))
   t.tri([u[0]-w*sin(b),y1,u[2]+w*cos(b)],[u[0]+w*sin(b),y1,u[2]-w*cos(b)],[u[0]+.35*cos(b),y1-l,u[2]+.35*sin(b)],0x857b4c,1,.8+.02*j)
   if(j%3===0)tube(t,[x+d*.75*cos(a),y+h*.3+(top-h*.3)*.75,z+d*.75*sin(a)],u,.035,0x6b6144,3,.02)
  }
 }
 if(!t.detail)tube(t,[x,y-.2,z],[x,y+h*.32,z],h*.028,0x554b3d,7,h*.02)
}
function birch(t,o,h=14){
 const [x,z]=o,y=t.ground(x,z),s=x*7+z
 if(!t.detail){tube(t,[x,y-.2,z],[x+.3*sin(s),y+h*.6,z],.17,0xc9c6bc,6,.09);tube(t,[x+.3*sin(s),y+h*.6,z],[x,y+h,z],.08,0x7c736a,4,.02)}
 for(let i=0;i<14;i++){
  if(t.detail!==i%2>0)continue
  const k=.3+.65*i/14,a=s+i*2.4,d=h*.17*(1.25-k),f=[x+d*cos(a),y+h*(k+.13),z+d*sin(a)]
  tube(t,[x+.3*sin(s)*min(1,k/.6),y+h*k,z],f,.04,0x6f645b,3,.015)
  for(const q of [-.5,.5])t.tri(f,[f[0]+.05,f[1],f[2]+.05],[f[0]+.9*cos(a+q),f[1]-h*.09,f[2]+.9*sin(a+q)],0x6f645b,1,.9)
 }
}
const one=(at,f)=>({at,draw:t=>f(t,at)})
const turn=(sec)=>{const a=R(sec-.2),b=R(sec+.2);return [b[0]-a[0],b[1]-a[1]]}
// Yellow roadside grit box.
const grit=at=>one(at,(t,o)=>{if(t.detail)return;const d=[1,.4];box(t,o,d,.9,.6,0,.35,0xd3d21d);box(t,o,d,1.15,.8,.35,.72,0xe2e02a,0xeceb4a)})
// Pipe frame for beating carpets.
const frame=(sec,off,l=3)=>one(R(sec,off),(t,o)=>{
 if(t.detail)return
 const d=turn(sec),m=hypot(...d),u=[d[0]/m,d[1]/m],y=t.ground(...o),e=s=>[o[0]+u[0]*l/2*s,o[1]+u[1]*l/2*s]
 for(const s of [-1,1])tube(t,[e(s)[0],y-.1,e(s)[1]],[e(s)[0],y+2.2,e(s)[1]],.05,0x3d3637,5)
 tube(t,[e(-1)[0],y+2.2,e(-1)[1]],[e(1)[0],y+2.2,e(1)[1]],.05,0x3d3637,5)
})
const bench=(sec,off,c)=>one(R(sec,off),(t,o)=>{if(t.detail)return;const d=turn(sec);box(t,o,d,2,.42,.4,.47,c);for(const k of [-.8,.8]){const m=hypot(...d);box(t,[o[0]+d[0]/m*k,o[1]+d[1]/m*k],d,.1,.36,0,.4,0x55534e)}})
const stain=[0x4b76a8,0xd9c93d,0xa9a8a0,0xd9c93d,0x8a7aa8,0x6ea08a]
// Play yard, 192-197: low pipe fence with posts in all colours, slide, swings.
const play={at:R(195.2,11),draw(t){
 const ring=[R(193.3,14),R(193.6,6),R(194.7,5.6),R(196,5.6),R(197.1,5.8),R(197.2,14)]
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(L/1.9)),P=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],U=(p,h)=>[p[0],t.ground(...p)+h,p[1]]
  for(let j=0;j<n;j++){
   const c=stain[(i*2+j)%6],p=P(j/n),q=P((j+1)/n)
   if(!t.detail){box(t,p,[b[0]-a[0],b[1]-a[1]],.11,.11,-.1,1.05,c);tube(t,U(p,.95),U(q,.95),.025,c,4);tube(t,U(p,.35),U(q,.35),.02,c,4)}
   else {tube(t,U(p,.35),U(q,.95),.015,c,3);tube(t,U(p,.95),U(q,.35),.015,c,3)}
  }
 }
 if(t.detail)return
 const d=turn(195),o=(s,k)=>R(s,k),tower=(c,col)=>{
  const y=t.ground(...c),f={...t,ground:()=>y}
  for(const a of [-.55,.55])for(const b of [-.55,.55])box(f,[c[0]+a,c[1]+b],[1,0],.09,.09,0,2.5,col)
  box(f,c,[1,0],1.2,1.2,1,1.08,0x8a6a4c)
  for(const s of [-1,1])t.quad([c[0]-.75,y+2.4,c[1]+.75*s],[c[0]+.75,y+2.4,c[1]+.75*s],[c[0]+.75,y+3.1,c[1]],[c[0]-.75,y+3.1,c[1]],0x2f6a50,1,.9)
 }
 const a=o(195.6,11.5),b=o(196.3,11.5),y=t.ground(...a);tower(a,0xa8503f);tower(b,0xd6c43c)
 box(t,[(a[0]+b[0])/2,(a[1]+b[1])/2],d,1.5,.9,1,1.8,0x3f9a86)
 const s=o(194.8,11.5),e=o(195.35,11.5)
 for(const k of [0])t.quad([s[0]-.25,y+.25,s[1]-.25],[s[0]+.25,y+.25,s[1]+.25],[e[0]+.25,y+1.15,e[1]+.25],[e[0]-.25,y+1.15,e[1]-.25],0xd9dadc,1,1)
 for(const [sec,off,c] of [[193.9,12.5,0x3b5f9a],[194.2,9,0x6f57a0]]){ // swings
  const g=[R(sec-.18,off),R(sec+.18,off)],Y=t.ground(...g[0]),P=(p,h,k=0)=>[p[0]+k,Y+h,p[1]+k]
  for(const p of g)for(const k of [-.7,.7])tube(t,P(p,0,k),P(p,2.5),.05,c,5)
  tube(t,P(g[0],2.5),P(g[1],2.5),.05,c,5)
 }
}}
const poles=[123.5,127,131,134.8,139.3,143.4,147.2,150.8,154.5,158,162,166,169,172.6,178.3,182.6,188,192.2,196.7,200.5]
const lit=new Set([127,134.8,143.4,147.2,154.5,162,166,172.6,182.6,192.2,196.7])
const post=s=>R(s,s>181?5:4.7)
const props=[
 ...poles.map(s=>one(post(s),(t,o)=>pole(t,o,{h:s>181?8:8.6,color:s>181?0xc2c0b6:0x8f8c84,white:s>181||s===123.5,arm:lit.has(s)?[R(s)[0]-o[0],R(s)[1]-o[1]]:undefined}))),
 // Two sagging wires along the poles, in short pieces so each loads with its tile.
 ...poles.slice(1).map((s,i)=>one(post((s+poles[i])/2),t=>wires(t,[post(poles[i]),post(s)],{h:7.9,sag:.35}))),
 one(R(213.6,-4.9),(t,o)=>pole(t,o,{h:9,color:0x8f8c84})),
 one([-1935,246],(t,o)=>pole(t,o,{h:9,color:0x6b655c})),
 // 118-130: blue container shelter on the left, pale hut and timber heap by the pond.
 one(R(126.6,8.5),(t,o)=>bins(t,o,turn(126),{n:6,color:0x2f3f78,roof:0x8b8f8d})),
 one(R(127.6,-11.5),(t,o)=>{const d=turn(127);if(!t.detail){box(t,o,d,2.6,2.2,-.3,2.5,0xc9d3cb,0x77756f);box(t,o,d,3.2,2.8,2.5,2.66,0x6d6b66)}else{const m=hypot(...d);box(t,[o[0]-d[0]/m*1.32,o[1]-d[1]/m*1.32],d,.05,.35,1.7,2,0x2f3331)}}),
 one(R(128.4,-9.5),(t,o)=>{if(!t.detail)for(let k=0;k<4;k++)box(t,o,turn(128),2.6-.1*k,.9,k*.3,k*.3+.27,shade(0x7d7563,.85+.07*k))}),
 one(R(130,-13),(t,o)=>{if(t.detail)return;const d=turn(130);box(t,o,d,2.6,2,0,1,0x2c5246);box(t,o,d,3,2.5,2,2.12,0x6f6a60);for(const a of [-1,1])for(const b of [-.9,.9])box(t,[o[0]+a,o[1]+b],d,.09,.09,0,2,0x6a5c4a)}),
 bench(131,11,0x7c766a),grit(R(137,-4.6)),
 // Clipped dark hedge at the foot of block A, 136-142.
 one(R(138.5,13),t=>hedge(t,line(13.5,136.5,138,139.5,141),{h:1.1,w:.9,color:0x574a40})),
 // 152-154: green containers in the yard entrance.
 one(R(155.2,9.5),(t,o)=>bins(t,o,turn(153.6),{n:5,color:0x2c5a42,roof:0x335246})),
 // Nursery fence along the top of the slope, 168-176.
 one([-1803,72],t=>fence(t,[[-1786,52],[-1803,72],[-1823,84],[-1842,93]],{h:1.9,color:0x3c4040})),
 one([-1810,70],(t,o)=>{for(const p of [[-1800,66],[-1797.5,63],[-1793,58]])thuja(t,p,8,1.1,0x2b3a2e)}),
 // 178-180: container shelter with a dark green roof, by the footpath.
 one(R(180,7.4),(t,o)=>bins(t,o,turn(178),{n:5,color:0x2c5a42,roof:0x2c4a42})),
 grit(R(177.6,-4.8)),
 // 184-195: low concrete upstand on the pond side, where the ground drops.
 one(R(188,-4.8),(t,o)=>{if(!t.detail)box(t,o,turn(188),9,.4,-.3,.35,0xa5a299)}),
 one(R(195.6,-4.8),(t,o)=>{if(!t.detail)box(t,o,turn(195.6),11,.4,-.3,.45,0xa5a299)}),
 bench(187.6,13,0x3a7a52),bench(196.6,9,0x565d66),frame(192.3,7),frame(197,9),frame(188.8,10,2.4),
 play,grit(R(201,9)),
 // End of the lane, 202-208: small green shelter, one loose container, grit box.
 one([-1935.5,240],(t,o)=>bins(t,o,[.8,.55],{n:2,color:0x2c5a42,roof:0x3a4a44})),
 one([-1929.5,242.5],(t,o)=>{if(!t.detail)box(t,o,[.8,.55],1.3,1,.15,1.35,0x2c5a42,0x244a37)}),
 grit(R(210.5,-5)),
 // Dark evergreens by the lane: 147-153 left, pair on the right at 161.
 ...[[147,8.5,9],[149.2,8,10],[150.4,8.6,8],[153.3,8.2,11],[152.8,12,7],[161,-6.2,8],[161.5,-6.8,7.5]].map(([s,o,h])=>one(R(s,o),(t,p)=>thuja(t,p,h,h*.13,0x2f3f31))),
 // Willows on the pond bank, 118-150.
 ...[[124,-15,9],[126.5,-22,10],[129,-17,9],[131,-12,11],[132.5,-19,10],[135,-16,9],[150,-9.5,11]].map(([s,o,h])=>one(R(s,o),(t,p)=>willow(t,p,h,h*.42))),
 // Birches.
 ...[[150.6,-11.5,11],[158.8,6.5,14],[160.4,-5.8,15],[160.9,-7.6,15],[162,-6,14],[173.5,6.2,13],[175.5,-5.8,15],[177.5,6.1,14],[215,-12,13],[216,-14,14]].map(([s,o,h])=>one(R(s,o),(t,p)=>birch(t,p,h))),
 ...[[-1957,242],[-1952,250],[-1946,256],[-1941,252],[-1962,236],[-1938,262],[-1930,258],[-1950,262]].map((p,i)=>one(p,(t,o)=>birch(t,o,12+i%4)))
]
// Bare trees [second, metres left of the car, height, crown radius].
const trees=[
 [121,8,9,3],[122.5,6.5,8,2.4],[124,11,9,2.6],
 [129,11,10,2.4],[130,8,10,2.3],[132,9,10,2.2],[133.6,8,10,2.2],
 [119.5,-7,11,3.2],[126,-9,11,3.2],[129.3,-7.5,11,3.3],[134,-9,10,3],[137.6,-10,12,4.5],
 [139.6,10.5,9,3.2],[142.4,8.5,11,2.8],[143.8,7.8,12,2.8],[149.7,8.5,8,2.4],
 [155,-13,6,2.8],[158,7.5,10,2.6],[159.6,7,11,2.8],
 [163.6,6.5,9,2.8],[164.6,8,12,2.8],[166.8,6.3,12,2.8],[171.6,19,13,3],[177,12.5,12,2.6],
 [167.5,-7,7.5,3.4],[169.6,-6.6,9.5,4],
 [178.6,-6.3,13,3.2],[180,-6.2,14,3.4],[182,-6.4,14,3.3],[186.3,-6.6,15,3.4],[190,-7.3,12,3.2],
 [182.9,9.5,6.5,3],[187,10,7,3],[188.6,8.5,9,2.8],
 [195.6,8,10,3.4],[197.2,7.7,12,3],[199.6,8.6,11,2.6],[198,-7,13,3.2],[203.5,-6.6,10,4.2],
 [216,6.5,6.5,2.6]
].map(([s,o,h,r])=>[...R(s,o),h,r])
export default {id:'s03',route,pave:false,buildings,props,trees}
