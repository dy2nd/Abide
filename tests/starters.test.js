import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {starters,starterCount,starterLocked} from '../starters.js'
import {cleanProgress,mergeBackup} from '../progress.js'
import {balance,price,purchase,upgrade} from '../fruit.js'
import catalog from '../verses.js'

const hook=registerHooks({
 resolve(name,context,next){
  if(name==='./auth.js'&&context.parentURL?.endsWith('/account.js')){
   return {url:'data:text/javascript,export const client=null,currentUser=null',shortCircuit:true}
  }
  return next(name,context)
 }
})
const {libraryFor}=await import('../account.js')
hook.deregister()
const fresh=()=>libraryFor({})
const roundTrip=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
const refs=['John 15:4','John 15:5','Matthew 7:20']

test('fresh guest and signed-in libraries start separately with the same three free NIV cards',()=>{
 const guest=fresh(),account=libraryFor({id:'new',progress:null})
 assert.deepEqual(guest,account)
 assert.deepEqual(guest.cards.map(c=>c.ref),refs)
 assert.equal(guest.cards[1].id,catalog.find(c=>c.ref===refs[1]).id)
 assert.match(guest.cards[0].words,/^Remain in me, as I also remain in you\./)
 assert.match(guest.cards[1].words,/I am the vine/)
 assert.equal(guest.cards[2].words,'Thus, by their fruit you will recognize them.')
 assert.equal(balance(guest),20)
 assert.equal(balance(account),20)
 assert.ok(guest.cards.every(c=>c.n===0&&price(guest,c.ref)===0))
 assert.equal(starterCount(guest),0)
 assert.equal(starterLocked(guest),true)
 guest.cards[1].n=3
 assert.equal(account.cards[1].n,0)
 assert.equal(starters[1].n,0)
})

test('3.19 saves move from a ten-fruit start to twenty once across restores and merges',()=>{
 const guest=fresh(),account=libraryFor({id:'new',progress:null})
 guest.fruit.starter=10
 assert.ok(purchase(guest,'John 3:16'))
 const restored=libraryFor({id:'new',progress:guest})
 assert.equal(restored.fruit.starter,undefined)
 assert.equal(balance(roundTrip(guest)),18)
 assert.equal(balance(restored),18)
 assert.equal(balance(mergeBackup(account,restored)),18)
 restored.cards[0].n=3
 assert.equal(balance(roundTrip(restored)),28)
 restored.fruit.starter=1000
 assert.throws(()=>roundTrip(restored),/Invalid fruit history/)
})

test('legacy starter balances survive purchases, upgrades and imports in either direction',()=>{
 const old=fresh()
 assert.equal(balance(roundTrip(old)),20)
 assert.ok(upgrade(old,'vines'))
 assert.equal(balance(roundTrip(old)),8)
 for(const merged of [mergeBackup(fresh(),old),mergeBackup(old,fresh())]){
  assert.equal(balance(roundTrip(merged)),8)
  assert.equal(balance(mergeBackup(merged,old)),8)
 }
})

test('only permanent mastery of all three unlocks new additions, including after sync and missed reviews',()=>{
 let state=fresh()
 state.mastered=['Psalm 23:1','Psalm 23:2','Psalm 23:3']
 for(const [index,pos] of [2,0,1].entries()){
  state.cards[pos].n=2
  assert.equal(starterLocked(roundTrip(state)),true)
  state.cards[pos].n=3
  state=libraryFor({progress:roundTrip(state)})
  assert.equal(starterCount(state),index+1)
  assert.equal(starterLocked(state),index<2)
 }
 state.cards[0].n=0
 state.cards.pop()
 assert.equal(starterLocked(roundTrip(state)),false)
})

test('legacy players keep saved cards and settings, including deliberately empty libraries',()=>{
 for(const cards of [[],[{id:14,n:2,ref:'Romans 8:38–39',words:'Saved text'}]]){
  const progress={cards,days:['2026-01-01'],reverse:true}
  const state=libraryFor({progress})
  assert.deepEqual(state,cleanProgress(progress))
  assert.equal(starterLocked(state),false)
  assert.equal(starterLocked(mergeBackup(state,fresh())),false)
  assert.equal(starterLocked(mergeBackup(fresh(),state)),false)
 }
})

test('two unfinished starter backups combine mastery without duplicating cards or bypassing the introduction',()=>{
 const a=fresh(),b=fresh()
 a.cards[0].n=3
 b.cards[1].n=3
 const merged=mergeBackup(a,b)
 assert.equal(merged.cards.length,3)
 assert.equal(starterCount(merged),2)
 assert.ok(starterLocked(roundTrip(merged)))
 b.cards[2].n=3
 assert.equal(starterLocked(mergeBackup(merged,b)),false)
})

test('a malformed backup cannot leave a learner locked without a required card',()=>{
 const s=fresh()
 s.cards.pop()
 assert.throws(()=>roundTrip(s),/Incomplete starter library/)
})
