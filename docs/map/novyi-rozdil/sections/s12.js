// Survey drive 2, 173-232 s: south-east along the works road to the junction with
// the ring road. Everything is laid out in the road frame: s metres along the
// carriageway axis from (-2046.7,-503.6), d metres to the left (north-east).
// Camera: 48 m at 175 s, 126 at 183, 185 at 186, 275 at 194, 364 at 201, 465 at
// 207, 560 at 215, 640 at 221, 690 at 226, turn left at 707 m (229 s).
// Estimated: all heights, the crane, mast, tank and town sign positions (within
// about 5 m, from bearings on several frames), the church (not on the map, fixed
// from five frames), sheds behind the thicket on the right, every rear wall.
import {own,spruce as spruceFull,thuja,fence,pole,wires,sign,box,tube,shade} from '../props.js?v=sv17'
import {block} from '../block.js?v=sv17'
const {max,min,hypot,ceil,cos,sin,PI,abs,round}=Math
const P=(s,d)=>[-2046.7+.8111*s+.5849*d,-503.6-.5849*s+.8111*d]
const S=[.8111,-.5849],N=[.5849,.8111],SW=[-N[0],-N[1]],NW=[-S[0],-S[1]]
const on=(t,y)=>({...t,ground:()=>y})
const noise=(s,d)=>.5+.5*sin(s*.83+d*2.1)*cos(s*.37-d*1.3)
function dice(x,z,k=0){let q=1+Math.floor(1e9*abs(sin(x*12.9898+z*78.233+k*37.719)));return ()=>(q=q*16807%2147483647)/2147483647}
const mix=(list,v)=>list[min(list.length-1,v*list.length|0)]
// Solids in the road frame over a fixed level y.
function solid(t,y){
 const at=(s,d,h)=>{const [x,z]=P(s,d);return [x,y+h,z]}
 const wall=(s,d,u,v,h,H,c,k=1)=>t.quad(at(s,d,h),at(u,v,h),at(u,v,H),at(s,d,H),c,1,k*(.82+.13*abs(u-s)/(hypot(u-s,v-d)||1)))
 const slab=(s,u,d,v,h,H,c,top=c)=>{wall(s,d,u,d,h,H,c);wall(s,v,u,v,h,H,c,.92);wall(s,d,s,v,h,H,c);wall(u,d,u,v,h,H,c,.9)
  t.quad(at(s,d,H),at(u,d,H),at(u,v,H),at(s,v,H),top,1,1);if(h>1)t.quad(at(s,d,h),at(u,d,h),at(u,v,h),at(s,v,h),c,1,.6)}
 // Gable roof: ridge along s (axis 0) or along d (axis 1); o overhang; hip pulls the ridge ends in.
 const roof=(s,u,d,v,h,H,c,{axis=0,o=.5,hip=0,gable,tag=2,edge=0x4a4541}={})=>{
  const q=axis?(a,b,h)=>at(b,a,h):at
  if(axis)[s,u,d,v]=[d,v,s,u]
  const m=(d+v)/2,a=s-o,b=u+o,D=d-o,V=v+o,low=h-o*(H-h)/((v-d)/2),l=a+(hip&&hip+o),r=b-(hip&&hip+o)
  t.quad(q(a,D,low),q(b,D,low),q(r,m,H),q(l,m,H),c,tag,.92);t.quad(q(a,V,low),q(b,V,low),q(r,m,H),q(l,m,H),c,tag,1)
  for(const [e,w,g] of [[a,s,l],[b,u,r]]){
   if(hip)t.tri(q(e,D,low),q(e,V,low),q(g,m,H),c,tag,.86)
   else{if(gable!=null)t.tri(q(w,d,h),q(w,v,h),q(w,m,H-.1),gable,1,.88)
    for(const k of [D,V])t.quad(q(e,k,low-.2),q(e,m,H-.2),q(e,m,H+.04),q(e,k,low+.04),edge,1,.9)}
  }
  for(const k of [D,V])t.quad(q(a,k,low-.16),q(b,k,low-.16),q(b,k,low+.03),q(a,k,low+.03),edge,1,.85)
 }
 return {at,wall,slab,roof}
}
// Facade frame: a is the left corner seen from outside, both in road coordinates.
function facade(t,a,b,y){
 const L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]]
 const pt=(l,h,e)=>{const [x,z]=P(a[0]+u[0]*l+n[0]*e,a[1]+u[1]*l+n[1]*e);return [x,y+h,z]}
 const face=(l,r,h,k,e,c,z=.95)=>t.quad(pt(l,h,e),pt(r,h,e),pt(r,k,e),pt(l,k,e),c,1,z)
 const win=(c,w,h,k,frame=0xe9e7df,glass=0x3e4a52,n=2)=>{
  if(!t.detail){face(c-w/2,c+w/2,h,k,.05,glass);return}
  for(let i=0;i<=n;i++){const q=c-w/2+w*i/n;face(q-.045,q+.045,h,k,.09,frame)}
  face(c-w/2,c+w/2,h-.05,h+.05,.09,frame);face(c-w/2,c+w/2,k-.05,k+.05,.09,frame)
 }
 return {L,pt,face,win}
}
// Signs as seen on the footage, strokes on a 3 x 3 grid (0 1 2 / 3 4 5 / 6 7 8).
const glyph={А:['618','35'],Т:['02','17'],Б:['206854','34'],М:['60428'],Р:['60253'],К:['06','238'],Е:['2068','35'],С:['2068'],У:['04','246'],'2':['025368'],'7':['0247'],'-':['35'],
 '1':['317'],'5':['203586'],'9':['530258'],'0':['06820'],',':['47'],'←':['35','137'],Н:['06','35','28'],о:['06820'],О:['06820'],в:['602586','35'],и:['0628'],й:['0628'],з:['025','45','586'],д:['618','68'],і:['17'],л:['618'],' ':[],П:['6028'],
 м:['60428'],к:['06','238']}
