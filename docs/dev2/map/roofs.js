// What a person can stand on above the earth: the tops of the houses, read from their own triangles.
// Pure geometry, without the map: a mesh is a list of x, y, z, nine numbers for a triangle.
window.VillageRoofs=(()=>{
 const {floor,min,max,abs,hypot}=Math,CELL=.5
 // Triangles that look up or down, in cells by place. Walls carry nobody.
 function build(mesh){
  const cells=new Map()
  for(let j=0;j+8<mesh.length;j+=9){
   const [ax,ay,az,bx,by,bz,cx,cy,cz]=mesh.subarray?mesh.subarray(j,j+9):mesh.slice(j,j+9)
   const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
   if(abs(ny)<.15*hypot(nx,ny,nz)||abs(ny)<1e-6)continue
   for(let a=floor(min(ax,bx,cx)/CELL);a<=floor(max(ax,bx,cx)/CELL);a++)for(let b=floor(min(az,bz,cz)/CELL);b<=floor(max(az,bz,cz)/CELL);b++){
    const k=a+','+b,list=cells.get(k)
    if(list)list.push(j);else cells.set(k,[j])
   }
  }
  return {mesh,cells}
 }
 // The highest surface over a place, or null.
 function top(r,x,z){
  const list=r.cells.get(floor(x/CELL)+','+floor(z/CELL)),m=r.mesh
  let best=null
  for(const j of list||[]){
   const ax=m[j],az=m[j+2],bx=m[j+3]-ax,bz=m[j+5]-az,cx=m[j+6]-ax,cz=m[j+8]-az,D=bx*cz-bz*cx
   const u=((x-ax)*cz-(z-az)*cx)/D,v=(bx*(z-az)-bz*(x-ax))/D
   if(u<-1e-3||v<-1e-3||u+v>1.002)continue
   const y=m[j+1]+u*(m[j+4]-m[j+1])+v*(m[j+7]-m[j+1])
   if(best===null||y>best)best=y
  }
  return best
 }
 // How a roof leans at a place: rise to the east and to the north. Over an edge only the side that is there counts.
 function lean(at,x,z,d=.25){
  const h=at(x,z)
  if(h===null)return [0,0]
  const side=(p,q)=>{
   const a=p===null||abs(p-h)>d*2.6?null:(h-p)/d,b=q===null||abs(q-h)>d*2.6?null:(q-h)/d
   return a===null?b??0:b===null?a:(a+b)/2
  }
  return [side(at(x-d,z),at(x+d,z)),side(at(x,z-d),at(x,z+d))]
 }
 // A ladder to the edge of a roof ahead: where it stands, how it is turned, how tall it is.
 // at = roof over a place, land = earth, shut = no place for a foot.
 function ladder(at,land,shut,x,z,turn,reach=1.7){
  const edge=(a,b,s,c)=>{for(let t=-.9;t<reach;t+=.05){const h=at(a+s*t,b+c*t);if(h!==null&&h>land(a+s*t,b+c*t)+1.3)return [t,h]}return null}
  let s=Math.sin(turn),c=Math.cos(turn)
  if(!edge(x,z,s,c))return null
  // Square to the edge.
  const l=edge(x-c*.4,z+s*.4,s,c),r=edge(x+c*.4,z-s*.4,s,c)
  if(l&&r&&abs(r[0]-l[0])<.7){turn-=Math.atan2(r[0]-l[0],.8);s=Math.sin(turn);c=Math.cos(turn)}
  const e=edge(x,z,s,c)
  if(!e)return null
  for(let out=1/3.7;out<.52;out+=.06){
   const rise=e[1]+.06-land(x+s*e[0],z+c*e[0])
   // No ladder is longer than 20 metres: five floors, not nine.
   if(rise>18)return null
   const b=e[0]-.06-rise*out,px=x+s*b,pz=z+c*b
   if(shut(px,pz)||abs(land(px,pz)+rise-e[1]-.06)>1.2)continue
   const tall=e[1]+.06-land(px,pz)
   return {at:[px,pz],turn,height:tall+1.05,depth:(tall+1.05)*rise*out/tall,edge:e[1]}
  }
  return null
 }
 return {build,top,lean,ladder}
})()
