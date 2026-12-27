// Orthographic camera and directional shadow pass. Mesh data stays on the GPU while orbiting.
function previewer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true})
 if(!gl)throw Error('У браузері недоступний WebGL')
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,col,normal;
 attribute float kind;
 attribute vec2 coords;
 uniform vec3 center;
 uniform vec4 rot;
 uniform vec2 size,pan;
 uniform float span;
 uniform bool depthPass;
 varying vec3 c,p,n,lightPos;
 varying float mat;
 varying vec2 localUV;
 void main(){
  vec3 q=pos-center;
  float r=q.x*rot.x+q.y*rot.y;
  vec3 view=vec3((q.x*rot.y-q.y*rot.x)*size.x,(q.z*rot.w-r*rot.z)*size.y,-(q.z*rot.z+r*rot.w)/span);
  view.xy+=pan;
  vec3 sun=vec3(q.x+.53*q.z,q.y-.38*q.z,-q.z)/span;
  gl_Position=vec4(depthPass?sun:view,1.);
  p=pos;c=col;n=normal;mat=kind;localUV=coords;lightPos=sun*.5+.5;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 c,p,n,lightPos;
 varying float mat;
 varying vec2 localUV;
 uniform bool depthPass;
 uniform sampler2D depthMap;
 uniform float base;
 ${HouseGeometry.coatShader}
 float grain(vec2 q){vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
  if(depthPass){
   float z=gl_FragCoord.z*255.;
   gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);return;
  }
  float shadow=0.;
  if(min(lightPos.x,lightPos.y)>0.&&max(lightPos.x,lightPos.y)<1.){
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 d=texture2D(depthMap,lightPos.xy+vec2(x,y)/1024.).rg;
    shadow+=step(d.r+d.g/255.+.0065,lightPos.z)/9.;
   }
  }
  vec2 uv=abs(n.z)>.65?p.xy:vec2(p.x+p.y,p.z);
  float noise=grain(floor(uv*165.))-.5;
  vec3 color=mat>9.5?houseSurface(c,floor(mat-9.5),localUV):c;
  if(mat<-.5){gl_FragColor=vec4(vec3(.923,.923,.882)*(1.-.19*shadow),1.);return;}
  if(mat==1.)color*=.97+.12*grain(floor(uv*vec2(2.63,7.4)));
  if(mat==2.)color*=.97+.055*sin(uv.y*220.+sin(uv.x*5.+uv.y*22.)*2.);
  if(mat==3.)color*=.97+.07*grain(floor(uv*vec2(4.,3.23)));
  float sun=abs(dot(n,normalize(vec3(-.53,.38,1.))));
  color*=.69+.39*sun+.055*abs(n.z)+noise*.045;
  color*=1.-.23*shadow;
  color*=.84+.16*smoothstep(0.,.54,p.z-base);
  if(mat==4.)color=mix(c*.54,vec3(.9,.95,.98),.18+.18*sin(p.z*3.+uv.x*.63));
  gl_FragColor=vec4(color,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(const [i,key] of ['pos','col','normal','kind','coords'].entries()){
  const a=gl.getAttribLocation(program,key)
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,3,3,1,2][i],gl.FLOAT,false,48,[0,12,24,36,40][i])
 }
 const fb=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer()
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
 gl.enable(gl.DEPTH_TEST)
 let cached,center,span
 function upload(faces){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(const f of faces)for(const p of f.points)p.forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)})
  center=HouseModel.mix(lo,hi,.5);span=Math.hypot(...hi.map((x,i)=>x-lo[i]))
  const data=new Float32Array((faces.length+2)*36)
  let cursor=0
  function add(points,color,kind,uv){
   const [a,b,c]=points,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i])
   const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),len=Math.hypot(...n)||1
   const attrs=[...HouseModel.rgb(color).map(x=>x/255),...n.map(x=>x/len),kind]
   for(let i=0;i<3;i++){data.set(points[i],cursor);data.set(attrs,cursor+3);if(uv)data.set(uv[i],cursor+10);cursor+=12}
  }
  for(const f of faces)add(f.points,f.color,f.coat!=null?10+f.coat:({brick:1,wood:2,tile:3,glass:4})[f.material]||0,f.uv)
  const g=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([x,y])=>[center[0]+x*span,center[1]+y*span,lo[2]-.005])
  add([g[0],g[1],g[2]],'#ffffff',-1);add([g[0],g[2],g[3]],'#ffffff',-1)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  gl.uniform3fv(loc('center'),center);gl.uniform1f(loc('span'),span);gl.uniform1f(loc('base'),lo[2])
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(gl.TEXTURE_2D,null)
  gl.viewport(0,0,1024,1024);gl.uniform1i(loc('depthPass'),1)
  gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLES,0,faces.length*3)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.uniform1i(loc('depthPass'),0);cached=faces
 }
 function draw(faces,az,tilt,zoom,px=0,py=0){
  const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(2,devicePixelRatio)
  if(!W||!H)return
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){
   canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
  }
  if(cached!==faces)upload(faces)
  const s=Math.sin(az),c=Math.cos(az),t=Math.sin(tilt),u=Math.cos(tilt)
  const scale=.92*Math.min(W,H)/span*zoom
  gl.uniform2f(loc('pan'),2*px/W,-2*py/H)
  gl.uniform4f(loc('rot'),s,c,t,u);gl.uniform2f(loc('size'),2*scale/W,2*scale/H)
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.923,.923,.882,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLES,0,faces.length*3+6)
  // Keep a picked surface point at the same screen position during orbit and zoom.
  draw.anchor=(x,y)=>{
   const hit=draw.pick(x,y)
   if(!hit)return null
   const [a,b,z]=hit.point.map((v,i)=>v-center[i])
   return (angle,pitch,magnification)=>{
    const k=scale*magnification/zoom,sn=Math.sin(angle),cs=Math.cos(angle)
    return [x-W/2-(a*cs-b*sn)*k,y-H/2-((a*sn+b*cs)*Math.sin(pitch)-z*Math.cos(pitch))*k]
   }
  }
  draw.project=p=>{
   const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2],r=s*x+c*y
   return [px+W/2+(x*c-y*s)*scale,py+H/2+(r*t-z*u)*scale,r*u+z*t]
  }
 }
 draw.pick=(x,y)=>{
  let best=-Infinity,hit
  for(const face of cached){
   const [a,b,c]=face.points.map(draw.project)
   const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
   if(Math.abs(det)<1e-7)continue
   const v=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det
   const w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/det
   if(v<0||w<0||v+w>1)continue
   const z=(1-v-w)*a[2]+v*b[2]+w*c[2]
   if(z>best){best=z;hit={...face.target,triangle:face.points,point:face.points[0].map((k,i)=>k*(1-v-w)+v*face.points[1][i]+w*face.points[2][i])}}
  }
  return hit
 }
 return draw
}
