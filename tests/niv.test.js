import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../verses.js'
import source from '../niv-catalog.json' with {type:'json'}

test('built-in NIV text covers every recommendation with no unrelated data',()=>{
 assert.deepEqual(Object.keys(source).sort(),['copyright','translation','verses'])
 assert.equal(source.translation,'NIV')
 assert.match(source.copyright,/Biblica/)
 assert.deepEqual(Object.keys(source.verses).sort(),catalog.map(c=>c.ref).sort())
 for(const {ref} of catalog){
  const text=source.verses[ref]
  assert.equal(typeof text,'string',ref)
  assert.ok(text.trim() && text.length<=1500,ref)
 }
})
