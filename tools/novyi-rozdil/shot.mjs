// Screenshots of the DEV map from given viewpoints, optionally beside survey frames.
// node tools/novyi-rozdil/shot.mjs <out-prefix> x/z/azimuth/tilt[@frame.jpg] ...
// azimuth in degrees (0 north, 90 east), tilt in radians (positive looks up).
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import http from 'node:http'
import {readFile,open,unlink,stat} from 'node:fs/promises'
const {chromium}=createRequire('/opt/')('playwright')
const root=new URL('../../docs',import.meta.url).pathname
const types={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',png:'image/png',jpg:'image/jpeg',webp:'image/webp'}
// JSON=zone.json,patch.json puts these files in through the menu of the map first, as a person would. ZONE=stryi opens that settlement.
const [out,...views]=process.argv.slice(2),files=(process.env.JSON||'').split(',').filter(Boolean)
if(!views.length)throw Error('usage: shot.mjs out-prefix x/z/az/tilt[@frame] ...')
// At most two browsers at once on this machine.
let slot
while(!slot){
 for(const i of [0,1]){
  const f='/tmp/nr-shot-'+i+'.lock'
  try{await (await open(f,'wx')).close();slot=f;break}catch{
   if(Date.now()-(await stat(f).catch(()=>({mtimeMs:Date.now()}))).mtimeMs>150000)await unlink(f).catch(()=>{})
  }
 }
 if(!slot)await new Promise(r=>setTimeout(r,700))
}
let browser,server
try{
 server=http.createServer(async(q,r)=>{
  let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html'
  try{const b=await readFile(root+p);r.setHeader('content-type',types[p.split('.').pop()]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end()}
 }).listen(0)
 const proxy=process.env.HTTPS_PROXY
 browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],proxy:proxy?{server:proxy,bypass:'127.0.0.1,localhost'}:undefined})
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('pageerror',e=>console.log('PAGE ERROR',e.message))
 page.on('console',m=>{if(/Розділ|novyi|SyntaxError|TypeError|ReferenceError/.test(m.text()))console.log(m.type(),m.text().slice(0,300))})
 const base='http://127.0.0.1:'+server.address().port+'/'+(process.env.MAP||(files.length||process.env.ZONE?'map':'dev/map'))+'/'
 let query=process.env.ZONE?'?zone='+process.env.ZONE:''
 for(const f of files){
  await page.goto(base+query);await page.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:60000})
  await page.click('#eyesNow');await page.click('#placesOpen');await page.click('#filesOpen')
  const moved=page.waitForEvent('framenavigated',{timeout:20000}).catch(()=>null);await page.setInputFiles('#zoneFile',f)
  if(!await moved)throw Error(f+': '+await page.textContent('#eyesMenu [role=status]'))
  await page.waitForTimeout(1000);query=new URL(page.url()).search;await page.goto('about:blank')
 }
 for(const [i,v] of views.entries()){
  const [at,frame]=v.split('@'),hash='#foot/'+at
  if(i)await page.goto('about:blank')
  await page.goto(base+query+hash,{waitUntil:'load',timeout:60000})
  for(let k=0,ok=0;k<45&&ok<2;k++){
   await page.waitForTimeout(700)
   const c=await page.evaluate(()=>document.querySelector('#credits')?.textContent||'')
   ok=/OpenFreeMap/.test(c)&&!/Завантажую|недоступні|не повністю/.test(c)?ok+1:0
  }
  await page.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}'}).catch(()=>{})
  await page.waitForTimeout(1500)
  const f=out+'-'+i+'.png'
  await page.screenshot({path:f,timeout:60000})
  if(frame)execFileSync('ffmpeg',['-v','error','-y','-i',frame,'-i',f,'-filter_complex','[0]scale=-2:540[a];[a][1]hstack',out+'-'+i+'-cmp.png'])
  console.log(frame?out+'-'+i+'-cmp.png':f)
 }
}finally{await browser?.close();server?.close();await unlink(slot).catch(()=>{})}
