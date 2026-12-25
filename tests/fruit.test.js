import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cleanProgress,mergeBackup,addMastery} from '../progress.js'
import {balance,price,grant,purchase,harvestAmount,harvest,upgrade,masteryFruit,needsPractice,qualifyHarvest,dailyYield,visibleUpgrades,toggleDecor} from '../fruit.js'
import catalog from '../verses.js'

const library=(count=0)=>cleanProgress({cards:[],days:[],reverse:false,
 mastered:Array.from({length:count},(_,i)=>'Psalm 119:'+(i+1))})
const roundTrip=state=>cleanProgress(JSON.parse(JSON.stringify(state)))

test('legacy starter, permanent verse purchases and a finite daily harvest',()=>{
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
 assert.equal(qualifyHarvest(s,'2026-02-29'),false)
 assert.equal(harvest(s,'2026-02-28'),0)
 assert.equal(needsPractice(s,'2026-02-28'),true)
 assert.equal(qualifyHarvest(s,'2026-02-28'),true)
 assert.equal(qualifyHarvest(s,'2026-02-28'),false)
 assert.equal(needsPractice(s,'2026-02-28'),false)
 assert.equal(harvestAmount(roundTrip(s),'2026-02-28'),2)
 assert.equal(harvest(s,'2026-02-28'),2)
 assert.equal(needsPractice(s,'2026-02-28'),false)
 assert.equal(qualifyHarvest(s,'2026-02-28'),false)
 assert.equal(harvestAmount(s,'2026-02-28'),0)
 assert.equal(harvest(roundTrip(s),'2026-02-28'),0)
 assert.equal(harvest(s,'2026-03-01'),0)
 assert.equal(qualifyHarvest(s,'2026-03-01'),true)
 assert.equal(harvest(s,'2026-03-01'),2)
 assert.equal(balance(s),4)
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
 assert.equal(masteryFruit(4),40)
 assert.equal(masteryFruit(5),55)
 assert.equal(balance(roundTrip(s)),75)
 assert.equal(masteryFruit(250),2750)
 assert.equal(masteryFruit(1000),11000)
})

test('farm upgrades preserve a verse in reserve and only increase future harvests',()=>{
 const s=library()
 assert.equal(upgrade(s,'well'),false)
 assert.equal(upgrade(s,'unknown'),false)
 for(const {ref} of catalog.slice(0,4))purchase(s,ref)
 assert.equal(upgrade(s,'vines'),false)
 qualifyHarvest(s,'2026-01-01')
 assert.equal(harvest(s,'2026-01-01'),2)
 assert.equal(upgrade(s,'vines'),true)
 assert.equal(upgrade(s,'vines'),false)
 assert.equal(balance(s),2)
 assert.equal(harvest(s,'2026-01-01'),0)
 qualifyHarvest(s,'2026-01-02')
 assert.equal(harvest(roundTrip(s),'2026-01-02'),3)
 for(const [count,amount] of [[11,2],[12,3],[24,3],[25,4],[39,4],[40,5]]){
  assert.equal(dailyYield(library(count)),amount)
 }
 const town=library(75)
 for(const id of ['vines','well','mill'])assert.ok(upgrade(town,id))
 qualifyHarvest(town,'2026-03-01')
 assert.equal(harvest(roundTrip(town),'2026-03-01'),8)
})

test('merging two devices never doubles the starter, daily fruit or upgrades',()=>{
 const a=library(),b=library()
 qualifyHarvest(a,'2026-01-01')
 harvest(a,'2026-01-01')
 for(const s of [a,b]){
  qualifyHarvest(s,'2026-01-01')
  upgrade(s,'vines')
  harvest(s,'2026-01-01')
  purchase(s,'Psalm 1:1')
 }
 const merged=mergeBackup(a,b)
 assert.equal(balance(merged),20+3-12-2)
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
 qualifyHarvest(merged,'2026-01-02')
 harvest(merged,'2026-01-02')
 assert.equal(balance(roundTrip(merged)),2)
 assert.deepEqual(mergeBackup(merged,a),merged)
})

test('invalid wallet data cannot silently inflate rewards on import',()=>{
 const s=library()
 for(const change of [{upgrades:['well']},{upgrades:['store']},{owned:{'John 3:16':-50}},
   {harvests:{'2026-02-29':4}},{harvests:{'2026-02-28':10}},{overlap:9999},{harvests:null},{qualified:'2026-02-29'},{qualified:1}]){
  assert.throws(()=>cleanProgress({...s,fruit:{...s.fruit,...change}}))
 }
})

test('daily grape supply supports both a small queue and a high frequency learner',()=>{
 for(const perDay of [1,5]){
  const s=library()
  for(let i=0;i<50;i++){
   const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)
   for(const card of catalog.slice(i*perDay,(i+1)*perDay)){
    assert.ok(purchase(s,card.ref))
    const mastered=new Set(s.mastered)
    addMastery(mastered,card.ref)
    s.mastered=[...mastered]
   }
   qualifyHarvest(s,day)
   harvest(s,day)
   for(const id of ['vines','well','mill'])upgrade(s,id)
   assert.ok(balance(s)>=0)
  }
  assert.equal(roundTrip(s).fruit.upgrades.length,3)
 }
})

test('unclaimed eligibility merges by latest date and cannot duplicate a collected crop',()=>{
 const a=library(),b=library()
 const first='2026-01-01',last='2026-01-02'
 qualifyHarvest(a,first)
 qualifyHarvest(b,last)
 for(const merged of [mergeBackup(a,b),mergeBackup(b,a)]){
  assert.equal(harvestAmount(merged,first),0)
  assert.equal(harvest(merged,last),2)
  assert.equal(harvest(mergeBackup(b,merged),last),0)
 }
})

