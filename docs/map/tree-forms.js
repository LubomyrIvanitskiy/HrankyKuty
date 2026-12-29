// Trees with a name: the shape, size and leaf colour of each kind.
// A tree is an object of the village: {id,type:'tree',species,height,width,at,life}.
globalThis.TreeForms=(()=>{
 // height and width in metres are usual for a grown tree. bottom: where the crown begins.
 // out: crown radius at u=0…1 from its bottom to its top. leaf: how big one cluster is. trunk: colour.
 const kinds={
  oak:{name:'Дуб',height:18,width:15,bottom:.24,n:26,leaf:.36,tone:1,girth:1.5,out:u=>Math.sqrt(Math.max(0,1-(1.75*u-.72)**2*.92)),trunk:[.24,.19,.14]},
  linden:{name:'Липа',height:17,width:10,bottom:.2,n:22,leaf:.4,tone:2,girth:1,out:u=>Math.sqrt(Math.max(0,1-(1.9*u-.75)**2*.75)),trunk:[.25,.21,.17]},
  walnut:{name:'Горіх',height:11,width:11,bottom:.27,n:20,leaf:.4,tone:3,girth:1,out:u=>Math.sqrt(Math.max(0,1-(1.8*u-.7)**2*.85)),trunk:[.36,.33,.29]},
  poplar:{name:'Тополя',height:24,width:4,bottom:.07,n:24,leaf:.62,tone:4,girth:.7,out:u=>Math.min(1,.55+2.2*u)*(1-.82*u*u*u),trunk:[.33,.31,.26]},
  willow:{name:'Верба',height:11,width:11,bottom:.3,n:18,leaf:.33,tone:5,girth:1.6,hang:true,out:u=>Math.sqrt(Math.max(0,1-(1.5*u-.45)**2*.85)),trunk:[.29,.24,.18]},
  birch:{name:'Береза',height:16,width:6.5,bottom:.28,n:20,leaf:.38,tone:6,girth:.55,out:u=>(.62+.9*u)*Math.sqrt(1-.9*u),trunk:[.8,.79,.75]},
  fruit:{name:'Плодове',height:5,width:5,bottom:.3,n:12,leaf:.45,tone:7,girth:.8,out:u=>Math.sqrt(Math.max(0,1-(1.8*u-.75)**2*.8)),trunk:[.29,.23,.18]},
  spruce:{name:'Ялина',height:17,width:7,bottom:.06,n:34,leaf:.3,tone:8,girth:.6,evergreen:true,out:u=>1.04-u,trunk:[.27,.19,.13]}
 }
 const order=['walnut','fruit','poplar','willow','birch','linden','spruce','oak']
 const noise=(i,seed)=>{const n=Math.sin(i*127.1+seed*311.7+7.3)*43758.5453;return n-Math.floor(n)}
 // A leaf cluster faces the camera. Its third number carries light and, in steps of 4, the colour.
 function cluster(v,x,y,z,r,light,tone){
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])v.push(x,y,z,s,t,Math.min(3.9,light)+4*tone,-10-r)
 }
 // Two crossed strips from a to b, thinner at the end.
 function limb(v,a,b,w,end,rgb,tall){
  for(const [dx,dz] of [[1,0],[0,1]]){
   const p=(q,k,light)=>[q[0]+dx*k,q[1],q[2]+dz*k,rgb[0]*light,rgb[1]*light,rgb[2]*light,tall]
   const A=p(a,-w,.72),B=p(a,w,1.12),C=p(b,end,1.08),D=p(b,-end,.75)
   v.push(...A,...B,...C,...A,...C,...D)
  }
 }
 function build(v,{x,y,z,height:h,width,species,seed=.5,leafless=false,detail=1}){
  const k=kinds[species]||kinds.linden,R=width/2,bare=leafless&&!k.evergreen
  const girth=Math.min(.62,(.045+h*.0135)*k.girth),top=k.evergreen||species==='poplar'?.97:.8
  const lean=(seed-.5)*.05*h
  const axis=t=>[x+lean*t*t,y+h*t,z+lean*.4*t]
  limb(v,[x,y-.4,z],axis(top*.55),girth,girth*.62,k.trunk,1)
  limb(v,axis(top*.5),axis(top),girth*.66,girth*.12,k.trunk,1)
  const n=Math.max(6,Math.round(k.n*detail))
  for(let i=0;i<n;i++){
   const u=(i+.35+.3*noise(i,seed))/n,q=noise(i+31,seed),a=i*2.39996+seed*6.28
   const wide=R*k.out(u),c=Math.cos(a),s=Math.sin(a)
   const size=k.evergreen?wide*.52+R*.12:species==='poplar'?wide*k.leaf+R*.2:R*k.leaf*(.82+.4*q)
   const off=Math.max(0,wide-size*.72)*(i%4===3?.35:.82+.18*q)
   const t=k.bottom+(1-k.bottom)*u,base=axis(Math.min(t,top))
   const p=[base[0]+c*off,Math.max(y+size*.7,Math.min(y+h*1.03-size,y+h*t-(k.evergreen?wide*.22:0))),base[2]+s*off]
   if(bare||detail>=1&&i%2===0&&!k.evergreen){
    const from=axis(Math.max(k.bottom*.7,t-(species==='poplar'?.16:.24)))
    limb(v,from,p,girth*(.42-.25*u),girth*.07,bare?k.trunk:k.trunk.map(q=>q*.8),1)
    if(bare)for(const turn of [-.6,.55]){
     const b=a+turn,f=[from[0]+(p[0]-from[0])*.55,from[1]+(p[1]-from[1])*.55,from[2]+(p[2]-from[2])*.55]
     const drop=k.hang?-h*.16:h*.09
     limb(v,f,[f[0]+Math.cos(b)*R*.42,f[1]+drop+h*.03*q,f[2]+Math.sin(b)*R*.42],girth*.16,girth*.04,k.trunk,1)
    }
   }
   if(bare)continue
   // Lit from above, darker inside and below.
   const light=.56+.56*u+.2*q-.13*c+(k.evergreen?-.1:0)
   cluster(v,p[0],p[1],p[2],size,light,k.tone)
   if(k.hang&&u<.75)for(let j=1;j<4;j++)
    cluster(v,p[0]+c*size*.16*j,Math.max(y+size*.5,p[1]-size*.78*j),p[2]+s*size*.16*j,size*(.8-.08*j),light-.08*j,k.tone)
  }
  const cap=R*(species==='poplar'?.4:k.leaf*.8),tip=axis(1)
  if(!bare&&!k.evergreen)cluster(v,tip[0],y+h*1.03-cap,tip[2],cap,1.2,k.tone)
  return v
 }
 return {kinds,order,build}
})()
