// Places nobody has filmed, as the people of the town remember them.
import {willow} from '../props.js?v=sv14'
// Island in the lake by Shashkevycha street: "weeping willows, many of them".
// How many there are, how tall and where they stand is a guess.
const willows=[[-1560.3,-96.2,8.5,3.9],[-1558.6,-102.6,9.5,4.3],[-1553.6,-103.8,8,3.8],[-1549,-100.4,9,4.2],[-1547.3,-94.6,8,3.8],[-1551.6,-92.6,7.5,3.5],[-1556.4,-90.2,9,4.2],[-1554.6,-97.6,11,4.8],[-1559.4,-91.9,7,3.4]]
export default {
 id:'s18',
 props:[{at:[-1554,-97],draw(t){for(const [x,z,h,r] of willows)willow(t,[x,z],h,r)}}]
}
