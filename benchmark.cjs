const run=require('child_process').execFileSync
run('npm',['install','--ignore-scripts','--prefix','/tmp/sky','--no-audit','--no-fund','astronomy-engine@2.1.19'])
const fs=require('fs'),dir='/tmp/sky/node_modules/astronomy-engine/'
console.log(fs.readdirSync(dir))
const buf=fs.readFileSync(dir+'astronomy.browser.min.js')
console.log(buf.length,buf.toString().slice(0,120))
for(const piece of buf.toString('base64').match(/.{1,1800}/g))console.log('DATA',piece)
