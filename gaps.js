// Build the exercise from text, never from HTML. A masked word has no
// answer in the DOM, even in its screen reader label.
const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
const escape=text=>text.replace(/[&<>"']/g,c=>entities[c])
const gap='<span class="word-gap" role="img" aria-label="blank">___</span>'
const common=new Set('a an the as of or for and but nor so yet with to at on by in from that this those these is are be was were have has had do did does will shall if it i he she we they you me my him his her them their your our'.split(' '))
const clause=/^(and|but|for|nor|so|yet|when|that|who|because|though|if|while|until|where|neither)$/i
const word=/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’‑-][\p{L}\p{N}\p{M}]+)*/gu

function tokenize(text){
 let end=0
 return Array.from(text.matchAll(word),match=>{
  const value=match[0],before=text.slice(end,match.index)
  end=match.index+value.length
  const start=/[.!?;:\n]/.test(before)?3:/[,–—]/.test(before)?2:clause.test(value)?1:0
  return {value,before,start,end}
 })
}

// Distribute the blanks (or the remaining cues) through the passage.
// One choice per band prevents all the clues clustering in the first line.
function select(tokens,stage,seed){
 const size=tokens.length
 const easy=stage===1
 // A two-word verse can only keep one cue. Test both words in turn.
 if(size===2)return new Set([easy?1:0])
 if(size===1)return new Set([0])
 const count=Math.max(1,Math.round(size/(easy?4:3)))
 const hidden=new Set(easy?[]:tokens.keys())
 // Mix the attempt number before drawing so adjacent attempts vary too.
 let state=Math.imul(seed+1,0x9e3779b1)>>>0
 for(let band=0;band<count;band++){
  const start=Math.floor(size*band/count),end=Math.floor(size*(band+1)/count)
  let best=start,high=-Infinity
  for(let i=start;i<end;i++){
   const {value,start:cue}=tokens[i]
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const weight=easy?Number(!common.has(value.toLowerCase()))-.2*cue:cue
   const score=weight+state/4294967296
   if(i>0&&score>high){best=i;high=score}
  }
  if(easy)hidden.add(best)
  else hidden.delete(band===0?0:best)
 }
 return hidden
}

export function exercise(words,stage,seed=0,hints=0){
 const tokens=tokenize(words)
 const independent=stage===3||stage===5||stage===6
 if(!tokens.length)return {html:independent?'':escape(words),canHint:false}
 const hidden=independent?new Set(tokens.keys()):select(tokens,stage,seed)
 // First give one missing word. Then finish a short phrase at a time,
 // skipping visible text so every tap gives a new clue.
 let cursor=0
 for(let tap=0;tap<hints&&hidden.size;tap++){
  while(!hidden.has(cursor))cursor++
  const stop=Math.min(tokens.length,cursor+(tap===0?1:6))
  hidden.delete(cursor++)
  while(cursor<stop&&!tokens[cursor].start)hidden.delete(cursor++)
 }
 if(!hidden.size)return {html:escape(words),canHint:false}
 if(independent){
  const prefix=cursor?escape(words.slice(0,tokens[cursor-1].end))+'…':''
  return {html:prefix,canHint:true}
 }
 const html=tokens.map(({before,value},i)=>escape(before)+(hidden.has(i)?gap:escape(value))).join('')
 return {html:html+escape(words.slice(tokens.at(-1).end)),canHint:true}
}
