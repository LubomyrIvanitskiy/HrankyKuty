;(function(){
const presentMix=document.getElementById('presentMix')
// Keep the active finger even when it leaves the narrow range track.
// Native keyboard controls still go through the input event.
let mixPointer=null
function dragMix(e){
 if(e.pointerId!==mixPointer)return
 const {left,width}=presentMix.getBoundingClientRect()
 const value=Math.round(100*Math.min(1,Math.max(0,(e.clientX-left-8)/Math.max(1,width-16))))
 if(value!==+presentMix.value){
  presentMix.value=value
  presentMix.dispatchEvent(new Event('input',{bubbles:true}))
 }
}
presentMix.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 mixPointer=e.pointerId
 presentMix.setPointerCapture(mixPointer)
 dragMix(e)
}
presentMix.onpointermove=dragMix
presentMix.onpointerup=e=>{
 if(e.pointerId!==mixPointer)return
 dragMix(e)
 mixPointer=null
 presentMix.dispatchEvent(new Event('change',{bubbles:true}))
}
presentMix.onpointercancel=presentMix.onlostpointercapture=e=>{
 if(e.pointerId===mixPointer)mixPointer=null
}
})()
