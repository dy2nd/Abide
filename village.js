import {terrain,orchard,vines,plot} from './valley.js'
import {property} from './village-properties.js'
import {life} from './village-life.js'

// The positions describe the base of each property in the permanent map.
// A stored village never depends on catalog order or an individual verse ID.
export const landmarks=[
 [1,'Hillside cottage',1080,465,'The first keeper of the vines settles beside the path.'],
 [3,'Stone well',1390,764,'Water for the vines and a place to rest on the vineyard trail.'],
 [5,'Olive mill',1410,457,'A mill catches the breeze over the olive terraces.'],
 [8,'Shepherd’s hut',832,745,'The lamb has a home at the edge of the pasture.'],
 [12,'Vineyard',1110,759,'A shaded arbor marks the heart of the vineyard.'],
 [16,'Watchtower',816,449,'A lookout above the western crossing.'],
 [21,'Bakery',1663,742,'Fresh bread brings neighbors to the eastern lane.'],
 [28,'Bell tower',1654,447,'A bell calls across the hills and terraces.'],
 [35,'Lower vineyard',1102,1058,'New vines take root below the old arbor.'],
 [45,'Lakeside inn',604,1046,'Travelers find a place to stay above the water.'],
 [60,'Upper vineyard',1921,461,'Sunlit rows spread toward the eastern ridge.'],
 [75,'Hilltop farm',2196,447,'The farmstead tends the fields beyond the mill.'],
 [100,'Village gate',1394,1347,'The southern road opens onto the great orchard.'],
 [125,'Pottery workshop',831,1042,'The potter supplies jars for the harvest.'],
 [150,'Honey farm',603,748,'Bees visit the wildflowers along the river.'],
 [180,'Grape press',1394,1046,'The growers bring in their baskets at harvest.'],
 [215,'Weaver’s house',1645,1054,'The weaver prepares cloth for the market.'],
 [250,'Market square',1927,1056,'The eastern lanes come together for market day.'],
 [300,'Scriptorium',2199,751,'A quiet room for copying and studying the Scriptures.'],
 [375,'Water fountain',1921,745,'A cool stop between the ridge and the market.'],
 [450,'Carpenter’s yard',859,1346,'Timber for bridges, trellises and the village roofs.'],
 [550,'Courtyard garden',1103,1353,'A sheltered garden beside the southern gate.'],
 [675,'Music pavilion',1922,1344,'Musicians gather above the orchard.'],
 [825,'Great hall',2202,1047,'A gathering place for all the families of the valley.'],
 [1000,'Hilltop chapel',2190,1348,'A place for prayer at the end of a long walk through the vines.']
].map(([goal,name,x,y,description])=>({goal,name,x,y,description}))

function amount(value){
 return Number.isSafeInteger(value)&&value>0?value:0
}
export function villageSnapshot(verses,trees){
 return {version:1,verses:amount(verses),trees:amount(trees)}
}

function draw(snapshot,box,animated){
 const {verses,trees}=snapshot
 const sites=landmarks.filter(p=>p.goal<=verses)
 const buildings=sites.map(({goal,name,x,y})=>
  `<g transform="translate(${x} ${y})" data-site="${goal}"><title>${name}</title>${property(goal)}</g>`).join('')
 return `<svg class="valley" xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="The vineyard valley with ${sites.length} landmarks and ${trees} daily trees" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${terrain()}${landmarks.map(p=>plot(p,verses>=p.goal)).join('')}${vines(verses)}${orchard(trees)}${buildings}${life(verses,animated)}</svg>`
}

export function mapSVG(n,days){
 return draw(villageSnapshot(n,days),'700 0 1000 1000',true)
}
export function widgetSVG(n,days,shape='square'){
 n=amount(n)
 const wide=shape==='wide'
 // Open the camera as districts are settled. A late widget should show
 // the southern gate and the chapel as well as the original cottage.
 const box=wide
  ? n>=100?'0 202 2400 1200':n>=35?'0 0 2400 1200':'465 0 1800 900'
  : n>=75?'518 0 1800 1800':n>=60?'550 0 1500 1500':n>=35?'465 0 1500 1500':n>=21?'600 0 1250 1250':'700 0 1000 1000'
 return draw(villageSnapshot(n,days),box,false).replace('<svg ',`<svg width="${wide?1200:600}" height="600" `)
}
