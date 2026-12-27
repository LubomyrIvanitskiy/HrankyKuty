const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,450))})
 page.on('console',m=>{if(m.text().includes('INVALID_OPERATION'))errors.push(m.text());if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.log('error',m.text().slice(0,240))})
 const origin='http://127.0.0.1:8015'
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
 await page.route('**/map/map.js?*',async route=>{
 const response=await route.fetch()
 const body=(await response.text()).replace('function stepOnFoot(){',`
 window.testEra=()=>{
 const n=periods.findIndex(p=>p.year===1898)
 slider.value=n;slider.dispatchEvent(new Event('input'))
 return n
 }
 window.focusHut=()=>{
 const h=epochs.get(1898)?.details.find(h=>h.style)
 if(!h)return false
 pivotX=hx+h.x;pivotZ=hz+h.z;tilt=1.5;navRange=25;heightBias=0;placeEye();return true
 }
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.locator('#clockBtn').tap()
 assert(await page.evaluate(()=>testEra())>0)
 await page.waitForFunction(()=>focusHut(),null,{timeout:25000})
 await page.waitForTimeout(3400)
 await page.touchscreen.tap(195,422)
 console.log('RESULT tap',await page.locator('#editHouse').textContent(),await page.locator('#period').isVisible())
 assert(await page.locator('#period').isVisible())
 await page.locator('#editHouse').tap({timeout:10000})
 const title=page.frameLocator('#houseTools iframe').locator('#title')
 await title.filter({hasText:'1898'}).waitFor({timeout:18000})
 console.log('RESULT editor',await title.textContent())
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
