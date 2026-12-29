// Build the separate preview of this branch from the current commit.
// node tools/build-claude.mjs OUTPUT   (OUTPUT must not exist yet)
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),out=process.argv[2]&&resolve(process.argv[2])
if(!out||existsSync(out))throw Error('Usage: node tools/build-claude.mjs NEW_DIRECTORY')
const git=(...a)=>execFileSync('git',a,{cwd:root,maxBuffer:256*1024*1024})
// The same set of folders that docs/dev carries, without the live operator pages.
const wanted=['docs/map/','docs/house-editor/','docs/suggest/letter.js','docs/dialect/community-config.js','docs/maps/layers/sat.webp','docs/index.html']
const skip=new Set(['docs/map/review.html','docs/map/setup-family.html','docs/map/publication.js'])
const files=git('ls-tree','-r','--name-only','-z','HEAD','--',...wanted).toString().split('\0').filter(f=>f&&!skip.has(f))
const vendor=/\/(babylon|astronomy\.browser\.min)\.js$/
let keys=0
for(const f of files){
 let data=git('show','HEAD:'+f)
 if(f.endsWith('/visitor-log.js'))data='// This preview does not report to the shared error journal.\n'
 else if(/\.(js|mjs|html)$/.test(f)&&!vendor.test(f))data=data.toString()
  // Own drafts: never read or overwrite those of /dev/, which shares this origin.
  .replace(/(['"`])dev\./g,(m,q)=>{keys++;return q+'claude.'})
  .replace(/\bDEV\b/g,'CLAUDE')
 const to=join(out,f.slice(5))
 mkdirSync(dirname(to),{recursive:true});writeFileSync(to,data)
}
if(keys<20)throw Error('Storage prefix not found')
console.log(files.length+' files, '+keys+' storage keys moved to claude.')
