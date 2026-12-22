import {readSchedule} from './learning.js'
import counts,{omitted} from './counts.js'

// Streaks use one calendar per account, independent of the device's current zone.
export function calendarDay(zone,now=new Date(),offset=0){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now)
 const {year,month,day}=Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]))
 return new Date(Date.UTC(year,month-1,day-offset)).toISOString().slice(0,10)
}
export function dayList(values){
 if(!Array.isArray(values)||values.length>50000)throw Error('Invalid calendar')
 return [...new Set(values.map(value=>{
  if(typeof value!=='string'||!/^([0-9]{4}-[0-9]{2}-[0-9]{2}|[A-Z][a-z]{2} [A-Z][a-z]{2} \d\d \d{4})$/.test(value))throw Error('Invalid date')
  const iso=value[4]==='-'
  const date=new Date(iso?value:value+' UTC')
  const normalized=date.toISOString().slice(0,10)
  if(iso?normalized!==value:date.getUTCDate()!==Number(value.slice(8,10)))throw Error('Invalid date')
  return normalized
 }))].sort()
}
export function countStreak(days,today){
 // Use the first missed day in each Monday–Sunday week. Walking forward
 // matters when a later absence would otherwise steal that week's rest day.
 const limit=Date.parse(today)/86400000
 const dates=[...new Set(days)].sort()
 let next,total=0,restWeek
 function bridge(before){
  // Never spend a fresh week's rest on an already broken streak.
  for(;total&&next<before;next++){
   const week=Math.floor((next+3)/7) // Epoch day zero was a Thursday.
   if(week===restWeek)total=0
   restWeek=week
  }
 }
 for(const date of dates){
  const index=Date.parse(date)/86400000
  if(index>limit)break
  bridge(index)
  total++
  next=index+1
 }
 bridge(limit) // Today is still open for practice.
 return total
}
export const normalize=s=>s.trim().toLowerCase().replace(/[–—]/g,'-').replace(/^psalms/,'psalm').replace(/\s/g,'')
const books=new Map(Object.keys(counts).map(book=>[normalize(book),book]))
export function canonicalReference(value){
 const parsed=normalize(value).match(/^([1-3]?[a-z]+)(\d+):(\d+)(?:-(\d+))?$/)
 if(!parsed)return
 const book=books.get(parsed[1])
 const chapter=Number(parsed[2]),start=Number(parsed[3]),end=Number(parsed[4]??start)
 const last=counts[book]?.[chapter-1]
 if(!last||start<1||end<start||end>last)return
 if(omitted.has(book+' '+chapter+':'+start)||omitted.has(book+' '+chapter+':'+end))return
 return book+' '+chapter+':'+start+(end===start?'':'–'+end)
}

// Store canonical verse numbers so removing a card, missing a review, or
// mastering overlapping ranges never subtracts or duplicates a reward.
export function addMastery(mastered,reference){
 const canonical=canonicalReference(reference)
 if(!canonical)return 0
 const [prefix,range]=canonical.split(':')
 const [start,end=start]=range.split('–').map(Number)
 const before=mastered.size
 for(let i=start;i<=end;i++){
  const ref=prefix+':'+i
  if(!omitted.has(ref))mastered.add(ref)
 }
 return mastered.size-before
}
export function cleanProgress(data){
 if(!Array.isArray(data.cards)||typeof data.reverse!=='boolean')throw Error('Invalid library')
 const ids=new Set()
 const cards=data.cards.map(({id,n,ref,words,star,due,level})=>{
  if(!Number.isSafeInteger(id)||id<0||ids.has(id)||![0,1,2,3].includes(n)||typeof ref!=='string'||!ref.trim()||ref.length>60||typeof words!=='string'||!words.trim()||words.length>1500)throw Error('Invalid card')
  ids.add(id)
  return {id,n,ref,words,star:!!star,...readSchedule(n,due,level)}
 })
 const history=data.mastered===undefined?[]:data.mastered
 if(!Array.isArray(history)||history.length>32000)throw Error('Invalid mastery history')
 const mastered=new Set()
 for(const ref of history){
  if(typeof ref!=='string'||ref.length>60||ref.includes('–')||canonicalReference(ref)!==ref)throw Error('Invalid verse number')
  mastered.add(ref)
 }
 for(const card of cards)if(card.n===3)addMastery(mastered,card.ref)
 return {cards,mastered:[...mastered],days:dayList(data.days),reverse:data.reverse,alternate:data.alternate!==false,romansAdded:true,last:ids.has(data.last)?data.last:undefined}
}

// Conservative restore. Keep the current queue, scores and settings when
// references overlap. An older personal card may reuse a new catalog ID.
export function mergeBackup(current,incoming){
 const state=cleanProgress(current),backup=cleanProgress(incoming)
 const key=c=>normalize(canonicalReference(c.ref)||c.ref)
 const refs=new Set(state.cards.map(key)),ids=new Set(state.cards.map(c=>c.id))
 let free=1000
 for(const card of backup.cards){
  if(refs.has(key(card)))continue
  if(ids.has(card.id)){
   while(ids.has(free))free++
   card.id=free++
  }
  state.cards.push(card)
  ids.add(card.id)
  refs.add(key(card))
 }
 state.days=dayList([...new Set([...state.days,...backup.days])])
 state.mastered=[...new Set([...state.mastered,...backup.mastered])]
 return state
}
