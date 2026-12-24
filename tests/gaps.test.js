import test from 'node:test'
import assert from 'node:assert/strict'
import {exercise} from '../gaps.js'
import niv from '../niv-catalog.json' with {type:'json'}
import {starters} from '../starters.js'

const blank=/<span class="word-gap" role="img" aria-label="blank">___<\/span>/g
const count=html=>html.match(blank)?.length||0
const plain=html=>html.replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')

test('all 1,000 passages and starter exercises are stable, progressive, and exactly restorable',()=>{
 const passages=Object.values(niv.verses)
 assert.equal(passages.length,1000)
 for(const text of [...passages,...starters.map(s=>s.words)]){
  const size=text.split(/\s+/).length
  for(const stage of [1,2]){
   let item=exercise(text,stage,17),step=0
   assert.deepEqual(item,exercise(text,stage,17))
   assert.ok(count(item.html)>0)
   assert.ok(Math.abs(count(item.html)-size*(stage===1 ? .25 : 2/3))<2)
   if(size>2||stage===1)assert.ok(plain(item.html).startsWith(text.match(/^[^\p{L}\p{N}]*[\p{L}\p{N}]+/u)[0]))
   while(item.canHint){
    const previous=count(item.html)
    item=exercise(text,stage,17,++step)
    assert.ok(count(item.html)<previous)
   }
   assert.equal(plain(item.html),text)
  }
 }
})

test('sparse cues anchor the example and the starter verses in meaningful words',()=>{
 const show=(text,seed)=>plain(exercise(text,2,seed).html.replace(blank,'___'))
 const genesis=niv.verses['Genesis 1:1']
 for(let seed=0;seed<32;seed++){
  const cue=show(genesis,seed)
  assert.ok(cue.startsWith('In ___ ___ God '))
  assert.match(cue,/heavens|earth/)
  assert.doesNotMatch(cue,/\bthe\b/)
  const vine=show(starters.find(c=>c.ref==='John 15:5').words,seed)
  assert.match(vine,/^“I ___ ___ vine; .* branches\./)
  const fruit=show(starters.find(c=>c.ref==='Matthew 7:20').words,seed)
  assert.equal(fruit,'Thus, ___ ___ fruit ___ ___ recognize ___.')
 }
})

test('stronger support reveals more words and sparse clues stay distributed across the catalog',()=>{
 for(const text of [...Object.values(niv.verses),...starters.map(s=>s.words)]){
  for(const seed of [0,1,4289]){
   const sparse=exercise(text,2,seed).html
   const easy=exercise(text,1,seed).html
   // Two-word passages have only one cue in either direction.
   if(text.split(/\s+/).length>2)assert.ok(count(sparse)>count(easy),text)
   assert.doesNotMatch(sparse.replace(blank,'___'),/___(?:[^\p{L}\p{N}_]+___){6}/u)
   assert.equal(count(exercise(text,2,seed,1).html),count(sparse)-1)
  }
 }
})

test('gaps protect meaning, vary with attempts and never include the hidden answer',()=>{
 const text='The meadow by the way of the hill.'
 assert.equal(exercise(text,1,2).html.replace(blank,'___'),'The ___ by the ___ of the hill.')
 for(const stage of [1,2]){
  const masks=new Set(Array.from({length:10},(_,i)=>exercise(niv.verses['John 3:16'],stage,i).html))
  assert.ok(masks.size>1)
 }
 assert.equal(exercise('Jesus wept.',2).html.replace(blank,'___'),'___ wept.')
 const short=exercise('Jesus wept.',1)
 assert.equal(short.html.replace(blank,'___'),'Jesus ___.')
 assert.ok(!short.html.includes('wept'))
})

test('recitation and reviews show only the requested prefix, in phrase order',()=>{
 const text='Keep the lamp burning, and wait until morning.'
 for(const stage of [3,5,6]){
  assert.deepEqual(exercise(text,stage),{html:'',canHint:true})
  assert.equal(exercise(text,stage,2,1).html,'Keep…')
  assert.equal(exercise(text,stage,2,2).html,'Keep the lamp burning…')
  assert.equal(exercise(text,stage,2,3).html,'Keep the lamp burning, and wait…')
  assert.deepEqual(exercise(text,stage,2,4),{html:text,canHint:false})
 }
})

test('punctuation, compounds, Unicode, line breaks and personal text stay intact and safe',()=>{
 const text='“Écoute! Don’t lose well-being.”\nשָׁלוֹם <img src=x onerror="bad()"> & 123.'
 for(const stage of [1,2,3,5,6]){
  for(const hints of [0,1,2,3,99]){
   const {html}=exercise(text,stage,71,hints)
   assert.doesNotMatch(html.replace(blank,''),/[<>]/)
   if(hints===99)assert.equal(plain(html),text)
  }
  assert.equal(exercise('word '.repeat(300),stage,10,300).canHint,false)
  assert.equal(exercise('?!',stage).canHint,false)
 }
})

test('reveal marks only the missing words and restores the original verse verbatim',()=>{
 for(const text of [...Object.values(niv.verses),...starters.map(s=>s.words),'Été & <b>new</b> “well-being”\nagain!']){
  for(const stage of [1,2])for(const hints of [0,1,3]){
   const front=exercise(text,stage,7,hints)
   const answer=exercise(text,stage,7,hints,true)
   assert.equal(answer.canHint,false)
   assert.ok(!front.html.includes('<mark>'))
   assert.equal(answer.html.replace(/<mark>[^<]*<\/mark>/g,'___'),front.html.replace(blank,'___'))
   assert.equal(plain(answer.html.replaceAll(/<\/?mark>/g,'')),text)
  }
 }
})
