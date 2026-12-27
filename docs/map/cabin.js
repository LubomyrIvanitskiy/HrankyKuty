// CC0 Hatch79 by mcfletch, https://github.com/mcfletch/blender-vehicles
// Cockpit cut, wheel, trim and paint adapted for this map. Blender axes in metres.
// Our GLB has one indexed primitive, one packed dial atlas and a _PART channel.
export async function createCabin(engine,BAB,g,restore){
 const response=await fetch(new URL('retro.glb?v=1',import.meta.url))
 if(!response.ok)throw Error('GLB '+response.status)
 const bytes=await response.arrayBuffer(),view=new DataView(bytes)
 const length=view.getUint32(12,true),start=28+length
 const model=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))
 const [vertices,indices,picture]=model.bufferViews
 const atlas=await createImageBitmap(new Blob([new Uint8Array(bytes,start+picture.byteOffset,picture.byteLength)],{type:'image/png'}))
 const src=new Uint8Array(bytes,start,vertices.byteLength)
 const floats=new Float32Array(bytes,start,vertices.byteLength/4)
 const data=new Float32Array(src.length/24*12)
 for(let p=0,i=0;p<src.length;p+=24){
  for(let j=0;j<3;j++)data[i++]=floats[p/4+j]
  for(let j=0;j<3;j++)data[i++]=(src[p+12+j]<<24>>24)/127
  for(let j=0;j<3;j++)data[i++]=src[p+16+j]/255
  data[i++]=src[p+15]
  for(let j=0;j<2;j++)data[i++]=view.getUint16(start+p+20+j*2,true)/65535
 }
 const vb=engine.createVertexBuffer(data)
 const ib=engine.createIndexBuffer(new Uint16Array(bytes,start+indices.byteOffset,indices.byteLength/2))
 const fx=engine.createEffect({vertexSource:`
 attribute vec3 p,n;attribute vec4 c;attribute vec2 uv;
 uniform vec4 pose;uniform vec3 lens,sun;uniform vec2 pedals;
 varying vec3 tint;varying vec2 tex;varying float part;
 mat3 rotation(float a,vec3 axis){
  float s=sin(a),k=cos(a),h=1.-k;
  vec3 v=axis*s;
  return mat3(k, v.z,-v.y, -v.z,k,v.x, v.y,-v.x,k)+h*mat3(axis*axis.x,axis*axis.y,axis*axis.z);
 }
 void main(){
  vec3 q=p,N=normalize(n);
  part=c.w;tex=uv;
  if(part==1.){
   vec3 hub=vec3(-.38,-.012405,.8231);
   mat3 spin=rotation(pose.z,vec3(0.,.866025,-.5));
   q=hub+spin*(q-hub);N=spin*N;
  }else if(part>=2.&&part<=4.){
   vec3 hub=vec3(-.38+(part==2.?0.:part==3.?-.13:.13),part==2.?.308:.313,.778);
   q=hub+rotation(part==2.?pose.w:part==3.?1.17:.8,vec3(0.,.984,-.177))*(q-hub);
  }else if(part==5.||part==6.)q.y+=.045*(part==5.?pedals.x:pedals.y);
  bool mirror=part==7.||(abs(q.x)<.105&&q.y>.12&&q.y<.18&&q.z>1.15&&q.z<1.324);
  if(mirror){q.z+=.152;q.x-=.176;}
  else q.z+=max(q.z-1.02,0.)*.49;
  vec3 eye=vec3(-.38,-.50,1.19);
  vec3 V=normalize(eye-q);
  float gloss=part==11.?.7:part==1.?.26:.1;
  float light=.36+.38*max(N.z,0.)+.34*max(dot(N,sun),0.);
  float rim=pow(max(0.,1.-abs(dot(N,V))),3.);
  tint=(c.rgb*light+gloss*(rim*.55+pow(max(dot(reflect(-sun,N),V),0.),22.)))*lens.z;
  if(part>=2.&&part<=4.)tint=c.rgb;
  q=(q-eye).xzy;
  q.xz=mat2(cos(pose.x),sin(pose.x),-sin(pose.x),cos(pose.x))*q.xz;
  q.yz=mat2(cos(pose.y),-sin(pose.y),sin(pose.y),cos(pose.y))*q.yz;
  gl_Position=vec4(q.xy*lens.xy,q.z-.07,q.z);
 }`,fragmentSource:`
 precision mediump float;
 varying vec3 tint;varying vec2 tex;varying float part;
 uniform sampler2D meters,rear;
 void main(){
  vec3 col=tint;
  if(part>9.5&&part<10.5)col=texture2D(meters,vec2(tex.x,1.-tex.y)).rgb;
  if(part>6.5&&part<9.5){
   float x=part<7.5?.24+.52*tex.x:part<8.5?.25*tex.x:.75+.25*tex.x;
   col=texture2D(rear,vec2(1.-x,tex.y)).rgb*vec3(.82,.92,.97)+.04;
  }
  gl_FragColor=vec4(col,1.);
 }`},['p','n','c','uv'],['pose','lens','sun','pedals','meters','rear'],[],'',null,restore)
 await new Promise((ok,fail)=>{fx.onErrorObservable.add(()=>fail(Error(fx.getCompilationError())));fx.executeWhenCompiled(ok)})
 restore()
 function texture(){
  const t=g.createTexture()
  g.activeTexture(g.TEXTURE0+6);g.bindTexture(g.TEXTURE_2D,t)
  for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
  return t
 }
 const meters=texture()
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas);atlas.close()
 g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 const rear=texture()
 let next=0
 return {
  reflect(now,w,h,draw){
   if(now<next)return
   next=now+130
   const width=Math.min(256,w),height=Math.min(72,h)
   draw(width,height)
   g.activeTexture(g.TEXTURE0+6);g.bindTexture(g.TEXTURE_2D,rear)
   g.copyTexImage2D(g.TEXTURE_2D,0,g.RGB,0,0,width,height,0)
  },
  draw(car,turn,pitch,lx,ly,light,sun){
   engine.clear(null,false,true,false);engine.enableEffect(fx)
   fx.setFloat4('pose',turn,pitch,car.steer*2.35,Math.min(1,Math.abs(car.speed)*3.6/200)*4.71239)
   fx.setFloat3('lens',lx,ly,.24+.76*light)
   const a=Math.sin(car.a),b=Math.cos(car.a)
   fx.setFloat3('sun',sun[0]*b-sun[2]*a,sun[0]*a+sun[2]*b,sun[1])
   fx.setFloat2('pedals',+!!car.stopping,+!!car.powered)
   g.activeTexture(g.TEXTURE0+6);g.bindTexture(g.TEXTURE_2D,rear);fx.setInt('rear',6)
   g.activeTexture(g.TEXTURE0+7);g.bindTexture(g.TEXTURE_2D,meters);fx.setInt('meters',7)
   engine.bindBuffersDirectly(vb,ib,[3,3,4,2],48,fx)
   engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,indices.byteLength/2)
   restore()
  }
 }
}
