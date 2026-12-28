// A single ordinary JPEG with one UTF-8 comment. No Firebase identifiers,
// account data, access tokens or links granting public access travel with it.
const encoder=new TextEncoder()
export function pack(row,code){
 const p=row.payload,house=String(row.house)
 if(!/^[A-F0-9]{12}$/.test(code)||row.status!=='pending'||p?.kind!=='Фото'||
    !p.title?.startsWith('Реконструкція · ')||!/^\d+$|^past:-?\d+:past-[\w.-]+$/.test(house)||
    !/^(?:бл\. )?\d{4}$/.test(p.date))throw Error('record')
 const jpeg=p.image.toUint8Array()
 if(jpeg.length<4||jpeg[0]!==255||jpeg[1]!==216||jpeg.at(-2)!==255||jpeg.at(-1)!==217)throw Error('jpeg')
 const meta={format:'hranky.reconstruction.v1',code,house,number:/^\d+$/.test(house)?Number(house)+1:null,
  year:Number(p.date.slice(-4)),approximate:p.date.startsWith('бл.'),place:p.title,description:p.text}
 if(row.privatePhoto)meta.visibility='editor-only'
 if(typeof p.from==='string'&&p.from.startsWith('cam1|')){
  const values=p.from.slice(5).split('|').map(v=>/^-?\d+(?:\.\d+)?$/.test(v)?Number(v):NaN)
  const [x,y,z,aboveGround,azimuth,pitch,lensX,lensY,shift]=values
  if(values.length===9&&values.every(Number.isFinite)&&azimuth>=0&&azimuth<360&&Math.abs(pitch)<=90&&lensX>0&&lensY>0)
   meta.camera={x,y,z,aboveGround,azimuth,pitch,lensX,lensY,shift}
 }
 if(meta.camera&&/^https:\/\/hranky-kuty\.com\.ua\/dev\/map\/#(?:foot|camera)\/[-0-9./]+$/.test(p.source))
  meta.camera.url=p.source
 const bytes=encoder.encode(JSON.stringify(meta))
 const length=bytes.length+2
 if(length>65535)throw Error('size')
 // Preserve the JFIF header as the first segment if present.
 const offset=jpeg[2]===255&&jpeg[3]===224?4+jpeg[4]*256+jpeg[5]:2
 if(!(offset>=2&&offset<=jpeg.length-2))throw Error('segment')
 return new File([jpeg.slice(0,offset),Uint8Array.of(255,254,length>>>8,length&255),bytes,jpeg.slice(offset)],
  'HK-'+code+'.jpg',{type:'image/jpeg'})
}
export async function upload(file,token,signal){
 const boundary='hranky_'+crypto.randomUUID()
 const body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
  JSON.stringify({name:file.name,mimeType:file.type}),'\r\n--'+boundary+'\r\nContent-Type: image/jpeg\r\n\r\n',
  file,'\r\n--'+boundary+'--\r\n'])
 const res=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',{
  method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+boundary},body,
  signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!res.ok)throw Error('drive')
 const result=await res.json()
 if(result.name!==file.name||!result.id)throw Error('receipt')
 return result.id
}
