import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,buyEstate,estateItems,ownsEstate,paidItems,sceneFlags,upgrade,masteryFruit,mergeFruit,purchase} from '../fruit.js'
import {cleanProgress,mergeBackup} from '../progress.js'
const refs=count=>Array.from({length:count},(_,i)=>i<176?'Psalm 119:'+(i+1):'Psalm '+(i-175)+':1')
const profile=count=>({...cleanProgress({cards:[],days:[],reverse:false}),mastered:refs(count)})
const day='2026-12-20'
const restore=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
test('new ownership remains distinct from eligibility and the old trough',()=>{
 const s=profile(100),other=profile(100)
 assert.equal(estateItems.filter(x=>x.cost&&!x.parent).reduce((a,x)=>a+x.cost,0),1875)
 assert.ok(ownsEstate(s,'well'))
 assert.ok(!sceneFlags(s).includes('well'))
 assert.ok(upgrade(s,'well'))
 assert.ok(sceneFlags(s).includes('well'))
 assert.ok(!ownsEstate(s,'press'))
 const before=balance(s)
 assert.ok(buyEstate(s,'press',day))
 assert.ok(!buyEstate(s,'press',day))
 assert.equal(balance(s),before-250)
 assert.ok(!ownsEstate(other,'press'))
 assert.deepEqual(restore(s),s)
 assert.deepEqual(mergeBackup(s,s),s)
 mergeFruit(other,s)
 assert.deepEqual(restore(other),s)
})
test('legacy sites are granted once for no charge at the original thresholds',()=>{
 const s=profile(70)
 delete s.fruit.estate
 const old=restore(s)
 assert.deepEqual(paidItems(old),{tower:0,bell:0,gate:0,press:0})
 assert.equal(balance(old),balance(s))
 assert.equal(buyEstate(old,'press',day),false)
 old.mastered=refs(100)
 assert.deepEqual(paidItems(restore(old)),paidItems(old))
 const recent=profile(100)
 buyEstate(recent,'press',day)
 const merged=mergeBackup(recent,old)
 assert.equal(balance(merged),balance(recent))
 assert.deepEqual(restore(merged),merged)
})
test('insufficient funds, reserved verse, plot and ownership guards are atomic',()=>{
 const s=profile(1)
 assert.equal(buyEstate(s,'trees',day),false)
 s.mastered=refs(2)
 for(const ref of ['John 1:1','John 1:2'])purchase(s,ref)
 assert.equal(balance(s),36)
 assert.equal(buyEstate(s,'trees',day),false)
 assert.deepEqual(paidItems(s),{})
 s.mastered=refs(5)
 assert.equal(buyEstate(s,'tree0fig',day),false)
 assert.ok(buyEstate(s,'trees',day))
 assert.equal(buyEstate(s,'tree6fig',day),false)
 assert.ok(buyEstate(s,'tree0fig',day))
 assert.equal(buyEstate(s,'tree0olive',day),false)
 assert.equal(buyEstate(s,'walls',day),false)
 for(const id of ['toString','__proto__','constructor','unknown'])assert.equal(buyEstate(s,id,day),false)
 assert.deepEqual(restore(s),s)
})
test('no duplicate charge or debt after restoring two wallets with different purchases',()=>{
 const a=profile(5),b=profile(5)
 assert.ok(buyEstate(a,'school',day))
 assert.ok(buyEstate(b,'library',day))
 const m=mergeBackup(a,b)
 assert.equal(balance(m),0)
 assert.deepEqual(restore(m),m)
 assert.deepEqual(mergeBackup(m,b),m)
 for(const entry of [{version:2},{paid:{press:0}},{paid:{lambs:60}},{dates:{constructor:day}},{paid:{library:1}}]){
  const bad=restore(m)
  Object.assign(bad.fruit.estate,entry)
  assert.throws(()=>restore(bad))
 }
})
test('days to Tree Nursery then Grape Press, saving a verse reserve',()=>{
 // Model one verse per active day. Budget 2 per verse, even during onboarding.
 // Daily scenario adds 15 checklist, 2 review, 3 harvest. Veterans start
 // with 100 verses, no purchases and no prior reward credits.
 for(const [initial,extra,expected] of [[0,0,[3,30]],[0,20,[1,15]],[100,0,[0,0]]]){
  let trees,press
  for(let active=0;active<=50;active++){
   const count=initial+active
   const wallet=20+masteryFruit(count)+active*(extra-2)
   if(count>=1&&wallet>=37)trees??=active
   if(count>=15&&wallet>=287)press??=active
  }
  assert.deepEqual([trees,press],expected)
 }
})

test('Pip wears only paid clothes and rewearing changes the photo without charging',async()=>{
 const {clothes}=await import('../wardrobe.js')
 const {widgetSVG}=await import('../village.js')
 const s=profile(30)
 s.scarf='red'
 assert.equal(restore(s).scarf,undefined)
 for(const {id,cost} of clothes){
  const before=balance(s)
  assert.ok(cost>0&&buyEstate(s,id,day))
  assert.equal(buyEstate(s,id,day),false)
  assert.equal(balance(s),before-cost)
  s.scarf=id
  assert.equal(restore(s).scarf,id)
 }
 const before=balance(s)
 const pictures=new Set()
 for(const {id} of clothes){
  s.scarf=id
  const flags=sceneFlags(s)
  assert.deepEqual(flags.filter(f=>f.startsWith('wear-')),['wear-'+id])
  pictures.add(widgetSVG(30,1,'square',flags))
 }
 assert.equal(pictures.size,clothes.length)
 assert.equal(balance(s),before)
})
