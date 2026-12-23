import {canonicalReference} from './references.js'

export const upgrades=[
 {id:'vines',name:'Harvest cart',cost:12,goal:0},
 {id:'well',name:'Irrigation trough',cost:20,goal:3},
 {id:'mill',name:'Harvest awning',cost:30,goal:5}
]
const starter=20,verseCost=2
export const masteryFruit=count=>count+5*Math.floor(count/5)
export const harvestGoals=[12,35,75]
const yieldFor=(count,items)=>4+harvestGoals.filter(goal=>count>=goal).length+items.length
const sum=record=>Object.values(record).reduce((total,n)=>total+n,0)
const spent=fruit=>sum(fruit.owned)+upgrades.reduce((n,item)=>n+(fruit.upgrades.includes(item.id)?item.cost:0),0)
const amount=(fruit,count)=>starter+masteryFruit(count)+sum(fruit.harvests)+(fruit.overlap||0)-spent(fruit)
const validDay=date=>typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&
 Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
const record=value=>value&&typeof value==='object'&&!Array.isArray(value)

// Keep evidence of each unique reward or expense. A repeated review, restore,
// or unlock never increments a client-supplied wallet total.
export function cleanFruit(raw={owned:{},harvests:{},upgrades:[]},cards=[],count=0){
 const invalid=()=>{throw Error('Invalid fruit history')}
 if(!record(raw)||!record(raw.owned)||!record(raw.harvests)||!Array.isArray(raw.upgrades)||
    Object.keys(raw.owned).length>32000||Object.keys(raw.harvests).length>50000)invalid()
 const fruit={owned:{},harvests:{},upgrades:[...new Set(raw.upgrades)]}
 for(const id of fruit.upgrades){
  if(!upgrades.some(item=>item.id===id&&count>=item.goal))invalid()
 }
 const maximum=yieldFor(count,fruit.upgrades)
 for(const [date,value] of Object.entries(raw.harvests)){
  if(!validDay(date)||!Number.isInteger(value)||value<4||value>maximum)invalid()
  fruit.harvests[date]=value
 }
 for(const [ref,value] of Object.entries(raw.owned)){
  if(ref.length>60||canonicalReference(ref)!==ref||![0,verseCost].includes(value))invalid()
  fruit.owned[ref]=value
 }
 // Existing and starter cards are already owned, including after removal.
 for(const card of cards){
  const key=canonicalReference(card.ref)
  if(key)fruit.owned[key]??=0
 }
 if(raw.overlap!==undefined){
  if(!Number.isSafeInteger(raw.overlap)||raw.overlap<0||raw.overlap>spent(fruit))invalid()
  fruit.overlap=raw.overlap
 }
 if(amount(fruit,count)<0)invalid()
 return fruit
}

export const balance=state=>amount(state.fruit,state.mastered.length)
export const price=(state,ref)=>Object.hasOwn(state.fruit.owned,canonicalReference(ref))?0:verseCost
export function grant(state,ref){
 const key=canonicalReference(ref)
 if(key)state.fruit.owned[key]??=0
}
export function purchase(state,ref){
 const key=canonicalReference(ref)
 if(!key)return false
 if(Object.hasOwn(state.fruit.owned,key))return true
 if(balance(state)<verseCost)return false
 state.fruit.owned[key]=verseCost
 return true
}
export const dailyYield=state=>yieldFor(state.mastered.length,state.fruit.upgrades)
export function harvestAmount(state,today){
 return !validDay(today)||Object.hasOwn(state.fruit.harvests,today)?0:dailyYield(state)
}
export function harvest(state,today){
 const amount=harvestAmount(state,today)
 if(amount)state.fruit.harvests[today]=amount
 return amount
}
export function upgrade(state,id){
 const item=upgrades.find(item=>item.id===id)
 if(!item||state.mastered.length<item.goal||state.fruit.upgrades.includes(id)||balance(state)<item.cost+verseCost)return false
 state.fruit.upgrades.push(id)
 return true
}

// Merge after combining the permanent mastery lists. Two independent guest
// libraries can both have spent the same starter fruit or daily harvests.
// Forgive only that shortfall once so a merge never creates harvest debt.
export function mergeFruit(state,other){
 const a=state.fruit,b=other.fruit
 for(const key of ['owned','harvests']){
  for(const [id,value] of Object.entries(b[key]))a[key][id]=Math.max(a[key][id]||0,value)
 }
 a.upgrades=[...new Set([...a.upgrades,...b.upgrades])]
 const overlap=Math.max(a.overlap||0,b.overlap||0,(a.overlap||0)-balance(state))
 if(overlap)a.overlap=overlap
}
