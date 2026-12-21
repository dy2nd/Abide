import assert from 'node:assert/strict'
import {test} from 'node:test'
import {village} from '../village.js'

test('village reflects cumulative verses, not catalog IDs or a completed book',()=>{
 const first=village(0,0)
 assert.match(first,/Memorize your first verse/)
 assert.doesNotMatch(first,/<title>Hillside cottage/)
 const early=village(1,1)
 assert.match(early,/<title>Hillside cottage/)
 assert.match(early,/<h2>Stone well/)
 assert.equal(early.match(/href="#v-tree"/g).length,1)
 const full=village(100,365)
 assert.equal(full.match(/<title>/g).length,13)
 assert.match(full,/365 daily trees/)
 assert.match(full,/All landmarks built/)
})
