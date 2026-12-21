import test from 'node:test'
import assert from 'node:assert/strict'
import {parseSource,hydrateCatalog} from '../niv.js'
const cards=[{ref:'John 3:16'},{ref:'Romans 8:38–39'}]
const sample={translation:'NIV',verses:{'Romans 8:38-39':'  Sample  '}}
test('only accept declared NIV with known unique references and valid wording',()=>{
 assert.deepEqual(parseSource(sample,cards),{'Romans 8:38–39':'Sample'})
 assert.throws(()=>parseSource({...sample,translation:'NIrV'},cards))
 for(const verses of [null,[],{}, {'John 3:16':1},{'John 3:16':' '},{'John 3:16':'x'.repeat(1501)},{'Nope':'x'},{'Romans 8:38–39':'y',...sample.verses}])
  assert.throws(()=>parseSource({translation:'NIV',verses},cards))
})
test('previews do not follow another account or installation',()=>{
 globalThis.location={href:'https://example.org/Abide/'}
 Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>k==='abide-niv-v1:/Abide/:a'?JSON.stringify(sample):null},configurable:true})
 hydrateCatalog(cards,'a')
 assert.equal(cards[1].words,'Sample')
 hydrateCatalog(cards,'b')
 assert.ok(cards.every(c=>!c.words))
 hydrateCatalog(cards)
 assert.ok(cards.every(c=>!c.words))
 location.href='https://example.org/other/'
 hydrateCatalog(cards,'a')
 assert.ok(cards.every(c=>!c.words))
})
