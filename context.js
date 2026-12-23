import {canonicalReference} from './progress.js'
import books from './book-context.json' with {type:'json'}
import notes from './verse-context.json' with {type:'json'}

const openingNotes={
 'John 15:4':['15:1–8','On the night before his arrest, Jesus prepares his disciples for his departure. He asks them to picture a branch cut away from the vine that gives it life.','Stay close to Jesus and keep drawing life from him. That connection is what makes lasting fruit possible.'],
 'Matthew 7:20':['7:15–20','Near the end of the Sermon on the Mount, Jesus warns his listeners about false prophets. He compares recognizing a teacher to identifying a tree by what grows on it.','Look at what a teacher’s life and teaching produce over time. That evidence helps you judge whether to trust them.']
}
export function studyNote(reference){
 const ref=canonicalReference(reference)
 if(!ref)return
 const book=ref.slice(0,ref.lastIndexOf(' '))
 const [writer,audience,background]=books[book]
 const [range,scene,meaning]=notes[ref]||openingNotes[ref]||[]
 const reading=range?book+' '+range:ref.split(':')[0]
 return {ref,book,writer,audience,background,reading,scene,meaning}
}
