import {statistics} from './statistics.js'
import './tower.css'

const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
function activity(week){
 const peak=Math.max(...week)
 const leaders=weekdays.filter((_,i)=>week[i]===peak)
 const caption=!peak?'Your practice days will appear here.':
  leaders.length===7?'All seven days are tied.':
  'Most active on '+new Intl.ListFormat('en').format(leaders)+'.'
 return `<figure class="tower-week">
  <figcaption>Practice days by weekday</figcaption>
  <div>${week.map((count,i)=>`<div>
   <b>${count}</b><span style="height:${peak?Math.round(58*count/peak):0}px"></span>
   <abbr title="${weekdays[i]}">${weekdays[i].slice(0,3)}</abbr>
  </div>`).join('')}</div>
  <small>${caption}</small>
 </figure>`
}

export function tower(state,catalog,today,dialog,esc,open){
 const {learned,days,current,best,week,topics,books}=statistics(state,catalog,today)
 const totals=[['Verses learned',learned],['Practice days',days],['Current streak',current],['Best streak',best]]
 function breakdown(title,rows){
  return `<details><summary>${title}</summary>${rows.map(({name,refs})=>`<details>
   <summary>${esc(name)} <b>${refs.length}</b></summary>
   <div>${refs.map(ref=>`<button>${esc(ref)}</button>`).join('')}</div>
  </details>`).join('')}</details>`
 }
 dialog('Watchtower',`<div class="tower-stats">
  <dl>${totals.map(([label,count])=>`<div><dt>${label}</dt><dd>${count}</dd></div>`).join('')}</dl>
  <small>Each verse and practice date counts once. Rest days don’t count as practice.</small>
  ${activity(week)}
  ${learned?breakdown('By theme',topics)+breakdown('By book',books):'<p>Memorize a verse to see it here by theme and book.</p>'}
 </div>`)
 document.querySelector('.tower-stats').onclick=e=>{
  const button=e.target.closest('button')
  if(button)open(button.textContent)
 }
}
