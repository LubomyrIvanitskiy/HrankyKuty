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
 const body=(await response.text()).replace('function stepOnFoot(){',`
 window.life={
   choose:year=>choosePeriod(periods.findIndex(p=>p.year===year)),
   ready:y=>dates[slot()]===y&&!!epochs.get(y)?.details.length,
   keys:y=>epochs.get(y).details.map(h=>h.key),
   openEditor,openHouse,closeCard,
   data:key=>houseEdit(key)?.plan?.timeline,
   check:()=>{const ids=new Set();for(const [k,e] of epochs)for(const h of e.details){const id=HouseTime.identity(h.key).versionId;if(ids.has(id))throw Error('duplicate '+id);ids.add(id)}return ids.size}
 }
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 async function choose(y){
  await page.evaluate(y=>life.choose(y),y)
  await page.waitForFunction(y=>life.ready(y),y,{timeout:25000})
  console.log('loaded',y,await page.evaluate(()=>life.check()))
  return page.evaluate(y=>life.keys(y),y)
 }
 const a=await choose(1868)
 const index=a.findIndex(k=>k.startsWith('past-1868-1861-'))
 assert(index>=0)
 await page.evaluate(i=>life.openEditor(i),index)
 const f=page.frameLocator('iframe[src*="house-editor"]')
 await f.locator('#title').filter({hasText:'1868'}).waitFor()
 if(await f.locator('body.folded').count())await f.locator('#drawer').click()
 await f.locator('#timeBox summary').click()
 for(const [field,val] of [['buildingId','b893'],['yardId','y893'],['built','1840'],['source','Перевірка']]){
  await f.locator('#life-'+field).fill(val)
  await f.locator('#life-'+field).press('Tab')
 }
 await f.locator('#save').click()
 await page.waitForFunction(k=>life.data(k)?.built===1840,a[index])
 const b=await choose(1861)
 assert.equal(b[index],a[index].replace('1868','1861'))
 assert(!await page.evaluate(k=>life.data(k),b[index]))
 await choose(1868)
 const t=await page.evaluate(k=>life.data(k),a[index])
 assert.equal(t.buildingId,'b893')
 assert.equal(t.source,'Перевірка')
 await page.evaluate(i=>life.openHouse(i),index)
 assert(await page.locator('#houseHistory a[href="#house-893"]').count())
 await page.evaluate(()=>life.closeCard())
 await choose(1898)
 await page.evaluate(()=>life.choose(0))
 await page.waitForTimeout(2000)
 await page.evaluate(()=>life.openHouse(892))
 assert(await page.locator('#houseHistory a[href^="#card-past:1868:"]').count())
 assert.deepEqual(errors,[])
 console.log('period save and modern links passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
