import {photoClothes} from './wardrobe.js'
import {vineyardDetails} from './vineyard-details.js'
import {paidTrees,plots} from './paid-trees.js'
import {carvedTrellis,shadedArbor} from './estate-vines.js'
import {estates} from './estates.js'
export {estates}
import {littleSite,pathTo,checklistSign,waymark} from './estate-art.js'
import {decoration} from './decor.js'
// Terrain and masonry share one set of path coordinates.
import {terrain,orchard,vines,plot} from './valley.js'
import {property} from './village-properties.js'
import {life} from './village-life.js'

// The positions describe the base of each property in the permanent map.
// Each row starts with the mastery goal and a permanent art ID. Art IDs
// select the same grounds, artwork and residents as before the rebalance.
export const landmarks=[
 [1,1,'Hillside cottage',1080,465,'The first keeper of the vines settles beside the path.'],
 [3,3,'Stone well',1390,764,'Water for the vines and a place to rest on the vineyard trail.'],
 [5,5,'Olive mill',1452,460,'A mill catches the breeze over the olive terraces.'],
 [8,8,'Shepherd’s hut',810,672,'The lamb has a home at the edge of the pasture.'],
 [12,12,'Vineyard',1110,759,'A shaded arbor marks the heart of the vineyard.'],
 [15,16,'Watchtower',811,343,'A lookout above the western crossing.'],
 [18,21,'Bakery',1646,915,'Fresh bread brings neighbors to the eastern lane.'],
 [21,28,'Bell tower',1698,357,'A bell calls across the hills and terraces.'],
 [25,35,'Lower vineyard',976,1055,'New vines take root below the old arbor.'],
 [30,45,'Lakeside inn',604,994,'Travelers find a place to stay above the water.'],
 [35,60,'Upper vineyard',1910,622,'Sunlit rows spread toward the eastern ridge.'],
 [40,75,'Hilltop farm',2188,433,'The farmstead tends the fields beyond the mill.'],
 [45,100,'Village gate',1380,1338,'Pass between stone walls and grapevines from the southern road into the vineyard.'],
 [50,125,'Pottery workshop',776,1254,'The potter supplies jars for the harvest.'],
 [60,150,'Basket workshop',-185,760,'Willow baskets carry fresh oranges from the orchard to market.'],
 [70,180,'Grape press',1314,1078,'The growers bring in their baskets at harvest.'],
 [80,215,'Weaver’s house',2540,945,'The weaver prepares cloth for the market.'],
 [85,250,'Market square',1910,1145,'The eastern lanes come together for market day.'],
 [100,300,'Scriptorium',-415,1305,'A quiet room for copying and studying the Scriptures.'],
 [115,375,'Water fountain',2078,922,'A cool stop between the ridge and the market.'],
 [130,450,'Carpenter’s yard',1925,1990,'Timber for bridges, trellises and the village roofs.'],
 [150,550,'Courtyard garden',2745,485,'A sheltered garden on the eastern ridge.'],
 [175,675,'Music pavilion',920,2370,'Musicians gather above the orchard.'],
 [200,825,'Great hall',2900,1800,'A gathering place for all the families of the valley.'],
 [250,1000,'Hilltop chapel',-685,579,'A place for prayer at the end of a long walk through the vines.']
].map(([goal,artId,name,x,y,description])=>({goal,artId,name,x,y,description}))

function amount(value){
 return Number.isSafeInteger(value)&&value>0?value:0
}
export function villageSnapshot(verses,trees){
 return {version:1,verses:amount(verses),trees:amount(trees)}
}

function draw(snapshot,box,animated,upgrades,layered=false){
 const built=new Set(Array.isArray(upgrades)?upgrades:[])
 const {verses,trees}=snapshot
 const bounds=growth(verses)
 const sites=landmarks.filter(p=>p.goal<=verses)
 const realty=new Map(estates.filter(e=>e.artId).map(e=>[e.artId,e]))
 const owned=e=>!e.cost||built.has(e.id)
 const visible=p=>!built.has('estate-v1')||!realty.has(p.artId)||owned(realty.get(p.artId))
 const annexes=estates.filter(e=>e.goal<=verses&&e.id!=='vineyard'&&!sites.some(s=>s.artId===e.artId))
 const paths=estates.filter(e=>owned(e)&&e.goal<=verses&&(e.id==='scriptorium'||annexes.includes(e))).map(pathTo).join('')
 const waymarks=sites.map(s=>realty.get(s.artId)).filter(e=>e&&e.artId!==8&&e.artId!==12&&sites.find(s=>s.artId===e.artId).goal>e.goal).map(waymark).join('')
 const improvements=verses>=5&&built.has('trellis')?carvedTrellis():''
 const awning=verses>=12&&built.has('arbor')?shadedArbor():''
 const buildings=sites.map(site=>{
  const {goal,artId,name,x,y}=site
  const estate=realty.get(artId)
  if(!visible(site))return littleSite({...estate,x,y},false)
  const shape=`<g transform="translate(${x} ${y})" data-site="${goal}"><title>${name}</title>${property(artId,built)}${goal===1?checklistSign(built):""}${goal===3&&built.has("wellGarden")?decoration("wellGarden",51,32):""}${goal===8&&built.has("marketFlags")?decoration("marketFlags",-12,12):""}</g>`
  return estate?`<g data-estate="${estate.id}">${shape}</g>`:shape
 }).join('')
 // Only the interactive map needs a separate paint layer for the walkers.
 const split=layered?`</svg><svg class="residents" aria-hidden="true" viewBox="${box}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">`:''
 return `<svg class="valley" xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="The vineyard valley with ${sites.length} landmarks and ${trees} practice days" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${terrain(built,layered)}${landmarks.filter(p=>p.x>=bounds.x-240&&p.x<=bounds.x+bounds.width+240&&p.y>=bounds.y-240&&p.y<=bounds.y+bounds.height+240).map(p=>plot(p,verses>=p.goal&&visible(p))).join('')}<g data-estate="vineyard">${vines(verses,built.has('vines'),built)}<g transform="translate(1110 759)">${awning}${improvements}</g></g>${paths}${orchard(trees,bounds)}${paidTrees(built)}${buildings}<g data-vineyard="">${vineyardDetails(verses,built)}</g>${waymarks}${annexes.map(e=>littleSite(e,owned(e),built,animated)).join('')}${verses>=1&&built.has("bloomGarden")?decoration("bloomGarden",1054,901):""}${split}${life(new Set(sites.filter(visible).map(p=>p.artId)),animated,animated?null:photoClothes(built))}</svg>`
}

