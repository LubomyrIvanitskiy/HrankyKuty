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
 window.testEra=y=>choosePeriod(periods.findIndex(p=>p.year===y))
 window.testHouses=()=>epochs.get(dates[slot()])?.details.filter(h=>h.style).length
 window.lookHome=(k,t)=>{
  const all=epochs.get(dates[slot()]).details.filter(h=>h.style)
  const choices=all.filter(h=>h.style.kind===k)
  const h=choices.find(h=>h.style.variant===t)||choices[0]
  if(!h)throw Error('missing style '+k)
  const {x,z,s,c}=h
  const m=cottageOriginal(h)
  HouseGeometry.validate(m)
  if(HouseGeometry.decode(HouseGeometry.encode(m)).parts.length!==m.parts.length)throw Error('serialization')
  const mesh=cottageHitMesh(h)
  if(!mesh.every(Number.isFinite)||mesh.length!==3*h.count)throw Error('pick mismatch')
  pivotX=hx+x;pivotZ=hz+z;bearing=Math.atan2(-s,-c)+.37;tilt=.12;navRange=15.6
  placeEye();Y=h.y+4.25;prev=''
  return [h.key,h.style.name,h.style.variant,all.length,choices.length,h.count,g.getError(),h.index]
 }
 window.editHome=openCottage;window.dismissHome=closeCard
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 for(const year of [1861,1898]){
  await page.evaluate(y=>testEra(y),year)
  await page.waitForFunction(()=>testHouses()>0,null,{timeout:35000})
  for(const kind of year===1861?[0]:[0,1,2]){
   const r=await page.evaluate(([k,t])=>lookHome(k,t),[kind,year===1861?1:kind])
   console.log('WIRE',JSON.stringify(r))
   assert.equal(r[6],0)
   await page.waitForTimeout(1750)
   const img=(await page.screenshot({type:'jpeg',quality:94,scale:'css',clip:{x:0,y:235,width:390,height:362}})).toString('base64')
   for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
   const key=r[0]
   await page.evaluate(({year,key})=>{window.location.hash='card-past:'+year+':'+key},{year,key})
   await page.locator('#cardInfo').filter({hasText:r[1]}).waitFor({state:'attached',timeout:12000})
   await page.evaluate(()=>dismissHome())
   console.log('RESULT link',key)
   if(kind===2){
    await page.evaluate(i=>editHome(i),r[7])
    await page.frameLocator('iframe[src*="house-editor"]').locator('#title').filter({hasText:'1898'}).waitFor()
   }
  }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
