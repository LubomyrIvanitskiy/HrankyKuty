// What a word of a patch may hold, see readPatch() in patch.js.
export const num=(low,high)=>({low,high}),colors={colors:true},color={color:true},yes={yes:true},one=(...words)=>({words}),dir={dir:true}
export const h=num(.03,60),r=num(.1,20)
// What the ground or a roof is made of: the map draws grain, shine or grass over the colour.
export const surfaces={plain:1,asphalt:.51,water:1.5,roof:2,grass:2.2,soil:2.25},surface={surface:Object.keys(surfaces)},tagOf=s=>typeof s==='number'?s:surfaces[s]||1
