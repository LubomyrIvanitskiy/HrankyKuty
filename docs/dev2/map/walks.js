// A walk is an object too. It does not stand in the village: it tells how to look at it.
// Its properties depend on its own seconds: [{t,v}, ...]. "time" is the year on screen, so a walk
// may stay in one hour of 1787 or pass through three centuries. Its camera is its part (parent).
// "target" is a point or the id of any object. The camera then follows that object by itself.
globalThis.Walks=(()=>{
 const smooth=u=>u*u*(3-2*u)
 // The key before and after this second, and how far between them we are.
 function span(keys,t){
  let i=keys.length-1
  while(i>0&&keys[i].t>t)i--
  const a=keys[i],b=keys[i+1]
  if(!b||t<=a.t)return [a,a,0]
  const u=(t-a.t)/(b.t-a.t)
  return [a,b,b.linear?u:smooth(u)]
 }
 const held=(keys,t)=>span(keys,t)[0].v
 function number(keys,t){const [a,b,u]=span(keys,t);return a.v+(b.v-a.v)*u}
 function state(world,id,t){
  const walk=world.get(id),camera=[...world.all('camera')].find(o=>o.parent===id)
  t=Math.max(0,Math.min(walk.length,t))
  // The year changes at a key. Only a "linear" clock runs between its keys.
  const [a,b,u]=span(walk.time,t),time=b.linear?a.v+(b.v-a.v)*u:a.v
  const place=v=>{
   const p=typeof v==='string'?world.where(v,time):v
   if(!p)throw Error(id+': немає місця '+v)
   return p
  }
  const [p,q,k]=span(camera.target,t),from=place(p.v),to=q===p?from:place(q.v)
  let caption=held(walk.caption,t)
  if(caption[0]==='@')caption=world.get(caption.slice(1)).name
  return {time,year:Math.floor(time),caption,x:from[0]+(to[0]-from[0])*k,z:from[1]+(to[1]-from[1])*k,
   bearing:number(camera.bearing,t)*Math.PI/180,tilt:number(camera.tilt,t)*Math.PI/180,range:number(camera.range,t)}
 }
 return {state,list:world=>[...world.all('walk')]}
})()
