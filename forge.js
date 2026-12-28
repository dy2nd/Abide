import {hardest,difficulty} from './difficulty.js'
import {stageOf} from './learning.js'
import './forge.css'

const smith=`<svg aria-hidden="true" viewBox="0 0 112 84" stroke="#573b2b" stroke-linejoin="round">
 <ellipse cx="49" cy="75" rx="37" ry="5" fill="#e8d9ac" stroke="none"/>
 <path fill="#53646d" d="M7 44H81Q76 55 56 56L52 67L64 70V75H17V70L26 66V55H12Z"/>
 <path fill="#a6bdc0" d="M8 44H80L75 49H11Z"/>
 <path d="M20 42Q31 39 55 42" stroke="#dd671a" stroke-width="4"/>
 <g class="smith-hammer">
  <path fill="#bf773d" d="M36 23L95 8Q102 10 97 16L38 30Z"/>
  <path fill="#657883" d="M24 13L43 8L51 36L31 41Z"/>
  <path fill="#aec8c9" d="M30 36L50 31L51 36L31 41Z"/>
 </g>
 <path class="smith-sparks" d="M54 35l7-8m-7 12 11-3M21 36l-9-8M24 32l-3-10" stroke="#e69c1a" stroke-linecap="round" stroke-width="3"/>
</svg>`
export function forge(state,dialog,esc){
 const cards=hardest(state.cards).slice(0,3)
 dialog('Blacksmith',`<div class="smith">
  ${smith}
  <h3>${cards.length?'Strengthen a verse':'Nothing needs extra work'}</h3>
  ${cards.length?`<p>Choose one for an extra turn. These verses had “Almost” or “Not yet” in your last five tries.</p>
  ${cards.map(card=>{
   const hidden=[4,7].includes(stageOf(card))
   const name=hidden?card.words.split(/\s+/).slice(0,6).join(' ')+'…':card.ref
   const misses=card.ratings.split('2').length-1
   const near=difficulty(card)-misses*2
   const reason=[misses&&misses+' Not yet',near&&near+' Almost'].filter(Boolean).join(' · ')
   return `<button data-do="drill:${Number(card.id)}"><span><strong>${esc(name)}</strong>
    <small>${hidden?'Recall the reference':card.n===3?'Review':'Practice'} · ${reason}</small></span>
    <span aria-hidden="true">→</span></button>`
  }).join('')}
  <small>Two correct turns in a row without help clear a verse from the forge.</small>`:
  '<p>When a verse gives you trouble, come back here for an extra turn.</p>'}
 </div>`)
}
