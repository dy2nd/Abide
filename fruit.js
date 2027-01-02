import {garment} from './wardrobe.js'
import {tierOffer,tierCost,cultivationYield,tierHarvest,recordMastery,readCultivation,mergeCultivation,masteryAdjustment} from './cultivation.js'
export {paths,ownsTier,rewardRate,dailyLimit,rewardedToday} from './cultivation.js'
import {ownsEstate,allowedEstate,combineEstate,estateItems,paidItems,readEstate} from './estate-wallet.js'
export {allowedEstate,estateItems,paidItems,ownsEstate} from './estate-wallet.js'
import {reviewBonus} from './learning.js'
import {canonicalReference} from './references.js'

export const upgrades=[
 {id:'vines',name:'Harvest cart',cost:12,goal:0},
 {id:'well',name:'Irrigation trough',cost:20,goal:3},
 {id:'mill',name:'Harvest awning',cost:30,goal:5},
 {id:'growerHome',name:'Grower’s cottage',cost:30,goal:1,home:true},
 {id:'bakerHome',name:'Baker’s cottage',cost:90,goal:18,home:true},
 {id:'bloomGarden',name:'Vineyard blooms',cost:12,goal:1,decor:true},
 {id:'wellGarden',name:'Well garden',cost:22,goal:3,decor:true},
 {id:'marketFlags',name:'Festival lights',cost:35,goal:8,decor:true}
]
const starter=20,verseCost=2
export const masteryFruit=count=>10*count+5*Math.floor(count/5)
export const harvestGoals=[12,25,40]
const farmBonus=items=>upgrades.filter(item=>!item.home&&!item.decor&&items.includes(item.id)).length
const yieldFor=(count,items)=>2+harvestGoals.filter(goal=>count>=goal).length+farmBonus(items)
// Retain older collections even though a fully developed farm now yields 8.
const legacyYield=(count,items)=>4+[12,35,75].filter(goal=>count>=goal).length+farmBonus(items)
const sum=record=>Object.values(record).reduce((total,n)=>total+n,0)
const spent=fruit=>tierCost(fruit)+sum(fruit.estate?.paid||{})+sum(fruit.owned)+upgrades.reduce((n,item)=>n+(fruit.upgrades.includes(item.id)?item.cost:0),0)
const amount=(fruit,count)=>starter+masteryFruit(count)+masteryAdjustment(fruit)+sum(fruit.harvests)+sum(fruit.reviews||{})+dailyCredits(fruit)+(fruit.overlap||0)-spent(fruit)
const validDay=date=>typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&
 Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
const record=value=>value&&typeof value==='object'&&!Array.isArray(value)

// Keep Medium's historical fields for existing saves. Only days explicitly
// upgraded to quests can earn Easy or Hard. Opening an old backup therefore
// never pays a new bonus for every completed checklist in its history.
export const questRewards=Object.freeze({easy:5,medium:15,hard:25})
export const dailyBonus=questRewards.medium
const blankDay=()=>({refs:[],review:false,read:false})
const oldChecklist=entry=>entry.refs.length===2&&entry.review&&entry.read
const hasMastery=entry=>entry.mastery===true||oldChecklist(entry)
const hardWork=entry=>entry.quest?.numbers.length===2&&entry.quest.reviews===2
// A historical read had no reference. Preserve tiers it actually paid,
// without assigning invented readings or unlocking a higher tier later.
function legacyTier(entry){
 if(entry.legacyRead)return entry.legacyRead
 if(!entry.read||entry.contexts)return 0
 if(oldChecklist(entry))return hardWork(entry)?3:2
 return entry.quest?.correct?1:0
}
function prizes(entry){
 const reads=Math.max(legacyTier(entry),entry.contexts?.length||0)
 const easy=!!entry.quest?.correct&&reads>=1
 const medium=hasMastery(entry)&&entry.review&&reads>=2
 const hard=medium&&hardWork(entry)&&reads>=3
 return {easy,medium,hard,earned:(easy?questRewards.easy:0)+(medium?dailyBonus:0)+(hard?questRewards.hard:0)}
}
const dailyCredits=fruit=>Object.values(fruit.daily??{}).reduce((n,entry)=>n+prizes(entry).earned,0)
export function dailyStatus(state,today){
 const entry=state.fruit.daily?.[today]||blankDay()
 return {practice:Number(hasMastery(entry)),review:entry.review,read:entry.read,bonus:prizes(entry).medium,
  hasReview:state.cards.some(c=>c.n===3),refs:hasMastery(entry)?entry.refs.slice(0,1):[]}
}
export function questStatus(state,today){
 const entry=state.fruit.daily?.[today]??blankDay()
 return {contexts:[...(entry.contexts??[])],correct:entry.quest?.correct??(entry.review||hasMastery(entry)),
  mastered:entry.quest?.numbers.length||Number(hasMastery(entry)),
  reviews:entry.quest?.reviews??Number(entry.review),...prizes(entry)}
}
function startQuests(entry){
 return {correct:entry.review||hasMastery(entry),numbers:[],reviews:Number(entry.review)}
}
function addNumbers(entry,numbers,ref){
 entry.quest.numbers=[...new Set([...entry.quest.numbers,...numbers])].slice(0,2)
 if(!entry.quest.numbers.length)return
 entry.quest.correct=true
 if(!hasMastery(entry)){
  const first=ref||entry.quest.numbers[0]
  entry.refs=[first,first]
  entry.mastery=true
 }
}
export function resumeQuests(state,today){
 if(!validDay(today))return false
 const fruit=state.fruit
 const entry=fruit.daily?.[today]??blankDay()
 const numbers=new Set(entry.quest?.numbers)
 if(numbers.size===2)return false
 for(const [ref,credit] of Object.entries(fruit.mastery??{})){
  if(credit.day===today)numbers.add(ref)
  if(numbers.size===2)break
 }
 // Pre-3.32 saves record only the first passage. A single reference
 // identifies one certain number, while a range may overlap older work.
 if(entry.mastery&&state.mastered.includes(entry.refs[0])&&!fruit.mastery?.[entry.refs[0]])numbers.add(entry.refs[0])
 // Only the legacy qualification flag proves a correct answer. A harvest
 // is now available without practice and must never advance a daily quest.
 const practiced=fruit.qualified===today
 if(!numbers.size&&!fruit.daily?.[today]&&!practiced)return false
 if(entry.quest&&numbers.size===entry.quest.numbers.length&&(!practiced||entry.quest.correct))return false
 entry.quest??=startQuests(entry)
 if(practiced)entry.quest.correct=true
 addNumbers(entry,numbers)
 fruit.daily??={}
 fruit.daily[today]=entry
 return true
}

