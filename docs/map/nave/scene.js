'use strict';
const B=BABYLON,V=B.Vector3,M=B.MeshBuilder,C=B.Color3,el=id=>document.getElementById(id)
const canvas=el('hall'),engine=new B.Engine(canvas,true,{stencil:false}),scene=new B.Scene(engine)
const camera=new B.FreeCamera('eye',new V(0,1.64,-7.5),scene)
camera.minZ=.045;camera.maxZ=45
function size(){engine.setHardwareScalingLevel(Math.max(1,Math.sqrt(innerWidth*innerHeight/1150000)));engine.resize();camera.fov=innerWidth<innerHeight?1.42:1.06}
size();window.addEventListener('resize',size)
const sky=new B.HemisphericLight('light',new V(.3,1,-.44),scene)
sky.groundColor=new C(.71,.64,.58);sky.intensity=.95
const lamp=new B.PointLight('lamp',new V(0,4,1.8),scene)
lamp.diffuse=new C(1,.85,.63);lamp.intensity=.42;lamp.range=9
const palette=new Map(),groups=new Map()
function mat(key){
 if(palette.has(key))return palette.get(key)
 const m=new B.StandardMaterial(key,scene);m.backFaceCulling=false
 m.specularColor=new C(.046,.039,.032)
 if(key[0]==='#')m.diffuseColor=C.FromHexString(key)
 else if(key==='rug'||key==='cloth'){
  const tex=new B.DynamicTexture(key,{width:512,height:512},scene,true)
  const c=tex.getContext(),rug=key==='rug'
  c.fillStyle=rug?'#83332c':'#fff9ef';c.fillRect(0,0,512,512)
  function flower(x,y,r){
   for(let j=0;j<8;j++){let t=j*Math.PI/4;c.fillStyle=rug?'#c59269':'#ab3940';c.beginPath();c.ellipse(x+r*.68*Math.cos(t),y+r*.68*Math.sin(t),r*.42,r*.19,t,0,7);c.fill()}
   c.fillStyle=rug?'#ddc397':'#78272c';c.beginPath();c.arc(x,y,r*.26,0,7);c.fill()
  }
  for(const x of [0,430]){
   c.fillStyle=rug?'#65412b':'#fae7dd';c.fillRect(x,0,82,512)
   for(const u of [4,12,69,77]){c.fillStyle=rug?'#d7b590':'#943039';c.fillRect(x+u,0,3,512)}
   for(let y=16;y<512;y+=32)flower(x+41,y,15)
  }
  if(rug)for(let j=0;j<4;j++)for(let k=0;k<3;k++)flower(140+k*116,64+j*128,k===1?34:19)
  tex.update();tex.vScale=rug?6:1;m.diffuseTexture=tex
 }else{m.diffuseTexture=new B.Texture('nave/'+key+'.webp',scene);m.emissiveColor=new C(.09,.07,.04)}
 if(key==='#fffbe5')m.emissiveColor=new C(.86,.83,.72)
 if(key==='#d6a343')m.specularColor=new C(.54,.4,.18)
 palette.set(key,m);groups.set(m,[]);return m
}
const white='#f5f3ea',ivory='#eee5d5',oak='#763718',deep='#502313',gold='#d6a343',brass='#9b692a',lit='#fffbe5',wine='#702428'
function loc(mesh,k,x,y,z,rz=0,ry=0){
 mesh.position.set(x,y,z);mesh.rotation.set(0,ry,rz);mesh.material=mat(k);groups.get(mesh.material).push(mesh);return mesh
}
function box(k,x,y,z,width,height,depth,rz=0,ry=0){return loc(M.CreateBox('',{width,height,depth},scene),k,x,y,z,rz,ry)}
function pic(k,x,y,z,width,height,ry=0){return loc(M.CreatePlane('',{width,height},scene),k,x,y,z,0,ry)}
function rod(k,x,y,z,r,height){return loc(M.CreateCylinder('',{diameter:2*r,height,tessellation:12},scene),k,x,y,z)}
function orb(k,x,y,z,r,h=r){return loc(M.CreateSphere('',{diameterX:r*2,diameterZ:r*2,diameterY:h*2,segments:5},scene),k,x,y,z)}
const {sin,cos,PI}=Math
function arch(k,x,y,z,r,w,d,start=0,end=PI,n=32){
 for(let j=0;j<n;j++){const a=start+(end-start)*(j+.5)/n;box(k,x+r*cos(a),y+r*sin(a),z,w,(r+w*.5)*(end-start)/n*1.02,d,a)}
}
// Long axis points east. The two transverse arms open underneath the drum.
box(ivory,0,-.09,0,6.7,.18,18)
box(ivory,0,-.091,0,14.2,.18,7.1)
for(const s of [-1,1]){
 box(white,0,4,s*9,6.8,8,.22)
 box(white,s*7.1,3.6,0,.22,7.2,7.1)
 for(const t of [-1,1]){
  box(white,s*3.35,3.8,t*6.25,.24,7.6,5.45)
  box(white,s*3.24,6.68,t*3.69,.65,1.87,.58)
  box(white,s*5.21,3.65,t*3.55,3.8,7.3,.22)
  box(white,s*3.12,3.55,t*3.28,.61,7.1,.63)
  box(ivory,s*3.12,.14,t*3.28,.7,.28,.72)
  box(white,s*4.98,4.91,t*3.02,4.1,.55,.55)
  box(white,s*4.98,7.18,t*1.78,4.2,.22,3.59)
 }
 if(s===1)for(const z of [-6.27,6.27]){
  for(let j=0;j<32;j++){let a=PI*(j+.5)/32;box(white,3.31*cos(a),4.65+3.31*sin(a),z,.2,.35,5.55,a)}
 }
}
for(const s of [-1,1]){
 const x=s*6.94
 box(lit,x,2.44,0,.05,2.98,1.92)
 for(let j=-16;j<=16;j++)box(lit,x,3.92,j*.058,.05,Math.sqrt(1-(j/17)**2)*1.84,.063)
 for(const z of [-.96,-.17,.17,.96])box(brass,x-s*.05,2.42,z,.056,3,.036)
 for(const h of [1,1.68,3.43,3.92])box(brass,x-s*.06,h,0,.06,.044,2)
 box(ivory,x-s*.11,.92,0,.34,.15,2.34)
 for(let j=0;j<24;j++){let a=PI*(j+.5)/24;box(ivory,x-s*.07,3.92+sin(a),cos(a),.18,.14,.147,0).rotation.x=a}
 for(const side of [-1,1]){
  box(ivory,x-s*.08,2.44,side*1.06,.19,2.96,.13)
  box(gold,x-s*.1,3.94,side*1.06,.22,.045,.26)
  orb(brass,x-s*.105,4.08,side*1.06,.065,.12)
 }
 box(oak,x-s*.09,1.23,2.35,.14,2.46,1.04)
 for(const z of [-2.35,1.53])pic('book',x-s*.1,2.02,z,.58,.73,s*PI/2)
}
for(let j=0;j<3;j++)box('rug',(j-1)*2.03,.014,-2.52,j===1?2.29:1.38,.022,12.65)
box(ivory,0,.095,6.37,6.44,.19,5.18)
box('rug',0,.204,6.34,2.45,.022,5.09)
box(oak,0,1.48,-8.84,2.25,2.96,.16)
for(const x of [-.54,.54])box(deep,x,1.43,-8.73,1,2.72,.065)
for(const s of [-1,1]){
 for(let i=0;i<4;i++){
  const z=2.4-i*1.15
  box(oak,s*4.68,.5,z,2.46,.1,.46)
  box(deep,s*4.68,.84,z-.22,2.46,.59,.08)
  for(const x of [3.51,5.85])box(oak,s*x,.4,z,.095,.8,.52)
 }
 for(const z of [-3.42,3.42]){
  const x=s*4.51
  box(oak,x,.55,z,1.23,1.1,.42)
  box(deep,x,2.05,z,1.21,2.12,.22)
  pic(s<0?'mary':'christ',x,2.05,z-Math.sign(z)*.13,.9,1.89,z<0?PI:0)
  box(gold,x,3.1,z,1.25,.09,.31)
  rod(gold,x,3.41,z,.032,.54);box(gold,x,3.51,z,.34,.06,.06)
 }
}
// Carved screen, with separate relief and photographic inset panels.
const Z=4.96
// UVs on the front-facing panels use the front elevation as their common atlas.
function inset(x,y,z,w,h,left,top,right,bottom){
 const panel=pic('screen',x,y,z,w,h)
 const uv=panel.getVerticesData(B.VertexBuffer.UVKind)
 for(let i=0;i<uv.length;i+=2){
  uv[i]=(left+uv[i]*(right-left))/1151
  uv[i+1]=1-(bottom-uv[i+1]*(bottom-top))/1536
 }
 panel.setVerticesData(B.VertexBuffer.UVKind,uv)
}

