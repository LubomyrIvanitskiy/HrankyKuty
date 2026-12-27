// Run with Node 22 and npm dependencies d3-celestial@0.7.35.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source='https://github.com/ofrohn/d3-celestial/blob/v0.7.35/data/stars.6.json'
async function build(){
 const rows=require('d3-celestial/data/stars.6.json').features
 const stars=[],dipper=new Set([54061,53910,58001,59774,62956,65378,67301])
 for(const {geometry,properties,id} of rows){
  if(properties.mag>5.75)continue
  const [ra,dec]=geometry.coordinates
  const v=[(ra+360)%360,dec,+properties.mag,parseFloat(properties.bv)||0]
  assert(v.every(Number.isFinite))
  stars.push(v.map(n=>Math.round(n*100)))
  dipper.delete(+id)
 }
 assert(stars.length>3000&&!dipper.size)
 stars.sort((a,b)=>a[2]-b[2])
 const data='// XHIP by Anderson and Francis (2012) via D3-Celestial by Olaf Frohn. '+source+'\n// Filtered and quantized J2000 RA, Dec, magnitude and B-V in hundredths.\nconst nightSky='+JSON.stringify({stars:stars.flat()})+';\n'
 fs.writeFileSync('docs/map/night-sky.js',data)
}
build()
