import {balance,estateItems,ownsEstate} from './fruit.js'
import {plots,silhouette} from './paid-trees.js'
import './planting.css'

const plotTrees=plots.map((_,i)=>estateItems.filter(item=>item.plot===i))
function location([x,y]){
 const vertical=y<689?'north':y>829?'south':''
 const horizontal=x<1040?'west':x>1180?'east':''
 return (vertical+horizontal||'near')+(vertical||horizontal?' of the vines':' the vines')
}
export function planting(state,dialog){
 const open=state.mastered.length>=25?12:6
 const slots=plotTrees.slice(0,open).map(options=>options.find(t=>ownsEstate(state,t.id)))
 const free=slots.filter(t=>!t).length
 const options=slots.map((tree,i)=>tree?'':`<option value="${i}">Plot ${i+1} · ${location(plots[i])}</option>`).join('')
 const planted=slots.filter(Boolean).map(t=>`<li>${t.name}</li>`).join('')
 dialog('Tree Nursery',`<section class="planting">
  <div class="plant-count"><strong>${open-free} of ${open} planted</strong><span>${balance(state)} fruit</span></div>
  ${free?`<label>Choose a spot<select>${options}</select></label>
   <div class="plant-options"></div><p>Tap a tree to preview it. Each planting is permanent.</p>`:'<p>Every open spot has a tree.</p>'}
  ${open===6?'<p>Six more spots open at 25 memorized verses.</p>':''}
  ${planted?`<details><summary>Planted trees</summary><ul>${planted}</ul></details>`:''}
  <p>Practice days grow a separate grove for free.</p>
 </section>`)
 const menu=document.querySelector('.planting select')
 if(!menu)return
 menu.onchange=()=>{
  const i=Number(menu.value)
  document.querySelector('.plant-options').innerHTML=plotTrees[i].map(t=>`
   <button data-do="place:${t.id}" aria-label="Preview ${t.name} for ${t.cost} fruit">
    <svg viewBox="-55 -105 110 120" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
     <circle cx="26" cy="-76" r="17" fill="#fff8ce"/>
     <path d="M-55 -7Q0 -31 55 -9V15H-55Z" fill="#dada8c"/>
     ${silhouette(t.species,i)}
    </svg>
    <strong>${t.name.split(' · ')[0]}</strong><span>−${t.cost} fruit</span>
   </button>`).join('')
 }
 menu.onchange()
}
