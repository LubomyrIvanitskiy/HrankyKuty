// The name of a building row: its section or landmark, or else its place on the map. zones/rozdil.json keeps an object for each.
// Gives [name, [x, z]].
export function partOf([,,,,p,id]){
 let x=0,z=0
 for(const q of p){x+=q[0]/p.length;z+=q[1]/p.length}
 return [typeof id==='string'&&id?id:'map:'+Math.round(x)+','+Math.round(z),[x,z]]
}
