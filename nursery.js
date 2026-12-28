import {normalize} from './references.js'
import './nursery.css'

const seedling=`<svg viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 <path d="M10 4h29l14 14v42H10Z" fill="#fffaf0" stroke="#966441"/>
 <path d="M39 4v14h14" fill="#f2d7a2" stroke="#966441"/>
 <path d="M31 43Q18 43 17 30Q31 30 31 43ZM32 36Q32 24 46 23Q46 36 32 36Z" fill="#93bf66" stroke="#386044"/>
 <path d="M32 49V34M23 50q8-4 17 0" stroke="#386044" fill="none"/>
</svg>`

export function nursery(state,catalog,dialog,esc,passage){
 const byRef=new Map(catalog.map(card=>[normalize(card.ref),card]))
 const saved=new Set(state.cards.map(card=>normalize(card.ref)))
 const list=[...new Set((state.later||[]).map(normalize))].filter(key=>!saved.has(key)).map(key=>byRef.get(key)).filter(Boolean)
 const top=document.querySelector('.verse-nursery')?.scrollTop||0
 dialog('Verse Nursery',`<div id="results" class="verse-nursery">
  <div class="seedling-note">${seedling}<div>
   <strong>${list.length?esc(String(list.length))+' saved for later':'Save a verse for later'}</strong>
   <span>${list.length?'Tap Add when you’re ready to practice.':'In Discover, tap Save for later. It’s free and keeps your practice queue the same.'}</span>
  </div></div>
  ${list.length?list.map(card=>passage(card,false)).join(''):'<button class="primary" data-do="more">Discover verses</button>'}
 </div>`)
 document.querySelector('.verse-nursery').scrollTop=top
}
