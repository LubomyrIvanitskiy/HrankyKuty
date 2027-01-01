// node tools/suggestions.test.mjs : what may be asked for the common world.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const kept=new Map();globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v))}
const {fit,recordsOf,keepPreview,preview,receipt}=await import('../docs/map/suggestions.js')
const {pack}=await import('../docs/map/worlds.js')
const life=[{from:2009,to:null,v:true,src:'local'}],fence={id:'nf1',type:'fence',parent:'woods',species:'mesh',at:[1,2],height:1.7,width:20,turn:0,life}
assert.ok(fit(fence)&&fit({...fence,type:'tree'})&&fit({...fence,type:'road'})&&fit({...fence,life:[{from:-9000,to:null,v:false}]}))
for(const bad of [{...fence,type:'land'},{...fence,type:'water'},{...fence,species:'ladder'},{...fence,level:3},{...fence,at:undefined},null])assert.ok(!fit(bad))
const image=await pack('Паркан',[fence,{...fence,id:'x',type:'land'}])
assert.deepEqual(await recordsOf({payload:{image:{toUint8Array:()=>image}}}),[fence])
assert.equal(keepPreview('Заявка',[fence]),'./?world=ask#foot/1.0/-12.0/0/0');assert.deepEqual(preview(),{name:'Заявка',records:[fence]})
// The same change is asked once, a changed one may be asked again.
kept.set('hranky.asked',JSON.stringify({'m/nf1':{sign:JSON.stringify(fence),entry:'e1'}}))
assert.equal(receipt('m',{...fence,branch:'m'}),'e1');assert.equal(receipt('m',{...fence,height:2}),'');assert.equal(receipt('b',fence),'')
// The request passes the rules that are already in the cloud.
const rules=readFileSync(new URL('../projects/dialect/firebase/firestore.rules',import.meta.url),'utf8'),sent=readFileSync(new URL('../docs/map/suggestions.js',import.meta.url),'utf8')
const allowed=rules.split('function familyData')[1].match(/hasOnly\(\[(.*?)\]/)[1].replaceAll("'",'').split(','),payload=sent.match(/payload:\{(.*?)\}\}/)[1]
for(const key of allowed)assert.ok(payload.includes(key+':'),key)
console.log('Suggestions OK')
