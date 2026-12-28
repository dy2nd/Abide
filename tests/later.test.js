import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanProgress,mergeBackup} from '../progress.js'
import {buyEstate} from '../fruit.js'
import {pruneLater} from '../profile.js'
import {starters} from '../starters.js'
const fresh=()=>cleanProgress({cards:[],days:[],reverse:false,mastered:['Psalm 119:1','Psalm 119:2','Psalm 119:3']})
function garden(later){
 const s=fresh()
 buyEstate(s,'nursery','2026-01-01')
 s.later=later
 return s
}
test('Nursery persists unique catalog and starter references offline without changing progress',()=>{
 const state=garden(['John 3:16',' john 003:16 ','unknown',null,{},77,...starters.map(c=>c.ref)])
 const before=structuredClone(state)
 pruneLater(state)
 assert.deepEqual(state,{...before,later:['John 3:16','John 15:4','John 15:5','Matthew 7:20']})
 assert.deepEqual(cleanProgress(JSON.parse(JSON.stringify(state))).later,state.later)
 assert.equal(cleanProgress({...fresh(),later:state.later}).later,undefined)
})
test('Import unions Nursery lists and prunes owned passages from either library',()=>{
 const a=garden(['John 15:4','Matthew 7:20'])
 const b=garden(['John 15:5','Matthew 7:20','John 3:16'])
 a.cards.push({...starters[1],ref:'john 15:05'})
 b.cards.push(starters[0])
 const s=mergeBackup(a,b)
 assert.deepEqual(s.later,['Matthew 7:20','John 3:16'])
 assert.equal(s.cards.length,2)
 assert.deepEqual(mergeBackup(fresh(),b).later,b.later)
 s.cards.push(starters[2])
 pruneLater(s)
 assert.deepEqual(s.later,['John 3:16'])
})
