// Every tier is a permanent purchase. Dates record ownership; effects are
// evaluated when the next harvest or first mastery happens, never on load.
function path(prefix,rows){
 return rows.map(([name,cost,value,ref],i)=>({id:prefix+(i+1),name,cost,ref,value}))
}
export const paths={
 cultivation:path('grow',[
  ['Pruning tools',25,10,'Isaiah 5:2'],['Fertile soil',40,12,'Luke 8:15'],
  ['Irrigation channels',60,15,'Psalm 65:9'],['Vineyard terraces',80,17,'Matthew 13:8'],
  ['Abundant vineyard',100,20,'John 15:8']
 ]),
 word:path('word',[
  ['Taking root',20,12,'Psalm 1:3'],['Growing deeper',35,14,'Jeremiah 17:8'],
  ['Strong branches',50,16,'John 15:2'],['Bearing fruit',75,18,'Galatians 5:22'],
  ['Fruit that lasts',100,20,'John 15:16']
 ]),
 capacity:path('cap',[['Growing',20,3],['Flourishing',35,4],['Abundant',50,Infinity]])
}
export const tiers=Object.values(paths).flat()
const byId=new Map(tiers.map(item=>[item.id,item]))
const previous=new Map(Object.values(paths).flatMap(items=>items.map((item,i)=>[item.id,items[i-1]?.id])))
const contains=(fruit,id)=>Object.hasOwn(fruit.tiers??{},id)
export const ownsTier=(state,id)=>byId.has(id)&&contains(state.fruit,id)
export const tierCost=fruit=>tiers.reduce((total,t)=>total+(contains(fruit,t.id)?t.cost:0),0)
function level(fruit,items,base,day){
 for(const item of items)if(contains(fruit,item.id)&&(!day||fruit.tiers[item.id]<=day))base=item.value
 return base
}
export const rewardRate=state=>level(state.fruit,paths.word,10)
export const dailyLimit=state=>level(state.fruit,paths.capacity,2)
export const cultivationYield=(fruit,day)=>level(fruit,paths.cultivation,
 fruit.upgrades.includes('mill')?8:fruit.upgrades.includes('well')?5:fruit.upgrades.includes('vines')?3:2,day)
export const tierHarvest=(fruit,day,amount)=>paths.cultivation.some(item=>item.value===amount&&fruit.tiers?.[item.id]<=day)
export const rewardedToday=(state,today)=>Object.values(state.fruit.mastery??{}).filter(e=>e.day===today&&e.amount>0).length
const farm=['vines','well','mill']
function eligible(fruit,mastered,item,day){
 const prerequisite=previous.get(item.id)
 return (!prerequisite||contains(fruit,prerequisite)&&fruit.tiers[prerequisite]<=day)&&(!item.ref||mastered.has(item.ref))&&
  (item.id!=='grow1'||farm.every(id=>fruit.upgrades.includes(id)))
}
export function tierOffer(state,id,day){
 const item=byId.get(id)
 if(item&&!contains(state.fruit,id)&&eligible(state.fruit,new Set(state.mastered),item,day))return item
}

// Unrecorded numbers are legacy grants at the old rate of 10. Recorded
// zeros are final and must survive removal, sync and future capacity upgrades.
const prior=new WeakMap()
export function masteryAdjustment(fruit){
 return Object.values(fruit.mastery??{}).reduce((delta,e)=>delta+e.amount-10,0)
}
export function recordMastery(state,addedRefs,today){
 const {fruit,mastered}=state
 const seen=prior.get(fruit)??new Set()
 let available=level(fruit,paths.capacity,2,today)-rewardedToday(state,today)
 const rate=level(fruit,paths.word,10,today),known=new Set(mastered)
 let gained=0,count=0
 for(const ref of addedRefs){
  if(!known.has(ref)||seen.has(ref)||Object.hasOwn(fruit.mastery??{},ref))continue
  const amount=available>0?rate:0
  available--
  fruit.mastery??={}
  fruit.mastery[ref]={day:today,amount}
  seen.add(ref)
  gained+=amount
  count++
 }
 prior.set(fruit,known)
 return gained+5*(Math.floor(mastered.length/5)-Math.floor((mastered.length-count)/5))
}
export function readCultivation(raw,fruit,mastered,validDay){
 prior.set(fruit,new Set(mastered))
 const invalid=()=>{throw Error('Invalid vineyard rewards')}
 if(raw.tiers!==undefined){
  if(!raw.tiers||typeof raw.tiers!=='object'||Array.isArray(raw.tiers))invalid()
  fruit.tiers={}
  for(const [id,day] of Object.entries(raw.tiers)){
   if(!byId.has(id)||!validDay(day))invalid()
   fruit.tiers[id]=day
  }
  for(const id of Object.keys(fruit.tiers))if(!eligible(fruit,mastered,byId.get(id),fruit.tiers[id]))invalid()
 }
 if(raw.mastery===undefined)return
 if(!raw.mastery||typeof raw.mastery!=='object'||Array.isArray(raw.mastery))invalid()
 const paid=new Map()
 fruit.mastery={}
 for(const [ref,entry] of Object.entries(raw.mastery)){
  if(!mastered.has(ref)||!entry||!validDay(entry.day))invalid()
  const {day,amount}=entry
  const rate=level(fruit,paths.word,10,day),limit=level(fruit,paths.capacity,2,day)
  if(amount!==0&&(!Number.isInteger(amount)||amount<10||amount>rate||amount%2))invalid()
  if(amount){
   const total=(paid.get(day)??0)+1
   if(total>limit)invalid()
   paid.set(day,total)
  }
  fruit.mastery[ref]={day,amount}
 }
}
export function mergeCultivation(state,other){
 const a=state.fruit,b=other.fruit
 // Read each original library before joining its reward records. A legacy
 // mastery already earned 10 and must never be erased by a capped retry.
 const legacy=new Set()
 for(const ref of prior.get(a)??[])if(!a.mastery?.[ref])legacy.add(ref)
 for(const ref of other.mastered)if(!b.mastery?.[ref])legacy.add(ref)
 for(const [id,day] of Object.entries(b.tiers??{})){
  a.tiers??={}
  if(!contains(a,id)||day<a.tiers[id])a.tiers[id]=day
 }
 for(const [ref,entry] of Object.entries(b.mastery??{})){
  a.mastery??={}
  const existing=a.mastery[ref]
  // Preserve a capped zero on either branch. Otherwise retain the first
  // credit, with the lower amount breaking a same-day tie.
  if(!existing||existing.amount&&(entry.amount===0||entry.day<existing.day||
    entry.day===existing.day&&entry.amount<existing.amount))a.mastery[ref]={...entry}
 }
 // Two devices can each have been offline with available slots. Resolve
 // ties identically in both merge orders and never create another payout.
 const paid=new Map()
 for(const ref of Object.keys(a.mastery??{}).sort()){
  const entry=a.mastery[ref]
  if(entry.amount){
   const count=(paid.get(entry.day)??0)+1
   paid.set(entry.day,count)
   if(count>level(a,paths.capacity,2,entry.day))entry.amount=0
  }
  if(entry.amount===0&&legacy.has(ref))delete a.mastery[ref]
 }
 prior.set(a,new Set(state.mastered))
}
