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
 await page.route('**/map/map.js*',async route=>{
  const s=require('fs').readFileSync('docs/map/map.js','utf8')
  const body=s.replace('function loop(now){',`
  let probe=false
  window.probeSun=(season,time,az,el)=>{
   const saved=[bearing,tilt,climate.season,climate.minutes]
   bearing=az*Math.PI/180;tilt=-el*Math.PI/180;levelCamera()
   climate.season=season;climate.minutes=time
   probe=true;prev='';loop(performance.now())
   const result=probe
   probe=false;[bearing,tilt,climate.season,climate.minutes]=saved;levelCamera();prev=''
   return result
  }
  function loop(now){`).replace('engine.setDepthBuffer(true);fx.setFloat(U.sky,0)',`
    if(probe){
     const px=new Uint8Array(4)
     g.readPixels(Math.floor(W/2),Math.floor(H/2),1,1,g.RGBA,g.UNSIGNED_BYTE,px)
     probe=Array.from(px)
     engine.setDepthBuffer(true);fx.setFloat(U.sky,0);return
    }
    engine.setDepthBuffer(true);fx.setFloat(U.sky,0)`)
  await route.fulfill({body,contentType:'application/javascript'})
 })
 await page.goto(origin+'/map/#church-card',{waitUntil:'domcontentloaded',timeout:75000})
 await page.waitForSelector('#houseCard[open] #churchAlbum h4',{timeout:80000})
 console.log('album',await page.locator('#churchAlbum h4').first().innerText())
 console.log('boot',await page.evaluate(()=>({time:performance.now(),received,required,ready:document.body.classList.contains('ready')})))
 assert.equal(await page.evaluate(()=>received),5004336)
 assert.equal(await page.locator('h1 a').count(),0)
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
 const checks=await page.evaluate(()=>{
  const result=[]
  for(const [season,t,alt] of [[0,751,40.46],[1,805,63.96],[2,796,40.38],[3,741,17.1]]){
   const south=probeSun(season,t,180,alt),north=probeSun(season,t,0,alt)
   result.push({season,south,north})
  }
  return result
 })
 console.log('SUN',JSON.stringify(checks))
 for(const c of checks)assert(c.south[0]>240&&c.south[0]>c.north[0]+12)
 await hour(0)
 const night=await sample('night')
 assert(night<day*.8)
 await hour(780)
 for(const v of [2,3])await tap('[data-season="'+v+'"]')
 await sample('winter')
 for(const v of [4]){
  await tap('[data-weather="'+v+'"]')
  assert.equal(await page.locator('#precipitation').isVisible(),v>=3)
 }
 await sample('snow')
 await tap('#skyEnabled')
 assert(!await page.locator('#precipitation').isVisible())
 assert(!await page.locator('#hour').isVisible())
 await sample('off')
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
