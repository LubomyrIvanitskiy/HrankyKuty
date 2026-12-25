// Same local grid as the historical scans. Project visible tile edges back to local units.
const basemaps=(()=>{
 const tiles=new Map(),rad=Math.PI/180
 const buffer=document.createElement('canvas'),ctx=buffer.getContext('2d')
 let frame,preview
 function repaint(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
 }
 function image(url){
  const im=new Image()
  im.onload=im.onerror=repaint
  im.src=url
  return im
 }
 function paint(kind,target,plan,X,Y,d,cx,cz){
  const sat=kind==='sat'
  const level=Math.max(11,Math.min(sat?17:19,Math.round(Math.log2(K*360*74100/256))))
  const n=2**level
  const lon=x=>(204.164+x/74100)*n/360
  const lat=z=>(1-Math.asinh(Math.tan((49.472+z/111180)*rad))/Math.PI)*n/2
  const left=i=>Math.round(d*X((i*360/n-204.164)*74100))
  const top=j=>Math.round(d*Y((Math.atan(Math.sinh(Math.PI*(1-2*j/n)))/rad-49.472)*111180))
  if(buffer.width!==field.width||buffer.height!==field.height){
   buffer.width=field.width;buffer.height=field.height
  }
  ctx.drawImage(plan,0,0)
  if(sat){
   preview??=image('layers/sat.webp')
   if(preview.naturalWidth)ctx.drawImage(preview,d*X(-1800),d*Y(1740),3600*K*d,3600*K*d)
  }
  let failed=false,loading=false,shown=false
  const xEnd=lon(cx+W/(2*K)),yEnd=lat(cz-H/(2*K))
  for(let i=Math.floor(lon(cx-W/(2*K)));i<xEnd;i++){
   for(let j=Math.floor(lat(cz+H/(2*K)));j<yEnd;j++){
    const url=sat
     ?'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/4756/'+level+'/'+j+'/'+i
     :'https://tile.openstreetmap.org/'+level+'/'+i+'/'+j+'.png'
    let tile=tiles.get(url)
    if(!tile)tile=image(url)
    else tiles.delete(url)
    tiles.set(url,tile)
    if(tile.naturalWidth){
     ctx.drawImage(tile,left(i),top(j),left(i+1)-left(i),top(j+1)-top(j))
     shown=true
    }else if(tile.complete)failed=true
    else loading=true
   }
  }
  while(tiles.size>160)tiles.delete(tiles.keys().next().value)
  target.drawImage(buffer,0,0)
  if(failed&&!shown)return sat&&preview?.naturalWidth?'Супутниковий огляд EOX':'Основа недоступна · показано схему'
  return loading&&!shown?'Завантаження основи…':''
 }
 window.addEventListener('online',()=>{tiles.clear();repaint()})
 return {paint}
})()
