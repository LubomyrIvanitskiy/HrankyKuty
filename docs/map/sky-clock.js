// Astronomy Engine 2.1.19 (Don Cross). The clock is Kyiv civil time, independent
// of browser location. Slider ticks are elapsed minutes including DST transitions.
const SkyClock=(()=>{
 const A=Astronomy,site=new A.Observer(49.46865,24.1603,300)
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
  let stars
  function sky(){
   if(stars)return stars
   const m=A.Rotation_EQJ_HOR(t,site).rot
   // Astronomy Engine's horizontal basis is north, west, up.
   function direction(ra,dec){
    const x=Math.cos(dec*rad)*Math.cos(ra*rad),y=Math.cos(dec*rad)*Math.sin(ra*rad),z=Math.sin(dec*rad)
    const axis=i=>m[0][i]*x+m[1][i]*y+m[2][i]*z
    return [-axis(1),axis(2),axis(0)]
   }
   const planets=['Mercury','Venus','Mars','Jupiter','Saturn'].map(body=>[...horizon(body).dir,A.Illumination(body,t).mag])
   return stars={direction,planets}
  }
  return frame={stamp,local:clock.format(t),sun,moon,phase,fraction,name,sky}
 }
 return {dates,calendar,at}
})()
