import test from 'node:test'
import assert from 'node:assert/strict'
import {matchesAnswer as matches} from '../typing.js'
import niv from '../niv-catalog.json' with {type:'json'}
import {starters} from '../starters.js'

test('all catalog verses, references and starters tolerate case and omitted punctuation',()=>{
 for(const [ref,words] of [...Object.entries(niv.verses),...starters.map(c=>[c.ref,c.words])]){
  assert.ok(matches(ref.toUpperCase().replace(/\p{P}/gu,' '),ref),ref)
  assert.ok(matches(words.toUpperCase().replace(/\p{P}/gu,''),words),ref)
 }
})

test('phone punctuation, line breaks, apostrophes and hyphens',()=>{
 assert.ok(matches('  dont\n  STOP...  ','“Don’t stop!”'))
 assert.ok(matches("man's HEART","man’s heart"))
 assert.ok(matches('well known','well-known'))
 assert.ok(matches('wellknown','well‑known'))
 assert.ok(matches('well—known','wellknown'))
})

test('allow a small spelling slip without excusing missing words or unrelated answers',()=>{
 for(const word of ['biginning','begining','beginnning','beginnig','begininng']){
  assert.ok(matches(word,'beginning'),word)
 }
 assert.ok(matches('jhon 15 4','John 15:4'))
 assert.ok(!matches('live','love'))
 assert.ok(!matches('son','sun'))
 assert.ok(!matches('begin','beginning'))
 assert.ok(!matches('in beginning','in the beginning'))
 assert.ok(!matches('the in beginning','in the beginning'))
 for(const empty of ['',null,undefined,' – ...'])assert.ok(!matches(empty,'beginning'))
 assert.ok(!matches('',''))
})

test('book, chapter, verse and range numbers must be exact and in order',()=>{
 assert.ok(matches('1john 4.7-8','1 John 4:7–8'))
 assert.ok(matches('romans 8 38 39','Romans 8:38–39'))
 for(const ref of ['John 4:7–8','2 John 4:7–8','1 John 4:78','1 John 4:8-7','1 John 7:4-8','1 John 4:7']){
  assert.ok(!matches(ref,'1 John 4:7–8'),ref)
 }
 assert.ok(!matches('John 12:3','John 1:23'))
 assert.ok(!matches('123456','123457'))
 assert.ok(!matches('1 John 12:3','John 1:12-3'))
})

test('large personal passages remain comparable without edit-distance tables',()=>{
 const prefix='testing '.repeat(5000)
 assert.ok(matches(prefix+'testng',prefix+'testing'))
 assert.ok(!matches(prefix+'other',prefix+'testing'))
})
