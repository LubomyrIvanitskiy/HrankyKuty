// Pond-side lane, survey video 118-216 s: from the avenue north along the pond, then
// left (south-west) at the far junction. Frames used: 122-131 block A, 136-150 block A
// north wing, 152-166 block B, 168-176 nursery school, 174-198 block C, 212-216 block D.
// Estimated: storey 2.8 m, roof pitches, tree sizes and positions (about 3 m), bays per
// front. Rear elevations facing away from the lane were never seen; they repeat a plain
// window rhythm. Verge and path widths, parking pockets and kerb gaps are read off the frames
// to about half a metre; parked cars, rubbish and people are left out.
import {block} from '../block.js?v=sv28'
import {shade,box,tube,pole,wires,fence,hedge,bins,tree,birch,willow,shrub as bush,verge as weeds} from '../props.js?v=sv28'
import {track,ribbon,kerb,patch,grass,thuja,turf,litter,mud,tar} from './s02.js?v=sv28'
const {hypot,abs,min,max,sin,cos,round}=Math
const route=[[-1649,-175],[-1618,-101],[-1615,-89],[-1614,-76],[-1617,-58],[-1623,-44],[-1632,-29],[-1656,0],[-1689,31],[-1712,49],[-1765,86],[-1820,120],[-1857,151],[-1876,169],[-1931,233],[-1958,215]]
// Seconds of the video matched to the lane.
const timed=[[-1647,-170,118],[-1642,-158,122],[-1636,-144,126],[-1626,-120,130],[-1614,-82,135],[-1617,-58,137.6],[-1632,-29,142],[-1656,0,148],[-1669,12,152],[-1689,31,156],[-1716,52,160],[-1765,86,166],[-1786,99,174],[-1820,120,181.5],[-1857,151,187],[-1876,169,190.6],[-1905,203,198],[-1925,226,204],[-1931,233,208],[-1958,215,216]]
// Ground point abreast of the car at a given second, off metres to its left (minus = right).
const T=track(route),marks=timed.map(([x,z,sec])=>{let q=0,w=1e9;for(let u=0;u<=T.len;u+=.5){const [a,b]=T.at(u),d=hypot(a-x,b-z);if(d<w){w=d;q=u}}return [sec,q]})
const A=sec=>{let i=1;while(i<marks.length-1&&marks[i][0]<sec)i++;const [a,b]=marks[i-1],[c,d]=marks[i];return b+(d-b)*(sec-a)/(c-a)}
const R=(sec,off=0)=>T.at(A(sec),-off)
const line=(off,...s)=>s.map(k=>R(k,off))
// Surfaces and kerbs between two seconds, offsets to the left of the car.
const lay=(t,s0,s1,a,b,c,o)=>ribbon(t,T,A(s0),A(s1),typeof a==='function'?q=>-a(q):-a,typeof b==='function'?q=>-b(q):-b,c,o)
const stones=(t,s0,s1,off,o)=>kerb(t,T,A(s0),A(s1),-off,o)
const pick=(v,k)=>Array.isArray(v)?v[min(k,v.length-1)]:v

