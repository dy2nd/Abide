// Dates are ISO calendar labels in the learner's chosen time zone. Increment
// them as whole days, independent of DST or the device's current time zone.
const intervals=[1,3,7,14,30,60,90]
export function readSchedule(n,due,level){
 if(n!==3||due===undefined&&level===undefined)return {}
 if(!Number.isInteger(level)||level<0||level>=intervals.length||
    typeof due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(due)||
    !Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due)
  throw Error('Invalid review schedule')
 return {due,level}
}
export function rate(card,miss,today){
 if(miss){
  card.n=0
  delete card.level
  delete card.due
  return
 }
 card.n=Math.min(3,card.n+1)
 // Extra practice is welcome but cannot push a scheduled review back.
 if(card.n<3||card.due>today)return
 card.level=Math.min((card.level??-1)+1,intervals.length-1)
 const date=new Date(today)
 date.setUTCDate(date.getUTCDate()+intervals[card.level])
 card.due=date.toISOString().slice(0,10)
}
export const isDue=(card,today)=>card.n===3&&(!card.due||card.due<=today)
export function earliestReview(cards){
 let first
 for(const card of cards){
  if(card.n===3&&(!first||(card.due||'')<(first.due||'')))first=card
 }
 return first
}
export function reviewStatus(cards,today){
 const due=cards.filter(card=>isDue(card,today)).length
 if(due)return due+' due for review · Oldest first'
 const next=earliestReview(cards)
 if(!next)return ''
 const days=Math.round((Date.parse(next.due)-Date.parse(today))/86400000)
 return 'All caught up! Next review '+(days===1?'tomorrow':'in '+days+' days')+'. You can review early.'
}

// Give a missed card a shorter wait. Other cards keep aging past zero,
// so even a repeatedly missed card cannot monopolize a large queue.
// The timer is local to this practice session, independent of saved ratings.
export function practiceRound(){
 const waits=new WeakMap()
 return (list,card,miss)=>{
  const start=list.indexOf(card)
  let first,shortest=Infinity
  for(let i=1;i<list.length;i++){
   const other=list[(start+i)%list.length]
   const remaining=(waits.get(other)??i)-1
   waits.set(other,remaining)
   if(remaining<shortest){
    first=other
    shortest=remaining
   }
  }
  // Leave room for up to two intervening cards. With two cards, alternate.
  waits.set(card,miss?1.5:list.length-1)
  return first?.id
 }
}
