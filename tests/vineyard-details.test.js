import test from 'node:test'
import assert from 'node:assert/strict'
import {vineyardFlags} from '../vineyard-flags.js'
import {tiers} from '../cultivation.js'
import {mapSVG,widgetSVG} from '../village.js'
import {parseVisit,visitLink} from '../visit.js'
import {albumData} from '../album.js'
import {sceneFlags} from '../fruit.js'

const stamps=svg=>[...svg.matchAll(/data-vine-tier="([a-z0-9]+)"/g)].map(m=>m[1]).sort()
test('each vineyard purchase adds a single distinct layer in live and still scenes',()=>{
 assert.deepEqual(tiers.map(t=>t.id),vineyardFlags)
 for(const n of [5,250]){
  const flags=['estate-v1','vines','well','mill']
  for(const id of vineyardFlags){
   flags.push(id)
   const expected=flags.slice(4).sort()
   assert.deepEqual(stamps(mapSVG(n,100,flags)),expected)
   for(const shape of ['square','wide']){
    const still=widgetSVG(n,100,shape,flags)
    assert.deepEqual(stamps(still),expected)
    assert.doesNotMatch(still,/<animate/)
   }
  }
  assert.deepEqual(stamps(mapSVG(n,100,[])),[])
 }
})
test('art survives private album and public snapshot without purchase dates or secret IDs',()=>{
 const state={mastered:Array(100),days:[],fruit:{estate:{paid:{gate:125}},upgrades:['vines','well','mill']}}
 const old=new URL(visitLink(state,'Springs')).hash
 assert.ok(old.startsWith('#visit=1.'))
 state.fruit.tiers=Object.fromEntries(vineyardFlags.map(id=>[id,'2026-04-04']))
 const updated=new URL(visitLink(state,'Springs')).hash
 assert.ok(updated.startsWith('#visit=2.'))
 assert.doesNotMatch(updated,/2026|grow|word|cap/)
 assert.deepEqual(parseVisit(updated).flags,sceneFlags(state))
 assert.equal(parseVisit(updated.replace('visit=2','visit=1')),null)
 assert.ok(parseVisit(old))
 const picture={version:1,n:100,days:0,flags:sceneFlags(state),recreated:true}
 assert.deepEqual(albumData({v100:picture}).album.v100,picture)
})
test('native key distinguishes all vineyard flags and remains within 256 bits',async()=>{
 let key
 globalThis.window={AbideAndroid:{hasScene:(v,d,bits)=>{key=bits;return false}}}
 window.top=window
 globalThis.location=new URL('https://appassets.androidplatform.net/Abide/')
 const {cachedScene}=await import('../android-widget.js?vineyard-details')
 const keys=new Set()
 for(const id of vineyardFlags){
  cachedScene(250,100,[id])
  assert.match(key,/^[01]{1,256}$/)
  assert.equal(key.split('1').length,2)
  keys.add(key)
 }
 assert.equal(keys.size,vineyardFlags.length)
})
