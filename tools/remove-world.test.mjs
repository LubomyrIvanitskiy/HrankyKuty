// A deleted world takes only its own rows with it, and nothing at all when the cloud does not answer.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
await import('../docs/map/world-houses.js')
const src=await readFile(new URL('../docs/map/map.js',import.meta.url),'utf8')
const a=src.indexOf('\nasync function removeWorld(')+1;assert(a>0)
const body=src.slice(a,src.indexOf('\n}\n',a)+2),{WorldHouses}=globalThis
function setup(){
 const main={id:'m1',name:'Світ діда',main:true,named:true},two={id:'b2',name:'Другий',cloud:{key:'1'}},shelf=WorldHouses.shelf()
 shelf.drafts.set('*',{houses:{7:{}},items:[]});shelf.drafts.set('b2',{houses:{8:{}},items:[]})
 shelf.versions.push({key:'building:7:1990',id:7},{key:'b2/building:8:1990',id:8,branch:'b2'});shelf.actions.push({key:5,id:7},{key:6,id:8,branch:'b2'})
 const disk=new Map([['branch:m1',main],['branch:b2',two],['tree:m1/t1',1],['tree:b2/t1',1],['houses:b2',1],['building:7:1990',1],['b2/building:8:1990',1],[5,1],[6,1]])
 const s={online:true,kept:null,now:'b2',disk,shelf,branches:[main,two],records:new Map([['m1/t1',{id:'t1',branch:'m1'}],['b2/t1',{id:'t1',branch:'b2'}],['t9',{id:'t9'}]])}
 s.run=new Function('s','WorldHouses',`let branches=s.branches,records=s.records,branchNow=s.now,houseShelf=s.shelf
 const worldCloud=async()=>({drop:async()=>{if(!s.online)throw TypeError('off')}}),houseOwner=id=>branches.find(b=>b.id===id).main?'*':id,recordKey=(b,id)=>b+'/'+id
 const worldRecords=id=>[...records.values()].filter(o=>o.branch===id),branchRow=b=>({key:'branch:'+b.id,branch:b}),keepMain=async d=>{s.kept=d}
 const journalOp=async(m,f)=>f({delete:k=>s.disk.delete(k),put:r=>s.disk.set(r.key,r)}),setBranch=id=>{s.now=id},openEyes=()=>{},houseTip=()=>{},skyShelf='',localStorage={removeItem(){}}
 ${body}
 return removeWorld`)(s,WorldHouses)
 return s
}
{const s=setup();s.online=false;const n=s.disk.size;await assert.rejects(s.run(s.branches[1],true));assert(s.disk.size===n&&s.records.size===3&&s.branches.length===2&&s.now==='b2')}
{const s=setup();await s.run(s.branches[1],true)
 assert.deepEqual([...s.disk.keys()],['branch:m1','tree:m1/t1','building:7:1990',5]);assert.deepEqual([...s.records.keys()],['m1/t1','t9'])
 assert(s.branches.length===1&&s.now===''&&s.kept===null&&!s.shelf.drafts.has('b2')&&s.shelf.versions.length===1)}
// The first world stays as an empty one without a name.
{const s=setup();await s.run(s.branches[0],false)
 assert.deepEqual([...s.disk.keys()],['branch:m1','branch:b2','tree:b2/t1','houses:b2','b2/building:8:1990',6]);assert(!s.branches[0].named&&s.branches[0].main&&s.now==='b2')
 assert.deepEqual(s.kept,{houses:{},items:[]});assert(s.shelf.drafts.get('b2').houses[8]&&!s.shelf.drafts.get('*').houses[7])}
console.log('PASS remove-world')
