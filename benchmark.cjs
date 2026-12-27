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
 await page.goto(origin+'/house-editor/?sample=1')
 await page.waitForFunction(()=>typeof render==='function'&&render.pick,{},{timeout:12000})
 await page.addScriptTag({url:origin+'/previous.js'})
 console.log('app',await page.evaluate(async()=>{
  const version=BABYLON.Engine.Version
  const canvas=document.getElementById('scene')
  const copies=[]
  for(const fn of [previousPreview,previewer]){
   const el=document.createElement('canvas');el.style.cssText='position:fixed;top:0;left:0;width:360px;height:320px';document.body.append(el)
   const view=fn(el),data=HouseGeometry.mesh(sample())
   const gl=el.getContext('webgl2')||el.getContext('webgl')
   const sync=()=>gl.readPixels(370,320,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   view(data,.41,.56,1.3)
   if(fn===previewer)await BABYLON.Engine.LastCreatedEngine.scenes[0].whenReadyAsync()
   let renders=0
   const shadow=fn===previewer?BABYLON.Engine.LastCreatedEngine.scenes[0].customRenderTargets[0]:null
   shadow?.onBeforeRenderObservable.add(()=>renders++)
   const picks=[],times=[]
   for(let i=0;i<18;i++){
    let t=performance.now()
    view(data,.12+i*.09,i===17?Math.PI/2:.55,1.4,10,0)
    sync()
    if(i>=3)times.push(performance.now()-t)
    const hit=view.pick(190,160)
    if(!hit)throw Error('no pick '+i)
    const [u,v]=view.project(hit.point)
    if(Math.hypot(u-190,v-160)>1)throw Error('bad pick '+[i,u,v])
    picks.push(hit.point)
   }
   const pixels=new Uint8Array(el.width*el.height*4)
   gl.readPixels(0,0,el.width,el.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   const colors=new Set(new Uint32Array(pixels.buffer)).size
   if(colors<15)throw Error('blank canvas')
   const t=performance.now()
   for(let i=0;i<250;i++)view.pick(180+i%40,160+i%20)
   const elapsed=(performance.now()-t)/250
   let depthPixels=0
   if(shadow){
    const depths=await shadow.readPixels()
    for(let i=0;i<depths.length;i+=4)if(depths[i]!==255)depthPixels++
    if(!depthPixels||renders>1)throw Error('shadow pass '+[depthPixels,renders])
   }
   copies.push({picks,colors,depthPixels,renders,msPerPick:elapsed,medianFrame:times.sort((a,b)=>a-b)[7]})
   view.dispose?.();el.remove()
  }
  const delta=Math.max(...copies[0].picks.map((p,i)=>Math.hypot(...p.map((v,j)=>copies[1].picks[i][j]-v))))
  if(delta>.02)throw Error('pick difference '+delta)
  return {version,delta,measurements:copies.map(({picks,...rest})=>rest)}
 }))
 await page.goto(origin+'/map/#church-card',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('#houseCard[open] #churchAlbum h4',{timeout:80000})
 console.log('album',await page.locator('#churchAlbum h4').first().innerText())
 await page.locator('#closeCard').click()
 await page.locator('#sunBtn').tap()
 await page.locator('#climate').waitFor()
 const rect=await page.locator('#climate').boundingBox()
 console.log('panel',rect)
 assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=390)
 const tap=async s=>page.locator(s).tap({timeout:12000})
 const hour=async minutes=>page.locator('#hour').evaluate((e,m)=>{
  e.value=m
  for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}))
 },minutes)
 async function sample(name){
  await page.waitForTimeout(850)
  const p=require('pngjs').PNG.sync.read(await page.screenshot({clip:{x:16,y:120,width:355,height:252},timeout:16000}))
  const c=[0,0,0]
  for(let i=0;i<p.data.length;i+=4)for(let k=0;k<3;k++)c[k]+=p.data[i+k]/(p.width*p.height)
  console.log('scene',name,c.map(Math.round))
  return c.reduce((a,b)=>a+b)
 }
 const day=await sample('summer')
 await hour(0)
 const night=await sample('night')
 assert(night<day*.8)
 await hour(780)
 for(const v of [0,2,3])await tap('[data-season="'+v+'"]')
 await sample('winter')
 for(const v of [1,2,3,4]){
  await tap('[data-weather="'+v+'"]')
  assert.equal(await page.locator('#precipitation').isVisible(),v>=3)
 }
 await sample('snow')
 await tap('#skyEnabled')
 assert(!await page.locator('#precipitation').isVisible())
 assert(!await page.locator('#hour').isVisible())
 await sample('off')
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('#sunBtn').waitFor({timeout:70000})
 await tap('#sunBtn')
 assert(!await page.locator('#skyEnabled').isChecked())
 await tap('#skyEnabled')
 assert(await page.locator('#precipitation').isVisible())
 await tap('#resetSky')
 await tap('#closeSky')
 await tap('#clockBtn')
 await page.locator('#period').waitFor()
 await tap('#clockBtn')
 console.log('controls passed')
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
