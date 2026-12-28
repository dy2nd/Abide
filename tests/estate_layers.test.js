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

test('interactive scenery shares self-contained vector images with no missing artwork',()=>{
 const svg=mapSVG(250,100,[],true)
 const images=[...svg.matchAll(/<image id="([^"]+)"[^>]*href="data:image\/svg\+xml,([^"]+)"/g)]
 assert.equal(images.length,12)
 assert.equal(new Set(images.map(([,id])=>id)).size,images.length)
 for(const [,id,encoded] of images){
  const source=decodeURIComponent(encoded)
  const ids=new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))
  assert.ok(ids.has(id),id)
  assert.doesNotMatch(source,/<(?:image|script|foreignObject)|href="(?!#)|url\((?!#)/i)
  for(const [,ref] of source.matchAll(/(?:href="#|url\(#)([\w-]+)/g)){
   assert.ok(ids.has(ref),id+' is missing '+ref)
  }
 }
 assert.doesNotMatch(mapSVG(250,100),/<image/)
})
