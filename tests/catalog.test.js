import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import cards from '../verses.js'
import counts, {omitted} from '../counts.js'

const books=new Set(), topics=new Set(), numbers=new Set()
assert.equal(cards.length,1000)
assert.equal(cards[14].ref,'Romans 8:38–39')
// Lock the original IDs to their references so existing libraries keep working.
const original=cards.slice(0,495).map(card=>card.ref)
assert.equal(createHash('sha256').update(JSON.stringify(original)).digest('hex'),
 'c99777e450b9d9b497a29ab8970e9669d6e81e31bdef5091a0a75b608a5c0e70')
for(const [index,card] of cards.entries()){
 const {id,ref,topic}=card
 assert.equal(id,index)
 assert.ok(topic.trim())
 assert.equal(card.words,undefined)
 const [,book,chapter,start,end=start]=ref.match(/^(.+) ([1-9]\d*):([1-9]\d*)(?:–([1-9]\d*))?$/) || []
 assert.ok(+start<=+end && +end<=counts[book]?.[chapter-1],ref)
 for(let verse=+start;verse<=+end;verse++){
  const key=book+' '+chapter+':'+verse
  assert.ok(!omitted.has(key) && !numbers.has(key),key)
  numbers.add(key)
 }
 books.add(book)
 topics.add(topic)
}
assert.equal(books.size,66)
assert.equal(topics.size,52)
for(const topic of ['Marriage','Family','Parenting','Relationships'])assert.ok(topics.has(topic))
assert.equal(numbers.size,1001)
console.log(cards.length,'cards,',numbers.size,'distinct verse numbers,',books.size,'books,',topics.size,'topics')
