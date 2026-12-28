import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,buyEstate,harvest,purchase,qualifyHarvest,upgrade} from '../fruit.js'
import {cleanProgress,mergeBackup} from '../progress.js'
import {track,totals} from '../ledger.js'
const day='2026-01-04'
const fresh=()=>cleanProgress({cards:[],days:[],reverse:false})
const restored=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
const refs=n=>Array.from({length:n},(_,i)=>'Psalm 119:'+(i+1))
function verify(s){
 const {starter,earned,spent,opening,entries}=totals(s)
 assert.equal(starter+earned-spent,balance(s))
 assert.equal(opening+entries.reduce((n,e)=>n+e.amount,0),balance(s))
 assert.deepEqual(totals(restored(s)),totals(s))
}
test('Ledger reflects new changes once, with correct signs, and excludes free and failed purchases',()=>{
 const s=fresh()
 track(s,day)
 assert.deepEqual(totals(s),{balance:20,earned:0,spent:0,opening:20,starter:20,entries:[]})
 s.mastered=refs(10)
 track(s,day)
 assert.ok(buyEstate(s,'treasury',day))
 s.target='library'
 track(s,day)
 assert.equal(restored(s).target,'library')
 assert.equal(buyEstate(s,'forge',day),false)
 assert.ok(purchase(s,'Romans 8:37'))
 track(s,day)
 assert.ok(purchase(s,'Romans 8:37'))
 assert.ok(upgrade(s,'vines'))
 track(s,day)
 qualifyHarvest(s,day)
 harvest(s,day)
 track(s,day)
 track(s,day)
 assert.deepEqual(s.ledger.map(e=>e.amount),[3,-12,-2,-40,100,10])
 assert.ok(buyEstate(s,'library',day))
 track(s,day)
 assert.equal(s.target,undefined)
 verify(s)
})
test('Legacy wallets open without invented dates. Merge and repeated import reconcile.',()=>{
 const s=fresh()
 s.mastered=refs(8)
 track(s,day)
 assert.equal(totals(s).opening,balance(s))
 buyEstate(s,'treasury',day)
 track(s,day)
 const t=fresh()
 track(t,day)
 purchase(t,'John 3:16')
 track(t,day)
 const combined=mergeBackup(s,t)
 track(combined,day,true)
 assert.deepEqual(combined.ledger.map(e=>e.amount),[-40,-2])
 assert.deepEqual(totals(mergeBackup(combined,t)),totals(combined))
 assert.equal(totals(t).entries.length,1)
 verify(combined)
})
test('Log is bounded and untrusted imported reasons, amounts and targets cannot affect the wallet',()=>{
 const s=fresh()
 track(s,day)
 for(let i=1;i<=110;i++){
  s.mastered=refs(i)
  track(s,day)
 }
 assert.equal(s.ledger.length,100)
 verify(s)
 const malformed=restored({...s,target:'library',ledger:[
  {day,amount:10,reason:'<script>'},{day,amount:99999,reason:'Verse mastery'},
  {day,amount:-10,reason:'Verse mastery'},{day:'2026-02-30',amount:10,reason:'Verse mastery'}
 ]})
 assert.equal(malformed.ledger,undefined)
 assert.equal(malformed.target,undefined)
 assert.equal(balance(malformed),balance(s))
})
test('Rewards in a shared save stay distinct; overlapping guest spending is reconciled',()=>{
 const s=fresh()
 track(s,day)
 s.mastered=refs(1)
 s.fruit.reviews={[day+'|John 3:16']:3}
 s.fruit.daily={[day]:{refs:['Psalm 119:1','Psalm 119:1'],mastery:true,review:true,read:true}}
 track(s,day)
 assert.deepEqual(s.ledger.map(e=>e.amount),[10,3,15])
 verify(s)
 const a=fresh(),b=fresh()
 track(a,day)
 track(b,day)
 for(const ref of refs(10))purchase(a,ref)
 for(const ref of refs(20).slice(10))purchase(b,ref)
 track(a,day)
 track(b,day)
 const merged=mergeBackup(a,b)
 assert.equal(merged.fruit.overlap,20)
 assert.equal(totals(merged).earned,0)
 assert.equal(totals(merged).spent,20)
 verify(merged)
})
