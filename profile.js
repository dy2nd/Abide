import {ownsEstate} from './estate-wallet.js'
import catalog from './verses.js'
const availableThemes=['Bearing fruit',...new Set(catalog.map(c=>c.topic))]
export function preferences(data){
 const out={}
 if(ownsEstate(data,'school')){
  if([2,3,4].includes(data.groupSize))out.groupSize=data.groupSize
  if(data.extraClues===true)out.extraClues=true
 }
 if(data.themes&&typeof data.themes==='object'&&!Array.isArray(data.themes)&&ownsEstate(data,'library')){
  const entries=availableThemes.filter(t=>['more','less','hidden'].includes(data.themes[t]))
  if(entries.length)out.themes=Object.fromEntries(entries.map(t=>[t,data.themes[t]]))
 }
 if(['sage','blue'].includes(data.scarf)&&data.fruit?.estate?.paid?.[data.scarf]===25)out.scarf=data.scarf
 return out
}
