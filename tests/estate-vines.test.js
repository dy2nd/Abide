import test from 'node:test'
import assert from 'node:assert/strict'
import {mapSVG,widgetSVG} from '../village.js'
import {buyEstate,sceneFlags,dailyYield,price,harvestAmount,balance} from '../fruit.js'
import {cleanProgress} from '../progress.js'

test('decorative vines keep the free harvest and price unchanged across screens',()=>{
 const s=cleanProgress({cards:[],days:[],reverse:false})
 s.mastered=Array.from({length:25},(_,i)=>'Psalm 119:'+(1+i))
 const day='2026-05-23',initial=dailyYield(s),start=balance(s)
 for(const [id,goal] of [['trellis',5],['arbor',12]]){
  assert.ok(buyEstate(s,id,day))
  assert.equal(initial,dailyYield(s))
  assert.equal(price(s,'John 3:16'),2)
  assert.equal(harvestAmount(s,day),initial)
  const marker='data-improvement="'+id+'"',flags=sceneFlags(s)
  assert.ok(!mapSVG(goal-1,3,flags).includes(marker))
  for(const svg of [mapSVG(goal,3,flags),widgetSVG(goal,3,'square',flags),widgetSVG(goal,3,'wide',flags)]){
   assert.ok(svg.includes(marker))
   assert.ok(svg.includes('href="#vine-bunch'))
  }
 }
 assert.equal(start-balance(s),220)
})
