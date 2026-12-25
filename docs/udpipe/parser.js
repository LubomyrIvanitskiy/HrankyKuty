importScripts('udpipe.glue.js')
const url='https://raw.githubusercontent.com/jwijffels/udpipe.models.ud.2.5/17d6bbfb7f138f9ba2cf04692f15d892becf0246/inst/udpipe-ud-2.5-191206/ukrainian-iu-ud-2.5-191206.udpipe'
const sha='ea48223c000cf6b6a33f981fbca63b645fdbc191d76eea0b35df286719d965cd'
let engine, cached=false
async function model(){
  let cache,response
  try {
    cache=await caches.open('alivo-uk-iu-v1')
    response=await cache.match(url)
  } catch {}
  cached=!!response
  if(!response) response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(120000)})
  if(!response.ok) throw Error('HTTP '+response.status)
  const bytes=new Uint8Array(await response.arrayBuffer())
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==sha){
    if(cache) await cache.delete(url)
    throw Error('Пошкоджений файл моделі')
  }
  if(cache&&!cached) try{await cache.put(url,new Response(bytes))}catch{}
  return bytes
}
onmessage=async({data})=>{
  try {
    if(!engine){
      const [mod,bytes]=await Promise.all([createUDPipe(),model()])
      mod.FS.writeFile('/uk',bytes)
      if(!mod.initModel('/uk')) throw Error('Модель не відкрилася')
      mod.FS.unlink('/uk')
      engine=mod
      postMessage({size:bytes.length,cached})
    }
    const start=performance.now()
    const raw=engine.parseToConllu(data.value)
    const original=data.text===data.value?null:engine.parseToConllu(data.text)
    if(!raw.trim()||raw.startsWith('ERROR:')) throw Error('Не вдалося розібрати текст')
    postMessage({raw,original,ms:performance.now()-start})
  } catch(e){postMessage({error:e.message||'Помилка UDPipe'})}
}
