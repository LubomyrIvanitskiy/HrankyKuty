// Orthographic preview, no dependencies on a map engine.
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
 shader(gl.VERTEX_SHADER,'attribute vec3 pos,col;varying vec3 v;void main(){v=col;gl_Position=vec4(pos,1.);}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}')
 gl.linkProgram(program);gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(const [i,key] of ['pos','col'].entries()){
  const loc=gl.getAttribLocation(program,key)
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,i*12)
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.91,.92,.88,1)
 const {sin,cos,hypot}=Math
 return (faces,az,tilt,zoom)=>{
  const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(2,devicePixelRatio)
  canvas.width=W*d;canvas.height=H*d
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(const f of faces)for(const p of f.points)p.forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)})
  const center=HouseModel.mix(lo,hi,.5),span=hypot(...hi.map((x,i)=>x-lo[i]))
  const scale=1.75*Math.min(W,H)/span*zoom,data=[]
  for(const {points,color} of faces){
   const [a,b,c]=points,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i])
   const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3])
   const light=.64+.39*Math.abs((-.4*n[0]+.52*n[1]+.75*n[2])/(hypot(...n)||1))
   const col=HouseModel.rgb(color).map(x=>x*light/255)
   for(const p of points){
    const [x,y,z]=p.map((x,i)=>x-center[i]),r=x*sin(az)+y*cos(az)
    data.push((x*cos(az)-y*sin(az))*scale/W,(z*cos(tilt)-r*sin(tilt))*scale/H,-(z*sin(tilt)+r*cos(tilt))/span,...col)
   }
  }
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,data.length/6)
 }
}
