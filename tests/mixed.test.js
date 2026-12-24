import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advanceRound,begin,practiceRound,rate,stageOf} from '../learning.js'
import {cleanProgress} from '../progress.js'

const today='2026-04-10'
function fixture(count=5){
 const cards=Array.from({length:count},(_,id)=>({id,n:0}))
 for(const d of [9,5,2,12,7])cards.push({id:100+d,n:3,level:0,due:'2026-04-'+String(d).padStart(2,'0')})
 return cleanProgress({cards:cards.map(c=>({...c,ref:'Psalm 1:'+(c.id+1),words:'test'})),last:0,days:[],reverse:false})
}

function turn(state,answer='right'){
 const round=practiceRound(state,today)
 const card=state.cards.find(c=>c.id===state.last)
 assert.ok(round.active.includes(card)||round.reviews.includes(card))
 if(!stageOf(card))begin(card)
 else rate(card,answer,today)
 state.last=advanceRound(state,round,card,answer!=='right')
 return cleanProgress(JSON.parse(JSON.stringify(state)))
}

test('five active cards get two oldest reviews interleaved per rotation across reloads',()=>{
 let s=fixture()
 for(const id of [0,1,102,2,3,105,4,0,1,107,2,3,109,4]){
  assert.equal(s.last,id)
  s=turn(s)
 }
 assert.deepEqual(practiceRound(s,today).reviews,[])
 assert.equal(s.cards.find(c=>c.id===112).due,'2026-04-12')
 assert.equal(s.cards.find(c=>c.id===102).due,'2026-04-13')
})

test('reviews never crowd out active cards and Later can defer them all',()=>{
 for(const [size,count] of [[0,0],[1,1],[2,2],[5,2],[6,1],[7,0],[12,0]]){
  const s=fixture(size)
  assert.equal(practiceRound(s,today).reviews.length,count)
  assert.equal(practiceRound(s,today,true).reviews.length,0)
  assert.equal(practiceRound(s,today).active.length,size)
 }
})

test('Almost and missed reviews leave the review slots and resume the next active card',()=>{
 for(const answer of ['almost','miss']){
  const s=turn(turn(turn(fixture())),answer)
  assert.equal(s.last,2)
  const {active,reviews}=practiceRound(s,today)
  assert.equal(active.length,6)
  assert.equal(stageOf(active.find(c=>c.id===102)),answer==='almost'?6:2)
  assert.deepEqual(reviews.map(c=>c.id),[105])
 }
})

test('invalid or outdated batches cannot pull future cards into practice',()=>{
 const s=fixture()
 s.mix={size:5,day:today,ids:[112,0],turns:1}
 assert.deepEqual(practiceRound(s,today).reviews,[])
 assert.equal(practiceRound(s,'2026-04-11').reviews.length,2)
 s.mix.turns=-2
 assert.equal(cleanProgress(s).mix,undefined)
})
