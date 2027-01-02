import {deciduous,walking,local} from './promenade.js?v=sv22'
import {footpath,along as onStreet} from './street-detail.js?v=sv22'
import {drawSite} from './landmarks.js?v=sv22'
import {area} from './data.js?v=sv22'
const {min,max,round,hypot,ceil,abs}=Math
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
export function inside(p,x,z){
 let yes=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j]
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
 }
 return yes
}
function fill(poly,emit){
 const p=poly.slice()
 if(area(p)>0)p.reverse()
 let i=0,miss=0
 while(p.length>2&&miss<p.length){
  const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=cross(a,b,c)
  if(abs(d)<.001||d<0&&!p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)<=0&&cross(b,c,q)<=0&&cross(c,a,q)<=0)){
   if(abs(d)>=.001)emit(a,b,c)
   p.splice(i,1);miss=0
  }else{miss++;i++}
  i%=p.length
 }
}
import {widths,roadIndex} from './clearance.js'
import {bare} from './cover.js?v=sv22'
import {between} from './between.js?v=sv22'
import {street,yard} from './street-detail.js?v=sv22'
import {archive} from './period.js'
import {grow,covers,wooded} from './woods.js'
import {drawSection,near,driven} from './sections.js?v=sv22'
const colors={lake:0x527989,parking:0x88847e,p:0xa49c90,pitch:0x518052,playground:0xb49668}
const palette=[0xc6b69e,0xdbd2bc,0xc9c6bc,0xb68a72,0xd7bf9e,0xaaa8a1]
export function mesh(...a){
 const steps=meshSteps(...a)
 let r
 while(!(r=steps.next()).done);
 return r.value
}
// The same in small steps, so that a moving picture does not wait for a whole quarter.
export function* meshSteps(rows,ground,detail,roadAt=roadIndex(rows),walk,spans=[],thing=null){
 const out=[]
 let from=0
 function tri(a,b,c,col,tag=1,s=1){
  const r=(col>>16)*s/255,g=(col>>8&255)*s/255,t=(col&255)*s/255
  for(const v of [a,b,c])out.push(v[0],v[1],v[2],r,g,t,tag)
 }
 function quad(a,b,c,d,...paint){tri(a,b,c,...paint);tri(a,c,d,...paint)}
 const flat=archive?quad:bare(quad)
 const floor=([x,z],h)=>[x,ground(x,z)+h,z]
 // spans: which numbers belong to which row.
 const close=i=>{if(i&&out.length>from)spans.push([from,out.length,rows[i-1]]);from=out.length}
 for(const [i,[kind,cls,height,base,p,id]] of rows.entries()){
  close(i)
  yield
  if(kind==='avenue'){deciduous(p[0],height,base,ground,tri,detail,null,thing);continue}
  if(kind==='yard'){yard(p[0],ground,quad,tri,detail,roadAt);continue}
  if(kind==='r'&&!archive&&walk&&walking(cls)&&p.some(([x,z])=>local(x,z,42))){
   footpath(p,(widths[cls]||4)/2,ground,flat,tri,detail,walk)
   continue
  }
  if(kind==='r'&&!archive&&!walking(cls)&&cls!=='rail')street(p,(widths[cls]||4)/2,ground,flat,tri,detail,roadAt,walk)
  if(typeof id==='string'&&id.startsWith('section:')){drawSection(id,p,ground,quad,tri,fill,detail,undefined,thing);continue}
  if(typeof id==='string'&&id.startsWith('between:')){between(id,p,ground,quad,tri,fill,detail);continue}
  if(kind!=='grove'&&typeof id==='string'&&id){if(!detail)drawSite(id,p,ground,quad,tri,fill,roadAt);continue}
  if(kind==='b'){
   const S=abs(area(p)),ys=p.map(([x,z])=>ground(x,z))
   const y=max(...ys)+base,low=base?y:min(...ys)-1.4
   const seed=abs(round(p[0][0]*11+p[0][1]*17))
   const col=palette[seed%palette.length]
   // OpenMapTiles uses a nominal height for buildings without surveyed levels.
   const h=max(2.5,min(85,(height||5)-base)),top=y+h,n=max(1,round(h/3.05)),step=h/n
   const roof=([x,z])=>[x,top,z]
   if(!detail)fill(p,(a,b,c)=>tri(roof(a),roof(b),roof(c),S<170?0x76554a:0x777775,2))
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=hypot(u-x,v-z)
    if(l<.05)continue
    const dx=(u-x)/l,dz=(v-z)/l
    // Clockwise exterior rings have the street-facing normal on their left.
    const at=(a,b,d)=>[x+dx*a-dz*d,b,z+dz*a+dx*d]
    const face=(a,b,c,d,f,color)=>quad(at(a,c,f),at(b,c,f),at(b,d,f),at(a,d,f),color,1,.83+.16*abs(dx))
    if(!detail){
     face(0,l,low,top,0,col)
     face(0,l,low,y+.44,.035,0x716963)
     face(0,l,top-.24,top,.06,0x625e59)
     continue
    }
    if(l<3||S<34)continue
    const count=min(45,max(1,round(l/3.25)))
    for(let j=0;j<count;j++){
     const m=l*(j+.5)/count,w=min(.86,l/count*.32)
     for(let k=0;k<n;k++){
      const door=k===0&&j%6===Math.floor(min(count,6)/2)&&l>6
      const a=y+k*step+(door?0:.27*step),b=y+(k+.79)*step
      face(m-w,m+w,a,b,.065,0xe6ddd0)
      face(m-w+.09,m+w-.09,a+.09,b-.09,.085,door?0x493c32:((seed+j+k)%4?0x394957:0x637681))
      face(m-.032,m+.032,a,b,.1,0xe5dfd4)
      if(k&&j%4===1&&l>12){
       face(m-w-.26,m+w+.26,a-.24,a+.32,.85,k%3?0x99958a:0x8a7667)
       for(const d of [m-w-.26,m+w+.26])quad(at(d,a-.24,0),at(d,a-.24,.85),at(d,a+.32,.85),at(d,a+.32,0),0x817d74)
       quad(at(m-w-.26,a-.24,0),at(m+w+.26,a-.24,0),at(m+w+.26,a-.24,.85),at(m-w-.26,a-.24,.85),0x777572)
      }
     }
    }
   }
  }else if(!detail&&(kind==='r'||kind==='w')){
   const [[x,z],[u,v]]=p,l=hypot(u-x,v-z)
   if(l<.01)continue
   const w=kind==='w'?1.5:(widths[cls]||4)*.5,dx=(u-x)/l,dz=(v-z)/l
   const road=(t,d,h)=>floor([x+t*dx-d*dz,z+t*dz+d*dx],h)
   const band=(a,b,c,d,h,col,tag)=>(kind==='r'?flat:quad)(road(a,c,h),road(a,d,h),road(b,d,h),road(b,c,h),col,tag)
   const survey=!archive&&kind==='r'&&w>=1.5&&near((x+u)/2,(z+v)/2,l/2+20),step=survey?2:4
   for(let a=0;a<l;a+=step){
    const b=min(l,a+step)
    const top=kind==='w'?0x577988:w<1.5?0xb2a696:cls==='track'?0x907c61:0x696968
    // Follow a cross slope closely, so the ground never shows through the asphalt.
    const cuts=survey?4:1
    for(let i=0;i<cuts;i++)band(a-.12,b+.12,-w+2*w*i/cuts,-w+2*w*(i+1)/cuts,.13,top,.51)
    if(w>=3.5){
     if(!(walk&&onStreet(x+dx*a,z+dz*a,dx,dz))&&!(survey&&driven(x+dx*a,z+dz*a,dx,dz))){
     band(a,b,-w-1.4,-w,.18,0xa59f94,.51);band(a,b,w,w+1.4,.18,0xa59f94,.51)
     }
     if(!survey||!driven(x+dx*a,z+dz*a,dx,dz))band(a,min(a+1.9,b),-.069,.069,.16,0xe8e4d2,1)
    }
   }
  }else if(!detail&&colors[kind]&&p.length<240){
   function surface(a,b,c){
    if(max(hypot(a[0]-b[0],a[1]-b[1]),hypot(a[0]-c[0],a[1]-c[1]),hypot(b[0]-c[0],b[1]-c[1]))>16){
     const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
     surface(c,a,mid);surface(b,c,mid);return
    }
    tri(floor(a,.085),floor(b,.085),floor(c,.085),colors[kind])
   }
   fill(p,surface)
  }else if(!detail&&(kind==='grove'||wooded(kind))){
   // A tree of woods.bin has a number and asks the world. Others are set here, where that file does not reach.
   if(kind==='grove'&&thing?.('tree',p[0],null,id))continue
   for(const spot of kind==='grove'?[[...p[0],height]]:grow(p,inside)){
    if(!spot){yield;continue}
    const [x,z,h]=spot
    if(kind!=='grove'&&(height===1&&covers(x,z)||roadAt(x,z,3.6)||(!archive&&(local(x,z,21)||near(x,z,45)))))continue
    const y=ground(x,z)
    // Parks beside the filmed streets are leafless, as in the footage.
    if(!archive&&['park','garden'].includes(kind)&&near(x,z,170)){deciduous([x,z],h+2,2.6,ground,tri,false);continue}
    // The thuja and spruce belts there are dark and dull in winter.
    const winter=!archive&&near(x,z,220)
    for(let i=0;i<5;i++){
     const pt=k=>[x+3.5*Math.sin(k*1.257),y+h*.48,z+3.5*Math.cos(k*1.257)]
     tri(pt(i),pt(i+1),[x,y+h,z],winter?0x37402c:0x486239,1,.8+i*.06)
     tri(pt(i),pt(i+1),[x,y+1.6,z],winter?0x272e22:0x344932)
    }
    quad([x-.21,y,z],[x+.21,y,z],[x+.21,y+3,z],[x-.21,y+3,z],0x514431)
   }
  }
 }
 close(rows.length)
 return new Float32Array(out)
}
