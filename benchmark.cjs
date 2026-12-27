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
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2000)
 const snap=async()=>{
  const img=(await page.screenshot({type:'jpeg',quality:83,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 await snap()
 const heading=()=>page.locator('#viewDirection').textContent()
 console.log('bearing',await heading())
 assert.equal(await heading(),'Пд 195°')
 const p=require('pngjs').PNG.sync.read(await page.screenshot({scale:'css'}))
 let n=0
 for(let y=200;y<600;y++)for(let x=90;x<300;x++){
  const i=4*(y*p.width+x)
  if(p.data[i]>180&&p.data[i+1]>120&&p.data[i+2]<115)n++
 }
 console.log('yellow',n)
 assert(n>900)
 await page.locator('#street').tap()
 await page.waitForSelector('body.onFoot')
 await page.mouse.move(60,366)
 await page.mouse.down()
 await page.mouse.move(299,366,{steps:3})
 await page.mouse.up()
 await page.waitForFunction(()=>document.getElementById('viewDirection').textContent.startsWith('Сх '),null,{timeout:15000})
 console.log('bearing after walk rotation',await heading(),await page.locator('#northNeedle').getAttribute('transform'))
 await page.locator('#sunBtn').tap()
 await page.locator('#hour').evaluate(e=>{e.value=805;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))})
 console.log('summer solar noon',await page.locator('#solarBearing').textContent())
 assert((await page.locator('#solarBearing').textContent()).includes('Пд 180°'))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
