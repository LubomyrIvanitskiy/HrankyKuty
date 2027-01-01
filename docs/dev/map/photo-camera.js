// Snapshot the ray through the centre of the rendered image, including
// the off-axis walking projection. X is east, Z north, Y up, in map metres.
globalThis.PhotoCamera=(()=>{
 function read({F,R,B,lx,ly,shift,x,y,z,above}){
  const [dx,dy,dz]=F.map((v,i)=>v-shift*B[i]/ly)
  const planar=Math.hypot(dx,dz)
  const az=planar<1e-6?Math.atan2(-R[2],R[0]):Math.atan2(dx,dz)
  const degrees=a=>a*180/Math.PI
  const round=n=>+n.toFixed(3)
  const pose=[x,y,z,above,degrees(az),degrees(Math.atan2(dy,planar)),lx,ly,shift].map(round)
  if(!pose.every(Number.isFinite)||lx<=0||ly<=0)return null
  pose[4]=round((pose[4]+360)%360)
  return pose
 }
 function label([x,y,z,above,az,pitch]){
  const dir=['Пн','ПнСх','Сх','ПдСх','Пд','ПдЗх','Зх','ПнЗх'][Math.round(az/45)%8]
  return 'X '+x.toFixed(1)+' · Z '+z.toFixed(1)+' · '+above.toFixed(1)+' м над землею\n'+dir+' '+(Math.round(az)%360)+'° · нахил '+pitch.toFixed(1)+'°'
 }
 function encode(pose){
  return pose?'cam1|'+pose.join('|'):''
 }
 function footHash(year,x,z,heading,tilt,level){
  return 'foot/'+(year?year+'/':'')+[x,z,heading].map(v=>v.toFixed(3)).join('/')+'/'+tilt.toFixed(6)+(level===undefined?'':'/'+level.toFixed(2))
 }
 function aerialHash(year,[x,y,z,,az,pitch],range){
  return 'camera/'+[year,x,y,z,az,pitch,+range.toFixed(3)].join('/')
 }
 function aerialTarget(hash){
  const parts=hash.split('/')
  if(parts.shift()!=='#camera'||parts.length!==7||!parts.every(v=>/^-?\d{1,5}(?:\.\d{1,6})?$/.test(v)))return null
  const [year,x,y,z,az,pitch,range]=parts.map(Number)
  if(!Number.isInteger(year)||Math.abs(x)>25000||Math.abs(z)>25000||y< -500||y>15000||
     az<0||az>=360||pitch< -90||pitch>0||range<1||range>1800)return null
  return {year,x,y,z,az,pitch,range}
 }
 return {read,label,encode,footHash,aerialHash,aerialTarget}
})()
