// A balcony is stored as a separate mesh. Its origin is the centre of the threshold.
const Balconies=(()=>{
 function build(frame,options={}){
  const {origin,x,y,n}=frame
  const s={kind:'balcony',width:2.6,depth:1.15,thickness:.16,height:1.05,rail:'metal',color:'#364a48',
   floorColor:'#bfb7a9',finish:'15',posts:false,postHeight:Math.max(.3,Math.min(50,origin[2])),...options}
  const p=G.surface('Балкон'),add=G.builder(p),w=s.width/2,d=s.depth,h=s.height
  p.mount={origin,x,y,n,settings:s}
  function box(a,b,c,e,lo,hi,color,coat){
   const point=(u,v,z)=>origin.map((o,i)=>o+u*x[i]+v*n[i]+z*y[i])
   const ring=z=>[point(a,c,z),point(b,c,z),point(b,e,z),point(a,e,z)]
   const vs=ring(lo).concat(ring(hi))
   for(const [i,j,k,l] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){
    for(const ids of [[i,j,k],[i,k,l]]){
     if(coat!=null)p.coats[p.colors.length]=Number(coat)
     add(ids.map(t=>vs[t]),color)
    }
   }
  }
  box(-w,w,-.035,d,-s.thickness,0,s.floorColor,s.finish)
  if(s.posts)for(const a of [-w+.1,w-.1])box(a-.065,a+.065,d-.17,d-.04,-s.thickness-s.postHeight,-s.thickness,s.color)
  if(s.rail!=='none')for(const side of [-1,0,1]){
   const length=side?d:s.width,steps=Math.ceil(length/(s.rail==='metal'?.14:1.05))
   const bar=(a,b,r,lo,hi,color=s.color,coat)=>side?
    box(side*(w-.035)-r,side*(w-.035)+r,a,b,lo,hi,color,coat):
    box(a-w,b-w,d-.035-r,d-.035+r,lo,hi,color,coat)
   bar(0,length,.035,h-.06,h)
   if(s.rail==='solid'){bar(0,length,.055,0,h-.06,s.color,15);continue}
   for(let j=0;j<=steps;j++){
    const u=j*length/steps,r=s.rail==='metal'?.015:.03
    bar(u-r,u+r,r,0,h-.055)
   }
   if(s.rail==='glass')bar(0,length,.012,.06,h-.065,'#8ab2bf',21)
   if(s.rail==='wood')for(const fraction of [.2,.5,.8])bar(0,length,.025,h*fraction-.05,h*fraction+.05,s.color,17)
   if(s.rail==='metal')bar(0,length,.02,.07,.1)
  }
  return p
 }
 function underDoor(m,door){
  const f=door.opening?Mounts.mappedFrame(m,door):door.mount
  const half=door.opening?(door.opening.high-door.opening.low)/2:f.settings.height/2
  const origin=f.origin.map((v,i)=>v-half*f.y[i])
  return build({...f,origin},{width:Math.max(2.6,(door.opening?2*door.opening.half:f.settings.width)+.6)})
 }
 function controls(p,field,choose,action){
  const s=p.mount.settings
  const config=new Proxy(s,{set(_,key,value){
   model.parts[partId]=build(p.mount,{...s,[key]:value});faceId=0;return true
  }})
  field('Ширина, м',config,'width',.5,20)
  field('Глибина, м',config,'depth',.3,6)
  field('Товщина плити, м',config,'thickness',.05,.8,.01)
  choose('Плита',config,'finish',{15:'Бетон',4:'Камінь',19:'Плитка',3:'Дошки',0:'Гладка'},'15')
  field('Колір плити',config,'floorColor')
  choose('Огорожа',config,'rail',{metal:'Метал',wood:'Дерево',glass:'Скло',solid:'Бетон',none:'Без огорожі'},'metal')
  if(s.rail!=='none')field('Перила, м',config,'height',.45,2.5)
  field('Колір огорожі й опор',config,'color')
  action(s.posts?'Прибрати опори':'＋ Опорні стовпи',()=>{config.posts=!s.posts})
  if(s.posts)field('Довжина опор, м',config,'postHeight',.1,60)
 }
 return {build,underDoor,controls}
})()
