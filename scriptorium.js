import {addMastery,canonicalReference} from './progress.js'
import {isDue} from './learning.js'
import {searchFor} from './search.js'
import counts from './counts.js'
import './scriptorium.css'

const books=Object.keys(counts)
const order=new Intl.Collator('en',{numeric:true})
const date=new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'})
const bookOf=ref=>ref.slice(0,ref.lastIndexOf(' '))

export function learnedRows(state,today,tomorrow){
 const mastered=new Set(state.mastered||[])
 const history=new Set(mastered)
 const rows=[]
 for(const card of state.cards){
  const ref=canonicalReference(card.ref)
  if(!ref)continue
  const span=new Set()
  addMastery(span,ref)
  if(card.n!==3&&!card.retry&&![...span].every(key=>mastered.has(key)))continue
  for(const key of span)history.delete(key)
  const status=card.n!==3?'returning':isDue(card,today)?'due':'upcoming'
  const label=status==='returning'?'Back in Practice':
   !card.due?'Due now':(card.due<today?'Overdue':card.due===today?'Today':card.due===tomorrow?'Tomorrow':'Next review')+' · '+date.format(new Date(card.due))
  rows.push({ref,words:card.words,topic:'',status,label,book:bookOf(ref),due:card.due||''})
 }
 for(const ref of history)rows.push({ref,words:'',topic:'',status:'history',label:'History only',book:bookOf(ref),due:''})
 const rank={due:0,upcoming:1,returning:2,history:3}
 return rows.sort((a,b)=>rank[a.status]-rank[b.status]||a.due.localeCompare(b.due)||order.compare(a.ref,b.ref))
}

export function scriptorium(state,today,tomorrow,dialog,esc,open){
 const rows=learnedRows(state,today,tomorrow)
 const present=new Set(rows.map(row=>row.book))
 dialog('Scriptorium',`<div class="learned-shelf">
  <input type="search" aria-label="Search learned Scripture" placeholder="Reference or saved words">
  <div class="shelf-filters">
   <select aria-label="Book"><option value="">All books</option>
    ${books.filter(book=>present.has(book)).map(book=>`<option>${esc(book)}</option>`).join('')}
   </select>
   <select aria-label="Review status"><option value="">All learned</option>
    <option value="due">Due today</option><option value="upcoming">Upcoming</option>
    <option value="returning">Returning to Practice</option><option value="history">History only</option>
   </select>
  </div>
  <div class="shelf-links"><small role="status"></small><button data-do="page:2">My verses →</button></div>
  <div class="shelf-rows"></div>
 </div>`)
 const root=document.querySelector('.learned-shelf')
 const [query,volume,status]=root.querySelectorAll('input,select')
 const list=root.querySelector('.shelf-rows')
 function refresh(){
  const test=searchFor(query.value)
  const matches=rows.filter(row=>(!volume.value||volume.value===row.book)&&(!status.value||status.value===row.status)&&test(row))
  root.querySelector('small').textContent=matches.length?`${matches.length} passage${matches.length===1?'':'s'}`:'No matching passages'
  list.replaceChildren()
  list.scrollTop=0
  let shown=0
  function page(){
   list.querySelector('.shelf-more')?.remove()
   const chunk=matches.slice(shown,shown+24)
   for(const row of chunk){
    const item=document.createElement('button')
    item.innerHTML=`<strong>${esc(row.ref)}</strong><span>${esc(row.label)}</span>`
    item.onclick=()=>open(row.ref)
    list.append(item)
   }
   shown+=chunk.length
   if(shown<matches.length){
    const more=document.createElement('button')
    more.className='shelf-more'
    more.textContent='Show more'
    more.onclick=()=>{const index=shown;page();list.children[index].focus()}
    list.append(more)
   }
  }
  page()
 }
 root.oninput=refresh
 refresh()
}
