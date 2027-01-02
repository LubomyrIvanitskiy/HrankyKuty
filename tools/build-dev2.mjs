// Build the separate preview of this branch from the current commit.
// node tools/build-dev2.mjs OUTPUT   (OUTPUT must not exist yet)
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),out=process.argv[2]&&resolve(process.argv[2])
if(!out||existsSync(out))throw Error('Usage: node tools/build-dev2.mjs NEW_DIRECTORY')
const git=(...a)=>execFileSync('git',a,{cwd:root,maxBuffer:256*1024*1024})
// The same set of folders that docs/dev carries, without the live operator pages.
const wanted=['docs/map/','docs/house-editor/','docs/suggest/letter.js','docs/dialect/community-config.js','docs/maps/layers/sat.webp']
const skip=new Set(['docs/map/review.html','docs/map/setup-family.html','docs/map/publication.js'])
const files=git('ls-tree','-r','--name-only','-z','HEAD','--',...wanted).toString().split('\0').filter(f=>f&&!skip.has(f))
const vendor=/\/(babylon|astronomy\.browser\.min)\.js$/
let keys=0
for(const f of files){
 let data=git('show','HEAD:'+f)
 if(f.endsWith('/visitor-log.js'))data='// This preview does not report to the shared error journal.\n'
 else if(/\.(js|mjs|html)$/.test(f)&&!vendor.test(f))data=data.toString()
  // Own drafts: the preview shares its origin with the live map and must not touch its storage.
  .replace(/\/\*site\*\/''/g,()=>{keys++;return "((globalThis.sand||'')+'dev2.')"})
 if(f==='docs/map/index.html'){
  const edit=(a,b)=>{if(data.split(a).length!==2)throw Error('Not found: '+a);data=data.replace(a,b)}
  edit('<title>3D-карта','<meta name="robots" content="noindex,nofollow"><title>DEV2 · 3D-карта')
  edit('<script async src="/visits.js"></script>\n','')
  edit(/>‹ <svg.*?<\/svg><\/a>/.exec(data)[0],'>‹ <small>D2</small></a>')
  edit(/<script type="module" src="publication\.js[^>]*><\/script>/.exec(data)[0],'')
 }
 const to=join(out,f.slice(5))
 mkdirSync(dirname(to),{recursive:true});writeFileSync(to,data)
}
writeFileSync(join(out,'index.html'),git('show','HEAD:tools/dev2-index.html').toString().replace(/<script[^\n]*visitor-log[^\n]*\n/,'').replace(/\bDEV\b/g,'DEV2'))
// The trial of the annotator for any settlement (projects/annotator-zone) uses the roads and the ZIP reader of the present one.
for(const [from,to] of [['projects/annotator-zone/index.html','annotator/index.html'],['projects/annotator-zone/drive.js','annotator/drive.js'],['projects/annotator-zone/core.js','annotator/core.js'],...['roads','route','sync','tour-zip'].map(f=>['docs/annotator/'+f+'.js','annotator/'+f+'.js'])]){
 mkdirSync(join(out,'annotator'),{recursive:true});writeFileSync(join(out,to),git('show','HEAD:'+from))
}
if(keys<20)throw Error('Storage prefix not found')
console.log(files.length+' files, '+keys+' storage keys moved to dev2.')
