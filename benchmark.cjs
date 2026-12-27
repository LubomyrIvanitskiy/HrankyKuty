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
 const body=(await response.text()).replace('function stepOnFoot(){','window.look=(b,t)=>{X=hx+463;Z=hz-211;Y=walkSurface(X,Z)+1.68;bearing=b;tilt=t;levelCamera();prev=""};window.testView=(x,z,b,t,r)=>{pivotX=hx+x;pivotZ=hz+z;bearing=b;tilt=t;navRange=r;placeEye();prev=""};window.info=()=>[shadowKey,depthFx.getCompilationError(),g.getError(),window.count,shadowTarget?.width,starCount,starTime,starFx?.getCompilationError(),ui("venus").textContent,ui("dipper").textContent,nearbyDetail.size];function stepOnFoot(){').replace('shadowKey=key','window.count=(window.count||0)+1;shadowKey=key')
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2000)
 const snap=async()=>{
  const img=(await page.screenshot({type:'jpeg',quality:83,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 for(const [i,m] of [540,1020,620,880].entries()){
  if(i===2)await page.evaluate(()=>document.querySelector('[data-season="3"]').click())
  await page.evaluate(m=>{window.testView(466,-176,3.3,.78,36);const e=document.querySelector('#hour');e.value=m;e.dispatchEvent(new Event('input'))},m)
  await page.waitForTimeout(2100)
  if(i===0)await page.waitForTimeout(6500)
  const a=await page.evaluate(()=>window.info())
  console.log('season',m,JSON.stringify(a))
  await snap()
  assert(a[0]&&a[1]===''&&a[2]===0&&a[4]===1024)
  const b=await page.evaluate(()=>window.info())
  if(i===1){
   await page.waitForTimeout(2400)
   const c=await page.evaluate(()=>window.info())
   console.log('reuse',JSON.stringify(b),JSON.stringify(c))
   assert.equal(c[3],b[3])
  }
 }
 await page.evaluate(()=>document.querySelector('#street').click())
 for(const m of [0,240,390]){
  await page.evaluate(m=>{
   const e=document.querySelector('#hour');e.value=m;e.dispatchEvent(new Event('input'))
   const n=document.querySelector(m===390?'#venus':'#dipper').textContent.match(/(\d+)°.*↑(\d+)°/)
   window.look(n?+n[1]*Math.PI/180:0,n?-n[2]*Math.PI/180:-.67)
  },m)
  await page.waitForTimeout(2300)
  const data=await page.evaluate(()=>window.info())
  console.log('season',m,JSON.stringify(data))
  await snap()
  if(m===390)assert(data[8].includes('138°')&&data[8].includes('18°'))
  assert(data[5]>1000&&data[6]===4320+m&&data[2]===0)
 }
 await page.evaluate(()=>document.querySelector('#skyEnabled').click())
 await page.waitForTimeout(1400)
 console.log('off',await page.evaluate(()=>window.info()))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
