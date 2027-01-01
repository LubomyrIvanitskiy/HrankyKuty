import {walkup,blockType} from './housing.js?v=yard3'
// Street survey, between the gymnasium and the music school. The road only
// selects nearby OSM footprints. Geometry stays in surveyed world coordinates.
// Facade studies at 7:50 (flats) and 8:35 (old block). Unseen elevations,
// individual window replacements and roof details are architectural estimates.
const {abs,min,max,hypot,round}=Math
const street=[[-2539,344],[-2597,277],[-2782,435],[-2821,390],[-2855,419],[-2839,560],[-2788,539]]
function distance(x,z){
 let best=Infinity
 for(let i=1;i<street.length;i++){
  const [a,b]=street[i-1],dx=street[i][0]-a,dz=street[i][1]-b
  const t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  best=min(best,hypot(x-a-t*dx,z-b-t*dz))
 }
 return best
}
export function betweenId([kind,cls,height,base,p,id]){
 if(kind!=='b'||id||base>0||!p?.length||p[0][0]<-2980||p[0][0]>-2430||p[0][1]<175||p[0][1]>645)return
 let x=0,z=0,area=0
 for(let i=0;i<p.length;i++){
  const [a,b]=p[i],[u,v]=p[(i+1)%p.length],w=a*v-b*u
  area+=w;x+=(a+u)*w;z+=(b+v)*w
 }
 if(abs(area)<330||abs(area)>3600)return
 x/=3*area;z/=3*area
 const local=blockType(x,z)
 if(local>=0)return "between:walkup:"+local
 if(hypot(x+2580,z-370)<32||hypot(x+2877,z-531)<24)return
 // Right of the northbound camera at 8:35. The estimated centre is
 // not a cadastral address. The tile boundary runs through this strip.
 if(hypot(x+2811,z-465)<29&&x>-2840&&height<14)return 'between:old:3'
 if(distance(x,z)>49||height>27||height>0&&height<4)return
 if(abs(area)<490&&height<7)return
 return 'between:flats:'+(height>6?max(2,round(height/3.05)):abs(area)>840?5:3)
}

