// Node 22.12+ and curl. Public Firestore reads only. No account or admin key.
import {execFileSync} from 'node:child_process'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {mkdirSync, readFileSync, renameSync, writeFileSync, rmSync} from 'node:fs'
import {fileURLToPath, pathToFileURL} from 'node:url'
import '../docs/house-editor/model.js'
import '../docs/house-editor/geometry.js'
import '../docs/map/house-time.js'
import '../docs/map/plan-bridge.js'
import {workingPlan} from '../docs/map/approved-edits.js'

const directory = fileURLToPath(new URL('../.approved-work/',import.meta.url))
const file = directory+'published.json'
const prefix = 'projects/hrankykuty/databases/(default)/documents/modelPublished'
const endpoint = 'https://firestore.googleapis.com/v1/'+prefix
const sha = x => createHash('sha256').update(x).digest('hex')
const label = id => /^\d+$/.test(id) ? '№'+(+id+1) : id

function request(url) {
  const response = execFileSync('curl',['--fail','--silent','--show-error','--max-time','45',
    '--retry','2','-H','Cache-Control: no-cache',url.href],{maxBuffer:32*1024*1024})
  return JSON.parse(response)
}
export function fetchPublished(get=request) {
  const records = Object.create(null), tokens = new Set()
  let token
  do {
    const url = new URL(endpoint)
    url.searchParams.set('pageSize','20')
    if (token) url.searchParams.set('pageToken',token)
    const page = get(url)
    if (!page || page.error || !Array.isArray(page.documents??[]) ||
        (!page.documents && Object.keys(page).length)) throw Error('Invalid Firestore response')
    for (const doc of page.documents??[]) {
      const id = doc.name.slice(prefix.length+1)
      if (doc.name!==prefix+'/'+id || records[id]) throw Error('Unexpected or repeated document '+id)
      HouseTime.identity(id)
      const entry = doc.fields?.entry?.stringValue, published = new Date(doc.fields?.published?.timestampValue).toISOString()
      const payload = doc.fields?.payload?.bytesValue
      if (!entry || !published || !doc.updateTime || !payload) throw Error('Incomplete record '+id)
      const bytes = Buffer.from(payload,'base64')
      const raw = gunzipSync(bytes,{maxOutputLength:12000000}).toString('utf8')
      const plan = HouseGeometry.decode(raw)
      HouseTime.read(id,plan)
      if (!plan.exact || plan.parts.length>600) throw Error('Unexpected plan '+id)
      records[id] = {entry,published,updated:doc.updateTime,digest:sha(bytes),plan}
    }
    token = page.nextPageToken
    if (token && tokens.has(token)) throw Error('Repeated page token')
    tokens.add(token)
  } while (token)
  return records
}
export function compare(before,after) {
  const changed = [...new Set([...Object.keys(before),...Object.keys(after)])].filter(id=>{
    const a=before[id], b=after[id]
    return !a || !b || ['updated','entry','published','digest'].some(k=>a[k]!==b[k])
  })
  if(changed.length) throw Error('Firebase змінився. Звірте моделі перед публікацією: '+changed.map(label).join(', '))
}
export function loadApproved(records) {
  const models = new Map()
  for(const [id,{entry,published,plan}] of Object.entries(records)) {
    const working = workingPlan(id,entry,published,structuredClone(plan))
    models.set(id,PlanBridge.legacy(working))
  }
  return id=>models.get(String(id))
}
export function begin() {
  mkdirSync(directory,{recursive:true,mode:0o700})
  rmSync(file,{force:true})
  const records=fetchPublished()
  const houseEdit=loadApproved(records)
  const temp=file+'.'+process.pid
  writeFileSync(temp,JSON.stringify(records),{mode:0o600})
  renameSync(temp,file)
  return {records,houseEdit}
}
export function check() {
  const records=JSON.parse(readFileSync(file,'utf8'))
  const live=fetchPublished()
  compare(records,live)
  loadApproved(live)
  console.log('Firebase OK:',Object.keys(live).length)
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const action=process.argv[2]
  if(action==='check') check()
  else if(action==='begin'){
    const {records,houseEdit}=begin()
    console.log('modelPublished:',Object.keys(records).length)
    for(const id of Object.keys(records)){
      const {plan}=houseEdit(id)
      console.log(label(id),'id='+id,records[id].published,'floors='+plan.floors.length,'parts='+plan.parts.length,plan.roof)
    }
  } else throw Error('Usage: node tools/approved.mjs begin|check')
}
