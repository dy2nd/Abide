import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cleanProgress} from '../progress.js'
import {balance,buyEstate,harvest,qualifyHarvest,dailyYield,upgrade,sceneFlags} from '../fruit.js'
import {mapSVG,widgetSVG} from '../village.js'

test('woodwork appears on map and both widgets without changing the harvest',()=>{
 const s=cleanProgress({days:[],cards:[],reverse:false})
 s.mastered=Array.from({length:40},(_,i)=>'Psalm 119:'+(i+1))
 for(const id of ['vines','well','mill']){
  const prev=dailyYield(s)
  assert.ok(upgrade(s,id))
  assert.equal(dailyYield(s),prev+1)
 }
 const start=balance(s),day='2026-09-23'
 for(const id of ['trellis','arbor']){
  const before=sceneFlags(s)
  assert.ok(buyEstate(s,id,day))
  for(const render of [flags=>mapSVG(40,5,flags), ...['wide','square'].map(shape=>flags=>widgetSVG(40,5,shape,flags))]){
   assert.ok(render(before)!==render(sceneFlags(s)),id)
  }
 }
 assert.equal(balance(s),start-220)
 assert.equal(harvest(s,day),0)
 assert.ok(qualifyHarvest(s,day))
 assert.equal(harvest(s,day),8)
 assert.equal(harvest(s,day),0)
 assert.equal(harvest(s,'2026-09-24'),0)
 assert.equal(balance(cleanProgress(s)),start-212)
})
