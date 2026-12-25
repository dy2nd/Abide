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

test('the introduction and catalog cover 1,002 passages with clear, distinct notes',async()=>{
 const {starters}=await import('../starters.js')
 const refs=new Set([...starters,...catalog].map(c=>c.ref))
 assert.equal(refs.size,1002)
 const all=Array.from(refs,studyNote)
 for(const field of ['scene','meaning']){
  assert.equal(new Set(all.map(n=>n[field])).size,refs.size)
 }
 for(const n of all){
  for(const field of ['scene','meaning','writer','audience'])assert.ok(n[field]?.length>40,n.ref)
  assert.equal(canonicalReference(n.reading),n.reading)
  assert.doesNotMatch(n.audience,/no single original congregation/i)
 }
 for(const ref of ['John 15:4','John 15:5']){
  const n=studyNote(ref)
  assert.match(n.writer,/John, son of Zebedee/)
  assert.match(n.writer,/tradition/i)
  assert.match(n.writer,/Baptist was a different person/)
  assert.match(n.scene,/vine/)
  assert.match(n.audience,/Messiah/)
 }
 assert.match(studyNote('John 15:4').meaning,/abide/)
 assert.match(studyNote('John 15:5').meaning,/love/)
 const matthew=studyNote('Matthew 7:20')
 assert.match(matthew.scene,/false prophets/)
 assert.match(matthew.writer,/tax collector/)
 assert.match(studyNote('John 1:29').scene,/John the Baptist/)
})

test('authorship follows a song or collection when a heading identifies it',()=>{
 for(const [ref,name] of Object.entries({
  'Psalm 23:4':'David','Psalm 42:1':'Korah','Psalm 73:26':'Asaph','Psalm 90:12':'Moses',
  'Psalm 119:11':'doesn’t name','Psalm 127:1':'Solomon','Proverbs 30:5':'Agur',
  'Proverbs 31:8–9':'mother','Proverbs 31:10–12':'poem','Proverbs 24:16':'wise',
  'Hebrews 11:1':'don’t know','Romans 8:38–39':'Paul wrote'
 }))assert.ok(studyNote(ref).writer.includes(name),ref)
})

test('the five books associated with John explain what each writer says about himself',()=>{
 const refs=[...catalog.map(c=>c.ref),'John 15:4','Matthew 7:20']
 const notes=refs.map(studyNote)
 assert.equal(notes.filter(n=>n.book==='Revelation').length,13)
 for(const {book,writer} of notes){
  if(book==='Revelation'){
   assert.match(writer,/John of Patmos/)
   assert.match(writer,/John the apostle/)
   assert.match(writer,/book doesn’t say|know for sure/)
  }
  if(book==='John'){
   assert.match(writer,/brother of James/)
   assert.match(writer,/disciple Jesus loved/)
   assert.match(writer,/baptized Jesus/)
  }
  if(book==='1 John')assert.match(writer,/no name/)
  if(['2 John','3 John'].includes(book))assert.match(writer,/the elder/)
 }
})

test('names and recipients are explained where readers might confuse them',()=>{
 for(const [book,clues] of Object.entries({
  James:['brother of Jesus','son of Zebedee'],Jude:['Judas Iscariot','brother of James'],
  Mark:['John Mark','John the apostle'],Romans:['Saul of Tarsus','Tertius'],
  '1 Peter':['Simon','Cephas'],'2 Peter':['Simon','Cephas'],
  '1 Timothy':['Paul','received'],'2 Timothy':['Paul','Timothy'],
  Zechariah:['Berekiah','father of John the Baptist'],'2 Kings':['Elijah','Elisha']
 })){
  for(const clue of clues)assert.ok(books[book][0].includes(clue),book+' '+clue)
 }
 assert.match(studyNote('John 11:35').scene,/Mary of Bethany/)
 assert.match(studyNote('Mark 10:45').scene,/sons of Zebedee/)
})

test('Luke distinguishes who told the story, who wrote the Gospel and who received it',()=>{
 const passages=catalog.filter(c=>c.ref.startsWith('Luke '))
 assert.ok(passages.length>0)
 for(const {ref} of passages){
  const {writer,audience,background}=studyNote(ref)
  assert.match(writer,/^Early Christians said Luke wrote this Gospel\./)
  assert.match(writer,/doctor who traveled with the apostle Paul/)
  assert.match(writer,/doesn’t name its author/)
  assert.doesNotMatch(writer,/the writer|tradition credits/i)
  assert.match(audience,/Theophilus/)
  assert.equal(background,'Luke 1:1–4')
 }
 assert.match(studyNote('Luke 15:10').scene,/Jesus answered with a story/)
 assert.match(studyNote('Acts 1:8').writer,/Luke wrote both/)
})
