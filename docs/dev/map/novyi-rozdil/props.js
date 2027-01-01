// Street furniture and planting shared by the surveyed sections.
// Every helper takes t={ground,quad,tri,detail} first and world metres after it.
// Base pieces are drawn in the far pass (detail=false), small ones in the near pass.
const {sin,cos,hypot,max,ceil,PI}=Math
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
    const m=max(2,Math.round(L/n/.16));for(let q=1;q<m;q++){const g=P((j+q/m)/n),w=.012*n/L;t.quad(y(P((j+q/m)/n-w),base+.05),y(P((j+q/m)/n+w),base+.05),y(P((j+q/m)/n+w),h),y(P((j+q/m)/n-w),h),color,1,.9)}
   }else if(type==='solid'){
    const m=Math.round(L/n/.35);for(let q=1;q<m;q++)box(t,P((j+q/m)/n),dir,.03,.05,base,h,shade(color,.86))
   }else if(type==='mesh')for(let k=base+.4;k<h;k+=.3)strip(k,k+.015,color)
  }
 }
}
const wob=(x,z,i)=>.5+.5*sin(x*12.9+z*78.2+i*37.7)
// Norway spruce, seen in rows along most of the route.
export function spruce(t,o,h=14,r=h*.2,color=0x2f4634){
 if(t.detail)return
 tube(t,up(t,o,-.2),up(t,o,h*.3),.16,0x4c3f33,6)
 const [x,z]=o,y=t.ground(x,z),L=7
 for(let k=0;k<L;k++){
  const a=.1+.85*k/L,R=r*(1-.88*k/L)*(.9+.2*wob(x,z,k)),T=Math.min(1,a+.3)
  for(let i=0;i<9;i++){
   const q=j=>{const R2=R*(j%2?1:.72),A=j*2*PI/9+k;return [x+R2*cos(A),y+h*(a-(j%2?.035:0)),z+R2*sin(A)]}
   t.tri(q(i),q(i+1),[x,y+h*T,z],color,1,.72+.3*wob(x,z,i+k*9))
  }
 }
}
// Columnar thuja and other dense evergreens.
export function thuja(t,o,h=5,r=.8,color=0x35503a){
 if(t.detail)return
 const [x,z]=o,y=t.ground(x,z),rows=[[-.02,.5],[.12,.95],[.45,1],[.8,.55],[1,0]]
 for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++){
  const p=([k,w],q)=>{const R=r*w*(.85+.3*wob(x,z,q%8+j));return [x+R*cos(q*PI/4),y+h*k,z+R*sin(q*PI/4)]}
  t.quad(p(rows[j-1],i),p(rows[j-1],i+1),p(rows[j],i+1),p(rows[j],i),color,1,.75+.3*wob(x,z,i*3+j))
 }
}
// Leafless hedge or shrub row along a polyline.
export function hedge(t,pts,{h=1,w=.8,color=0x5d5040}={}){
 if(t.detail)return
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,ceil(L/1.5))
  for(let j=0;j<n;j++){const q=(j+.5)/n;box(t,[a+(c-a)*q,b+(d-b)*q],[c-a,d-b],L/n+.05,w,-.1,h*(.88+.2*wob(a,b,j)),shade(color,.85+.25*wob(c,d,j)))}
 }
}
// Waste container shelter: n green bins under a flat roof.
export function bins(t,o,dir,{n=3,color=0x2f5b43,roof=0x3f5347}={}){
 const l=hypot(...dir)||1,d=[dir[0]/l,dir[1]/l],L=n*1.35+.4
 if(!t.detail){
  for(let i=0;i<n;i++)box(t,[o[0]+d[0]*(i-(n-1)/2)*1.35,o[1]+d[1]*(i-(n-1)/2)*1.35],d,1.2,.95,.12,1.25,color,shade(color,.8))
  for(const a of [-L/2,L/2])for(const b of [-.8,.8])box(t,[o[0]+d[0]*a-d[1]*b,o[1]+d[1]*a+d[0]*b],d,.07,.07,0,2.3,0x59615c)
  box(t,o,d,L+.3,2.1,2.3,2.4,roof)
 }
}
// Small pavilion or kiosk. front=[dx,dz] points to its glazed side.
export function kiosk(t,o,front,{w=4,d=3,h=2.8,wall=0xd8d6cf,roof=0x54595b,sign,glass=0x4a5860,door=true}={}){
 const l=hypot(...front)||1,f=[front[0]/l,front[1]/l],r=[f[1],-f[0]],mid=k=>[o[0]+f[0]*k,o[1]+f[1]*k]
 if(!t.detail){box(t,o,r,w,d,-.3,h,wall);box(t,o,r,w+.5,d+.5,h,h+.18,roof);if(sign!=null)box(t,mid(d/2+.06),r,w*.9,.1,h-.55,h-.08,sign);return}
 box(t,mid(d/2+.02),r,w*.86,.05,.9,h-.65,0xe8e6df);box(t,mid(d/2+.05),r,w*.8,.05,.97,h-.72,glass)
 if(door){const c=mid(d/2+.07);box(t,[c[0]+r[0]*w*.3,c[1]+r[1]*w*.3],r,.9,.05,.05,2.1,0x5b6163)}
}
// Road sign on a post. face = direction it is seen from. shape: 'square','triangle','diamond'.
export function sign(t,o,face,{shape='square',color=0x2a5fa8,h=2.4,size=.65}={}){
 if(t.detail)return
 const l=hypot(...face)||1,f=[face[0]/l,face[1]/l],r=[f[1],-f[0]],y=t.ground(...o),s=size/2
 tube(t,up(t,o,-.1),up(t,o,h+s),.03,0xb9bab5,5)
 const p=(a,b,d=.05)=>[o[0]+r[0]*a+f[0]*d,y+h+b,o[1]+r[1]*a+f[1]*d]
 if(shape==='triangle'){t.tri(p(-s,-s),p(s,-s),p(0,s),0xb8322c);t.tri(p(-s*.68,-s*.8,.07),p(s*.68,-s*.8,.07),p(0,s*.55,.07),0xf1efe6)}
 else if(shape==='diamond'){t.quad(p(0,-s),p(s,0),p(0,s),p(-s,0),0xf1efe6);t.quad(p(0,-s*.7,.07),p(s*.7,0,.07),p(0,s*.7,.07),p(-s*.7,0,.07),color)}
 else t.quad(p(-s,-s),p(s,-s),p(s,s),p(-s,s),color)
}
