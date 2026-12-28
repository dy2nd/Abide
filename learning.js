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
// Prompt codes, not consecutive steps: read, missing words, missing
// phrases, recite, identify, review, one recitation after Almost, and
// the early verse-number prompt. Older clients resume that prompt at gaps.
// Both new unassisted directions save as 3. Older clients will ask for
// both tests again instead of mistaking identification for final mastery.
const score=[0,0,1,2,2,3]
const legacyStage=[0,2,3,5]
export function stageOf(card){
 if(card.stage===2&&card.n===1&&card.turn==='number')return 7
 if(card.stage===3&&card.n===2){
  if(card.retry===true)return 6
  if(card.turn==='identify')return 4
 }
 return card.stage??legacyStage[card.n]
}
export function readStage(n,stage,retry,turn){
 if(stage===undefined)return {}
 if(!Number.isInteger(stage)||score[stage]!==n)throw Error('Invalid learning stage')
 if(stage===2&&turn==='number')return {stage,turn}
 if(stage===3){
  // Conflicting flags fall back to both tests, as on an older client.
  if(retry===true&&turn===undefined)return {stage,retry:true}
  if(retry!==true&&(turn==='identify'||turn==='recite'))return {stage,turn}
 }
 return {stage}
}
function move(card,stage,turn){
 card.stage=stage===6?3:stage
 card.n=score[card.stage]
 if(turn)card.turn=turn
 else delete card.turn
 if(stage===6)card.retry=true
 else delete card.retry
 if(stage!==5){
  delete card.level
  delete card.due
 }
}
export function begin(card,skip=false){
 if(stageOf(card)!==0)return false
 if(skip)move(card,3)
 else move(card,2,'number')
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
 if(stage===7){
  // The full text is already visible. Repeat the same number prompt
  // after a miss or a near miss, then progress to the word gaps.
  if(answer==='right')move(card,2)
 }else if(answer==='miss'){
  // A miss restores phrase cues. Miss a supported turn and keep
  // more of the words visible until the learner gets one right.
  move(card,stage<=2?1:2)
 }else if(answer==='almost'){
  // This card already passed both directions. Retry the words only.
  if(stage===5)move(card,6)
 }else if(stage===5){
  // Early success cannot postpone a scheduled test or increase the level.
  if(isDue(card,today)){
   card.level=Math.min((card.level??-1)+1,intervals.length-1)
   schedule(card,today,intervals[card.level])
  }
 }else if(stage===1){
  // Rebuild through the regular gaps before testing either direction unaided.
  move(card,2)
 }else if(stage===2){
  move(card,3,'identify')
 }else if(stage===4&&card.turn==='identify'){
  move(card,3,'recite')
 }else if(stage===3&&card.turn!=='recite'){
  // "I already know this" and old recitation saves test words first.
  move(card,4)
 }else{
  move(card,5)
  card.level=0
  schedule(card,today,intervals[0])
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
export function practiceTarget(cards,refs,key,currentId){
 const active=cards.filter(c=>c.n!==3)
 const pool=active.length?active:cards
 const eligible=pool.filter(c=>{
  const ref=key(c)
  return ref&&(pool.length===1||!refs.includes(ref))
 })
 // Reopening a task should not pull the verse just answered to the
 // front again simply because it is the first card in the library.
 return eligible.find(c=>stageOf(c)===6)||eligible.find(c=>stageOf(c)===0)||
  eligible.find(c=>c.id===currentId)||eligible[0]
}

// Focus affects automatic turns only. The full list remains available to
// browse. Save IDs rather than positions so additions and reloads are safe.
export function focusCards(state,active,selectedId){
 const limit=[2,4].includes(state.groupSize)?state.groupSize:3
 const group=[]
 function include(card){
  if(card&&group.length<limit&&!group.includes(card))group.push(card)
 }
 for(const id of state.focus??[])include(active.find(c=>c.id===id))
 if(group.length<limit){
  for(const c of active){
   if(group.length===limit)break
   if(stageOf(c)>0)include(c)
  }
  for(const c of active){
   if(group.length===limit)break
   include(c)
  }
 }
 const chosen=active.find(c=>c.id===selectedId)
 if(chosen&&!group.includes(chosen))group[group.length-1]=chosen
 return group
}

// Keep the number of turns to wait with the active card. The half-turn
// breaks ties in favor of a missed verse. Overdue cards keep aging so
// even repeated misses leave room for every other verse.
export function nextPractice(list,card,needsHelp){
 const start=list.indexOf(card)
 let first,shortest=Infinity
 for(let i=1;i<list.length;i++){
  const other=list[(start+i)%list.length]
  // Old saves can contain waits from a much larger rotation.
  const remaining=Math.min(other.wait??i,list.length-1)-1
  other.wait=remaining
  if(remaining<shortest){
   first=other
   shortest=remaining
  }
 }
 // A right answer or first read waits a full circuit. After a miss or
 // hint, try again sooner. With two cards, always alternate.
 if(card.n===3||list.length===1)delete card.wait
 else card.wait=needsHelp?(list.length<=3?0.5:1.5):list.length-1
 return first?.id
}

// Keep a fixed pair for the round. Finishing one must not immediately
// refill its slot from a long backlog of overdue passages.
export function readMix(mix){
 if(!mix||typeof mix.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(mix.day)||
    !Number.isSafeInteger(mix.size)||mix.size<1||mix.size>32000||
    !Number.isSafeInteger(mix.turns)||mix.turns<0||mix.turns>mix.size||
    !Array.isArray(mix.ids)||mix.ids.length>2||!mix.ids.every(Number.isSafeInteger))return {}
 return {mix:{day:mix.day,size:mix.size,turns:mix.turns,ids:[...new Set(mix.ids)],
  ...(Number.isSafeInteger(mix.resume)?{resume:mix.resume}:{})}}
}
export function practiceRound(state,today,later=false){
 const active=state.cards.filter(c=>c.n!==3)
 const slots=Math.min(2,active.length)
 if(later||slots<=0)return {active,reviews:[]}
 const due=state.cards.filter(c=>isDue(c,today))
 const saved=state.mix?.day===today?state.mix:null
 if(!saved&&!due.length)return {active,reviews:[]}
 const mix=saved||{day:today,size:Math.min(5,active.length),turns:0,
  ids:due.sort((a,b)=>(a.due||'').localeCompare(b.due||'')).slice(0,slots).map(c=>c.id)}
 const reviews=mix.ids.map(id=>due.find(c=>c.id===id)).filter(Boolean).slice(0,slots)
 return {active,reviews,mix}
}
// Capture the round before rating because a review can become active
// and a newly mastered card can leave Practice on the very same turn.
export function advanceRound(state,round,card,needsHelp){
 const {active,reviews,mix}=round
 if(reviews.includes(card)){
  const group=focusCards(state,active,mix.resume??state.last)
  state.focus=group.map(c=>c.id)
  const next=group.find(c=>c.id===mix.resume)||group.find(c=>c.id===state.last)||group[0]
  delete mix.resume
  if(mix.turns>=mix.size)delete state.mix
  else state.mix=mix
  return next.id
 }
 const group=focusCards(state,active,card.id)
 const next=nextPractice(group,card,needsHelp)??(card.n===3?undefined:card.id)
 state.focus=group.map(c=>c.id)
 if(card.n===3){
  // The slot opens immediately, without interrupting the other two learners.
  state.focus=focusCards(state,active.filter(c=>c!==card)).map(c=>c.id)
 }
 if(!mix||next===undefined){
  delete state.mix
  return next
 }
 state.mix=mix
 delete mix.resume
 mix.turns=Math.min(mix.turns+1,mix.size)
 const pending=reviews.find(c=>{
  const slot=mix.ids.indexOf(c.id)+1
  return mix.turns>=Math.ceil(slot*mix.size/(mix.ids.length+1))
 })
 if(pending){
  mix.resume=next
  return pending.id
 }
 if(mix.turns>=mix.size)delete state.mix
 return next
}
