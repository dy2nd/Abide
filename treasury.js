import {totals} from './ledger.js'
import {estates} from './estates.js'
import {ownsEstate} from './fruit.js'
import './treasury.css'

const signed=n=>n<0?'−'+Math.abs(n):n>0?'+'+n:'0'
const dates=new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'})

export function treasury(state,dialog,esc,apply,readyPlaces){
 const {balance,earned,starter,spent,opening,entries}=totals(state)
 const targets=estates.filter(item=>item.cost&&!ownsEstate(state,item.id)&&(!readyPlaces||readyPlaces.has(item.id)))
 dialog('Treasury',`<div class="treasury">
  <div class="wallet-total">Fruit balance <strong>${balance}</strong></div>
  <dl>${[['Total earned',earned],['Starter grant',starter],['Purchases',-spent]].map(([name,n])=>`<div><dt>${name}</dt><dd>${signed(n)}</dd></div>`).join('')}</dl>
  ${targets.length||state.target?`<label>Saving for
   <select><option value="">No savings target</option>
   ${targets.map(item=>`<option value="${item.id}" ${item.id===state.target?'selected':''}>${esc(item.name)} · ${item.cost} fruit</option>`).join('')}
   </select></label>
   <div class="wallet-goal" aria-live="polite"></div>
   <small>Goals leave 2 fruit for a verse. You can still spend freely.</small>
   <button class="option">Save target</button>`:'<p>You own every available property.</p>'}
  <h3>Fruit history</h3>
  <ol></ol>
  <button class="wallet-more">Show more</button>
 </div>`)
 const root=document.querySelector('.treasury')
 const select=root.querySelector('select')
 if(select){
  const target=root.querySelector('.wallet-goal')
  select.onchange=()=>{
   const item=targets.find(t=>t.id===select.value)
   if(!item)return target.replaceChildren()
   const need=Math.max(0,item.cost+2-balance)
   const remaining=Math.max(0,item.goal-state.mastered.length)
   const extra=remaining?' · Learn '+remaining+' more '+(remaining===1?'verse':'verses'):''
   target.innerHTML=`<progress aria-label="Fruit saved" value="${Math.min(item.cost,Math.max(0,balance-2))}" max="${item.cost}"></progress>
    ${need?need+' more fruit needed':'Enough fruit'}${extra}`
  }
  select.onchange()
  root.querySelector('.option').onclick=()=>apply(select.value||undefined)
 }
 const list=root.querySelector('ol')
 const more=root.querySelector('.wallet-more')
 let shown=0
 more.onclick=()=>{
  const batch=entries.slice(shown,shown+20)
  for(const entry of batch){
   const row=document.createElement('li')
   row.innerHTML=`<span>${esc(entry.reason==='Daily checklist'?'Daily quests':entry.reason)}<small>${dates.format(new Date(entry.day))}</small></span><strong>${signed(entry.amount)}</strong>`
   list.append(row)
  }
  shown+=batch.length
  if(shown===entries.length){
   more.hidden=true
   list.insertAdjacentHTML('beforeend',`<li>Opening balance <strong>${opening}</strong></li>`)
  }
 }
 more.onclick()
}
