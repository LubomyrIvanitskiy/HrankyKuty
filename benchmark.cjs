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
 const body=(await response.text()).replace('function stepOnFoot(){','window.look=(b,t)=>{X=hx+463;Z=hz-211;Y=walkSurface(X,Z)+1.68;bearing=b;tilt=t;levelCamera();prev=""};window.testView=(x,z,b,t,r)=>{pivotX=hx+x;pivotZ=hz+z;bearing=b;tilt=t;navRange=r;placeEye();prev=""};window.info=()=>[shadowKey,depthFx.getCompilationError(),g.getError(),window.count,shadowTarget?.width,starCount,starTime,starFx?.getCompilationError(),ui("venus").textContent,ui("dipper").textContent,ui("moonPosition").textContent,ui("moonPhase").textContent,ui("moonTimes").textContent];function stepOnFoot(){').replace('shadowKey=key','window.count=(window.count||0)+1;shadowKey=key')
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2000)
 const snap=async()=>{
  const img=(await page.screenshot({type:'jpeg',quality:83,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 await page.evaluate(()=>document.querySelector('#street').click())
 for(const [date,m,w,view] of [['12-16',900,0,0],['12-24',1260,0,0],['12-24',1260,0,1],['12-24',1260,1,1],['12-24',1260,2,1],['12-09',1260,0,1],['12-21',390,0,2]]){
  await page.evaluate(({date,m,w,view})=>{
   const d=document.getElementById('skyDate')
   if(d.value!=='2026-'+date){d.value='2026-'+date;d.dispatchEvent(new Event('change'))}
   const e=document.querySelector('#hour');e.value=m;e.dispatchEvent(new Event('input'))
   document.querySelector('[data-weather="'+w+'"]').click()
   if(!view){
    const n=document.querySelector('#moonPosition').textContent.match(/(\d+)°.*↑(\d+)°/)
    window.look(+n[1]*Math.PI/180,-n[2]*Math.PI/180)
   }else{
    if(document.body.classList.contains('onFoot'))document.querySelector('#street').click()
    window.testView(466,-176,3.3,.78,36)
    if(view===2)document.querySelector('#sunBtn').click()
   }
  },{date,m,w,view})
  await page.waitForTimeout(3400)
  const a=await page.evaluate(()=>window.info())
  console.log('season',date,m,w,JSON.stringify(a))
  await snap()
  assert(a[1]===''&&a[2]===0)
  if(view===2)assert(a[8].includes('138°'))
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
