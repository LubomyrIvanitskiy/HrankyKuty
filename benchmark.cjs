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
 window.carTest=()=>[walk?.car,walk?.auto,walk?.motor.car.speed,walk?.motor.car.steer,g.getError(),frameFailures]
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#drive',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 const snap=async label=>{
  await page.waitForTimeout(2200)
  const state=await page.evaluate(()=>carTest())
  console.log('WIRE',label,JSON.stringify(state))
  const img=(await page.screenshot({type:'jpeg',quality:90,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
  return state
 }
 const start=await snap('start')
 assert(start[0]&&start[4]===0&&!start[5])
 await page.locator('#gasCar').hover();await page.mouse.down()
 await page.waitForTimeout(1600)
 const moving=await page.evaluate(()=>carTest())
 console.log('RESULT acceleration',JSON.stringify(moving))
 assert(moving[2]>0)
 await page.mouse.up()
 await page.locator('#resetCar').tap()
 await page.locator('#cruise').tap()
 await page.locator('#leftCar').tap()
 const auto=await snap('auto')
 assert(auto[1]&&auto[2]>0)
 await page.keyboard.down('Space')
 await page.waitForTimeout(500)
 assert(!(await page.evaluate(()=>carTest()))[1])
 await page.keyboard.up('Space')
 await page.locator('#carExit').tap()
 await page.locator('#motorStart').tap()
 await page.setViewportSize({width:844,height:390})
 const land=await snap('restart')
 assert(land[0]&&!land[5])
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
