import {earliestReview,isDue} from './learning.js'
import './well.css'

const illustration=`<svg viewBox="0 0 180 126" aria-hidden="true" stroke="#694429" stroke-linejoin="round">
 <ellipse cx="90" cy="112" rx="81" ry="10" fill="#d3d99d" stroke="none"/>
 <path d="M41 91V26h10v65Zm88 0V26h10v65Z" fill="#ad6536"/>
 <ellipse cx="90" cy="81" rx="58" ry="14" fill="#417c82"/>
 <path d="M31 81v24c16 18 102 18 118 0V81c-13 18-105 18-118 0" fill="#f7db9c"/>
 <path d="M31 92c16 18 102 18 118 0M43 89v11m30-5v11m33-11v11m31-17v11M58 104v12m32-10v12m32-14v12" fill="none"/>
 <g class="well-bucket">
  <path d="M90 0v43m-12 9q12-19 24 0" fill="none"/>
  <path d="M76 51h28l-4 21H80z" fill="#c57e3c"/>
  <path d="M77 57h26m-24 10h22" stroke="#feca6b" stroke-width="3"/>
  <ellipse cx="90" cy="51" rx="14" ry="3" fill="#87cccc"/>
 </g>
 <path d="M22 36L48 6h85l26 30Z" fill="#c95230"/>
 <path d="M35 21h109M46 21l-9 14m34-14-3 14m33-14 4 14m24-14 10 14M66 6l-7 15M90 6v15M113 6l6 15" stroke="#ec9455"/>
</svg>`

export function well(state,today,tomorrow,dialog){
 const {cards}=state
 const due=cards.filter(card=>isDue(card,today)).length
 const upcoming=cards.filter(card=>card.n===3&&card.due>today)
 const first=earliestReview(cards)
 const next=earliestReview(upcoming)
 const date=next?new Date(next.due).toLocaleDateString('en',{month:'short',day:'numeric',timeZone:'UTC'}):'None scheduled'
 const action=first?'open:'+Number(first.id):cards.length?'daily-review':'more'
 dialog('Stone Well',`<div class="stone-well">
  ${illustration}
  <h3>Be refreshed</h3>
  <dl><div><dt>Due now</dt><dd>${due}</dd></div>
  <div><dt>Tomorrow</dt><dd>${upcoming.filter(card=>card.due===tomorrow).length}</dd></div>
  <div><dt>Next scheduled</dt><dd>${date}</dd></div></dl>
  <button class="primary" data-do="${action}">${due?'Review oldest first':first?'Extra practice':cards.length?'Practice a verse':'Discover a verse'}</button>
 </div>`)
}
