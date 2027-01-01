// Intercept only this editor's original media requests. No caching or storage.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const root=self.registration.scope+'originals/'
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 const action=e.request.url.slice(root.length)
 if(!/^(drive\/media|video)\?id=[-\w]+$/.test(action))return
 e.respondWith((async()=>{
  const client=await self.clients.get(e.clientId)
  if(!client||!client.url.startsWith(self.registration.scope))return new Response(null,{status:403})
  const {port1,port2}=new MessageChannel()
  return new Promise(resolve=>{
   const timeout=setTimeout(()=>{port1.close();resolve(new Response(null,{status:504}))},48000)
   port1.onmessage=({data})=>{
    clearTimeout(timeout);port1.close()
    resolve(data.error?new Response(null,{status:503}):new Response(data.body,{status:data.status,headers:{...data.headers,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}}))
   }
   client.postMessage({kind:'nr-original',action,range:e.request.headers.get('Range')},[port2])
  })
 })())
})
