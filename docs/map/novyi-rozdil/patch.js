// A patch: streets as data. It says in JSON what a section of sections/ says in code, so a filmed street needs no commit.
//   {"format":"hranky.patch","version":1,"zone":"stryi","name":"Вулиця Шкільна","date":"2026-12-31","streets":[street,...]}
//   date: the day of the film, or only its year. The patch changes the settlement from that year on, earlier years stay as they were.
//   street: {"id","route":[[x,z],...],"pave":true,"clear":20,"winter":false,"buildings":[...],"hide":[[x,z],...],"things":[...],"trees":[[x,z,height,radius],...]}
//   building: {"at":[x,z],"floors":2,"front":"wwsw",...}  the words of block.js, and a pitched roof (see roofs below)
//   thing: {"kind":"tree","at":[x,z],"h":12,...} or {"kind":"fence","line":[[x,z],...],...}  the words are in `kinds` below
// Coordinates are metres of the zone: x to the east, z to the north. Colours are "#rrggbb".
// readPatch() lets through only known words, numbers within bounds and short names: a patch comes from a stranger.
// It is the one place that knows the format. tools/patch.mjs checks files with it, the map draws with it.
import {block} from './block.js?v=sv28'
import * as P from './props.js?v=sv28'
import {num,colors,color,yes,one,dir,h,r,surface,tagOf} from './rules.js?v=sv28'
import {species} from './species.js?v=sv28'
import {details} from './details.js?v=sv28'
import {sapling,sheaf,reedBed,slim,fan,straw} from './plants.js?v=sv28'
import {lay,way,blot as stain} from './strips.js?v=sv28'
import {band,kerb,blot,puddle,aged,brushwood,courses} from './surface.js?v=sv28'
const {hypot,max,min,abs}=Math
// kind: [needs a place ("at") or a line, its words, its drawing]
export const kinds={
 ...species,...details,
 tree:['at',{h,r,form:one('broad','upright','orchard','pollard','birch','willow'),bark:color,twigs:color,leaves:color,mistletoe:yes},(t,o)=>o.leaves===undefined?P.tree(t,o.at,o):leafy(t,o)],
 birch:['at',{h,r,bark:color},(t,o)=>P.birch(t,o.at,o.h,o.r,o.bark)],
 willow:['at',{h,r,color},(t,o)=>P.willow(t,o.at,o.h,o.r,o.color)],
 spruce:['at',{h,r,color,lift:num(0,20)},(t,o)=>P.spruce(t,o.at,o.h,o.r,o.color,o.lift)],
 thuja:['at',{h,r,color},(t,o)=>P.thuja(t,o.at,o.h,o.r,o.color)],
 shrub:['at',{h,r,color},(t,o)=>P.shrub(t,o.at,o.h,o.r,o.color)],
 grass:['at',{h,r,color,n:num(1,40)},(t,o)=>P.grassTuft(t,o.at,o.h,o.r,o.color,o.n)],
 hedge:['line',{h:num(.2,6),w:num(.2,4),color},(t,o)=>P.hedge(t,o.line,o)],
 verge:['line',{h:num(.05,2),w:num(.2,12),color,green:num(0,1),step:num(.1,5)},(t,o)=>P.verge(t,o.line,o)],
 fence:['line',{type:one('bars','solid','concrete','mesh'),h:num(.3,8),color,base:num(-3,40),post:num(.5,10),postColor:color},(t,o)=>P.fence(t,o.line,o)],
 pole:['at',{h:num(1,40),color,arm:dir,white:yes},(t,o)=>P.pole(t,o.at,o)],
 wires:['line',{h:num(2,40),count:num(1,8),gap:num(.05,2),sag:num(0,4)},(t,o)=>P.wires(t,o.line,o)],
 bins:['at',{along:dir,n:num(1,12),color,roof:color},(t,o)=>P.bins(t,o.at,o.along||[1,0],o)],
 kiosk:['at',{face:dir,w:num(1,20),d:num(1,20),h:num(1.5,8),wall:color,roof:color,sign:color,glass:color,door:yes},(t,o)=>P.kiosk(t,o.at,o.face||[0,1],o)],
 sign:['at',{face:dir,shape:one('square','triangle','diamond'),color,h:num(.5,8),size:num(.05,3)},(t,o)=>P.sign(t,o.at,o.face||[0,1],o)],
 // A box stands along `along`: len that way, wide across, from y0 to y1 metres above the ground. Steps, posts, sheds, walls, slabs.
 box:['at',{along:dir,len:num(.003,200),wide:num(.003,200),y0:num(-3,60),y1:num(-3,80),color,top:color,near:yes},(t,o)=>{if(t.detail===!!o.near)P.box(t,o.at,o.along||[1,0],o.len??1,o.wide??1,o.y0??-.2,o.y1??1,o.color??0x9a978f,o.top)}],
 // A round post, pipe or beam between two places. h: its two ends above the ground at the first place, with drape each above its own ground, r: its thickness, or one for each end, n: its sides.
 tube:['line',{h:{heights:60},r:{heights:10},n:num(3,24),color,near:yes,drape:yes},(t,o)=>{if(t.detail!==!!o.near)return;const [[a,b],[c,d]]=o.line,y=t.ground(a,b),e=o.drape?t.ground(c,d):y,[h0,h1]=[o.h??1].flat(),[r0,r1]=[o.r??.05].flat();P.tube(t,[a,y+h0,b],[c,e+(h1??h0),d],r0,o.color??0x6d6a66,o.n??6,r1??r0)}],
 // A path, a pavement, a parking: a strip along the line. from and to are metres to the side of it, right is positive.
 path:['line',{from:num(-60,60),to:num(-60,60),color,lift:num(-.3,1),surface},(t,o)=>band(t,o.line,o.from??-.8,o.to??.8,.15+(o.lift||0),o.color??0xaaa398,tagOf(o.surface))],
 // gaps: where the kerb is lowered or missing, [from, to] in metres along the line.
 kerb:['line',{side:num(-60,60),color,h:num(.02,1),gaps:{gaps:true}},(t,o)=>kerb(t,o.line,o.side??0,{color:o.color??0x8f8c84,h:o.h,gaps:o.gaps})],
 puddle:['at',{along:dir,len:num(.1,15),wide:num(.1,15),h:num(0,1)},(t,o)=>puddle(t,o.at,o.along||[1,0],o.len,o.wide,o.h)],
 patch:['at',{along:dir,len:num(.1,60),wide:num(.1,60),color,h:num(0,1),surface,corners:num(3,40)},(t,o)=>blot(t,o.at,o.along||[1,0],o.len??2,o.wide??1,o.h??.16,o.color??0x746c5f,tagOf(o.surface),o.corners)],
 // What years do to asphalt along a line: patches, cracks, leaves at the edges. half: half the width of the road.
 wear:['line',{half:num(.5,20),h:num(0,1),color},(t,o)=>aged(t,o.line,o.half??2,o.h,o.color)],
 // Dry weeds, brambles, fallen branches: a tuft at each place, [x, z] or [x, z, how big].
 scrub:['at',{tufts:{tufts:true},h:num(.05,6),w:num(.1,12),color},(t,o)=>brushwood(t,o.tufts||[o.at],o)],
 // Grass and bare soil between the paths: squares of 3 m from "at" to the east, each text of "rows" goes to the north. A letter is the colour of
 // that number in "inks" (a is the first), a dot is nothing, + and four marks are the quarters of a square: south-west, north-west, south-east, north-east.
 lawn:['at',{inks:colors,rows:{lawn:true},h:num(0,1)},lawn],
 // A worn strip along the line: span is where it begins and ends, side its two edges in metres to the left of the line. rag makes the edges uneven,
 // alt is a second colour strewn over it (mix: how much), vary the play of light, h its height, or two heights for the two edges.
 // right: the strip lies between the line and this second line, point by point.
 strip:['line',{span:{pair:true},side:{pair:true},right:{line:true},shift:num(-20000,20000),mirror:yes,h:{heights:true},n:num(1,60),step:num(.2,100),rag:{pair:true},alt:color,mix:num(0,1),vary:num(0,1),color,surface},strip],
 // Light plants for where they stand by the dozen. sapling: a young tree, maybe of several stems or with a limewashed foot. slim: a bare tree
 // seen from afar. sheaf and fan: two kinds of bare bush.
 sapling:['at',{h,r,bark:color,twigs:color,lime:yes,stems:num(1,8)},(t,o)=>sapling(t,o.at,o.h,o.r,o)],
 slim:['at',{h,r,form:one('broad','upright','orchard','birch'),bark:color,twigs:color},(t,o)=>slim(t,o.at,{h:8,r:(o.h||8)*.35,...o})],
 sheaf:['at',{h,r,color},(t,o)=>sheaf(t,o.at,o.h,o.r,o.color)],
 fan:['at',{h,r,color},(t,o)=>fan(t,o.at,o.h,o.r,o.color)],
 // n reeds or n tufts of dead grass strewn between two sides of a line, as in strip. skip: which of them are left out, lengths of kept and
 // skipped runs by turns in base 36.
 reeds:['line',{span:{pair:true},side:{pair:true},shift:num(-20000,20000),mirror:yes,n:num(1,4000),seed:num(0,1000)},(t,o)=>{const [a,b]=o.span||[0,10],[l,r]=o.side||[-1,1];reedBed(t,walk(o),a,b,l,r,o.n??100,o.seed??1)}],
 straw:['line',{span:{pair:true},side:{pair:true},shift:num(-20000,20000),mirror:yes,n:num(1,4000),h:num(.05,6),inks:colors,near:num(0,5),skip:{skip:true}},(t,o)=>{
  const [a,b]=o.span||[0,10],[l,r]=o.side||[-1,1],out=new Set();let i=0;(o.skip?.split(' ')||[]).forEach((q,k)=>{const n=parseInt(q,36);if(k%2)for(let j=i;j<i+n;j++)out.add(j);i+=n})
  straw(t,walk(o),a,b,l,r,o.n??100,{h:o.h??1.1,near:o.near??1,...o.inks?{pal:[0,1,2,3].map(i=>o.inks[i%o.inks.length])}:{},gaps:(x,z,s,d,i)=>out.has(i)})}],
 stain:['at',{along:dir,len:num(.02,60),wide:num(.02,60),h:num(0,1),color,surface},(t,o)=>stain(t,o.at,o.along||[1,0],o.len??1,o.wide??.5,o.h??.2,o.color??0x8f9397,tagOf(o.surface))],
 // Several things as one: they are drawn together. as: together they are one tree, fence or thing of the world, that the pencil takes as a whole.
 // Walls, windows, slabs, steps: whatever lies square to one direction. See drawPanels().
 panels:['at',{along:dir,inks:{colors:600},of:{panels:true},foot:{place:true},near:yes,surface},(t,o)=>{if(t.detail===!!o.near)drawPanels(t,o,t.ground(...(o.foot||o.at)))}],
 // Rows of brick round the walls of a house of one's own, as "bricks" of a house.
 bricks:['line',{from:num(-3,120),to:num(0,120),color},(t,o)=>courses(t,o.line,o.from??0,o.to??3,o.color??0xa8906f)],
 // Whatever lies on the ground: asphalt, lawns, kerbs. See drawNets().
 nets:['at',{inks:colors,of:{nets:true},near:yes,surface},(t,o)=>{if(t.detail===!!o.near)drawNets(t,o)}],
 // A whole house as one of the things, for a house of several parts. outline: its walls.
 house:['at',null,(t,o)=>drawHouse(o,o.outline||[],t,t.toward)],
 group:['at',{things:{things:true},as:{as:true}},(t,o)=>{if(o.as&&!(t=P.own(t,o.as.type,o.at,o.as)))return;for(const q of o.things)draw(t,q)}],
 // points may name a fourth number: the place in "feet" whose ground they take. baked: the colours already hold light and shade.
 // Any shape: points [x, metres above the ground at "at", z], with drape above the ground under each point (asphalt, lawns), and faces [point, point, point, maybe a fourth, colour].
 mesh:['at',{points:{points:true},faces:{faces:true},feet:{feet:true},drape:yes,near:yes,baked:yes,surface},(t,o)=>{if(t.detail===!!o.near)drawMesh(t,o,o.drape?t.ground:t.ground(...o.at))}]
}
// A tree in leaf: a trunk and a crown of a few rounded lumps. Without "leaves" a tree is bare, as in winter.
function leafy(t,{at:[x,z],h=9,r=h*.3,bark=0x5b4d3e,leaves}){
 if(!(t=P.own(t,'tree',[x,z],{species:'',height:h,width:2*r}))||t.detail)return
 const y=t.ground(x,z),rnd=i=>{const v=Math.sin(x*12.9+z*78.2+i*37.7)*43758.5;return v-Math.floor(v)},low=h*.28
 P.tube(t,[x,y-.3,z],[x,y+h*.6,z],max(.06,h*.018),bark,6,.05)
 const lump=(u,v,c,a,b,k)=>{
  const n=7,at=(i,j)=>{const f=i*2*Math.PI/n+j*.4,g=[-1,-.45,.3,1][j]*Math.PI/2,w=Math.cos(g)*a*(.9+.2*rnd(i%n+j*9+k*31));return [x+u+w*Math.cos(f),y+c+b*Math.sin(g),z+v+w*Math.sin(f)]}
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){const s=.72+.14*j+.1*rnd(i+j*7+k);if(j<2)t.tri(at(i,j),at(i,j+1),at(i+1,j+1),leaves,1,s);if(j)t.tri(at(i,j),at(i+1,j+1),at(i+1,j),leaves,1,s*.96);else t.tri(at(i,0),at(i+1,1),at(i,1),leaves,1,s*.9)}
 }
 const mid=(h+low)/2,half=(h-low)/2
 lump(0,0,mid+half*.1,r*.85,half*.9,0)
 for(let k=1;k<4;k++){const f=k*2.1+6*rnd(k);lump(Math.cos(f)*r*.45,Math.sin(f)*r*.45,mid-half*(.35-.25*rnd(k+5)),r*.6,half*.55,k)}
}
// "only" on any thing or house: it is drawn only far or only near, so that what stands by the hundred stays light.
const only=one('far','near'),hidden=(t,o)=>o.only&&(o.only==='near')!==t.detail,draw=(t,o)=>{
 if(hidden(t,o))return
 // stand: what is drawn stands level, so many metres above the ground at a place, or above the floor of its house.
 if(o.stand!==undefined){const s=o.stand,y=typeof s==='number'?(t.floor??t.ground(...(o.at||o.line[0])))+s:t.ground(s[0],s[1])+(s[2]||0);t={...t,ground:()=>y}}
 kinds[o.kind][2](t,o)
}
const walk=({line,shift=0,mirror})=>{const on=way(line);return (s,e)=>on(s+shift,mirror?-e:e)}
function strip(t,{line,right,span=[0,0],side=[-1,1],shift=0,mirror,h=.12,color=0x6c6150,surface=2.25,...o}){
 const on=right?null:walk({line,shift,mirror}),m=max(1,line.length-1),[a,b]=span,[l,r]=side
 const f=right?(s,e)=>{const i=Math.round((s-a)/(b-a)*m),k=(e-l)/(r-l||1),p=line[i],q=right[i];return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]}:on
 lay(t,f,a,b,l,r,h,color,{...o,tag:tagOf(surface)})
}
// Rectangles square to one direction: u metres along it, v metres to its left, h metres up, all from "at". Each is [side, where, a, b, c, d, colour]:
// side "v" is a wall along the direction and lies at v = where, from u = a to b and h = c to d; "u" is a wall across it, a b are v, c d are h; "h" lies flat,
// a b are u, c d are v. A capital letter, or b less than a, turns its face to the other side. The colour is a number in "inks".
// {"n":9,"by":[u,v,h],"of":[...]} repeats a list n times, each time so much further: a row of windows, and floors of such rows.
const axes={v:[1,0,2],u:[0,1,2],h:[2,0,1]}
function drawPanels(t,o,y){
 const [dx,dz]=(([a,b])=>{const l=hypot(a,b);return [a/l,b/l]})(o.along||[1,0]),[x,z]=o.at,tag=tagOf(o.surface)
 const put=(list,u,v,h)=>{for(const q of list){
  if(q.of){for(let i=0;i<q.n;i++)put(q.of,u+q.by[0]*i,v+q.by[1]*i,h+q.by[2]*i);continue}
  const [side,where,a,b,c,d,ink]=q,s=side.toLowerCase(),[w,i,j]=axes[s],at=(m,n)=>{const p=[u,v,h];p[w]+=where;p[i]+=m;p[j]+=n;return [x+dx*p[0]-dz*p[1],y+p[2],z+dz*p[0]+dx*p[1]]}
  if(s===side)t.quad(at(a,c),at(b,c),at(b,d),at(a,d),o.inks[ink],tag,1);else t.quad(at(a,c),at(a,d),at(b,d),at(b,c),o.inks[ink],tag,1)
 }}
 put(o.of,0,0,0)
}
// Nets that lie on the ground. Each has "lines" side by side, all with as many points: [x, z, x, z, ...] in metres from "at". Between two points go n[i]
// cells of one length, without "n" one. "h" are the heights of the lines above the ground. "cells" has a text for each strip between two lines, a letter for
// each cell: its colour in "inks", a single letter for all. turn: the cells are folded along the other diagonal.
function drawNets(t,{at:[x0,z0],inks,of,surface}){
 const tag=tagOf(surface)
 for(const {lines,n=[],h,cells,turn} of of){
  const net=lines.map((l,j)=>{const out=[],put=(a,b)=>out.push([x0+a,t.ground(x0+a,z0+b)+h[j],z0+b])
   for(let i=2;i<l.length;i+=2){const m=n[i/2-1]??1;for(let k=0;k<m;k++)put(l[i-2]+(l[i]-l[i-2])*k/m,l[i-1]+(l[i+1]-l[i-1])*k/m)}
   put(l.at(-2),l.at(-1));return out})
  for(let j=1;j<net.length;j++){const a=net[j-1],b=net[j],c=cells[j-1];for(let i=1;i<a.length;i++){const ink=inks[letters.indexOf(c.length>1?c[i-1]:c)];if(turn)t.quad(b[i-1],a[i-1],a[i],b[i],ink,tag,1);else t.quad(a[i-1],a[i],b[i],b[i-1],ink,tag,1)}}
 }
}
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
function lawn(t,{at:[x0,z0],inks,rows,h=.18}){
 if(t.detail)return
 const p=(x,z)=>[x,t.ground(x,z)+h,z],put=(x,z,s,c)=>{if(c!=='.')t.quad(p(x,z),p(x+s,z),p(x+s,z+s),p(x,z+s),inks[letters.indexOf(c)],2.2)}
 rows.forEach((row,i)=>{
  const x=x0+i*3
  for(let k=0,z=z0;k<row.length;k++,z+=3){
   if(row[k]!=='+'){put(x,z,3,row[k]);continue}
   for(const a of [0,1.5])for(const b of [0,1.5])put(x+a,z+b,1.5,row[++k])
  }
 })
}
const pattern={pattern:true}
const walls={floors:num(0,40),storey:num(2,8),plinth:num(0,5),parapet:num(0,3),seams:yes,front:pattern,back:pattern,end:pattern,wall:color,base:color,trim:color,
 band:color,roofColor:color,door:color,awning:color,balcony:colors,frames:colors,face:{place:true},
 // flat; gable: two slopes and two gable walls; hip: four slopes; none: only the walls. rise: how high the ridge is above the eaves, over: the eaves.
 roof:one('flat','gable','hip','none'),rise:num(.3,20),over:num(0,3),turned:yes,chimneys:num(0,12),
 // Any shape of its own, as in the kind "mesh": with "floors" it is added to the house, without it stands instead. 0 is the highest ground at the walls.
 points:{points:true},faces:{faces:true},
 // On a slope the floor lies this far up between the lowest and the highest ground at the walls. Without it: at the highest.
 level:num(0,1),
 // Rows of brick of this colour, from and to metres above the floor.
 bricks:color,bricksFrom:num(-3,120),bricksTo:num(0,120),
 // More shapes of the house, each with its own surface. near: seen only from close by. Their points stand on the floor or, with a fourth number, on the ground at that place of "feet".
 // -1 is the lowest ground at the walls, -2 their mean.
 shapes:{shapes:true},
 // What belongs to the house and stands on the ground: steps, a fence, a tree in a tub.
 things:{things:true},
 // What the walls are made of, see surfaces. 1.7 is brick.
 wallSurface:surface,
 // lean: parts of these colours are not drawn from close by, to keep a house light. open: no flat roof, when shapes make one.
 lean:colors,open:yes}
