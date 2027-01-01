// Same camera contract as the filmed village walk. The iframe owns the whole scene.
export function viewer(frame,status,ready,isCity=()=>true){
 let city,waiting=false,previous
 let cpu=false,pending,started=0,timer,active=false
 function poll(){
  clearTimeout(timer)
  if(!active||!pending)return
  try{
   const win=frame.contentWindow
   if(previous&&win?.document===previous){
    if(Date.now()-started>60000)return fail()
    timer=setTimeout(poll,150);return
   }
   previous=null
   if(win?.streetFailed||win?.document?.body?.classList.contains('failed'))return fail()
   if(win?.streetAPI?.follow(...pending)&&win.streetRendered){
    waiting=false
    status.hidden=true;ready(true);return
   }
   if(city&&win?.streetAPI){
    status.hidden=false;status.textContent='Завантажую Новий Розділ…'
   }
  }catch{}
  if(!waiting){waiting=true;started=Date.now();ready(false)}
  if(Date.now()-started>60000)return fail()
  timer=setTimeout(poll,150)
 }
 function fail(){
  clearTimeout(timer);ready(false)
  status.hidden=false;status.textContent=cpu?'Не вдалося відкрити 3D · Повторити ↻':'Спробувати спрощене 3D'
  status.onclick=()=>{cpu=!cpu;frame.removeAttribute('src');start()}
 }
 function start(){
  const [x,z]=pending
  clearTimeout(timer);city=isCity();waiting=true
  previous=frame.contentDocument
  started=Date.now();ready(false)
  status.hidden=false;status.onclick=null;status.textContent='Завантажую 3D-карту…'
  frame.src='../map/city.html?rideCamera=1&scene=ride4&city='+(city?1:0)+(cpu?'&cpu=1':'')+'#foot/'+x.toFixed(2)+'/'+z.toFixed(2)+'/0/0'
  frame.onload=()=>{if(active&&!status.onclick)poll()}
  poll()
 }
 return {
  api(){return frame.contentWindow?.streetAPI},
  hide(){active=false;clearTimeout(timer);frame.hidden=status.hidden=true},
  move([x,z,yaw],pitch,cab){
   active=true;frame.hidden=false
   pending=[x,z,yaw*180/Math.PI,-pitch,1,cab?-.33:0]
   if(!frame.getAttribute('src')||city!==isCity())start()
   else if(!status.onclick)poll()
  }
 }
}
