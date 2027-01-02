// Школа мистецтв ім. Олега Рудницького, вул. Барвінського, 3.
// Street survey, 08:58–09:05, looking west. Unseen elevations, planting positions
// and dimensions are estimates. Keep the actual map outline, including wings.
import {area} from './data.js?v=sv21'
const {abs,round,max,min,hypot,sin,cos,PI}=Math
const X=-2877,Z=530.8
export function musicFootprint(rows){
 let winner=null,best=Infinity
 for(const row of rows){
  if(row[0]!=='b'||row[3]>0)continue
  const p=row[4]
  if(!p.some(([x,z])=>abs(x-X)<75&&abs(z-Z)<75))continue
  const S=abs(area(p))
  if(S<360||S>1750)continue
  let inside=false,dist=Infinity
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],dx=u-x,dz=v-z
   if((z>Z)!==(v>Z)&&x+dx*(Z-z)/dz>X)inside=!inside
   const t=max(0,min(1,((X-x)*dx+(Z-z)*dz)/(dx*dx+dz*dz||1)))
   dist=min(dist,hypot(X-x-dx*t,Z-z-dz*t))
  }
  // Published floor space 2560 m² on three levels, allowing for walls.
  const score=(inside?0:dist+4)+abs(S-920)/160
  if((inside||dist<13)&&score<best){winner=row;best=score}
 }
 return winner
}
const white=0xf9f9f6,stucco=0xe7ebee,blush=0xe7c7c4,coal=0x33383b
const stone=0x908e8b,slate=0x565958,wood=0x653d31
const sky=[0x647886,0x586976,0x809098,0x4e5f6b,0x697781]

