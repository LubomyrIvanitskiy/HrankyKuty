// The drive of a person through any settlement, as the agent gets it. Nothing here touches the page: tools/annotator-zone.test.mjs runs it.
import {timeline} from '../annotator/route.js'
// The same zero and metres as tools/make-zone.mjs gives for this middle, so points of a drive fit the zone without a change.
export function makePlace(name,lon,lat,half=1.5){
 lon=Math.round(lon*1e5)/1e5;lat=Math.round(lat*1e5)/1e5
 return {id:slug(name),name:name.trim().slice(0,40),frame:{lon,lat,mx:Math.round(111320*Math.cos(lat*Math.PI/180)),mz:111180},half}
}
const latin={а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ie',ж:'zh',з:'z',и:'y',і:'i',ї:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'iu',я:'ia','’':'',"'":'','ʼ':''}
export function slug(name){
 const s=[...name.trim().toLowerCase()].map(c=>latin[c]??c).join('').replace(/[^a-z\d]+/g,'-').replace(/^[-\d]+|-+$/g,'').slice(0,30)
 return ['hranky','rozdil'].includes(s)?s+'-selo':s||'selo'
}
// "49.47, 24.16", or a link of Google Maps or OpenStreetMap with a place in it: [lon, lat]
export function parseSpot(text){
 const m=/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(text)||/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(text)||/#map=\d+(?:\.\d+)?\/(-?\d+\.\d+)\/(-?\d+\.\d+)/.exec(text)||/[?&](?:q|ll|query)=(-?\d+\.\d+)(?:,|%2C)\+?(-?\d+\.\d+)/i.exec(text)||/^\s*(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,3}[.,]\d+)\s*$/.exec(text)
 if(!m)return null
 const [lat,lon]=[m[1],m[2]].map(v=>+v.replace(',','.'))
 return Math.abs(lat)<80&&Math.abs(lon)<=180?[lon,lat]:null
}
export const toMetres=(f,lon,lat)=>[(lon-f.lon)*f.mx,(lat-f.lat)*f.mz]
export const toDegrees=(f,x,z)=>[f.lon+x/f.mx,f.lat+z/f.mz]
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100
// The camera app writes [second, lon, lat, accuracy, speed]. Good fixes at least 8 m apart become points with their second.
// Where the phone stood still, the moment of leaving is kept too, or the drive would seem to crawl through the stop.
export function gpsRows(json){
 const rows=json?.capture?.gps_s_lon_lat_accuracyM_speedMps
 return Array.isArray(rows)?rows.filter(r=>Array.isArray(r)&&r.slice(0,4).every(Number.isFinite)&&r[3]<=30&&Math.abs(r[2])<80).sort((a,b)=>a[0]-b[0]):[]
}
// A phone can name a wrong place for a while, then jump to the right one. Nothing drives that fast, so the track is cut at
// such jumps, and the longest chain of pieces that fit each other stays. projects/android-camera/app/Tour.java does the same.
const reached=(a,b)=>{
 const dt=b[0]-a[0],v=Math.max(a[4]??-1,b[4]??-1),top=v<0||dt>5?40:Math.min(40,v*1.5+5)
 return Math.hypot((b[1]-a[1])*Math.cos(a[2]*Math.PI/180)*111320,(b[2]-a[2])*111180)<=top*dt+Math.min(15,(a[3]+b[3])/2)
}
export function steady(rows){
 const runs=[]
 for(const r of rows)if(runs.length&&reached(runs.at(-1).at(-1),r))runs.at(-1).push(r);else runs.push([r])
 const best=runs.map(r=>r.length),from=runs.map(()=>-1)
 for(let i=0;i<runs.length;i++)for(let j=Math.max(0,i-200);j<i;j++)if(best[j]+runs[i].length>best[i]&&reached(runs[j].at(-1),runs[i][0])){best[i]=best[j]+runs[i].length;from[i]=j}
 const out=[];for(let i=best.indexOf(Math.max(...best));i>=0;i=from[i])out.unshift(runs[i])
 return out.flat()
}
export function fromGps(rows,frame,duration=Infinity){
 const out=[];let waiting=null
 for(const [t,lon,lat] of rows){
  if(t<0||t>duration)continue
  const [x,z]=toMetres(frame,lon,lat),a=out.at(-1)
  if(a&&Math.hypot(x-a[0],z-a[1])<8){if(t-a[2]>4)waiting=[a[0],a[1],t];continue}
  if(waiting)out.push(waiting.map(r1))
  waiting=null;out.push([r1(x),r1(z),r2(t)])
 }
 return out
}
// The middle of a list of fixes and how far they reach from it, in km.
export function middleOf(rows){
 const lon=rows.map(r=>r[1]),lat=rows.map(r=>r[2]),c=[lon,lat].map(v=>(Math.min(...v)+Math.max(...v))/2),k=Math.cos(c[1]*Math.PI/180)*111.32
 return {lon:c[0],lat:c[1],reach:Math.max((Math.max(...lon)-c[0])*k,(Math.max(...lat)-c[1])*111.18)}
}
// A point goes among the others by its second.
export function putPoint(points,p){
 const list=points.filter(q=>Math.abs(q[2]-p[2])>.2),i=list.findIndex(q=>q[2]>p[2])
 list.splice(i<0?list.length:i,0,p);return list
}
// line: the way along the roads between the points, with the second of every point in it.
export function driveFile({place,zone,date,video,duration,year,points,line,notes,title}){
 const {length,ts}=timeline(line.map(p=>p.slice()),duration),f=place.frame
 return {format:'hranky.drive',version:1,title,
  place:{id:place.id,name:place.name,frame:f,half:place.half,...zone?{onMap:true}:{make:'node tools/make-zone.mjs '+place.id+' "'+place.name.replace(/["\\$`]/g,'')+'" '+f.lon+' '+f.lat+' '+place.half+' --file '+place.id+'.json'}},
  about:'points and line: [x metres to the east, z metres to the north, second of the video] in the frame of the place. notes: what the person who lives there says about this second and place. The video is a separate file.',
  video,duration:r2(duration),...date?{date}:{},...year?{year}:{},metres:Math.round(length),
  points:points.map(([x,z,t])=>[r1(x),r1(z),r2(t)]),line:line.map(([x,z],i)=>[r1(x),r1(z),r2(ts[i])]),
  notes:notes.map(n=>({t:r2(n.t),x:r1(n.x),z:r1(n.z),text:n.text})).sort((a,b)=>a.t-b.t)}
}
export function readDrive(d){
 const row=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)
 if(d?.format!=='hranky.drive'||d.version!==1)throw Error('Це не файл розмітки.')
 if(!Array.isArray(d.points)||!d.points.every(row)||!Array.isArray(d.notes)||!d.place?.frame||!['lon','lat','mx','mz'].every(k=>Number.isFinite(d.place.frame[k])))throw Error('Файл розмітки пошкоджений.')
 return d
}
export const agentText=(place,video)=>`Збудуй мою вулицю для 3D-карти за відео й розміткою.

Інструкція: https://github.com/LubomyrIvanitskiy/HrankyKuty/blob/main/.claude/skills/route-from-video/SKILL.md
Прочитай її всю і дій за нею.

Населений пункт: ${place.name}. Файли: відео ${video?.name||''} і розмітка ${place.id}-rozmitka.json.
У відповідь дай один файл джсон, який я відкрию на https://hranky-kuty.com.ua/map/ (назва місця вгорі → «Інший населений пункт» → «Додати свій джсон»).`
