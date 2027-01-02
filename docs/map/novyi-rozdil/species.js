// The plants of the filmed streets, each a word of the patch format: name: [needs a place or a line, its words, its drawing].
// h is the height and r the half width in metres. They are strewn by their place, so the same place gives the same plant.
import {own,tube,tree,shade} from './props.js?v=sv28'
import {rnd,way} from './strips.js?v=sv28'
import {num,h,r,color,yes,colors} from './rules.js?v=sv28'
const {hypot,cos,sin,PI,max,min,floor,round,ceil,abs,sqrt}=Math
const pair={pair:true},shift=num(-20000,20000)
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
function dice(x,z,k=0){let q=1+floor(1e9*abs(sin(x*12.9898+z*78.233+k*37.719)));return ()=>(q=q*16807%2147483647)/2147483647}
const rand=s=>{let q=1+Math.floor(1e9*abs(sin(s*12.9898)));return ()=>(q=q*16807%2147483647)/2147483647}
const mix=(list,v)=>list[min(list.length-1,v*list.length|0)]
const along=({line,shift=0,mirror})=>{const on=way(line);return (s,e)=>on(s+shift,mirror?-e:e)}
export function track(pts){
 const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const len=L[L.length-1],P=s=>{let i=1;while(i<pts.length-1&&L[i]<s)i++;const q=(s-L[i-1])/(L[i]-L[i-1]||1),[a,b]=pts[i-1],[c,d]=pts[i];return [a+(c-a)*q,b+(d-b)*q]}
 const dir=s=>{const k=min(2,len/3),a=P(max(0,s-k)),b=P(min(len,s+k)),l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 return {len,L,dir,at:(s,d=0)=>{const o=P(s),[u,v]=dir(s);return d?[o[0]+v*d,o[1]-u*d]:o}}
}
export const species={
 // A tall thuja: dense sprays round one or two tops, dry: how much of it is brown.
 cedar:['at',{h,r,color,lift:num(0,20),dry:num(0,1)},(t,{at:o,h=8,r=h*.17,lift=1,color=0x464d37,dry=0})=>{
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 if(t.detail)return
 const [x,z]=o,y=t.ground(x,z),s=(x*3+z)%97,tops=r>1.8?[[0,0,1,1],[.42,1.9+s,.84,.74]]:[[0,0,1,1]]
 for(const [d,a,k] of tops)tube(t,[x+d*.8*cos(a),y-.1,z+d*.8*sin(a)],[x+r*d*cos(a),y+lift+h*.2*k,z+r*d*sin(a)],.17,0x574a3e,5,.1)
 const H=h-lift,wide=k=>k<.3?.62+1.25*k:max(0,1-((k-.3)/.72)**1.7)
 tops.forEach(([d,a0,k0,q0],m)=>{
  const cx=x+r*d*cos(a0),cz=z+r*d*sin(a0),top=H*k0,R=r*q0,K=[-.03,.14,.34,.56,.78,1],n=7
  const p=(j,i)=>{i%=n;const a=(i+j*.5)*2*PI/n,w=R*.8*wide(max(0,K[j]))*(.62+.62*rnd(s+i*3.1+m,j));return [cx+w*cos(a),y+lift+top*K[j]+(j<1?.5*rnd(i+s,m):0),cz+w*sin(a)]}
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const b=.6+.06*j+.16*rnd(i+s,j+m);t.tri(p(j,i),p(j,i+1),p(j+1,i),color,1,b);if(j<4)t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),color,1,b*.88)}
  // Sprays: upright fans standing out of the body, lighter at the top.
  const N0=round((m?62:118)*(.6+h/24))
  for(let i=0;i<N0;i++){
   const k=.02+.95*(i+rnd(i,s))/N0,a=i*2.4+rnd(i,m+3),w=R*wide(k)*(.66+.5*rnd(i+s,5)),c=cos(a),v=sin(a),l=(.6+.65*rnd(i,s+2))*(1-.3*k),g=.13+.16*rnd(i,s+8),out=.1+.38*rnd(i,7)
   const b=[cx+w*c,y+lift+top*k-.25,cz+w*v],e=.5*(rnd(i,11)-.5),col=rnd(i,s+4)<dry*(c*cos(s)+v*sin(s)>0?1:.25)?0x6f5b46:rnd(i,13)<.3?shade(color,1.15):color
   t.tri([b[0]-v*g,b[1],b[2]+c*g],[b[0]+v*g,b[1]+.1,b[2]-c*g],[b[0]+c*l*out-v*e,min(b[1]+l,y+h),b[2]+v*l*out+c*e],col,1,.66+.22*k+.24*rnd(i,17))
  }
 })
 }],
 // An old linden with a few thick boughs and sheaves of fine twigs.
 linden:['at',{h,r},(t,{at:[x,z],h=12,r=h*.3})=>{
 if(!(t=own(t,'tree',[x,z],{species:'linden',height:h,width:2*r})))return
 if(t.detail)return
 const y=t.ground(x,z),s=x+z*7,R=(i,j)=>rnd(i+s,j),bark=[0x4f4840,0x554e44,0x4a453f][floor(R(1,1)*3)],twig=0x4e4842
 const thin=(a,b,w,c,k)=>{const d=[b[0]-a[0],b[2]-a[2]],q=R(a[0],b[1])*6.28,u=w*cos(q),v=w*sin(q);t.tri([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],b,c,1,k)}
 const F=[x+.25*(R(2,1)-.5),y+h*(.2+.08*R(3,1)),z+.25*(R(4,1)-.5)],n=3+floor(R(5,1)*2.6)
 tube(t,[x,y-.15,z],F,h*.028,bark,7,h*.018)
 for(let i=0;i<n;i++){
  const a=i*2*PI/n+R(i,6),c=cos(a),v=sin(a),d=r*(.38+.3*R(i,7)),e=h*(.52+.16*R(i,8)),M=[F[0]+c*d*.62,F[1]+(y+e-F[1])*.42,F[2]+v*d*.62],E=[F[0]+c*d,y+e,F[2]+v*d]
  tube(t,F,M,h*.0135,bark,5,h*.0105);tube(t,M,E,h*.0105,bark,5,h*.0085);tube(t,E,[E[0],E[1]+.22,E[2]],h*.012,bark,5,.03)
  for(let j=0;j<2;j++){const q=a+(j?-1:1)*(.7+.5*R(i,j+20)),o=[M[0]+r*.42*cos(q),M[1]+h*(.14+.12*R(i,j+22)),M[2]+r*.42*sin(q)];tube(t,M,o,h*.0065,bark,4,h*.005);sheaf(o,7,q,h*.26)}
  sheaf(E,13,a,h*.35);sheaf(M,3,a,h*.25)
 }
 function sheaf(o,m,a,l){for(let i=0;i<m;i++){
  const q=a+(R(i+o[0],31)-.5)*4.4,k=l*(.6+.5*R(i,o[1])),b=k*(.16+.55*R(i+o[2],33)),g=[o[0]+b*cos(q),min(y+h,o[1]+k),o[2]+b*sin(q)],w=.8+.4*R(i,35)
  thin(o,g,.032,twig,w)
  for(let u=i%2;u<1+i%2;u++){const f=.35+.3*u,p=o.map((v,j)=>v+(g[j]-v)*f),e=q+(u?-1:1)*(.6+R(i,u+40)),L=k*.34;thin(p,[p[0]+L*.6*cos(e),p[1]+L*.75,p[2]+L*.6*sin(e)],.02,twig,w)}
 }}
 }],
 // A young oak that keeps its dry brown leaves.
 oak:['at',{h,r},(t,{at:o,h=6,r=h*.3,bare})=>{
 if(t.detail)return
 if(!bare)tree(t,o,{h,r,form:'broad',twigs:0x5d4a3c,mistletoe:false});const y=t.ground(...o),n=200
 for(let i=0;i<n;i++){const a=rnd(i,o[0])*6.28,k=rnd(i,4),d=r*.95*Math.sqrt(rnd(i,8))*(1-.45*k),p=[o[0]+d*cos(a),y+h*(.36+.6*k),o[1]+d*sin(a)],s=.16
  const v=j=>[p[0]+s*(rnd(i,j)-.5)*2,p[1]+s*(rnd(i,j+1)-.5)*1.6,p[2]+s*(rnd(i,j+2)-.5)*2];t.tri(v(11),v(21),v(31),[0x69513f,0x745c47,0x5b4636][i%3],1,.85+.3*rnd(i,2))}
 }],
 // A young leafless larch: one straight stem, level boughs with hanging twigs.
 'sapling-larch':['at',{h},(t,{at:[x,z],h=12})=>{
 if(t.detail)return
 const y=t.ground(x,z);tube(t,[x,y-.1,z],[x,y+h,z],.17,0x54483e,6,.02)
 for(let i=0;i<34;i++){const k=.16+.8*i/34,a=i*2.4,l=h*.21*(1-k)+.35,c=cos(a),v=sin(a),o=[x,y+h*k,z],e=[x+l*c,o[1]-.15*l,z+l*v]
  t.tri([o[0],o[1]-.04,o[2]],[o[0],o[1]+.04,o[2]],e,0x5b4c40)
  for(let j=1;j<4;j++){const p=o.map((q,n)=>q+(e[n]-q)*j/3.2);t.tri(p,[p[0]-v*.03,p[1],p[2]+c*.03],[p[0]+.35*(rnd(i,j)-.5),p[1]-.25-.3*rnd(i,j+5),p[2]+.35*(rnd(i,j+9)-.5)],0x6b5745)}}
 }],
 // A bush cut round.
 topiary:['at',{h,r,color},(t,{at:[x,z],h=1.5,r=.8,color:c=0x464f39})=>{
 if(t.detail)return
 const y=t.ground(x,z),p=(j,i)=>{i%=8;const a=i*PI/4,w=r*[.6,1,.95,.55,0][j]*(.9+.2*rnd(i+x,j));return [x+w*cos(a),y+h*[0,.3,.65,.92,1][j],z+w*sin(a)]}
 for(let j=0;j<4;j++)for(let i=0;i<8;i++)t.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,1,.6+.13*j+.2*rnd(i,j+x))
 for(let i=0;i<40;i++){const a=i*2.4,k=rnd(i,x),w=r*(1-.5*k*k),q=[x+w*cos(a),y+h*(.1+.8*k),z+w*sin(a)];t.tri([q[0]-.07,q[1],q[2]],[q[0]+.07,q[1],q[2]+.07],[q[0]+.1*cos(a),q[1]+.24,q[2]+.1*sin(a)],c,1,.8+.4*rnd(i,3))}
 }],
 // A fir of six broken tiers.
 fir:['at',{h,r,color},(t,{at:o,h=10,r=h*.2,color:c=0x39423a})=>{
 if(t.detail)return
 const y=t.ground(...o),n=7
 tube(t,[o[0],y-.2,o[1]],[o[0],y+h*.3,o[1]],.17,0x4a4037,4)
 for(let j=0;j<6;j++){const k=j/6,b=y+h*(.13+.8*k),R=r*(1-k*.9),H=h*.3*(1-k*.45)
  for(let i=0;i<n;i++){const a=(i+j*.43)*2*PI/n+o[0],e=.38,w=R*(.75+.45*noise(i*3+j,o[1])),g=q=>[o[0]+w*.55*cos(q),b+.2*H,o[1]+w*.55*sin(q)]
   const T=[o[0],b+H,o[1]],E=[o[0]+w*cos(a),b-.12*H,o[1]+w*sin(a)],s=.62+.4*noise(i+j*2,o[0]);t.tri(g(a-e),E,T,c,1,s);t.tri(E,g(a+e),T,c,1,s*.82)}}
 }],
 // A dark fir of nine tiers.
 'dark-fir':['at',{h,r,color,lift:num(0,20)},(t,{at:o,h=12,r=h*.2,color=0x2b3a31,lift=h*.1})=>{
 if(t.detail)return
 const y=t.ground(...o),R=dice(...o,4);tube(t,[o[0],y-.1,o[1]],[o[0],y+h*.5,o[1]],.16,0x463d34,4,.1)
 for(let i=0;i<5;i++){const q=k=>[o[0]+r*.45*cos(k*1.257),y+lift+h*.08,o[1]+r*.45*sin(k*1.257)];t.tri(q(i),q(i+1),[o[0],y+h*.95,o[1]],color,1,.5)}
 for(let j=0;j<9;j++)for(let i=0;i<7;i++){const k=(j+.1)/9,a=i*.8976+j*2.1+.5*R(),l=r*(1-k)**.85*(.75+.4*R())+.1,b=y+lift+(h-lift)*k,g=(h-lift)/9,c=.42
  const S=[o[0],b+g*1.25,o[1]],q=e=>[o[0]+l*cos(a+e),b-.12*l,o[1]+l*sin(a+e)],m=[o[0]+l*1.12*cos(a),b-.05*l,o[1]+l*1.12*sin(a)];t.tri(S,q(-c),m,color,1,.62+.4*R());t.tri(S,m,q(c),color,1,.55+.4*R())}
 }],
 // A thuja of loose fan-shaped sprays. fine: with a near pass. seed: two numbers that strew it.
 cypress:['at',{h,r,fine:yes,seed:pair},(t,{at,h=10,r=h*.17,fine=false,seed:[s,d]=at})=>{
 if(!(t=own(t,'tree',at,{species:'thuja',height:h,width:2*r})))return
 if(t.detail&&!fine)return
 const o=at,y=t.ground(...o),list=[0x444d38,0x3d4735,0x4c5038,0x404937],c=list[(s*7+d*3|0)%4],lift=h*(.1+.09*noise(s*3,d)),R=dice(...o,t.detail?1:0)
 const H=h-lift,wide=k=>k<.25?.6+1.6*k:max(.05,1-((k-.25)/.79)**1.35),K=[0,.11,.26,.43,.6,.76,.89,.98],M=8
 if(!t.detail){
  for(let i=0;i<3;i++){const a=i*2.1+s,x=o[0]+.55*cos(a),z=o[1]+.55*sin(a);tube(t,[x,y-.1,z],[o[0]+.25*cos(a),y+lift+h*.2,o[1]+.25*sin(a)],.13,0x3f372f,3,.1)}
  const p=(j,i)=>{i%=M;const a=(i+j*.5)*2*PI/M,w=r*.9*wide(K[j])*(.7+.5*noise(s*9+i*3.7,d*5+j*7));return [o[0]+w*cos(a),y+lift+H*(K[j]+.03*sin(i*3+j)),o[1]+w*sin(a)]}
  for(let j=0;j<7;j++)for(let i=0;i<M;i++){const k=.58+.3*noise(s+i*5,d+j*3)+.1*j/7;t.tri(p(j,i),p(j,i+1),p(j+1,i),c,1,k);t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),c,1,k*.9)}
  for(let i=0;i<M;i++)t.tri(p(0,i),p(0,i+1),[o[0],y+lift+.3,o[1]],c,1,.4)
 }
 // Loose fan-shaped sprays standing off the body.
 const n=t.detail?40:fine?60:18
 for(let i=0;i<n;i++){const k=.01+.97*i/n,a=i*2.4+R(),w=r*wide(k)*(.74+.26*R()),l=(t.detail?.32:fine?.5:.75)*(.7+.7*R()),b=l*(.3+.25*R()),x=o[0]+w*cos(a),z=o[1]+w*sin(a),v=y+lift+H*k-.2*l,q=(R()-.5)*1.6,e=(R()-.2)*.7
  t.tri([x-b*sin(a+q),v+b*(R()-.5),z+b*cos(a+q)],[x+b*sin(a+q),v+b*(R()-.5),z-b*cos(a+q)],[x+e*l*cos(a),v+l*(R()<.25?-.8:1),z+e*l*sin(a)],R()<.07?0x5e5b3a:list[R()*4|0],1,.68+.5*R())}
 }],
 // A thin young tree, all twigs.
 whip:['at',{h,r,color,n:num(4,200)},(t,{at:[x,z],h=6,r=h*.22,color=0x5a5049,n=34})=>{
 if(t.detail)return
 n=n*.78|0;const y=t.ground(x,z),R=dice(x,z),lx=(R()-.5)*.1*h,lz=(R()-.5)*.1*h,w=h*.011+.03
 tube(t,[x,y-.1,z],[x+lx*.6,y+h*.55,z+lz*.6],w,0x4b433c,4,w*.55)
 for(let i=0;i<n;i++){
  const k=.25+.5*i/n,a=i*2.4+R(),l=r*(1.15-.6*k)*(.6+.7*R()),o=i%3?l*.35*R():0,b=.022+.0016*h*(1-k)
  const p=[x+lx*k+o*cos(a),y+h*k+o*.9,z+lz*k+o*sin(a)],H=min(h*(1.03-k),h*(.16+.22*R()))
  t.tri([p[0]-b*sin(a),p[1],p[2]+b*cos(a)],[p[0]+b*sin(a),p[1]+b,p[2]-b*cos(a)],[p[0]+l*cos(a),p[1]+H,p[2]+l*sin(a)],color,1,.75+.4*R())
 }
 }],
 // A leafless tree with ten long boughs. droop: a birch, its twigs hang.
 'old-tree':['at',{h,r,bark:color,twigs:color,droop:yes,seed:num(-20000,20000)},(t,{at:[x,z],h=12,r=h*.3,bark=0x4b4640,twigs=0x554c45,droop=false,seed:s=x})=>{
 if(!(t=own(t,'tree',[x,z],{species:'',height:h,width:2*r})))return
 if(t.detail)return
 const y=t.ground(x,z),R=dice(x,z,3),a0=R()*6.3,lean=.03*h*(R()-.5),w=h*.014+.03,low=r/h>.3?.2:.3
 tube(t,[x,y-.2,z],[x+lean,y+h*.42,z],w*1.15,bark,6,w*.75);tube(t,[x+lean,y+h*.42,z],[x+lean*1.6,y+h*.86,z+lean],w*.75,bark,4,.03)
 if(droop)for(let i=0;i<7;i++){const k=.03+.055*i,a=i*2.3+s,c=x+lean*k/.42,q=w*1.17;t.tri([c+q*cos(a),y+h*k,z+q*sin(a)],[c+q*cos(a+1),y+h*k-.06,z+q*sin(a+1)],[c+q*cos(a+.5),y+h*k+(i<2?.5:.14),z+q*sin(a+.5)],0x3b3733,1,1)}
 const M=10
 for(let i=0;i<M;i++){
  const k=i/M,a=a0+i*2.4,f=low+(.8-low)*k,l=r*(1.05-.65*k*k)*(.8+.35*R()),rise=h*(.2+.1*R())*(1-.3*k),p=[x+lean*f*1.4,y+h*f,z+lean*.5*f],m=[p[0]+.5*l*cos(a),p[1]+rise*.62,p[2]+.5*l*sin(a)],e=[p[0]+l*cos(a+.15),min(y+h,p[1]+rise*(droop?.95:1.25)),p[2]+l*sin(a+.15)],b=w*(.55-.3*k)
  tube(t,p,m,b,droop?0x6f665e:bark,3,b*.6);t.tri([m[0]-b*.6*sin(a),m[1],m[2]+b*.6*cos(a)],[m[0]+b*.6*sin(a),m[1]-b*.4,m[2]-b*.6*cos(a)],e,droop?0x645b53:bark,1,.9)
  for(let j=0;j<9;j++){const q=.15+.85*(j+R())/9,u=q<.5?p.map((v,c)=>v+(m[c]-v)*q*2):m.map((v,c)=>v+(e[c]-v)*(q*2-1)),c=a+(j%2?1:-1)*(.5+.8*R()),g=r*(.5-.18*q)*(.7+.6*R()),n=.02+.0012*h,H=droop?(j%3?-g*(.9+.9*R()):g*.5):g*(.45+.65*R())
   t.tri([u[0]-n*sin(c),u[1],u[2]+n*cos(c)],[u[0]+n*sin(c),u[1]+n,u[2]-n*cos(c)],[u[0]+g*cos(c)*(droop?.55:1),u[1]+H,u[2]+g*sin(c)*(droop?.55:1)],twigs,1,.75+.45*R())}
 }
 }],
 // A bush of straight stems that lean outwards.
 wicker:['at',{h,r,color},(t,{at:o,h=1.5,r=h*.7,color=0x564d45})=>{
 if(t.detail)return
 const y=t.ground(...o),R=dice(...o,2);for(let i=0;i<26;i++){const a=i*2.4+R(),l=r*(.3+.9*R()),w=.022+.008*h,b=.25*l,H=h*(1.05-.35*l/r)*(.75+.3*R()),x=o[0]+b*cos(a),z=o[1]+b*sin(a)
  t.tri([x-w*sin(a),y-.05,z+w*cos(a)],[x+w*sin(a),y-.05,z-w*cos(a)],[x+l*.8*cos(a+.3),y+H,z+l*.8*sin(a+.3)],color,1,.72+.45*R())}
 }],
 // A light leafless tree of nine boughs. white: a birch.
 'bare-tree':['at',{h,r,bark:color,twigs:color,white:yes},(t,{at:o,h=8,r=h*.3,bark=0x4e4842,twigs=0x5a524b,white=false})=>{
 if(t.detail)return
 const y=t.ground(...o),q=(k,d,a)=>[o[0]+d*cos(a),y+h*k,o[1]+d*sin(a)],g=i=>rnd(i+o[0],o[1])
 tube(t,q(-.02,0,0),q(.42,.1,g(1)*6),h*.016,white?0xb9b6ad:bark,5,h*.011);tube(t,q(.42,.1,g(1)*6),q(.93,.2,g(2)*6),h*.011,white?0xa9a69e:bark,4,.02)
 const n=9
 for(let i=0;i<n;i++){
  const f=i/(n-1),a=i*2.4+g(3)*6,k=.3+.5*f,d=r*(1.02-.6*f)*(.8+.35*g(i+5)),top=Math.min(.99,k+(white?.16:.24)*(1.1-.4*f)),p=q(k,.1,a),m=q(k+(top-k)*.62,d*.5,a),e=q(top,d,a)
  for(const [u,v,w] of [[p,m,h*.0055],[m,e,h*.0028]])t.quad([u[0]-w*sin(a),u[1],u[2]+w*cos(a)],[u[0]+w*sin(a),u[1],u[2]-w*cos(a)],[v[0]+w*.5*sin(a),v[1],v[2]-w*.5*cos(a)],[v[0]-w*.5*sin(a),v[1],v[2]+w*.5*cos(a)],twigs,1,.9)
  t.quad([m[0],m[1]-h*.004,m[2]],[m[0],m[1]+h*.004,m[2]],[e[0],e[1]+.01,e[2]],[e[0],e[1]-.01,e[2]],twigs,1,.8)
  for(let j=0;j<11;j++){const c=.25+.75*(j+g(i*9+j))/11,b=a+(j%2?1:-1)*(.35+.8*g(i*7+j)),l=r*(.24+.3*g(i*5+j)),z=[p[0]+(e[0]-p[0])*c,c<.6?p[1]+(m[1]-p[1])*c/.6:m[1]+(e[1]-m[1])*(c-.6)/.4,p[2]+(e[2]-p[2])*c],w=.013+.0009*h
   t.tri([z[0]-w*sin(b),z[1]-w,z[2]+w*cos(b)],[z[0]+w*sin(b),z[1]+w,z[2]-w*cos(b)],[z[0]+l*cos(b),z[1]+l*(white?(j%3?-.55:.3):.3+.5*g(i+j)),z[2]+l*sin(b)],twigs,1,.75+.4*g(i*3+j))}
 }
 }],
 // A narrow evergreen, like a column. n: its sprays.
 column:['at',{h,r,color,n:num(0,300)},(t,{at:o,h=6,r=.8,color=0x33472f,n=34})=>{
 if(t.detail)return
 const y=t.ground(...o),K=[-.02,.1,.3,.55,.8],w=k=>k<.25?.7+1.2*k:sqrt(max(0,1-((k-.25)/.75)**1.7)),g=i=>rnd(i+o[0],o[1]),p=(k,i,m=.86)=>{const a=(i%6)*PI/3+k*3;return [o[0]+r*w(k)*m*cos(a),y+h*k,o[1]+r*w(k)*m*sin(a)]}
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)t.quad(p(K[j],i),p(K[j],i+1),p(K[j+1],i+1),p(K[j+1],i),color,1,.62+.25*g(i*3+j))
 for(let i=0;i<6;i++)t.tri(p(.8,i),p(.8,i+1),[o[0],y+h,o[1]],color,1,.7+.2*g(i))
 for(let i=0;i<n;i++){const k=.02+.86*(i+g(i))/n,a=i*2.4,d=r*w(k)*.9,c=cos(a),z=sin(a),b=.09+.06*r,x=[o[0]+d*c,y+h*k,o[1]+d*z];t.tri([x[0]-b*z,x[1],x[2]+b*c],[x[0]+b*z,x[1],x[2]-b*c],[x[0]+.16*r*c,x[1]+.1*h+.25,x[2]+.16*r*z],color,1,.65+.55*g(i*2))}
 }],
 // A pine: bare trunk, needles at the ends of the boughs.
 pine:['at',{h},(t,{at:o,h=12})=>{
 if(!(t=own(t,'tree',o,{species:'pine',height:h,width:h*.5}))||t.detail)return
 const y=t.ground(...o);tube(t,[o[0],y-.2,o[1]],[o[0]+.15,y+h*.93,o[1]],.02*h*.8,0x5f4a3c,7,.04)
 for(let i=0;i<19;i++){
  const k=.3+.66*i/19,a=i*2.4+h,l=h*.27*(1-.72*((k-.3)/.7)**1.5)*(.75+.4*rnd(i,h)),c=cos(a),z=sin(a)
  tube(t,[o[0],y+h*k-.2,o[1]],[o[0]+c*l,y+h*k+.12*l,o[1]+z*l],.05,0x53443a,3,.015)
  for(const m of [.4,.72,1])for(let j=0;j<15;j++){const q=i*31+j+m*9,x=rnd(q,1)-.5,w=rnd(q,2)-.35,v=rnd(q,3)-.5,p=[o[0]+c*l*m+x*1.1,y+h*k+.12*l*m-.1+.35*w,o[1]+z*l*m+v*1.1]
   t.tri([p[0]-v*.22,p[1]-.05,p[2]+x*.22],[p[0]+v*.22,p[1]+.03,p[2]-x*.22],[p[0]+x*.75,p[1]+.22+.4*w,p[2]+v*.75],rnd(q,5)>.4?0x48583f:0x3d4b38,1,.75+.4*rnd(q,4))}
 }
 }],
 // A small thuja, round and dense.
 bushy:['at',{h,r},(t,{at:o,h=1.8,r=.6})=>{
 if(!(t=own(t,'tree',o,{species:'thuja',height:h,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),p=(k,i,w)=>{const a=i*PI/3+k,q=r*w*(.85+.3*rnd(i%6+x,k));return [x+q*cos(a),y+h*k,z+q*sin(a)]}
 if(!t.detail){for(let i=0;i<6;i++){const c=shade(0x3b4a36,.72+.4*rnd(i,x));t.quad(p(-.03,i,.8),p(-.03,i+1,.8),p(.4,i+1,1),p(.4,i,1),c,1,.8);t.tri(p(.4,i,1),p(.4,i+1,1),[x,y+h,z],c)}return}
 for(let i=0;i<26;i++){const a=i*2.4,k=.08+.8*rnd(i,x),w=r*(k<.4?1:1-.9*(k-.4)),q=[x+w*cos(a),y+h*k,z+w*sin(a)],e=.09;t.tri([q[0]-e*sin(a),q[1],q[2]+e*cos(a)],[q[0]+e*sin(a),q[1],q[2]-e*cos(a)],[q[0]+.12*cos(a),q[1]+.34,q[2]+.12*sin(a)],shade(0x46573b,.7+.5*rnd(i,z)))}
 }],
 // A low juniper that lies on the ground.
 savin:['at',{r},(t,{at:o,r=1.5})=>{
 if(!(t=own(t,'tree',o,{species:'bush',height:1.3,width:2*r})))return
 const [x,z]=o,y=t.ground(x,z),n=t.detail?170:150
 for(let i=0;i<n;i++){const a=i*2.4,d=r*Math.sqrt(rnd(i,x)),p=[x+d*.6*cos(a),y-.05+.5*rnd(i,z)*(1-d/r),z+d*.6*sin(a)],w=t.detail?.06:.17;t.tri([p[0]-w*sin(a),p[1],p[2]+w*cos(a)],[p[0]+w*sin(a),p[1],p[2]-w*cos(a)],[p[0]+.5*cos(a)+.3*(rnd(i,7)-.5),p[1]+.12+.3*rnd(i,3),p[2]+.5*sin(a)+.3*(rnd(i,8)-.5)],shade(0x46523d,.65+.5*rnd(i,5)))}
 }],
 // A leafless larch with long sagging boughs.
 larch:['at',{h,r},(t,{at:o,h=14,r=3})=>{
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
 }],
 // A trunk that was cut at the top. shoots: new shoots on it, thick: half the thickness of the trunk.
 lopped:['at',{h,shoots:num(0,80),lean:num(-3,3),thick:num(.03,1)},(t,{at:o,h=5,shoots=0,lean=.5,thick:r=.155})=>{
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
 }],
 // A tall shaggy juniper.
 juniper:['at',{h,r,color},(t,{at:q,h=10,r=h*.25,color:c=0x62654c})=>{
 if(!(t=own(t,'tree',q,{species:'thuja',height:h,width:2*r})))return
 const [x,z]=q,y=t.ground(x,z),n=8,K=[.1,.2,.38,.58,.78,.97],W=[.62,.88,.94,.78,.5,.05],Z=(i,k)=>rnd(x+i%n*1.7,z+k*2.3)
 const lean=k=>[.5*k*sin(x),.5*k*cos(z)],lump=(a,k)=>1+.16*sin(3*a+x+5*k)+.12*sin(5*a+z-9*k)
 if(!t.detail){
  tube(t,[x,y-.2,z],[x,y+h*.16,z],.17,0x4a4037,6,.14)
  const p=(j,i)=>{const a=(i%n+j*.5)*2*PI/n,w=r*W[j]*lump(a,K[j])*(.84+.2*Z(i,j)),l=lean(K[j]);return [x+l[0]+w*cos(a),y+h*K[j]+.3*(Z(i,j+7)-.5),z+l[1]+w*sin(a)]}
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const k=.5+.16*Z(i,j+20);t.tri(p(j,i),p(j,i+1),p(j+1,i),c,1,k);t.tri(p(j,i+1),p(j+1,i+1),p(j+1,i),c,1,k*.9)}
  for(let i=0;i<n;i++)t.tri(p(0,i),p(0,i+1),[x,y+h*.14,z],c,1,.4)
 }
 const N=t.detail?300:330,o=t.detail?500:0
 for(let i=o;i<o+N;i++){
  const k=.1+.87*((i-o+rnd(i,x))/N)**1.15,a=i*2.4+rnd(i,z),g=K.findIndex(v=>v>=k),f=(k-K[max(0,g-1)])/(K[max(1,g)]-K[max(0,g-1)]),w=r*(W[max(0,g-1)]+(W[max(1,g)]-W[max(0,g-1)])*f)*lump(a,k)*(.72+.34*rnd(i,3)),l=lean(k)
  const L=(t.detail?.5:.85)*(.6+.7*rnd(i,4)),v=(t.detail?.07:.15)*(.7+.7*rnd(i,5)),e=.25+.6*rnd(i,6),m=(rnd(i,7)-.5)*1.3,C=cos(a),S=sin(a),b=[x+l[0]+w*C,y+h*k,z+l[1]+w*S],d=1.6*(rnd(i,8)-.5),u=[-S*cos(d)-C*sin(d),.5*(rnd(i,9)-.5),C*cos(d)-S*sin(d)]
  t.tri([b[0]-u[0]*v,b[1]-u[1]*v,b[2]-u[2]*v],[b[0]+u[0]*v,b[1]+u[1]*v,b[2]+u[2]*v],[b[0]+(C*e-S*m)*L,b[1]+L*(.25+.75*rnd(i,10)),b[2]+(S*e+C*m)*L],rnd(i,11)<.07?shade(0x6d6246,.95):c,1,.62+.62*rnd(i,12))
 }
 }],
 // A thicket of thin twigs along a line, w metres wide.
 tangle:['line',{h,w:num(.1,20),color},(t,{line:pts,h=2,w=2,color=0x62564b})=>{
 for(let q=1;q<pts.length;q++){
  const [a,b]=pts[q-1],[c,d]=pts[q],L=hypot(c-a,d-b),X=(c-a)/L,Z=(d-b)/L,n=ceil(L/1.6),g=(i,k)=>rnd(a+i,b+k),at=(s,o,k)=>{const u=a+X*s-Z*o,v=b+Z*s+X*o;return [u,t.ground(u,v)+k,v]}
  if(!t.detail)for(let i=0;i<n;i++){const S=L*i/n,E=L*(i+1)/n,H=j=>h*(.2+.18*g(j,1)),W=j=>w*(.24+.14*g(j,2));for(const m of [-1,1]){t.quad(at(S,W(i)*m,-.1),at(E,W(i+1)*m,-.1),at(E,W(i+1)*m*.5,H(i+1)),at(S,W(i)*m*.5,H(i)),color,1,.72+.16*g(i,3))}t.quad(at(S,-W(i)*.5,H(i)),at(E,-W(i+1)*.5,H(i+1)),at(E,W(i+1)*.5,H(i+1)),at(S,W(i)*.5,H(i)),color,1,.75)}
  for(let m=0;m<L*16;m++){const i=m+(t.detail?900:0),s0=L*g(i,4),o=w*(g(i,5)-.5),k=h*.3*g(i,6),l=h*(.35+.62*g(i,7)**1.5),e=(g(i,8)-.5)*.9*h,f=(g(i,9)-.5)*.7*h,p=at(s0,o,k),z=at(s0+e,o+f,Math.min(h*1.1,k+l)),u=t.detail?.01:.022;t.tri([p[0]-u*X,p[1],p[2]-u*Z],[p[0]+u*X,p[1],p[2]+u*Z],z,color,1,.8+.7*g(i,10))}
 }
 }],
 // A clipped evergreen hedge along a line.
 clipped:['line',{h},(t,{line:pts,h=1.85})=>{
 if(t.detail)return
 const T=track(pts),n=round(T.len/.9),c=0x464730,prof=[[-.5,.42],[-.95,.7],[-.95,1.45],[-.55,1.85],[.55,1.85],[.95,1.45],[.95,.7],[.5,.42]]
 const p=(i,j)=>{const e=i===0||i===n,[a,b]=prof[j%8],k=(.82+.34*rnd(i,j%8+pts[0][0]))*(e?.6:1),o=T.at(T.len*i/n,a*k);return [o[0],t.ground(...o)+(b-1.2)*(e?.7:.94+.14*rnd(i,j%8))+1.2*h/1.85,o[1]]}
 for(let i=0;i<n;i++)for(let j=0;j<8;j++)t.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c,1,(j===3?1:j===7?.45:j%4===0?.66:.82)*(.9+.2*rnd(i,j+3)))
 for(const i of [0,n])for(let j=1;j<7;j++)t.tri(p(i,0),p(i,j),p(i,j+1),c,1,.75)
 for(let i=0;i<T.len*26;i++){const u=rnd(i,1)*T.len,k=floor(rnd(i,2)*5)+1,f=rnd(i,3),a=prof[k],b=prof[k+1],o=T.at(u,a[0]+(b[0]-a[0])*f),y=t.ground(...o)+a[1]+(b[1]-a[1])*f
  t.tri([o[0]-.13,y-.12,o[1]-.06],[o[0]+.13,y-.1,o[1]+.06],[o[0]+.3*(rnd(i,5)-.5),y+.22,o[1]+.3*(rnd(i,6)-.5)],i%5?c:0x595a3e,1,.75+.4*rnd(i,4))}
 for(let u=.3;u<T.len;u+=.7){const o=T.at(u);tube(t,[o[0],t.ground(...o)-.05,o[1]],[o[0],t.ground(...o)+.8,o[1]],.04,0x463b31,3)}
 }],
 // Bare bushes along a line, deep: how deep.
 thicket:['line',{h,deep:num(.2,30)},(t,{line:pts,h=2,deep=3})=>{
 if(t.detail)return
 const f=way(pts),a=0,b=pts.slice(1).reduce((L,p,i)=>L+hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0),n=round((b-a)/.27)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const s=a+(b-a)*(i+rnd(i,j))/n,o=deep*((j+rnd(i,j+5))/3-.5),q=f(s,o),e=f(s+.5,o),y=t.ground(...q),H=h*(.55+.6*rnd(round(s/2.2),7))*(.7+.45*rnd(i,j+9)),l=2.2*(rnd(i,j+3)-.5),w=.06+.1*rnd(i,j+2)
  const p=(k,z)=>[q[0]+(e[0]-q[0])*2*k,y+z,q[1]+(e[1]-q[1])*2*k]
  t.tri(p(-w,-.1),p(w,-.1),p(l,H),[0x4a4037,0x554a3f,0x3f3730,0x5c5042][(i+j)%4],1,.8+.35*rnd(i,j+1))}
 }],
 // Reeds between two sides of a line: rate how dense, core a dark middle, wide the blades, near how many more from close by.
 sedge:['line',{h,span:pair,side:pair,shift,mirror:yes,inks:colors,rate:num(.05,10),core:num(0,1),wide:num(.005,1),near:num(0,5)},(t,{h=1,inks:color=[0x9b8760,0x8b7852,0xa89570,0x7b6a4a],rate=1,core=.3,wide=.05,near=.5,span:[s0,s1]=[0,10],side:[d0,d1]=[-1,1],...o})=>{
 const P=along(o)
 const L=s1-s0,R=dice(s0,d0,t.detail?1:2),n=round(L*abs(d1-d0)*(t.detail?.4*near:1.5)*rate)
 if(!t.detail&&core)for(let k=0;k<2;k++){const d=d0+(d1-d0)*(.3+.45*k)
  for(let s=s0;s<s1;s+=2.4){const e=min(s1,s+2.4),H=q=>h*core*(.75+.5*noise(q*2.7,d+k*3)),a=P(s,d+.6*sin(s)),b=P(e,d+.6*sin(e))
   t.quad([a[0],t.ground(...a),a[1]],[b[0],t.ground(...b),b[1]],[b[0],t.ground(...b)+H(e),b[1]],[a[0],t.ground(...a)+H(s),a[1]],shade(mix(color,noise(s,d)),.72),1,1)}}
 for(let i=0;i<n;i++){
  const s=s0+L*R(),d=d0+(d1-d0)*R(),[x,z]=P(s,d),y=t.ground(x,z),H=h*(.6+.55*R()),a=R()*6.28,w=wide*(t.detail?.5:1)*(.7+.8*R()),l=.35*H*(R()-.5),m=.35*H*(R()-.5)
  t.tri([x-w*cos(a),y,z-w*sin(a)],[x+w*cos(a),y,z+w*sin(a)],[x+l,y+H,z+m],mix(color,R()),1,.75+.35*R())
 }
 }],
 // Young trees and brushwood along a side of a line, w wide. wave: how far its side swings.
 brush:['line',{h,span:pair,side:num(-60,60),shift,mirror:yes,w:num(.2,20),color,wave:num(0,10)},(t,{h=3,w=2.6,color:c=0x5a4e44,wave=0,span:[s0,s1]=[0,10],side=0,...o})=>{
 const P=along(o),d=s=>side-wave*noise(s*.2,1),at=(t,s,d,k)=>{const q=P(s,d);return [q[0],t.ground(...q)+k,q[1]]}
 if(t.detail)return
 const H=s=>h*(.45+.75*noise(s*.9,h)),D=s=>d(s)+.9*Math.sin(s*1.3);
 for(let s=s0;s<s1;s+=1.1){const e=s+1.1,k=.66+.25*noise(s*2,h)
  for(const o of [-1,1])t.quad(at(t,s,D(s)+o*w*.4,-.05),at(t,e,D(e)+o*w*.4,-.05),at(t,e,D(e),H(e)*.42),at(t,s,D(s),H(s)*.42),c,1,k)
  const n=14+Math.round(h)
  for(let i=0;i<n;i++){const u=s+1.1*noise(i*3.1,s),v=D(u)+w*(noise(s*3,i*1.7)-.5)*1.1,g=H(u)*(.55+.75*noise(i*2.3,s*1.9)),l=(noise(i,s*5)-.5)*(1.2+h*.2),b=i%3?.035+.009*h:.16,y=i%3?.2*g*noise(s,i):0,K=i%3?1:.62
   t.tri(at(t,u-b,v,y),at(t,u+b,v,y),at(t,u+l,v+l*.5,g*K),[0x655850,0x75675b,0x5c5048,0x7a6a58][i%4],1,.72+.32*noise(i,u))}
 }
 }],
 // Dry pods in the crown of a tree of height h, n of them.
 pods:['at',{h,r,n:num(1,3000)},(t,{at:[x,z],h=10,r=3,n=750})=>{
 if(t.detail)return
 const y=t.ground(x,z),R=rand(x+z)
 for(let i=0;i<n;i++){
  const a=R()*2*PI,v=2*R()-1,k=.62+.42*R(),d=sqrt(1-v*v)*r*k,p=[x+d*cos(a),y+h*.66+v*h*.34*k,z+d*sin(a)],s=.13+.13*R(),w=.22*(R()-.5)
  t.tri(p,[p[0]+w,p[1]-s*1.7,p[2]+w*(R()-.5)],[p[0]+w+.35*s*(R()<.5?-1:1),p[1]-s*.9,p[2]+.35*s*(R()-.5)],[0x3b2e28,0x4a3a30,0x2f2724][i%3],1,.8+.4*R())
 }
 }],
 // Balls of mistletoe in the crown of a tree of height h and half width r. n: how many.
 mistletoe:['at',{h,r,n:num(1,60)},(t,{at:o,h=10,r=3,n=14})=>{
 if(t.detail)return
 for(let i=0;i<n;i++){const a=i*2.4,d=r*(.25+.6*((i*7%11)/11)),k=.5+.36*((i*5%13)/13);clump(t,[o[0]+d*cos(a),o[1]+d*sin(a)],h*k,.42+.34*((i*3%7)/7),i%3?0x454b30:0x50543a)}
 }]
}
const clump=(t,[x,z],h,r,c)=>{
 const y=t.ground(x,z)+h
 for(let j=0;j<22;j++){const a=j*2.4+x,v=1-2*(j+.5)/22,u=Math.sqrt(1-v*v),q=a+1.57,w=r*.24;t.tri([x-w*cos(q),y,z-w*sin(q)],[x+w*cos(q),y+w*.4,z+w*sin(q)],[x+r*u*cos(a),y+r*v,z+r*u*sin(a)],c,1,.68+.45*rnd(j,x))}
}
