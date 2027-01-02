// What the engine of a town asks about the places that were filmed. The engine itself (scene.js, mesh.js, data.js, hard.js,
// net.js, woods.js) knows no settlement: without a film every building, street and wood is drawn from the map data alone.
// filmed.js gives the answers of Novyi Rozdil. A settlement without a film does not load a line of it.
const no=()=>false,none=()=>{}
export const film={
 // Is a filmed street near? Does it touch this square? Does it go along here?
 local:no,near:no,touches:no,driven:no,onStreet:no,
 // Are the trees of the map data left out here, because those that stand here are known? Is it leafless here, as filmed?
 clear:no,winter:no,
 // Filmed buildings take their names among the rows of a square.
 identify:rows=>rows,placeYard:null,landscape:null,yardCell:'',landCells:[],
 footpath:none,street:none,yard:none,deciduous:none,drawSection:none,between:none,drawSite:none,
 filmed:false
}
export const useFilm=o=>Object.assign(film,o,{filmed:true})
