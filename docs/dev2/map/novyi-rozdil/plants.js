// Light plants of the filmed streets: fewer triangles than those of props.js, for what stands by the dozen.
import {own,tube} from './props.js?v=sv28'
import {rnd} from './strips.js?v=sv28'
const {cos,sin,PI,min,round}=Math
// Young tree of five or nine limbs, also with several stems or a limewashed foot.
export function sapling(t,o,h=7,r=h*.36,{bark=0x443d37,lime=false,twigs=0x514942,stems=1}={}){
 if(!(t=own(t,'tree',o,{species:'',height:h,width:2*r}))||t.detail)return
 const [x,z]=o,y=t.ground(x,z)
 for(let m=0;m<stems;m++){
  const A=m*2.3+rnd(x,z)*6,lean=stems>1?r*.45:.25,fork=h*(.22+.1*rnd(x+m,z)),c=[x+lean*.4*cos(A),y+fork,z+lean*.4*sin(A)],w=.02*h/(stems>1?1.5:1)
  tube(t,[x+(stems>1?.15*cos(A):0),y-.1,z+(stems>1?.15*sin(A):0)],c,w,bark,5,w*.75)
  tube(t,c,[c[0],c[1]+h*.27,c[2]],w*.72,bark,4,w*.3)
  if(lime)tube(t,[x,y,z],[x+(c[0]-x)*1.1/fork,y+1.1,z+(c[2]-z)*1.1/fork],w*1.1,0xc9c6bc,6,w*1.06)
  const n=stems>1?5:9
  for(let i=0;i<n;i++){
   const a=A+i*2.4,k=i/(n-1),d=r*(1-.55*k)*(.8+.35*rnd(x+i,z+m)),E=[x+lean*cos(A)*k+d*cos(a),y+h*(.52+.46*k),z+lean*sin(A)*k+d*sin(a)],S=c.map((v,j)=>v+(j===1?h*.25*k:0)),mid=S.map((v,j)=>v+(E[j]-v)*.5+(j===1?h*.03:0)),b=w*(.55-.25*k)
   tube(t,S,mid,b,bark,3,b*.65);for(const [p,q] of [[1,0],[0,1]])t.tri([mid[0]-b*.6*p,mid[1],mid[2]-b*.6*q],[mid[0]+b*.6*p,mid[1],mid[2]+b*.6*q],E,bark,1,.85+.1*p)
   for(let q=0;q<5;q++){const g=.3+.16*q,P=g<.5?S.map((v,j)=>v+(mid[j]-v)*g*2):mid.map((v,j)=>v+(E[j]-v)*(g-.5)*2),L=r*(.5-.03*q),B=a+(q%2?1:-1)*(.5+.8*rnd(q,i+x)),C=.02+.01*rnd(q,i)
    t.tri([P[0]-C*sin(B),P[1],P[2]+C*cos(B)],[P[0]+C*sin(B),P[1]+C*.5,P[2]-C*cos(B)],[P[0]+L*cos(B),P[1]+L*(.25+.7*rnd(i,q+z)),P[2]+L*sin(B)],twigs,1,.8+.35*rnd(q,i))}
  }
 }
}
// Cheap bush: one sheaf of stems, no near pass.
export function sheaf(t,o,h=1.6,r=h*.62,color=0x51473e){
 if(!(t=own(t,'tree',o,{species:'bush',height:h,width:2*r}))||t.detail)return
 const [x,z]=o,y=t.ground(x,z),n=24+round(h*9)
 for(let i=0;i<n;i++){const a=i*2.4+rnd(i,x),d=r*Math.sqrt(rnd(i,z)),H=h*(.55+.45*rnd(i,x+z)),b=.25*rnd(i,3),w=.012+.006*h,c=cos(a),s=sin(a),m=i%3?a+1.2:a-.9;t.tri([x+b*c-w*s,y-.05+(i%2)*H*.3,z+b*s+w*c],[x+b*c+w*s,y-.05+(i%2)*H*.3,z+b*s-w*c],[x+d*(i%2?cos(m):c),y+H,z+d*(i%2?sin(m):s)],color,1,.72+.45*rnd(i,5))}
}
// Reed bed: thin leaning blades with feathery heads.
export function reedBed(t,R,a,b,l,r,n,seed){
 for(let i=0;i<n;i++){
  if(t.detail?i%3===0:i%3)continue
  const [x,z]=R(a+(b-a)*rnd(i,seed),l+(r-l)*rnd(i,seed+1)),y=t.ground(x,z),k=i*2.4,c=cos(k),s=sin(k),h=1.5+.9*rnd(i,seed+2),w=t.detail?.022:.05,e=.25+.35*rnd(i,seed+3),col=[0xa38d5c,0xb39c69,0x8f7b50,0x9c8a5f][i%4]
  for(let j=0;j<(t.detail?2:3);j++){const q=(j-1)*.26,H=h*(1-.13*j);t.tri([x+q*c-w*s,y-.05,z+q*s+w*c],[x+q*c+w*s,y-.05,z+q*s-w*c],[x+(q+e)*c,y+H,z+(q+e)*s],col,1,.8+.3*rnd(i,j))
   if(!j)t.tri([x+e*.8*c-.03*s,y+H*.84,z+e*.8*s+.03*c],[x+e*.8*c+.03*s,y+H*.84,z+e*.8*s-.03*c],[x+(e*1.25)*c,y+H*1.1,z+(e*1.25)*s],0x7f6c50,1,.95)}
 }
}
// Leafless tree for the background: trunk, curved limbs and one size of twigs, a quarter of the shared one.
export function slim(t,o,{h,r,form,bark=0x4b4640,twigs=0x564f49}){
 if(t.detail||!(t=own(t,'tree',o,{species:'',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),up=form==='upright',n=12
 tube(t,[x,y-.1,z],[x+.2*sin(x),y+h*.62,z+.2*cos(z)],h*.018,bark,5,h*.006)
 const blade=(a,b,w,c,k)=>{const e=rnd(b[0],b[2])*PI,u=w*cos(e),v=w*sin(e);t.tri([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],b,c,1,k)}
 for(let i=0;i<n;i++){
  const k=i/(n-1),a=i*2.4+x,f=h*(.24+.36*k),R=r*(1-.75*k*k)*(.8+.3*rnd(i,x)),H=h*((up?.62:.5)+(up?.36:.46)*k)*(.95+.1*rnd(i,z)),c=cos(a),s=sin(a)
  const P=q=>[x+c*R*q,y+f+(H-f)*(up?q:q**.8),z+s*R*q],m=P(.5);blade(P(0),m,h*.007,bark,.9);blade(P(.35),P(1),h*.006,bark,.95)
  for(let j=0;j<8;j++){const g=P(.35+.08*j),L=r*(.5-.03*j)*(.7+.5*rnd(j,a)),e=a+(j%2?1:-1)*(.5+.5*rnd(a,j));blade(g,[g[0]+L*cos(e),min(y+h,g[1]+L*(.35+.7*rnd(j,i))),g[2]+L*sin(e)],.022,twigs,.8+.35*rnd(i,j))}
 }
}
// Light leafless bush: a fan of stems with side shoots, a third of the shared one.
export function fan(t,[x,z],h=1.5,r=h*.7,color=0x564d45){
 if(t.detail||!(t=own(t,'tree',[x,z],{species:'bush',height:h,width:2*r})))return
 const y=t.ground(x,z),n=min(38,18+round(h*7))
 for(let i=0;i<n;i++){const a=i*2.4+x,d=r*(.25+.75*rnd(i,x)),H=h*(.55+.5*rnd(i,z))*(1-.3*(d/r)**2),k=i%3?0:.4,w=.014+.004*h,u=x+d*k*cos(a),v=z+d*k*sin(a),e=a+1.6*(rnd(i,7)-.5)
  t.tri([u-w*sin(a*1.7),y-.05+H*k,v+w*cos(a*1.7)],[u+w*sin(a*1.7),y-.05+H*k,v-w*cos(a*1.7)],[u+d*(1-k)*cos(e),y+H,v+d*(1-k)*sin(e)],color,1,.72+.45*rnd(i,5))}
}
// Dead grass and reeds: bent blades in bunches, half of them in each pass. d grows from d0 outwards.
export function straw(t,f,a,b,d0,d1,n,{h=1.1,pal=[0x8d8260,0x7c7152,0x998d68,0x6c6349],gaps=()=>false,near=1}={}){
 for(let i=0;i<n;i++){
  if(t.detail!==(i%2===1))continue
  const q=rnd(i,a+d0),s=a+(b-a)*rnd(i*1.3,d1+a),d=d0+(d1-d0)*q**(1+near*.5),[x,z]=f(s,d)
  if(gaps(x,z,s,d,i)||sin(s*.21+d0)+.7*sin(s*.53+d*.4)<-1.15)continue
  const y=t.ground(x,z),H=h*(.55+.75*rnd(i,3)),c=pal[i%4],w=t.detail?.018:.04
  for(let k=0;k<2;k++){const e=i*2.4+k*2.1,u=.14*cos(e*1.7),v=.14*sin(e*1.3),m=H*(.8+.25*sin(i+k))
   t.tri([x+u-w*cos(e),y-.03,z+v-w*sin(e)],[x+u+w*cos(e),y-.03,z+v+w*sin(e)],[x+u+m*.38*sin(e),y+m,z+v+m*.3*cos(e)],c,1,.8+.3*rnd(i,k))}
 }
}
