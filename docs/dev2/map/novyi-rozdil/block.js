// Parametric apartment block for the surveyed street sections. Nothing here is
// drawn by default: a section has to claim a mapped outline and describe what
// the footage shows. Patterns are read left to right, as seen from outside.
//   w window   W wide window   n narrow window   . blank wall
//   b open balcony   g glazed balcony   x balcony, open or glazed by turns   s stairwell with an entrance   d shop door   v shop window
// front/back/end: one string for every floor, or an array from the ground floor up
// (the last entry repeats). The pattern is stretched over the whole elevation.
const {abs,min,max,round}=Math
const defaults={floors:5,storey:2.8,plinth:.8,wall:0xcfc6b4,base:0x7d776d,trim:0xe9e5da,roof:'flat',
 roofColor:0x716f68,parapet:.35,seams:false,front:'.',back:'.',end:'.',balcony:[0x9aa0a0,0xb9b3a4,0x8a7a66],
 frames:[0xf0eee6,0xf0eee6,0x8a715a],door:0x4a5550,awning:0x8d897f}
const glass=[0x435059,0x52616a,0x39464e,0x64645e]
const pick=(v,k)=>Array.isArray(v)?v[min(k,v.length-1)]:v
export function block(spec,p,ground,quad,tri,fill,detail,toward){
 const s={...defaults,...spec},n=s.floors
 const ys=p.map(([x,z])=>ground(x,z)),y=max(...ys),low=min(...ys)-y-1
 const eave=s.plinth+n*s.storey+(s.roof==='flat'?s.parapet:.2)
 const edges=p.map(([x,z],i)=>{
  const [a,b]=p[(i+1)%p.length],l=Math.hypot(a-x,b-z)
  return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}
 }).filter(e=>e.l>.04)
 if(!edges.length)return 0
 const major=edges.reduce((a,b)=>a.l>b.l?a:b)
 let cx=0,cz=0
 for(const [x,z] of p){cx+=x/p.length;cz+=z/p.length}
 // The front looks at spec.face, or else at the nearest point of the route.
 const [fx,fz]=s.face||toward?.(cx,cz)||[cx-major.dz,cz+major.dx]
 const sign=(fx-cx)*-major.dz+(fz-cz)*major.dx>=0?1:-1
 const extent=(dx,dz)=>{const t=p.map(([x,z])=>x*dx+z*dz);return [min(...t),max(...t)]}
 if(!detail)fill(p,(a,b,c)=>tri([a[0],y+eave-(s.roof==='flat'?s.parapet:0),a[1]],[b[0],y+eave-(s.roof==='flat'?s.parapet:0),b[1]],[c[0],y+eave-(s.roof==='flat'?s.parapet:0),c[1]],s.roofColor,2))
 for(const {x,z,l,dx,dz} of edges){
  const at=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d]
  const light=.85+.1*abs(dx)+.05*dz
  const face=(a,b,h,H,d,c,k=1)=>quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),c,1,k*light)
  const side=(u,h,H,d,D,c)=>quad(at(u,h,d),at(u,H,d),at(u,H,D),at(u,h,D),c,1,.74*light)
  const flat=(a,b,h,d,D,c,k=1)=>quad(at(a,h,d),at(b,h,d),at(b,h,D),at(a,h,D),c,1,k*light)
  const box=(a,b,h,H,d,D,c)=>{face(a,b,h,H,D,c);side(a,h,H,d,D,c);side(b,h,H,d,D,c);flat(a,b,H,d,D,c);flat(a,b,h,d,D,c,.6)}
  if(!detail){
   face(0,l,low,eave,0,s.wall);face(0,l,low,s.plinth,.04,s.base)
   if(s.band!=null)face(0,l,s.plinth,s.plinth+s.storey,.02,s.band)
   box(-.06,l+.06,eave-.14,eave,0,.12,s.trim)
  }
  const dot=dx*major.dx+dz*major.dz,long=abs(dot)>.8
  const name=long?(dot*sign>0?'front':'back'):'end',plan=s[name]
  const [t0,t1]=extent(dx,dz),start=x*dx+z*dz
  for(let k=0;k<n;k++){
   const row=pick(plan,k);if(!row)continue
   const bay=(t1-t0)/row.length,h0=s.plinth+k*s.storey
   if(detail&&s.seams&&l>2)face(0,l,h0-.025,h0+.025,.012,s.wall,.8)
   for(let j=0;j<row.length;j++){
    const m=t1-(j+.5)*bay-start,c=row[j]==='x'?((j*5+k*3+round(abs(major.z)))%5<3?'g':'b'):row[j]
    if(c==='.'||m<.75||m>l-.75)continue
    if(detail&&s.seams)face(m+bay/2-.02,m+bay/2+.02,h0,h0+s.storey,.012,s.wall,.8)
    const r=(j*7+k*13+round(abs(major.x)))%11,frame=pick(s.frames,r%s.frames.length)
    const half=min(bay*.42,c==='W'?1.05:c==='n'?.35:c==='v'?bay*.42:.68)
    const g=glass[r%4]
    if(c==='s'&&k===0||c==='d'){
     if(!detail){face(m-.7,m+.7,.1,2.3,.05,s.door);continue}
     face(m-.75,m+.75,.1,2.4,.06,s.trim);face(m-.62,m+.62,.15,2.25,.08,s.door)
     if(c==='d')face(m-.5,m+.5,.9,2.1,.09,g)
     box(m-1.1,m+1.1,2.5,2.66,0,1.3,s.awning);box(m-1,m+1,low,.12,0,1.3,0x9a958a)
     continue
    }
    const a=m-half,b=m+half,h=h0+(c==='s'?-.5:c==='v'?.25:.8),H=h0+(c==='v'?2.45:c==='s'?1:2.25)
    if(!detail){face(a,b,h,H,.05,0x4b5254);if('bg'.includes(c)&&k)box(a-.4,b+.4,h0-.1,h0+(c==='g'?2.4:.95),0,1,pick(s.balcony,r%s.balcony.length));continue}
    face(a,b,h,H,.055,frame)
    const parts=c==='W'||c==='v'?3:c==='n'?1:2,w=(b-a)/parts
    for(let i=0;i<parts;i++)face(a+i*w+.05,a+(i+1)*w-.05,h+.06,H-.06,.07,g)
    box(a-.06,b+.06,h-.07,h-.01,0,.14,s.trim)
    if(!'bg'.includes(c)||!k)continue
    const A=a-.42,B=b+.42,col=pick(s.balcony,r%s.balcony.length),T=h0+.98
    box(A,B,h0-.12,h0+.02,0,1.05,0x97928a);box(A+.02,B-.02,h0+.02,T,0,1.02,col)
    if(c==='g'){
     box(A,B,T,h0+2.45,0,1,0xdedbd2)
     for(let i=0;i<4;i++){const q=(B-A)/4;face(A+i*q+.05,A+(i+1)*q-.05,T+.06,h0+2.36,1.015,glass[(r+i)%4])}
     for(const u of [A-.006,B+.006])side(u,T+.06,h0+2.36,.08,.94,g)
    }
   }
  }
 }
 return eave
}