export function music(poly,ground,quad,tri,fill,roadAt){
 const p=area(poly)>0?poly.slice().reverse():poly
 const heights=p.map(([x,z])=>ground(x,z)),Y=max(...heights)
 const low=min(...heights)-Y-1.15,top=10.95
 let front,score=-Infinity
 const edges=p.map(([x,z],i)=>{
  const [u,v]=p[(i+1)%p.length],L=hypot(u-x,v-z)
  const dx=(u-x)/(L||1),dz=(v-z)/(L||1)
  const at=(s,h,d=0)=>[x+dx*s-dz*d,Y+h,z+dz*s+dx*d]
  const e={L,dx,dz,at}
  const rating=-dz*25+min(32,L)*.21+(x+u-2*X)*.35-abs((z+v)/2-Z)*.24
  if(L>5.25&&rating>score){score=rating;front=e}
  return e
 })
 if(!front)return
 // Seamed low roof. A hip is used on rectangular blocks only, so a concave
 // courtyard or annex cannot be bridged by the roof plane.
 const main=edges.reduce((a,b)=>a.L>b.L?a:b)
 const {at,dx,dz,L}=main,[x0,,z0]=at(0,0)
 const width=max(...p.map(([x,z])=>(x-x0)*dz-(z-z0)*dx))
 if(width>2&&width<L&&abs(L*width-abs(area(p)))<.012*L*width&&p.length===4){
  const a=at(-.23,top,.23),b=at(L+.23,top,.23),c=at(L+.23,top,-width-.23),d=at(-.23,top,-width-.23)
  const h=top+min(2.1,width*.094),r=at(width/2,h,-width/2),s=at(L-width/2,h,-width/2)
  quad(a,b,s,r,slate,2);quad(c,d,r,s,0x454949,2)
  tri(a,r,d,0x494e4f,2);tri(c,s,b,0x656664,2)
  for(let j=1;j<(L-width)/.92;j++){
   const i=width/2+j*.92
   for(const depth of [.23,-width-.23])
    quad(at(i,top+.018,depth),at(i+.031,top+.018,depth),at(i+.031,h+.018,-width/2),at(i,h+.018,-width/2),coal,2)
  }
 }else{
  const roof=([x,z])=>[x,Y+top,z]
  fill(p,(a,b,c)=>tri(roof(a),roof(b),roof(c),slate,2))
 }
 for(const e of edges){
  const {at,L,dx,dz}=e
  if(L<.04)continue
  const light=.88+.09*abs(dz)+.025*dx
  const face=(a,b,h,k,d,col,f=light)=>quad(at(a,h,d),at(b,h,d),at(b,k,d),at(a,k,d),col,1,f)
  function box(a,b,h,k,d,t,col){
   face(a,b,h,k,t,col)
   if(d>0)face(a,b,h,k,d,col)
   for(const s of [a,b])quad(at(s,h,d),at(s,h,t),at(s,k,t),at(s,k,d),col,1,light*.81)
   for(const y of [h,k])quad(at(a,y,d),at(a,y,t),at(b,y,t),at(b,y,d),col,1,y===h?.7:1)
  }
  face(0,L,low,top,0,stucco)
  face(0,L,low,.74,.03,stone)
  box(0,L,.71,.81,0,.105,white)
  face(0,L,7.07,7.24,.025,0xaaa8a6)
  box(0,L,7.18,7.35,0,.17,white)
  box(0,L,7.35,7.47,0,.255,white)
  box(0,L,10.43,10.67,0,.195,white)
  box(0,L,10.67,top,0,.315,coal)
  if(L<2.3)continue
  const entry=e===front,C=L/2,central=min(3.65,L/2-.23)
  const spacing=3.22
  function windows(start,end,n){
   if(n<1)return
   const pitch=(end-start)/n,w=min(1.61,pitch-.55)
   if(w<.85)return
   for(let j=0;j<n;j++){
    const c=start+pitch*(j+.5),a=c-w*.5,b=c+w*.5
    for(let f=0;f<3;f++){
     const h=1.46+spacing*f,k=h+1.89
     const tone=sky[(j*7+f*3+n)%sky.length]
     face(a-.13,b+.13,h-.1,k+.13,.034,0x9b9e9f)
     face(a-.085,b+.085,h-.075,k+.058,.061,white)
     face(a,b,h,k,.084,tone)
     face(a,b,k-.33,k,.107,tone,.72)
     if((j+f*7)%4===1)face(a,a+.26,h,k,.12,0xc3c6c4)
     face(c-.043,c+.043,h,k,.141,white)
     face(a-.16,b+.16,h-.14,h-.069,.153,0xb4b7b7)
     quad(at(a-.16,h-.067,.06),at(b+.16,h-.067,.06),at(b+.16,h-.067,.21),at(a-.16,h-.067,.21),white)
    }
    if(j%2===0)face(c-.34,c+.34,.19,.49,.064,0x484b4c)
   }
  }
  if(entry){
   const start=C-central,end=C+central
   const count=round((start-.2)/3.02)
   windows(.2,start,count);windows(end,L-.2,count)
   for(const dir of [-1,1]){
    for(const offset of [.19,.61]){
     const c=C+dir*(central-offset)
     for(const [h,k] of [[.78,7.17],[7.46,10.43]]){
      box(c-.158,c+.158,h,k,0,.126,blush)
      box(c-.197,c+.197,k-.17,k,0,.165,white)
     }
    }
    const c=C+dir*min(1.05,(central-1.48)*.8)
    for(const h of [4.98,7.9]){
     face(c-.748,c+.748,h-.068,h+1.88,.041,white)
     face(c-.66,c+.66,h,h+1.79,.07,0x506473)
     face(c-.037,c+.037,h,h+1.79,.1,white)
     box(c-.81,c+.81,h-.14,h-.06,0,.175,white)
    }
   }
   const [cx,,cz]=at(C,0)
   const along=p.map(([x,z])=>(x-cx)*e.dx+(z-cz)*e.dz)
   porch(e,Y,ground,face,box,tri,quad,[-min(...along),max(...along)],roadAt)
  }else windows(.19,L-.19,max(1,round((L-.38)/3.04)))
  if(L>5)for(const s of L>14?[.34,L-.34]:[.31]){
   box(s-.059,s+.059,.26,10.75,.216,.327,coal)
   for(const h of [.41,3.76,7.59,10.36])box(s-.084,s+.084,h,h+.075,0,.348,slate)
  }
 }
}
function porch({L,at},Y,ground,face,box,tri,quad,span,roadAt){
 const C=L/2,w=min(2.64,C-.34),depth=2.57
 const level=(s,d)=>{const [x,,z]=at(s,0,d);return ground(x,z)-Y}
 const steps=max(4,round((.73-level(C,4))/.165)),rise=(.73-level(C,4))/steps
 box(C-w,C+w,.73-rise*steps-.5,.73,0,depth,stone)
 for(let i=1;i<steps;i++){
  const d=depth+i*.31,y=.73-rise*i
  box(C-w+.12,C+w-.12,y-rise-.31,y,d-.31,d,i%2?0xadaaa5:0xb8b5b1)
 }
 const edge=depth+(steps-1)*.31
 // Separate paving courses conform to the terrain along the entrance walk.
 const tile=(s,d)=>at(s,level(s,d)+.065,d)
 for(let j=0;j<8;j++){
  const d=edge+j*.41
  for(let k=-4;k<4;k++){
   const a=C+k*.52,b=a+.52
   quad(tile(a,d),tile(b,d),tile(b,d+.41),tile(a,d+.41),abs(k+.5)>3?0x986c61:(j+k)%2?0xaaa39e:0xb7aea6)
  }
 }
 face(C-1.57,C+1.57,.73,3.47,.062,0x43352e)
 for(let j=-2;j<2;j++){
  const a=C+j*.74,b=a+.74
  face(a+.018,b-.018,.74,3.38,.102,wood)
  face(a+.078,b-.078,2.97,3.32,.132,0x536373)
  face(a+.078,b-.078,1.28,2.87,.132,0x334651)
  face(a+.1,b-.1,.85,1.18,.135,0x855644)
 }
 for(const sign of [-1,1]){
  const h=C+.09*sign
  box(h-.022,h+.022,1.58,1.96,.145,.21,0xdac7a0)
  const s=C+(w-.32)*sign
  box(s-.235,s+.235,.73,1.06,depth-.51,depth-.04,0xd9d6cc)
  box(s-.139,s+.139,1.06,3.51,depth-.414,depth-.136,white)
  box(s-.2,s+.2,3.4,3.57,depth-.475,depth-.075,white)
 }
 box(C-w,C+w,3.56,3.78,0,depth+.14,white)
 const peak=4.56,point=at(C,peak,depth+.15)
 tri(at(C-w,3.78,depth+.15),at(C+w,3.78,depth+.15),point,white)
 for(const sign of [-1,1]){
  const s=C+(w+.13)*sign
  quad(at(s,3.75),at(C,peak+.07),at(C,peak+.07,depth+.24),at(s,3.75,depth+.24),coal,2)
  quad(at(s,3.75,depth+.24),at(C,peak+.07,depth+.24),at(C,peak-.05,depth+.24),at(s,3.63,depth+.24),coal)
 }
 // Stagger the evergreens and leave the entrance open to the street.
 function tree(s,d,height,r,fir){
  const [x,,z]=at(s,0,d)
  if(roadAt?.(x,z,r))return
  const y=level(s,d)
  const ring=(i,h,r)=>at(s+cos(i*PI/4)*r,y+h,d+sin(i*PI/4)*r)
  for(let i=0;i<8;i++){
   const color=[0x36513c,0x3a5a41,0x436649,0x4c6949][i%4]
   if(fir){
    for(let j=0;j<4;j++){
     const h=height*(.04+j*.177),radius=r*(1-j*.17)
     tri(ring(i,h,radius),ring(i+1,h,radius),at(s,y+h+height*.43,d),color,1,.84+.06*j)
    }
   }else{
    quad(ring(i,-.09,r*.61),ring(i+1,-.09,r*.61),ring(i+1,height*.45,r),ring(i,height*.45,r),color)
    tri(ring(i,height*.45,r),ring(i+1,height*.45,r),at(s,y+height,d),color)
   }
  }
 }
 for(const dir of [-1,1]){
  const end=min(26,span[dir<0?0:1])
  for(let i=0,s=3.58;s<end-.98;i++,s+=2.27){
   const fir=i%4===2
   tree(C+s*dir,fir?2.32:3.23,fir?5.7:3.7+sin(i+dir)*.65,fir?1.66:.59,fir)
  }
  for(let i=0;i<end-3.35;i++){
   const a=C+(2.79+i)*dir,b=a+dir,d=4.64
   const h=min(level(a,d),level(b,d)),k=h+.85+.054*sin(i*2.2)
   box(min(a,b),max(a,b),h-.22,k,d-.74,d,i%3?0x50603c:0x59673c)
  }
 }
}
