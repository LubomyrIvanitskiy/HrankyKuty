// 0XEWjqNRf7g, 02:51–02:56. Relative placement is illustrative, not surveyed.
export function stadium80(pt,quad){
 const bone=0xe6dbbf,iron=0x434a48,red=0x963e32,blue=0x447477
 function frame(u,v){
  const y=pt(u,v)[1],p=(x,z,h)=>{const a=pt(u+x*.8+z*.6,v-x*.6+z*.8);a[1]=y+h;return a}
  function box(x,z,h,w,d,b,col){
   const base=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(x+i*w/2,z+j*d/2,h))
   const top=base.map(([x,y,z])=>[x,y+b,z])
   quad(...top,col)
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(base[i],base[j],top[j],top[i],col,1,[1,.73,.85,.78][i])}
  }
  function beam(x,y,r,t,z,w,col){
   const k=w/(2*Math.hypot(r-x,t-y)),a=(t-y)*k,b=(x-r)*k
   quad(p(x+a,z,y+b),p(x-a,z,y-b),p(r-a,z,t-b),p(r+a,z,t+b),col)
   quad(p(x,z-w/2,y),p(x,z+w/2,y),p(r,z+w/2,t),p(r,z-w/2,t),col)
  }
  return {box,beam}
 }
 {
  const {box,beam}=frame(-62,-5)
  for(const sign of [-1,1]){
   for(const z of [-1.8,1.8]){
    box(sign*5,z,-1,2,1.5,1.65,0x847c6f)
    beam(sign*5,.5,0,14,z,.36,iron)
   }
  }
  box(0,0,13.55,1,4,.9,red)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,b=a+Math.PI/12,x=11.5*Math.sin(a),h=14+11.5*Math.cos(a)
   for(const z of [-1,1]){
    beam(0,14,x,h,z,.083,0x796957)
    beam(x,h,11.5*Math.sin(b),14+11.5*Math.cos(b),z,.18,bone)
    beam(x,h,x,h-1.45,z,.069,iron)
   }
   box(x,0,h-1.65,1.48,2.18,.71,[red,blue,0xc18e40][i%3])
   box(x,0,h-.95,1.54,2.2,.08,bone)
  }
 }
 {
  const {box,beam}=frame(-45,-53)
  for(const s of [-1,1]){
   box(s*3,0,-.85,.86,1.6,5.3,bone)
   box(s*3,0,-.45,1,1.78,1,0x857968)
   box(s*8,0,-1,9.2,.36,3.9,bone)
   box(s*8,0,2.88,9.2,.52,.18,0x928875)
   box(s*1.3,0,.22,2.54,.12,.92,iron)
   for(let i=0;i<13;i++)box(s*(.09+i*.2),0,1,.065,.08,2.22,iron)
   for(const y of [1.16,3.15])box(s*1.3,0,y,2.6,.12,.12,iron)
   beam(s*.05,1.2,s*2.52,3,0,.07,iron)
  }
  box(0,0,3.75,6.7,1.55,.9,bone)
  box(0,0,4.63,8,2.7,.26,0x766957)
  // ХІМІК
  const strokes=[[[0,0,1,1],[0,1,1,0]],[[.5,0,.5,1]],[[0,0,0,1],[0,1,.5,.45],[.5,.45,1,1],[1,1,1,0]],[[.5,0,.5,1]],[[0,0,0,1],[0,.46,1,1],[0,.46,1,0]]]
  strokes.forEach((glyph,i)=>{const x=(i-2)*.88-.32
   for(const [l,b,r,t] of glyph)beam(x+l*.64,4.87+b*.96,x+r*.64,4.87+t*.96,-1.15,.13,red)
  })
 }
}

