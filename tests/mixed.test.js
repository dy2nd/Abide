import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advanceRound,focusCards,begin,practiceRound,rate,stageOf} from '../learning.js'
import {cleanProgress} from '../progress.js'

const today='2026-04-10'
function fixture(count=5){
 const cards=Array.from({length:count},(_,id)=>({id,n:0}))
 for(const d of [9,5,2,12,7])cards.push({id:100+d,n:3,level:0,due:'2026-04-'+String(d).padStart(2,'0')})
 return cleanProgress({cards:cards.map(c=>({...c,ref:'Psalm 1:'+(c.id+1),words:'test'})),last:0,days:[],reverse:false})
}

function turn(state,answer='right'){
 const round=practiceRound(state,today)
 const card=state.cards.find(c=>c.id===state.last)
 assert.ok(round.active.includes(card)||round.reviews.includes(card))
 if(!stageOf(card))begin(card)
 else rate(card,answer,today)
 state.last=advanceRound(state,round,card,answer!=='right')
 return cleanProgress(JSON.parse(JSON.stringify(state)))
}

test('three focused cards out of five get the two oldest reviews per round across reloads',()=>{
 let s=fixture()
 for(const id of [0,1,102,2,0,105,1,2,0,107,1,2,109,0]){
  assert.equal(s.last,id)
  s=turn(s)
 }
 assert.deepEqual(practiceRound(s,today).reviews,[])
 assert.equal(s.cards.find(c=>c.id===112).due,'2026-04-12')
 assert.equal(s.cards.find(c=>c.id===102).due,'2026-04-13')
})

test('reviews never crowd out active cards and Later can defer them all',()=>{
 for(const [size,count] of [[0,0],[1,1],[2,2],[5,2],[6,2],[7,2],[12,2]]){
  const s=fixture(size)
  assert.equal(practiceRound(s,today).reviews.length,count)
  assert.equal(practiceRound(s,today,true).reviews.length,0)
  assert.equal(practiceRound(s,today).active.length,size)
 }
})

test('Almost and missed reviews leave the review slots and resume the next active card',()=>{
 for(const answer of ['almost','miss']){
  const s=turn(turn(turn(fixture())),answer)
  assert.equal(s.last,2)
  const {active,reviews}=practiceRound(s,today)
  assert.equal(active.length,6)
  assert.equal(stageOf(active.find(c=>c.id===102)),answer==='almost'?6:2)
  assert.deepEqual(reviews.map(c=>c.id),[105])
 }
})

test('invalid or outdated batches cannot pull future cards into practice',()=>{
 const s=fixture()
 s.mix={size:5,day:today,ids:[112,0],turns:1}
 assert.deepEqual(practiceRound(s,today).reviews,[])
 assert.equal(practiceRound(s,'2026-04-11').reviews.length,2)
 s.mix.turns=-2
 assert.equal(cleanProgress(s).mix,undefined)
})

function learners(count=10){
 const state=fixture(count)
 state.cards=state.cards.filter(c=>c.n!==3)
 return state
}

test('ten queued cards rotate three at a time across reloads until all graduate',()=>{
 let s=learners()
 for(let i=0;i<50;i++){
  const active=practiceRound(s,today).active
  const focus=focusCards(s,active,s.last)
  assert.equal(focus.length,Math.min(3,active.length))
  const selected=active.find(c=>c.id===s.last)
  assert.ok(focus.includes(selected))
  if(i<13)assert.equal(s.last,i%3)
  const next=turn(s)
  for(const card of active.filter(c=>!focus.includes(c))){
   assert.deepEqual(next.cards.find(c=>c.id===card.id),card)
  }
  if(i===12)assert.deepEqual(next.focus,[1,2,3])
  s=next
 }
 assert.equal(s.cards.length,10)
 assert.ok(s.cards.every(c=>c.n===3))
 assert.equal(s.last,undefined)
})

