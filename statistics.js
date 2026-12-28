import {streakHistory} from './album.js'
import {addMastery,dayList} from './progress.js'

const order=new Intl.Collator('en',{numeric:true})
function grouped(refs,group){
 const groups=new Map()
 for(const ref of refs){
  const name=group(ref)
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(ref)
 }
 return [...groups].map(([name,refs])=>({name,refs:refs.sort(order.compare)}))
  .sort((a,b)=>b.refs.length-a.refs.length||order.compare(a.name,b.name))
}

export function statistics(state,catalog,today){
 const learned=new Set(),topics=new Map()
 for(const ref of state.mastered??[])addMastery(learned,ref)
 for(const card of state.cards??[])if(card.n===3)addMastery(learned,card.ref)
 // A range gives each verse its topic unless a specific entry is available.
 for(const card of catalog){
  if(!card.topic)continue
  const span=new Set()
  addMastery(span,card.ref)
  for(const ref of span)if(span.size===1||!topics.has(ref))topics.set(ref,card.topic)
 }
 // Local dates are calendar labels. UTC here avoids a second timezone shift.
 const dates=dayList(state.days??[]).filter(d=>d<=today)
 const week=Array(7).fill(0)
 for(const day of dates)week[(new Date(day).getUTCDay()+6)%7]++
 const {total,best}=streakHistory(dates,today)
 return {
  learned:learned.size,days:dates.length,current:total,best,week,
  topics:grouped(learned,ref=>topics.get(ref)||'Unclassified'),
  books:grouped(learned,ref=>ref.slice(0,ref.lastIndexOf(' ')))
 }
}
