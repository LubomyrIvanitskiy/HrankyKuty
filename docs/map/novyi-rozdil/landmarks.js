import {stadium80} from './stadium80.js'
import {archive,later} from './period.js'
// OSM building anchors, survey metres. The eastern edge of the wall and school 5
// cross the cut of the district, so their complete footprints are kept here.
import {school} from './schools.js?v=sv25'
import {church} from './churches.js'
import {center} from './center.js?v=nr80'
const footprints={
 school5:[[-925.7, -136.1], [-947.8, -191.4], [-951.9, -195.9], [-950.5, -196.4], [-942.7, -196.9], [-944.9, -202.9], [-940.6, -206.6], [-924.4, -212.8], [-923.2, -212.8], [-921.3, -214.5], [-915.7, -216.7], [-912.8, -216.8], [-909.5, -218.1], [-906.8, -215.1], [-904.7, -215.2], [-903.5, -213.9], [-901.1, -215.9], [-901, -214.6], [-895.4, -214.9], [-872.9, -158.6], [-877.3, -154.7], [-879.6, -153.9], [-879.4, -150.6], [-881.7, -150.5], [-886.4, -146.4], [-914, -135.9], [-915.7, -139.9]],
 wall:[[-1324,-300],[-1280,-289],[-1242,-270],[-1220,-259],[-1199,-242],[-1192,-250],[-1213,-267],[-1236,-280],[-1278,-299],[-1323,-310],[-1353,-314],[-1353,-316],[-1359,-317],[-1360,-301],[-1355,-300],[-1354,-304]]
}
export const sites={
 palace:[-2123,125,-.54],shevchenko:[-1400.3,-221.3,-1.39],freedom:[-1806,-78,0],
 halychyna:[-2808.5,209,.08,32,49],oval:[-1980,-221,1.18,17,37],
 north:[-2553,607,.45,14,29],east:[-880,-98,1.19,20,40],
 school5:[-912,-185],wall:[-1280,-290]
}
const match=[
 ['palace',-2114,119,2163],// Section s01 draws the wall as it stands today.
 ...(archive?[['wall',-1324,-300,1191],['wall',-1324,-300,1900]]:[]),['mall',-1598,-255,1274],
 ['church1',-1483,341,1942],...(archive?[['church2',-2321,-254,517]]:[]),// Section s10 draws it today.
 ['school1',-2607,362,1005],['school2',-2229,286,2433],['school3',-1937,-325,2268],['school4',-1346,-489,2516],
 ['hospital',-1686,-524,1146],['clinic',-1599,-410,394],['clinic',-1623,-465,526]
]
import {gym} from './gym.js?v=sv25'
import {musicFootprint,music} from './music.js'
import {betweenId} from './between.js?v=sv25'
import {claim} from './sections.js?v=sv25'
export function identify(rows,cell){
 const school=!archive&&musicFootprint(rows)
 if(school)school[5]='music'
 for(const row of rows){
  const p=row[4]
  if(row[0]==='pitch'){
   const [x,z]=p[0]
   if([[-2818,156],[-2765,160],[-2003,-189],[-2581,621]].some(([u,v])=>Math.hypot(x-u,z-v)<4))row[0]='skip'
  }
  if(row[0]!=='b')continue
  const area=Math.abs(p.reduce((s,[a,b],i)=>s+a*p[(i+1)%p.length][1]-b*p[(i+1)%p.length][0],0))*.5
  for(const [id,x,z,S] of match){
   if(Math.abs(area-S)<.32*S&&p.some(([a,b])=>Math.hypot(x-a,z-b)<4)){
    row[5]=id
    if(id==='wall')row[4]=footprints.wall
    break
   }
  }
 }
 if(!archive)claim(rows,cell.box)
 if(!archive)for(const row of rows){
  const id=betweenId(row)
  if(id)row[5]=id
 }
 if(cell.key==='9290-5593'){
  // The school and its stadium are drawn by sections s15 and s17.
  // The memorial to the fighters for freedom is drawn by section s28.
  for(const id of ['shevchenko','halychyna','oval','north']){
   const [x,z]=sites[id]
   rows.push([id==='school5'?'b':'site','',0,0,footprints[id]||[[x,z]],id])
  }
 }
 return archive?rows.filter(row=>!later.has(row[5])):rows
}
export function drawSite(id,p,ground,quad,tri,fill,roadAt){
 if(id==='school1'&&!archive)gym(p,ground,quad,tri,fill)
 else if(id==='music')music(p,ground,quad,tri,fill,roadAt)
 else if(id.startsWith('church'))church(id,p,ground,quad,tri)
 else if(['mall','wall','freedom'].includes(id))center(id,p,ground,quad,tri,fill)
 else if(id.startsWith('school')||id==='hospital'||id==='clinic')school(id,p,ground,quad,tri,fill)
 else if(id==='palace'||id==='shevchenko')landmark(id,ground,quad,tri)
 else field(id,ground,quad,tri)
}
// Local right, forward (towards viewer), height. All dimensions in metres.
export function landmark(id,ground,quad,tri){
 const {sin,cos,PI,hypot}=Math
 const [x,z,a]=sites[id],s=sin(a),c=cos(a),y=ground(x,z)
 const pt=(u,v,h)=>[x+u*c+v*s,y+h,z+u*s-v*c]
 const land=(u,v,h)=>{const p=pt(u,v,h);p[1]+=ground(p[0],p[2])-y;return p}
 function block(u,v,w,d,lo,hi,col){
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+i*w/2,v+j*d/2])
  const t=p.map(q=>pt(...q,hi)),b=p.map(q=>pt(...q,lo))
  quad(...t,col)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(b[i],b[j],t[j],t[i],col,1,[.8,.72,1,.86][i])}
 }
 function loft(rings,col,n=14){
  let prev
  for(const [h,w,d=w,u=0,v=0] of rings){
   const top=Array.from({length:n},(_,i)=>pt(u+w*sin(i*2*PI/n),v+d*cos(i*2*PI/n),h))
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n
    quad(prev[i],prev[j],top[j],top[i],col,1,.82+.18*cos(i*2*PI/n-.65))
   }
   prev=top
  }
  for(let i=2;i<n;i++)tri(prev[0],prev[i-1],prev[i],col)
 }
 function paving(w,start,end,col,h=.18){
  for(let i=-w;i<w;i+=2)for(let j=start;j<end;j+=2){
   const r=Math.min(w,i+2),b=Math.min(end,j+2)
   quad(land(i,j,h),land(r,j,h),land(r,b,h),land(i,b,h),col)
  }
 }
 if(id==='palace'){
  const cream=0xddc5a5,trim=0xf4e4c9,glass=0x506677,red=0x853f2e
  paving(31,6,61,0xb9ad9f,.24)
  block(0,-37,30,46,-2,12,0xb7a389)
  block(0,-37,30.6,46.5,12,12.4,0x746760)
  block(0,-8,37,17,-1.8,13,cream)
  block(0,-8,37.5,17.4,12.85,13.25,0x97826c)
  block(0,-6,23.5,14,-1,16.6,cream)
  block(0,-6,24,14.4,16.6,16.88,0x806756)
  for(let i=0;i<7;i++)block(0,7-i*.42,30,.48,-.8,.24+i*.14,0xb5a89d)
  block(0,2.5,29,3.6,-1,1.09,0xb8ad9d)
  block(0,1.1,23,.22,1.09,12.6,0xb06a3b)
  for(let i=-2;i<=2;i++){
   let u=i*4.55
   for(const [lo,hi] of [[1.1,4.1],[5.6,8.3],[13.17,16.25]]){
    block(u,1.25,4.32,.2,lo,hi,trim)
    block(u,1.39,4.03,.1,lo+.14,hi-.14,glass)
    for(let j=-1;j<=1;j++)block(u+j*1.02,1.47,.075,.06,lo,hi,trim)
    block(u,1.5,4.1,.08,hi-.83,hi-.75,trim)
   }
   for(let j=-3;j<=3;j++){
    const w=1.75-.29*Math.abs(j)
    block(u,1.27+j*.01,w,.09,10.3+j*.31,10.62+j*.31,0xd69a54)
    block(u,1.36,.21,.09,9.45,11.37,red)
   }
   for(let j=-2;j<=2;j++)block(u+j*.69,1.24,.39,.13,4.47,5.11,j%2?0xf0d899:0x804d32)
  }
  for(let i=0;i<6;i++)block((i-2.5)*4.55,3,.42,2.9,1.05,12.55,red)
  block(0,2.94,24.4,5.4,12.43,12.91,0x66372c)
  // Indicative street furniture. Heights follow the plaza slope.
  if(archive)for(const sign of [-1,1])for(const v of [14,31,48]){
   const u=sign*19,h=land(u,v,0)[1]-y
   const box=(x,z,w,d,b,t,col)=>block(u+x,v+z,w,d,h+b,h+t,col)
   box(0,0,.33,.33,.1,1,0x928f81)
   box(0,0,.15,.15,1,6.6,0x52595a)
   for(const a of [-1,1]){
    for(let k=0;k<5;k++)box(a*(.16+k*.28),0,.33,.11,6.5+k*.12,6.66+k*.12,0x52595a)
    box(a*1.48,0,.76,.35,6.82,7.1,0x60666a)
    box(a*1.48,0,.63,.29,6.7,6.85,0xffedbf)
    for(const d of [-.94,.94])box(-sign*1.25,a*2+d,.53,.14,.1,.66,0x928f81)
    for(let k=0;k<3;k++){
     box(-sign*(1+k*.2),a*2,.17,2.4,.66,.73,0x925438)
     box(-sign*.97,a*2,.1,2.4,.8+k*.16,.93+k*.16,0x925438)
    }
   }
  }
  for(let side of [-1,1]){
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    block(18.54*side,-2-j*3.9,.18,1.94,2+i*3.79,4.3+i*3.79,trim)
    block(18.66*side,-2-j*3.9,.09,1.68,2.12+i*3.79,4.18+i*3.79,glass)
   }
   if(!archive)for(let i=0;i<5;i++){
    const u=side*(5+i*5),v=56
    const offset=land(u,v,0)[1]-y
    loft([[offset+.08,.72,.72,u,v],[offset+1,1,1,u,v],[offset+1.14,.92,.92,u,v]],0xb3ae9e,8)
    loft([[offset+1.13,.86,.86,u,v],[offset+1.58,.53,.53,u,v],[offset+1.7,.1,.1,u,v]],0x557444,8)
   }
  }
 }
 if(id==='shevchenko'){
  const stone=0x969695,granite=0x676461,bronze=0x403e38
  paving(10,-5,14,0xb8afa3)
  for(let i=0;i<7;i++)block(0,-.55,15-i*.3,10-i*.7,-.9,.28+i*.14,granite)
  block(0,0,3.35,2.94,1.12,1.44,stone)
  block(0,0,2.85,2.46,1.44,2.88,0xb1aeaa)
  block(0,0,2.96,2.6,2.88,3.03,granite)
  block(0,1.235,1.62,.05,1.9,2.42,0x57544a)
  for(const j of [-1,1])loft([[3,.25,.47,.35*j,.13],[3.25,.22,.39,.35*j,.11],[4.25,.29,.28,.29*j,0]],bronze)
  loft([[3.27,.89,.54,0,-.19],[3.59,.93,.61,0,-.19],[4.5,.76,.48,0,-.13],[5.6,.65,.44,0,-.06],[6.22,.81,.54,0,.02],[6.66,.86,.48,0,.07],[6.86,.38,.36,0,.15],[7.1,.23,.26,0,.15]],bronze,22)
  for(const j of [-1,1]){
   loft([[5.45,.22,.21,.4*j,.45],[5.76,.26,.29,.81*j,.34],[6.1,.25,.29,.82*j,.1],[6.57,.23,.36,.71*j,.04],[6.71,.1,.16,.61*j,.1]],0x48443b)
   loft([[5.65,.12,.12,.4*j,.57],[5.95,.21,.19,.27*j,.61],[6.2,.17,.14,.14*j,.61]],0x595348)
   for(let i=0;i<3;i++){
    const u=(.15+.19*i)*j
    tri(pt(u-.12,.35,3.44),pt(u+.09,.35,3.44),pt(.54*u,.48,5.53),0x554f43)
   }
  }
  loft([[6.83,.19,.24,0,.28],[7.04,.36,.39,0,.28],[7.39,.41,.44,0,.26],[7.61,.32,.34,0,.22],[7.73,.13,.15,0,.21]],0x554f44,18)
  loft([[7.11,.05,.08,0,.67],[7.2,.081,.1,0,.67],[7.35,.046,.05,0,.64]],0x645b4a)
  for(let j of [-1,1]){
   tri(pt(0,.745,7.14),pt(.22*j,.67,7.03),pt(.075*j,.75,7.02),0x282822)
   block(.14*j,.664,.17,.043,7.3,7.345,0x272824)
   for(let i=0;i<3;i++){
    const u=j*8.6,v=5*i
    block(u,v,.65,2.8,.57,.69,0x754b34)
    block(u+.28*j,v,.12,2.8,.69,1.18,0x85553b)
    for(let t of [-1,1])block(u,v+t,.48,.15,.11,.6,0x353832)
   }
  }
 }
}
export function field(id,ground,quad,tri){
 const [x,z,a,w,d]=sites[id],{sin,cos,PI}=Math,c=cos(a),s=sin(a)
 const pt=(u,v,h=0)=>{const i=x+u*c-v*s,j=z+u*s+v*c;return [i,ground(i,j)+.19+h,j]}
 function strip(l,b,r,t,col=0xf4f2d9,h=.037){
  for(let i=l;i<r;i+=3)for(let j=b;j<t;j+=3){
   const m=Math.min(i+3,r),n=Math.min(j+3,t)
   quad(pt(i,j,h),pt(i,n,h),pt(m,n,h),pt(m,j,h),col)
  }
 }
 const rect=(l,b,r,t)=>{for(let i of [l,r])strip(i-.094,b,i+.094,t);for(let j of [b,t])strip(l,j-.094,r,j+.094)}
 const stadium=id==='halychyna',white=0xf1ede1
 if(archive&&stadium)stadium80(pt,quad)
 function circle(r,width,col,half=0,h=.052){
  for(let i=0;i<80;i++){
   const t=PI*i/40,u=PI*(i+1)/40
   const arc=(a,r,sgn)=>pt(r*sin(a),r*cos(a)+sgn*half,h),sgn=i<20||i>=60?1:-1
   quad(arc(t,r,sgn),arc(t,r+width,sgn),arc(u,r+width,sgn),arc(u,r,sgn),col)
  }
  if(half)for(let j of [-1,1])strip(j*(r+width*.5)-width*.5,-half,j*(r+width*.5)+width*.5,half,col,h)
 }
 if(stadium||id==='oval'||id==='north'){
  const half=stadium?42:d-w,r=w+(stadium?4:-.5)
  circle(r,stadium?5:2,0x996852,half,.015)
  for(let i=0;i<=(stadium?4:2);i++)circle(r+i*(stadium?1.22:.95),.17,0xe9cfaf,half,.04)
 }
 if(stadium){
  for(let j=-77;j<77;j+=2){
   const span=Math.sqrt(36*36-Math.max(0,Math.abs(j+1)-42)**2)
   strip(-span,j,span,j+2,0x728f52,-.04)
  }
 }
 for(let j=0;j<12;j++)strip(-w,d*(j/6-1),w,d*((j+1)/6-1),j%2?0x57834a:0x507d43,0)
 rect(-w,-d,w,d);strip(-w,-.09,w,.09);circle(Math.min(w*.28,9.15),.17,white)
 for(let j of [-1,1]){
  const m=Math.min(w*.62,20),q=Math.min(16,d*.34)
  rect(-m,Math.min(j*d,j*(d-q)),m,Math.max(j*d,j*(d-q)))
  rect(-m*.48,Math.min(j*d,j*(d-q*.35)),m*.48,Math.max(j*d,j*(d-q*.35)))
  const g=w<21?2.4:3.66
  for(let u of [-g,g]){
   quad(pt(u-.08,j*d),pt(u+.08,j*d),pt(u+.08,j*d,2.44),pt(u-.08,j*d,2.44),white)
   quad(pt(u,j*d),pt(u,j*d,2.44),pt(u,j*d+j*1.4,2.44),pt(u,j*d+j*1.4),0x9fac95)
  }
  quad(pt(-g,j*d,2.34),pt(g,j*d,2.34),pt(g,j*d,2.49),pt(-g,j*d,2.49),white)
  for(let u=-g;u<g;u+=.32)quad(pt(u,j*(d+1.4)),pt(u+.035,j*(d+1.4)),pt(u+.035,j*(d+1.4),2.44),pt(u,j*(d+1.4),2.44),white)
 }
 if(stadium){
  for(let row=0;row<6;row++)for(let b=-36;b<36;b+=12){
   const l=-w-11-row*.78,h=.38+row*.35
   quad(pt(l,b,h),pt(l-.79,b,h),pt(l-.79,b+11,h),pt(l,b+11,h),0xb0aba0)
   quad(pt(l,b),pt(l,b,h),pt(l,b+11,h),pt(l,b+11),0x787974)
   strip(l-.58,b,l-.22,b+11,0x647361,h+.05)
  }
 }
}

