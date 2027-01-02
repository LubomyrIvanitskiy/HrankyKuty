// Where the sections draw a street of their own. The street of the map data is not laid there: two surfaces
// almost at one height flicker when the camera moves. cover.json is made by tools/novyi-rozdil/cover.mjs.
// {x, z, width, rows}: one string for each metre of z, the lengths of bare and covered runs by turns, in base 36.
let map=null
export function setCover(data){
 if(!data){map=null;return}
 const {x,z,width,rows}=data,stride=width+7>>3,bits=new Uint8Array(stride*rows.length)
 rows.forEach((s,j)=>{
  let i=0,on=false
  if(s)for(const q of s.split(' ')){const n=parseInt(q,36);if(on)for(let k=i;k<i+n;k++)bits[j*stride+(k>>3)]|=1<<(k&7);i+=n;on=!on}
 })
 map={x,z,width,height:rows.length,stride,bits}
}
// All four points of the net around the place are covered.
export function covered(x,z){
 if(!map)return false
 const i=Math.floor(x-map.x),j=Math.floor(z-map.z)
 if(i<0||j<0||i>=map.width-1||j>=map.height-1)return false
 const at=(i,j)=>map.bits[j*map.stride+(i>>3)]>>(i&7)&1
 return !!(at(i,j)&&at(i+1,j)&&at(i,j+1)&&at(i+1,j+1))
}
// A pen for what lies flat on the land: leaves out what is under a street of a section. A piece that is under it
// only in part goes down there, so that the two never lie at one height.
export const bare=quad=>map?(a,b,c,d,...paint)=>{
 const p=[a,b,c,d],y=p.map(q=>q[1])
 if(Math.max(...y)-Math.min(...y)<.9){
  const under=p.map(q=>covered(q[0],q[2]))
  if(under.every(Boolean)&&covered((a[0]+c[0])/2,(a[2]+c[2])/2))return
  if(under.some(Boolean))return quad(...p.map((q,i)=>under[i]?[q[0],q[1]-.16,q[2]]:q),...paint)
 }
 quad(a,b,c,d,...paint)
}:quad
