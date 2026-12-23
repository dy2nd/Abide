import {balance,harvestAmount,upgrades,dailyYield,harvestGoals} from './fruit.js'
import './harvest.css'

// Hand-drawn bunch shared by the orchard, wallet and Discover.
export const grapes=`<svg class="bunch" aria-hidden="true" viewBox="0 0 46 50">
 <path fill="none" stroke="#825634" stroke-width="3" stroke-linecap="round" d="M21 17Q17 9 25 3"/>
 <path fill="#547436" d="M22 12Q28 1 43 6L40 9L45 11Q34 22 22 12M19 12Q9 -1 1 12L6 12L4 16Q15 18 19 12"/>
 <path fill="none" stroke="#bad36a" stroke-width="1.6" d="M23 12L37 9M18 12L8 10"/>
 ${[[21,41],[15,32],[28,31],[21,18],[10,21],[34,20],[21,25]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="8" fill="#492650"/><circle cy="-1" r="6.8" fill="${i%2?'#97589b':'#824e8f'}"/><ellipse cx="-2" cy="-3" rx="2.7" ry="1.8" fill="#eac4ea" transform="rotate(-21)"/></g>`).join('')}</svg>`

export const costLabel=amount=>amount?'−'+amount+' fruit':'Free'

export function wallet(state,today,countdown,village=false,shop=false){
 const ripe=harvestAmount(state,today)
 return `<div class="harvest-bar${village?' farm':shop?' shop':''}">
 <strong aria-live="polite" title="Fruit balance">${grapes}${balance(state)} fruit</strong>
 <button data-do="collect" ${ripe?'':'disabled'}>${ripe?'Harvest +'+ripe:
 `<span>Next harvest</span><b data-countdown>${countdown}</b>`}</button>
 ${village?'<button data-do="farm">Upgrades</button>':shop?'':'<small>New passages cost 2 fruit. Re-adds are free.</small>'}
 </div>`
}
export function workshop(state,today,countdown){
 const descriptions={vines:'A handcart brings more grapes in from the vines.',well:'A stone trough carries water to the vineyard.',mill:'An awning shelters the olive harvest.'}
 const next=harvestGoals.find(n=>n>state.mastered.length)
 return `<div class="workshop">${wallet(state,today,countdown,false,true)}
 <p><strong>${dailyYield(state)} fruit per harvest</strong> · Collect once a day. ${next?'Reach '+next+' verses for +1 more per day.':''}</p>
 <details><summary>How fruit works</summary>
 <p>Tap the grapes on the map or use Harvest. Your crop refills at midnight in your practice time zone. Uncollected crops don’t stack. Collected fruit stays yours.</p>
 <p>Earn +1 fruit per new verse memorized and +5 extra every fifth verse. Your daily crop grows by 1 at 12, 35 and 75 verses.</p>
 <p>A new Discover passage costs 2 fruit. Upgrades always leave at least 2 fruit for a passage.</p></details>
 ${upgrades.map(({name,id,goal,cost})=>{
  const bought=state.fruit.upgrades.includes(id)
  const locked=state.mastered.length<goal
  const short=cost+2-balance(state)
  const caption=bought?'Installed':locked?'Learn '+(goal-state.mastered.length)+' more '+(goal-state.mastered.length===1?'verse':'verses'):short>0?'Need '+short+' more fruit':'Upgrade · '+costLabel(cost)
  return `<section><h3>${name}</h3><p>${descriptions[id]}</p>
  <p class="yield">+1 fruit per day${bought?'':locked||short>0?' · Cost '+costLabel(cost):' · Next harvest '+(dailyYield(state)+1)+' fruit'}</p>
  <button class="option" data-do="upgrade:${id}" ${bought||locked||short>0?'disabled':''}>${caption}</button>
  ${!bought&&!locked&&short>0?'<small>Includes 2 fruit set aside for a passage.</small>':''}</section>`
 }).join('')}</div>`
}
