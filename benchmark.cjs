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
 await page.evaluate(()=>location.hash='house-893')
 await page.getByText('Хата №893',{exact:true}).first().waitFor({timeout:40000})
 console.log('house 893 loaded')
 await page.locator('#building > summary').click()
 await page.locator('#cardModel').click({timeout:25000})
 const frame=page.frameLocator('dialog iframe')
 await frame.locator('#scene').waitFor({timeout:30000})
 const child=page.frames().find(f=>f.url().includes('house-editor'))
 await child.waitForFunction(()=>typeof render==='function'&&render.pick,{},{timeout:20000})
 console.log('house 893 editor',await child.evaluate(()=>({parts:model.parts.length,faces:faces.length,point:render.pick(scene.clientWidth/2,scene.clientHeight/2)?.point})))
 await page.waitForTimeout(600)
 await snap()
 console.log('eaves',await child.evaluate(()=>{
  if(!model.overhang?.gutters)throw Error('no gutters')
  const n=faces.filter(f=>f.target.kind==='eaves'&&f.coat===24).length
  if(!n)throw Error('no gutter faces')
  mode='roof';refresh()
  const click=text=>Array.from(document.querySelectorAll('#props button')).find(el=>el.textContent===text).click()
  click('Зняти ринви')
  if(model.overhang.gutters)throw Error('gutters switch')
  document.getElementById('undo').click()
  if(!model.overhang.gutters)throw Error('undo')
  click('Прибрати звиси')
  if(model.overhang||!model.noAutoEaves)throw Error('remove')
  document.getElementById('undo').click()
  return [model.overhang.front,n]
 }))
 console.log('drag',await child.evaluate(()=>{
  const p=model.parts.findIndex(p=>p.opening?.kind==='door')
  if(p<0)throw Error('door')
  usePart(p);refresh()
  const at=model.parts[p].opening.at
  Array.from(document.querySelectorAll('#props button')).find(el=>el.textContent==='5 см →').click()
  const shift=model.parts[p].opening.at-at
  document.getElementById('undo').click()
  if(Math.abs(shift)<.001||model.parts[p].opening.at!==at)throw Error('door move')
  return shift
 }))
 await page.goto(origin+'/map/review.html')
 console.log('review',await page.evaluate(async()=>{
  const pair=document.createElement('div')
  document.body.appendChild(pair)
  const faces=HouseGeometry.mesh(HouseModel.create())
  const views=[1,2].map(i=>{
   const c=document.createElement('canvas');pair.append(c)
   const draw=previewer(c);draw(faces,.5,.3,1);return draw
  })
  const count=BABYLON.Engine.Instances.length
  views.forEach(draw=>draw.dispose())
  return [count,BABYLON.Engine.Instances.length]
 }))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