for(let i=-3;i<=3;i++){
 const x=i*.91
 box(oak,x,.69,Z,.92,1.04,.29)
 pic('base',x,.68,Z-.16,.81,.84)
 if(i){
  box(deep,x,2.08,Z,.91,1.95,.26)
  pic(['red','angel','mary','','christ','red','angel'][i+3],x,2.05,Z-.15,.83,1.78)
  box(oak,x,3.02,Z,1,.18,.39)
  box(gold,x,3.11,Z,1,.036,.39)
  if(Math.abs(i)===3)orb(gold,x,3.19,Z,.11)
 }
 for(const h of [.25,1.13,1.21])box(gold,x,h,Z-.17,.91,.038,.09)
}
for(let i=-4;i<=3;i++){
 const x=(i+.5)*.91
 rod(oak,x,1.59,Z-.17,.084,2.81)
 pic('trim',x,2.06,Z-.26,.135,1.58)
 for(const h of [.33,1.13,1.27,2.86,2.96])rod(gold,x,h,Z-.17,.1,.053)
}
inset(0,1.57,Z-.18,.89,2.67,437,355,763,969)
for(const s of [-1,1]){
 inset(s*1.82,1.65,Z-.18,.82,2.82,...(s<0?[15,368,184,965]:[976,368,1149,965]))
 for(const dx of [-.28,.28])rod(brass,s*1.82+dx,2.04,Z-.208,.018,1.08)
 arch(gold,s*1.82,2.58,Z-.21,.28,.038,.045)
}
rod(gold,0,2.99,Z-.22,.022,.34);box(gold,0,3.04,Z-.22,.18,.03,.035)
box(gold,0,1.53,Z-.195,.033,2.58,.05)
for(const [r,h,k,d] of [[.58,2.92,oak,.16],[.65,2.92,gold,.04],[1.17,2.97,oak,.16],[1.09,2.97,gold,.04],[1.42,2.97,gold,.058],[1.79,3.33,oak,.38],[1.59,3.33,gold,.067],[2,3.33,gold,.06]])arch(k,0,h,Z,r,d,.33)
for(let j=0;j<17;j++){
 const a=PI*(j+.5)/17
 arch(brass,.876*cos(a),2.95+.876*sin(a),Z-.074,.089,.016,.04,0,2*PI,12)
 box(gold,.974*cos(a),2.95+.974*sin(a),Z-.078,.2,.018,.035,a)
}
for(let j=0;j<27;j++){
 const a=PI*(j+.5)/27
 orb(gold,1.28*cos(a),2.97+1.28*sin(a),Z-.1,.037,.069)
}
for(let j=0;j<9;j++){
 const a=PI*(j+.5)/9,x=1.79*cos(a),y=3.33+1.79*sin(a)
 arch(gold,x,y,Z-.22,.176,.032,.074,0,2*PI,24)
 const disc=loc(M.CreateDisc('',{radius:.164,tessellation:32},scene),'round',x,y,Z-.245)
 for(const sign of [-1,1])orb(gold,x+sign*.204*cos(a),y+sign*.204*sin(a),Z-.235,.028,.044)
}
for(const s of [-1,1]){
 box(oak,s*1.91,3.45,Z,1.21,.7,.32)
 pic('row',s*1.91,3.45,Z-.19,1.18,.62)
 for(const h of [3.14,3.76])box(gold,s*1.91,h,Z-.21,1.23,.045,.07)
}
for(let i=-3;i<=3;i++){
 const x=i*.714,y=5.56-.21*Math.abs(i)-.075*i*i
 box(oak,x,y,Z+.14,.72,1.56,.24)
 pic(['angel','red','mary','christ','high','red','angel'][i+3],x,y,Z-.02,.59,1.32)
 for(const side of [-1,1])rod(gold,x+.323*side,y,Z-.062,.027,1.47)
 arch(gold,x,y+.45,Z-.06,.31,.042,.13,0,PI,12)
 orb(oak,x,y+.87,Z+.07,.245)
 pic('round',x,y+.87,Z-.19,.31,.31)
}
box(gold,0,7.03,Z,.052,.62,.07);box(gold,0,7.11,Z,.39,.05,.07)
box(oak,0,.46,2.58,1.66,.92,.86)
box('cloth',0,.94,2.58,2.08,.09,1.01)
for(const s of [-1,1]){
 pic('base',s*.414,.46,2.14,.75,.7)
 box('cloth',0,.837,2.58+s*.49,2.09,.26,.034)
}
box(deep,0,1,2.4,.54,.055,.42)
const book=pic('book',0,1.031,2.4,.496,.394)
book.rotation.x=PI/2
function candle(x,y,z){
 rod(gold,x,y+.079,z,.06,.158);rod(gold,x,y+.018,z,.104,.031)
 rod('#ffedbe',x,y+.323,z,.037,.319);orb(lit,x,y+.53,z,.028,.068)
}
for(const s of [-1,1]){
 candle(s*.41,1,2.76);rod(white,s*.78,1.12,2.52,.124,.25)
 for(let i=0;i<28;i++){
  const r=.2*Math.sqrt(i/28),a=i*2.4
  box('#506535',s*.78+r*.5,1.23+.075*cos(r*7),2.52, .009,Math.hypot(r,.1+.15*cos(r*7)),.009,-Math.atan2(r,.1+.15*cos(r*7)),-a)
  orb(i%5?white:'#edc154',s*.78+r*cos(a),1.28+.15*cos(r*7),2.52+r*sin(a),.034)
 }
}
// The altar cross, paired embroidered ribbons and raised frame.
rod(brass,0,1.34,2.93,.019,.68);box(gold,0,1.57,2.93,.24,.032,.038)
for(const s of [-1,1]){
 box(gold,s*.247,1.035,2.4,.024,.02,.398)
 box(gold,0,1.035,2.4+s*.191,.508,.02,.021)
 inset(s*.068,1.351,2.886,.082,.31,522,804,572,963)
 for(let j=0;j<12;j++){
  const x=s*(.32+.017*sin(j*3.8)),z=2.22+j*.039
  orb('#567040',x,1.037,z,.049,.025)
  orb(white,x,1.071+.012*cos(j),z,.04,.034)
 }
}
for(let i=0;i<19;i++){
 const x=(i-9)*.033
 orb(white,x,1.07+.015*cos(i),2.663+.018*sin(i*2),.043,.04)
}
const runner=new B.DynamicTexture('rushnyk',{width:1024,height:96},scene,true)
const stitch=runner.getContext()
stitch.fillStyle='#fffaf0';stitch.fillRect(0,0,1024,96)
for(const y of [6,11,82,87]){
 stitch.fillStyle='#95323a';stitch.fillRect(0,y,1024,2)
}
for(let i=0;i<16;i++){
 const cx=i*64+32
 for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++){
  const x=Math.abs(a),y=Math.abs(b),d=x+y
  if(d===7||d===4||x===y&&x<5||Math.min(x,y)===0&&d<4){
   stitch.fillStyle=d===4?'#42241e':'#9c2732'
   stitch.fillRect(cx+a*4,46+b*4,3,3)
  }
 }
}
runner.update()
const clothEdge=pic('cloth',0,.837,2.067,2.09,.215)
groups.get(clothEdge.material).pop()
clothEdge.material=new B.StandardMaterial('embroidery',scene)
clothEdge.material.diffuseTexture=runner
clothEdge.material.specularColor=C.Black()

