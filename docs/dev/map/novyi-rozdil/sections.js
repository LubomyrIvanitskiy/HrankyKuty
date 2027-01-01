// Connects the street sections to the streamed city. Sections never edit shared files.
import sections from './sections/index.js?v=sv3'
import {block} from './block.js?v=sv3'
const {hypot,max,min}=Math
const byId=new Map(sections.map(s=>[s.id,s]))
export const routes=sections.flatMap(s=>s.route?.length>1?[s.route]:[])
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
export const near=(x,z,r)=>routes.some(q=>{const p=nearest(q,x,z);return hypot(p[0]-x,p[1]-z)<r})
export const touches=([l,b,r,t])=>routes.some(q=>q.some(([x,z])=>x>l-60&&x<r+60&&z>b-60&&z<t+60))
// True when a road segment runs along a section's route.
export const along=(x,z,dx,dz)=>follows(paved,x,z,dx,dz)
// The same for every route, paved or not.
export const driven=(x,z,dx,dz)=>follows(routes,x,z,dx,dz)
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
export function claim(rows,box,list=sections){
 const inBox=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]
 for(const s of list){
  for(const row of rows){
   if(row[0]!=='b'||row[5])continue
   if(s.hide?.some(q=>within(row[4],q))){row[0]='skip';continue}
   const i=s.buildings?.findIndex(b=>within(row[4],b.at))??-1
   if(i<0)continue
   row[5]='section:'+s.id+':b'+i
   if(s.buildings[i].outline)row[4]=s.buildings[i].outline
  }
  s.props?.forEach((o,i)=>{if(inBox(o.at))rows.push(['prop','',0,0,[o.at],'section:'+s.id+':p'+i])})
  for(const [x,z,h=10,r=2.4] of s.trees||[])if(inBox([x,z]))rows.push(['avenue','',h,r,[[x,z]]])
 }
}
export function drawSection(id,p,ground,quad,tri,fill,detail,lookup=byId){
 const [,sid,key]=id.split(':'),s=lookup.get(sid),i=+key.slice(1)
 if(key[0]==='p'){s.props[i].draw({at:p[0],ground,quad,tri,detail});return}
 const spec=s.buildings[i]
 if(spec.draw)spec.draw(p,{ground,quad,tri,fill,detail})
 else block(spec,p,ground,quad,tri,fill,detail,s.route?.length>1?(x,z)=>nearest(s.route,x,z):null)
}
