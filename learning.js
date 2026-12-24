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
// Keep n compatible with existing library filters. Older cards without a
// stage retain their previous progress, including unscheduled Review cards.
// Stages: read, missing words, missing phrases, recite, identify, review.
// Virtual stage 6 stores stage 3 so older clients still offer recitation.
const score=[0,0,1,2,2,3]
const legacyStage=[0,2,3,5]
export const stageOf=card=>card.retry===true&&card.stage===3&&card.n===2?6:card.stage??legacyStage[card.n]
export function readStage(n,stage){
 if(stage===undefined)return {}
 if(!Number.isInteger(stage)||score[stage]!==n)throw Error('Invalid learning stage')
 return {stage}
}
function move(card,stage){
 card.stage=stage===6?3:stage
 card.n=score[card.stage]
 if(stage===6)card.retry=true
 else delete card.retry
 if(stage!==5){
  delete card.level
  delete card.due
 }
}
export function begin(card,skip=false){
 if(stageOf(card)!==0)return false
 move(card,skip?3:1)
 return true
}
const bonuses=[2,2,3,3,4,5,5]
// Read before rating. Intervals advance on due success only.
export function reviewBonus(card,today){
 return isDue(card,today)?bonuses[card.level??0]:0
}
function schedule(card,today,days){
 const date=new Date(today)
 date.setUTCDate(date.getUTCDate()+days)
 card.due=date.toISOString().slice(0,10)
}
export function rate(card,answer,today){
 const stage=stageOf(card)
 if(!stage||!['right','almost','miss'].includes(answer))return false
 if(answer==='miss'){
  move(card,stage===5||stage===6?2:Math.max(1,stage-1))
 }else if(answer==='almost'){
  // This card already passed both directions. Retry the words only.
  if(stage===5)move(card,6)
 }else if(stage===5){
  // Early success cannot postpone a scheduled test or increase the level.
  if(isDue(card,today)){
   card.level=Math.min((card.level??-1)+1,intervals.length-1)
   schedule(card,today,intervals[card.level])
  }
 }else if(stage===4||stage===6){
  move(card,5)
  card.level=0
  schedule(card,today,intervals[0])
 }else{
  move(card,stage+1)
 }
 return true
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

// Pick a passage for the checklist without changing the regular queue.
export function practiceTarget(cards,refs,key){
 const active=cards.filter(c=>c.n!==3)
 const pool=active.length?active:cards
 const eligible=pool.filter(c=>{
  const ref=key(c)
  return ref&&(pool.length===1||!refs.includes(ref))
 })
 return eligible.find(c=>stageOf(c)===6)||eligible.find(c=>stageOf(c)===0)||eligible[0]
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
