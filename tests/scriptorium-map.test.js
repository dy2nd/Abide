import test from 'node:test'
import assert from 'node:assert/strict'
import {mapSVG,widgetSVG} from '../village.js'
import {balance,buyEstate,paidItems,sceneFlags} from '../fruit.js'
import {cleanProgress,mergeBackup} from '../progress.js'
const refs=n=>Array.from({length:n},(_,i)=>i<176?'Psalm 119:'+(i+1):'Psalm '+(i-175)+':1')
const day='2026-01-10'
const restore=s=>cleanProgress(JSON.parse(JSON.stringify(s)))
test('Compact reading annex becomes a permanent Scriptorium with its original shortcut',()=>{
 const s=cleanProgress({cards:[],days:[day],reverse:false})
 s.fruit.harvests[day]=3
 s.mastered=refs(11)
 assert.equal(buyEstate(s,'scriptorium',day),false)
 s.mastered=refs(12)
 const initial=balance(s)
 assert.ok(buyEstate(s,'scriptorium',day))
 assert.equal(balance(s),initial-150)
 for(const n of [12,99,100,250]){
  s.mastered=refs(n)
  const saved=mergeBackup(restore(s),s)
  assert.equal(paidItems(saved).scriptorium,150)
  const before=balance(saved)
  assert.equal(buyEstate(saved,'scriptorium',day),false)
  assert.equal(balance(saved),before)
  const flags=sceneFlags(saved)
  for(const svg of [mapSVG(n,1,flags),widgetSVG(n,1,'wide',flags)]){
   assert.match(svg,/M1498 940q-37 -17 -17 -81/)
   if(n<100){
    assert.match(svg,/Scriptorium annex/)
    assert.doesNotMatch(svg,/data-site="100"/)
   }else{
    assert.match(svg,/Scriptorium directions/)
    assert.match(svg,/translate\(-415 1305\)" data-site="100"><title>Scriptorium/)
    assert.doesNotMatch(svg,/Scriptorium annex/)
   }
  }
 }
})
test('Legacy Scriptorium still has both destinations and no bill',()=>{
 const s=cleanProgress({cards:[],days:[],mastered:refs(100),reverse:false})
 assert.equal(paidItems(s).scriptorium,0)
 assert.equal(buyEstate(s,'scriptorium',day),false)
 assert.equal(mapSVG(100,0,sceneFlags(s)).match(/data-estate="scriptorium"/g).length,2)
})
