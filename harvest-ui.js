import {pathMenu,pathRows} from './reward-ui.js'
import {decorPreview} from './decor.js'
import {balance,harvestAmount,upgrades,dailyYield,rewardRate,needsPractice,visibleUpgrades} from './fruit.js'
import './harvest.css'

// Hand-drawn bunch shared by the orchard, wallet and Discover.
export const grapes=`<svg class="bunch" aria-hidden="true" viewBox="0 0 46 50">
 <path fill="none" stroke="#825634" stroke-width="3" stroke-linecap="round" d="M21 17Q17 9 25 3"/>
 <path fill="#547436" d="M22 12Q28 1 43 6L40 9L45 11Q34 22 22 12M19 12Q9 -1 1 12L6 12L4 16Q15 18 19 12"/>
 <path fill="none" stroke="#bad36a" stroke-width="1.6" d="M23 12L37 9M18 12L8 10"/>
 ${[[21,41],[15,32],[28,31],[21,18],[10,21],[34,20],[21,25]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="8" fill="#492650"/><circle cy="-1" r="6.8" fill="${i%2?'#97589b':'#824e8f'}"/><ellipse cx="-2" cy="-3" rx="2.7" ry="1.8" fill="#eac4ea" transform="rotate(-21)"/></g>`).join('')}</svg>`

export const costLabel=amount=>amount?'−'+amount+' fruit':'Free'

export function wallet(state,today,countdown,village=false,shop=false){
 const ripe=harvestAmount(state,today),locked=needsPractice(state,today)
 const action=locked?(state.cards.length?'Practice':'Find a verse'):'Harvest +'+ripe
 return `<div class="harvest-bar${village?' farm':shop?' shop':''}">
 <strong aria-live="polite" title="Fruit balance">${grapes}${balance(state)} fruit</strong>
 <button data-do="${locked?'earn':'collect'}" ${ripe||locked?'':'disabled'}>${ripe||locked?action:
 `<span>Next harvest</span><b data-countdown>${countdown}</b>`}</button>
 ${village?'<button data-do="farm">Upgrades</button>':''}
 ${locked?`<small>Get one card right in Practice or Review to harvest +${dailyYield(state,today)} fruit today.</small>`:!village&&!shop?'<small>New passages cost 2 fruit. Re-adds are free.</small>':''}
 </div>`
}

export function workshop(state,today,countdown,tab='farm',path='cultivation'){
 const homes=tab==='homes',decor=tab==='decor'
 const descriptions={vines:'A handcart brings more grapes in from the vines.',well:'A stone trough carries water to the vineyard.',mill:'An awning shelters the olive harvest.',growerHome:'Build a home beside the hillside cottage for a vineyard worker.',bakerHome:'Build a home beside the bakery for the baker’s family.'}
 const farm=!homes&&!decor
 const equipped=state.fruit.upgrades
 const tools=upgrades.filter(item=>!item.home&&!item.decor)
 const installed=tools.filter(item=>equipped.includes(item.id))
 return `<div class="workshop" data-shop="${tab}">
 <p class="shop-purpose">${homes?'Build homes for villagers.':decor?'Decorate your village.':path==='capacity'?'Reward more verses each day.':path==='word'?'Earn more fruit per verse.':'Grow and collect fruit.'}</p>
 ${wallet(state,today,countdown,false,true)}
 <div class="building-types">${['Farm','Homes','Decor'].map(name=>`<button data-do="${name.toLowerCase()}" aria-pressed="${name.toLowerCase()===tab}">${name}</button>`).join('')}</div>
 ${decor?'<p>Show or hide decorations for free. They don’t affect your harvest.</p>':homes?'<p>Homes change the scenery. Learning verses expands your land.</p>':
 pathMenu(state,path)}
 ${farm&&path==='cultivation'&&installed.length?'<p class="tools-owned">✓ '+installed.map(item=>item.name).join(' · ')+'</p>':''}
 ${farm&&path!=='cultivation'?'':upgrades.filter(item=>!!item.home===homes&&!!item.decor===decor&&(!farm||!equipped.includes(item.id))).map(item=>{
  const {name,id,goal,cost}=item
  if(decor)return decorCard(state,item)
  const bought=state.fruit.upgrades.includes(id)
  const locked=state.mastered.length<goal
  const short=cost+2-balance(state)
  const disabled=bought ? !homes : locked||short>0
  const projected=dailyYield({...state,fruit:{...state.fruit,upgrades:[...equipped,id]}},today)
  const caption=bought?(homes?'View on map':'Installed'):locked?'Learn '+(goal-state.mastered.length)+' more '+(goal-state.mastered.length===1?'verse':'verses'):short>0?'Need '+short+' more fruit':(homes?'Build':'Upgrade')+' · '+costLabel(cost)
  return `<section><h3>${name}</h3><p>${descriptions[id]}</p>
  <p class="yield">${homes?(bought?'Built':'Available at '+goal+(goal===1?' verse':' verses')):projected===dailyYield(state,today)?'Required for pruning tools':projected+' fruit per harvest'}${bought?'':locked||short>0?' · Cost '+costLabel(cost):''}</p>
  <button class="option" data-do="${bought&&homes?'locate':'upgrade'}:${id}" ${disabled?'disabled':''}>${caption}</button>
  ${!bought&&!locked&&short>0?'<small>Includes 2 fruit set aside for a passage.</small>':''}</section>`
 }).join('')}${farm?pathRows(state,path,today):''}
 <details><summary>How fruit works</summary>
 <p>Earn +${rewardRate(state)} fruit per new verse up to your daily limit. Every fifth new verse earns +5 extra even at the limit. Each number in a passage counts once.</p>
 <p>Get one card right in Practice or Review, then tap Harvest. Harvest and verse rewards reset at midnight in your practice time zone. Reviews and daily quests pay separately.</p>
 <p>A new Discover passage costs 2 fruit. Purchases here always leave at least 2 fruit for a passage.</p></details>
</div>`
}

function decorCard(state,{name,id,cost,goal}){
 const owned=state.fruit.upgrades.includes(id)
 const shown=visibleUpgrades(state.fruit).includes(id)
 const place={bloomGarden:'Starting vineyard',wellGarden:'Stone well',marketFlags:'Shepherd’s hut'}[id]
 const remaining=goal-state.mastered.length,short=cost+2-balance(state)
 const status=owned?(shown?'On display':'Hidden'):remaining>0?'Unlock at '+goal+(goal===1?' verse':' verses'):short>0?'Need '+short+' more fruit':'Available'
 return `<section>
  <div class="decor-sample"><div aria-hidden="true">${decorPreview(id)}</div>
   <div><h3>${name}</h3><p>${place}</p><p class="yield">${status}</p></div>
  </div>
  ${owned?`<div class="decor-actions">
   ${shown?`<button class="option" data-do="locate:${id}">View on map</button>`:''}
   <button class="option" data-do="toggle:${id}">${shown?'Hide':'Show'} · Free</button>
  </div>`:`<button class="option" data-do="upgrade:${id}" ${remaining>0||short>0?'disabled':''}>Decorate · ${costLabel(cost)}</button>
  ${remaining<=0&&short>0?'<small>Includes 2 fruit set aside for a passage.</small>':''}`}
 </section>`
}
