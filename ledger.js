import {tiers,masteryAdjustment} from './cultivation.js'
// Transactions are a bounded, read-only explanation of the wallet. Imported
// history never changes purchases, rewards or the spendable balance.
import {balance,estateItems,masteryFruit,ownsEstate,paidItems,upgrades} from './fruit.js'
const snapshots=new WeakMap(),limit=100
const starter=balance({mastered:[],fruit:{harvests:{},owned:{},upgrades:[]}})
const sum=items=>Object.values(items??{}).reduce((a,b)=>a+b,0)
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
function snapshot(state){
 const {fruit,mastered}=state
 const total=balance(state)
 const costs=new Map([['Verse purchase',-sum(fruit.owned)]])
 for(const item of tiers)if(fruit.tiers?.[item.id])costs.set(item.name,-item.cost)
 for(const item of upgrades)if(fruit.upgrades.includes(item.id))costs.set(item.name,-item.cost)
 for(const item of estateItems){
  const paid=paidItems(state)[item.id]
  if(paid)costs.set(item.name,-paid)
 }
 const spent=[...costs.values()].reduce((a,b)=>a-b,0)-(fruit.overlap||0)
 const earned=total-starter+spent
 const adjustment=masteryAdjustment(fruit)
 const mastery=masteryFruit(mastered.length)+adjustment,harvest=sum(fruit.harvests),reviews=sum(fruit.reviews)
 const amounts=new Map([
  ['Verse mastery',10*mastered.length+adjustment],
  ['Mastery milestone',mastery-10*mastered.length-adjustment],
  ['Vineyard harvest',harvest],
  ['Review reward',reviews],
  ['Daily checklist',earned-mastery-harvest-reviews],
  ['Merge credit',fruit.overlap||0],
  ...costs
 ])
 return {amounts,balance:total,earned,spent,starter}
}
function validTarget(state,id){
 return !!id&&ownsEstate(state,'treasury')&&estateItems.some(e=>e.id===id&&e.cost&&!e.parent&&!ownsEstate(state,id))
}
export function ledgerData(state,data){
 const out={}
 if(validTarget(state,data.target))out.target=data.target
 if(!Array.isArray(data.ledger)||!data.ledger.length)return out
 // Bound imported claims by the actual lifetime total for each reason.
 const {amounts}=snapshot(state),entries=[]
 for(const entry of data.ledger.slice(0,limit)){
  if(!entry)continue
  const {day,reason,amount}=entry
  const available=amounts.get(reason)
  if(!available||!Number.isSafeInteger(amount)||Math.sign(amount)!==Math.sign(available)||
    Math.abs(amount)>Math.abs(available)||!dateOK(day))continue
  amounts.set(reason,available-amount)
  entries.push({day,reason,amount})
 }
 if(entries.length)out.ledger=entries
 return out
}
export function mergeLedger(state,backup){
 // Keep one copy of shared history even if two devices have repeated
 // transactions of the same amount on the same day.
 const entries=[...(state.ledger??[])]
 const counts=new Map()
 for(const entry of entries){
  const key=JSON.stringify(entry)
  counts.set(key,(counts.get(key)||0)+1)
 }
 for(const entry of backup.ledger??[]){
  const key=JSON.stringify(entry)
  if(counts.get(key))counts.set(key,counts.get(key)-1)
  else entries.push(entry)
 }
 const target=state.target??backup.target
 delete state.target
 delete state.ledger
 Object.assign(state,ledgerData(state,{target,ledger:entries.sort((a,b)=>b.day.localeCompare(a.day))}))
}
export function track(state,today,importing=false){
 if(state.target&&!validTarget(state,state.target))delete state.target
 const previous=snapshots.get(state),current=snapshot(state)
 snapshots.set(state,current)
 if(!previous||importing||!dateOK(today))return
 const changes=[]
 for(const [reason,value] of current.amounts){
  const amount=value-(previous.amounts.get(reason)??0)
  if(amount)changes.push({day:today,reason,amount})
 }
 if(changes.length)state.ledger=[...changes,...(state.ledger??[])].slice(0,limit)
}
export function totals(state){
 const {balance,earned,spent}=snapshot(state)
 const entries=state.ledger??[]
 const opening=balance-entries.reduce((n,e)=>n+e.amount,0)
 return {balance,earned,starter,spent,opening,entries}
}
