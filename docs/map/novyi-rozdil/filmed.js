// The film of Novyi Rozdil for the engine: its sections, landmarks and streets. See film.js.
import {useFilm} from './film.js?v=sv24'
import {deciduous,local,landscape} from './promenade.js?v=sv24'
import {footpath,along,street,yard,placeYard} from './street-detail.js?v=sv24'
import {drawSite,identify} from './landmarks.js?v=sv24'
import {between} from './between.js?v=sv24'
import {drawSection,near,driven,touches} from './sections.js?v=sv24'
useFilm({local,near,touches,driven,onStreet:along,identify,placeYard,landscape,yardCell:'9290-5593',landCells:['9289-5593','9290-5593'],
 footpath,street,yard,deciduous,drawSection,between,drawSite})