function newNumbers(state,ref,addedRefs,today){
 const [prefix,range]=ref.split(':')
 const [start,end=start]=range.split('–').map(Number)
 const known=new Set(state.mastered)
 const added=addedRefs===undefined?null:new Set(addedRefs)
 const numbers=[]
 for(let n=start;n<=end;n++){
  const key=prefix+':'+n
  const credit=state.fruit.mastery?.[key]
  if(known.has(key)&&(!added||added.has(key))&&(!credit||credit.day===today))numbers.push(key)
 }
 return numbers
}
// The caller checks that a context belongs to today's recommendations.
// Reading doesn't require adding the verse to the library. Other credit
// requires a successful, unhinted response on a saved card.
export function recordDaily(state,today,kind,card,addedRefs){
 if(!validDay(today))return 0
 const ref=typeof card?.ref==='string'&&canonicalReference(card.ref)
 if(!ref)return 0
 let numbers
 if(kind==='context'){
  const refs=state.fruit.daily?.[today]?.contexts??[]
  if(refs.length>=3||refs.includes(ref))return 0
 }else{
  if(!state.cards.includes(card))return 0
  if(kind==='mastery'){
   if(card.n!==3||addedRefs!==undefined&&!Array.isArray(addedRefs))return 0
   numbers=newNumbers(state,ref,addedRefs,today)
   if(!numbers.length)return 0
  }else if(kind==='review'||kind==='recall'){
   if(card.n!==3)return 0
  }else if(kind==='practice'||kind==='extra'){
   if(card.n===3||kind==='extra'&&state.cards.some(c=>c.n===3))return 0
  }else return 0
 }
 const previous=state.fruit.daily?.[today]??blankDay()
 const paid=prizes(previous).earned,hadMastery=hasMastery(previous)
 if(!previous.quest)resumeQuests(state,today)
 state.fruit.daily??={}
 const entry=state.fruit.daily[today]??=blankDay()
 entry.quest??=startQuests(entry)
 if(kind==='context'){
  entry.contexts??=[]
  entry.contexts.push(ref)
  entry.read=true
 }else{
  entry.quest.correct=true
  if(kind==='mastery'){
   addNumbers(entry,numbers,ref)
   if(!hadMastery)entry.refs=[ref,ref]
  }else if(kind==='review'||kind==='extra'||kind==='practice'&&!state.cards.some(c=>c.n===3)){
   entry.review=true
   entry.quest.reviews=Math.min(2,entry.quest.reviews+1)
  }
 }
 return prizes(entry).earned-paid
}

