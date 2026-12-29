// The editor and paired reviews use the same Babylon scene. Survey coordinates
// are Z-up. Babylon uses Y-up, so (x, y, z) becomes (x, z, -y).
function previewer(canvas,frame=null){
 const B=window.BABYLON
 if(!B)throw Error('Не завантажився Babylon.js')
 const mobile=matchMedia('(pointer:coarse)').matches
 const engine=new B.Engine(canvas,!mobile,{preserveDrawingBuffer:true,stencil:false},false)
 const scene=new B.Scene(engine)
 scene.clearColor=new B.Color4(.923,.923,.882,1)
 scene.detachControl()
 const camera=new B.FreeCamera('house',B.Vector3.Zero(),scene)
 camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA
 scene.activeCamera=camera
 const vertexSource=`
 precision highp float;
 attribute vec3 position,normal;
 attribute vec4 finish;
 attribute vec2 uv;
 uniform mat4 worldViewProjection;
 uniform vec3 center;
 uniform float span;
 varying vec3 c,p,n,lightPos;
 varying float mat;
 varying vec2 localUV;
 void main(){
  p=vec3(position.x,-position.z,position.y);
  vec3 q=p-center;
  vec3 sun=vec3(q.x+.53*q.z,q.y-.38*q.z,-q.z)/span;
  lightPos=sun*.5+.5;
  c=finish.rgb;mat=finish.a;n=normal;localUV=uv;
  gl_Position=worldViewProjection*vec4(position,1.);
 }`
 const fragmentSource=`
 precision highp float;
 varying vec3 c,p,n,lightPos;
 varying float mat;
 varying vec2 localUV;
 uniform sampler2D depthMap;
 uniform float base;
 ${HouseGeometry.coatShader}
 float grain(vec2 q){vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
  float shadow=0.;
  if(min(lightPos.x,lightPos.y)>0.&&max(lightPos.x,lightPos.y)<1.){
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 d=texture2D(depthMap,lightPos.xy+vec2(x,y)/1024.).rg;
    shadow+=step(d.r+d.g/255.+.0065,lightPos.z)/9.;
   }
  }
  if(mat<-.5){gl_FragColor=vec4(vec3(.923,.923,.882)*(1.-.19*shadow),1.);return;}
  vec2 uv=abs(n.z)>.65?p.xy:vec2(p.x+p.y,p.z);
  float noise=grain(floor(uv*165.))-.5;
  vec3 color=mat>9.5?houseSurface(c,floor(mat-9.5),localUV):c;
  if(mat==1.)color*=.97+.12*grain(floor(uv*vec2(2.63,7.4)));
  if(mat==2.)color*=.97+.055*sin(uv.y*220.+sin(uv.x*5.+uv.y*22.)*2.);
  if(mat==3.)color*=.97+.07*grain(floor(uv*vec2(4.,3.23)));
  float sun=abs(dot(n,normalize(vec3(-.53,.38,1.))));
  color*=.69+.39*sun+.055*abs(n.z)+noise*.045;
  color*=1.-.23*shadow;
  color*=.84+.16*smoothstep(0.,.54,p.z-base);
  if(mat==4.)color=mix(c*.54,vec3(.9,.95,.98),.18+.18*sin(p.z*3.+uv.x*.63));
  gl_FragColor=vec4(color,1.);
 }`
 const surface=new B.ShaderMaterial('finishes',scene,{vertexSource,fragmentSource},{
  attributes:['position','normal','finish','uv'],
  uniforms:['worldViewProjection','center','span','base'],samplers:['depthMap']
 })
 const depth=new B.ShaderMaterial('sun',scene,{
  vertexSource:`precision highp float;
   attribute vec3 position;
   uniform vec3 center;
   uniform float span;
   void main(){
    vec3 q=vec3(position.x,-position.z,position.y)-center;
    gl_Position=vec4(vec3(q.x+.53*q.z,q.y-.38*q.z,-q.z)/span,1.);
   }`,
  fragmentSource:`precision highp float;
   void main(){
    float z=gl_FragCoord.z*255.;
    gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
   }`
 },{attributes:['position'],uniforms:['center','span']})
 surface.backFaceCulling=depth.backFaceCulling=false
 const shadow=new B.RenderTargetTexture('roof shadows',1024,scene,false,true,
  B.Engine.TEXTURETYPE_UNSIGNED_BYTE,false,B.Texture.NEAREST_SAMPLINGMODE)
 shadow.clearColor=new B.Color4(1,1,1,1)
 shadow.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE
 shadow.renderList=[]
 scene.customRenderTargets.push(shadow)
 surface.setTexture('depthMap',shadow)
 const batches=[]
 let cached,center,span,disposed=false,waiting=false
 // Bounded indexed chunks keep the same face order even on 16-bit devices.
 function batch(index,faces,first,count,ground=false){
  let mesh=batches[index]
  if(!mesh){
   mesh=new B.Mesh('hata-'+index,scene)
   mesh.material=surface
   mesh.alwaysSelectAsActiveMesh=true
   batches.push(mesh)
  }
  mesh.metadata={first}
  mesh.isPickable=!ground
  const positions=new Float32Array(count*9),normals=new Float32Array(count*9)
  const finish=new Float32Array(count*12),uv=new Float32Array(count*6)
  for(let i=0;i<count;i++){
   const f=faces[first+i],[a,b,c]=f.points
   const u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j])
   const n=u.map((_,j)=>u[(j+1)%3]*v[(j+2)%3]-u[(j+2)%3]*v[(j+1)%3])
   const len=Math.hypot(...n)||1,normal=n.map(x=>x/len)
   const kind=ground?-1:f.coat!=null?10+f.coat:({brick:1,wood:2,tile:3,glass:4})[f.material]||0
   const rgba=[...HouseModel.rgb(f.color).map(x=>x/255),kind]
   for(let k=0;k<3;k++){
    const j=i*3+k,[x,y,z]=f.points[k]
    positions.set([x,z,-y],3*j)
    normals.set(normal,3*j);finish.set(rgba,4*j)
    if(f.uv)uv.set(f.uv[k],2*j)
   }
  }
  const changed=mesh.getTotalVertices()!==count*3
  for(const [key,data,stride] of [['position',positions,3],['normal',normals,3],['finish',finish,4],['uv',uv,2]]){
   if(changed)mesh.setVerticesData(key,data,true,stride)
   else mesh.updateVerticesData(key,data,key==='position')
  }
  if(changed){
   const indices=new Uint16Array(count*3)
   for(let j=0;j<indices.length;j++)indices[j]=j
   mesh.setIndices(indices)
  }
  if(!ground){
   shadow.renderList.push(mesh)
   shadow.setMaterialForRendering(mesh,depth)
  }else shadow.setMaterialForRendering(mesh,undefined)
 }
 function upload(faces){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(const f of faces)for(const p of f.points)p.forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)})
  if(!faces.length)throw Error('У моделі немає видимих поверхонь')
  // A comparison can lock the camera to one envelope across multiple dates.
  const min=frame?.min||lo,max=frame?.max||hi
  center=HouseModel.mix(min,max,.5);span=Math.max(.01,Math.hypot(...max.map((x,i)=>x-min[i])))
  for(const material of [surface,depth]){
   material.setVector3('center',B.Vector3.FromArray(center))
   material.setFloat('span',span)
  }
  surface.setFloat('base',lo[2])
  shadow.renderList.length=0
  let index=0
  for(let first=0;first<faces.length;first+=21845)
   batch(index++,faces,first,Math.min(21845,faces.length-first))
  // The rest of the ground has exactly the clear colour. Limit the shadow
  // receiver to the projected footprint, including the filter border.
  const h=lo[2]-.005,pad=span/256
  let left=lo[0],right=hi[0],bottom=lo[1],top=hi[1]
  for(const face of faces)for(const [x,y,z] of face.points){
   right=Math.max(right,x+.53*(z-h))
   bottom=Math.min(bottom,y-.38*(z-h))
  }
  const g=[[left-pad,bottom-pad,h],[right+pad,bottom-pad,h],[right+pad,top+pad,h],[left-pad,top+pad,h]]
  batch(index++,[{points:[g[0],g[1],g[2]],color:'#ffffff'},{points:[g[0],g[2],g[3]],color:'#ffffff'}],0,2,true)
  while(batches.length>index)batches.pop().dispose()
  shadow.resetRefreshCounter()
  cached=faces
 }
 function draw(faces,az,tilt,zoom,px=0,py=0){
  const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(mobile?1.5:2,devicePixelRatio,Math.sqrt((mobile?490000:1800000)/(W*H)))
  if(!W||!H||disposed)return
  engine.setSize(Math.round(W*d),Math.round(H*d))
  if(cached!==faces)upload(faces)
  const s=Math.sin(az),c=Math.cos(az),t=Math.sin(tilt),u=Math.cos(tilt)
  const scale=.92*Math.min(W,H)/span*zoom
  camera.position.set(center[0]+s*u*span,center[2]+t*span,-center[1]-c*u*span)
  camera.rotation.set(tilt,-az,0)
  camera.minZ=.001;camera.maxZ=span*8
  camera.orthoLeft=(-W/2-px)/scale;camera.orthoRight=(W/2-px)/scale
  camera.orthoTop=(H/2+py)/scale;camera.orthoBottom=(-H/2+py)/scale
  scene.render()
  if(!waiting&&(!surface.isReady(batches[0])||!depth.isReady(batches[0]))){
   waiting=true
   Promise.all([surface,depth].map(m=>m.forceCompilationAsync(batches[0]))).then(()=>{
    if(!disposed){shadow.resetRefreshCounter();scene.render()}
   }).catch(e=>{if(!disposed)console.error(e)}).finally(()=>waiting=false)
  }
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
  draw.pick=(x,y)=>{
   const ray=scene.createPickingRay(x*canvas.width/W,y*canvas.height/H,B.Matrix.Identity(),camera)
   const hit=scene.pickWithRay(ray)
   if(!hit?.hit)return null
   const face=cached[hit.pickedMesh.metadata.first+hit.faceId],p=hit.pickedPoint
   if(!face||!p)return null
   return {...face.target,triangle:face.points,point:[p.x,-p.z,p.y]}
  }
 }
 draw.dispose=()=>{
  if(disposed)return
  disposed=true;cached=null
  window.removeEventListener('pagehide',leave)
  scene.dispose();engine.dispose()
 }
 function leave(e){if(!e.persisted)draw.dispose()}
 window.addEventListener('pagehide',leave)
 return draw
}
