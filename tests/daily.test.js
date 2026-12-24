import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,dailyStatus,recordDaily,upgrade} from '../fruit.js'
import {cleanProgress,mergeBackup,calendarDay} from '../progress.js'
import {rate} from '../learning.js'

const today='2026-11-01'
const library=(counts=[1,1,3])=>cleanProgress({days:[],reverse:false,cards:counts.map((n,id)=>({
 id,n,words:'Sample card',ref:['Romans 8:38–39','Psalm 23:1','John 1:1'][id]
}))})
const reload=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
const status=s=>dailyStatus(s,today)
const mark=(s,kind,i)=>recordDaily(s,today,kind,s.cards[i])

test('optional daily checklist pays exactly once in any order with no changes to mastery, days or harvest',()=>{
 for(const seq of [['read','review','practice','practice'],['practice','practice','read','review'],['review','practice','practice','read']]){
  let s=library(),i=0
  const before=balance(s),original=structuredClone(s)
  assert.deepEqual(status(s),{practice:0,refs:[],read:false,review:false,hasReview:true,bonus:false})
  for(const [index,kind] of seq.entries()){
   assert.equal(mark(s,kind,kind==='practice'?i++:2),index===3?15:0)
   s=reload(s)
   assert.equal(balance(s),before+(index===3?15:0))
  }
  assert.equal(status(s).bonus,true)
  assert.deepEqual(status(s).refs,s.cards.slice(0,2).map(c=>c.ref))
  assert.equal(mark(s,'read'),0)
  assert.equal(mark(s,'review',2),0)
  assert.equal(mark(s,'practice',0),0)
  assert.equal(balance(s),before+15)
  assert.deepEqual(s.days,original.days)
  assert.deepEqual(s.cards,original.cards)
  assert.deepEqual(s.mastered,original.mastered)
  assert.equal(s.fruit.qualified,undefined)
  s.cards=[]
  assert.equal(balance(reload(s)),before+15)
  assert.equal(status(reload(s)).bonus,true)
  assert.ok(upgrade(s,'growerHome'))
  assert.equal(balance(reload(s)),before+15-30)
 }
})

test('no review yet requires a third correct answer, and distinct passages where available',()=>{
 const s=library([1,1])
 mark(s,'read')
 mark(s,'practice',0)
 assert.equal(status(s).review,false)
 mark(s,'practice',0)
 assert.equal(status(s).review,true)
 assert.equal(status(s).practice,1)
 assert.equal(mark(s,'practice',0),0)
 assert.equal(mark(s,'practice',1),15)
 for(const counts of [[1],[3]]){
  const single=library(counts)
  mark(single,'read')
  const kind=counts[0]===1?'practice':'review'
  for(const value of [0,0,15,0])assert.equal(mark(single,kind,0),value)
 }
})

test('review-only libraries use two more correct recalls, distinct if available',()=>{
 const s=library([3,3])
 mark(s,'read')
 for(let i=0;i<5;i++)mark(s,'review',0)
 assert.equal(status(s).review,true)
 assert.equal(status(s).practice,1)
 assert.equal(mark(s,'review',1),15)
})

test('a just-mastered passage changes queues without counting twice',()=>{
 const s=library([2,2])
 const c=s.cards[0]
 c.stage=4
 mark(s,'practice',0)
 rate(c,'right',today)
 assert.equal(status(s).hasReview,true)
 assert.equal(status(s).review,false)
 mark(s,'practice',1)
 assert.equal(status(s).review,false)
 mark(s,'read')
 assert.equal(mark(s,'practice',1),0)
 assert.equal(mark(s,'review',0),15)
})

test('partial daily progress merges once and is isolated by library and account calendar',()=>{
 const a=library(),b=library()
 const before=balance(b)
 mark(a,'practice',0)
 mark(a,'read')
 assert.equal(status(b).read,false)
 assert.deepEqual(mergeBackup(a,a),a)
 mark(b,'practice',1)
 mark(b,'review',2)
 const merged=mergeBackup(a,b)
 assert.equal(balance(merged),before+15)
 assert.equal(balance(mergeBackup(b,a)),before+15)
 assert.deepEqual(mergeBackup(merged,b),merged)
 assert.equal(balance(mergeBackup(merged,merged)),before+15)
 const instant=new Date('2026-11-02T00:30:00Z')
 assert.equal(dailyStatus(merged,calendarDay('America/New_York',instant)).bonus,true)
 const next=calendarDay('UTC',instant)
 assert.equal(dailyStatus(merged,next).practice,0)
 for(const [kind,i] of [['review',2],['practice',0],['practice',1],['read']])recordDaily(merged,next,kind,merged.cards[i])
 assert.equal(balance(reload(merged)),before+30)
 assert.equal(balance(b),before)
})

test('invalid actions, stale cards and malformed backup entries cannot mint checklist rewards',()=>{
 const s=library()
 mark(s,'review',0)
 mark(s,'practice',2)
 mark(s,'invalid',0)
 recordDaily(s,today,'practice',{...s.cards[0]})
 recordDaily(s,'2026-02-29','read')
 assert.equal(s.fruit.daily,undefined)
 const ok={refs:['John 1:1'],review:true,read:true}
 for(const daily of [null,[],{'2026-02-29':ok},{[today]:{...ok,read:1}},{[today]:{...ok,review:'yes'}},
  {[today]:{...ok,refs:['John 1:1','John 1:2','John 1:3']}},{[today]:{...ok,refs:['invalid']}}]){
  s.fruit.daily=daily
  assert.throws(()=>reload(s),/Invalid fruit history/)
 }
})

test('extra practice can be chosen first or last when no Review cards exist',()=>{
 const s=library([1,1])
 assert.equal(mark(s,'extra',0),0)
 assert.equal(status(s).practice,0)
 assert.equal(status(s).review,true)
 mark(s,'read')
 mark(s,'practice',1)
 assert.equal(mark(s,'practice',0),15)
 const t=library([1,1])
 mark(t,'read')
 mark(t,'practice',0)
 mark(t,'practice',1)
 assert.equal(mark(t,'extra',0),15)
 const mixed=library()
 mark(mixed,'extra',0)
 mark(mixed,'extra',2)
 assert.equal(status(mixed).review,false)
 assert.equal(status(mixed).practice,0)
})

test('choosing practice first in a review-only library credits the chosen task',()=>{
 const s=library([3,3])
 mark(s,'repeat',1)
 assert.equal(status(s).practice,1)
 assert.equal(status(s).review,false)
 mark(s,'repeat',0)
 mark(s,'read')
 assert.equal(mark(s,'review',1),15)
 const mixed=library([1,3])
 mark(mixed,'repeat',1)
 assert.equal(status(mixed).practice,0)
})
