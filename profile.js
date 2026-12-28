import {garment} from './wardrobe.js'
import {sanitizeName} from './visit.js'
import {ownsEstate} from './estate-wallet.js'
import catalog from './verses.js'
import {starters} from './starters.js'
import {canonicalReference,normalize} from './references.js'

const refKey=value=>normalize(canonicalReference(value)||value)
const nurseryCatalog=new Map([...catalog,...starters].map(c=>[refKey(c.ref),c.ref]))
function savedRefs(data){
 if(!Array.isArray(data.later)||!ownsEstate(data,'nursery'))return []
 const owned=new Set(data.cards.map(c=>refKey(c.ref)))
 const saved=new Set()
 for(const ref of data.later){
  if(typeof ref!=='string'||ref.length>60)continue
  const key=refKey(ref)
  if(!owned.has(key)&&nurseryCatalog.has(key))saved.add(nurseryCatalog.get(key))
 }
 return [...saved]
}
export function pruneLater(state){
 const later=savedRefs(state)
 if(later.length)state.later=later
 else delete state.later
}
const availableThemes=['Bearing fruit',...new Set(catalog.map(c=>c.topic))]
export function preferences(data){
 const later=savedRefs(data)
 const out=later.length?{later}:{}
 const name=sanitizeName(data.vineyardName)
 if(name&&ownsEstate(data,'gate'))out.vineyardName=name
 if(ownsEstate(data,'school')){
  if([2,3,4].includes(data.groupSize))out.groupSize=data.groupSize
  if(data.extraClues===true)out.extraClues=true
 }
 if(data.themes&&typeof data.themes==='object'&&!Array.isArray(data.themes)&&ownsEstate(data,'library')){
  const entries=availableThemes.filter(t=>['more','less','hidden'].includes(data.themes[t]))
  if(entries.length)out.themes=Object.fromEntries(entries.map(t=>[t,data.themes[t]]))
 }
 if(garment(data.scarf)&&data.fruit?.estate?.paid?.[data.scarf]===garment(data.scarf).cost)out.scarf=data.scarf
 return out
}
