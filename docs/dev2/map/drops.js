// Living water. A worker: the picture does not wait for it.
// Water is a thing, not a property of a place. A spring gives birth to drops; each has its place, its speed and its
// volume, rolls down, pushes the others aside and keeps together with them. Where it has come to rest it becomes still
// water: a volume with a flat mirror, that fills the hollow under it and gives drops again where it runs over.
// The ground is one: a pit, a ditch and a tunnel are places without earth. A tunnel has a roof, that is all.
globalThis.VillageDrops=(()=>{
 const {min,max,abs,floor,round,sqrt,hypot,PI,random}=Math
 // Knots of the ground, one for each metre.
 const N=321,A0=-160,NN=N*N,CAP=5000,FULL=2600
 const G=9.81,REACH=1.5,ROUGH=.0021,STICK=.12,STILL=.1,DRINK=30/3.6e6,WEAK=8
 const BIN=.02,BINS=2000,FILM=.02
 const SPIKE=6/(PI*REACH*REACH)
 // Ice on still water: metres after dt seconds of a frost or of warmth. Thick ice grows slowly, for it keeps the water warm.
 const frost=(ice,heat,dt,rain)=>heat<0?min(.8,ice-heat*1.25e-5/(ice+.01)*dt):max(0,ice-heat*.0005*(rain?2:1)*dt)
 // land: heights. low, roof: the hollow under the land, NaN where there is none; open: it has no roof there.
 // thirst: how fast each knot drinks. springs: [x,y,z,cubic metres in a second].
 function make({land,low=null,roof=null,open=null,thirst=null,springs=[]}){
  // Places: 0…NN−1 on the land, NN… in the hollows under it.
  let surf,foot,top,under
  const own=new Int32Array(2*NN).fill(-1),asked=new Int32Array(2*NN).fill(-1)
  const px=new Float32Array(CAP),py=new Float32Array(CAP),pz=new Float32Array(CAP),vx=new Float32Array(CAP),vy=new Float32Array(CAP),vz=new Float32Array(CAP)
  const vol=new Float32Array(CAP),name=new Float64Array(CAP),cave=new Uint8Array(CAP),calm=new Float32Array(CAP),fly=new Uint8Array(CAP),deep=new Float32Array(CAP),foam=new Float32Array(CAP)
  // Water that came from everywhere at once, from snow or rain, is a thin film: it is seen where it has run together. 1: seen.
  const seen=new Float32Array(CAP),film=new Uint8Array(CAP)
  const ax=new Float32Array(CAP),az=new Float32Array(CAP),sx=new Float32Array(CAP),sz=new Float32Array(CAP)
  let n=0,born=0,time=0,grain=.012,came=0,gone=0,shower=0,fast=0,number=0,spare=0,melting=0,crumb=0,heat=10
  // Water of the snow that has melted, by cells of 4 metres: it comes out in about half a second.
  const CELL=4,CELLS=Math.ceil(N/CELL),owed=new Float32Array(CELLS*CELLS)
  const pools=new Map(),due=springs.map(()=>0);let tapDue=0,tap=null
  lay({land,low,roof,open,thirst})
  function lay(q){
   surf=Float32Array.from(q.land);under=q.open||new Uint8Array(NN);thirst=q.thirst
   foot=new Float32Array(2*NN).fill(NaN);top=new Float32Array(2*NN).fill(1e9)
   for(let k=0;k<NN;k++){
    if(q.low&&q.low[k]===q.low[k]){if(under[k])surf[k]=q.low[k];else{foot[NN+k]=q.low[k];top[NN+k]=q.roof[k]}}
    foot[k]=surf[k]
   }
  }
  const side=[0,0,0,0]
  // The places beside this one.
  function around(o){
   const inn=o>=NN,k=inn?o-NN:o,i=k%N,out=[]
   const add=q=>{
    if(inn){if(foot[NN+q]===foot[NN+q])out.push(NN+q);else if(under[q])out.push(q)}
    else{out.push(q);if(under[k]&&foot[NN+q]===foot[NN+q])out.push(NN+q)}
   }
   if(i<N-1)add(k+1);if(i)add(k-1);if(k+N<NN)add(k+N);if(k>=N)add(k-N)
   return out
  }
  const atEdge=o=>{const k=o%NN,i=k%N;return i<1||i>=N-1||k<N||k>=NN-N}
  // Still water.
  const binOf=(p,h)=>max(0,min(BINS-1,floor((h-p.base)/BIN)))
  function pool(at){
   const p={id:++number,low:1e9,level:foot[at],base:foot[at]-8,floors:new Int16Array(BINS),roofs:new Int16Array(BINS),area:0,vol:0,places:[],edge:[],over:[],due:0,dry:0,drink:0,ice:0,sky:0}
   pools.set(p.id,p);take(p,at);return p
  }
  // Is this place wet at the level of its water? Counted by the same steps of height as the area is.
  const wetAt=(p,o)=>{const b=binOf(p,p.level);return binOf(p,foot[o])<=b&&(top[o]>1e8||binOf(p,top[o])>b)}
  function own1(p,o){own[o]=p.id;if(o<NN)p.sky++;if(foot[o]<p.low)p.low=foot[o];p.places.push(o);p.floors[binOf(p,foot[o])]++;if(top[o]<1e8)p.roofs[binOf(p,top[o])]++;p.drink+=thirst?thirst[o%NN]:1}
  function take(p,o){
   own1(p,o);if(wetAt(p,o))p.area++
   look(p,o)
  }
  function look(p,o){
   for(const q of around(o)){
    if(own[q]===p.id||asked[q]===p.id)continue
    asked[q]=p.id
    if(foot[q]>=p.level-FILM-1e-3&&!atEdge(q))push(p.edge,q)
    else p.over.push({to:q,from:o,sill:max(foot[o],foot[q]),fresh:true})
   }
  }
  // The lowest place on the shore comes first.
  function push(h,o){let i=h.length;h.push(o);while(i){const p=(i-1)>>1;if(foot[h[p]]<=foot[o])break;h[i]=h[p];i=p}h[i]=o}
  function pop(h){const r=h[0],o=h.pop();if(h.length){let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&foot[h[c+1]]<foot[h[c]])c++;if(foot[o]<=foot[h[c]])break;h[i]=h[c];i=c}h[i]=o}return r}
  function add(p,dv){
   if(dv<0){sink(p,-dv);return}
   p.vol+=dv
   for(let guard=0;guard<4000;guard++){
    const b=binOf(p,p.level),line=p.base+(b+1)*BIN,shore=p.edge.length?foot[p.edge[0]]+FILM:1e9,aim=min(max(shore,p.level),line),need=p.area*(aim-p.level)
    if(dv<need){p.level+=dv/p.area;return}
    dv-=need;p.level=aim
    if(shore<=aim){
     const o=pop(p.edge),q=pools.get(own[o])
     if(q===p)continue
     if(q){if(q.level>=foot[o]-.03){join(p,q)}else p.over.push({to:o,from:o,sill:foot[o],fresh:true})}
     else{
      // The water goes on over flat ground as a thin layer, not as nothing.
      take(p,o);dv-=max(0,p.level-foot[o]);if(dv<0){p.vol-=dv;sink(p,-dv);return}
     }
    }else if(b<BINS-1){p.level=line+1e-6;p.area+=p.floors[b+1]-p.roofs[b+1]}
    else return
   }
  }
  function sink(p,dv){
   dv=min(dv,p.vol);p.vol-=dv
   if(p.vol<1e-4){drain(p);return}
   for(let guard=0;guard<4000&&dv>0;guard++){
    if(p.level<=p.low+1e-5){drain(p);return}
    const b=binOf(p,p.level),line=p.base+b*BIN,need=p.area*(p.level-line)
    if(dv<need||!b){if(p.area>0)p.level-=dv/p.area;return}
    dv-=need;p.level=line-1e-6;p.area-=p.floors[b]-p.roofs[b]
   }
  }
  function drain(p){spare+=max(0,p.vol)+p.due;p.vol=p.due=0;for(const o of p.places)if(own[o]===p.id)own[o]=-1;pools.delete(p.id)}
  // Two waters have met: from now on it is one, with one mirror.
  function join(p,q){
   if(q.places.length>p.places.length&&!p.busy){/* the bigger one would be cheaper to keep, but p goes on rising */}
   pools.delete(q.id)
   p.ice=(p.ice*p.area+q.ice*q.area)/max(1,p.area+q.area)
   const level=p.level;let less=0
   for(const o of q.places){if(own[o]!==q.id)continue;own1(p,o);asked[o]=p.id;if(wetAt(p,o))p.area++;less+=max(0,min(level,top[o])-foot[o])}
   for(const o of q.edge)if(own[o]!==p.id&&asked[o]!==p.id){asked[o]=p.id;if(foot[o]>=level-FILM-1e-3)push(p.edge,o);else p.over.push({to:o,from:o,sill:foot[o],fresh:true})}
   for(const e of q.over)if(own[e.to]!==p.id)p.over.push(e)
   p.vol+=q.vol;p.due+=q.due
   const rest=q.vol-less
   if(rest>0){p.vol-=rest;add(p,rest)}else if(rest<0){p.vol-=rest;sink(p,-rest)}
  }
  // A small hollow behind the edge fills at once: it is a part of the same bed and not a way out.
  // true: filled. null: it is closed all around, but takes more than can be given at once.
  function dip(p,o,level){
   if(foot[o]>=level||atEdge(o))return false
   const row=[o],seen=new Set(row),most=max(.4,p.vol*.25);let need=0
   for(let q=0;q<row.length;q++){
    need+=level-foot[row[q]]
    if(row.length>500||atEdge(row[q]))return false
    for(const e of around(row[q]))if(!seen.has(e)&&own[e]!==p.id&&foot[e]<level-1e-4){seen.add(e);row.push(e)}
   }
   if(need>most||need>p.vol*.5)return null
   for(const e of row){const q=pools.get(own[e]);if(q&&q.vol>max(.5,p.vol*.3))return false}
   for(const e of row){const q=pools.get(own[e]);if(q){const v=q.vol;q.vol=0;drain(q);p.vol+=v;need-=v}}
   for(const e of row)if(own[e]!==p.id){own1(p,e);asked[e]=p.id;if(wetAt(p,e))p.area++}
   for(const e of row)look(p,e)
   if(need>0){p.vol+=need;sink(p,need)}else if(need<0){p.vol+=need;add(p,-need)}
   return true
  }
  // Where the still water stands higher than its edge it runs over, as over a weir.
  function runOver(p,dt){
   let all=0;const list=p.over
   for(let i=list.length-1;i>=0;i--){
    const e=list[i];e.run=0
    if(own[e.to]===p.id){list[i]=list.at(-1);list.pop();continue}
    // Under the ice only what is deeper than it runs out.
    const head=p.level-e.sill-p.ice*.9
    if(head<=.003)continue
    if(e.fresh!==false&&(e.fresh===true||time>e.fresh)){e.fresh=time+2;const is=dip(p,e.to,p.level);e.shut=is===null;if(is){if(!pools.has(p.id))return;i=min(i,list.length);continue}}
    // A dry place in the middle of standing water: no drop comes to rest there, so it gets a water of its own, which rises
    // until both are one.
    if(e.shut&&own[e.to]<0&&head>.05&&foot[e.to]>=e.sill-.02)pool(e.to)
    const q=pools.get(own[e.to])
    if(q&&q.level>e.sill-.02){
     if(abs(q.level-p.level)<.03){list[i]=list.at(-1);list.pop();join(p,q);return}
     if(q.level>p.level)continue
     // Under water the levels meet by themselves.
     const f=min(1.7*head**1.5*dt,p.vol*.2,(p.level-q.level)*.3*min(p.area,q.area));if(f>0){sink(p,f);add(q,f)}
     if(!pools.has(p.id)||!pools.has(q.id))return
     continue
    }
    e.run=1.7*head**1.5;all+=e.run
   }
   if(!all)return
   const most=max(...list.map(e=>e.run?p.level-e.sill-p.ice*.9:0)),f=min(all*dt,most*max(1,p.area)*.25,p.vol*.3)
   p.due+=f;sink(p,f)
   if(!pools.has(p.id)){return}
   while(p.due>=grain){
    let r=random()*all,e=null;for(const q of list)if(q.run){e=q;r-=q.run;if(r<=0)break}
    p.due-=grain
    const a=e.from%NN,b=e.to%NN,dx=b%N-a%N,dz=floor(b/N)-floor(a/N),head=max(.01,p.level-e.sill),s=min(4,sqrt(G*head))
    const w=(random()-.5)*.9
    drop(A0+b%N-dx*.35+dz*w,max(foot[e.to],e.sill+head*.3),A0+floor(b/N)-dz*.35+dx*w,dx*s,dz*s,grain,e.to>=NN||under[b]?1:0)
   }
  }
  function drop(x,y,z,u,w,v,inn,thin=0){
   v+=spare;spare=0
   if(n>=CAP){// No place for one more: the volume goes to another drop.
    const i=floor(random()*n);vol[i]+=v;return}
   px[n]=x;py[n]=y;pz[n]=z;vx[n]=u;vz[n]=w;vy[n]=0;vol[n]=v;cave[n]=inn;calm[n]=0;fly[n]=0;deep[n]=.03;foam[n]=0;film[n]=thin;seen[n]=1-thin;name[n]=++born;n++
  }
  function kill(i){
   n--
   if(i===n)return
   for(const a of [px,py,pz,vx,vy,vz,vol,cave,calm,fly,deep,foam,name,seen,film])a[i]=a[n]
  }
  // The ground under a drop: its height and how it goes up along x and z.
  let gh=0,gx=0,gz=0,gk=0
  function ground(x,y,z,inn){
   const a=max(0,min(N-1.001,x-A0)),b=max(0,min(N-1.001,z-A0)),i=floor(a),j=floor(b),u=a-i,w=b-j,k=j*N+i
   gk=round(b)*N+round(a)
   if(!inn){const p=surf[k],q=surf[k+1],r=surf[k+N],s=surf[k+N+1];gx=(q-p)*(1-w)+(s-r)*w;gz=(r-p)*(1-u)+(s-q)*u;gh=(p*(1-u)+q*u)*(1-w)+(r*(1-u)+s*u)*w;return}
   for(let c=0;c<4;c++){const o=k+(c&1)+(c>>1)*N,f=foot[NN+o];side[c]=f===f?f:under[o]||surf[o]<y+.6?surf[o]:y+1.2}
   const [p,q,r,s]=side;gx=(q-p)*(1-w)+(s-r)*w;gz=(r-p)*(1-u)+(s-q)*u;gh=(p*(1-u)+q*u)*(1-w)+(r*(1-u)+s*u)*w
  }
  const placeOf=(k,inn)=>inn&&foot[NN+k]===foot[NN+k]?NN+k:k
  // How deep the drops stand together, and how they push each other: from the deep places to the thin ones.
  const CW=Math.ceil((N-1)/REACH)+1,first=new Int32Array(CW*CW+1),order=new Int32Array(CAP),cellOf=new Int32Array(CAP)
  function crowd(){
   first.fill(0)
   for(let i=0;i<n;i++){const c=max(0,min(CW-1,floor((pz[i]-A0)/REACH)))*CW+max(0,min(CW-1,floor((px[i]-A0)/REACH)));cellOf[i]=c;first[c+1]++}
   for(let c=0;c<CW*CW;c++)first[c+1]+=first[c]
   for(let i=n-1;i>=0;i--)order[--first[cellOf[i]+1]]=i
   // first[c+1] is now where cell c begins.
   for(let i=0;i<n;i++){deep[i]=vol[i]*SPIKE;ax[i]=az[i]=sx[i]=sz[i]=0}
   for(let i=0;i<n;i++){
    if(fly[i])continue
    const c=cellOf[i],ci=c%CW,cj=(c-ci)/CW
    for(let b=0;b<2;b++)for(let a=b?-1:0;a<2;a++){
     const u=ci+a,w=cj+b;if(u<0||u>=CW||w>=CW)continue
     const d=w*CW+u,end=d+2<=CW*CW?first[d+2]:n
     for(let q=first[d+1];q<end;q++){
      const j=order[q]
      if(d===c&&j<=i||fly[j])continue
      const x=px[i]-px[j],z=pz[i]-pz[j],r2=x*x+z*z
      if(r2>=REACH*REACH||abs(py[i]-py[j])>1)continue
      const r=sqrt(r2)+1e-4,t=1-r/REACH,w1=SPIKE*t*t,g=2*SPIKE*t/REACH/r
      deep[i]+=vol[j]*w1;deep[j]+=vol[i]*w1
      ax[i]+=vol[j]*g*x;az[i]+=vol[j]*g*z;ax[j]-=vol[i]*g*x;az[j]-=vol[i]*g*z
      const du=vx[j]-vx[i],dw=vz[j]-vz[i]
      sx[i]+=vol[j]*w1*du;sz[i]+=vol[j]*w1*dw;sx[j]-=vol[i]*w1*du;sz[j]-=vol[i]*w1*dw
     }
    }
   }
  }
  // The place where a drop that has stopped would gather: the bottom of the hollow it is in, if that is near.
  function bottom(o){
   for(let s=0;s<7;s++){
    const p=pools.get(own[o]);if(p&&p.level>foot[o])return o
    let b=o;for(const q of around(o))if(foot[q]<foot[b]-1e-5)b=q
    if(b===o)return atEdge(o)?-1:o
    o=b
   }
   return -1
  }
  function roll(dt){
   crowd();fast=0
   for(let i=0;i<n;i++)if(film[i])seen[i]+=(max(0,min(1,(deep[i]/(vol[i]*SPIKE+1e-9)-1.25)*.8))-seen[i])*min(1,dt*1.5)
   for(let i=n-1;i>=0;i--){
    let x=px[i],y=py[i],z=pz[i],u=vx[i],w=vz[i]
    ground(x,y,z,cave[i])
    let p=pools.get(own[placeOf(gk,cave[i])]),wet=p&&p.level>gh
    if(!fly[i]){
     const steep=wet?0:G/(1+gx*gx+gz*gz),e=max(deep[i],.02)
     u+=dt*(G*ax[i]-steep*gx);w+=dt*(G*az[i]-steep*gz)
     const k=min(1,STICK*dt*20)/max(deep[i],1e-4);u+=sx[i]*k;w+=sz[i]*k
     const s=hypot(u,w),rub=1+dt*(wet?.35:G*ROUGH*s/(e*Math.cbrt(e))+.02);u/=rub;w/=rub
    }
    let s=hypot(u,w);if(s>9){u*=9/s;w*=9/s;s=9}
    if(s>fast)fast=s
    // How fast it goes down with the ground: over an edge it flies on.
    const fall=fly[i]?vy[i]:min(0,u*gx+w*gz)
    let nx=x+u*dt,nz=z+w*dt
    if(nx<A0+1||nz<A0+1||nx>A0+N-2||nz>A0+N-2){gone+=vol[i];kill(i);continue}
    ground(nx,y,nz,cave[i])
    // From the light into a tunnel and back.
    let inn=under[gk]?1:cave[i]&&foot[NN+gk]===foot[NN+gk]?1:0
    if(inn!==cave[i]){ground(nx,y,nz,inn);if(gh>y+.9){inn=cave[i];ground(nx,y,nz,inn)}}
    if(gh>y+.25+s*dt*1.5){
     // A wall: it goes along it.
     const l=hypot(gx,gz)||1,a=gx/l,b=gz/l,into=u*a+w*b;if(into>0){u-=1.1*into*a;w-=1.1*into*b}
     nx=x;nz=z;ground(x,y,z,cave[i]);inn=cave[i]
    }
    cave[i]=inn
    const air=y+fall*dt-G*dt*dt/2
    p=pools.get(own[placeOf(gk,inn)]);wet=p&&p.level>gh
    const floorY=wet?p.level:gh
    if(air>floorY+.06){fly[i]=1;vy[i]=fall-G*dt;y=air;foam[i]=min(1,foam[i]+dt*1.5)}
    else{
     if(fly[i]){foam[i]=max(foam[i],min(1,-fall/5));fly[i]=0
      // The fall turns into spreading.
      const k=min(1.5,-fall*.3),t=random()*2*PI;u=u*.6+k*Math.cos(t);w=w*.6+k*Math.sin(t)}
     vy[i]=0;y=floorY
     foam[i]+=((s-1.6)/3-foam[i])*min(1,dt*1.2);if(foam[i]<0)foam[i]=0
    }
    px[i]=nx;py[i]=y;pz[i]=nz;vx[i]=u;vz[i]=w
    if(fly[i])continue
    if(wet){
     const d=p.level-gh
     if(d>.3||s<.25&&d>.02||s<.05){add(p,vol[i]);kill(i);continue}
    }
    if(s<STILL){
     if((calm[i]+=dt)>.7){
      calm[i]=.3
      const o=bottom(placeOf(gk,inn))
      if(o>=0){const q=pools.get(own[o])||pool(o);add(q,vol[i]);kill(i);continue}
     }
    }else calm[i]=0
    const v=heat<0?0:vol[i]*DRINK*(thirst?thirst[gk]:1)/max(.03,deep[i])*dt;gone+=min(v,vol[i]);vol[i]-=v
    if(vol[i]<2e-4){gone+=max(0,vol[i]);kill(i)}
   }
  }
  function give(x,y,z,flow,q,dt){
   ground(x,y??0,z,0)
   const k=gk,inn=under[k]||y!==undefined&&y!==null&&foot[NN+k]===foot[NN+k]&&y<surf[k]-.6?1:0
   came+=flow*dt
   const p=pools.get(own[placeOf(k,inn)])
   if(p&&p.level>foot[placeOf(k,inn)]+.3){add(p,flow*dt);return q}
   q+=flow*dt
   while(q>=grain){
    q-=grain;const t=random()*2*PI,r=.15+.35*random(),s=.35+.5*random()
    ground(x+r*Math.cos(t),y??0,z+r*Math.sin(t),inn);drop(x+r*Math.cos(t),gh,z+r*Math.sin(t),s*Math.cos(t),s*Math.sin(t),grain,inn)
   }
   return q
  }
  let wetSky=false
  function step(rain,most=.1){
   wetSky=rain>WEAK
   const dt=max(.02,min(most,.45*REACH/max(1,fast+1.2)))
   // As many drops as a phone can carry: the more water comes, the bigger they are.
   let flow=tap?tap[3]:0;for(const q of springs)flow+=q[3]
   if(rain>WEAK)flow+=(rain-WEAK)/3.6e6*N*N
   flow+=melting
   const aim=min(.4,max(.002,flow*110/FULL))*max(1,(n/FULL)**3);grain+=(aim-grain)*min(1,dt*.5)
   springs.forEach(([x,y,z,flow],i)=>{due[i]=give(x,y,z,flow,due[i],dt)})
   if(tap)tapDue=give(...tap,tapDue,dt)
   if(rain>WEAK){
    const flow=(rain-WEAK)/3.6e6*(N-20)**2;shower+=flow*dt;came+=flow*dt
    const v=max(grain,.02)
    while(shower>v){shower-=v;const i=10+floor(random()*(N-20)),j=10+floor(random()*(N-20)),k=j*N+i,p=pools.get(own[k]);if(p&&p.level>foot[k])add(p,v);else drop(A0+i,surf[k],A0+j,0,0,v,under[k],1)}
   }
   if(melting>0){
    const part=min(1,dt*2),v=max(grain,.02);let out=0
    for(let c=0;c<owed.length;c++){
     let w=owed[c];if(!w)continue
     w=w<1e-6?w:w*part;owed[c]-=w;out+=w;crumb+=w
     while(crumb>v){
      crumb-=v
      const i=max(2,min(N-3,c%CELLS*CELL+floor(random()*CELL))),j=max(2,min(N-3,floor(c/CELLS)*CELL+floor(random()*CELL))),k=j*N+i,p=pools.get(own[k])
      if(p&&p.level>foot[k])add(p,v);else drop(A0+i+random()*.8-.4,surf[k],A0+j+random()*.8-.4,0,0,v,under[k],1)
     }
    }
    came+=out;melting=out/dt;if(out<1e-7)melting=0
   }
   roll(dt)
   for(const p of [...pools.values()]){
    if(!pools.has(p.id))continue
    // Under the open sky it freezes, in a tunnel it does not. Frozen earth does not drink.
    p.ice=p.sky*2<p.places.length?0:frost(p.ice,heat,dt,rain>0)
    const v=heat<0?0:min(p.vol,DRINK*p.area*p.drink/p.places.length*dt);gone+=v;sink(p,v)
    if(pools.has(p.id))runOver(p,dt)
   }
   time+=dt
  }
  // A still water made anew on the places that it had.
  function refill(row,v,ice){
   row.sort((a,b)=>foot[a]-foot[b])
   const fresh={id:++number,low:1e9,level:foot[row[0]],base:foot[row[0]]-8,floors:new Int16Array(BINS),roofs:new Int16Array(BINS),area:0,vol:0,places:[],edge:[],over:[],due:0,drink:0,ice,sky:0}
   pools.set(fresh.id,fresh)
   for(const e of row)if(own[e]<0){own1(fresh,e);asked[e]=fresh.id}
   fresh.area=row.reduce((a,e)=>a+(wetAt(fresh,e)?1:0),0);add(fresh,v)
   if(pools.has(fresh.id))for(const e of row)look(fresh,e)
  }
  // Somebody has dug: the water stays where it was, and goes on from there.
  // move: the square itself has gone so many metres along x and z; what is left outside is gone.
  function dig(q){
   const old=[...pools.values()];let was=foot
   if(q.move){
    const [u,w]=q.move,to=o=>{const k=o%NN,i=k%N-u,j=floor(k/N)-w;return i<1||j<1||i>=N-1||j>=N-1?-1:j*N+i+(o-k)}
    was=new Float32Array(2*NN).fill(NaN)
    for(let o=0;o<2*NN;o++){const t=to(o);if(t>=0)was[t]=foot[o]}
    for(const p of old){
     let out=0;const mine=[]
     for(const o of p.places){const t=to(o);if(t>=0)mine.push(t);else out+=max(0,min(p.level,top[o])-foot[o])}
     if(!mine.length)out=p.vol+p.due
     p.places=mine;out=min(out,p.vol+p.due);p.vol-=out;gone+=out
    }
    for(let i=n-1;i>=0;i--){px[i]-=u;pz[i]-=w;if(px[i]<A0+1||pz[i]<A0+1||px[i]>A0+N-2||pz[i]>A0+N-2){gone+=vol[i];kill(i)}}
   }
   lay(q);mark=null;calm_=0
   own.fill(-1);asked.fill(-1);pools.clear()
   for(const p of old){
    const mine=new Set(p.places.filter(o=>was[o]<p.level)),level=p.level
    let left=p.vol+p.due
    for(const o of mine){
     if(own[o]>=0)continue
     if(!(foot[o]===foot[o])){mine.delete(o);continue}
     const row=[o],seen=new Set(row);let v=0
     for(let e=0;e<row.length;e++){v+=max(0,min(level,top[row[e]])-was[row[e]]);mine.delete(row[e]);for(const a of around(row[e]))if(mine.has(a)&&!seen.has(a)&&max(foot[a],foot[row[e]])<level){seen.add(a);row.push(a)}}
     v=min(left,v);left-=v
     if(v<.001)continue
     refill(row,v,p.ice)
    }
    // What had no place any more goes away as drops.
    if(left>.01&&p.places.length){const o=p.places[0]%NN;for(let i=0;i<20;i++)drop(A0+o%N+random()-.5,surf[o],A0+floor(o/N)+random()-.5,0,0,left/20,0)}
   }
   for(let i=0;i<n;i++){ground(px[i],py[i],pz[i],cave[i]);if(py[i]<gh)py[i]=gh}
  }
  // Does the water stay as it is? Then as much goes away as comes. How many times in a row this was so; for water without
  // springs it is enough that nothing runs any more.
  let mark=null,calm_=0
  function settled(){
   if(tap||melting>0||wetSky){mark=null;return calm_=0}
   const flow=springs.reduce((a,q)=>a+q[3],0)
   if(!flow){mark=null;return calm_=n?0:9}
   // The number of drops goes up and down by itself for ever, so it tells nothing. What tells: the still water keeps its
   // volume, and nothing runs where it was dry before.
   let still=0;for(const p of pools.values())still+=p.vol
   if(!mark){mark={time,still,at:time,seen:new Uint8Array(6561),fresh:0,all:0};return calm_=0}
   for(let i=0;i<n;i++){const c=floor((pz[i]-A0)/4)*81+floor((px[i]-A0)/4);if(mark.seen[c]<9&&++mark.seen[c]===9){mark.fresh++;mark.all++}}
   const passed=time-mark.at
   if(passed>8){
    if(abs(still-mark.still)>.35*flow*passed+1e-3||mark.fresh>2+mark.all*.02)mark.time=time
    mark.at=time;mark.still=still;mark.fresh=0
   }
   const quiet=time-mark.time
   // The water on the way has to be that of the same spring: as long as it takes to get through, no less.
   const way=min(240,max(30,1.1*(total()-still)/flow))
   return calm_=quiet<way?0:quiet<way+20?1:2
  }
  // Only the frost, for water that is asleep.
  function doze(dt,rain){for(const p of pools.values())p.ice=p.sky*2<p.places.length?0:frost(p.ice,heat,dt,rain)}
  // The water in a few numbers, and the same water made of them again: of still water its places by rows and its volume.
  function keep(){
   const v=new Int16Array(n*6);let k=0
   for(let i=0;i<n;i++){if(fly[i])continue;v[k++]=round(px[i]*100);v[k++]=round(pz[i]*100);v[k++]=round(vx[i]*1000);v[k++]=round(vz[i]*1000);v[k++]=round(min(3.2,vol[i])*1e4);v[k++]=cave[i]|film[i]<<1}
   const list=[];for(const p of pools.values()){if(p.vol<.005)continue;const rows=[];for(const o of p.places.slice().sort((a,b)=>a-b)){if(rows.length&&rows.at(-2)+rows.at(-1)===o)rows[rows.length-1]++;else rows.push(o,1)}list.push([+(p.vol+p.due).toFixed(4),+p.ice.toFixed(4),rows])}
   return {pools:list,drops:v.slice(0,k),grain}
  }
  function restore(q){
   grain=q.grain||grain
   for(const [v,ice,rows] of q.pools){const row=[];for(let i=0;i<rows.length;i+=2)for(let e=0;e<rows[i+1];e++){const o=rows[i]+e;if(foot[o]===foot[o]&&own[o]<0)row.push(o)}if(!row.length||!(v>0))continue;refill(row,v,ice||0);came+=v}
   const d=q.drops||[]
   for(let i=0;i<d.length;i+=6){
    const x=d[i]/100,z=d[i+1]/100,inn=d[i+5]&1;if(!(abs(x)<158&&abs(z)<158))continue
    const k=round(z-A0)*N+round(x-A0);ground(x,inn?foot[NN+k]:0,z,inn);if(!(gh===gh))continue
    const v=d[i+4]/1e4;drop(x,gh,z,d[i+2]/1000,d[i+3]/1000,v,inn,d[i+5]>>1&1);came+=v
   }
  }
  const total=()=>{let s=shower+tapDue+spare+crumb;for(let i=0;i<n;i++)s+=vol[i];for(const p of pools.values())s+=p.vol+p.due;for(const d of due)s+=d;return s}
  function news(){
   const v=new Float32Array(n*9)
   for(let i=0,k=0;i<n;i++,k+=9){v[k]=px[i];v[k+1]=py[i];v[k+2]=pz[i];v[k+3]=vx[i];v[k+4]=vz[i];v[k+5]=vol[i]*max(.004,seen[i]*seen[i]);v[k+6]=name[i]%1e6;v[k+7]=fly[i]?vy[i]-10:cave[i]&&!under[max(0,min(N-1,round(pz[i]-A0)))*N+max(0,min(N-1,round(px[i]-A0)))]?1:0;v[k+8]=foam[i]*seen[i]}
   const list=[]
   for(const p of pools.values()){const fresh=p.told!==p.places.length;p.told=p.places.length;list.push({id:p.id,level:p.level,area:p.area,vol:p.vol,ice:p.ice,...fresh&&{places:Int32Array.from(p.places)}})}
   return {drops:v,pools:list}
  }
  return {step,settled,doze,keep,restore,weather(t){heat=t},thaw(w){for(let c=0;c<w.length;c++)owed[c]+=w[c];melting=max(melting,1e-6)},news,dig,total,pour(t){if(!t!==!tap)tapDue=t?tapDue:0;tap=t},aim(list){springs=list;while(due.length<list.length)due.push(0)},pools,get time(){return time},get count(){return n},get came(){return came},get gone(){return gone},get grain(){return grain},places:[px,py,pz]}
 }
 return {make,frost,N,A0,REACH}
})()
if(typeof importScripts==='function'){
 let water=null
 onmessage=({data:m})=>{
  if(m.land){
   if(water&&!m.saved){water.dig(m);water.aim(m.springs)}else{water=VillageDrops.make(m);if(m.saved)try{water.restore(m.saved)}catch{}}
   postMessage({ready:m.id});return
  }
  if(!water)return
  if(m.doze){water.weather(m.heat);water.doze(m.doze,m.wet);const q=water.news();postMessage({time:water.time,ran:0,took:0,asleep:true,pools:q.pools});return}
  water.pour(m.tap)
  if(m.thaw)water.thaw(m.thaw)
  water.weather(m.heat??10)
  const start=performance.now(),from=water.time,until=from+m.seconds
  while(water.time<until-.01&&performance.now()-start<m.most)water.step(m.rain,min1(until-water.time))
  const q=water.news();postMessage({time:water.time,ran:water.time-from,took:performance.now()-start,calm:water.settled(),...m.keep&&{kept:water.keep()},...q},[q.drops.buffer])
 }
 const min1=v=>Math.min(.1,Math.max(.02,v))
}