test('older harvests and mastery remain credited, even after the maximum yield changes',()=>{
 for(const count of [0,12,35,75]){
  const s=library(count)
  if(count>0)for(const id of ['vines','well','mill'])upgrade(s,id)
  const legacy=4+[12,35,75].filter(goal=>goal<=count).length+s.fruit.upgrades.length
  s.fruit.harvests['2026-01-01']=legacy
  const restored=roundTrip(s)
  assert.equal(balance(restored),20+masteryFruit(count)+legacy-(count>0?62:0))
  assert.equal(qualifyHarvest(restored,'2026-01-01'),false)
  assert.equal(harvest(restored,'2026-01-01'),0)
 }
})

test('cottage purchases need land, preserve a verse in reserve and never increase harvests',()=>{
 const s=library(1)
 assert.equal(upgrade(s,'growerHome'),false)
 qualifyHarvest(s,'2026-01-01')
 harvest(s,'2026-01-01')
 assert.equal(upgrade(s,'growerHome'),true)
 assert.equal(balance(s),2)
 assert.equal(dailyYield(s),2)
 assert.equal(upgrade(library(17),'bakerHome'),false)
 const town=library(18)
 const initial=balance(town)
 for(const id of ['bakerHome','growerHome']){
  assert.equal(upgrade(town,id),true)
  assert.equal(upgrade(town,id),false)
 }
 const restored=roundTrip(town)
 assert.equal(balance(restored),initial-120)
 assert.equal(dailyYield(restored),3)
 assert.deepEqual(restored.fruit.upgrades,['bakerHome','growerHome'])
})

test('idle or missed days pay nothing, and daily mastery out-earns even fully upgraded review',()=>{
 const idle=library(40),review=library(40),learn=library(40)
 for(const s of [idle,review,learn])for(const id of ['vines','well','mill'])upgrade(s,id)
 const base=balance(idle)
 for(let i=0;i<30;i++){
  const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)
  if(i%2)idle.days.push(day)
  assert.equal(harvest(idle,day),0)
  qualifyHarvest(review,day)
  assert.equal(harvest(review,day),8)
  assert.equal(harvest(review,day),0)
  const ref='Psalm 119:'+(41+i)
  assert.ok(purchase(learn,ref))
  learn.mastered.push(ref)
  qualifyHarvest(learn,day)
  harvest(learn,day)
 }
 assert.equal(balance(roundTrip(idle))-base,0)
 assert.equal(balance(roundTrip(review))-base,240)
 assert.equal(balance(roundTrip(learn))-base,330+240-60)
 assert.ok(masteryFruit(70)-masteryFruit(40)>240)
})

test('decorations require earned land and cost fruit only once without increasing yield',()=>{
 const s=library(8)
 const items=[['bloomGarden',1,12],['wellGarden',3,22],['marketFlags',8,35]]
 for(const [id,goal,cost] of items){
  assert.equal(upgrade(library(goal-1),id),false)
  assert.ok(upgrade(library(goal),id))
  assert.equal(toggleDecor(s,id),false)
  const before=balance(s)
  assert.ok(upgrade(s,id))
  assert.equal(upgrade(s,id),false)
  assert.ok(visibleUpgrades(s.fruit).includes(id))
  assert.ok(toggleDecor(s,id))
  assert.ok(!visibleUpgrades(roundTrip(s).fruit).includes(id))
  assert.equal(upgrade(s,id),false)
  assert.ok(toggleDecor(s,id))
  assert.ok(visibleUpgrades(roundTrip(s).fruit).includes(id))
  assert.equal(balance(s),before-cost)
  assert.equal(dailyYield(s),2)
 }
 const poor=library(1)
 for(const card of catalog.slice(0,9))purchase(poor,card.ref)
 assert.equal(balance(poor),12)
 assert.equal(upgrade(poor,'bloomGarden'),false)
 assert.equal(upgrade(s,'vines'),true)
 assert.equal(dailyYield(s),3)
})

test('different decorations merge independently and old backups never revert visibility',()=>{
 const a=library(8),b=library(8)
 upgrade(a,'bloomGarden')
 upgrade(b,'wellGarden')
 toggleDecor(a,'bloomGarden')
 toggleDecor(b,'wellGarden')
 const old=roundTrip(a)
 toggleDecor(a,'bloomGarden')
 for(const merged of [mergeBackup(a,b),mergeBackup(b,a)]){
  assert.deepEqual(visibleUpgrades(merged.fruit),['bloomGarden'])
  assert.deepEqual(mergeBackup(merged,old),merged)
  assert.deepEqual(roundTrip(merged),merged)
  assert.equal(balance(merged),balance(library(8))-12-22)
 }
})

test('only owned decorations have valid visibility settings',()=>{
 const s=library(8)
 for(const id of ['vines','growerHome','bloomGarden'])assert.ok(upgrade(s,id))
 assert.equal(toggleDecor(s,'vines'),false)
 assert.equal(toggleDecor(s,'growerHome'),false)
 for(const decorToggles of [null,[],{wellGarden:1},{vines:1},{growerHome:1},{bogus:1},
    {bloomGarden:-1},{bloomGarden:1.2},{bloomGarden:'2'}]){
  assert.throws(()=>cleanProgress({...s,fruit:{...s.fruit,decorToggles}}))
 }
 assert.deepEqual(visibleUpgrades(),[])
 assert.deepEqual(visibleUpgrades(s.fruit),s.fruit.upgrades)
})
