import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cleanProgress,mergeBackup,addMastery} from '../progress.js'
import {balance,price,grant,purchase,harvestAmount,harvest,upgrade,masteryFruit} from '../fruit.js'
import catalog from '../verses.js'

const library=(count=0)=>cleanProgress({cards:[],days:[],reverse:false,
 mastered:Array.from({length:count},(_,i)=>'Psalm 119:'+(i+1))})
const roundTrip=state=>cleanProgress(JSON.parse(JSON.stringify(state)))

test('starter, permanent verse purchases and a finite daily harvest',()=>{
 const s=library()
 assert.equal(balance(s),20)
 assert.equal(purchase(s,'Fake 3:5'),false)
 for(const {ref} of catalog.slice(0,10)){
  assert.equal(price(s,ref),2)
  assert.ok(purchase(s,ref))
  assert.equal(price(s,ref),0)
 }
 assert.equal(balance(s),0)
 assert.equal(purchase(s,catalog[10].ref),false)
 assert.equal(purchase(s,catalog[0].ref),true)
 assert.equal(harvest(s,'2026-02-29'),0)
 assert.equal(harvest(s,'2026-02-28'),4)
 assert.equal(harvestAmount(s,'2026-02-28'),0)
 assert.equal(harvest(roundTrip(s),'2026-02-28'),0)
 assert.equal(harvest(s,'2026-03-01'),4)
 assert.equal(balance(s),8)
 assert.deepEqual(s.days,[])
})

test('legacy cards and personal verses keep permanent access through removal',()=>{
 const s=cleanProgress({cards:[{id:1,n:0,ref:'Romans 8:38–39',words:'Example'}],days:[],reverse:false})
 s.cards=[]
 assert.equal(price(roundTrip(s),'romans 8:38-39'),0)
 grant(s,'PSALMS 23:1')
 assert.equal(price(s,'Psalm 23:1'),0)
 assert.ok(purchase(s,'John 3:16'))
 grant(s,'john 3:16')
 assert.equal(balance(roundTrip(s)),18)
})

test('mastery bonuses derive from unique verse numbers even after repeated practice',()=>{
 const s=library()
 const m=new Set(s.mastered)
 for(const ref of ['Psalm 23:1–4','Psalm 23:2-5','Psalm 23:5'])addMastery(m,ref)
 s.mastered=[...m]
 assert.equal(masteryFruit(4),4)
 assert.equal(masteryFruit(5),10)
 assert.equal(balance(roundTrip(s)),30)
 assert.equal(masteryFruit(250),500)
 assert.equal(masteryFruit(1000),2000)
})

test('farm upgrades preserve a verse in reserve and only increase future harvests',()=>{
 const s=library()
 assert.equal(upgrade(s,'well'),false)
 assert.equal(upgrade(s,'unknown'),false)
 for(const {ref} of catalog.slice(0,4))purchase(s,ref)
 assert.equal(upgrade(s,'vines'),false)
 assert.equal(harvest(s,'2026-01-01'),4)
 assert.equal(upgrade(s,'vines'),true)
 assert.equal(upgrade(s,'vines'),false)
 assert.equal(balance(s),4)
 assert.equal(harvest(s,'2026-01-01'),0)
 assert.equal(harvest(roundTrip(s),'2026-01-02'),5)
 for(const [count,amount] of [[11,4],[12,5],[34,5],[35,6],[74,6],[75,7]]){
  assert.equal(harvestAmount(library(count),'2026-02-15'),amount)
 }
 const town=library(75)
 for(const id of ['vines','well','mill'])assert.ok(upgrade(town,id))
 assert.equal(harvest(roundTrip(town),'2026-03-01'),10)
})

test('merging two devices never doubles the starter, daily fruit or upgrades',()=>{
 const a=library(),b=library()
 harvest(a,'2026-01-01')
 for(const s of [a,b]){
  upgrade(s,'vines')
  harvest(s,'2026-01-01')
  purchase(s,'Psalm 1:1')
 }
 const merged=mergeBackup(a,b)
 assert.equal(balance(merged),20+5-12-2)
 assert.deepEqual(mergeBackup(merged,b),merged)
 assert.deepEqual(roundTrip(merged),merged)
})

test('independent libraries retain purchases without consuming future harvests',()=>{
 const a=library(),b=library()
 for(const {ref} of catalog.slice(0,10))purchase(a,ref)
 for(const {ref} of catalog.slice(10,20))purchase(b,ref)
 const merged=mergeBackup(a,b)
 assert.equal(balance(merged),0)
 assert.equal(Object.keys(merged.fruit.owned).length,20)
 assert.deepEqual(mergeBackup(merged,b),merged)
 harvest(merged,'2026-01-02')
 assert.equal(balance(roundTrip(merged)),4)
 assert.deepEqual(mergeBackup(merged,a),merged)
})

test('invalid wallet data cannot silently inflate rewards on import',()=>{
 const s=library()
 for(const change of [{upgrades:['well']},{upgrades:['store']},{owned:{'John 3:16':-50}},
   {harvests:{'2026-02-29':4}},{harvests:{'2026-02-28':10}},{overlap:9999},{harvests:null}]){
  assert.throws(()=>cleanProgress({...s,fruit:{...s.fruit,...change}}))
 }
})

test('daily grape supply supports both a small queue and a high frequency learner',()=>{
 for(const perDay of [1,5]){
  const s=library()
  for(let i=0;i<50;i++){
   const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)
   harvest(s,day)
   for(const card of catalog.slice(i*perDay,(i+1)*perDay)){
    assert.ok(purchase(s,card.ref))
    const mastered=new Set(s.mastered)
    addMastery(mastered,card.ref)
    s.mastered=[...mastered]
   }
   for(const id of ['vines','well','mill'])upgrade(s,id)
   assert.ok(balance(s)>=0)
  }
  assert.equal(roundTrip(s).fruit.upgrades.length,3)
 }
})
