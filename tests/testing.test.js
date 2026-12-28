import test from 'node:test'
import assert from 'node:assert/strict'
import {ownerSample,sampleProgress} from '../testing.js'

test('testing access fails closed and the settings probe does not request sample data',async()=>{
 let columns,reply
 const client={from(name){
  assert.equal(name,'abide_testing')
  return {select(value){columns=value;return {eq:(col,id)=>reply}}}
 }}
 assert.equal(await ownerSample(client,null),null)
 assert.equal(columns,undefined)
 const row={owner_id:'a'}
 reply={data:[row]}
 assert.equal(await ownerSample(client,'a'),row)
 assert.equal(columns,'owner_id')
 assert.equal(await ownerSample(client,'b',true),null)
 assert.equal(columns,'owner_id,sample')
 for(reply of [{data:[]},{data:[row,row]},{data:[row],error:true},null]){
  assert.equal(await ownerSample(client,'a',true),null)
 }
})

test('sample dates follow the local day and edits cannot change the original sample',()=>{
 const fixture={days:['2026-09-01'],cards:[{id:1001,n:3,level:0,due:'2026-09-02',ref:'John 15:4'}],reverse:false}
 const fresh=()=>sampleProgress(fixture,'2028-03-01')
 const first=fresh()
 assert.equal(first.cards[0].due,'2028-03-01')
 assert.equal(first.days[0],'2028-02-29')
 first.cards.pop()
 assert.equal(fresh().cards.length,1)
 assert.equal(fixture.days[0],'2026-09-01')
})
