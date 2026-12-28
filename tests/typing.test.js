import test from 'node:test'
import assert from 'node:assert/strict'
import {matchesAnswer as matches,compareWords} from '../typing.js'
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

const compare=(expected,typed)=>compareWords(expected,typed,s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'))
const mark=s=>'<mark class="typed-error">'+s+'</mark>'
test('correct and typed wording highlight only changed words, preserving original punctuation',()=>{
 assert.deepEqual(compare('“Don’t fear, my friend!”',"dont worry my friend"),{
  correct:'“Don’t '+mark('fear')+', my friend!”',answer:'dont '+mark('worry')+' my friend',match:false
 })
 assert.deepEqual(compare('John 15:4','john 15 5'),{correct:'John 15:'+mark('4'),answer:'john 15 '+mark('5'),match:false})
 assert.deepEqual(compare('Well-known','wellknown'),{correct:'Well-known',answer:'wellknown',match:true})
 assert.deepEqual(compare('John','Jhon'),{correct:mark('John'),answer:mark('Jhon'),match:true})
})
test('omissions and additions leave a marker and keep later words aligned',()=>{
 const full='One '+mark('two')+' three four.'
 const short='One '+mark('___')+' three four.'
 assert.deepEqual(compare('One two three four.','One three four.'),{correct:full,answer:short,match:false})
 assert.deepEqual(compare('One three four.','One two three four.'),{correct:short,answer:full,match:false})
 assert.equal(compare('One two','').answer,mark('___'))
 assert.equal(compare('One two','two').answer,mark('___')+' two')
 assert.equal(compare('One two','One.').answer,'One '+mark('___')+'.')
})
test('typed and personal content stays escaped, including long unrelated answers',()=>{
 const result=compare('<one> & two','<script> & two')
 assert.equal(result.correct,'&lt;'+mark('one')+'&gt; &amp; two')
 assert.equal(result.answer,'&lt;'+mark('script')+'&gt; &amp; two')
 const long=compare('one '.repeat(5000)+'end','two '.repeat(5000)+'end')
 assert.equal(long.answer,(mark('two')+' ').repeat(5000)+'end')
})
