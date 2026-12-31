// The farm of the village: yard dogs on a chain, cows on the pasture, hens and geese.
// The animals are ready models by other people, see farm/CREDITS.txt. tools/farm/bake.mjs makes the .bin files from them.
// Here are their places, what they do, the kennel, the chain and the drawing.
// x east, z north, y up, metres. A heading a looks along (sin a, cos a), as everywhere on the map.
globalThis.Farm=(()=>{
 const {sin,cos,abs,min,max,hypot,PI,atan2,floor,sqrt,random}=Math,TAU=2*PI
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const gap=(a,b)=>atan2(sin(b-a),cos(b-a))
 const towards=(a,b,k)=>{const d=gap(a,b);return a+max(-k,min(k,d))}
 const CHAIN=3.1,YARD=17
 const kennel={w:.52,d:.66,h:.78,roof:.42}

 // One animal in its file: places of all points for every frame, normals, picture.
 function decode(buffer){
  const len=new DataView(buffer).getUint32(0,true)
  if(!len||len>4000)throw Error('Invalid animal')
  const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,len))),{n,k,frames,picture}=head
  const at=4+len,uv=at+frames*n*8,faces=uv+n*4,pic=faces+k*2
  if(k%3||pic+picture!==buffer.byteLength)throw Error('Invalid animal')
  return {...head,points:new Uint8Array(buffer,at,frames*n*8+n*4),uvAt:frames*n*8,faces:new Uint16Array(buffer.slice(faces,pic)),image:new Uint8Array(buffer,pic,picture)}
 }
 const crosses=(a,b,c,d)=>{
  const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
  return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0
 }
 const off=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1));return hypot(p[0]-a[0]-x*t,p[1]-a[1]-z*t)}

 // What the dog knows of its yard: the fences and the roads around.
 function yardOf(at,data){
  const cut=(lines,r)=>lines.flatMap(l=>l.slice(1).map((q,i)=>[l[i],q])).filter(([a,b])=>off(at,a,b)<r)
  return {fences:cut(data.fences,YARD+3),roads:data.roads.flatMap(([w,l])=>cut([l],YARD+8).map(s=>[abs(w)/2,...s]))}
 }
 // In the yard: near, not on the road and no fence between.
 function inYard(home,you){
  if(!you||hypot(you[0]-home.x,you[1]-home.z)>YARD)return false
  const y=home.yard
  return !y.roads.some(([w,a,b])=>off(you,a,b)<w+.6)&&!y.fences.some(([a,b])=>crosses(you,[home.x,home.z],a,b))
 }

 function create(cast,data,rand=random){
  const all=[],homes=[]
  for(const [x,z,a] of cast.dogs){
   const home={x,z,a,hook:[x+sin(a)*(kennel.d+.1),z+cos(a)*(kennel.d+.1)],yard:yardOf([x,z],data)}
   homes.push(home)
   all.push({kind:'dog',home,x:home.hook[0]+sin(a+.5)*1.1,z:home.hook[1]+cos(a+.5)*1.1,a:a+.4,clip:'idle',t:rand()*9,hop:0,wait:0,size:1})
  }
  for(const g of cast.herds)for(let i=0;i<g.n;i++){
   const u=TAU*(i/g.n+rand()*.1),r=g.r*(.35+.6*rand())
   all.push({kind:g.kind[i%g.kind.length],herd:g,x:g.x+sin(u)*r,z:g.z+cos(u)*r,a:rand()*TAU,clip:'idle',t:rand()*9,wait:2+rand()*9,hop:0,size:.94+rand()*.12})
  }
  return {all,homes}
 }
 const swap=(p,clip)=>{if(p.clip!==clip){p.was=[p.clip,p.t];p.clip=clip;p.t=0;p.mix=0}}

 // They live on by dt seconds. env: you [x,z] on foot. Answers who barks now.
 function step(world,dt,env,models,rand=random){
  const barks=[]
  for(const p of world.all){
   const clips=models[p.kind]?.clips||{idle:1},has=c=>!!clips[c]
   p.t+=dt*(p.pace||1);if(p.mix!==undefined&&(p.mix+=dt*4)>=1)p.mix=p.was=undefined
   let go=null,speed=0
   if(p.kind==='dog'){
    const h=p.home,near=inYard(h,env.you)
    if(near&&!p.angry){p.wait=.15+rand()*.3}
    if(!near&&p.angry)p.calm=1.4
    p.angry=near
    if(near){
     // To the end of the chain, but not into the legs of the guest.
     const dx=env.you[0]-h.hook[0],dz=env.you[1]-h.hook[1],d=hypot(dx,dz)||1,r=min(CHAIN-.75,max(.7,d-1.5))
     go=[h.hook[0]+dx/d*r,h.hook[1]+dz/d*r];speed=2.6;p.look=atan2(env.you[0]-p.x,env.you[1]-p.z)
     p.wait-=dt
     if(p.wait<=0){barks.push(p);p.hop=1;p.wait=p.burst>0?.34+rand()*.16:1.1+rand()*1.3;p.burst=p.burst>0?p.burst-1:1+floor(rand()*3)}
    }else if((p.calm=(p.calm||0)-dt)<=0){
     p.look=undefined;p.wait-=dt
     if(p.wait<=0||!p.goal){const u=h.a+(rand()-.5)*2.2,r=.8+rand()*1.3;p.goal=[h.hook[0]+sin(u)*r,h.hook[1]+cos(u)*r];p.wait=7+rand()*16}
     go=p.goal;speed=.75
    }
    p.hop=max(0,p.hop-dt*4.2)
    if(!keepOut(h,p,go))go=around(h,p,go)
   }else{
    const g=p.herd
    if(p.wait>0){
     p.wait-=dt
     if(p.wait<=0){
      const u=rand()*TAU,r=g.r*sqrt(rand());p.goal=[g.x+sin(u)*r,g.z+cos(u)*r]
      const d=hypot(p.goal[0]-p.x,p.goal[1]-p.z),m=g.kind[0].startsWith('cow')?7:3
      if(d>m)p.goal=[p.x+(p.goal[0]-p.x)*m/d,p.z+(p.goal[1]-p.z)*m/d]
      if(!has('walk')||world.all.some(q=>q!==p&&q.herd===g&&hypot(q.x-p.goal[0],q.z-p.goal[1])<g.room)){p.goal=null;p.wait=2+rand()*4}
     }
    }
    if(p.goal){go=p.goal;speed=g.pace}
   }
   const d=go?hypot(go[0]-p.x,go[1]-p.z):0
   if(d>.12){
    const a=atan2(go[0]-p.x,go[1]-p.z),turn=abs(gap(p.a,a))
    p.a=towards(p.a,a,dt*(p.kind==='dog'?7:p.herd?.pace>.5?1.2:3))
    const v=speed*max(0,1-turn/1.3)
    const n=min(d,v*dt);p.x+=sin(p.a)*n;p.z+=cos(p.a)*n
    p.v=v
   }else{
    p.v=0
    if(p.look!==undefined)p.a=towards(p.a,p.look,dt*7)
    else if(p.goal&&p.herd){p.goal=null;p.wait=5+rand()*14;p.eats=has('eat')&&rand()<.7}
   }
   const moving=p.v>.05&&d>.12
   swap(p,moving&&has('walk')?'walk':p.angry&&has('bark')?'bark':p.eats?'eat':'idle')
   const stride=clips[p.clip]?.speed;p.pace=moving&&stride?clamp(p.v/stride,.5,2.2):1
  }
  return barks
 }
 const local=(h,x,z)=>[(x-h.x)*cos(h.a)-(z-h.z)*sin(h.a),(x-h.x)*sin(h.a)+(z-h.z)*cos(h.a)]
 // The dog does not walk through its kennel: whoever stands behind is reached by the side.
 const keepOut=(h,p,go)=>!go||local(h,...go)[1]>kennel.d+.35||abs(local(h,...go)[0])>kennel.w+.4&&local(h,p.x,p.z)[1]<kennel.d+.4
 function around(h,p,go){const [u,v]=local(h,...go),x=(u<0?-1:1)*min(CHAIN-1,max(1,abs(u))),z=max(v,kennel.d+.4);return [h.x+x*cos(h.a)+z*sin(h.a),h.z-x*sin(h.a)+z*cos(h.a)]}

 // Boards, a roof of two slopes, a round-topped way in. 9 numbers for a point: place, normal, colour.
 function kennelMesh(out,home,ground){
  const {w,d,h,roof}=kennel,[c,s]=[cos(home.a),sin(home.a)]
  const y=min(...[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>ground(home.x+a*c+b*s,home.z-a*s+b*c)))-.02
  const P=(a,b,e)=>[home.x+a*c+e*s,y+b,home.z-a*s+e*c],N=(a,b,e)=>[a*c+e*s,b,-a*s+e*c]
  const face=(q,n,k)=>{const m=N(...n);for(const i of [0,1,2,0,2,3])out.push(...P(...q[i]),...m,...k)}
  const box=(x0,x1,y0,y1,z0,z1,k)=>{
   face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],k);face([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],k)
   face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],k);face([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[1,0,0],k)
   face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],k)
  }
  const wood=i=>{const t=.9+.2*abs(sin(i*12.9+home.x));return [.47*t,.34*t,.21*t]},beam=[.36,.26,.17],dark=[.05,.04,.035]
  for(const x of [-w+.05,w-.13])box(x,x+.08,0,.1,-d,d,beam)
  const base=.1,top=base+h,rows=6,step=h/rows
  for(let i=0;i<rows;i++){
   const a=base+i*step,b=a+step-.012
   box(-w,-w+.03,a,b,-d,d,wood(i));box(w-.03,w,a,b,-d,d,wood(i+7));box(-w,w,a,b,-d,-d+.03,wood(i+13))
  }
  box(-w,w,base-.02,base+.02,-d,d,beam)
  // The front of standing boards; those in the middle are cut for the way in.
  const n=9
  for(let i=0;i<n;i++){
   const x0=-w+2*w*i/n,x1=x0+2*w/n-.01,m=(x0+x1)/2,hole=abs(m)<.27?.42+.17*sqrt(1-(m/.27)**2):0,up=t=>top+roof*(1-abs(t)/w)-.02,k=wood(i+21)
   const lo=base+hole
   for(const [z,e] of [[d,1],[d-.03,-1]])face([[x0,lo,z],[x1,lo,z],[x1,up(x1),z],[x0,up(x0),z]],[0,0,e],k)
   if(hole)face([[x0,lo,d-.03],[x1,lo,d-.03],[x1,lo,d],[x0,lo,d]],[0,-1,0],beam)
   face([[x0,top,-d],[x1,top,-d],[x1,up(x1),-d],[x0,up(x0),-d]],[0,0,-1],wood(i+33))
  }
  // Dark inside, straw on the floor.
  face([[-w+.04,base,-d+.04],[w-.04,base,-d+.04],[w-.04,top,-d+.04],[-w+.04,top,-d+.04]],[0,0,1],dark)
  face([[-w+.03,base+.05,-d],[w-.03,base+.05,-d],[w-.03,base+.05,d-.04],[-w+.03,base+.05,d-.04]],[0,1,0],[.42,.34,.17])
  const ew=w+.13,ed=d+.15,l=hypot(w,roof),nx=roof/l,ny=w/l,drop=.13*roof/w
  for(const e of [-1,1])for(let i=0;i<5;i++){
   const f=i/5,g=(i+1)/5+.02,X=t=>e*ew*(1-t),Y=t=>top-drop+(roof+drop)*t+.03+(1-(t-f)*5)*.014,k=[.33,.31,.29].map(v=>v*(.92+.16*abs(sin(i*7+home.z))))
   face([[X(f),Y(f),-ed],[X(f),Y(f),ed],[X(min(1,g)),Y(min(1,g)),ed],[X(min(1,g)),Y(min(1,g)),-ed]],[e*nx,ny,0],k)
   for(const z of [-ed,ed])face([[X(f),Y(f)-.035,z],[X(min(1,g)),Y(min(1,g))-.035,z],[X(min(1,g)),Y(min(1,g)),z],[X(f),Y(f),z]],[0,0,Math.sign(z)],beam)
   if(!i)face([[X(0),Y(0)-.035,-ed],[X(0),Y(0)-.035,ed],[X(0),Y(0),ed],[X(0),Y(0),-ed]],[e,0,0],beam)
  }
  box(-.05,.05,top+roof+.01,top+roof+.05,-ed,ed,beam)
  // The ring for the chain and a bowl of water.
  box(w-.12,w-.06,.2,.26,d,d+.06,[.2,.2,.21])
  const bx=w+.45,bz=d+.25,by=ground(...[P(bx,0,bz)].map(q=>[q[0],q[2]])[0])-y
  for(let i=0;i<14;i++){
   const a=TAU*i/14,b=TAU*(i+1)/14,r=.17,q=(u,t,e)=>[bx+cos(u)*t,by+e,bz+sin(u)*t]
   face([q(a,r,0),q(b,r,0),q(b,r+.02,.1),q(a,r+.02,.1)],[cos(a),0,sin(a)],[.5,.52,.55]);face([q(a,r+.02,.1),q(b,r+.02,.1),q(b,0,.07),q(a,0,.07)],[0,1,0],[.2,.27,.3])
  }
  return P(w-.09,.21,d+.06)
 }
 // The chain hangs from the ring to the collar and lies on the ground where it is long.
 function chainMesh(out,from,to,ground,length){
  const n=26,d=hypot(...from.map((v,i)=>to[i]-v)),slack=max(0,length-d),sag=sqrt(slack*max(d,.3)*.375)+.03,p=[]
  for(let i=0;i<=n;i++){
   const t=i/n,x=from[0]+(to[0]-from[0])*t,z=from[2]+(to[2]-from[2])*t,bend=sin(PI*t)*min(.35,slack*.16),l=hypot(to[0]-from[0],to[2]-from[2])||1
   const u=x-(to[2]-from[2])/l*bend,w=z+(to[0]-from[0])/l*bend
   p.push([u,max(ground(u,w)+.018,from[1]+(to[1]-from[1])*t-sag*4*t*(1-t)),w])
  }
  for(let i=0;i<n;i++){
   const [a,b]=[p[i],p[i+1]],f=b.map((v,j)=>v-a[j]),l=hypot(...f)||1,s=[f[2]/l,0,-f[0]/l],up=[0,1,0],[r,q]=i%2?[s,up]:[up,s],m=a.map((v,j)=>v+f[j]/2)
   // A link is a flat ring seen from its wide side: two bars and a gap.
   for(const e of [-1,1])for(const [k,g] of [[r,q],[q,r]]){
    const c=m.map((v,j)=>v+r[j]*e*.014),h=.0055,L=.56
    const v=(u,t)=>c.map((o,j)=>o+f[j]*L*u+k[j]*h*t)
    for(const [u,t] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])out.push(...v(u,t),...g,.34,.34,.36)
   }
  }
 }

 function mount(api){
  const {engine,BAB,g}=api,models={},failed={}
  let world=null,last=0,seen=[],stamp=0,fx=null,plain=null,still=null,loose=null,hooks=[],noise=null,noisy=false,ctx=null,bed=null
  const kinds=[...new Set([...(api.cast.dogs.length?['dog']:[]),...api.cast.herds.flatMap(h=>h.kind)])]
  const light=`(.6+.17*n.y+.42*max(0.,dot(n,sun)))*mix(vec3(.2,.26,.38),vec3(1.),day)`
  function effects(){
   fx=engine.createEffect({vertexSource:`
    attribute vec3 p0,p1;attribute vec2 n0,n1,uv;
    uniform vec3 at,side,up,front,lens,sun;uniform vec4 pose;uniform vec2 way;uniform float day;varying vec2 st;varying vec3 tint;
    vec3 open(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
    vec3 turn(vec3 v){v=vec3(v.x,v.y*pose.w-v.z*pose.z,v.y*pose.z+v.z*pose.w);return vec3(v.x*way.y+v.z*way.x,v.y,v.z*way.y-v.x*way.x);}
    void main(){
     vec3 r=at+turn(mix(p0,p1,pose.x)*pose.y),n=normalize(turn(mix(open(n0),open(n1),pose.x)));
     float z=dot(r,front);st=uv;tint=${light};
     gl_Position=vec4(dot(r,side)*lens.x,dot(r,up)*lens.y+lens.z*z,z*1.000001-.24,z);}`,
    fragmentSource:'precision mediump float;varying vec2 st;varying vec3 tint;uniform sampler2D skin;void main(){gl_FragColor=vec4(texture2D(skin,st).rgb*tint,1.);}'},
    ['p0','p1','n0','n1','uv'],['at','side','up','front','lens','sun','pose','way','day','skin'],[],'',null,api.restore)
   plain=engine.createEffect({vertexSource:`
    attribute vec3 p,n0,c;uniform vec3 at,side,up,front,lens,sun;uniform float day;varying vec3 tint;
    void main(){vec3 r=p+at,n=n0;float z=dot(r,front);tint=c*${light};gl_Position=vec4(dot(r,side)*lens.x,dot(r,up)*lens.y+lens.z*z,z*1.000001-.24,z);}`,
    fragmentSource:'precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}'},['p','n0','c'],['at','side','up','front','lens','sun','day'],[],'',null,api.restore)
  }
  async function load(kind){
   if(models[kind]||failed[kind]>performance.now())return
   failed[kind]=performance.now()+20000
   try{
    const r=await fetch('farm/'+kind+'.bin?v='+api.version,{priority:'low'});if(!r.ok)throw Error(r.status)
    const m=decode(await r.arrayBuffer()),img=await createImageBitmap(new Blob([m.image],{type:'image/jpeg'}))
    const tex=g.createTexture();g.activeTexture(g.TEXTURE0+8);g.bindTexture(g.TEXTURE_2D,tex)
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
    const two=v=>(v&v-1)===0,mip=g.texStorage2D||two(img.width)&&two(img.height)
    if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)
    img.close?.()
    const vb=engine.createVertexBuffer(m.points),ib=engine.createIndexBuffer(m.faces),V=BAB.VertexBuffer
    const part=(name,at,size,type,stride)=>new V(engine,vb,name,false,false,stride,false,at,size,type,true,true)
    m.parts=Array.from({length:m.frames},(_,f)=>['0','1'].map(i=>[part('p'+i,f*m.n*8,3,V.SHORT,8),part('n'+i,f*m.n*8+6,2,V.BYTE,8)]))
    m.uv=part('uv',m.uvAt,2,V.UNSIGNED_SHORT,4)
    // The marked point (the collar) has to be known here too.
    m.short=new Int16Array(m.points.slice(0,m.uvAt).buffer)
    Object.assign(m,{tex,ib,image:null,points:null});models[kind]=m;api.changed()
   }catch(e){console.warn('Farm',kind,e)}
  }
  function sound(p){
   if(!noise||ctx?.state!=='running'||document.hidden)return
   const s=ctx.createBufferSource(),v=ctx.createGain(),pan=ctx.createStereoPanner?.(),[x,,z]=api.eye(),d=hypot(p.x-x,p.z-z),R=api.right()
   const [at,len]=[[0,.36],[.5,.34],[1.66,.36]][floor(random()*3)]
   s.buffer=noise;s.playbackRate.value=(.92+.1*abs(sin(p.home.x)))*(.97+.06*random())
   v.gain.value=.85/(1+.02*d*d);s.connect(v);if(pan){pan.pan.value=.7*clamp(((p.x-x)*R[0]+(p.z-z)*R[2])/max(1,d),-1,1);v.connect(pan).connect(ctx.destination)}else v.connect(ctx.destination)
   s.start(0,at,len)
  }
  function arm(){
   if(!noisy||noise)return
   ctx=api.unlock();if(!ctx)return
   noisy=false
   fetch('bark.mp3?v=1').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{noise=b}).catch(()=>{setTimeout(()=>{noisy=true},15000)})
  }
  for(const e of ['pointerup','keydown'])addEventListener(e,arm,true)
  const frameOf=(m,clip,t)=>{const c=m.clips[clip]||m.clips.idle||Object.values(m.clips)[0],u=c.once?min(.9999,t/c.time)*(c.n-1):t/c.time%1*c.n,i=floor(u);return [c.at+i,c.at+(c.once?min(c.n-1,i+1):(i+1)%c.n),u-i]}
  const poseOf=(m,p)=>{const f=frameOf(m,p.clip,p.t);if(p.was){const w=frameOf(m,...p.was);return [w[w[2]<.5?0:1],f[f[2]<.5?0:1],p.mix]}return f}
  const tip=p=>-.2*sin(PI*p.hop)*(p.hop>0)
  // Where a marked point of the body is now.
  function mark(m,p,id){
   const i=m.marks?.[id];if(i===undefined)return null
   const [a,b,k]=poseOf(m,p),q=[0,1,2].map(c=>{const at=f=>m.short[(f*m.n+i)*4+c]/32767*m.unit*p.size;return at(a)*(1-k)+at(b)*k}),t=tip(p),y=q[1]*cos(t)-q[2]*sin(t),z=q[1]*sin(t)+q[2]*cos(t)
   return [p.x+q[0]*cos(p.a)+z*sin(p.a),p.y+y+lift(p),p.z+z*cos(p.a)-q[0]*sin(p.a)]
  }
  const lift=p=>.07*sin(PI*p.hop)
  return {
   frame(now,env){
    const dt=min(.1,max(0,(now-last)/1000));last=now;seen=[]
    if(!env.on)return ''
    const [ex,ey,ez]=env.eye
    if(!world){const data=api.data();if(!data)return '';world=create(api.cast,data);for(let i=0;i<60;i++)step(world,.25,{you:null},models)}
    const close=world.all.filter(p=>hypot(p.x-ex,p.z-ez)<(p.kind==='dog'||p.herd?.kind[0].startsWith('cow')?300:140))
    if(!close.length)return ''
    if(!fx)effects()
    for(const k of new Set(close.map(p=>p.kind)))load(k)
    if(close.some(p=>p.kind==='dog'))noisy||=!noise
    if(!env.still&&!env.paused)for(const p of step(world,dt,env,models))sound(p)
    for(const p of close){
     p.y=api.ground(p.x,p.z);p.far=hypot(p.x-ex,p.z-ez,p.y+.5-ey)
     if(p.far<300)seen.push(p)
    }
    const view=seen.filter(p=>p.far<4||api.project(p.x,p.y+.5,p.z))
    if(!view.length)return ''
    const d=min(...view.map(p=>p.far))
    stamp=floor(now*(d<60?api.compact?.03:.045:d<130?.02:.01))
    return '|farm'+(env.still||env.paused?view.length:stamp)
   },
   draw(sun,day){
    if(!world||!fx||!seen.length)return
    if(!fx.isReady()||!plain.isReady()){api.changed();return}
    const {F,R,B,lx,ly,shift}=api.lens(),[X,Y,Z]=api.eye(),set=e=>{e.setFloat3('front',...F);e.setFloat3('side',...R);e.setFloat3('up',...B);e.setFloat3('lens',lx,ly,shift);e.setFloat3('sun',...sun);e.setFloat('day',day)}
    // The kennels stand still. Their mesh counts from the first one, because the video card is short of digits far from zero.
    const net=api.groundKey()
    if(world.homes.length&&(!still||still.net!==net)){
     if(still)api.free(still.b)
     const v=[],o=world.homes[0];hooks=[]
     for(const h of world.homes)hooks.push(kennelMesh(v,h,api.floor))
     for(let i=0;i<v.length;i+=9){v[i]-=o.x;v[i+2]-=o.z}
     still={b:engine.createVertexBuffer(new Float32Array(v)),n:v.length/9,net,x:o.x,z:o.z}
    }
    const dogs=seen.filter(p=>p.kind==='dog')
    api.shade(seen.filter(p=>p.far<120&&models[p.kind]).map(p=>[p.x,p.y,p.z,(models[p.kind].size[2]*.42)*p.size]))
    engine.enableEffect(plain);set(plain)
    if(dogs.length){plain.setFloat3('at',still.x-X,-Y,still.z-Z);engine.bindBuffersDirectly(still.b,null,[3,3,3],36,plain);engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,still.n)}
    const v=[],o=[X,Z]
    for(const p of dogs)if(p.far<45&&models.dog){
     const neck=mark(models.dog,p,'collar');if(neck)chainMesh(v,hooks[world.homes.indexOf(p.home)],neck,api.ground,CHAIN)
    }
    if(v.length){
     for(let i=0;i<v.length;i+=9){v[i]-=o[0];v[i+2]-=o[1]}
     const data=new Float32Array(v)
     if(!loose||loose.room<data.length){if(loose)api.free(loose.b);const all=new Float32Array(data.length*2);all.set(data);loose={b:engine.createDynamicVertexBuffer(all),room:all.length}}
     else engine.updateDynamicVertexBuffer(loose.b,data)
     plain.setFloat3('at',0,-Y,0);engine.bindBuffersDirectly(loose.b,null,[3,3,3],36,plain);engine.drawArraysType(BAB.Constants.MATERIAL_TriangleFillMode,0,data.length/9)
    }
    engine.enableEffect(fx);set(fx);fx.setInt('skin',8)
    for(const p of seen){
     const m=models[p.kind];if(!m)continue
     const [a,b,k]=poseOf(m,p),t=tip(p)
     g.activeTexture(g.TEXTURE0+8);g.bindTexture(g.TEXTURE_2D,m.tex)
     fx.setFloat3('at',p.x-X,p.y-Y+lift(p),p.z-Z);fx.setFloat4('pose',k,m.unit*p.size,sin(t),cos(t));fx.setFloat2('way',sin(p.a),cos(p.a))
     const A=m.parts[a][0],C=m.parts[b][1]
     engine.bindBuffers({p0:A[0],n0:A[1],p1:C[0],n1:C[1],uv:m.uv},m.ib,fx)
     engine.drawElementsType(BAB.Constants.MATERIAL_TriangleFillMode,0,m.k)
    }
    api.restore()
   },
   // The kennels stand in the way of whoever walks.
   solid:(x,z)=>world?world.homes.some(h=>{if(abs(h.x-x)+abs(h.z-z)>3)return false;const [u,v]=local(h,x,z);return abs(u)<kennel.w+.3&&abs(v)<kennel.d+.3}):false,
   get world(){return world},get models(){return models}
  }
 }
 return {decode,create,step,inYard,yardOf,kennelMesh,chainMesh,mount,CHAIN}
})()
// Where they live. dogs: [x, z, where the kennel looks], in fenced yards beside the path to the house.
// herds: a place, how far they go from it, how many, how near they come to each other, how fast they walk.
globalThis.FarmPlaces={
 dogs:[[-376.8,-163.2,.97],[-257.9,-378.9,-2.11],[-245.3,-261.2,-.82],[-173.2,-198.4,-.69],[-205.8,-618.5,-1.52],[145.2,-106.8,-2.51],[538.5,-187.2,3.02],
  [-73.6,196.1,-2.07],[-4.5,-233.2,-1.17],[-82.8,-91,-.98],[273.2,-180.8,.19],[67.8,-36.2,2.04],[399.1,-187.4,-2.9]],
 herds:[
  {kind:['cow','cow2'],x:-125,z:145,r:24,n:5,room:4,pace:.55},{kind:['cow2','cow'],x:510,z:-226,r:13,n:3,room:4,pace:.55},
  {kind:['goose','goose2'],x:22,z:-92,r:7,n:6,room:.9,pace:.45}]
}
