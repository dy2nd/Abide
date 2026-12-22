import {searchFor} from '../search.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../verses.js'
import niv from '../niv-catalog.json' with {type:'json'}
const cards=catalog.map(c=>({...c,words:niv.verses[c.ref]}))
test('partial references, swapped letters, chapter boundaries, fragments and ranges',()=>{
 const find=q=>cards.filter(searchFor(q)).map(c=>c.ref)
 for(const c of cards)assert.ok(searchFor(c.ref)(c),c.ref)
 for(const q of ['joh3:16','Jhon 3:16','John 3 16','world loved','lvoed world'])assert.ok(find(q).includes('John 3:16'),q)
 assert.ok(find('Rom 8:39').includes('Romans 8:38–39'))
 assert.ok(find('Psalms 23').includes('Psalm 23:1'))
 assert.ok(find('Psalm 2').every(r=>r.startsWith('Psalm 2:')))
 assert.deepEqual(find('John 3:99'),[])
 assert.equal(find('').length,1000)
})
test('never infer chapter, verse or numbered book prefixes from a typo',()=>{
 for(const [query,refs] of [['Jn 3:16',['John 3:16']],['1 John 1:1',[]],['Romans 8:38 - 39',['Romans 8:38–39']],['John 1:1',['John 1:1']]]){
  assert.deepEqual(cards.filter(searchFor(query)).map(c=>c.ref),refs)
 }
})
test('exact catalog searches select the intended card, even with numbered books',()=>{
 for(const c of cards)assert.deepEqual(cards.filter(searchFor(c.ref)),[c],c.ref)
 assert.deepEqual(cards.filter(searchFor('I John 1:5')).map(c=>c.ref),['1 John 1:5'])
})