// One opening frame, then one nested region for every earned property.
// Specify edges, not scale factors, so a newly built landmark is never clipped.
const edges=[
 [935,566,1285,916], [819,225,1450,942], [812,208,1540,954],
 [795,162,1582,964], [674,155,1590,995], [646,117,1610,1025],
 [624,42,1640,1050], [576,34,1836,1080], [537,0,1850,1090],
 [490,0,1880,1170], [361,0,1905,1220], [314,0,2074,1280],
 [260,0,2350,1340], [118,0,2400,1460], [0,0,2435,1520],
 [-325,0,2450,1565], [-350,0,2470,1660], [-365,0,2700,1720],
 [-400,0,2720,1820], [-571,0,2735,1880], [-600,0,2760,1970],
 [-620,0,2810,2160], [-645,0,2920,2210], [-655,0,2950,2540],
 [-675,0,3100,2650], [-900,0,3300,3000]
]
export function growth(n){
 const stage=landmarks.filter(site=>site.goal<=amount(n)).length
 const [x,y,right,bottom]=edges[stage]
 return {x,y,width:right-x,height:bottom-y}
}

export function mapSVG(n,days,upgrades=[],layered=false){
 const {x,y,width,height}=growth(n)
 return draw(villageSnapshot(n,days),[x,y,width,height].join(' '),true,upgrades,layered)
}
export function widgetSVG(n,days,shape='square',upgrades=[]){
 const {x,y,width,height}=growth(n)
 const wide=shape==='wide'
 // Use the current estate in both formats. Keep the grape harvest in frame
 // in the compact opening widget and favor the new property on later crops.
 const w=Math.min(width,height*(wide?2:1))
 const h=w/(wide?2:1)
 const newest=landmarks.filter(site=>site.goal<=amount(n)).at(-1)
 const centerX=newest?Math.min(newest.x+w/2-120,Math.max(newest.x-w/2+120,(newest.x+1110)/2)):1110
 const centerY=newest?Math.min(newest.y+h/2-245,Math.max(newest.y-h/2+22,(newest.y+640)/2)):787
 // Keep purchased plantings inside a still when that crop can fit them.
 const planted=plots.filter((_,i)=>['olive','fig','cypress'].some(s=>Array.isArray(upgrades)&&upgrades.includes('tree'+i+s)))
 function frame(axis,span,center){
  const preferred=center-span/2
  if(!planted.length)return preferred
  const min=Math.min(...planted.map(pt=>pt[axis]-pt[2]*(axis?103:50)))
  const max=Math.max(...planted.map(pt=>pt[axis]+pt[2]*(axis?6:50)))
  if(max-min>span)return (min+max-span)/2
  return Math.min(min,Math.max(max-span,preferred))
 }
 const left=Math.max(x,Math.min(x+width-w,frame(0,w,centerX)))
 const top=Math.max(y,Math.min(y+height-h,frame(1,h,centerY)))
 return draw(villageSnapshot(n,days),[left,top,w,h].join(' '),false,upgrades)
  .replace('<svg ',`<svg width="${wide?1200:600}" height="600" `)
}

// Photographs have a subject of their own. Keep the widget camera independent.
export function albumSVG({n,days,flags},[cx,cy,span]){
 const {x,y,width,height}=growth(n)
 const size=Math.min(width,height,span)
 const left=Math.max(x,Math.min(x+width-size,cx-size/2))
 const top=Math.max(y,Math.min(y+height-size,cy-size/2))
 return draw(villageSnapshot(n,days),[left,top,size,size].join(' '),false,flags)
  .replace('<svg ','<svg width="720" height="720" ')
}