rod(brass,0,6.27,.12,.023,2.42)
for(const [n,r,y] of [[16,.93,3.91],[12,.64,4.43],[8,.38,4.94]]){
 rod(gold,0,y,.12,.087,.8);orb(brass,0,y,.12,.25,.19)
 for(let j=0;j<n;j++){
  const a=j*2*PI/n
  box(brass,r*cos(a)/2,y,.12+r*sin(a)/2,r,.036,.042,0,-a)
  candle(r*cos(a),y,.12+r*sin(a))
  orb(gold,r*cos(a),y-.085,.12+r*sin(a),.046,.099)
 }
}
orb(gold,0,3.59,.12,.115,.18)
// Recessed drum, open center and curved inner vault.
for(const z of [-3.64,3.64])for(let j=0;j<68;j++){const x=(j-33.5)*.1,b=4.65+Math.sqrt(Math.max(0,10.96-x*x));box(white,x,(8.15+b)/2,z,.102,8.15-b,.14)}
for(let j=0;j<40;j++){
 const a=2*PI*j/40
 box(white,2.42*cos(a),8.25,2.42*sin(a),.13,1.9,.41,0,-a)
 const r=3.6
 box(ivory,r*cos(a),7.33,r*sin(a),2.45,.17,.79,0,-a)
 for(const h of [7.25,7.43,9.08])box(gold,2.34*cos(a),h,2.34*sin(a),.08,.071,.394,0,-a)
 if(j%5===0)box(lit,2.338*cos(a),8.27,2.338*sin(a),.04,1.19,.49,0,-a)
}
loc(M.CreateSphere('',{diameter:4.97,slice:.5,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene),'#b3c9d2',0,9.1,0)
rod(brass,0,9.36,.12,.024,4.68)
// West gallery above the entrance. Dimensions estimated from the doors.
const galleryY=3.56,edge=-5.82,walnut='#64311c',honey='#a55b2b'
// Spiral on the left facing the sanctuary. Leave a real opening through the loft.
const cx=-2.12,cz=-7.36,R=1.045,steps=22
function slab(x1,x2,z1,z2){
 const x=(x1+x2)/2,z=(z1+z2)/2
 box(white,x,3.35,z,x2-x1,.31,z2-z1)
 box(walnut,x,3.53,z,x2-x1,.06,z2-z1)
}
slab(cx+R,3.265,-8.92,-5.78)
slab(-3.265,cx+R,-8.92,cz-R)
slab(-3.265,cx+R,cz+R,-5.78)
slab(-3.265,cx-R,cz-R,cz+R)
const angle=t=>-PI/2-3*PI*t
const stairPoint=(t,r,h)=>new V(cx+r*cos(angle(t)),h,cz+r*sin(angle(t)))
rod(deep,cx,2.32,cz,.089,4.64)
orb(honey,cx,4.68,cz,.106)
const railPath=[]
for(let j=0;j<steps;j++){
 const t=j/steps,y=(j+1)*galleryY/steps
 const path=[stairPoint(t,.078,y),stairPoint(t,1.012,y),stairPoint(t+.5/steps,1.012,y),stairPoint((j+1)/steps,1.012,y),stairPoint((j+1)/steps,.078,y)]
 const data=new B.VertexData(),pos=[],idx=[]
 for(const dy of [0,-.078])for(const p of path)pos.push(p.x,p.y+dy,p.z)
 for(let k=0;k<5;k++){
  const l=(k+1)%5
  idx.push(k,l,k+5,l,l+5,k+5)
  if(k>0&&k<4)idx.push(0,k+1,k,5,5+k,6+k)
 }
 data.uvs=Array(20).fill(0);data.positions=pos;data.indices=idx;data.normals=[]
 B.VertexData.ComputeNormals(pos,idx,data.normals)
 const tread=new B.Mesh('step',scene);data.applyToMesh(tread)
 loc(tread,j%2?oak:'#894723',0,0,0)
 const p=stairPoint(t,.974,y)
 rod(walnut,p.x,y+.435,p.z,.023,.95)
 rod(honey,cx,y-.046,cz,.113,.058)
}
for(let j=0;j<=steps*4;j++)railPath.push(stairPoint(j/(steps*4),.974,.99+galleryY*j/(steps*4)))
loc(M.CreateTube('rail',{path:railPath,radius:.044,tessellation:10,cap:B.Mesh.CAP_ALL},scene),honey,0,0,0)
for(let i=0;i<=8;i++)rod(oak,cx+R,4.05,cz-R+i*.164,.026,1)
box(walnut,cx+R,4.55,cz-R+.656,.084,.084,1.36)
box(oak,0,3.51,edge,6.51,.18,.18)
box(honey,0,3.44,edge+.09,6.51,.038,.042)
box(deep,0,3.24,edge,6.51,.055,.13)
for(const y of [3.65,4.53])box(walnut,0,y,edge,6.51,.105,.13)
box(honey,0,4.596,edge,6.54,.041,.164)
for(let j=-24;j<=24;j++){
 const x=j*.134
 if(j%8===0){
  box(walnut,x,4.09,edge,.13,1.12,.15)
  box(oak,x,4.67,edge,.18,.058,.18)
  orb(honey,x,4.764,edge,.074,.086)
 }else{
  rod(oak,x,4.09,edge,.024,.82)
  for(const h of [3.79,4.39])box(oak,x,h,edge,.064,.19,.064)
  orb(honey,x,4.07,edge,.045,.15)
  for(const h of [3.9,4.28])rod(walnut,x,h,edge,.042,.042)
 }
}
for(const s of [-1,1]){
 const x=s*6.42
 box(oak,x,.75,1.79,.69,.085,1.03)
 box(ivory,x,.806,1.79,.72,.044,1.07)
 for(const a of [-1,1])for(const b of [-1,1])rod(oak,x+.27*a,.37,1.79+.43*b,.036,.74)
 rod(brass,s*5.84,1.57,3.07,.026,3.13)
 box('#28633e',s*5.84,2.14,3.07,.49,1.49,.035)
 box(gold,s*5.84,2.21,3.04,.044,.55,.025)
 box(gold,s*5.84,2.31,3.04,.29,.045,.025)
}
for(const [m,list] of groups){
 const batch=list.filter(o=>!o.isDisposed())
 if(batch.length>1)B.Mesh.MergeMeshes(batch,true,true)
}
const places=[[0,-7.7,0,-.18],[0,-2.6,0,-.16],[.04,-.38,0,-.16],[.47,-.58,-.49,-1.32],[.86,-6.52,-.08,.19]]
places.push([.15,-7.7,-1.44,-.13])
let upstairs=false,travel=null
const stairsButton=el('stairs')
function updateStairs(){
 const p=camera.position
 stairsButton.hidden=travel!==null||p.z> -5.5||p.x>1.7
 stairsButton.textContent=upstairs?'Спуститися':'Піднятися на хори'
}
function takeStairs(){
 if(travel!==null)return
 travel={time:0,from:camera.position.clone(),yaw:camera.rotation.y,pitch:camera.rotation.x,dir:upstairs?-1:1}
 updateStairs()
}
stairsButton.onclick=takeStairs
function stepStairs(dt){
 const tr=travel,p=camera.position
 tr.time+=dt
 const speed=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:1
 const t=speed?Math.min(1,tr.time/6.4):1
 const a=Math.max(0,Math.min(1,(t-.17)/.72)),b=tr.dir>0?a:1-a
 const pt=stairPoint(b,.687,1.64+galleryY*b)
 const yaw=3*PI*b-PI/2+(tr.dir<0?PI:0)
 if(t<.17){
  const f=t/.17
  const landing=new V(-.87,pt.y,pt.z)
  if(f<.64)V.LerpToRef(tr.from,landing,f/.64,p)
  else V.LerpToRef(landing,pt,(f-.64)/.36,p)
  camera.rotation.y=tr.yaw+Math.atan2(sin(yaw-tr.yaw),cos(yaw-tr.yaw))*f
  camera.rotation.x=tr.pitch*(1-f)+.18*f
 }else{
  const f=Math.max(0,(t-.89)/.11)
  p.copyFrom(pt);p.x+=f*1.48
  camera.rotation.y=yaw-f*1.32
  camera.rotation.x=.18
 }
 if(t===1){upstairs=tr.dir>0;travel=null;updateStairs()}
}
function go(i){travel=null;upstairs=i===4;const [x,z,a,b]=places[i];camera.position.set(x,1.64+(upstairs?galleryY:0),z);camera.rotation.set(b,a,0);updateStairs()}
go(window.location?.hash==="#stairs"?5:window.location?.hash==="#choir"?4:0)
const stick=el('stick'),knob=stick.firstChild
let drag=null,joy=null,u=0,v=0
const clamp=(x,r)=>Math.min(r,Math.max(-r,x))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return
 camera.rotation.y-=(e.clientX-drag.clientX)*.004
 camera.rotation.x=clamp(camera.rotation.x-(e.clientY-drag.clientY)*.0036,1.54)
 drag=e
}
canvas.onlostpointercapture=()=>drag=null
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joy=e.pointerId;stick.onpointermove(e)}
stick.onpointermove=e=>{
 if(joy!==e.pointerId)return
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-47,y=e.clientY-b.top-47,l=Math.max(29,Math.hypot(x,y))
 u=x/l;v=-y/l;knob.style.transform='translate('+u*27+'px,'+(-v*27)+'px)'
}
stick.onlostpointercapture=()=>{joy=null;u=v=0;knob.style.transform=''}
for(const b of document.querySelectorAll('nav button[data-p]'))b.onclick=()=>go(+b.dataset.p)
const keys=new Set()
window.onkeydown=e=>keys.add(e.code);window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>{keys.clear();stick.onlostpointercapture()}
function allowed(x,z){
 if(x<cx+R+.1&&z< -6.09)return false
 if(upstairs)return Math.abs(x)<2.83&&z> -8.37&&z<edge-.32
 const a=Math.abs(x)
 return z<4.19&&z> -8.43&&(a<2.53||a<6.4&&Math.abs(z)<2.72)&&!(a>3.16&&a<6.22&&z> -1.69)&&!(a<1.31&&Math.abs(z-2.58)<.82)
}
scene.executeWhenReady(()=>{
 el('tip').textContent='Стік — іти · Потягни екран, щоб озирнутись'
 setTimeout(()=>el('tip').hidden=true,4200)
})
engine.runRenderLoop(()=>{
 const p=camera.position,a=camera.rotation.y,dt=Math.min(.05,engine.getDeltaTime()/1000)*1.94
 const f=v+keys.has('KeyW')-keys.has('KeyS'),s=u+keys.has('KeyD')-keys.has('KeyA')
 const x=p.x+dt*(f*sin(a)+s*cos(a)),z=p.z+dt*(f*cos(a)-s*sin(a))
 if(travel!==null){stepStairs(dt/1.94);scene.render();return}
 if(x<cx+R+.1&&p.x>=cx+R+.1&&Math.abs(z-(cz+(upstairs?.687:-.687)))<.45){takeStairs();return}
 if(allowed(x,p.z))p.x=x
 if(allowed(p.x,z))p.z=z
 if(f||s)updateStairs()
 scene.render()
})
