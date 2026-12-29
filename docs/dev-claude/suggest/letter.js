export const inboxId='editor-inbox-v1'
export function link(value){
 try{
  const u=new URL(value)
  if(u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=1500)return u.href
 }catch{}
 return ''
}
const limit=716800
function filename(s){
 const name=String(s).replace(/[^ \p{L}\p{N}._()-]/gu,'_').slice(-100)
 if(!/\.(jpe?g|png|webp|gif|heic|pdf|txt|docx|odt|mp3|wav|m4a|ogg)$/i.test(name))throw Error('Формат файлу не підтримується. Додайте посилання на нього.')
 return name
}
async function compress(file,budget){
 const img=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  for(let edge=2000;edge>=360;edge*=.75){
   const scale=Math.min(1,edge/Math.max(img.width,img.height))
   canvas.width=Math.max(1,Math.round(img.width*scale))
   canvas.height=Math.max(1,Math.round(img.height*scale))
   ctx.fillStyle='#fff'
   ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(img,0,0,canvas.width,canvas.height)
   const blob=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.82))
   if(blob&&blob.size<=budget)return new File([blob],file.name.replace(/\.[^.]+$/,'.jpg'))
  }
 }finally{img.close()}
 throw Error('Фото завелике. Додайте посилання на нього.')
}
export async function pack(files){
 if(files.length>5)throw Error('Виберіть до 5 файлів.')
 if(!files.length)return new Uint8Array()
 let budget=limit-4096
 const parts=[...files],photos=[]
 const overflow='Вкладення завеликі. Зменште їх або додайте посилання.'
 parts.forEach((f,i)=>{
  filename(f.name)
  if(!f.size)throw Error('Вилучіть порожній файл.')
  if(/\.(jpe?g|png|webp)$/i.test(f.name))photos.push(i)
  else budget-=f.size
 })
 photos.sort((a,b)=>parts[a].size-parts[b].size)
 for(const [n,i] of photos.entries()){
  const share=Math.floor(budget/(photos.length-n))
  if(share<=0)throw Error(overflow)
  if(parts[i].size>share)parts[i]=await compress(parts[i],share)
  budget-=parts[i].size
 }
 const header=new TextEncoder().encode(JSON.stringify(parts.map(f=>[filename(f.name),f.size])))
 const length=new DataView(new ArrayBuffer(4))
 length.setUint32(0,header.length)
 const blob=new Blob([length,header,...parts])
 if(blob.size>limit)throw Error(overflow)
 return new Uint8Array(await blob.arrayBuffer())
}
export function unpack(bytes){
 if(!bytes.length)return []
 let pos=4+new DataView(bytes.buffer,bytes.byteOffset,bytes.length).getUint32(0)
 if(pos>4096||pos>bytes.length)throw Error()
 const entries=JSON.parse(new TextDecoder().decode(bytes.subarray(4,pos)))
 if(!Array.isArray(entries)||entries.length>5)throw Error()
 const files=entries.map(([name,size])=>{
  if(!Number.isSafeInteger(size)||size<=0||pos+size>bytes.length)throw Error()
  const blob=new Blob([bytes.subarray(pos,pos+size)],{type:'application/octet-stream'})
  pos+=size
  return {name:filename(name),blob}
 })
 if(pos!==bytes.length)throw Error()
 return files
}
