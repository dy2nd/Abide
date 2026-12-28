// Build the exercise from text, never from HTML. A masked word has no
// answer in the DOM, even in its screen reader label.
const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
const escape=text=>text.replace(/[&<>"']/g,c=>entities[c])
const gap='<span class="word-gap" role="img" aria-label="blank">___</span>'
const common=new Set(('a an the as of or for and but nor so yet with to at on by in from that this those these '+
 'is are be was were have has had do did does will shall if it i he she we they you me my him his her them their your our '+
 'am been being can could may might must should would who whom which what whose when where because while though until '+
 'itself themselves himself herself ourselves yourself yourselves us its into through than then also unless neither either even').split(' '))
const article=/^(a|an|the)$/i
const clause=/^(and|but|for|nor|so|yet|when|that|who|because|though|if|while|until|where|neither)$/i
const word=/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’‑-][\p{L}\p{N}\p{M}]+)*/gu

export function tokenize(text){
 let end=0
 return Array.from(text.matchAll(word),match=>{
  const value=match[0],before=text.slice(end,match.index)
  end=match.index+value.length
  const start=/[.!?;:\n]/.test(before)?3:/[,–—]/.test(before)?2:clause.test(value)?1:0
  return {value,before,start,end}
 })
}

// On an easier attempt, hide a key word and keep the phrase opening.
// On a harder one, a name or phrase opening is a useful visible cue.
function weight({value,start},easy){
 if(article.test(value))return -1
 const content=common.has(value.toLowerCase())?0:2
 if(easy)return content-.2*start
 const name=content&&start!==3&&/^\p{Lu}/u.test(value)
 return content+(name?1:0)+.2*start
}

// Keep the opening word, then distribute sparse cues over the *rest* of
// the verse. This keeps a clue near the end even in a long passage.
function select(tokens,stage,seed){
 const size=tokens.length
 const easy=stage===1
 // A two-word verse can only keep one cue. Test both words in turn.
 if(size===2)return new Set([easy?1:0])
 if(size===1)return new Set([0])
 const count=Math.max(1,Math.round(size/(easy?4:3)))
 const hidden=new Set(easy?[]:tokens.keys())
 if(!easy)hidden.delete(0)
 const bands=easy?count:count-1
 if(!bands)return hidden
 const offset=easy?0:1
 const boundary=band=>offset+Math.floor((size-offset)*band/bands)
 // Mix the attempt number before drawing so adjacent attempts vary too.
 let state=Math.imul(seed+1,0x9e3779b1)>>>0,previous=0
 for(let band=0;band<bands;band++){
  // Space out similar choices and never leave more than six blanks
  // between clues, even if the strongest anchors are on opposite edges.
  const start=boundary(band),end=Math.min(boundary(band+1),previous+8)
  let best=start,high=-Infinity
  for(let i=start;i<end;i++){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const score=weight(tokens[i],easy)+state/4294967296-(i===previous+1 ? .5 : 0)
   if(i>0&&score>high){best=i;high=score}
  }
  if(easy)hidden.add(best)
  else hidden.delete(best)
  previous=best
 }
 return hidden
}

export function exercise(words,stage,seed=0,hints=0,reveal=false,blank=null){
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
 const html=tokens.map(({before,value},i)=>{
  const text=escape(value)
  if(!hidden.has(i))return escape(before)+text
  const field=blank?.(i,value)
  return escape(before)+(reveal?'<mark>'+text+'</mark>':field??gap)
 }).join('')
 return {html:html+escape(words.slice(tokens.at(-1).end)),canHint:!reveal}
}
