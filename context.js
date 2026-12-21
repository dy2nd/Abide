import {canonicalReference} from './progress.js'
import books from './book-context.json' with {type:'json'}
import notes from './verse-context.json' with {type:'json'}

export function studyNote(reference){
 const ref=canonicalReference(reference)
 if(!ref)return
 const book=ref.slice(0,ref.lastIndexOf(' '))
 const [writer,audience,background]=books[book]
 const [range,scene,meaning]=notes[ref]||[]
 const reading=range?book+' '+range:ref.split(':')[0]
 return {ref,book,writer,audience,background,reading,scene,meaning}
}
