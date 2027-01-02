// node tools/annotator-zone.test.mjs : the drive file of the annotator for any settlement fits the zone that make-zone.mjs makes.
import assert from 'node:assert/strict'
import {cpSync,mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// On the site core.js takes the time of a route from the annotator.
const dir=mkdtempSync(join(tmpdir(),'az-')),at=f=>new URL('../'+f,import.meta.url)
try{
 cpSync(at('docs/street/core.js'),join(dir,'street/core.js'));cpSync(at('docs/annotator/route.js'),join(dir,'annotator/route.js'))
 const {writeFileSync}=await import('node:fs');writeFileSync(join(dir,'package.json'),'{"type":"module"}')
 const {makePlace,slug,parseSpot,gpsRows,steady,fromGps,middleOf,putPoint,driveFile,readDrive,toDegrees,toMetres}=await import('file://'+join(dir,'street/core.js'))
 const zones=JSON.parse(readFileSync(at('docs/map/zones/zones.json'))).zones,z=zones.find(z=>z.id==='stryi'),p=makePlace('Стрий',z.frame.lon,z.frame.lat,2)
 assert.deepEqual(p.frame,z.frame);assert.equal(p.id,'stryi')
 assert.equal(slug("Кам'янка-Бузька"),'kamianka-buzka');assert.equal(slug('Rozdil'),'rozdil-selo');assert.match(slug('3-тє Відділення'),/^[a-z][a-z\d-]*$/)
 for(const s of ['49.4720, 24.1640','https://www.google.com/maps/@49.472,24.164,15z','https://www.google.com/maps/place/X/@1.5,2.5,15z/data=!3d49.472!4d24.164','https://www.openstreetmap.org/#map=15/49.472/24.164','https://maps.google.com/?q=49.472,24.164','49,472 24,164'])assert.deepEqual(parseSpot(s),[24.164,49.472],s)
 assert.equal(parseSpot('Стрий'),null)
 // A drive of 200 m to the east with a stop of 20 s, as the camera app writes it.
 const rows=[];for(let t=0;t<=60;t++){const x=t<20?t*5:t<40?100:100+(t-40)*5,[lon,lat]=toDegrees(p.frame,x,10);rows.push([t,lon,lat,t===5?99:6,5])}
 const g=gpsRows({capture:{gps_s_lon_lat_accuracyM_speedMps:rows}});assert.equal(g.length,60)
 const pts=fromGps(g,p.frame,60),where=t=>{const i=pts.findIndex(q=>q[2]>=t),a=pts[Math.max(0,i-1)],b=pts[i];return a===b?a[0]:a[0]+(b[0]-a[0])*(t-a[2])/(b[2]-a[2]||1)}
 for(const t of [10,25,35,50])assert.ok(Math.abs(where(t)-toMetres(p.frame,...rows[t].slice(1,3))[0])<9,t+' '+where(t))
 // Jumps of a phone: a wrong start, one wrong fix, a wrong piece in the middle. The good fixes all stay.
 const east=(t,dx=0,dz=0)=>[t,...toDegrees(p.frame,t*8+dx,dz),6,8],walk=f=>Array.from({length:60},(_,t)=>f(t)),odd=f=>{const r=walk(t=>f(t)?east(t,0,300):east(t));return steady(r).map(q=>q[0]).join()===r.filter((_,t)=>!f(t)).map(q=>q[0]).join()}
 for(const f of [()=>false,t=>t<9,t=>t===30,t=>t>20&&t<28,t=>t>50])assert.ok(odd(f),f)
 assert.equal(steady(g).length,g.length);assert.deepEqual(steady([]),[]);assert.equal(steady(walk(t=>east(t)).filter(r=>r[0]<10||r[0]>40)).length,29)
 assert.ok(middleOf(g).reach<.2);assert.deepEqual(putPoint([[0,0,0],[9,9,9]],[5,5,5]).map(q=>q[2]),[0,5,9]);assert.equal(putPoint([[0,0,0]],[1,1,.1]).length,1)
 const d=driveFile({place:p,zone:false,video:{name:'v.mp4',size:1},duration:60,points:[[0,0,2],[100,0,50]],line:[[0,0,2],[50,0,null],[100,0,50]],notes:[{t:3,x:1,z:1,text:'a'}],title:'t'})
 assert.deepEqual(d.line[1],[50,0,26]);assert.match(d.place.make,/^node tools\/make-zone\.mjs stryi "Стрий" 23\.8514 49\.2622 2 --file stryi\.json$/);readDrive(JSON.parse(JSON.stringify(d)));assert.throws(()=>readDrive({}))
 console.log('annotator for any settlement ok')
}finally{rmSync(dir,{recursive:true,force:true})}
