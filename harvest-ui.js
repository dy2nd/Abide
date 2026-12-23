import {balance,harvestAmount,upgrades} from './fruit.js'
import './harvest.css'

// Hand-drawn bunch shared by the orchard, wallet and Discover.
export const grapes=`<svg class="bunch" aria-hidden="true" viewBox="0 0 46 50">
 <path fill="none" stroke="#825634" stroke-width="3" stroke-linecap="round" d="M21 17Q17 9 25 3"/>
 <path fill="#547436" d="M22 12Q28 1 43 6L40 9L45 11Q34 22 22 12M19 12Q9 -1 1 12L6 12L4 16Q15 18 19 12"/>
 <path fill="none" stroke="#bad36a" stroke-width="1.6" d="M23 12L37 9M18 12L8 10"/>
 ${[[21,41],[15,32],[28,31],[21,18],[10,21],[34,20],[21,25]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="8" fill="#492650"/><circle cy="-1" r="6.8" fill="${i%2?'#97589b':'#824e8f'}"/><ellipse cx="-2" cy="-3" rx="2.7" ry="1.8" fill="#eac4ea" transform="rotate(-21)"/></g>`).join('')}</svg>`

export function wallet(state,today,village=false,shop=false){
 const ripe=harvestAmount(state,today)
 return `<div class="harvest-bar${village?' farm':shop?' shop':''}">
 <strong aria-live="polite">${grapes}${balance(state)} fruit</strong>
 <button data-do="collect" ${ripe?'':'disabled'}>${ripe?'Harvest +'+ripe:'Harvested today'}</button>
 ${village?'<button data-do="farm">Upgrades</button>':shop?'':'<small>Adding a new passage costs 2 fruit.</small>'}</div>`
}
export function workshop(state,today){
 const descriptions={vines:'Bring in more grapes with a vineyard handcart.',well:'Water the vines with a stone trough.',mill:'Shelter the olive harvest under a striped awning.'}
 return `<div class="workshop">${wallet(state,today,false,true)}
 <p>Tap the vines or Harvest once a day. Start at 4 fruit per day. Earn 1 more per day at 12, 35 and 75 verses learned. Each upgrade adds 1 more starting with your next harvest.</p>
 ${upgrades.map(({name,id,goal,cost})=>{
  const bought=state.fruit.upgrades.includes(id)
  const locked=state.mastered.length<goal
  const short=cost+2-balance(state)
  const caption=bought?'Installed · +1 daily':locked?'Unlock at '+goal+' verses':short>0?'Need '+short+' more fruit':'Upgrade · '+cost+' fruit'
  return `<section><h3>${name}</h3><p>${descriptions[id]} ${bought?'':cost+' fruit.'}</p>
  <button class="option" data-do="upgrade:${id}" ${bought||locked||short>0?'disabled':''}>${caption}</button></section>`
 }).join('')}
 <p>Upgrades always leave at least 2 fruit for a passage. Earn 1 fruit per new verse memorized and 5 extra every fifth verse.</p></div>`
}
