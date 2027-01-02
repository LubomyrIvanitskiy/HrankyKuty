export const widths={primary:9,secondary:8,tertiary:7,residential:5.6,minor:5.6,service:3.6,track:3,path:1.6,footway:1.8,cycleway:2.2,steps:1.6,pedestrian:4,rail:2.4}
export const walking=c=>['path','footway','pedestrian','cycleway','steps'].includes(c)
// Bucket each segment with the shoulder and up to 6 m of crown clearance.
export function roadIndex(rows,roads=[]){
 const grid=new Map(),cell=x=>Math.floor(x/32)
 function add([x,z],[u,v],r){
  const a=u-x,b=v-z,l=a*a+b*b||1,h=r+6,item={x,z,a,b,l,r}
  for(let i=cell(Math.min(x,u)-h);i<=cell(Math.max(x,u)+h);i++)
   for(let j=cell(Math.min(z,v)-h);j<=cell(Math.max(z,v)+h);j++){
    const k=i*65536+j
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(item)
   }
 }
 for(const [k,c,,,p] of rows)if(k==='r')add(p[0],p[1],(widths[c]||4)/2)
 for(const [w,p] of roads)if(w>0)for(let i=1;i<p.length;i++)add(p[i-1],p[i],w/2)
 return (u,v,m=0)=>{
  const list=grid.get(cell(u)*65536+cell(v))
  if(list)for(const {x,z,a,b,l,r} of list){
   const t=Math.max(0,Math.min(1,((u-x)*a+(v-z)*b)/l))
   if((u-x-t*a)**2+(v-z-t*b)**2<=(r+m)**2)return true
  }
  return false
 }
}
