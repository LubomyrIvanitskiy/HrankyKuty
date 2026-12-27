const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,450))})
 page.on('console',m=>{if((m.type()==='error'||m.text().includes('INVALID'))&&!m.text().includes('Failed to load resource'))console.log('error',m.text().slice(0,240))})
 const origin='http://127.0.0.1:8015'
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
 await page.route('**/map/map.js?*',async route=>{
 const response=await route.fetch()
 const body=(await response.text()).replace(' drawWires(W,H,daylight,warm)',' {const e=g.getError();if(e)console.log("INVALID before wires",e)};drawWires(W,H,daylight,warm);{const e=g.getError();if(e)console.log("INVALID after wires",e)}').replace('function stepOnFoot(){',`
 window.inspectWire=()=>[wireFx?.isReady(),wireFx?.getCompilationError(),g.getError(),localMesh?.wireCount,streets?.power.length,view.width,view.height]
 window.placeWire=(d)=>{
  const [a,b]=streets.power.slice().sort(([a,b],[c,e])=>hypot(e[0]-c[0],e[1]-c[1])-hypot(a[0]-b[0],a[1]-b[1]))[0]
  const len=hypot(a[0]-b[0],a[1]-b[1])
  pivotX=hx+(a[0]+b[0])/2;pivotZ=hz+(a[1]+b[1])/2
  bearing=Math.atan2(a[1]-b[1],b[0]-a[0]);tilt=0;navRange=d;placeEye()
  Y=max(surface(X,Z)+2.2,(surface(hx+a[0],hz+a[1])+surface(hx+b[0],hz+b[1]))/2+11)
  prev=''
 }
 function stepOnFoot(){`)
 await route.fulfill({response,body})
 })
 await page.goto(origin+'/map/#grp',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('body.ready',{timeout:80000})
 await page.waitForTimeout(2600)
 for(const d of [55,215,490]){
  await page.evaluate(d=>placeWire(d),d)
  await page.waitForTimeout(1900)
  const a=await page.evaluate(()=>inspectWire())
  console.log('WIRE',d,JSON.stringify(a))

  const img=(await page.screenshot({type:'jpeg',quality:94,scale:'css',clip:{x:0,y:235,width:390,height:310}})).toString('base64')
  for(const m of img.match(/.{1,2000}/g))console.log('PHOTO',m)
  assert(a[0]&&!a[1]&&a[2]===0&&a[3]===60*(12+3*a[4]))
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