kinds.house[1]={...walls,outline:{line:3}}
const shapeWords={at:{place:true},along:dir,inks:{colors:600},of:{panels:true},foot:{place:true},points:{points:true},faces:{faces:true},feet:{feet:true},near:yes,baked:yes,surface}
function drawMesh(t,o,y){
 const feet=Object.assign(o.feet?.map(q=>(o.land||t.ground)(...q))||[],o.walls?{[-1]:min(...o.walls),[-2]:o.walls.reduce((a,b)=>a+b/o.walls.length,0)}:{}),at=o.points.map(([x,h,z,foot])=>[x,(foot!==undefined?feet[foot]:typeof y==='function'?y(x,z):y)+h,z])
 for(const f of o.faces){
  const c=f.at(-1),p=f.slice(0,-1).map(i=>at[i])
  // Walls that look another way are a little darker, as in block.js.
  const [u,v]=[1,2].map(k=>p[k].map((n,i)=>n-p[0][i])),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1,k=o.baked?1:abs(n[1])/l>.3?1:.85+.1*abs(n[2]/l)
  const tag=tagOf(o.surface);p.length===4?t.quad(...p,c,tag,k):t.tri(...p,c,tag,k)
 }
}
// A large shape in short, as tools write it: {"at":[x,z],"points":[x,h,z, x,h,z, ...],"on":[...],"faces":"0,1,2,3 4,1,2 ...","cells":"0 0 1 ...","inks":[...]}.
// Points are metres from "at". on: for each point its number in "feet", or null. A face names its first point by how far that is from the first point of
// the face before, the others by how far they are from its first. cells: the colour of each face in base 36.
function unpack(q,say){
 const fail=()=>{say('"packed" is not complete');return {}},list=(v,f)=>Array.isArray(v)&&v.length<=900000&&v.every(f),num=v=>typeof v==='number'&&Number.isFinite(v)
 if(!q||!list(q.at,num)||q.at.length!==2||!list(q.points,num)||q.points.length%3||typeof q.faces!=='string'||!/^[-\d, ]+$/.test(q.faces)||typeof q.cells!=='string'||!/^[\da-z ]+$/.test(q.cells)||!Array.isArray(q.inks)||q.on!==undefined&&!Array.isArray(q.on))return fail()
 const points=[],faces=[],cells=q.cells.split(' '),[x,z]=q.at,mm=v=>Math.round(v*1000)/1000;let first=0
 for(let i=0;i<q.points.length;i+=3){const foot=q.on?.[i/3];points.push([mm(x+q.points[i]),q.points[i+1],mm(z+q.points[i+2]),...foot==null?[]:[foot]])}
 q.faces.split(' ').forEach((s,i)=>{const [a,...rest]=s.split(',').map(Number);first+=a;faces.push([first,...rest.map(v=>first+v),q.inks[parseInt(cells[i],36)]])})
 return {points,faces}
}
// A pitched roof over the rectangle around the outline. The ridge runs along its longer side, turned: across.
function pitched(s,p,t,y){
 const e=p.map((a,i)=>{const b=p[(i+1)%p.length];return [b[0]-a[0],b[1]-a[1]]}).reduce((a,b)=>hypot(...a)>=hypot(...b)?a:b),L=hypot(...e)||1
 let d=[e[0]/L,e[1]/L],n=[-d[1],d[0]]
 const reach=d=>{const q=p.map(a=>a[0]*d[0]+a[1]*d[1]);return [min(...q),max(...q)]}
 let [a,b]=reach(d),[c,f]=reach(n)
 if((b-a<f-c)!==!!s.turned){[d,n]=[n,[-d[0],-d[1]]];[a,b]=reach(d);[c,f]=reach(n)}
 const over=s.over??.5,w=(f-c)/2,m=(c+f)/2,rise=s.rise??w*.8,low=y-over*rise/w,ink=s.roofColor??0x76554a,hip=s.roof==='hip'?min(w,(b-a)/2-.1):0
 const at=(u,v,h)=>[d[0]*u+n[0]*v,h,d[1]*u+n[1]*v],l=a-over,r=b+over,A=c-over,B=f+over
 if(!t.detail){
  t.quad(at(l,A,low),at(r,A,low),at(r-hip,m,y+rise),at(l+hip,m,y+rise),ink,2,.95);t.quad(at(r,B,low),at(l,B,low),at(l+hip,m,y+rise),at(r-hip,m,y+rise),ink,2,.85)
  t.quad(at(l,A,low-.03),at(l,B,low-.03),at(r,B,low-.03),at(r,A,low-.03),0x3f3e3b,1,.7)
  if(hip){t.tri(at(r,A,low),at(r,B,low),at(r-hip,m,y+rise),ink,2,.78);t.tri(at(l,B,low),at(l,A,low),at(l+hip,m,y+rise),ink,2,.9)}
  else for(const u of [a,b])t.tri(at(u,c,y),at(u,f,y),at(u,m,y+rise),s.wall??0xcfc6b4,1,.9)
  for(let i=0;i<(s.chimneys||0);i++){const o=at(a+(b-a)*(i+.5)/s.chimneys,m+w*.3,0);P.box({...t,ground:()=>y},[o[0],o[2]],d,.7,.5,rise*.3,rise+.7,0xa0705c)}
 }
}
function drawHouse(s,p,t,toward){
 if(hidden(t,s))return
 const land=t.ground
 if(s.level!==undefined){const g=p.map(q=>land(...q)),low=min(...g),floor=low+(max(...g)-low)*s.level;t={...t,ground:(x,z)=>min(land(x,z),floor)}}
 const y=max(...p.map(q=>t.ground(...q)))
 for(const o of s.things||[])draw({...t,ground:land,floor:y},o)
 for(const o of s.shapes||[])if(t.detail===!!o.near)if(o.of)drawPanels(t,o,o.foot?land(...o.foot):y);else drawMesh(t,{...o,land,walls:p.map(q=>land(...q))},y)
 if(s.points&&!t.detail)drawMesh(t,s,y)
 if(s.bricks!==undefined){const from=s.bricksFrom??s.plinth??.8;courses(t,p,from,s.bricksTo??from+(s.floors||1)*(s.storey||2.8),s.bricks)}
 if(s.floors===0||(s.points||s.shapes)&&!s.floors)return
 const flat=!s.roof||s.roof==='flat',tag=tagOf(s.wallSurface),ink=s.wall??0xcfc6b4,pen=tag===1&&!s.lean?t.quad:(a,b,c,d,col,g=1,k=1)=>{if(!(t.detail&&s.lean?.includes(col)))t.quad(a,b,c,d,col,g===1&&col===ink?tag:g,k)}
 const h=block(flat?s:{...s,roof:'pitched'},p,t.ground,pen,t.tri,s.open||!t.fill?()=>{}:t.fill,t.detail,toward)
 if(!flat&&s.roof!=='none')pitched(s,p,t,y+h)
}
// ---- Reading
const most={streets:300,things:20000,buildings:4000,points:300000}
export function readPatch(doc,zone=null){
 const bad=[],say=(where,what)=>{if(bad.length<20)bad.push(where+': '+what)}
 const stop=()=>{throw Object.assign(Error(bad.join('\n')),{problems:bad})}
 if(!doc||typeof doc!=='object'||doc.format!=='hranky.patch'||doc.version!==1){say('patch','"format" must be "hranky.patch" and "version" 1');stop()}
 const [west,south,east,north]=zone?.bounds||[-20000,-20000,20000,20000],count={things:0,buildings:0,points:0}
 const finite=v=>typeof v==='number'&&Number.isFinite(v)
 const place=(v,w)=>{if(!Array.isArray(v)||v.length!==2||!v.every(finite)){say(w,'must be [x, z] in metres');return [0,0]}if(v[0]<west||v[0]>east||v[1]<south||v[1]>north)say(w,'['+v+'] is outside the zone');return [...v]}
 const line=(v,w,least=2)=>{if(!Array.isArray(v)||v.length<least||v.length>2000){say(w,'must be a line of at least '+least+' points');return [[0,0],[1,0]]}return v.map((p,i)=>place(p,w+'['+i+']'))}
 const ink=(v,w)=>{if(typeof v==='string'&&/^#[\da-f]{6}$/i.test(v))return parseInt(v.slice(1),16);say(w,'must be a colour like "#c9b08a"');return 0}
 const list=(v,w,n)=>{if(v===undefined)return [];if(!Array.isArray(v)||v.length>n){say(w,'must be a list of at most '+n);return []}return v}
 const rows=v=>typeof v==='string'&&/^[wWnbgxsdv.]{1,80}$/.test(v)
 let deep=2
 function value(rule,v,w){
  if(rule.low!==undefined){if(!finite(v)||v<rule.low||v>rule.high)say(w,'must be a number from '+rule.low+' to '+rule.high);return v}
  if(rule.color)return ink(v,w)
  if(rule.yes){if(typeof v!=='boolean')say(w,'must be true or false');return v}
  if(rule.words){if(!rule.words.includes(v))say(w,'must be one of '+rule.words.join(', '));return v}
  if(rule.dir){if(!Array.isArray(v)||v.length!==2||!v.every(finite)||hypot(...v)<1e-6){say(w,'must be a direction [dx, dz]');return [1,0]}return [...v]}
  if(rule.place)return place(v,w)
  if(rule.pattern){if(!(Array.isArray(v)?v.length>0&&v.length<=40&&v.every(rows):rows(v)))say(w,'must be a row of the letters w W n b g x s d v . or a list of such rows');return Array.isArray(v)?[...v]:v}
  if(rule.colors){if(!Array.isArray(v)||!v.length||v.length>(rule.colors===true?52:rule.colors)){say(w,'must be a list of colours');return [0]}return v.map((c,i)=>ink(c,w+'['+i+']'))}
  if(rule.points){
   if(!Array.isArray(v)||v.length<3||v.some(p=>!Array.isArray(p)||p.length<3||p.length>4||!p.every(finite)||p[1]<-30||p[1]>150||p.length>3&&!(Number.isInteger(p[3])&&p[3]>=-2))){say(w,'must be a list of [x, height, z] or [x, height, z, number in feet]');return []}
   count.points+=v.length;v.forEach((p,i)=>place([p[0],p[2]],w+'['+i+']'));return v.map(p=>[...p])
  }
  if(rule.surface){if(typeof v==='number'?!(v>=0&&v<=6):!rule.surface.includes(v))say(w,'must be one of '+rule.surface.join(', '));return v}
  if(rule.skip){if(typeof v!=='string'||!/^[\da-z]{1,4}( [\da-z]{1,4}){0,3999}$/.test(v)){say(w,'must be lengths of runs in base 36');return '0'}return v}
  if(rule.pair){if(!Array.isArray(v)||v.length!==2||!v.every(finite)||v.some(q=>abs(q)>20000)){say(w,'must be two numbers');return [0,1]}return [...v]}
  if(rule.heights){const q=[v].flat();if(q.length>2||!q.every(n=>finite(n)&&n>=-30&&n<=(rule.heights===true?20:rule.heights))){say(w,'must be a height or two');return 0}return Array.isArray(v)?[...v]:v}
  if(rule.line)return line(v,w,rule.line===true?2:rule.line)
  if(rule.stand){if(!(finite(v)&&abs(v)<=150||Array.isArray(v)&&v.length>1&&v.length<4&&v.every(finite)&&abs(v[2]||0)<=150)){say(w,'must be a height or [x, z, height]');return 0}if(typeof v!=='number')place(v.slice(0,2),w);return typeof v==='number'?v:[...v]}
  if(rule.nets){
   if(!Array.isArray(v)||!v.length||v.length>20000){say(w,'must be a list of {lines, h, cells}');return []}
   return v.map((q,i)=>{
    const size=q?.lines?.[0]?.length,ok=Array.isArray(q?.lines)&&q.lines.length>1&&q.lines.length<200&&size>3&&size%2===0&&size<4000&&q.lines.every(l=>Array.isArray(l)&&l.length===size&&l.every(n=>finite(n)&&abs(n)<=3000))
     &&(q.n===undefined||Array.isArray(q.n)&&q.n.length===size/2-1&&q.n.every(n=>Number.isInteger(n)&&n>0&&n<=2000))&&Array.isArray(q.h)&&q.h.length===q.lines.length&&q.h.every(n=>finite(n)&&abs(n)<=60)
    const all=ok&&(q.n||Array(size/2-1).fill(1)).reduce((a,b)=>a+b,0)
    if(!ok||!Array.isArray(q.cells)||q.cells.length!==q.lines.length-1||!q.cells.every(c=>typeof c==='string'&&/^[a-zA-Z]+$/.test(c)&&(c.length===1||c.length===all))){say(w+'['+i+']','must be {lines: [[x, z, x, z, ...], ...], n: [...], h: [...], cells: ["ab", ...]}');return {lines:[[0,0,1,0],[0,1,1,1]],h:[0,0],cells:['a']}}
    count.points+=all*q.lines.length;return {lines:q.lines.map(l=>[...l]),...q.n?{n:[...q.n]}:{},h:[...q.h],cells:[...q.cells],...q.turn?{turn:true}:{}}
   })
  }
  if(rule.panels){
   const read=(v,w,times,depth)=>{
    if(!Array.isArray(v)||!v.length||v.length>20000||depth>6){say(w,'must be a list of [side, where, a, b, c, d, colour] or {n, by, of}');return []}
    return v.map((q,i)=>{const at=w+'['+i+']'
     if(Array.isArray(q)){count.points+=times*4;if(q.length===7&&/^[uvhUVH]$/.test(q[0])&&q.slice(1).every(finite)&&q.slice(1,6).every(n=>abs(n)<=2000)&&Number.isInteger(q[6])&&q[6]>=0)return [...q]}
     else if(q&&Number.isInteger(q.n)&&q.n>1&&q.n<=2000&&Array.isArray(q.by)&&q.by.length===3&&q.by.every(n=>finite(n)&&abs(n)<=500)&&times*q.n<=100000)return {n:q.n,by:[...q.by],of:read(q.of,at+'.of',times*q.n,depth+1)}
     say(at,'must be [side, where, a, b, c, d, colour] or {n, by, of}');return ['v',0,0,0,0,0,0]
    })}
   return read(v,w,1,0)
  }
  if(rule.as){
   if(!v||!['tree','fence','thing'].includes(v.type)||typeof (v.species??'')!=='string'||!/^[a-z -]{0,20}$/.test(v.species??'')||!['height','width'].every(k=>v[k]===undefined||finite(v[k])&&v[k]>0&&v[k]<2000)||v.type==='fence'&&!v.line){say(w,'must be {type, species, height, width}, a fence also has "line"');return {type:'thing',species:'',height:1}}
   return {type:v.type,species:v.species??'',height:v.height??1,...v.width===undefined?{}:{width:v.width},...v.line?{line:line(v.line,w+'.line')}:{}}
  }
  if(rule.feet){if(!Array.isArray(v)||v.length>20000){say(w,'must be a list of [x, z]');return []}return v.map((p,i)=>place(p,w+'['+i+']'))}
  if(rule.gaps){if(!Array.isArray(v)||v.length>200||!v.every(g=>Array.isArray(g)&&g.length===2&&g.every(finite))){say(w,'must be a list of [from, to]');return []}return v.map(g=>[...g])}
  if(rule.tufts){if(!Array.isArray(v)||!v.length||v.length>2000||!v.every(p=>Array.isArray(p)&&(p.length===2||p.length===3&&finite(p[2])&&p[2]>0&&p[2]<=5))){say(w,'must be a list of [x, z] or [x, z, size]');return [[0,0]]}return v.map((p,i)=>[...place(p.slice(0,2),w+'['+i+']'),...p.slice(2)])}
  if(rule.lawn){if(!Array.isArray(v)||!v.length||v.length>400||!v.every(s=>typeof s==='string'&&s.length<2000&&/^(?:[.a-zA-Z]|\+[.a-zA-Z]{4})*$/.test(s))){say(w,'must be a list of rows of letters, dots and +');return ['']}return [...v]}
  if(rule.shapes)return list(v,w,200).map((o,i)=>words(o||{},shapeWords,w+'['+i+']',[]))
  if(rule.things)return things(v,w,deep-1)
  if(rule.faces){
   if(!Array.isArray(v)||!v.length||v.length>20000){say(w,'must be a list of [i, j, k, "#colour"]');return []}
   return v.map((f,i)=>{if(!Array.isArray(f)||f.length<4||f.length>5||!f.slice(0,-1).every(n=>Number.isInteger(n)&&n>=0)){say(w+'['+i+']','must be [i, j, k, "#colour"] or [i, j, k, l, "#colour"]');return [0,0,0,0]}return [...f.slice(0,-1),ink(f.at(-1),w+'['+i+']')]})
  }
 }
 function words(o,rules,w,known){
  const out={}
  if(o.packed&&rules.points){const {packed,...rest}=o;o={...rest,...unpack(packed,what=>say(w,what))}}
  for(const [k,v] of Object.entries(o)){
   if(known.includes(k)||k==='note')continue
   if(k==='only'&&rules!==shapeWords){out[k]=value(only,v,w+'.only');continue}
   if(k==='stand'&&rules!==shapeWords&&rules!==walls){out[k]=value({stand:true},v,w+'.stand');continue}
   if(!Object.hasOwn(rules,k)){say(w,'unknown word "'+k+'". Known: '+Object.keys(rules).join(', '));continue}
   out[k]=value(rules[k],v,w+'.'+k)
  }
   if(rules===shapeWords&&!out.faces&&!(out.of&&out.at))say(w,'needs "points" and "faces", or "at" and "of"')
  if(out.of?.[0]?.cells){if(out.of.some(q=>q.cells.some(s=>[...s].some(c=>letters.indexOf(c)>=(out.inks?.length||0)))))say(w,'"cells" name a colour that is not in "inks"')}
  else if(out.of){let most=0;const see=l=>l.forEach(q=>q.of?see(q.of):most=max(most,q[6]));see(out.of);if(!(most<(out.inks?.length||0)))say(w,'"of" names a colour that is not in "inks"')}
  if(!!out.points!==!!out.faces)say(w,'"points" and "faces" go together')
  if(out.points?.some(p=>p.length>3&&!(p[3]<(out.feet?.length||0))))say(w,'a point names a foot that is not there')
  if(out.rows&&out.rows.some(s=>[...s].some(c=>letters.indexOf(c)>=(out.inks?.length||0))))say(w,'"rows" name a colour that is not in "inks"')
  if(out.faces?.some(f=>f.slice(0,-1).some(i=>i>=out.points?.length)))say(w,'a face names a point that is not there')
  return out
 }
 const things=(v,w,groups=2)=>list(v,w,most.things).map((o,j)=>{const q=w+'['+j+']';count.things++
  if(!o||!Object.hasOwn(kinds,o.kind)||!groups&&o.kind==='group'){say(q,'unknown kind "'+String(o?.kind).slice(0,30)+'". Known: '+Object.keys(kinds).join(', '));return {kind:'tree',at:[0,0]}}
  const [where,rules]=kinds[o.kind]
  const was=deep;deep=groups
  const out={kind:o.kind,[where]:where==='at'?place(o.at,q+'.at'):line(o.line,q+'.line'),...words(o,rules,q,['kind',where])}
  deep=was
  if(o.kind==='house'&&!out.outline){say(q,'needs "outline"');out.outline=[[0,0],[1,0],[0,1]]}
  if(o.kind==='tube'&&out.line.length!==2)say(q+'.line','must be two points')
  if((o.kind==='panels'||o.kind==='nets')&&!out.of){say(q,'needs "of"');out.of=[]}
  if(o.kind==='strip'&&out.span&&!(out.span[1]!==out.span[0]&&abs(out.span[1]-out.span[0])/(out.step??2.5)*(out.n??max(1,abs((out.side||[-1,1])[1]-(out.side||[-1,1])[0])/2.5))<=20000))say(q,'"span" must have a length and not be too long')
  if(out.skip&&out.skip.split(' ').reduce((n,q)=>n+parseInt(q,36),0)>4000)say(q,'"skip" is longer than 4000')
  if(out.right&&out.right.length!==out.line.length)say(q,'"right" must have as many points as "line"')
  return out})
 const ids=new Set(),streets=list(doc.streets,'streets',most.streets).map((s,i)=>{
  const w='streets['+i+']'
  if(!s||typeof s!=='object'){say(w,'must be an object');return {}}
  for(const k of Object.keys(s))if(!['id','route','pave','clear','winter','buildings','hide','things','trees','note'].includes(k))say(w,'unknown word "'+k+'"')
  if(typeof s.id!=='string'||!/^[a-z\d-]{1,40}$/.test(s.id))say(w+'.id','must be small latin letters, digits and dashes')
  if(ids.has(s.id))say(w+'.id','"'+s.id+'" is there twice');ids.add(s.id)
  const out={id:s.id,pave:s.pave!==false,winter:s.winter===true,clear:s.clear===undefined?null:value(num(0,100),s.clear,w+'.clear')}
  if(s.route!==undefined)out.route=line(s.route,w+'.route')
  out.hide=list(s.hide,w+'.hide',1000).map((p,j)=>place(p,w+'.hide['+j+']'))
  out.buildings=list(s.buildings,w+'.buildings',most.buildings).map((b,j)=>{const q=w+'.buildings['+j+']';count.buildings++;if(!b||typeof b!=='object'){say(q,'must be an object');return {at:[0,0]}}
   return {at:place(b.at,q+'.at'),...b.outline!==undefined?{outline:line(b.outline,q+'.outline',3)}:{},...words(b,walls,q,['at','outline'])}})
  out.things=things(s.things,w+'.things')
  // Bare trees in short: the town plants them as its own.
  if(s.trees!==undefined)out.trees=list(s.trees,w+'.trees',most.things).map((q,j)=>{const at=w+'.trees['+j+']';count.things++;if(!Array.isArray(q)||q.length<2||q.length>4||!q.every(finite)){say(at,'must be [x, z, height, radius]');return [0,0]}return [...place(q.slice(0,2),at),...q.slice(2).map((v,i)=>value(i?r:h,v,at))]})
  return out
 })
 for(const k in count)if(count[k]>most[k])say('patch','too many '+k+': '+count[k]+', at most '+most[k])
 if(!streets.length)say('streets','is empty')
 if(doc.date!==undefined&&!(/^(19|20)\d\d(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(String(doc.date))&&+String(doc.date).slice(0,4)<=new Date().getFullYear()))say('date','must be the day or the year of the film, like "2026-12-31" or "2026", not in the future')
 if(typeof doc.zone!=='string'||!/^[a-z][a-z\d-]{0,40}$/.test(doc.zone))say('zone','must be the id of a zone')
 else if(zone&&zone.id!==doc.zone)say('zone','this patch is for "'+doc.zone+'", not for "'+zone.id+'"')
 if(bad.length)stop()
 const date=doc.date===undefined?null:String(doc.date)
 return {format:doc.format,version:1,zone:doc.zone,name:String(doc.name||'Без назви').slice(0,60),...date?{date}:{},streets}
}
// The year from which a patch is true, or null if it does not say.
export const sinceOf=patch=>patch.date?+patch.date.slice(0,4):null
// ---- A whole settlement in one file, as tools/make-zone.mjs writes it:
//   {"format":"hranky.zone","version":1,"zone":{id,name,frame,bounds,relief:{x,z,step,cols,rows,low,scale,data},source},"world":{...},"plan":{...},"patches":[...]}
// relief.data is base64 of the packed heights. Words in the file are shown on the page, so nothing like a tag or a script link passes.
function scrub(v,depth=0){
 if(depth>12)throw Error('zone: too deep')
 if(typeof v==='string')return /^\s*(javascript|data|vbscript):/i.test(v)?'':v.replace(/[<>"`]/g,'').slice(0,4000)
 if(Array.isArray(v))return v.map(q=>scrub(q,depth+1))
 if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,q])=>[scrub(k),scrub(q,depth+1)]))
 if(typeof v==='number'&&!Number.isFinite(v))throw Error('zone: a number is not finite')
 return v
}
export function readZone(doc){
 const need=(yes,text)=>{if(!yes)throw Error('zone: '+text)}
 need(doc&&doc.format==='hranky.zone'&&doc.version===1,'"format" must be "hranky.zone" and "version" 1')
 const data=doc.zone?.relief?.data,{zone:z,world,plan}=scrub({zone:{...doc.zone,relief:{...doc.zone?.relief,data:''}},world:doc.world,plan:doc.plan})
 const fin=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,f=z.frame,r=z.relief
 need(typeof z.id==='string'&&/^[a-z][a-z\d-]{0,40}$/.test(z.id)&&!['hranky','rozdil'].includes(z.id),'"id" must be small latin letters, digits and dashes')
 need(typeof z.name==='string'&&z.name.trim(),'"name" is empty')
 need(f&&fin(f.lon,-180,180)&&fin(f.lat,-80,80)&&fin(f.mx,1000,112000)&&fin(f.mz,100000,120000),'"frame" must be {lon, lat, mx, mz}')
 need(Array.isArray(z.bounds)&&z.bounds.length===4&&z.bounds.every(v=>fin(v,-8000,8000))&&z.bounds[0]<z.bounds[2]&&z.bounds[1]<z.bounds[3],'"bounds" must be [west, south, east, north] in metres')
 need(fin(r.x,-40000,0)&&fin(r.z,-40000,0)&&fin(r.step,5,200)&&fin(r.cols,10,2000)&&fin(r.rows,10,2000)&&fin(r.low,-500,6000)&&fin(r.scale,1,100)&&typeof data==='string'&&/^[A-Za-z\d+/]+=*$/.test(data),'"relief" is not complete')
 need(world?.format==='hranky.world'&&world.version===1&&Array.isArray(world.objects)&&Array.isArray(world.sets),'"world" must be a hranky.world')
 need(world.objects.some(o=>o.id===z.id)&&['houses','trees','fences','things','roads','paths','woods'].every(s=>world.sets.some(o=>o.id===s+'.'+z.id&&Array.isArray(o.rows)&&Array.isArray(o.columns))),'"world" lacks the settlement or one of its sets')
 need(['roads','streams','water','green','buildings','names'].every(k=>Array.isArray(plan?.[k])),'"plan" is not complete')
 const place={id:z.id,bounds:z.bounds},patches=(doc.patches||[]).map(p=>readPatch(p,place))
 return {zone:{id:z.id,name:z.name.trim().slice(0,40),frame:{lon:f.lon,lat:f.lat,mx:f.mx,mz:f.mz},bounds:z.bounds,relief:{x:r.x,z:r.z,step:r.step,cols:r.cols,rows:r.rows,low:r.low,scale:r.scale,data},source:z.source||''},world,plan,patches}
}
// ---- Drawing: a section like those of sections/. mark keeps its name apart from all others.
const middle=p=>p[p.length>>1]
export function sectionOf(street,mark,since=null){
 return {id:mark,since,route:street.route,pave:street.pave,hide:street.hide,street,
  buildings:street.buildings.map(b=>({at:b.at,outline:b.outline,draw:(p,t)=>drawHouse(b,p,t,t.toward)})),
  // A street of the town itself leaves its bare trees to the town. Those of a patch are things of the patch, with rows of their own.
  ...street.trees&&mark[0]!=='~'?{trees:street.trees}:{},
  props:[...street.things,...mark[0]==='~'?(street.trees||[]).map(([x,z,h=10,r=2.4])=>({kind:'tree',at:[x,z],h,r})):[]].map(o=>({at:o.at||middle(o.line),draw:t=>draw(t,o)}))}
}
export const sectionsOf=patches=>patches.flatMap((p,i)=>p.streets.map((s,j)=>sectionOf(s,'~'+i+'-'+j,sinceOf(p))))
// Its trees, fences, poles and signs as rows of the world, so that the pencil and the years know them: {trees:[...],fences:[...],things:[...]}.
// slot: the place of the patch among those of the zone. It keeps the numbers of one patch apart from another.
export function rowsOf(patches,columns){
 const sets={tree:'trees',fence:'fences',thing:'things'},out={trees:[],fences:[],things:[]},r1=v=>Math.round(v*10)/10,none=()=>{},seen=new Set()
 patches.forEach((patch,i)=>{
  let n=(patch.slot||i+1)*100000
  patch.streets.forEach((s,j)=>sectionOf(s,'~'+i+'-'+j).props.forEach((o,k)=>{
   const thing=(type,at,about)=>{
    const name=P.thingKey(type,at);n++
    if(seen.has(name))return true
    seen.add(name)
    const q={...about,n,x:r1(at[0]),z:r1(at[1]),part:'section:~'+i+'-'+j+':p'+k}
    for(const w of ['height','width'])if(q[w])q[w]=r1(q[w])
    out[sets[type]].push(columns[sets[type]].map(c=>q[c]??''))
    return true
   }
   o.draw({at:o.at,ground:()=>0,quad:none,tri:none,detail:false,thing})
  }))
 })
 return out
}
