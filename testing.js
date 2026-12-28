import {cleanProgress} from './progress.js'
import {starters} from './starters.js'
import niv from './niv-catalog.json' with {type:'json'}

// The sample is only available through a read-only, owner-scoped policy.
export async function ownerSample(client,id,includeSample=false){
 if(!id||!client)return null
 try{
  const {data,error}=await client.from('abide_testing').select(includeSample?'owner_id,sample':'owner_id').eq('owner_id',id)
  if(!error&&data?.length===1&&data[0].owner_id===id)return data[0]
 }catch{}
 return null
}

export function sampleProgress(sample,today){
 // Shift the sample's calendar, including dated object keys, to the player's day.
 const shift=Date.parse(today)-Date.parse('2026-09-02')
 const fresh=JSON.parse(JSON.stringify(sample).replace(/"\d{4}-\d\d-\d\d"/g,s=>
  '"'+new Date(Date.parse(s.slice(1,-1))+shift).toISOString().slice(0,10)+'"'))
 for(const card of fresh.cards){
  card.words=niv.verses[card.ref]??starters.find(s=>s.ref===card.ref)?.words
  if(card.struggledAt)card.struggledAt+=shift
 }
 return cleanProgress(fresh)
}
