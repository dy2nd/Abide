import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,adjacent} from '../passages.js'
const card=(ref,words,topic='Love')=>({ref,words,n:3,due:'2026-12-01',topic})
const a=card('Romans 8:38','a'),b=card('Romans 8:39','b'),pair=card('Romans 8:38–39','a b')
test('One Roman passage from a pair, singles or overlapping cards. Leaves sources intact.',()=>{
 for(const cards of [[a,b],[pair],[b,pair,a,pair]]){
  const state={cards},before=structuredClone(state)
  assert.deepEqual(combine(state,[]),[{ref:pair.ref,words:pair.words}])
  assert.deepEqual(combine(state,[pair]),[{ref:pair.ref,words:pair.words}])
  assert.deepEqual(state,before)
 }
 assert.deepEqual(combine({cards:[a]},[pair]),[])
 assert.deepEqual(combine({cards:[card('Romans 8:37-38','x a'),pair]},[]).map(x=>x.words),['x a','a b'])
})
test('No inference at gaps or chapter boundaries. Limit selections to two through five.',()=>{
 assert.deepEqual(combine({cards:[b,card('Romans 9:1','c'),card(a.ref,' ')]},[]),[])
 const cards=Array.from({length:6},(_,i)=>card('John 1:'+(i+1),String(i+1))).reverse()
 const passages=combine({cards},[])
 assert.equal(passages.length,14)
 assert.ok(passages.some(p=>p.words==='2 3 4 5 6'))
 assert.ok(passages.every(p=>p.words.split(' ').length<=5))
})
test('Neighbor comes from same chapter, with text, unowned, fully new and visible',()=>{
 const state={cards:[a,{...b,n:0}],themes:{Fear:'hidden'}}
 const neighbor=card('Romans 8:37','prev')
 const rejected=[b,pair,a,card('Romans 8:36','far'),card('Romans 9:37','other'),card(neighbor.ref,''),card(neighbor.ref,'prev','Fear')]
 assert.equal(adjacent(state,rejected),undefined)
 assert.equal(adjacent(state,[...rejected,neighbor]),neighbor)
 assert.equal(adjacent({cards:[]},[neighbor]),undefined)
 assert.equal(adjacent({cards:[],mastered:[a.ref]},[a,b]),b)
})
