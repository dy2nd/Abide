import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plots} from '../paid-trees.js'
import {widgetSVG,landmarks} from '../village.js'
test('all paid planting centers stay inside both widget shapes across every unlock',()=>{
 for(const {goal} of landmarks)for(const shape of ['square','wide']){
  const sites=plots.slice(0,goal>=25?12:6)
  const flags=sites.map((_,i)=>'tree'+i+'fig')
  const svg=widgetSVG(goal,100,shape,flags)
  const [x,y,w,h]=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  assert.equal(svg.match(/data-planted=/g).length,sites.length)
  for(const [a,b] of sites)assert.ok(a>x&&a<x+w&&b-20>y&&b-20<y+h)
 }
})
