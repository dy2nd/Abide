import {balance,dailyLimit,dailyYield,rewardRate,rewardedToday,paths,ownsTier,upgrades} from './fruit.js'
import {starterLocked} from './starters.js'
import './reward.css'

const names={cultivation:'Cultivation',word:'Fruit of the Word',capacity:'Daily Capacity'}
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
 return `<div class="path-menu">${Object.keys(names).map(key=>`<button data-do="path:${key}" aria-pressed="${key===path}"><strong>${names[key]}</strong><span>${key==='capacity'?(values[key]===Infinity?'Unlimited':values[key]+' / day'):values[key]+(key==='word'?' / verse':' / harvest')}</span></button>`).join('')}</div>`
}
export function pathRows(state,path,today){
 const items=paths[path]
 const old=upgrades.filter(i=>!i.home&&!i.decor)
 const intro=path==='capacity'?`<p>Rewarded today · ${rewardedToday(state,today)}. ${dailyLimit(state)===Infinity?'No daily limit.':'Resets at midnight. Keep learning anytime. Upgrades apply to your next verse.'}</p>`:path==='word'?'<p>Memorize the verse on each plaque to unlock a higher reward for future verses.</p>':''
 const cards=items.map(({id,name,cost,ref,value},i)=>{
  const bought=ownsTier(state,id)
  const prev=i?items[i-1]:null
  const need=prev&&!ownsTier(state,prev.id)?prev.name:path==='cultivation'?old.find(item=>!state.fruit.upgrades.includes(item.id))?.name:null
  const short=cost+2-balance(state)
  const learn=ref&&!state.mastered.includes(ref)
  const action=need?'Get '+need+' first':learn?(starterLocked(state)?'Finish your starter verses':'Learn this verse'):short>0?'Need '+short+' more fruit':'Upgrade · −'+cost+' fruit'
  const locked=!!need||(learn?starterLocked(state):short>0)
  return `<section class="reward-step" data-tier="${id}"><h3>${name}${bought?' ✓':''}</h3><p class="yield">${labels[path](value)}${!bought&&(locked||learn)?' · '+cost+' fruit':''}</p>
   ${ref?`<button class="scripture-plaque" data-do="plaque:${id}">${learn?'Memorize':'Learned'} · ${ref} <span aria-hidden="true">›</span></button>`:''}
   ${bought?'':`<button class="option" data-do="${learn?'plaque':'tier'}:${id}" ${locked?'disabled':''}>${action}</button>`}
   ${!bought&&!learn&&!need&&short>0?'<small>Includes 2 fruit set aside for a passage.</small>':''}</section>`
 })
 const next=items.findIndex(item=>!ownsTier(state,item.id))
 const count=next<0?items.length:next
 const earned=count?`<details class="past"><summary>Installed · ${count} of ${items.length}</summary>${cards.slice(0,count).join('')}</details>`:''
 return intro+earned+(next<0?'<p class="yield">All upgrades installed</p>':cards[next]+(next+1<items.length?'<details class="past"><summary>Later upgrades</summary>'+cards.slice(next+1).join('')+'</details>':''))
}
