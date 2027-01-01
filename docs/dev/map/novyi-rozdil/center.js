import {archive} from './period.js'
// Novyi Rozdil. Local axes along a frontage, up and outwards, in metres.
const {hypot,round,min,max,abs,cos,sin,PI}=Math
function frontage(at,quad,light=1){
 const panel=(l,r,b,t,d,c)=>quad(at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),c,1,light)
 function block(l,r,b,t,f,d,c){
  panel(l,r,b,t,d,c)
  panel(l,r,b,t,f,c)
  for(const x of [l,r])quad(at(x,b,f),at(x,b,d),at(x,t,d),at(x,t,f),c,1,.76*light)
  for(const y of [b,t])quad(at(l,y,f),at(r,y,f),at(r,y,d),at(l,y,d),c,1,y===t?1:.64)
 }
 return {panel,block}
}

// White memorial, flared cross and bronze Pietà. Reference memorial.stryi.org/?p=2184
function memorial([x,z],ground,quad,tri){
 const base=ground(x,z),at=(u,h,d)=>[x-u,base+h,z-d]
 const {block,panel}=frontage(at,quad)
 const stone=0xebe8dc,bronze=0x514a3e
 block(-4,4,-1,.24,-3,3,0x88837b)
 block(-3.45,3.45,.24,.46,-2.45,2.45,0xb5aea4)
 block(-2.92,2.92,.46,1.06,-1.7,1.8,stone)
 panel(1.16,2.03,.55,.96,1.82,0x9b7842)
 block(-1.53,1.53,1.06,2.23,-.3,1.45,stone)
 // The recess has a curved soffit and a darkened rear wall.
 function slab(l,r,b,t,f,d,c){
  const a=at(l,b,d),e=at(r,b,d),g=at(t[1],t[0],d),h=at(t[2],t[0],d)
  quad(a,e,g,h,c)
  quad(at(l,b,f),at(r,b,f),at(t[1],t[0],f),at(t[2],t[0],f),c,1,.78)
  quad(a,h,at(t[2],t[0],f),at(l,b,f),c,1,.7)
  quad(e,g,at(t[1],t[0],f),at(r,b,f),c,1,.85)
 }
 slab(-2.22,2.22,1.06,[6,1.8,-1.8],-1,.04,0xbdbab0)
 for(const s of [-1,1])slab(1.38*s,2.22*s,1.06,[4.62,1.93*s,1.38*s],.04,1,stone)
 for(let i=0;i<18;i++){
  const arc=k=>[1.38*cos(k*PI/18),4.62+1.38*sin(k*PI/18)]
  const [a,b]=arc(i),[c,d]=arc(i+1)
  quad(at(a,b,1),at(c,d,1),at(c,6.23,1),at(a,6.23,1),stone)
  quad(at(a,b,1),at(c,d,1),at(c,d,.04),at(a,b,.04),0x969387)
 }
 for(const s of [-1,1])slab(1.38*s,1.93*s,4.62,[6.23,1.8*s,1.38*s],.04,1,stone)
 slab(-1.8,1.8,6.23,[13.4,1.06,-1.06],-1,1,stone)
 block(-1.06,1.06,13.39,13.46,-1,1,stone)
 function cross(radius,stem,tip,depth,col){
  for(let i=0;i<4;i++){
   const a=i*PI/2,v=(u,h,d)=>at(u*cos(a)-h*sin(a),12.62+u*sin(a)+h*cos(a),d)
   const edge=[v(-stem,0,depth),v(-tip,radius,depth),v(tip,radius,depth),v(stem,0,depth)]
   quad(...edge,col)
   const back=[v(-tip,radius,.53),v(tip,radius,.53)]
   quad(edge[1],edge[2],back[1],back[0],col,1,.89)
   for(const j of [0,1])quad(edge[j+1],back[j],v(j?stem:-stem,0,.53),edge[j*3],col,1,.68)
  }
 }
 cross(1.89,.38,1,1.32,stone)
 cross(.78,.21,.3,1.4,bronze)
 cross(.57,.13,.18,1.46,0x8d7749)
 // Individual facets on the folded robes and reclining figure.
 function oval(u,h,d,w,r,depth,tilt,c){
  const tip=at(u,h,d+depth),back=at(u,h,d-depth)
  const rim=i=>{const a=i*PI/4;return at(u+w*cos(a),h+r*sin(a)+tilt*cos(a),d)}
  for(let i=0;i<8;i++){
   tri(rim(i),rim(i+1),tip,c,1,.87+.19*sin(i*PI/4))
   tri(rim(i),rim(i+1),back,c,1,.68)
  }
 }
 oval(.1,3.09,.58,.7,1.13,.5,-.32,bronze)
 oval(-.19,4.11,.81,.26,.33,.29,-.1,0x413d36)
 for(let j=-2;j<=2;j++)oval(j*.34,2.69,.86,.42,.48,.36,-j*.12,bronze)
 oval(-.18,3.02,1.26,1.04,.28,.28,.23,0x746550)
 oval(-1.12,2.91,1.3,.23,.22,.21,.03,bronze)
 oval(.94,2.94,1.26,.23,.51,.17,-.23,0x655b4b)
}

