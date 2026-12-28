// CC0 Hatch79 by mcfletch, https://github.com/mcfletch/blender-vehicles
// L2 geometry in right/up/forward metres. Wheel meshes use axle-local coordinates.
export async function createHatch(engine,BAB,restore){
 const response=await fetch(new URL('hatch.bin?v=1',import.meta.url))
 if(!response.ok)throw Error('Hatch '+response.status)
 const bytes=await response.arrayBuffer(),v=new DataView(bytes)
 const count=v.getUint32(0,true),size=v.getUint32(4,true)
 if(!count||!size||size%3||8+count*14+size*2!==bytes.byteLength)throw Error('Invalid Hatch mesh')
 const data=new Float32Array(count*11)
 for(let i=0,p=8;i<count;i++,p+=14){
  const j=i*11
  for(let a=0;a<3;a++){
   data[j+a]=v.getInt16(p+2*a,true)/10000
   data[j+3+a]=v.getInt8(p+6+a)/127
   data[j+7+a]=v.getUint8(p+10+a)/255
  }
  data[j+6]=v.getUint8(p+9);data[j+10]=v.getUint8(p+13)
 }
 const fx=engine.createEffect({vertexSource:`
 attribute vec3 point;
 attribute vec4 normalPart,paint;
 uniform vec3 origin,axisR,axisU,axisF,side,up,front;
 uniform vec4 wheel,travel;
 uniform vec2 lens;
 varying vec3 normal,viewRay;
 varying vec4 finish;
 mat2 rot(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
 }
 vec3 world(vec3 q){return axisR*q.x+axisU*q.y+axisF*q.z;}
 void main(){
  vec3 q=point,n=normalPart.xyz;
  float id=normalPart.w;
  if(id>.5){
   bool steer=id==2.||id==4.;
   float dy=id==1.?travel.x:id==2.?travel.y:id==3.?travel.z:travel.w;
   mat2 spin=rot(wheel.x);
   q.yz=spin*q.yz;n.yz=spin*n.yz;
   if(steer){
    mat2 turn=rot(-wheel.y);
    q.xz=turn*q.xz;n.xz=turn*n.xz;
   }
   q+=vec3(id<2.5?-.691:.691,.295+dy,steer?1.24:-1.24);
  }
  q.y-=wheel.z;
  vec3 p=origin+world(q);
  normal=world(n);viewRay=p;finish=paint;
  float z=dot(front,p);
  gl_Position=vec4(dot(side,p)*lens.x,dot(up,p)*lens.y,z*1.000001-.24,z);
 }`,fragmentSource:`
 precision highp float;
 varying vec3 normal,viewRay;
 varying vec4 finish;
 uniform vec3 sun;
 uniform vec4 lights;
 void main(){
  vec3 N=normalize(normal),V=normalize(-viewRay);
  if(dot(N,V)<0.)N=-N;
  float day=lights.x,kind=finish.a;
  float key=max(dot(N,sun),0.),sky=clamp(.5+.5*N.y,0.,1.);
  vec3 tint=mix(vec3(.2,.27,.39),vec3(1.),day);
  vec3 rgb=finish.rgb*(.37+.29*sky+.42*key);
  vec3 ray=reflect(-V,N);
  vec3 env=mix(vec3(.19,.24,.16),vec3(.72,.84,.94),smoothstep(-.08,.09,ray.y));
  float glint=pow(max(0.,dot(ray,sun)),38.);
  if(kind>.5&&kind<3.5){
   float edge=pow(clamp(1.-dot(N,V),0.,1.),3.);
   if(kind<1.5)rgb=mix(rgb,env,.045+.35*edge)+glint*.38;
   else if(kind<2.5)rgb=mix(rgb,env,.62)+glint*.7;
   else rgb=mix(finish.rgb*.63,env,.16+.36*edge+.12*max(ray.y,0.))+glint*.42;
  }
  rgb*=tint;
  if(kind>3.5&&kind<4.5)rgb=mix(rgb,vec3(1.,.96,.77),lights.y);
  if(kind>4.5&&kind<5.5)rgb=mix(rgb+lights.y*vec3(.45,.015,.008),vec3(1.,.16,.055),lights.z);
  if(kind>5.5)rgb=mix(rgb,vec3(.96,1.,1.),lights.w);
  gl_FragColor=vec4(rgb,1.);
 }`},['point','normalPart','paint'],['origin','axisR','axisU','axisF','side','up','front','wheel','travel','lens','sun','lights'],[],'',null,restore)
 await new Promise((ok,fail)=>{
  fx.onErrorObservable.add(()=>fail(Error(fx.getCompilationError())))
  fx.executeWhenCompiled(ok)
 })
 const vb=engine.createVertexBuffer(data)
 const ib=engine.createIndexBuffer(new Uint16Array(bytes,8+count*14,size))
 restore()
 return {draw(c,origin,F,R,B,lx,ly,day,sun,cg){
  engine.enableEffect(fx)
  fx.setFloat3('origin',...origin)
  fx.setFloat3('axisR',...c.R);fx.setFloat3('axisU',...c.U);fx.setFloat3('axisF',...c.F)
  fx.setFloat3('front',...F);fx.setFloat3('side',...R);fx.setFloat3('up',...B)
  fx.setFloat2('lens',lx,ly);fx.setFloat3('sun',...sun)
  fx.setFloat4('wheel',c.spin%(2*Math.PI),c.steer*(.075+.55/(1+.021*c.speed*c.speed)),cg,0)
  fx.setFloat4('travel',...c.travel)
  fx.setFloat4('lights',day,Math.max(0,Math.min(1,(.7-day)*2)),+(c.brake||c.stopping&&c.speed>=-.15),+(c.speed<-.15))
  engine.bindBuffersDirectly(vb,ib,[3,4,4],44,fx)
  engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,size)
  restore()
 }}
}
