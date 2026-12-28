import {canonicalReference,normalize} from './progress.js'

export const recommendationKey=(path,userId)=>'abide-recommendations-v1:'+path+':'+(userId||'guest')
const bookOf=ref=>ref.slice(0,ref.lastIndexOf(' '))

// The local history holds only dates, catalog IDs and a filter signature.
// Saved card IDs can come from older catalogs, so match by reference instead.
export function recommend(catalog,savedCards,today,history={},themes={}){
 // Changing a filter reranks the three suggestions without resetting history.
 const signature=Object.keys(themes).sort().map(key=>key+'='+themes[key]).join('|')
 const byRef=new Map(catalog.map(card=>[normalize(card.ref),card]))
 const topics=new Map(),books=new Map(),saved=new Set()
 for(const card of savedCards){
  const ref=canonicalReference(card.ref)||card.ref
  const key=normalize(ref)
  if(saved.has(key))continue
  saved.add(key)
  const weight=card.star?3:1
  const topic=byRef.get(key)?.topic
  const book=bookOf(ref)
  if(topic)topics.set(topic,(topics.get(topic)||0)+weight)
  books.set(book,(books.get(book)||0)+weight)
 }

 // Compare local calendar labels as whole dates, independent of DST.
 const day=Date.parse(today)/86400000
 const cutoff=new Date((day-30)*86400000).toISOString().slice(0,10)
 const seen={}
 const pool=[],eligible=new Set()
 for(const card of catalog){
  const last=history?.seen?.[card.id]
  if(typeof last==='string'&&/^\d{4}-\d\d-\d\d$/.test(last)&&last>cutoff&&last<=today&&
     Number.isFinite(Date.parse(last))&&new Date(last).toISOString().slice(0,10)===last)seen[card.id]=last
  const key=normalize(card.ref)
  if(themes[card.topic]==='hidden'||saved.has(key)||eligible.has(key))continue
  eligible.add(key)
  pool.push(card)
 }

 // Keep today's other slots in place when one of the three is added.
 const slots=[null,null,null]
 if(history?.date===today&&(history.signature||'')===signature&&Array.isArray(history.ids)){
  history.ids.slice(0,3).forEach((id,i)=>{
   const card=pool.find(c=>c.id===id)
   if(card&&!slots.includes(card))slots[i]=card
  })
 }
 for(let i=0;i<3;i++){
  if(slots[i])continue
  const chosen=slots.filter(Boolean)
  const ranked=pool.filter(card=>!chosen.includes(card)).map(card=>{
   const book=bookOf(card.ref)
   const topicWeight=topics.get(card.topic)||0
   const bookWeight=books.get(book)||0
   const variety=Number(!chosen.some(c=>c.topic===card.topic))+Number(!chosen.some(c=>bookOf(c.ref)===book))
   // The third slot explores unfamiliar topics. Vary books and topics on
   // equal scores, including the first visit before any cards are saved.
   // When two passages fit the same favorite topic, prefer another
   // book for the second pick, even if the favorite book is very strong.
   const repeat=i===1&&book===bookOf(chosen[0]?.ref||'')
   const preference=themes[card.topic]==='more'?3:themes[card.topic]==='less'?-3:0
   const score=preference+(i===2?-topicWeight:2*topicWeight+(repeat?0:bookWeight))
   const tie=Math.imul((card.id+1)^day,2654435761)>>>0
   return {card,last:seen[card.id]||'',score,variety,tie}
  })
  // Fresh choices always come first. Reuse the oldest only if necessary.
  ranked.sort((a,b)=>a.last.localeCompare(b.last)||b.score-a.score||b.variety-a.variety||a.tie-b.tie)
  slots[i]=ranked[0]?.card
 }
 const picks=slots.filter(Boolean)
 const ids=picks.map(card=>card.id)
 for(const id of ids)seen[id]=today
 return {picks,history:{date:today,ids,seen,...(signature?{signature}:{})}}
}
