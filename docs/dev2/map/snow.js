// Snow that lies on the land. It is a layer of its own: the land under it stays as it is, and in spring nothing has to
// be put back. For each metre there is a depth. It is kept as one even depth, "base", and what differs from it here.
// Snow falls everywhere, the wind takes it from humps and lays it down where it is calm: behind a house, at a fence, in a pit.
// How far the calm reaches is a plane that goes down slowly from everything high, along the wind. A drift grows up to it.
// The numbers live in a square of N metres around the person. What leaves the square is kept in pieces of 32 metres.
// Pure numbers, without the picture. Places are metres of the village, x to the east and z to the north.
globalThis.VillageSnow=(()=>{
 const {floor,min,max,abs,hypot,sin,cos,round}=Math
 const N=321,PIECE=32,RIM=44,MOST=12,LEE=.16,FRONT=.5,ROOF_MOST=.8
 // Water from the melted snow is gathered in cells of 4 metres. A metre of lying snow gives so much water.
 const CELL=4,CELLS=Math.ceil(N/CELL),WET=.3
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296-.5}
 const noise=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
 // Metres in a second, by the strength 0…100. An hour of real snow takes seconds, or nobody would wait for it.
 const rate=power=>.003+.022*(power/100)**1.5
 const thaw=(heat,rain)=>max(0,heat)*.0006*(rain?2:1)
 // ground(x,z): the land without snow. roof(x,z): the top of a house, or null. fence(x,z): how high a fence is there, or 0.
 // shift: the knots lie at whole numbers plus this. square(x,z): all of ground, roof and fence of a square at once, as arrays.
 // floats: over ice the snow is told by its whole height over the bed, so that the drawn land itself comes up through the water.
 function make({ground,roof=()=>null,fence=()=>0,shift=[0,0],sun=()=>[0,0],square=null,floats=false,deepest=MOST}){
  const n=N*N,G=new Float32Array(n),R=new Float32Array(n),F=new Float32Array(n),D=new Float32Array(n),out=new Float32Array(n),W=new Float32Array(n),M=new Float32Array(n)
  const E=new Float32Array(n),B=new Float32Array(n),S=new Float32Array(n),over=new Uint8Array(n),wet=new Float32Array(CELLS*CELLS),pixels=new Uint8Array(n*4),pieces=new Map()
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const e=clamp(min(i,j,N-1-i,N-1-j)/RIM);W[j*N+i]=e*e*(3-2*e)}
  // H: the land itself. G: what the snow lies on, the land or the water over it. T: 1 on ice, 2 on open water.
  const H=new Float32Array(n),T=new Uint8Array(n)
  let homes=[],eaves=[],job=null,waits=0,flat=0
  const cell=k=>floor(k/N/CELL)*CELLS+floor(k%N/CELL)
  // cx, cz: the number of the first knot.
  const q={N,base:0,roof:0,cx:null,cz:0,moved:0,dirty:true,out,pixels,time:0,get x(){return q.cx+shift[0]},get z(){return q.cz+shift[1]},get any(){return q.base>0||pieces.size>0||q.drifts}}
  const depth=k=>max(0,q.base+D[k])
  // What the ice lifts the snow by.
  const lift=k=>floats&&T[k]===1?G[k]-H[k]:0
  function light(k){
   const i=k%N,j=floor(k/N),w=k-(i?1:0),e=k+(i<N-1?1:0),s=k-(j?N:0),t=k+(j<N-1?N:0)
   const a=(S[w]-S[e])/2,b=(S[s]-S[t])/2,[x,z]=q.sun
   const dent=(S[w]+S[e]+S[s]+S[t])/4-S[k]
   return clamp(.84+(-x*a-z*b)/Math.sqrt(1+a*a+b*b)-clamp(.35*dent,-.12,.3),.3,1.38)
  }
  function paint(k){
   // Bare ice is drawn by the water, a little over its level: the bed stays under it. Snow on it hides it at once, or the mud would be seen.
   const up=lift(k),lies=max(0,q.base+out[k]),h=!up?out[k]:(lies>.02?up+lies+.07:max(0,up-.05))-q.base,v=clamp(round(h/.001)+32768,0,65535),c=k*4
   pixels[c]=v>>8;pixels[c+1]=v&255;pixels[c+2]=round(light(k)/1.4*255);pixels[c+3]=round(clamp(lies*(up?4:1),0,.5)*510)
  }
  const lay=(a=0,b=0,c=N-1,d=N-1)=>{
   for(let j=max(0,b);j<=min(N-1,d);j++)for(let i=max(0,a);i<=min(N-1,c);i++){const k=j*N+i;out[k]=D[k]*W[k];S[k]=G[k]+max(0,q.base+out[k])}
   for(let j=max(0,b);j<=min(N-1,d);j++)for(let i=max(0,a);i<=min(N-1,c);i++)paint(j*N+i)
   q.dirty=true
  }
  // The land has changed: heights are read again in a box, or everywhere.
  function survey(box){
   const all=!box&&square?square(q.x,q.z):null
   const [a,b,c,d]=box?[floor(box[0]-q.x)-1,floor(box[1]-q.z)-1,floor(box[2]-q.x)+2,floor(box[3]-q.z)+2]:[0,0,N-1,N-1]
   if(all){H.set(all.ground);R.set(all.roof);F.set(all.fence);for(let k=0;k<n;k++)if(!T[k]||H[k]>G[k])G[k]=H[k]}
   else for(let j=max(0,b);j<=min(N-1,d);j++)for(let i=max(0,a);i<=min(N-1,c);i++){
    const k=j*N+i,x=q.x+i,z=q.z+j;H[k]=ground(x,z);if(!T[k]||H[k]>G[k])G[k]=H[k]
    if(square)continue
    const h=roof(x,z);R[k]=h===null?NaN:h;F[k]=fence(x,z)
   }
   if(!box){
    homes=[]
    for(let k=0;k<n;k++){
     if(R[k]===R[k])homes.push(k)
     const x=q.cx+k%N,z=q.cz+floor(k/N)
     // Long low waves across the wind, and wide ones: no two places get the same.
     M[k]=1.1*noise((x*.86-z*.5)/17,(x*.5+z*.86)/8)+.8*noise(x/43+9,z/43)
    }
   }
   if(!box){const near=new Set();for(const k of homes)for(const o of [k-1,k+1,k-N,k+N])if(o>=0&&o<n&&R[o]!==R[o])near.add(o);eaves=[...near]}
   lay(a,b,c,d)
  }
  // Still water, by the knots of a square of size W from X, Z: its level or NaN, and how thick the ice on it is. Snow lies on
  // the ice; what falls into open water becomes water. moved: the square is another one, the snow already lies as it should.
  function waters(level,ice,W,X,Z,moved=false){
   const a=round(q.x-X),b=round(q.z-Z)
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i,u=i+a,v=j+b,e=u>=0&&v>=0&&u<W&&v<W?v*W+u:-1,l=e<0?NaN:level[e]
    let is=l>H[k]+.01?ice[e]>.01?1:2:0
    if(!is&&!T[k])continue
    const d=depth(k),lies=(T[k]===1?G[k]:H[k])+d
    // Snow that rises out of the water stays.
    if(is===2&&!T[k]&&lies>l&&!moved)is=0
    if(is===2&&d>0){wet[cell(k)]+=d*WET;D[k]=-q.base}
    if(is===1&&T[k]!==1&&!moved)D[k]=max(0,lies-l)-q.base
    T[k]=is;G[k]=is?l:H[k]
   }
   lay()
  }
  const name=(i,j)=>floor(i/PIECE)+','+floor(j/PIECE)
  function store(){
   if(q.cx===null)return
   for(let v=floor(q.cz/PIECE);v*PIECE<q.cz+N;v++)for(let u=floor(q.cx/PIECE);u*PIECE<q.cx+N;u++){
    const key=u+','+v,p=pieces.get(key)||new Int16Array(PIECE*PIECE);let any=false
    for(let b=0;b<PIECE;b++)for(let a=0;a<PIECE;a++){
     const i=u*PIECE+a-q.cx,j=v*PIECE+b-q.cz
     if(i>=0&&j>=0&&i<N&&j<N)p[b*PIECE+a]=round(clamp(D[j*N+i]*100,-32000,32000))
     any||=p[b*PIECE+a]!==0
    }
    pieces.delete(key);if(any)pieces.set(key,p)
   }
   for(const k of pieces.keys()){if(pieces.size<=170)break;pieces.delete(k)}
  }
  function recall(){
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const a=q.cx+i,b=q.cz+j,p=pieces.get(name(a,b))
    D[j*N+i]=p?p[(b-floor(b/PIECE)*PIECE)*PIECE+a-floor(a/PIECE)*PIECE]/100:0
   }
   over.fill(0);T.fill(0)
  }
  // The square goes with the person. Returns true when it moved.
  function focus(x,z,far=70){
   if(q.cx!==null&&hypot(x-q.x-N/2,z-q.z-N/2)<far)return false
   store();job=null;wet.fill(0)
   q.cx=round(x-shift[0]-N/2);q.cz=round(z-shift[1]-N/2);recall();survey();q.moved=1
   return true
  }
  // How high the snow is over the land at a place, by the same triangles as the land is drawn. depth: only the snow itself,
  // without the water under the ice that carries it. bed: only what lies on dry land.
  const at=(x,z)=>read(x,z,e=>max(0,q.base+out[e])+lift(e)),depthAt=(x,z)=>read(x,z,e=>max(0,q.base+out[e])),bed=(x,z)=>read(x,z,e=>T[e]?0:max(0,q.base+out[e]))
  function read(x,z,h){
   const a=x-q.x,b=z-q.z
   if(q.cx===null||a<0||b<0||a>=N-1||b>=N-1)return q.base
   const i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*N+i
   return u+v<=1?h(k)*(1-u-v)+h(k+1)*u+h(k+N)*v:h(k+N+1)*(u+v-1)+h(k+1)*(1-v)+h(k+N)*(1-u)
  }
  // How high the calm reaches behind (dir 1) or before (dir -1) everything that stands in the wind.
  function* calm(T,wind,dir,fall){
   const wx=wind[0]*dir,wz=wind[1]*dir,wide=abs(wx)>=abs(wz),p=wide?wx:wz,r=wide?wz:wx,go=p>0?1:-1,side=r/abs(p),drop=fall/abs(p),A=wide?1:N,C=wide?N:1
   const s0=side>0?-1:1,t=abs(side)
   for(let i=0;i<N;i++){
    if((i&15)===15)yield
    const m=go>0?i:N-1-i
    for(let j=0;j<N;j++){
     const k=m*A+j*C;let v=S[k];if(F[k])v=max(v,G[k]+F[k]);if(R[k]===R[k])v=max(v,R[k]+q.roof)
     if(i){const b=k-go*A,o=j+s0,e=T[b]*(1-t)+(o>=0&&o<N?T[b+s0*C]:T[b])*t-drop;if(e>v)v=e}
     T[k]=v
    }
   }
  }
  function* work({seconds:dt,fall,power,melt,grown}){
   const inc=fall*dt,w=fall?clamp(.2+power/100):0,turn=-.53+.25*sin(q.time*.011),wind=[cos(turn),sin(turn)]
   // The waves stop growing when the snow is deep.
   const swell=clamp(1.4-q.base*.8)
   // How deep the snow was before this step, without what has been told of the even depth meanwhile.
   const before=q.base-grown
   let most=0
   if(fall){yield* calm(E,wind,1,LEE);yield* calm(B,wind,-1,FRONT)}
   // A step reads what was before it, so the order of the places does not matter.
   for(let j=0;j<N;j++){
    if((j&15)===15)yield
    for(let i=0;i<N;i++){
     const k=j*N+i
     if(R[k]===R[k]&&!over[k])continue
     if(T[k]===2){if(fall)wet[cell(k)]+=inc*WET;D[k]=-q.base;continue}
     let d=0
     if(fall){
      const h=S[k],a=max(0,i-3),b=min(N-1,i+3),e=max(0,j-3),f=min(N-1,j+3)
      // Humps are bare, hollows are full.
      const near=h-(S[k-(i?1:0)]+S[k+(i<N-1?1:0)]+S[k-(j?N:0)]+S[k+(j<N-1?N:0)])/4,hump=.6*(h-(S[j*N+a]+S[j*N+b]+S[e*N+i]+S[f*N+i])/4)+2*near
      d=inc*clamp(1+M[k]*(.6+.5*w)*swell-hump*(hump>0?1.5:.9)*w,.12,2.1)
      const lee=E[k]-h,front=B[k]-h
      // Snow does not lie high right at the wall that the wind meets: there it whirls.
      if(lee>.03)d+=min(lee*.5,inc*w*5*min(1,lee/.9))
      if(front>.03)d+=min(front*.35,inc*w*2.2*min(1,front/1.5))
     }else if(melt)d=-melt*dt*clamp(1+.5*M[k]+(light(k)-.84)*.8,.4,1.8)
     const had=before+D[k]
     D[k]=max(-q.base,D[k]+d-grown);most=max(most,abs(d))
     if(melt&&had>0)wet[cell(k)]+=min(had,max(0,-d))*WET
    }
   }
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;S[k]=G[k]+depth(k)}
   yield
   // Fresh snow slides from what is too steep. In frost a cut wall stands, in a thaw it settles.
   if(fall||melt)for(let turns=0;turns<2;turns++)for(let j=1;j<N-1;j++){if((j&31)===31)yield;for(let i=1;i<N-1;i++){
    const k=j*N+i
    if(R[k]===R[k])continue
    for(const o of [k+1,k+N]){
     if(R[o]===R[o])continue
     const g=S[k]-S[o],x=abs(g)-(fall?1.25:.9)
     if(x<=0)continue
     const from=g>0?k:o,to=g>0?o:k,m=min(x*.3,depth(from))
     D[from]-=m;D[to]+=m;S[from]-=m;S[to]+=m
    }
   }}
   yield
   if(fall)q.roof=min(ROOF_MOST,q.roof+inc*.7)
   else{
    // The roof drips from its eaves.
    const less=min(q.roof,melt*dt);q.roof-=less
    if(less)for(const k of eaves)wet[cell(k)]+=less*WET*homes.length/eaves.length
   }
   // Under a house the snow only leans on the walls. When it is higher than the eaves it goes over the roof.
   for(let turns=0;turns<2;turns++)for(const k of homes){
    const top=R[k]+q.roof
    if(over[k]){if(S[k]>R[k]+.05)continue;over[k]=0}
    let high=-1e9
    for(const o of [k-1,k+1,k-N,k+N])if(o>=0&&o<n&&S[o]>G[o]+.005)high=max(high,S[o]-(R[o]===R[o]?.12:0))
    if(high>top+.05){over[k]=1;S[k]=top}else S[k]=max(G[k],min(high,R[k]-.15))
    D[k]=S[k]-G[k]-q.base
   }
   yield
   for(let k=0;k<n;k++){out[k]=D[k]*W[k];S[k]=G[k]+max(0,q.base+out[k])}
   yield
   for(let j=0;j<N;j++){if((j&31)===31)yield;for(let i=0;i<N;i++)paint(j*N+i)}
   q.drifts=homes.length>0&&q.base>0||max3()>.01
   q.moved+=most;q.dirty=true
  }
  const max3=()=>{let m=0;for(let k=0;k<n;k+=1)m=max(m,q.base+out[k]);return m}
  let grown=0,passed=0
  // seconds of the weather went by. most: how many milliseconds the counting may take now.
  function frame(seconds,{falls=false,power=40,heat=0,rain=false},most=3){
   const fall=falls&&q.base<deepest?rate(power):0,melt=falls?0:thaw(heat,rain)
   if(!fall&&!(melt&&q.any)&&!job)return false
   const was=q.base
   q.base=clamp(q.base+(fall-melt)*seconds,0,MOST)
   if(melt)flat+=(was-q.base)*WET
   grown+=q.base-was;passed+=seconds;q.time+=seconds;waits+=seconds
   if(!job&&passed>0&&(fall||melt)){job=work({seconds:min(passed,3),fall,power,melt,grown});passed=0;grown=0}
   const start=performance.now()
   while(job&&performance.now()-start<most)if(job.next().done)job=null
   if(melt&&!q.base&&!q.drifts)pieces.clear()
   return true
  }
  // The water of the snow that has melted since the last call, as cubic metres in cells of 4 metres; null when there is none.
  // x, z: the first knot of the square that asks. Outside of our own square the snow is even.
  function water(x,z){
   const w=new Float32Array(CELLS*CELLS),a=round((x-q.x)/CELL),b=round((z-q.z)/CELL),even=flat*CELL*CELL;let all=0
   for(let j=0;j<CELLS;j++)for(let i=0;i<CELLS;i++){const u=i+a,v=j+b;all+=w[j*CELLS+i]=u>=0&&v>=0&&u<CELLS&&v<CELLS?wet[v*CELLS+u]:even}
   wet.fill(0);flat=0
   return all>0?w:null
  }
  // Only for tests and for a jump in time: counts at once.
  function run(seconds,weather,step=.5){for(let t=0;t<seconds;t+=step){frame(step,weather,1e9)}}
  // The spade: the same strokes as in the earth. tool: dig, heap, level. top(x,z): the present height with the snow.
  // Returns false where there is no snow to take.
  function stamp(tool,x,z,shape,amount,goal){
   const [r,t]=shape.reach
   let did=false
   // The spade over a house clears its roof too.
   if(tool==='dig'&&q.roof>0&&roof(x,z)!==null){q.roof=max(0,q.roof-amount*min(1,3*r*t/60));did=true}
   for(let j=max(1,Math.ceil(z-t-q.z));j<=min(N-2,z+t-q.z);j++)for(let i=max(1,Math.ceil(x-r-q.x));i<=min(N-2,x+r-q.x);i++){
    const u=q.x+i,v=q.z+j,f=shape.at(u-x,v-z)**2,k=j*N+i
    // Snow is not put under a roof, but what leans on the walls under the eaves is taken away.
    if(!f||R[k]===R[k]&&!over[k]&&tool!=='dig')continue
    const h=S[k],to=typeof goal==='function'?goal(u,v):tool==='level'?goal:null,part=min(1,f*1.6)
    let d=tool==='level'?(to-h)*min(1,amount*part):(tool==='dig'?-1:1)*(to===null?amount*f:min(max(0,(h-to)*(tool==='dig'?1:-1)),amount*part))
    d=max(d,-depth(k));if(!d)continue
    D[k]+=d;did=true
   }
   if(did){lay(floor(x-r-q.x)-2,floor(z-t-q.z)-2,Math.ceil(x+r-q.x)+2,Math.ceil(z+t-q.z)+2);q.moved=1;q.drifts=true}
   return did
  }
  const text=a=>{let s='';const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.subarray(i,i+4096));return btoa(s)}
  const pack=()=>{store();return JSON.stringify({v:1,base:+q.base.toFixed(3),roof:+q.roof.toFixed(3),pieces:q.any?Object.fromEntries([...pieces].map(([k,p])=>[k,text(p)])):{}})}
  function unpack(s){
   try{
    const o=JSON.parse(s)
    if(o?.v!==1||!(o.base>=0&&o.base<=MOST))return false
    const got=Object.entries(o.pieces||{}).map(([k,t])=>{const b=Uint8Array.from(atob(t),c=>c.charCodeAt(0));if(!/^-?\d+,-?\d+$/.test(k)||b.length!==PIECE*PIECE*2)throw 0;return [k,new Int16Array(b.buffer)]})
    q.base=o.base;q.roof=clamp(+o.roof||0,0,ROOF_MOST);pieces.clear();for(const [k,p] of got)pieces.set(k,p)
    q.drifts=got.length>0
    if(q.cx!==null){recall();for(const k of homes)over[k]=G[k]+depth(k)>R[k]+.05?1:0;lay()}
    return true
   }catch{return false}
  }
  const buried=(x,z)=>{const i=round(x-q.x),j=round(z-q.z);return i>=0&&j>=0&&i<N&&j<N&&!!over[j*N+i]}
  q.sun=sun()
  return Object.assign(q,{depth:depthAt,bed,focus,survey,at,water,waters,frame,run,stamp,pack,unpack,buried,lay})
 }
 // A small yard for the empty slope: a house with a steep roof and a fence, so that the wind has something to meet.
 // v: triangles for the picture, seven numbers for a corner. mesh: x, y, z of the roof for the feet.
 // The land is its parent. ground: as it is now, with what people dug; first: as it was when the house was built; sunk: how
 // far the house has gone down since.
 function yard(ground,[X,Z]=[-30,-24],first=ground,sunk=0){
  const L=5,D=3,H=2.5,RIDGE=5.4,OUT=.6,base=max(...[[-L,-D],[L,-D],[-L,D],[L,D],[0,0]].map(([a,b])=>first(X+a,Z+b)))+.25-sunk
  const slopeOf=(RIDGE-H)/(D),eave=H-OUT*slopeOf,v=[],mesh=[]
  const quad=(a,b,c,d,rgb,k=1)=>{for(const p of [a,b,c,a,c,d])v.push(X+p[0],base+p[1],Z+p[2],rgb[0]*k,rgb[1]*k,rgb[2]*k,1)}
  const tri=(a,b,c,rgb,k=1)=>{for(const p of [a,b,c])v.push(X+p[0],base+p[1],Z+p[2],rgb[0]*k,rgb[1]*k,rgb[2]*k,1)}
  const white=[.9,.88,.82],stone=[.5,.47,.43],straw=[.62,.5,.32],wood=[.42,.3,.2],blue=[.25,.42,.55],glass=[.16,.21,.25]
  const wall=(l,d,y0,y1,rgb)=>{quad([-l,y0,-d],[l,y0,-d],[l,y1,-d],[-l,y1,-d],rgb,.78);quad([-l,y0,d],[l,y0,d],[l,y1,d],[-l,y1,d],rgb,1);quad([-l,y0,-d],[-l,y0,d],[-l,y1,d],[-l,y1,-d],rgb,.88);quad([l,y0,-d],[l,y0,d],[l,y1,d],[l,y1,-d],rgb,.95)}
  wall(L+.08,D+.08,-2.2,.3,stone);wall(L,D,.3,H,white)
  for(const s of [-1,1])tri([s*L,H,-D],[s*L,H,D],[s*L,RIDGE,0],white,s<0?.86:.93)
  const l=L+.5,d=D+OUT
  for(const s of [-1,1]){
   quad([-l,eave,s*d],[l,eave,s*d],[l,RIDGE,0],[-l,RIDGE,0],straw,s<0?.8:1);quad([-l,eave-.28,s*d],[l,eave-.28,s*d],[l,eave,s*d],[-l,eave,s*d],straw,.6)
   for(const e of [-l,l])quad([e,eave-.28,s*d],[e,eave,s*d],[e,RIDGE,0],[e,RIDGE-.28,0],straw,.66)
   quad([-l,eave-.28,s*d],[l,eave-.28,s*d],[l,RIDGE-.28,0],[-l,RIDGE-.28,0],straw,.45)
   for(const t of [[[-l,eave,s*d],[l,eave,s*d],[l,RIDGE,0]],[[-l,eave,s*d],[l,RIDGE,0],[-l,RIDGE,0]]])mesh.push(...t.flatMap(p=>[X+p[0],base+p[1],Z+p[2]]))
  }
  const box=(a,b,c,e,y0,y1,rgb)=>{quad([a,y0,c],[b,y0,c],[b,y1,c],[a,y1,c],rgb,.8);quad([a,y0,e],[b,y0,e],[b,y1,e],[a,y1,e],rgb);quad([a,y0,c],[a,y0,e],[a,y1,e],[a,y1,c],rgb,.88);quad([b,y0,c],[b,y0,e],[b,y1,e],[b,y1,c],rgb,.95);quad([a,y1,c],[b,y1,c],[b,y1,e],[a,y1,e],rgb,1.05)}
  box(1.2,1.9,-.35,.35,RIDGE-.7,RIDGE+.9,[.6,.36,.28])
  for(const s of [-1,1])for(const x of s<0?[-3,2.6]:[-3.2,3.2]){
   const z=s*(D+.03);quad([x-.55,1.05,z],[x+.55,1.05,z],[x+.55,2.05,z],[x-.55,2.05,z],blue)
   const w=s*(D+.05);for(const [a,b] of [[x-.44,x-.04],[x+.04,x+.44]])quad([a,1.15,w],[b,1.15,w],[b,1.95,w],[a,1.95,w],glass)
  }
  const z=-(D+.04);quad([-.75,.1,z],[.25,.1,z],[.25,2.15,z],[-.75,2.15,z],wood,.8)
  // Boards along two sides, with a gap for the gate.
  const lines=[[[-15,-8],[-15,10]],[[-15,10],[-4,10]],[[0,10],[11,10]]],HIGH=1.5
  for(const [a,b] of lines){
   const far=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/far,w=(b[1]-a[1])/far
   for(let t=.09;t<far;t+=.2){
    const p=[a[0]+u*t,a[1]+w*t],g=ground(X+p[0],Z+p[1])-base,h=HIGH*(.96+.06*hash(round(t*5),round(a[0])))
    quad([p[0]-u*.08,g-.3,p[1]-w*.08],[p[0]+u*.08,g-.3,p[1]+w*.08],[p[0]+u*.08,g+h,p[1]+w*.08],[p[0]-u*.08,g+h,p[1]-w*.08],wood,1.05+.35*hash(round(t*5),7))
   }
  }
  const away=(x,z)=>{let m=9;for(const [a,b] of lines){const u=b[0]-a[0],w=b[1]-a[1],t=clamp(((x-X-a[0])*u+(z-Z-a[1])*w)/(u*u+w*w));m=min(m,hypot(x-X-a[0]-u*t,z-Z-a[1]-w*t))}return m}
  const roof=(x,z)=>{const a=abs(x-X),b=abs(z-Z);return a>l||b>d?null:base+RIDGE-b*slopeOf}
  // The snow on the roof, thick in the middle and round at the edges.
  function cap(deep){
   const c=[],A=22,C=8,at=(i,s,j)=>{
    const u=-1+2*i/A,t=j/C,round_=min(1,(1-abs(u))*7+.25)*min(1,(1-t)*6+.35),y=roof(X+u*l,Z)-t*d*slopeOf+deep*round_-(j===0?deep*.12:0)
    return [X+u*(l+.04),y,Z+s*t*(d+.05*min(1,deep*4)),...[.86,.89,.93].map(v=>v*(s<0?1.04:.93)),1]
   }
   for(const s of [-1,1]){
    for(let i=0;i<A;i++)for(let j=0;j<C;j++){const p=at(i,s,j),q=at(i+1,s,j),r=at(i+1,s,j+1),o=at(i,s,j+1);c.push(...p,...q,...r,...p,...r,...o)}
    const under=(p,k)=>{const a=p.slice();a[1]=roof(X+clamp(p[0]-X,-l,l),Z+clamp(p[2]-Z,-d,d))-.02;return a.map((v,i)=>i>2&&i<6?v*k:v)},side=(p,q)=>{const a=under(p,.8),b=under(q,.8);c.push(...p,...q,...b,...p,...b,...a)}
    for(let i=0;i<A;i++)side(at(i,s,C),at(i+1,s,C))
    for(const i of [0,A])for(let j=0;j<C;j++)side(at(i,s,j),at(i,s,j+1))
   }
   return c
  }
  // How far down the house has to go to find support. It stands while a good part of the earth under it is left, for the
  // foundation goes half a metre and more into it.
  function lost(land){
   const all=[]
   for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const x=X+i*L/3,z=Z+j*D/2;all.push(first(x,z)-land(x,z)-.6)}
   const d=all.sort((a,b)=>a-b)[floor(all.length*.4)];return d>.05?d:0
  }
  return {at:[X,Z],base,v,lost,sunk,mesh:new Float32Array(mesh),roof,cap,eave:base+eave,ridge:base+RIDGE,fence:(x,z)=>away(x,z)<.72?HIGH*.8:0,
   // The house from the feet up, and the boards while they stand out of the snow.
   solid:(x,z,feet,room=.3)=>abs(x-X)<L+room&&abs(z-Z)<D+room&&feet>base-4&&feet<base+H-.3+(abs(z-Z)<D?(D-abs(z-Z))*slopeOf:0)||away(x,z)<.28&&feet<ground(x,z)+HIGH-.5}
 }
 return {N,make,yard,rate,thaw,WET}
})()
