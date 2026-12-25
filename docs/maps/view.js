'use strict'
const el=id=>document.getElementById(id),field=el('field'),g=field.getContext('2d'),upper=el('top'),base=el('base'),fade=el('fade'),fit=el('fit')
const mig={'1779-raw':'Без поправок',1779:'10 точок',ravine:'Яр і мости',valley:'Долина',slopes:'Схили',roadfit:'Дорога 1861'}
const years={'0':'Схема',osm:'OpenStreetMap',sat:'Супутник',czaki:'Жевуські · XVIII ст.',1861:'1861–64',1894:'1894',1914:'1914',1939:'1939'}
for(const select of [base,upper]){
 for(const id of ['osm','sat','0','czaki','roadfit','1861','1894','1914','1939'])select.add(new Option(years[id]||'Міґ · 1779–83',id))
 const group=document.createElement('optgroup')
 group.label='Міґ · інші прив’язки'
 for(const [id,name] of Object.entries(mig))if(id!=='roadfit')group.append(new Option('Міґ · '+name,id))
 select.append(group)
}
base.value='osm';upper.value='roadfit'
try{
 const saved=localStorage.getItem('hranky.maps.base')
 if(['osm','sat','0'].includes(saved))base.value=saved
}catch{}
let cx=65,cz=-155,span=1550,W,H,K
const cache=new Map()
const plan=document.createElement('canvas')
let planKey=''
function load(y){
 if(y==='0')return
 const key=y+(y==='czaki'||mig[y]||fit.checked?'':'-raw')
 if(!cache.has(key)){
 const im=new Image();cache.set(key,im);im.onload=draw;im.onerror=draw;im.src='layers/'+key+'.webp'
 if(cache.size>4)cache.delete(cache.keys().next().value)
 }
 return cache.get(key)
}
function draw(){
 for(const select of [upper,base])select.dataset.previous=select.value
 cx=Math.max(-1800,Math.min(1800,cx));cz=Math.max(-1860,Math.min(1740,cz))
 W=field.clientWidth;H=field.clientHeight;const d=Math.min(devicePixelRatio||1,2)
 K=Math.min(W,H)/span
 if(field.width!==Math.round(W*d)||field.height!==Math.round(H*d)){field.width=Math.round(W*d);field.height=Math.round(H*d)}
 g.setTransform(d,0,0,d,0,0);g.fillStyle='#e6e8da';g.fillRect(0,0,W,H)
 const X=x=>W/2+(x-cx)*K,Y=z=>H/2+(cz-z)*K
 function path(q,g){g.beginPath();q.forEach(([x,z],i)=>i?g.lineTo(X(x),Y(z)):g.moveTo(X(x),Y(z)))}
 function roads(halo,g){
 for(const [r,q] of modern.roads){path(q,g);g.strokeStyle=halo?'#174438b3':'#fffcf0';g.lineWidth=halo?1.8:Math.max(1.8,r*K);g.stroke()}
 for(const q of streams){path(q,g);g.strokeStyle='#167e9b';g.lineWidth=Math.max(1.5,2*K);g.stroke()}
 }
 let msg=''
 const f=1-fade.value/100
 function layer(y,alpha){
 if(!alpha)return
 g.save();g.globalAlpha=alpha
 if(!["0","osm","sat"].includes(y)){const im=load(y);if(im.naturalWidth)g.drawImage(im,X(-1800),Y(1740),3600*K,3600*K)
 else msg=im.complete?'Скан не завантажився · '+y:'Завантаження · '+y}
 else{
  const key=[cx,cz,span,W,H,d].join(',')
  if(planKey!==key){
   plan.width=field.width;plan.height=field.height
   const ctx=plan.getContext('2d')
   ctx.setTransform(d,0,0,d,0,0)
   ctx.fillStyle='#e6e8da';ctx.fillRect(0,0,W,H)
   roads(false,ctx)
   ctx.fillStyle='#77867c'
   for(const q of modern.houses){path(q,ctx);ctx.fill()}
   planKey=key
  }
  g.resetTransform()
  if(y==='0')g.drawImage(plan,0,0)
  else msg=basemaps.paint(y,g,plan,X,Y,d)||msg
 }
 g.restore()
 }
 layer(base.value,1);layer(upper.value,f)
 el('satCredit').hidden=!(base.value==='sat'||(upper.value==='sat'&&f>0))
 if(el('lines').checked)roads(true,g)
 el('pct').textContent=fade.value+'%';el('message').hidden=!msg;el('message').textContent=msg

 fit.parentElement.hidden=![upper.value,base.value].some(v=>Number(v)>=1861)
 g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='middle'
 let m=[500,200,100,50,20,10,5].find(v=>v*K<94)||5
 g.fillStyle='#fffef2e8';g.fillRect(7,H-39,108,32);g.fillRect(7,7,48,24);g.fillStyle='#173f37';g.fillText('Пн ↑',31,19);g.fillText(m+' м',60,H-26);g.fillRect(14,H-16,m*K,3)
}
function gotoView(x,z,w){cx=x;cz=z;span=w;draw()}
function zoom(f,x=W/2,y=H/2){
 const val=Math.min(3500,Math.max(105,span*f)),r=val/span
 cx+=(x-W/2)*(1-r)/K;cz-=(y-H/2)*(1-r)/K;span=val;draw()
}

el('reset').onclick=()=>gotoView(65,-155,1550)
el('plus').onclick=()=>zoom(.65)
el('minus').onclick=()=>zoom(1.5)
el('info').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
el('swap').onclick=()=>{
 const old=upper.value
 upper.value=base.value;base.value=old
 draw()
}
for(const select of [upper,base]){

 select.onchange=()=>{
  const other=select===base?upper:base
  if(select===base)try{
   if(['osm','sat','0'].includes(base.value))localStorage.setItem('hranky.maps.base',base.value)
   else localStorage.removeItem('hranky.maps.base')
  }catch{}
  if(other.value===select.value)other.value=select.dataset.previous
  if((select===upper&&fade.value==='100')||(select===base&&fade.value==='0'))fade.value=50
  draw()
 }
}
for(const node of [fit,el('lines')])node.onchange=draw
fade.oninput=draw
field.onkeydown=e=>{
 const actions={ArrowUp:()=>cz+=span*.1,ArrowDown:()=>cz-=span*.1,ArrowLeft:()=>cx-=span*.1,ArrowRight:()=>cx+=span*.1,'+':()=>zoom(.65),'-':()=>zoom(1.5)}
 if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]();draw()}
}
field.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.max(-.7,Math.min(.7,e.deltaY*.0015))),e.offsetX,e.offsetY)}
const fingers=new Map()
let tap=null
field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY]);tap=fingers.size===1?[e.offsetX,e.offsetY]:null}
field.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 const [x,y]=fingers.get(e.pointerId),u=e.offsetX,v=e.offsetY
 if(tap&&Math.hypot(u-tap[0],v-tap[1])<5)return
 tap=null
 if(fingers.size===1){cx-=(u-x)/K;cz+=(v-y)/K;draw()}
 else{let [i,j]=[...fingers].find(([k])=>k!==e.pointerId)[1];zoom(Math.hypot(x-i,y-j)/Math.max(1,Math.hypot(u-i,v-j)),i,j)}
 fingers.set(e.pointerId,[u,v])
}
field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{tap=null;fingers.delete(e.pointerId)}
window.addEventListener('resize',draw)
draw()