const ownsDecor=(fruit,id)=>upgrades.some(item=>item.decor&&item.id===id)&&fruit.upgrades.includes(id)
// A purchase starts visible. Count changes separately for each decoration
// so restoring an older hidden copy cannot undo a later decision to show it.
export const visibleUpgrades=fruit=>(fruit?.upgrades||[]).filter(id=>(fruit.decorToggles?.[id]||0)%2===0)
export function toggleDecor({fruit},id){
 if(!ownsDecor(fruit,id))return false
 const toggles=fruit.decorToggles??={}
 const next=(toggles[id]||0)+1
 if(!Number.isSafeInteger(next))return false
 toggles[id]=next
 return true
}

// Keep evidence of each unique reward or expense. A repeated review, restore,
// or unlock never increments a client-supplied wallet total.
export function cleanFruit(raw={owned:{},harvests:{},upgrades:[]},cards=[],count=0,mastered=new Set()){
 const invalid=()=>{throw Error('Invalid fruit history')}
 if(!record(raw)||!record(raw.owned)||!record(raw.harvests)||!Array.isArray(raw.upgrades)||
    Object.keys(raw.owned).length>32000||Object.keys(raw.harvests).length>50000)invalid()
 const fruit={owned:{},harvests:{},upgrades:[...new Set(raw.upgrades)],estate:readEstate(raw.estate,count,validDay)}
 // Version 3.19 marked new libraries with a ten-fruit start. Discard
 // that marker so every balance uses the same single 20-fruit grant.
 if(raw.starter!==undefined&&raw.starter!==10)invalid()
 if(raw.daily!==undefined){
  if(!record(raw.daily)||Object.keys(raw.daily).length>50000)invalid()
  fruit.daily={}
  for(const [day,entry] of Object.entries(raw.daily)){
   if(!validDay(day)||!record(entry))invalid()
   const {refs,review,read}=entry
   if(!Array.isArray(refs)||refs.length>2||typeof review!=='boolean'||typeof read!=='boolean')invalid()
   for(const ref of refs)if(typeof ref!=='string'||ref.length>60||canonicalReference(ref)!==ref)invalid()
   if(entry.mastery!==undefined&&(entry.mastery!==true||refs.length!==2||refs[0]!==refs[1]))invalid()
   fruit.daily[day]={refs:hasMastery(entry)?[...refs]:[],review,read,...(entry.mastery?{mastery:true}:{})}
   if(entry.quest!==undefined){
    if(!record(entry.quest))invalid()
    const {correct,reviews,numbers}=entry.quest
    if(typeof correct!=='boolean'||![0,1,2].includes(reviews)||review!==(reviews>0)||
      (!correct&&(review||hasMastery(entry)))||!Array.isArray(numbers)||numbers.length>2||
      new Set(numbers).size!==numbers.length||numbers.some(ref=>!mastered.has(ref))||
      (numbers.length&&!hasMastery(entry)))invalid()
    fruit.daily[day].quest={correct,reviews,numbers:[...numbers]}
   }
   const clean=fruit.daily[day]
   if(entry.contexts!==undefined){
    const refs=entry.contexts
    if(!read||!Array.isArray(refs)||!refs.length||refs.length>3||new Set(refs).size!==refs.length||
       refs.some(ref=>typeof ref!=='string'||ref.length>60||canonicalReference(ref)!==ref))invalid()
    clean.contexts=[...refs]
   }
   if(entry.legacyRead!==undefined){
    if(!read||![1,2,3].includes(entry.legacyRead)||
     entry.legacyRead===1&&!clean.quest?.correct||entry.legacyRead>=2&&!oldChecklist(clean)||
     entry.legacyRead===3&&!hardWork(clean))invalid()
    clean.legacyRead=entry.legacyRead
   }else if(read&&!clean.contexts){
    const paid=legacyTier(clean)
    if(paid)clean.legacyRead=paid
    else clean.read=false
   }
  }
 }
 for(const id of fruit.upgrades){
  if(!upgrades.some(item=>item.id===id&&count>=item.goal))invalid()
 }
 if(raw.reviews!==undefined){
  if(!record(raw.reviews)||Object.keys(raw.reviews).length>100000)invalid()
  fruit.reviews={}
  for(const [key,value] of Object.entries(raw.reviews)){
   const ref=key.slice(11)
   if(!validDay(key.slice(0,10))||key[10]!=='|'||ref.length>60||canonicalReference(ref)!==ref||![2,3,4,5].includes(value))invalid()
   fruit.reviews[key]=value
  }
 }
 if(raw.decorToggles!==undefined){
  if(!record(raw.decorToggles))invalid()
  for(const [id,n] of Object.entries(raw.decorToggles)){
   if(!ownsDecor(fruit,id)||!Number.isSafeInteger(n)||n<1)invalid()
   fruit.decorToggles??={}
   fruit.decorToggles[id]=n
  }
 }
 if(raw.qualified!==undefined){
  if(!validDay(raw.qualified))invalid()
  fruit.qualified=raw.qualified
 }
 readCultivation(raw,fruit,mastered,validDay)
 const maximum=Math.max(legacyYield(count,fruit.upgrades),yieldFor(count,fruit.upgrades),Math.min(8,cultivationYield(fruit)))
 for(const [date,value] of Object.entries(raw.harvests)){
  if(!validDay(date)||!Number.isInteger(value)||value<2||value>maximum&&!tierHarvest(fruit,date,value))invalid()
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
export const dailyYield=(state,day)=>Math.max(cultivationYield(state.fruit,day),yieldFor(state.mastered.length,state.fruit.upgrades))
export function buyTier(state,id,today){
 if(!validDay(today))return false
 const item=tierOffer(state,id,today)
 if(!item||balance(state)<item.cost+verseCost)return false
 state.fruit.tiers??={}
 state.fruit.tiers[id]=today
 return true
}
export function creditMastery(state,addedRefs,today){
 if(!validDay(today))return 0
 return recordMastery(state,addedRefs,today)
}
export function harvestAmount(state,today){
 return validDay(today)&&!Object.hasOwn(state.fruit.harvests,today)?dailyYield(state,today):0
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
 if(b.qualified&&(!a.qualified||b.qualified>a.qualified))a.qualified=b.qualified
 if(b.daily){
  a.daily??={}
  for(const [day,otherDay] of Object.entries(b.daily)){
   const entry=a.daily[day]??=blankDay()
   if(!hasMastery(entry)){
    entry.refs=hasMastery(otherDay)?[...otherDay.refs]:[]
    if(otherDay.mastery)entry.mastery=true
   }
   entry.review||=otherDay.review
   const legacy=Math.max(legacyTier(entry),legacyTier(otherDay))
   if(legacy)entry.legacyRead=legacy
   if(otherDay.contexts)entry.contexts=[...new Set([...(entry.contexts??[]),...otherDay.contexts])].slice(0,3)
   entry.read||=otherDay.read
   if(entry.quest||otherDay.quest){
    const reviews=Math.max(Number(entry.review),entry.quest?.reviews??0,otherDay.quest?.reviews??0)
    const correct=!!(entry.quest?.correct||otherDay.quest?.correct||reviews||hasMastery(entry))
    const numbers=[...new Set([...(entry.quest?.numbers??[]),...(otherDay.quest?.numbers??[])])].slice(0,2)
    entry.quest={correct,reviews,numbers}
   }
  }
 }
 if(b.reviews)a.reviews??={}
 for(const key of ['owned','harvests','reviews']){
  for(const [id,value] of Object.entries(b[key]||{}))a[key][id]=Math.max(a[key][id]||0,value)
 }
 a.upgrades=[...new Set([...a.upgrades,...b.upgrades])]
 for(const [id,n] of Object.entries(b.decorToggles||{})){
  a.decorToggles??={}
  a.decorToggles[id]=Math.max(a.decorToggles[id]||0,n)
 }
 combineEstate(a.estate,b.estate)
 mergeCultivation(state,other)
 const overlap=Math.min(spent(a),Math.max(a.overlap||0,b.overlap||0,(a.overlap||0)-balance(state)))
 if(overlap)a.overlap=overlap
}

// One credit per reference and scheduled date, even for a late review
// restored from two different devices. A rating consumes this due date.
function reviewKey(card){
 const ref=canonicalReference(card.ref)
 return ref&&((card.due||'1970-01-01')+'|'+ref)
}
export function reviewOffer(state,card,today){
 const key=reviewKey(card)
 return !key||state.fruit.reviews?.[key]?0:reviewBonus(card,today)
}
export function creditReview(state,card,today){
 const amount=reviewOffer(state,card,today)
 if(amount){
  state.fruit.reviews??={}
  state.fruit.reviews[reviewKey(card)]=amount
 }
 return amount
}


export function sceneFlags(state,today){
 const daily=today&&state.fruit?questStatus(state,today):{}
 const marks=[daily.easy,daily.medium,daily.hard,daily.hard].flatMap((value,i)=>value?[i===3?'bonus':'task'+i]:[])
 return ['estate-v1',...(Object.keys(state.themes||{}).length?['bookmark']:[]),...marks,...(garment(state.scarf)&&ownsEstate(state,state.scarf)?['wear-'+state.scarf]:[]),...visibleUpgrades(state.fruit),...Object.keys(paidItems(state)),...Object.keys(state.fruit?.tiers??{})]
}

export function buyEstate(state,id,today){
 if(!allowedEstate(state,id)||!validDay(today))return false
 const {cost}=estateItems.find(e=>e.id===id)
 if(balance(state)<cost+verseCost)return false
 const ledger=state.fruit.estate??=readEstate(undefined,state.mastered.length,validDay)
 if(Object.hasOwn(ledger.paid,id))return false
 ledger.paid[id]=cost
 ledger.dates[id]=today
 return true
}
