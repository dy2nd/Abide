import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advanceRound,begin,practiceRound,rate,stageOf} from '../learning.js'
import {cleanProgress,mergeBackup,addMastery} from '../progress.js'
import {balance,creditReview,dailyStatus,recordDaily} from '../fruit.js'
import {starters} from '../starters.js'

const day='2026-07-09'
const restore=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
const cardsAt=count=>Array.from({length:count},(_,i)=>({
 id:2000+i,ref:i<176?'Psalm 119:'+(i+1):'Psalm '+(i-175)+':1',
 words:'Example passage '+(i+1),n:3,level:0,due:day
}))

for(const count of [0,3,15,50,100,250]){
 test('pre-rebuild profile with '+count+' learned verses survives transfer',()=>{
  const before=cleanProgress({cards:cardsAt(count),reverse:false,days:[day]})
  const after=restore(mergeBackup(before,restore(before)))
  assert.equal(after.mastered.length,count)
  assert.deepEqual(after.cards,before.cards)
  assert.equal(balance(after),20+count*10+Math.floor(count/5)*5)
 })
}

test('ten learners, a due review and first mastery survive reinstalls without double payment',()=>{
 const cards=cardsAt(11).map((card,i)=>i===10?card:{...card,n:0,due:undefined,level:undefined})
 let s=cleanProgress({cards,last:2000,days:[],reverse:false})
 const start=balance(s),turns=[]
 for(let i=0;i<14;i++){
  const round=practiceRound(s,day)
  const card=s.cards.find(c=>c.id===s.last)
  turns.push(card.id-2000)
  const review=card.n===3
  if(!stageOf(card))begin(card)
  else{
   if(review)assert.equal(creditReview(s,card,day),2)
   assert.ok(rate(card,'right',day))
   if(review)recordDaily(s,day,'review',card)
   else if(card.n===3){
    const mastered=new Set(s.mastered)
    assert.equal(addMastery(mastered,card.ref),1)
    s.mastered=[...mastered]
    recordDaily(s,day,'mastery',card)
   }
  }
  s.last=advanceRound(s,round,card,false)
  s=restore(s)
 }
 assert.deepEqual(turns,[0,1,2,10,0,1,2,0,1,2,0,1,2,0])
 assert.deepEqual(s.focus,[2001,2002,2003])
 assert.equal(balance(s),start+2+10)
 assert.equal(dailyStatus(s,day).review,true)
 assert.equal(recordDaily(s,day,'context',s.cards[0]),5)
 assert.equal(recordDaily(s,day,'context',s.cards[1]),15)
 const fresh=cleanProgress({cards:starters,starter:true,reverse:false,days:[]})
 const recovered=restore(mergeBackup(fresh,s))
 const again=restore(mergeBackup(recovered,s))
 assert.deepEqual(again.cards,s.cards)
 assert.deepEqual(again.focus,s.focus)
 assert.equal(again.last,s.last)
 assert.equal(recordDaily(again,day,'context',again.cards[1]),0)
 assert.equal(balance(again),start+2+10+20)
})
