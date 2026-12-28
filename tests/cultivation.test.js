import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,buyTier,creditMastery,dailyLimit,dailyYield,harvest,ownsTier,paths,qualifyHarvest,rewardRate,rewardedToday,sceneFlags,upgrade} from '../fruit.js'
import {addMastery,cleanProgress,mergeBackup} from '../progress.js'
import {track,totals} from '../ledger.js'

const today='2026-04-10',tomorrow='2026-04-11'
const fresh=(mastered=[])=>cleanProgress({mastered,days:[],cards:[],reverse:false})
const veteran=()=>fresh([...Array.from({length:115},(_,i)=>'Psalm 119:'+(i+1)),...paths.word.map(t=>t.ref),...paths.cultivation.map(t=>t.ref)])
const restore=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
function learn(s,reference,day=today){
 const before=balance(s),seen=new Set(s.mastered),count=addMastery(seen,reference)
 s.mastered=[...seen]
 const earned=creditMastery(s,count?s.mastered.slice(-count):[],day)
 assert.equal(earned,balance(s)-before)
 return earned
}
function reconcile(s){
 const {balance:total,earned,starter,spent,opening,entries}=totals(s)
 assert.equal(balance(s),total)
 assert.equal(starter+earned-spent,total)
 assert.equal(opening+entries.reduce((sum,e)=>sum+e.amount,0),total)
 assert.deepEqual(restore(s),s)
}
test('Permanent mastery credits count individual numbers, retain a fifth bonus after cap, and reset only for new verses',()=>{
 const s=fresh()
 track(s,today)
 assert.equal(learn(s,'Romans 8:37–39'),20)
 assert.equal(rewardedToday(s,today),2)
 assert.equal(learn(s,'Romans 8:35–38'),5)
 assert.equal(learn(s,'Romans 8:35–39',tomorrow),0)
 assert.equal(creditMastery(restore(s),['Romans 8:39'],tomorrow),0)
 assert.equal(learn(s,'Romans 8:34',tomorrow),10)
 track(s,tomorrow)
 assert.deepEqual(totals(s).entries.map(e=>e.amount),[30,5])
 reconcile(s)
})
test('Capacity increases apply to future first mastery only, even after a merge',()=>{
 const s=veteran()
 assert.equal(dailyLimit(s),2)
 assert.equal(learn(s,'John 1:1-3'),20)
 for(const [i,tier] of paths.capacity.entries()){
  assert.equal(buyTier(s,tier.id,today),true)
  assert.equal(buyTier(s,tier.id,today),false)
  assert.equal(dailyLimit(s),[3,4,Infinity][i])
  assert.equal(creditMastery(s,['John 1:3'],today),0)
  learn(s,'John 1:'+(i+4))
  assert.equal(rewardedToday(s,today),i+3)
 }
 assert.equal(learn(s,'John 1:7–9'),30)
 assert.equal(mergeBackup(s,s).fruit.mastery['John 1:3'].amount,0)
 reconcile(s)
})
test('Word tiers never raise prior credits. Mastered ranges satisfy each prerequisite, and no skipped tiers or overdrafts.',()=>{
 const s=veteran()
 track(s,today)
 const poor=fresh()
 assert.equal(buyTier(poor,'cap1',today),false)
 assert.equal(buyTier(fresh(s.mastered.slice(0,60)),'word1',today),false)
 assert.equal(buyTier(s,'word2',today),false)
 assert.equal(buyTier(s,'unknown',today),false)
 assert.equal(buyTier(s,'word1','2026-02-29'),false)
 assert.equal(rewardRate(s),10)
 for(const [i,tier] of paths.word.entries()){
  const before=balance(s)
  assert.ok(buyTier(s,tier.id,today))
  assert.equal(balance(s),before-tier.cost)
  assert.ok(ownsTier(s,tier.id))
  assert.ok(sceneFlags(s).includes(tier.id))
  assert.equal(rewardRate(s),12+2*i)
  const day='2026-04-'+(10+i)
  assert.equal(learn(s,'John 1:'+(i+1),day),tier.value+(i===4?5:0))
  track(s,day)
 }
 assert.equal(s.fruit.mastery['John 1:1'].amount,12)
 assert.equal(creditMastery(s,['Psalm 1:3'],tomorrow),0)
 reconcile(s)
})
test('Harvest upgrades preserve old yields. Cultivation requires the starting farm, the right verse and daily practice',()=>{
 const early=fresh(Array.from({length:5},(_,i)=>'Psalm 119:'+(i+1)))
 for(const [i,id] of ['vines','well','mill'].entries()){
  assert.ok(upgrade(early,id))
  assert.equal(dailyYield(early),[3,5,8][i])
 }
 const s=veteran()
 assert.equal(buyTier(s,'grow1',today),false)
 for(const id of ['vines','well','mill'])assert.ok(upgrade(s,id))
 assert.equal(dailyYield(s),8)
 for(const [i,tier] of paths.cultivation.entries()){
  assert.ok(buyTier(s,tier.id,today))
  const day='2026-04-'+(10+i)
  assert.equal(harvest(s,day),0)
  qualifyHarvest(s,day)
  assert.equal(harvest(s,day),[10,12,15,17,20][i])
  assert.equal(harvest(restore(s),day),0)
 }
 reconcile(s)
})
test('Same-day offline merges cannot multiply grants or extend the cap. Reimports cannot pay canceled slots.',()=>{
 const a=fresh(),b=fresh()
 learn(a,'John 1:1-2')
 learn(b,'John 1:3-4')
 const merged=mergeBackup(a,b)
 assert.equal(rewardedToday(merged,today),2)
 assert.equal(balance(merged),40)
 assert.equal(balance(mergeBackup(b,a)),40)
 assert.ok(buyTier(merged,'cap1',today))
 assert.equal(balance(mergeBackup(merged,b)),20)
 reconcile(merged)
})
test('Imported rewards require real mastery, valid amounts, tier ownership and slots',()=>{
 const s=fresh()
 learn(s,'John 1:1-3')
 for(const change of [
  {tiers:{word1:today}},{tiers:{cap2:today}},{tiers:{grow1:today}},
  {mastery:{'John 1:4':{day:today,amount:10}}},
  {mastery:{'John 1:1':{day:today,amount:20}}},
  {mastery:{'John 1:1':{day:today,amount:-10}}},
  {mastery:{...s.fruit.mastery,'John 1:3':{day:today,amount:10}}}
 ])assert.throws(()=>restore({...s,fruit:{...s.fruit,...change}}))
})
test('A legacy grant survives the same numbered verse capped on another device in either order',()=>{
 const a=fresh(['John 1:1','John 1:2','John 1:3']),b=fresh()
 learn(b,'John 1:1-3')
 for(const combined of [mergeBackup(a,b),mergeBackup(b,a)]){
  assert.equal(balance(combined),50)
  assert.equal(rewardedToday(combined,today),2)
  assert.equal(creditMastery(combined,['John 1:3'],tomorrow),0)
  for(const copy of [a,b])assert.equal(balance(mergeBackup(combined,copy)),50)
  assert.equal(learn(combined,'John 1:4'),0)
  reconcile(combined)
 }
})
test('Date validation rejects imported credit preceding its upgrade and reversed tier order',()=>{
 const s=veteran()
 assert.ok(buyTier(s,'word1',tomorrow))
 learn(s,'John 1:1',tomorrow)
 const forged=structuredClone(s)
 forged.fruit.mastery['John 1:1'].day=today
 assert.throws(()=>restore(forged))
 s.fruit.tiers.word2=today
 assert.throws(()=>restore(s))
})
test('Higher harvest claims must match an actual owned tier on that date',()=>{
 const s=veteran()
 for(const id of ['vines','well','mill'])assert.ok(upgrade(s,id))
 for(const id of ['grow1','grow2'])assert.ok(buyTier(s,id,tomorrow))
 s.fruit.harvests[today]=12
 assert.throws(()=>restore(s))
 s.fruit.harvests[today]=11
 assert.throws(()=>restore(s))
 delete s.fruit.harvests[today]
 s.fruit.harvests[tomorrow]=12
 reconcile(s)
})
