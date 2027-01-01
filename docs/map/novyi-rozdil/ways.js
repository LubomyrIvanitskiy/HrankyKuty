// The roads and paths of the town as objects. The map data comes in pieces without names, so a piece belongs to the
// registered line (roads.rozdil and paths.rozdil in world.json) that it lies on.
import {walking} from './promenade.js?v=sv16'
const {min,max,hypot,abs,floor}=Math,SQUARE=32
// list: [{id,line,walk}]. Returns (class, [a,b]) => id or undefined.
export function waysIndex(list){
 const grid=new Map()
 for(const {id,line,walk} of list)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],item={id,walk,x,z,a:u-x,b:v-z,l:hypot(u-x,v-z)}
  if(item.l)for(let i=floor((min(x,u)-3)/SQUARE);i<=floor((max(x,u)+3)/SQUARE);i++)for(let j=floor((min(z,v)-3)/SQUARE);j<=floor((max(z,v)+3)/SQUARE);j++){
   const k=i*65536+j;if(grid.has(k))grid.get(k).push(item);else grid.set(k,[item])
  }
 }
 return (cls,[[x,z],[u,v]])=>{
  const X=(x+u)/2,Z=(z+v)/2,l=hypot(u-x,v-z),walk=walking(cls);let best=2,id
  for(const s of grid.get(floor(X/SQUARE)*65536+floor(Z/SQUARE))||[]){
   if(s.walk!==walk||l>2&&s.l>2&&abs(s.a*(u-x)+s.b*(v-z))<.9*l*s.l)continue
   const t=max(0,min(1,((X-s.x)*s.a+(Z-s.z)*s.b)/s.l**2)),d=hypot(X-s.x-t*s.a,Z-s.z-t*s.b)
   if(d<best){best=d;id=s.id}
  }
  return id
 }
}
// Pieces to whole streets: a street goes on through a crossing as straight as it can, in its own class.
export function strokes(pieces){
 const places=new Map(),spot=([x,z])=>{
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of places.get(floor(x)+i+','+(floor(z)+j))||[])if(hypot(p.at[0]-x,p.at[1]-z)<.8)return p
  const p={at:[x,z],ends:[]},k=floor(x)+','+floor(z);if(places.has(k))places.get(k).push(p);else places.set(k,[p]);return p
 }
 const seen=new Set(),all=[]
 for(const [cls,[a,b]] of pieces){
  const p=spot(a),q=spot(b),k=[p.at,q.at].map(String).sort().join('/')+cls
  if(p===q||seen.has(k))continue
  seen.add(k);const s={cls,p,q,next:new Map()};all.push(s);p.ends.push(s);q.ends.push(s)
 }
 for(const list of places.values())for(const n of list){
  const way=s=>{const o=s.p===n?s.q:s.p,dx=o.at[0]-n.at[0],dz=o.at[1]-n.at[1],l=hypot(dx,dz);return [dx/l,dz/l]},pairs=[]
  n.ends.forEach((s,i)=>{for(const o of n.ends.slice(i+1))if(o.cls===s.cls){const [a,b]=way(s),[c,d]=way(o);pairs.push([a*c+b*d,s,o])}})
  for(const [turn,s,o] of pairs.sort((a,b)=>a[0]-b[0]))if(!s.next.has(n)&&!o.next.has(n)&&(turn<-.75||n.ends.length===2)){s.next.set(n,o);o.next.set(n,s)}
 }
 const used=new Set(),out=[]
 const run=(s,n)=>{const line=[];for(let o=s;;){used.add(o);n=o.p===n?o.q:o.p;line.push(n.at);o=o.next.get(n);if(!o||used.has(o))return line}}
 for(const s of all)if(!used.has(s)){const ahead=run(s,s.p),back=s.next.get(s.p);out.push({cls:s.cls,line:[...(back&&!used.has(back)?run(back,s.p).reverse():[]),s.p.at,...ahead]})}
 return out
}
// The point half way along a line.
export function middle(line){
 let all=0;for(let i=1;i<line.length;i++)all+=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
 let left=all/2
 for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b);if(left<=l)return [a+(c-a)*left/(l||1),b+(d-b)*left/(l||1)];left-=l}
 return line[0]
}
