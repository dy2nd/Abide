import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rate,isDue,earliestReview,reviewStatus,practiceRound} from '../learning.js'
import {cleanProgress,mergeBackup} from '../progress.js'

const card=()=>({id:3,n:0,ref:'Psalm 23:1',words:'test'})
test('mastery, voluntary early review, due dates and increasing intervals',()=>{
 const c=card(),today='2024-02-28'
 for(let i=0;i<3;i++)rate(c,false,today)
 assert.equal(c.n,3)
 assert.equal(c.due,'2024-02-29')
 assert.equal(isDue(c,today),false)
 rate(c,false,today)
 assert.equal(c.level,0)
 assert.equal(c.due,'2024-02-29')
 assert.match(reviewStatus([c],today),/tomorrow/)
 for(const interval of [3,7,14,30,60,90,90]){
  const day=c.due
  assert.equal(isDue(c,day),true)
  rate(c,false,day)
  assert.equal((Date.parse(c.due)-Date.parse(day))/86400000,interval)
 }
 rate(c,true,'2025-12-31')
 assert.deepEqual(c,card())
 for(let i=0;i<3;i++)rate(c,false,'2025-12-31')
 assert.equal(c.due,'2026-01-01')
})
test('old reviews are due, scheduling resumes on the actual review date, backups stay valid',()=>{
 const old={...card(),n:3}
 const tomorrow={...card(),n:3,id:5,ref:'John 3:16',level:3,due:'2025-01-01'}
 const cards=[tomorrow,old]
 assert.equal(earliestReview(cards),old)
 assert.match(reviewStatus(cards,'2024-12-31'),/1 due/)
 rate(old,false,'2025-01-02')
 assert.equal(earliestReview(cards),tomorrow)
 assert.equal(old.due,'2025-01-03')
 const progress=cleanProgress({cards,reverse:true,days:[]})
 assert.deepEqual(mergeBackup({...progress,cards:[]},progress).cards,progress.cards)
 assert.equal(progress.cards[0].level,3)
 assert.equal(progress.cards[1].due,old.due)
 assert.throws(()=>cleanProgress({...progress,cards:[{...old,due:'2025-02-29'}]}))
 assert.throws(()=>cleanProgress({...progress,cards:[{...old,level:12}]}))
})
test('misses repeat after two other turns without starving later cards',()=>{
 const list=Array.from({length:12},(_,id)=>({id}))
 const pick=practiceRound(),seen=[]
 let id=0
 for(let i=0;i<120;i++){
  seen.push(id)
  const next=pick(list,list[id],id===0)
  assert.notEqual(id,next)
  id=next
 }
 assert.deepEqual(seen.slice(0,4),[0,1,2,0])
 assert.ok(seen.filter(i=>i===0).length>seen.filter(i=>i===1).length)
 for(const c of list)assert.ok(seen.filter(i=>i===c.id).length>=5)
 const pair=practiceRound()
 assert.equal(pair(list.slice(0,2),list[0],true),1)
 assert.equal(pair(list.slice(0,2),list[1],true),0)
})