// Red and graphite cladding with a glazed storefront, based on the local
// photo archive, rozdil.lviv.ua/fotoalbom/fotoalbom.php?id=135.
function mall({panel,block},l,main,front){
 const red=0xb43240,grey=0x51535a
 panel(0,l,4.32,7.9,.05,front?red:grey)
 for(let i=1.2;i<l;i+=1.2)panel(i-.023,i,4.32,7.9,.07,front?0x882e39:0x43454a)
 if(!front||l<4)return
 const n=round(l/1.88),w=l/n,m=l/2
 for(let i=0;i<n;i++){
  const a=i*w
  panel(a+.075,a+w-.075,.27,4.29,.09,i%4?0x476172:0x658392)
  panel(a+.075,a+w-.075,2.88,3,.11,0x303942)
 }
 block(.02,l-.02,4.16,4.36,.04,1.1,0xd3aa66)
 if(!main||l<11)return
 block(m-5.25,m+5.25,4.36,8.24,-.42,.72,grey)
 block(m-5.5,m+5.5,3.71,4.16,0,2.81,0x303640)
 for(const s of [-1,1]){
  const a=m+s*4.83
  block(a-.12,a+.12,-.42,3.71,2.24,2.48,grey)
  panel(m+2*s,m+.07*s,.06,2.97,.15,0x293741)
  panel(m+1.86*s,m+.18*s,.22,2.8,.18,0x678395)
 }
 // НОВИЙ in raised white strokes.
 const white=0xfff7eb
 for(let i=0;i<5;i++){
  const a=m-4.12+(4-i)*1.74,b=a+1.28
  panel(a,a+.23,5.22,7.01,.77,white)
  panel(b-.23,b,5.22,7.01,.77,white)
  if(i===0||i===2)panel(a,b,6,6.23,.78,white)
  if(i===1||i===2)for(const y of [5.22,6.78])panel(a,b,y,y+.23,.78,white)
  if(i>=3)for(let j=0;j<13;j++)panel(b-j*.08-.32,b-j*.08,5.22+j*.12,5.54+j*.12,.78,white)
  if(i===4)panel(a+.29,b-.29,7.2,7.38,.78,white)
 }
}

// Long masonry apartment block on Chortova Hora. The height is reported
// as over 30 m in Visnyk Rozdillia, 23 December 2022.
function apartments({panel,block},l){
 if(l<4)return
 const n=round(l/3.38),w=l/n
 for(let i=0;i<n;i++){
  const x=w*(i+.5),bay=i%6
  if(bay===3){
   panel(x-w/2,x+w/2,.6,32.45,.045,0xb89c82)
   if(l>17){
    block(x-1.79,x+1.79,32.98,34.52,-5.7,-2,0xab9987)
    block(x-1.91,x+1.91,34.52,34.7,-5.82,-1.88,0x635f59)
    block(x-1.43,x+1.43,2.8,3.07,.06,2.05,0x827467)
    panel(x-.94,x+.94,-.35,2.66,.12,0x3e4246)
    panel(x-.73,x+.73,.75,2.46,.16,0x60757b)
   }
  }
  for(let f=0;f<9;f++){
   const y=3.65+f*3.13,v=(i*7+f*13)%11
   const balcony=(bay===0||bay===5)&&l>15
   const b=y-.41,t=y+1.27,u=balcony?1.29:.88
   panel(x-u,x+u,b,t,.1,0xede9d9)
   panel(x-u+.09,x+u-.09,b+.1,t-.08,.13,v<3?0x637986:0x374956)
   panel(x-.04,x+.04,b,t,.15,0xd3cebc)
   if(balcony){
    block(x-1.41,x+1.41,y-1.11,y-.15,.02,1.04,[0xa9775a,0xc2b6a4,0x908a84,0xd6cebb][v%4])
    if(archive){
     panel(x-1.38,x+1.38,y-.94,y-.24,1.06,0xdddace)
     panel(x-1.41,x+1.41,y-.16,y+.02,1.08,0x625648)
     for(let j=-4;j<=4;j++)panel(x+j*.31-.025,x+j*.31+.025,y-.99,y,1.09,0x746964)
    }else if(v%3){
     panel(x-1.4,x+1.4,y-.15,y+1.76,1.02,0xe0ddcd)
     for(let j=-1;j<=1;j++)panel(x+.89*j-.4,x+.89*j+.4,y-.06,y+1.63,1.05,v%2?0x536976:0x738188)
    }
   }
  }
  if(!archive&&l>15&&bay!==3){
   panel(x-w*.47,x+w*.47,.38,2.58,.12,0x485b65)
   panel(x-w*.49,x+w*.49,2.59,3.3,.17,[0x465a50,0x995453,0xc09553][Math.floor(i/6)%3])
  }
 }
}

export function center(id,p,ground,quad,tri,fill){
 if(id==='freedom')return memorial(p[0],ground,quad,tri)
 const shop=id==='mall',heights=p.map(([x,z])=>ground(x,z))
 const y=max(...heights),bottom=min(...heights)-y-1,h=shop?8:33
 const roof=([x,z])=>[x,y+h,z]
 fill(p,(a,b,c)=>tri(roof(a),roof(b),roof(c),shop?0x83868a:0x777471,2))
 const edges=p.map(([x,z],i)=>{
  const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z)
  return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}
 }).filter(e=>e.l>.04)
 const main=edges.slice().sort((a,b)=>b.l*(1+b.dx)-a.l*(1+a.dx))[0]
 for(const edge of edges){
  const {x,z,l,dx,dz}=edge
  const at=(u,b,d)=>[x+dx*u-dz*d,y+b,z+dz*u+dx*d]
  const face=frontage(at,quad,.8+.19*abs(dx))
  face.panel(0,l,bottom,h,0,shop?0x7c7c78:archive?0xe1daca:0xd6c4a7)
  face.panel(0,l,bottom,.46,.035,0x746958)
  face.block(0,l,h-.18,h+.16,-.29,.15,shop?0x44464a:0x93897c)
  if(shop)mall(face,l,edge===main,edge===main||dx>.3||dz>.6)
  else apartments(face,l)
 }
}

