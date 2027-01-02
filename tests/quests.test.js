import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,creditMastery,questStatus,recordDaily,resumeQuests,sceneFlags} from '../fruit.js'
import {cleanProgress,mergeBackup,addMastery} from '../progress.js'

const day='2026-10-20',yesterday='2026-10-19'
const fresh=()=>cleanProgress({cards:['Romans 8:38–39','Romans 8:37–38','John 1:1'].map((ref,id)=>({ref,id,n:id===2?3:1,words:'Sample passage'})),days:[],reverse:false})
function learn(s,id){
 const card=s.cards[id],refs=new Set(s.mastered)
 const n=addMastery(refs,card.ref)
 const added=n?[...refs].slice(-n):[]
 card.n=3
 s.mastered=[...refs]
 creditMastery(s,added,day)
 return recordDaily(s,day,'mastery',card,added)
}
function restore(s){return cleanProgress(JSON.parse(JSON.stringify(s)))}
const picks=['John 3:16','Romans 8:38–39','Psalm 23:1']
const open=(s,i)=>recordDaily(s,day,'context',{ref:picks[i]})
test('One, two and three distinct contexts finish Easy, Medium and Hard after the other tasks',()=>{
 const s=fresh()
 assert.equal(learn(s,0),0)
 for(let i=0;i<2;i++)assert.equal(recordDaily(s,day,'review',s.cards[2]),0)
 const before=balance(s)
 assert.equal(recordDaily(s,day,'read',s.cards[0]),0)
 assert.deepEqual(questStatus(s,day).contexts,[])
 assert.equal(open(s,0),5)
 assert.equal(recordDaily(s,day,'context',{ref:'john3:16'}),0)
 assert.equal(questStatus(restore(s),day).earned,5)
 assert.equal(open(s,1),15)
 assert.equal(recordDaily(s,day,'context',{ref:'Romans 8:38-39'}),0)
 assert.equal(questStatus(restore(s),day).earned,20)
 assert.equal(open(s,2),25)
 const saved=restore(s)
 assert.deepEqual(questStatus(saved,day),{contexts:picks,correct:true,mastered:2,reviews:2,easy:true,medium:true,hard:true,earned:45})
 for(const flag of ['task0','task1','task2','bonus'])assert.ok(sceneFlags(saved,day).includes(flag))
 assert.equal(recordDaily(saved,day,'review',saved.cards[2]),0)
 assert.equal(open(saved,2),0)
 assert.equal(recordDaily(saved,day,'context',{ref:'John 3:17'}),0)
 assert.deepEqual(questStatus(saved,yesterday).contexts,[])
 assert.deepEqual(questStatus(saved,day).contexts,picks)
 assert.equal(learn(saved,0),0)
 assert.equal(balance(mergeBackup(saved,s)),before+45)
})
test('Partial range grants only newly learned numbers. Repeats and ordinary Practice with Review available never count for Hard.',()=>{
 const s=fresh()
 s.mastered.push('Romans 8:38')
 assert.equal(recordDaily(s,day,'practice',s.cards[0]),0)
 assert.equal(open(s,0),5)
 assert.equal(open(s,1),0)
 assert.equal(open(s,2),0)
 assert.equal(questStatus(s,day).reviews,0)
 assert.equal(learn(s,0),0)
 assert.equal(recordDaily(s,day,'review',s.cards[2]),15)
 assert.equal(recordDaily(s,day,'review',s.cards[2]),0)
 assert.equal(questStatus(s,day).mastered,1)
 assert.equal(learn(s,0),0)
 assert.equal(learn(s,1),25)
 assert.equal(questStatus(restore(s),day).mastered,2)
})
test('Historical checklists keep 15. Upgrade today once, using first-mastery evidence even after lost cards.',()=>{
 const s=fresh()
 const refs=['Romans 8:38','Romans 8:39']
 s.mastered.push(...refs)
 creditMastery(s,refs,day)
 const record={read:true,review:true,mastery:true,refs:['Romans 8:38–39','Romans 8:38–39']}
 s.fruit.daily={[yesterday]:record,[day]:record}
 const old=restore(s),before=balance(old)
 assert.equal(resumeQuests(old,day),true)
 assert.equal(balance(old),before+5)
 assert.equal(resumeQuests(old,day),false)
 assert.equal(questStatus(old,yesterday).earned,15)
 assert.equal(questStatus(old,day).mastered,2)
 assert.equal(recordDaily(old,day,'review',old.cards[2]),0)
 assert.equal(open(old,0),0)
 assert.equal(open(old,1),0)
 assert.equal(open(old,2),25)
 assert.equal(balance(mergeBackup(old,s)),before+30)
})
test('One review on each copy cannot become two through repeated merging. Distinct references survive.',()=>{
 const a=fresh(),b=fresh()
 for(const s of [a,b]){
  s.mastered.push('Romans 8:38')
  recordDaily(s,day,'review',s.cards[2])
 }
 learn(a,0)
 learn(b,1)
 open(a,0)
 open(b,0)
 open(b,1)
 const joined=mergeBackup(a,b)
 assert.equal(questStatus(joined,day).mastered,2)
 assert.equal(questStatus(joined,day).reviews,1)
 assert.equal(questStatus(joined,day).earned,20)
 assert.deepEqual(questStatus(joined,day).contexts,picks.slice(0,2))
 assert.equal(recordDaily(joined,day,'review',joined.cards[2]),0)
 assert.equal(open(joined,2),25)
 assert.equal(balance(mergeBackup(joined,b)),balance(joined))
})
test('Malformed progress, repeated references, invented numbers and impossible counts are rejected',()=>{
 const s=fresh()
 learn(s,0)
 recordDaily(s,day,'review',s.cards[2])
 open(s,0)
 for(const change of [{reviews:0},{reviews:3},{reviews:1.5},{correct:false},{correct:'yes'},
   {numbers:['Romans 8:38','Romans 8:38']},{numbers:['Psalm 23:1']},{numbers:null}]){
  const copy=structuredClone(s)
  Object.assign(copy.fruit.daily[day].quest,change)
  assert.throws(()=>restore(copy),/Invalid fruit history/)
 }
})

test('Legacy earnings survive reload, merge and a partial new set without promoting the next tier',()=>{
 for(const tier of [1,2,3]){
  const s=fresh()
  learn(s,0)
  for(let i=1;i<tier;i++)recordDaily(s,day,'review',s.cards[2])
  s.fruit.daily[day].read=true
  const old=restore(s)
  const amount=[0,5,20,45][tier]
  assert.equal(questStatus(old,day).earned,amount)
  assert.deepEqual(questStatus(old,day).contexts,[])
  for(let i=0;i<2;i++)recordDaily(old,day,'review',old.cards[2])
  open(old,0)
  for(const copy of [restore(old),mergeBackup(s,old),mergeBackup(old,s)]){
   assert.equal(questStatus(copy,day).earned,amount)
   assert.deepEqual(questStatus(copy,day).contexts,[picks[0]])
  }
 }
})
test('Malformed context evidence cannot mint new or legacy rewards',()=>{
 const s=fresh()
 open(s,0)
 for(const change of [{read:false},{legacyRead:1},{legacyRead:2},{legacyRead:3},{legacyRead:4},{legacyRead:0},
   ...[null,{},[],[1],['invalid'],['john3:16'],[picks[0],picks[0]],[...picks,'John 3:17']].map(contexts=>({contexts}))]){
  const copy=structuredClone(s)
  Object.assign(copy.fruit.daily[day],change)
  assert.throws(()=>restore(copy),/Invalid fruit history/)
 }
})
