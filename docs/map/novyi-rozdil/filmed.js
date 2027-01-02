// The film of Novyi Rozdil for the engine: its sections, landmarks and streets. See film.js.
import {useFilm} from './film.js?v=sv27'
import {deciduous,local,landscape} from './promenade.js?v=sv27'
import {footpath,along,street,yard,placeYard} from './street-detail.js?v=sv27'
import {drawSite,identify} from './landmarks.js?v=sv27'
import {between} from './between.js?v=sv27'
import {drawSection,near,driven,touches} from './sections.js?v=sv27'
useFilm({local,near,clear:(x,z)=>local(x,z,21)||near(x,z,45),winter:near,touches,driven,onStreet:along,identify,placeYard,landscape,yardCell:'9290-5593',landCells:['9289-5593','9290-5593'],
 footpath,street,yard,deciduous,drawSection,between,drawSite})
