// Astronomy Engine 2.1.19 (Don Cross). The clock is Kyiv civil time, independent
// of browser location. Slider ticks are elapsed minutes including DST transitions.
const SkyClock=(()=>{
 const A=Astronomy
 let site=new A.Observer(49.46865,24.1603,300)
 const dates=['2026-03-20','2026-06-21','2026-09-23','2026-12-21']
 const clock=new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',hourCycle:'h23',hour:'2-digit',minute:'2-digit'})
 const rad=Math.PI/180
 let day,frame
 function midnight(utc){
  const [h,m]=clock.format(utc).split(':').map(Number)
  return utc-(60*h+m)*60000
 }
 function calendar(date){
  if(day?.date===date)return day
  const utc=Date.parse(date+'T00:00Z'),start=midnight(utc),end=midnight(utc+86400000)
  function event(sign){
   const t=A.SearchRiseSet('Moon',site,sign,new Date(start),1.1)?.date
   return t&&+t<end?clock.format(t):'—'
  }
  day={date,start,length:(end-start)/60000,rise:event(1),set:event(-1)}
  return day
 }
 function at(date,minutes){
  const stamp=calendar(date).start+minutes*60000
  if(frame?.stamp===stamp)return frame
  const t=new Date(stamp)
  function equator(body){return A.Equator(body,t,site,true,true)}
  function horizon(body){
   const eq=equator(body),h=A.Horizon(t,site,eq.ra,eq.dec,body==='Moon'?'normal':undefined)
   const a=h.azimuth*rad,e=h.altitude*rad
   return {az:h.azimuth,el:h.altitude,dir:[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],distance:eq.dist}
  }
  const moon=horizon('Moon'),phase=A.MoonPhase(t),fraction=A.Illumination('Moon',t).phase_fraction
  const name=fraction<.01?'Молодик':fraction>.99?'Повня':Math.abs(fraction-.5)<.04?(phase<180?'Перша чверть':'Остання чверть'):(phase<180?'Зростає':'Спадає')
  const sun=horizon('Sun')
  // IAU body axes in equatorial J2000, then east/up/north in the village.
  const axis=A.RotationAxis('Moon',t),m=A.Rotation_EQJ_HOR(t,site).rot
  const {sin,cos}=Math,ra=axis.ra*15*rad,dec=axis.dec*rad,w=(axis.spin%360)*rad
  function local(x,y,z){
   const project=i=>m[0][i]*x+m[1][i]*y+m[2][i]*z
   return [-project(1),project(2),project(0)]
  }
  function meridian(a){
   return local(-sin(ra)*cos(a)-cos(ra)*sin(dec)*sin(a),
     cos(ra)*cos(a)-sin(ra)*sin(dec)*sin(a),cos(dec)*sin(a))
  }
  moon.prime=meridian(w)
  moon.east=meridian(w+Math.PI/2)
  moon.pole=local(axis.north.x,axis.north.y,axis.north.z)
  let stars
  function sky(){
   if(stars)return stars
   // Astronomy Engine's horizontal basis is north, west, up.
   function direction(ra,dec){
    const x=Math.cos(dec*rad)*Math.cos(ra*rad),y=Math.cos(dec*rad)*Math.sin(ra*rad),z=Math.sin(dec*rad)
    return local(x,y,z)
   }
   const planets=['Mercury','Venus','Mars','Jupiter','Saturn'].map(body=>[...horizon(body).dir,A.Illumination(body,t).mag])
   return stars={direction,planets}
  }
  return frame={stamp,local:clock.format(t),sun,moon,phase,fraction,name,sky}
 }
 return {
  // Another settlement has its own sun.
  move(lat,lon){site=new A.Observer(lat,lon,300);day=frame=undefined},dates,calendar,at}
})()
