import assert from 'node:assert/strict'
import test from 'node:test'
import {recommend,recommendationKey} from '../recommendations.js'
import catalog from '../verses.js'

const date=i=>new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10)
const book=c=>c.ref.split(' ').slice(0,-1).join(' ')
const sample=[
 ['John 3:16','Love'],['Psalm 23:1','Peace'],
 ['Mark 1:1','Love'],['Matthew 1:1','Love'],
 ['Isaiah 1:1','Peace'],['Luke 1:1','Peace'],
 ['Genesis 1:1','Creation'],['Exodus 1:1','Hope']
].map(([ref,topic],id)=>({id,ref,topic}))
const saved=star=>sample.slice(0,2).map(({id,ref})=>({id,ref,star:id===star}))
test('bookmark emphasis, topic affinity and an unfamiliar topic',()=>{
 for(const i of [0,1]){
  const {picks}=recommend(sample,saved(i),date(0))
  assert.equal(picks[0].topic,sample[i].topic)
  assert.ok(picks.slice(0,2).every(c=>['Love','Peace'].includes(c.topic)))
  assert.ok(['Creation','Hope'].includes(picks[2].topic))
  assert.ok(picks.every(c=>c.id>1))
 }
})
test('custom cards contribute by book, unrelated IDs do not exclude recommendations',()=>{
 const {picks}=recommend(sample,[{id:0,ref:'John 4:9',star:true}],date(0))
 assert.equal(picks[0].ref,'John 3:16')
})
test('diverse cold start, same-day reload, adding one leaves other picks',()=>{
 const {picks,history}=recommend(catalog,[],date(0))
 assert.equal(new Set(picks.map(book)).size,3)
 assert.equal(new Set(picks.map(c=>c.topic)).size,3)
 assert.deepEqual(recommend(catalog,[],date(0),JSON.parse(JSON.stringify(history))).picks,picks)
 const next=recommend(catalog,[picks[0]],date(0),history).picks
 assert.ok(next.every(c=>c.ref!==picks[0].ref))
 assert.ok(picks.slice(1).every(p=>next.some(c=>c.ref===p.ref)))
})
test('30 days without repeats across months and years, even with strong preferences',()=>{
 const cards=catalog.filter(c=>c.topic==='Faith').slice(0,6).map(c=>({...c,star:true}))
 const last=new Map()
 let history
 for(let day=0;day<95;day++){
  const result=recommend(catalog,cards,date(day),history)
  history=result.history
  assert.equal(result.picks.length,3)
  for(const c of result.picks){
   assert.ok(!cards.some(v=>v.ref===c.ref))
   assert.ok(day-(last.get(c.id)??-30)>=30,c.ref)
   last.set(c.id,day)
  }
 }
})
test('small pools use remaining fresh entries first, never duplicate or recommend saved cards',()=>{
 const {picks,history}=recommend(sample.slice(0,4),[],date(0))
 const next=recommend(sample.slice(0,4),[],date(1),history).picks
 assert.equal(new Set(next.map(c=>c.ref)).size,3)
 assert.ok(next.some(c=>!picks.some(p=>p.ref===c.ref)))
 for(const n of [0,1,2])assert.equal(recommend(sample,sample.slice(n),date(0)).picks.length,n)
})
test('recommendation history is separate by profile and app path',()=>{
 const keys=[recommendationKey('/Abide/'),recommendationKey('/Abide/','a'),recommendationKey('/Abide/','b'),recommendationKey('/test/','a')]
 assert.equal(new Set(keys).size,4)
})
test('a favored passage becomes eligible again exactly 30 calendar days later',()=>{
 const history={seen:{2:date(0)}}
 const before=recommend(sample,saved(0),date(29),history)
 assert.ok(!before.picks.some(c=>c.id===2))
 const after=recommend(sample,saved(0),date(30),history)
 assert.ok(after.picks.some(c=>c.id===2))
})
test('invalid dates and duplicate or unknown suggestions cannot break the feed',()=>{
 const history={date:date(0),ids:[0,0,9999],seen:{0:'junk',1:'2026-11-31',2:'2099-01-01'}}
 const result=recommend(sample,[],date(0),history)
 assert.equal(new Set(result.picks.map(c=>c.id)).size,3)
 assert.deepEqual(Object.values(result.history.seen),Array(3).fill(date(0)))
})
test('a second favorite-topic pick can explore a different book',()=>{
 const pool=['Mark 1:1','Mark 1:2','Mark 1:3','Matthew 1:1','Luke 1:1'].map((ref,id)=>({id,ref,topic:'Hope'}))
 const {picks}=recommend(pool,[pool[0]],date(0))
 assert.equal(book(picks[0]),'Mark')
 assert.notEqual(book(picks[1]),'Mark')
})
test('ranking respects theme controls and invalidates a pinned slot on change',()=>{
 const first=recommend(sample,[],date(0),{},{Hope:'more',Peace:'less',Love:'hidden'})
 assert.equal(first.picks[0].topic,'Hope')
 assert.equal(first.picks[1].topic,'Creation')
 assert.equal(first.picks[2].topic,'Peace')
 assert.deepEqual(recommend(sample,[],date(0),first.history,{Love:'hidden',Peace:'less',Hope:'more'}).picks,first.picks)
 const next=recommend(sample,[],date(0),first.history,{Peace:'hidden',Love:'hidden',Hope:'hidden'})
 assert.deepEqual(next.picks,[sample[6]])
 const reset=recommend(sample,[],date(0),next.history)
 assert.ok(reset.picks.some(c=>c.topic==='Love'))
})
test('hiding all catalog themes permits no automatic recommendations and preserves saved cards',()=>{
 const themes=Object.fromEntries(catalog.map(c=>[c.topic,'hidden']))
 const cards=[catalog[0]],before=JSON.stringify(cards)
 assert.deepEqual(recommend(catalog,cards,date(0),{},themes).picks,[])
 assert.equal(JSON.stringify(cards),before)
})
test('theme preferences survive backups for a library owner only',async()=>{
 const {cleanProgress}=await import('../progress.js')
 const {buyEstate}=await import('../fruit.js')
 const state=cleanProgress({cards:[],days:[],reverse:false})
 const second=structuredClone(state)
 state.mastered=Array.from({length:6},(_,i)=>'John 1:'+(i+1))
 assert.ok(buyEstate(state,'library',date(0)))
 state.themes={Love:'hidden',Faith:'more',Trust:'less',Foo:'more',Hope:'invalid'}
 assert.deepEqual(cleanProgress(state).themes,{Love:'hidden',Faith:'more',Trust:'less'})
 assert.equal(cleanProgress({...second,themes:state.themes}).themes,undefined)
})
test('duplicates in an eligible topic cannot fill two positions',()=>{
 const only=[sample[0],{...sample[0],id:97},sample[1]]
 assert.deepEqual(recommend(only,[],date(0),{},{Peace:'hidden'}).picks,[sample[0]])
})
