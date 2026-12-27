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
 const body=(await response.text()).replace('function stepOnFoot(){','window.testView=(x,z,b,t,r)=>{pivotX=hx+x;pivotZ=hz+z;bearing=b;tilt=t;navRange=r;placeEye();prev=""};window.info=()=>[shadowKey,depthFx.getCompilationError(),g.getError(),window.count,shadowTarget?.width];function stepOnFoot(){').replace('shadowKey=key','window.count=(window.count||0)+1;shadowKey=key').replace('if(++frameFailures','console.error(arguments);if(++frameFailures')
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
  const a=await page.evaluate(()=>window.info())
  console.log('season',m,JSON.stringify(a))
  await snap()
  assert(a[0]&&a[1]===''&&a[2]===0&&a[4]===1024)
  const b=await page.evaluate(()=>window.info())
  assert(b[3]-a[3]<3)
 }
 await page.evaluate(()=>document.querySelector('#skyEnabled').click())
 await page.waitForTimeout(1400)
 console.log('off',await page.evaluate(()=>window.info()))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
