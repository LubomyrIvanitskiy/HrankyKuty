// Street sections reconstructed from the survey drive, one module per section.
// Add a module here once it is checked against the footage. Shape of a module:
//   export default {
//     id:'s01',
//     route:[[x,z],...],             // driven centreline, gets pavements and kerbs
//     pave:false,                    // no pavements along it (yards, village lanes)
//     buildings:[{at:[x,z],floors:5,front:'wbsw',...}],  // see ../block.js; at = any point inside
//     // or {at,draw(p,tools){}} for a one-off facade; outline:[...] replaces a clipped contour
//     hide:[[x,z],...],              // mapped outlines to drop, e.g. the other half of a clipped one
//     props:[{at:[x,z],draw({at,ground,quad,tri,detail}){}}],
//     trees:[[x,z,height,radius],...]
//   }
// Coordinates are local metres: x=(lon-24.164)*74100, z=(lat-49.472)*111180.
export default []
