import {test} from 'node:test'
import assert from 'node:assert/strict'
import {property} from '../village-properties.js'
import {widgetSVG,mapSVG} from '../village.js'

test('static buildings cannot carry ownership across profiles',()=>{
 for(const [id,flag] of [[1,'growerHome'],[3,'well'],[5,'mill'],[21,'bakerHome'],[100,'walls']]){
  const initial=property(id)
  const owned=property(id,new Set([flag]))
  assert.notEqual(initial,owned)
  assert.equal(initial,property(id))
  assert.equal(owned,property(id,new Set(['daily',flag])))
 }
})
test('motion regions are absent in widget snapshots',()=>{
 const flags=['sheep','coop','fishing','dock','lambs','chicks']
 assert.match(mapSVG(250,100,flags),/data-motion-box/)
 for(const shape of ['square','wide'])assert.doesNotMatch(widgetSVG(250,100,shape,flags),/data-motion-box|<animate/)
})
