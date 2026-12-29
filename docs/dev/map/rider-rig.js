// Small, three-weight CPU skin for the two seated characters.
// In the bind pose +Y is up, +Z is the face and +X is anatomical left.
globalThis.RiderRig=(()=>{
 const {sin,cos,hypot,max,min}=Math,cache={}
 const sub=(a,b)=>a.map((v,i)=>v-b[i])
 const add=(a,b)=>a.map((v,i)=>v+b[i])
 const mul=(a,k)=>a.map(v=>v*k)
 const unit=a=>mul(a,1/max(.00001,hypot(...a)))
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function load(name){
  if(cache[name])return cache[name]
  const [bones,n,raw]=Riders[name],buffer=Uint8Array.from(atob(raw),s=>s.charCodeAt(0)).buffer
  return cache[name]={bones,n,xyz:new Int16Array(buffer,0,n*3),attrs:new Uint8Array(buffer,n*6,n*8),
   idx:new Uint16Array(buffer,n*14),out:new Float32Array(n*6)}
 }
 function frame(a,b){
  const y=unit(sub(b,a)),z=unit(cross([1,0,0],y))
  return [cross(y,z),y,z]
 }
 // Matrix sending a source bone onto its posed segment, with independent length.
 function segment(a,b,u,v,scale){
  const src=frame(a,b),dst=frame(u,v)
  const col=[scale,hypot(...sub(u,v))/hypot(...sub(a,b)),scale]
  const m=[]
  for(let i=0;i<3;i++){
   const row=[0,1,2].map(j=>src.reduce((s,r,k)=>s+r[j]*dst[k][i]*col[k],0))
   m.push(...row,u[i]-dot(row,a))
  }
  return m
 }
 function joint(a,b,length,bend){
  const d=sub(b,a),axis=unit(d),perp=unit(sub(bend,mul(axis,dot(bend,axis))))
  return add(mul(add(a,b),.5),mul(perp,Math.sqrt(max(.001,length**2-dot(d,d)/4))))
 }
 function render(v,at,name,pose,eyes){
  const {bones:b,n,xyz,attrs,idx,out}=load(name)
  const winter=name==='kid',scale=winter?1.21:1,lean=pose.lean,bend=pose.bend
  const base=winter?[0,.445,-.17]:[0,.455,-.39],hip=winter?.595:.81
  function body([x,y,z]){
   const dy=scale*(y-hip),dz=scale*(z-.022)
   return [x*scale+dy*lean,base[1]+dy*cos(bend)-dz*sin(bend),base[2]+dz*cos(bend)+dy*sin(bend)]
  }
  const matrices=[],hands=[]
  function set(i,j,a,c){matrices[i]=segment(b[i],b[j],a,c,scale)}
  const head=body(b[14]),eye=pose.look
  set(20,23,body(b[20]),body(b[23]))
  const turn=(p,center,newCenter,yaw)=>{
   const [x,y,z]=sub(p,center),u=cos(yaw),s=sin(yaw)
   return add(newCenter,mul([u*x+s*z,y,z*u-x*s],scale))
  }
  function rigid(center,target,angle){
   const point=p=>turn(p,center,target,angle),o=point([0,0,0])
   return [0,1,2].flatMap(i=>[point([1,0,0])[i]-o[i],point([0,1,0])[i]-o[i],point([0,0,1])[i]-o[i],o[i]])
  }
  const face=rigid(b[14],head,eye)
  for(let j=0;j<24;j++)matrices[j]=j>=12&&j<=14?face:matrices[20]
  for(const k of [-1,1]){
   const l=k===1?0:4,a=k===1?8:16
   const hipPos=body(b[l+3]),shoulder=body(b[a+2])
   const foot=pose.boot(k),wrist=pose.wrist(k)
   const knee=joint(hipPos,foot,winter?.327:.391,[k*.33,1,.72])
   const elbow=joint(shoulder,wrist,winter?.214:.283,[k*.82,-.67,-.73])
   set(l+3,l+2,hipPos,knee);set(l+2,l+1,knee,foot)
   matrices[l]=matrices[l+1]=rigid(b[l+1],foot,k*.09)
   set(a+2,a+1,shoulder,elbow);set(a+1,a,elbow,wrist)
   matrices[a]=matrices[a+1]
   if(!winter)hands[a]=wrist
  }
  const sign=winter?1:-1
  for(let i=0;i<n;i++){
   const j=i*8,x=xyz[3*i]*.001,y=xyz[3*i+1]*.001,z=xyz[3*i+2]*.001
   let u=0,r=0,w=0
   for(let k=0;k<3;k++){
    const weight=(k<2?attrs[j+6+k]:255-attrs[j+6]-attrs[j+7])/255
    if(!weight)continue
    const bone=attrs[j+3+k],m=matrices[bone]
    // Curl the static open hands around the live oar handles.
    if(hands[bone]&&pose.sweep){
     const [hx,hy,hz]=hands[bone],side=bone===8?1:-1
     const dx=x-b[bone][0],dy=y-b[bone][1],dz=z-b[bone][2]
     const length=max(0,.6*side*dx-.8*dy)
     const angle=min(3.85,max(0,(length-.055)*31))
     const across=.8*dx+.6*side*dy
     u+=weight*(hx+across)
     r+=weight*(hy+(.041+dz*.6)*cos(angle)-.042*min(1,length/.055))
     w+=weight*(hz+min(.068,length*1.24)+(.042+dz*.6)*sin(angle)+across*side*pose.sweep[side>0?0:1])
     continue
    }
    u+=weight*(m[0]*x+m[1]*y+m[2]*z+m[3])
    r+=weight*(m[4]*x+m[5]*y+m[6]*z+m[7])
    w+=weight*(m[8]*x+m[9]*y+m[10]*z+m[11])
   }
   const p=at(sign*u,r,sign*w),q=i*6
   out[q]=p[0];out[q+1]=p[1];out[q+2]=p[2]
   for(let k=0;k<3;k++)out[q+3+k]=attrs[j+k]/255
  }
  // Reuse the interleaved draw buffer. Only the index pass expands triangles.
  const state=cache[name],capacity=v.length+idx.length*7
  if(!state.stream||state.stream.length<capacity)state.stream=new Float32Array(capacity)
  const stream=state.stream
  stream.set(v)
  let pos=v.length
  const limit=winter?760:1190
  for(let i=0;i<idx.length;i+=3){
   if(eyes&&xyz[3*idx[i]+1]>limit&&xyz[3*idx[i+1]+1]>limit&&xyz[3*idx[i+2]+1]>limit)continue
   for(let j=i;j<i+3;j++){
    const q=idx[j]*6
    for(let k=0;k<6;k++)stream[pos++]=out[q+k]
    stream[pos++]=1
   }
  }
  return stream.subarray(0,pos)
 }
 return {render}
})()
