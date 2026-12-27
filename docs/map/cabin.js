// Driver's eye coordinates, +Z forward. One static Babylon buffer, with
// steering and gauge pivots animated in the vertex shader.
globalThis.createCabin=function(engine,BAB,restore){
 const data=[]
 let joint=0
 const ink=0x10161b,trim=0x293239,chrome=0x8d9691,leather=0x312820
 function polygon(col,...p){
  for(let i=2;i<p.length;i++)for(const q of [p[0],p[i-1],p[i]])
   data.push(...q,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,joint)
 }
 function rect(c,x,y,z,w,h){
  polygon(c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])
 }
 function circle(c,x,y,z,r,inner=0,depth=0){
  const n=r>.1?64:36
  const p=(i,R,d)=>[x+R*Math.cos(i*2*Math.PI/n),y+R*Math.sin(i*2*Math.PI/n),z+d]
  for(let i=0;i<n;i++){
   if(inner)polygon(c,p(i,r,0),p(i+1,r,0),p(i+1,inner,depth),p(i,inner,depth))
   else polygon(c,p(i,r,0),p(i+1,r,0),[x,y,z])
  }
 }
 // Painted bonnet, folded edges, windscreen posts, sun visors and doors.
 polygon(0x9a4533,[-.54,-.37,.95],[1.25,-.37,.95],[1.18,-.49,2.17],[-.48,-.49,2.17])
 for(const a of [-.38,1.04])polygon(0xd47a55,[a,-.36,1],[a+.025,-.36,1],[a,-.475,2.15])
 for(const x of [-.54,1.23]){
  const t=x<0?1:-1
  polygon(0x373b3e,[x,-.48,1.04],[x+.085*t,-.48,1.04],[x+.12*t,.35,.42],[x,.35,.42])
  polygon(ink,[x,-.57,-1.3],[x,-.57,1.04],[x,-.26,1.04],[x,-.24,-1.3])
  polygon(trim,[x,-.25,-1.3],[x,-.26,1.04],[x+.06*t,-.27,1.04],[x+.06*t,-.27,-1.3])
  polygon(0x393536,[x,.35,-.22],[x,.35,.44],[x+.12*t,.35,.44],[x+.12*t,.35,-.22])
 }
 polygon(0x403c37,[-.55,.35,-1],[1.24,.35,-1],[1.24,.35,.46],[-.55,.35,.46])
 rect(ink,.34,.145,.53,.254,.078);rect(0x52646a,.34,.151,.529,.237,.067)
 rect(0x364448,.34,.151,.527,.237,.026)
 rect(ink,.34,.22,.54,.024,.14)
 // Dashboard pad, walnut fascia, ventilation slots.
 polygon(trim,[-.55,-.37,1.08],[1.24,-.37,1.08],[1.24,-.32,.61],[-.55,-.32,.61])
 rect(ink,.34,-1.3,.61,1.79,.98)
 rect(0x5b3926,.34,-.487,.608,1.77,.14)
 rect(chrome,.34,-.349,.607,1.77,.004)
 for(const x of [-.325,.323,.54,.977]){
  rect(0x161818,x,-.452,.606,.157,.084)
  for(let j=0;j<6;j++)rect(0x50575a,x,-.441+j*.012,.605,.144,.003)
 }
 // Instrument binnacle and three dials.
 polygon(0x171e22,[-.27,-.355,.597],[-.205,-.197,.597],[.205,-.197,.597],[.27,-.355,.597],[.27,-.51,.597],[-.27,-.51,.597])
 polygon(0x394247,[-.205,-.197,.597],[.205,-.197,.597],[.196,-.262,.82],[-.196,-.262,.82])
 for(const x of [0,-.137,.137]){
  const r=x?.052:.078,y=-.303
  circle(chrome,x,y,.592,r+.005);circle(0x090f13,x,y,.59,r)
  joint=4
  for(let i=0;i<=32;i++){
   const t=-2.33+i*.1456,mark=(a,d)=>[x+Math.sin(t+a)*r*d,y+Math.cos(t+a)*r*d,.588]
   const k=i%4?.86:.73
   polygon(i>27?0xff845a:0xf9eac4,mark(-.019,.94),mark(.019,.94),mark(.019,k),mark(-.019,k))
  }
  joint=x?0:2
  polygon(0xff642f,[x-.004,y-.006,.581],[x+.004,y-.006,.581],[x+(x?.025:0),y+r*.84,.581])
  joint=0;circle(0x61686a,x,y,.578,.008)
 }
 // Wheel centre and spokes rotate around the driver's column.
 joint=1
 const cy=-.356
 circle(ink,0,cy,.482,.177,.141)
 circle(0x534238,0,cy,.478,.174,.169)
 circle(leather,0,cy,.475,.169,.148)
 circle(0x85634c,0,cy,.472,.152,.15)
 for(const t of [-1.43,1.43,0]){
  const p=(u,d)=>[u*Math.cos(t)+d*Math.sin(t),cy+u*Math.sin(t)-d*Math.cos(t),.47]
  polygon(0x181e22,p(-.038,0),p(.038,0),p(.013,.16),p(-.013,.16))
  polygon(0x899092,p(-.02,.04),p(.02,.04),p(.006,.144),p(-.006,.144))
 }
 circle(0x444949,0,cy,.466,.062)
 circle(0x181d20,0,cy,.462,.056)
 circle(0xc7b086,0,cy,.46,.024,.021)
 polygon(0xd0b489,[-.015,cy-.009,.458],[0,cy+.012,.458],[.015,cy-.009,.458],[0,cy,.458])
 const buffer=engine.createVertexBuffer(new Float32Array(data))
 const fx=engine.createEffect({vertexSource:`
 attribute vec3 p;attribute vec4 c;
 uniform vec4 pose;uniform vec3 lens;
 varying vec3 tint;
 void main(){
  vec3 q=p;
  float t=c.a==1.?pose.z:(c.a==2.?pose.w:0.);
  float h=c.a==1.?.356:.303;
  q.xy=mat2(cos(t),-sin(t),sin(t),cos(t))*(q.xy+vec2(0.,h))-vec2(0.,h);
  q.xz=mat2(cos(pose.x),sin(pose.x),-sin(pose.x),cos(pose.x))*q.xz;
  q.yz=mat2(cos(pose.y),-sin(pose.y),sin(pose.y),cos(pose.y))*q.yz;
  gl_Position=vec4(q.xy*lens.xy,q.z-.12,q.z);
  tint=c.rgb*(c.a>=2.?1.:lens.z);
 }`,fragmentSource:`
 precision mediump float;varying vec3 tint;
 void main(){gl_FragColor=vec4(tint,1.);}
 `},['p','c'],['pose','lens'],[],'',null,restore)
 restore()
 return (car,turn,pitch,lx,ly,light)=>{
  if(!fx.isReady())return
  engine.clear(null,false,true,false);engine.enableEffect(fx)
  fx.setFloat4('pose',turn,pitch,car.steer*1.94,-2.33+Math.min(1,Math.abs(car.speed)*3.6/140)*4.66)
  fx.setFloat3('lens',lx,ly,.42+.58*light)
  engine.bindBuffersDirectly(buffer,null,[3,4],28,fx)
  engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,data.length/7)
  restore()
 }
}