// Fold the roof along its ridge and hips. Clip each triangle of the actual
// footprint to the four roof planes so a recess never gets roofed over.
function hip(p,e,y,tri,fill){
 const {x,z,dx,dz}=e
 const loc=([u,v])=>[(u-x)*dx+(v-z)*dz,(v-z)*dx-(u-x)*dz]
 const q=p.map(loc),us=q.map(a=>a[0]),vs=q.map(a=>a[1])
 const l=min(...us),r=max(...us),b=min(...vs),t=max(...vs)
 const pitch=min(.27,4.1/min(r-l,t-b))
 const planes=[([a])=>a-l,([a])=>r-a,([,a])=>a-b,([,a])=>t-a]
 fill(p,(a,c,d)=>{
  for(let i=0;i<4;i++){
   const h=planes[i]
   let poly=[loc(a),loc(c),loc(d)]
   for(const g of planes){
    if(h===g||!poly.length)continue
    const cut=[]
    let A=poly[poly.length-1],u=h(A)-g(A)
    for(const B of poly){
     const v=h(B)-g(B)
     if(u*v<0)cut.push(A.map((s,k)=>s+(B[k]-s)*u/(u-v)))
     if(v<=0)cut.push(B)
     A=B;u=v
    }
    poly=cut
   }
   const pts=poly.map(([a,b])=>[x+dx*a-dz*b,y+pitch*h([a,b]),z+dz*a+dx*b])
   for(let k=2;k<pts.length;k++)tri(pts[0],pts[k-1],pts[k],0x524e49,2,[.93,.75,1,.85][i])
  }
 })
}
export function between(id,p,ground,quad,tri,fill,detail=false){
 const [,type,count]=id.split(':'),old=type==='old',n=Number(count)
 const ys=p.map(([x,z])=>ground(x,z)),y=max(...ys),bottom=min(...ys)-y-1
 const storey=old?3.32:2.91,plinth=old?.64:.53,top=n*storey+plinth+(old?.65:.28)
 const edges=p.map(([x,z],i)=>{
  const [a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z)
  return {x,z,l,dx:(a-x)/l,dz:(b-z)/l}
 }).filter(e=>e.l>.04)
 if(!edges.length)return
 const major=edges.reduce((a,b)=>a.l>b.l?a:b)
 if(type==="walkup"){
  const roof=walkup(n,edges,major,y,bottom,quad,tri,detail)
  if(!detail)hip(p,major,y+roof,tri,fill)
  return
 }
 const seed=abs(round(major.x*7+major.z*3))
 const wall=old?0xd3ae77:[0xdda989,0xe0b69a,0xe5b99c,0xd8ac92][seed%4]
 const trim=old?0xf1dab3:0xe7daca,iron=0x4c5350,stone=0x837565
 if(!detail){
  if(old)hip(p,major,y+top,tri,fill)
  else{
   const roof=([a,b])=>[a,y+top,b]
   fill(p,(a,b,c)=>tri(roof(a),roof(b),roof(c),0x716f68,2))
  }
 }
 for(const {x,z,l,dx,dz} of edges){
  const at=(u,h,d)=>[x+dx*u-dz*d,y+h,z+dz*u+dx*d]
  const shade=.84+.11*abs(dx)+.05*dz
  const face=(a,b,h,H,d,c,s=1)=>quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),c,1,s*shade)
  const shelf=(a,b,h,d,D,c,s=1)=>quad(at(a,h,d),at(b,h,d),at(b,h,D),at(a,h,D),c,1,s*shade)
  const side=(a,h,H,d,D,c)=>quad(at(a,h,d),at(a,H,d),at(a,H,D),at(a,h,D),c,1,.74*shade)
  const ledge=(a,b,h,H,d,c)=>{
   face(a,b,h,H,d,c);shelf(a,b,H,0,d,c);shelf(a,b,h,0,d,c,.62)
   side(a,h,H,0,d,c);side(b,h,H,0,d,c)
  }
  const cut=abs(x+2817.54)<.01&&abs(dx)<.001
  if(!detail){
   face(0,l,bottom,top,0,wall)
   if(cut)continue
   face(0,l,bottom,plinth,.033,stone)
   face(0,l,top-.38,top,.015,old?0xac744d:0xb38c76)
   ledge(-.07,l+.07,top-.2,top,old?.32:.17,old?trim:0x86857e)
   if(old)ledge(-.07,l+.07,plinth+storey*2-.08,plinth+storey*2+.1,.21,trim)
   continue
  }
  if(cut||l<2.5)continue
  // Chimney stacks on the long elevations, only where the inset lies
  // inside the building (some footprints have narrow side returns).
  if(l>15&&abs(dx*major.dx+dz*major.dz)>.96){
   for(let a=4;a<l-2;a+=12){
    const [u,,v]=at(a,top,-2.5)
    let inside=false
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const [x1,z1]=p[i],[x2,z2]=p[j]
     if((z1>v)!==(z2>v)&&u<x1+(v-z1)*(x2-x1)/(z2-z1))inside=!inside
    }
    if(!inside)continue
    const h=top+(old?1.52:.92),c=old?0xa16f52:0x978e7d
    for(const d of [-2.82,-2.18]){
     face(a-.51,a+.51,top,h,d,c)
     face(a-.57,a+.57,h,h+.12,d,iron)
    }
    for(const b of [a-.51,a+.51])side(b,top,h,-2.82,-2.18,c)
    shelf(a-.57,a+.57,h+.12,-2.87,-2.13,iron)
   }
  }
  const long=abs(dx*major.dx+dz*major.dz)>.8
  const bays=old&&l>(long?21:12)?(long?10:6):max(1,round(l/(old?3.15:3.34)))
  const pitch=l/bays
  const courtyard=distance(x+l*dx*.5,z+l*dz*.5)<distance(x+l*dx*.5-2*dz,z+l*dz*.5+2*dx)
  const entry=l>=11&&long&&(courtyard||old&&l===major.l)
  const belt=plinth+storey*2
  face(0,l,plinth,plinth+.09,.065,trim)
  face(0,l,top-.24,top-.19,.34,iron)
  if(old){
   face(0,l,belt-.32,belt-.08,.03,0xb87d54)
   face(0,l,belt-.19,belt-.12,.065,trim)
   face(0,l,top-.54,top-.47,.06,trim)
   for(const a of [0,l-.33])ledge(a,a+.33,plinth+.09,top-.4,.08,trim)
   if(bays>=6)for(const t of [-1,1])for(const k of [-1,1]){
    const m=l/2+t*pitch+k*.17
    for(const [h,H] of [[plinth+.1,belt-.11],[belt+.11,top-.46]]){
     ledge(m-.105,m+.105,h,H,.115,trim)
     face(m-.15,m+.15,H-.18,H,.155,0xead1a6)
    }
   }
   for(let a=.46;a<l-.4;a+=1.07)face(a,a+.16,top-.39,top-.25,.08,trim)
  }
  // Zinc drains, collars, and a horizontal utility run over the plinth.
  if(l>7)for(const m of [.48,l-.48]){
   face(m-.065,m+.065,.28,top-.19,.17,iron)
   face(m-.045,m+.01,.28,top-.19,.18,0xaba49a)
   for(let h=.63;h<top-.3;h+=storey)face(m-.088,m+.088,h,h+.07,.2,0x575246)
  }
  if(l>8)face(.4,l-.4,3.12,3.18,.2,0xae8544)
  for(let j=0;j<bays;j++){
   const mid=(j+.5)*pitch,w=min(pitch*.305,old?.71:.85)
   const stair=entry&&(old?j===Math.floor(bays/2):j%6===2)
   const balconies=!old&&long&&bays>=5&&!stair&&(j%6===1||j%6===4)
   const a=mid-w,b=mid+w
   if(old&&j%2===0)face(mid-.21,mid+.21,top-.85,top-.63,.04,0x5a493a)
   if(!stair&&j%2===0){
    face(mid-.43,mid+.43,.12,.41,.065,0x433e37)
    for(let k=-1;k<=1;k++)face(mid+k*.22-.02,mid+k*.22+.02,.12,.41,.082,stone)
   }
   for(let k=0;k<n;k++){
    const floor=plinth+k*storey,style=(seed+17*j+7*k)%13
    if(stair&&k===0){
     const frame=old?0x67553e:0x365746
     face(a-.2,b+.2,.35,2.91,.06,trim);face(a,b,.36,2.78,.085,frame)
     for(const u of [a,mid]){
      face(u+.08,u+w-.08,.55,1.04,.1,0x37453b)
      face(u+.08,u+w-.08,1.17,2.38,.1,0x344349)
     }
     face(mid-.14,mid-.075,1.23,1.48,.12,0xe1c584)
     ledge(a-.35,b+.35,2.77,2.93,1.42,0x898476)
     for(let s=0;s<3;s++)ledge(a-.29,b+.29,.15*s,.15*(s+1),1.24-s*.31,0xaaa194)
     continue
    }
    const low=floor+(stair?-.54:.82),high=low+(old?1.77:1.49)
    const frame=old&&style%3?0xbda585:style%4?0xf0eee4:0x9a836c
    const glass=[0x465560,0x55636a,0x7c8c91,0x39464e,0x696961][style%5]
    face(a-.1,b+.1,low-.11,high+.11,.027,old?0xa66e48:0xae8670)
    face(a,b,low,high,.049,frame);face(a+.083,b-.083,low+.08,high-.08,.061,glass)
    const split=mid+(old?0:.17)
    face(split-.037,split+.037,low,high,.079,frame)
    if(old||style%2)face(a,b,high-.48,high-.415,.078,frame)
    if(old){
     face(a-.15,b+.15,high+.08,high+.18,.091,trim)
     face(a-.09,a,low,high+.08,.064,trim);face(b,b+.09,low,high+.08,.064,trim)
    }
    const sill=balconies&&k?split:a-.12
    face(sill,b+.12,low-.105,low-.015,.145,trim)
    shelf(sill,b+.12,low-.015,0,.145,trim)
    if(!balconies||!k)continue
    face(a,split,floor+.07,low+.074,.16,frame)
    face(a+.08,split-.08,floor+.16,low-.05,.17,0xbdb8aa)
    const A=a-.42,B=b+.42,h=floor+.06,H=h+1
    ledge(A,B,h-.16,h,1.09,0x99958c)
    if(style%3){
     const c=[0x969999,0xb9b7ae,0x827567][style%3===1?style%2:2]
     face(A,B,h,H,1.065,c)
     face(A,B,H,H+1.44,1.064,0x475964)
     for(const m of [A,B]){
      side(m,h,H,0,1.065,c);side(m,H,H+1.44,0,1.065,0x6c797d)
     }
     for(let m=0;m<=4;m++){
      const t=A+(B-A)*m/4
      face(t-.033,t+.033,h,H+1.44,1.08,0xd5d5cf)
     }
     face(A,B,H-.04,H+.06,1.091,0xe1dfd5)
     ledge(A-.06,B+.06,H+1.44,H+1.54,1.15,0x797976)
    }else{
     face(A,B,H-.069,H,1.085,iron)
     face(A,B,h+.09,h+.15,1.085,iron)
     for(let m=0;m<=12;m++){
      const t=A+(B-A)*m/12
      face(t-.019,t+.019,h,H,1.079,iron)
     }
     for(const m of [A,B]){
      side(m,H-.07,H,0,1.08,iron)
      for(let d=.05;d<1;d+=.22)side(m,h,H,d,d+.035,iron)
     }
    }
   }
  }
 }
}
