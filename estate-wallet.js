import {estates} from './estates.js'

// Old villages earned permanent buildings at these milestones. An early
// annex is a new way to obtain the same property, never another charge.
const previous={tower:15,bell:21,gate:45,press:70,market:85,scriptorium:100,hall:200}
const extras=[
 ['trellis','Carved trellis',45,5,'vineyard'],['arbor','Shaded arbor',175,12,'vineyard'],
 ['sage','Sage scarf',25,5,'pip'],['blue','Blue scarf',25,5,'pip'],
 ['chicks','Chicks and larger run',45,8,'coop'],['lambs','Lambs and shelter',60,5,'sheep'],
 ['dock','Timber dock and boat',90,30,'fishing'],['paths','Stone paths',75,25,'mason'],
 ['bridge','Bridge masonry',125,25,'mason'],['walls','Gate walls',150,45,'mason']
].map(([id,name,cost,goal,parent])=>({id,name,cost,goal,parent}))
const trees=Array.from({length:12},(_,plot)=>[['olive',10],['fig',15],['cypress',20]].map(([species,cost])=>({
 id:'tree'+plot+species,name:species[0].toUpperCase()+species.slice(1)+' · Plot '+(plot+1),
 parent:'trees',plot,species,cost,goal:plot<6?1:25
}))).flat()
export const estateItems=[...estates.map(e=>({...e,legacy:previous[e.id]})),...extras,...trees]
const catalog=new Map(estateItems.map(item=>[item.id,item]))
export const paidItems=state=>state.fruit?.estate?.paid??{}
export function ownsEstate(state,id){
 const item=catalog.get(id)
 return !!item&&(!item.cost?state.mastered.length>=item.goal:Object.hasOwn(paidItems(state),id))
}
function prerequisites(item,paid,count){
 return count>=item.goal&&(!item.parent||!catalog.get(item.parent).cost||Object.hasOwn(paid,item.parent))
  &&(item.id!=='walls'||Object.hasOwn(paid,'gate'))
}
function occupied(item,paid){
 return item.plot!==undefined&&trees.some(t=>item.plot===t.plot&&Object.hasOwn(paid,t.id))
}
export function allowedEstate(state,id){
 const item=catalog.get(id),paid=paidItems(state)
 return !!item?.cost&&!Object.hasOwn(paid,id)&&!occupied(item,paid)&&prerequisites(item,paid,state.mastered.length)
}
export function readEstate(raw,count,validDay){
 const paid={},dates={}
 if(raw===undefined){
  for(const item of estateItems)if(item.legacy<=count)paid[item.id]=0
 }else{
  const invalid=()=>{throw Error('Invalid estate history')}
  const record=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=catalog.size
  if(raw?.version!==1||!record(raw.paid)||!record(raw.dates))invalid()
  for(const [id,value] of Object.entries(raw.paid)){
   const item=catalog.get(id)
   if(!item?.cost||!prerequisites(item,raw.paid,count)||
      (value!==item.cost&&!(value===0&&item.legacy<=count))||occupied(item,paid))invalid()
   paid[id]=value
  }
  for(const [id,day] of Object.entries(raw.dates)){
   if(!Object.hasOwn(paid,id)||!paid[id]||!validDay(day))invalid()
   dates[id]=day
  }
 }
 return {version:1,paid,dates}
}
export function combineEstate(a,b){
 for(const [id,cost] of Object.entries(b.paid)){
  const item=catalog.get(id)
  // Preserve the existing planting on conflicting imports. Do not charge
  // a second tree for the same spot. Preserve actual purchases where
  // a second device recorded the same property as a legacy unlock.
  if(occupied(item,a.paid))continue
  a.paid[id]=Math.max(a.paid[id]??0,cost)
  if(!a.paid[id])delete a.dates[id]
  else if(b.dates[id]&&(!a.dates[id]||b.dates[id]<a.dates[id]))a.dates[id]=b.dates[id]
 }
}
