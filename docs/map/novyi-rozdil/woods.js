// The woods of the town beyond the filmed streets. Nobody has counted these trees: the map data gives the edges of a
// wood, and trees were set inside it once (tools/novyi-rozdil/world.mjs). Since then each has a number, its row in woods.bin:
// nw1 is the first. zones/rozdil.json keeps their years (woods.rozdil).
export const BOUNDS=[-4900,-2100,-1050,2400],LONG=6
const {min,max,sin,cos}=Math
export const wooded=kind=>['forest','wood','park','garden'].includes(kind)
export const covers=(x,z)=>x>=BOUNDS[0]&&x<BOUNDS[2]&&z>=BOUNDS[1]&&z<BOUNDS[3]
// Places for trees inside an outline: [x, z, height].
export function* grow(p,inside){
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),right=max(...xs),end=max(...zs)
 for(let a=min(...xs)+5;a<right;a+=14){
  for(let b=min(...zs)+5;b<end;b+=14){
   const x=a+4*sin(b*4+a),z=b+4*cos(a-b)
   if(inside(p,x,z))yield [x,z,8+2*sin(x)]
  }
  yield null
 }
}
// Decimetres from the corner of the town, 16 bits each.
export function pack(trees){
 const out=new Uint8Array(trees.length*LONG),v=new DataView(out.buffer)
 trees.forEach(([x,z,h],i)=>{v.setUint16(i*LONG,Math.round((x-BOUNDS[0])*10),true);v.setUint16(i*LONG+2,Math.round((z-BOUNDS[1])*10),true);v.setUint16(i*LONG+4,Math.round(h*10),true)})
 return out
}
export function unpack(data){
 if(data.byteLength%LONG)throw Error('woods.bin')
 const v=new DataView(data),r=n=>Math.round(n*10)/10
 return Array.from({length:data.byteLength/LONG},(_,i)=>({id:'nw'+(i+1),at:[r(v.getUint16(i*LONG,true)/10+BOUNDS[0]),r(v.getUint16(i*LONG+2,true)/10+BOUNDS[1])],height:v.getUint16(i*LONG+4,true)/10}))
}
