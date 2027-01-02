export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function timeline(path,duration){
 let length=0
 const ds=path.map((p,i)=>length+=i?dist(p,path[i-1]):0)
 const ts=path.map(p=>p[2])
 if(!path.length)return {length,ts}
 ts[0]??=0;ts[ts.length-1]??=duration||1
 let a=0
 for(let b=1;b<ts.length;b++)if(ts[b]!=null){
  for(let j=a+1;j<b;j++)ts[j]=ts[a]+(ts[b]-ts[a])*(ds[j]-ds[a])/(ds[b]-ds[a]||1)
  a=b
 }
 return {length,ts}
}
export function pose(path,ts,t){
 if(!path.length)return [-2123,65,0]
 if(path.length===1)return [...path[0].slice(0,2),0]
 let i=1
 while(i<ts.length-1&&ts[i]<t)i++
 const a=path[i-1],b=path[i],f=Math.max(0,Math.min(1,(t-ts[i-1])/(ts[i]-ts[i-1]||1)))
 return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),Math.atan2(b[0]-a[0],b[1]-a[1])]
}
