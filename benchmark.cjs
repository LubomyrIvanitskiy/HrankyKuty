const {execFileSync}=require('node:child_process')
const base='https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
const get=name=>execFileSync("curl",["-fsSL","--max-time","70",base+name],{maxBuffer:100e6})
const paths=JSON.parse(require("node:zlib").gunzipSync(get("object-paths.json.gz")))
for(const id of ["921d3054d2bb477cbb54a94051da5135","97edbb5bb10b4209a74d42e236a0ea2c","d5a9fb0bca914635b3d7eefb48aa27cd"]){
 console.log("RESULT",id,paths[id])
 if(paths[id]){
 const b=get(paths[id]),obj=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 console.log("RESULT",b.length,obj.asset,obj.materials.map(x=>x.name),obj.meshes.length)
 }
}
