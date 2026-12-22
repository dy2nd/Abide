const aliases=new Map([['jn','john'],['jhn','john'],['mt','matthew'],['mk','mark'],['lk','luke'],['ps','psalm'],['eph','ephesians'],['phlp','philippians'],['phillipians','philippians']])
// Keep punctuation and word order flexible for remembered fragments.
// Never approximate verse numbers, including when a book name has a typo.
const fold=text=>text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const index=new WeakMap()
function near(a,b){
 if(a===b)return true
 if(a.length<4||Math.abs(a.length-b.length)>1)return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||
  a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
 return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i)
}
function entry(card){
 if(!index.has(card)){
  const [prefix,verse]=card.ref.split(':')
  const name=prefix.slice(0,prefix.lastIndexOf(' '))
  const book=fold(name).replaceAll(' ','')
  const words=fold(card.words+' '+card.topic)
  index.set(card,{book,chapter:prefix.slice(name.length+1),verse:verse.replace('–','-'),words,tokens:words.split(' ')})
 }
 return index.get(card)
}
function sameBook(name,book){
 if(name.match(/^\d/)?.[0]!==book.match(/^\d/)?.[0])return false
 const key=name.replace(/^\d/,'')
 const expanded=aliases.get(key)
 if(expanded)return book.replace(/^\d/,'')===expanded
 return book.startsWith(name)||near(name,book)
}
export function searchFor(query,fuzzy=true){
 const input=query.toLowerCase().trim()
  .replace(/^(i{1,3})\s+(?=(john|peter|samuel|kings|chronicles|corinthians|thessalonians|timothy)\b)/,(_,prefix)=>String(prefix.length)+' ')
  .replace(/^psalms/,'psalm').replace(/\s*[-–—]\s*/g,'-')
 const ref=input.match(/^([1-3]?\s*[a-z][a-z .]*?)\s*(\d+)(?:[:. ]+(\d*(?:-\d*)?))?$/)
 if(ref){
  const name=fold(ref[1]).replaceAll(' ','')
  const [lo,hi=lo]=(ref[3]||'').replace(/-$/,'').split('-').map(Number)
  return card=>{
   const {book,chapter,verse}=entry(card)
   if(chapter!==ref[2]||!sameBook(name,book))return false
   const [start,end=start]=verse.split('-').map(Number)
   return !ref[3]||hi>=lo&&end>=lo&&start<=hi
  }
 }
 const text=fold(input)
 if(!text)return ()=>!input
 const terms=text.split(' ')
 const compact=text.replaceAll(' ','')
 return card=>{
  const {book,words,tokens}=entry(card)
  return sameBook(compact,book)||book.slice(1)===compact&&['1','2','3'].includes(book[0])||words.includes(text)||
   terms.every(term=>tokens.some(word=>word.startsWith(term)||fuzzy&&near(term,word)))
 }
}
