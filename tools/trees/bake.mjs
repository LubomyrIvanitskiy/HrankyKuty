// Bakes trees of EZ-Tree (Daniel Greenheck, MIT) into docs/map/trees.bin for the map.
// node tools/trees/bake.mjs <folder with @dgreenheck/ez-tree and three installed>
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import '../../docs/map/tree-forms.js'
const root=path.resolve(process.argv[2]),out=new URL('../../docs/map/trees.bin',import.meta.url)
globalThis.self=globalThis
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})}
const {Tree,TreePreset}=await import(pathToFileURL(root+'/package/build/ez-tree.es.js'))
const LEAF={oak:0,aspen:1,ash:2,pine:3},BARK={oak:0,birch:1,pine:2,willow:3}
// Twigs reach for the sky or hang down.
const y=(x,strength)=>({direction:{x:0,y:strength<0?-1:1,z:0},strength:Math.abs(strength)})
// base preset, seed, leaf picture, bark picture, what differs from the preset
const kinds={
 oak:['Oak Medium',35729,'oak','oak',{branch:{levels:3,children:{0:8,1:4,2:3},start:{1:.26,2:.1,3:.1},angle:{1:58,2:50,3:38},length:{0:25,1:22,2:12,3:6},radius:{0:1.8,1:.8,2:.62,3:.6},sections:{0:6,1:4,2:2,3:1},segments:{0:7,1:4,2:3,3:3},gnarliness:{0:.02,1:.12,2:.14,3:.06}},leaves:{count:4,size:6.2,start:.1,angle:46}}],
 linden:['Ash Medium',12,'aspen','oak',{branch:{levels:2,children:{0:24,1:5},start:{1:.2,2:.12},angle:{1:52,2:46},length:{0:46,1:17,2:8},radius:{0:1.35,1:.42,2:.55},taper:{0:.75,1:.6,2:.7},sections:{0:7,1:3,2:1},segments:{0:7,1:3,2:3},gnarliness:{0:.02,1:.1,2:.1},force:y(0,.012)},leaves:{count:5,size:6.3,start:.05,angle:48}}],
 walnut:['Ash Small',7,'ash','willow',{branch:{levels:3,children:{0:6,1:4,2:3},start:{1:.32,2:.12,3:.1},angle:{1:56,2:44,3:36},length:{0:24,1:15,2:9,3:5},radius:{0:1.25,1:.72,2:.6,3:.6},sections:{0:5,1:3,2:2,3:1},segments:{0:6,1:4,2:3,3:3},gnarliness:{0:.03,1:.12,2:.1,3:.05},force:y(0,.012)},leaves:{count:5,size:5.4,start:.1,angle:44}}],
 poplar:['Aspen Medium',5,'aspen','willow',{branch:{levels:2,children:{0:42,1:3},start:{1:.05,2:.2},angle:{1:24,2:22},length:{0:62,1:13,2:6},radius:{0:1.1,1:.26,2:.6},taper:{0:.82,1:.6,2:.7},sections:{0:8,1:2,2:1},segments:{0:6,1:3,2:3},gnarliness:{0:.01,1:.04,2:.04},force:y(0,.03)},leaves:{count:4,size:5,start:.05,angle:30}}],
 willow:['Ash Medium',21,'ash','willow',{branch:{levels:3,children:{0:7,1:5,2:3},start:{1:.45,2:.3,3:.25},angle:{1:50,2:46,3:70},length:{0:20,1:14,2:9,3:17},radius:{0:1.9,1:.75,2:.6,3:.42},taper:{0:.6,1:.6,2:.6,3:.5},sections:{0:5,1:4,2:3,3:4},segments:{0:7,1:4,2:3,3:3},gnarliness:{0:.05,1:.08,2:.06,3:.01},force:y(0,-.022)},leaves:{count:7,size:4.4,start:.05,angle:16,billboard:'single'}}],
 birch:['Aspen Medium',44,'aspen','birch',{branch:{levels:2,children:{0:22,1:5},start:{1:.3,2:.15},angle:{1:48,2:42},length:{0:52,1:13,2:7},radius:{0:.75,1:.3,2:.5},taper:{0:.82,1:.6,2:.7},sections:{0:8,1:3,2:2},segments:{0:6,1:3,2:3},gnarliness:{0:.035,1:.1,2:.06},force:y(0,-.008)},leaves:{count:5,size:3.9,start:.1,angle:38}}],
 fruit:['Ash Small',3,'aspen','oak',{branch:{levels:2,children:{0:11,1:6},start:{1:.24,2:.12},angle:{1:58,2:46},length:{0:19,1:13,2:7},radius:{0:.95,1:.5,2:.55},sections:{0:5,1:4,2:2},segments:{0:6,1:4,2:3},gnarliness:{0:.06,1:.14,2:.1},force:y(0,.008)},leaves:{count:7,size:4.3,start:.05,angle:46}}],
 spruce:['Pine Medium',9,'pine','pine',{branch:{levels:1,children:{0:95},start:{1:.05},angle:{1:100},length:{0:52,1:17},radius:{0:.9,1:.3},taper:{0:.9,1:.7},sections:{0:9,1:4},segments:{0:6,1:3},gnarliness:{0:0,1:.04},force:y(0,.003)},leaves:{count:7,size:7,start:.08,angle:32}}]
}
const merge=(a,b)=>{for(const k in b)if(b[k]&&typeof b[k]==='object'&&a[k]&&typeof a[k]==='object')merge(a[k],b[k]);else a[k]=b[k]}
const parts=[],index={}
let at=0
for(const [name,[preset,seed,leaf,bark,change]] of Object.entries(kinds)){
 const t=new Tree();t.loadPreset(preset)
 merge(t.options,change);t.options.seed=seed;t.options.leaves.billboard=change.leaves.billboard||'double';t.generate()
 const B=t.branchesMesh.geometry,L=t.leavesMesh.geometry,bp=B.attributes.position.array,lp=L.attributes.position.array
 // Leaf pictures keep their shape: they are laid around the point they grow from.
 const free=Float32Array.from(lp)
 for(let q=0;q<lp.length;q+=12)for(let k=0;k<3;k++){
  const root=(lp[q+3+k]+lp[q+6+k])/2
  for(let j=0;j<4;j++){free[q+3*j+k]-=root;lp[q+3*j+k]=root}
 }
 // One twig that grows straight on from the trunk would stand over a round crown like a horn.
 if(!['poplar','spruce'].includes(name)){
  const hs=[];for(let i=1;i<lp.length;i+=3)hs.push(lp[i]);hs.sort((a,b)=>a-b)
  const roof=hs[Math.floor(hs.length*.86)],press=a=>{for(let i=1;i<a.length;i+=3)if(a[i]>roof)a[i]=roof+(a[i]-roof)*.38}
  press(lp);press(bp)
 }
 let top=0;for(let i=1;i<lp.length;i+=3)top=Math.max(top,lp[i]);for(let i=1;i<bp.length;i+=3)top=Math.max(top,bp[i])
 // The crown stands over the trunk. Its usual radius, without the longest twigs, becomes half a metre.
 const far=[];let mx=0,mz=0,n=0,low=1e9
 for(let i=0;i<lp.length;i+=3){mx+=lp[i];mz+=lp[i+2];n++;low=Math.min(low,lp[i+1])}
 low=Math.max(0,low)
 mx/=n;mz/=n
 for(let i=0;i<lp.length;i+=3)far.push(Math.hypot(lp[i]-mx,lp[i+2]-mz))
 far.sort((a,b)=>a-b);const radius=far[Math.floor(far.length*.95)]
 const lean=h=>Math.min(1,h/(top*.4))
 const usual=TreeForms.kinds[name],metre=Math.sqrt(usual.width/(2*radius)*usual.height/top)
 const verts=[],place=(x,h,z)=>[(x-mx*lean(h))/(2*radius),h/top,(z-mz*lean(h))/(2*radius)]
 const dark=(x,h,z)=>Math.min(1,.3+.42*Math.min(1,Math.hypot(x,z)/.5)+.33*Math.max(0,(h-low/top)/(1-low/top)))
 // Bark: the picture goes once around the branch and is mirrored from ring to ring.
 const bu=B.attributes.uv.array,bn=B.attributes.normal.array,cell=(col,row,u,v)=>[(col+.02+.96*u)/4,.5+(row+.02+.96*v)/4]
 for(let i=0;i<bp.length/3;i++){
  const p=place(bp[3*i],bp[3*i+1],bp[3*i+2]),odd=Math.round(bu[2*i+1])%2
  const light=.62+.3*Math.max(0,bn[3*i]*.4+bn[3*i+1]*.7+bn[3*i+2]*.3)+.16*(1-dark(...p))
  verts.push([...p,...cell(BARK[bark],0,Math.min(1,Math.max(0,bu[2*i])),odd),light])
 }
 for(let i=0;i<lp.length/3;i++){
  const p=place(lp[3*i],lp[3*i+1],lp[3*i+2]),u=L.attributes.uv.array,q=i-i%4
  let lift=0
  if(!['poplar','spruce','willow'].includes(name))for(let j=q;j<q+4;j++)lift=Math.max(lift,.17-p[1]-free[3*j+1]*metre/usual.height)
  p[0]+=free[3*i]*metre/usual.width;p[1]+=free[3*i+1]*metre/usual.height+lift;p[2]+=free[3*i+2]*metre/usual.width
  verts.push([...p,...cell(LEAF[leaf],1,u[2*i],u[2*i+1]),dark(...p)])
 }
 const tri=[...B.index.array],wood=tri.length
 for(const k of L.index.array)tri.push(k+bp.length/3)
 const data=Buffer.alloc(verts.length*12+tri.length*2)
 verts.forEach((v,i)=>{for(let k=0;k<3;k++)data.writeInt16LE(Math.round(Math.max(-2.7,Math.min(2.7,v[k]))*12000),12*i+2*k);data.writeUInt16LE(Math.round(v[3]*65535),12*i+6);data.writeUInt16LE(Math.round(v[4]*65535),12*i+8);data.writeUInt16LE(Math.round(Math.min(1,v[5])*65535),12*i+10)})
 tri.forEach((k,i)=>data.writeUInt16LE(k,verts.length*12+2*i))
 if(verts.length>65535)throw Error(name)
 index[name]={at,verts:verts.length,wood,tri:tri.length,ratio:+(2*radius/top).toFixed(2)}
 at+=data.length;parts.push(data)
 console.log(name,'triangles',wood/3,'+',(tri.length-wood)/3,'width/height',index[name].ratio)
}
const head=Buffer.from(JSON.stringify(index)),pad=Buffer.alloc((4-(head.length+4)%4)%4,32),size=Buffer.alloc(4)
size.writeUInt32LE(head.length+pad.length)
fs.writeFileSync(out,Buffer.concat([size,head,pad,...parts]))
console.log('bytes',fs.statSync(out).size)
