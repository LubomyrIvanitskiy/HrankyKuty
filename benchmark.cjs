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
 const body=(await response.text())
 .replace('function drawHomes(x,z,range,nearRange){','function drawHomes(x,z,range,nearRange,triangles=window.realDraw){')
 .replace('function stepOnFoot(){',`
 window.realDraw=triangles
 window.lodTest=()=>{
  const {homes,groups,baseEnd,flagStart,wireCount}=localMesh
  const all=[...groups.map(h=>[h.start,h.n])]
  for(const h of homes){
   if(!h.n||h.start+h.n>baseEnd||h.detail<baseEnd||!Number.isFinite(h.r))throw Error('missing shell '+h.x)
   all.push([h.start,h.n],[h.detail,h.detailCount])
  }
  let cursor=0
  for(const [start,n] of all.filter(a=>a[1]).sort((a,b)=>a[0]-b[0])){
   if(cursor!==start||n%3)throw Error('gap '+start+' '+cursor)
   cursor+=n
  }
  if(cursor!==flagStart||homes.length!==shells.filter(Boolean).length-1)throw Error('wrong count '+homes.length+' '+shells.filter(Boolean).length)
  let checks=0,maxCalls=0
  for(const [range,near] of [[840,195],[1450,340]])for(const h of homes){
   for(const d of [near-.1,near+.1,range-.1,range+.1]){
    let calls=0,base=0,details=0
    drawHomes(h.x+d+h.r,h.z,range,near,(start,n)=>{
     calls++
     if(start<=h.start&&start+n>=h.start+h.n)base++
     if(h.detailCount&&start<=h.detail&&start+n>=h.detail+h.detailCount)details++
    })
    if(base!==+(d<range)||details!==+(d<near&&h.detailCount>0))throw Error('partial draw')
    checks++;maxCalls=Math.max(maxCalls,calls)
   }
  }
  return [checks,homes.length,maxCalls,wireCount,g.getError(),shells[48].center,shells[220].center]
 }
 window.lodView=d=>{
  const [x,z]=shells[48].center
  pivotX=hx+x;pivotZ=hz+z;bearing=232*Math.PI/180;tilt=.035;navRange=d;placeEye()
  Y=Math.max(Y,surface(pivotX,pivotZ)+14);prev=''
 }
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2500)
 const result=await page.evaluate(()=>lodTest())
 console.log('RESULT',JSON.stringify(result))
 assert(result[0]>6000&&result[3]>0&&result[4]===0)
 for(const d of [210,790]){
  await page.evaluate(d=>lodView(d),d)
  await page.waitForTimeout(2200)
  console.log('WIRE',d)
  const img=(await page.screenshot({type:'jpeg',quality:93,scale:'css',clip:{x:0,y:285,width:390,height:245}})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
