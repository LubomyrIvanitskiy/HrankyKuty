const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,450))})
 page.on('console',m=>{if(m.text().includes('WebGL:')&&errors.length<3){console.log('RESULT GL',m.text());errors.push(m.text())};if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.log('error',m.text().slice(0,240))})
 const origin='http://127.0.0.1:8015'
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
 await page.route('**/map/map.js?*',async route=>{
 const response=await route.fetch()
 const body=(await response.text()).replace('function stepOnFoot(){',`
 window.checkDrive=()=>[!!walk?.car,walk?.auto,walk?.motor.car.speed,g.getError(),frameFailures,ui("houseStatus").textContent]
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 const loaded=[]
 page.on("request",r=>{if(r.url().includes("retro.glb"))loaded.push(r.url())})
 await page.goto(origin+'/map/',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 assert.equal(loaded.length,0)
 await page.locator('#motorStart').tap()
 await page.waitForTimeout(2500)
 const snap=async name=>{
 await page.waitForTimeout(2800)
 const s=await page.evaluate(()=>checkDrive())
 console.log("RESULT",name,JSON.stringify(s))
 const b=(await page.screenshot({type:'jpeg',quality:78,scale:'css'})).toString('base64')
 for(const chunk of b.match(/.{1,2000}/g))console.log("PHOTO",name,chunk)
 assert(s[0]&&!s[4]);if(s[3])errors.push(s[3])
 }
 await snap("portrait")
 await page.locator("#cruise").tap()
 await page.setViewportSize({width:844,height:390})
 await snap("land")
 await page.keyboard.down('Space')
 await page.keyboard.down('KeyD')
 await snap("wheel")
 assert.equal(loaded.length,1)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
