import test from 'node:test'
import assert from 'node:assert/strict'
import {questStatus,sceneFlags,balance,dailyStatus,recordDaily,upgrade} from '../fruit.js'
import {cleanProgress,mergeBackup,calendarDay,addMastery} from '../progress.js'
import {rate} from '../learning.js'

const today='2026-11-01'
const library=(counts=[1,1,3])=>cleanProgress({days:[],reverse:false,cards:counts.map((n,id)=>({
 id,n,words:'Sample card',ref:['Romans 8:38–39','Psalm 23:1','John 1:1'][id]
}))})
const reload=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
const status=s=>dailyStatus(s,today)
const mark=(s,kind,i)=>recordDaily(s,today,kind,s.cards[i])

function readContexts(s,date=today){
 return ['Psalm 23:1','John 1:1','Romans 8:38–39'].reduce((n,ref)=>n+recordDaily(s,date,'context',{ref}),0)
}

function right(s,i,date=today){
 const c=s.cards[i],review=c.n===3
 assert.ok(rate(c,'right',date))
 let kind=review?'review':'practice'
 if(!review&&c.n===3){
  const mastered=new Set(s.mastered)
  if(!addMastery(mastered,c.ref))return 0
  s.mastered=[...mastered]
  kind='mastery'
 }
 return recordDaily(s,date,kind,c)
}

test('one full new mastery, reading and review pay once in any order',()=>{
 for(const seq of [['read','review','mastery'],['mastery','read','review'],['review','mastery','read'],['read','mastery','review'],['mastery','review','read'],['review','read','mastery']]){
  let s=library()
  const before=balance(s)
  assert.deepEqual(status(s),{practice:0,refs:[],read:false,review:false,hasReview:true,bonus:false})
  let earned=0
  for(const [index,kind] of seq.entries()){
   if(kind==='mastery'){
    const firstCorrect=status(s).read&&!earned?5:0
    assert.equal(right(s,0),firstCorrect)
    earned+=firstCorrect
    assert.equal(right(s,0),0)
    assert.equal(status(s).practice,0)
   }
   const prize=kind==='read'?readContexts(s):right(s,kind==='mastery'?0:2)
   const expected=index===2?20:index===1&&status(s).read?5:0
   assert.equal(prize,expected-earned)
   earned=expected
   s=reload(s)
   const flags=sceneFlags(s,today)
   assert.equal(flags.includes('task0'),expected>=5)
   assert.equal(flags.includes('task1'),index===2)
   assert.equal(flags.includes('task2'),false)
   assert.equal(flags.includes('bonus'),false)
   assert.equal(sceneFlags(s,'2026-11-02').some(f=>f.startsWith('task')||f==='bonus'),false)
   assert.equal(balance(s),before+20*status(s).practice+earned)
  }
  assert.deepEqual(status(s).refs,['Romans 8:38–39'])
  assert.equal(status(s).bonus,true)
  assert.equal(readContexts(s),0)
  assert.equal(right(s,2),25)
  assert.equal(right(s,2),0)
  assert.equal(questStatus(s,today).earned,45)
  assert.ok(sceneFlags(s,today).includes('bonus'))
  assert.equal(balance(s),before+65)
  assert.deepEqual(s.days,[])
  assert.equal(s.fruit.qualified,undefined)
  s.cards=[]
  assert.equal(balance(reload(s)),before+65)
  assert.equal(status(reload(s)).bonus,true)
  assert.ok(upgrade(s,'growerHome'))
  assert.equal(balance(reload(s)),before+65-30)
 }
})

test('ordinary answers can cover an unavailable Review, never mastery',()=>{
 const s=library([1,1])
 readContexts(s)
 assert.equal(right(s,0),5)
 assert.equal(status(s).review,true)
 for(const i of [1,0,1])assert.equal(right(s,i),0)
 assert.equal(status(s).practice,0)
 assert.equal(right(s,1),15)
 assert.equal(right(s,0),25)
 const single=library([1])
 readContexts(single)
 for(const value of [5,0,40,0])assert.equal(right(single,0),value)
})

test('review-only libraries cannot substitute repeat answers for a new mastery',()=>{
 const s=library([3,3])
 readContexts(s)
 assert.equal(right(s,0),5)
 for(const i of [1,1,0,0])assert.equal(right(s,i),0)
 assert.equal(status(s).review,true)
 assert.equal(status(s).practice,0)
 assert.equal(status(s).bonus,false)
 assert.ok(rate(s.cards[0],'almost',today))
 assert.equal(right(s,0),0)
 assert.equal(status(s).practice,0)
})