function text(t,f,str,l,r,h,H,e,c,bold=.08){
 const step=(r-l)/str.length,k=step*.74,b=(H-h)*bold
 ;[...str].forEach((ch,i)=>{for(const q of glyph[ch]||[])for(let j=1;j<q.length;j++){
  const at=m=>[l+i*step+(m%3)/2*k+step*.13,H-(m/3|0)/2*(H-h)],[x,y]=at(+q[j-1]),[u,v]=at(+q[j]),L=hypot(u-x,v-y)||1,a=(v-y)*b/L,g=(x-u)*b/L,X=(u-x)*b/L*.6,Y=(v-y)*b/L*.6
  t.quad(f.pt(x+a-X,y+g-Y,e),f.pt(x-a-X,y-g-Y,e),f.pt(u-a+X,v-g+Y,e),f.pt(u+a+X,v+g+Y,e),c,1,1)
 }})
}
const top=(t,p)=>max(...p.map(q=>t.ground(...q)))
// ---------------------------------------------------------------- ground cover
const turf=[0x62683f,0x666b42,0x5f643e,0x696943,0x646a41],dry=[0x726a4a,0x6f6747,0x766d4e,0x6b6546],mud=[0x6c675e,0x706b62,0x68635a,0x6e6960],asphalt=[0x5f5e5d,0x626160,0x5c5b5a],wet=[0x5b5855,0x5e5b57,0x575552,0x615d58]
// Rectangle that follows the ground, coloured patch by patch.
function cover(t,s0,s1,d0,d1,h,tones,ds=4,dd=3,wave=0){
 if(t.detail)return
 const n=max(1,ceil((s1-s0)/ds)),m=max(1,ceil(abs(d1-d0)/dd)),v=(i,j)=>{
  const s=s0+(s1-s0)*i/n,d=d0+(d1-d0)*j/m+(wave&&j===0?wave*(noise(s*1.3,d0)-.5):0),q=P(s,d);return [q[0],t.ground(...q)+h,q[1]]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)t.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),mix(tones,noise((s0+i*ds)*1.9+j*5.1,d0+j*2.3)),1,1)
}
// Standing water: a pale reflection of the overcast sky with a dark rim.
function puddle(t,s,d,a,b){
 if(t.detail)return
 const v=(k,i,h)=>{const e=i*PI/5,w=1+.16*sin(i*1.26+s),q=P(s+a*k*w*cos(e),d+b*k*w*sin(e));return [q[0],t.ground(...q)+h,q[1]]},c=P(s,d),o=h=>[c[0],t.ground(...c)+h,c[1]]
 for(let i=0;i<10;i++){t.tri(o(.225),v(1.18,i,.225),v(1.18,i+1,.225),0x4f4b46,1,1);t.tri(o(.235),v(1,i,.235),v(1,i+1,.235),0x7b8489,1,1)}
}
// Blades standing in a strip, with a ragged core that gives the mass its depth.
function reeds(t,s0,s1,d0,d1,h,{color=[0x9b8760,0x8b7852,0xa89570,0x7b6a4a],rate=1,core=.3,wide=.05,near=.5}={}){
 const L=s1-s0,R=dice(s0,d0,t.detail?1:2),n=round(L*abs(d1-d0)*(t.detail?.4*near:1.5)*rate)
 if(!t.detail&&core)for(let k=0;k<2;k++){const d=d0+(d1-d0)*(.3+.45*k)
  for(let s=s0;s<s1;s+=2.4){const e=min(s1,s+2.4),H=q=>h*core*(.75+.5*noise(q*2.7,d+k*3)),a=P(s,d+.6*sin(s)),b=P(e,d+.6*sin(e))
   t.quad([a[0],t.ground(...a),a[1]],[b[0],t.ground(...b),b[1]],[b[0],t.ground(...b)+H(e),b[1]],[a[0],t.ground(...a)+H(s),a[1]],shade(mix(color,noise(s,d)),.72),1,1)}}
 for(let i=0;i<n;i++){
  const s=s0+L*R(),d=d0+(d1-d0)*R(),[x,z]=P(s,d),y=t.ground(x,z),H=h*(.6+.55*R()),a=R()*6.28,w=wide*(t.detail?.5:1)*(.7+.8*R()),l=.35*H*(R()-.5),m=.35*H*(R()-.5)
  t.tri([x-w*cos(a),y,z-w*sin(a)],[x+w*cos(a),y,z+w*sin(a)],[x+l,y+H,z+m],mix(color,R()),1,.75+.35*R())
 }
}
// Light leafless tree for the woods behind the first row, about 60 triangles.
function stem(t,s,d,h,r=h*.22,color=0x5a5049,n=34){
 if(t.detail)return
 n=n*.78|0;const [x,z]=P(s,d),y=t.ground(x,z),R=dice(x,z),lx=(R()-.5)*.1*h,lz=(R()-.5)*.1*h,w=h*.011+.03
 tube(t,[x,y-.1,z],[x+lx*.6,y+h*.55,z+lz*.6],w,0x4b433c,4,w*.55)
 for(let i=0;i<n;i++){
  const k=.25+.5*i/n,a=i*2.4+R(),l=r*(1.15-.6*k)*(.6+.7*R()),o=i%3?l*.35*R():0,b=.022+.0016*h*(1-k)
  const p=[x+lx*k+o*cos(a),y+h*k+o*.9,z+lz*k+o*sin(a)],H=min(h*(1.03-k),h*(.16+.22*R()))
  t.tri([p[0]-b*sin(a),p[1],p[2]+b*cos(a)],[p[0]+b*sin(a),p[1]+b,p[2]-b*cos(a)],[p[0]+l*cos(a),p[1]+H,p[2]+l*sin(a)],color,1,.75+.4*R())
 }
}
// Dense leafless thicket along s: a broken dark curtain under many light stems.
function thicket(t,s0,s1,d0,d1,h,step=3.2,low=2.6){
 if(t.detail)return
 reeds(t,s0,s1,d0+(d1-d0)*.15,d1,low*1.9,{color:[0x4f443a,0x5b4e42,0x463d35,0x655748],rate:.48,core:.3,wide:.13})
 const R=dice(s0,d0,5);for(let s=s0;s<s1;s+=step)stem(t,s+R()*step,d0+(d1-d0)*R(),h*(.65+.45*R()),h*.27,[0x54493f,0x4b4138,0x5d5147][R()*3|0],46)
 for(let s=s0;s<s1;s+=step*1.6){const q=P(s+R()*2,d0+(d1-d0)*.12*R());shrub(t,q,1.2+1.3*R(),1.3,0x5f5044)}
}
// Most plants stand 15 m or more from the lane: the far pass alone carries them.
const far=f=>(t,...q)=>t.detail||f(t,...q)
const spruce=far(spruceFull)
// Spruce in the background: eight ragged tiers round a dark core.
function fir(t,o,h,r,color,lift=h*.1){
 if(t.detail)return
 const y=t.ground(...o),R=dice(...o,4);tube(t,[o[0],y-.1,o[1]],[o[0],y+h*.5,o[1]],.16,0x463d34,4,.1)
 for(let i=0;i<5;i++){const q=k=>[o[0]+r*.45*cos(k*1.257),y+lift+h*.08,o[1]+r*.45*sin(k*1.257)];t.tri(q(i),q(i+1),[o[0],y+h*.95,o[1]],color,1,.5)}
 for(let j=0;j<9;j++)for(let i=0;i<7;i++){const k=(j+.1)/9,a=i*.8976+j*2.1+.5*R(),l=r*(1-k)**.85*(.75+.4*R())+.1,b=y+lift+(h-lift)*k,g=(h-lift)/9,c=.42
  const S=[o[0],b+g*1.25,o[1]],q=e=>[o[0]+l*cos(a+e),b-.12*l,o[1]+l*sin(a+e)],m=[o[0]+l*1.12*cos(a),b-.05*l,o[1]+l*1.12*sin(a)];t.tri(S,q(-c),m,color,1,.62+.4*R());t.tri(S,m,q(c),color,1,.55+.4*R())}
}
// Leafless tree with real boughs, about 130 triangles. droop: birch twigs hanging from pale boughs.
function big(t,s,d,h,r,{bark=0x4b4640,twigs=0x554c45,droop=false}={}){
 if(!(t=own(t,'tree',P(s,d),{species:'',height:h,width:2*r})))return
 if(t.detail)return
 const [x,z]=P(s,d),y=t.ground(x,z),R=dice(x,z,3),a0=R()*6.3,lean=.03*h*(R()-.5),w=h*.014+.03,low=r/h>.3?.2:.3
 tube(t,[x,y-.2,z],[x+lean,y+h*.42,z],w*1.15,bark,6,w*.75);tube(t,[x+lean,y+h*.42,z],[x+lean*1.6,y+h*.86,z+lean],w*.75,bark,4,.03)
 if(droop)for(let i=0;i<7;i++){const k=.03+.055*i,a=i*2.3+s,c=x+lean*k/.42,q=w*1.17;t.tri([c+q*cos(a),y+h*k,z+q*sin(a)],[c+q*cos(a+1),y+h*k-.06,z+q*sin(a+1)],[c+q*cos(a+.5),y+h*k+(i<2?.5:.14),z+q*sin(a+.5)],0x3b3733,1,1)}
 const M=10
 for(let i=0;i<M;i++){
  const k=i/M,a=a0+i*2.4,f=low+(.8-low)*k,l=r*(1.05-.65*k*k)*(.8+.35*R()),rise=h*(.2+.1*R())*(1-.3*k),p=[x+lean*f*1.4,y+h*f,z+lean*.5*f],m=[p[0]+.5*l*cos(a),p[1]+rise*.62,p[2]+.5*l*sin(a)],e=[p[0]+l*cos(a+.15),min(y+h,p[1]+rise*(droop?.95:1.25)),p[2]+l*sin(a+.15)],b=w*(.55-.3*k)
  tube(t,p,m,b,droop?0x6f665e:bark,3,b*.6);t.tri([m[0]-b*.6*sin(a),m[1],m[2]+b*.6*cos(a)],[m[0]+b*.6*sin(a),m[1]-b*.4,m[2]-b*.6*cos(a)],e,droop?0x645b53:bark,1,.9)
  for(let j=0;j<9;j++){const q=.15+.85*(j+R())/9,u=q<.5?p.map((v,c)=>v+(m[c]-v)*q*2):m.map((v,c)=>v+(e[c]-v)*(q*2-1)),c=a+(j%2?1:-1)*(.5+.8*R()),g=r*(.5-.18*q)*(.7+.6*R()),n=.02+.0012*h,H=droop?(j%3?-g*(.9+.9*R()):g*.5):g*(.45+.65*R())
   t.tri([u[0]-n*sin(c),u[1],u[2]+n*cos(c)],[u[0]+n*sin(c),u[1]+n,u[2]-n*cos(c)],[u[0]+g*cos(c)*(droop?.55:1),u[1]+H,u[2]+g*sin(c)*(droop?.55:1)],twigs,1,.75+.45*R())}
 }
}
const birch=(t,o,h,r)=>{const u=o[0]+2046.7,v=o[1]+503.6;big(t,.8111*u-.5849*v,.5849*u+.8111*v,h,r*1.05,{bark:0xb5b3aa,twigs:0x6b5b53,droop:true})}
// Leafless bush, 26 stems.
function shrub(t,o,h=1.5,r=h*.7,color=0x564d45){
 if(t.detail)return
 const y=t.ground(...o),R=dice(...o,2);for(let i=0;i<26;i++){const a=i*2.4+R(),l=r*(.3+.9*R()),w=.022+.008*h,b=.25*l,H=h*(1.05-.35*l/r)*(.75+.3*R()),x=o[0]+b*cos(a),z=o[1]+b*sin(a)
  t.tri([x-w*sin(a),y-.05,z+w*cos(a)],[x+w*sin(a),y-.05,z-w*cos(a)],[x+l*.8*cos(a+.3),y+H,z+l*.8*sin(a+.3)],color,1,.72+.45*R())}
}
// Old arborvitae: bare stems below, a dense irregular crown above. fine: first row,
// seen from a few metres, with loose sprays in both passes.
function cedar(t,s,d,h,r=h*.17,fine=false){
 if(!(t=own(t,'tree',P(s,d),{species:'thuja',height:h,width:2*r})))return
 if(t.detail&&!fine)return
 const o=P(s,d),y=t.ground(...o),list=[0x444d38,0x3d4735,0x4c5038,0x404937],c=list[(s*7+d*3|0)%4],lift=h*(.1+.09*noise(s*3,d)),R=dice(...o,t.detail?1:0)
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
}
// Limewash on a trunk.
const lime=(t,s,d,h=1.1,r=.17)=>{if(!t.detail){const o=P(s,d),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+h,o[1]],r,0xd9d8d0,6)}}
const at=(s,d,draw)=>({at:P(s,d),draw})
// ---------------------------------------------------------------- buildings
// Arched hangar with the white two-storey block at its far end (174-180 s).
function hangar(p,t){
 const y=top(t,p),B=solid(t,y),m=-38.5,prof=[[8.7,2.7],[8.05,5.2],[7,7.6],[5.3,9.8],[3,11.5],[0,12.5]]
 const a=81,e=107,sheet=0xb9bdbd
 const end=facade(t,[a,-29.8],[a,-47.2],y),front=facade(t,[e,-29.8],[a,-29.8],y),c=end.L/2
 if(!t.detail){
  for(const g of [1,-1]){
   B.wall(a,m+g*8.7,e,m+g*8.7,-1,2.7,0xc3c2ba)
   for(let i=1;i<prof.length;i++){const [u,h]=prof[i-1],[v,H]=prof[i]
    // The lowest band alternates white sheet and translucent plastic.
    const cuts=i>1?[a,e]:[a,89,95,101,e]
    for(let k=1;k<cuts.length;k++)t.quad(B.at(cuts[k-1],m+g*u,h),B.at(cuts[k],m+g*u,h),B.at(cuts[k],m+g*v,H),B.at(cuts[k-1],m+g*v,H),i>1?[0,0xaeb3b3,0xb6bbbb,0xbcc0c0,0xc2c6c6][i-1]:k%2?0xd9dbd9:0x9a9f9f,1,.82+.05*i)}
  }
  for(const s of [a,e]){B.wall(s,m-8.7,s,m+8.7,-1,2.7,0xc3c2ba)
   for(let i=1;i<prof.length;i++){const [u,h]=prof[i-1],[v,H]=prof[i];t.quad(B.at(s,m-u,h),B.at(s,m+u,h),B.at(s,m+v,H),B.at(s,m-v,H),i===1?0x989e9e:sheet,1,i===1?.95:.9)}}
  end.face(0,end.L,5.1,5.35,.1,0xe6e7e3);end.face(.1,end.L-.1,2.6,2.78,.1,0xe6e7e3)
  end.face(c-1.55,c+1.55,5.9,9.5,.06,0x4b4740);end.face(c-1.5,c+1.9,0,4.5,.08,0x85898a);end.face(c-1.9,c+2.3,4.5,4.9,.5,0x9da2a2)
  for(const g of [1,-1])for(let i=1;i<prof.length;i++){const [u,h]=prof[i-1],[v,H]=prof[i],w=.16;t.quad(B.at(a-.06,m+g*u,h),B.at(a-.06,m+g*v,H),B.at(a-.06,m+g*(v-w),H-w),B.at(a-.06,m+g*(u-w),h),0xe3e5e2,1,1)}
  for(let i=0;i<14;i++)front.face(.5+i*1.82,1.7+i*1.82,.9,2.45,.05,0x3b4042)
 }else{
  for(let i=1;i<7;i++)end.face(c-1.55+i*.443-.03,c-1.55+i*.443+.03,5.9,9.5,.09,0x8b857b)
  for(let i=1;i<6;i++)end.face(c-1.55,c+1.55,5.9+i*.6-.03,5.9+i*.6+.03,.09,0x8b857b)
  for(let i=0;i<14;i++)if(abs(i*1.25+.6-c)>2.2)end.face(.6+i*1.25,.66+i*1.25,2.8,5.1,.08,0xc6caca)
  for(const h of [7.6,9.8])end.face(c-5,c-1.7,h,h+.04,.05,0x8d9292),end.face(c+1.7,c+5,h,h+.04,.05,0x8d9292)
  for(let i=0;i<26;i++){const s=a+.5+i;t.quad(B.at(s,m+8.72,2.75),B.at(s+.05,m+8.72,2.75),B.at(s+.05,m+8.07,5.2),B.at(s,m+8.07,5.2),0xa5a9a8,1,.9)}
 }
 // White brick block: two storeys, a recessed glazed upper strip, white sheet roof.
 const W=facade(t,[119,-29.6],[105,-29.6],y),E=facade(t,[119,-47.2],[119,-29.6],y)
 if(!t.detail){
  B.slab(105,119,-47.2,-29.6,-1,7,0xbdbbb2);B.slab(105,112,-29.6,-27.9,-1,4.9,0xc4c2b9,0x9aa0a0)
  const q=(s,d,h)=>B.at(s,d,h)
  t.quad(q(104.5,-28.9,7.05),q(119.7,-28.9,7.05),q(119.7,-40,9.6),q(104.5,-40,9.6),0xc9cdcd,2,1);t.quad(q(104.5,-47.8,7.05),q(119.7,-47.8,7.05),q(119.7,-40,9.6),q(104.5,-40,9.6),0xb3b8b8,2,1)
  for(const s of [105,119])t.tri(q(s,-47.2,7),q(s,-29.6,7),q(s,-40,9.5),0xb5b3aa,1,.9)
  t.quad(q(104.5,-28.88,6.85),q(119.7,-28.88,6.85),q(119.7,-28.88,7.08),q(104.5,-28.88,7.08),0x4b4845,1,1)
 }
 const G=facade(t,[112,-27.9],[105,-27.9],y)
 for(const l of [1.6,5])W.win(l,1.15,4.5,5.9,0x8d887d,0x4a5458,1);for(const l of [1.4,3,4.6])W.win(l,1,1.2,2.5,0x8d887d,0x3c4448,1)
 for(const l of [9,11,13])W.win(l,1.7,5.2,6.5,0xdedcd4,0x59666b,2);for(const l of [1.3,3,4.7,6.3])G.win(l,1.4,2.7,4.2,0xdedcd4,0x4d5a60,2);for(const l of [1.3,3,4.7,6.3])G.win(l,1.2,.8,1.9,0xbab8b0,0x3c4448,1)
 for(const l of [3,8,13.5])E.win(l,1.2,4.5,5.9,0x8d887d,0x4a5458,1)
}
// House with the gabled stair tower (184-187 s).
function towerHouse(p,t){
 const y=top(t,p),B=solid(t,y),F=facade(t,[182,38],[217,38],y),cream=0xa39c8d,clay=0x7f6659,metal=0x858c93
 if(!t.detail){
  B.slab(182,202,38,62,-1.5,10.8,cream);B.slab(202,217,37.6,62,-1.5,11.9,cream);B.slab(187.2,193.4,36.6,46,-1.5,12.9,0xa69e8f)
  B.roof(182,202.4,38,62,10.8,16,metal,{o:.7,gable:cream});B.roof(202,217,37.6,62,11.9,16.6,metal,{o:.7,gable:cream})
  B.roof(187.2,193.4,36.6,47,12.9,15.8,0x767c83,{axis:1,o:.7,gable:0xa69e8f,edge:0x332f2d})
  for(const [l,r] of [[0,5.2],[11.4,20]])F.face(l,r,-1.5,4.3,.06,clay,.98);F.face(20,28.6,.2,4.3,.5,0x8a7062)
  // Recessed clay panels between cream piers, a slit window in each.
  for(const c of [2.6,12.7,15,17.3,19.4,22,24.3,26.6]){const e=c>20?.46:.05;F.face(c-.55,c+.55,5.2,c>20?11.2:10.1,e,clay)}
  F.face(9,10.2,.3,12.2,1.46,0x394046);F.face(11.4,20,10.45,10.8,.2,0x3f3a36);F.face(20,35.4,11.5,11.9,.6,0x3f3a36)
  // Entrance canopy, doors, white ramp walls, chimneys.
  B.slab(194.8,201.6,35.2,38,3.3,3.6,0x45413d);F.face(13.3,18.8,.1,3.2,.1,0x302f30)
  for(const s of [195.2,201.2])B.slab(s-.12,s+.12,35.4,35.7,-1,3.3,0x4d4944)
  B.slab(192.6,196,34.6,35,-1,.45,0xd6d5ce);B.slab(200,203,34.6,35,-1,.45,0xd6d5ce)
  for(const [s,d] of [[202.6,47],[207,49],[196.6,49]])B.slab(s-.35,s+.35,d-.3,d+.3,12,16.1,0x77706a)
  for(const s of [196.5,211.5]){const d=s>202?40.4:40.6,h=s>202?12.8:11.7;t.tri(B.at(s-.8,d,h),B.at(s+.8,d,h),B.at(s,d+.2,h+.9),0x37322f)}
  // Balcony deck on the far end.
  B.slab(217,219,50,58,6.3,6.6,0x77726a);B.slab(218.9,219,50,58,6.6,7.5,0x8a8d8e)
 }
 const H=(c,e)=>{F.face(0,0,0,0,0,0);return c>20?facade(t,[182,38-.44],[217,38-.44],y):facade(t,[182,38],[217,38],y)}
 for(const c of [2.6,12.7,15,17.3,19.4,22,24.3,26.6])H(c).win(c,.95,5.6,7.9,0xe6e5df,c===15||c===12.7?0xb7ad7c:0x434f57,1)
 for(const c of [1.6,3.4,12.3,14,15.7,17.4,19.1])H(1).win(c,1.3,4.35,5,0x8a857c,0x2f3436,2)
 for(const c of [21.6,23.8,26])H(22).win(c,1.5,c<22?4.6:4.6,5.1,0x8a857c,0x2f3436,2)
 for(const c of [22.2,24.6])H(22).win(c,1.3,1.2,2.6,0xcfcdc5,0x40494e,2)
 const E=facade(t,[182,62],[182,38],y);for(const l of [4,9,14,19])E.win(l,1,5.6,7.9,0xe6e5df,0x434f57,1)
}
// Green-roofed cafe house behind the picket fence (176-177 s).
function cafe(p,t){
 const y=top(t,p),B=solid(t,y),wall=0xa3ab7e,green=0x35483c
 if(!t.detail){
  B.slab(85,101,26.4,34.6,-1,4.3,wall);B.roof(85,101,26.4,34.6,4.3,9.2,green,{o:.9,gable:wall,edge:0x2b3a31})
  // Cross gable with the balcony room towards the road.
  B.slab(93,97.6,25,30,3,5.6,wall);B.roof(93,97.6,24.6,30.5,5.6,8,green,{axis:1,o:.7,gable:wall,edge:0x2b3a31});B.slab(97.8,98.5,29,29.7,7,9.9,0x7b6355)
 }
 const W=facade(t,[85,34.6],[85,26.4],y),F=facade(t,[93,25],[97.6,25],y),G=facade(t,[85,26.4],[101,26.4],y)
 W.win(5,1.5,4.7,6.2);W.win(2.2,1.2,1,2.4);F.win(1.3,1.5,3.7,5.5);F.win(3.3,1.5,3.7,5.5);for(const l of [2.5,5.5,13.5])G.win(l,1.3,1,2.4)
}
// Two open arbours with crossed gables, same yard.
function arbour(p,t){
 const y=top(t,p),B=solid(t,y)
 if(t.detail)return
 for(const [s,u,c] of [[88,94.5,0x45584b],[95,98.5,0x4f3530],[99,102.5,0x4f3530]]){const l=s<90?0:.5
  for(const a of [s+.2,u-.2])for(const d of [13.2+l,20.6])B.slab(a-.1,a+.1,d-.1,d+.1,-1,2.5,0x43362c)
  B.slab(s,u,20.7,20.9,-1,2.4,0x43362c);B.roof(s,u,13+l,21,2.5,s<90?4.9:4,c,{axis:s<90?0:1,o:.6,edge:0x31271f})
 }
}
// Dark hipped pavilion, concrete silo yard and the gate hut of the works (180-184 s).
function pavilion(p,t){const y=top(t,p),B=solid(t,y);if(t.detail)return
 B.slab(148.4,157.6,-45.6,-33.4,-1,2.7,0x5a5148);B.roof(148.4,157.6,-45.6,-33.4,2.7,6.4,0x4a453c,{axis:1,o:1.2,hip:3.6});B.slab(152.6,153.3,-40,-39.3,5.6,7,0x4c3b33)}
