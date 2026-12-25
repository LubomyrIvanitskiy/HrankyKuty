const url='https://raw.githubusercontent.com/jwijffels/udpipe.models.ud.2.5/17d6bbfb7f138f9ba2cf04692f15d892becf0246/inst/udpipe-ud-2.5-191206/ukrainian-iu-ud-2.5-191206.udpipe'
const sha='ea48223c000cf6b6a33f981fbca63b645fdbc191d76eea0b35df286719d965cd'
const size=16929888
const report=stage=>postMessage({stage})
async function model(){
  let cache,response
  try {
    cache=await caches.open('alivo-uk-iu-v1')
    response=await cache.match(url)
  } catch {}
  const cached=!!response
  let bytes
  if(cached){
    report('Читаємо модель із кешу…')
    bytes=new Uint8Array(await response.arrayBuffer())
  }else{
    report('Завантажуємо модель · 16,93 МБ…')
    const request=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(120000)})
    if(!request.ok)throw Error('HTTP '+request.status)
    const reader=request.body.getReader()
    bytes=new Uint8Array(size)
    let offset=0,last=0
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      bytes.set(value,offset)
      offset+=value.length
      if(performance.now()-last>180){
        report('Модель · '+Math.floor(100*offset/size)+' % з 16,93 МБ')
        last=performance.now()
      }
    }
    if(offset!==size)throw Error('Завантаження перервалося')
  }
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==sha){
    if(cache) await cache.delete(url)
    throw Error('Пошкоджений файл моделі')
  }
  if(cache&&!cached)cache.put(url,new Response(bytes)).catch(()=>{})
  return {bytes,cached}
}
async function runtime(){
  const wasm=fetch('udpipe.wasm')
  importScripts('udpipe.glue.js')
  const r=await wasm
  if(!r.ok)throw Error('HTTP '+r.status)
  return createUDPipe({wasmBinary:new Uint8Array(await r.arrayBuffer())})
}
async function start(){
  const [file,mod]=await Promise.all([model(),runtime()])
  report('Запускаємо UDPipe…')
  mod.FS.writeFile('/uk',file.bytes)
  if(!mod.initModel('/uk'))throw Error('Модель не відкрилася')
  mod.FS.unlink('/uk')
  onmessage=({data})=>{
    try{
      const raw=mod.parseToConllu(data)
      if(!raw.trim()||raw.startsWith('ERROR:'))throw Error('Не вдалося розібрати текст')
      postMessage({raw})
    }catch(e){postMessage({error:e.message})}
  }
  postMessage({ready:true,cached:file.cached})
}
start().catch(e=>postMessage({error:e.message||'Помилка UDPipe'}))
