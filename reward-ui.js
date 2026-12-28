import {balance,dailyLimit,dailyYield,rewardRate,rewardedToday,paths,ownsTier,upgrades} from './fruit.js'
import {starterLocked} from './starters.js'
import './reward.css'

const names={cultivation:'Daily harvest',word:'Verse reward',capacity:'Daily limit'}
const labels={
 cultivation:value=>value+' fruit per harvest',
 word:value=>value+' fruit per new verse',
 capacity:value=>value===Infinity?'Unlimited rewarded verses':value+' rewarded verses a day'
}
export const tiers=()=>Object.values(paths).flat()
export function counter(state,day,icon){
 const limit=dailyLimit(state),paid=rewardedToday(state,day)
 const total=limit===Infinity?paid+' rewarded · Unlimited':paid+' / '+limit+' rewarded today'
 return `<button class="reward-counter" data-do="rewards">${icon}${total} · ${rewardRate(state)} fruit each</button>`
}
export function pathMenu(state,path){
 const values={cultivation:dailyYield(state),word:rewardRate(state),capacity:dailyLimit(state)}
 return `<div class="path-menu">${Object.keys(names).map(key=>`<button data-do="path:${key}" aria-pressed="${key===path}"><strong>${names[key]}</strong><span>${key==='capacity'?(values[key]===Infinity?'Unlimited':values[key]+' verses / day'):values[key]+(key==='word'?' / verse':' / harvest')}</span></button>`).join('')}</div>`
}
export function pathRows(state,path,today){
 const items=paths[path]
 const old=upgrades.filter(i=>!i.home&&!i.decor)
 const intro=path==='capacity'?`<p>Rewarded today · ${rewardedToday(state,today)}. ${dailyLimit(state)===Infinity?'No daily limit.':'Keep learning after you reach the limit. Rewards reset at midnight.'}</p>`:''
 const cards=items.map(({id,name,cost,ref,value},i)=>{
  const bought=ownsTier(state,id)
  if(bought){
   const info=`<span><b>${name}</b><small>${labels[path](value)}</small></span>`
   return ref?`<button class="installed-line" data-tier="${id}" data-do="plaque:${id}">${info}<span class="installed-ref">${ref} ›</span></button>`
    :`<div class="installed-line" data-tier="${id}">${info}</div>`
  }
  const prev=i?items[i-1]:null
  const need=prev&&!ownsTier(state,prev.id)?prev.name:path==='cultivation'?old.find(item=>!state.fruit.upgrades.includes(item.id))?.name:null
  const short=cost+2-balance(state)
  const learn=ref&&!state.mastered.includes(ref)
  const action=need?'Get '+need+' first':learn?(starterLocked(state)?'Finish your starter verses':'Learn this verse'):short>0?'Need '+short+' more fruit':'Upgrade · −'+cost+' fruit'
  const locked=!!need||(learn?starterLocked(state):short>0)
  return `<section class="reward-step" data-tier="${id}"><h3>${name}</h3><p class="yield">${labels[path](value)}${locked||learn?' · Cost −'+cost+' fruit':''}</p>
   ${ref?`<button class="scripture-plaque" data-do="plaque:${id}">${learn?'Learn':'✓ Learned'} · ${ref} <span aria-hidden="true">›</span></button>`:''}
   ${learn&&!locked?'':`<button class="option" data-do="${learn?'plaque':'tier'}:${id}" ${locked?'disabled':''}>${action}</button>`}
   ${!learn&&!need&&short>0?'<small>Includes 2 fruit set aside for a passage.</small>':''}</section>`
 })
 const pending=cards.filter((_,i)=>!ownsTier(state,items[i].id))
 const installed=path==='cultivation'?old.filter(item=>state.fruit.upgrades.includes(item.id))
  .map(item=>`<div class="installed-line"><b>${item.name}</b></div>`):[]
 installed.push(...cards.filter((_,i)=>ownsTier(state,items[i].id)))
 const later=pending.length>1?'<details class="past"><summary>Later upgrades</summary>'+pending.slice(1).join('')+'</details>':''
 const completed=installed.length?`<div class="installed-list"><h3>Installed</h3>${installed.join('')}</div>`:''
 return intro+(pending[0]||'')+later+completed
}
