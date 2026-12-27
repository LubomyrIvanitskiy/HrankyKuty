// Render only the indexed terrain and interleaved meshes used by the village.
// The original engine remains available in compatibility mode.
window.MapGL=(()=>{
 const Constants={MATERIAL_TriangleFillMode:4,MATERIAL_PointListDrawMode:0,ALPHA_COMBINE:1,ALPHA_DISABLE:0}
 // Extend only the village pass. Other passes keep their original vertex layout.
 let surfaceMaterials=false
 function surfacePass(vertexSource,fragmentSource){
  const anchor=' ray=p+offset;',start='vec3 drapeScan(vec3 groundColor)',houses='  if(pastPass>.5&&color.a< -10.){'
  if(!globalThis.HouseGeometry?.coatShader||!vertexSource.includes(anchor)||
     !fragmentSource.includes(start)||!fragmentSource.includes(houses))return {vertexSource,fragmentSource}
  // Interleaved xyz, uv, packed RGB and a material tag in the unused (-.49,-.45) band.
  vertexSource=vertexSource.replace(anchor,` if(c.a<-.4595&&c.a>-.4855){
  finishUV=mod(floor(c.b/vec3(65536.,256.,1.)),256.)/255.;
  color.rg=c.rg;color.b=floor(-1000.*c.a-459.5);color.a=-.48;
 }
`+anchor)
  fragmentSource=fragmentSource.replace(start,HouseGeometry.coatShader+'\n'+start).replace(houses,`  if(color.a<-.4795&&color.a>-.4805){
   float distanceToEye=length(ray);
   vec3 painted=houseSurface(finishUV,floor(color.b+.5),color.rg);
   painted=mix(painted,finishUV,smoothstep(24.,105.,distanceToEye));
   gl_FragColor=vec4(mix(painted,vec3(.76,.81,.81),1.-exp(-distanceToEye*.00048)),1.);return;
  }
`+houses)
  surfaceMaterials=true
  return {vertexSource,fragmentSource}
 }
 class Engine{
  constructor(canvas,aa,options){
   const gl=this.gl=canvas.getContext('webgl',{alpha:false,antialias:aa,stencil:false,preserveDrawingBuffer:false})
   if(!gl)throw Error('WebGL')
   this.webGLVersion=1
   this.offset=this.units=0
  }
  getCaps(){return {maxTexturesImageUnits:this.gl.getParameter(this.gl.MAX_TEXTURE_IMAGE_UNITS)}}
  createEffect({vertexSource,fragmentSource},attributes,uniforms,samplers,defines){
   ;({vertexSource,fragmentSource}=surfacePass(vertexSource,fragmentSource))
   const gl=this.gl,program=gl.createProgram()
   for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,defines+'\n'+source)
    gl.compileShader(shader)
    gl.attachShader(program,shader);gl.deleteShader(shader)
   }
   attributes.forEach((key,i)=>gl.bindAttribLocation(program,i,key))
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const info=gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' ')
    throw Error(info+gl.getProgramInfoLog(program))
   }
   const locations=new Map()
   const location=name=>{
    if(!locations.has(name))locations.set(name,gl.getUniformLocation(program,name))
    return locations.get(name)
   }
   return {program,isReady:()=>true,
    setInt:(k,x)=>gl.uniform1i(location(k),x),setFloat:(k,x)=>gl.uniform1f(location(k),x),
    setFloat2:(k,x,y)=>gl.uniform2f(location(k),x,y),setFloat3:(k,x,y,z)=>gl.uniform3f(location(k),x,y,z),
    setFloat4:(k,x,y,z,w)=>gl.uniform4f(location(k),x,y,z,w)}
  }
  enableEffect(effect){this.gl.useProgram(effect.program)}
  buffer(target,data,dynamic){
   const gl=this.gl,b=gl.createBuffer()
   gl.bindBuffer(target,b);gl.bufferData(target,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
   return b
  }
  createVertexBuffer(data){return this.buffer(this.gl.ARRAY_BUFFER,data,false)}
  createIndexBuffer(data,dynamic){return this.buffer(this.gl.ELEMENT_ARRAY_BUFFER,data,dynamic)}
  updateDynamicIndexBuffer(buffer,data){
   const gl=this.gl;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer)
   gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,data)
  }
  _releaseBuffer(b){this.gl.deleteBuffer(b)}
  bindBuffersDirectly(buffer,index,layout,stride){
   const gl=this.gl
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index)
   let offset=0
   for(let i=0;i<layout.length;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,layout[i],gl.FLOAT,false,stride,offset)
    offset+=layout[i]*4
   }
   if(layout.length===1)gl.disableVertexAttribArray(1)
  }
  drawArraysType(mode,start,count){this.gl.drawArrays(mode,start,count)}
  drawElementsType(mode,start,count){this.gl.drawElements(mode,count,this.gl.UNSIGNED_SHORT,2*start)}
  clear(){this.gl.clear(this.gl.DEPTH_BUFFER_BIT)}
  setState(enabled){const gl=this.gl;enabled?gl.enable(gl.CULL_FACE):gl.disable(gl.CULL_FACE)}
  setDepthFunctionToLessOrEqual(){this.gl.depthFunc(this.gl.LEQUAL)}
  setDepthBuffer(on){const gl=this.gl;on?gl.enable(gl.DEPTH_TEST):gl.disable(gl.DEPTH_TEST)}
  setSize(w,h){this.gl.canvas.width=w;this.gl.canvas.height=h}
  setViewport(_,w,h){this.gl.viewport(0,0,w,h)}
  setAlphaMode(on){
   const gl=this.gl;gl.depthMask(!on)
   if(on){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE)}
   else gl.disable(gl.BLEND)
  }
  setZOffset(n){this.offset=n;this.setZOffsetUnits(this.units)}
  setZOffsetUnits(n){
   const gl=this.gl;this.units=n
   if(this.offset||n){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(this.offset,n)}
   else gl.disable(gl.POLYGON_OFFSET_FILL)
  }
  runRenderLoop(fn){
   const tick=()=>{this.frame=requestAnimationFrame(tick);fn()}
   this.frame=requestAnimationFrame(tick)
  }
  stopRenderLoop(){cancelAnimationFrame(this.frame)}
 }
 return {Engine,Constants,Viewport:class{},get surfaceMaterials(){return surfaceMaterials}}
})()