function gateHut(p,t){
 const y=top(t,p),B=solid(t,y),F=facade(t,[168,-28],[159,-28],y)
 if(t.detail){for(let i=0;i<9;i++)for(const q of [0,1])F.face(q?8.1:.05,q?8.95:.9,.2+i*.3,.23+i*.3,.05,0x6d5147);return}
 B.slab(159,168,-33,-28,-1,2.75,0x85493b);B.slab(158.9,168.1,-33.1,-27.9,-1,.3,0xc9c7bf)
 F.face(1.1,7.9,.55,2.55,.06,0xc6c5bd);text(t,F,'АТ',3.6,5.4,1.65,2.25,.1,0x22262a,.1);text(t,F,'СУ-27',2.7,6.4,.8,1.4,.1,0x22262a,.1)
 B.roof(159,168,-33,-28,2.75,4.2,0x4c4a45,{o:.5,gable:0xcfcdc5,edge:0x8f8b82})
}
// Precast workshop: brick gable towards the crane, glazed strips along the road.
function workshop(p,t){
 const y=top(t,p),B=solid(t,y),F=facade(t,[326,-46],[246,-46],y),E=facade(t,[246,-46],[246,-79],y),c=0x918e86
 if(!t.detail){
  B.slab(246,300,-79,-46,-1.5,10,c);B.slab(300,326,-65,-46,-1.5,12.4,0x8d8378,0x55524e)
  B.roof(246,300,-79,-46,10,14,0x5d5b57,{o:.5,gable:0x8c5642,edge:0x55514c})
  E.face(0,E.L,-1.5,8.6,.05,0x9b988f);E.face(0,E.L,8.5,8.75,.12,0xa7a49b)
  for(let k=0;k<3;k++){F.face(0,26,1.6+k*3.7,3.6+k*3.7,.06,k===2?0x7b4f3f:0x4a5154);if(k<2)F.face(26.5,79.5,2+k*3.9,4.2+k*3.9,.06,0x555c5e)}
  F.face(0,26,12,12.45,.3,0x45413d)
  for(let i=0;i<=20;i++)F.face(i*4-.25,i*4+.25,-1.5,i<7?12:10,.12,0xa39f96)
 }else for(let i=0;i<40;i++)for(let k=0;k<2;k++)F.face(.9+i*2,1+i*2,1.7+k*3.8,3.9+k*3.8,.1,0x8a8d8a)
}
// Long open bus canopy of the old station with kiosks in the yard behind (206-212 s).
function market(p,t){
 const y=top(t,p),B=solid(t,y)
 const K=facade(t,[505,57],[526,57],y),G=facade(t,[483,58],[494,58],y)
 if(!t.detail){
  // Deep roof edge with pale ribs, on slim turquoise posts.
  for(const [h,H,c,o] of [[3.6,3.8,0x34322f,0],[3.8,3.92,0x94938d,.05],[3.92,4.1,0x3a3835,0],[4.1,4.2,0x94938d,.05],[4.2,4.4,0x34322f,0]])B.slab(465.5-o,527+o,43.6-o,54.6+o,h,H,c,0x4d4b48)
  for(let s=467;s<527;s+=6.5)for(const d of [45,53]){B.slab(s-.09,s+.09,d-.09,d+.09,-1,3.5,0x5d8480);if(s<476){const q=(a,h)=>B.at(s+a,d,h);t.quad(q(.1,2.2),q(.1,2.35),q(1.5,3.5),q(1.3,3.5),0x5d8480,1,.8)}}
  // Blank rendered wall on the left, glazed waiting room, then the main hall.
  B.slab(465,478,56.5,67,-1,3.7,0xaaa69b,0x5a5753);B.slab(483,494,58,63,-1,3.3,0x8f9a99,0x5a5753);G.face(.4,10.6,.5,2.9,.05,0x577b80)
  B.slab(464.6,525,66.5,82,-1,4.6,0xa19d92,0x56544f);B.slab(464,525.6,66,66.5,4,4.9,0x3e3b38)
  // Yellow kiosks with clay counters, one under a dark red awning.
  B.slab(505,508.5,57,62,-1,3.2,0xc9c6ba,0x777570);B.slab(508.6,526,57.6,62,-1,3,0xb3a36c,0x8c5a4c)
  for(const [l,r] of [[4,9.5],[10.6,15],[16,20.6]]){K.face(l,r,-.9,1.05,.7,0x9b7d43);B.slab(505+l,505+r,56.2,56.4,-1,1.05,0x9b7d43);for(const q of [l,r])B.slab(505+q-.17,505+q+.17,56.1,56.5,-1,1.5,0xa98a4b,0x6f5148)}
  const a=(s,d,h)=>B.at(s,d,h);t.quad(a(509,55.9,2.4),a(513.6,55.9,2.4),a(513.6,57.6,3.1),a(509,57.6,3.1),0x6f3b38,1,1);B.slab(514,526,56.6,62.4,3,3.35,0xbab8b0)
  K.face(5,7,1.2,2.3,-.5,0x47545a);K.face(11.2,12.4,.1,2.3,-.5,0xd8d6ce);K.face(13,14.5,1.2,2.3,-.5,0x47545a);K.face(16.6,19.8,1.2,2.3,-.5,0x47545a)
 }else{
  for(let i=0;i<=7;i++)G.face(.4+i*1.457-.04,.4+i*1.457+.04,.5,2.9,.09,0xa9c0be);G.face(.4,10.6,1.7,1.77,.09,0xa9c0be)
  for(const d of [45,53])for(let s=467;s<527;s+=6.5)B.slab(s-.14,s+.14,d-.14,d+.14,-.2,.35,0x8d8a83)
 }
}
// White three-storey block behind the big tree and dark-roofed houses (216-218 s).
function depot(p,t){
 const y=top(t,p),B=solid(t,y),F=facade(t,[642,-41],[616,-41],y),E=facade(t,[616,-41],[616,-55],y),W=facade(t,[642,-55],[642,-41],y)
 if(!t.detail){
  B.slab(616,642,-55,-41,-1.5,10.2,0xb5b3aa,0x5d5b57);B.slab(615.8,642.2,-55.2,-40.8,10,10.35,0x4a4744);B.slab(616,621,-41,-33,-1.5,3.6,0xa9a69c,0x56534e)
  for(const h of [3.5,6.9])F.face(0,26,h,h+.1,.04,0x9f9d95)
  B.slab(642,657,-55,-42,-1.5,3.3,0x6b645b);B.roof(642,657,-55,-42,3.3,8.3,0x3a3532,{axis:1,o:.8,gable:0x4b443e})
  B.slab(657,667,-52,-37.5,-1.5,3,0x75706a);B.roof(657,667,-52,-37.5,3,6.3,0x3d3835,{axis:1,o:.8,gable:0x4b443e})
  B.slab(667,688,-54.5,-42,-1.5,2.8,0xa4a198);B.roof(667,688,-54.5,-42,2.8,5.1,0x45403c,{o:.6,gable:0x8b877e})
 }
 for(let i=0;i<10;i++){const c=1.6+i*2.55;F.win(c,1.15,8,9.1,0x77746c,0x3c4448,2);F.win(c,1.25,4.7,6.2,0x9a978e,0x46545b,2);F.win(c,1.25,1.3,2.8,0x9a978e,0x46545b,2)}
 for(const l of [3,7,11]){for(const f of [E,W]){f.win(l,1.2,8,9.1,0x77746c,0x3c4448,2);f.win(l,1.2,4.7,6.2,0x9a978e,0x46545b,2)}}
}
// Yellow church with the octagonal drum and its parish hall (225-233 s).
function church(t){
 const y=max(...[[650,70],[672,70],[650,84],[672,84]].map(q=>t.ground(...P(...q)))),B=solid(t,y+.15),wine=0x6d3336,yel=0xc0a957,pale=0xc6b168
 const O=(r,h,i)=>{const a=(i+.5)*PI/4;return B.at(660+r*cos(a),76.5+r*sin(a),h)}
 if(!t.detail){
  // Nave along the road, side wings, low apse towards the town.
  B.slab(652.4,668,72.6,80.4,-1,3.7,yel);B.roof(652.4,668,72.6,80.4,3.7,6.4,wine,{o:.55,gable:yel,edge:0x54262a})
  B.slab(656.8,663.2,68.4,84.6,-1,3.9,yel);B.roof(656.8,663.2,68.4,84.6,3.9,6.5,wine,{axis:1,o:.55,gable:yel,edge:0x54262a})
  B.slab(648.6,652.4,73.6,79.4,-1,2.6,yel);B.roof(648.6,652.6,73.6,79.4,2.6,4.6,wine,{o:.5,gable:yel,edge:0x54262a})
  // Glazed porch with a white pediment.
  B.slab(668,673.6,72.4,80.6,-1,.1,0x8d8a83);B.slab(668,672.4,73,80,.1,3.1,0x3b332c);B.roof(668,674.2,72.2,80.8,3.2,5.9,wine,{o:.5,gable:0xd8d8d2,edge:0x54262a})
  B.slab(668,674,72.4,72.7,2.95,3.3,0xd8d8d2);B.slab(668,674,80.3,80.6,2.95,3.3,0xd8d8d2);B.slab(673.7,674,72.4,80.6,2.95,3.3,0xd8d8d2)
  for(const d of [72.7,75.2,77.8,80.3])B.slab(673.6,673.85,d-.12,d+.12,-1,3,0x4a382d)
  // Octagonal drum, light shingled tent roof, gold ball and cross.
  for(let i=0;i<8;i++){const a=(i+1)*PI/4,k=.84+.12*abs(sin(a+.5));t.quad(O(3.25,5,i),O(3.25,5,i+1),O(3.25,8.9,i+1),O(3.25,8.9,i),yel,1,k)
   t.tri(O(3.9,8.75,i),O(3.9,8.75,i+1),B.at(660,76.5,11.5),i%2?0xbdb795:0xc8c2a2,1,.95);t.quad(O(3.9,8.6,i),O(3.9,8.6,i+1),O(3.9,8.78,i+1),O(3.9,8.78,i),0xd9d5c4,1,.9)
   t.quad(O(.28,11.3,i),O(.28,11.3,i+1),O(.22,11.9,i+1),O(.22,11.9,i),0xa98d3c);for(const [r,h,R,H] of [[.22,11.9,.48,12.25],[.48,12.25,.4,12.6],[.4,12.6,.03,13]])t.quad(O(r,h,i),O(r,h,i+1),O(R,H,i+1),O(R,H,i),0xc2a23f,1,.85+.12*(i%2))}
  B.slab(659.95,660.05,76.45,76.55,13,14.4,0xb99d49);B.slab(659.95,660.05,76.1,76.9,13.75,13.86,0xb99d49);B.slab(659.95,660.05,76.25,76.75,14.05,14.14,0xb99d49)
  // White gutters' line and the plinth.
  B.slab(652.3,668.1,72.5,80.5,-1,.35,0x8d877b);B.slab(656.7,663.3,68.3,84.7,-1,.35,0x8d877b)
  // Parish hall: hipped wine roof, brown door and window.
  B.slab(650,658.6,48.6,55.2,-1,2.9,pale);B.roof(650,658.6,48.6,55.2,2.9,5,wine,{o:.7,hip:2.6,edge:0x54262a})
  // Timber sheds with low metal roofs between the hall and the road.
  B.slab(638.5,648.6,45,50,-1,2.6,0x5d302a);B.roof(638.5,648.6,45,50,2.6,3.7,0x6a5a5b,{o:.4,gable:0x5d302a});B.slab(641,646.5,41.8,44,-1,1.3,0x5b4a3d,0x8f8d86);B.slab(649.2,650,43.6,44.8,-1,1.1,0x2d5b43)
  B.slab(668.4,669.4,62.8,63.5,-.6,1.5,0xc5c7c5)
 }
 const sq=(f,c,w,h,k)=>{if(!t.detail){f.face(c-w/2-.13,c+w/2+.13,h-.13,k+.13,.04,0xe3dfd0);f.face(c-w/2,c+w/2,h,k,.07,0x3b434b)}else f.face(c-.03,c+.03,h,k,.1,0xd8d5c8)}
 sq(facade(t,[656.8,68.4],[663.2,68.4],y+.15),3.2,1.2,1.7,3.1);sq(facade(t,[656.8,84.6],[656.8,80.4],y+.15),2.1,1,1.6,2.9)
 const g=3.25*cos(PI/8),e=3.25*sin(PI/8)
 for(const [a,b] of [[[660-e,76.5-g],[660+e,76.5-g]],[[660+g,76.5-e],[660+g,76.5+e]],[[660-g,76.5+e],[660-g,76.5-e]],[[660+e,76.5+g],[660-e,76.5+g]]])sq(facade(t,a,b,y+.15),e,1.15,6.9,8.2)
 const H=facade(t,[650,48.6],[658.6,48.6],y+.15),R=facade(t,[658.6,48.6],[658.6,55.2],y+.15);if(!t.detail){H.face(4.6,6,0,2.3,.05,0x4b3225);R.face(3.6,4.7,0,2.3,.05,0x4b3225);R.face(1.4,2.5,1,2.2,.05,0x3b434b)}
 const Q=facade(t,[668,73],[672.4,73],y+.15),V=facade(t,[672.4,73],[672.4,80],y+.15)
 if(t.detail){for(const f of [Q,V])for(let i=0;i<=5;i++)f.face(f.L*i/5-.05,f.L*i/5+.05,.15,3,.07,0x6b4d35);for(const f of [Q,V])f.face(0,f.L,2.2,2.28,.07,0x6b4d35)
  for(const h of [.5,1])fence(t,[P(669,70.6),P(674.5,70.6)],{h:1,color:0xbfc2c0,post:5})}
 // Small columnar thujas around the walls.
 for(const [s,d] of [[655.3,67.4],[658,66.6],[664.6,67.6],[665.2,70],[668,71],[671,70],[676,71.4],[680,72],[684,72.6],[688,73.4]])thuja(t,P(s,d),1.9+.5*noise(s,d),.3,0x33452f)
}
// Town sign: a concrete fork carrying two rows of letters (221-227 s).
function townSign(t){
 if(t.detail)return
 const c=[688,10.2],bu=[-.72,-.694],y=t.ground(...P(...c)),w=0xc4c2b9
 // f runs from the blue end to the yellow one, as read from the road past the sign.
 const u=[-bu[0],-bu[1]],f={pt:(l,h,e)=>{const [x,z]=P(c[0]+u[0]*l+u[1]*e,c[1]+u[1]*l-u[0]*e);return [x,y+h,z]}}
 const bar=(l,h,r,H,a,b,e,col)=>{for(const k of [-e,e])t.quad(f.pt(l,h,k),f.pt(r,H,k),f.pt(r,H+b,k),f.pt(l,h+a,k),col,1,k<0?.86:.96)
  t.quad(f.pt(l,h+a,-e),f.pt(r,H+b,-e),f.pt(r,H+b,e),f.pt(l,h+a,e),col,1,1);t.quad(f.pt(l,h,-e),f.pt(r,H,-e),f.pt(r,H,e),f.pt(l,h,e),col,1,.6)
  for(const [m,M,n] of [[l,h,a],[r,H,b]])t.quad(f.pt(m,M,-e),f.pt(m,M,e),f.pt(m,M+n,e),f.pt(m,M+n,-e),col,1,.8)}
 for(const l of [-.8,0,.8])bar(l-.5,-.2,l+.5,-.2,.85,.85,l?.5:.75,w)
 bar(-.5,.6,.55,.6,1.5,1.5,.45,w);bar(-3.5,3.15,.1,1.75,.35,.95,.32,w);bar(-.3,1.75,2.3,2.25,.95,.3,.32,w)
 const blue=0x6f8fb3,gold=0xc3bd94
 bar(-3.7,3.55,.0,3.55,.12,.12,.12,blue);bar(-3.2,3.3,-2.8,3.3,.3,.3,.1,blue);bar(-.1,2.55,2.9,2.55,.1,.1,.12,gold)
 const word=(str,l,r,h,H,col,bold)=>{for(const e of [-.04,.04])text(t,f,str,l,r,h,H,e,col,bold);bar(l,h,r,h,.05,.05,.09,col)}
 word('Н',-3.65,-2.75,3.72,4.95,blue,.065);word('овий',-2.75,-.05,3.72,4.35,blue,.085);bar(-.55,4.45,-.2,4.5,.09,.09,.08,blue)
 word('Р',-.1,.85,2.1,3.75,gold,.05);word('озділ',.7,2.9,2.67,3.2,gold,.085)
}
// Slewing tower crane, yard floodlight mast and rusty cement silo (179-184 s).
function crane(t){
 if(t.detail)return
 const s=196,d=-52,y=t.ground(...P(s,d)),B=solid(t,y),c=0x3c302b,T=(a,b,r=.09)=>tube(t,B.at(...a),B.at(...b),r,c,3)
 const lattice=(r,h,H,n)=>{for(const a of [-r,r])for(const b of [-r,r])T([s+a,d+b,h],[s+a,d+b,H],.1)
  for(let i=0;i<n;i++){const k=h+(H-h)*i/n,K=h+(H-h)*(i+1)/n,g=i%2?1:-1;T([s-g*r,d+r,k],[s+g*r,d+r,K],.06);T([s-g*r,d-r,k],[s+g*r,d-r,K],.06);T([s+r,d-g*r,k],[s+r,d+g*r,K],.06);T([s-r,d-g*r,k],[s-r,d+g*r,K],.06)}}
 lattice(1.9,0,4,2);lattice(1.05,4,23.5,13)
 for(const a of [-1.05,1.05])for(const b of [-1.05,1.05])T([s+a,d+b,23.5],[s+a*.3,d+b*.3,27],.09)
 for(const h of [14.6,20.3])B.slab(s-1.7,s+1.7,d-1.7,d+1.7,h,h+.12,c);B.slab(s-1.5,s+1.5,d-1.4,d+1.9,15.4,17.6,0x352c29);B.slab(s-.6,s+.6,d-.6,d+.6,26.8,27.4,c)
 // Jib slightly raised along the road, counterweight arm, stay ropes.
 const e=[.985,.17],j=(l,o,h)=>[s+e[0]*l-e[1]*o,d+e[1]*l+e[0]*o,h],H=l=>18.6-l*.035
 for(const o of [-.55,.55])T(j(1,o,H(0)),j(26,o*.5,H(26)),.08);T(j(1,0,H(0)+1.1),j(25,0,H(26)+.5),.08)
 for(let i=0;i<14;i++){const a=1+i*1.8,b=a+.9,m=a+1.8;for(const o of [-.5,.5]){T(j(a,o,H(a)),j(b,0,H(b)+1-.02*b),.045);T(j(b,0,H(b)+1-.02*b),j(m,o,H(m)),.045)}}
 T(j(-1,0,19),j(-6.5,0,20),.16);B.slab(s-7.4,s-6.2,d-1.9,d-.5,19.3,20.5,c)
 for(const l of [13,25])T([s,d,27],j(l,0,H(l)+1),.035);T([s,d,27],j(-6.5,0,20.2),.035)
 const k=j(15,0,0);T([k[0],k[1],H(15)],[k[0],k[1],9.5],.04);T([k[0]+.4,k[1],H(15)],[k[0]+.1,k[1],9.5],.04);B.slab(k[0]-.4,k[0]+.4,k[1]-.3,k[1]+.3,8.6,9.5,0x3c302b)
}
function mast(t){
 if(t.detail)return
 const s=170.2,d=-27.6,y=t.ground(...P(s,d)),B=solid(t,y),H=17
 for(let i=0;i<6;i++)tube(t,B.at(s,d,i?2+(i-1)*2.9:-.2),B.at(s,d,2+i*2.9),.42-.03*i,i%2?0xbcb8ae:0x6a3a30,8,.42-.03*(i+1))
 B.slab(s-1.1,s+1.1,d-1.1,d+1.1,H-.9,H-.78,0x3f3a37);for(const a of [-1.1,1.1]){for(const b of [-1.1,1.1])tube(t,B.at(s+a,d+b,H-.8),B.at(s+a,d+b,H+.3),.04,0x3f3a37,3);tube(t,B.at(s+a,d-1.1,H+.25),B.at(s+a,d+1.1,H+.25),.04,0x3f3a37,3);tube(t,B.at(s-1.1,d+a,H+.25),B.at(s+1.1,d+a,H+.25),.04,0x3f3a37,3)}
 for(const [a,b,h] of [[.7,.5,.6],[-.6,.7,.5],[.3,-.6,1.1]])B.slab(s+a-.35,s+a+.35,d+b-.3,d+b+.3,H+h-.3,H+h+.35,0x33302f);tube(t,B.at(s,d,H),B.at(s,d,H+2.6),.03,0x55504c,3)
 for(let h=1;h<H-1;h+=.9)B.slab(s-.62,s-.58,d-.2,d+.2,h,h+.05,0x4a403b)
 tube(t,B.at(s-.6,d-.2,.5),B.at(s-.6,d-.2,H-.8),.025,0x4a403b,3);tube(t,B.at(s-.6,d+.2,.5),B.at(s-.6,d+.2,H-.8),.025,0x4a403b,3)
}
function silo(t){
 const s=131,d=-31,y=t.ground(...P(s,d)),B=solid(t,y),c=0x4b3630
 if(t.detail){for(let h=1;h<7.4;h+=.35)B.slab(s-1.22,s-1.19,d-.2,d+.2,h,h+.04,0x6a5047);return}
 for(const a of [-.75,.75])for(const b of [-.75,.75])tube(t,B.at(s+a,d+b,-.3),B.at(s+a,d+b,3.6),.09,0x3b2c28,4)
 tube(t,B.at(s,d,.4),B.at(s,d,3.6),.8,0x3f2e2a,10,.95);tube(t,B.at(s,d,3.6),B.at(s,d,7.6),1.03,c,12);for(const h of [3.55,5.5,7.5])tube(t,B.at(s,d,h),B.at(s,d,h+.1),1.08,0x372824,12)
 for(let i=0;i<8;i++)t.tri(B.at(s+1.03*cos(i*PI/4),d+1.03*sin(i*PI/4),7.6),B.at(s+1.03*cos((i+1)*PI/4),d+1.03*sin((i+1)*PI/4),7.6),B.at(s,d,7.9),0x55413a)
 tube(t,B.at(s+.2,d+1.3,0),B.at(s+.2,d+1.3,7.9),.06,c,5);tube(t,B.at(s+.2,d+1.3,7.9),B.at(s+.2,d,7.95),.06,c,5)
 // Low slate roofs of the yard behind it.
 B.slab(135,143,-41,-35,-1,1.8,0x6a655c);B.roof(135,143,-41,-35,1.8,3.1,0x77756f,{o:.5,gable:0x6a655c});B.slab(123,129,-44,-38,-1,2.2,0x8b877d,0x6c6963)
}
// Mobile operator's pole behind the hangar.
function antenna(t){
 if(t.detail)return
 const s=127,d=-62,y=t.ground(...P(s,d)),B=solid(t,y);tube(t,B.at(s,d,-.2),B.at(s,d,27),.42,0x77736d,8,.24)
 for(const [h,H] of [[22.6,24.8],[25.2,27.6]])for(let i=0;i<3;i++){const a=i*2.09;const x=s+.75*cos(a),z=d+.75*sin(a);B.slab(x-.17,x+.17,z-.17,z+.17,h,H,0x6d6a67);tube(t,B.at(s,d,h+1),B.at(x,z,h+1),.05,0x55514d,3)}
}
function pylon(t){
 if(t.detail)return
 const s=930,d=-62,y=t.ground(...P(s,d)),B=solid(t,y),r=h=>h<24?3.1-h*.088:.98-(h-24)*.055,c=0x4a4c4d
 const T=(a,b,w)=>tube(t,B.at(...a),B.at(...b),w,c,3),L=[0,7,13,18,22,26,30,34,38]
 for(let i=1;i<L.length;i++){const a=r(L[i-1]),b=r(L[i]);for(const [u,v,U,V] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){T([s+u*a,d+v*a,L[i-1]],[s+u*b,d+v*b,L[i]],.13);T([s+u*a,d+v*a,L[i-1]],[s+U*b,d+V*b,L[i]],.07);T([s+U*a,d+V*a,L[i-1]],[s+u*b,d+v*b,L[i]],.07)}}
 for(const [h,l] of [[25,4.2],[29.5,5.4],[34,3.6]])for(const g of [-1,1]){T([s,d+g*.6,h+1.1],[s,d+g*l,h],.08);T([s,d+g*.6,h],[s,d+g*l,h],.08)}
}
// Shop direction boards on a single post: seen at 194 and 215 s.
function atb(t,s,d,lines){
 if(t.detail)return
 const o=P(s,d),y=t.ground(...o);tube(t,[o[0],y-.1,o[1]],[o[0],y+2.35,o[1]],.07,0x2e2f31,6)
 box(t,o,N,1.45,.12,2.3,3.05,0x2b2d30);box(t,o,N,1.45,.13,3.02,4.05,0xe2e2dd)
 const f=facade(t,[s-.02,d+.72],[s-.02,d-.72],y);text(t,f,'АТБ',.2,1.35,3.42,3.93,.07,0xb3262b,.14);text(t,f,'МАРКЕТ',.2,1.3,3.12,3.32,.07,0x35373a,.11);text(t,f,lines,.12,1.36,2.53,2.83,.07,0xe5e5e0,.1)
}
// Roadside clutter of the cafe yard.
function yard(t){
 const Y=(s,d)=>t.ground(...P(s,d))
 // Picket fence, lanterns on white posts, young conifers in front of it.
 fence(t,[P(76,8.7),P(92,8.9),P(108,9.3),P(109,22)],{type:'solid',h:1.75,color:0x5b534b,postColor:0x453e38})
 if(!t.detail){
  for(const s of [77,86.5,96,105.5]){const o=P(s,8),y=Y(s,8);tube(t,[o[0],y,o[1]],[o[0],y+4.6,o[1]],.06,0xb9b6ad,5);tube(t,[o[0],y+4.55,o[1]],[o[0],y+4.9,o[1]],.12,0x45413d,7,.42);tube(t,[o[0],y+4.9,o[1]],[o[0],y+5.05,o[1]],.42,0x5b5651,7,.2)}
  for(let s=79;s<106;s+=3.2)box(t,P(s,7.6),S,.16,.16,-.2,.85,s%2<1?0xb5b2a8:0xa9a69b)
  // Hipped timber hall left of the house, green sheet roof.
  const y=Y(76,22),B=solid(t,y);B.slab(70,84,19,27.5,-1,2.5,0x40332b);B.roof(70,84,19,27.5,2.5,4.9,0x3d5044,{o:1.2,hip:4.2,edge:0x2c3a31});B.slab(72,72.8,24.6,25.4,3.6,5.8,0x6f4a3f)
  // Advertising panels behind a low rail; lettering is not legible on the footage.
  for(const s of [64,68.5,73])box(t,P(s,9),S,.12,.12,-.2,1.1,0x77736b);for(const h of [.45,.95])box(t,P(68.5,9),S,9.2,.07,h,h+.1,0x77736b)
  box(t,P(71.5,9.5),S,4.6,.08,.55,2.2,0xc8cec6);box(t,P(71.5,9.5),S,4.65,.1,.55,.72,0x3d7a53);box(t,P(71.5,9.5),S,4.65,.1,2.06,2.2,0x3d7a53);box(t,P(71.5,9.45),S,2.6,.1,1.2,1.55,0x5d7f68)
  box(t,P(63,9.6),S,5.6,.08,.4,1.95,0x6a6c66);box(t,P(63,9.6),S,5.7,.1,1.75,2.05,0xb59b37);for(const a of [-1.9,0,1.8])box(t,P(63+a,9.5),S,1.3,.08,.75,1.5,a?0x9da19c:0xb59b37);box(t,P(63,9.6),S,5.7,.1,.3,.5,0x39466b)
  // Fuel price display on a post at the end of the fence.
  const o=P(112,9.6),f=facade(t,[111.8,10.6],[111.8,8.6],Y(112,9.6)),g=Y(112,9.6);tube(t,[o[0],g,o[1]],[o[0],g+3.4,o[1]],.12,0x6b6d6c,6);box(t,o,N,2,.3,3.2,4.9,0x25292b);f.face(.1,1.2,3.35,4.45,.03,0x3fae57);f.face(.1,1.9,4.5,4.8,.03,0xb4b53f);f.face(1.3,1.9,3.5,4.3,.03,0xb9c4c8)
 }
 spruce(t,P(82.5,8),3.3,1.15,0x38493a,.25);spruce(t,P(93,7.9),3.2,1.1,0x33443a,.2)
 for(const [s,d,h] of [[106,12,6.5],[111,15,7],[113.5,19,6],[103,24,7]])spruce(t,P(s,d),h,h*.22,0x3a4b3a)
}
// Sunken lawn with a bare hedge of weeds under the trees.
const W=[] // the foremost trees, drawn with fine twigs in the near pass
for(const [s,d,h,r] of [[49,-10.5,13,3.9],[103.5,-14,9,2.3],[177.5,14,11.5,2.6],[598,-17.5,14,5.2]])W.push([...P(s,d),h,r])
// The rest: s, d, height, crown radius.
const rest=[[36,-13.5,11.5,2.9],[92.5,-11.8,9,2],[192.5,20,11.5,2.6],[446,12.4,13,2.8],[460,12,13.5,3.2],[478,12.2,14,4],[492,12,12.5,3],[28,-10,11,2.8],[41,-9.8,12,2.7],[85,-12,8.5,1.8],[88.5,-14.5,9.5,2],[95.5,-15.5,9.5,2],[99.5,-13,8.6,1.8],[107.5,-12.6,9,1.9],[113,-15,8,1.8],
 [158,16,10,2.4],[168,15,10.5,2.5],[201,24,11.5,2.6],[182.5,25.5,6,2.4],[189,25,6.6,3],[198,25.3,6.6,3.3],[206,25.5,7.5,3.9],[224,33,7,2.6],
 [229,12.5,12,2.4],[240,12.7,13,2.6],[252,12.2,12,2.4],[264,12.6,13.3,2.6],[277,12.5,12,2.4],[291,12.6,12.6,2.5],[303,-12,9.5,2.3],[307,-14,10,2.4],[311,-12.4,9,2.1],
 [381,16.5,14.5,4.6],[452,13.6,12.5,2.6],[468,13.2,12.8,2.7],[485,13.4,12,2.5],[502,12.6,12,2.4],[515,14,9,2.6],[527,17,8.5,2.5],[541,13,10,2.7],[549,16,9,2.5],[572,13,11,2.6],[580,16.5,11.5,2.9],[712,52,14,5],[752,-19,12.5,3.9]]
