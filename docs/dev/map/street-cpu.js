// Daylight fallback for the embedded annotation view. Use the same village
// vertex buffers, camera and picking rays as the WebGL pass.
function streetCPU(canvas){
 window.streetSimple=true
 const ctx=canvas.getContext('2d',{alpha:false}),noop=()=>{}
 const gl=new Proxy({getExtension:()=>null,getError:()=>0,createTexture:()=>({}),getParameter:()=>0},{get:(o,k)=>o[k]??noop})
 let main,active,vertices,indices,frame,depth,w,h,running=true,changed=false,bias=1
 const u={},p=new Float64Array(12),q=new Float64Array(16)
 function effect(){
  const fx={isReady:()=>fx===main}
  for(const k of ['Float','Int','Float2','Float3','Float4'])fx['set'+k]=(name,...args)=>{if(fx===main)u[name]=args.length===1?args[0]:args}
  main??=fx
  return fx
 }
 function clear(){
  w=canvas.width;h=canvas.height
  if(!frame||w!==frame.width||h!==frame.height){frame=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
  depth.fill(0);changed=true
  const a=frame.data
  for(let y=0;y<h;y++){
   const t=Math.min(1,2*y/h)
   for(let i=y*w*4,end=i+w*4;i<end;i+=4){a[i]=95+98*t;a[i+1]=161+56*t;a[i+2]=226+6*t;a[i+3]=255}
  }
 }
 function raster(a,b,c,r,g,blue){
  const az=1/q[a+2],bz=1/q[b+2],cz=1/q[c+2]
  const x=(1+q[a]*az)*w*.5,y=(1-u.eyeShift-q[a+1]*az)*h*.5
  const X=(1+q[b]*bz)*w*.5,Y=(1-u.eyeShift-q[b+1]*bz)*h*.5
  const U=(1+q[c]*cz)*w*.5,V=(1-u.eyeShift-q[c+1]*cz)*h*.5
  const left=Math.max(0,Math.ceil(Math.min(x,X,U)-.5)),right=Math.min(w-1,Math.floor(Math.max(x,X,U)-.5))
  const top=Math.max(0,Math.ceil(Math.min(y,Y,V)-.5)),bottom=Math.min(h-1,Math.floor(Math.max(y,Y,V)-.5))
  if(right<left||bottom<top)return
  const det=(X-x)*(V-y)-(Y-y)*(U-x)
  if(Math.abs(det)<.01)return
  const dx=(V-y)/det,dy=(x-U)/det,ex=(y-Y)/det,ey=(X-x)/det,data=frame.data
  for(let j=top;j<=bottom;j++){
   let m=(left+.5-x)*dx+(j+.5-y)*dy,n=(left+.5-x)*ex+(j+.5-y)*ey
   for(let i=j*w+left,end=j*w+right;i<=end;i++,m+=dx,n+=ex){
    if(m<0||n<0||m+n>1)continue
    const z=(az+m*(bz-az)+n*(cz-az))*bias
    if(z<depth[i])continue
    depth[i]=z
    const k=i*4;data[k]=r;data[k+1]=g;data[k+2]=blue
   }
  }
 }
 function draw(mode,start,count){
  if(active!==main||!vertices||!frame||u.sky||mode===1||u.objects>2.4||u.objects===1)return
  const a=vertices,I=indices,{front:F,side:R,up:B,offset:O,lens:L}=u
  if(!F||!O||!L)return
  for(let i=start;i<start+count;i+=3){
   const k=(I?I[i]:i)*7
   const x=a[k]+O[0],z=a[k+2]+O[2]
   if(x*x+z*z>360*360||a[k+6]<-4)continue
   let outside=31
   for(let j=0;j<3;j++){
    const t=(I?I[i+j]:i+j)*7,d=j*3
    const x=a[t]+O[0],y=a[t+1]+O[1],z=a[t+2]+O[2]
    const D=p[d+2]=x*F[0]+y*F[1]+z*F[2]
    const X=p[d]=L[0]*(x*R[0]+y*R[1]+z*R[2]),Y=p[d+1]=L[1]*(x*B[0]+y*B[1]+z*B[2])
    outside&=(D<.12?1:0)|(X<-D?2:0)|(X>D?4:0)|(Y+D*u.eyeShift<-D?8:0)|(Y+D*u.eyeShift>D?16:0)
   }
   if(outside)continue
   let n=0
   for(let j=0,prev=6;j<9;prev=j,j+=3){
    if((p[j+2]<.12)!==(p[prev+2]<.12)){
     const t=(.12-p[prev+2])/(p[j+2]-p[prev+2])
     q[n++]=p[prev]+t*(p[j]-p[prev]);q[n++]=p[prev+1]+t*(p[j+1]-p[prev+1]);q[n++]=.12
    }
    if(p[j+2]>=.12){q[n++]=p[j];q[n++]=p[j+1];q[n++]=p[j+2]}
   }
   const s=u.objects?255:300
   for(let j=6;j<n;j+=3)raster(0,j-3,j,a[k+3]*s,a[k+4]*s,a[k+5]*s)
  }
 }
 const engine=new Proxy({getCaps:()=>({maxTexturesImageUnits:8,standardDerivatives:false}),createEffect:effect,enableEffect:f=>active=f,
  createVertexBuffer:a=>a,createDynamicVertexBuffer:a=>a,createIndexBuffer:a=>a,
  bindBuffersDirectly(v,i,l,s,f){vertices=v;indices=i;active=f},
  drawArraysType:draw,drawElementsType:draw,clear,setZOffset:v=>bias=v?1.001:1,
  setSize(W,H){canvas.width=W;canvas.height=H},
  present(){ctx.putImageData(frame,0,0)},stopRenderLoop(){running=false},
  runRenderLoop(cb){
   function step(){
    if(!running)return
    changed=false;cb()
    if(changed)ctx.putImageData(frame,0,0)
    requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
  }
 },{get:(o,k)=>o[k]??noop})
 return {engine,gl}
}
