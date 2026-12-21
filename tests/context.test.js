import test from 'node:test'
import assert from 'node:assert/strict'
import {canonicalReference} from '../progress.js'
import {studyNote} from '../context.js'
import entries from '../verse-context.json' with {type:'json'}
import books from '../book-context.json' with {type:'json'}
import catalog from '../verses.js'

test('every catalog passage has distinct local context and a plain reading',()=>{
 assert.deepEqual(Object.keys(entries).sort(),catalog.map(c=>c.ref).sort())
 const scenes=new Set(),meanings=new Set(),used=new Set()
 for(const {ref} of catalog){
  const note=studyNote(ref)
  assert.equal(note.ref,ref)
  used.add(note.book)
  for(const text of [note.scene,note.meaning,note.writer,note.audience]){
   assert.ok(text?.trim().length>40 && !/TODO|placeholder|undefined/i.test(text),ref)
  }
  assert.equal(canonicalReference(note.reading),note.reading,ref+' reading '+note.reading)
  assert.equal(canonicalReference(note.background),note.background,ref+' background '+note.background)
  assert.equal(note.background.slice(0,note.background.lastIndexOf(' ')),note.book)
  const [prefix,verse]=ref.split(':')
  const [chapter,range]=note.reading.split(':')
  assert.equal(chapter,prefix)
  const [start,end=start]=range.split('–').map(Number)
  for(const n of verse.split('–').map(Number))assert.ok(n>=start&&n<=end,ref)
  scenes.add(note.scene)
  meanings.add(note.meaning)
 }
 assert.equal(scenes.size,1000)
 assert.equal(meanings.size,1000)
 assert.equal(used.size,66)
 assert.deepEqual(used,new Set(Object.keys(books)))
})
test('context uses canonical references, keeps Romans together and avoids guessing at unknown passages',()=>{
 assert.deepEqual(studyNote('romans 8:38-39'),studyNote(catalog[14].ref))
 assert.match(studyNote('Romans 8:38–39').meaning,/love/)
 assert.match(studyNote('Jeremiah 29:11').scene,/Babylon/)
 assert.match(studyNote('Philippians 4:13').scene,/hunger/)
 assert.equal(studyNote('Genesis 1:1-5').meaning,undefined)
 assert.equal(studyNote('Genesis 1:1-5').reading,'Genesis 1')
 assert.equal(studyNote('wrong'),undefined)
})
