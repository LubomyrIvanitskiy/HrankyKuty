// The questions about a set of street sections: is one near, which buildings are theirs, how is each of them drawn.
// sections.js asks them for the streets of Novyi Rozdil, patched.js for streets that come as a JSON patch.
import {block} from './block.js?v=sv28'
const {hypot,max,min}=Math
export function makeStreets(sections){
 const byId=new Map(sections.map(s=>[s.id,s]))
 const routes=sections.flatMap(s=>s.route?.length>1?[s.route]:[])
 function within(p,[x,z]){
  let yes=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[u,v]=p[j]
   if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
 }
 function nearest(route,x,z){
  let best=Infinity,at
  for(let i=1;i<route.length;i++){
   const [a,b]=route[i-1],u=route[i][0]-a,v=route[i][1]-b
   const t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),d=hypot(x-a-t*u,z-b-t*v)
   if(d<best){best=d;at=[a+t*u,b+t*v]}
  }
  return at
 }
 const paved=sections.flatMap(s=>s.route?.length>1&&s.pave!==false?[s.route]:[])
 // Asked for every tree of a forest, so first a box around the route, then squares only.
 const spans=routes.map(q=>[min(...q.map(p=>p[0])),min(...q.map(p=>p[1])),max(...q.map(p=>p[0])),max(...q.map(p=>p[1]))])
 const near=(x,z,r)=>routes.some((q,n)=>{
  const [l,b,e,t]=spans[n]
  if(x<=l-r||x>=e+r||z<=b-r||z>=t+r)return false
  for(let i=1;i<q.length;i++){
   const a=q[i-1][0],c=q[i-1][1],u=q[i][0]-a,v=q[i][1]-c,k=max(0,min(1,((x-a)*u+(z-c)*v)/(u*u+v*v||1)))
   if((x-a-k*u)**2+(z-c-k*v)**2<r*r)return true
  }
  return false
 })
 const touches=([l,b,r,t])=>routes.some(q=>q.some(([x,z])=>x>l-60&&x<r+60&&z>b-60&&z<t+60))
 // True when a road segment runs along a section's route.
 const along=(x,z,dx,dz)=>follows(paved,x,z,dx,dz)
 // The same for every route, paved or not.
 const driven=(x,z,dx,dz)=>follows(routes,x,z,dx,dz)
 function follows(list,x,z,dx,dz){
  return list.some(q=>{
   for(let i=1;i<q.length;i++){
    const [a,b]=q[i-1],u=q[i][0]-a,v=q[i][1]-b,L=hypot(u,v)
    if(!L||Math.abs(dx*u+dz*v)<.9*L)continue
    const t=max(0,min(1,((x-a)*u+(z-b)*v)/L**2))
    if(hypot(x-a-u*t,z-b-v*t)<8)return true
   }
  })
 }
 function claim(rows,box,list=sections){
  const inBox=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]
  for(const s of list){
   for(const row of rows){
    // A bridge of the map data that the section builds itself: otherwise its path lies on the bed of the lake.
    if(row[0]==='r'&&row[5]===true&&s.bridges?.some(q=>row[4].every(p=>{const o=nearest(q,...p);return hypot(p[0]-o[0],p[1]-o[1])<2}))){row[0]='skip';continue}
    if(row[0]!=='b'||row[5])continue
    let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity
    for(const [x,z] of row[4]){if(x<l)l=x;if(x>r)r=x;if(z<b)b=z;if(z>t)t=z}
    const holds=q=>q[0]>=l&&q[0]<=r&&q[1]>=b&&q[1]<=t&&within(row[4],q)
    if(s.hide?.some(holds)){row[0]='skip';continue}
    const i=s.buildings?.findIndex(o=>holds(o.at))??-1
    if(i<0)continue
    row[5]='section:'+s.id+':b'+i
    if(s.buildings[i].outline)row[4]=s.buildings[i].outline
   }
   s.props?.forEach((o,i)=>{if(inBox(o.at))rows.push(['prop','',0,0,[o.at],'section:'+s.id+':p'+i])})
   for(const [x,z,h=10,r=2.4] of s.trees||[])if(inBox([x,z]))rows.push(['avenue','',h,r,[[x,z]]])
  }
 }
 function drawSection(id,p,ground,quad,tri,fill,detail,lookup=byId,thing=null){
  const [,sid,key]=id.split(':'),s=lookup.get(sid),i=+key.slice(1)
  if(key[0]==='p'){s.props[i].draw({at:p[0],ground,quad,tri,fill,detail,thing});return}
  const spec=s.buildings[i]
  const toward=s.route?.length>1?(x,z)=>nearest(s.route,x,z):null
  if(spec.draw)spec.draw(p,{ground,quad,tri,fill,detail,toward})
  else block(spec,p,ground,quad,tri,fill,detail,toward)
 }
 return {routes,near,touches,along,driven,claim,drawSection}
}
