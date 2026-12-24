import {test} from 'node:test'
import assert from 'node:assert/strict'
import {begin,stageOf,reviewBonus,rate,isDue,earliestReview,reviewStatus,practiceTarget,practiceRound} from '../learning.js'
import {balance,creditReview,reviewOffer} from '../fruit.js'
import {canonicalReference,cleanProgress,mergeBackup} from '../progress.js'

const card=()=>({id:3,n:0,ref:'Psalm 23:1',words:'test'})
test('mastery, voluntary early review, due dates and increasing intervals',()=>{
 const c=card(),today='2024-02-28'
 begin(c)
 for(let i=0;i<4;i++)rate(c,'right',today)
 assert.equal(c.n,3)
 assert.equal(c.due,'2024-02-29')
 assert.equal(isDue(c,today),false)
 assert.equal(reviewBonus(c,today),0)
 rate(c,'right',today)
 assert.equal(c.level,0)
 assert.equal(c.due,'2024-02-29')
 assert.match(reviewStatus([c],today),/tomorrow/)
 for(const [i,interval] of [3,7,14,30,60,90,90].entries()){
  const day=c.due
  assert.equal(isDue(c,day),true)
  assert.equal(reviewBonus(c,day),[2,2,3,3,4,5,5][i])
  rate(c,'right',day)
  assert.equal(reviewBonus(c,day),0)
  assert.equal((Date.parse(c.due)-Date.parse(day))/86400000,interval)
 }
 rate(c,'miss','2025-12-31')
 assert.deepEqual(c,{...card(),n:1,stage:2})
 for(let i=0;i<3;i++)rate(c,'right','2025-12-31')
 assert.equal(c.due,'2026-01-01')
})
test('old reviews are due, scheduling resumes on the actual review date, backups stay valid',()=>{
 const old={...card(),n:3}
 const tomorrow={...card(),n:3,id:5,ref:'John 3:16',level:3,due:'2025-01-01'}
 const cards=[tomorrow,old]
 assert.equal(earliestReview(cards),old)
 assert.match(reviewStatus(cards,'2024-12-31'),/1 due/)
 rate(old,'right','2025-01-02')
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

test('the intro never awards progress, and skipping still requires both independent tests',()=>{
 const today='2026-03-08'
 for(const skip of [false,true]){
  const c=card()
  assert.equal(stageOf(c),0)
  assert.equal(rate(c,'right',today),false)
  assert.deepEqual(c,card())
  assert.equal(begin(c,skip),true)
  assert.equal(begin(c,!skip),false)
  for(let stage=skip?3:1;stage<=4;stage++){
   assert.equal(stageOf(c),stage)
   assert.ok(c.n<3)
   assert.equal(reviewBonus(c,today),0)
   const snapshot=cleanProgress({cards:[c],days:[],reverse:false})
   assert.deepEqual(snapshot.mastered,[])
   const restored=mergeBackup({...snapshot,cards:[]},JSON.parse(JSON.stringify(snapshot)))
   assert.equal(stageOf(restored.cards[0]),stage)
   const before={...c}
   assert.equal(rate(c,'almost',today),true)
   assert.deepEqual(c,before)
   assert.equal(rate(c,'other',today),false)
   assert.deepEqual(c,before)
   assert.equal(rate(c,'right',today),true)
  }
  assert.equal(stageOf(c),5)
  assert.equal(c.n,3)
  assert.equal(c.due,'2026-03-09')
  const learned=cleanProgress({cards:[c],days:[],reverse:false})
  assert.deepEqual(learned.mastered,[c.ref])
  rate(learned.cards[0],'miss',c.due)
  assert.deepEqual(cleanProgress(learned).mastered,[c.ref])
 }
})
test('misses step back one exercise and never send the learner back to the introduction',()=>{
 for(let stage=1;stage<=4;stage++){
  const c=card()
  begin(c)
  while(stageOf(c)<stage)rate(c,'right','2026-01-01')
  rate(c,'miss','2026-01-01')
  assert.equal(stageOf(c),Math.max(1,stage-1))
  assert.equal(c.due,undefined)
  assert.equal(c.level,undefined)
 }
})
test('legacy progress stays valid and mismatched stages cannot create Review cards',()=>{
 for(const [n,stage] of [0,2,3,5].entries()){
  const old={cards:[{...card(),n}],days:[],reverse:true}
  const saved=cleanProgress(old)
  assert.equal(stageOf(saved.cards[0]),stage)
  assert.deepEqual(cleanProgress(saved),saved)
  for(const bad of [-1,1.5,'1',null,6,n===3?1:5]){
   assert.throws(()=>cleanProgress({...old,cards:[{...card(),n,stage:bad}]}),/Invalid learning stage/)
  }
 }
})
const reviewState=(cards)=>cleanProgress({cards,days:[],reverse:false})
const reload=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
test('Almost moves due, overdue, early and legacy reviews to one saved recall without extra rewards',()=>{
 const today='2026-11-04'
 for(const schedule of [{},{due:today,level:2},{due:'2026-11-01',level:4},{due:'2027-01-01',level:6}]){
  const s=reviewState([{...card(),n:3,...schedule}])
  const before=balance(s)
  rate(s.cards[0],'almost',today)
  const saved=reload(s),c=saved.cards[0]
  assert.deepEqual(c,{...card(),star:false,n:2,stage:3,retry:true})
  assert.equal(stageOf(c),6)
  assert.equal(stageOf({...c,retry:undefined}),3)
  assert.equal(earliestReview(saved.cards),undefined)
  assert.equal(creditReview(saved,c,today),0)
  assert.equal(creditReview(saved,c,'2026-11-05'),0)
  rate(c,'almost',today)
  assert.deepEqual(c,s.cards[0])
  const missed={...c}
  rate(missed,'miss',today)
  assert.deepEqual(missed,{...card(),star:false,n:1,stage:2})
  rate(c,'right','2026-11-06')
  assert.deepEqual(c,{...card(),star:false,n:3,stage:5,due:'2026-11-07',level:0})
  assert.equal(creditReview(saved,c,'2026-11-06'),0)
  assert.deepEqual(reload(saved).mastered,[c.ref])
  assert.equal(balance(reload(saved)),before)
  assert.equal(creditReview(saved,c,c.due),2)
  assert.equal(creditReview(saved,c,c.due),0)
 }
})
test('repeated same-day Review retries do not pay extra fruit or add mastery',()=>{
 const today='2026-12-31'
 const s=reviewState([{...card(),stage:5,n:3,level:0,due:today}])
 const c=s.cards[0],before=balance(s)
 assert.equal(creditReview(s,c,today),2)
 rate(c,'right',today)
 for(let i=0;i<3;i++){
  rate(c,'almost',today)
  assert.equal(creditReview(s,c,today),0)
  rate(c,'right',today)
  assert.equal(creditReview(s,c,today),0)
  assert.equal(c.due,'2027-01-01')
 }
 const saved=reload(s)
 assert.equal(balance(saved),before+2)
 assert.deepEqual(saved.mastered,[c.ref])
})
test('early success cannot accelerate a 90-day schedule or unlock daily bonuses',()=>{
 const s=reviewState([{...card(),n:3,level:6,due:'2026-04-01'}])
 const c=s.cards[0]
 assert.equal(creditReview(s,c,c.due),5)
 rate(c,'right',c.due)
 const expected={...c}
 assert.equal(c.due,'2026-06-30')
 for(const date of ['2026-04-01','2026-04-02','2026-05-25','2026-06-29']){
  assert.equal(creditReview(s,c,date),0)
  rate(c,'right',date)
  assert.deepEqual(c,expected)
 }
 assert.equal(balance(s),35)
 assert.equal(creditReview(s,c,c.due),5)
})
test('a late review pays once per canonical passage and due date across stale saves, reloads and removals',()=>{
 const c={...card(),n:3,level:4,ref:'Romans 8:38–39',due:'2026-04-03'}
 const a=reviewState([c]),b=reviewState([{...c,id:55,ref:'romans 8:38-39'}])
 const before=balance(a)
 assert.equal(before,40)
 assert.equal(reviewOffer(a,a.cards[0],'2026-04-02'),0)
 for(const [state,date] of [[a,'2026-04-03'],[b,'2026-04-10']]){
  const item=state.cards[0]
  assert.equal(reviewOffer(state,item,date),4)
  assert.equal(creditReview(state,item,date),4)
  assert.equal(reviewOffer(state,item,date),0)
  assert.equal(creditReview(state,item,date),0)
  rate(item,'right',date)
  assert.equal(creditReview(state,item,date),0)
  assert.equal(balance(reload(state)),before+4)
 }
 for(const combined of [mergeBackup(a,b),mergeBackup(b,a)]){
  assert.equal(balance(combined),before+4)
  assert.equal(creditReview(combined,c,'2026-04-14'),0)
  assert.deepEqual(mergeBackup(combined,b),combined)
  combined.cards=[]
  const readded=mergeBackup(reload(combined),reviewState([c]))
  assert.equal(creditReview(readded,readded.cards[0],'2026-04-15'),0)
  assert.equal(balance(readded),before+4)
 }
})
test('review credits on distinct cards accumulate independently and survive restoring a legacy library',()=>{
 const legacy=reviewState([{...card(),n:3},{...card(),id:4,n:3,ref:'Matthew 7:20'}])
 const s=reload(legacy)
 for(const c of s.cards){
  assert.equal(creditReview(s,c,'2026-04-03'),2)
  rate(c,'right','2026-04-03')
 }
 assert.equal(balance(s),balance(legacy)+4)
 const combined=mergeBackup(legacy,s)
 for(const c of combined.cards)assert.equal(creditReview(combined,c,'2026-04-05'),0)
 assert.equal(balance(combined),balance(s))
})
test('365 days of daily voluntary practice only pay on scheduled intervals',()=>{
 let s=reviewState([{...card(),n:3,stage:5,level:0,due:'2026-01-02'}])
 const payouts=[]
 for(let day=1;day<=365;day++){
  const date=new Date(Date.UTC(2026,0,1+day)).toISOString().slice(0,10)
  const c=s.cards[0]
  const amount=creditReview(s,c,date)
  if(amount)payouts.push([day,amount])
  rate(c,'right',date)
  assert.equal(creditReview(s,c,date),0)
  rate(c,'right',date)
  s=reload(s)
 }
 assert.deepEqual(payouts,[[1,2],[4,2],[11,3],[25,3],[55,4],[115,5],[205,5],[295,5]])
 assert.equal(balance(s),20+10+29)
 assert.equal(s.cards[0].due,'2027-01-21')
})
test('malformed review credit ledgers fail backup validation',()=>{
 const s=reviewState([{...card(),n:3}])
 for(const reviews of [[],null,{'2026-04-31|Psalm 23:1':2},{'2026-04-01|Fake 23:1':2},
    {'2026-04-01|Psalm 23:1':10},{'2026-04-01|Psalm 23:1':'2'}]){
  s.fruit.reviews=reviews
  assert.throws(()=>reload(s),/Invalid fruit history/)
 }
})

test('checklist offers an eligible retry before a new verse, then ongoing practice',()=>{
 const review={n:3,ref:'Psalm 23:1'},ongoing={n:1,ref:'John 1:2'}
 const fresh={n:0,ref:'John 1:3'},retry={n:2,stage:3,retry:true,ref:'John 1:4'}
 const cards=Object.freeze([review,ongoing,fresh,retry])
 const key=c=>canonicalReference(c.ref)
 assert.equal(practiceTarget(cards,[],key),retry)
 assert.equal(practiceTarget(cards,[retry.ref],key),fresh)
 assert.equal(practiceTarget([review,ongoing,fresh],[fresh.ref],key),ongoing)
 assert.equal(practiceTarget([review,retry],[retry.ref],key),retry)
})

test('checklist can practice Review cards when no active verses remain',()=>{
 const a={n:3,ref:'Psalm 23:1'},b={n:3,ref:'John 1:2'}
 const key=c=>canonicalReference(c.ref)
 assert.equal(practiceTarget([a,b],[a.ref],key),b)
 assert.equal(practiceTarget([a],[a.ref],key),a)
 assert.equal(practiceTarget([],[],key),undefined)
})