// Everything along one stretch: [from, to, draw].
const stretch=(a,b,draw)=>at((a+b)/2,0,draw)
export default {id:'s12',
route:[P(21,0),P(171.6,0),P(354,0),P(558,0),P(707,0)],pave:false,
trees:W,
buildings:[
 {at:P(100,-38),draw:hangar},
 {at:P(94,30),draw:cafe},
 {at:P(95,19),draw:arbour},
 {at:P(153,-40),draw:pavilion},
 {at:P(163.5,-30.5),draw:gateHut},
 {at:P(190,50),draw:towerHouse},
 // the other half of the tower house outline is hidden below
 {at:P(280,-55),draw:workshop},
 {at:P(480,50),draw:market},
 {at:P(630,-48),draw:depot},
 // works behind the gate, grey precast, partly seen at 180-182 s
 {at:P(152,-100),floors:2,storey:3.7,plinth:.6,wall:0x94918a,base:0x7d7a73,trim:0x7f7c75,roofColor:0x5a5854,face:P(60,-100),front:'WWsWWWdWWWsWWWWW',back:'WWWWWWWWWWWWWWWW',end:'.W.'},
 // white shed left of the cafe, 176 s
 {at:P(78,52),draw(p,t){if(t.detail)return;const y=top(t,p),B=solid(t,y);B.slab(70,87,47,59,-1,4.2,0xc3c4c2);B.roof(70,87,47,59,4.2,5.8,0xb4b7b6,{o:.5,gable:0xc3c4c2,edge:0x8b8d8c})}},
 {at:P(28,35.5),floors:1,storey:3,plinth:.2,wall:0xb9b7ae,roofColor:0x6b6965,front:'wdw',back:'...',end:'.'},
 {at:P(31,51),floors:1,storey:2.5,plinth:.1,wall:0xa7a49a,roofColor:0x6b6965,front:'d',back:'.',end:'.'},
 {at:P(96.5,-69),floors:1,storey:3,plinth:.2,wall:0xa7a49a,roofColor:0x6b6965,front:'dw',back:'..',end:'.'},
 // sheds behind the thicket on the right, only glimpsed between branches
 {at:P(420,-87),floors:1,storey:4.5,plinth:.3,wall:0x8f8c84,roofColor:0x5a5854,front:'WWdWWWdWWW',back:'..........',end:'.'},
 {at:P(475,-80),floors:1,storey:5,plinth:.3,wall:0x99958b,roofColor:0x5a5854,front:'WWWdWW',back:'......',end:'.W.'},
 {at:P(530,-60),floors:2,storey:3.4,plinth:.4,wall:0xa5a298,roofColor:0x5a5854,front:'WdWWW',back:'.....',end:'.W.'},
 {at:P(593,-80),floors:1,storey:5.5,plinth:.3,wall:0x928e85,roofColor:0x5a5854,front:'WWdWWW',back:'......',end:'.WW.'},
 {at:P(401,71),floors:1,storey:2.6,plinth:.1,wall:0x8d877b,roofColor:0x5a5854,front:'d',back:'.',end:'.'}
],
hide:[P(207,50)],
props:[
 // Muddy shoulders, mown verge, trodden or asphalted path on the left.
 ...[[21,135],[135,250],[250,365],[365,480],[480,595],[595,707]].map(([a,b])=>stretch(a,b,t=>{
  const gapL=[[52,70],[139,154],[346,364],[694,722]],gapR=[[56,77],[165,179],[508,520],[664,692]]
  const cut=(g,f)=>{let s=a;for(const [l,r] of g){if(r<=a||l>=b)continue;if(l>s)f(s,l);s=max(s,r)}if(s<b)f(s,b)}
  const e=min(b,697);cut([[346,364]],(l,r)=>cover(t,l,min(r,e),3.7,4.9,.16,mud,3,2));cover(t,a,e,-3.7,-5.3,.16,mud,3,2)
  cut(gapL,(l,r)=>{const yardSide=l>=70&&r<=139;cover(t,l,r,yardSide?4.8:4.5,8.3,.185,yardSide&&l<109?wet:turf,4,2,1)
   if(r<140)return
   cover(t,l,r,8.2,9.6,.2,asphalt,4,2);cover(t,l,r,9.5,13,.17,[...turf,...dry],4,2)})
  cut(gapR,(l,r)=>{cover(t,l,r,-5,-8.4,.185,[...turf,dry[0]],4,2,-1);cover(t,l,r,-8.3,-13,.15,dry,4,2.5)})
  reeds(t,max(a,139),b,4.9,8,.16,{color:[0x76804a,0x67743f,0x868650],rate:.7,core:0,wide:.06,near:1.2});reeds(t,a,b,-5.3,-8,.2,{color:[0x6f774a,0x7d7650,0x8b8058],rate:.7,core:0,wide:.06,near:1.4})
 })),
 // Lane mouths with standing water.
 at(66,-12,t=>{cover(t,56,77,-4,-9,.19,mud,3,2);cover(t,60,74,-9,-24,.19,mud,3,3);for(const q of [[60,-5.6,2.6,1],[66,-7,3.4,.9],[70,-5.2,1.8,.6],[63,-10,1.5,.7],[74,-6.2,1.6,.5]])puddle(t,...q)
  cover(t,50,72,4,7,.19,wet,3,2);cover(t,77,121,-19.9,-21.8,.2,[0x8b877e,0x827e75],3,2)}),
 at(171,-12,t=>{cover(t,163,181,-4,-8,.19,mud,3,2);cover(t,167,177,-8,-26,.19,mud,3,3);for(const q of [[168,-6.2,2,.7],[174,-7.4,2.6,.8],[171,-11,1.4,.9],[103,-5.3,2.2,.5],[108,-5.5,3,.45],[135,-5.6,3.2,.6]])puddle(t,...q)
  cover(t,137,156,4,10,.19,wet,3,2)}),
 at(354,9,t=>{cover(t,345,366,2.6,7.5,.2,asphalt,3,2);cover(t,349,363,7,11,.18,asphalt,3,2)
  // Sand and a round town board at the corner, overturned brick plinth of a former sign.
  if(!t.detail){const o=P(362,10.5),y=t.ground(...o);tube(t,[o[0],y,o[1]],[o[0],y+2.2,o[1]],.05,0x5c3b2e,5);tube(t,[o[0],y+2.15,o[1]],[o[0],y+.2,o[1]],.01,0xffffff,3)
   const f=facade(t,[361.9,10.5],[361.9,9.5],y);for(let i=0;i<14;i++){const a=i*PI/7,b=a+PI/7;t.tri(f.pt(0,2.5,0),f.pt(.48*cos(a),2.5+.48*sin(a),0),f.pt(.48*cos(b),2.5+.48*sin(b),0),0xc9cbc8)}f.face(-.3,.3,2.4,2.62,.03,0x4f83a0)
   const B=solid(t,t.ground(...P(376,12)));B.slab(374,378.4,11.4,13,-.5,1,0x9b8780);B.slab(374.1,378.3,11.35,13.05,.55,.8,0xb3aaa2);B.slab(373.6,378.8,11.1,13.3,1,1.22,0x55524e);B.slab(381,385,8.8,10.2,.1,.32,0x66635e)}
  sign(t,P(349,8.5),NW,{shape:'triangle',h:2.3,size:.9})}),
 at(677,-12,t=>{cover(t,662,694,-4,-9,.19,wet,3,2);cover(t,671,686,-9,-30,.19,mud,3,3);for(const q of [[670,-6.4,4,1.2],[679,-7.6,4.5,1],[676,-11,2.2,1],[686,-6.2,2,.7]])puddle(t,...q)
  if(!t.detail)for(const [s,d] of [[691,-12],[697,-12.3],[703,-12.1]])box(t,P(s,d),S,5.6,.5,-.1,.75,0x57534d)}),
 // Hangar fence on a dark brick base, gate canopy, paved pad, low panel.
 at(104,-25,t=>{
  fence(t,[P(75,-62),P(75,-25),P(120.5,-25),P(120.5,-52)],{type:'solid',h:2.3,base:0,color:0x6e5130,postColor:0x5f4629})
  if(!t.detail){for(const [a,b,c,d] of [[75,-43,0,37],[97.7,-25,45.5,0],[120.5,-38,0,27]])box(t,P(a,b+(c?.12:0)),c?S:N,c||d,c?.16:.34,-.4,.62,0x52382f)
   const B=solid(t,t.ground(...P(113,-24)));for(const a of [111.4,114.6])B.slab(a-.1,a+.1,-24.6,-24.4,-1,2.4,0x3f3027);B.slab(111.6,114.4,-24.95,-24.85,0,2.2,0x4a392e);B.roof(111.2,114.8,-26.3,-23.4,2.3,3.5,0x6a4b35,{axis:1,o:.4,gable:0x8c7448})}
  cover(t,121.5,132,-10.5,-24.5,.19,[0x86887f,0x8d8f86,0x7d7f77],2,2);if(!t.detail)box(t,P(128,-9.4),S,2.4,.1,0,1.2,0x473630)
  reeds(t,77,128,-22.3,-24.6,.5,{rate:.5,core:0});reeds(t,22,56,-8,-22,.45,{rate:.45,core:0,color:[0x857350,0x77684a,0x8f7c55,0x6d5a41]})
  const o=P(83,-9.6),y=t.ground(...o),f=facade(t,[82.94,-8.75],[82.94,-10.45],y)
  if(!t.detail){tube(t,[o[0],y,o[1]],[o[0],y+3.3,o[1]],.07,0xa3a5a3,6);box(t,o,N,1.7,.1,3.2,5.4,0xd9dbd8);f.face(0,1.7,4.5,5.4,.06,0x454f86);text(t,f,'←900',.1,1.6,4.75,5.2,.09,0xe4e6e6,.1);f.face(.2,1.5,3.95,4.28,.06,0xb9705a);f.face(.35,1.35,4.02,4.2,.08,0x6a5f8e);for(let i=0;i<4;i++)f.face(.16+i*.36,.44+i*.36,3.4,3.68,.06,0x7fa3bd)}
  sign(t,P(97,-7.6),NW,{h:2.3,size:.85,color:0x31589c});if(!t.detail){const g=facade(t,[96.93,-7.3],[96.93,-7.9],t.ground(...P(97,-7.6)));t.tri(g.pt(-.0,2.03,0),g.pt(.6,2.03,0),g.pt(.3,2.58,0),0xdfe1dd);g.face(.27,.34,2.1,2.4,.02,0x2c2f33)}
 }),
 ...[[0,140],[140,330],[330,500],[500,800]].map(([a,b])=>stretch(a,b,t=>{for(const q of rest)if(q[0]>=a&&q[0]<b)big(t,...q)})),
 at(92,10,yard),
 at(126,-62,antenna),at(131,-31,silo),at(170,-27,mast),at(196,-52,crane),at(690,10,townSign),at(660,70,church),at(706,-10,pylon),
 // Wires and braced wooden poles by the works gate.
 at(141,-14,t=>{const a=P(139,-13.6),b=P(127,-50),c=P(121,12.6);for(const [o,q] of [[a,[142.5,-16.4]],[b,[130.5,-49]]]){pole(t,o,{h:8.6,color:0x5f574d});if(!t.detail){const e=P(...q);tube(t,[o[0],t.ground(...o)+7.4,o[1]],[e[0],t.ground(...e)-.1,e[1]],.13,0x5a5549,6)}}
  pole(t,c,{h:8.8});wires(t,[c,a,b],{h:8.3,count:3,gap:.28})
  shrub(t,P(131.5,-12.8),6.6,3.1,0x50463d);shrub(t,P(133.5,-13.6),4.6,2.4,0x574b40);shrub(t,P(100,-12),4.5,1.9,0x574b40);shrub(t,P(106,-10.5),2,1.3,0x5d4e42);shrub(t,P(124,-29),3.4,1.9,0x574b40);shrub(t,P(147,-27),4,2,0x574b40)}),
 // Reeds and tall dry grass on the right.
 at(154,-10,t=>{reeds(t,129,141,-7.2,-12.5,2.7,{rate:2.6,near:1.2,wide:.026});reeds(t,122,166,-14,-26,.9,{rate:.35,core:.5});reeds(t,179,236,-8.4,-14.5,1,{rate:.8,core:.55})
  // Orchard behind a low wire fence in front of the workshop.
  for(let i=0;i<22;i++)stem(t,181+i*2.7,-20-10*noise(i*3.1,2),4.6+1.6*noise(i,5),2.3,0x4d443d,26)
  fence(t,[P(179,-17.5),P(244,-17.5)],{type:'mesh',h:1.2,color:0x4c4742})}),
 at(260,-28,t=>{cover(t,181,335,-13,-44,.13,dry,9,8)}),
 at(290,-12,t=>{reeds(t,236,335,-8.2,-15.5,1.75,{rate:.75,near:.5,wide:.06});for(let s=246;s<330;s+=6.5)stem(t,s,-19-7*noise(s,3),6+3*noise(s,1),2,0x574c44,26)
  atb(t,248,-10,'1,5км←')
  const o=P(264,-9.3);sign(t,o,NW,{shape:'triangle',h:2.1,size:.9,color:0x7a4a33})}),
 // Thicket up to the road on the right, 196-214 s.
 at(385,-15,t=>thicket(t,335,436,-10,-24,11,2.7)),at(486,-15,t=>thicket(t,437,506,-10.5,-24,10.5,2.7)),at(545,-15,t=>{thicket(t,521,575,-11,-24,9.5,3);reeds(t,521,664,-8.3,-12.5,1.25,{rate:.7,near:.5,color:[0x8f7b56,0x7d6a4b,0x6a5240,0x9b8862]})}),
 at(620,-25,t=>{cover(t,576,662,-13,-40,.13,dry,9,7)}),
 at(620,-13,t=>{for(let s=576;s<661;s+=3)shrub(t,P(s,-10.8-6*noise(s*2,1)),1.9+1.7*noise(s,7),1.6,0x59443a);for(let s=592;s<662;s+=7)stem(t,s,-22-6*noise(s,2),7+3*noise(s,4),2.1,0x574c44,28)
  for(let s=646;s<662;s+=4)stem(t,s,-26-4*noise(s,2),10,2.6,0x554a42,36)
  // Slippery road ahead, with plates.
  const o=P(613,-8.4),y=t.ground(...o);sign(t,o,NW,{shape:'triangle',h:3,size:1.1})
  if(!t.detail){box(t,o,N,.72,.05,1.75,2.35,0xdcddd8);box(t,o,N,.95,.05,1.2,1.68,0xdcddd8);const f=facade(t,[612.95,-7.9],[612.95,-8.9],y);for(let i=0;i<3;i++){const a=i*PI/3,c=.2*cos(a),d=.2*sin(a);t.quad(f.pt(.5-c,2.05-d,.03),f.pt(.5-c+.04,2.05-d+.03,.03),f.pt(.5+c+.04,2.05+d+.03,.03),f.pt(.5+c,2.05+d,.03),0x3a5c96)}text(t,f,'5 км',.24,.84,1.32,1.56,.03,0x2c2f33,.1);for(const l of [.1,.9]){f.face(l-.02,l+.02,1.28,1.5,.03,0x2c2f33);t.tri(f.pt(l-.07,1.48,.03),f.pt(l+.07,1.48,.03),f.pt(l,1.6,.03),0x2c2f33)}f.face(.42,.6,2.88,2.95,.06,0x2c2f33)}}),
 at(740,-16,t=>thicket(t,728,764,-11,-21,7.5,2.6,3.6)),
 // Left: orchard with limed trunks and dark thujas before the tower house.
 at(165,25,t=>{
  for(const [s,d] of [[158,16],[168,15],[177.5,14],[182.5,25.5],[192.5,20],[190,26],[198,26.3],[201,24],[206,26],[224,33],[172,24]])lime(t,s,d)
  for(let i=0;i<16;i++){const s=157+i%8*3.3,d=21+(i>>3)*7+2*noise(i,1);stem(t,s,d,6.5+2*noise(i,2),2.4,0x51473f,30);lime(t,s,d,1,.12)}
  for(const [s,d,h] of [[152,33,8],[157,38,9],[162,35,8.5],[167,40,9],[172,37,8.5],[176,42,10],[159,46,10],[170,48,10]])cedar(t,s,d,h,h*.2)
  spruce(t,P(179.5,36),10.5,2.3,0x44523f,2.5);spruce(t,P(211.5,33.5),15.5,3.7,0x35463a,5);spruce(t,P(222,36.5),14,3.2,0x35463a,4.2)
  if(!t.detail)for(const [a,b,d,e] of [[180,196,26.9,27],[200,230,27,27.1]])for(let i=0;i<6;i++){const s=a+(b-a)*(i+.5)/6,k=d+(e-d)*(i+.5)/6;box(t,P(s,k),S,(b-a)/6,.22,-.2,.28,0xc9c8c0)}
  if(!t.detail)for(let s=156;s<228;s+=4)box(t,P(s,12),S,.1,.1,-.1,1.35,0x77746c)
  sign(t,P(152.5,6.6),S,{h:2.3,size:.8,color:0x8b8f90});sign(t,P(183,7.2),S,{h:2.6,size:.9,color:0x8b8f90})}),
 // Plantation behind a clipped hedge, 187-197 s.
 at(290,16,t=>{reeds(t,226,343,13.4,14.6,1.5,{color:[0x3a382d,0x453f33,0x33322a],rate:2.6,core:.75,wide:.09})
  for(let i=0;i<30;i++){if(i%3===1)continue;const s=231+i*3.9;cedar(t,s,16.5+2.6*noise(i*2.3,1),11+4*noise(i,3)+(s>300?1.5:0))}
  for(let i=0;i<15;i++)cedar(t,234+i*7.6,22+4*noise(i*1.7,4),13+4*noise(i,6))
  for(let i=0;i<50;i++)stem(t,212+i*2.4,14.4+(i%3)*2.5+3*noise(i*3.3,2),12.5+5*noise(i,8),2.9,[0x4d443c,0x564b42][i%2],40)}),
 at(330,18,t=>{for(const [s,d,h] of [[312,15.5,17],[319,14.8,18],[327,16,19.5],[333,14.5,17],[340,17,18.5],[346,20,15]])(s%2?fir:spruce)(t,P(s,d),h,h*.18,s%2?0x2d3a32:0x35443a,2.4)
  // Leaning birch at the corner.
  if(!t.detail){const a=P(337,12.6),b=P(341.5,12.9),y=t.ground(...a);tube(t,[a[0],y-.1,a[1]],[b[0],y+8.5,b[1]],.14,0xb9b7ae,6,.07);for(let i=0;i<26;i++){const k=.45+.5*i/26,c=i*2.4,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,l=1.6*(1.2-k);t.tri([x-.02,y+8.5*k,z],[x+.02,y+8.5*k+.05,z],[x+l*cos(c),y+8.5*k+1.1-.5*(i%3),z+l*sin(c)],0x6f5f58)}}}),
 // Beyond the junction: single arborvitaes, a spruce, then the dense grove.
 at(375,20,t=>{for(const [s,d,h] of [[365,26,10.5],[368.5,27.5,9],[375,25,8.6],[370,40,7.5],[386,24,9],[351,32,9]])cedar(t,s,d,h,h*.19,true)
  spruce(t,P(380.5,21.5),12.5,2.9,0x33433a,2);pole(t,P(387,8.9),{h:8.5,white:true,color:0x84817a});wires(t,[P(330,10.4),P(387,8.9),P(444,10)],{h:8.2,count:2})}),
 at(415,18,t=>{for(let i=0;i<14;i++)cedar(t,391+i*3.9,14.8+1.9*noise(i*2.9,3),10+3*noise(i*1.3,1),2.3,true)
  for(let i=0;i<22;i++)cedar(t,392+i%11*4.8,19.5+(i>10?5:0)+2*noise(i*1.9,5),11+3.4*noise(i,2),2.2)
  for(let i=0;i<7;i++)stem(t,393+i*7.7,13.6+noise(i,2),8.5,1.9,0x8a7f72,30);reeds(t,389,443,10.4,14.5,.8,{rate:.9,core:0})}),
 // Station yard: wet asphalt, shrubs on its edge, spruces in the courtyards.
 at(490,25,t=>{
  cover(t,447,536,19.5,43.5,.19,wet,4.5,4);cover(t,458,534,43.5,56.5,.2,[0x7a766e,0x6f6b64],4.5,4);cover(t,505,513,9,20,.2,asphalt,3,3)
  for(const [s,d,a,b] of [[470,24,4,1.2],[489,23,5,1],[512,27,3.5,1.3],[526,24,3,.8]])puddle(t,s,d,a,b)
  for(let s=445;s<503;s+=2.9)shrub(t,P(s,14.8+3.4*noise(s*2,3)),1+.8*noise(s,2),1,0x6b4f42);reeds(t,445,503,13,18.5,.95,{rate:1.1,core:0,color:[0x7d6349,0x8f7a58,0x6b5140]})
  for(const [s,d,h] of [[479,61,20],[497.5,61,17.5],[534,91,19],[540,95,15],[541,70,10],[550,62,11]])fir(t,P(s,d),h,h*.22,0x2b3a31,.8)
  sign(t,P(454,7.4),S,{shape:'triangle',h:2.6,size:.9,color:0x9a9c9a});sign(t,P(503,6.9),S,{h:3,size:.8,color:0x8b8f90})
  if(!t.detail){const B=solid(t,t.ground(...P(530,50)));for(const [s,d] of [[530.5,49],[534,51.5]]){B.slab(s-1.3,s+1.3,d-1.3,d+1.3,-.5,2.1,0x4b2f29);B.roof(s-1.3,s+1.3,d-1.3,d+1.3,2.1,3.3,0x5c2f30,{o:.4,hip:1.29})}B.slab(533,534.6,48.4,48.5,.9,1.7,0xc9cbc8)}
 }),
 at(545,20,t=>{for(let i=0;i<20;i++)stem(t,518+i*2.5,14+13*noise(i*2.7,1),6.5+2.5*noise(i,4),2.3,[0x5b4b40,0x4f463e][i%2],34);for(let s=514;s<566;s+=3)shrub(t,P(s,15+6*noise(s*1.7,2)),1.6+noise(s,3),1.4,0x5f4d40);reeds(t,507,600,10.5,15,.6,{rate:.7,core:0,color:[0x85795c,0x93866a,0x746a50]})}),
 // Birch grove before the church.
 at(620,20,t=>{cover(t,565,700,13,30,.13,[0x77705a,0x706a52,0x7b745e],8,6);
  atb(t,583,7.4,'СТУСА 3');pole(t,P(579,8.6),{h:7.5,color:0x6a655d})
  for(const [s,d,h] of [[588,15,14],[594,19,15],[601,14,14.5],[608,20,15.5],[616,15,14],[655,11.2,15],[671,14,12],[641,19,14],[647,27,13],[661,23,14.5],[664,30,13.5],[674,21,15],[669,35,13],[678,29,14],[652,35,13.5]])birch(t,P(s,d),h,h*.19)
  for(let i=0;i<32;i++)stem(t,584+i*3,23+16*noise(i*2.1,3),11.5+3.5*noise(i,1),2.5,0x6b5f58,34)
  for(const [s,d,h] of [[640,62,9],[645,68,10],[642,76,9],[652,92,10.5],[657,96,11],[664,95,10],[630,55,8],[690,92,10],[697,97,9]])fir(t,P(s,d),h,h*.2,0x2b3a31,.9)
  for(const [s,d] of [[676,90],[684,95],[650,98],[634,80],[668,99]])stem(t,s,d,13,2.6,0x857a70,44)
  reeds(t,600,690,12.5,22,.85,{rate:.5,core:0,color:[0x8d8270,0x9a8f7b,0x7e7360,0x857a66]})}),
 // Broken concrete heaped between the church and the road, 227-233 s.
 at(680,34,t=>{if(t.detail)return
  const R=dice(5,7);for(let i=0;i<70;i++){const s=664+30*R(),d=31+6*R(),h=(1-abs(s-682)/22)*(1-abs(d-34)/5)*2.2,o=P(s,d),a=R()*3.1,w=.5+1.1*R();box(on(t,t.ground(...o)+h*R()),o,[cos(a),sin(a)],w,w*.7,-.5,.35+.6*R(),[0x77746c,0x86837a,0x69665f,0x8f8b81][R()*4|0])}
  reeds(t,660,698,28,31,.9,{rate:.6,core:0,color:[0x8d8270,0x9a8f7b,0x7e7360]})
  for(const [s,d] of [[706,47],[722,66],[700,70]])shrub(t,P(s,d),.8,1.6,0x4b4238)})
]}
