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
 const live=await fetch('https://hranky-kuty.com.ua/map/',{signal:AbortSignal.timeout(7500)}).then(r=>r.text()).catch(()=> '')
 console.log('deployed',live.match(/map[.]js[?]v=[^"]+/)?.[0])
 await page.goto(origin+'/map/#meadow',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2000)
 const snap=async()=>{
  const img=(await page.screenshot({type:'jpeg',quality:83,scale:'css'})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 await page.evaluate(()=>{document.querySelector('#hour').value=720;document.querySelector('#hour').dispatchEvent(new Event('input'));document.querySelector('#street').click()})
 await page.waitForSelector('body.onFoot')
 for(const season of [3,1,3]){
  await page.evaluate(season=>document.querySelector('[data-season="'+season+'"]').click(),season)
  await page.waitForTimeout(1800)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('hranky.atmosphere.1')).season),season)
  console.log('season',season)
  await snap()
 }
 for(const place of ['vine','maize']){
  await page.goto(origin+'/map/#'+place)
  await page.reload({waitUntil:'domcontentloaded',timeout:70000})
  await page.waitForSelector('body.ready',{timeout:70000})
  await page.waitForTimeout(2800)
  console.log('season',place)
  await snap()
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
