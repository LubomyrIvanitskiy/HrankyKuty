// Use on the original private Drive download. Never execute captions as code.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function unpack(bytes,expected){
 const data=Buffer.from(bytes)
 if(!/^[A-F0-9]{12}$/.test(expected)||data.readUInt16BE(0)!==0xffd8||data.readUInt16BE(data.length-2)!==0xffd9)throw Error('Invalid transfer')
 const start=data.readUInt16BE(2)===0xffe0?4+data.readUInt16BE(4):2
 if(data.readUInt16BE(start)!==0xfffe)throw Error('Original JPEG required')
 const end=start+2+data.readUInt16BE(start+2)
 const meta=JSON.parse(data.subarray(start+4,end).toString('utf8'))
 if(meta.format!=='hranky.reconstruction.v1'||meta.code!==expected||!Number.isInteger(meta.year)||
    typeof meta.place!=='string'||typeof meta.description!=='string'||typeof meta.house!=='string'||
    (/^\d+$/.test(meta.house)?meta.number!==Number(meta.house)+1:meta.number!==null))throw Error('Unexpected reconstruction data')
 return {meta,photo:Buffer.concat([data.subarray(0,start),data.subarray(end)])}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,input,code,output]=process.argv
 const {meta,photo}=unpack(readFileSync(input),code.replace(/^HK-/,''))
 writeFileSync(output,photo,{flag:'wx',mode:0o600})
 console.log(JSON.stringify(meta))
}