test('manual practice replaces one slot, leaves other cards untouched and survives reload',()=>{
 let s=turn(learners())
 s.last=8
 assert.deepEqual(focusCards(s,s.cards,s.last).map(c=>c.id),[0,1,8])
 assert.deepEqual(s.focus,[0,1,2])
 s=turn(s)
 assert.deepEqual(s.focus,[0,1,8])
 s.cards=s.cards.filter(c=>c.id!==8)
 s.cards[6].n=1
 assert.deepEqual(focusCards(s,s.cards).map(c=>c.id),[0,1,6])
 assert.deepEqual(cleanProgress({...s,focus:[8,1,1]}).focus,[1])
 assert.equal(cleanProgress({...s,focus:[0,1,2,3]}).focus,undefined)
 assert.equal(cleanProgress({...s,focus:'123'}).focus,undefined)
})

test('a difficult card comes back after one other turn without starving the third',()=>{
 for(const answer of ['miss','almost']){
  let s=turn(turn(turn(learners())))
  const seen=[]
  for(let i=0;i<12;i++){
   seen.push(s.last)
   s=turn(s,s.last===0?answer:'right')
  }
  assert.deepEqual(seen.slice(0,4),[0,1,0,2])
  assert.ok(seen.filter(id=>id===0).length>seen.filter(id=>id===1).length)
  assert.ok(seen.filter(id=>id===2).length>=3)
 }
})

test('due reviews interrupt and resume a small group even with ten learners',()=>{
 let s=fixture(10)
 for(const id of [0,1,102,2,0,105,1]){
  assert.equal(s.last,id)
  s=turn(s,id===102?'almost':'right')
  assert.deepEqual(s.focus,[0,1,2])
 }
 assert.equal(stageOf(s.cards.find(c=>c.id===102)),6)
 assert.ok(s.cards.slice(3,10).every(c=>stageOf(c)===0))
})

function schooled(size){
 const s=learners()
 s.mastered=Array.from({length:6},(_,i)=>'John 1:'+(i+1))
 s.fruit.estate.paid.school=50
 return cleanProgress({...s,groupSize:size,extraClues:true})
}
test('each Schoolhouse size rotates ten learners to mastery after a miss with reloads',()=>{
 for(const size of [2,3,4]){
  let s=schooled(size)
  const seen=[]
  for(let i=0;i<51;i++){
   const active=s.cards.filter(c=>c.n!==3)
   const selected=focusCards(s,active,s.last)
   assert.equal(selected.length,Math.min(size,active.length))
   assert.ok(selected.some(c=>c.id===s.last))
   assert.equal(s.extraClues,true)
   assert.equal(s.groupSize,size)
   seen.push(s.last)
   s=turn(s,i===size?'miss':'right')
  }
  assert.ok(s.cards.every(c=>c.n===3))
  assert.deepEqual(seen.slice(0,size),Array.from({length:size},(_,i)=>i))
  assert.equal(seen[size],0)
  const next=seen.indexOf(0,size+1)-size
  assert.ok(next>1&&(size===2?next===2:next<size))
 }
})
test('resizing preserves selected learner, progress, and independent review slots',()=>{
 let s=schooled(4)
 for(let i=0;i<3;i++)s=turn(s)
 const snapshot=structuredClone(s.cards)
 s.groupSize=2
 s.focus=focusCards(s,s.cards,s.last).map(c=>c.id)
 assert.deepEqual(s.focus,[0,3])
 assert.deepEqual(cleanProgress(s).cards,snapshot)
 s.groupSize=4
 assert.deepEqual(focusCards(s,s.cards,s.last).map(c=>c.id),[0,3,1,2])
 const legacy=cleanProgress({...learners(),groupSize:2,extraClues:true})
 assert.equal(legacy.groupSize,undefined)
 assert.equal(legacy.extraClues,undefined)
 assert.equal(focusCards(legacy,legacy.cards).length,3)
 const due=fixture(10)
 due.mastered=s.mastered
 due.fruit.estate.paid.school=50
 due.groupSize=2
 const round=practiceRound(cleanProgress(due),today)
 assert.equal(round.reviews.length,2)
 assert.equal(focusCards(due,round.active).length,2)
})