// --- buildings -------------------------------------------------------------
// block() plus what it lacks: window trays ('B'), attic vents, stair panels, hipped roof.
const plain=s=>Array.isArray(s)?s.map(plain):s?.replace(/B/g,'W').replace(/L/g,'w')
const house=({at,joint,vents=true,tray=0x45443f,stair,patches=[],annex,brick,gallery=[],extra,...s})=>({at,draw(p,t){
 const {quad,tri,fill,detail}=t,n=s.floors??5,storey=s.storey??2.8,plinth=s.plinth??.8
 // Floors start at the level of the lane-side wall: the yards behind lie higher.
 const near=p.slice().sort((a,b)=>hypot(a[0]-s.face[0],a[1]-s.face[1])-hypot(b[0]-s.face[0],b[1]-s.face[1])).slice(0,2)
 const level=(t.ground(...near[0])+t.ground(...near[1]))/2+.15,ground=(x,z)=>min(level,t.ground(x,z))
 // Rear walls keep the plain far windows. Tag 1.7 gives brick walls faint course lines in the far pass.
 const skin=(a,b,c,d,col,tag=1,k=1)=>quad(a,b,c,d,col,tag===1&&col===s.wall?brick?1.7:1:tag,k)
 const eave=block({...s,front:plain(s.front),back:detail?'.':plain(s.back),end:plain(s.end)},p,ground,skin,tri,fill,detail)
 const y=max(...p.map(q=>ground(...q)))
 if(joint&&!detail)hip(p,y+eave,joint,t)
 const edges=p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z);return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}})
 const M=edges.reduce((a,b)=>a.l>b.l?a:b)
 const mid=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0])
 extra?.(t,y,eave)
 if(brick&&detail)for(const e of edges)if(e.l>5&&(s.face[0]-e.x)*-e.dz+(s.face[1]-e.z)*e.dx>-2)masonry(e,y,s.plinth??.8,eave,s.wall,quad,brick)
 const sign=(s.face[0]-mid[0])*-M.dz+(s.face[1]-mid[1])*M.dx>=0?1:-1
 for(const {x,z,l,dx,dz} of edges){
  if((dx*M.dx+dz*M.dz)*sign<.8)continue
  const P=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d],light=.85+.1*abs(dx)+.05*dz
  const face=(a,b,h,H,d,c,k=1)=>quad(P(a,h,d),P(b,h,d),P(b,H,d),P(a,H,d),c,1,k*light)
  const slab=(a,b,h,H,D,c)=>{face(a,b,h,H,D,c);for(const [v,k] of [[h,.55],[H,1]])quad(P(a,v,0),P(b,v,0),P(b,v,D),P(a,v,D),c,1,k)
   for(const u of [a,b])quad(P(u,h,0),P(u,h,D),P(u,H,D),P(u,H,0),c,1,.72)}
  const ex=p.map(q=>q[0]*dx+q[1]*dz),t0=min(...ex),t1=max(...ex),start=x*dx+z*dz
  if(!detail){
   if(l>20)for(const [u,v,k,K,c] of patches)face(l*(1-v),l*(1-u),plinth+k*storey+.05,plinth+K*storey-.05,.02,c)
   if(annex&&l>20)slab(l-annex[0]-annex[1],l-annex[0],-1,3.5,3.1,annex[2])
   const row=pick(s.front,1),bay=(t1-t0)/row.length
   if(stair)for(let j=0;j<row.length;j++){const m=t1-(j+.5)*bay-start;if(row[j]==='s'&&m>1.5&&m<l-1.5)face(m-1.3,m+1.3,plinth+2.6,eave-1.4,.015,stair)}
   if(row)gallery.forEach(([j,floors])=>floors.forEach((c,i)=>{
    // Hung loggia seen on the footage: c = panel colour, null = none, [c] = open above the panel.
    const m=t1-(j+.5)*bay-start,h=plinth+(i+1)*storey;if(c==null||m<.9||m>l-.9)return
    const open=Array.isArray(c),col=open?c[0]:c
    slab(m-1.25,m+1.25,h-.14,h,1.12,0x8b877d);slab(m-1.25,m+1.25,h,h+1.02,1.1,col)
    if(!open){slab(m-1.25,m+1.25,h+1.02,h+2.3,1.08,0x68757c);slab(m-1.3,m+1.3,h+2.3,h+2.62,1.12,0xd9d9d4)}
   }))
   continue
  }
  gallery.forEach(([j,floors])=>floors.forEach((c,i)=>{
   const row=pick(s.front,1),bay=(t1-t0)/row.length,m=t1-(j+.5)*bay-start,h=plinth+(i+1)*storey;if(c==null||m<.9||m>l-.9)return
   if(Array.isArray(c)){for(const u of [-1.2,1.2])quad(P(m+u-.03,h+1,1.08),P(m+u+.03,h+1,1.08),P(m+u+.03,h+2.66,1.08),P(m+u-.03,h+2.66,1.08),0x6d6a64);return}
   for(let q=0;q<=4;q++){const u=m-1.2+q*.6;face(u-.05,u+.05,h+1.02,h+2.3,1.11,0xe6e6e1)}
   face(m-1.25,m+1.25,h+1.9,h+1.97,1.11,0xe6e6e1)
  }))
  if(annex&&l>20){const e=l-annex[0];for(const [a,b] of [[e-2.4,e-.7],[e-4.6,e-3.5]]){face(a,b,1.5,2.9,3.13,0xf0eee6);face(a+.07,b-.07,1.57,2.83,3.15,0x56636b)}}
  for(let k=0;k<n;k++){
   const row=pick(s.front,k),bay=(t1-t0)/row.length
   for(let j=0;j<row.length;j++){
    const m=t1-(j+.5)*bay-start,h=plinth+k*storey
    if(m<.9||m>l-.9)continue
    if(row[j]==='s'&&!k&&l>6)steps(t,P,m,y)
    if(!'s.'.includes(row[j])){const w=min(bay*.42,'WB'.includes(row[j])?1.05:row[j]==='n'?.35:.68)+.12;if(brick)face(m-w,m+w,h+2.27,h+2.43,.03,shade(s.wall,1.14));
     // Curtains and sky in the panes.
     const q=(j*3+k*7)%5,a=m-w+.2,b=m+w-.2;if(q<4)face(q%2?a:(a+b)/2+.05,q%2?(a+b)/2-.05:b,h+(q<2?.9:1.4),h+2.15,.074,q<2?0x97a0a2:0x7d898d)}
    if(vents&&k===n-1)face(m-.13,m+.13,h+storey+.25,h+storey+.52,.02,0x3b3c3a)
    if(row[j]!=='B'||!k)continue
    const r=(j*5+k*3)%7,w=min(bay*.42,1.05)
    if(r===2)slab(m-w,m+w*.2,h-.05,h+.85,.55,0x55554f)
    else slab(m-w-.1,m+w+.1,h+.42,h+.74,.32,tray)
   }
  }
 }
}})
// Steps down from a door slab to the real ground, handrail and a bench on each side.
function steps(t,P,m,y){
 const g=(u,d)=>{const q=P(u,0,d);return t.ground(q[0],q[2])-y},low=g(m,2.4),n=max(1,min(9,Math.ceil((.1-low)/.17))),h=(.12-low)/n
 const quad=(a,b,c,d,k)=>t.quad(a,b,c,d,0xa09b91,1,k)
 for(let i=0;i<n;i++){const H=.12-h*i,a=1.3+i*.3,b=a+.3,l=low-.3;quad(P(m-.95,H,a),P(m+.95,H,a),P(m+.95,H,b),P(m-.95,H,b),1);quad(P(m-.95,H-h,b),P(m+.95,H-h,b),P(m+.95,H,b),P(m-.95,H,b),.8);for(const u of [-.95,.95])quad(P(m+u,l,a),P(m+u,l,b),P(m+u,H,b),P(m+u,H,a),.72)}
 const e=1.3+n*.3
 for(const u of [-1,1]){tube(t,P(m+u,1,.9),P(m+u,low+.95,e),.022,0x6f7675,4);tube(t,P(m+u,low,e),P(m+u,low+.95,e),.022,0x6f7675,4);tube(t,P(m+u,.1,.9),P(m+u,1,.9),.022,0x6f7675,4)
  const c=P(m+u*2.5,0,2.2),q=P(m+u*3.5,0,2.2),d=[q[0]-c[0],q[2]-c[2]];box(t,[c[0],c[2]],d,1.7,.4,.4,.47,u>0?0x6d5a44:0x3f6a52);for(const k of [-.65,.65])box(t,[c[0]+d[0]*k,c[2]+d[1]*k],d,.1,.34,0,.4,0x8a877f)}
}
// Silicate brick close up: every second course line and a scatter of darker and paler bricks.
function masonry({x,z,l,dx,dz},y,h0,H,wall,quad,amount){
 const at=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d],light=.85+.1*abs(dx)+.05*dz
 const face=(a,b,h,k,c,s)=>quad(at(a,h,.012),at(b,h,.012),at(b,k,.012),at(a,k,.012),c,1,s*light)
 for(let h=h0+.16;h<H;h+=.16)face(0,l,h-.009,h+.009,wall,.86)
 const n=min(460,round(l*(H-h0)*.7*amount)),q=i=>{const v=sin(i*12.9898+x)*43758.5;return v-Math.floor(v)}
 for(let i=0;i<n;i++){const u=.1+q(i)*(l-.8),r=Math.floor(q(i+.37)*(H-h0)/.08),w=q(i+.71)<.6?.25:.51,k=q(i+.53);face(u,u+w,h0+r*.08+.01,h0+r*.08+.07,wall,k<.62?.76+.2*k:1.06+.1*k)}
}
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
const white={floors:5,brick:1,frames:[0xf0f0ec,0xe4e4df,0xf0f0ec,0xa08c78],wall:0xa09e96,base:0x8f8e87,trim:0xa4a196,parapet:1.1,roofColor:0x6d6c68}
const grey={floors:5,frames:[0xf0f0ec,0xe4e4df,0xf0f0ec],wall:0x9f9d8c,base:0x949286,trim:0x5a5751,parapet:0,roof:'hip',roofColor:0x55524e,vents:true}
const raw=0x8f8b80 // bare concrete of the open loggias
const glazed=[0xdcdcd7,0xc9cdcd,0xe0dfd9,0xaeb5b8]
// D, blank end wall towards the lane, 213-217: white downpipe at the corner, gas pipe over a
// service cabinet, a cable running down the brickwork.
const gable=track([[-1978,193.1],[-1989.5,185.3]])
function service(t,y,eave){
 const P=(u,h,d)=>{const o=gable.at(u,d);return [o[0],y+h,o[1]]},g=t.ground(...gable.at(1.5,.5))-y,pipe=(a,b,r,c,n=5)=>tube(t,P(...a),P(...b),r,c,n)
 if(!t.detail){
  pipe([.25,g,.12],[.25,eave-.1,.12],.07,0xd0d0ca);const o=gable.at(1.75,.22),d=gable.dir(1);box(t,o,d,.85,.4,.55,2.1,0xc6c8c4,0xa9aba8)
  pipe([.55,2.9,.14],[1.7,2.9,.14],.05,0x33312e);pipe([1.7,2.9,.14],[1.7,2.05,.14],.05,0x33312e);pipe([.55,2.9,.14],[.55,g,.14],.05,0x33312e);return
 }
 for(let i=0;i<9;i++)pipe([5.2+.06*(i%2),eave-.3-i*1.5,.04],[5.2+.06*((i+1)%2),eave-.3-(i+1)*1.5,.04],.022,0x4a463f,3)
 const c=gable.at(1.75,.43);box(t,c,gable.dir(1),.04,.02,.7,2,0x8f918d)
}
const buildings=[
 // A: white silicate brick, two wings at a bend. South wing, 122-131.
 house({...white,at:[-1653,-85],face:[-1615,-89],front:['wwwwwswwwwwW','wWwLLsLLwwwW'],back:'w.w..w..w.w',end:'.g.w',balcony:glazed,tray:raw,
  gallery:[[3,[0xdcdcd7,0xd6d8d6,0xdcdcd7,0xc9cdcd]],[4,[0xd6d8d6,0xdcdcd7,[raw],0xdcdcd7]],[6,[0xdcdcd7,0xc2c6c4,0xdcdcd7,[raw]]],[7,[0xc9cdcd,0xdcdcd7,[raw],0xdcdcd7]]]}),
 // A, north wing, 136-150. Red-brown strip at the foot of the wall.
 house({...white,at:[-1662,-37],face:[-1632,-29],base:0x85706a,front:['Wwwsnwwwnswwnwwsnwwwnw','WwwsnwwLnswLnwwsnwLwnW'],back:'w.w..w.w..w.w..w.w',
  gallery:[[7,[[raw],0xd9d9d4,[raw],[0x7c786e]]],[11,[0xd9d9d4,[raw],0xc9cdcd,[raw]]],[18,[0xd9d9d4,0xdcdcd7,[raw],0xc9cdcd]]],patches:[[.28,.33,0,5,0xbdbab1],[.5,.545,1,3,0xc9c8c2]]}),
 // B: the same brick with a tall attic, dark trays under the wide windows and
 // patterned masonry at the stairs, 152-160.
 house({...white,at:[-1724,12],face:[-1689,31],parapet:1.6,front:'BnsnBBnsnBBnsnBBnsnBBnsnB',back:'w.w..w.w..w.w..w.w',stair:0xa09c90,balcony:glazed}),
 // B, short wing with balconies, 158-166. Its far end wall is blank.
 house({...white,at:[-1754,55],face:[-1734,64],parapet:1.6,front:['WwswnwwnswW','WwnLnwLwnwL'],back:'w..w..w.w',balcony:glazed,awning:0x86423b,
  gallery:[[3,[0xe0e0db,[0xdcdcd7],[0x45423d],0xdcdcd7]],[6,[[raw],0x5f2b33,0x8f979c,0xdcdcd7]],[10,[0xdcdcd7,0xc4c4bd,[raw],0xd6d8d6]]]}),
 // C: rendered, hipped roof with brick chimneys, 174-188. Cream lean-to at the corner.
 house({...grey,at:[-1872,132],joint:[-1901.5,150.6],face:[-1838,133],front:['wswwwwnswwnswwwwnswwnw','Lsnwwwwnsnnsnwwwwnsnnw'],back:'w.w..w.w..w.w..w.w',end:'.gww',balcony:glazed,
  gallery:[[0,[0xdcdcd7,0xd6d8d6,[0xdcdcd7],0xdcdcd7]],[8.5,[0xc9d1da,0xcdd4db,0xc9d1da,0x2f6a58]],[18.5,[0xdcdcd7,0xc9cdcd,0xdcdcd7,0x2f6a58]]],patches:[[.17,.26,4,5,0xd5d6d2],[.4,.47,0,1,0x8d8b84]],annex:[.3,5.6,0xd8d6bd]}),
 // C, far wing, 188-200: trays under the windows, a lilac painted flat.
 house({...grey,wall:0xa7a48f,at:[-1924,182],joint:[-1901.5,150.6],face:[-1903,201],front:['BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsnBBnsnB','BnsnBBnsngBnsnBBnsnBBnsnB','BnsnBBnsnBBnsnBBnsngBnsnB'],back:'w.w..w.w..w.w..w.w',balcony:glazed,patches:[[.6,.8,0,1,0xa99cbf]],gallery:[[14,[null,0xdcdcd7]],[2,[0xd6d8d6]]]}),
 // D: second row. Near wing seen between trees at 170-176, far wing at 212-216.
 house({...grey,wall:0xadab9d,at:[-1911,105],joint:[-1939,126],face:[-1890,120],front:'gwsnwwwnsggsnwwwnswgw',back:'w...w...w...w',end:'.g.w',balcony:glazed}),
 house({...grey,brick:1.2,wall:0xaaa699,base:0x969389,extra:service,at:[-1962,158],joint:[-1939,126],face:[-1940,170],front:['BnsnBBnsnBBnsnBBwswBBnnB','BnsnBBnsnBBnsnBBnsngBnnB','BnsnBBnsnBBnsnBBnsnBBnnB'],back:'w...w...w...w',balcony:glazed}),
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
// --- ground ------------------------------------------------------------------
const shrub=(t,...a)=>t.detail||bush(t,...a) // one pass is enough for a bush
const verge=(t,p,o)=>t.detail&&!o.close||weeds(t,p,o)
const wave=(s,k=1)=>.5+.5*sin(s*.9*k+2*sin(s*.37*k))
const lawn=grass(turf,litter,.4),leaves=grass(0x6c6a4d,0x6d5d49,1),soil=grass(mud,0x6b6255,.8),rough=grass(0x77744f,0x7c6f52,.8)
const asphalt={h:.15,tag:.51},paving={h:.16,tag:.5}
// Facades left to right as seen from the lane; positive offsets lead away from the wall.
const facade={aS:track([[-1655.6,-107.3],[-1640.1,-70.9]]),aN:track([[-1640.5,-59.6],[-1675.5,-2.3]]),b:track([[-1700.2,-18.5],[-1737.1,50.1]]),bS:track([[-1737.1,50.1],[-1762.2,70.2]]),
 c:track([[-1838.9,117.9],[-1896.5,155.5]]),cF:track([[-1896.5,155.5],[-1940.3,217.9]]),d:track([[-1934.3,130.7],[-1978,193.1]])}
const along=(t,F,a,b,c,o,u=0,v=F.len)=>ribbon(t,F,u,v,a,b,c,o)
const trail=(t,pts,w,c=mud,o={h:.125})=>{const q=track(pts);ribbon(t,q,0,q.len,-w/2,w/2,c,{wide:w>3?2.4:4,...o})}
// Reeds and brush as a ragged band, offset d from a line. It leans a little, as stalks do: only upright edges stop a body.
function belt(t,K,d,h,color,a=0,b=K.len){
 if(t.detail)return
 const n=round((b-a)/2.8),p=(i,k)=>{const s=a+(b-a)*i/n,o=K.at(s,d+.8*wave(s*9));return [o[0]+.07*k,t.ground(...o)+k,o[1]+.07*k]}
 for(let i=0;i<n;i++){const c=k=>shade(color,.8+.34*wave(i*3+d+k));t.quad(p(i,-.5),p(i+1,-.5),p(i+1,h*.55),p(i,h*.55),c(0),1,.9)
  for(const k of [0,.33,.66])t.tri(p(i+k-.12,h*.35),p(i+k+.48,h*.35),p(i+k+.18,h*(.75+.5*wave(i*5+k*9+d))),c(k*5),1,1)}
}
const ground=[
 one(R(134,0),t=>{ // 118-150: lawns in front of block A, trodden bank of the pond
  lay(t,123,143,24,2.25,lawn,{wide:2.6});lay(t,143,153.6,17,2.25,leaves,{wide:2.6});lay(t,118,123,18,2.25,leaves,{wide:2.6})
  lay(t,118,131,-2.25,-8,soil,{h:.14});lay(t,118,131,-8,-15,lawn,{wide:2.6});lay(t,131,151,-2.25,-12.5,lawn,{wide:2.6})
 }),
 one(R(158,0),t=>{ // 150-180
  lay(t,153.6,166,20,2.25,lawn,{wide:2.6});lay(t,166,180,14,2.25,rough,{wide:2.6});lay(t,164,180,27,14,grass(0x6a6049,0x5b5042,1),{wide:2.6})
  lay(t,151,172,-2.25,-14,lawn,{wide:2.6});lay(t,172,186,-2.25,-15,leaves,{wide:2.6})
 }),
 one(R(192,0),t=>{ // 181-210
  lay(t,181.8,201,22,2.25,grass(0x6e7050,litter,.9),{wide:2.6});lay(t,200,208,15,2.25,lawn,{wide:2.6});lay(t,186,206,-2.25,-15,grass(0x69644b,0x5a5043,1),{wide:2.6})
  lay(t,209.5,216,24,2.25,lawn,{wide:2.6})
 }),
 one([-1950,232],t=>{ // far side of the junction: trodden soil under the birches
  const a=track([[-1990,193.3],[-1930.7,233]]),b=track([[-1927,238],[-1912,262]]),c=grass(0x66614c,0x574e42,1);ribbon(t,a,16,a.len,-24,-2.4,c,{wide:2.8,h:.1});ribbon(t,b,0,b.len,-10,10,c,{wide:2.8,h:.1})
 }),
 // Broken edges of the asphalt: soil and leaves creep over them where the kerb is missing.
 ...[[118,125.3],[126.8,138],[138,152.2],[155.4,158.2],[161.9,172],[172,180],[182.6,197],[200.8,207]].map(([a,b])=>one(R((a+b)/2),t=>lay(t,a,b,s=>3.3+.5*wave(s),s=>2.35+.55*wave(s,1.7),soil,{h:.155}))),
 ...[[118,136],[136,152],[157,172],[172,186],[186,207]].map(([a,b])=>one(R((a+b)/2),t=>lay(t,a,b,s=>-2.35-.55*wave(s,1.3),s=>-3.3-.9*wave(s,.8),soil,{h:.155}))),
 // Kerbs: low old stones, many sunk or gone.
 one(R(128),t=>{stones(t,120.8,126,2.85,{worn:.12});stones(t,126.4,135,2.85,{worn:.42,h:.2});stones(t,135.8,143.2,2.85,{});stones(t,118.5,129.5,-2.9,{worn:.35,h:.2});stones(t,132.5,135.5,-2.9,{worn:.3,h:.2})}),
 one(R(160),t=>{stones(t,150.2,151.9,2.85,{worn:.25});stones(t,155.5,158.3,2.85,{});stones(t,161.8,173.6,2.85,{worn:.08});stones(t,164.8,175,-2.85,{worn:.1});stones(t,177.6,179.4,2.85,{worn:.3})}),
 one(R(192),t=>{stones(t,181.4,183,2.85,{worn:.3});stones(t,192.9,196.4,2.85,{color:0x99968d});stones(t,200.7,205.5,2.85,{});stones(t,197.5,203,-3,{worn:.35});stones(t,210.5,214.6,2.9,{worn:.1})}),
 // Parking pockets, entrances to the yards and paths, in the order of the drive.
 one(R(126),t=>{
  trail(t,[R(120.7,3),R(121.4,8),R(122.6,13),R(124,20),[-1664,-112]],3.2);trail(t,[R(125.9,3),R(126.2,13)],4.5,tar,asphalt);lay(t,125.2,128,13,4.2,soil,{h:.14})
  trail(t,[R(134.4,2.8),R(135.4,6),R(136.8,11),R(139,13),R(142,13)],1.3);along(t,facade.aS,5,6.3,mud,{h:.13})
  for(const [q,o,l] of [[121.6,6.5,4],[123.2,7,4.6],[130,9,4],[131.6,8.5,3.5],[120.5,-5.5,4],[128.5,-7,4]])patch(t,R(q,o),l,0x6e5f4a,{h:.13,long:1.4,dir:turn(q)})
 }),
 one(R(145),t=>{
  lay(t,140,143,11,3.6,soil,{h:.14});lay(t,138.6,143.3,-2.6,-8.5,soil,{h:.14});lay(t,143.9,149.6,5.8,2.6,0x5d5750,{h:.14});lay(t,146.6,151,-2.6,-9,soil,{h:.14})
  along(t,facade.aN,3.4,4.9,0x66635d,paving,2);trail(t,[R(149.8,2.8),R(149.9,6.5),[-1676,-4]],1.6,0x66635d,paving);patch(t,R(148.3,-4),1.5,0x8c9094,{h:.16,tag:.51,dir:turn(148)})
 }),
 one(R(155),t=>{
  // Yard entrance by the containers, then the strip where cars stand along block B.
  trail(t,[R(153.7,2),R(153.5,10),[-1690,-4],[-1694,-15]],11,tar,asphalt);along(t,facade.b,2.6,8.6,tar,asphalt,2,62)
  trail(t,[R(160,2),R(159.8,11)],20,tar,asphalt);along(t,facade.b,1,2.4,0x8a877e,paving);along(t,facade.bS,2.9,4.2,0x6f6c66,paving);trail(t,[R(163.2,2.9),R(163.3,8.5)],1.5,0x6f6c66,paving);trail(t,[R(165.2,2.9),R(165.6,9)],1.5,0x6f6c66,paving)
  lay(t,161.3,165.3,-2.5,-8.5,(s,d)=>shade(d>5?mud:tar,.95+.08*wave(s,2)),{h:.145,tag:.5});patch(t,R(166,-5.5),2.6,mud,{h:.13})
 }),
 one(R(178),t=>{
  lay(t,173.8,178,8.5,2.6,soil,{h:.14});lay(t,178,180.2,10.5,2.7,0x66635e,{h:.14,tag:.5})
  patch(t,[-1824.5,115.2],3.4,tar,{h:.215,tag:.51});
  // Side street between the nursery school and block C.
  trail(t,[R(181,2),[-1829,114],[-1845,103.5],[-1864,91],[-1893.7,71.4]],4.6,tar,{h:.2,tag:.51,wide:1.1,step:1.4});for(const q of [[R(180.1,2.85),[-1822.5,115.5],[-1827,111.5],[-1842,101.7]],[R(182,2.85),[-1830,117.5],[-1834,114.5],[-1838,112]]]){const K=track(q);kerb(t,K,0,K.len,0,{worn:.15})}
 }),
 one(R(190),t=>{
  lay(t,184,187.8,10.5,2.6,soil,{h:.14});lay(t,189.5,192.7,8.5,2.6,soil,{h:.14});along(t,facade.c,3.3,4.8,0x6b6862,paving,6);along(t,facade.cF,2.8,4.2,0x6b6862,paving)
  trail(t,[R(187.6,2.9),R(187.8,12)],1.6,0x6f6c66,paving);trail(t,[R(192.5,2.9),R(192.6,12)],1.7,0x6f6c66,paving);lay(t,193.2,197.2,12.5,6.5,grass(0x6c6652,mud,1),{h:.1});lay(t,193.3,196.4,4.6,3,0x827a6a,{h:.13,tag:.5})
  lay(t,197.2,200.6,15,2.6,(s,d)=>shade(0x5f5d5a,.9+.14*wave(s+d)),{h:.15,tag:.51});lay(t,183.6,187.4,-2.5,-5.5,soil,{h:.14});lay(t,191,202,-2.5,s=>-4.6-1.6*wave(s),soil,{h:.14})
  for(const [q,o,l] of [[186.4,3.4,1.4],[190.5,3.6,1.5],[198.6,-3.4,1.9],[200.2,-3.3,1.5],[198.9,3.6,1.6]])patch(t,R(q,o),l,0x83888b,{h:.17,tag:.51,long:1.5,dir:turn(q)})
 }),
 one([-1934,238],t=>{patch(t,[-1932.5,238],6.5,0x605d58,{h:.14,tag:.51,dir:[.8,.55],long:1.5});along(t,facade.d,1.6,3,0x7c7971,paving);patch(t,R(206.5,-7),3.4,litter,{h:.13})}),
 // Planting beds and low fences at the walls.
 one([-1648,-90],t=>{const F=facade.aS,q=(u,d)=>F.at(u,d);hedge(t,[q(5,3.6),q(14,3.4),q(24,3.6),q(30,3.4)],{h:1.1,w:1.4,color:0x5b4d40});fence(t,[q(27,6.8),q(39,6.8)],{h:.85,color:0x9b9890,post:2})
  for(const u of [3,9,19,33,37])shrub(t,q(u,3.5),1.9)}),
 one([-1655,-32],t=>{const F=facade.aN,q=(u,d)=>F.at(u,d);hedge(t,[q(3,2.4),q(13,2.4)],{h:1,w:1,color:0x5b4a3d});hedge(t,[q(24,2.3),q(31,2.3)],{h:.9,w:.9,color:0x54483c})
  for(let i=0;i<9;i++)shrub(t,q(26+i*4.2,5.8+1.2*wave(i*3)),1+.9*wave(i*5));fence(t,[q(38,6.2),q(58,6.2)],{h:.7,color:0x6c6f63,post:2.2})}),
 one([-1755,66],t=>{const F=facade.bS,q=(u,d)=>F.at(u,d);verge(t,[q(2,1.6),q(30,1.6)],{w:1.4,h:.45});verge(t,[q(0,6),q(31,6)],{w:3,h:.4,green:.7});for(const u of [20,26,31])shrub(t,q(u,5.5),1.5)}),
 one([-1865,140],t=>{const F=facade.c,q=(u,d)=>F.at(u,d);for(const [a,b] of [[2,5],[12,24],[38,46]]){hedge(t,[q(a,1.9),q(b,1.9)],{h:.8,w:1,color:0x5e5144});fence(t,[q(a-.5,3),q(b+.5,3)],{h:.8,color:a>20?0x3f6a52:0x77746a,post:1.9})}
  for(const u of [-1,3,8,28,34,44,52,58])shrub(t,q(u,4.9+wave(u)*1.5),1.4+wave(u*2))}),
 one([-1916,190],t=>{const F=facade.cF,q=(u,d)=>F.at(u,d);verge(t,[q(2,1.3),q(40,1.3)],{w:1.3,h:.4,green:.5});for(const u of [6,16,24])shrub(t,q(u,1.6),1.1);fence(t,[q(4,5),q(20,5)],{h:.8,color:0x8c867a,post:2})}),
 one([-1962,168],t=>{const F=facade.d,q=(u,d)=>F.at(u,d);for(const u of [66,69.5])hedge(t,[q(u-1.3,1.7),q(u+1.3,1.7)],{h:1.2,w:1.6,color:0x36402f});verge(t,[q(40,4),q(74,4)],{w:3,h:.5,green:.6});verge(t,line(5.5,211,213,214.8),{w:3.2,h:1.1,green:.15,close:1})}),
 // Weeds along the lane, dry brush on the slope below the nursery school.
 one(R(168),t=>{verge(t,line(3.9,161,166,172,177.5),{w:1.6,h:.5,green:.5,close:1});verge(t,[R(166,13),R(170,12),R(174,12),R(178,13)],{w:6,h:.9,green:.1});for(let i=0;i<14;i++)shrub(t,R(165.5+i*.8,15+4*wave(i*2)),1.5+wave(i*7))}),
 one(R(140),t=>{verge(t,line(3.7,135.6,139,143),{w:1.5,h:.4,green:.6,close:1});verge(t,line(-4,119,126,134),{w:2,h:.3,green:.7})}),
 one(R(200),t=>{verge(t,line(3.9,199.9,203,206),{w:1.8,h:.5,green:.5,close:1});hedge(t,line(5.2,202.2,203.5,204.8),{h:1.5,w:1.8,color:0x6a4a38});for(let i=0;i<24;i++)shrub(t,R(184+i*.95,-8-3.5*wave(i*3)),2+1.4*wave(i*5));for(let i=0;i<12;i++)shrub(t,[-1966+i*4,243+i*1.6+2*wave(i*3)],2.4+wave(i*5))}),
 // Dead reeds and brush round the pond, along the near bank and across the water.
 one([-1620,-20],t=>{const edge=track([[-1592,-155],[-1595,-137],[-1597,-100],[-1600,-69],[-1607,-50],[-1617,-29],[-1629,-10],[-1650,13],[-1735,86],[-1758,116]])
  // The water is edged with concrete slabs (s18), the weeds begin behind them.
  const near=edge.L.map(s=>edge.at(s,-5.2))
  verge(t,near,{w:2.6,h:1,color:0xa28d5a,green:.12});const over=track([[-1758,162],[-1742,160],[-1711,126],[-1682,99],[-1608,63],[-1575,38],[-1552,12],[-1533,-32],[-1526,-40],[-1511,-48],[-1501,-90],[-1492,-130]])
  for(const [d,h,c] of [[4.9,1.5,0xa8965f],[8.5,2.3,0xb3a068],[17,3.4,0x6a5c4a],[24,4.5,0x574d42]])belt(t,over,-d,h,c)
  verge(t,near,{w:5,h:1.3,color:0x94805a,green:.1,step:.5})
  for(let i=0;i<16;i++)shrub(t,[-1603-i*8.2,-43+i*8.6-(i<5?0:1)],1.5+wave(i*3),1.6,0x66503f)})
]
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
 ...ground,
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
 one([-1810,70],(t,o)=>{for(const p of [[-1800,66],[-1797.5,63],[-1793,58]])thuja(t,p,8,1.2,.3,0x35402f)}),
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
 ...[[147,8.5,9],[149.2,8,10],[150.4,8.6,8],[153.3,8.2,11],[152.8,12,7],[161,-6.2,8],[161.5,-6.8,7.5]].map(([s,o,h])=>one(R(s,o),(t,p)=>thuja(t,p,h,h*(s===152.8?.27:s>160?.085:.17),s<154?1:.2,0x3b4634))),
 // Willows on the pond bank, 118-150.
 ...[[124,-15,9],[126.5,-22,10],[129,-17,9],[131,-12,11],[132.5,-19,10],[135,-16,9],[150,-9.5,11]].map(([s,o,h])=>one(R(s,o),(t,p)=>{if(!t.detail||s===150||s===131)willow(t,p,h,h*.42)})),
 // Birches.
 ...[[150.6,-11.5,11],[158.8,6.5,14],[160.4,-5.8,15],[160.9,-7.6,15],[162,-6,14],[173.5,6.2,13],[175.5,-5.8,15],[177.5,6.1,14],[215,-12,13],[216,-14,14]].map(([s,o,h])=>one(R(s,o),(t,p)=>{if(!t.detail||s>158&&s<176)birch(t,p,h)})),
 ...[[-1957,242],[-1952,250],[-1946,256],[-1941,252],[-1962,236],[-1938,262],[-1930,258],[-1950,262]].map((p,i)=>one(p,(t,o)=>{if(!t.detail)birch(t,o,12+i%4)}))
]
// Bare trees [second, metres left of the car, height, crown radius].
const far=q=>q[1]<0?q[1]>-6.9:q[1]<7.9,listed=[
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
],trees=listed.filter(far).map(([s,o,h,r])=>[...R(s,o),h,r])
// The same kind of trees further from the lane, without the finest twigs.
props.push(...[...listed.filter(q=>!far(q)),[127.4,12.5,11,2.3],[129.6,14,11,2.2],[130.8,12.5,11,2.1],[133,12,11,2.2],[134.6,15.5,9,2.2],[121.3,14,8,2.6],[125,15,9,2.4],
 [122.5,-10,10,3],[124,-7.2,12,3.4],[127.6,-13.5,12,3.4],[130.5,-10.5,12,3.2],[141.5,7.6,12,2.6],[143,10.5,11,2.4],[151.8,9.5,9,2.6],[186,8,8,3.2],[188,8.2,9,2.8],[190.3,6.6,9,2.8],[166.5,12,12,2.4],[168.5,14,13,2.4],[170,16,13,2.3],[172.5,15,12,2.3],[175,11,12,2.2],[176.5,13.5,13,2.3],[178.8,13,12,2.3],[184,-7.5,14,3.4],[188,-7.6,13,3.2],[193.5,-7.4,12,3.3]].map(([s,o,h,r])=>one(R(s,o),(t,p)=>{if(!t.detail)tree(t,p,{h,r})})))
export default {id:'s03',route,pave:false,buildings,props,trees}
