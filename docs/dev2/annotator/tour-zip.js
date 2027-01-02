// Camera archive v1. Only two flat, stored entries. Never inflate or allocate the entire movie.
const table=Uint32Array.from({length:256},(_,x)=>{
 for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0)
 return x
})
function requireZip(ok){
 if(!ok)throw Error('Потрібен цілий ZIP із «Гранки · Камера» з tour.json та MP4 без стиснення.')
}
async function block(file,start,n){
 requireZip(start>=0&&n>=0&&start+n<=file.size)
 const buf=await file.slice(start,start+n).arrayBuffer()
 const view=new DataView(buf)
 const u=i=>view.getUint16(i,true),d=i=>view.getUint32(i,true)
 return {u,d,name:(i,len)=>new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buf,i,len))}
}
async function check(file,expected,progress){
 let crc=-1
 for(let i=0;i<file.size;i+=2097152){
  const chunk=new Uint8Array(await file.slice(i,i+2097152).arrayBuffer())
  for(let j=0;j<chunk.length;j++)crc=(crc>>>8)^table[(crc^chunk[j])&255]
  progress?.(Math.floor((i+chunk.length)*100/file.size))
 }
 if((~crc>>>0)!==expected)throw Error('Пошкоджений файл усередині ZIP. Скопіюй архів ще раз.')
}
export async function openTourZip(file,progress){
 const tail=await block(file,file.size-22,22)
 requireZip(tail.d(0)===0x06054b50&&!tail.d(4)&&tail.u(8)===2&&tail.u(10)===2&&!tail.u(20))
 const end=tail.d(16)
 requireZip(end+tail.d(12)===file.size-22&&tail.d(12)<=65536)
 let pos=end,next=0,json,video
 for(let i=0;i<2;i++){
  const c=await block(file,pos,46),n=c.u(28),size=c.d(24),crc=c.d(16)
  requireZip(c.d(0)===0x02014b50&&!(c.u(8)&~2048)&&!c.u(10)&&size===c.d(20)&&size>0&&n>0&&n<=150&&!c.u(34)&&c.d(42)===next)
  const name=(await block(file,pos+46,n)).name(0,n)
  const l=await block(file,next,30+n)
  requireZip(l.d(0)===0x04034b50&&l.u(6)===c.u(8)&&!l.u(8)&&l.d(14)===crc&&l.d(18)===size&&l.d(22)===size&&l.u(26)===n&&l.name(30,n)===name)
  const start=next+30+n+l.u(28)
  next=start+size
  requireZip(next<=end)
  const part=file.slice(start,next)
  if(name==='tour.json'){
   requireZip(!json&&size<=32000000)
   await check(part,crc)
   json=JSON.parse(await part.text())
  }else{
   requireZip(!video&&/^[a-zA-Z0-9_-]+\.mp4$/i.test(name)&&size<=2**32)
   await check(part,crc,progress)
   video=new File([part],name,{type:'video/mp4'})
  }
  pos+=46+n+c.u(30)+c.u(32)
 }
 requireZip(next===end&&pos===file.size-22&&video&&json?.schema==='hranky-tour-v1'&&json.original?.name===video.name&&json.original.size===video.size)
 return {json,video}
}
