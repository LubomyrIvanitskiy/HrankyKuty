// Connects the street sections to the streamed city. Sections never edit shared files.
import sections from './sections/index.js?v=sv28'
import {makeStreets} from './streets.js?v=sv28'
export const {routes,near,touches,along,driven,claim,drawSection}=makeStreets(sections)
