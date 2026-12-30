// node tools/novyi-rozdil/export.mjs (Node 22+)
import {readFile,writeFile} from 'node:fs/promises'
import {download,grid} from '../../docs/map/novyi-rozdil/data.js'
const path=name=>new URL('../../docs/map/novyi-rozdil/'+name+'.json',import.meta.url)
const cfg=JSON.parse(await readFile(path('city')))
cfg.local=[]
for(const cell of grid(cfg.bounds)){
 const rows=await download(cell,AbortSignal.timeout(30000))
 console.log(cell.key,rows.length,rows.filter(r=>r[0]==='b').length,'buildings')
 await writeFile(path(cell.key),JSON.stringify(rows))
 cfg.local.push(cell.key)
}
await writeFile(path('city'),JSON.stringify(cfg,null,2))