test('a just-mastered passage changes queues without counting twice',()=>{
 const s=library([2,2])
 s.cards[0].stage=4
 readContexts(s)
 assert.equal(right(s,0),5)
 assert.equal(status(s).hasReview,true)
 assert.equal(status(s).review,false)
 assert.equal(status(s).practice,1)
 assert.equal(right(s,1),0)
 assert.equal(status(s).review,false)
 assert.equal(right(s,0),15)
})

test('partial daily progress merges once and is isolated by library and calendar',()=>{
 const a=library(),b=library()
 for(let i=0;i<3;i++)right(a,1)
 readContexts(a)
 const before=balance(a)
 assert.equal(status(b).read,false)
 assert.deepEqual(mergeBackup(a,a),a)
 right(b,0)
 right(b,2)
 const merged=mergeBackup(a,b)
 assert.equal(balance(merged),before+15)
 assert.equal(balance(mergeBackup(b,a)),before+15)
 assert.deepEqual(mergeBackup(merged,b),merged)
 assert.equal(balance(mergeBackup(merged,merged)),before+15)
 const instant=new Date('2026-11-02T00:30:00Z')
 assert.equal(dailyStatus(merged,calendarDay('America/New_York',instant)).bonus,true)
 const next=calendarDay('UTC',instant)
 assert.equal(dailyStatus(merged,next).practice,0)
 readContexts(merged,next)
 right(merged,2,next)
 for(const value of [0,0,15])assert.equal(right(merged,0,next),value)
 assert.equal(balance(reload(merged)),before+20+15+20)
 assert.equal(status(b).bonus,false)
})

test('legacy paid days keep their fruit, unfinished practice pairs cannot unlock the new bonus',()=>{
 const original=library(),before=balance(original)
 const refs=['Psalm 23:1','John 1:1']
 original.fruit.daily={[today]:{refs,read:true,review:true}}
 const paid=reload(original)
 assert.equal(balance(paid),before+15)
 assert.equal(status(paid).practice,1)
 assert.equal(readContexts(paid),5)
 assert.equal(readContexts(paid),0)
 original.fruit.daily[today].review=false
 const partial=reload(original)
 assert.equal(status(partial).read,false)
 assert.equal(status(partial).practice,0)
 const other=library()
 right(other,2)
 assert.equal(balance(mergeBackup(original,other)),before)
 assert.equal(balance(mergeBackup(other,original)),before)
 assert.equal(balance(mergeBackup(other,paid)),before+20)
 assert.equal(right(partial,2),0)
 assert.equal(readContexts(partial),5)
 for(const value of [0,0,15])assert.equal(right(partial,1),value)
 assert.equal(status(reload(partial)).bonus,true)
})

test('invalid actions, stale cards and malformed backup entries cannot mint checklist rewards',()=>{
 const s=library()
 mark(s,'review',0)
 mark(s,'practice',2)
 mark(s,'mastery',0)
 mark(s,'invalid',0)
 recordDaily(s,today,'mastery',{...s.cards[2]})
 recordDaily(s,'2026-02-29','read')
 assert.equal(s.fruit.daily,undefined)
 const ok={refs:['John 1:1'],review:true,read:true}
 for(const daily of [null,[],{'2026-02-29':ok},{[today]:{...ok,read:1}},{[today]:{...ok,review:'yes'}},
  {[today]:{...ok,mastery:true}},{[today]:{...ok,mastery:'yes'}},
  {[today]:{...ok,refs:['John 1:1','John 1:2','John 1:3']}},{[today]:{...ok,refs:['invalid']}}]){
  s.fruit.daily=daily
  assert.throws(()=>reload(s),/Invalid fruit history/)
 }
})

test('extra practice is available only when no Review cards exist',()=>{
 const s=library([1,1])
 assert.equal(mark(s,'extra',0),0)
 assert.equal(status(s).practice,0)
 assert.equal(status(s).review,true)
 readContexts(s)
 for(const value of [0,0,15])assert.equal(right(s,1),value)
 const mixed=library()
 mark(mixed,'extra',0)
 mark(mixed,'extra',2)
 assert.equal(status(mixed).review,false)
 assert.equal(status(mixed).practice,0)
})
