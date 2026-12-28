import {test} from 'node:test'
import assert from 'node:assert/strict'
import {estates,landmarks,growth,mapSVG,widgetSVG} from '../village.js'
test('all 22 destinations have reachable ground at opening, independently of camera stage',()=>{
 assert.equal(new Set(estates.map(s=>s.id)).size,22)
 for(const {goal,x,y,name} of estates){
  const b=growth(goal)
  assert.ok(x>=b.x&&y>=b.y&&x<b.x+b.width&&y<b.y+b.height,name)
 }
})
test('all expansion stages remain stable with full and empty towns',()=>{
 const owned=['estate-v1',...estates.filter(e=>e.cost).map(e=>e.id)]
 for(const n of [0,...landmarks.map(s=>s.goal)]){
  const empty=mapSVG(n,0,['estate-v1']),full=mapSVG(n,100,owned)
  assert.equal(empty.match(/viewBox="[^"]+"/)[0],full.match(/viewBox="[^"]+"/)[0])
  for(const scene of [empty,full,widgetSVG(n,100,'wide',owned),widgetSVG(n,100,'square',owned)]){
   assert.doesNotMatch(scene,/NaN|undefined|Infinity/)
   if(n>=3)assert.ok(scene.includes('data-estate="scholar"'))
  }
 }
})
