// Survey 10:12-11:44 (612-704 s): side street past the abandoned five-storey block,
// right at the junction, up to the main road, then north-west out of town.
// Footprints are mapped. Storey heights, roof pitches, fence lines and the exact
// positions of trees and poles are estimates from the frames. House sides never
// seen from the car repeat the window pattern of the visible ones.
import {box,tube,pole,wires,fence,spruce,thuja,hedge,sign,shade} from '../props.js?v=sv1'
const {hypot,cos,sin,PI,abs,min,max}=Math
const line=p=>(s,off=0)=>{
 let i=1,L
 for(;;i++){L=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(s<=L||i===p.length-1)break;s-=L}
 const dx=(p[i][0]-p[i-1][0])/L,dz=(p[i][1]-p[i-1][1])/L
 return [p[i-1][0]+dx*s+dz*off,p[i-1][1]+dz*s-dx*off]
}
const street=[[-2992.84,603.07],[-3036.16,468.22]]
const climb=[[-3036.16,468.22],[-3145.08,504.26],[-3217.82,526.35]]
const main=[[-3217.82,526.35],[-3221,573.24],[-3224.98,598.81],[-3230.54,624.39],[-3236.9,647.25],[-3244.06,660.82],[-3257.57,680.97],[-3277.05,699.18],[-3292.16,712.35],[-3311.24,724.75],[-3328.33,732.89],[-3349.79,741.03],[-3396.3,753.04],[-3564.84,784.82],[-3705.56,810.01]]
// Distance along each road, then metres to the right (+) or left (-) of travel.
const A=line(street),B=line(climb),C=line(main)
const run=(f,a,b,off,n=1)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n,off))
const glass=[0x435059,0x52616a,0x39464e]
// Detached house. Rows of windows are named by compass side, ground floor first.
// clip: 1 gable, 0 hipped, between them a half-hipped end.
function house({wall,base=0x8b867b,roof=0x6b4a43,floors=1,storey=2.9,plinth=.7,ridge='E',clip=1,rise=.4,over=.5,
 N='w.w',S='w.w',E='w.w',W='w.w',frame=0xf0eee6,trim,attic=1,chimney=0x9a7059,gable=wall,dormer,band}){
 return (p,t)=>{
  const e=p.map((a,i)=>{const b=p[(i+1)%p.length];return [b[0]-a[0],b[1]-a[1]]}).reduce((a,b)=>hypot(...a)>hypot(...b)?a:b)
  let u=e.map(v=>v/hypot(...e));if(ridge==='E'?abs(u[0])<.7:abs(u[1])<.7)u=[-u[1],u[0]]
  const v=[-u[1],u[0]],ext=d=>{const q=p.map(a=>a[0]*d[0]+a[1]*d[1]);return [min(...q),max(...q)]}
  const [a0,a1]=ext(u),[b0,b1]=ext(v),X=(a1-a0)/2,Z=(b1-b0)/2,ma=(a0+a1)/2,mb=(b0+b1)/2
  const g=p.map(a=>t.ground(...a)),y=max(...g),low=min(...g)-y-.6,H=plinth+floors*storey,R=Z*2*rise
  const P=(a,b,h)=>[u[0]*(ma+a)+v[0]*(mb+b),y+h,u[1]*(ma+a)+v[1]*(mb+b)]
  const sides=[[u,X,Z,1,0],[[-u[0],-u[1]],X,Z,-1,0],[v,Z,X,0,1],[[-v[0],-v[1]],Z,X,0,-1]]
  const rows={N,S,E,W}
  for(const [n,D,L,au,av] of sides){
   const key=abs(n[0])>abs(n[1])?(n[0]>0?'E':'W'):(n[1]>0?'N':'S')
   // q runs to the right as seen from outside
   const r=[-n[1],n[0]],ru=r[0]*u[0]+r[1]*u[1],rv=r[0]*v[0]+r[1]*v[1]
   const at=(q,h,d)=>P(au*(D+d)+ru*q,av*(D+d)+rv*q,h),k=.84+.1*abs(n[1])+.05*n[0]
   const face=(a,b,h,K,d,c,z=1)=>t.quad(at(a,h,d),at(b,h,d),at(b,K,d),at(a,K,d),c,1,k*z)
   const slab=(a,b,h,K,D1,c)=>{face(a,b,h,K,D1,c);t.quad(at(a,K,0),at(b,K,0),at(b,K,D1),at(a,K,D1),c);t.quad(at(a,h,0),at(b,h,0),at(b,h,D1),at(a,h,D1),c,1,.6);for(const q of [a,b])t.quad(at(q,h,0),at(q,K,0),at(q,K,D1),at(q,h,D1),c,1,.75)}
   if(!t.detail){
    face(-L,L,low,H,0,wall);face(-L,L,low,plinth,.05,base)
    if(band!=null)face(-L,L,H-.16,H,.05,band)
    if(au&&clip>0){const w=L*(1-clip);t.quad(at(-L,H,0),at(L,H,0),at(w,H+R*clip,0),at(-w,H+R*clip,0),gable,1,k)}
   }
   const win=(m,h,w,z)=>{
    if(!t.detail){face(m-w,m+w,h,h+z,.05,0x4b5254);return}
    face(m-w-.08,m+w+.08,h-.08,h+z+.08,.06,trim??frame);const c=w>.8?3:2
    for(let i=0;i<c;i++)face(m-w+.05+i*2*w/c,m-w-.05+(i+1)*2*w/c,h+.05,h+z-.05,.08,glass[(i+abs(Math.round(m*3)))%3])
    face(m-w-.12,m+w+.12,h-.14,h-.08,.16,0xcac5b9)
   }
   const plan=[].concat(rows[key])
   for(let f=0;f<floors;f++){
    const s=plan[min(f,plan.length-1)],w=2*L/s.length
    for(let i=0;i<s.length;i++){
     const m=-L+(i+.5)*w,h=plinth+f*storey;if(s[i]==='.')continue
     if(s[i]==='d'){if(!t.detail){face(m-.55,m+.55,plinth-.2,plinth+2,.06,0x5b473b);slab(m-1,m+1,low,plinth-.2,1.2,0x99958b);slab(m-1.1,m+1.1,plinth+2.3,plinth+2.42,1.3,roof)}continue}
     win(m,h+.85,s[i]==='W'?1.15:.6,1.4)
     if(s[i]==='b'&&!t.detail){slab(m-1.4,m+1.4,h-.05,h+.08,1,0x9b978d);for(const z of [.5,.95])slab(m-1.4,m+1.4,h+z,h+z+.05,1,0x4c4a48)}
    }
   }
   if(au&&attic&&clip>.3)for(let i=0;i<attic;i++)win((i-(attic-1)/2)*1.9,H+.45,.42,1)
   if(dormer===key){
    const w=2,T=H+2.5,K=H+3.6,d=(h)=>-(h-H)/R*D*.98
    if(!t.detail){face(-w,w,H-.1,T,.06,wall);t.tri(at(-w-.0,T,.06),at(w,T,.06),at(0,K,.06),wall,1,k)
     for(const q of [-w,w])t.quad(at(q,H,.06),at(q,T,.06),at(q,T,d(T)),at(q,H,0),wall,1,.72)
     for(const q of [-1,1])t.quad(at(q*(w+.45),T-.24,.6),at(0,K,.6),at(0,K,d(min(K,H+R))),at(q*(w+.45),T-.24,d(T)),roof,2,q>0?.95:.82)
     slab(-1.25,1.25,H-.1,H+.02,1,0x8e8a81);for(const z of [.45,.95])slab(-1.25,1.25,H+z,H+z+.05,1,0x3e3c3b)}
    else face(-.85,.85,H+.05,H+2.25,.08,frame),face(-.75,-.03,H+.12,H+2.15,.1,glass[0]),face(.03,.75,H+.12,H+2.15,.1,glass[1])
   }
  }
  if(t.detail)return
  const o=over,zo=Z+o,h0=H-o*R/Z,xo=X+o,inset=(1-clip)*Z,cl=h0+(H+R-h0)*clip,cz=zo*(1-clip)
  for(const s of [-1,1]){
   const top=q=>P(q*(xo-inset),0,H+R+.05),low1=q=>P(q*xo,s*zo,h0+.05),mid=q=>P(q*xo,s*cz,cl+.05),k=s*v[1]>0?.84:1
   t.quad(low1(-1),low1(1),top(1),top(-1),roof,2,k)
   if(clip>0)for(const q of [-1,1])t.tri(low1(q),mid(q),top(q),roof,2,k)
   else for(const q of [-1,1])t.tri(low1(q),P(q*xo,0,h0+.05),top(q),roof,2,.9)
   t.quad(low1(-1),low1(1),P(xo,s*zo,h0-.13),P(-xo,s*zo,h0-.13),shade(roof,.7))
   t.quad(low1(-1),low1(1),P(xo,s*Z,h0-.1),P(-xo,s*Z,h0-.1),0xa39d90,1,.6)
   if(clip>0&&clip<1)t.tri(mid(1).map((c,i)=>i===1?c:c),P(s*xo,-cz,cl+.05),P(s*(xo-inset),0,H+R+.05),roof,2,.9),t.tri(P(s*xo,cz,cl+.05),P(s*xo,-cz,cl+.05),P(s*(xo-inset),0,H+R+.05),roof,2,.9)
  }
  if(chimney!=null){const q=P(X*.35,Z*.12,0);box({...t,ground:()=>y},[q[0],q[2]],u,.8,.6,H+R*.5,H+R+.9,chimney,0x77736c)}
 }
}
const b=(x,z,o)=>({at:[x,z],draw:house(o)})
const dark=0x5f5d59,redRoof=0x733a36,orange=0x84513f,brick=0x80614f
const buildings=[
 // Abandoned block, 618-637 s. Empty windows, entrance under a tin canopy.
 {at:[-2991,503],floors:5,storey:3.1,plinth:1,wall:0xadaeab,base:0x8d8579,trim:0xa9a8a1,roof:'flat',roofColor:0x777672,parapet:.5,
  front:'wwwwwwwwwwwwwww',back:'wwwwwwwwwwwwwww',end:'ww..',frames:[0xd9d8d2,0xa9a8a1,0x8c8b85]},
 b(-2978,471,{wall:0x52796a,gable:0x52796a,base:0xb9b5a8,roof:dark,attic:2,rise:.5,W:'w.w',S:'w.w.w',N:'w.w.w',frame:0xe9e6da}),
 // Apartment block seen above the trees at 632-638 s.
 {at:[-3015,377],floors:6,wall:0xbdbab0,base:0x8f8b82,trim:0xa6a298,roof:'flat',front:'wbwwbwwbw',back:'wwwwwwwww',end:'.b.'},
 b(-3008,624,{wall:0xdcdad2,roof:0x85513f,ridge:'E',clip:.6,rise:.45,S:'w.w.w',W:'w.w',dormer:'S'}),
 b(-3023,590,{wall:0x9c9a84,gable:0x9a9688,base:0x8d8a80,roof:0x574443,ridge:'N',rise:.52,E:'w.w.',N:'.w.w',dormer:'E',band:0xc9c6b6,chimney:null,trim:0xe9e7df}),
 b(-3031,568,{wall:brick,roof:0x62605a,floors:2,storey:2.6,clip:.45,ridge:'E',rise:.3,E:['.w.','w.w'],N:'w.w',trim:0xe6e2d6}),
 b(-3034,549,{wall:0xb9a257,roof:0x56534f,clip:0,rise:.3,E:'w.w',S:'w.w'}),
 b(-3046,513,{wall:0xd8d6cd,roof:dark,clip:.6,E:'w.w',S:'w.w'}),
 b(-3051,492,{wall:0xe3e2de,base:0xd2d1cb,roof:0x67655e,floors:2,storey:2.7,plinth:.5,clip:.5,rise:.34,ridge:'E',E:['d.w','w.w'],S:['w..w','....'],N:'w..w',W:'w.w',frame:0x6a625a,attic:0,chimney:0x8f8b82}),
 b(-3061,503,{wall:0x7b5b4b,roof:redRoof,rise:.35,S:'w.w.w',chimney:null}),
 b(-3083,502,{wall:0xc9c7bf,roof:0x77756f,ridge:'N',rise:.45,S:'w.w',E:'w.w'}),
 b(-3110,510,{wall:0xb5b0a4,gable:0xa9a294,roof:0x6e4540,floors:2,storey:2.7,ridge:'N',rise:.34,over:.8,S:['w..','w.w'],E:'w.w',W:'w.w'}),
 b(-3128,513,{wall:0xc7c4ba,roof:0x716f69,rise:.42,S:'w.w',W:'w.w'}),
 b(-3165,526,{wall:0xc3bda9,roof:0x5c5f60,clip:.3,rise:.36,S:'w.w.w',E:'w.w'}),
 b(-3195,535,{wall:0xd9cfae,roof:0x743c38,clip:.25,rise:.34,over:.8,S:'w.w.w',W:'w.w',E:'w.w'}),
 b(-3200,552,{wall:0xc9c3b2,roof:0x716f69,S:'w.w',W:'w.w',chimney:null}),
 // South side of the climbing street.
 b(-3066,457,{wall:0xd8c59b,roof:0x634740,clip:1,rise:.3,over:.8,N:'w.W.w',E:'WW',chimney:0xc8a86a}),
 b(-3110,472,{wall:0x86654d,base:0x98938a,roof:0x56544f,plinth:1.1,clip:.55,rise:.4,N:'w..w',E:'w.w.w',trim:0xece9df,chimney:0x5d5a56}),
 b(-3129,479,{wall:0xc9d2c9,roof:0x6f6e6a,floors:2,storey:2.6,rise:.42,N:'w.w',E:'.w.'}),
 b(-3131,462,{wall:0xc9c5b8,roof:0x77756f,N:'w.w'}),
 // Across the main road, 653-659 s.
 b(-3233,488,{wall:0xa07c64,roof:0x7d5143,ridge:'E',rise:.55,N:'w.w',E:'w.w',chimney:0xc9a84a}),
 b(-3251,478,{wall:0xb38a6b,roof:orange,N:'w.w.w',E:'w.w'}),
 b(-3252,508,{wall:0xcfae80,roof:0x7c463b,floors:2,storey:2.9,clip:0,rise:.3,E:['w.w','w.w'],N:['w.w','w.w'],chimney:0xd0ad45}),
 b(-3260,590,{wall:0xd9dbdb,roof:0x85837c,clip:.7,rise:.35,E:'w.w.',N:'w.w',frame:0x59564f}),
 b(-3276,596,{wall:0xc9c8c0,roof:0x97604a,E:'w.w'}),
 b(-3208,623,{wall:0xb7b2a2,gable:0xa6a08c,roof:0x54514c,ridge:'E',rise:.5,over:.9,W:'w.w',S:'w.w'}),
 b(-3202,644,{wall:0xc9c4b5,roof:0x6b6862,W:'w.w',S:'w.w'}),
 // Houses beyond the fork, 676-680 s.
 b(-3220,694,{wall:0xa08073,roof:0x763835,rise:.45,S:'w.w.w',W:'w.w',trim:0xe6e2d6}),
 b(-3235,698,{wall:0xd9d9d4,roof:0x4f4d4a,ridge:'N',rise:.45,S:'w.w',W:'w.w',frame:0x706b62}),
 b(-3259,751,{wall:0x7e6053,roof:0x77706a,floors:2,storey:2.7,clip:0,rise:.28,S:['w.d.w','w.b.w'],W:'w.w.w'}),
 // Below the road on the left.
 b(-3319,670,{wall:0xb9a753,base:0xb9b8a8,roof:0x54786b,clip:.5,rise:.38,N:'.W.W',E:'w.w.w',W:'w.w.w',frame:0x69513c,trim:0xe9e6da}),
 b(-3345,673,{wall:0x9a8b7b,roof:0x98604a,chimney:null,attic:0}),
 b(-3337,660,{wall:0xc9bda9,roof:0x98604a,N:'w.w.w',chimney:null,attic:0}),
 b(-3390,696,{wall:0x80604f,base:0xdcdbd4,roof:0x5b4140,floors:2,storey:2.6,clip:.4,rise:.34,N:['w..w','.w.w'],E:['w.w','w.w'],W:'w.w',trim:0xe6e2d6}),
 b(-3402,722,{wall:0xdcdfdc,roof:0x4f7266,floors:2,storey:2.5,clip:.5,rise:.4,ridge:'E',N:['w.d.w','....'],E:['w.w','w.w'],W:'w.w'}),
 b(-3421,713,{wall:0xc0b8a8,roof:0x77736b}),
 b(-3425,731,{wall:0x8d6250,roof:0x6c3d3a,clip:.4,rise:.45,N:'w.w.w',E:'w.w',trim:0xe6e2d6}),
 b(-3467,726,{wall:0x9c9c88,roof:0x5f625b,ridge:'N',rise:.5,chimney:null}),
 b(-3471,742,{wall:0xd6d2c2,base:0xa9a598,roof:0x8d939a,ridge:'E',rise:.5,N:'...d.',E:'w.w.',frame:0x5a564f,chimney:null,attic:1}),
 b(-3550,755,{wall:0xd5d1c1,base:0xb7b2a4,roof:0x7f5040,ridge:'E',rise:.45,over:.8,N:'w.w.w',E:'w.w.',trim:0xf0eee6}),
 b(-3571,758,{wall:0xe3e3df,roof:0x47423f,ridge:'E',rise:.5,N:'w.d.w',E:'w.w',W:'w.w',dormer:'N',frame:0x54504b}),
 b(-3636,772,{wall:0xb9b7ae,roof:0x5b4844,clip:0,rise:.3,N:'w.w',E:'w.w'}),
 b(-3654,774,{wall:0xd3d0c5,roof:0x60484a,ridge:'E',rise:.5,N:'w.w.w',E:'w.w',dormer:'N',frame:0x5f574f}),
 b(-3668,763,{wall:0xc9beab,roof:0x863b38,ridge:'N',rise:.35,chimney:null})
]
// Flat strip laid just above the mapped surface.
const strip=(t,f,a,b,l,r,h,c,step=4)=>{
 if(t.detail)return
 for(let s=a;s<b-.01;s+=step){const e=min(b,s+step),p=(q,o)=>{const [x,z]=f(q,o);return [x,t.ground(x,z)+h,z]};t.quad(p(s,l),p(s,r),p(e,r),p(e,l),c,1)}
}
const ball=(t,[x,z],h,r,c)=>{
 const y=t.ground(x,z)+h,q=[[r,0],[0,r],[-r,0],[0,-r]]
 for(let i=0;i<4;i++)for(const s of [-.85,.85]){const [a,b]=q[i],[d,e]=q[(i+1)%4];t.tri([x+a,y,z+b],[x+d,y,z+e],[x,y+r*s,z],c,1,s>0?1:.7)}
}
// Mistletoe clumps in a bare crown.
const mistletoe=(t,o,h,r,n=14)=>{
 if(t.detail)return
 for(let i=0;i<n;i++){const a=i*2.4,d=r*(.25+.6*((i*7%11)/11)),k=.5+.36*((i*5%13)/13);ball(t,[o[0]+d*cos(a),o[1]+d*sin(a)],h*k,.32+.3*((i*3%7)/7),i%3?0x36452a:0x45522e)}
}
const cone=(t,[x,z],r,h,c,rings=[[1,0],[.75,.38],[.4,.8],[.14,1],[0,1]])=>{
 if(t.detail)return
 const y=t.ground(x,z),p=([k,q],i)=>[x+r*k*cos(i*PI/8),y+h*q-.05,z+r*k*sin(i*PI/8)]
 for(let j=1;j<rings.length;j++)for(let i=0;i<16;i++)t.quad(p(rings[j-1],i),p(rings[j-1],i+1),p(rings[j],i+1),p(rings[j],i),c,1,.78+.16*sin(i*.8)+.06*(i%2))
}
// Dry reeds and tall grass.
const reeds=(t,f,a,b,off,h,c=0xa08a61)=>{
 if(t.detail)return
 for(let s=a;s<b;s+=.55)for(let j=0;j<3;j++){
  const k=sin(s*12.9+j*37)*.5+.5,[x,z]=f(s+k*.5,off+(off>0?1:-1)*j*.8),y=t.ground(x,z),w=.28+.2*k,A=k*3
  t.tri([x-w*cos(A),y,z-w*sin(A)],[x+w*cos(A),y,z+w*sin(A)],[x+.25*k,y+h*(.65+.5*k),z],c,1,.75+.35*k)
 }
}
const bush=(t,f,a,b,off,h,c=0x51463c)=>{
 if(t.detail)return
 for(let s=a;s<b;s+=1.3){
  const k=sin(s*5.1)*.5+.5,[x,z]=f(s,off+(k-.5)*1.8),y=t.ground(x,z)
  for(let i=0;i<9;i++){const q=i*2.4+s,w=.14,j=sin(i*7+s)*.5+.5,R=h*(.25+.4*j);t.tri([x-w*sin(q),y,z+w*cos(q)],[x+w*sin(q),y,z-w*cos(q)],[x+R*cos(q),y+h*(.6+.45*j),z+R*sin(q)],c,1,.7+.4*j)}
 }
}
// Timber pole with a cross-arm; some are braced.
const tee=(t,o,d,brace)=>{
 if(t.detail)return
 pole(t,o,{h:7,color:0x55493f});box({...t,ground:()=>t.ground(...o)+6.7},o,d,2.2,.12,0,.14,0x4b4038)
 for(let i=0;i<6;i++){const k=-1+i*.4,l=hypot(...d);box({...t,ground:()=>t.ground(...o)+6.84},[o[0]+d[0]/l*k,o[1]+d[1]/l*k],d,.06,.06,0,.16,0xc9cbc6)}
 if(brace){const y=t.ground(...o),l=hypot(...d);tube(t,[o[0]+d[0]/l*2,y-.2,o[1]+d[1]/l*2],[o[0],y+5.8,o[1]],.1,0x55493f)}
}
const thujaRow=(t,f,a,b,off,h,r=.9)=>{for(let s=a;s<=b;s+=r*1.35)thuja(t,f(s,off),h*(.9+.14*sin(s*3)),r,0x33452f)}
const UA=C(37,-14.5),M=C(40,-13),DM=[main[1][0]-main[0][0],main[1][1]-main[0][1]]
const aPoles=[A(37,4.6),A(70,4.6),A(101,4.4),A(132.5,5)],bPoles=[B(12,4.9),B(43,4.9),B(74,4.9),B(104,4.9),B(136,4.9),B(166,4.9),B(183,5)]
const props=[
 // Side street: fences, hedges, poles.
 {at:A(40),draw:t=>{
  const brown=0x3e3130
  fence(t,[A(28.5,7),A(6,7),A(5.5,38)],{type:'solid',h:1.9,color:brown,base:.3})
  fence(t,[A(35,7),A(50,7)],{type:'bars',h:1.5,color:brown,base:.25})
  fence(t,[A(51,7),A(82,7)],{type:'mesh',h:1.5,color:0x4b6a53})
  hedge(t,[A(71,5.3),A(69,5.3)],{h:.8});hedge(t,[A(75,5.5),A(92,5.5)],{h:1,color:0x544b3a})
  hedge(t,[A(98.5,5.5),A(122,5.5)],{h:1.35,w:1.1,color:0x564d3b})
  thuja(t,A(127,6.6),3.6,.75,0x2e3b2c);thuja(t,A(130,7),3.7,.7,0x2e3b2c);bush(t,A,131,136,6,.9)
  // Low fence of the white house on the other side of the cross street.
  fence(t,[[-2999.5,612.2],[-3020,618.4]],{type:'mesh',h:1.2,color:0x77807c,base:.4,postColor:0xdddcd6})
  for(const [i,o] of aPoles.entries())pole(t,o,{h:8.6,color:0x5a5048,white:true,arm:i<3?[1,-.3]:undefined})
  wires(t,[...aPoles,B(12,4.9)],{h:8.2,count:4,gap:.28})
  pole(t,A(60,-15),{h:8,color:0x5a5048});sign(t,A(132.2,4.6),[.3,.95],{shape:'triangle',h:2.6})
  strip(t,A,69,75,-2.6,-27,.14,0x77756f)
 }},
 // Grounds of the abandoned block.
 {at:[-3008,505],draw:t=>{
  fence(t,[A(66,-20),A(67,-62)],{type:'concrete',h:2.1,color:0xaaa79d,post:3})
  const a=[-3001,505],d=[.303,.953]
  if(!t.detail){
   box(t,a,d,7.5,4,3.3,3.75,0x69737b);box(t,a,d,7,3.6,-.6,.95,0x9b978d)
   for(const k of [-3.4,3.4])box(t,[a[0]-1.7+.303*k,a[1]+.5+.953*k],d,.3,.3,.9,3.3,0x8a877f)
   box(t,[a[0]+2.05,a[1]-.6],d,3,.1,1,3.2,0x4c5050)
   box(t,[a[0]-2.4,a[1]+.8],d,3,1.2,-.5,.45,0x9b978d)
  }
  fence(t,[[-3003.1,501.2],[-3007.5,487.5]],{type:'bars',h:1.5,base:.8,color:0x4b4f50})
  box(t,[-3017,478.5],[1,.3],17,.4,-.5,.85,0xa09c92);box(t,[-3008,471.5],[1,-.28],14,.4,-.5,.7,0xa09c92)
  if(!t.detail)for(let i=0;i<9;i++)for(let j=0;j<4;j++)box(t,[-3017+i*2.05+j*.5,464.3-i*.58+j*1.95],[1,-.28],1.98,1.9,-.05,.1+.02*((i*j)%3),(i*3+j)%4?0x99978b:0x858672)
  for(const [s,o,h] of [[81,-10,16],[84,-14,18],[86,-9,17],[89,-13,19],[91,-17,17],[93,-9,18],[96,-12,17],[99,-15,18],[102,-10,16],[112,-15,13]])spruce(t,A(s,o),h,h*.15)
  spruce(t,[-3012,475],13,2.3);spruce(t,[-3001,473],11,2.2,0x3a5241);spruce(t,[-3019,481],8,2,0x424d37)
  bush(t,A,77,106,-6.2,1.3);bush(t,A,124,135,-5.3,2.1,0x6a4c3f)
  // Birch trunks; the crowns come from the shared bare trees.
  for(const [s,o] of birch)if(!t.detail)tube(t,up(t,A(s,o),0),up(t,A(s,o),8),.19,0xd6d5cd,6,.12)
  box(t,A(90,-7.5),[.3,.95],.45,.4,0,1.7,0xdad8d0)
 }},
 // Climbing street: one raised pavement on the right, broken centre line.
 {at:B(50),draw:t=>{
  for(const [a,b] of [[5,63.5],[68,113],[113,158],[163,184]]){strip(t,B,a,b,2.95,4.5,.24,0xa39d92);strip(t,B,a,b,2.7,2.95,.27,0xb7b2a6)
   if(!t.detail)for(let s=a;s<b-.1;s+=4){const e=min(b,s+4),p=(q,h)=>{const [x,z]=B(q,2.7);return [x,t.ground(x,z)+h,z]};t.quad(p(s,0),p(e,0),p(e,.27),p(s,.27),0x928e84,1,.8)}}
  for(let s=8;s<182;s+=s>150?8:5)strip(t,B,s,s+(s>150?6.5:2.6),-.07,.07,.165,0xe6e3d8)
  fence(t,run(B,7,42,6,1),{type:'mesh',h:1.5,color:0x6d716f,postColor:0x4a4643})
  if(!t.detail)for(let s=43;s<62;s+=1.5)box(t,B(s+.75,6.3),[-.953,.304],1.55,1.5,-.2,2.5+.12*sin(s*7),shade(0x46492f,.9+.15*sin(s*5)))
  fence(t,run(B,70,76,6.4),{type:'solid',h:2.5,color:0x34302f,postColor:0xb9b4a8})
  fence(t,run(B,76,113,6,3),{type:'bars',h:1.5,base:.2,color:0x5b4a40,post:3,postColor:0xbab6ab})
  hedge(t,run(B,84,110,8,3),{h:2.6,w:1.6,color:0x4e4338})
  fence(t,run(B,115,150,6,3),{type:'solid',h:2,base:.45,color:0x3f6259,postColor:0x35433f})
  fence(t,run(B,150.5,157.5,6),{type:'solid',h:2,color:0x682f33,postColor:0x4b3434});fence(t,run(B,163.5,178,6),{type:'solid',h:2,color:0x682f33,postColor:0x4b3434})
  fence(t,[B(179,6),B(183.2,6.2),C(14,7)],{type:'mesh',h:1.6,color:0x777c77,postColor:0xb5b1a5,base:.15})
  for(const [i,o] of bPoles.entries())pole(t,o,{h:8.8,color:i%2?0x8f8b82:0x5f554c,white:i>2,arm:i%2?undefined:[-.3,-.95]})
  wires(t,bPoles,{h:8.4,count:4,gap:.28});wires(t,[bPoles[6],C(8,-6.6)],{h:8.4,count:3})
  sign(t,B(182,4.8),[.95,-.3],{shape:'triangle',h:2.5,size:.9})
 }},
 {at:B(90,-8),draw:t=>{
  thujaRow(t,B,6,39,-6.2,3.3,1.05)
  fence(t,run(B,44,82,-8,2),{type:'mesh',h:1.3,color:0x3f6a52})
  reeds(t,B,72,106,-5.4,1);fence(t,run(B,92,108,-8),{type:'bars',h:1.1,color:0x8fa79b})
  mistletoe(t,B(83,-10.5),9,3,16)
  for(const [s,o,h,r] of old)mistletoe(t,B(s,o),h,r,18)
  tee(t,B(122,-13),[.3,.95],true)
  for(const o of [B(140,-5.6)]){box(t,o,[-.95,.3],1.5,1.1,.05,1.05,0xd9cb2c);box(t,o,[-.95,.3],1.6,1.2,1.05,1.2,0xe6da3a)}
  // Small white statue on a pedestal in the open ground.
  const o=B(147,-24);box(t,o,[1,.3],1.1,1.1,0,.5,0xcac8c0);box(t,o,[1,.3],.75,.75,.5,1.7,0xdedcd5);if(!t.detail){tube(t,up(t,o,1.7),up(t,o,3),.27,0xe6e4de,7,.14);ball(t,o,3.1,.18,0xe6e4de)}
 }},
 // Memorial mound, flag, shelter.
 {at:M,draw:t=>{
  cone(t,M,3.8,2.9,0x4f6549);cone(t,M,5,.25,0x637b66,[[1,0],[.7,1],[0,1]])
  const y=t.ground(...M),T={...t,ground:()=>y},f=[-DM[1],DM[0]]
  if(!t.detail){
   box(T,M,DM,.16,.16,2.6,5.9,0xb5b2aa);box(T,M,DM,1.5,.15,4.9,5.05,0x54493f);box(T,M,DM,.6,.16,2.95,3.35,0x3c3b3a)
   // Blue shield with the trident on the road side of the mound.
   const s=C(41.2,-11.4);box(T,s,DM,.85,.1,1.95,2.95,0x6d93b4)
   const k=C(41.2,-11.33);for(const q of [-.28,0,.28])box(T,[k[0]+DM[0]/47*q,k[1]+DM[1]/47*q],DM,.07,.1,2.2,2.8,0xd8c04a);box(T,k,DM,.62,.1,2.16,2.25,0xd8c04a)
   const a=up(t,UA,0),b=up(t,UA,9);tube(t,a,b,.04,0xd5d6d2,5)
   const q=(u,h)=>[UA[0]+DM[0]/47*-u,b[1]-.1-h-u*.55,UA[1]+DM[1]/47*-u]
   t.quad(q(0,0),q(1,0),q(1,.6),q(0,.6),0x37628e);t.quad(q(0,.6),q(1,.6),q(1,1.2),q(0,1.2),0xd0b53b)
  }
  fence(t,[C(36.8,-12),C(37,-8.9),C(43.4,-8.9)],{type:'bars',h:1,color:0x383736});fence(t,[C(45.2,-8.9),C(48.6,-8.9),C(48.9,-12)],{type:'bars',h:1,color:0x383736})
  thuja(t,C(46.6,-11.4),9,1.8,0x333f2e)
  for(const o of [C(21,-9),C(25,-11),C(30,-9)])if(!t.detail)tube(t,up(t,o,0),up(t,o,7.5),.15,0xd9d8d1,6,.1)
  fence(t,[C(4,-8.5),C(18,-8.5)],{type:'solid',h:1.5,color:0x4a4b52});pole(t,C(8,-6.6),{h:8.6,color:0x5a5048,arm:f})
  pole(t,C(54,-15),{h:7,color:0x5a5048});tee(t,C(76,-13),DM,true)
  const y0=[-3229.5,520];box(t,y0,[1,0],3,1.2,0,.6,0x8f8c84);if(!t.detail)tube(t,up(t,y0,.6),up(t,y0,2),.35,0xe0c528,8)
 }},
 {at:C(60,-9),draw:t=>{
  const d=DM,o=C(60,-9.2),v=(a,c)=>C(60+a,-9.2+c),white=0xd2d2cd
  box(t,C(60,-8.4),d,6.5,4.4,-.1,.2,0x96928a)
  if(!t.detail){box(t,v(0,-1.1),d,5,.25,.1,2.6,white);box(t,v(-2.4,0),d,.25,2.3,.1,2.6,white);box(t,v(2.4,0),d,.25,2.3,.1,2.6,white)
   box(t,v(0,.1),d,5.5,2.9,2.6,2.82,0xb9b7af,0x77756c);box(t,v(0,-.95),d,4.5,.04,.2,1.15,0xa9b6c6);box(t,v(0,-.96),d,1.1,.06,1.5,2.1,0xb3a57a);box(t,v(0,-.6),d,2.6,.4,.5,.6,0x7c6950)}
 }},
 // Grass over the generic pavements: the main road has none here.
 {at:C(110),draw:t=>{for(const [a,b] of [[16,70],[140,200]])strip(t,C,a,b,-3.95,-5.6,.21,0x637b66);strip(t,C,70,104,-3.95,-5.6,.21,0x6a6c5c)
  for(const [a,b] of [[14,80],[128,201]])strip(t,C,a,b,3.95,5.6,.21,0x817a63)
  reeds(t,C,62,92,7,1.2);bush(t,C,64,92,10,3);reeds(t,C,150,200,7.2,1.9,0xa68f66);bush(t,C,126,178,9.5,3.2);bush(t,C,128,170,13,3.6)
  tee(t,C(112,10),[1,.2]);bush(t,C,150,205,-9,1.6)}},
 {at:C(330),draw:t=>{
  for(const [a,b] of [[200,226],[238,488],[499,632]])strip(t,C,a,b,-3.95,-5.6,.21,0x637b66)
  strip(t,C,214,632,3.95,5.6,.21,0x6c7159)
  const D=[main[13][1]-main[12][1],main[12][0]-main[13][0]]
  const T=[300,345,392,440,472,532].map(s=>C(s,-9));T.forEach((o,i)=>tee(t,o,D,i%2===0));wires(t,T,{h:7.2,count:2})
  for(let s=302;s<350;s+=6)box(t,C(s,-7),D,.2,.2,-.1,1,0xd5d3ca)
  pole(t,C(262,-7),{h:8.5,color:0xb0aea6});pole(t,C(290,-7),{h:8.5,color:0xb0aea6});pole(t,C(515,-10),{h:7.5,color:0x5a5048})
  reeds(t,C,290,620,8.5,.8,0x8d8560);reeds(t,C,560,630,-7.5,.6,0x7c7d52)
 }},
 {at:C(480,-8),draw:t=>{
  cone(t,C(476,-9.5),2.8,1.2,0x77716b);cone(t,C(509,-8.6),2.7,1.5,0xbdb9a4)
  thuja(t,C(503.5,-9),5.6,.95,0x2f4130);thuja(t,C(501,-9.6),5.8,.95,0x2f4130)
  fence(t,[C(366,-10),C(380,-10)],{type:'bars',h:.75,color:0x3b3a38})
  box(t,C(617,-6.6),[main[14][0]-main[13][0],main[14][1]-main[13][1]],15,.35,-.4,.75,0xb3afa2)
  fence(t,[[-3326,690],[-3334,683.5]],{type:'solid',h:1.8,color:0x2f4741});fence(t,[[-3303,681],[-3325,687]],{type:'bars',h:1,color:0xa9aca6})
 }}
]
function up(t,[x,z],h){return [x,t.ground(x,z)+h,z]}
const birch=[[87,-6.5],[95,-7],[104,-7.5],[107,-12]]
const old=[[123,-9.5,14,5],[134,-12,13,4.5],[152,-11,12,5],[138,-26,12,4],[129,-24,12,4]]
const tree=(f,l)=>l.map(([s,o,h,r])=>[...f(s,o),h,r])
const trees=[
 ...tree(A,[[42,-7,5,2.2],[47,-10,5,2.2],[52,-7,5.5,2.4],[57,-11,5,2.2],[63,-7.5,5,2.2],[12,6,7,3],[43,10,5,2],[56,9.5,6,2.5],[78,9,6,2.6],[109,10,7.5,3.2],[116,8.5,6,2.4],
  ...birch.map(([s,o])=>[s,o,14,2.6]),[110,-6.5,14,2.8],[114,-6,15,2.6],[118,-6.5,14,2.8],[121,-7,13,2.4]]),
 ...tree(B,[[14,8.5,5.5,2.6],[26,8.5,5.5,2.8],[36,9,5,2.2],[79,9,7,2.6],[52,-11,5,2.2],[62,-10,5,2.2],[83,-10.5,9,3],[98,-10,8,3],...old,[181,10,6,2.6],[186,13,6,2.4]]),
 ...tree(C,[[21,-9,9,2.2],[25,-11,10,2.6],[30,-9,8,1.8],[55,-10.5,5,1.8],[66,-13,7,2.6],[70,-15,6,2.4],[90,-12,6,2.4],[72,12,6.5,2.8],[82,11,7,3],[126,16,6,2.6],[150,13,6,2.8],[175,12,5,2.2],
  [165,-10,6,2.6],[180,-12,7,3],[196,-11,9,3.4],[215,-12,9,3.6],[252,-9,8,3.4],[256,-12,10,4],[268,-12,10,2.6],[273,-10,10,2.2],[278,-13,10,2.6],[284,-11,9,2.4],[297,-13,9,3],[318,-10,7,3],[336,-10,6,2.6],[352,-11,5,2.2],
  [405,-10,6,2.4],[425,-11,5,2],[488,-13,6,2.4],[464,-10,9,2.8],[550,-9,9,3.6],[556,-10,8,3],[600,-9,9,3.4],[634,-9,7,3],[540,10,6,3],[565,11,7,3.4],[590,10,8,3.4],[612,11,8,3.6]])
]
export default {id:'s08',route:[...street,...climb.slice(1),...main.slice(1)],pave:false,buildings,props,trees}
