import {canonicalReference} from './progress.js'
import books from './book-context.json' with {type:'json'}
import notes from './verse-context.json' with {type:'json'}

const openingNotes={
 'John 15:4':['15:1–12','On the evening before his death, Jesus prepares his disciples for life after he leaves. He asks them to picture a branch cut off from a grapevine. How could it keep growing grapes?','To “remain” in Jesus, or abide in him, means to stay close to him day by day. Jesus promises to stay with his followers and asks them to let his words guide their choices.'],
 'Matthew 7:20':['7:15–20','Near the end of the Sermon on the Mount, Jesus warns that false prophets can look harmless. He compares them to trees. You can tell what kind of tree you’re looking at by the fruit it grows.','How can you tell whether to trust a teacher? Look at how they live and what happens when people follow their teaching. That’s the “fruit” Jesus is talking about.']
}
// Headings identify contributors to individual songs and collections.
// Use the general book profile for chapters without a specific entry.
const psalmWriters=new Map()
for(const [chapters,writer] of [
 [[3,4,5,8,9,13,16,17,18,19,23,24,25,27,28,29,30,31,32,34,37,40,51,55,56,61,62,63,68,86,103,133,139,143,145],
  'The heading credits this psalm to David. He was a shepherd and musician who became king of Israel. Many of his songs are prayers to God.'],
 [[42,46,84],'The heading credits the sons of Korah, a family of musicians who helped lead Israel in worship. Several of their songs are in the book of Psalms.'],
 [[73,78],'The heading names Asaph, a musician King David appointed to lead worship. His family continued to serve as temple singers.'],
 [[90],'The heading calls this a prayer of Moses. He led Israel out of slavery in Egypt and through the wilderness.'],
 [[127],'The heading connects this psalm with Solomon, David’s son. Solomon became king of Israel and built the temple in Jerusalem.'],
 [[1,33,91,94,95,96,100,107,111,116,118,119,121,126,130,147,150],
  'This psalm doesn’t name its writer. It belongs to a collection of songs and prayers that generations of Israelites used in worship.']
]){
 for(const chapter of chapters)psalmWriters.set(chapter,writer)
}
function writerFor(book,ref){
 const [chapter,verse,end=verse]=ref.slice(book.length+1).split(/[:–]/).map(Number)
 if(book==='Psalm')return psalmWriters.get(chapter)
 if(book!=='Proverbs')return
 if(chapter===30&&end<=9)return 'These are the words of Agur son of Jakeh. We know little about his life. He begins by admitting how much he still has to learn about God.'
 if(chapter===31&&end<=9)return 'King Lemuel learned these sayings from his mother. The book doesn’t give her name, but it preserves her advice about using power wisely.'
 if(chapter===31&&verse>=10)return 'This poem doesn’t name its writer. Each verse begins with the next letter of the Hebrew alphabet as the poet describes a woman of great character.'
 if((chapter===22&&verse>=17)||chapter===23||chapter===24)return 'Proverbs calls this part of the book the sayings of the wise. We don’t know the names of the teachers who passed them on.'
 if(chapter>=25&&chapter<=29)return 'This collection credits Solomon, the king known for his wisdom. Years later, men who worked for King Hezekiah copied these sayings.'
 if(chapter>=10&&(chapter<22||chapter===22&&end<17))return 'This collection credits Solomon, son of David. As king of Israel, Solomon became famous for the wisdom he used to settle difficult disputes.'
}

export function studyNote(reference){
 const ref=canonicalReference(reference)
 if(!ref)return
 const book=ref.slice(0,ref.lastIndexOf(' '))
 const [profile,audience,background]=books[book]
 const writer=writerFor(book,ref)||profile
 const [range,scene,meaning]=notes[ref]||openingNotes[ref]||[]
 const reading=range?book+' '+range:ref.split(':')[0]
 return {ref,book,writer,audience,background,reading,scene,meaning}
}
