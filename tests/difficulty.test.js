import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanProgress} from '../progress.js'
import {noteRating,difficulty,hardest} from '../difficulty.js'

const cards=()=>Array.from({length:6},(_,id)=>({id,ref:'Psalm 119:'+(id+1),n:id===0?3:1,words:'sample'}))
const restore=items=>cleanProgress({cards:items,days:[],reverse:false}).cards

test('five ratings, ties by most recent difficulty and removal, without changing the queue',()=>{
 const list=restore(cards())
 assert.deepEqual(hardest(list),[])
 for(const card of list)noteRating(card,'almost',true,10+card.id)
 for(let i=0;i<7;i++)noteRating(list[0],'miss',true,5+i)
 noteRating(list[3],'almost',true,20)
 assert.equal(list[0].ratings,'22222')
 assert.equal(difficulty(list[0]),10)
 assert.deepEqual(hardest(restore(list)).map(c=>c.id),[0,3,5])
 assert.deepEqual(hardest(list.slice(1)).map(c=>c.id),[3,5,4])
 assert.deepEqual(list.map(c=>c.id),[0,1,2,3,4,5])
})
test('only consecutive unassisted successes retire a candidate until the next difficulty',()=>{
 const c=cards()[0]
 for(const [answer,help] of [['miss',true],['right',true],['right',false],['right',true]])noteRating(c,answer,help)
 assert.equal(difficulty(c),2)
 noteRating(c,'right',true)
 assert.equal(difficulty(restore([c])[0]),0)
 noteRating(c,'almost',true)
 assert.equal(difficulty(c),1)
 const [old]=restore([{...c,ratings:'222222'}])
 assert.equal(difficulty(old),0)
})
