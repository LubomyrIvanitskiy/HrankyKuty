// Ground changed by hand: a pit, a mound, a levelled place.
// {corner:[x,z],size:[w,h],cells} in village metres, one cell for each metre, cells in centimetres.
// The surveyed relief stays as it is: this is only what was added to it or taken away.
globalThis.VillageSoil=(()=>{
 const {floor,ceil,min,max,abs,round,hypot}=Math
 const LIMIT=480,DEEP=3000
 const make=([x,z])=>({corner:[floor(x)-8,floor(z)-8],size:[17,17],cells:new Float32Array(289)})
 // A copy for painting. The saved one stays untouched until it is kept.
 const open=s=>({corner:[...s.corner],size:[...s.size],cells:Float32Array.from(s.cells)})
 const valid=s=>Array.isArray(s?.corner)&&s.corner.every(Number.isInteger)&&Array.isArray(s.size)&&s.size.every(n=>Number.isInteger(n)&&n>1&&n<=LIMIT)&&s.cells?.length===s.size[0]*s.size[1]
 function lift({corner,size,cells},x,z){
  const a=x-corner[0],b=z-corner[1],i=floor(a),j=floor(b),w=size[0]
  if(i<0||j<0||i>=w-1||j>=size[1]-1)return 0
  const u=a-i,v=b-j,k=j*w+i
  return ((cells[k]*(1-u)+cells[k+1]*u)*(1-v)+(cells[k+w]*(1-u)+cells[k+w+1]*u)*v)/100
 }
 // Room for a brush. false = the place would grow too large.
 function grow(s,x,z,r){
  const [a,b]=s.corner,[w,h]=s.size,x0=floor(x-r)-1,z0=floor(z-r)-1,x1=ceil(x+r)+1,z1=ceil(z+r)+1
  if(x0>=a&&z0>=b&&x1<a+w&&z1<b+h)return true
  const A=min(a,x0<a?x0-16:a),B=min(b,z0<b?z0-16:b),W=max(a+w,x1>=a+w?x1+17:0)-A,H=max(b+h,z1>=b+h?z1+17:0)-B
  if(W>LIMIT||H>LIMIT)return false
  const next=new Float32Array(W*H)
  for(let j=0;j<h;j++)next.set(s.cells.subarray(j*w,j*w+w),(j+b-B)*W+a-A)
  s.corner=[A,B];s.size=[W,H];s.cells=next
  return true
 }
 // tool: dig, heap or level. amount: metres at the middle of the brush; for level a share 0..1.
 // ground(x,z) is the present height there, goal the height to level to.
 function stamp(s,tool,x,z,r,amount,ground,goal){
  if(!grow(s,x,z,r))return false
  const w=s.size[0],[a,b]=s.corner
  for(let j=ceil(z-r);j<=z+r;j++)for(let i=ceil(x-r);i<=x+r;i++){
   const q=1-hypot(i-x,j-z)**2/(r*r)
   if(q<=0)continue
   const k=(j-b)*w+i-a,f=q*q
   if(tool==='level')s.cells[k]+=(goal-ground(i,j))*100*min(1,amount*min(1,f*1.6))
   else s.cells[k]+=(tool==='dig'?-100:100)*amount*f
   s.cells[k]=max(-DEEP,min(DEEP,s.cells[k]))
  }
  return true
 }
 // The smallest record that keeps the shape, or null when nothing is left of it.
 function pack(s){
  const [w,h]=s.size
  let x0=w,x1=-1,z0=h,z1=-1,top=0
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const v=round(s.cells[j*w+i])
   if(v){x0=min(x0,i);x1=max(x1,i);z0=min(z0,j);z1=max(z1,j);top=max(top,abs(v))}
  }
  if(x1<0||top<3)return null
  x0--;z0--;x1++;z1++
  const W=x1-x0+1,H=z1-z0+1,cells=[]
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)cells.push(i<0||j<0||i>=w||j>=h?0:round(s.cells[j*w+i])||0)
  const corner=[s.corner[0]+x0,s.corner[1]+z0]
  return {corner,size:[W,H],cells,at:[corner[0]+(W-1)/2,corner[1]+(H-1)/2],height:top/100,width:max(W,H)-1}
 }
 const box=s=>[...s.corner,s.corner[0]+s.size[0],s.corner[1]+s.size[1]]
 return {make,open,valid,lift,stamp,pack,box}
})()
