const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,450))})
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.log('error',m.text().slice(0,240))})
 const origin='http://127.0.0.1:8015'
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
 await page.route('**/map/map.js?*',async route=>{
 const response=await route.fetch()
 const body=(await response.text()).replace('function stepOnFoot(){','window.aim=(kind,y)=>{const body=skyNow()[kind];window.testView(466,-176,body.az*Math.PI/180,Math.atan(y/.54)-body.el*Math.PI/180,43)};window.look=(b,t)=>{X=hx+463;Z=hz-211;Y=walkSurface(X,Z)+1.68;bearing=b;tilt=t;levelCamera();prev=""};window.testView=(x,z,b,t,r)=>{pivotX=hx+x;pivotZ=hz+z;bearing=b;tilt=t;navRange=r;placeEye();prev=""};window.info=()=>[shadowKey,depthFx.getCompilationError(),g.getError(),window.count,shadowTarget?.width,starCount,starTime,starFx?.getCompilationError(),ui("venus").textContent,ui("dipper").textContent,ui("moonPosition").textContent,ui("moonPhase").textContent,ui("moonTimes").textContent];function stepOnFoot(){').replace('shadowKey=key','window.count=(window.count||0)+1;shadowKey=key')
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2000)
 const snap=async()=>{
  const img=(await page.screenshot({type:'jpeg',quality:83,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 for(const [kind,y] of [['moon',.79],['moon',.35],['sun',.79]]){
  await page.evaluate(({kind,y})=>{
   const d=document.getElementById('skyDate')
   if(d.value!=='2026-12-24'){d.value='2026-12-24';d.dispatchEvent(new Event('change'))}
   const e=document.querySelector('#hour');e.value=kind==='moon'?1260:750;e.dispatchEvent(new Event('input'))
   window.aim(kind,y)
  },{kind,y})
  await page.waitForTimeout(2800)
  console.log('season',kind,y)
  await snap()
  const a=await page.evaluate(()=>window.info())
  assert(a[1]===''&&a[2]===0)
  const p=require('pngjs').PNG.sync.read(await page.screenshot({scale:'css'}))
  const cy=Math.round((1-y)*p.height/2),xs=[],ys=[]
  for(let j=cy-19;j<=cy+19;j++)for(let i=176;i<=214;i++){
   const k=(j*p.width+i)*4
   if(kind==='moon'?p.data[k]>74&&p.data[k+1]>70:p.data[k]>246&&p.data[k+1]>237&&p.data[k+2]>205){xs.push(i);ys.push(j)}
  }
  const extent=s=>Math.max(...s)-Math.min(...s)+1
  console.log('disc',kind,y,extent(xs),extent(ys))
  assert(extent(xs)>6&&Math.abs(extent(xs)-extent(ys))<=3)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
