import {canonicalReference} from './references.js'

function segment(ref){
 const canonical=typeof ref==='string'&&canonicalReference(ref)
 if(!canonical)return
 const [chapter,numbers]=canonical.split(':')
 const [start,end=start]=numbers.split('–').map(Number)
 return {chapter,start,end}
}
function remember(set,ref){
 const part=segment(ref)
 if(part)for(let i=part.start;i<=part.end;i++)set.add(part.chapter+':'+i)
}
function sources(state,catalog){
 const learned=new Set()
 for(const ref of state.mastered??[])remember(learned,ref)
 for(const c of state.cards)if(c.n===3)remember(learned,c.ref)
 const chunks=[]
 // Preserve whole ranges. We cannot infer where one verse ends from punctuation.
 for(const c of [...catalog,...state.cards]){
  const part=segment(c.ref)
  if(!part||part.end-part.start>=5||typeof c.words!=='string'||!c.words.trim())continue
  let complete=true
  for(let i=part.start;i<=part.end;i++)if(!learned.has(part.chapter+':'+i))complete=false
  if(complete)chunks.push({...part,words:c.words.trim()})
 }
 return {chunks,learned}
}
export function combine(state,catalog){
 const {chunks}=sources(state,catalog)
 const starts=new Map(),results=[]
 for(const chunk of chunks){
  const key=chunk.chapter+':'+chunk.start
  if(!starts.has(key))starts.set(key,new Map())
  const choices=starts.get(key)
  if(!choices.has(chunk.end))choices.set(chunk.end,chunk)
 }
 // Walk only to the immediate next verse. Different complete sources for
 // the same span yield a single rehearsal with the catalog preferred.
 for(const [key,choices] of starts){
  const {chapter,start}=choices.values().next().value
  const spans=new Map()
  for(let next=start;next<start+5;next++){
   if(next!==start&&!spans.has(next-1))continue
   for(const {end,words} of starts.get(chapter+':'+next)?.values()??[]){
    if(end>=start+5||spans.has(end))continue
    spans.set(end,next===start?words:spans.get(next-1)+' '+words)
   }
  }
  for(const [end,words] of spans)if(end>start)results.push({ref:key+'–'+end,words})
 }
 const order=new Intl.Collator('en',{numeric:true})
 return results.sort((a,b)=>order.compare(a.ref,b.ref))
}
export function adjacent(state,catalog){
 const {chunks,learned}=sources(state,catalog)
 for(const c of state.cards)remember(learned,c.ref)
 return catalog.find(c=>{
  const part=segment(c.ref)
  if(!part||state.themes?.[c.topic]==='hidden'||typeof c.words!=='string'||!c.words.trim())return false
  for(let i=part.start;i<=part.end;i++)if(learned.has(part.chapter+':'+i))return false
  return chunks.some(p=>p.chapter===part.chapter&&(p.end+1===part.start||part.end+1===p.start)&&
   p.end-p.start+part.end-part.start<=3)
 })
}
